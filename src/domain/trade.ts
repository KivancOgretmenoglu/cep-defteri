/**
 * Al/Sat penceresinin hesabı (arayüzden bağımsız, saf): miktar ya da TL tutarı + birim fiyattan
 * kaydedilecek {miktar, tutar, birim fiyat} üçlüsü ve satışta yaklaşık kâr/zarar.
 * Kayıt biçimi TxSheet'in yatırım sekmesiyle aynıdır (transfer + unit/qty/unitPrice); veri biçimi değişmez.
 */
import { qtyDecimals, qtyFromAmount, roundQty, valueOf, type AssetUnit } from './assets';
import type { Money } from './money';

export type TradeSide = 'buy' | 'sell';
export type TradeMode = 'qty' | 'amount';

export interface Trade {
  qty: number;
  amount: Money;
  unitPrice: Money;
}

export type TradeProblem = 'price' | 'qty' | 'whole' | 'amount' | 'tooMuch';

/**
 * Miktar modunda: tutar = miktar × fiyat. TL modunda: miktar = tutar ÷ fiyat (birimin ondalığına yuvarlı).
 * Satışta elde olandan fazlası istenirse 'tooMuch'. Eksik/geçersiz girdide sorun kodu döner.
 */
export function computeTrade(i: {
  unit: AssetUnit;
  side: TradeSide;
  mode: TradeMode;
  qty: number | null;
  amount: Money | null;
  price: Money | null;
  held: number;
}): { ok: Trade } | { problem: TradeProblem } {
  if (!i.price || !(i.price > 0)) return { problem: 'price' };
  let qty: number;
  let amount: Money;
  if (i.mode === 'qty') {
    if (i.qty === null || !(i.qty > 0)) return { problem: 'qty' };
    if (qtyDecimals(i.unit) === 0 && !Number.isInteger(i.qty)) return { problem: 'whole' };
    qty = roundQty(i.qty, i.unit);
    if (!(qty > 0)) return { problem: 'qty' };
    amount = valueOf(qty, i.price);
    if (!(amount > 0)) return { problem: 'amount' };
  } else {
    if (!i.amount || !(i.amount > 0)) return { problem: 'amount' };
    const q = qtyFromAmount(i.amount, i.price, i.unit);
    if (q === null) return { problem: 'amount' };
    qty = q;
    amount = i.amount;
  }
  if (i.side === 'sell' && qty > roundQty(i.held, i.unit) + 1e-12) return { problem: 'tooMuch' };
  return { ok: { qty, amount, unitPrice: i.price } };
}

/**
 * Satışın yaklaşık gerçekleşen kâr/zararı: satış tutarı − satılan miktarın ortalama maliyeti.
 * Maliyet bilinmiyorsa (ortalama 0) null.
 */
export function sellGain(trade: Trade, avgCost: Money): Money | null {
  if (!(avgCost > 0)) return null;
  return trade.amount - valueOf(trade.qty, avgCost);
}
