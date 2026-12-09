/**
 * Altın ve döviz tutan yatırım hesapları için birim bilgisi ve miktar/değer hesapları (saf fonksiyonlar).
 *
 * Model (çok türlü varlık hesabı):
 *  - Yatırım hesabı TL yerine "altın/döviz" modunda olabilir (Account.asset). Böyle bir hesap aynı anda
 *    birden çok birim tutar: ör. 5 gram 24 ayar + 10 gram 22 ayar bilezik + 2 çeyrek + 150 USD.
 *  - Takip başlangıcındaki birikim, birim başına bir açılış kalemidir (Account.asset.opening:
 *    { unit, qty, price }[]). Açılış değeri (openingBalance) = Σ qty × price.
 *  - Katkı/çekim işlemi TL tutarın yanında hangi birimin (Tx.unit), ne kadar alındığını/satıldığını
 *    (Tx.qty) ve birim fiyatını (Tx.unitPrice) saklar.
 *  - Birim başına miktar = açılış + katkılarla alınan − çekimlerle satılan. Hiçbir anda eksiye düşemez
 *    (elinde olmayanı satamazsın).
 *  - Güncel değer = Σ birim miktarı × o birimin güncel ALIŞ fiyatı (kuyumcu/döviz bürosu senden bu fiyata
 *    alır; yani bugün satsan eline geçecek tutar). Bir birimin fiyatı yoksa son işlem/açılış fiyatı.
 *  - Hedefler ve net katkı TL üzerinden ölçülmeye devam eder.
 *  - Hisse senetleri de aynı hesapta birer birimdir ("BIST:THYAO", "US:AAPL"; src/domain/stocks.ts). Miktar
 *    adettir; TL tutar ve TL birim fiyat saklanır (ABD hissesinde işlem anındaki dolar kuruyla çevrilmiş).
 *  - Eski sürümün tek birimli hesapları (asset: { kind, unit } + openingQty/openingPrice) yüklenirken
 *    src/domain/migrate.ts ile bu yapıya çevrilir.
 */
import type { Money } from './money';

export type GoldUnit = 'gram' | 'ceyrek' | 'yarim' | 'tam' | 'cumhuriyet' | 'bilezik22';
export type FxUnit = 'USD' | 'EUR' | 'GBP';
/** Kripto paralar: yalnız yaygın, Türk lirası paritesi olan birkaçı (fiyat Binance TRY paritesinden). */
export type CryptoUnit = 'BTC' | 'ETH' | 'USDT' | 'XRP' | 'BNB' | 'SOL';
/**
 * Borsa: Borsa İstanbul (TL), ABD borsaları (NYSE/Nasdaq, USD) ya da yatırım fonu (TEFAS, TL).
 * Fonlar borsada işlem görmez; fiyatları otomatik alınamaz (TEFAS'ın herkese açık bir veri servisi yok),
 * kullanıcı "Fiyatı gir" ile günceller. Fon fiyatı 6 ondalıklı TL'dir (ör. 1,234567).
 */
export type Market = 'BIST' | 'US' | 'FON';
/** Hisse/ETF/fon birimi: "BIST:THYAO", "US:AAPL", "US:BRK.B", "FON:GTL". Miktar adet (fonda pay) cinsindendir. */
export type StockUnit = `BIST:${string}` | `US:${string}` | `FON:${string}`;
/** Altın/döviz/kripto türleri sabit listedir; hisseler borsa + kodla açık uçludur. */
export type FixedUnit = GoldUnit | FxUnit | CryptoUnit;
export type AssetUnit = FixedUnit | StockUnit;
export type AssetKind = 'gold' | 'fx' | 'crypto' | 'stock';

/** Açılış kalemi: takip başlangıcında elde olan miktar ve o günkü birim fiyat (kuruş). */
export interface AssetLot {
  unit: AssetUnit;
  qty: number;
  price: Money;
}

/** Yatırım hesabının altın/döviz modu. Varlığı yeterlidir; açılış kalemleri boş olabilir. */
export interface AssetAccount {
  /** Birim başına en fazla bir kalem. */
  opening: AssetLot[];
}

export const GOLD_UNITS: GoldUnit[] = ['gram', 'ceyrek', 'yarim', 'tam', 'cumhuriyet', 'bilezik22'];
export const FX_UNITS: FxUnit[] = ['USD', 'EUR', 'GBP'];
export const CRYPTO_UNITS: CryptoUnit[] = ['BTC', 'ETH', 'USDT', 'XRP', 'BNB', 'SOL'];
/**
 * Sabit (altın + döviz + kripto) birimler. Hisseler bu listede yoktur; elde olanlar işlemlerden gelir.
 * Sıra sıralama anahtarıdır; yeni birim yalnız sona eklenir.
 */
