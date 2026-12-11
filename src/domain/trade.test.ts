import { describe, expect, it } from 'vitest';
import { computeTrade, sellGain } from './trade';
import { combineReturns } from './returns';

const base = { side: 'buy' as const, held: 0, amount: null, qty: null };

describe('computeTrade', () => {
  it('miktar modunda tutar = miktar × fiyat, fiyat aynen kalır', () => {
    expect(computeTrade({ ...base, unit: 'gram', mode: 'qty', qty: 2, price: 585000 })).toEqual({ ok: { qty: 2, amount: 1170000, unitPrice: 585000 } });
  });
  it('TL modunda miktar birimin ondalığına yuvarlanır', () => {
    const r = computeTrade({ ...base, unit: 'gram', mode: 'amount', amount: 1000000, price: 585000 });
    expect(r).toEqual({ ok: { qty: 1.709, amount: 1000000, unitPrice: 585000 } });
  });
  it('BIST hissesinde kesirli adet kabul edilmez', () => {
    expect(computeTrade({ ...base, unit: 'BIST:THYAO', mode: 'qty', qty: 1.5, price: 30000 })).toEqual({ problem: 'whole' });
    expect(computeTrade({ ...base, unit: 'BIST:THYAO', mode: 'qty', qty: 10, price: 30000 })).toEqual({ ok: { qty: 10, amount: 300000, unitPrice: 30000 } });
  });
  it('fiyat ya da miktar yoksa sorun kodu döner', () => {
    expect(computeTrade({ ...base, unit: 'gram', mode: 'qty', qty: 2, price: null })).toEqual({ problem: 'price' });
    expect(computeTrade({ ...base, unit: 'gram', mode: 'qty', qty: null, price: 100 })).toEqual({ problem: 'qty' });
    expect(computeTrade({ ...base, unit: 'gram', mode: 'amount', amount: null, price: 100 })).toEqual({ problem: 'amount' });
  });
  it('satışta elde olandan fazlası istenemez, tamamı satılabilir', () => {
    expect(computeTrade({ ...base, side: 'sell', held: 3, unit: 'ceyrek', mode: 'qty', qty: 4, price: 900000 })).toEqual({ problem: 'tooMuch' });
    expect(computeTrade({ ...base, side: 'sell', held: 3, unit: 'ceyrek', mode: 'qty', qty: 3, price: 900000 })).toEqual({ ok: { qty: 3, amount: 2700000, unitPrice: 900000 } });
  });
  it('kriptoda küçük miktarlar', () => {
    const r = computeTrade({ ...base, unit: 'BTC', mode: 'amount', amount: 500000, price: 350000000 });
    expect(r).toEqual({ ok: { qty: 0.00142857, amount: 500000, unitPrice: 350000000 } });
  });
});

describe('sellGain', () => {
  it('satış tutarı − ortalama maliyet', () => {
    expect(sellGain({ qty: 2, amount: 1200000, unitPrice: 600000 }, 500000)).toBe(200000);
    expect(sellGain({ qty: 2, amount: 900000, unitPrice: 450000 }, 500000)).toBe(-100000);
  });
  it('maliyet bilinmiyorsa null', () => {
    expect(sellGain({ qty: 2, amount: 1200000, unitPrice: 600000 }, 0)).toBeNull();
  });
});

describe('combineReturns', () => {
  it('toplar; eksik hesap varsa kısmi', () => {
    const a = { cost: 1000, value: 1200, gain: 200, pct: 20, partial: false };
    const b = { cost: 3000, value: 2800, gain: -200, pct: -6.7, partial: false };
    expect(combineReturns([a, b])).toEqual({ cost: 4000, value: 4000, gain: 0, pct: 0, partial: false });
    expect(combineReturns([a, null])).toEqual({ ...a, partial: true });
    expect(combineReturns([null])).toBeNull();
  });
});
