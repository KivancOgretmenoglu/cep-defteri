import { useMemo, useRef, useState } from 'react';
import { FileUp } from 'lucide-react';
import type { ID } from '../domain/types';
import {
  IMP_FIELDS, buildImport, detectDateOrder, guessMapping, isOwnFormat, looksLikeHeader, parseAmountCell, parseCSV,
  type DateOrder, type ImpField, type ImpMap, type ImportOptions, type SkippedRow,
} from '../domain/csvImport';
import { isDaily } from '../domain/ledger';
import { catName, formatMoney, shortDate } from '../i18n/format';
import { useT } from '../i18n';
import type { Key } from '../i18n/core';
import { commit, showToast } from '../store/store';
import { closeSheet } from '../ui/nav';
import { Chip, FormError, Segmented, Sheet } from '../ui/kit';
import { useData } from '../ui/hooks';

const FIELD_LABEL: Record<ImpField, Key> = {
  date: 'imp.colDate', amount: 'imp.colAmount', out: 'imp.colOut', in: 'imp.colIn', type: 'imp.colType', category: 'imp.colCategory',
  account: 'imp.colAccount', toAccount: 'imp.colToAccount', note: 'imp.colNote', tags: 'imp.colTags',
};
const MAX_SKIPPED = 30;
const MAX_PREVIEW = 8;

