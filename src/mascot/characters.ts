/**
 * Cep Defteri'nin maskotları: on özgün hayvan karakter ve gizli kodla açılan iki karakter
 * (Hamamcan, iç anahtarı 'karafatma'; Dora, küçük kâşif).
 * Her biri 24×24 piksellik bir gövde çizimi, yüz ve aksesuarlar için bağlantı noktaları (anchors),
 * renk teması ve kişilik bilgisinden oluşur. Bu dosya saftır (tarayıcıya dokunmaz):
 * uygulama, Android simge üretici ve testler aynı tanımı kullanır.
 */

export type PublicMascotKey = 'fistik' | 'bilge' | 'ceviz' | 'diken' | 'karamel' | 'pamuk' | 'kartopu' | 'bambu' | 'tarcin' | 'tospik';
/** Gizli maskotlar: seçicide yalnız Ayarlar'daki gizli kod girildikten sonra görünür (bkz. secret.ts). */
export type SecretMascotKey = 'karafatma' | 'dora';
export type MascotKey = PublicMascotKey | SecretMascotKey;
/**
 * Herkese açık maskotlar. Seçici ve misafir sahneleri bu listeyle çalışır.
 * Gizli maskotlar burada yoktur: seçicide kodla açılınca görünür, misafir olarak uğramazlar.
 */
export const MASCOT_KEYS: PublicMascotKey[] = ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk', 'kartopu', 'bambu', 'tarcin', 'tospik'];
export const SECRET_KEYS: SecretMascotKey[] = ['karafatma', 'dora'];
export const ALL_MASCOT_KEYS: MascotKey[] = [...MASCOT_KEYS, ...SECRET_KEYS];
/**
 * Android'de simgesi ve ana ekran aracı olan maskotlar (gizliler dahil), bu sırayla: AppIconPlugin.KEYS,
 * CepWidgetProvider dizileri ve manifest'teki ".Icon_<anahtar>" takma adları aynı sırayı izler.
 * Sıra sabittir: yeni maskotlar yalnız SONA eklenir (eski dizinler ve takma adlar değişmesin).
 */
export const ANDROID_KEYS: MascotKey[] = ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk', 'karafatma', 'dora', 'kartopu', 'bambu', 'tarcin', 'tospik'];
export const isSecretMascot = (k: string | null | undefined): k is SecretMascotKey => (SECRET_KEYS as string[]).includes(k ?? '');
export const DEFAULT_MASCOT: PublicMascotKey = 'fistik';

export type Lang = 'tr' | 'en';
export type L10n = Record<Lang, string>;

/** Piksel ızgarası: [y][x] = renk ya da null */
export type Grid = (string | null)[][];
export const S = 24;
export const INK = '#2A1E1A';
const W = '#FFFFFF';

export interface Anchors {
  /** Sol gözün sol üst pikseli; gözler 2×2 */
  eye: [number, number];
  /** Gözler arası mesafe (sol gözden sağ göze) */
  eyeGap: number;
  /** Baykuş: gözler beyaz disk içinde, bebek 2×2 */
  owlEyes?: boolean;
  /** Gözün çevresinde kapak çizerken kullanılan ton */
  lid: string;
  /** Başın üstü: şapkanın oturacağı satır ve ortası, genişlik */
  head: { x: number; y: number; w: number };
  /** Boyun: atkı/papyon satırı */
  neck: { x: number; y: number; w: number };
  /** Eşya tutma noktaları (sol/sağ), gövdenin yanında */
  hold: { l: [number, number]; r: [number, number] };
  /** Yanak pembeleri */
  blush: [number, number][];
  /** Sevinçte dil/ağız pikselleri (isteğe bağlı) */
  smile?: [number, number][];
  /**
   * Uzun kulaklar (tavşan): şapkanın üstünden yeniden çizilen gövde bölgeleri [x0, y0, x1, y1) — kulaklar şapkayı
   * deliyormuş gibi önde kalır. Yalnız şapka satırının (head.y − 1) üstü çizilir; şapkanın kenarı kulak dibini örter.
   */
  ears?: [number, number, number, number][];
}

export interface Palette {
  /** Vurgu (düğme, seçili öğe); beyaz yazıyla ≥ 4.5 kontrast */
  accent: string;
  soft: string;
  line: string;
  /** Kâğıt zemin tonu */
  paper: string;
  /** Koyu temada vurgu (koyu yazıyla ≥ 4.5) */
  darkAccent: string;
  darkSoft: string;
  darkLine: string;
  /** Simge zemini */
  iconBg: string;
}

export interface Character {
  key: MascotKey;
  name: L10n;
  species: L10n;
  /** Seçim ekranında kendini tanıtma cümlesi */
  intro: L10n;
  traits: L10n;
  palette: Palette;
  /** Patilerin/kanatların rengi (kaldırılmış patiler çizilirken) */
  fur: string;
  /** Espri olasılığı (0–1): kişiliğe göre */
  quipChance: number;
  /** Sürpriz havuzunda daha sık görülen imza hareketleri */
  signature: string[];
  anchors: Anchors;
  /**
   * Izgara çözünürlüğü: 1 = 24×24 (varsayılan), 2 = 48×48 (her hücre yarım tuval birimi; daha ayrıntılı çizim).
   * Bağlantı noktaları (anchors) her zaman 24'lük birimdedir; aksesuarlar aynı yere oturur.
   */
  res?: 1 | 2;
  /**
   * Ayrıntılı yüz (res 2): göz akı ve kontur gövdede çizilir; bebekler, kapaklar ve ağız duyguya göre render.ts'te.
   * Koordinatlar gövde ızgarasında (48'lik).
   */
  hiFace?: { eyes: [number, number][]; rx: number; ry: number; lid: string; mouth: [number, number]; iris?: string };
  /**
   * Ayrıntılı gövdede (res 2) kaldırılmış kollar: omuz noktası (48'lik ızgara, sol kol), kol rengi, kalınlık ve uç
   * (el) rengi. Yoksa ince, eklemli böcek bacağı çizilir (Hamamcan).
   */
  hiArm?: { shoulder: [number, number]; color: string; width: number; hand: string; cuff?: string };
  /** Gövde (göz/ifade hariç) */
  body: () => Grid;
}

