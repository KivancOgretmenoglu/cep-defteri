import { useEffect, useMemo, useRef, useState } from 'react';
import { Archive, ArchiveRestore, ArrowDownLeft, ArrowUpRight, ChevronRight, Minus, Plus, RefreshCw, Target, Pencil, Trash2, Wallet } from 'lucide-react';
import type { Account, ID } from '../domain/types';
import type { Money } from '../domain/money';
import { monthEnd, monthOf, monthStart } from '../domain/dates';
import { formatMoney, hiddenMoney, pctForm, pctPlain, shortDate } from '../i18n/format';
import { useT } from '../i18n';
import { accountIndex, goalProgress, investmentLists, investmentState, isInvestment, portfolioDayChange, portfolioMix, rangeSummary, staleFunds, transferKind, type MixKey } from '../domain/ledger';
import * as A from '../domain/actions';
import { commit } from '../store/store';
import { Amount, Chip, Progress, SectionHead } from '../ui/kit';
import { openSheet } from '../ui/nav';
import { useData } from '../ui/hooks';
import { MascotNote, SceneEmpty, LiveMascot } from '../mascot/MascotNote';
import { refreshPrices, usePrices } from '../store/prices';
import { useStockList } from '../store/stockList';
import { agoText, formatQty, quoteSourceText, unitName, unitShort } from '../sheets/AssetFields';
import type { AssetPosition } from '../domain/ledger';
import { isFundUnit, isStockUnit, type AssetLot } from '../domain/assets';
import { formatQuote, formatUnitPrice, pctSigned } from '../i18n/format';
import { getLang } from '../i18n/lang';
import { combineReturns, returnSummary } from '../domain/returns';
import { ReturnTiles } from '../ui/SummaryVisuals';
import type { Key } from '../i18n/core';
import type { StockQuote } from '../domain/stocks';

/**
 * Yatırım ekranı, sade düzen:
 * 1. Portföyün: toplam değer, kâr/zarar, günlük değişim, dağılım ve büyük Al / Sat düğmeleri.
 * 2. Varlıkların: tüm hesaplardaki altın/döviz/kripto/hisse/fon satırları (dokun → ayrıntı) ve TL hesaplar.
 * 3. Hedefler.
 * 4. Hesap ayrıntıları (katlanır): para ekle/çek, değer güncelle, maliyet, katkılar, grafik, geçmiş.
 */