/** CSV içe aktarma: dosya seç ya da yapıştır → sütunları eşle → önizle → tek değişiklik olarak ekle (geri alınabilir). */
export function ImportSheet() {
  const t = useT();
  const { data, today } = useData();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<string[][] | null>(null);
  const [name, setName] = useState('');
  const [paste, setPaste] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [own, setOwn] = useState(false);
  const [hasHeader, setHasHeader] = useState(true);
  const [map, setMap] = useState<ImpMap>({});
  const [order, setOrder] = useState<DateOrder>('dmy');
  const [positiveAs, setPositiveAs] = useState<'income' | 'expense'>('income');
  const [createCats, setCreateCats] = useState(true);
  const [shiftOpening, setShiftOpening] = useState(true);
  const daily = data.accounts.filter((a) => isDaily(a) && !a.archived);
  const [accountId, setAccountId] = useState<ID>(data.settings.lastAccountId && daily.some((a) => a.id === data.settings.lastAccountId) ? data.settings.lastAccountId : daily[0]?.id ?? '');
  const expCats = data.categories.filter((c) => c.kind === 'expense' && !c.archived);
  const incCats = data.categories.filter((c) => c.kind === 'income' && !c.archived);
  const [expCat, setExpCat] = useState<ID>(expCats.find((c) => c.id === 'e-other')?.id ?? expCats[expCats.length - 1]?.id ?? '');
  const [incCat, setIncCat] = useState<ID>(incCats.find((c) => c.id === 'i-other')?.id ?? incCats[incCats.length - 1]?.id ?? '');

  function load(text: string, fileName: string) {
    setErr(null);
    const r = parseCSV(text);
    if (r.length === 0) return setErr(t('imp.empty'));
    const header = looksLikeHeader(r, t.lang);
    const body = header ? r.slice(1) : r;
    const m = guessMapping(header ? r[0] : null, body, t.lang);
    const amounts = body.slice(0, 200).map((row) => (m.amount !== undefined ? parseAmountCell(row[m.amount] ?? '') : null)).filter((v): v is number => v !== null);
    setRows(r);
    setName(fileName);
    setHasHeader(header);
    setMap(m);
    setOwn(isOwnFormat(header ? r[0] : null));
    setOrder(detectDateOrder(m.date !== undefined ? body.slice(0, 200).map((row) => row[m.date!] ?? '') : [], t.lang));
    // Hiç eksi tutar yoksa liste büyük olasılıkla bir harcama listesidir.
    setPositiveAs(amounts.length > 0 && amounts.every((v) => v > 0) ? 'expense' : 'income');
  }
  async function onFile(f: File | undefined) {
    if (!f) return;
    try {
      load(await f.text(), f.name);
    } catch {
      setErr(t('imp.readFail'));
    }
  }

  const opts: ImportOptions | null = rows
    ? { hasHeader, map, defaultAccountId: accountId, expenseCatId: expCat, incomeCatId: incCat, positiveAs, createCats, shiftOpening, dateOrder: order, lang: t.lang }
    : null;
  const ready = !!opts && map.date !== undefined && (map.amount !== undefined || map.out !== undefined || map.in !== undefined);
  const optsKey = JSON.stringify(opts);
  const plan = useMemo(() => (ready && opts ? buildImport(data, rows!, opts, today) : null), [ready, data, rows, today, optsKey]);

  function apply() {
    if (!plan || !opts || plan.added.length === 0) return;
    let n = 0;
    const e = commit((d, day) => {
      const p = buildImport(d, rows!, opts, day);
      n = p.added.length;
      return p.data;
    }, t('imp.done', { n: plan.added.length }));
    if (e) return setErr(e);
    if (n !== plan.added.length) showToast(t('imp.done', { n }));
    closeSheet();
  }

  const cols = rows ? Math.max(...rows.slice(0, 50).map((r) => r.length)) : 0;
  const header = rows && hasHeader ? rows[0] : null;
  const colLabel = (i: number) => (header?.[i] ? header[i] : t('imp.colN', { n: i + 1 }));
  const skipText = (s: SkippedRow) => s.text ?? (s.key ? t(s.key, s.vars) : '');
  const accName = (id: ID) => data.accounts.find((a) => a.id === id)?.name ?? '';
  const noTypeInfo = map.type === undefined && map.out === undefined && map.in === undefined;
  const numericDates = !!rows && map.date !== undefined && rows.slice(hasHeader ? 1 : 0, 50).some((r) => /^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}/.test(r[map.date!] ?? ''));

  return (
    <Sheet
      title={t('imp.title')}
      onClose={closeSheet}
      wide
      footer={
        rows ? (
          <div className="sheet-actions">
            <button className="btn btn--ghost" onClick={() => { setRows(null); setPaste(''); }}>{t('imp.another')}</button>
            <button className="btn btn--primary btn--grow" disabled={!plan || plan.added.length === 0} onClick={apply}>
              {t('imp.go', { n: plan?.added.length ?? 0 })}
            </button>
          </div>
        ) : undefined
      }
    >
      {!rows ? (
        <>
          <p className="muted">{t('imp.hint')}</p>
          <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
          <button className="btn btn--secondary" onClick={() => fileRef.current?.click()}><FileUp size={17} /> {t('imp.pick')}</button>
          <label className="field">
            <span className="field__label">{t('imp.paste')}</span>
            <textarea className="input imp-paste" rows={5} value={paste} placeholder={t('imp.pastePh')} onChange={(e) => setPaste(e.target.value)} />
          </label>
          {paste.trim() && <button className="btn btn--ghost" onClick={() => load(paste, '')}>{t('imp.previewBtn')}</button>}
        </>
      ) : (
        <>
          <p className="note-line">{name && <><b>{name}</b> · </>}{t('imp.rowsCount', { n: rows.length - (hasHeader ? 1 : 0) })}</p>
          {own && <p className="note-line">{t('imp.ownFormat')}</p>}
          <label className="check-row">
            <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
            <span>{t('imp.hasHeader')}</span>
          </label>
          <details className="details" open={!own}>
            <summary>{t('imp.columns')}</summary>
            <div className="imp-map">
              {IMP_FIELDS.map((f) => (
                <label key={f} className="imp-map__row">
                  <span>{t(FIELD_LABEL[f])}</span>
                  <select className="input input--small" value={map[f] ?? ''} onChange={(e) => setMap({ ...map, [f]: e.target.value === '' ? undefined : Number(e.target.value) })}>
                    <option value="">{t('imp.none')}</option>
                    {Array.from({ length: cols }, (_, i) => <option key={i} value={i}>{colLabel(i)}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </details>
          {numericDates && (
            <div className="setting-row">
              <span>{t('imp.dateOrder')}</span>
              <Segmented size="sm" label={t('imp.dateOrder')} value={order} onChange={setOrder} options={[{ value: 'dmy', label: t('imp.dmy') }, { value: 'mdy', label: t('imp.mdy') }]} />
            </div>
          )}
          {noTypeInfo && (
            <div className="setting-row">
              <span>{t('imp.positiveAs')}<small>{t('imp.signHint')}</small></span>
              <Segmented size="sm" label={t('imp.positiveAs')} value={positiveAs} onChange={setPositiveAs} options={[{ value: 'income', label: t('imp.positiveIncome') }, { value: 'expense', label: t('imp.positiveExpense') }]} />
            </div>
          )}
          {daily.length > 1 && (
            <fieldset className="block">
              <legend>{t('imp.defaultAccount')}</legend>
              <div className="chip-row">
                {daily.map((a) => <Chip key={a.id} on={accountId === a.id} onClick={() => setAccountId(a.id)}>{a.name}</Chip>)}
              </div>
            </fieldset>
          )}
          <div className="imp-map">
            <label className="imp-map__row">
              <span>{t('imp.defaultExpenseCat')}</span>
              <select className="input input--small" value={expCat} onChange={(e) => setExpCat(e.target.value)}>
                {expCats.map((c) => <option key={c.id} value={c.id}>{catName(c)}</option>)}
              </select>
            </label>
            <label className="imp-map__row">
              <span>{t('imp.defaultIncomeCat')}</span>
              <select className="input input--small" value={incCat} onChange={(e) => setIncCat(e.target.value)}>
                {incCats.map((c) => <option key={c.id} value={c.id}>{catName(c)}</option>)}
              </select>
            </label>
          </div>
          {map.category !== undefined && (
            <label className="check-row">
              <input type="checkbox" checked={createCats} onChange={(e) => setCreateCats(e.target.checked)} />
              <span>{t('imp.createCats')}{plan && plan.newCats.length > 0 && <small>{t('imp.newCats', { names: plan.newCats.join(', ') })}</small>}</span>
            </label>
          )}
          {plan && plan.early.length > 0 && (
            <label className="check-row">
              <input type="checkbox" checked={shiftOpening} onChange={(e) => setShiftOpening(e.target.checked)} />
              <span>
                {plan.early.map((x) => t('imp.shiftOpening', { name: x.name, date: shortDate(x.earliest) })).join(' · ')}
                <small>{t('imp.shiftOpeningHint', { opening: plan.early.map((x) => shortDate(x.openingDate)).join(', ') })}</small>
              </span>
            </label>
          )}
          {!ready ? (
            <p className="form-error">{t('imp.needCols')}</p>
          ) : plan && (
            <section className="imp-preview" aria-label={t('imp.preview')}>
              <p className="imp-preview__sum"><b>{t('imp.summary', { ok: plan.added.length, skip: plan.skipped.length })}</b></p>
              {plan.added.length === 0 && <p className="muted">{t('imp.nothing')}</p>}
              {plan.added.length > 0 && (
                <ul className="imp-list">
                  {plan.added.slice(0, MAX_PREVIEW).map(({ line, draft }) => {
                    const cat = draft.categoryId ? plan.data.categories.find((c) => c.id === draft.categoryId) : undefined;
                    return (
                      <li key={line}>
                        <span className="imp-list__date">{shortDate(draft.date, today)}</span>
                        <span className="imp-list__what">
                          {draft.note || (cat ? catName(cat) : `${accName(draft.accountId)} → ${accName(draft.toAccountId ?? '')}`)}
                          <small>{draft.type === 'transfer' ? `${accName(draft.accountId)} → ${accName(draft.toAccountId ?? '')}` : `${cat ? catName(cat) : ''} · ${accName(draft.accountId)}`}</small>
                        </span>
                        <span className={`imp-list__amt ${draft.type === 'income' ? 'tone-pos' : draft.type === 'transfer' ? 'tone-invest' : ''}`}>
                          {draft.type === 'income' ? '+' : draft.type === 'expense' ? '−' : ''}{formatMoney(draft.amount)}
                        </span>
                      </li>
                    );
                  })}
                  {plan.added.length > MAX_PREVIEW && <li className="muted">{t('imp.moreRows', { n: plan.added.length - MAX_PREVIEW })}</li>}
                </ul>
              )}
              {plan.skipped.length > 0 && (
                <details className="details">
                  <summary>{t('imp.skipped')} ({plan.skipped.length})</summary>
                  <ul className="imp-skips">
                    {plan.skipped.slice(0, MAX_SKIPPED).map((s, i) => (
                      <li key={i}>{t('imp.row', { n: s.line })}: {skipText(s)}</li>
                    ))}
                    {plan.skipped.length > MAX_SKIPPED && <li>{t('imp.moreRows', { n: plan.skipped.length - MAX_SKIPPED })}</li>}
                  </ul>
                </details>
              )}
            </section>
          )}
        </>
      )}
      <FormError msg={err} />
    </Sheet>
  );
}
