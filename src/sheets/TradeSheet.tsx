/**
 * Tek ekranda Al / Sat: ne → ne kadar (miktar ya da TL) → hangi hesap. Fiyat güncel fiyatla dolu gelir
 * (alımda satış, satımda alış fiyatı) ve düzeltilebilir. Satışta eline geçecek tutar ve ortalama maliyete
 * göre tahmini kâr/zarar gösterilir. Kayıt, TxSheet'in yatırım sekmesiyle aynı transfer işlemidir.
 */
import { useEffect, useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import {
  CRYPTO_UNITS, FX_UNITS, GOLD_UNITS, isAssetUnit, isFundUnit, isStockUnit, parseQty, qtyDecimals, qtyToInput, roundQty, unitOrder,
  type AssetUnit, type StockUnit,
} from '../domain/assets';
import * as A from '../domain/actions';
import { addDays, type ISODate } from '../domain/dates';
import { assetQuantities, investmentState, isInvestment } from '../domain/ledger';
import type { Account, ID } from '../domain/types';
import { computeTrade, sellGain, type TradeMode, type TradeSide } from '../domain/trade';
import { useT } from '../i18n';
import { formatMoney, formatUnitPrice, moneyToInput, parseMoney, parseUnitPrice, shortDate, unitPriceToInput } from '../i18n/format';
import { getLang } from '../i18n/lang';
import { mascotEvent } from '../mascot/events';
import { commit } from '../store/store';
import { fetchStockQuote, refreshPrices, usePrices } from '../store/prices';
import { stockName, useStockList } from '../store/stockList';
import { ACCOUNT_ICONS } from '../ui/icons';
import { Chip, FormError, MoneyInput, Segmented, Sheet } from '../ui/kit';
import { closeSheet, openSheet } from '../ui/nav';
import { dailyAccounts, useData } from '../ui/hooks';
import { agoText, chipName, formatQty, PriceInput, QtyInput, StockQuoteLine, unitName, unitShort } from './AssetFields';
import { StockPicker } from './StockPicker';

interface Holding {
  accId: ID;
  unit: AssetUnit;
  qty: number;
}

export function TradeSheet({ side: side0, accountId: acc0, unit: unit0 }: { side: TradeSide; accountId?: ID; unit?: string }) {
  const T = useT();
  const { data, today } = useData();
  const prices = usePrices();
  useStockList();
  const hide = data.settings.hideTotals;
  const lang = getLang();

  const assetAccs = data.accounts.filter((a): a is Account => isInvestment(a) && !!a.asset && !a.archived);
  const holdings: Holding[] = useMemo(() => {
    const out: Holding[] = [];
    for (const a of data.accounts) {
      if (!isInvestment(a) || !a.asset || a.archived) continue;
      for (const [unit, qty] of assetQuantities(data, a)) if (qty > 0) out.push({ accId: a.id, unit, qty });
    }
    return out.sort((x, y) => unitOrder(x.unit, y.unit));
  }, [data]);
  const daily = dailyAccounts(data);

  const presetUnit = isAssetUnit(unit0) ? unit0 : null;
  const presetAcc = acc0 && assetAccs.some((a) => a.id === acc0) ? acc0 : undefined;
  const firstHolding = (u: AssetUnit | null) => (u ? holdings.find((h) => h.unit === u && (!presetAcc || h.accId === presetAcc)) ?? holdings.find((h) => h.unit === u) : undefined);

  const [side, setSide] = useState<TradeSide>(side0);
  const [unit, setUnit] = useState<AssetUnit | null>(presetUnit ?? (side0 === 'sell' && holdings.length === 1 ? holdings[0].unit : null));
  const [invId, setInvId] = useState<ID>(presetAcc ?? firstHolding(presetUnit)?.accId ?? (side0 === 'sell' && holdings.length === 1 ? holdings[0].accId : assetAccs[0]?.id ?? ''));
  const [newStocks, setNewStocks] = useState<StockUnit[]>(presetUnit && isStockUnit(presetUnit) ? [presetUnit] : []);
  const [picking, setPicking] = useState(false);
  const [mode, setMode] = useState<TradeMode>('qty');
  const [qtyRaw, setQtyRaw] = useState('');
  const [amountRaw, setAmountRaw] = useState('');
  const [priceRaw, setPriceRaw] = useState('');
  const [priceTouched, setPriceTouched] = useState(false);
  const lastDaily = data.settings.lastAccountId && daily.some((d) => d.account.id === data.settings.lastAccountId) ? data.settings.lastAccountId : daily[0]?.account.id ?? '';
  const [dailyId, setDailyId] = useState<ID>(lastDaily);
  const [date, setDate] = useState<ISODate>(today);
  const [err, setErr] = useState<string | null>(null);

  // Satışta seçili tür bu hesapta yoksa elinde olan hesaba geç.
  const held = unit ? holdings.find((h) => h.unit === unit && h.accId === invId)?.qty ?? 0 : 0;
  const account = data.accounts.find((a) => a.id === invId);

  const avgCost = useMemo(() => {
    if (!unit || !account) return 0;
    const st = investmentState(data, account.id, prices.book);
    return st?.asset?.positions.find((p) => p.unit === unit)?.avgCost ?? 0;
  }, [data, account, unit, prices.book]);
  useEffect(() => {
    if (!unit) return;
    void refreshPrices();
    if (isStockUnit(unit)) void fetchStockQuote(unit);
  }, [unit]);

  if (assetAccs.length === 0) {
    return (
      <Sheet title={T(side === 'buy' ? 'trade.titleBuy' : 'trade.titleSell')} onClose={closeSheet}>
        <div className="empty-inline">
          <p>{T('trade.noAssetAcc')}</p>
          <button className="btn btn--primary" onClick={() => { closeSheet(); openSheet({ kind: 'account', kindPreset: 'investment' }); }}>{T('trade.openAcc')}</button>
        </div>
      </Sheet>
    );
  }

  const live = unit ? prices.book[unit] : undefined;
  const suggested = live ? (side === 'buy' ? live.sell : live.buy) : null;
  const effPriceRaw = priceTouched ? priceRaw : suggested && unit ? unitPriceToInput(suggested, unit) : '';
  const price = unit ? parseUnitPrice(effPriceRaw, unit) : null;
  const qtyIn = parseQty(qtyRaw, lang);
  const amountIn = parseMoney(amountRaw);
  const calc = unit ? computeTrade({ unit, side, mode, qty: qtyIn, amount: amountIn, price, held }) : null;
  const trade = calc && 'ok' in calc ? calc.ok : null;
  const gain = trade && side === 'sell' ? sellGain(trade, avgCost) : null;

  const pick = (u: AssetUnit, accId?: ID) => {
    setUnit(u);
    setErr(null);
    setPriceTouched(false);
    setPriceRaw('');
    if (accId) setInvId(accId);
    else {
      const h = holdings.find((x) => x.unit === u && x.accId === invId) ?? holdings.find((x) => x.unit === u);
      if (h) setInvId(h.accId);
    }
    if (qtyDecimals(u) === 0 && qtyIn !== null && !Number.isInteger(qtyIn)) setQtyRaw('');
  };

  const switchSide = (s: TradeSide) => {
    setSide(s);
    setErr(null);
    setPriceTouched(false);
    setPriceRaw('');
    if (s === 'sell' && unit && !holdings.some((h) => h.unit === unit)) setUnit(holdings.length === 1 ? holdings[0].unit : null);
    if (s === 'sell' && unit) {
      const h = holdings.find((x) => x.unit === unit && x.accId === invId) ?? holdings.find((x) => x.unit === unit);
      if (h) setInvId(h.accId);
    }
  };

  const problemText = (): string | null => {
    if (!unit) return T('trade.needWhat');
    if (!calc || 'ok' in calc) return null;
    switch (calc.problem) {
      case 'price': return T('trade.needPrice');
      case 'qty': return T('trade.needQty');
      case 'whole': return T('stock.qtyWhole');
      case 'amount': return T('trade.needAmount');
      case 'tooMuch': return T('trade.tooMuch', { qty: formatQty(T, held, unit) });
    }
  };

  function save() {
    if (!unit || !trade) return setErr(problemText());
    if (!dailyId) return setErr(T('trade.noDaily'));
    if (!invId) return setErr(T('txs.addInvFirst'));
    const asset = { unit, qty: trade.qty, unitPrice: trade.unitPrice };
    const draft: A.TxDraft = side === 'buy'
      ? { type: 'transfer', amount: trade.amount, date, accountId: dailyId, toAccountId: invId, ...asset }
      : { type: 'transfer', amount: trade.amount, date, accountId: invId, toAccountId: dailyId, ...asset };
    const q = formatQty(T, trade.qty, unit);
    const e = commit((d, t) => A.addTx(d, draft, t).data, `${T(side === 'buy' ? 'trade.savedBuy' : 'trade.savedSell', { qty: q })} · ${formatMoney(trade.amount)}`, { pulse: true });
    if (e) return setErr(e);
    mascotEvent(side === 'buy' ? { type: 'invest', amount: trade.amount } : { type: 'withdraw', amount: trade.amount });
    closeSheet();
  }

  const M = (v: number, sign = false) => formatMoney(v, { sign, reveal: true });
  const accName = (id: ID) => data.accounts.find((a) => a.id === id)?.name ?? '';
  const heldUnits = [...new Set(holdings.map((h) => h.unit))];
  const extraStocks = newStocks.filter((s) => !heldUnits.includes(s));
  const chip = (u: AssetUnit) => (
    <Chip key={u} on={u === unit} onClick={() => pick(u)} title={isStockUnit(u) ? stockName(u) : undefined}>{chipName(T, u)}</Chip>
  );
  const problem = problemText();
  const showProblem = !!unit && (qtyRaw.trim() !== '' || amountRaw.trim() !== '' || priceTouched) && problem;

  return (
    <Sheet
      title={T(side === 'buy' ? 'trade.titleBuy' : 'trade.titleSell')}
      onClose={closeSheet}
      footer={
        <>
          <FormError msg={err} />
          <button className={`btn btn--primary btn--block`} onClick={save} data-testid="trade-save">
            {trade && unit
              ? T(side === 'buy' ? 'trade.saveBuy' : 'trade.saveSell', { qty: formatQty(T, trade.qty, unit), amount: M(trade.amount) })
              : T(side === 'buy' ? 'trade.buy' : 'trade.sell')}
          </button>
        </>
      }
    >
      <Segmented
        label={T('trade.sideLabel')}
        value={side}
        onChange={switchSide}
        options={[{ value: 'buy', label: T('trade.buy') }, { value: 'sell', label: T('trade.sell') }]}
      />

      {/* 1. Ne? */}
      <fieldset className="block trade-block">
        <legend>{T('trade.what')}</legend>
        {unit ? (
          <div className="trade-picked">
            <span className="trade-picked__name">
              {unitName(T, unit)}
              <small>
                {held > 0 ? T('trade.youHold', { qty: hide ? '•••' : formatQty(T, held, unit) }) : null}
                {assetAccs.length > 1 && <>{held > 0 ? ' · ' : ''}{T('trade.inAcc', { name: accName(invId) })}</>}
              </small>
            </span>
            <button type="button" className="link link--small" onClick={() => setUnit(null)}>{T('trade.change')}</button>
          </div>
        ) : side === 'sell' ? (
          holdings.length === 0 ? (
            <p className="callout callout--quiet">{T('trade.nothingToSell')}</p>
          ) : (
            <ul className="trade-list">
              {holdings.map((h) => (
                <li key={h.accId + h.unit}>
                  <button type="button" className="trade-list__row" onClick={() => pick(h.unit, h.accId)}>
                    <span className="trade-list__name">{unitName(T, h.unit)}{assetAccs.length > 1 && <small>{accName(h.accId)}</small>}</span>
                    <span className="trade-list__qty">{hide ? '•••' : formatQty(T, h.qty, h.unit)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : (
          <div className="trade-groups">
            {(heldUnits.length > 0 || extraStocks.length > 0) && (
              <div className="trade-group"><span className="trade-group__label">{T('trade.held')}</span><div className="chip-row">{[...heldUnits, ...extraStocks].map(chip)}</div></div>
            )}
            <div className="trade-group"><span className="trade-group__label">{T('trade.gold')}</span><div className="chip-row">{GOLD_UNITS.filter((u) => !heldUnits.includes(u)).map(chip)}</div></div>
            <div className="trade-group"><span className="trade-group__label">{T('trade.fx')}</span><div className="chip-row">{FX_UNITS.filter((u) => !heldUnits.includes(u)).map(chip)}</div></div>
            <div className="trade-group"><span className="trade-group__label">{T('trade.crypto')}</span><div className="chip-row">{CRYPTO_UNITS.filter((u) => !heldUnits.includes(u)).map(chip)}</div></div>
            <div className="chip-row"><Chip onClick={() => setPicking(true)}><TrendingUp size={14} aria-hidden /> {T('trade.stock')}</Chip></div>
          </div>
        )}
      </fieldset>
      {picking && (
        <StockPicker
          held={heldUnits.filter(isStockUnit)}
          onClose={() => setPicking(false)}
          onPick={(u) => {
            if (!heldUnits.includes(u)) setNewStocks((s) => (s.includes(u) ? s : [...s, u]));
            pick(u);
            setPicking(false);
          }}
        />
      )}

      {/* 2. Ne kadar? */}
      {unit && (
        <fieldset className="block trade-block">
          <legend>{T('trade.howMuch')}</legend>
          <Segmented
            size="sm"
            label={T('trade.modeLabel')}
            value={mode}
            onChange={(m) => {
              // Geçişte diğer alanı hesaplanan değerle doldur: yazılanlar kaybolmasın.
              if (m === 'amount' && trade) setAmountRaw(moneyToInput(trade.amount));
              if (m === 'qty' && trade) setQtyRaw(qtyToInput(trade.qty, unit, lang));
              setMode(m);
            }}
            options={[{ value: 'qty', label: T('trade.byQty') }, { value: 'amount', label: T('trade.byAmount') }]}
          />
          <div className="asset-fields__row">
            {mode === 'qty' ? (
              <QtyInput
                label={isFundUnit(unit) ? T('stock.fundQtyLabel', { unit: chipName(T, unit) }) : isStockUnit(unit) ? T('stock.qtyLabel', { unit: chipName(T, unit) }) : T('asset.qtyLabel', { unit: unitShort(T, unit) })}
                value={qtyRaw}
                whole={qtyDecimals(unit) === 0}
                onChange={setQtyRaw}
              />
            ) : (
              <MoneyInput label={T('trade.amountLabel')} value={amountRaw} onChange={setAmountRaw} />
            )}
            <PriceInput
              label={T(side === 'buy' ? 'trade.priceBuy' : 'trade.priceSell', { unit: unitShort(T, unit) })}
              unit={unit}
              value={effPriceRaw}
              onChange={(v) => {
                setPriceTouched(true);
                setPriceRaw(v);
              }}
            />
          </div>
          {side === 'sell' && held > 0 && (
            <div className="chip-row">
              <Chip on={mode === 'qty' && qtyIn !== null && roundQty(qtyIn, unit) === roundQty(held, unit)} onClick={() => { setMode('qty'); setQtyRaw(qtyToInput(held, unit, lang)); }}>
                {T('trade.all', { qty: hide ? '•••' : formatQty(T, held, unit) })}
              </Chip>
            </div>
          )}
          {isStockUnit(unit) && <StockQuoteLine unit={unit} side={side === 'buy' ? 'sell' : 'buy'} />}
          <p className="note-line">
            {isStockUnit(unit)
              ? suggested ? T('stock.editHint', { price: formatUnitPrice(suggested, unit) }) : isFundUnit(unit) ? T('stock.fundNote') : T('asset.noPrice')
              : live && suggested
                ? T('asset.liveNote', { side: T(side === 'buy' ? 'asset.side.sell' : 'asset.side.buy'), price: formatMoney(suggested, { reveal: true }), ago: agoText(T, live.at) })
                : T('asset.noPrice')}
          </p>
          {showProblem && <p className="field-error" role="status">{problem}</p>}

          {trade && (
            <dl className="kv trade-preview" aria-live="polite">
              <div className="kv__strong"><dt>{T(side === 'buy' ? 'trade.pay' : 'trade.getBack')}</dt><dd>{M(trade.amount)}</dd></div>
              {side === 'sell' && gain !== null && (
                <div><dt>{T('trade.gain')} <small>{T('trade.gainHint')}</small></dt><dd className={gain > 0 ? 'tone-pos' : gain < 0 ? 'tone-warn' : ''}>{M(gain, true)}</dd></div>
              )}
              <div><dt>{T('trade.after')}</dt><dd>{hide ? '•••' : formatQty(T, roundQty(side === 'buy' ? held + trade.qty : held - trade.qty, unit), unit)}</dd></div>
            </dl>
          )}
        </fieldset>
      )}

      {/* 3. Hangi hesap? */}
      {unit && (
        <fieldset className="block trade-block">
          <legend>{T(side === 'buy' ? 'trade.fromAcc' : 'trade.toAcc')}</legend>
          {daily.length === 0 ? (
            <div className="empty-inline">
              <p>{T('trade.noDaily')}</p>
              <button className="btn btn--secondary btn--small" onClick={() => { closeSheet(); openSheet({ kind: 'account' }); }}>{T('trade.addDaily')}</button>
            </div>
          ) : (
            <div className="chip-row" role="group" aria-label={T(side === 'buy' ? 'trade.fromAcc' : 'trade.toAcc')}>
              {daily.map(({ account: a, balance }) => {
                const I = ACCOUNT_ICONS[a.kind];
                return (
                  <Chip key={a.id} on={dailyId === a.id} onClick={() => setDailyId(a.id)}>
                    <I size={16} aria-hidden /> {a.name} {!hide && <span className="chip__meta">{formatMoney(balance)}</span>}
                  </Chip>
                );
              })}
            </div>
          )}
          {side === 'buy' && assetAccs.length > 1 && (
            <>
              <p className="field__label trade-sub">{T('trade.invAcc')}</p>
              <div className="chip-row" role="group" aria-label={T('trade.invAcc')}>
                {assetAccs.map((a) => <Chip key={a.id} on={invId === a.id} onClick={() => setInvId(a.id)}>{a.name}</Chip>)}
              </div>
            </>
          )}
          <div className="chip-row trade-date" role="group" aria-label={T('csv.date')}>
            <Chip on={date === today} onClick={() => setDate(today)}>{T('txs.today')}</Chip>
            <Chip on={date === addDays(today, -1)} onClick={() => setDate(addDays(today, -1))}>{T('txs.yesterday')}</Chip>
            <label className={`chip chip--date ${date !== today && date !== addDays(today, -1) ? 'is-on' : ''}`}>
              <span>{date !== today && date !== addDays(today, -1) ? shortDate(date, today) : T('txs.pickDate')}</span>
              <input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label={T('txs.pickDate')} />
            </label>
          </div>
        </fieldset>
      )}
    </Sheet>
  );
}
