import { useMemo, useState } from 'react';
import { Settings, ChevronRight, Plus, Sprout, Info, Eye, EyeOff, HandCoins, ScrollText, ChartLine, ChartColumn, Hourglass } from 'lucide-react';
import { monthOf } from '../domain/dates';
import { formatMoney, hiddenMoney, monthLabel, monthName, shortDate } from '../i18n/format';
import { useT } from '../i18n';
import {
  availability, balanceSeries, cashBalance, dailyBalance, debtTotals, investmentTotal, isDaily, isInvestment, monthSummary, pendingReportCard, periodBudget, periodStartDay, personBalances, runOut, upcomingOutflows, pendingUntil, trackingStart,
} from '../domain/ledger';
import { usePrices } from '../store/prices';
import * as A from '../domain/actions';
import { commit } from '../store/store';
import { mascotEvent } from '../mascot/events';
import { BalanceChart } from '../ui/BalanceChart';
import { DueRow } from '../ui/DueRow';
import { mascotMood } from '../domain/mood';
import { spendingPlan } from '../domain/spendingPlan';
import { SpendingChart } from '../ui/SpendingChart';
import { addDays } from '../domain/dates';
import { Amount, AnimatedMoney, Collapsible, Progress, SectionHead } from '../ui/kit';
import { WeekCard } from '../ui/WeekCard';
import { HomeGoals, WishCard } from '../ui/HomeCards';
import { useListSettle } from '../ui/motion';
import { MascotNote, SceneEmpty } from '../mascot/MascotNote';
import { Rings } from '../ui/Rings';
import { TxRow } from '../ui/TxRow';
import { go, openSheet } from '../ui/nav';
import { useData, useLookups } from '../ui/hooks';
import { ACCOUNT_ICONS } from '../ui/icons';
import { BackupReminderCard } from '../native/BackupReminder';
import { Sky } from '../ui/Sky';
import { GuideInvite } from '../guide/Invite';