export const ALL_UNITS: FixedUnit[] = [...GOLD_UNITS, ...FX_UNITS, ...CRYPTO_UNITS];
export const MARKETS: Market[] = ['BIST', 'US', 'FON'];

/**
 * Hisse kodu kuralları. BIST: harfle başlayan 3–6 harf/rakam (THYAO, A1CAP). ABD: 1–5 harf, isteğe bağlı
 * tek harfli sınıf eki noktayla (BRK.B). Kodlar büyük harfle saklanır.
 */
const STOCK_RE: Record<Market, RegExp> = { BIST: /^[A-Z][A-Z0-9]{2,5}$/, US: /^[A-Z]{1,5}(\.[A-Z])?$/, FON: /^[A-Z0-9]{3}$/ };

export const isStockUnit = (v: unknown): v is StockUnit => {
  if (typeof v !== 'string') return false;
  const i = v.indexOf(':');
  const m = v.slice(0, i) as Market;
  return i > 0 && m in STOCK_RE && STOCK_RE[m].test(v.slice(i + 1));
};
export const stockMarket = (u: StockUnit): Market => u.slice(0, u.indexOf(':')) as Market;
export const stockSymbol = (u: StockUnit): string => u.slice(u.indexOf(':') + 1);

/** Kullanıcının yazdığı kodu birime çevirir ("thyao", "BRK-B", "brk/b" → "US:BRK.B"); geçersizse null. */
export function toStockUnit(market: Market, symbol: string): StockUnit | null {
  let s = symbol.trim().toUpperCase().replace(/\s/g, '');
  if (market === 'BIST') s = s.replace(/\.IS$|\.E$/, '');
  else s = s.replace(/[-/]/g, '.');
  const u = `${market}:${s}`;
  return isStockUnit(u) ? u : null;
}

/** Hissenin işlem gördüğü para birimi. */
export const stockCurrency = (u: StockUnit): 'TRY' | 'USD' => (stockMarket(u) === 'US' ? 'USD' : 'TRY');

/** Yatırım fonu mu (TEFAS). */
export const isFundUnit = (u: unknown): u is StockUnit => isStockUnit(u) && stockMarket(u) === 'FON';

/**
 * Birim fiyatın kuruş altı ondalığı: fonlarda 4 (yani TL'de 6 ondalık: 1,234567), diğerlerinde 0 (tam kuruş).
 * Fon fiyatı kuruşa yuvarlansaydı 0,03 TL'lik bir fonda değer %10'dan fazla sapardı.
 */
export const priceDecimals = (u: AssetUnit | undefined): number => (u && isFundUnit(u) ? 4 : 0);
export function roundPrice(p: number, u: AssetUnit | undefined): number {
  const f = 10 ** priceDecimals(u);
  return Math.round(p * f) / f;
}
/** Birim fiyat geçerli mi: > 0; fon dışında tam kuruş, fonda en fazla 4 kuruş altı ondalık. */
export function isUnitPrice(v: unknown, u: AssetUnit | undefined): v is Money {
  if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0 || v >= 1e13) return false;
  return priceDecimals(u) === 0 ? Number.isSafeInteger(v) : Math.abs(roundPrice(v, u) - v) < 1e-9;
}

export const isCryptoUnit = (v: unknown): v is CryptoUnit => typeof v === 'string' && (CRYPTO_UNITS as string[]).includes(v);
export const unitKind = (u: AssetUnit): AssetKind =>
  isStockUnit(u) ? 'stock' : (FX_UNITS as string[]).includes(u) ? 'fx' : isCryptoUnit(u) ? 'crypto' : 'gold';
export const isFixedUnit = (v: unknown): v is FixedUnit => typeof v === 'string' && (ALL_UNITS as string[]).includes(v);
export const isAssetUnit = (v: unknown): v is AssetUnit => isFixedUnit(v) || isStockUnit(v);

export const isQty = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1e9;

/** Açılış kalemi doğru mu: bilinen birim, miktar > 0, fiyat > 0 tam kuruş. */
export function isAssetLot(v: unknown): v is AssetLot {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  return isAssetUnit(o.unit) && isQty(o.qty) && isUnitPrice(o.price, o.unit);
}