// ── Izgara yardımcıları ───────────────────────────────
export const grid = (n = S): Grid => Array.from({ length: n }, () => Array<string | null>(n).fill(null));
const inEll = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
function ell(g: Grid, cx: number, cy: number, rx: number, ry: number, c: string) {
  const n = g.length;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inEll(x, y, cx, cy, rx, ry)) g[y][x] = c;
}
function rect(g: Grid, x: number, y: number, w: number, h: number, c: string) {
  const n = g.length;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < n && j < n) g[j][i] = c;
}
function px(g: Grid, pts: [number, number][], c: string) {
  const n = g.length;
  for (const [x, y] of pts) if (x >= 0 && y >= 0 && x < n && y < n) g[y][x] = c;
}
function disk(g: Grid, cx: number, cy: number, r: number, c: string) {
  ell(g, cx, cy, r, r, c);
}
function ring(g: Grid, cx: number, cy: number, R: number, r: number, c: string) {
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g.length; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= R && d >= r) g[y][x] = c;
    }
}
/** Siluetin dışına 1 px kontur. */
function outline(g: Grid): Grid {
  const out = g.map((r) => r.slice());
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g.length; x++) {
      if (g[y][x]) continue;
      if (([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([dx, dy]) => g[y + dy]?.[x + dx])) out[y][x] = INK;
    }
  return out;
}
/** Bir rengin sağ/alt kenarını koyulaştırır (hacim). */
function shadeEdge(g: Grid, color: string, dark: string): Grid {
  const out = g.map((r) => r.slice());
  for (let y = 0; y < g.length - 1; y++) for (let x = 0; x < g.length; x++) if (g[y][x] === color && (g[y + 1][x] !== color || g[y][x + 1] !== color)) out[y][x] = dark;
  return out;
}

/** Bresenham çizgisi; `t` kalınlık (sağa doğru ek sütunlar). */
function line(g: Grid, x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
  const pts: [number, number][] = [];
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    for (let k = 0; k < t; k++) pts.push([x + k, y]);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  px(g, pts, c);
}
/** İkinci derece Bézier eğrisi (ince anten gibi). */
function curve(g: Grid, p0: [number, number], p1: [number, number], p2: [number, number], c: string) {
  let prev: [number, number] | null = null;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, u = 1 - t;
    const p: [number, number] = [Math.round(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0]), Math.round(u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1])];
    if (prev) line(g, prev[0], prev[1], p[0], p[1], c);
    prev = p;
  }
}
/** Elips içinde yalnız `from` renkli pikselleri `to` yapar (parlaklık/gölge). */
function tint(g: Grid, cx: number, cy: number, rx: number, ry: number, from: string, to: string) {
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g.length; x++) if (g[y][x] === from && inEll(x, y, cx, cy, rx, ry)) g[y][x] = to;
}
const mirror = (pts: [number, number][], n: number): [number, number][] => pts.map(([x, y]) => [n - 1 - x, y]);

