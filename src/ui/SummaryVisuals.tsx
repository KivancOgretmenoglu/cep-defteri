/**
 * Özetlerin görsel parçaları: haftalık kart (7 günlük sütunlar), dönem kutucukları (gelir/harcama/yatırım/net
 * ve önceki döneme göre ok), bütçe çubuğu, aktif gün noktaları. Tutarlar gizle modunda formatMoney ile maskelenir.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Coins, Scale, ShoppingBag, Sprout, Star, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { pctSigned } from '../i18n/format';
import type { ReturnSummary } from '../domain/returns';
import { useT } from '../i18n';
import { formatMoney, pctPlain } from '../i18n/format';
import { dayOfMonth, daysInMonth, monthOf, monthShort } from '../domain/dates';
import type { Money } from '../domain/money';
import type { Category, Data, ID } from '../domain/types';
import { weekView } from '../domain/week';
import { CatIcon } from './icons';

/** Önceki döneme göre değişim çipi. `goodWhen` hangi yönün iyi sayıldığını söyler (renk yalnız destek, ok + metin asıl). */
export function DeltaChip({ now, prev, goodWhen }: { now: Money; prev: Money; goodWhen: 'up' | 'down' | 'none' }) {
  const t = useT();
  if (prev <= 0) return null;
  const pct = Math.round(((now - prev) / prev) * 100);
  if (pct === 0) return <span className="delta delta--flat">{t('viz.same')}</span>;
  const up = pct > 0;
  const tone = goodWhen === 'none' ? 'flat' : (up ? goodWhen === 'up' : goodWhen === 'down') ? 'good' : 'meh';
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`delta delta--${tone}`}>
      <Icon size={13} aria-hidden />
      {pctPlain(Math.abs(pct))}
      <span className="sr-only">{up ? t('viz.more') : t('viz.less')}</span>
    </span>
  );
}

type TileKind = 'income' | 'spend' | 'invest' | 'net';
const TILE_ICON: Record<TileKind, ReactNode> = {
  income: <Coins size={17} aria-hidden />,
  spend: <ShoppingBag size={17} aria-hidden />,
  invest: <Sprout size={17} aria-hidden />,
  net: <Scale size={17} aria-hidden />,
};

export interface TileData {
  kind: TileKind;
  label: string;
  value: Money;
  prev?: Money | null;
  sign?: boolean;
}

