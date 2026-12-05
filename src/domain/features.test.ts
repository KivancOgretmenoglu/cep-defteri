import { describe, expect, it } from 'vitest';
import { emptyData } from './defaults';
import * as A from './actions';
import * as L from './ledger';
import { dueWishes, isNightHour, shouldAskNight, wishDueAt, wishNight } from './nightPause';
import { mascotMood } from './mood';
import { addDays, weekStart } from './dates';
import type { PriceBook } from './prices';
import type { Data } from './types';
import { tr } from '../i18n/tr';
import { en } from '../i18n/en';
import { translate, type Key } from '../i18n/core';
import { VARIANTS } from '../i18n/variants';

const TODAY = '2026-12-05'; // Cumartesi
const TL = (n: number) => Math.round(n * 100);

function setup(opening = '2026-11-01', balance = 5000) {
  let d = emptyData();
  const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: TL(balance), openingDate: opening });
  d = bank.data;
  return { d, bank: bank.account.id };
}
const spend = (d: Data, accountId: string, amount: number, date: string, categoryId = 'e-food') =>
  A.addTx(d, { type: 'expense', amount: TL(amount), date, accountId, categoryId }, TODAY).data;

describe('gece dürtü molası', () => {
  it('23.00–04.59 gece sayılır', () => {
    expect([22, 23, 0, 4, 5].map(isNightHour)).toEqual([false, true, true, true, false]);
  });

  it('yalnız gece, bugünün yemek/eğlence/giyim gideri için sorar; kapatılabilir', () => {
    const { d, bank } = setup();
    const draft = { type: 'expense' as const, categoryId: 'e-food', date: TODAY, accountId: bank };
    expect(shouldAskNight(d, draft, TODAY, 23)).toBe(true);
    expect(shouldAskNight(d, { ...draft, categoryId: 'e-clothes' }, TODAY, 1)).toBe(true);
    expect(shouldAskNight(d, draft, TODAY, 21)).toBe(false);
    expect(shouldAskNight(d, { ...draft, date: addDays(TODAY, -1) }, TODAY, 23)).toBe(false);
    expect(shouldAskNight(d, { ...draft, categoryId: 'e-market' }, TODAY, 23)).toBe(false);
    expect(shouldAskNight(d, { ...draft, type: 'income', categoryId: 'i-job' }, TODAY, 23)).toBe(false);
    expect(shouldAskNight(A.updateSettings(d, { nightPause: false }), draft, TODAY, 23)).toBe(false);
  });

  it('bekleyen harcama ertesi sabah 08.00’de sorulur', () => {
    const night = new Date(2026, 11, 4, 23, 30).getTime();
    const afterMidnight = new Date(2026, 11, 5, 2, 0).getTime();
    const eight = new Date(2026, 11, 5, 8, 0).getTime();
    expect(wishDueAt(night)).toBe(eight);
    expect(wishDueAt(afterMidnight)).toBe(eight);

    const { d, bank } = setup();
    const r = A.addWish(d, { amount: TL(240), accountId: bank, categoryId: 'e-food', note: 'Gece burger' }, '2026-12-04', night);
    expect(r.data.settings.waitlist).toHaveLength(1);
    expect(dueWishes(r.data, eight - 60_000)).toEqual([]);
    expect(dueWishes(r.data, eight).map((w) => w.id)).toEqual([r.wish.id]);
    expect(wishNight(r.wish)).toBe('2026-12-04');
    const late = A.addWish(d, { amount: TL(100), accountId: bank, categoryId: 'e-fun' }, TODAY, afterMidnight).wish;
    expect(wishNight(late)).toBe('2026-12-04');
  });

  it('sabah karar: alırsa bugünün gideri olur, almazsa yalnız listeden çıkar', () => {
    const { d, bank } = setup();
    const before = L.dailyBalance(d);
    const r = A.addWish(d, { amount: TL(240), accountId: bank, categoryId: 'e-food', note: 'Gece burger', tags: ['gece'] }, '2026-12-04', 1);
    const bought = A.resolveWish(r.data, r.wish.id, true, TODAY, 2);
    expect(bought.settings.waitlist).toEqual([]);
    expect(bought.txs).toHaveLength(1);
    expect(bought.txs[0]).toMatchObject({ type: 'expense', amount: TL(240), date: TODAY, categoryId: 'e-food', note: 'Gece burger', tags: ['gece'] });
    expect(L.dailyBalance(bought)).toBe(before - TL(240));
    const dropped = A.resolveWish(r.data, r.wish.id, false, TODAY);
    expect(dropped.settings.waitlist).toEqual([]);
    expect(dropped.txs).toEqual([]);
    expect(() => A.resolveWish(dropped, r.wish.id, true, TODAY)).toThrow(A.ActionError);
    expect(() => A.addWish(d, { amount: 0, accountId: bank, categoryId: 'e-food' }, TODAY)).toThrow(A.ActionError);
  });
});

