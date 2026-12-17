/**
 * Tüm finansal hesaplamaların tek kaynağı. Saf fonksiyonlardır: aynı kayıtlar → aynı sonuç.
 * Arayüz hiçbir tutarı kendi hesaplamaz; buradan okur.
 */
import type { Account, Category, Data, Goal, ID, Plan, Tx, Valuation } from './types';
import { sum, type Money } from './money';
import { isFundUnit, roundQty, stockMarket, unitKind, unitOrder, valueOf, type AssetUnit, type StockUnit } from './assets';
import type { PriceBook, PriceSource } from './prices';
import {
  addDays, addMonths, dayInMonth, weekStart, dayOfMonth, daysInMonth, diffDays, inRange, monthEnd, monthOf, monthStart,
  type ISODate, type MonthKey,
} from './dates';

// ───────────────────────── Hesaplar ─────────────────────────

/** Harcanabilir (günlük) hesaplar: nakit ve banka. */
export const isDaily = (a: Account | undefined): boolean => !!a && (a.kind === 'cash' || a.kind === 'bank');
export const isInvestment = (a: Account | undefined): boolean => !!a && a.kind === 'investment';
export const isPerson = (a: Account | undefined): boolean => !!a && a.kind === 'person';

export function accountIndex(data: Data): Map<ID, Account> {
  return new Map(data.accounts.map((a) => [a.id, a]));
}

export type TransferKind = 'internal' | 'contribution' | 'withdrawal' | 'investment-internal' | 'debt';

/** Transferin anlamı, hesap türlerinden türetilir (tek doğruluk kaynağı). */
export function transferKind(tx: Tx, accounts: Map<ID, Account>): TransferKind {
  const from = accounts.get(tx.accountId);
  const to = accounts.get(tx.toAccountId ?? '');
  // Bir kişiyle yapılan para hareketi borç/alacaktır: gelir, gider ya da yatırım değildir.
  if (isPerson(from) || isPerson(to)) return 'debt';
  if (isDaily(from) && isInvestment(to)) return 'contribution';
  if (isInvestment(from) && isDaily(to)) return 'withdrawal';
  if (isInvestment(from) && isInvestment(to)) return 'investment-internal';
  return 'internal';
}

/** Bir işlemin bir hesabın nakit bakiyesine etkisi (kuruş, işaretli). */
export function txEffectOn(tx: Tx, accountId: ID): Money {
  switch (tx.type) {
    case 'income':
    case 'refund':
      return tx.accountId === accountId ? tx.amount : 0;
    case 'expense':
      return tx.accountId === accountId ? -tx.amount : 0;
    case 'transfer': {
      let e = 0;
      if (tx.accountId === accountId) e -= tx.amount;
      if (tx.toAccountId === accountId) e += tx.amount;
      return e;
    }
  }
}

/** Günlük (nakit/banka) hesabın güncel bakiyesi: açılış + tüm hareketler. */
export function cashBalance(data: Data, accountId: ID): Money {
  const acc = data.accounts.find((a) => a.id === accountId);
  if (!acc) return 0;
  return acc.openingBalance + sum(data.txs.map((t) => txEffectOn(t, accountId)));
}

/**
 * Kişilerle borç/alacak durumu. balance > 0 → o kişi sana borçlu; < 0 → sen ona borçlusun.
 */
export function personBalances(data: Data) {
  return data.accounts.filter(isPerson).map((a) => ({ account: a, balance: cashBalance(data, a.id) }));
}
/** Senin başkalarına toplam borcun (pozitif sayı) ve sana olan toplam alacak. */
export function debtTotals(data: Data) {
  let owed = 0, receivable = 0;
  for (const p of personBalances(data)) {
    if (p.balance < 0) owed -= p.balance;
    else receivable += p.balance;
  }
  return { owed, receivable };
}

/** Harcanabilir hesapların (nakit + banka) toplam bakiyesi. Yatırım hariç. */
export function dailyBalance(data: Data): Money {
  return sum(data.accounts.filter(isDaily).map((a) => cashBalance(data, a.id)));
}

// ───────────────────────── Yatırım ─────────────────────────

interface Point {
  date: ISODate;
  seq: number;
}
/** a, b'den sonra mı? (tarih, sonra oluşturulma sırası) */
const after = (a: Point, b: Point) => a.date > b.date || (a.date === b.date && a.seq > b.seq);

export interface ValuationPoint extends Point {
  value: Money;
  isOpening: boolean;
  id?: ID;
}

export interface InvestmentState {
  account: Account;
  /** Kayıt kapsamındaki toplam katkı (günlük hesaptan yatırıma). */
  contributed: Money;
  /** Kayıt kapsamındaki toplam çekim (yatırımdan günlük hesaba). */
  withdrawn: Money;
  /** contributed − withdrawn */
  netContribution: Money;
  /** Takipten önceki net katkı; null = bilinmiyor. */
  priorContribution: Money | null;
  /** Son değerleme (açılış değeri dahil). */
  lastValuation: ValuationPoint;
  /** Son değerlemeden sonra yapılan net para hareketi. */
  flowsSinceValuation: Money;
  /** Son değer + sonraki net hareket. Değerleme sonrasında hareket yoksa son değerin kendisi. */
  currentValue: Money;
  /** Katkı tabanı biliniyorsa (önceki katkı + net katkı). */
  basis: Money | null;
  /** currentValue − basis (taban biliniyorsa). Getiri oranı uydurulmaz. */
  valueDiff: Money | null;
  history: ValuationPoint[];
  /** Yalnız altın/döviz hesabı: birim başına miktar, fiyat ve değer. */
  asset?: AssetHolding;
}

export interface AssetPosition {
  unit: AssetUnit;
  /** Açılış + alınan − satılan (birim). */
  qty: number;
  /** Değerlemede kullanılan birim fiyat (alış); hiç fiyat yoksa null. */
  price: Money | null;
  /** Fiyatın zamanı: güncel fiyatta ms, son işlem fiyatında işlem tarihi. */
  priceAt: number | ISODate | null;
  /** 'last-tx': güncel fiyat yok, son işlem (veya açılış) fiyatı kullanıldı. */
  priceSource: PriceSource | 'last-tx' | null;
  /** qty × price (fiyat yoksa 0). */
  value: Money;
  /**
   * Eldeki miktarın maliyeti (ağırlıklı ortalama yöntemi): açılış kalemi qty × fiyat, alımlarda ödenen TL
   * eklenir; satışta ortalama maliyet × satılan miktar düşülür. TL katkı tutarı (makas/komisyon dahil) esas alınır.
   */
  cost: Money;
  /** cost ÷ qty (kuruş/birim). */
  avgCost: number;
  /** Gerçekleşmemiş kâr/zarar = value − cost. Yalnız güncel fiyat varken (son işlem fiyatıyla anlamsız). */
  pnl: Money | null;
  /** pnl ÷ cost (%, ondalıklı). */
  pnlPct: number | null;
  /** Satışlardan gerçekleşen kâr/zarar: satış tutarı − satılanın ortalama maliyeti. */
  realized: Money;
  /** Son günlük değişim (TL): qty × (alış − önceki kapanış). Önceki kapanış bilinmiyorsa null. */
  dayChange: Money | null;
}

