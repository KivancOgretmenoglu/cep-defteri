/** Yedek (JSON) ve CSV dışa aktarma. Geri yükleme, veriyi kullanmadan önce baştan sona doğrular. */
import type { Data, Lang, Tx } from './types';
import { translator, type Key, type Vars } from '../i18n/core';
import { categoryName } from './defaults';
import { isMoney } from './money';
import { isISODate, todayISO } from './dates';
import { DEFAULT_SETTINGS } from './defaults';
import { accountIndex, assetOverdraft, refundCategory, transferKind } from './ledger';
import { isAssetAccount, isAssetLot, isAssetUnit, isQty, type AssetUnit } from './assets';
import { migrateRawData } from './migrate';

export const APP_ID = 'cep-defteri';

export interface BackupFile {
  app: typeof APP_ID;
  version: 1;
  exportedAt: string;
  data: Data;
}

export function serializeBackup(data: Data, now = new Date()): string {
  const file: BackupFile = { app: APP_ID, version: 1, exportedAt: now.toISOString(), data };
  return JSON.stringify(file, null, 2);
}

type Result = { ok: true; data: Data; exportedAt: string | null } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const optStr = (v: unknown) => v === undefined || isStr(v);

/** Gece molasında bekletilen harcama (Wish) doğru biçimde mi? Hesap/kategori bağı burada aranmaz (onayda denetlenir). */
function isWish(v: unknown): boolean {
  if (!isObj(v)) return false;
  return isStr(v.id) && isMoney(v.amount) && (v.amount as number) > 0 && isStr(v.accountId) && isStr(v.categoryId) && isISODate(v.date) &&
    Number.isFinite(v.createdAt) && optStr(v.note) && (v.tags === undefined || (Array.isArray(v.tags) && v.tags.every(isStr)));
}

