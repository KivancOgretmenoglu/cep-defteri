/**
 * Kategori pastası (halka): hangi kategoriye ne kadar gitti. Dilim rengi kategorinin kendi rengi;
 * kimlik yalnız renkte değil, yanındaki listede ad + yüzde ile de var. Dilime ya da listeye dokununca
 * ortada o kategorinin tutarı ve payı görünür; tekrar dokununca toplam. Gizle modunda tutarlar maskelenir.
 */
import { useMemo, useState } from 'react';
import { useT } from '../i18n';
import { formatMoney, pctPlain } from '../i18n/format';
import type { Money } from '../domain/money';
import { CatIcon } from './icons';
import { REST_ID, donutSlices, pctOf, type DonutSlice } from './donut';

export interface DonutRow {
  id: string;
  value: Money;
  color: string;
  name: string;
  icon: string;
}

const R = 46;
const C = 2 * Math.PI * R;
const SIZE = 120;

function point(share: number, r: number) {
  const a = share * 2 * Math.PI - Math.PI / 2;
  return { x: SIZE / 2 + r * Math.cos(a), y: SIZE / 2 + r * Math.sin(a) };
}

export function CategoryDonut({ rows, max = 6 }: { rows: DonutRow[]; max?: number }) {
  const t = useT();
  const slices = useMemo(() => donutSlices(rows, max), [rows, max]);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const [sel, setSel] = useState<string | null>(null);
  if (!slices.length) return null;
  const picked = slices.find((s) => s.id === sel) ?? null;
  const label = (s: DonutSlice) => (s.id === REST_ID ? t('donut.rest', { n: s.rest!.length }) : byId.get(s.id)?.name ?? '');
  const toggle = (id: string) => setSel((v) => (v === id ? null : id));
  const summary = slices.map((s) => `${label(s)} ${pctPlain(pctOf(s.share))}`).join(', ');

  return (
    <div className="donut">
      <div className="donut__chart">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t('donut.aria', { list: summary })}>
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} className="donut__track" />
          {slices.map((s) => {
            const len = Math.max(0, (s.end - s.start) * C);
            return (
              <circle
                key={s.id}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={R}
                className={`donut__slice ${sel && sel !== s.id ? 'is-dim' : ''} ${sel === s.id ? 'is-on' : ''}`}
                stroke={s.color}
                strokeDasharray={`${len} ${C - len}`}
                strokeDashoffset={-s.start * C}
                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                onClick={() => toggle(s.id)}
              />
            );
          })}
          {/* 2px zemin rengi aralar: dilimler birbirine yapışmasın */}
          {slices.length > 1 &&
            slices.map((s) => {
              const a = point(s.start, R - 13), b = point(s.start, R + 13);
              return <line key={`gap-${s.id}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="donut__gap" />;
            })}
        </svg>
        <div className="donut__center" aria-live="polite">
          {picked ? (
            <>
              <small>{label(picked)}</small>
              <b>{formatMoney(picked.value, { compact: true })}</b>
              <small>{pctPlain(pctOf(picked.share))}</small>
            </>
          ) : (
            <>
              <small>{t('donut.total')}</small>
              <b>{formatMoney(total, { compact: true })}</b>
            </>
          )}
        </div>
      </div>
      <ul className="donut__legend">
        {slices.map((s) => {
          const row = byId.get(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`donut__key ${sel === s.id ? 'is-on' : ''}`}
                aria-pressed={sel === s.id}
                onClick={() => toggle(s.id)}
              >
                <i style={{ background: s.color }} aria-hidden>
                  {row && <CatIcon icon={row.icon} size={11} />}
                </i>
                <span className="donut__name">{label(s)}</span>
                <span className="donut__pct">{pctPlain(pctOf(s.share))}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