export interface AssetHolding {
  /** Elde olan birimler (miktar > 0), sabit sırada (altınlar, sonra dövizler). */
  positions: AssetPosition[];
  /** Σ pozisyon değeri. */
  value: Money;
  /** Güncel fiyatı olan pozisyonların maliyeti ve gerçekleşmemiş kâr/zararı (yoksa null). */
  pricedCost: Money;
  pnl: Money | null;
  /** Önceki kapanışı bilinen pozisyonların günlük değişimi ve o pozisyonların önceki değeri (yüzde için). */
  dayChange: Money | null;
  dayBase: Money;
}

/** Bir birimin maliyet yürüyüşü (ağırlıklı ortalama). */
export interface CostState {
  qty: number;
  cost: Money;
  realized: Money;
}

/**
 * Varlık hesabındaki her birimin maliyeti: kronolojik yürüyüş (açılış → işlemler). Satışta ortalama
 * maliyet düşer, kalan maliyet değişmez oranda kalır; miktar sıfırlanınca maliyet de sıfırlanır.
 */
export function assetCosts(data: Data, account: Account): Map<AssetUnit, CostState> {
  const m = new Map<AssetUnit, CostState>();
  const get = (u: AssetUnit) => m.get(u) ?? { qty: 0, cost: 0, realized: 0 };
  for (const l of account.asset?.opening ?? []) m.set(l.unit, { qty: l.qty, cost: valueOf(l.qty, l.price), realized: 0 });
  for (const t of assetTxsOf(data, account.id)) {
    const s = get(t.unit!);
    if (t.toAccountId === account.id) {
      m.set(t.unit!, { qty: s.qty + t.qty!, cost: s.cost + t.amount, realized: s.realized });
    } else {
      const sold = Math.min(t.qty!, s.qty);
      const removed = s.qty > 0 ? Math.round((s.cost * sold) / s.qty) : 0;
      const left = roundQty(s.qty - t.qty!, t.unit!);
      m.set(t.unit!, { qty: left, cost: left > 0 ? s.cost - removed : 0, realized: s.realized + t.amount - removed });
    }
  }
  return m;
}

const byTime = (a: Point, b: Point) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1);

/** Hesaba giren/çıkan altın/döviz işlemleri (birimi olanlar), kronolojik. */
export function assetTxsOf(data: Data, accountId: ID, exceptTxId?: ID): Tx[] {
  return data.txs
    .filter((t) => t.type === 'transfer' && t.unit !== undefined && t.qty !== undefined && t.id !== exceptTxId && (t.toAccountId === accountId || t.accountId === accountId))
    .sort(byTime);
}

/** İşlemin hesaptaki miktar etkisi (+ alındı, − satıldı). */
const qtyEffect = (t: Tx, accountId: ID) => (t.toAccountId === accountId ? t.qty! : -t.qty!);

/** Hesabın birim başına güncel miktarı (isteğe bağlı olarak bir işlem hariç). Sıfır olanlar da döner. */
export function assetQuantities(data: Data, account: Account, exceptTxId?: ID): Map<AssetUnit, number> {
  const q = new Map<AssetUnit, number>();
  for (const l of account.asset?.opening ?? []) q.set(l.unit, l.qty);
  for (const t of assetTxsOf(data, account.id, exceptTxId)) q.set(t.unit!, (q.get(t.unit!) ?? 0) + qtyEffect(t, account.id));
  for (const [u, v] of q) q.set(u, roundQty(v, u));
  return q;
}

/**
 * Belirli bir anda (tarih + sıra) o birimden çekilebilecek en fazla miktar: o andaki miktar ile sonraki
 * her andaki miktarın en küçüğü (sonraki bir çekim karşılıksız kalmasın diye).
 */
export function availableQty(data: Data, account: Account, unit: AssetUnit, at: { date: ISODate; seq: number }, exceptTxId?: ID): number {
  let run = account.asset?.opening.find((l) => l.unit === unit)?.qty ?? 0;
  let atPoint: number | null = null;
  let min = Infinity;
  for (const t of assetTxsOf(data, account.id, exceptTxId)) {
    if (t.unit !== unit) continue;
    if (atPoint === null && after(t, at)) atPoint = run;
    run += qtyEffect(t, account.id);
    if (atPoint !== null) min = Math.min(min, run);
  }
  if (atPoint === null) atPoint = run;
  return Math.max(0, roundQty(Math.min(atPoint, min), unit));
}

/** Kronolojik yürüyüşte bir birimin miktarının eksiye düştüğü ilk işlem; yoksa null. */
export function assetOverdraft(data: Data, account: Account): { tx: Tx; unit: AssetUnit } | null {
  const q = new Map<AssetUnit, number>();
  for (const l of account.asset?.opening ?? []) q.set(l.unit, l.qty);
  for (const t of assetTxsOf(data, account.id)) {
    const v = roundQty((q.get(t.unit!) ?? 0) + qtyEffect(t, account.id), t.unit!);
    if (v < 0) return { tx: t, unit: t.unit! };
    q.set(t.unit!, v);
  }
  return null;
}

/**
 * Varlık hesabının birim başına miktarı, fiyatı ve değeri. Miktar, katkıda +qty, çekimde −qty.
 * Fiyat: önce `prices` (güncel alış), yoksa o birimin son işlem/açılış fiyatı.
 * (Yatırım hesapları arası transfer zaten yasak; kişi ↔ yatırım da.)
 */
