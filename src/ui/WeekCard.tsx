import { useMemo } from 'react';
import type { Data } from '../domain/types';
import type { ISODate } from '../domain/dates';
import { safePerDay, weekView, type Availability, type BudgetStatus } from '../domain/ledger';
import { formatMoney, hiddenMoney, shortDate } from '../i18n/format';
import { useT } from '../i18n';

/**
 * "Bu hafta" kartı (haftalık görünüm açıkken Özet'te ve Bütçe'de): bu hafta planlı olmayan harcama, Pazar'a
 * (ya da daha erken biterse dönem sonuna) kadar rahat harcanabilecek tutar ve günlük çubuklar. Günlük tutar,
 * kullanılabilir paradan ve kalan bütçeden çıkan iki günlük payın küçüğüdür.
 */
export function WeekCard({ data, today, av, budget, hide }: { data: Data; today: ISODate; av: Availability; budget: BudgetStatus; hide: boolean }) {
  const t = useT();
  const sp = safePerDay(av, budget);
  const w = useMemo(() => weekView(data, today, sp.perDay, av.periodEnd), [data, today, sp.perDay, av.periodEnd]);
  const M = (v: number) => (hide ? hiddenMoney() : formatMoney(v));
  const names = t('week.dayNames').split(',');
  // Çubuk ölçeği: en yüksek gün ya da günlük tutar (çizgi görünür kalsın).
  const scale = Math.max(...w.days.map((d) => d.spent), sp.perDay, 1);
  const endsEarly = av.periodEnd < w.to;
  const list = w.days
    .filter((d) => d.date <= today)
    .map((d, i) => `${names[i]} ${M(d.spent)}`)
    .join(', ');
  const line = sp.perDay > 0 ? Math.min(sp.perDay / scale, 1) : null;
  return (
    <section className="card week" aria-labelledby="week-h">
      <div className="week__head">
        <h2 id="week-h" className="label">{t('week.title')}</h2>
        <span className="receipt__period">{t('period.range', { from: shortDate(w.from), to: shortDate(w.to) })}</span>
      </div>
      <dl className="week__nums">
        <div>
          <dt>{t('week.spent')}</dt>
          <dd>{M(w.spent)}</dd>
        </div>
        <div>
          <dt>{endsEarly ? t('week.leftPeriod', { date: shortDate(av.periodEnd) }) : t('week.left')}</dt>
          <dd className="tone-pos">{M(w.left)}</dd>
        </div>
      </dl>
      <ol className="week__bars" role="img" aria-label={t('week.chartAria', { list })}>
        {line !== null && <span className="week__line" style={{ '--y': line } as React.CSSProperties} aria-hidden />}
        {w.days.map((d, i) => (
          <li key={d.date} className={d.date === today ? 'is-today' : d.date > today ? 'is-future' : d.spent > sp.perDay && sp.perDay > 0 ? 'is-over' : ''} aria-hidden>
            <span className="week__bar"><i style={{ '--h': d.spent / scale } as React.CSSProperties} /></span>
            <span className="week__day">{names[i]}</span>
          </li>
        ))}
      </ol>
      {sp.perDay > 0 && (
        <p className="note-line">
          {t(sp.source === 'budget' ? 'week.noteBudget' : 'week.note', { perDay: M(sp.perDay), n: w.daysLeft })}
        </p>
      )}
    </section>
  );
}
