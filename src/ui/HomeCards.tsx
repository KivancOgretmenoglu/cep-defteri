import { ChevronRight, Moon, PiggyBank, Plus } from 'lucide-react';
import type { Data } from '../domain/types';
import { goalProgress } from '../domain/ledger';
import { dueWishes, wishNight } from '../domain/nightPause';
import { addDays, type ISODate } from '../domain/dates';
import * as A from '../domain/actions';
import { commit, showToast } from '../store/store';
import { catName, formatMoney, hiddenMoney, shortDate } from '../i18n/format';
import { useT } from '../i18n';
import { Progress, SectionHead } from './kit';
import { CatIcon } from './icons';
import { go, openSheet } from './nav';

/**
 * Özet'teki birikim hedefleri: kumbara hedefleri (Koy / Çıkar) ve yatırım hedefleri (Yatırım'a gider).
 * Hedef yoksa tek satırlık bir davet.
 */
export function HomeGoals({ data, hide }: { data: Data; hide: boolean }) {
  const t = useT();
  const M = (v: number) => (hide ? hiddenMoney() : formatMoney(v));
  const goals = data.goals.map((g) => goalProgress(data, g)).filter((g): g is NonNullable<typeof g> => g !== null);
  if (goals.length === 0) {
    return (
      <button className="goal-cta" onClick={() => openSheet({ kind: 'goal', kumbara: true })}>
        <PiggyBank size={20} aria-hidden />
        <span>{t('kumbara.cta')}</span>
        <ChevronRight size={18} aria-hidden />
      </button>
    );
  }
  return (
    <section className="card" aria-labelledby="goals-h">
      <SectionHead id="goals-h" title={t('kumbara.goals')} action={<button className="link" onClick={() => openSheet({ kind: 'goal', kumbara: true })}><Plus size={16} /> {t('common.add')}</button>} />
      <ul className="goal-list">
        {goals.map((g) => {
          const kumbara = !g.goal.accountId;
          return (
            <li key={g.goal.id}>
              <div className="goal-row">
                <span className="goal-row__head">
                  <button className="goal-row__name" onClick={() => openSheet({ kind: 'goal', goalId: g.goal.id })}>
                    {g.goal.title} <span className="tag">{t(kumbara ? 'kumbara.tag' : 'kumbara.investTag')}</span>
                  </button>
                  <span className="goal-row__nums">{M(g.current)} / {M(g.goal.target)}</span>
                </span>
                <Progress value={g.current} max={g.goal.target} tone={g.reached ? 'pos' : kumbara ? 'accent' : 'invest'} label={t('inv.goalLabel', { goal: g.goal.title })} />
                <span className="goal-row__foot">
                  <small>{g.reached ? t('kumbara.reached') : t('kumbara.left', { amount: M(g.goal.target - g.current) })}</small>
                  {kumbara ? (
                    <span className="goal-row__actions">
                      {(g.goal.saved ?? 0) > 0 && (
                        <button className="btn btn--small btn--ghost" onClick={() => openSheet({ kind: 'kumbara', goalId: g.goal.id, mode: 'take' })}>{t('kumbara.take')}</button>
                      )}
                      <button className="btn btn--small btn--secondary" onClick={() => openSheet({ kind: 'kumbara', goalId: g.goal.id, mode: 'put' })}>{t('kumbara.put')}</button>
                    </span>
                  ) : (
                    <button className="link link--small" onClick={() => go('invest')}>{t('nav.invest')} <ChevronRight size={14} aria-hidden /></button>
                  )}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Gece "yarın sor" denen harcamalar: ertesi sabah sorulur. */
export function WishCard({ data, today, hide }: { data: Data; today: ISODate; hide: boolean }) {
  const t = useT();
  const wishes = dueWishes(data, Date.now());
  if (wishes.length === 0) return null;
  const cats = new Map(data.categories.map((c) => [c.id, c]));
  const M = (v: number) => (hide ? hiddenMoney() : formatMoney(v));
  const resolve = (id: string, buy: boolean, msg: string) => {
    const e = commit((d, day) => A.resolveWish(d, id, buy, day), msg);
    if (e) showToast(e, { tone: 'error' });
  };
  return (
    <section className="card wish" aria-labelledby="wish-h">
      <h2 id="wish-h" className="wish__title"><Moon size={18} aria-hidden /> {t('wish.q')}</h2>
      <ul className="wish__list">
        {wishes.map((w) => {
          const night = wishNight(w);
          const cat = cats.get(w.categoryId);
          return (
            <li key={w.id} className="wish__item">
              <span className="wish__what">
                <CatIcon icon={cat?.icon ?? 'dots'} />
                <span>
                  <small>{night === addDays(today, -1) ? t('wish.title') : t('wish.titleOld', { date: shortDate(night) })}</small>
                  <b>{w.note || catName(cat)} · {M(w.amount)}</b>
                </span>
              </span>
              <span className="wish__actions">
                <button className="btn btn--small btn--ghost" onClick={() => resolve(w.id, false, t('night.dropped', { amount: formatMoney(w.amount) }))}>
                  {t('wish.drop')}
                </button>
                <button className="btn btn--small btn--secondary" onClick={() => resolve(w.id, true, t('wish.bought', { amount: formatMoney(w.amount) }))}>
                  {t('wish.buy')}
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