/** Yedek dosyasını ayrıştırır ve tüm alanları/ilişkileri doğrular. Hata metni `lang` dilindedir. */
export function parseBackup(text: string, lang: Lang = 'tr'): Result {
  const t = translator(lang);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: t('bk.notJson') };
  }
  if (!isObj(raw) || raw.app !== APP_ID || !isObj(raw.data))
    return { ok: false, error: t('bk.notBackup') };
  if (raw.version !== 1) return { ok: false, error: t('bk.version') };
  // Eski biçimler (ör. tek birimli altın hesabı) doğrulamadan önce güncel biçime çevrilir.
  const d = migrateRawData(raw.data);
  const err = (m: Key, vars?: Vars): Result => ({ ok: false, error: t('bk.corrupt', { detail: t(m, vars) }) });
  if (d.schema !== 1) return err('bk.schema');
  for (const k of ['accounts', 'categories', 'txs', 'valuations', 'plans', 'goals'] as const)
    if (!Array.isArray(d[k])) return err('bk.listMissing', { list: k });
  if (!isObj(d.settings)) return err('bk.settings');
  if (!Number.isSafeInteger(d.nextSeq)) return err('bk.seqCounter');

  const accounts = d.accounts as Record<string, unknown>[];
  const accIds = new Set<string>();
  for (const a of accounts) {
    if (!isObj(a) || !isStr(a.id) || !isStr(a.name) || !['cash', 'bank', 'investment', 'person'].includes(a.kind as string)) return err('bk.account');
    if (!isMoney(a.openingBalance) || !isISODate(a.openingDate)) return err('bk.opening', { name: String(a.name) });
    if (a.priorContribution != null && !isMoney(a.priorContribution)) return err('bk.prior');
    // Altın/döviz hesabı (isteğe bağlı; eski tek birimli biçim yukarıda çevrildi)
    if (a.asset !== undefined && (!isAssetAccount(a.asset) || a.kind !== 'investment')) return err('bk.asset');
    if (a.openingQty !== undefined || a.openingPrice !== undefined) return err('bk.asset');
    if (accIds.has(a.id)) return err('bk.dupAccount');
    accIds.add(a.id);
  }
  const catIds = new Set<string>();
  for (const c of d.categories as unknown[]) {
    if (!isObj(c) || !isStr(c.id) || !isStr(c.name) || !['expense', 'income'].includes(c.kind as string) || !isStr(c.icon) || !isStr(c.color))
      return err('bk.category');
    if (c.limit != null && !isMoney(c.limit)) return err('bk.catLimit');
    catIds.add(c.id);
  }
  const txIds = new Set<string>();
  let maxSeq = 0;
  for (const t of d.txs as unknown[]) {
    if (!isObj(t) || !isStr(t.id) || !['expense', 'income', 'transfer', 'refund'].includes(t.type as string)) return err('bk.tx');
    if (!isMoney(t.amount) || (t.amount as number) <= 0 || !isISODate(t.date) || !Number.isSafeInteger(t.seq)) return err('bk.txAmountDate');
    if (!isStr(t.accountId) || !accIds.has(t.accountId)) return err('bk.txAccount');
    if (t.type === 'transfer' ? !isStr(t.toAccountId) || !accIds.has(t.toAccountId) : !isStr(t.categoryId) || !catIds.has(t.categoryId))
      return err('bk.txTarget');
    if (!optStr(t.note) || !optStr(t.refundOf)) return err('bk.txNote');
    if (t.tags !== undefined && (!Array.isArray(t.tags) || !t.tags.every((x) => isStr(x) && x.length > 0 && x.length <= 24) || t.tags.length > 5)) return err('bk.tags');
    if (t.planRef !== undefined && (!isObj(t.planRef) || !isStr(t.planRef.planId) || !isISODate(t.planRef.due))) return err('bk.planRef');
    if ((t.qty !== undefined && !isQty(t.qty)) || (t.unitPrice !== undefined && (!isMoney(t.unitPrice) || (t.unitPrice as number) <= 0)) || (t.unit !== undefined && !isAssetUnit(t.unit))) return err('bk.assetTx');
    txIds.add(t.id);
    maxSeq = Math.max(maxSeq, t.seq as number);
  }
  for (const t of d.txs as Record<string, unknown>[]) if (t.type === 'refund' && t.refundOf !== undefined && !txIds.has(t.refundOf as string)) return err('bk.refundMissing');
  for (const v of d.valuations as unknown[]) {
    if (!isObj(v) || !isStr(v.id) || !isStr(v.accountId) || !accIds.has(v.accountId) || !isMoney(v.value) || !isISODate(v.date) || !Number.isSafeInteger(v.seq))
      return err('bk.valuation');
    maxSeq = Math.max(maxSeq, v.seq as number);
  }
  for (const p of d.plans as unknown[]) {
    if (!isObj(p) || !isStr(p.id) || !isStr(p.title) || !['expense', 'income', 'transfer'].includes(p.kind as string)) return err('bk.plan');
    if (!isMoney(p.amount) || !isISODate(p.startDate) || !['once', 'weekly', 'monthly', 'yearly'].includes(p.freq as string)) return err('bk.planDetail');
    if (!isStr(p.accountId) || !accIds.has(p.accountId) || !Array.isArray(p.skipped) || !p.skipped.every(isISODate)) return err('bk.planAccount');
    if (p.endDate != null && !isISODate(p.endDate)) return err('bk.planEnd');
    if (p.installments != null && (!Number.isInteger(p.installments) || (p.installments as number) < 2 || (p.installments as number) > 60)) return err('bk.installments');
  }
  for (const g of d.goals as unknown[]) {
    if (!isObj(g) || !isStr(g.id) || !isStr(g.title) || !isMoney(g.target)) return err('bk.goal');
    // Yatırım hedefi bir hesaba bağlıdır; kumbara (hesapsız) yalnız ayrılan tutarı taşır.
    if (g.accountId !== undefined ? !isStr(g.accountId) || !accIds.has(g.accountId) || g.saved !== undefined : g.saved !== undefined && (!isMoney(g.saved) || (g.saved as number) < 0)) return err('bk.goal');
  }
  const semantic = semanticCheck(d as unknown as Data);
  if (semantic) return err(semantic);
  const s = d.settings;
  if (s.monthlyBudget != null && (!isMoney(s.monthlyBudget) || (s.monthlyBudget as number) <= 0)) return err('bk.budget');
  if (s.reserve !== undefined && (!isMoney(s.reserve) || (s.reserve as number) < 0)) return err('bk.reserve');
  if (s.monthEndFloor != null && (!isMoney(s.monthEndFloor) || (s.monthEndFloor as number) < 0)) return err('bk.floor');
  if (s.guideVersion != null && (!Number.isSafeInteger(s.guideVersion) || (s.guideVersion as number) < 0)) return err('bk.guide');
  // Eski sürümün dönem modu ('month' | 'days30') artık kullanılmaz: dönem her zaman ayın 1'i ya da maaş günü
  // başlar (eski "30 gün" seçimi takvim ayına döner); yine de bozuk değer reddedilir.
  if (s.periodMode !== undefined && !['month', 'days30'].includes(s.periodMode as string)) return err('bk.period');
  if (s.periodStartDay !== undefined && (!Number.isInteger(s.periodStartDay) || (s.periodStartDay as number) < 1 || (s.periodStartDay as number) > 28)) return err('bk.period');
  for (const k of ['weeklyView', 'simpleHome', 'nightPause'] as const) if (s[k] !== undefined && typeof s[k] !== 'boolean') return err('bk.settingValue');
  if (s.lifeStage != null && !['school', 'uni', 'work'].includes(s.lifeStage as string)) return err('bk.settingValue');
  if (s.waitlist !== undefined && (!Array.isArray(s.waitlist) || !s.waitlist.every(isWish))) return err('bk.waitlist');
  if (s.theme !== undefined && !['system', 'light', 'dark'].includes(s.theme as string)) return err('bk.theme');
  if (s.lang !== undefined && !['tr', 'en'].includes(s.lang as string)) return err('bk.lang');
  if (s.examUntil != null && !isISODate(s.examUntil)) return err('bk.exam');
  // Eski sürümden kalan Clawd ayarları ve dönem modu taşınmaz.
  const { clawd: _oldClawd, clawdQuips: _oldQuips, periodMode: _oldPeriod, ...rest } = s;
  const settings = {
    ...DEFAULT_SETTINGS,
    ...rest,
    mascot: { ...DEFAULT_SETTINGS.mascot, ...(isObj(s.mascot) ? s.mascot : {}) },
    // Eski sürümden: Clawd espri ayarı
    quips: typeof s.quips === 'boolean' ? s.quips : typeof s.clawdQuips === 'boolean' ? s.clawdQuips : DEFAULT_SETTINGS.quips,
  };
  const data = { ...(d as unknown as Data), settings, nextSeq: Math.max(d.nextSeq as number, maxSeq + 1) };
  return { ok: true, data, exportedAt: isStr(raw.exportedAt) ? raw.exportedAt : null };
}