export function Invest() {
  const t = useT();
  const { data, today } = useData();
  const prices = usePrices();
  const book = prices.book;
  const hide = data.settings.hideTotals;
  const hasAsset = data.accounts.some((a) => isInvestment(a) && a.asset);
  // Hisse adları gömülü listeden gelir (ilk ihtiyaçta yüklenir).
  useStockList();
  // Altın/döviz hesabı varsa ekran açılınca fiyatlar (15 dk'dan eskiyse) yenilenir.
  useEffect(() => {
    if (hasAsset) void refreshPrices();
  }, [hasAsset]);
  // Arşivlenen hesap (değeri olsa bile) ana listeden ve toplamlardan çıkar; en altta katlanır bölümde durur.
  const { active: invAccounts, archived: archivedAccs } = investmentLists(data);
  const [sel, setSel] = useState<ID | null>(null);
  // Arşivden açılan hesap ayrı tutulur: görüntülenen hesap arşivlenince ana görünüm aktif bir hesaba geçer.
  const [archSel, setArchSel] = useState<ID | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsRef = useRef<HTMLElement>(null);
  const accountId = archSel && archivedAccs.some((a) => a.id === archSel) ? archSel : sel && invAccounts.some((a) => a.id === sel) ? sel : invAccounts[0]?.id;
  const showDetails = (id: ID, archived = false) => {
    if (archived) setArchSel(id);
    else {
      setSel(id);
      setArchSel(null);
    }
    setDetailsOpen(true);
    setTimeout(() => detailsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 30);
  };
  const archivedSection = archivedAccs.length > 0 && (
    <section className="card card--span" aria-label={t('accdel.archivedSection', { n: archivedAccs.length })}>
      <details className="archived-accs" data-testid="archived-accs">
        <summary>{t('accdel.archivedSection', { n: archivedAccs.length })}</summary>
        <ul className="acc-list">
          {archivedAccs.map((a) => (
            <li key={a.id}>
              <button className="acc-row" onClick={() => showDetails(a.id, true)}>
                <Archive size={18} aria-hidden />
                <span className="acc-row__name">{a.name}</span>
                <Amount value={investmentState(data, a.id, book)!.currentValue} tone="invest" hide={hide} />
              </button>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
  const month = monthOf(today);

  const view = useMemo(() => {
    if (!accountId) return null;
    const st = investmentState(data, accountId, book)!;
    const accounts = accountIndex(data);
    const only = { ...data, txs: data.txs.filter((t) => t.type === 'transfer' && (t.accountId === accountId || t.toAccountId === accountId)) };
    const m = rangeSummary(only, monthStart(month), monthEnd(month));
    const events = [
      ...only.txs.map((t) => ({ kind: transferKind(t, accounts), date: t.date, seq: t.seq, amount: t.amount, id: t.id, note: t.note, other: accounts.get(t.accountId === accountId ? t.toAccountId! : t.accountId)?.name, unit: t.unit, qty: t.qty, unitPrice: t.unitPrice, lots: undefined as AssetLot[] | undefined })),
      // Altın/döviz hesabında elle değer kaydı yoktur; geçmiş noktaları işlemlerin kendisidir.
      ...st.history.filter((v) => !st.asset || v.isOpening).map((v) => ({ kind: v.isOpening ? 'opening' : 'value', date: v.date, seq: v.seq, amount: v.value, id: v.id ?? 'opening', note: undefined, other: undefined, unit: undefined, qty: undefined, unitPrice: undefined, lots: v.isOpening ? st.account.asset?.opening : undefined })),
    ].sort((a, b) => (a.date === b.date ? b.seq - a.seq : a.date < b.date ? 1 : -1));
    return { st, m, events };
  }, [data, accountId, month, book]);

  // Tüm aktif hesapların durumu: toplam, kâr/zarar, varlık satırları ve hedefler buradan.
  const all = useMemo(() => invAccounts.map((a) => investmentState(data, a.id, book)!), [data, invAccounts, book]);
  const goals = useMemo(
    () => data.goals.filter((g) => invAccounts.some((a) => a.id === g.accountId)).map((g) => goalProgress(data, g)).filter((g): g is NonNullable<typeof g> => !!g),
    [data, invAccounts],
  );

  if (!accountId || !view) {
    return (
      <div className="screen">
        <header className="screen-head"><h1>{t('nav.invest')}</h1></header>
        <section className="card">
          <SceneEmpty scene="invest" onAction={() => openSheet({ kind: 'account', kindPreset: 'investment' })} />
        </section>
        {archivedSection}
      </div>
    );
  }
  const { st, m, events } = view;
  const ret = returnSummary(st);
  const reached = goals.find((g) => g.reached);
  const near = goals.find((g) => !g.reached && g.pct >= 80);
  const isArchived = !!st.account.archived;
  const goalAcc = isArchived ? invAccounts[0]?.id : accountId;

  return (
    <div className="screen">
      <header className="screen-head">
        <div className="head-with-back invest-head">
          <h1>{t('nav.invest')}</h1>
          {/* Yatırım ekranının maskotu takım elbiseli; toplamlar gizliyse gizli ajan */}
          <LiveMascot outfit={hide ? 'spy+suit' : 'suit'} mood="happy" size={56} />
        </div>
      </header>

      <div className="invest-grid">
        <PortfolioHero states={all} hasAsset={invAccounts.some((a) => !!a.asset)} />
        <HoldingsCard states={all} onTlAccount={(id) => showDetails(id)} />

        {goalAcc && (
          <section className="card" aria-labelledby="goal-h">
            <SectionHead id="goal-h" title={t('inv.goals')} action={<button className="link" onClick={() => openSheet({ kind: 'goal', accountId: goalAcc })}><Plus size={16} /> {t('inv.goal')}</button>} />
            {(reached || near) && (
              <MascotNote
                compact
                size={64}
                outfit={hide ? 'spy+suit' : 'suit'}
                mood={reached ? 'celebrate' : 'happy'}
                text={reached ? t('inv.goalDone', { goal: reached.goal.title, amount: formatMoney(reached.current) }) : t('inv.goalNear', { goal: near!.goal.title, pct: pctForm(near!.pct, 'locYou') })}
                why={t('inv.goalWhy')}
              />
            )}
            {goals.length === 0 ? (
              <p className="muted"><Target size={15} aria-hidden /> {t('inv.goalsEmpty', { amount: formatMoney(1000000) })}</p>
            ) : (
              <ul className="goal-list">
                {goals.map((g) => (
                  <li key={g.goal.id}>
                    <button className="goal-row" onClick={() => openSheet({ kind: 'goal', goalId: g.goal.id })}>
                      <span className="goal-row__head">
                        <span>{g.goal.title}</span>
                        <span>{formatMoney(g.current)} / {formatMoney(g.goal.target)}</span>
                      </span>
                      <Progress value={g.current} max={g.goal.target} tone={g.reached ? 'pos' : 'invest'} label={t('inv.goalLabel', { goal: g.goal.title })} />
                      <small>{g.reached ? t('inv.reached') : `${pctPlain(g.pct)} · ${t('inv.left', { amount: formatMoney(g.goal.target - g.current) })}`}{!g.priorKnown ? t('inv.priorUnknownNote') : ''}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="card card--span inv-details" aria-labelledby="det-h" ref={detailsRef}>
          <SectionHead id="det-h" title={t('invx.accounts')} action={<button className="link" onClick={() => openSheet({ kind: 'account', kindPreset: 'investment' })}><Plus size={16} /> {t('invx.newAcc')}</button>} />
          {invAccounts.length > 1 && !isArchived && (
            <div className="chip-row">
              {invAccounts.map((a) => <Chip key={a.id} on={a.id === accountId} onClick={() => { setSel(a.id); setArchSel(null); setDetailsOpen(true); }}>{a.name}</Chip>)}
            </div>
          )}
          {isArchived && (
            <div className="callout archived-banner" role="status">
              <span>{t('accdel.archivedBanner')}</span>
              <span className="btn-row">
                <button className="btn btn--secondary btn--small" onClick={() => { const id = st.account.id; commit((d) => A.setAccountArchived(d, id, false), t('acc.unarchived')); setSel(id); setArchSel(null); }}><ArchiveRestore size={16} /> {t('acc.unarchive')}</button>
                {invAccounts.length > 0 && <button className="btn btn--ghost btn--small" onClick={() => setArchSel(null)}>{t('accdel.backToActive')}</button>}
              </span>
            </div>
          )}
          <details className="inv-details__box" open={detailsOpen || isArchived} onToggle={(e) => setDetailsOpen(e.currentTarget.open)} data-testid="inv-details">
            <summary>
              <span className="inv-details__name">{st.account.name}<small>{t('invx.accountsHint')}</small></span>
              <Amount value={st.currentValue} tone="invest" hide={hide} />
            </summary>

            <div className="btn-row inv-details__actions">
              <button className="btn btn--secondary btn--small" onClick={() => openSheet({ kind: 'add', preset: { type: 'invest', direction: 'in', accountId } })}><Plus size={16} /> {t('invx.addMoney')}</button>
              <button className="btn btn--secondary btn--small" onClick={() => openSheet({ kind: 'add', preset: { type: 'invest', direction: 'out', accountId } })}><Minus size={16} /> {t('invx.takeMoney')}</button>
              <button className="btn btn--ghost btn--small" onClick={() => openSheet({ kind: 'valuation', accountId })}><RefreshCw size={16} /> {st.asset ? t('asset.setPrice') : t('inv.updateValue')}</button>
              <button className="icon-btn" onClick={() => openSheet({ kind: 'account', accountId })} aria-label={t('inv.editAccount')}><Pencil size={18} /></button>
            </div>
            {!st.asset && (
              <p className="invest-hero__date">
                {st.lastValuation.isOpening ? t('inv.openingValue') : t('inv.lastValue')}: {hide ? hiddenMoney() : formatMoney(st.lastValuation.value)} · {shortDate(st.lastValuation.date, today)}
                {st.flowsSinceValuation !== 0 && <> · {t('inv.flowsAdded', { amount: formatMoney(st.flowsSinceValuation, { sign: true }) })}</>}
              </p>
            )}

            {ret && (
              <div className="inv-details__part">
                <h3 className="label">{t('ret.title')}</h3>
                <ReturnTiles r={ret} />
              </div>
            )}

            <div className="inv-details__part">
              <h3 className="label">{t('inv.yourMoney')}</h3>
              <dl className="kv">
                <div><dt>{t('inv.thisMonth')}</dt><dd className="tone-invest">{formatMoney(m.contributions)}</dd></div>
                <div><dt>{t('inv.totalIn')} <small>{t('inv.totalInHint', { date: shortDate(st.account.openingDate, today) })}</small></dt><dd>{formatMoney(st.contributed)}</dd></div>
                <div><dt>{t('inv.withdrawn')}</dt><dd>{formatMoney(st.withdrawn)}</dd></div>
                <div className="kv__strong"><dt>{t('inv.net')} <small>{t('inv.netHint')}</small></dt><dd>{formatMoney(st.netContribution)}</dd></div>
                <div><dt>{t('inv.prior')}</dt><dd>{st.account.priorContribution != null ? formatMoney(st.account.priorContribution) : st.account.openingBalance === 0 ? '—' : t('inv.unknown')}</dd></div>
              </dl>
              {!ret && <ValueDiff diff={st.valueDiff} basis={st.basis} onFix={() => openSheet({ kind: 'account', accountId })} />}
            </div>

            <div className="inv-details__part">
              <h3 className="label">{t('inv.chartTitle')}</h3>
              <ValueChart history={[...st.history.map((h) => ({ date: h.date, value: h.value })), ...(st.asset && st.asset.positions.some((p) => p.price !== null) ? [{ date: today, value: st.currentValue }] : [])]} />
              <p className="note-line">{st.asset ? t('asset.chartNote') : t('inv.chartNote')}</p>
            </div>

            <div className="inv-details__part">
              <h3 className="label">{t('inv.history')}</h3>
              <ul className="inv-events">
                {events.map((e) => (
                  <li key={e.kind + e.id} className={`inv-ev inv-ev--${e.kind}`}>
                    <span className="inv-ev__date">{shortDate(e.date, today)}</span>
                    <span className="inv-ev__main">
                      {e.kind === 'contribution' && <>{st.asset && e.unit ? t('trade.buy') : t('inv.ev.contribution')} <small>{t('inv.ev.from', { name: e.other ?? '' })}{e.note ? ` · ${e.note}` : ''}</small></>}
                      {e.kind === 'withdrawal' && <>{st.asset && e.unit ? t('trade.sell') : t('inv.ev.withdrawal')} <small>{t('inv.ev.to', { name: e.other ?? '' })}{e.note ? ` · ${e.note}` : ''}</small></>}
                      {e.kind === 'investment-internal' && <>{t('inv.ev.internal')}</>}
                      {e.kind === 'value' && <>{t('inv.ev.value')} <small>{t('inv.ev.valueHint')}</small></>}
                      {e.kind === 'opening' && <>{t('inv.ev.opening')} <small>{t('inv.ev.openingHint')}</small></>}
                      {st.asset && e.unit && e.qty !== undefined && e.unitPrice !== undefined && (
                        <small className="inv-ev__qty">{isStockUnit(e.unit) ? '' : `${unitName(t, e.unit)}: `}{t('asset.ev.qty', { qty: formatQty(t, e.qty, e.unit), unit: unitShort(t, e.unit), price: formatUnitPrice(e.unitPrice, e.unit) })}</small>
                      )}
                      {st.asset && e.lots && e.lots.length > 0 && (
                        <small className="inv-ev__qty">{t('asset.ev.openingQty', { qty: e.lots.map((l) => formatQty(t, l.qty, l.unit)).join(' + ') })}</small>
                      )}
                    </span>
                    <span className="inv-ev__amt">
                      {e.kind === 'contribution' ? '+' : e.kind === 'withdrawal' ? '−' : ''}
                      {formatMoney(e.amount)}
                    </span>
                    {(e.kind === 'contribution' || e.kind === 'withdrawal') && (
                      <button className="icon-btn icon-btn--small" aria-label={t('common.edit')} onClick={() => openSheet({ kind: 'edit', txId: e.id })}><Pencil size={15} /></button>
                    )}
                    {e.kind === 'value' && (
                      <button className="icon-btn icon-btn--small" aria-label={t('inv.deleteValue')} onClick={() => commit((d) => A.deleteValuation(d, e.id), t('inv.valueDeleted'))}><Trash2 size={15} /></button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </section>
        {archivedSection}
      </div>
    </div>
  );
}

type InvState = NonNullable<ReturnType<typeof investmentState>>;

/**
 * Üst kart: tüm (arşivlenmemiş) yatırım hesaplarının toplam değeri, kâr/zarar (maliyeti bilinenler),
 * önceki kapanışa göre günlük değişim, dağılım çubuğu ve büyük Al / Sat düğmeleri.
 * Renkler sabit sırayla türe bağlıdır (ör. altın hep 2. renk), sıralamaya göre değişmez.
 */
function PortfolioHero({ states, hasAsset }: { states: InvState[]; hasAsset: boolean }) {
  const t = useT();
  const { data } = useData();
  const { book } = usePrices();
  const mix = useMemo(() => portfolioMix(data, book), [data, book]);
  const day = useMemo(() => portfolioDayChange(data, book), [data, book]);
  const hide = data.settings.hideTotals;
  const total = states.reduce((s, x) => s + x.currentValue, 0);
  const gain = combineReturns(states.map(returnSummary));
  const canSell = states.some((s) => s.asset && s.asset.positions.length > 0);
  const mixTotal = mix.reduce((s, x) => s + x.value, 0);
  const pctText = (v: number) => {
    const p = mixTotal > 0 ? (v / mixTotal) * 100 : 0;
    return p > 0 && p < 1 ? '<1' : String(Math.round(p));
  };
  const M = (v: number, sign = false) => (hide ? hiddenMoney() : formatMoney(v, { sign }));
  const tone = (v: number) => (v > 0 ? 'tone-pos' : v < 0 ? 'tone-warn' : '');
  return (
    <section className="card card--span pf-card inv-top" aria-labelledby="pf-h">
      <h2 id="pf-h" className="label">{t('pf.title')} · {t('invx.total')}</h2>
      <Amount value={total} size="xl" tone="invest" hide={hide} />
      {(gain || day) && (
        <div className="inv-top__stats">
          {gain && (
            <span className="inv-top__stat">
              <small>{t('invx.gain')}</small>
              <b className={tone(gain.gain)}>{M(gain.gain, true)}{gain.pct !== null && ` (${pctSigned(gain.pct)})`}</b>
              {gain.partial && <small className="muted">{t('invx.gainPartial')}</small>}
            </span>
          )}
          {day && (
            <span className="inv-top__stat">
              <small>{t('pos.dayChange')}</small>
              <b className={tone(day.change)}>{M(day.change, true)} ({pctSigned(day.base > 0 ? (day.change / day.base) * 100 : 0)})</b>
            </span>
          )}
        </div>
      )}
      {mix.length >= 2 && (
        <>
          <div className="pf-bar" role="img" aria-label={`${t('pf.barLabel')}: ${mix.map((x) => `${t(MIX_LABEL[x.key])} ${getLangPct(pctText(x.value))}`).join(', ')}`}>
            {mix.map((x) => (
              <span key={x.key} className={`pf-bar__seg pf-c-${x.key}`} style={{ flexGrow: x.value }} title={`${t(MIX_LABEL[x.key])} · ${getLangPct(pctText(x.value))}`} />
            ))}
          </div>
          <ul className="pf-legend">
            {mix.map((x) => (
              <li key={x.key}>
                <i className={`pf-sw pf-c-${x.key}`} aria-hidden />
                <span className="pf-legend__name">{t(MIX_LABEL[x.key])}</span>
                <span className="pf-legend__pct">{getLangPct(pctText(x.value))}</span>
                <span className="pf-legend__val">{hide ? hiddenMoney() : formatMoney(x.value)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {hasAsset && (
        <div className="trade-cta">
          <button className="btn btn--primary trade-cta__buy" onClick={() => openSheet({ kind: 'trade', side: 'buy' })} data-testid="inv-buy"><ArrowDownLeft size={20} /> {t('trade.buy')}</button>
          <button className="btn btn--secondary trade-cta__sell" disabled={!canSell} onClick={() => openSheet({ kind: 'trade', side: 'sell' })} data-testid="inv-sell"><ArrowUpRight size={20} /> {t('trade.sell')}</button>
        </div>
      )}
    </section>
  );
}

/**
 * "Varlıkların": tüm hesaplardaki türler tek listede (dokun → ayrıntı, oradan al/sat), ardından TL hesaplar
 * (dokun → hesap ayrıntısı). Altta fiyatların yaşı, yenile ve fon hatırlatmaları.
 */
function HoldingsCard({ states, onTlAccount }: { states: InvState[]; onTlAccount: (id: ID) => void }) {
  const t = useT();
  const { data, today } = useData();
  const { quotes, loading, failed } = usePrices();
  const hide = data.settings.hideTotals;
  const assetStates = states.filter((s) => s.asset);
  const tlStates = states.filter((s) => !s.asset);
  const rows = assetStates.flatMap((s) => s.asset!.positions.map((p) => ({ account: s.account, p })));
  const multi = assetStates.length > 1;
  const now = Date.now();
  const stale = assetStates.flatMap((s) => staleFunds(s.asset!, now).map((x) => ({ ...x, account: s.account })));
  const liveAts = rows.map((r) => r.p.priceAt).filter((x): x is number => typeof x === 'number');
  const oldest = liveAts.length ? Math.min(...liveAts) : null;
  const units = rows.map((r) => r.p.unit);
  const hasStock = units.some((u) => isStockUnit(u) && !isFundUnit(u));
  const hasFund = units.some((u) => isFundUnit(u));
  const hasUs = units.some((u) => isStockUnit(u) && u.startsWith('US:'));
  return (
    <section className="card card--span" aria-labelledby="hold-h">
      <SectionHead id="hold-h" title={t('invx.holdings')} />
      {rows.length === 0 && assetStates.length > 0 && <p className="muted">{t('invx.holdingsEmpty')}</p>}
      <ul className="asset-breakdown" aria-label={t('asset.breakdown')}>
        {rows.map(({ account, p }) => (
          <li key={account.id + p.unit}>
            <PositionRow account={account} p={p} hide={hide} quote={isStockUnit(p.unit) ? quotes[p.unit] : undefined} multi={multi} />
          </li>
        ))}
        {tlStates.map((s) => (
          <li key={s.account.id}>
            <button className="asset-breakdown__row asset-breakdown__row--btn" onClick={() => onTlAccount(s.account.id)}>
              <span className="asset-breakdown__name">
                <span className="inv-tl-name"><Wallet size={15} aria-hidden /> {s.account.name}</span>
                <small>{t('invx.tlAcc', { date: shortDate(s.lastValuation.date, today) })}</small>
              </span>
              <span className="asset-breakdown__val">{hide ? hiddenMoney() : formatMoney(s.currentValue)}<ChevronRight size={16} aria-hidden /></span>
            </button>
          </li>
        ))}
      </ul>
      {stale.map((x) => (
        <p key={x.account.id + x.unit} className="callout callout--quiet stale-fund" role="status">
          <span>{t('fund.stale', { sym: unitShort(t, x.unit), n: x.ageDays })}</span>
          <button className="btn btn--secondary btn--small" onClick={() => openSheet({ kind: 'valuation', accountId: x.account.id, unit: x.unit })}>{t('fund.update')}</button>
        </p>
      ))}
      {rows.length > 0 && (
        <>
          <p className="invest-hero__date">
            {oldest !== null && <>{t('asset.pricesAgo', { ago: agoText(t, oldest) })} </>}
            <button className="link link--small" disabled={loading} onClick={() => void refreshPrices({ force: true })}>{loading ? t('asset.refreshing') : t('asset.refresh')}</button>
          </p>
          {failed && <p className="note-line">{t('asset.fetchFailed')}</p>}
          <p className="note-line">{t('asset.valueNote')}{hasStock && <> {t('stock.delayNote')}</>}{hasUs && <> {t('stock.valueNote')}</>}{hasFund && <> {t('stock.fundNote')}</>}</p>
        </>
      )}
    </section>
  );
}

function PositionRow({ account, p, hide, quote, multi }: { account: Account; p: AssetPosition; hide: boolean; quote?: StockQuote; multi: boolean }) {
  const t = useT();
  const M = (v: number, sign = false) => (hide ? hiddenMoney() : formatMoney(v, { sign }));
  const src = p.priceSource === 'estimate' ? t('asset.src.estimate') : p.priceSource === 'manual' ? t('asset.src.manual') : p.priceSource === 'last-tx' ? t('asset.src.lastTx') : '';
  return (
    <button className="asset-breakdown__row asset-breakdown__row--btn" onClick={() => openSheet({ kind: 'position', accountId: account.id, unit: p.unit })} aria-label={t('pos.open', { name: unitName(t, p.unit) })}>
      <span className="asset-breakdown__name">
        {unitName(t, p.unit)}
        <small>
          {p.price !== null ? t('asset.ev.qty', { qty: hide ? '•••' : formatQty(t, p.qty, p.unit), unit: unitShort(t, p.unit), price: formatUnitPrice(p.price, p.unit) }) : `${hide ? '•••' : formatQty(t, p.qty, p.unit)} · ${t('asset.noPriceShort')}`}
          {src && <> · {src}</>}
          {quote && p.priceSource !== 'last-tx' && (
            <>{quote.ccy === 'USD' && ` · ${formatQuote(quote.price, 'USD')}`}{quote.source !== 'manual' && ` · ${quoteSourceText(t, quote.source)}`}</>
          )}
          {multi && <> · {account.name}</>}
        </small>
        {(p.pnl !== null || p.dayChange !== null) && (
          <small className="asset-breakdown__pnl">
            {p.pnl !== null && <span className={p.pnl > 0 ? 'tone-pos' : p.pnl < 0 ? 'tone-warn' : ''}>{M(p.pnl, true)} ({pctSigned(p.pnlPct!)})</span>}
            {p.pnl !== null && p.dayChange !== null && ' · '}
            {p.dayChange !== null && <span>{t('pos.dayShort', { pct: pctSigned((p.dayChange / Math.max(1, p.value - p.dayChange)) * 100) })}</span>}
          </small>
        )}
      </span>
      <span className="asset-breakdown__val">{hide ? hiddenMoney() : p.price !== null ? formatMoney(p.value) : '—'}<ChevronRight size={16} aria-hidden /></span>
    </button>
  );
}

function ValueDiff({ diff, basis, onFix }: { diff: Money | null; basis: Money | null; onFix: () => void }) {
  const t = useT();
  if (diff === null || basis === null)
    return (
      <p className="callout callout--quiet">
        {t('inv.diffUnknown')} <button className="link link--small" onClick={onFix}>{t('inv.addInfo')}</button>
      </p>
    );
  return (
    <p className="callout callout--quiet">
      {t('inv.diffPre')} <b>{t(diff >= 0 ? 'inv.diffMore' : 'inv.diffLess', { amount: formatMoney(Math.abs(diff)) })}</b> {t('inv.diffPost', { basis: formatMoney(basis) })}
    </p>
  );
}

function ValueChart({ history }: { history: { date: string; value: number }[] }) {
  const t = useT();
  if (history.length < 2) return <p className="muted">{t('inv.chartEmpty')}</p>;
  const W = 320, H = 132, P = 8, B = 22;
  const vals = history.map((h) => h.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || 1;
  const pts = history.map((h, i) => [P + (i / (history.length - 1)) * (W - 2 * P), H - B - ((h.value - min) / span) * (H - B - P)] as const);
  return (
    <svg className="value-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t('inv.chartAria')}: ${history.map((h) => `${shortDate(h.date)} ${formatMoney(h.value)}`).join(', ')}`}>
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--invest)" strokeWidth="2" strokeLinejoin="round" />
      {pts.map(([x, y], i) => <rect key={i} x={x - 3} y={y - 3} width="6" height="6" fill="var(--surface)" stroke="var(--invest)" strokeWidth="2" />)}
      <text x={0} y={H - 2} className="value-chart__lbl">{shortDate(history[0].date)}</text>
      <text x={W} y={H - 2} textAnchor="end" className="value-chart__lbl">{shortDate(history[history.length - 1].date)}</text>
    </svg>
  );
}

const MIX_LABEL: Record<MixKey, Key> = { tl: 'pf.mix.tl', gold: 'pf.mix.gold', fx: 'pf.mix.fx', crypto: 'pf.mix.crypto', BIST: 'pf.mix.BIST', US: 'pf.mix.US', FON: 'pf.mix.FON' };

/** "%12" (tr) / "12%" (en). */
const getLangPct = (n: string) => (getLang() === 'en' ? `${n}%` : `%${n}`);