export function assetHolding(data: Data, account: Account, prices?: PriceBook): AssetHolding | undefined {
  if (!account.asset || account.kind !== 'investment') return undefined;
  const last = new Map<AssetUnit, { date: ISODate; seq: number; price: Money }>();
  for (const l of account.asset.opening) last.set(l.unit, { date: account.openingDate, seq: 0, price: l.price });
  for (const t of assetTxsOf(data, account.id)) if (t.unitPrice) last.set(t.unit!, { date: t.date, seq: t.seq, price: t.unitPrice });
  const costs = assetCosts(data, account);
  const positions: AssetPosition[] = [];
  for (const [unit, qty] of assetQuantities(data, account)) {
    if (!(qty > 0)) continue;
    const live = prices?.[unit];
    const l = last.get(unit);
    const base = live
      ? { unit, qty, price: live.buy, priceAt: live.at, priceSource: live.source }
      : { unit, qty, price: l?.price ?? null, priceAt: l?.date ?? null, priceSource: l ? ('last-tx' as const) : null };
    const value = base.price === null ? 0 : valueOf(qty, base.price);
    const c = costs.get(unit) ?? { qty, cost: 0, realized: 0 };
    const priced = !!live;
    const pnl = priced && c.cost > 0 ? value - c.cost : null;
    const prev = live?.prevBuy;
    positions.push({
      ...base,
      value,
      cost: c.cost,
      avgCost: qty > 0 ? c.cost / qty : 0,
      pnl,
      pnlPct: pnl !== null ? (pnl / c.cost) * 100 : null,
      realized: c.realized,
      dayChange: priced && prev && prev > 0 && live!.source === 'live' ? value - valueOf(qty, prev) : null,
    });
  }
  positions.sort((a, b) => unitOrder(a.unit, b.unit));
  const withPnl = positions.filter((p) => p.pnl !== null);
  const withDay = positions.filter((p) => p.dayChange !== null);
  return {
    positions,
    value: sum(positions.map((p) => p.value)),
    pricedCost: sum(withPnl.map((p) => p.cost)),
    pnl: withPnl.length ? sum(withPnl.map((p) => p.pnl!)) : null,
    dayChange: withDay.length ? sum(withDay.map((p) => p.dayChange!)) : null,
    dayBase: sum(withDay.map((p) => p.value - p.dayChange!)),
  };
}

/**
 * Yatırım hesabının durumu. `prices` verilirse altın/döviz hesapları güncel alış fiyatıyla değerlenir;
 * verilmezse son işlem fiyatıyla. TL hesapları fiyatlardan etkilenmez.
 */
export function investmentState(data: Data, accountId: ID, prices?: PriceBook): InvestmentState | null {
  const accounts = accountIndex(data);
  const account = accounts.get(accountId);
  if (!account || account.kind !== 'investment') return null;

  const flows: { date: ISODate; seq: number; amount: Money }[] = [];
  let contributed = 0;
  let withdrawn = 0;
  for (const t of data.txs) {
    if (t.type !== 'transfer') continue;
    const kind = transferKind(t, accounts);
    if (t.toAccountId === accountId && kind === 'contribution') {
      contributed += t.amount;
      flows.push({ date: t.date, seq: t.seq, amount: t.amount });
    } else if (t.accountId === accountId && kind === 'withdrawal') {
      withdrawn += t.amount;
      flows.push({ date: t.date, seq: t.seq, amount: -t.amount });
    } else if (kind === 'investment-internal' && (t.accountId === accountId || t.toAccountId === accountId)) {
      flows.push({ date: t.date, seq: t.seq, amount: t.toAccountId === accountId ? t.amount : -t.amount });
    }
  }

  const opening: ValuationPoint = { date: account.openingDate, seq: 0, value: account.openingBalance, isOpening: true };
  // Açılış değeri 0 ise takip öncesi katkı da yok sayılabilir.
  const prior = account.priorContribution ?? (account.openingBalance === 0 ? 0 : null);
  const netContribution = contributed - withdrawn;
  const basis = prior === null ? null : prior + netContribution;

  const asset = assetHolding(data, account, prices);
  if (asset) {
    // Varlık hesabı: elle girilen değerleme kullanılmaz; değer = Σ miktar × fiyat.
    // Geçmiş çizgisi: her işlemden sonra, her birimin o andaki miktarı × o birimin o ana kadarki son fiyatı.
    const q = new Map<AssetUnit, number>();
    const px = new Map<AssetUnit, Money>();
    for (const l of account.asset!.opening) {
      q.set(l.unit, l.qty);
      px.set(l.unit, l.price);
    }
    const points: ValuationPoint[] = [opening];
    for (const t of assetTxsOf(data, accountId)) {
      q.set(t.unit!, (q.get(t.unit!) ?? 0) + qtyEffect(t, accountId));
      if (t.unitPrice) px.set(t.unit!, t.unitPrice);
      let v = 0;
      for (const [u, n] of q) {
        const p = px.get(u);
        if (p) v += valueOf(Math.max(0, roundQty(n, u)), p);
      }
      points.push({ date: t.date, seq: t.seq, value: v, isOpening: false });
    }
    const currentValue = asset.value;
    return {
      account, contributed, withdrawn, netContribution, priorContribution: prior,
      lastValuation: opening, flowsSinceValuation: 0, currentValue, basis,
      valueDiff: basis === null ? null : currentValue - basis,
      history: points, asset,
    };
  }

  const history: ValuationPoint[] = [
    opening,
    ...data.valuations
      .filter((v) => v.accountId === accountId)
      .map((v) => ({ date: v.date, seq: v.seq, value: v.value, isOpening: false, id: v.id })),
  ].sort((a, b) => (a.date === b.date ? a.seq - b.seq : a.date < b.date ? -1 : 1));
  const lastValuation = history[history.length - 1];
  const flowsSinceValuation = sum(flows.filter((f) => after(f, lastValuation)).map((f) => f.amount));
  const currentValue = lastValuation.value + flowsSinceValuation;
  return {
    account,
    contributed,
    withdrawn,
    netContribution,
    priorContribution: prior,
    lastValuation,
    flowsSinceValuation,
    currentValue,
    basis,
    valueDiff: basis === null ? null : currentValue - basis,
    history,
  };
}

export function investmentAccounts(data: Data): Account[] {
  return data.accounts.filter(isInvestment);
}

/** Yatırım ekranının listeleri: ana liste (arşivlenmemiş) ve en alttaki "Arşivlenmiş hesaplar" bölümü. */
export function investmentLists(data: Data): { active: Account[]; archived: Account[] } {
  const inv = investmentAccounts(data);
  return { active: inv.filter((a) => !a.archived), archived: inv.filter((a) => !!a.archived) };
}

