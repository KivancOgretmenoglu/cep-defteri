/**
 * Haftalık özet (Raporlar'daki "Bu hafta" kartı ve pazar bildirimi aynı hesabı kullanır):
 * pazartesi–pazar günlük harcama, geçen haftayla fark, en çok harcanan kategori ve gün.
 */
import type { Data, ID } from './types';
import type { Money } from './money';
import { addDays, weekStart, type ISODate } from './dates';
import { rangeSummary } from './ledger';

export interface WeekDay {
  date: ISODate;
  spending: Money;
  today: boolean;
  future: boolean;
}

export interface WeekView {
  from: ISODate;
  to: ISODate;
  days: WeekDay[];
  total: Money;
  income: Money;
  prevTotal: Money;
  /** Geçen haftaya göre yüzde değişim; geçen hafta harcama yoksa null. */
  changePct: number | null;
  top: { id: ID; amount: Money } | null;
  /** En çok harcanan gün (harcama yoksa null). */
  peak: ISODate | null;
}

export function weekView(data: Data, today: ISODate): WeekView {
  const from = weekStart(today);
  const to = addDays(from, 6);
  const days: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(from, i);
    return { date, spending: date > today ? 0 : Math.max(0, rangeSummary(data, date, date).spending), today: date === today, future: date > today };
  });
  const cur = rangeSummary(data, from, to);
  const prev = rangeSummary(data, addDays(from, -7), addDays(from, -1));
  let top: WeekView['top'] = null;
  for (const [id, v] of cur.spendingByCategory) if (v > 0 && (!top || v > top.amount)) top = { id, amount: v };
  const peakDay = days.reduce<WeekDay | null>((b, d) => (d.spending > 0 && (!b || d.spending > b.spending) ? d : b), null);
  return {
    from,
    to,
    days,
    total: cur.spending,
    income: cur.income,
    prevTotal: prev.spending,
    changePct: prev.spending > 0 ? Math.round(((cur.spending - prev.spending) / prev.spending) * 100) : null,
    top,
    peak: peakDay?.date ?? null,
  };
}
