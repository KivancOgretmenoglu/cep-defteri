import { useEffect, useMemo, useRef, useState } from 'react';
import { maybeAskReview } from '../native/playStore';
import { Share2 } from 'lucide-react';
import { catName, formatMoney, monthLabel, monthName, pctForm, pctPlain, shortDate } from '../i18n/format';
import { useT } from '../i18n';
import { monthReport } from '../domain/ledger';
import * as A from '../domain/actions';
import { commit, getState, showToast } from '../store/store';
import { burst } from '../ui/Celebrate';
import { celebratedMonths, markMonthCelebrated, shouldCelebrateMonth } from '../ui/monthCelebrate';
import '../ui/polish.css';
import { Mascot } from '../mascot/Mascot';
import { useMascot } from '../mascot/MascotNote';
import { closeSheet, go } from '../ui/nav';
import { Sheet } from '../ui/kit';
import { useData, useLookups } from '../ui/hooks';
import { shareImage } from '../platform';
import { CategoryDonut } from '../ui/CategoryDonut';
import { ActiveDays, BudgetMeter, StatTiles, type TileData } from '../ui/SummaryVisuals';
import { CatIcon } from '../ui/icons';
import { daysInMonth, monthOf } from '../domain/dates';
import { REST_ID, donutSlices, pctOf } from '../ui/donut';
import { renderReportCard, type CardImageInput, type CardTileKind } from '../ui/reportCardImage';