/**
 * Arşivlenmemiş yatırım hesaplarının güncel değer toplamı. Arşivlenen hesap, listelerden ve
 * "toplam yatırım değeri" gösterimlerinden çıkar (geçmiş akışları raporlarda kalır); geri alınınca döner.
 */
export function investmentTotal(data: Data, prices?: PriceBook): Money {
  return sum(investmentAccounts(data).filter((a) => !a.archived).map((a) => investmentState(data, a.id, prices)?.currentValue ?? 0));
}

// ───────────────────────── Portföy ─────────────────────────

export type MixKey = 'tl' | 'gold' | 'fx' | 'crypto' | 'BIST' | 'US' | 'FON';
export const MIX_ORDER: MixKey[] = ['tl', 'gold', 'fx', 'crypto', 'BIST', 'US', 'FON'];

/**
 * Arşivlenmemiş yatırım hesaplarının dağılımı: TL hesaplar, altın, döviz, kripto, BIST, ABD, fon. Değer 0 olanlar
 * atlanır; sıra sabittir. Toplam investmentTotal ile aynıdır (TL hesap değeri negatif olamaz).
 */
export function portfolioMix(data: Data, prices?: PriceBook): { key: MixKey; value: Money }[] {
  const m = new Map<MixKey, Money>();
  const add = (k: MixKey, v: Money) => m.set(k, (m.get(k) ?? 0) + v);
  for (const a of investmentAccounts(data)) {
    if (a.archived) continue;
    const st = investmentState(data, a.id, prices)!;
    if (!st.asset) {
      add('tl', st.currentValue);
      continue;
    }
    for (const p of st.asset.positions) {
      const kind = unitKind(p.unit);
      add(kind === 'stock' ? stockMarket(p.unit as StockUnit) : kind, p.value);
    }
  }
  return MIX_ORDER.filter((k) => (m.get(k) ?? 0) > 0).map((key) => ({ key, value: m.get(key)! }));
}

/** Portföyün günlük değişimi: önceki kapanışı bilinen pozisyonlar üzerinden (yoksa null). */
export function portfolioDayChange(data: Data, prices?: PriceBook): { change: Money; base: Money } | null {
  let change = 0, base = 0, any = false;
  for (const a of investmentAccounts(data)) {
    if (a.archived || !a.asset) continue;
    const h = investmentState(data, a.id, prices)!.asset!;
    if (h.dayChange === null) continue;
    any = true;
    change += h.dayChange;
    base += h.dayBase;
  }
  return any ? { change, base } : null;
}

/**
 * Fiyatı eskimiş fonlar: güncel (elle) fiyatı ya da yoksa son işlem fiyatı `days` günden eski olan fon
 * pozisyonları. Fon fiyatı otomatik gelmediği için kullanıcıya hatırlatılır.
 */
export function staleFunds(holding: AssetHolding, now: number, days = 7): { unit: AssetUnit; ageDays: number }[] {
  const out: { unit: AssetUnit; ageDays: number }[] = [];
  for (const p of holding.positions) {
    if (!isFundUnit(p.unit) || p.priceAt === null) continue;
    const at = typeof p.priceAt === 'number' ? p.priceAt : Date.parse(p.priceAt + 'T12:00:00');
    const age = Math.floor((now - at) / 86_400_000);
    if (age >= days) out.push({ unit: p.unit, ageDays: age });
  }
  return out;
}

/**
 * "Fiyatlar: … önce" için: internetten otomatik gelen (canlı/tahmini) fiyatların en eskisinin zamanı.
 * Elle girilen fiyatlar (ör. fonlar) ve son işlem fiyatları katılmaz: onların yaşı satırlarında ayrıca
 * yazar; katılırlarsa altın/döviz az önce yenilense de etiket günler önceyi gösterir.
 */
export function oldestAutoPriceAt(positions: AssetPosition[]): number | null {
  let oldest: number | null = null;
  for (const p of positions) {
    if (typeof p.priceAt !== 'number' || (p.priceSource !== 'live' && p.priceSource !== 'estimate')) continue;
    if (oldest === null || p.priceAt < oldest) oldest = p.priceAt;
  }
  return oldest;
}

/** Bir değerlemenin, o hesap için hangi hareketleri kapsadığını açıklamak için: değerlemeden sonraki net akış. */
export function flowsAfter(data: Data, accountId: ID, v: Valuation): Money {
  const accounts = accountIndex(data);
  if (!isInvestment(accounts.get(accountId))) return 0;
  return sum(
    data.txs
      .filter((t) => t.type === 'transfer' && (t.accountId === accountId || t.toAccountId === accountId))
      .filter((t) => after(t, v))
      .map((t) => {
        const k = transferKind(t, accounts);
        if (k === 'internal') return 0;
        return t.toAccountId === accountId ? t.amount : -t.amount;
      }),
  );
}

// ───────────────────────── Dönem özetleri ─────────────────────────

/** İadenin ait olduğu kategori: bağlı olduğu giderin (güncel) kategorisi. */
export function refundCategory(tx: Tx, txById: Map<ID, Tx>): ID | undefined {
  if (tx.refundOf) {
    const orig = txById.get(tx.refundOf);
    if (orig) return orig.categoryId;
  }
  return tx.categoryId;
}

export interface RangeSummary {
  from: ISODate;
  to: ISODate;
  /** Gerçekleşmiş gelir (transfer, açılış bakiyesi, iade ve yatırımdan çekim hariç). */
  income: Money;
  incomeBySource: Map<ID, Money>;
  /** Tüketim harcaması = giderler − iadeler. Transfer ve yatırım katkısı hariç. */
  spending: Money;
  spendingByCategory: Map<ID, Money>;
  /** Bu aralıkta planlı ödemelere bağlı harcama (iadeleri düşülmüş; bütçe dışı olanlar hariç). */
  plannedSpending: Money;
  /** Bütçe dışı işaretli giderler − onların iadeleri (spending'in içindedir). */
  offBudget: Money;
  offBudgetByCategory: Map<ID, Money>;
  /** Bütçe dışı gider sayısı. */
  offBudgetCount: number;
  refunds: Money;
  contributions: Money;
  withdrawals: Money;
  /** Aralıktaki gerçek kayıt sayısı (değerlemeler hariç). */
  txCount: number;
}