export type StoredResult = { ok: true; data: Data; issue: string | null } | { ok: false; error: string };

/**
 * Uygulamanın kendi kaydını (bu cihazdaki veri ya da kendi yedek dosyası) okur. Önce tam doğrulama yapılır;
 * geçmezse veri yine de açılır: uygulamanın kendi yazdığı veri, doğrulayıcıdaki bir eksik yüzünden kullanıcıdan
 * saklanmamalı (bir kullanıcının tüm verisi böyle "okunamadı" sayılıp boş ekranla açıldı). Bu durumda yalnız
 * arayüzü bozabilecek kayıtlar ayıklanır: olmayan hesaba/kategoriye bağlı işlem, plan, değerleme; geçersiz ayar
 * varsayılana döner. `issue`: tam doğrulamanın hata metni (kullanıcıya gösterilir, sebebi bulmak için).
 * JSON değilse ya da bu uygulamanın verisi değilse reddedilir.
 */
export function parseStored(text: string, lang: Lang = 'tr'): StoredResult {
  const strict = parseBackup(text, lang);
  if (strict.ok) return { ok: true, data: strict.data, issue: null };
  try {
    const data = salvage(text);
    if (!data) return strict;
    // "Yedek bozuk: …" ön eki burada yanıltıcı (veri açıldı); yalnız sebep kalır.
    const prefix = translator(lang)('bk.corrupt', { detail: '' });
    const issue = strict.error.startsWith(prefix) ? strict.error.slice(prefix.length) : strict.error;
    return { ok: true, data, issue };
  } catch {
    return strict;
  }
}

const KINDS = ['cash', 'bank', 'investment', 'person'];