describe('eşit bölüşme', () => {
  it('kişi başı pay; artan kuruş kullanıcıda kalır', () => {
    expect(A.equalShares(TL(100), 2)).toEqual([3333, 3333]);
    expect(A.equalShares(TL(90), 1)).toEqual([TL(45)]);
    expect(A.equalShares(TL(300), 3)).toEqual([TL(75), TL(75), TL(75)]);
    expect(A.equalShares(0, 2)).toEqual([]);
    expect(A.equalShares(TL(100), 0)).toEqual([]);
  });
});

describe('kumbara', () => {
  it('yatırım hesabı olmadan hedef; konan para kullanılabilir paradan ayrılır', () => {
    const { d: d0 } = setup();
    const before = L.availability(d0, TODAY).available;
    const g = A.addGoal(d0, { title: 'Konser', target: TL(1500), saved: TL(200) });
    expect(g.goal.accountId).toBeUndefined();
    let d = A.moveGoalMoney(g.data, g.goal.id, TL(300));
    expect(d.goals[0].saved).toBe(TL(500));
    const av = L.availability(d, TODAY);
    expect(av.savings).toBe(TL(500));
    expect(av.available).toBe(before - TL(500));
    expect(L.goalProgress(d, d.goals[0])).toMatchObject({ current: TL(500), pct: 33, reached: false });
    d = A.moveGoalMoney(d, g.goal.id, -TL(500));
    expect(d.goals[0].saved).toBe(0);
    expect(L.availability(d, TODAY).available).toBe(before);
  });

  it('ayrılandan fazlası çıkarılamaz; yatırım hedefinde kumbara işlemi yok; eksi başlangıç olmaz', () => {
    let { d } = setup();
    const inv = A.addAccount(d, { name: 'Fon', kind: 'investment', openingBalance: 0, openingDate: '2026-11-01' });
    d = inv.data;
    const k = A.addGoal(d, { title: 'Kulaklık', target: TL(2000) });
    expect(k.goal.saved).toBe(0);
    expect(() => A.moveGoalMoney(k.data, k.goal.id, -TL(1))).toThrow(A.ActionError);
    expect(() => A.moveGoalMoney(k.data, k.goal.id, 0)).toThrow(A.ActionError);
    const ig = A.addGoal(k.data, { title: 'Yaz okulu', target: TL(10000), accountId: inv.account.id });
    expect(() => A.moveGoalMoney(ig.data, ig.goal.id, TL(100))).toThrow(A.ActionError);
    expect(() => A.addGoal(d, { title: 'X', target: TL(100), saved: -1 })).toThrow(A.ActionError);
  });
});