/** Hesabın varlık bilgisi doğru mu: kalemler geçerli ve her birim en fazla bir kez. */
export function isAssetAccount(v: unknown): v is AssetAccount {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const o = (v as Record<string, unknown>).opening;
  if (!Array.isArray(o) || !o.every(isAssetLot)) return false;
  return new Set(o.map((l) => l.unit)).size === o.length;
}

/** Sıralama anahtarı: altınlar, dövizler, kriptolar, sonra BIST/ABD hisseleri ve fonlar (kendi içinde alfabetik). */
const orderKey = (u: AssetUnit): [number, string] =>
  isStockUnit(u) ? [ALL_UNITS.length + MARKETS.indexOf(stockMarket(u)), stockSymbol(u)] : [ALL_UNITS.indexOf(u), ''];

/** Birimleri sabit sırada dizer (altınlar, dövizler, kriptolar, BIST hisseleri, ABD hisseleri, fonlar). */
export const unitOrder = (a: AssetUnit, b: AssetUnit) => {
  const [x, xs] = orderKey(a), [y, ys] = orderKey(b);
  return x !== y ? x - y : xs < ys ? -1 : xs > ys ? 1 : 0;
};

/**
 * Miktarın kaç ondalıkla tutulacağı: gram 0,001; sikke ve döviz 0,01; BIST hissesi tam adet (kesirli
 * hisse yok); ABD hissesi 0,000001 adet (aracı kurumlar kesirli hisse satar); kripto 0,00000001 (USDT 0,01).
 */
export function qtyDecimals(u: AssetUnit): number {
  if (isStockUnit(u)) return stockMarket(u) === 'BIST' ? 0 : 6; // ABD ve fon: kesirli (fonda pay)
  if (isCryptoUnit(u)) return u === 'USDT' ? 2 : 8;
  return u === 'gram' || u === 'bilezik22' ? 3 : 2;
}

/**
 * Has altın (24 ayar) gram karşılığı; yalnız yedek kaynakta (ons fiyatından) tahmini fiyat üretmek için.
 * Sikkeler 22 ayardır (0,916). Kuyumcu fiyatı işçilik payı içerdiği için gerçek fiyattan farklıdır.
 */
export const PURE_GRAMS: Record<GoldUnit, number> = {
  gram: 1,
  bilezik22: 0.916,
  ceyrek: 1.75 * 0.916,
  yarim: 3.5 * 0.916,
  tam: 7.0 * 0.916,
  cumhuriyet: 7.216 * 0.916,
};

/** Kayan nokta gürültüsünü (0,1 + 0,2) temizler; birimin ondalığına yuvarlar. */
export function roundQty(q: number, u: AssetUnit): number {
  const f = 10 ** qtyDecimals(u);
  return Math.round((q + Number.EPSILON * Math.sign(q)) * f) / f;
}

/** TL tutar ÷ birim fiyat → miktar (birimin ondalığına yuvarlı). Fiyat ≤ 0 ise null. */
export function qtyFromAmount(amount: Money, unitPrice: Money, u: AssetUnit): number | null {
  if (!(unitPrice > 0) || !(amount > 0)) return null;
  const q = roundQty(amount / unitPrice, u);
  return q > 0 ? q : null;
}

/** TL tutar ÷ miktar → birim fiyat (kuruş). */
export function priceFromQty(amount: Money, qty: number, u?: AssetUnit): Money | null {
  if (!(qty > 0) || !(amount > 0)) return null;
  const p = roundPrice(amount / qty, u);
  return p > 0 ? p : null;
}

/** Miktar × birim fiyat → TL (kuruş). */
export const valueOf = (qty: number, unitPrice: Money): Money => Math.round(qty * unitPrice);

/**
 * Kullanıcının yazdığı miktarı sayıya çevirir. Türkçede virgül ondalık, nokta binliktir ("1.234,5");
 * İngilizcede nokta ondalık. Virgül yoksa tek nokta Türkçede de ondalık sayılır ("1.234" → 1,234 gram;
 * miktarlar binlik ayırıcıyla pek yazılmaz, gram altında bu okuma daha güvenli).
 */
export function parseQty(input: string, lang: 'tr' | 'en' = 'tr'): number | null {
  let s = input.trim().replace(/\s/g, '');
  if (!s) return null;
  if (lang === 'en') s = s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) ?? []).length > 1) s = s.replace(/\./g, '');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return isQty(n) ? n : null;
}

/** Miktarı düzenleme alanı için yazar: 1.5 → "1,5" (en: "1.5"). */
export function qtyToInput(q: number, u: AssetUnit, lang: 'tr' | 'en' = 'tr'): string {
  const s = String(roundQty(q, u));
  return lang === 'en' ? s : s.replace('.', ',');
}
