/**
 * Kategori pastası için saf hesap (DOM yok): en büyük dilimler kendi renginde, kalan küçükler tek gri
 * "Diğerleri" diliminde toplanır. Renk kategoriye bağlıdır, sıraya değil: süzme renkleri değiştirmez.
 */
export interface DonutInput {
  id: string;
  value: number;
  color: string;
}

export interface DonutSlice {
  id: string;
  value: number;
  color: string;
  /** 0–1 arası pay. */
  share: number;
  /** Dilimin başladığı ve bittiği pay (0–1, saat yönünde, tepeden). */
  start: number;
  end: number;
  /** Küçük kategorilerin toplandığı dilim. */
  rest?: string[];
}

export const REST_ID = '__rest';
export const REST_COLOR = '#9b9488';

/**
 * Pozitif değerleri büyükten küçüğe dilimler. `max` dilimden fazlası varsa son dilim "Diğerleri" olur;
 * payı %2'den küçük kategoriler de (en az iki taneyse) oraya katılır ki görünmez kıymıklar çizilmesin.
 */
export function donutSlices(rows: DonutInput[], max = 6): DonutSlice[] {
  const pos = rows.filter((r) => r.value > 0).sort((a, b) => b.value - a.value || a.id.localeCompare(b.id));
  const total = pos.reduce((s, r) => s + r.value, 0);
  if (total <= 0) return [];
  let keep = pos.length > max ? pos.slice(0, max - 1) : pos;
  let rest = pos.slice(keep.length);
  const tiny = keep.filter((r) => r.value / total < 0.02);
  if (tiny.length + rest.length >= 2 && tiny.length > 0) {
    keep = keep.filter((r) => !tiny.includes(r));
    rest = [...tiny, ...rest];
  }
  const parts: Omit<DonutSlice, 'share' | 'start' | 'end'>[] = keep.map((r) => ({ id: r.id, value: r.value, color: r.color }));
  if (rest.length) parts.push({ id: REST_ID, value: rest.reduce((s, r) => s + r.value, 0), color: REST_COLOR, rest: rest.map((r) => r.id) });
  let at = 0;
  return parts.map((p) => {
    const share = p.value / total;
    const s = { ...p, share, start: at, end: at + share };
    at += share;
    return s;
  });
}

/** Yüzde metni: küçük paylar "<1" olur, toplamı 100'e zorlamaz. */
export const pctOf = (share: number) => (share > 0 && share < 0.01 ? '<1' : String(Math.round(share * 100)));
