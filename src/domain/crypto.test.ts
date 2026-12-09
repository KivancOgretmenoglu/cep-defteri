import { describe, expect, it } from 'vitest';
import { emptyData } from './defaults';
import * as A from './actions';
import * as L from './ledger';
import { parseBackup, serializeBackup, transactionsCSV } from './backup';
import { ALL_UNITS, CRYPTO_UNITS, isAssetUnit, isFixedUnit, isStockUnit, qtyDecimals, roundQty, unitKind, unitOrder, type AssetUnit } from './assets';
import { cryptoUrl, parseBinance, parseCurrencyApi, parseTruncgil, sanitizeBook, type PriceBook } from './prices';
import type { Data } from './types';

const TODAY = '2026-12-09';
const TL = (n: number) => Math.round(n * 100);
const NOW = Date.UTC(2026, 11, 9, 12);

describe('kripto birimleri', () => {
  it('altı sabit birim; altın/döviz önce, hisseler sonra kalır', () => {
    expect(CRYPTO_UNITS).toEqual(['BTC', 'ETH', 'USDT', 'XRP', 'BNB', 'SOL']);
    // Eski sabit birimlerin sırası değişmez (yeni birimler sona eklenir).
    expect(ALL_UNITS.slice(0, 9)).toEqual(['gram', 'ceyrek', 'yarim', 'tam', 'cumhuriyet', 'bilezik22', 'USD', 'EUR', 'GBP']);
    for (const u of CRYPTO_UNITS) {
      expect(isFixedUnit(u)).toBe(true);
      expect(isAssetUnit(u)).toBe(true);
      expect(isStockUnit(u)).toBe(false);
      expect(unitKind(u)).toBe('crypto');
    }
    expect(unitKind('USD')).toBe('fx');
    expect(unitKind('gram')).toBe('gold');
    expect(unitKind('BIST:THYAO')).toBe('stock');
    // Kripto kodları hisse kodu sanılmaz, hisse kodları da kripto sanılmaz.
    expect(isAssetUnit('btc')).toBe(false);
    expect(isAssetUnit('US:BTC')).toBe(true);
    expect(unitKind('US:BTC')).toBe('stock');
    const units: AssetUnit[] = ['US:AAPL', 'BTC', 'BIST:THYAO', 'USD', 'SOL', 'gram', 'FON:GTL'];
    expect([...units].sort(unitOrder)).toEqual(['gram', 'USD', 'BTC', 'SOL', 'BIST:THYAO', 'US:AAPL', 'FON:GTL']);
  });

  it('miktar hassasiyeti: kripto 8 ondalık, USDT 2', () => {
    expect(qtyDecimals('BTC')).toBe(8);
    expect(qtyDecimals('SOL')).toBe(8);
    expect(qtyDecimals('USDT')).toBe(2);
    expect(roundQty(0.000123456789, 'BTC')).toBe(0.00012346);
    expect(roundQty(10.005, 'USDT')).toBe(10.01);
  });
});

describe('kripto fiyatları', () => {
  it('Binance bookTicker: alış = en iyi alış emri, satış = en iyi satış emri', () => {
    expect(cryptoUrl('BTC')).toBe('https://data-api.binance.vision/api/v3/ticker/bookTicker?symbol=BTCTRY');
    const b = parseBinance(
      [
        { symbol: 'BTCTRY', bidPrice: '3950123.45000000', bidQty: '0.1', askPrice: '3951000.00000000', askQty: '0.2' },
        { symbol: 'USDTTRY', bidPrice: '42.51000000', askPrice: '42.52000000' },
        { symbol: 'SOLTRY', bidPrice: '7000.00', askPrice: '6990.00' }, // ters: küçük olan alış
        { symbol: 'ETHTRY', bidPrice: '0', askPrice: '150000' }, // bozuk
        { symbol: 'XRPTRY', bidPrice: '100', askPrice: '300' }, // uçuk makas
        { symbol: 'DOGETRY', bidPrice: '10', askPrice: '11' }, // listede yok
        'çöp',
        null,
      ],
      NOW,
    );
    expect(b).toEqual({
      BTC: { buy: 395012345, sell: 395100000, at: NOW, source: 'live' },
      USDT: { buy: 4251, sell: 4252, at: NOW, source: 'live' },
      SOL: { buy: 699000, sell: 700000, at: NOW, source: 'live' },
    });
    // Tek nesne de olur.
    expect(Object.keys(parseBinance({ symbol: 'BNBTRY', bidPrice: '38000', askPrice: '38010' }, NOW))).toEqual(['BNB']);
    expect(parseBinance({ code: -1121, msg: 'Invalid symbol.' }, NOW)).toEqual({});
    expect(parseBinance(undefined, NOW)).toEqual({});
  });

  it('yedek kaynak (currency-api) kriptoyu orta kurla verir; altın/döviz eskisi gibi', () => {
    const b = parseCurrencyApi({ date: '2026-12-09', try: { usd: 0.0235, btc: 0.000000253, usdt: 0.02352, sol: 0.000143, xau: 0.00000555 } }, NOW);
    expect(b.BTC).toEqual({ buy: TL(1 / 0.000000253), sell: TL(1 / 0.000000253), at: NOW, source: 'live' });
    expect(b.USDT!.buy).toBe(TL(1 / 0.02352));
    expect(b.SOL).toBeDefined();
    expect(b.ETH).toBeUndefined();
    expect(b.USD!.source).toBe('live');
    expect(b.gram!.source).toBe('estimate');
  });

  it('truncgil kripto anahtarı içerse de kripto okumaz (kaynak Binance)', () => {
    const b = parseTruncgil({ BTC: { Alış: '3.950.000,00', Satış: '3.951.000,00' }, USD: { Alış: '42,50', Satış: '42,52' } }, NOW);
    expect(Object.keys(b)).toEqual(['USD']);
  });

  it('önbellek: kripto fiyatı korunur, bozuk kripto girişi atılır', () => {
    const ok = { buy: 395000000, sell: 395100000, at: NOW, source: 'live' };
    expect(sanitizeBook({ BTC: ok, ETH: { buy: -1, sell: 2, at: NOW, source: 'live' }, DOGE: ok })).toEqual({ BTC: ok });
  });
});

