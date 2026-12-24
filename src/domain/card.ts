/**
 * Kredi kartı. Ayrı bir hesap türü DEĞİL: kart, `kind: 'bank'` bir hesaptır ve yanında `card` bilgisi taşır.
 * Neden: eski sürümler (1.1.218 ve öncesi) yalnız cash/bank/investment/person türlerini tanır; yeni bir tür,
 * o sürümlerde hesabın ve hareketlerinin okunamamasına yol açardı. `card` alanını bilmeyen sürüm kartı sıradan
 * bir banka hesabı olarak (eksi bakiyeli) gösterir, alanı da olduğu gibi saklar; veri iki yönde de okunur.
 *
 * Bakiye: karttan yapılan harcama bakiyeyi eksiye götürür (borç), bankadan karta transfer (ödeme) sıfıra
 * yaklaştırır. Borç = −bakiye. Kart, "harcanabilir para"ya borcu kadar eksi olarak katılır: bankadaki paranın o
 * kadarı zaten karta gidecektir.
 */
import type { Money } from './money';
import { isMoney } from './money';
import type { Account } from './types';
import { addMonths, dayInMonth, monthOf, type ISODate } from './dates';

export interface CardInfo {
  /** Kart limiti (isteğe bağlı). */
  limit?: Money | null;
  /** Son ödeme günü, ayın 1–31'i (isteğe bağlı; kısa aylarda ayın son günü). */
  dueDay?: number | null;
}

export const isCard = (a: Account | undefined): boolean => !!a && a.kind === 'bank' && !!a.card;

export function isCardInfo(v: unknown): v is CardInfo {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const c = v as Record<string, unknown>;
  if (c.limit != null && (!isMoney(c.limit) || (c.limit as number) <= 0)) return false;
  if (c.dueDay != null && (!Number.isInteger(c.dueDay) || (c.dueDay as number) < 1 || (c.dueDay as number) > 31)) return false;
  return true;
}

/** Saklanacak kart bilgisi: boş alanlar yazılmaz. */
export function cleanCard(c: CardInfo): CardInfo {
  const out: CardInfo = {};
  if (c.limit != null) out.limit = c.limit;
  if (c.dueDay != null) out.dueDay = c.dueDay;
  return out;
}

/** Kart borcu (bakiye eksiyse); artıdaysa (fazla ödeme) 0. */
export const cardDebt = (balance: Money): Money => (balance < 0 ? -balance : 0);

/** Kalan limit; limit yoksa null. Fazla ödeme limiti büyütür. */
export const cardRemaining = (card: CardInfo, balance: Money): Money | null => (card.limit != null ? card.limit + balance : null);

/** Bugünden itibaren ilk son ödeme tarihi (bugün dahil); gün yoksa null. */
export function nextDueDate(card: CardInfo, today: ISODate): ISODate | null {
  if (card.dueDay == null) return null;
  const m = monthOf(today);
  const d = dayInMonth(m, card.dueDay);
  return d >= today ? d : dayInMonth(addMonths(m, 1), card.dueDay);
}
