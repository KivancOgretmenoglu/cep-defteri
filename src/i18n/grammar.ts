/** Küçük dil bilgisi yardımcıları (sözlüklerdeki işlev değerleri için). */

/** İngilizce çoğul: plural(1, 'day') → "1 day", plural(3, 'day') → "3 days". */
export const plural = (n: number | string, one: string, many = one + 's') => `${n} ${Number(n) === 1 ? one : many}`;

/** İngilizce sıra sayısı: 1 → "1st", 2 → "2nd", 11 → "11th", 23 → "23rd". */
export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** Ad listesi: ["Ali", "Can", "Zeynep"] → "Ali, Can ve Zeynep" (en: "Ali, Can and Zeynep"). */
export function joinNames(names: string[], lang: 'tr' | 'en' = 'tr'): string {
  if (names.length <= 1) return names[0] ?? '';
  const and = lang === 'en' ? 'and' : 've';
  return `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`;
}