// ── Karakterler ───────────────────────────────────────
export const CHARACTERS: Record<MascotKey, Character> = {
  fistik: {
    key: 'fistik',
    fur: '#E9893C',
    name: { tr: 'Fıstık', en: 'Peanut' },
    species: { tr: 'Sokak kedisi', en: 'Street cat' },
    intro: { tr: 'Selam! Ben Fıstık. Kahve paramı da ben tutarım, seninkini de.', en: "Hi! I'm Peanut. I keep track of my coffee money, and yours too." },
    traits: { tr: 'Şakacı, biraz ukala ama kalbi altın. Kısa ve esprili konuşur.', en: 'Playful, a little cheeky, heart of gold. Short and witty.' },
    palette: { accent: '#AE4716', soft: '#F8DCC8', line: '#E9AE8C', paper: '#F6EEE6', darkAccent: '#F0874F', darkSoft: '#4A2A1C', darkLine: '#7E4430', iconBg: '#F8DCC8' },
    quipChance: 0.4,
    signature: ['tailwag', 'stretch', 'hop'],
    anchors: { eye: [8, 9], eyeGap: 7, lid: '#C46A26', head: { x: 12, y: 4, w: 10 }, neck: { x: 12, y: 15, w: 11 }, hold: { l: [2, 15], r: [20, 16] }, blush: [[7, 12], [16, 12]] },
    body() {
      let g = grid();
      const O = '#E9893C', D = '#C46A26', C = '#FFF0DA', P = '#F2A3A3';
      px(g, [[19, 15], [20, 14], [21, 13], [21, 12], [21, 11], [20, 10], [20, 15], [21, 14], [22, 13], [22, 12], [22, 11]], O); // kuyruk
      ell(g, 12, 17.5, 7.5, 5, O);
      ell(g, 12, 10, 8, 6.2, O);
      for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) px(g, [[5 + i, 2 + r], [18 - i, 2 + r]], O); // kulaklar
      g = outline(g);
      px(g, [[6, 5], [6, 6], [7, 6], [17, 5], [17, 6], [16, 6]], P);
      px(g, [[11, 5], [11, 6], [13, 5], [13, 6], [12, 5]], D);
      ell(g, 12, 12.6, 3.4, 2, C);
      ell(g, 12, 18.5, 3.5, 3.2, C);
      px(g, [[11, 12], [12, 12]], P);
      px(g, [[10, 13], [13, 13]], INK);
      rect(g, 7, 21, 3, 1, C);
      rect(g, 14, 21, 3, 1, C);
      px(g, [[3, 12], [4, 12], [3, 14], [4, 13], [19, 12], [20, 12], [19, 13], [20, 14]], INK);
      return shadeEdge(g, O, D);
    },
  },
  bilge: {
    key: 'bilge',
    fur: '#3E4A8C',
    name: { tr: 'Bilge', en: 'Sage' },
    species: { tr: 'Baykuş', en: 'Owl' },
    intro: { tr: 'Merhaba, ben Bilge. Rakamlar konuşur, ben de onları dinlerim.', en: "Hello, I'm Sage. Numbers talk, and I listen." },
    traits: { tr: 'Sakin, meraklı, rakamları sever. Az konuşur, çok ipucu verir.', en: 'Calm, curious, loves numbers. Speaks little, tips a lot.' },
    palette: { accent: '#4351A3', soft: '#DEE2F6', line: '#AEB6E4', paper: '#F0F0F2', darkAccent: '#8E9BEA', darkSoft: '#262B4A', darkLine: '#3E4677', iconBg: '#DEE2F6' },
    quipChance: 0.18,
    signature: ['glasses', 'tilt', 'lookaround'],
    anchors: { eye: [7, 9], eyeGap: 7, owlEyes: true, lid: '#5867B5', head: { x: 12, y: 5, w: 11 }, neck: { x: 12, y: 14, w: 11 }, hold: { l: [1, 15], r: [21, 15] }, blush: [[6, 13], [17, 13]] },
    body() {
      let g = grid();
      const B = '#5867B5', D = '#3E4A8C', C = '#F5E9CF', Y = '#E6B23C';
      ell(g, 12, 13.5, 8.2, 9, B);
      px(g, [[5, 4], [6, 4], [6, 5], [17, 4], [18, 4], [17, 5]], B);
      g = outline(g);
      ell(g, 4.6, 15, 1.8, 4.5, D);
      ell(g, 19.4, 15, 1.8, 4.5, D);
      ell(g, 12, 17, 4.8, 4.6, C);
      px(g, [[10, 15], [11, 16], [12, 15], [13, 16], [14, 15], [10, 18], [11, 19], [12, 18], [13, 19], [14, 18]], '#D9C8A3');
      ell(g, 8.5, 10, 3.2, 3.2, W);
      ell(g, 15.5, 10, 3.2, 3.2, W);
      ring(g, 8.5, 10, 3.6, 3.15, INK);
      ring(g, 15.5, 10, 3.6, 3.15, INK);
      px(g, [[11, 12], [12, 12], [11, 13], [12, 13]], Y);
      px(g, [[11, 14]], '#B5862A');
      px(g, [[8, 22], [9, 22], [10, 22], [13, 22], [14, 22], [15, 22]], Y);
      return g;
    },
  },
  ceviz: {
    key: 'ceviz',
    fur: '#A8683A',
    name: { tr: 'Ceviz', en: 'Walnut' },
    species: { tr: 'Sincap', en: 'Squirrel' },
    intro: { tr: 'Ben Ceviz! Her kuruşu bir ceviz gibi saklarım. Kış gelir, biliyorsun.', en: "I'm Walnut! I stash every coin like a nut. Winter's coming, you know." },
    traits: { tr: 'Tutumlu, hareketli, sabırlı. Birikim hedeflerine bayılır.', en: 'Thrifty, lively, patient. Loves savings goals.' },
    palette: { accent: '#7A5418', soft: '#F1E2C6', line: '#D8BB86', paper: '#F5EFE4', darkAccent: '#E0B060', darkSoft: '#3D2E16', darkLine: '#6A5226', iconBg: '#F1E2C6' },
    quipChance: 0.3,
    signature: ['stash', 'hop', 'lookaround'],
    anchors: { eye: [7, 8], eyeGap: 6, lid: '#A8683A', head: { x: 10, y: 4, w: 9 }, neck: { x: 11, y: 14, w: 9 }, hold: { l: [2, 15], r: [10, 15] }, blush: [[6, 11], [15, 11]] },
    body() {
      let g = grid();
      const B = '#A8683A', D = '#7E4A26', C = '#F6E3C8', T = '#C27F48', N = '#8A5A2B';
      ell(g, 18.5, 10, 4.5, 7.5, T);
      ell(g, 11, 17.5, 6.5, 5, B);
      ell(g, 10.5, 9.5, 6.5, 5.5, B);
      px(g, [[5, 3], [5, 4], [6, 4], [6, 5], [5, 5], [15, 3], [15, 4], [14, 4], [14, 5], [15, 5]], B);
      px(g, [[5, 2], [15, 2]], D);
      g = outline(g);
      px(g, [[18, 5], [19, 7], [17, 9], [20, 11], [18, 13], [19, 15]], '#D9995F');
      ell(g, 10.5, 12, 3.2, 1.8, C);
      ell(g, 11, 18.5, 3.3, 3, C);
      px(g, [[10, 11], [11, 11]], INK);
      ell(g, 11, 16, 2.2, 1.8, N);
      px(g, [[10, 15], [12, 16]], '#B98450');
      rect(g, 8, 16, 1, 1, B);
      rect(g, 13, 16, 1, 1, B);
      return shadeEdge(g, B, D);
    },
  },
  diken: {
    key: 'diken',
    fur: '#F2DCC0',
    name: { tr: 'Diken', en: 'Spike' },
    species: { tr: 'Kirpi', en: 'Hedgehog' },
    intro: { tr: 'Diken ben. Gereksizse alma, gerekliyse yaz. Bu kadar.', en: "Spike here. If you don't need it, skip it. If you buy it, log it. That's it." },
    traits: { tr: 'Sakin, minimalist, kuru mizahlı. Asla telaşlanmaz.', en: 'Calm, minimalist, dry humor. Never in a hurry.' },
    palette: { accent: '#56661B', soft: '#E4EBCB', line: '#BFCB8F', paper: '#F0F0E6', darkAccent: '#B5C95E', darkSoft: '#2F361A', darkLine: '#4E5A27', iconBg: '#E4EBCB' },
    quipChance: 0.25,
    signature: ['curl', 'leaf', 'lookaround'],
    anchors: { eye: [8, 13], eyeGap: 7, lid: '#8C6A4F', head: { x: 12, y: 4, w: 12 }, neck: { x: 12, y: 19, w: 11 }, hold: { l: [0, 15], r: [21, 15] }, blush: [[7, 16], [16, 16]] },
    body() {
      let g = grid();
      const Sp = '#8C6A4F', SD = '#5E4636', F = '#F2DCC0', Lf = '#5BAA5E';
      ell(g, 12, 13, 9.5, 8, Sp);
      for (let i = 0; i < 9; i++) {
        const x = 4 + i * 2;
        px(g, [[x, 5 - (i % 2)], [x, 6 - (i % 2)]], Sp);
      }
      px(g, [[2, 10], [2, 13], [21, 10], [21, 13]], Sp);
      g = outline(g);
      for (let y = 6; y < 13; y += 2) for (let x = 4 + (y % 4); x < 21; x += 4) px(g, [[x, y]], SD);
      ell(g, 12, 15.5, 6.5, 5.2, F);
      px(g, [[11, 16], [12, 16]], INK);
      px(g, [[11, 17], [12, 17]], '#C98F7A');
      px(g, [[7, 21], [8, 21], [15, 21], [16, 21]], SD);
      px(g, [[15, 3], [16, 3], [16, 2], [17, 2], [14, 4], [15, 4], [16, 4]], Lf);
      px(g, [[14, 5]], '#3E7F43');
      return g;
    },
  },
  karamel: {
    key: 'karamel',
    fur: '#E2A75A',
    name: { tr: 'Karamel', en: 'Caramel' },
    species: { tr: 'Sokak köpeği', en: 'Street dog' },
    intro: { tr: 'Hav! Ben Karamel. Hesabı bölüşürüz, borcu unutmayız, söz!', en: "Woof! I'm Caramel. We split the bill and never forget who owes what. Promise!" },
    traits: { tr: 'Neşeli, sadık, herkesle arkadaş. Bölüşmeyi ve arkadaş hesaplarını sever.', en: 'Cheerful, loyal, friends with everyone. Loves splitting bills.' },
    palette: { accent: '#1F5F96', soft: '#D7E6F3', line: '#A5C4E2', paper: '#EEF1F3', darkAccent: '#79B4E6', darkSoft: '#1C2E40', darkLine: '#30506F', iconBg: '#D7E6F3' },
    quipChance: 0.38,
    signature: ['tailwag', 'earflap', 'hop'],
    anchors: { eye: [8, 8], eyeGap: 7, lid: '#B97C37', head: { x: 12, y: 3, w: 10 }, neck: { x: 12, y: 15, w: 11 }, hold: { l: [2, 16], r: [20, 17] }, blush: [[6, 11], [17, 11]], smile: [[12, 14], [13, 14]] },
    body() {
      let g = grid();
      const Y = '#E2A75A', D = '#B97C37', C = '#FBEBD0', E = '#8A5626', BL = '#2F6FAE';
      px(g, [[19, 16], [20, 15], [21, 14], [21, 13], [20, 16]], Y);
      ell(g, 12, 17.5, 7, 5, Y);
      ell(g, 12, 9.5, 7, 6, Y);
      ell(g, 4.8, 9.5, 2.2, 4.2, E);
      ell(g, 19.2, 9.5, 2.2, 4.2, E);
      g = outline(g);
      ell(g, 12, 12.5, 3.6, 2.4, C);
      ell(g, 12, 19, 3.5, 2.8, C);
      px(g, [[11, 11], [12, 11], [11, 12], [12, 12]], INK);
      px(g, [[11, 11]], '#5A4A44');
      rect(g, 6, 15, 12, 1, BL);
      px(g, [[9, 16], [10, 16], [11, 16], [12, 16], [13, 16], [14, 16], [10, 17], [11, 17], [12, 17], [13, 17], [11, 18], [12, 18]], BL);
      px(g, [[8, 15], [12, 16], [15, 15]], '#9CC3E8');
      rect(g, 7, 21, 3, 1, C);
      rect(g, 14, 21, 3, 1, C);
      return shadeEdge(g, Y, D);
    },
  },
  pamuk: {
    key: 'pamuk',
    fur: '#F5BCD0',
    name: { tr: 'Pamuk', en: 'Cotton' },
    species: { tr: 'Tavşan', en: 'Bunny' },
    intro: { tr: 'Selam tatlım, ben Pamuk! Kendine küçük bir kahve ısmarlamak serbest, yeter ki deftere yazalım.', en: "Hi sweetie, I'm Cotton! Treating yourself to a little coffee is allowed, as long as we write it down." },
    traits: { tr: 'Tatlı, şefkatli, biraz dramatik. Küçük ödülleri ve kendine bakmayı sever, seni hep gaza getirir.', en: 'Sweet, caring, a little dramatic. Loves self-care and little treats, always cheering you on.' },
    palette: { accent: '#B8366A', soft: '#FADCE7', line: '#EDB3C9', paper: '#F8EFF2', darkAccent: '#F28DB4', darkSoft: '#4A2234', darkLine: '#7A3A57', iconBg: '#FADCE7' },
    quipChance: 0.36,
    signature: ['bowfix', 'hop', 'nibble'],
    anchors: {
      eye: [8, 10],
      eyeGap: 6,
      lid: '#E393B1',
      head: { x: 12, y: 7, w: 8 },
      neck: { x: 12, y: 15, w: 10 },
      hold: { l: [3, 16], r: [19, 16] },
      blush: [[6, 12], [17, 12]],
      ears: [[3, 0, 11, 6], [15, 0, 22, 6]],
    },
    body() {
      let g = grid();
      const B = '#F7C9D9', D = '#E8A3BE', C = '#FFF3F7', E = '#F08AAE', RB = '#E0457B', RD = '#A92A5A', RH = '#FF9EC4';
      disk(g, 19.2, 19.2, 2.2, C); // ponpon kuyruk
      ell(g, 12, 18.2, 6.6, 4.1, B);
      ell(g, 12, 11.2, 7.6, 5.3, B);
      // Kulaklar: uzun, hafif dışa açık
      const earL: [number, number][] = [[6, 0], [7, 0], [5, 1], [6, 1], [7, 1], [8, 1], [5, 2], [6, 2], [7, 2], [8, 2], [5, 3], [6, 3], [7, 3], [8, 3], [6, 4], [7, 4], [8, 4], [9, 4], [6, 5], [7, 5], [8, 5], [9, 5], [7, 6], [8, 6], [9, 6]];
      px(g, earL, B);
      px(g, earL.map(([x, y]): [number, number] => [23 - x, y]), B);
      // Kurdele (sağ kulakta): iki üçgen ilmek + düğüm; dışa taşan kısmı outline ile konturlanır
      const bow: [number, number][] = [[14, 3], [15, 3], [19, 3], [20, 3], [14, 4], [15, 4], [16, 4], [17, 4], [18, 4], [19, 4], [20, 4], [14, 5], [15, 5], [19, 5], [20, 5]];
      px(g, bow, RB);
      g = outline(g);
      g = shadeEdge(g, B, D);
      px(g, [[6, 1], [6, 2], [7, 3], [7, 4], [8, 5]], E);
      px(g, [[17, 1], [17, 2], [16, 3], [16, 4], [15, 5]], E);
      // kurdele: ilmeklerin iç kenarı koyu, sol üstleri parlak; düğüm ve iki kısa kuyruk
      px(g, bow, RB);
      px(g, [[14, 3], [19, 3]], RH);
      px(g, [[16, 4], [18, 4], [15, 5], [20, 5]], RD);
      px(g, [[17, 4]], '#C7356B');
      px(g, [[16, 5], [18, 5]], RD);
      px(g, [[16, 6], [18, 6]], RB);
      px(g, [[10, 12], [13, 12], [11, 13], [12, 13]], '#FCE3EC');
      ell(g, 12, 18.9, 3.4, 2.6, C);
      px(g, [[11, 12], [12, 12]], E);
      px(g, [[10, 13], [13, 13], [11, 14], [12, 14]], INK);
      rect(g, 6, 21, 4, 1, C);
      rect(g, 14, 21, 4, 1, C);
      return g;
    },
  },
  karafatma: {
    key: 'karafatma',
    fur: '#5A2C12',
    name: { tr: 'Hamamcan', en: 'Hamamcan' },
    species: { tr: 'Hamam böceği', en: 'Cockroach' },
    intro: {
      tr: 'Ben Hamamcan. Terlikten kaçtım, enflasyondan kaçamadım lan. Ağzım bozuk ama defterim tertemiz.',
      en: "I'm Hamamcan. Dodged the slipper, couldn't dodge inflation, damn it. Filthy mouth, spotless books.",
    },
    traits: {
      tr: 'Pişkin, küfürbaz, her şeye rağmen hayatta kalır. Çayı, cipsi ve maçı sever. Sana değil, fiyatlara söver.',
      en: 'Cheeky, foul-mouthed, survives anything. Loves tea, chips and the match. Swears at prices, never at you.',
    },
    palette: { accent: '#8C4A1C', soft: '#F3DFCB', line: '#DDB48F', paper: '#F5EEE6', darkAccent: '#E39A5E', darkSoft: '#43281A', darkLine: '#74472C', iconBg: '#F3DFCB' },
    quipChance: 0.45,
    signature: ['tea', 'antenna', 'scuttle'],
    res: 2,
    hiFace: { eyes: [[17.5, 18], [30.5, 18]], rx: 4.4, ry: 5, lid: '#A65A28', mouth: [24, 25] },
    anchors: {
      eye: [8, 8],
      eyeGap: 6,
      lid: '#A65A28',
      head: { x: 12, y: 4, w: 12 },
      neck: { x: 12, y: 14, w: 12 },
      hold: { l: [3, 17], r: [20, 17] },
      blush: [[7, 12], [16, 12]],
      // Antenler şapkanın önünde kalır (24'lük birim)
      ears: [[0, 0, 11, 4], [13, 0, 24, 4]],
    },
    body() {
      const N = 48;
      let g = grid(N);
      const HD = '#A65A28', HL = '#CC8448', HS = '#7E3F1A';
      const PR = '#6E3415', PL = '#9A5428';
      const AB = '#8E4A20', BL = '#DCA466', BS = '#B0703A', BD = '#C48A50';
      const WG = '#7A3A16', WL = '#A8622F', WH = '#D49A64';
      const LG = '#3A1A0A', LS = '#8A5230';
      // Kanatlar: gövdenin arkasında, yanlardan taşan uzun parlak kabuk
      ell(g, 13.5, 36, 4.6, 11.5, WG);
      ell(g, 34.5, 36, 4.6, 11.5, WG);
      // Karın (gövde)
      ell(g, 24, 37.5, 9.8, 9.5, AB);
      // Bacaklar (kontur alsın diye konturdan önce): ön çift kol gibi, orta ve arka çift dışa açık
      const legs: [number, number, number, number][] = [
        [11, 30, 3, 33], [3, 33, 2, 39], // ön: omuz → dirsek → el
        [13, 40, 4, 42], [4, 42, 1, 47], // orta
        [18, 44, 15, 47], // arka: ayak
      ];
      for (const [a, b, c2, d] of legs) {
        line(g, a, b, c2, d, LG, 2);
        line(g, N - 1 - a - 1, b, N - 1 - c2 - 1, d, LG, 2);
      }
      // Pronotum: başın altında omuz kalkanı
      ell(g, 24, 29, 13, 4.2, PR);
      // Baş
      ell(g, 24, 17.5, 12.5, 10.5, HD);
      g = outline(g);
      // Kabuk parlaklığı ve gölgesi
      tint(g, 19, 11, 6, 3.2, HD, HL);
      tint(g, 24, 27, 9, 2.2, HD, HS);
      tint(g, 24, 28, 9, 1.6, PR, PL);
      tint(g, 11, 31, 2.2, 7, WG, WL);
      tint(g, 37, 31, 2.2, 7, WG, WL);
      px(g, [[10, 29], [10, 30], [11, 32], [37, 29], [37, 30], [36, 32]], WH);
      // Karın boğumları: açık renk, yatay çizgili, kenarları koyu
      ell(g, 24, 38.5, 6.6, 7.4, BL);
      for (const y of [33, 36, 39, 42, 45]) for (let x = 0; x < N; x++) if (g[y][x] === BL) g[y][x] = BS;
      tint(g, 24, 38.5, 6.6, 7.4, BL, BL);
      for (let y = 32; y < 47; y++) for (const x of [17, 18, 29, 30]) if (g[y][x] === BL) g[y][x] = BD;
      // Bacak dikenleri
      const spikes: [number, number][] = [[6, 31], [1, 36], [8, 41], [0, 44], [16, 46]];
      px(g, spikes, LS);
      px(g, mirror(spikes, N), LS);
      // Kocaman, beyazı belli gözler (akımın imzası); bebekler render.ts'te
      for (const cx of [17.5, 30.5]) {
        ell(g, cx, 18, 5.4, 6, INK);
        ell(g, cx, 18, 4.4, 5, W);
      }
      // Kalın, çatık kaşlar
      line(g, 12, 10, 20, 12, INK, 1);
      line(g, 12, 11, 20, 13, INK, 1);
      line(g, 35, 10, 27, 12, INK, 1);
      line(g, 35, 11, 27, 13, INK, 1);
      // Pişkin sırıtış (sağ uç yukarı) ve iki ön diş
      line(g, 19, 25, 27, 25, INK);
      px(g, [[28, 24], [29, 23], [18, 24]], INK);
      rect(g, 22, 26, 4, 2, W);
      px(g, [[23, 27], [24, 27]], '#E4DACB');
      line(g, 22, 28, 25, 28, INK);
      px(g, [[21, 26], [21, 27], [26, 26], [26, 27]], INK);
      // Antenler: başın tepesinden uzun, dışa kıvrık (ince, konturdan sonra)
      curve(g, [20, 8], [12, -6], [1, 7], LG);
      curve(g, [27, 8], [35, -6], [46, 7], LG);
      return g;
    },
  },
  dora: {
    key: 'dora',
    fur: '#D9873F',
    name: { tr: 'Dora', en: 'Dora' },
    species: { tr: 'Küçük kâşif', en: 'Little explorer' },
    intro: {
      tr: '¡Hola! Ben Dora. Sırt çantam hazır, haritam elimde: birlikte paranın izini sürelim mi? ¡Vámonos!',
      en: "¡Hola! I'm Dora. Backpack ready, map in hand: shall we follow the money trail together? ¡Vámonos!",
    },
    traits: {
      tr: 'Meraklı, cesur, hiç yılmaz. Haritayı, sırt çantasını ve yeni maceraları sever. Her kaydı küçük bir keşif sayar.',
      en: 'Curious, brave, never gives up. Loves maps, her backpack and new adventures. Every entry is a little discovery.',
    },
    palette: { accent: '#B23C8C', soft: '#FBDDF0', line: '#EFB0D8', paper: '#FAF1EC', darkAccent: '#F08AC8', darkSoft: '#4A2240', darkLine: '#7A3A68', iconBg: '#FBDDF0' },
    quipChance: 0.4,
    signature: ['map', 'backpack', 'vamos'],
    res: 2,
    hiFace: { eyes: [[18.5, 18.5], [29.5, 18.5]], rx: 3.2, ry: 3.8, lid: '#C9752F', mouth: [24, 25], iris: '#6B3A1E' },
    hiArm: { shoulder: [14, 30], color: '#D9873F', width: 3, hand: '#D78540', cuff: '#F06CC0' },
    anchors: {
      eye: [9, 8],
      eyeGap: 5,
      lid: '#C9752F',
      head: { x: 12, y: 4, w: 14 },
      neck: { x: 12, y: 14, w: 10 },
      hold: { l: [4, 18], r: [19, 18] },
      blush: [[8, 12], [15, 12]],
    },
    body() {
      const N = 48;
      const g = grid(N);
      const HR = '#3A2014', HH = '#5E3823', HD = '#2A160C';
      const SK = '#D9873F', SS = '#BD6A2C', SL = '#E7A060', LG = '#D58340', HN = '#D78540';
      const PK = '#F06CC0', PS = '#CC4FA0', PL = '#F8A6DA';
      const PU = '#9C6AD6', PD = '#7446AE';
      const OR = '#F2642F', OS = '#C94A1E';
      const YS = '#F2DC2E', YD = '#C9B21E';
      const SO = '#F4A6C6', SG = '#DDD6D0';
      /** Parçalar ayrı katmanlarda çizilip konturlanır, sonra arkadan öne üst üste konur (iç çizgiler belli olsun). */
      const layer = (draw: (l: Grid) => void, ink = true) => {
        let l = grid(N);
        draw(l);
        if (ink) l = outline(l);
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (l[y][x]) g[y][x] = l[y][x];
      };
      const mir = (pts: [number, number][]) => mirror(pts, N);
      // Bacaklar, çoraplar, ayakkabılar (her bacak ayrı)
      for (const side of [0, 1]) {
        const X = (x: number) => (side ? N - 1 - x : x);
        layer((l) => {
          for (let y = 39; y < 43; y++) for (let x = 18; x < 22; x++) l[y][X(x)] = LG;
          // Ayakkabı: beyaz, pembe taban
          for (let y = 43; y < 47; y++) for (let x = 16; x < 23; x++) if (!(y === 43 && (x === 16 || x === 22))) l[y][X(x)] = W;
          for (let x = 16; x < 23; x++) l[46][X(x)] = SO;
          l[46][X(16)] = null;
          // Fırfırlı sarı çorap
          for (let y = 41; y < 43; y++) for (let x = 18; x < 22; x++) l[y][X(x)] = YS;
          for (let x = 17; x < 23; x++) l[41][X(x)] = YS;
        });
        px(g, [[19, 44], [20, 44], [20, 45], [21, 45]].map(([x, y]): [number, number] => [X(x), y]), SO);
        px(g, [[17, 45], [18, 45]].map(([x, y]): [number, number] => [X(x), y]), SG);
        px(g, [[17, 42], [19, 42], [21, 42]].map(([x, y]): [number, number] => [X(x), y]), YD);
      }
      // Turuncu şort
      layer((l) => {
        rect(l, 16, 35, 16, 5, OR);
        rect(l, 17, 40, 6, 1, OR);
        rect(l, 25, 40, 6, 1, OR);
      });
      px(g, [[23, 38], [24, 38], [23, 39], [24, 39], [24, 37]], INK);
      for (let x = 16; x < 32; x++) if (g[39][x] === OR) g[39][x] = OS;
      px(g, [[17, 40], [30, 40]], OS);
      // Pembe tişört (gövde)
      layer((l) => ell(l, 24, 32.2, 9.4, 5.6, PK));
      // Kollar (gövdenin önünde, yanlarda sarkar) ve eller; sol bilekte boncuklu bileklik
      for (const side of [0, 1]) {
        layer((l) => {
          line(l, 13, 30, 11, 37, SK, 3);
          disk(l, 12.4, 38.4, 1.9, HN);
          if (side) for (let y = 0; y < N; y++) l[y].reverse();
        });
      }
      px(g, [[11, 36], [13, 36]], '#2BA6C2');
      px(g, [[12, 36], [14, 36]], '#F2C230');
      px(g, [[11, 33], [11, 34], [12, 35]], SL);
      px(g, mir([[11, 33], [11, 34], [12, 35]]), SL);
      // Kısa kollu yen
      layer((l) => {
        ell(l, 15.8, 30.2, 3.4, 2.7, PK);
        ell(l, 32.2, 30.2, 3.4, 2.7, PK);
      });
      for (let y = 26; y < 39; y++) for (let x = 0; x < N; x++) if (g[y][x] === PK && g[y + 1]?.[x] === INK) g[y][x] = PS;
      px(g, [[15, 29], [16, 29], [18, 30]], PL);
      // Sırt çantasının mor askıları
      layer((l) => {
        line(l, 17, 28, 19, 35, PU, 2);
        line(l, 30, 28, 28, 35, PU, 2);
      }, false);
      px(g, [[18, 30], [18, 31], [29, 30], [29, 31]], PD);
      // Boyun
      layer((l) => rect(l, 21, 25, 6, 4, SK));
      px(g, [[22, 28], [23, 28], [24, 28], [25, 28]], SS);
      // Saç: kubbe + düz kesilmiş küt saç, uçları dışa kıvrık
      layer((l) => {
        ell(l, 24, 14.5, 15.2, 12.6, HR);
        rect(l, 9, 14, 30, 13, HR);
        px(l, [[8, 22], [8, 23], [8, 24], [8, 25], [8, 26], [7, 25], [7, 26]], HR);
        px(l, mir([[8, 22], [8, 23], [8, 24], [8, 25], [8, 26], [7, 25], [7, 26]]), HR);
        // tepede iki tel
        px(l, [[22, 2], [21, 1], [21, 0]], HR);
      });
      // Saç parlaklığı ve kat çizgileri
      curve(g, [12, 12], [13, 4], [21, 3], HH);
      curve(g, [15, 12], [17, 6], [22, 5], HH);
      curve(g, [27, 4], [33, 4], [35, 10], HH);
      line(g, 11, 15, 12, 23, HD);
      line(g, 36, 15, 35, 23, HD);
      // Yüz
      layer((l) => ell(l, 24, 19.2, 10.6, 9.4, SK));
      // Kâkül: alnı örten düz kesik, birkaç sivri uçla; altına ince kontur
      const fringe = (x: number) => ([15, 16, 22, 28, 29, 33].includes(x) ? 13 : 12);
      for (let x = 12; x < 37; x++) {
        const f = fringe(x);
        for (let y = 8; y <= f; y++) if (g[y][x] === SK || g[y][x] === INK) g[y][x] = HR;
        if (g[f + 1][x] === SK) g[f + 1][x] = INK;
      }
      // Yüzün kenarı hafif gölge, sol üstte ışık
      for (let y = 13; y < 28; y++)
        for (let x = 0; x < N; x++)
          if (g[y][x] === SK && (g[y][x + 1] === INK || g[y + 1]?.[x] === INK) && x > 24) g[y][x] = SS;
      px(g, [[15, 16], [15, 17], [16, 15]], SL);
      // Kocaman kahverengi gözler (akı burada; bebek ve kapaklar render.ts'te)
      for (const cx of [18.5, 29.5]) {
        ell(g, cx, 18.5, 4.2, 4.8, INK);
        ell(g, cx, 18.5, 3.2, 3.8, W);
      }
      // Küçük burun ve tatlı gülümseme
      px(g, [[24, 22], [25, 23]], SS);
      px(g, [[20, 25], [21, 26], [22, 26], [23, 26], [24, 26], [25, 26], [26, 26], [27, 25]], INK);
      return g;
    },
  },
  kartopu: {
    key: 'kartopu',
    fur: '#2E3442',
    name: { tr: 'Kartopu', en: 'Snowball' },
    species: { tr: 'Penguen', en: 'Penguin' },
    intro: { tr: 'İyi günler efendim, ben Kartopu. Kayıtlarınızı buz gibi bir düzenle tutarım. Arada kayarım, o ayrı.', en: "Good day, I'm Snowball. I keep your records in ice-cool order. I do slip now and then, but that's another matter." },
    traits: { tr: 'Kibar, biraz resmî, soğukkanlı ama sakar. Buzda kaymayı, balığı ve düzenli kaydı sever.', en: 'Polite, a bit formal, cool-headed but clumsy. Loves sliding on ice, fish and tidy records.' },
    palette: { accent: '#A8323C', soft: '#F6DDDF', line: '#E5AEB3', paper: '#F1F3F5', darkAccent: '#F08A92', darkSoft: '#43202A', darkLine: '#713843', iconBg: '#DCEBF5' },
    quipChance: 0.3,
    signature: ['slide', 'waddle', 'shiver'],
    anchors: { eye: [8, 9], eyeGap: 7, lid: '#3A4150', head: { x: 12, y: 3, w: 11 }, neck: { x: 12, y: 15, w: 12 }, hold: { l: [2, 16], r: [21, 16] }, blush: [[7, 12], [17, 12]] },
    body() {
      let g = grid();
      const K = '#2E3442', KD = '#20242F', KL = '#454D60', Wb = '#FFFFFF', WS = '#E3ECF4', O = '#F29A38', OD = '#C9701C', R = '#D6404A', RD = '#A82A34';
      ell(g, 12, 14.6, 8, 8.4, K);
      ell(g, 12, 8.8, 6.6, 5.8, K);
      ell(g, 3.6, 15.5, 1.7, 4.2, K); // kanatlar
      ell(g, 20.4, 15.5, 1.7, 4.2, K);
      g = outline(g);
      // beyaz yüz maskesi ve göbek
      ell(g, 9, 10, 3, 3.3, Wb);
      ell(g, 16, 10, 3, 3.3, Wb);
      ell(g, 12.5, 12.3, 4.2, 2.2, Wb);
      ell(g, 12, 18, 5.3, 4.8, Wb);
      px(g, [[15, 21], [16, 20], [16, 21], [17, 19]], WS);
      // gaga
      px(g, [[11, 12], [12, 12], [13, 12]], O);
      px(g, [[12, 13]], OD);
      // minik kırmızı atkı
      rect(g, 6, 15, 12, 1, R);
      px(g, [[15, 16], [16, 16], [15, 17], [16, 17]], R);
      px(g, [[7, 15], [11, 15], [16, 17]], RD);
      // kanat parlaklığı, başın tepesi
      px(g, [[3, 13], [3, 14], [20, 13]], KL);
      px(g, [[10, 3], [11, 3], [9, 4]], KL);
      // ayaklar
      rect(g, 7, 22, 4, 1, O);
      rect(g, 13, 22, 4, 1, O);
      px(g, [[8, 22], [14, 22]], OD);
      return shadeEdge(g, K, KD);
    },
  },
  bambu: {
    key: 'bambu',
    fur: '#2F2B30',
    name: { tr: 'Bambu', en: 'Bamboo' },
    species: { tr: 'Panda', en: 'Panda' },
    intro: { tr: 'Hıımm... merhaba, ben Bambu. Yavaş ye, yavaş harca, keyfini çıkar. Deftere de yazalım tabii.', en: "Hmm... hi, I'm Bamboo. Eat slowly, spend slowly, enjoy it. And write it down, of course." },
    traits: { tr: 'Rahat, tatlı uykucu, hiç acele etmez. Bambu çiğner, şekerleme yapar, telaşlıyı sakinleştirir.', en: 'Relaxed, sweetly sleepy, never in a rush. Chews bamboo, naps, calms you down.' },
    palette: { accent: '#3C7533', soft: '#DFEED8', line: '#AFD3A2', paper: '#F1F4EE', darkAccent: '#8ACB78', darkSoft: '#1F331C', darkLine: '#37552F', iconBg: '#DFEED8' },
    quipChance: 0.22,
    signature: ['bamboo', 'roll', 'yawn'],
    anchors: { eye: [8, 9], eyeGap: 7, lid: '#4A4450', head: { x: 12, y: 4, w: 12 }, neck: { x: 12, y: 15, w: 11 }, hold: { l: [2, 16], r: [20, 16] }, blush: [[6, 13], [18, 13]] },
    body() {
      let g = grid();
      const Wf = '#F7F4EE', WS = '#E4DED2', K = '#2F2B30', KL = '#4A4450', P = '#F2A3A3';
      disk(g, 5.5, 4.6, 2.4, K); // kulaklar
      disk(g, 18.5, 4.6, 2.4, K);
      ell(g, 12, 17.6, 7.4, 5, Wf);
      ell(g, 12, 10.2, 8, 6.2, Wf);
      ell(g, 5, 17, 2.1, 3, K); // kollar
      ell(g, 19, 17, 2.1, 3, K);
      ell(g, 8.3, 21.2, 2.4, 1.6, K); // bacaklar
      ell(g, 15.7, 21.2, 2.4, 1.6, K);
      g = outline(g);
      // göz lekeleri: aşağı-dışa eğik damla; gözler (mürekkep) üstünde seçilsin diye bir ton açık
      const EP = '#5E5764';
      ell(g, 8.7, 10.6, 2.6, 2.9, EP);
      ell(g, 16.3, 10.6, 2.6, 2.9, EP);
      px(g, [[6, 12], [7, 13], [17, 13], [18, 12]], EP);
      // burun ve ağız
      px(g, [[11, 13], [12, 13]], K);
      px(g, [[11, 14], [12, 14]], '#6B5F66');
      px(g, [[6, 4], [18, 4]], KL);
      px(g, [[5, 15], [18, 15]], KL);
      // göbek ve pati yastıkları
      tint(g, 12, 19, 4, 2.6, Wf, WS);
      px(g, [[8, 21], [15, 21]], P);
      return g;
    },
  },
  tarcin: {
    key: 'tarcin',
    fur: '#E27A3B',
    name: { tr: 'Tarçın', en: 'Cinnamon' },
    species: { tr: 'Tilki', en: 'Fox' },
    intro: { tr: 'Psst, ben Tarçın. İndirimi kokusundan bilirim ama listeye sadık kalırım. Akıllı alışveriş, akıllı defter.', en: "Psst, I'm Cinnamon. I can smell a discount, but I stick to the list. Smart shopping, smart books." },
    traits: { tr: 'Kurnaz, meraklı, fırsat avcısı. Fiyat karşılaştırır, göz kırparak taktik verir; dürtüsel alışverişe asla.', en: 'Clever, curious, a bargain hunter. Compares prices, winks a tip at you; never impulse buys.' },
    palette: { accent: '#1D6B6B', soft: '#D4ECE9', line: '#9ECECA', paper: '#EEF3F2', darkAccent: '#6CC3BC', darkSoft: '#173332', darkLine: '#2A5451', iconBg: '#D4ECE9' },
    quipChance: 0.34,
    signature: ['sniff', 'wink', 'tailwag'],
    anchors: { eye: [8, 9], eyeGap: 7, lid: '#B9592A', head: { x: 12, y: 4, w: 10 }, neck: { x: 12, y: 15, w: 11 }, hold: { l: [2, 16], r: [16, 16] }, blush: [[6, 12], [17, 12]] },
    body() {
      let g = grid();
      const O = '#E27A3B', OD = '#B9592A', C = '#FFF3E6', K = '#3A2A22', P = '#F2A3A3';
      ell(g, 19.6, 15.5, 3.4, 6, O); // kabarık kuyruk
      ell(g, 11.5, 17.6, 6.6, 5, O);
      ell(g, 12, 10.2, 7.6, 5.8, O);
      for (let r = 0; r < 6; r++) for (let i = 0; i <= r >> 1; i++) px(g, [[5 + i, 1 + r], [18 - i, 1 + r]], O); // sivri kulaklar
      px(g, [[6, 5], [6, 6], [17, 5], [17, 6], [7, 6], [16, 6]], O);
      g = outline(g);
      px(g, [[5, 1], [5, 2], [18, 1], [18, 2]], K); // kulak uçları
      px(g, [[6, 4], [6, 5], [17, 4], [17, 5]], P);
      // beyaz yanaklar ve ağız çevresi (tilki maskesi)
      ell(g, 8, 12.8, 3, 1.9, C);
      ell(g, 16, 12.8, 3, 1.9, C);
      ell(g, 12, 13.2, 2.4, 1.5, C);
      px(g, [[11, 12], [12, 12]], K); // burun
      px(g, [[11, 13]], '#C98F7A');
      // göğüs, kuyruk ucu, koyu çoraplar
      ell(g, 11.5, 18.6, 3.2, 3.2, C);
      tint(g, 20.5, 20.2, 2.6, 2.2, O, C);
      rect(g, 7, 21, 3, 1, K);
      rect(g, 13, 21, 3, 1, K);
      px(g, [[19, 11], [20, 12], [21, 14]], '#F2A15E');
      return shadeEdge(g, O, OD);
    },
  },
  tospik: {
    key: 'tospik',
    fur: '#7CC36A',
    name: { tr: 'Tospik', en: 'Shelly' },
    species: { tr: 'Kaplumbağa', en: 'Turtle' },
    intro: { tr: 'Merhaba evlat, ben Tospik. Yavaş giden yol alır. Küçük ama düzenli adımlar, zamanla kocaman bir birikim olur.', en: "Hello, dear, I'm Shelly. Slow and steady goes far. Small, regular steps grow into big savings over time." },
    traits: { tr: 'Çok sabırlı, uzun vadeci, sevecen. Acele etmez; kabuğuna çekilip düşünür, düzenli birikime inanır.', en: 'Very patient, long-term, warm. Never hurries; pulls into its shell to think, believes in steady saving.' },
    palette: { accent: '#6E4A9A', soft: '#E8DDF3', line: '#C8B3E2', paper: '#F3F0F5', darkAccent: '#B79AE6', darkSoft: '#2E2340', darkLine: '#4C3B69', iconBg: '#E3F1D9' },
    quipChance: 0.2,
    signature: ['shell', 'nod', 'lookaround'],
    anchors: { eye: [8, 8], eyeGap: 6, lid: '#5A9E4B', head: { x: 11.5, y: 3, w: 10 }, neck: { x: 12, y: 14, w: 12 }, hold: { l: [1, 16], r: [21, 16] }, blush: [[7, 11], [16, 11]], smile: [[11, 12], [12, 12]] },
    body() {
      let g = grid();
      const Gs = '#7CC36A', GD = '#5A9E4B', Sh = '#5E7E36', SL = '#8DAF4E', SR = '#C9A55A', Pl = '#F1E0A6', PD = '#D8C07C';
      ell(g, 12, 16.2, 10.2, 6.6, Sh); // kabuk (arkada, yanlardan taşar)
      ell(g, 3.2, 15.4, 1.7, 2.6, Gs); // kollar
      ell(g, 20.8, 15.4, 1.7, 2.6, Gs);
      ell(g, 7, 21.4, 2.3, 1.6, Gs); // bacaklar
      ell(g, 17, 21.4, 2.3, 1.6, Gs);
      ell(g, 11.5, 8.6, 6.2, 5.6, Gs); // baş
      g = outline(g);
      // kabuk deseni ve kenar
      for (const [x, y] of [[2, 13], [21, 13], [3, 18], [20, 18], [4, 11], [19, 11]] as [number, number][]) px(g, [[x, y], [x + 1, y]], SL);
      for (let x = 3; x < 21; x++) if (g[22]?.[x] === Sh) g[22][x] = SR;
      // karın kalkanı
      ell(g, 12, 17.6, 5.6, 4.6, Pl);
      for (const y of [16, 18, 20]) for (let x = 8; x < 17; x++) if (g[y][x] === Pl) g[y][x] = PD;
      px(g, [[12, 14], [12, 15], [12, 16], [12, 17], [12, 18], [12, 19], [12, 20]], PD);
      // baş parlaklığı, yanak
      px(g, [[8, 4], [9, 4], [7, 5]], '#A6DB93');
      px(g, [[3, 14], [20, 14]], '#A6DB93');
      return shadeEdge(g, Gs, GD);
    },
  },
};