/** Biten ayın kısa karnesi: yalnızca o ayın kayıtlarından; yorum bütçe tanımlıysa bütçeye göre. */
export function ReportCardSheet({ month }: { month: string }) {
  const t = useT();
  const { data, today } = useData();
  const { cats } = useLookups(data);
  const m = useMascot();
  const r = useMemo(() => monthReport(data, month, today), [data, month, today]);
  const mascotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const s = r.summary;
  const b = r.budget;
  const within = b.budget !== null && b.spent <= b.budget;
  const mood = b.budget === null ? 'calm' : within ? 'celebrate' : 'thoughtful';

  // Bütçe içinde biten ayın karnesi ilk açıldığında bir kez konfeti + maskot dansı. Aşan aylarda hiçbir şey.
  const [party, setParty] = useState(false);
  useEffect(() => {
    const scope = getState().mode;
    if (!shouldCelebrateMonth(month, { within, reportCardSeen: data.settings.reportCardSeen, celebrated: celebratedMonths(scope) })) return;
    // İşaretleme zamanlayıcının içinde: StrictMode'un çift effect'i kutlamayı yutmasın.
    const id = setTimeout(() => {
      markMonthCelebrated(scope, month);
      setParty(true);
      burst(28, mascotRef.current);
      // Bütçe içinde biten ayın kutlaması: puanlama istemek için en iyi an.
      const st = getState();
      void maybeAskReview(st.data, st.mode);
    }, 380);
    return () => clearTimeout(id);
    // Yalnız açılışta karar verilir.
  }, []);

  const tiles: TileData[] = [
    { kind: 'income', label: t('tx.income'), value: s.income },
    { kind: 'spend', label: t('txs.spending'), value: s.spending },
    { kind: 'net', label: t('rep.net'), value: r.net, sign: true },
  ];
  if (s.contributions) tiles.push({ kind: 'invest', label: t('home.statInvest'), value: s.contributions });
  const catRows = [...s.spendingByCategory.entries()]
    .filter(([, v]) => v > 0)
    .map(([id, v]) => {
      const c = cats.get(id);
      return { id, value: v, color: c?.color ?? '#8A857C', name: c ? catName(c) : t('rep.uncategorized'), icon: c?.icon ?? 'dots' };
    });
  const activeSet = new Set(data.txs.filter((x) => monthOf(x.date) === month).map((x) => x.date));

  const comment =
    b.budget === null
      ? t('rc.noBudget', { month: monthName(month), n: s.txCount })
      : within
        ? t('rc.within', { month: monthName(month), amount: formatMoney(b.budget - b.spent) })
        : t('rc.over', { month: monthName(month), amount: formatMoney(b.spent - b.budget) });

  async function share() {
    setBusy(true);
    try {
      // Ekrandaki karnenin aynısı: simgeler ekrandaki SVG'lerden alınır, tutarlar formatMoney ile (gizle modunda maskeli).
      const root = cardRef.current;
      const svgs = (sel: string) => [...(root?.querySelectorAll(sel) ?? [])].map((el) => el.querySelector('svg'));
      const tileIcons = svgs('.tile__icon');
      const keyIcons = svgs('.donut__key i');
      const chipIcons = svgs('.week__chips .chip-soft');
      const slices = donutSlices(catRows, 5);
      const byId = new Map(catRows.map((x) => [x.id, x]));
      const chips: CardImageInput['chips'] = [];
      if (r.topCategory) {
        const c = cats.get(r.topCategory.id);
        chips.push({ text: `${t('rc.top')}: ${c ? catName(c) : '—'} · ${formatMoney(r.topCategory.amount)}`, color: c?.color ?? null, icon: chipIcons[0] ?? null });
      }
      if (r.spendingChange !== null) chips.push({ text: `${t('rc.vsPrev')}: ${formatMoney(r.spendingChange, { sign: true })}`, color: null, icon: null });
      const notes: string[] = [];
      if (b.budget !== null && b.usedPct !== null) notes.push(t('rc.usedPct', { pct: pctForm(b.usedPct, 'acc') }));
      if (r.biggestExpense) notes.push(`${t('rc.biggest')} ${r.biggestExpense.note || catName(cats.get(r.biggestExpense.categoryId ?? ''))} · ${formatMoney(r.biggestExpense.amount)} (${shortDate(r.biggestExpense.date)})`);
      const blob = await renderReportCard({
        header: t('rc.imageHeader'),
        title: monthLabel(month),
        mascotSvg: mascotRef.current?.querySelector('svg') ?? null,
        mascotName: m.name,
        cheer: within ? t('rc.celebrate') : null,
        comment,
        tiles: tiles.map((x, i) => ({ kind: x.kind as CardTileKind, label: x.label, value: formatMoney(x.value, { sign: x.sign }), icon: tileIcons[i] ?? null })),
        budget: b.budget !== null ? { label: t('nav.budget'), text: `${formatMoney(b.spent)} / ${formatMoney(b.budget)}`, pct: b.budget > 0 ? Math.round((b.spent / b.budget) * 100) : 0 } : null,
        categories: slices.length
          ? {
              title: t('viz.categories'),
              centerLabel: t('donut.total'),
              centerValue: formatMoney(slices.reduce((a, x) => a + x.value, 0), { compact: true }),
              slices: slices.map((x, i) => ({
                ...x,
                label: x.id === REST_ID ? t('donut.rest', { n: x.rest!.length }) : byId.get(x.id)?.name ?? '',
                pct: pctPlain(pctOf(x.share)),
                icon: keyIcons[i] ?? null,
              })),
            }
          : null,
        days: {
          title: `${t('rc.activeDays')} · ${t('common.days', { n: r.activeDays })}`,
          on: Array.from({ length: daysInMonth(month) }, (_, i) => activeSet.has(`${month}-${String(i + 1).padStart(2, '0')}`)),
        },
        chips,
        notes,
      });
      const r2 = await shareImage(`cep-defteri-karne-${month}.png`, blob);
      if (r2 === 'downloaded') showToast(t('rc.downloaded'));
    } catch {
      showToast(t('rc.imageFailed'), { tone: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      title={t('rep.cardTitle', { month: monthLabel(month) })}
      onClose={() => {
        commit((d) => A.updateSettings(d, { reportCardSeen: d.settings.reportCardSeen && d.settings.reportCardSeen > month ? d.settings.reportCardSeen : month }));
        closeSheet();
      }}
      footer={
        <div className="sheet-actions">
          <button className="btn btn--ghost" onClick={() => { closeSheet(); go('reports', { reportMonth: month }); }}>{t('rc.openReport')}</button>
          <button className="btn btn--primary btn--grow" onClick={share} disabled={busy}><Share2 size={18} /> {t('rc.share')}</button>
        </div>
      }
    >
      <div className="rcard" ref={cardRef}>
        <div className={`rcard__mascot ${party ? 'rcard__mascot--party' : ''}`} ref={mascotRef}>
          <Mascot who={m.who} mood={mood} outfit="scholar" size={140} idle={false} lang={m.lang} name={m.name} />
        </div>
        {party && <p className="rcard__cheer" role="status">{t('rc.celebrate')}</p>}
        <p className="rcard__comment">{comment}</p>
        <StatTiles tiles={tiles} />
        {b.budget !== null && <BudgetMeter spent={b.spent} budget={b.budget} />}
        {catRows.length > 0 && (
          <div className="rcard__block">
            <h3>{t('viz.categories')}</h3>
            <CategoryDonut rows={catRows} max={5} />
          </div>
        )}
        <div className="rcard__block">
          <h3>{t('rc.activeDays')} · {t('common.days', { n: r.activeDays })}</h3>
          <ActiveDays month={month} days={activeSet} />
        </div>
        <div className="week__chips">
          {r.topCategory && (
            <span className="chip-soft" style={{ '--cat': cats.get(r.topCategory.id)?.color } as React.CSSProperties}>
              <CatIcon icon={cats.get(r.topCategory.id)?.icon ?? 'dots'} size={14} /> {t('rc.top')}: {cats.get(r.topCategory.id) ? catName(cats.get(r.topCategory.id)) : '—'}
            </span>
          )}
          {r.spendingChange !== null && <span className="chip-soft">{t('rc.vsPrev')}: {formatMoney(r.spendingChange, { sign: true })}</span>}
        </div>
        {b.budget !== null && b.usedPct !== null && <p className="note-line">{t('rc.usedPct', { pct: pctForm(b.usedPct, 'acc') })}</p>}
        {r.biggestExpense && <p className="note-line">{t('rc.biggest')} {r.biggestExpense.note || catName(cats.get(r.biggestExpense.categoryId ?? ''))} · {formatMoney(r.biggestExpense.amount)} ({shortDate(r.biggestExpense.date)})</p>}
        <p className="note-line">{t('rc.basis', { month: monthLabel(month) })}</p>
      </div>
    </Sheet>
  );
}