/** Tam doğrulamayı geçmeyen ama bu uygulamaya ait veriyi kullanılabilir hâle getirir (bkz. parseStored). */
function salvage(text: string): Data | null {
  const raw: unknown = JSON.parse(text);
  if (!isObj(raw) || raw.app !== APP_ID || !isObj(raw.data)) return null;
  const d = migrateRawData(raw.data);
  const list = (k: string): Record<string, unknown>[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter(isObj) : []);
  const uniq = (xs: Record<string, unknown>[]) => {
    const seen = new Set<string>();
    return xs.filter((x) => isStr(x.id) && !seen.has(x.id) && !!seen.add(x.id));
  };
  const money = (v: unknown, def: number) => (isMoney(v) ? v : def);
  const today = todayISO();

  const accounts = uniq(list('accounts'))
    .filter((a) => KINDS.includes(a.kind as string))
    .map((a) => {
      const x: Record<string, unknown> = { ...a, name: isStr(a.name) ? a.name : '?', openingBalance: money(a.openingBalance, 0), openingDate: isISODate(a.openingDate) ? a.openingDate : today };
      if (x.priorContribution != null && !isMoney(x.priorContribution)) x.priorContribution = null;
      delete x.openingQty;
      delete x.openingPrice;
      if (x.asset !== undefined) {
        if (x.kind !== 'investment' || !isObj(x.asset)) delete x.asset;
        else {
          const units = new Set<unknown>();
          const opening = (Array.isArray(x.asset.opening) ? x.asset.opening : [])
            .filter(isObj)
            .map((l) => (l.cost !== undefined && !(isMoney(l.cost) && (l.cost as number) > 0) ? (({ cost: _c, ...r }) => r)(l) : l))
            .filter((l) => isAssetLot(l) && !units.has(l.unit) && !!units.add(l.unit));
          x.asset = { ...x.asset, opening };
        }
      }
      return x;
    });
  const acc = new Map(accounts.map((a) => [a.id as string, a]));

  const categories = uniq(list('categories'))
    .filter((c) => ['expense', 'income'].includes(c.kind as string))
    .map((c) => {
      const x: Record<string, unknown> = { ...c, name: isStr(c.name) ? c.name : '?', icon: isStr(c.icon) ? c.icon : 'dots', color: isStr(c.color) ? c.color : '#8A857C' };
      if (x.limit != null && !(isMoney(x.limit) && (x.limit as number) > 0)) x.limit = null;
      return x;
    });
  const cat = new Map(categories.map((c) => [c.id as string, c]));

  const txs = uniq(list('txs')).filter((t) => {
    if (!['expense', 'income', 'transfer', 'refund'].includes(t.type as string) || !isMoney(t.amount) || !isISODate(t.date)) return false;
    if (!isStr(t.accountId) || !acc.has(t.accountId)) return false;
    return t.type === 'transfer' ? isStr(t.toAccountId) && acc.has(t.toAccountId) : isStr(t.categoryId) && cat.has(t.categoryId);
  });
  const txIds = new Set(txs.map((t) => t.id as string));
  const valuations = uniq(list('valuations')).filter((v) => isStr(v.accountId) && acc.has(v.accountId) && isMoney(v.value) && isISODate(v.date));
  // Sıra numarası bozuk/eksik olanlara yenisi verilir.
  let maxSeq = 0;
  for (const x of [...txs, ...valuations]) if (Number.isSafeInteger(x.seq) && (x.seq as number) > maxSeq) maxSeq = x.seq as number;
  const fixSeq = (x: Record<string, unknown>) => (Number.isSafeInteger(x.seq) && (x.seq as number) >= 1 ? x : { ...x, seq: ++maxSeq });
  const cleanTx = (t: Record<string, unknown>) => {
    const x: Record<string, unknown> = fixSeq(t);
    if (x.note !== undefined && !isStr(x.note)) delete x.note;
    if (x.refundOf !== undefined && (!isStr(x.refundOf) || !txIds.has(x.refundOf))) delete x.refundOf;
    if (x.tags !== undefined) {
      const tags = Array.isArray(x.tags) ? [...new Set(x.tags.filter(isStr).map((g) => g.trim().slice(0, 24)).filter(Boolean))].slice(0, 5) : [];
      if (tags.length) x.tags = tags;
      else delete x.tags;
    }
    if (x.planRef !== undefined && !(isObj(x.planRef) && isStr(x.planRef.planId) && isISODate(x.planRef.due))) delete x.planRef;
    return x;
  };

  const plans = uniq(list('plans'))
    .filter((p) => {
      if (!isStr(p.title) || !['expense', 'income', 'transfer'].includes(p.kind as string) || !isMoney(p.amount) || !isISODate(p.startDate)) return false;
      if (!['once', 'weekly', 'monthly', 'yearly'].includes(p.freq as string) || !isStr(p.accountId) || !acc.has(p.accountId)) return false;
      return p.kind === 'transfer' ? isStr(p.toAccountId) && acc.has(p.toAccountId) : isStr(p.categoryId) && cat.has(p.categoryId);
    })
    .map((p) => {
      const x: Record<string, unknown> = { ...p, skipped: Array.isArray(p.skipped) ? p.skipped.filter(isISODate) : [] };
      if (x.endDate != null && !isISODate(x.endDate)) x.endDate = null;
      if (x.installments != null && !(Number.isInteger(x.installments) && (x.installments as number) >= 2 && (x.installments as number) <= 60)) delete x.installments;
      return x;
    });

  const goals = uniq(list('goals'))
    .filter((g) => isStr(g.title) && isMoney(g.target))
    .map((g) => {
      const x: Record<string, unknown> = { ...g };
      // Hesabı yoksa ya da yatırım hesabı değilse kumbaraya döner (ayrılan 0).
      if (x.accountId !== undefined && !(isStr(x.accountId) && acc.get(x.accountId)?.kind === 'investment')) delete x.accountId;
      if (x.accountId !== undefined) delete x.saved;
      else if (!(isMoney(x.saved) && (x.saved as number) >= 0)) x.saved = 0;
      return x;
    });

  const s: Record<string, unknown> = isObj(d.settings) ? { ...d.settings } : {};
  const bad = (k: string, ok: (v: unknown) => boolean) => {
    if (s[k] !== undefined && s[k] !== null && !ok(s[k])) delete s[k];
  };
  bad('monthlyBudget', (v) => isMoney(v) && v > 0);
  bad('reserve', (v) => isMoney(v) && v >= 0);
  bad('monthEndFloor', (v) => isMoney(v) && v >= 0);
  bad('guideVersion', (v) => Number.isSafeInteger(v) && (v as number) >= 0);
  bad('periodStartDay', (v) => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 28);
  for (const k of ['weeklyView', 'simpleHome', 'nightPause']) bad(k, (v) => typeof v === 'boolean');
  bad('lifeStage', (v) => ['school', 'uni', 'work'].includes(v as string));
  bad('theme', (v) => ['system', 'light', 'dark'].includes(v as string));
  bad('lang', (v) => ['tr', 'en'].includes(v as string));
  bad('examUntil', isISODate);
  if (s.waitlist !== undefined) s.waitlist = Array.isArray(s.waitlist) ? s.waitlist.filter(isWish) : [];
  const { clawd: _oldClawd, clawdQuips: _oldQuips, periodMode: _oldPeriod, ...rest } = s;
  const settings = {
    ...DEFAULT_SETTINGS,
    ...rest,
    mascot: { ...DEFAULT_SETTINGS.mascot, ...(isObj(s.mascot) ? s.mascot : {}) },
    quips: typeof s.quips === 'boolean' ? s.quips : typeof s.clawdQuips === 'boolean' ? s.clawdQuips : DEFAULT_SETTINGS.quips,
  };

  const txsOut = txs.map(cleanTx);
  const valsOut = valuations.map(fixSeq);
  const nextSeq = Math.max(Number.isSafeInteger(d.nextSeq) ? (d.nextSeq as number) : 1, maxSeq + 1);
  return { ...d, schema: 1, accounts, categories, txs: txsOut, valuations: valsOut, plans, goals, settings, nextSeq } as unknown as Data;
}

