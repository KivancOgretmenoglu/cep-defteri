/**
 * CSV içe aktarma: banka dökümü, Notion/Excel listesi ya da Cep Defteri'nin kendi CSV dosyası.
 *
 * Akış: metin → satırlar (parseCSV) → sütun eşleme tahmini (guessMapping) → kayıt taslakları →
 * mevcut verinin üzerine sırayla addTx ile denenir (buildImport). Böylece her içe aktarılan kayıt elle
 * girilmiş bir kayıtla aynı kurallardan geçer; geçemeyen satır gerekçesiyle atlanır. Sonuç tek bir
 * değişiklik olarak uygulanır (geri alınabilir).
 *
 *  - Tür sütunu yoksa: ayrı gider/gelir (borç/alacak) sütunları ya da tutarın işareti (eksi = gider).
 *    Hiç eksi tutar yoksa liste büyük olasılıkla bir harcama listesidir: artılar gider sayılır (değiştirilebilir).
 *  - Aynı kayıt (tarih, tür, tutar, hesaplar, not) zaten varsa atlanır; aynı dosya iki kez içe aktarılırsa
 *    ikincisinde hiçbir şey eklenmez.
 *  - İade (bağlı olduğu gider bilinmediği için) ve altın/döviz işlemleri içe aktarılmaz.
 *  - Kayıtlar günlük hesabın açılışından önceyse açılış tarihi geri alınabilir: açılış bakiyesi, bugünkü
 *    bakiye değişmeyecek biçimde düzeltilir (açılış bakiyesi o kayıtların etkisini zaten içeriyordu).
 */
import type { Account, Category, Data, ID, Lang, TxType } from './types';
import type { Money } from './money';
import { isISODate, type ISODate } from './dates';
import * as A from './actions';
import { ActionError, type TxDraft } from './actions';
import { accountIndex, isDaily, isInvestment, isPerson, txEffectOn } from './ledger';
import { categoryName } from './defaults';
import { translator, type Key, type Vars } from '../i18n/core';

// ───────────────────────── CSV ayrıştırma ─────────────────────────

/** Ayraç tahmini: ilk satırlarda tırnak dışında en çok geçen (; , sekme). */
export function detectDelimiter(text: string): string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).slice(0, 10);
  let best = ',', bestScore = -1;
  for (const d of [';', ',', '\t']) {
    const counts = lines.map((l) => countOutsideQuotes(l, d));
    const min = Math.min(...counts);
    // Her satırda aynı sayıda geçen ayraç en güvenilir olanıdır.
    const score = min > 0 ? min * 10 + (counts.every((c) => c === counts[0]) ? 5 : 0) : 0;
    if (score > bestScore) {
      best = d;
      bestScore = score;
    }
  }
  return best;
}

function countOutsideQuotes(line: string, d: string): number {
  let n = 0, q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === d && !q) n++;
  }
  return n;
}

/** RFC 4180 benzeri ayrıştırma: tırnaklı alan, alan içinde "" kaçışı ve satır sonu; BOM atlanır. */
export function parseCSV(text: string, delimiter = detectDelimiter(text)): string[][] {
  const s = text.replace(/^﻿/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else q = false;
      } else cell += ch;
    } else if (ch === '"' && cell.trim() === '') {
      cell = '';
      q = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some((c) => c !== ''));
}

// ───────────────────────── Hücre okuma ─────────────────────────

const MONTHS: Record<string, number> = {
  ocak: 1, şubat: 2, subat: 2, mart: 3, nisan: 4, mayıs: 5, mayis: 5, haziran: 6, temmuz: 7, ağustos: 8, agustos: 8,
  eylül: 9, eylul: 9, ekim: 10, kasım: 11, kasim: 11, aralık: 12, aralik: 12,
  oca: 1, şub: 2, sub: 2, mar: 3, nis: 4, may: 5, haz: 6, tem: 7, ağu: 8, agu: 8, eyl: 9, eki: 10, kas: 11, ara: 12,
  january: 1, february: 2, march: 3, april: 4, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number): ISODate | null => {
  const s = `${y}-${pad(m)}-${pad(d)}`;
  return isISODate(s) ? s : null;
};
const year4 = (y: number) => (y < 100 ? 2000 + y : y);

