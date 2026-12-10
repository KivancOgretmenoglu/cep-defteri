import { describe, expect, it } from 'vitest';
import { emptyData } from './defaults';
import * as A from './actions';
import * as L from './ledger';
import { returnSummary } from './returns';
import type { PriceBook } from './prices';

const TODAY = '2026-11-18';
const TL = (n: number) => Math.round(n * 100);
const NOW = Date.UTC(2026, 10, 18, 12);

function setup() {
  let d = emptyData();
  const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: TL(100000), openingDate: '2026-09-01' });
  d = bank.data;
  // Elde 10 gram, maliyeti gramı 3.000 TL (alış fiyatıyla girildi)
  const gold = A.addAccount(d, { name: 'Altın', kind: 'investment', openingBalance: 0, openingDate: '2026-09-01', asset: { opening: [{ unit: 'gram', qty: 10, price: TL(3000) }] } });
  d = gold.data;
  const fon = A.addAccount(d, { name: 'Fon', kind: 'investment', openingBalance: TL(5000), openingDate: '2026-09-01', priorContribution: TL(4000) });
  return { d: fon.data, bank: bank.account.id, gold: gold.account.id, fon: fon.account.id };
}

describe('maliyet ve getiri', () => {
  it('altın: açılıştaki alış fiyatı + sonraki alım maliyete girer; güncel fiyatla getiri', () => {
    const s = setup();
    // 5 gram 3.400'den alındı (17.000 TL ödendi)
    const d = A.addTx(s.d, { type: 'transfer', amount: TL(17000), date: '2026-10-01', accountId: s.bank, toAccountId: s.gold, unit: 'gram', qty: 5, unitPrice: TL(3400) }, TODAY).data;
    const book: PriceBook = { gram: { buy: TL(3600), sell: TL(3700), at: NOW, source: 'live' } };
    const r = returnSummary(L.investmentState(d, s.gold, book)!)!;
    expect(r.cost).toBe(TL(47000));
    expect(r.value).toBe(TL(54000));
    expect(r.gain).toBe(TL(7000));
    expect(r.pct).toBeCloseTo((7000 / 47000) * 100, 6);
    expect(r.partial).toBe(false);
  });

  it('altın: güncel fiyat yoksa getiri uydurulmaz', () => {
    const s = setup();
    expect(returnSummary(L.investmentState(s.d, s.gold)!)).toBeNull();
  });

  it('TL hesabı: koyduğun para (takip öncesi + net katkı) ile güncel değer farkı', () => {
    const s = setup();
    const d = A.addTx(s.d, { type: 'transfer', amount: TL(1000), date: '2026-10-01', accountId: s.bank, toAccountId: s.fon }, TODAY).data;
    const r = returnSummary(L.investmentState(d, s.fon)!)!;
    expect(r.cost).toBe(TL(5000));
    expect(r.value).toBe(TL(6000));
    expect(r.gain).toBe(TL(1000));
    expect(r.pct).toBeCloseTo(20, 6);
  });
});
