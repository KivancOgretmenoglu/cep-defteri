/**
 * Yatırım hesabının "maliyet ve getiri" özeti (Yatırım ekranındaki kutucuklar):
 * - Altın/döviz/hisse hesabı: güncel fiyatı olan türlerin ağırlıklı ortalama maliyeti ve kâr/zararı.
 * - TL hesabı: koyduğun para (takip öncesi + net katkı) ve güncel değer farkı.
 * Getiri yüzdesi basit orandır (getiri ÷ maliyet); katkıların zamanını hesaba katmaz.
 */
import type { Money } from './money';
import type { InvestmentState } from './ledger';

export interface ReturnSummary {
  cost: Money;
  value: Money;
  gain: Money;
  /** gain ÷ cost × 100; maliyet 0 ise null. */
  pct: number | null;
  /** Yalnız güncel fiyatı olan türler hesaba katıldı (bazı türler dışarıda kaldı). */
  partial: boolean;
}

export function returnSummary(st: InvestmentState): ReturnSummary | null {
  if (st.asset) {
    const a = st.asset;
    if (a.pnl === null || a.pricedCost <= 0) return null;
    const priced = a.positions.filter((p) => p.pnl !== null);
    const value = priced.reduce((s, p) => s + p.value, 0);
    return { cost: a.pricedCost, value, gain: a.pnl, pct: (a.pnl / a.pricedCost) * 100, partial: priced.length < a.positions.length };
  }
  if (st.basis === null || st.valueDiff === null) return null;
  return { cost: st.basis, value: st.currentValue, gain: st.valueDiff, pct: st.basis > 0 ? (st.valueDiff / st.basis) * 100 : null, partial: false };
}

/**
 * Birden çok hesabın getirisi tek özet: maliyetler, değerler ve getiriler toplanır.
 * Bir hesabın özeti yoksa (maliyeti bilinmiyor) toplam "kısmi" sayılır; hiçbiri yoksa null.
 */
export function combineReturns(rs: (ReturnSummary | null)[]): ReturnSummary | null {
  const ok = rs.filter((r): r is ReturnSummary => r !== null);
  if (ok.length === 0) return null;
  const cost = ok.reduce((s, r) => s + r.cost, 0);
  const value = ok.reduce((s, r) => s + r.value, 0);
  const gain = ok.reduce((s, r) => s + r.gain, 0);
  return { cost, value, gain, pct: cost > 0 ? (gain / cost) * 100 : null, partial: ok.length < rs.length || ok.some((r) => r.partial) };
}