export type DateOrder = 'dmy' | 'mdy';

/** Tarih hücresi: 2026-12-05, 05.12.2026, 5/12/26, 5 Aralık 2026, Dec 5, 2026 (saat kısmı yok sayılır). */
export function parseDateCell(raw: string, order: DateOrder = 'dmy'): ISODate | null {
  const s = raw.trim().replace(/[T\s]+\d{1,2}:\d{2}.*$/, '').trim();
  let m = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})$/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{2}|\d{4})$/.exec(s);
  if (m) return order === 'dmy' ? iso(year4(+m[3]), +m[2], +m[1]) : iso(year4(+m[3]), +m[1], +m[2]);
  const low = s.toLocaleLowerCase('tr').replace(/\./g, '');
  m = /^(\d{1,2})\s+([a-zçğıöşü]+)\s+(\d{4})$/.exec(low);
  if (m && MONTHS[m[2]]) return iso(+m[3], MONTHS[m[2]], +m[1]);
  m = /^([a-zçğıöşü]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(low);
  if (m && MONTHS[m[1]]) return iso(+m[3], MONTHS[m[1]], +m[2]);
  return null;
}

/** Gün/ay sırası: 12'den büyük bir ilk parça gün/ay, ikinci parça ay/gün sırasını belli eder. */
export function detectDateOrder(cells: string[], lang: Lang): DateOrder {
  for (const c of cells) {
    const m = /^(\d{1,2})[-./](\d{1,2})[-./]\d{2,4}/.exec(c.trim());
    if (!m) continue;
    if (+m[1] > 12) return 'dmy';
    if (+m[2] > 12) return 'mdy';
  }
  return lang === 'en' ? 'mdy' : 'dmy';
}

/**
 * Tutar hücresi (kuruş, işaretli): "1.234,56", "1,234.56", "-85,00 TL", "₺85", "(85,00)", "85,00-".
 * Tek bir ayraç ardından tam 3 rakam geliyorsa binlik sayılır ("1.250" = 1250); 1–2 rakamsa ondalık.
 */