export function Home() {
  const t = useT();
  const lang = t.lang;
  const { data, today } = useData();
  const lookups = useLookups(data);
  const month = monthOf(today);
  const d = useMemo(() => {
    const av = availability(data, today);
    const mood = mascotMood(data, today, lang);
    const sum = monthSummary(data, month);
    // Bütçe sekmesi, grafik ve halkalarla aynı dönem (ayın 1'i ya da maaş günü).
    const budget = periodBudget(data, today);
    // "Önümüzdeki 7 gün": bugün + 7 gün ("7 gün sonra" etiketli kalem de dahil).
    const up = upcomingOutflows(data, today, 8);
    const ro = runOut(data, today, av);
    const soon = pendingUntil(data, addDays(today, 14)).slice(0, 6);
    const start = trackingStart(data);
    const from = start && start > addDays(today, -29) ? start : addDays(today, -29);
    const spark = start ? balanceSeries(data, from, today) : [];
    // Küçük grafik: plan (bütçe ya da ay sonu tabanı) varsa bu dönemin harcama eğrisi ve planı; yoksa bakiye.
    const sp = start ? spendingPlan(data, today) : null;
    const spend = sp && sp.source !== null ? sp : null;
    const card = pendingReportCard(data, today);
    return { av, mood, sum, budget, up, soon, spark, spend, card, ro };
  }, [data, today, month, lang]);
  const { av, mood, sum, budget, soon, ro } = d;
  const [why, setWhy] = useState(false);
  const dailyAccs = data.accounts.filter((a) => isDaily(a) && (!a.archived || cashBalance(data, a.id) !== 0));
  const invAccs = data.accounts.filter((a) => isInvestment(a) && !a.archived);
  const recent = [...data.txs].sort((a, b) => (a.date === b.date ? b.seq - a.seq : a.date < b.date ? 1 : -1)).slice(0, 5);
  const recentRef = useListSettle<HTMLUListElement>(recent.map((x) => x.id));
  const daily = dailyBalance(data);
  const priceBook = usePrices().book;
  const invTotal = investmentTotal(data, priceBook);
  const hide = data.settings.hideTotals;
  const people = personBalances(data).filter((p) => p.balance !== 0 || !p.account.archived);
  const debts = debtTotals(data);
  const toggleHide = () => {
    commit((x) => A.updateSettings(x, { hideTotals: !hide }));
    mascotEvent({ type: 'hide-totals', hidden: !hide });
  };
  const H = (v: number) => (hide ? hiddenMoney() : formatMoney(v));
  const payday = periodStartDay(data) !== 1;
  const periodText = payday ? t('home.periodPayday', { date: shortDate(av.periodEnd) }) : t('home.periodMonth', { month: monthName(monthOf(av.periodEnd)) });
  const simple = data.settings.simpleHome;
  const weekly = data.settings.weeklyView && av.confidence !== 'none';
  // Bütçeden çıkan günlük pay farklıysa iki rakam birbirine bağlanır (küçük olanı esas alınır).
  const budgetPerDay = budget.budget !== null && budget.daysLeft > 0 && av.available > 0 && budget.perDay !== av.perDay ? budget.perDay : null;
  const upMixed = d.up.items.some((o) => o.plan.kind === 'transfer');
  // Kullanılabilir paranın kırılımı; gizlemede tüm tutarlar gizlenir.
  const receiptLines = (
      <dl className="receipt__lines">
        <div>
          <dt>{t('home.inDaily')}</dt>
          <dd><AnimatedMoney value={av.dailyBalance} hide={hide} /></dd>
        </div>
        <div>
          <dt>
            − {t('home.upcomingPayments')}{av.payments.length ? ` (${av.payments.length})` : ''}
          </dt>
          <dd>{H(av.paymentsTotal)}</dd>
        </div>
        {av.transfersTotal > 0 && (
          <div>
            <dt>− {t('home.plannedInvest')}</dt>
            <dd>{H(av.transfersTotal)}</dd>
          </div>
        )}
        {av.reserve > 0 && (
          <div>
            <dt>− {t('home.reserve')}</dt>
            <dd>{H(av.reserve)}</dd>
          </div>
        )}
        {av.savings > 0 && (
          <div>
            <dt>− {t('kumbara.line')}</dt>
            <dd>{H(av.savings)}</dd>
          </div>
        )}
      {av.debtsOwed > 0 && (
          <div>
            <dt>− {t('home.debtsOwed')}</dt>
            <dd>{H(av.debtsOwed)}</dd>
          </div>
        )}
        <div className="receipt__total">
          <dt>= {t('home.availableShort')}</dt>
          <dd><AnimatedMoney value={av.available} hide={hide} /></dd>
        </div>
      </dl>
  );

  return (
    <div className="screen screen--home">
      <header className="screen-head sky-head">
        <Sky />
        <div>
          <p className="eyebrow">{monthLabel(month)}</p>
          <h1 className="wordmark">Cep Defteri</h1>
        </div>
        <div className="head-actions">
          <button className="icon-btn only-phone" data-tour="reports" onClick={() => go('reports')} aria-label={t('nav.reports')} title={t('nav.reports')}>
            <ChartColumn size={22} />
          </button>
          <button className="icon-btn" data-tour="eye" onClick={toggleHide} aria-pressed={hide} aria-label={hide ? t('home.showBalances') : t('home.hideBalances')} title={hide ? t('home.showBalances') : t('home.hideBalances')}>
            {hide ? <EyeOff size={22} /> : <Eye size={22} />}
          </button>
          <button className="icon-btn only-phone" data-tour="settings" onClick={() => go('settings')} aria-label={t('nav.settings')}>
            <Settings size={22} />
          </button>
        </div>
      </header>

      {/* Sade Özet'te karne daveti yok; karne Raporlar'da da açılır. Yedek hatırlatması güvenlik için kalır. */}
      {d.card && !simple && (
        <button className="report-prompt" onClick={() => openSheet({ kind: 'reportCard', month: d.card! })}>
          <ScrollText size={20} aria-hidden />
          <span><b>{t('home.cardReady', { month: monthName(d.card) })}</b><small>{t('home.cardSub')}</small></span>
          <ChevronRight size={18} aria-hidden />
        </button>
      )}

      <MascotNote
        mood={mood.mood}
        text={mood.text}
        why={mood.why}
        outfit={hide ? 'spy' : data.settings.mascot.outfit}
        action={
          mood.focus === 'accounts' ? <button className="link link--small" onClick={() => openSheet({ kind: 'account' })}>{t('home.addAccount')}</button>
          : mood.focus === 'add' ? <button className="link link--small" onClick={() => openSheet({ kind: 'add' })}>{t('home.firstEntry')}</button>
          : mood.focus === 'upcoming' ? <a className="link link--small" href="#yaklasan">{t('home.seeUpcoming')}</a>
          : mood.focus === 'budget' ? <button className="link link--small" onClick={() => go('budget')}>{t('home.seeBudget')}</button>
          : mood.focus === 'goal' ? <button className="link link--small" onClick={() => go('invest')}>{t('home.seeGoal')}</button>
          : null
        }
      />

      <GuideInvite />
      <BackupReminderCard />
      <WishCard data={data} today={today} hide={hide} />

      <div className="home-grid">
        <section className="card receipt" aria-labelledby="avail-h">
          <div className="receipt__top">
            <h2 id="avail-h" className="label">{t('home.available')}</h2>
            <span className="receipt__period">{periodText}</span>
          </div>
          {av.confidence === 'none' ? (
            <p className="muted">{t('home.availableEmpty')}</p>
          ) : (
            <>
              <div className="receipt__hero">
                <Amount value={av.available} size="xl" hide={hide} animate className={av.available < 0 && !hide ? 'tone-warn' : ''} />
                <button className="icon-btn icon-btn--small" onClick={toggleHide} aria-label={hide ? t('home.showBalances') : t('home.hideBalances')}>{hide ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              {av.available > 0 && <p className="receipt__perday">{t('home.perDayPre')} <b><AnimatedMoney value={av.perDay} hide={hide} /></b>{t('home.perDayPost')} · {t('common.days', { n: av.daysLeft })}</p>}
              {budgetPerDay !== null && <p className="receipt__link">{t('home.perDayLink', { amount: H(budgetPerDay) })}</p>}
              {/* Bakiye gizliyken bitiş tahmini hiç gösterilmez: tarih de bakiyeyi ele verir. */}
              {ro && !hide && (
                <>
                  <p className={`receipt__runout ${ro.enough || ro.withExpected?.enough ? '' : 'is-short'}`}>
                    <Hourglass size={15} aria-hidden />
                    <span>
                      {ro.enough
                        ? t('runout.enough', { pace: formatMoney(ro.pace) })
                        : ro.withExpected?.enough
                          ? t('runout.shortExpEnough', { amount: formatMoney(ro.withExpected.amount), pace: formatMoney(ro.pace), date: shortDate(ro.date) })
                          : ro.withExpected
                            ? t('runout.shortExpLater', { pace: formatMoney(ro.pace), date: shortDate(ro.date), amount: formatMoney(ro.withExpected.amount), date2: shortDate(ro.withExpected.date) })
                            : t('runout.short', { pace: formatMoney(ro.pace), date: shortDate(ro.date) })}{' '}
                      <button className="link link--small" aria-expanded={why} onClick={() => setWhy(!why)}>{t('common.why')}</button>
                    </span>
                  </p>
                  {why && (
                    <p className="receipt__note">
                      <Info size={14} aria-hidden />{' '}
                      {t('runout.why', { n: ro.basisDays, pace: formatMoney(ro.pace), available: formatMoney(av.available), days: ro.days })}
                      {ro.withExpected && t('runout.whyExpected', { amount: formatMoney(ro.withExpected.amount), total: formatMoney(ro.withExpected.total), pace: formatMoney(ro.pace), days: ro.withExpected.days })}
                    </p>
                  )}
                </>
              )}
              {simple ? <Collapsible summary={t('simple.how')}>{receiptLines}</Collapsible> : receiptLines}
              {av.debtsReceivable > 0 && (
                <p className="receipt__note">
                  <Info size={14} aria-hidden /> {t('home.receivableNote', { amount: H(av.debtsReceivable) })}
                </p>
              )}
              {av.expectedTotal > 0 && (
                <p className="receipt__note">
                  <Info size={14} aria-hidden /> {t('home.expectedNote', { amount: H(av.expectedTotal) })}
                </p>
              )}
              {av.confidence === 'partial' && (
                <p className="receipt__note">
                  <Info size={14} aria-hidden /> {t('home.partialNote')}{' '}
                  <button className="link link--small" onClick={() => openSheet({ kind: 'plan' })}>{t('home.addPayment')}</button>
                </p>
              )}
            </>
          )}
        </section>

        {weekly && <WeekCard data={data} today={today} av={av} budget={budget} hide={hide} />}

        {/* Önce para (asıl soru: ne kadar harcayabilirim), halkalar onun altında */}
        {!simple && <Rings />}

        <HomeGoals data={data} hide={hide} />

        <section className="card" id="yaklasan" aria-labelledby="up-h">
          <SectionHead id="up-h" title={t('home.upcoming')} action={<button className="link" onClick={() => go('budget')}>{t('home.plans')} <ChevronRight size={16} /></button>} />
          {soon.length === 0 ? (
            <p className="muted">
              {t('home.noUpcoming')}{' '}
              <button className="link link--small" onClick={() => openSheet({ kind: 'plan' })}>{t('home.addPlan')}</button>
            </p>
          ) : (
            <ul className="due-list">
              {soon.map((o) => <DueRow key={o.plan.id + o.due} o={o} today={today} accounts={lookups.accounts} hide={hide} />)}
            </ul>
          )}
          {d.up.total > 0 && <p className="note-line">{t(upMixed ? 'home.next7Mixed' : 'home.next7', { amount: H(d.up.total) })}{d.up.overdue.length ? t('home.overdueSuffix', { n: d.up.overdue.length }) : ''}.</p>}
        </section>
        {!simple && <>
        <section className="month-stats" aria-label={t('home.monthSummary', { month: monthName(month) })}>
          <button className="stat" onClick={() => go('tx', { filter: { month, kind: 'income' } })}>
            <span className="stat__label">{t('home.statIncome')}</span>
            <Amount value={sum.income} size="md" tone="pos" hide={hide} animate />
            <span className="stat__hint">{t('home.statIncomeHint')}</span>
          </button>
          <button className="stat" onClick={() => go('tx', { filter: { month, kind: 'expense' } })}>
            <span className="stat__label">{t('home.statSpending')}</span>
            <Amount value={sum.spending} size="md" hide={hide} animate />
            <span className="stat__hint">{sum.refunds ? t('home.refundsDeducted', { amount: H(sum.refunds) }) : t('home.statSpendingHint')}</span>
          </button>
          <button className="stat" onClick={() => go('invest')}>
            <span className="stat__label">{t('home.statInvest')}</span>
            <Amount value={sum.contributions} size="md" tone="invest" hide={hide} animate />
            <span className="stat__hint">{sum.withdrawals ? t('home.withdrawn', { amount: H(sum.withdrawals) }) : t('home.thisMonth')}</span>
          </button>
          {budget.budget !== null && (
            <button className="stat stat--budget" onClick={() => go('budget')}>
              <span className="stat__label">{t('nav.budget')}</span>
              <span className="stat__value">
                {H(budget.spent)} <small>/ {H(budget.budget)}</small>
              </span>
              <Progress value={budget.spent} max={budget.budget} label={t('home.budgetUsage')} tone={budget.state === 'over' ? 'warn' : 'accent'} marker={budget.elapsedPct} />
            </button>
          )}
        </section>

        <section className="card" aria-labelledby="acc-h">
          <SectionHead id="acc-h" title={t('home.accounts')} action={<button className="link" onClick={() => openSheet({ kind: 'account' })}><Plus size={16} /> {t('common.add')}</button>} />
          {d.spend ? (
            <button className="spark-btn" data-tour="chart" onClick={() => go('balance')} aria-label={t('spend.homeOpen')}>
              <SpendingChart from={d.spend.from} to={d.spend.to} spending={d.spend.spending} plan={d.spend.plan} today={today} hide={hide} compact height={64} label={t('spend.homeLabel')} />
              <span className="spark-btn__label"><ChartLine size={15} aria-hidden /> {t('spend.homeLabel')} <ChevronRight size={15} aria-hidden /></span>
            </button>
          ) : d.spark.length > 1 && (
            <button className="spark-btn" data-tour="chart" onClick={() => go('balance')} aria-label={t('home.openHistory')}>
              <BalanceChart history={d.spark} today={today} hide={hide} compact height={64} label={t('home.sparkLabel')} />
              <span className="spark-btn__label"><ChartLine size={15} aria-hidden /> {t('balance.title')} <ChevronRight size={15} aria-hidden /></span>
            </button>
          )}
          {dailyAccs.length === 0 && invAccs.length === 0 && <p className="muted">{t('home.noAccounts')}</p>}
          <ul className="acc-list">
            {dailyAccs.map((a) => {
              const I = ACCOUNT_ICONS[a.kind];
              return (
                <li key={a.id}>
                  <button className="acc-row" onClick={() => go('tx', { filter: { accountId: a.id } })}>
                    <I size={18} aria-hidden />
                    <span className="acc-row__name">{a.name}{a.archived && <small> {t('home.archivedTag')}</small>}</span>
                    <Amount value={cashBalance(data, a.id)} hide={hide} animate />
                  </button>
                </li>
              );
            })}
            {dailyAccs.length > 1 && (
              <li className="acc-total">
                <span>{t('home.dailyTotal')}</span>
                <Amount value={daily} hide={hide} animate />
              </li>
            )}
          </ul>
          {invAccs.length > 0 && (
            // Yatırımın kendi sekmesi var; burada tek satırlık özet ve kısayol yeter.
            <ul className="acc-list acc-list--invest">
              <li>
                <button className="acc-row acc-row--invest" onClick={() => go('invest')}>
                  <Sprout size={18} aria-hidden />
                  <span className="acc-row__name">
                    {t('home.investSeparate')}{invAccs.length > 1 ? ` · ${invAccs.length}` : ''}
                    <small>{t('home.dailyPlusInvest')} = {H(daily + invTotal)}</small>
                  </span>
                  <Amount value={invTotal} tone="invest" hide={hide} animate />
                  <ChevronRight size={16} aria-hidden />
                </button>
              </li>
            </ul>
          )}
        </section>


        {people.length > 0 && (
          <section className="card" aria-labelledby="debt-h">
            <SectionHead id="debt-h" title={t('people.title')} action={<button className="link" onClick={() => go('people')}>{t('common.all')} <ChevronRight size={16} /></button>} />
            <div className="debt-mini">
              <span>{t('home.owedToYou')} <b className="tone-pos">{H(debts.receivable)}</b></span>
              <span>{t('home.youOwe')} <b>{H(debts.owed)}</b></span>
            </div>
            <ul className="acc-list">
              {people.filter((p) => p.balance !== 0).slice(0, 4).map((p) => (
                <li key={p.account.id}>
                  <button className="acc-row" onClick={() => go('people')}>
                    <HandCoins size={18} aria-hidden />
                    <span className="acc-row__name">{p.account.name}<small>{p.balance > 0 ? t('people.owesYou') : t('people.youOweThem')}</small></span>
                    <span className={p.balance > 0 ? 'tone-pos amount' : 'amount'}>{H(Math.abs(p.balance))}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        </>}

        <section className="card" aria-labelledby="recent-h">
          <SectionHead id="recent-h" title={t('home.recent')} action={data.txs.length > 0 && <button className="link" onClick={() => go('tx', { filter: {} })}>{t('common.all')} <ChevronRight size={16} /></button>} />
          {recent.length === 0 ? (
            <SceneEmpty scene="home" compact onAction={() => openSheet({ kind: 'add', preset: { type: 'expense' } })} />
          ) : (
            <ul className="tx-list" ref={recentRef}>
              {recent.map((t) => (
                <TxRow key={t.id} t={t} data={data} lookups={lookups} showDate={shortDate(t.date, today)} />
              ))}
            </ul>
          )}
        </section>
      </div>
      <div className="home-foot">
        <button className="link link--small" onClick={() => commit((x) => A.updateSettings(x, { simpleHome: !simple }))}>
          {t(simple ? 'simple.switchOff' : 'simple.switchOn')}
        </button>
      </div>
    </div>
  );
}