export const characterOf = (k: string | null | undefined): Character => CHARACTERS[(k as MascotKey) in CHARACTERS ? (k as MascotKey) : DEFAULT_MASCOT];

const bodyCache = new Map<MascotKey, Grid>();
/** Gövde ızgarası (önbellekli), karakterin kendi çözünürlüğünde (24 ya da 48). */
export function bodyGrid(k: MascotKey): Grid {
  let g = bodyCache.get(k);
  if (!g) bodyCache.set(k, (g = CHARACTERS[k].body()));
  return g;
}

const unitCache = new Map<MascotKey, Grid>();
/**
 * 24×24 birim ızgarası: yüksek çözünürlüklü gövde 2×2 bloklarla küçültülür (blokta konturdan başka renk varsa o,
 * yoksa kontur). Kenar/silüet hesapları (patiler, takım elbise yakası) bununla yapılır.
 */
export function unitGrid(k: MascotKey): Grid {
  const res = CHARACTERS[k].res ?? 1;
  if (res === 1) return bodyGrid(k);
  let u = unitCache.get(k);
  if (u) return u;
  const g = bodyGrid(k);
  u = grid();
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let ink = false;
      for (let j = 0; j < res && !u[y][x]; j++)
        for (let i = 0; i < res; i++) {
          const c = g[y * res + j]?.[x * res + i];
          if (c === INK) ink = true;
          else if (c) {
            u[y][x] = c;
            break;
          }
        }
      if (!u[y][x] && ink) u[y][x] = INK;
    }
  unitCache.set(k, u);
  return u;
}
