/**
 * Gece dürtü molası: 23.00–05.00 arası yemek, eğlence, giyim ya da makyaj gideri girilirken maskot bir kez
 * "Bunu yarın sabah da ister misin?" diye sorar. "Yarın sor" denirse harcama bekleyen listeye (settings.waitlist)
 * yazılır ve ertesi sabah 08.00'den sonra Özet'te sorulur. Yargı yok; karar kullanıcının.
 */
import type { Data, ID, TxType, Wish } from './types';
import { addDays, type ISODate } from './dates';

/** Gece sorulacak kategoriler (dürtüsel harcamaya en açık olanlar). */
export const NIGHT_CATEGORIES: ReadonlySet<ID> = new Set(['e-food', 'e-fun', 'e-clothes', 'e-beauty']);

/** 23.00–04.59 */
export const isNightHour = (hour: number) => hour >= 23 || hour < 5;

/** Bu kayıt girilirken sorulmalı mı? Yalnız bugünün yeni gideri (geçmiş tarihli kayıt dürtü değildir). */
export function shouldAskNight(data: Data, d: { type: TxType; categoryId?: ID; date: ISODate }, today: ISODate, hour: number): boolean {
  return (
    data.settings.nightPause !== false &&
    isNightHour(hour) &&
    d.type === 'expense' &&
    d.date === today &&
    !!d.categoryId &&
    NIGHT_CATEGORIES.has(d.categoryId)
  );
}

/** Bekleyen harcamanın sorulacağı an: kaydedildiği gecenin ertesi sabahı 08.00 (yerel saat). */
export function wishDueAt(createdAt: number): number {
  const d = new Date(createdAt);
  if (d.getHours() >= 8) d.setDate(d.getDate() + 1);
  d.setHours(8, 0, 0, 0);
  return d.getTime();
}

/** Sorma zamanı gelmiş bekleyen harcamalar (en eskisi önce). */
export function dueWishes(data: Data, now: number): Wish[] {
  return (data.settings.waitlist ?? []).filter((w) => now >= wishDueAt(w.createdAt)).sort((a, b) => a.createdAt - b.createdAt);
}

/** Harcamanın istendiği gece (gece yarısından sonra girildiyse bir önceki günün gecesi). */
export function wishNight(w: Wish): ISODate {
  return new Date(w.createdAt).getHours() < 12 ? addDays(w.date, -1) : w.date;
}
