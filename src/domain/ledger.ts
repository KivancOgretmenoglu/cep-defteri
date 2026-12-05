/**
 * Tüm finansal hesaplamaların tek kaynağı. Saf fonksiyonlardır: aynı kayıtlar → aynı sonuç.
 * Arayüz hiçbir tutarı kendi hesaplamaz; buradan okur.
 */
import type { Account, Category, Data, Goal, ID, Plan, Tx, Valuation } from './types';
import { sum, type Money } from './money';
import { roundQty, unitOrder, valueOf, type AssetUnit } from './assets';
import type { PriceBook, PriceSource } from './prices';
import {
  addDays, addMonths, dayInMonth, weekStart, dayOfMonth, daysInMonth, diffDays, inRange, maxDate, minDate, monthEnd, monthOf, monthStart,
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
}

export interface AssetHolding {
  /** Elde olan birimler (miktar > 0), sabit sırada (altınlar, sonra dövizler). */
  positions: AssetPosition[];
  /** Σ pozisyon değeri. */
  value: Money;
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
  const positions: AssetPosition[] = [];
  for (const [unit, qty] of assetQuantities(data, account)) {
    if (!(qty > 0)) continue;
    const live = prices?.[unit];
    const l = last.get(unit);
    const p: Omit<AssetPosition, 'value'> = live
      ? { unit, qty, price: live.buy, priceAt: live.at, priceSource: live.source }
      : { unit, qty, price: l?.price ?? null, priceAt: l?.date ?? null, priceSource: l ? 'last-tx' : null };
    positions.push({ ...p, value: p.price === null ? 0 : valueOf(qty, p.price) });
  }
  positions.sort((a, b) => unitOrder(a.unit, b.unit));
  return { positions, value: sum(positions.map((p) => p.value)) };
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
  // Açılış değeri 0 ise takip öncesi katkı da yok sayılabilir. Altın/döviz hesabında açılış kalemlerinin hepsinin
  // alış maliyeti girilmişse (ve takip öncesi katkı ayrıca yazılmadıysa) takip öncesi katkı bu maliyetlerin toplamıdır.
  const prior = account.priorContribution ?? openingLotCost(account) ?? (account.openingBalance === 0 ? 0 : null);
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

/** Açılış kalemlerinin hepsinin alış maliyeti biliniyorsa toplamı; değilse null. Kalem yoksa null. */
export function openingLotCost(account: Account): Money | null {
  const lots = account.asset?.opening ?? [];
  if (lots.length === 0 || !lots.every((l) => l.cost !== undefined)) return null;
  return sum(lots.map((l) => l.cost!));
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

// ───────────────────────── Maliyet ve getiri ─────────────────────────

/** Bir alım kaydı: takip öncesi açılış kalemi ya da yatırım hesabına giren altın/döviz. */
export interface Purchase {
  date: ISODate;
  qty: number;
  /** Ödenen TL (açılışta maliyet bilinmiyorsa null). */
  paid: Money | null;
  unitPrice: Money | null;
  opening: boolean;
  txId?: ID;
}

export interface UnitPerformance {
  unit: AssetUnit;
  /** Elde kalan miktar. */
  qty: number;
  /** Elde kalanın maliyeti (ortalama maliyet yöntemi). */
  cost: Money;
  /** false: takip öncesi kalemin alış maliyeti girilmemiş; onun yerine açılış değeri kullanıldı. */
  costKnown: boolean;
  /** Birim başına ortalama maliyet. */
  avgCost: Money | null;
  /** Güncel birim fiyat (alış) ve değer. */
  price: Money | null;
  value: Money;
  /** value − cost (fiyat yoksa null). */
  pl: Money | null;
  /** pl ÷ cost (maliyet 0 ya da fiyat yoksa null). */
  plPct: number | null;
  /** Satışlarda gerçekleşen kâr/zarar. */
  realized: Money;
  purchases: Purchase[];
}

export interface AssetPerformance {
  units: UnitPerformance[];
  cost: Money;
  costKnown: boolean;
  value: Money;
  pl: Money | null;
  plPct: number | null;
  realized: Money;
}

/**
 * Altın/döviz hesabında birim birim ortalama maliyet ve kâr/zarar. Alım maliyeti işlemin TL tutarıdır (ödenen
 * para); takip öncesi kalemde girilmişse `cost`, girilmemişse açılış değeri. Satışta, satılan miktarın ortalama
 * maliyeti maliyetten düşer; satış tutarı ile o maliyetin farkı gerçekleşen kâr/zarardır.
 */
export function assetPerformance(data: Data, account: Account, prices?: PriceBook): AssetPerformance | null {
  if (!account.asset || account.kind !== 'investment') return null;
  const run = new Map<AssetUnit, { qty: number; cost: number; known: boolean; realized: number; purchases: Purchase[] }>();
  const get = (u: AssetUnit) => {
    let r = run.get(u);
    if (!r) run.set(u, (r = { qty: 0, cost: 0, known: true, realized: 0, purchases: [] }));
    return r;
  };
  for (const l of account.asset.opening) {
    const r = get(l.unit);
    r.qty += l.qty;
    r.cost += l.cost ?? valueOf(l.qty, l.price);
    if (l.cost === undefined) r.known = false;
    r.purchases.push({ date: account.openingDate, qty: l.qty, paid: l.cost ?? null, unitPrice: l.cost !== undefined ? Math.round(l.cost / l.qty) : null, opening: true });
  }
  for (const t of assetTxsOf(data, account.id)) {
    const r = get(t.unit!);
    if (t.toAccountId === account.id) {
      r.qty += t.qty!;
      r.cost += t.amount;
      r.purchases.push({ date: t.date, qty: t.qty!, paid: t.amount, unitPrice: t.unitPrice ?? null, opening: false, txId: t.id });
    } else {
      const removed = r.qty > 0 ? Math.round((r.cost * t.qty!) / r.qty) : 0;
      r.cost -= removed;
      r.realized += t.amount - removed;
      r.qty = roundQty(r.qty - t.qty!, t.unit!);
      if (!(r.qty > 0)) {
        r.qty = 0;
        r.cost = 0;
      }
    }
  }
  const holding = assetHolding(data, account, prices);
  const units: UnitPerformance[] = [];
  for (const [unit, r] of run) {
    const qty = roundQty(r.qty, unit);
    if (!(qty > 0) && r.realized === 0) continue;
    const pos = holding?.positions.find((p) => p.unit === unit);
    const price = pos?.price ?? null;
    const value = pos?.value ?? 0;
    const cost = Math.round(r.cost);
    const pl = qty > 0 && price !== null ? value - cost : null;
    units.push({
      unit, qty, cost, costKnown: r.known, avgCost: qty > 0 ? Math.round(cost / qty) : null, price, value, pl,
      plPct: pl !== null && cost > 0 ? pl / cost : null, realized: Math.round(r.realized), purchases: r.purchases,
    });
  }
  units.sort((a, b) => unitOrder(a.unit, b.unit));
  const held = units.filter((u) => u.qty > 0);
  const cost = sum(held.map((u) => u.cost));
  const value = sum(held.map((u) => u.value));
  const priced = held.every((u) => u.price !== null);
  const pl = held.length && priced ? value - cost : null;
  return {
    units, cost, costKnown: units.every((u) => u.costKnown), value, pl,
    plPct: pl !== null && cost > 0 ? pl / cost : null, realized: sum(units.map((u) => u.realized)),
  };
}

/**
 * TL yatırım hesabında maliyet (takip öncesi katkı + net katkı) ve basit getiri. Basit oran: paranın ne zaman
 * konduğu hesaba katılmaz. Takip öncesi katkı bilinmiyorsa null.
 */
export function investmentReturn(st: InvestmentState): { basis: Money; value: Money; pl: Money; plPct: number | null } | null {
  if (st.basis === null || st.valueDiff === null) return null;
  return { basis: st.basis, value: st.currentValue, pl: st.valueDiff, plPct: st.basis > 0 ? st.valueDiff / st.basis : null };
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
  /** Bu aralıkta planlı ödemelere bağlı harcama (iadeleri düşülmüş). */
  plannedSpending: Money;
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
        if (t.planRef) plannedSpending += t.amount;
        break;
      case 'refund': {
        spending -= t.amount;
        refunds += t.amount;
        add(spendingByCategory, refundCategory(t, txById), -t.amount);
        const orig = t.refundOf ? txById.get(t.refundOf) : undefined;
        if (orig?.planRef) plannedSpending -= t.amount;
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
  return { from, to, income, incomeBySource, spending, spendingByCategory, plannedSpending, refunds, contributions, withdrawals, txCount };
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

// ───────────────────────── Bütçe dönemi ─────────────────────────

/** Bütçe dönemi: [from, to] (ikisi de dahil). */
export interface Period {
  from: ISODate;
  to: ISODate;
}

/** Dönemin başladığı gün (1–28); geçersiz ya da tanımsızsa 1 (takvim ayı). */
export function periodStartDay(data: Data): number {
  const d = data.settings.periodStartDay;
  return Number.isInteger(d) && d >= 1 && d <= 28 ? d : 1;
}

/**
 * `date`i içeren dönem. Başlangıç günü 1 ise takvim ayı; değilse o günden ertesi ayın aynı gününün bir öncesine
 * (15 → 15 Kas – 14 Ara). Gün 28'i geçmediği için her ayda tam o güne denk gelir.
 */
export function periodAt(startDay: number, date: ISODate): Period {
  const m = monthOf(date);
  if (startDay <= 1) return { from: monthStart(m), to: monthEnd(m) };
  const startMonth = dayOfMonth(date) >= startDay ? m : addMonths(m, -1);
  return { from: dayInMonth(startMonth, startDay), to: addDays(dayInMonth(addMonths(startMonth, 1), startDay), -1) };
}

/**
 * Bugünün bütçe dönemi. Bütçe sekmesi, harcama grafiği, kullanılabilir para ve halkalar hep bunu kullanır;
 * böylece hepsi aynı günden (ayın 1'i ya da maaş günü) başlar. Takibin ne zaman başladığı dönemi kaydırmaz.
 */
export const currentPeriod = (data: Data, today: ISODate): Period => periodAt(periodStartDay(data), today);

/** Dönemin toplam ve kalan (bugün dahil) gün sayısı. */
export function periodDays(p: Period, today: ISODate) {
  const total = diffDays(p.to, p.from) + 1;
  const left = today < p.from ? total : today > p.to ? 0 : diffDays(p.to, today) + 1;
  return { total, left, elapsed: total - left };
}

// ───────────────────────── Kullanılabilir para ─────────────────────────

/** Kumbara hedeflerine ayrılmış toplam (para günlük hesapta durur ama harcanabilir sayılmaz). */
export function kumbaraTotal(data: Data): Money {
  return sum(data.goals.filter((g) => !g.accountId).map((g) => Math.max(g.saved ?? 0, 0)));
}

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
  /** Kumbara hedeflerine ayrılan toplam. */
  savings: Money;
  /** Arkadaşlara olan toplam borcun (tarihsiz ödeme gibi ayrılır). */
  debtsOwed: Money;
  /** Sana olan alacaklar: gelene kadar eklenmez (bilgi). */
  debtsReceivable: Money;
  /** dailyBalance − ödemeler − planlı aktarımlar − birikim payı − kumbara − borçların */
  available: Money;
  /** Bilgi amaçlı: dönem içinde beklenen ama henüz gelmemiş para. Hesaba katılmaz. */
  expected: Occurrence[];
  expectedTotal: Money;
  perDay: Money;
  /** none: hesap yok; partial: plan girilmemiş (tutar eksik olabilir); ok */
  confidence: 'none' | 'partial' | 'ok';
}

export function periodEndFor(data: Data, today: ISODate): ISODate {
  return currentPeriod(data, today).to;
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
  const savings = kumbaraTotal(data);
  const debts = debtTotals(data);
  const available = balance - paymentsTotal - transfersTotal - reserve - savings - debts.owed;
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
    savings,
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
  /** Dönemin başladığı ay (takvim ayında ayın kendisi). */
  month: MonthKey;
  from: ISODate;
  to: ISODate;
  budget: Money | null;
  /** Ayın toplam tüketim harcaması (iadeler düşülmüş). */
  spent: Money;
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
  /** Dönemin geçen kısmı (%) */
  elapsedPct: number;
  /** Dönemde kalan gün (bugün dahil); geçmiş dönemde 0. */
  daysLeft: number;
  /** Kalan bütçeden günlük pay: kalan ÷ kalan gün (aşağı yuvarlı); bütçe yoksa ya da kalmadıysa 0. */
  perDay: Money;
  state: BudgetState;
  categories: CategoryLimitStatus[];
}

/** Takvim ayının bütçe durumu (raporlar ve ay karnesi). */
export function budgetStatus(data: Data, month: MonthKey, today: ISODate): BudgetStatus {
  return budgetStatusFor(data, { from: monthStart(month), to: monthEnd(month) }, today);
}

/** Bugünün bütçe döneminin durumu (Bütçe sekmesi, Özet, halkalar, maskot). */
export function periodBudget(data: Data, today: ISODate): BudgetStatus {
  return budgetStatusFor(data, currentPeriod(data, today), today);
}

export function budgetStatusFor(data: Data, period: Period, today: ISODate): BudgetStatus {
  const { from, to } = period;
  const month = monthOf(from);
  const s = rangeSummary(data, from, to);
  const isCurrent = from <= today && today <= to;
  const days = periodDays(period, today);
  const elapsedPct = isCurrent ? Math.round(((days.elapsed + 1) / days.total) * 100) : to < today ? 100 : 0;
  const daysLeft = isCurrent ? days.left : to < today ? 0 : days.total;
  const accounts = accountIndex(data);
  const plannedPending =
    to >= today
      ? sum(
          occurrences(data, from, to)
            .filter((o) => o.status === 'pending' && o.plan.kind === 'expense' && planIsOutflow(o.plan, accounts))
            .map((o) => o.amount),
        )
      : 0;
  const plannedSpent = s.plannedSpending;
  const flexibleSpent = s.spending - plannedSpent;

  const categories: CategoryLimitStatus[] = data.categories
    .filter((c) => c.kind === 'expense' && c.limit && c.limit > 0 && !c.archived)
    .map((c) => {
      const used = s.spendingByCategory.get(c.id) ?? 0;
      const pct = Math.round((used / (c.limit as Money)) * 100);
      return { category: c, limit: c.limit as Money, used, pct, level: pct >= 100 ? 'over' : pct >= 70 ? 'near' : 'ok' };
    });

  const B = data.settings.monthlyBudget;
  if (B === null || B <= 0) {
    return {
      month, from, to, budget: null, spent: s.spending, plannedSpent, plannedPending, flexibleSpent,
      flexibleBudget: null, remaining: null, usedPct: null, flexUsedPct: null, elapsedPct, daysLeft, perDay: 0, state: 'none', categories,
    };
  }
  const flexibleBudget = B - plannedSpent - plannedPending;
  const remaining = B - s.spending - plannedPending;
  const usedPct = Math.round((s.spending / B) * 100);
  const flexUsedPct = flexibleBudget > 0 ? Math.round((Math.max(flexibleSpent, 0) / flexibleBudget) * 100) : null;
  let state: BudgetState;
  // Planlı ödemeler bütçeyi tek başına dolduruyorsa bu bir aşım değil, bilgidir.
  if (from > today) state = 'future';
  else if (flexibleBudget <= 0) state = 'planned-full';
  else if (s.spending > B) state = 'over';
  else if (!isCurrent) state = 'closed-within';
  else if ((flexUsedPct ?? 0) > 100) state = 'tight';
  else {
    const lead = (flexUsedPct ?? 0) - elapsedPct;
    state = lead <= 10 ? 'on-track' : lead <= 25 ? 'watch' : 'tight';
  }
  const perDay = remaining > 0 && daysLeft > 0 ? Math.floor(remaining / daysLeft) : 0;
  return {
    month, from, to, budget: B, spent: s.spending, plannedSpent, plannedPending, flexibleSpent,
    flexibleBudget, remaining, usedPct, flexUsedPct, elapsedPct, daysLeft, perDay, state, categories,
  };
}

/**
 * Harcarken esas alınacak günlük tutar: kullanılabilir paradan günlük pay ile (bütçe varsa) kalan bütçeden günlük
 * payın küçüğü. İkisi de doğrudur ama farklı soruları cevaplar; küçük olan ikisini de korur.
 */
export function safePerDay(av: Availability, b: BudgetStatus): { perDay: Money; source: 'available' | 'budget' } {
  if (b.budget !== null && b.daysLeft > 0 && b.perDay < av.perDay) return { perDay: b.perDay, source: 'budget' };
  return { perDay: av.perDay, source: 'available' };
}

// ───────────────────────── Harcama hızı ─────────────────────────

/** Bir günün esnek (planlı olmayan) harcaması: planlı ödemeye bağlı olmayan giderler − onların iadeleri. */
function flexibleSpendingByDay(data: Data, from: ISODate, to: ISODate): Map<ISODate, Money> {
  const txById = new Map(data.txs.map((t) => [t.id, t]));
  const m = new Map<ISODate, Money>();
  for (const t of data.txs) {
    if (t.date < from || t.date > to) continue;
    if (t.type === 'expense' && !t.planRef) m.set(t.date, (m.get(t.date) ?? 0) + t.amount);
    else if (t.type === 'refund') {
      const orig = t.refundOf ? txById.get(t.refundOf) : undefined;
      if (!orig?.planRef) m.set(t.date, (m.get(t.date) ?? 0) - t.amount);
    }
  }
  return m;
}

/** İlk günlük hesabın açıldığı gün (yoksa null). */
function dailyStart(data: Data): ISODate | null {
  const daily = data.accounts.filter(isDaily);
  return daily.length ? daily.map((a) => a.openingDate).reduce((a, b) => (a < b ? a : b)) : null;
}

export const PACE_WINDOW = 14;
export const PACE_MIN_DAYS = 3;

/**
 * Son günlerdeki ortalama esnek harcama (günlük). Bugün yarım gün olduğu için sayılmaz: dün dahil en çok
 * 14 tam gün. Takip 3 tam günden kısaysa ya da hiç esnek harcama yoksa null.
 */
export function spendingPace(data: Data, today: ISODate): { pace: Money; days: number; total: Money } | null {
  const start = dailyStart(data);
  if (!start) return null;
  const to = addDays(today, -1);
  const from = maxDate(start, addDays(today, -PACE_WINDOW));
  if (from > to) return null;
  const days = diffDays(to, from) + 1;
  if (days < PACE_MIN_DAYS) return null;
  const total = sum([...flexibleSpendingByDay(data, from, to).values()]);
  if (total <= 0) return null;
  return { pace: Math.round(total / days), days, total };
}

export interface RunOut {
  /** Günlük ortalama esnek harcama. */
  pace: Money;
  /** Ortalamanın dayandığı gün sayısı. */
  basisDays: number;
  /** Kullanılabilir paranın bu hızla yettiği tam gün sayısı (bugün dahil). */
  days: number;
  /** Bu hızla paranın biteceği gün. */
  date: ISODate;
  /** true: dönem sonuna kadar yetiyor. */
  enough: boolean;
  /**
   * Para dönem sonundan önce bitiyorsa: dönem içinde beklenen gelir gelirse ne olur. Beklenen gelir
   * kullanılabilir paraya hiç eklenmez (gelene kadar sayılmaz); yalnız tahmin cümlesinde ayrıca söylenir.
   * Para bitmeden (o gün dahil) gelecek gelirler sayılır. Yetiyorsa ya da hesaba katılacak gelir yoksa null.
   */
  withExpected: ExpectedRunOut | null;
}

export interface ExpectedRunOut {
  /** Hesaba katılan beklenen gelir toplamı. */
  amount: Money;
  /** Kullanılabilir para + bu gelirler. */
  total: Money;
  days: number;
  date: ISODate;
  enough: boolean;
}

/**
 * "Bu hızla para X'inde biter": kullanılabilir para ÷ son günlerin günlük esnek harcaması. Planlı ödemeler,
 * birikim payı ve borçlar kullanılabilir paradan zaten düşülmüş olduğundan ikinci kez sayılmaz.
 * Kullanılabilir para yoksa (≤ 0) ya da hız hesaplanamıyorsa null.
 */
export function runOut(data: Data, today: ISODate, av: Availability = availability(data, today)): RunOut | null {
  if (av.confidence === 'none' || av.available <= 0) return null;
  const p = spendingPace(data, today);
  if (!p) return null;
  const days = Math.floor(av.available / p.pace);
  const date = addDays(today, days);
  const enough = date > av.periodEnd;
  return { pace: p.pace, basisDays: p.days, days, date, enough, withExpected: enough ? null : runOutWithExpected(av, today, p.pace) };
}

/** Beklenen gelirler vade sırasıyla: para bitmeden (o gün dahil) gelen her gelir bitiş gününü ileri taşır. */
function runOutWithExpected(av: Availability, today: ISODate, pace: Money): ExpectedRunOut | null {
  let total = av.available, amount = 0;
  let date = addDays(today, Math.floor(total / pace));
  for (const o of [...av.expected].sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))) {
    if (o.due > date) break; // para bu gelirden önce bitiyor
    amount += o.amount;
    total += o.amount;
    date = addDays(today, Math.floor(total / pace));
  }
  if (amount === 0) return null;
  return { amount, total, days: Math.floor(total / pace), date, enough: date > av.periodEnd };
}

// ───────────────────────── Haftalık görünüm ─────────────────────────

export interface WeekView {
  /** Pazartesi */
  from: ISODate;
  /** Pazar */
  to: ISODate;
  /** Haftanın her günü için esnek harcama (gelecek günler 0). */
  days: { date: ISODate; spent: Money }[];
  /** Bu hafta bugüne kadarki esnek harcama. */
  spent: Money;
  /** Esas alınan günlük tutar. */
  perDay: Money;
  /** Bu hafta (bugün dahil, dönem sonunu geçmeden) kalan gün. */
  daysLeft: number;
  /** Bu hafta rahat harcanabilecek tutar: günlük tutar × kalan gün. */
  left: Money;
}

export function weekView(data: Data, today: ISODate, perDay: Money, periodEnd: ISODate): WeekView {
  const from = weekStart(today);
  const to = addDays(from, 6);
  const byDay = flexibleSpendingByDay(data, from, minDate(to, today));
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(from, i);
    return { date, spent: date > today ? 0 : byDay.get(date) ?? 0 };
  });
  const daysLeft = Math.max(diffDays(minDate(to, periodEnd), today) + 1, 0);
  return { from, to, days, spent: sum(days.map((d) => d.spent)), perDay, daysLeft, left: perDay * daysLeft };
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

const goalPct = (current: Money, target: Money) => (target > 0 ? Math.min(100, Math.round((Math.max(current, 0) / target) * 100)) : 100);

export function goalProgress(data: Data, goal: Goal): GoalProgress | null {
  if (!goal.accountId) {
    // Kumbara: ayrılan tutar.
    const current = Math.max(goal.saved ?? 0, 0);
    return { goal, current, pct: goalPct(current, goal.target), reached: current >= goal.target, reachedAt: null, priorKnown: true };
  }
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
    pct: goalPct(running, goal.target),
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