export function parseAmountCell(raw: string): Money | null {
  let s = raw.trim().replace(/[\s  ]/g, '');
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/^(TRY|TL|₺)/i, '').replace(/(TRY|TL|₺)$/i, '');
  if (s.startsWith('-') || s.startsWith('−')) {
    neg = !neg;
    s = s.slice(1);
  } else if (s.startsWith('+')) s = s.slice(1);
  if (s.endsWith('-')) {
    neg = !neg;
    s = s.slice(0, -1);
  }
  s = s.replace(/^(TRY|TL|₺)/i, '').replace(/(TRY|TL|₺)$/i, '');
  if (!/^[\d.,']+$/.test(s) || !/\d/.test(s)) return null;
  s = s.replace(/'/g, '');
  const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
  let intPart: string, frac = '';
  if (lastDot >= 0 && lastComma >= 0) {
    const dec = lastDot > lastComma ? '.' : ',';
    const i = s.lastIndexOf(dec);
    intPart = s.slice(0, i).replace(/[.,]/g, '');
    frac = s.slice(i + 1);
  } else if (lastDot >= 0 || lastComma >= 0) {
    const sep = lastDot >= 0 ? '.' : ',';
    const parts = s.split(sep);
    const tail = parts[parts.length - 1];
    if (parts.length === 2 && tail.length >= 1 && tail.length <= 2) {
      intPart = parts[0];
      frac = tail;
    } else if (parts.slice(1).every((p) => p.length === 3)) intPart = parts.join('');
    else return null;
  } else intPart = s;
  if (frac.length > 2 || !/^\d*$/.test(intPart) || !/^\d*$/.test(frac)) return null;
  const v = Number(intPart || '0') * 100 + Number((frac + '00').slice(0, 2));
  if (!Number.isSafeInteger(v)) return null;
  return neg ? -v : v;
}

// ───────────────────────── Sütun eşleme ─────────────────────────

export type ImpField = 'date' | 'amount' | 'out' | 'in' | 'type' | 'category' | 'account' | 'toAccount' | 'note' | 'tags';
export const IMP_FIELDS: ImpField[] = ['date', 'amount', 'out', 'in', 'type', 'category', 'account', 'toAccount', 'note', 'tags'];
export type ImpMap = Partial<Record<ImpField, number>>;

const fold = (s: string) =>
  s.toLocaleLowerCase('tr').replace(/[ıİ]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, ' ').trim();

/** Başlık eş anlamlıları (katlanmış: küçük harf, Türkçe harfsiz). Önce tam eşleşme, sonra içerme. */
const HEADERS: Record<ImpField, string[]> = {
  date: ['tarih', 'islem tarihi', 'date', 'transaction date', 'posting date', 'gun', 'day'],
  amount: ['tutar', 'islem tutari', 'miktar', 'amount', 'value', 'sum', 'total', 'fiyat', 'price', 'tutar tl'],
  out: ['borc', 'cikan', 'cikis', 'gider tutari', 'debit', 'withdrawal', 'withdrawals', 'money out', 'paid out', 'harcama tutari'],
  in: ['alacak', 'giren', 'giris', 'gelir tutari', 'credit', 'deposit', 'deposits', 'money in', 'paid in'],
  type: ['tur', 'tip', 'type', 'islem turu', 'kind', 'direction'],
  category: ['kategori', 'category', 'categories', 'kategoriler'],
  account: ['hesap', 'account', 'kaynak hesap', 'from account', 'cuzdan', 'wallet'],
  toAccount: ['hedef hesap', 'to account', 'karsi hesap', 'alici hesap'],
  note: ['not', 'aciklama', 'islem aciklamasi', 'description', 'note', 'notes', 'name', 'title', 'baslik', 'memo', 'details', 'detay', 'isim', 'ad'],
  tags: ['etiketler', 'etiket', 'tags', 'tag', 'labels'],
};
/** Tutar sütunu sanılmaması gerekenler. */
const NOT_AMOUNT = ['bakiye', 'balance', 'kalan'];

export function guessMapping(header: string[] | null, rows: string[][], lang: Lang = 'tr'): ImpMap {
  const map: ImpMap = {};
  const used = new Set<number>();
  if (header) {
    const h = header.map(fold);
    const take = (f: ImpField, i: number) => {
      map[f] = i;
      used.add(i);
    };
    // Önce tam eşleşme (ör. "hedef hesap" "hesap"tan önce bulunsun diye uzun eşanlamlılar önce denenir).
    for (const exact of [true, false]) {
      for (const f of ['toAccount', ...IMP_FIELDS.filter((x) => x !== 'toAccount')] as ImpField[]) {
        if (map[f] !== undefined) continue;
        const syn = [...HEADERS[f]].sort((a, b) => b.length - a.length);
        const i = h.findIndex((c, idx) => !used.has(idx) && !(f === 'amount' && NOT_AMOUNT.some((n) => c.includes(n))) && syn.some((x) => (exact ? c === x : c.includes(x) && x.length >= 3)));
        if (i >= 0) take(f, i);
      }
    }
  }
  // Başlıksız ya da eksikse içerikten: tarih, tutar ve en uzun metin.
  const sample = rows.slice(0, 30);
  const cols = Math.max(0, ...sample.map((r) => r.length));
  const order = detectDateOrder(sample.flatMap((r) => r), lang);
  const ratio = (i: number, ok: (s: string) => boolean) => {
    const vals = sample.map((r) => r[i] ?? '').filter((v) => v !== '');
    return vals.length ? vals.filter(ok).length / vals.length : 0;
  };
  if (map.date === undefined) {
    for (let i = 0; i < cols; i++) if (!used.has(i) && ratio(i, (s) => parseDateCell(s, order) !== null) > 0.8) { map.date = i; used.add(i); break; }
  }
  if (map.amount === undefined && map.out === undefined && map.in === undefined) {
    for (let i = 0; i < cols; i++) if (!used.has(i) && ratio(i, (s) => parseAmountCell(s) !== null && parseDateCell(s, order) === null) > 0.8) { map.amount = i; used.add(i); break; }
  }
  if (map.note === undefined) {
    let best = -1, bestLen = 0;
    for (let i = 0; i < cols; i++) {
      if (used.has(i)) continue;
      const len = sample.reduce((s, r) => s + (r[i] && parseAmountCell(r[i]) === null ? r[i].length : 0), 0);
      if (len > bestLen) { best = i; bestLen = len; }
    }
    if (best >= 0) map.note = best;
  }
  return map;
}

/** İlk satır başlık mı: tarih ya da tutar gibi okunan hücresi yoksa ve ikinci satırda bir tarih varsa. */
export function looksLikeHeader(rows: string[][], lang: Lang = 'tr'): boolean {
  if (rows.length < 2) return false;
  const order = detectDateOrder(rows.slice(1, 30).flatMap((r) => r), lang);
  const first = rows[0];
  if (first.some((c) => parseDateCell(c, order) !== null || (c !== '' && parseAmountCell(c) !== null))) return false;
  const folded = first.map(fold);
  return folded.some((c) => IMP_FIELDS.some((f) => HEADERS[f].includes(c))) || rows[1].some((c) => parseDateCell(c, order) !== null);
}

/** Cep Defteri'nin kendi CSV dosyası mı (Türkçe ya da İngilizce başlık). */
export function isOwnFormat(header: string[] | null): boolean {
  if (!header) return false;
  return (['tr', 'en'] as Lang[]).some((lang) => {
    const T = translator(lang);
    const want = ['csv.date', 'csv.type', 'csv.amount', 'csv.account', 'csv.toAccount', 'csv.category'].map((k) => T(k as Key));
    return want.every((w, i) => header[i] === w);
  });
}

// ───────────────────────── Tür okuma ─────────────────────────

type RowKind = 'expense' | 'income' | 'transfer' | 'refund' | 'unknown';

function typeReader(): (raw: string) => RowKind {
  const exact = new Map<string, RowKind>();
  for (const lang of ['tr', 'en'] as Lang[]) {
    const T = translator(lang);
    const add = (k: Key, v: RowKind) => exact.set(fold(T(k)), v);
    add('csv.type.expense', 'expense');
    add('csv.type.expenseOther', 'expense');
    add('csv.type.income', 'income');
    add('csv.type.refund', 'refund');
    add('csv.type.debt', 'transfer');
    add('csv.type.contribution', 'transfer');
    add('csv.type.withdrawal', 'transfer');
    add('csv.type.transfer', 'transfer');
  }
  const syn: [RowKind, string[]][] = [
    ['expense', ['gider', 'harcama', 'expense', 'expenses', 'spending', 'out', 'cikis', 'odeme', 'payment', 'debit', 'borc', 'outflow']],
    ['income', ['gelir', 'income', 'in', 'giris', 'credit', 'alacak', 'inflow', 'maas', 'salary', 'deposit']],
    ['refund', ['iade', 'refund']],
    ['transfer', ['transfer', 'virman', 'havale']],
  ];
  return (raw) => {
    const f = fold(raw);
    if (!f) return 'unknown';
    const e = exact.get(f);
    if (e) return e;
    for (const [k, words] of syn) if (words.includes(f)) return k;
    return 'unknown';
  };
}

// ───────────────────────── İçe aktarma planı ─────────────────────────

export interface ImportOptions {
  hasHeader: boolean;
  map: ImpMap;
  /** Hesabı belirtilmeyen ya da tanınmayan gider/gelir satırları için günlük hesap. */
  defaultAccountId: ID;
  expenseCatId: ID;
  incomeCatId: ID;
  /** Tür sütunu ve gider/gelir sütunları yokken artı tutarlar: */
  positiveAs: 'income' | 'expense';
  /** Tanınmayan kategori adlarını yeni kategori olarak ekle (en çok 20). */
  createCats: boolean;
  /** Günlük hesabın açılışından önceki kayıtlar için açılış tarihini geri al (bugünkü bakiye aynı kalır). */
  shiftOpening: boolean;
  dateOrder: DateOrder;
  lang: Lang;
}

export interface SkippedRow {
  /** Dosyadaki satır numarası (1'den). */
  line: number;
  /** Sözlük anahtarı ya da hazır metin. */
  key?: Key;
  vars?: Vars;
  text?: string;
}

export interface ImportPlan {
  data: Data;
  added: { line: number; draft: TxDraft }[];
  skipped: SkippedRow[];
  newCats: string[];
  /** Açılışından önce kayıt olan günlük hesaplar (seçenek göstermek için) ve geri alınmışsa yeni tarih. */
  early: { accountId: ID; name: string; openingDate: ISODate; earliest: ISODate; shifted: boolean }[];
}

const MAX_NEW_CATS = 20;
const NEW_CAT_COLORS = ['#5B6BBF', '#3C9C9A', '#C2577A', '#D9A33B', '#6E9E5B', '#8C6BB1', '#E0784F', '#4F86C6'];

interface RowDraft {
  line: number;
  kind: 'expense' | 'income' | 'transfer';
  date: ISODate;
  amount: Money;
  accountName?: string;
  toAccountName?: string;
  categoryName?: string;
  note?: string;
  tags?: string[];
}

/** Satırları taslağa çevirir (henüz hesaba/kategoriye bağlamadan). */
function readRows(rows: string[][], o: ImportOptions): { drafts: RowDraft[]; skipped: SkippedRow[] } {
  const readType = typeReader();
  const start = o.hasHeader ? 1 : 0;
  const m = o.map;
  const cell = (r: string[], f: ImpField) => (m[f] !== undefined ? (r[m[f]!] ?? '').trim() : '');
  const drafts: RowDraft[] = [];
  const skipped: SkippedRow[] = [];
  for (let i = start; i < rows.length; i++) {
    const r = rows[i];
    const line = i + 1;
    const date = parseDateCell(cell(r, 'date'), o.dateOrder);
    if (!date) {
      skipped.push({ line, key: 'imp.reason.date' });
      continue;
    }
    let kind: RowKind = 'unknown';
    let amount: Money | null = null;
    if (m.type !== undefined) kind = readType(cell(r, 'type'));
    if (m.amount !== undefined) amount = parseAmountCell(cell(r, 'amount'));
    if (amount === null && (m.out !== undefined || m.in !== undefined)) {
      const out = parseAmountCell(cell(r, 'out'));
      const inn = parseAmountCell(cell(r, 'in'));
      if (out !== null && out !== 0) {
        amount = -Math.abs(out);
        if (kind === 'unknown') kind = 'expense';
      } else if (inn !== null && inn !== 0) {
        amount = Math.abs(inn);
        if (kind === 'unknown') kind = 'income';
      } else if (out === 0 || inn === 0) amount = 0;
    }
    if (amount === null) {
      skipped.push({ line, key: 'imp.reason.amount' });
      continue;
    }
    if (amount === 0) {
      skipped.push({ line, key: 'imp.reason.zero' });
      continue;
    }
    if (kind === 'unknown') {
      if (m.type !== undefined && cell(r, 'type') !== '') {
        skipped.push({ line, key: 'imp.reason.type', vars: { type: cell(r, 'type') } });
        continue;
      }
      kind = amount < 0 ? 'expense' : o.positiveAs;
    }
    if (kind === 'refund') {
      skipped.push({ line, key: 'imp.reason.refund' });
      continue;
    }
    const tags = cell(r, 'tags')
      .split(/[,;|]/)
      .map((x) => x.trim())
      .filter(Boolean);
    drafts.push({
      line,
      kind,
      date,
      amount: Math.abs(amount),
      accountName: cell(r, 'account') || undefined,
      toAccountName: cell(r, 'toAccount') || undefined,
      categoryName: cell(r, 'category') || undefined,
      note: cell(r, 'note') || undefined,
      tags: tags.length ? tags : undefined,
    });
  }
  return { drafts, skipped };
}

const dupKey = (d: { type: TxType; date: ISODate; amount: Money; accountId: ID; toAccountId?: ID; note?: string }) =>
  [d.type, d.date, d.amount, d.accountId, d.toAccountId ?? '', (d.note ?? '').trim().toLocaleLowerCase('tr')].join('|');

/**
 * İçe aktarma planı: hangi satırların ekleneceği, hangilerinin neden atlanacağı ve sonuç veri. Uygulamak için
 * `plan.data` kaydedilir (commit içinde güncel veriyle yeniden hesaplanmalı).
 */
export function buildImport(data: Data, rows: string[][], o: ImportOptions, today: ISODate, now = Date.now()): ImportPlan {
  const { drafts, skipped } = readRows(rows, o);
  const lower = (s: string) => s.trim().toLocaleLowerCase('tr');
  const accounts = data.accounts;
  const byName = new Map<string, Account>();
  for (const a of accounts) if (!byName.has(lower(a.name)) || !a.archived) byName.set(lower(a.name), a);
  const findAcc = (name?: string) => (name ? byName.get(lower(name)) : undefined);

  // Kategoriler: ad (ve İngilizce adı) → kategori; tanınmayanlar istenirse eklenir.
  let next: Data = data;
  const catByName = new Map<string, Category>();
  const indexCat = (c: Category) => {
    for (const n of [c.name, categoryName(c, 'en')]) {
      const k = `${c.kind}|${lower(n)}`;
      if (!catByName.has(k) || !c.archived) catByName.set(k, c);
    }
  };
  data.categories.forEach(indexCat);
  const newCats: string[] = [];
  const catFor = (kind: 'expense' | 'income', name?: string): ID => {
    const fallback = kind === 'expense' ? o.expenseCatId : o.incomeCatId;
    if (!name) return fallback;
    // Arşivlenmiş kategori de kayıtta kullanılabilir (yalnız seçim listesinde görünmez).
    const hit = catByName.get(`${kind}|${lower(name)}`);
    if (hit) return hit.id;
    if (!o.createCats || newCats.length >= MAX_NEW_CATS) return fallback;
    try {
      const r = A.addCategory(next, { kind, name, icon: 'dots', color: NEW_CAT_COLORS[newCats.length % NEW_CAT_COLORS.length] });
      next = r.data;
      indexCat(r.category);
      newCats.push(r.category.name);
      return r.category.id;
    } catch {
      return fallback;
    }
  };

  // Hesaplara bağla.
  type Bound = { line: number; draft: TxDraft };
  const bound: Bound[] = [];
  const defaultAcc = accounts.find((a) => a.id === o.defaultAccountId);
  for (const d of drafts) {
    if (d.kind === 'transfer') {
      const from = findAcc(d.accountName);
      const to = findAcc(d.toAccountName);
      if (!from || !to) {
        skipped.push({ line: d.line, key: 'imp.reason.account', vars: { name: (!from ? d.accountName : d.toAccountName) ?? '—' } });
        continue;
      }
      if ((isInvestment(from) && from.asset) || (isInvestment(to) && to.asset)) {
        skipped.push({ line: d.line, key: 'imp.reason.asset' });
        continue;
      }
      bound.push({ line: d.line, draft: { type: 'transfer', amount: d.amount, date: d.date, accountId: from.id, toAccountId: to.id, note: d.note, tags: d.tags } });
      continue;
    }
    let acc = findAcc(d.accountName);
    // "Başkası ödedi" gideri kişi hesabından gelir; diğer türlerde günlük hesap gerekir.
    if (!acc || !(isDaily(acc) || (d.kind === 'expense' && isPerson(acc)))) acc = defaultAcc;
    if (!acc) {
      skipped.push({ line: d.line, key: 'imp.reason.account', vars: { name: d.accountName ?? '—' } });
      continue;
    }
    bound.push({ line: d.line, draft: { type: d.kind, amount: d.amount, date: d.date, accountId: acc.id, categoryId: catFor(d.kind, d.categoryName), note: d.note, tags: d.tags } });
  }

  // Açılışından önce kaydı olan günlük hesaplar.
  const idx = accountIndex(data);
  const earliest = new Map<ID, ISODate>();
  for (const b of bound) {
    for (const id of [b.draft.accountId, b.draft.toAccountId]) {
      const a = id ? idx.get(id) : undefined;
      if (a && isDaily(a) && b.draft.date < a.openingDate && (!earliest.has(a.id) || b.draft.date < earliest.get(a.id)!)) earliest.set(a.id, b.draft.date);
    }
  }
  if (o.shiftOpening) {
    next = { ...next, accounts: next.accounts.map((a) => (earliest.has(a.id) ? { ...a, openingDate: earliest.get(a.id)! } : a)) };
  }

  // Aynı kayıtlar (çokluğu korunarak): var olan her eşleşme bir satırı karşılar.
  const existing = new Map<string, number>();
  for (const t of data.txs) existing.set(dupKey(t), (existing.get(dupKey(t)) ?? 0) + 1);

  const added: Bound[] = [];
  for (const b of bound) {
    const k = dupKey(b.draft);
    const n = existing.get(k) ?? 0;
    if (n > 0) {
      existing.set(k, n - 1);
      skipped.push({ line: b.line, key: 'imp.reason.dup' });
      continue;
    }
    try {
      next = A.addTx(next, b.draft, today, now).data;
      added.push(b);
    } catch (e) {
      skipped.push(e instanceof ActionError ? { line: b.line, text: e.localize(o.lang) } : { line: b.line, text: String(e) });
    }
  }

  // Açılış tarihi geri alındıysa açılış bakiyesi, eski açılıştan önceki içe aktarılan kayıtların etkisi kadar
  // düzeltilir: eski açılış günündeki (ve bugünkü) bakiye değişmez. Kayıt eklenmediyse tarih eski hâline döner.
  const early: ImportPlan['early'] = [];
  if (earliest.size) {
    next = {
      ...next,
      accounts: next.accounts.map((a) => {
        const old = idx.get(a.id);
        if (!old || !earliest.has(a.id)) return a;
        const before = added.filter((b) => b.draft.date < old.openingDate && (b.draft.accountId === a.id || b.draft.toAccountId === a.id));
        early.push({ accountId: a.id, name: a.name, openingDate: old.openingDate, earliest: earliest.get(a.id)!, shifted: o.shiftOpening && before.length > 0 });
        if (!o.shiftOpening) return a;
        if (!before.length) return { ...a, openingDate: old.openingDate };
        const effect = before.reduce((s, b) => s + txEffectOn({ ...b.draft, id: '', seq: 0, createdAt: 0 }, a.id), 0);
        return { ...a, openingDate: before.reduce((m, b) => (b.draft.date < m ? b.draft.date : m), old.openingDate), openingBalance: old.openingBalance - effect };
      }),
    };
  }

  skipped.sort((a, b) => a.line - b.line);
  return { data: next, added, skipped, newCats, early };
}