export function rangeSummary(data: Data, from: ISODate, to: ISODate): RangeSummary {
  const accounts = accountIndex(data);
  const txById = new Map(data.txs.map((t) => [t.id, t]));
  const incomeBySource = new Map<ID, Money>();
  const spendingByCategory = new Map<ID, Money>();
  const offBudgetByCategory = new Map<ID, Money>();
  let offBudget = 0, offBudgetCount = 0;
  const add = (m: Map<ID, Money>, k: ID | undefined, v: Money) => {
    const key = k ?? 'none';
    m.set(key, (m.get(key) ?? 0) + v);
  };
  let income = 0, spending = 0, plannedSpending = 0, refunds = 0, contributions = 0, withdrawals = 0, txCount = 0;
  for (const t of data.txs) {
    if (!inRange(t.date, from, to)) continue;
    txCount++;
    switch (t.type) {
      case 'income':
        income += t.amount;
        add(incomeBySource, t.categoryId, t.amount);
        break;
      case 'expense':
        spending += t.amount;
        add(spendingByCategory, t.categoryId, t.amount);
        if (t.offBudget) {
          offBudget += t.amount;
          offBudgetCount++;
          add(offBudgetByCategory, t.categoryId, t.amount);
        } else if (t.planRef) plannedSpending += t.amount;
        break;
      case 'refund': {
        spending -= t.amount;
        refunds += t.amount;
        add(spendingByCategory, refundCategory(t, txById), -t.amount);
        const orig = t.refundOf ? txById.get(t.refundOf) : undefined;
        if (orig?.offBudget) {
          offBudget -= t.amount;
          add(offBudgetByCategory, refundCategory(t, txById), -t.amount);
        } else if (orig?.planRef) plannedSpending -= t.amount;
        break;
      }
      case 'transfer': {
        const k = transferKind(t, accounts);
        if (k === 'contribution') contributions += t.amount;
        else if (k === 'withdrawal') withdrawals += t.amount;
        break;
      }
    }
  }
  return { from, to, income, incomeBySource, spending, spendingByCategory, plannedSpending, offBudget, offBudgetByCategory, offBudgetCount, refunds, contributions, withdrawals, txCount };
}

export const monthSummary = (data: Data, m: MonthKey) => rangeSummary(data, monthStart(m), monthEnd(m));

/** Takibin başladığı ilk gün (en erken hesap açılışı). Hesap yoksa null. */
export function trackingStart(data: Data): ISODate | null {
  if (data.accounts.length === 0) return null;
  return data.accounts.map((a) => a.openingDate).reduce((a, b) => (a < b ? a : b));
}

// ───────────────────────── Planlar ─────────────────────────

/** Bir planın [from, to] aralığına düşen vade tarihleri (başlangıç/bitiş dahil). */
export function planDueDates(plan: Plan, from: ISODate, to: ISODate): ISODate[] {
  const end = plan.endDate && plan.endDate < to ? plan.endDate : to;
  const out: ISODate[] = [];
  if (plan.startDate > end) return out;
  const push = (d: ISODate) => {
    if (d >= from && d <= end && d >= plan.startDate) out.push(d);
  };
  switch (plan.freq) {
    case 'once':
      push(plan.startDate);
      break;
    case 'weekly': {
      let d = plan.startDate;
      if (d < from) d = addDays(d, Math.floor(diffDays(from, d) / 7) * 7);
      for (; d <= end; d = addDays(d, 7)) push(d);
      break;
    }
    case 'monthly': {
      const day = dayOfMonth(plan.startDate);
      let m = monthOf(plan.startDate > from ? plan.startDate : from);
      for (let d = dayInMonth(m, day); d <= end; m = addMonths(m, 1), d = dayInMonth(m, day)) push(d);
      break;
    }
    case 'yearly': {
      const md = plan.startDate.slice(5, 7);
      const day = dayOfMonth(plan.startDate);
      let y = Number((plan.startDate > from ? plan.startDate : from).slice(0, 4));
      for (let d = dayInMonth(`${y}-${md}`, day); d <= end; y++, d = dayInMonth(`${y}-${md}`, day)) push(d);
      break;
    }
  }
  return out;
}

export type OccStatus = 'pending' | 'done' | 'skipped';

export interface Occurrence {
  plan: Plan;
  due: ISODate;
  /** Bekleyen için planlanan tutar; gerçekleşen için gerçek işlemin tutarı. */
  amount: Money;
  status: OccStatus;
  tx?: Tx;
}

/**
 * Bir vadenin dönem anahtarı. Gerçekleşme ve atlama bu anahtarla eşleşir; böylece planın günü
 * sonradan değişse bile (5'i → 10'u) aynı ayın ödemesi iki kez beklenmez.
 */
export function periodKey(freq: Plan['freq'], due: ISODate): string {
  switch (freq) {
    case 'once':
      return 'once';
    case 'weekly':
      return weekStart(due);
    case 'monthly':
      return monthOf(due);
    case 'yearly':
      return due.slice(0, 4);
  }
}
export const occKey = (plan: Plan, due: ISODate) => `${plan.id}|${periodKey(plan.freq, due)}`;

/** Planların [from, to] aralığındaki vadeleri ve durumları. Gerçekleşme, planRef taşıyan işlemden türetilir. */
export function occurrences(data: Data, from: ISODate, to: ISODate, plans: Plan[] = data.plans): Occurrence[] {
  const planById = new Map(data.plans.map((p) => [p.id, p]));
  const doneTx = new Map<string, Tx>();
  for (const t of data.txs) {
    const p = t.planRef && planById.get(t.planRef.planId);
    if (p) doneTx.set(occKey(p, t.planRef!.due), t);
  }
  const out: Occurrence[] = [];
  for (const plan of plans) {
    const skipped = new Set(plan.skipped.map((d) => periodKey(plan.freq, d)));
    for (const due of planDueDates(plan, from, to)) {
      const tx = doneTx.get(occKey(plan, due));
      if (tx) out.push({ plan, due, amount: tx.amount, status: 'done', tx });
      else if (skipped.has(periodKey(plan.freq, due))) out.push({ plan, due, amount: 0, status: 'skipped' });
      else out.push({ plan, due, amount: plan.amount, status: 'pending' });
    }
  }
  return out.sort((a, b) => (a.due === b.due ? a.plan.title.localeCompare(b.plan.title, 'tr') : a.due < b.due ? -1 : 1));
}