/**
 * Yapısal olarak doğru ama anlamca bozuk yedekleri yakalar (uygulamanın kendisinin asla üretmeyeceği durumlar):
 * negatif değerler, yinelenen kimlikler, kendine transfer, kuralsız iadeler, yanlış hesap türü vb.
 */
function semanticCheck(d: Data): Key | null {
  const dup = (xs: { id: string }[]) => new Set(xs.map((x) => x.id)).size !== xs.length;
  if (dup(d.accounts) || dup(d.categories) || dup(d.txs) || dup(d.valuations) || dup(d.plans) || dup(d.goals)) return 'bk.dupId';
  const seqs = [...d.txs.map((t) => t.seq), ...d.valuations.map((v) => v.seq)];
  if (new Set(seqs).size !== seqs.length || seqs.some((q) => q < 1)) return 'bk.seq';
  const acc = accountIndex(d);
  const cat = new Map(d.categories.map((c) => [c.id, c]));
  for (const a of d.accounts) {
    if (a.kind === 'investment' && a.openingBalance < 0) return 'bk.invOpeningNeg';
    if (a.priorContribution != null && a.priorContribution < 0) return 'bk.priorNeg';
  }
  for (const c of d.categories) if (c.limit != null && c.limit <= 0) return 'bk.catLimit';
  const txById = new Map(d.txs.map((t) => [t.id, t]));
  const refunded = new Map<string, number>();
  for (const t of d.txs) {
    const a = acc.get(t.accountId)!;
    if (t.date < a.openingDate) return 'bk.beforeStart';
    if (t.type === 'transfer') {
      const to = acc.get(t.toAccountId!)!;
      if (to.id === a.id) return 'bk.selfTransfer';
      if (a.kind === 'investment' && to.kind === 'investment') return 'bk.invInv';
      if ((a.kind === 'person' || to.kind === 'person') && (a.kind === 'investment' || to.kind === 'investment' || a.kind === to.kind)) return 'bk.personTransfer';
      if (t.date < to.openingDate) return 'bk.beforeStart';
      // Altın/döviz hesabına giren/çıkan transfer miktar ve fiyat taşır; diğerleri taşımaz.
      const assetSide = (to.kind === 'investment' && to.asset) || (a.kind === 'investment' && a.asset);
      if (assetSide ? t.unit === undefined || t.qty === undefined || t.unitPrice === undefined : t.unit !== undefined || t.qty !== undefined || t.unitPrice !== undefined) return 'bk.assetTx';
    } else {
      if (t.unit !== undefined || t.qty !== undefined || t.unitPrice !== undefined) return 'bk.assetTx';
      if (a.kind === 'investment') return 'bk.invIncomeExpense';
      if (a.kind === 'person' && t.type !== 'expense') return 'bk.personIncome';
      if (cat.get(t.categoryId!)!.kind !== (t.type === 'income' ? 'income' : 'expense')) return 'bk.catKind';
    }
    if (t.type === 'refund') {
      const o = t.refundOf ? txById.get(t.refundOf) : undefined;
      if (!o || o.type !== 'expense' || o.id === t.id) return 'bk.refundLink';
      if (t.date < o.date) return 'bk.refundBefore';
      const sumR = (refunded.get(o.id) ?? 0) + t.amount;
      if (sumR > o.amount) return 'bk.refundTooMuch';
      refunded.set(o.id, sumR);
    } else if (t.refundOf !== undefined) return 'bk.onlyRefundLinks';
  }
  // Altın/döviz: hiçbir anda bir birimden elde olandan fazlası satılmış olamaz.
  for (const a of d.accounts) if (a.asset && assetOverdraft(d, a)) return 'bk.assetOverdraw';
  for (const v of d.valuations) {
    if (v.value < 0) return 'bk.negValue';
    if (acc.get(v.accountId)!.kind !== 'investment') return 'bk.valNotInv';
  }
  for (const p of d.plans) {
    if (p.amount <= 0) return 'bk.planAmount';
    const a = acc.get(p.accountId)!;
    if (p.kind === 'transfer') {
      const to = p.toAccountId ? acc.get(p.toAccountId) : undefined;
      if (!to || to.id === a.id || (a.kind === 'investment' && to.kind === 'investment') || a.kind === 'person' || to.kind === 'person') return 'bk.planTarget';
    } else {
      const c = p.categoryId ? cat.get(p.categoryId) : undefined;
      if (!c || c.kind !== p.kind || a.kind === 'investment' || a.kind === 'person') return 'bk.planCatAcc';
    }
  }
  for (const g of d.goals) {
    if (g.target <= 0 || (g.accountId !== undefined && acc.get(g.accountId)!.kind !== 'investment')) return 'bk.goalInvalid';
  }
  return null;
}

