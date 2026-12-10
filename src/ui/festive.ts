/**
 * Yılbaşı süsleri (1 Aralık – 7 Ocak): gökyüzü bandında ışık zinciri, + düğmesinde ve ana ekran maskotunda
 * Noel şapkası (kar efekti seasonal.ts'te, bundan bağımsız). Yalnız görünüş; veriye hiçbir şey yazmaz. Kapatma tercihi
 * cihaza özel ayrı bir anahtardadır (yedeğe, sürümler arası veri biçimine dokunmaz).
 */
import { useSyncExternalStore } from 'react';
import type { ISODate } from '../domain/dates';
import { useStore } from '../store/store';

export const FESTIVE_KEY = 'cep-defteri:festive';

/** Süs dönemi: 1 Ara – 7 Oca (kar efektiyle aynı pencere). */
export const festiveSeason = (day: ISODate) => {
  const md = day.slice(5);
  return md >= '12-01' || md <= '01-07';
};

const ls = new Set<() => void>();
function readOff(): boolean {
  try {
    return localStorage.getItem(FESTIVE_KEY) === 'off';
  } catch {
    return false;
  }
}
let off = readOff();

export function setFestiveOff(v: boolean) {
  off = v;
  try {
    if (v) localStorage.setItem(FESTIVE_KEY, 'off');
    else localStorage.removeItem(FESTIVE_KEY);
  } catch {
    /* depolama yoksa yalnız bu oturum */
  }
  ls.forEach((l) => l());
}

export function useFestiveOff(): boolean {
  return useSyncExternalStore(
    (l) => {
      ls.add(l);
      return () => ls.delete(l);
    },
    () => off,
    () => off,
  );
}

/** Şu an süsler açık mı (dönem içinde ve kapatılmamış). */
export function useFestive(): boolean {
  const today = useStore((s) => s.today);
  return festiveSeason(today) && !useFestiveOff();
}