/** Plan, günlük hesaplardan para çıkışı mı (ayrılması gereken tutar)? */
export function planIsOutflow(plan: Plan, accounts: Map<ID, Account>): boolean {
  if (plan.kind === 'expense') return true;
  if (plan.kind === 'transfer') return isDaily(accounts.get(plan.accountId)) && isInvestment(accounts.get(plan.toAccountId ?? ''));
  return false;
}
/** Plan, günlük hesaplara beklenen para girişi mi? */
export function planIsInflow(plan: Plan, accounts: Map<ID, Account>): boolean {
  if (plan.kind === 'income') return true;
  if (plan.kind === 'transfer') return isInvestment(accounts.get(plan.accountId)) && isDaily(accounts.get(plan.toAccountId ?? ''));
  return false;
}

/** Tüm bekleyen vadeler (en eski plan başlangıcından verilen tarihe kadar). */
export function pendingUntil(data: Data, to: ISODate): Occurrence[] {
  if (data.plans.length === 0) return [];
  const from = data.plans.map((p) => p.startDate).reduce((a, b) => (a < b ? a : b));
  return occurrences(data, from, to).filter((o) => o.status === 'pending');
}

// ───────────────────────── Kullanılabilir para ─────────────────────────

export interface Availability {
  dailyBalance: Money;
  periodEnd: ISODate;
  daysLeft: number;
  /** Dönem sonuna kadar (gecikmişler dahil) bekleyen ödemeler. */
  payments: Occurrence[];
  paymentsTotal: Money;
  /** Dönem sonuna kadar bekleyen planlı yatırım aktarımları. */
  transfers: Occurrence[];
  transfersTotal: Money;
  /** Hesapta tutulan birikim payı. */
  reserve: Money;
  /** Arkadaşlara olan toplam borcun (tarihsiz ödeme gibi ayrılır). */
  debtsOwed: Money;
  /** Sana olan alacaklar: gelene kadar eklenmez (bilgi). */
  debtsReceivable: Money;
  /** dailyBalance − ödemeler − planlı aktarımlar − birikim payı − borçların */
  available: Money;
  /** Bilgi amaçlı: dönem içinde beklenen ama henüz gelmemiş para. Hesaba katılmaz. */
  expected: Occurrence[];
  expectedTotal: Money;
  perDay: Money;
  /** none: hesap yok; partial: plan girilmemiş (tutar eksik olabilir); ok */
  confidence: 'none' | 'partial' | 'ok';
}

export function periodEndFor(data: Data, today: ISODate): ISODate {
  // Dönem her zaman takvim ayı (eski "30 gün" ayarı yok sayılır; bkz. planPeriod).
  void data;
  return monthEnd(monthOf(today));
}

export function availability(data: Data, today: ISODate): Availability {
  const accounts = accountIndex(data);
  const periodEnd = periodEndFor(data, today);
  const pend = pendingUntil(data, periodEnd);
  const payments = pend.filter((o) => o.plan.kind === 'expense');
  const transfers = pend.filter((o) => o.plan.kind === 'transfer' && planIsOutflow(o.plan, accounts));
  const expected = pend.filter((o) => planIsInflow(o.plan, accounts));
  const balance = dailyBalance(data);
  const paymentsTotal = sum(payments.map((o) => o.amount));
  const transfersTotal = sum(transfers.map((o) => o.amount));
  const reserve = data.settings.reserve;
  const debts = debtTotals(data);
  const available = balance - paymentsTotal - transfersTotal - reserve - debts.owed;
  const daysLeft = diffDays(periodEnd, today) + 1;
  const hasDaily = data.accounts.some(isDaily);
  return {
    dailyBalance: balance,
    periodEnd,
    daysLeft,
    payments,
    paymentsTotal,
    transfers,
    transfersTotal,
    reserve,
    debtsOwed: debts.owed,
    debtsReceivable: debts.receivable,
    available,
    expected,
    expectedTotal: sum(expected.map((o) => o.amount)),
    perDay: available > 0 ? Math.floor(available / daysLeft) : 0,
    confidence: !hasDaily ? 'none' : data.plans.length === 0 ? 'partial' : 'ok',
  };
}

/** Önümüzdeki n gün içindeki (bugün dahil) ve gecikmiş bekleyen çıkışlar. */
export function upcomingOutflows(data: Data, today: ISODate, days = 7) {
  const accounts = accountIndex(data);
  const items = pendingUntil(data, addDays(today, days - 1)).filter((o) => planIsOutflow(o.plan, accounts));
  return {
    items,
    total: sum(items.map((o) => o.amount)),
    overdue: items.filter((o) => o.due < today),
  };
}

// ───────────────────────── Bütçe ─────────────────────────

export type BudgetState =
  | 'none' // bütçe tanımlı değil: yargı yok
  | 'on-track' // esnek harcama ayın akışına uygun
  | 'watch' // biraz önde
  | 'tight' // belirgin şekilde önde ya da esnek pay aşıldı
  | 'over' // toplam bütçe aşıldı
  | 'planned-full' // planlı ödemeler bütçenin tamamını kaplıyor (bilgi)
  | 'closed-within' // geçmiş ay, bütçe içinde kaldı
  | 'future';

export interface CategoryLimitStatus {
  category: Category;
  limit: Money;
  used: Money;
  pct: number;
  level: 'ok' | 'near' | 'over';
}

export interface BudgetStatus {
  month: MonthKey;
  budget: Money | null;
  /** Bütçeye sayılan harcama: ayın tüketim harcaması − bütçe dışı giderler (iadeler düşülmüş). */
  spent: Money;
  /** Bütçe dışı tutulan harcama (bilgi; spent'e dahil değil). */
  offBudget: Money;
  offBudgetCount: number;
  /** Planlı ödemelere bağlı gerçekleşen harcama. */
  plannedSpent: Money;
  /** Bu ay vadesi gelen ama henüz ödenmemiş planlı ödemeler. */
  plannedPending: Money;
  /** Planlı olmayan (esnek) harcama. */
  flexibleSpent: Money;
  /** Bütçe − planlı ödemeler (ödenen + bekleyen). */
  flexibleBudget: Money | null;
  /** Bütçe − harcanan − bekleyen planlı ödemeler. */
  remaining: Money | null;
  usedPct: number | null;
  flexUsedPct: number | null;
  /** Ayın geçen kısmı (%) */
  elapsedPct: number;
  state: BudgetState;
  categories: CategoryLimitStatus[];
}

