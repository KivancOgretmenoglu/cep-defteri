import { describe, expect, it } from 'vitest';
import { emptyData } from './defaults';
import * as A from './actions';
import {
  buildImport, detectDateOrder, detectDelimiter, guessMapping, isOwnFormat, looksLikeHeader, parseAmountCell, parseCSV,
  parseDateCell, type ImportOptions,
} from './csvImport';
import { transactionsCSV } from './backup';
import { dailyBalance } from './ledger';
import type { Data } from './types';

const TODAY = '2026-12-05';
const TL = (n: number) => Math.round(n * 100);

function setup(opening = '2026-11-01'): { d: Data; bank: string; cash: string } {
  let d = emptyData();
  const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: TL(5000), openingDate: opening });
  d = bank.data;
  const cash = A.addAccount(d, { name: 'Nakit', kind: 'cash', openingBalance: TL(300), openingDate: opening });
  return { d: cash.data, bank: bank.account.id, cash: cash.account.id };
}

/** İçe aktarma ekranının yaptığı gibi: başlık ve sütunlar tahmin edilir, gerisi varsayılan. */
function opts(rows: string[][], defaultAccountId: string, over: Partial<ImportOptions> = {}): ImportOptions {
  const hasHeader = looksLikeHeader(rows);
  const body = hasHeader ? rows.slice(1) : rows;
  return {
    hasHeader,
    map: guessMapping(hasHeader ? rows[0] : null, body),
    defaultAccountId,
    expenseCatId: 'e-other',
    incomeCatId: 'i-other',
    positiveAs: 'income',
    createCats: false,
    shiftOpening: false,
    dateOrder: detectDateOrder(body.flat(), 'tr'),
    lang: 'tr',
    ...over,
  };
}

describe('CSV ayrıştırma', () => {
  it('ayraç tahmini tırnak içini saymaz', () => {
    expect(detectDelimiter('a;b;c\n1;2;3')).toBe(';');
    expect(detectDelimiter('a,b\n"1,5",2')).toBe(',');
    expect(detectDelimiter('a\tb\n1\t2')).toBe('\t');
  });

  it('tırnaklı alan, "" kaçışı, satır içi satır sonu, CRLF ve BOM', () => {
    const text = '﻿Tarih;Not\r\n01.11.2026;"Kafe; tatlı"\r\n02.11.2026;"Dedi ki ""selam"""\n03.11.2026;"iki\nsatır"\n\n';
    expect(parseCSV(text)).toEqual([
      ['Tarih', 'Not'],
      ['01.11.2026', 'Kafe; tatlı'],
      ['02.11.2026', 'Dedi ki "selam"'],
      ['03.11.2026', 'iki\nsatır'],
    ]);
  });

  it('tutar: Türkçe ve İngilizce biçimler, eksi, parantez, sondaki eksi, para birimi', () => {
    expect(parseAmountCell('1.234,56')).toBe(123456);
    expect(parseAmountCell('1,234.56')).toBe(123456);
    expect(parseAmountCell('-85,00 TL')).toBe(-8500);
    expect(parseAmountCell('₺85')).toBe(8500);
    expect(parseAmountCell('(85,00)')).toBe(-8500);
    expect(parseAmountCell('85,00-')).toBe(-8500);
    expect(parseAmountCell('+2.000')).toBe(200000);
    expect(parseAmountCell('1.250')).toBe(125000);
    expect(parseAmountCell('12,5')).toBe(1250);
    expect(parseAmountCell('1 250,00')).toBe(125000);
    expect(parseAmountCell('abc')).toBeNull();
    expect(parseAmountCell('')).toBeNull();
    expect(parseAmountCell('1.2.3')).toBeNull();
    expect(parseAmountCell('1,234')).toBe(123400);
  });

  it('tarih: ISO, noktalı, eğik çizgi, ay adı ve saatli', () => {
    expect(parseDateCell('2026-12-05')).toBe('2026-12-05');
    expect(parseDateCell('05.12.2026')).toBe('2026-12-05');
    expect(parseDateCell('5/12/26')).toBe('2026-12-05');
    expect(parseDateCell('12/5/2026', 'mdy')).toBe('2026-12-05');
    expect(parseDateCell('5 Aralık 2026')).toBe('2026-12-05');
    expect(parseDateCell('5 Ara 2026')).toBe('2026-12-05');
    expect(parseDateCell('Dec 5, 2026')).toBe('2026-12-05');
    expect(parseDateCell('2026-12-05T10:30:00')).toBe('2026-12-05');
    expect(parseDateCell('05.12.2026 14:22')).toBe('2026-12-05');
    expect(parseDateCell('31.02.2026')).toBeNull();
    expect(parseDateCell('dün')).toBeNull();
  });

  it('gün/ay sırası: 12’den büyük parça belirler, yoksa dile göre', () => {
    expect(detectDateOrder(['13/01/2026'], 'en')).toBe('dmy');
    expect(detectDateOrder(['01/13/2026'], 'tr')).toBe('mdy');
    expect(detectDateOrder(['01/02/2026'], 'en')).toBe('mdy');
    expect(detectDateOrder(['01/02/2026'], 'tr')).toBe('dmy');
  });
});