/** 2×2 dönem kutucukları. `prevLabel` önceki dönem adı (ör. "1–11 Kas"). */
export function StatTiles({ tiles, prevLabel }: { tiles: TileData[]; prevLabel?: string }) {
  const t = useT();
  return (
    <ul className="tiles">
      {tiles.map((x) => (
        <li key={x.kind} className={`tile tile--${x.kind}`}>
          <span className="tile__icon">{TILE_ICON[x.kind]}</span>
          <span className="tile__label">{x.label}</span>
          <b className="tile__value">{formatMoney(x.value, { sign: x.sign })}</b>
          {x.prev != null && (
            <span className="tile__prev">
              <DeltaChip now={x.value} prev={x.prev} goodWhen={x.kind === 'spend' ? 'down' : x.kind === 'net' ? 'none' : 'up'} />
              <small>{prevLabel ? `${prevLabel}: ` : `${t('rep.previous')}: `}{formatMoney(x.prev, { sign: x.sign })}</small>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Gelirin ne kadarı harcandı: tek çubuk. Gelir yoksa çizilmez. */
export function SpendShare({ income, spending }: { income: Money; spending: Money }) {
  const t = useT();
  if (income <= 0 || spending < 0) return null;
  const pct = Math.round((spending / income) * 100);
  return (
    <div className="share-meter">
      <div className="share-meter__bar" role="img" aria-label={t('viz.spentOfIncome', { pct: pctPlain(pct) })}>
        <span style={{ width: `${Math.min(100, pct)}%` }} className={pct > 100 ? 'is-over' : ''} />
      </div>
      <small>{t('viz.spentOfIncome', { pct: pctPlain(pct) })}</small>
    </div>
  );
}

const DAY_KEYS = ['viz.d1', 'viz.d2', 'viz.d3', 'viz.d4', 'viz.d5', 'viz.d6', 'viz.d7'] as const;

/** "Bu hafta": pazartesi–pazar harcama sütunları; bugün vurgulu, en yoğun gün yıldızlı. */
export function WeekCard({ data, today, cats, catName }: { data: Data; today: string; cats: Map<ID, Category>; catName: (id: ID) => string }) {
  const t = useT();
  const w = useMemo(() => weekView(data, today), [data, today]);
  const [sel, setSel] = useState<string | null>(null);
  const max = Math.max(1, ...w.days.map((d) => d.spending));
  const range = `${dayOfMonth(w.from)} ${monthShort(monthOf(w.from))} – ${dayOfMonth(w.to)} ${monthShort(monthOf(w.to))}`;
  const picked = w.days.find((d) => d.date === sel);
  const top = w.top ? cats.get(w.top.id) : undefined;
  return (
    <section className="card week" aria-labelledby="week-h">
      <div className="week__head">
        <div>
          <h2 id="week-h">{t('viz.thisWeek')}</h2>
          <small className="muted">{range}</small>
        </div>
        <div className="week__total">
          <b>{formatMoney(w.total)}</b>
          {w.prevTotal > 0 ? (
            <span className="week__vs">
              <DeltaChip now={w.total} prev={w.prevTotal} goodWhen="down" />
              <small>{t('viz.vsLastWeek')}</small>
            </span>
          ) : (
            <small className="muted">{t('txs.spending')}</small>
          )}
        </div>
      </div>
      <div className="week__cols" role="list">
        {w.days.map((d, i) => {
          const h = d.future ? 0 : Math.max(d.spending > 0 ? 8 : 3, (d.spending / max) * 100);
          return (
            <button
              key={d.date}
              type="button"
              role="listitem"
              className={`week__col ${d.today ? 'is-today' : ''} ${d.future ? 'is-future' : ''} ${sel === d.date ? 'is-on' : ''}`}
              onClick={() => setSel((v) => (v === d.date ? null : d.date))}
              aria-label={`${t(DAY_KEYS[i])}: ${d.future ? t('viz.notYet') : formatMoney(d.spending)}`}
            >
              <span className="week__tip" aria-hidden>{sel === d.date && !d.future ? formatMoney(d.spending, { compact: true }) : w.peak === d.date ? <Star size={12} fill="currentColor" /> : ''}</span>
              <span className="week__bar"><i style={{ height: `${h}%` }} /></span>
              <span className="week__day">{t(DAY_KEYS[i])}</span>
            </button>
          );
        })}
      </div>
      <div className="week__chips">
        {picked && !picked.future && <span className="chip-soft">{t(DAY_KEYS[w.days.indexOf(picked)])} · {formatMoney(picked.spending)}</span>}
        {w.top && (
          <span className="chip-soft" style={{ '--cat': top?.color } as React.CSSProperties}>
            <CatIcon icon={top?.icon ?? 'dots'} size={14} /> {t('viz.topCat')}: {catName(w.top.id)}
          </span>
        )}
        {w.income > 0 && <span className="chip-soft chip-soft--pos"><Coins size={14} aria-hidden /> +{formatMoney(w.income)}</span>}
        {w.total === 0 && <span className="chip-soft">{t('viz.quietWeek')}</span>}
      </div>
    </section>
  );
}

/** Ayın günleri: kayıt girilen günler dolu nokta. */
export function ActiveDays({ month, days }: { month: string; days: Set<string> }) {
  const t = useT();
  const n = daysInMonth(month);
  return (
    <div className="dots-month" role="img" aria-label={t('viz.activeDays', { n: days.size, total: n })}>
      {Array.from({ length: n }, (_, i) => {
        const d = `${month}-${String(i + 1).padStart(2, '0')}`;
        return <i key={d} className={days.has(d) ? 'is-on' : ''} />;
      })}
    </div>
  );
}

/** Bütçe çubuğu: harcanan / bütçe, aşınca taşma rengi. */
export function BudgetMeter({ spent, budget }: { spent: Money; budget: Money }) {
  const t = useT();
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  return (
    <div className="budget-meter">
      <div className="budget-meter__head">
        <span>{t('nav.budget')}</span>
        <b>{formatMoney(spent)} / {formatMoney(budget)}</b>
      </div>
      <div className="budget-meter__bar" role="img" aria-label={pctPlain(pct)}>
        <span style={{ width: `${Math.min(100, pct)}%` }} className={pct > 100 ? 'is-over' : ''} />
      </div>
    </div>
  );
}

/** Yatırım: maliyet → güncel değer → getiri (tutar ve basit yüzde) ve iki çubukla karşılaştırma. */
export function ReturnTiles({ r }: { r: ReturnSummary }) {
  const t = useT();
  const up = r.gain >= 0;
  const max = Math.max(r.cost, r.value, 1);
  return (
    <div className="ret">
      <ul className="tiles tiles--3">
        <li className="tile tile--cost">
          <span className="tile__icon"><Wallet size={17} aria-hidden /></span>
          <span className="tile__label">{t('ret.cost')}</span>
          <b className="tile__value">{formatMoney(r.cost)}</b>
        </li>
        <li className="tile tile--invest">
          <span className="tile__icon"><Sprout size={17} aria-hidden /></span>
          <span className="tile__label">{t('ret.value')}</span>
          <b className="tile__value">{formatMoney(r.value)}</b>
        </li>
        <li className={`tile ${up ? 'tile--gain' : 'tile--loss'}`}>
          <span className="tile__icon">{up ? <TrendingUp size={17} aria-hidden /> : <TrendingDown size={17} aria-hidden />}</span>
          <span className="tile__label">{t('ret.gain')}</span>
          <b className="tile__value">{formatMoney(r.gain, { sign: true })}</b>
          {r.pct !== null && <span className="delta">{pctSigned(r.pct)}</span>}
        </li>
      </ul>
      <div className="ret__bars" role="img" aria-label={t('ret.aria', { cost: formatMoney(r.cost), value: formatMoney(r.value) })}>
        <span className="ret__bar ret__bar--cost" style={{ width: `${(r.cost / max) * 100}%` }}><small>{t('ret.cost')}</small></span>
        <span className="ret__bar ret__bar--value" style={{ width: `${(r.value / max) * 100}%` }}><small>{t('ret.value')}</small></span>
      </div>
      <p className="note-line">{t(r.partial ? 'ret.notePartial' : 'ret.note')}</p>
    </div>
  );
}