export function budgetStatus(data: Data, month: MonthKey, today: ISODate): BudgetStatus {
  const s = monthSummary(data, month);
  const current = monthOf(today);
  const isCurrent = month === current;
  const elapsedPct = isCurrent ? Math.round((dayOfMonth(today) / daysInMonth(month)) * 100) : month < current ? 100 : 0;
  const accounts = accountIndex(data);
  const plannedPending =
    month >= current
      ? sum(
          occurrences(data, monthStart(month), monthEnd(month))
            .filter((o) => o.status === 'pending' && o.plan.kind === 'expense' && planIsOutflow(o.plan, accounts))
            .map((o) => o.amount),
        )
      : 0;
  const plannedSpent = s.plannedSpending;
  // Bütçe dışı giderler (biriktirip alınan gitar gibi) bütçe, tempo ve kategori limitlerine sayılmaz.
  const spent = s.spending - s.offBudget;
  const flexibleSpent = spent - plannedSpent;
  const off = { offBudget: s.offBudget, offBudgetCount: s.offBudgetCount };

  const categories: CategoryLimitStatus[] = data.categories
    .filter((c) => c.kind === 'expense' && c.limit && c.limit > 0 && !c.archived)
    .map((c) => {
      const used = (s.spendingByCategory.get(c.id) ?? 0) - (s.offBudgetByCategory.get(c.id) ?? 0);
      const pct = Math.round((used / (c.limit as Money)) * 100);
      return { category: c, limit: c.limit as Money, used, pct, level: pct >= 100 ? 'over' : pct >= 70 ? 'near' : 'ok' };
    });

  const B = data.settings.monthlyBudget;
  if (B === null || B <= 0) {
    return {
      month, budget: null, spent, ...off, plannedSpent, plannedPending, flexibleSpent,
      flexibleBudget: null, remaining: null, usedPct: null, flexUsedPct: null, elapsedPct, state: 'none', categories,
    };
  }
  const flexibleBudget = B - plannedSpent - plannedPending;
  const remaining = B - spent - plannedPending;
  const usedPct = Math.round((spent / B) * 100);
  const flexUsedPct = flexibleBudget > 0 ? Math.round((Math.max(flexibleSpent, 0) / flexibleBudget) * 100) : null;
  let state: BudgetState;
  // Planlı ödemeler bütçeyi tek başına dolduruyorsa bu bir aşım değil, bilgidir.
  if (month > current) state = 'future';
  else if (flexibleBudget <= 0) state = 'planned-full';
  else if (spent > B) state = 'over';
  else if (!isCurrent) state = 'closed-within';
  else if ((flexUsedPct ?? 0) > 100) state = 'tight';
  else {
    const lead = (flexUsedPct ?? 0) - elapsedPct;
    state = lead <= 10 ? 'on-track' : lead <= 25 ? 'watch' : 'tight';
  }
  return {
    month, budget: B, spent, ...off, plannedSpent, plannedPending, flexibleSpent,
    flexibleBudget, remaining, usedPct, flexUsedPct, elapsedPct, state, categories,
  };
}

// ───────────────────────── Hedefler ─────────────────────────

export interface GoalProgress {
  goal: Goal;
  current: Money;
  pct: number;
  reached: boolean;
  /** Hedefe en son ulaşıldığı (eşiği yukarı geçtiği) tarih. */
  reachedAt: ISODate | null;
  /** Takip öncesi katkı bilinmiyorsa yalnız kayıtlı katkı sayılır. */
  priorKnown: boolean;
}

export function goalProgress(data: Data, goal: Goal): GoalProgress | null {
  const st = investmentState(data, goal.accountId);
  if (!st) return null;
  const accounts = accountIndex(data);
  const base = st.priorContribution ?? 0;
  const flows = data.txs
    .filter((t) => t.type === 'transfer')
    .map((t) => {
      const k = transferKind(t, accounts);
      if (k === 'contribution' && t.toAccountId === goal.accountId) return { t, a: t.amount };
      if (k === 'withdrawal' && t.accountId === goal.accountId) return { t, a: -t.amount };
      return null;
    })
    .filter((x): x is { t: Tx; a: Money } => x !== null)
    .sort((x, y) => (x.t.date === y.t.date ? x.t.seq - y.t.seq : x.t.date < y.t.date ? -1 : 1));
  let running = base;
  // Takip öncesi katkıyla zaten ulaşılmışsa kutlanacak yeni bir an yoktur.
  let reachedAt: ISODate | null = null;
  for (const f of flows) {
    const before = running;
    running += f.a;
    if (before < goal.target && running >= goal.target) reachedAt = f.t.date;
  }
  const reached = running >= goal.target;
  return {
    goal,
    current: running,
    pct: goal.target > 0 ? Math.min(100, Math.round((Math.max(running, 0) / goal.target) * 100)) : 100,
    reached,
    reachedAt: reached ? reachedAt : null,
    priorKnown: st.priorContribution !== null,
  };
}

// ───────────────────────── Karşılaştırma ─────────────────────────

export interface Comparison {
  current: RangeSummary;
  previous: RangeSummary;
  /** Devam eden ay, önceki ayın aynı gün aralığıyla karşılaştırılır. */
  partial: boolean;
  /** Önceki dönemin tamamı takip kapsamında mı? Değilse sonuç çıkarılmaz. */
  previousComplete: boolean;
  /** Karşılaştırma anlamlı mı (iki dönemde de kayıt var ve önceki dönem tam)? */
  meaningful: boolean;
}

export function compareMonth(data: Data, month: MonthKey, today: ISODate): Comparison {
  const prev = addMonths(month, -1);
  const isCurrent = month === monthOf(today);
  let curTo = monthEnd(month);
  let prevTo = monthEnd(prev);
  if (isCurrent) {
    curTo = today;
    const d = dayOfMonth(today);
    prevTo = dayInMonth(prev, d);
    // Bugün ayın son günüyse önceki ayın da tamamı alınır (31 Eki ↔ 30 Eyl).
    if (d === daysInMonth(month)) prevTo = monthEnd(prev);
  }
  const current = rangeSummary(data, monthStart(month), curTo);
  const previous = rangeSummary(data, monthStart(prev), prevTo);
  const start = trackingStart(data);
  const previousComplete = start !== null && start <= monthStart(prev);
  return {
    current,
    previous,
    partial: isCurrent,
    previousComplete,
    meaningful: previousComplete && current.txCount > 0 && previous.txCount > 0,
  };
}