describe('dönem', () => {
  it('başlangıç günü 1 ise takvim ayı, değilse maaş gününden ertesi ayın bir öncesine', () => {
    expect(L.periodAt(1, TODAY)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(L.periodAt(15, TODAY)).toEqual({ from: '2026-11-15', to: '2026-12-14' });
    expect(L.periodAt(15, '2026-12-15')).toEqual({ from: '2026-12-15', to: '2027-01-14' });
    expect(L.periodAt(28, '2026-03-01')).toEqual({ from: '2026-02-28', to: '2026-03-27' });
    expect(L.periodAt(10, '2027-01-09')).toEqual({ from: '2026-12-10', to: '2027-01-09' });
  });

  it('takip ay ortasında başlasa da dönem, bütçe ve kullanılabilir para ayın 1’inden/maaş gününden başlar', () => {
    let { d } = setup('2026-12-03');
    d = A.updateSettings(d, { monthlyBudget: TL(3100) });
    expect(L.currentPeriod(d, TODAY)).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    const b = L.periodBudget(d, TODAY);
    expect([b.from, b.to, b.daysLeft]).toEqual(['2026-12-01', '2026-12-31', 27]);
    expect(L.availability(d, TODAY).periodEnd).toBe('2026-12-31');
    d = A.updateSettings(d, { periodStartDay: 15 });
    expect(L.periodBudget(d, TODAY).to).toBe('2026-12-14');
    expect(L.availability(d, TODAY).periodEnd).toBe('2026-12-14');
  });

  it('başlangıç günü 1–28 arası olmalı', () => {
    const { d } = setup();
    expect(() => A.updateSettings(d, { periodStartDay: 29 })).toThrow(A.ActionError);
    expect(() => A.updateSettings(d, { periodStartDay: 0 })).toThrow(A.ActionError);
    expect(L.periodStartDay({ ...d, settings: { ...d.settings, periodStartDay: 40 } })).toBe(1);
  });
});

describe('“bu hızla para X’inde biter”', () => {
  it('kullanılabilir para ÷ son 14 tam günün günlük esnek harcaması', () => {
    let { d, bank } = setup('2026-11-20', 3000);
    for (let i = 1; i <= 14; i++) d = spend(d, bank, 140, addDays(TODAY, -i));
    d = spend(d, bank, 500, TODAY); // bugün sayılmaz (yarım gün) ama kullanılabilir paradan düşer
    const r = L.runOut(d, TODAY)!;
    expect(r.pace).toBe(TL(140));
    expect(r.basisDays).toBe(14);
    // 3.000 − 14×140 − 500 = 540 → 3 tam gün
    expect(r.days).toBe(3);
    expect(r.date).toBe('2026-12-08');
    expect(r.enough).toBe(false);
  });

  it('yetiyorsa enough; harcama yoksa, para yoksa ya da takip çok kısaysa hesaplanmaz', () => {
    let { d, bank } = setup('2026-11-20', 30000);
    for (let i = 1; i <= 14; i++) d = spend(d, bank, 100, addDays(TODAY, -i));
    expect(L.runOut(d, TODAY)!.enough).toBe(true);
    expect(L.runOut(setup('2026-11-20').d, TODAY)).toBeNull();
    let poor = setup('2026-11-20', 100);
    poor.d = spend(poor.d, poor.bank, 100, '2026-12-01');
    expect(L.runOut(poor.d, TODAY)).toBeNull();
    let fresh = setup('2026-12-04');
    fresh.d = spend(fresh.d, fresh.bank, 100, '2026-12-04');
    expect(L.runOut(fresh.d, TODAY)).toBeNull();
  });

  /** 540 TL kullanılabilir, günde 140 TL → 8 Ara'da biter (dönem sonu 31 Ara). */
  function shortRun() {
    let { d, bank } = setup('2026-11-20', 3000);
    for (let i = 1; i <= 14; i++) d = spend(d, bank, 140, addDays(TODAY, -i));
    d = spend(d, bank, 500, TODAY);
    const income = (x: Data, amount: number, startDate: string) =>
      A.addPlan(x, { kind: 'income', title: 'Burs', amount: TL(amount), accountId: bank, categoryId: 'i-scholarship', freq: 'monthly', startDate }).data;
    return { d, income };
  }

  it('beklenen gelir kullanılabilir paraya eklenmez ama para bitmeden geliyorsa tahminde ayrıca söylenir', () => {
    const { d, income } = shortRun();
    expect(L.runOut(d, TODAY)!.withExpected).toBeNull();

    // 7 Ara'da 5.000 TL: (540 + 5.000) ÷ 140 = 39 gün → dönem sonuna yetiyor
    const rich = L.runOut(income(d, 5000, '2026-12-07'), TODAY)!;
    expect([rich.date, rich.enough]).toEqual(['2026-12-08', false]);
    expect(rich.withExpected).toEqual({ amount: TL(5000), total: TL(5540), days: 39, date: '2027-01-13', enough: true });
    expect(L.availability(income(d, 5000, '2026-12-07'), TODAY).available).toBe(TL(540));

    // 7 Ara'da 1.000 TL: 1.540 ÷ 140 = 11 gün → 16 Ara, yine yetmiyor
    const some = L.runOut(income(d, 1000, '2026-12-07'), TODAY)!;
    expect(some.withExpected).toEqual({ amount: TL(1000), total: TL(1540), days: 11, date: '2026-12-16', enough: false });

    // 20 Ara'daki gelir para bittikten sonra geliyor: hesaba katılmaz
    expect(L.runOut(income(d, 5000, '2026-12-20'), TODAY)!.withExpected).toBeNull();
  });

  it('maskot: bütçe yolunda ama para yetmiyorsa ikisini birlikte söyler; beklenen gelir yetiriyorsa “yolunda”; bütçe yoksa yargı yok', () => {
    const { d: base, income } = shortRun();
    const short = translate('tr', 'mood.planShort.text');
    // Bütçe yokken yargısız özet: bitiş uyarısı maskota taşınmaz (Özet'teki tahmin satırı yine görünür).
    expect(mascotMood(base, TODAY).text).not.toBe(short);
    // 10.000 TL bütçe: esnek harcama 1.060 TL, ayın %16'sı geçti → tempo yolunda, ama para 8 Ara'da bitiyor.
    const d = A.updateSettings(base, { monthlyBudget: TL(10000) });
    expect(L.periodBudget(d, TODAY).state).toBe('on-track');
    const m = mascotMood(d, TODAY);
    expect([m.text, m.mood]).toEqual([short, 'calm']);
    expect(m.why).toContain('8 Ara');
    expect(m.why).toMatch(/%\d+'/); // bütçe gerekçesi de duruyor
    expect(mascotMood(income(d, 5000, '2026-12-07'), TODAY).text).toBe(translate('tr', 'mood.onTrack.text'));
    const later = mascotMood(income(d, 1000, '2026-12-07'), TODAY);
    expect(later.text).toBe(short);
    expect(later.why).toContain('16 Ara');
    const hidden = mascotMood(A.updateSettings(d, { hideTotals: true }), TODAY);
    expect(hidden.text).toBe(short);
    expect(hidden.why).not.toMatch(/Ara|TL/);
    expect(mascotMood(d, TODAY, 'en').text).toBe(translate('en', 'mood.planShort.text'));
  });
});

describe('haftalık görünüm', () => {
  it('pazartesiden pazara günlük esnek harcama; kalan gün dönem sonunu geçmez', () => {
    let { d, bank } = setup();
    d = spend(d, bank, 100, '2026-11-30'); // pazartesi
    d = spend(d, bank, 50, '2026-12-02');
    d = spend(d, bank, 70, '2026-11-29'); // önceki hafta
    const w = L.weekView(d, TODAY, TL(120), '2026-12-31');
    expect(weekStart(TODAY)).toBe('2026-11-30');
    expect([w.from, w.to]).toEqual(['2026-11-30', '2026-12-06']);
    expect(w.days.map((x) => x.spent)).toEqual([TL(100), 0, TL(50), 0, 0, 0, 0]);
    expect(w.spent).toBe(TL(150));
    expect(w.daysLeft).toBe(2);
    expect(w.left).toBe(TL(240));
    expect(L.weekView(d, TODAY, TL(120), TODAY).daysLeft).toBe(1);
  });
});

describe('durum: lise / üniversite / çalışıyorum', () => {
  const cat = (d: Data, id: string) => d.categories.find((c) => c.id === id)!;

  it('çalışan: kira, maaş, eğitim; burs gizlenir', () => {
    const d = A.setLifeStage(setup().d, 'work');
    expect(d.settings.lifeStage).toBe('work');
    expect([cat(d, 'e-housing').name, cat(d, 'e-school').name, cat(d, 'i-job').name]).toEqual(['Kira', 'Eğitim & kitap', 'Maaş']);
    expect(cat(d, 'i-scholarship').archived).toBe(true);
  });

  it('lise: harçlık, okul & kırtasiye, makyaj eklenir; kira ve faturalar gizlenir (kullanılmadıysa)', () => {
    let { d, bank } = setup();
    d = spend(d, bank, 50, '2026-11-10', 'e-bills');
    d = A.setLifeStage(d, 'school');
    expect([cat(d, 'e-school').name, cat(d, 'i-family').name]).toEqual(['Okul & kırtasiye', 'Harçlık']);
    expect(cat(d, 'e-housing').archived).toBe(true);
    expect(cat(d, 'e-bills').archived).toBeFalsy();
    expect(cat(d, 'e-beauty')).toBeTruthy();
  });

  it('kullanıcının verdiği ad korunur; üniversiteye dönünce varsayılanlar geri gelir', () => {
    let { d } = setup();
    d = A.updateCategory(d, 'e-housing', { name: 'Ev' });
    d = A.setLifeStage(d, 'work');
    expect(cat(d, 'e-housing').name).toBe('Ev');
    d = A.setLifeStage(d, 'uni');
    expect(cat(d, 'i-job').name).toBe('İş geliri');
    expect(cat(d, 'i-scholarship').archived).toBe(false);
    d = A.setLifeStage(A.setLifeStage(d, 'school'), 'uni');
    expect(cat(d, 'e-beauty').archived).toBe(true);
    // Adı değiştirilmiş kategoriye hiç dokunulmaz (lisede de gizlenmedi).
    expect(cat(d, 'e-housing').archived).toBeFalsy();
    expect(cat(d, 'e-bills').archived).toBe(false);
  });

  it('duruma göre kelime farkları: anahtar ve yer tutucular ana sözlükle aynı, İngilizcede Türkçe harf yok', () => {
    const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    const base = { tr, en } as const;
    for (const [stage, langs] of Object.entries(VARIANTS)) {
      for (const lang of ['tr', 'en'] as const) {
        for (const [k, v] of Object.entries(langs![lang])) {
          const b = base[lang][k as Key];
          expect([stage, lang, k, b !== undefined]).toEqual([stage, lang, k, true]);
          if (typeof v === 'string' && typeof b === 'string') expect([k, placeholders(v)]).toEqual([k, placeholders(b)]);
          if (lang === 'en' && typeof v === 'string') expect([k, /[ğüşıöçİĞÜŞÖÇ]/.test(v)]).toEqual([k, false]);
        }
      }
    }
    expect(translate('tr', 'inv.goalsEmpty', { amount: '10.000 TL' }, 'work')).toContain('tatil');
    expect(translate('tr', 'inv.goalsEmpty', { amount: '10.000 TL' }, null)).toBe(translate('tr', 'inv.goalsEmpty', { amount: '10.000 TL' }));
  });
});

describe('yatırımda maliyet ve getiri', () => {
  const book = (gram: number): PriceBook => ({ gram: { buy: TL(gram), sell: TL(gram), at: 0, source: 'live' } });

  function gold(cost?: number) {
    let { d, bank } = setup('2026-11-01', 100000);
    const acc = A.addAccount(d, {
      name: 'Altın', kind: 'investment', openingBalance: 0, openingDate: '2026-11-01',
      asset: { opening: [{ unit: 'gram', qty: 10, price: TL(3000), ...(cost !== undefined ? { cost: TL(cost) } : {}) }] },
    });
    d = acc.data;
    d = A.addTx(d, { type: 'transfer', amount: TL(6000), date: '2026-11-10', accountId: bank, toAccountId: acc.account.id, qty: 2, unit: 'gram', unitPrice: TL(3000) }, TODAY).data;
    return { d, bank, id: acc.account.id };
  }

  it('altın: takip öncesi ödenen tutar ve alımlarla ortalama maliyet, kâr/zarar', () => {
    const { d, id } = gold(25000);
    const acc = d.accounts.find((a) => a.id === id)!;
    expect(acc.asset!.opening[0].cost).toBe(TL(25000));
    const p = L.assetPerformance(d, acc, book(3500))!;
    expect(p.costKnown).toBe(true);
    expect(p.cost).toBe(TL(31000));
    expect(p.value).toBe(TL(42000));
    expect(p.pl).toBe(TL(11000));
    expect(p.plPct).toBeCloseTo(11000 / 31000);
    expect(p.units[0]).toMatchObject({ unit: 'gram', qty: 12, avgCost: Math.round(TL(31000) / 12) });
    expect(p.units[0].purchases.map((x) => [x.opening, x.qty, x.paid])).toEqual([[true, 10, TL(25000)], [false, 2, TL(6000)]]);
  });

  it('satışta ortalama maliyet düşer, fark gerçekleşen kâr/zarardır', () => {
    let { d, bank, id } = gold(25000);
    d = A.addTx(d, { type: 'transfer', amount: TL(14000), date: '2026-11-20', accountId: id, toAccountId: bank, qty: 4, unit: 'gram', unitPrice: TL(3500) }, TODAY).data;
    const p = L.assetPerformance(d, d.accounts.find((a) => a.id === id)!, book(3500))!;
    const removed = Math.round((TL(31000) * 4) / 12);
    expect(p.units[0].qty).toBe(8);
    expect(p.realized).toBe(TL(14000) - removed);
    expect(p.cost).toBe(TL(31000) - removed);
  });

  it('ödenen tutar girilmemişse açılış değeri kullanılır ve belirtilir; fiyat yoksa kâr/zarar yok', () => {
    const { d, id } = gold();
    const acc = d.accounts.find((a) => a.id === id)!;
    const p = L.assetPerformance(d, acc, book(3500))!;
    expect(p.costKnown).toBe(false);
    expect(p.cost).toBe(TL(36000));
    expect(p.units[0].purchases[0].paid).toBeNull();
    const noPrice = L.assetPerformance(d, acc, {})!;
    expect(noPrice.pl === null || noPrice.units.every((u) => u.price !== null)).toBe(true);
    expect(() => A.addAccount(d, { name: 'Altın 2', kind: 'investment', openingBalance: 0, openingDate: '2026-11-01', asset: { opening: [{ unit: 'gram', qty: 1, price: TL(3000), cost: 0 }] } })).toThrow();
  });

  it('TL yatırım: maliyet = takip öncesi katkı + net katkı; basit oran', () => {
    let { d, bank } = setup('2026-11-01', 10000);
    const inv = A.addAccount(d, { name: 'Fon', kind: 'investment', openingBalance: TL(1000), openingDate: '2026-11-01', priorContribution: TL(1000) });
    d = inv.data;
    d = A.addTx(d, { type: 'transfer', amount: TL(500), date: '2026-11-05', accountId: bank, toAccountId: inv.account.id }, TODAY).data;
    d = A.addValuation(d, { accountId: inv.account.id, date: '2026-12-01', value: TL(1800) }, TODAY).data;
    const r = L.investmentReturn(L.investmentState(d, inv.account.id)!)!;
    expect(r).toMatchObject({ basis: TL(1500), value: TL(1800), pl: TL(300) });
    expect(r.plPct).toBeCloseTo(0.2);
    const unknown = A.addAccount(d, { name: 'Eski fon', kind: 'investment', openingBalance: TL(2000), openingDate: '2026-11-01', priorContribution: null });
    expect(L.investmentReturn(L.investmentState(unknown.data, unknown.account.id)!)).toBeNull();
  });
});