describe('kripto tutan yatırım hesabı', () => {
  function setup() {
    let d = emptyData();
    const bank = A.addAccount(d, { name: 'Banka', kind: 'bank', openingBalance: TL(500000), openingDate: '2026-09-01' });
    d = bank.data;
    const inv = A.addAccount(d, {
      name: 'Kripto', kind: 'investment', openingBalance: 0, openingDate: '2026-09-01', priorContribution: null,
      asset: { opening: [{ unit: 'BTC', qty: 0.015, price: TL(3800000) }, { unit: 'gram', qty: 2, price: TL(5000) }] },
    });
    return { d: inv.data, bank: bank.account.id, inv: inv.account.id };
  }
  const prices: PriceBook = {
    BTC: { buy: TL(4000000), sell: TL(4001000), at: NOW, source: 'live' },
    ETH: { buy: TL(150000), sell: TL(150100), at: NOW, source: 'live' },
    gram: { buy: TL(5200), sell: TL(5300), at: NOW, source: 'live' },
  };

  it('al, sat, değer, dağılım; yedekte ve CSV\'de gidip gelir', () => {
    let { d, bank, inv } = setup();
    expect(d.accounts.find((a) => a.id === inv)!.openingBalance).toBe(Math.round(0.015 * TL(3800000)) + TL(10000));
    d = A.addTx(d, { type: 'transfer', amount: TL(15000), date: '2026-12-01', accountId: bank, toAccountId: inv, unit: 'ETH', qty: 0.1, unitPrice: TL(150000) }, TODAY).data;
    d = A.addTx(d, { type: 'transfer', amount: TL(20000), date: '2026-12-02', accountId: inv, toAccountId: bank, unit: 'BTC', qty: 0.005, unitPrice: TL(4000000) }, TODAY).data;
    // Elde olandan fazlası satılamaz.
    expect(() => A.addTx(d, { type: 'transfer', amount: TL(80000), date: '2026-12-03', accountId: inv, toAccountId: bank, unit: 'BTC', qty: 0.02, unitPrice: TL(4000000) }, TODAY)).toThrow(A.ActionError);

    const st = L.investmentState(d, inv, prices)!;
    expect(st.asset!.positions.map((p) => [p.unit, p.qty])).toEqual([['gram', 2], ['BTC', 0.01], ['ETH', 0.1]]);
    expect(st.currentValue).toBe(TL(2 * 5200) + TL(0.01 * 4000000) + TL(0.1 * 150000));
    expect(L.portfolioMix(d, prices)).toEqual([
      { key: 'gold', value: TL(10400) },
      { key: 'crypto', value: TL(40000 + 15000) },
    ]);

    const r = parseBackup(serializeBackup(d));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual(d);
    const csv = transactionsCSV(d);
    expect(csv).toContain('ETH');
    expect(csv).toContain('0,1');
  });

  it('kesirli miktar 8 ondalığa yuvarlanır', () => {
    let { d, bank, inv } = setup();
    d = A.addTx(d, { type: 'transfer', amount: TL(1000), date: '2026-12-01', accountId: bank, toAccountId: inv, unit: 'BTC', qty: 0.000250000001, unitPrice: TL(4000000) }, TODAY).data;
    expect(A.heldQty(d, d.accounts.find((a) => a.id === inv)!, 'BTC')).toBe(0.01525);
  });

  it('bilinmeyen coin yedekte reddedilir', () => {
    const { d } = setup();
    const bad = structuredClone(d) as Data;
    bad.accounts = bad.accounts.map((a) => (a.asset ? { ...a, asset: { opening: [{ unit: 'DOGE' as AssetUnit, qty: 1, price: 100 }] } } : a));
    expect(parseBackup(serializeBackup(bad)).ok).toBe(false);
  });
});
