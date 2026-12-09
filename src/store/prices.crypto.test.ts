import { afterEach, describe, expect, it, vi } from 'vitest';

function fakeStorage() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), dump: m };
}

const TRUNCGIL = Object.fromEntries(
  [['gram-altin', '5.200,00', '5.300,00'], ['ceyrek-altin', '8.500,00', '8.700,00'], ['yarim-altin', '17.000,00', '17.400,00'],
   ['tam-altin', '34.000,00', '34.800,00'], ['cumhuriyet-altini', '35.000,00', '35.800,00'], ['22-ayar-bilezik', '4.700,00', '4.900,00'],
   ['USD', '42,50', '42,52'], ['EUR', '49,10', '49,15'], ['GBP', '56,00', '56,10']]
    .map(([k, a, s]) => [k, { Alış: a, Satış: s, Değişim: '%0,50' }]),
);
const BINANCE: Record<string, [string, string]> = {
  BTCTRY: ['3950000.00', '3951000.00'], ETHTRY: ['150000.00', '150050.00'], USDTTRY: ['42.51', '42.52'],
  XRPTRY: ['95.10', '95.12'], BNBTRY: ['38000.00', '38010.00'], SOLTRY: ['7000.00', '7002.00'],
};

/** Ağ: verilen sunucular yanıt verir, ötekiler hata. Hangi adreslere gidildiği kaydedilir. */
function stubNet(up: { truncgil?: boolean; binance?: boolean; currencyApi?: boolean }) {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url);
    const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
    if (url.includes('truncgil') && up.truncgil) return ok(TRUNCGIL);
    if (url.includes('binance') && up.binance) {
      const sym = new URL(url).searchParams.get('symbol')!;
      return ok({ symbol: sym, bidPrice: BINANCE[sym][0], askPrice: BINANCE[sym][1] });
    }
    if (url.includes('currency-api') && up.currencyApi) return ok({ try: { usd: 1 / 42.6, btc: 1 / 3900000, eth: 1 / 149000, xau: 1 / 170000 } });
    throw new Error('offline');
  });
  return calls;
}

describe('fiyat yenileme: kripto', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('altın/döviz truncgil\'den, kripto Binance\'ten; hepsi geldiyse yedeğe gidilmez', async () => {
    const ls = fakeStorage();
    vi.stubGlobal('localStorage', ls);
    const calls = stubNet({ truncgil: true, binance: true, currencyApi: true });
    const P = await import('./prices');
    await P.refreshPrices({ force: true, now: 1000 });
    const s = P.getPrices();
    expect(s.failed).toBe(false);
    expect(s.base.gram).toMatchObject({ buy: 520000, sell: 530000, source: 'live' });
    expect(s.base.BTC).toEqual({ buy: 395000000, sell: 395100000, at: 1000, source: 'live' });
    expect(s.book.SOL!.buy).toBe(700000);
    expect(calls.some((u) => u.includes('currency-api') || u.includes('jsdelivr'))).toBe(false);
    // Binance'e yalnız parite kodu gider.
    expect(calls.filter((u) => u.includes('binance')).sort()).toEqual(
      ['BNBTRY', 'BTCTRY', 'ETHTRY', 'SOLTRY', 'USDTTRY', 'XRPTRY'].map((x) => `https://data-api.binance.vision/api/v3/ticker/bookTicker?symbol=${x}`),
    );
    // Önbellekteki eski "book" anahtarı da kriptoyu taşır; eski 1.1 sürümleri bilmediği girişi atar.
    const saved = JSON.parse(ls.dump.get('cep-defteri:prices')!);
    expect(saved.book.BTC.buy).toBe(395000000);
  });

  it('Binance erişilemezse kripto yedekten gelir; truncgil fiyatları ezilmez', async () => {
    vi.stubGlobal('localStorage', fakeStorage());
    stubNet({ truncgil: true, binance: false, currencyApi: true });
    const P = await import('./prices');
    await P.refreshPrices({ force: true, now: 1000 });
    const s = P.getPrices();
    expect(s.base.USD).toMatchObject({ buy: 4250, sell: 4252 }); // truncgil, yedekteki 42,6 değil
    expect(s.base.gram!.source).toBe('live');
    expect(s.base.BTC).toEqual({ buy: 390000000, sell: 390000000, at: 1000, source: 'live' });
    expect(s.base.SOL).toBeUndefined();
  });

  it('truncgil erişilemezse altın/döviz eskisi gibi yedekten; kripto Binance\'ten', async () => {
    vi.stubGlobal('localStorage', fakeStorage());
    stubNet({ truncgil: false, binance: true, currencyApi: true });
    const P = await import('./prices');
    await P.refreshPrices({ force: true, now: 1000 });
    const s = P.getPrices();
    expect(s.base.gram!.source).toBe('estimate');
    expect(s.base.BTC!.sell).toBe(395100000); // Binance yedeği ezmez
  });

  it('hiç ağ yoksa başarısız sayılır, eski fiyatlar kalır', async () => {
    vi.stubGlobal('localStorage', fakeStorage());
    stubNet({});
    const P = await import('./prices');
    P.setManualPrice('BTC', 400000000, 5);
    await P.refreshPrices({ force: true, now: 1000 });
    const s = P.getPrices();
    expect(s.failed).toBe(true);
    expect(s.base.BTC).toEqual({ buy: 400000000, sell: 400000000, at: 5, source: 'manual' });
  });
});