describe('sütun eşleme', () => {
  it('banka dökümü: bakiye sütunu tutar sanılmaz', () => {
    expect(guessMapping(['İşlem Tarihi', 'Açıklama', 'Tutar', 'Bakiye'], [])).toMatchObject({ date: 0, note: 1, amount: 2 });
    expect(guessMapping(['Tarih', 'Açıklama', 'Bakiye', 'Tutar'], [])).toMatchObject({ date: 0, note: 1, amount: 3 });
  });

  it('ayrı borç/alacak sütunları', () => {
    const m = guessMapping(['Tarih', 'Açıklama', 'Borç', 'Alacak', 'Bakiye'], []);
    expect(m).toMatchObject({ date: 0, note: 1, out: 2, in: 3 });
    expect(m.amount).toBeUndefined();
  });

  it('“Hedef hesap” “Hesap”tan önce eşlenir; İngilizce başlıklar', () => {
    expect(guessMapping(['Date', 'Type', 'Amount', 'Account', 'To account', 'Category', 'Note'], [])).toEqual({ date: 0, type: 1, amount: 2, account: 3, toAccount: 4, category: 5, note: 6 });
  });

  it('başlıksız dosyada içerikten: tarih, tutar ve en uzun metin', () => {
    const rows = [['05.11.2026', 'Kafe ve tatlı', '-85,00'], ['06.11.2026', 'Market alışverişi', '-240,50']];
    expect(looksLikeHeader(rows)).toBe(false);
    expect(guessMapping(null, rows)).toEqual({ date: 0, amount: 2, note: 1 });
  });

  it('başlık tanıma ve kendi CSV biçimi', () => {
    expect(looksLikeHeader([['Tarih', 'Tutar'], ['01.11.2026', '5']])).toBe(true);
    expect(looksLikeHeader([['Ne', 'Kaç'], ['01.11.2026', '5']])).toBe(true);
    expect(looksLikeHeader([['01.11.2026', '5'], ['02.11.2026', '6']])).toBe(false);
    expect(isOwnFormat(['Tarih', 'Tür', 'Tutar', 'Hesap', 'Hedef hesap', 'Kategori', 'Not'])).toBe(true);
    expect(isOwnFormat(['Date', 'Type', 'Amount', 'Account', 'To account', 'Category'])).toBe(true);
    expect(isOwnFormat(['Tarih', 'Tutar'])).toBe(false);
  });
});