/** Son n ayın özetleri (eskiden yeniye). */
export function monthTrend(data: Data, endMonth: MonthKey, n: number) {
  const start = trackingStart(data);
  return Array.from({ length: n }, (_, i) => {
    const m = addMonths(endMonth, i - (n - 1));
    const tracked = start !== null && start <= monthEnd(m);
    return { month: m, tracked, partialTracking: tracked && start! > monthStart(m), summary: monthSummary(data, m) };
  });
}

// ───────────────────────── Taksit ─────────────────────────

/** Taksitli planda vadenin kaçıncı taksit olduğu (1'den başlar); taksitli değilse null. */
export function installmentNo(plan: Plan, due: ISODate): number | null {
  if (!plan.installments) return null;
  const [y1, m1] = plan.startDate.split('-').map(Number);
  const [y2, m2] = due.split('-').map(Number);
  return (y2 - y1) * 12 + (m2 - m1) + 1;
}

/** Taksit sayısına göre son vadenin tarihi. */
export function installmentEnd(startDate: ISODate, n: number): ISODate {
  return dayInMonth(addMonths(monthOf(startDate), n - 1), dayOfMonth(startDate));
}

// ───────────────────────── Bakiye geçmişi ─────────────────────────

export interface BalancePoint {
  date: ISODate;
  balance: Money;
}

/**
 * Seçilen hesapların her günün sonundaki toplam bakiyesi. Bir hesap takip başlangıcından önce sayılmaz.
 * accountIds verilmezse tüm günlük (nakit + banka) hesaplar.
 */
export function balanceSeries(data: Data, from: ISODate, to: ISODate, accountIds?: ID[]): BalancePoint[] {
  const ids = new Set(accountIds ?? data.accounts.filter(isDaily).map((a) => a.id));
  const accs = data.accounts.filter((a) => ids.has(a.id));
  // Gün bazında net değişim
  const delta = new Map<ISODate, Money>();
  for (const a of accs) delta.set(a.openingDate, (delta.get(a.openingDate) ?? 0) + a.openingBalance);
  for (const t of data.txs) {
    let e = 0;
    for (const id of ids) e += txEffectOn(t, id);
    if (e) delta.set(t.date, (delta.get(t.date) ?? 0) + e);
  }
  let running = 0;
  for (const [d, v] of delta) if (d < from) running += v;
  const out: BalancePoint[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    running += delta.get(d) ?? 0;
    out.push({ date: d, balance: running });
  }
  return out;
}

/**
 * Bugünden dönem sonuna kadar tahmini bakiye: bekleyen planlı kalemler vadelerinde uygulanır
 * (gecikmişler bugüne). Beklenen gelirler dahil edilir; bu bir tahmindir, gerçek kayıt değildir.
 */
export function balanceProjection(data: Data, today: ISODate, to: ISODate, accountIds?: ID[]): BalancePoint[] {
  const ids = new Set(accountIds ?? data.accounts.filter(isDaily).map((a) => a.id));
  const start = sum([...ids].map((id) => cashBalance(data, id)));
  const delta = new Map<ISODate, Money>();
  for (const o of pendingUntil(data, to)) {
    const d = o.due < today ? today : o.due;
    let e = 0;
    if (o.plan.kind === 'expense' && ids.has(o.plan.accountId)) e -= o.amount;
    if (o.plan.kind === 'income' && ids.has(o.plan.accountId)) e += o.amount;
    if (o.plan.kind === 'transfer') {
      if (ids.has(o.plan.accountId)) e -= o.amount;
      if (ids.has(o.plan.toAccountId ?? '')) e += o.amount;
    }
    if (e) delta.set(d, (delta.get(d) ?? 0) + e);
  }
  let running = start;
  const out: BalancePoint[] = [];
  for (let d = today; d <= to; d = addDays(d, 1)) {
    running += delta.get(d) ?? 0;
    out.push({ date: d, balance: running });
  }
  return out;
}

// ───────────────────────── Etiketler ─────────────────────────

export function allTags(data: Data): { tag: string; count: number; last: number }[] {
  const m = new Map<string, { tag: string; count: number; last: number }>();
  for (const t of data.txs)
    for (const tag of t.tags ?? []) {
      const e = m.get(tag) ?? { tag, count: 0, last: 0 };
      e.count++;
      e.last = Math.max(e.last, t.seq);
      m.set(tag, e);
    }
  return [...m.values()].sort((a, b) => b.last - a.last);
}

/** Bir etiketin (verilen aralıkta) net harcaması, geliri ve kayıt sayısı. */
export function tagSummary(data: Data, tag: string, from = '0000-01-01', to = '9999-12-31') {
  const sub = { ...data, txs: data.txs.filter((t) => t.tags?.includes(tag) || (t.type === 'refund' && data.txs.find((o) => o.id === t.refundOf)?.tags?.includes(tag))) };
  return rangeSummary(sub, from, to);
}

// ───────────────────────── Ay karnesi ─────────────────────────

export interface MonthReport {
  month: MonthKey;
  summary: RangeSummary;
  /** Önceki ayla karşılaştırma anlamlıysa harcama farkı */
  spendingChange: Money | null;
  topCategory: { id: ID; amount: Money } | null;
  biggestExpense: Tx | null;
  budget: BudgetStatus;
  /** Kayıt girilen gün sayısı */
  activeDays: number;
  /** Gelir − harcama (yatırım ve transfer hariç) */
  net: Money;
}

export function monthReport(data: Data, month: MonthKey, today: ISODate): MonthReport {
  const summary = monthSummary(data, month);
  const cmp = compareMonth(data, month, today);
  const top = [...summary.spendingByCategory.entries()].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];
  const exp = data.txs.filter((t) => t.type === 'expense' && monthOf(t.date) === month).sort((a, b) => b.amount - a.amount)[0] ?? null;
  const days = new Set(data.txs.filter((t) => monthOf(t.date) === month).map((t) => t.date));
  return {
    month,
    summary,
    spendingChange: cmp.meaningful ? summary.spending - cmp.previous.spending : null,
    topCategory: top ? { id: top[0], amount: top[1] } : null,
    biggestExpense: exp,
    budget: budgetStatus(data, month, today),
    activeDays: days.size,
    net: summary.income - summary.spending,
  };
}

/** Karnesi gösterilecek ay: biten son ay (kayıt varsa ve henüz görülmediyse). */
export function pendingReportCard(data: Data, today: ISODate): MonthKey | null {
  const prev = addMonths(monthOf(today), -1);
  if (data.settings.reportCardSeen && data.settings.reportCardSeen >= prev) return null;
  if (!data.txs.some((t) => monthOf(t.date) === prev)) return null;
  return prev;
}
