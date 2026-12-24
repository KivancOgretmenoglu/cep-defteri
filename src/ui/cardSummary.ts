/** Kredi kartı satırının kısa özeti (ana ekran ve Ayarlar'daki hesap listesi): "Kredi kartı · Son ödeme 15 Oca · Kalan limit 17.000 TL". */
import type { BoundT } from '../i18n';
import { formatMoney, shortDate } from '../i18n/format';
import { cardRemaining, nextDueDate, type CardInfo } from '../domain/card';
import type { Money } from '../domain/money';
import type { ISODate } from '../domain/dates';

export function cardSummary(T: BoundT, card: CardInfo, balance: Money, today: ISODate): string {
  const parts: string[] = [T('acc.kind.card')];
  const due = balance < 0 ? nextDueDate(card, today) : null;
  if (due) parts.push(T('card.due', { date: shortDate(due) }));
  const rem = cardRemaining(card, balance);
  if (rem !== null) parts.push(T('card.remaining', { amount: formatMoney(rem) }));
  return parts.join(' · ');
}