describe('içe aktarma planı', () => {
  const statement = [
    ['Tarih', 'Açıklama', 'Borç', 'Alacak', 'Bakiye'],
    ['03.11.2026', 'Market alışverişi', '250,00', '', '4.750,00'],
    ['05.11.2026', 'Burs', '', '1.500,00', '6.250,00'],
    ['06.11.2026', 'Kafe', '85,50', '', '6.164,50'],
  ];

  it('banka dökümü: borç gider, alacak gelir; bakiye kayıtlarla değişir', () => {
    const { d, bank } = setup();
    const plan = buildImport(d, statement, opts(statement, bank), TODAY);
    expect(plan.skipped).toEqual([]);
    expect(plan.added.map((a) => [a.draft.type, a.draft.amount, a.draft.categoryId, a.draft.note])).toEqual([
      ['expense', TL(250), 'e-other', 'Market alışverişi'],
      ['income', TL(1500), 'i-other', 'Burs'],
      ['expense', TL(85.5), 'e-other', 'Kafe'],
    ]);
    expect(dailyBalance(plan.data)).toBe(TL(5300 - 250 + 1500 - 85.5));
  });

  it('aynı dosya iki kez içe aktarılırsa ikincisinde hiçbir şey eklenmez; çokluk korunur', () => {
    const { d, bank } = setup();
    const rows = [...statement, ['06.11.2026', 'Kafe', '85,50', '', '6.079,00']];
    const first = buildImport(d, rows, opts(rows, bank), TODAY);
    expect(first.added).toHaveLength(4);
    const again = buildImport(first.data, rows, opts(rows, bank), TODAY);
    expect(again.added).toHaveLength(0);
    expect(again.skipped.map((s) => s.key)).toEqual(['imp.reason.dup', 'imp.reason.dup', 'imp.reason.dup', 'imp.reason.dup']);
    // Elde bir "Kafe" varken dosyada iki tane: biri eklenir.
    const one = buildImport(d, statement, opts(statement, bank), TODAY);
    const more = buildImport(one.data, rows, opts(rows, bank), TODAY);
    expect(more.added.map((a) => a.line)).toEqual([5]);
  });

  it('işaretli tutar: eksi gider; artılar seçime göre gelir ya da gider', () => {
    const { d, bank } = setup();
    const rows = [['Tarih', 'Tutar', 'Not'], ['10.11.2026', '-120', 'Kitap'], ['11.11.2026', '2.000', 'Harçlık']];
    const plan = buildImport(d, rows, opts(rows, bank), TODAY);
    expect(plan.added.map((a) => a.draft.type)).toEqual(['expense', 'income']);
    const list = [['Tarih', 'Tutar', 'Not'], ['10.11.2026', '45', 'Kahve'], ['11.11.2026', '120', 'Kitap']];
    const spend = buildImport(d, list, opts(list, bank, { positiveAs: 'expense' }), TODAY);
    expect(spend.added.map((a) => [a.draft.type, a.draft.amount])).toEqual([['expense', TL(45)], ['expense', TL(120)]]);
  });

  it('tür ve kategori sütunu; atlanan satırların gerekçesi', () => {
    const { d, bank } = setup();
    const rows = [
      ['Tarih', 'Tür', 'Tutar', 'Kategori', 'Not'],
      ['2026-11-10', 'Gider', '45', 'Market', 'Ekmek'],
      ['2026-11-10', 'Gider', '60', 'Groceries', 'Meyve'],
      ['2026-11-11', 'Gelir', '500', 'Kira geliri', ''],
      ['2026-11-12', 'İade', '20', 'Market', ''],
      ['2026-11-13', 'Bilinmeyen', '20', '', ''],
      ['2026-11-14', 'Gider', 'abc', '', ''],
      ['dün', 'Gider', '20', '', ''],
      ['2026-11-15', 'Gider', '0', '', ''],
    ];
    const plan = buildImport(d, rows, opts(rows, bank), TODAY);
    expect(plan.added.map((a) => a.draft.categoryId)).toEqual(['e-market', 'e-market', 'i-other']);
    expect(plan.newCats).toEqual([]);
    expect(plan.skipped.map((s) => [s.line, s.key])).toEqual([
      [5, 'imp.reason.refund'],
      [6, 'imp.reason.type'],
      [7, 'imp.reason.amount'],
      [8, 'imp.reason.date'],
      [9, 'imp.reason.zero'],
    ]);
    // İstenirse tanınmayan kategori eklenir.
    const withCats = buildImport(d, rows, opts(rows, bank, { createCats: true }), TODAY);
    expect(withCats.newCats).toEqual(['Kira geliri']);
    const cat = withCats.data.categories.find((c) => c.name === 'Kira geliri')!;
    expect(cat.kind).toBe('income');
    expect(withCats.added[2].draft.categoryId).toBe(cat.id);
  });

  it('hesap adı eşleşir; tanınmayan hesap varsayılana düşer; transferde iki hesap da gerekir', () => {
    const { d, bank, cash } = setup();
    const rows = [
      ['Tarih', 'Tür', 'Tutar', 'Hesap', 'Hedef hesap', 'Not'],
      ['2026-11-10', 'Gider', '30', 'nakit', '', 'Simit'],
      ['2026-11-10', 'Gider', '40', 'Kumbara kutusu', '', 'Çay'],
      ['2026-11-11', 'Transfer', '200', 'Banka', 'Nakit', 'ATM'],
      ['2026-11-12', 'Transfer', '200', 'Banka', 'Yok böyle', ''],
    ];
    const plan = buildImport(d, rows, opts(rows, bank), TODAY);
    expect(plan.added.map((a) => [a.draft.type, a.draft.accountId, a.draft.toAccountId])).toEqual([
      ['expense', cash, undefined],
      ['expense', bank, undefined],
      ['transfer', bank, cash],
    ]);
    expect(plan.skipped).toEqual([{ line: 5, key: 'imp.reason.account', vars: { name: 'Yok böyle' } }]);
  });

  it('açılıştan önceki kayıtlar: seçenek kapalıyken atlanır, açıkken açılış geri alınır ve bugünkü bakiye korunur', () => {
    const { d, bank } = setup();
    const rows = [
      ['Tarih', 'Tutar', 'Not'],
      ['20.10.2026', '-200', 'Eski harcama'],
      ['25.10.2026', '1.000', 'Eski gelir'],
      ['03.11.2026', '-100', 'Yeni harcama'],
    ];
    const before = dailyBalance(d);
    const off = buildImport(d, rows, opts(rows, bank), TODAY);
    expect(off.added.map((a) => a.line)).toEqual([4]);
    expect(off.skipped.map((s) => s.line)).toEqual([2, 3]);
    expect(off.early).toEqual([{ accountId: bank, name: 'Banka', openingDate: '2026-11-01', earliest: '2026-10-20', shifted: false }]);

    const on = buildImport(d, rows, opts(rows, bank, { shiftOpening: true }), TODAY);
    expect(on.added).toHaveLength(3);
    const acc = on.data.accounts.find((a) => a.id === bank)!;
    expect(acc.openingDate).toBe('2026-10-20');
    expect(acc.openingBalance).toBe(TL(5000 + 200 - 1000));
    // Açılıştan önceki kayıtlar bugünkü bakiyeyi değiştirmez; yalnız sonraki harcama düşer.
    expect(dailyBalance(on.data)).toBe(before - TL(100));
    expect(on.early[0].shifted).toBe(true);
  });

  it('kendi CSV dosyası geri okunur: boş veriye hepsi eklenir, aynı veriye hiçbiri', () => {
    let { d, bank, cash } = setup();
    d = A.addTx(d, { type: 'expense', amount: TL(85), date: '2026-11-03', accountId: bank, categoryId: 'e-food', note: 'Kafe; tatlı', tags: ['okul', 'arkadaş'] }, TODAY).data;
    d = A.addTx(d, { type: 'income', amount: TL(1500), date: '2026-11-05', accountId: bank, categoryId: 'i-scholarship' }, TODAY).data;
    d = A.addTx(d, { type: 'transfer', amount: TL(200), date: '2026-11-06', accountId: bank, toAccountId: cash, note: 'ATM' }, TODAY).data;
    const rows = parseCSV(transactionsCSV(d, 'tr'));
    expect(isOwnFormat(rows[0])).toBe(true);
    const fresh = { ...d, txs: [] };
    const plan = buildImport(fresh, rows, opts(rows, bank), TODAY);
    expect(plan.skipped).toEqual([]);
    expect(plan.added.map((a) => [a.draft.type, a.draft.amount, a.draft.categoryId ?? null, a.draft.note ?? null])).toEqual([
      ['expense', TL(85), 'e-food', 'Kafe; tatlı'],
      ['income', TL(1500), 'i-scholarship', null],
      ['transfer', TL(200), null, 'ATM'],
    ]);
    expect(plan.added[0].draft.tags).toEqual(['okul', 'arkadaş']);
    expect(dailyBalance(plan.data)).toBe(dailyBalance(d));
    expect(buildImport(d, rows, opts(rows, bank), TODAY).added).toHaveLength(0);
  });
});