// ───────────────────────── CSV ─────────────────────────

/** Ayraç: Türkçede noktalı virgül (Türkçe Excel), İngilizcede virgül. */
const csvSep = (lang: Lang) => (lang === 'en' ? ',' : ';');
const csvCell = (v: string, lang: Lang = 'tr') => ((lang === 'en' ? /[",\n\r]/ : /[";\n\r]/).test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const csvRows = (rows: string[][], lang: Lang) => '﻿' + rows.map((r) => r.map((c) => csvCell(c, lang)).join(csvSep(lang))).join('\r\n') + '\r\n';
/** Tutar, Excel'in sayı olarak tanıyacağı biçimde: binlik ayırıcısız; Türkçede virgüllü, İngilizcede noktalı ondalık. */
const csvAmount = (k: number, lang: Lang = 'tr') => {
  const sign = k < 0 ? '-' : '';
  const a = Math.abs(k);
  return `${sign}${Math.floor(a / 100)}${lang === 'en' ? '.' : ','}${String(a % 100).padStart(2, '0')}`;
};

export function txTypeLabel(t: Tx, data: Data, lang: Lang = 'tr'): string {
  const T = translator(lang);
  if (t.type === 'expense') return accountIndex(data).get(t.accountId)?.kind === 'person' ? T('csv.type.expenseOther') : T('csv.type.expense');
  if (t.type === 'income') return T('csv.type.income');
  if (t.type === 'refund') return T('csv.type.refund');
  const k = transferKind(t, accountIndex(data));
  if (k === 'debt') return T('csv.type.debt');
  return k === 'contribution' ? T('csv.type.contribution') : k === 'withdrawal' ? T('csv.type.withdrawal') : T('csv.type.transfer');
}

/**
 * İşlemleri CSV olarak verir (UTF-8 BOM'lu). Türkçede noktalı virgül ayraçlı (Türkçe Excel doğrudan açar),
 * İngilizcede virgül ayraçlı ve noktalı ondalık.
 */
export function transactionsCSV(data: Data, lang: Lang = 'tr'): string {
  const T = translator(lang);
  const acc = accountIndex(data);
  const cats = new Map(data.categories.map((c) => [c.id, c]));
  const txById = new Map(data.txs.map((t) => [t.id, t]));
  // Altın/döviz işlemi varsa miktar, birim ve birim fiyat sütunları eklenir (yoksa CSV eskisiyle aynı).
  const withQty = data.txs.some((t) => t.qty !== undefined);
  const qtyCell = (q: number) => (lang === 'en' ? String(q) : String(q).replace('.', ','));
  const unitCell = (u: AssetUnit | undefined) => (u ? T(`asset.unit.${u}`) : '');
  const header = [T('csv.date'), T('csv.type'), T('csv.amount'), T('csv.account'), T('csv.toAccount'), T('csv.category'), T('csv.note'), T('csv.planned'), T('csv.tags'), ...(withQty ? [T('csv.qty'), T('csv.unit'), T('csv.unitPrice')] : [])];
  const rows = [...data.txs]
    .sort((a, b) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1))
    .map((t) => {
      const catId = t.type === 'refund' ? refundCategory(t, txById) : t.categoryId;
      return [
        t.date,
        txTypeLabel(t, data, lang),
        csvAmount(t.amount, lang),
        acc.get(t.accountId)?.name ?? '',
        t.toAccountId ? acc.get(t.toAccountId)?.name ?? '' : '',
        catId ? (cats.get(catId) ? categoryName(cats.get(catId)!, lang) : '') : '',
        t.note ?? '',
        t.planRef ? T('csv.yes') : '',
        (t.tags ?? []).join(', '),
        ...(withQty ? [t.qty !== undefined ? qtyCell(t.qty) : '', unitCell(t.unit), t.unitPrice !== undefined ? csvAmount(t.unitPrice, lang) : ''] : []),
      ];
    });
  return csvRows([header, ...rows], lang);
}

export function valuationsCSV(data: Data, lang: Lang = 'tr'): string {
  const T = translator(lang);
  const acc = accountIndex(data);
  const rows = [...data.valuations]
    .sort((a, b) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1))
    .map((v) => [v.date, acc.get(v.accountId)?.name ?? '', csvAmount(v.value, lang), v.note ?? '']);
  return csvRows([[T('csv.date'), T('csv.invAccount'), T('csv.value'), T('csv.note')], ...rows], lang);
}
