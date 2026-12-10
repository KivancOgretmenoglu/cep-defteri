/**
 * Android ve web simgelerini maskot tanımlarından (src/mascot/characters.ts) üretir.
 * Tarayıcı ya da ek paket gerekmez: pikseller elle çizilir, PNG node:zlib ile kodlanır.
 *
 *   npx tsx scripts/gen-android-icons.ts
 *
 * Ürettikleri (android/app/src/main/res altında):
 *   mipmap-<yoğunluk>/ic_launcher_<anahtar>.png, _round.png, _foreground.png   her maskot için (başlatıcı takma adları)
 *   mipmap-anydpi-v26/ic_launcher_<anahtar>.xml, _round.xml                   uyarlanabilir simge (zemin: palette.iconBg)
 *   values/ic_launcher_mascots.xml                                             zemin renkleri
 *   mipmap-<yoğunluk>/ic_launcher.png, _round.png, _foreground.png            varsayılan simge: Fıstık, kâğıt zemin
 *   drawable, drawable-port-…, drawable-land-… içinde splash.png               açılış ekranı: Fıstık
 *   drawable-nodpi/widget_mascot_<anahtar>.png, widget_preview.png             ana ekran aracı (simge, seçici önizlemesi)
 *   drawable-nodpi/widget_scene_<anahtar>_mini|strip|square|wide|tall.png      araç zemini: maskotun sahnesi
 *   drawable-nodpi/widget_anim_<anahtar>[_spy]_*.png, widget_bust_<anahtar>[_spy]*.png   maskot kareleri/pozları, büst (+ gizli ajan)
 *   drawable/widget_btn|btn_soft|chip|fab|frame_<anahtar>.xml, values(-night)/widget_mascot_colors.xml   düğmeler (ripple), çerçeve
 * ve public/icon-180.png, icon-192.png, icon-512.png, icon.svg (web/PWA simgesi: Fıstık).
 *
 * Maskot pikselleri keskin kalır (yumuşatma yok); yalnız zemin şekillerinin (daire, yuvarlak köşe) kenarı yumuşatılır.
 */
import { deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANDROID_KEYS, CHARACTERS, INK, bodyGrid, grid, type Grid, type MascotKey } from '../src/mascot/characters';
import { CW, OX, OY, OUTFITS, SPY_OVER, compose, outfitFor, wardrobeFor, type MascotLive, type R } from '../src/mascot/render';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RES = join(ROOT, 'android/app/src/main/res');
const PUBLIC = join(ROOT, 'public');
const PAPER = '#F4EFE6';
const DEFAULT_KEY: MascotKey = 'fistik';
const DENSITIES: [string, number][] = [
  ['mdpi', 1],
  ['hdpi', 1.5],
  ['xhdpi', 2],
  ['xxhdpi', 3],
  ['xxxhdpi', 4],
];

// ── Maskot ızgarası ───────────────────────────────────
/** Gövde + mutlu gözler: 2×2 mürekkep, sol üstte 1 px beyaz parıltı. Ayrıntılı (res 2) gövde, uygulamadaki yüzüyle çizilir. */
export function iconGrid(key: MascotKey): Grid {
  const res = CHARACTERS[key].res ?? 1;
  if (res > 1) {
    // Uygulamadaki sakin kareyi gövde ızgarasına (48'lik) dök: dikdörtgenler yarım birimlik hücrelere tam oturur.
    const g = grid(24 * res);
    for (const [x, y, w, h, c] of compose(key, 'calm', 'plain').figure)
      for (let j = Math.round((y - OY) * res); j < Math.round((y - OY + h) * res); j++)
        for (let i = Math.round((x - OX) * res); i < Math.round((x - OX + w) * res); i++) if (g[j]?.[i] !== undefined) g[j][i] = c;
    return g;
  }
  const g = bodyGrid(key).map((r) => r.slice());
  const { eye, eyeGap } = CHARACTERS[key].anchors;
  for (const ex of [eye[0], eye[0] + eyeGap]) {
    const ey = eye[1];
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (g[ey + dy]?.[ex + dx] !== undefined) g[ey + dy][ex + dx] = INK;
    if (g[ey]?.[ex] !== undefined) g[ey][ex] = '#FFFFFF';
  }
  return g;
}

interface Box {
  x0: number;
  y0: number;
  x1: number; // dahil değil
  y1: number;
}
function bbox(g: Grid): Box {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  g.forEach((row, y) =>
    row.forEach((c, x) => {
      if (!c) return;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + 1);
      y1 = Math.max(y1, y + 1);
    }),
  );
  return { x0, y0, x1, y1 };
}
/** İçeriğin, kutu merkezinden en uzak köşesinin uzaklığı (ızgara birimi). */
function contentRadius(g: Grid, b: Box): number {
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  let r = 0;
  g.forEach((row, y) =>
    row.forEach((c, x) => {
      if (!c) return;
      for (const [px, py] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) r = Math.max(r, Math.hypot(px - cx, py - cy));
    }),
  );
  return r;
}
/**
 * Hücre boyu (px): yarıçap ve kutu sınırına sığan en büyük değer; 2 ve üstü tam sayıya yuvarlanır (eşit pikseller).
 * Ayrıntılı (48'lik) ızgarada köşelere uzanan ince anten/bacak uçları yarıçapı şişirir; onlar için yarıçap payı biraz
 * geniş tutulur (uçlar simge maskesinde hafifçe kırpılabilir, gövde ve yüz büyük kalır).
 */
function fitCell(g: Grid, maxRadius: number, maxBox: number): number {
  const b = bbox(g);
  if (g.length > 24) maxRadius *= 1.22;
  const c = Math.min(maxRadius / contentRadius(g, b), maxBox / Math.max(b.x1 - b.x0, b.y1 - b.y0));
  return c >= 2 ? Math.floor(c) : c;
}

// ── Tuval ─────────────────────────────────────────────
type RGBA = [number, number, number, number];
const hex = (h: string, a = 255): RGBA => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a];

class Canvas {
  readonly px: Uint8ClampedArray;
  constructor(readonly w: number, readonly h: number, bg?: string) {
    this.px = new Uint8ClampedArray(w * h * 4);
    if (bg) this.rect(0, 0, w, h, bg);
  }
  /** Kaynak-üstü karışım; a: 0–1 kapsama. */
  blend(x: number, y: number, c: RGBA, a = 1) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    const sa = (c[3] / 255) * a;
    if (sa <= 0) return;
    const da = this.px[i + 3] / 255;
    const oa = sa + da * (1 - sa);
    for (let k = 0; k < 3; k++) this.px[i + k] = Math.round((c[k] * sa + this.px[i + k] * da * (1 - sa)) / oa);
    this.px[i + 3] = Math.round(oa * 255);
  }
  rect(x: number, y: number, w: number, h: number, color: string) {
    const c = hex(color);
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.blend(i, j, c);
  }
  /** Yumuşak kenarlı şekil: inside(x, y) alt piksel örneklemesiyle (4×4). */
  shape(inside: (x: number, y: number) => boolean, color: string, box = { x: 0, y: 0, w: this.w, h: this.h }) {
    const c = hex(color);
    const N = 4;
    for (let y = Math.floor(box.y); y < Math.ceil(box.y + box.h); y++)
      for (let x = Math.floor(box.x); x < Math.ceil(box.x + box.w); x++) {
        let n = 0;
        for (let sy = 0; sy < N; sy++) for (let sx = 0; sx < N; sx++) if (inside(x + (sx + 0.5) / N, y + (sy + 0.5) / N)) n++;
        if (n) this.blend(x, y, c, n / (N * N));
      }
  }
  circle(cx: number, cy: number, r: number, color: string) {
    this.shape((x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, color, { x: cx - r - 1, y: cy - r - 1, w: 2 * r + 2, h: 2 * r + 2 });
  }
  roundRect(x: number, y: number, w: number, h: number, r: number, color: string) {
    this.shape(
      (px, py) => {
        if (px < x || py < y || px > x + w || py > y + h) return false;
        const qx = Math.max(x + r - px, 0, px - (x + w - r));
        const qy = Math.max(y + r - py, 0, py - (y + h - r));
        return qx * qx + qy * qy <= r * r;
      },
      color,
      { x: x - 1, y: y - 1, w: w + 2, h: h + 2 },
    );
  }
  /** Izgarayı, içerik kutusunun merkezi (cx, cy)'ye gelecek şekilde keskin piksellerle çizer. */
  grid(g: Grid, cx: number, cy: number, cell: number) {
    const b = bbox(g);
    const ox = cx - ((b.x1 - b.x0) * cell) / 2;
    const oy = cy - ((b.y1 - b.y0) * cell) / 2;
    // Tam sayı hücrede de tam piksele otursun.
    const bx = cell >= 1 && Number.isInteger(cell) ? Math.round(ox) : ox;
    const by = cell >= 1 && Number.isInteger(cell) ? Math.round(oy) : oy;
    g.forEach((row, y) =>
      row.forEach((c, x) => {
        if (!c) return;
        const x0 = Math.round(bx + (x - b.x0) * cell), x1 = Math.round(bx + (x - b.x0 + 1) * cell);
        const y0 = Math.round(by + (y - b.y0) * cell), y1 = Math.round(by + (y - b.y0 + 1) * cell);
        this.rect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0), c);
      }),
    );
  }
  png(): Buffer {
    return encodePng(this.w, this.h, this.px);
  }
}

// ── PNG ───────────────────────────────────────────────
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w: number, h: number, rgba: Uint8ClampedArray): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filtre yok
    Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit derinliği
  ihdr[9] = 6; // RGBA
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ── Çıktılar ──────────────────────────────────────────
let written = 0;
function write(path: string, data: Buffer | string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  written++;
}

/** Eski tarz kare simge (48 dp): yuvarlak köşeli zemin + maskot. */
function legacySquare(key: MascotKey, bg: string, d: number): Buffer {
  const s = Math.round(48 * d);
  const c = new Canvas(s, s);
  const m = 1 * d;
  c.roundRect(m, m, s - 2 * m, s - 2 * m, 9 * d, bg);
  const g = iconGrid(key);
  c.grid(g, s / 2, s / 2, fitCell(g, 21 * d, 38 * d));
  return c.png();
}
/** Eski tarz yuvarlak simge (48 dp). */
function legacyRound(key: MascotKey, bg: string, d: number): Buffer {
  const s = Math.round(48 * d);
  const c = new Canvas(s, s);
  c.circle(s / 2, s / 2, s / 2 - d, bg);
  const g = iconGrid(key);
  c.grid(g, s / 2, s / 2, fitCell(g, 19 * d, 34 * d));
  return c.png();
}
/** Uyarlanabilir simge ön katmanı (108 dp, saydam). Güvenli bölge: merkezde 66 dp çaplı daire. */
function adaptiveForeground(key: MascotKey, d: number): Buffer {
  const s = Math.round(108 * d);
  const c = new Canvas(s, s);
  const g = iconGrid(key);
  c.grid(g, s / 2, s / 2, fitCell(g, 31 * d, 56 * d));
  return c.png();
}
function adaptiveXml(name: string, bgColorRes: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- scripts/gen-android-icons.ts tarafından üretildi; elle düzenleme. -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/${bgColorRes}"/>
    <foreground android:drawable="@mipmap/${name}_foreground"/>
</adaptive-icon>
`;
}

function launcherSet(name: string, key: MascotKey, bg: string, bgColorRes: string) {
  for (const [dn, d] of DENSITIES) {
    write(join(RES, `mipmap-${dn}/${name}.png`), legacySquare(key, bg, d));
    write(join(RES, `mipmap-${dn}/${name}_round.png`), legacyRound(key, bg, d));
    write(join(RES, `mipmap-${dn}/${name}_foreground.png`), adaptiveForeground(key, d));
  }
  write(join(RES, `mipmap-anydpi-v26/${name}.xml`), adaptiveXml(name, bgColorRes));
  write(join(RES, `mipmap-anydpi-v26/${name}_round.xml`), adaptiveXml(name, bgColorRes));
}

function splash(w: number, h: number): Buffer {
  const c = new Canvas(w, h, PAPER);
  const g = iconGrid(DEFAULT_KEY);
  c.grid(g, w / 2, h / 2, Math.max(2, Math.floor((Math.min(w, h) * 0.34) / 24)));
  return c.png();
}

function widgetMascot(key: MascotKey): Buffer {
  const c = new Canvas(208, 208);
  c.grid(iconGrid(key), 104, 104, 8 / (CHARACTERS[key].res ?? 1));
  return c.png();
}

/** Web simgesi (kare, kâğıt zemin). Maskeli (maskable) kullanıma uygun: maskot merkezdeki %80 dairenin içinde. */
function webIcon(s: number): Buffer {
  const c = new Canvas(s, s, PAPER);
  const g = iconGrid(DEFAULT_KEY);
  c.grid(g, s / 2, s / 2, fitCell(g, s * 0.36, s * 0.66));
  return c.png();
}
function webSvg(): string {
  const g = iconGrid(DEFAULT_KEY);
  const b = bbox(g);
  const S = 32;
  const ox = (S - (b.x1 - b.x0)) / 2 - b.x0, oy = (S - (b.y1 - b.y0)) / 2 - b.y0;
  const rects: string[] = [];
  g.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const col = row[x];
      let e = x + 1;
      while (e < row.length && row[e] === col) e++;
      if (col) rects.push(`<rect x="${x + ox}" y="${y + oy}" width="${e - x}" height="1" fill="${col}"/>`);
      x = e;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" shape-rendering="crispEdges"><rect width="${S}" height="${S}" rx="7" fill="${PAPER}"/>${rects.join('')}</svg>\n`;
}

// ── Ana ekran aracı: sahne zeminleri, maskot kareleri, düğme renkleri ───────────
/*
 * Araç "önce sahne" düzenindedir: maskotun sahnesi aracın tamamını kaplar (centerCrop, yuvarlak köşe kırpması
 * Android 12+'da clipToOutline ile), maskot ayrı ve büyük bir görsel olarak sahnenin zemin bandında durur; metin
 * yarı saydam bir panelde, düğmeler maskotun renginde.
 *   drawable-nodpi/widget_scene_<anahtar>_mini.png   küçük araç zemini (56×28 birim, 2:1)
 *   drawable-nodpi/widget_scene_<anahtar>_strip.png  geniş araç zemini (92×28 birim ≈ 3.3:1)
 *   drawable-nodpi/widget_scene_<anahtar>_square.png kare araç zemini (42×42 birim)
 *   drawable-nodpi/widget_scene_<anahtar>_wide.png   orta araç zemini (110×54 birim ≈ 2:1)
 *   drawable-nodpi/widget_scene_<anahtar>_tall.png   büyük araç zemini (88×74 birim ≈ 1.2:1)
 *   drawable-nodpi/widget_anim_<anahtar>_<0..5>.png  maskot döngü kareleri, saydam (0 = sabit kare; geniş/orta araçta da)
 *   drawable-nodpi/widget_anim_<anahtar>_write.png   "yazmaya gidiyorum" (Gider/Gelir/kutucuk ile açılınca)
 *   drawable-nodpi/widget_anim_<anahtar>_noted.png   "Not aldım! ✓" (kayıt eklenince)
 *   drawable-nodpi/widget_bust_<anahtar>[_write|_noted].png  küçük araç: alttan bakan büst
 *   drawable/widget_btn_<anahtar>.xml (ana düğme), widget_btn_soft_<anahtar>.xml (ikincil), widget_chip_<anahtar>.xml,
 *   widget_fab_<anahtar>.xml (geniş araçtaki yuvarlak "+"), values(-night)/widget_mascot_colors.xml
 * Hepsi küçük bir birim ızgarasında çizilip tam sayı katla (en yakın komşu) büyütülür ve renk sayısı az olduğundan
 * dizinli (palet) PNG olarak yazılır. Kare sayısı CepWidgetProvider.java'daki dizilerle aynı olmalı (ANIM_FRAMES).
 * Ayaklar karenin alt kenarına oturur: düzende maskot zemine hizalanınca sahnenin zemin bandında durur.
 */
const ANIM_FRAMES = 6;
/** Sahne: birim başına piksel. Orta araç (≈ 330 dp × 3 px/dp ≈ 1000 px) için başlatıcı neredeyse hiç büyütmez. */
const SCENE_K = 10;
/** Maskot kareleri: birim başına piksel (büyük araçta ≈ 150 dp genişlik). */
const SPRITE_K = 12;
/**
 * [genişlik, yükseklik, zemin çizgisi] (birim). Zemin bandı yüksekliğin ≈ %32–38'i: maskotun ayakları bu bantta.
 * Her düzenin gerçek en/boy oranına yakın çizilir (centerCrop az kırpar, sahne "yakınlaştırılmış" görünmez):
 *   mini 2:1 (küçük 2×1), strip ≈3.3:1 (geniş 3×1–5×1), square 1:1 (kare 2×2, 3×2, 3×3), wide 2:1 (orta 4×2, 5×2), tall 1.2:1 (büyük 4×3+)
 */
const SCENE_SIZES = { mini: [56, 28, 19], strip: [92, 28, 19], square: [42, 42, 28], wide: [110, 54, 36], tall: [88, 74, 46] } as const;
/** Sahne birimi başına piksel; kare sahne 3×3'te (≈ 300 dp × 3 px/dp) de büyütülmesin diye daha yoğun. */
const SCENE_KS: Partial<Record<keyof typeof SCENE_SIZES, number>> = { square: 21, mini: 11 };
type SceneSize = keyof typeof SCENE_SIZES;
/** Kare tuvali (maskot tuvali koordinatları): x 0–36 (sağda yumak/top payı), y 0–27 (ayaklar y=26'da biter). */
const SPRITE_W = 36, SPRITE_H = 27;
type Live = MascotLive & { dx?: number; dy?: number };
type P = (x: number, y: number, w: number, h: number, col: string) => void;

/** Düğme renkleri (maskotun kendi rengi) ve üstündeki yazı rengi. İkincil düğme/çip bunun saydam tonudur. */
export const WIDGET_BTN: Record<MascotKey, { btn: string; ink: string }> = {
  fistik: { btn: '#E9893C', ink: '#2A1A0E' }, // turuncu kedi
  bilge: { btn: '#5867B5', ink: '#FFFFFF' }, // mavi baykuş
  ceviz: { btn: '#9A5E33', ink: '#FFFFFF' }, // kahve sincap
  diken: { btn: '#5F7A26', ink: '#FFFFFF' }, // adaçayı yeşili (kirpinin yaprağı)
  karamel: { btn: '#E2A75A', ink: '#2A1A0E' }, // karamel köpek
  pamuk: { btn: '#F06A98', ink: '#2A1A0E' }, // pembe tavşan (kurdelenin tonu)
  karafatma: { btn: '#8C4A1C', ink: '#FFFFFF' }, // kabuk kahvesi (Hamamcan)
  dora: { btn: '#E05AAE', ink: '#2A1A0E' }, // pembe tişört (Dora)
  kartopu: { btn: '#5B9BD5', ink: '#14202E' }, // buz mavisi (penguen)
  bambu: { btn: '#3F7A34', ink: '#FFFFFF' }, // bambu yeşili (panda)
  tarcin: { btn: '#E27A3B', ink: '#2A1A0E' }, // tilki turuncusu
  tospik: { btn: '#6FB45C', ink: '#14240E' }, // kaplumbağa yeşili
};
const WIDGET_INK = { light: '#23201B', dark: '#F1EBE0' }; // values(-night)/widget_colors.xml widget_ink
const SOFT_BASE = { light: '#FFF9F0', dark: '#1F1C18' };
const SOFT_MIX = { light: 0.2, dark: 0.32 };
const SOFT_ALPHA = 'E6';

function mix(a: string, b: string, t: number): string {
  const A = hex(a), B = hex(b);
  return '#' + [0, 1, 2].map((i) => Math.round(A[i] * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function luminance(h: string): number {
  const [r, g, b] = hex(h).slice(0, 3).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Tekrarlanabilir sözde rastgele (sahne süsleri her üretimde aynı yerde). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Birim ızgarasında dolu daire. */
function disk(p: P, cx: number, cy: number, r: number, col: string) {
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) p(x, y, 1, 1, col);
}
function cloud(p: P, x: number, y: number, w: number, col: string) {
  p(x, y + 1, w, 2, col);
  p(x + 1, y, Math.max(1, w - 4), 1, col);
  p(x + 2, y - 1, Math.max(1, Math.round(w / 3)), 1, col);
}

const SCENES: Record<MascotKey, (p: P, W: number, H: number, G: number) => void> = {
  // Kedi: sıcak oda; pencere, tablo, raf, ahşap zemin, desenli kilim
  fistik(p, W, H, G) {
    p(0, 0, W, G, '#F6E5CF');
    for (let x = 0; x < W; x += 4) p(x, 0, 2, G, '#F2DDC2');
    const wh = Math.min(16, G - 8), ww = Math.round(wh * 1.3), wx = 4, wy = 2;
    if (wh >= 6) {
      p(wx - 1, wy - 1, ww + 2, wh + 2, '#A0785A');
      p(wx, wy, ww, wh, '#CFE3EE');
      disk(p, wx + ww - 4, wy + 3.5, Math.max(1.5, wh / 7), '#F4C95D');
      cloud(p, wx + 2, wy + 3, Math.round(ww / 3), '#FFFFFF');
      p(wx, wy + wh - 3, ww, 3, '#8DBF7A');
      p(wx + 2, wy + wh - 4, Math.round(ww / 3), 1, '#8DBF7A');
      p(wx, wy + wh - 1, ww, 1, '#6E9E5B');
      p(wx + (ww >> 1), wy, 1, wh, '#A0785A');
      p(wx - 2, wy + wh + 1, ww + 4, 1, '#8A6448');
    }
    // Tablo: pencere ile raf arasında yer varsa (kare sahnede dar).
    const fx = Math.max(Math.round(W * 0.43), wx + ww + 4);
    if (G >= 16 && fx + 10 <= W - 16) {
      p(fx, 3, 9, 7, '#A0785A');
      p(fx + 1, 4, 7, 5, '#F4D6A0');
      disk(p, fx + 4.5, 6.5, 1.6, '#D97757');
      p(fx + 1, 8, 7, 1, '#8DBF7A');
    }
    const sx = W - 16;
    p(sx, 8, 12, 1, '#A0785A');
    p(sx + 1, 5, 3, 3, '#C98B4A');
    p(sx + 1, 3, 1, 2, '#6E9E5B');
    p(sx + 2, 2, 2, 2, '#8DBF7A');
    p(sx + 3, 4, 1, 1, '#6E9E5B');
    for (const [i, c] of ['#C2453E', '#E5B94A', '#3E8A8C', '#9B7BC6'].entries()) p(sx + 6 + i, 4 + (i % 2), 1, 4 - (i % 2), c);
    p(0, G - 3, W, 3, '#EBCFAA');
    p(0, G - 3, W, 1, '#D9B48A');
    p(0, G, W, H - G, '#C99A6B');
    for (let y = G + 2; y < H; y += 2) p(0, y, W, 1, '#B98A5D');
    for (let y = G, i = 0; y < H; y += 2, i++) for (let x = (i % 2) * 7 + 3; x < W; x += 14) p(x, y, 1, 2, '#B07F52');
    p(0, G, W, 1, '#A87A50');
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx, ry, rw, rh, '#C2453E');
    p(rx + 1, ry + 1, rw - 2, rh - 2, '#E5B94A');
    if (rh > 4) p(rx + 2, ry + 2, rw - 4, rh - 4, '#C2453E');
    for (let x = rx + 4; x < rx + rw - 3; x += 4) p(x, ry + (rh >> 1), 1, 1, '#E5B94A');
    for (let x = rx; x < rx + rw; x += 2) {
      p(x, ry - 1, 1, 1, '#E5B94A');
      if (ry + rh < H) p(x, ry + rh, 1, 1, '#E5B94A');
    }
  },
  // Baykuş: gece; aylı pencere, kitaplık, koyu ahşap zemin, kilim
  bilge(p, W, H, G) {
    p(0, 0, W, G, '#2E3560');
    for (let y = 3; y < G - 2; y += 4) for (let x = (y % 8 === 3 ? 1 : 3); x < W; x += 4) p(x, y, 1, 1, '#36407A');
    const wh = Math.min(18, G - 6), ww = Math.round(wh * 1.15), wx = 4, wy = 2;
    p(wx - 1, wy - 1, ww + 2, wh + 2, '#1E2347');
    p(wx, wy, ww, wh, '#3B4A8A');
    const mr = Math.max(2, wh / 5), mx = wx + ww - mr - 2, my = wy + mr + 1;
    disk(p, mx, my, mr, '#F4E9B8');
    disk(p, mx - mr * 0.55, my - mr * 0.35, mr * 0.85, '#3B4A8A');
    const r = rng(7);
    for (let i = 0; i < 7; i++) p(wx + 1 + Math.floor(r() * (ww - 2)), wy + 1 + Math.floor(r() * (wh - 2)), 1, 1, i % 3 ? '#FFFFFF' : '#8E9BEA');
    p(wx + (ww >> 1), wy, 1, wh, '#1E2347');
    p(wx, wy + (wh >> 1), ww, 1, '#1E2347');
    p(wx - 2, wy + wh + 1, ww + 4, 1, '#5A3B26');
    // kitaplık (sağ duvar)
    const bx = Math.round(W * 0.56), bw = W - bx - 2, top = 3;
    p(bx, top, bw, G - top, '#4A3020');
    const spines = ['#C2453E', '#E5B94A', '#3E8A8C', '#9B7BC6', '#F2EAD8', '#6F9D7E', '#4A6FA5', '#D97757'];
    let n = 0;
    for (let sy = top + 1; sy + 5 <= G; sy += 6) {
      for (let x = bx + 1; x < bx + bw - 1; ) {
        const w = 1 + ((n * 7) % 3 === 0 ? 1 : 0);
        const h = 3 + ((n * 5) % 3 === 0 ? 1 : 0);
        if ((n * 11) % 9 !== 4) p(x, sy + 4 - h, Math.min(w, bx + bw - 1 - x), h, spines[n % spines.length]);
        x += w;
        n++;
      }
      p(bx, sy + 4, bw, 1, '#6B4A30');
    }
    p(0, G, W, H - G, '#5A3B26');
    p(0, G, W, 1, '#7A5236');
    for (let y = G + 3; y < H; y += 3) p(0, y, W, 1, '#4E331F');
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx, ry, rw, rh, '#C9A24A');
    p(rx + 1, ry + 1, rw - 2, rh - 2, '#7A2E3A');
    for (let x = rx + 3; x < rx + rw - 2; x += 3) p(x, ry + (rh >> 1), 1, 1, '#C9A24A');
  },
  // Sincap: gökyüzü, yapraklar, kalın meşe dalı (zemin), palamutlar
  ceviz(p, W, H, G) {
    p(0, 0, W, G, '#CFE8F2');
    const r = rng(3);
    cloud(p, Math.round(W * 0.38), 4, 12, '#FFFFFF');
    cloud(p, W - 22, Math.max(3, Math.round(G * 0.35)), 9, '#FFFFFF');
    if (G > 24) cloud(p, Math.round(W * 0.22), Math.round(G * 0.55), 8, '#E6F3F8');
    const leaf = (x: number, y: number, w: number, h: number) => {
      p(x, y, w, h, '#6F9D5B');
      p(x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2), '#8DBF6A');
      p(x + 2, y + 1, 1, 1, '#A8D27F');
    };
    leaf(0, 0, 12, 6);
    leaf(8, 0, 8, 3);
    leaf(-1, 5, 6, 5);
    leaf(W - 9, 0, 10, 4);
    leaf(W - 5, 3, 6, 5);
    // sarkan palamut
    p(13, 3, 1, 2, '#5A3B26');
    p(12, 5, 3, 1, '#7A4A22');
    p(12, 6, 3, 2, '#C98B4A');
    // dal (zemin)
    p(0, G, W, H - G, '#7E4A26');
    p(0, G, W, 1, '#A8683A');
    p(0, G + 1, W, 1, '#96592F');
    for (let y = G + 3; y < H; y += 2)
      for (let x = Math.floor(r() * 6); x < W; x += 6 + Math.floor(r() * 8)) p(x, y, 2 + Math.floor(r() * 4), 1, '#6A3D1F');
    if (H - G > 6) {
      const kx = Math.round(W * 0.5), ky = G + Math.round((H - G) * 0.55);
      p(kx, ky, 4, 2, '#5A3218');
      p(kx + 1, ky - 1, 2, 1, '#5A3218');
    }
    if (H - G > 10) p(0, H - 2, W, 2, '#6E4022');
    // daldan çıkan yapraklar ve palamutlar
    for (const lx of [Math.round(W * 0.47), W - 12]) {
      p(lx, G - 2, 3, 2, '#6F9D5B');
      p(lx + 1, G - 3, 2, 1, '#8DBF6A');
    }
    for (const ax of [Math.round(W * 0.55), W - 6]) {
      p(ax + 1, G - 4, 1, 1, '#5A3B26');
      p(ax, G - 3, 3, 1, '#7A4A22');
      p(ax, G - 2, 3, 2, '#C98B4A');
    }
  },
  // Kirpi: sakin çayır; tepeler, ot öbekleri, yapraklı toprak, mantar
  diken(p, W, H, G) {
    p(0, 0, W, G, '#E7EDD2');
    cloud(p, 6, 4, 9, '#F6F8EC');
    cloud(p, Math.round(W * 0.45), 3, 12, '#F6F8EC');
    cloud(p, W - 18, Math.max(3, Math.round(G * 0.4)), 8, '#F6F8EC');
    for (let x = 0; x < W; x++) {
      const h = Math.round(3 + 2 * Math.sin(x / 7) + 1.5 * Math.sin(x / 3.1 + 1));
      p(x, G - h, 1, h, '#D3DEB0');
    }
    for (let x = 0; x < W; x++) {
      const h = Math.max(0, Math.round(1.5 + 1.5 * Math.sin(x / 5 + 2)));
      if (h) p(x, G - h, 1, h, '#C3D29A');
    }
    const r = rng(11);
    for (let x = 2; x < W; x += 5 + Math.floor(r() * 6)) {
      const h = 2 + Math.floor(r() * 4);
      p(x, G - h, 1, h, '#8DAA5B');
      p(x - 1, G - h + 1, 1, Math.min(2, h - 1), '#A8C46E');
      p(x + 1, G - h + 2, 1, Math.max(1, h - 2), '#A8C46E');
    }
    p(0, G, W, H - G, '#8C6A4F');
    p(0, G, W, 1, '#A07D5E');
    const cols = ['#D97757', '#E5B94A', '#6F9D5B', '#C2553C'];
    for (let i = 0; i < Math.round((W * (H - G)) / 40); i++) {
      const x = Math.floor(r() * W), y = G + 2 + Math.floor(r() * Math.max(1, H - G - 3));
      const c = cols[i % cols.length];
      p(x, y, 2, 1, c);
      p(x + 1, y - 1, 1, 1, c);
    }
    for (let i = 0; i < Math.round(W / 9); i++) p(Math.floor(r() * W), G + 2 + Math.floor(r() * Math.max(1, H - G - 3)), 1, 1, '#B59A80');
    const mx = Math.round(W * 0.47);
    p(mx, G - 3, 4, 2, '#C2453E');
    p(mx + 1, G - 4, 2, 1, '#C2453E');
    p(mx + 1, G - 3, 1, 1, '#FFFFFF');
    p(mx + 3, G - 2, 1, 1, '#FFFFFF');
    p(mx + 1, G - 1, 2, 1, '#F2EAD8');
  },
  // Köpek: güneşli park; bulutlar, çit, çimen, çiçekler, kemik
  karamel(p, W, H, G) {
    p(0, 0, W, G, '#D7E9F6');
    const sr = Math.max(2, Math.min(4, G / 7));
    disk(p, 8, sr + 2.5, sr, '#F4C95D');
    if (G > 18) {
      p(7, 0, 1, 1, '#F4C95D');
      p(Math.round(8 + sr + 2), Math.round(sr + 2), 1, 1, '#F4C95D');
      p(Math.round(8 - sr - 3), Math.round(sr + 2), 1, 1, '#F4C95D');
    }
    cloud(p, Math.round(W * 0.3), 4, 12, '#FFFFFF');
    cloud(p, W - 20, Math.max(3, Math.round(G * 0.3)), 10, '#FFFFFF');
    const fh = Math.min(9, G - 5);
    for (let x = 1; x < W; x += 5) {
      p(x, G - fh, 2, fh, '#F2EAD8');
      p(x, G - fh - 1, 1, 1, '#F2EAD8');
      p(x + 1, G - fh, 1, fh, '#E3D9C6');
    }
    p(0, G - fh + 2, W, 1, '#E3D9C6');
    p(0, G - 3, W, 1, '#E3D9C6');
    // çalı
    const bx = Math.round(W * 0.5);
    p(bx, G - 5, 9, 5, '#6F9D5B');
    p(bx + 1, G - 6, 7, 1, '#6F9D5B');
    p(bx + 2, G - 5, 3, 2, '#8DBF6A');
    p(bx + 6, G - 4, 1, 1, '#E86A5F');
    p(0, G, W, H - G, '#7DBA62');
    p(0, G, W, 1, '#6F9D5B');
    const r = rng(5);
    for (let x = 1; x < W; x += 3) p(x, G - 1, 1, 1, '#6F9D5B');
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 5); x < W; x += 5 + Math.floor(r() * 6)) p(x, y, 1, 1, '#6AA552');
    const flowers = ['#F2EAD8', '#F4C95D', '#E86A5F'];
    for (let i = 0; i < Math.round((W * (H - G)) / 60); i++) {
      const x = 1 + Math.floor(r() * (W - 2)), y = G + 2 + Math.floor(r() * Math.max(1, H - G - 3));
      p(x, y, 1, 1, flowers[i % 3]);
    }
    // kemik
    const kx = Math.round(W * 0.47), ky = Math.min(H - 3, G + 2 + Math.round((H - G) * 0.3));
    p(kx, ky, 5, 1, '#FBF6EC');
    p(kx - 1, ky - 1, 2, 1, '#FBF6EC');
    p(kx - 1, ky + 1, 2, 1, '#FBF6EC');
    p(kx + 4, ky - 1, 2, 1, '#FBF6EC');
    p(kx + 4, ky + 1, 2, 1, '#FBF6EC');
  },
  // Tavşan: pastel yatak odası; kalpli duvar kâğıdı, perdeli bulutlu pencere, aynalı makyaj masası, çiçekler, kalpli minder, yuvarlak kilim
  pamuk(p, W, H, G) {
    p(0, 0, W, G, '#FCE4EC');
    for (let x = 0; x < W; x += 6) p(x, 0, 2, G, '#F9DAE5');
    const heart = (x: number, y: number, c: string) => {
      p(x, y, 1, 1, c);
      p(x + 2, y, 1, 1, c);
      p(x, y + 1, 3, 1, c);
      p(x + 1, y + 2, 1, 1, c);
    };
    for (let y = 3, i = 0; y < G - 5; y += 7, i++) for (let x = (i % 2) * 6 + 2; x < W - 2; x += 12) heart(x, y, '#F5BFD1');
    // pencere: beyaz çerçeve, mavi gök, bulutlar, pembe perdeler ve fırfır
    const wh = Math.min(16, G - 8), ww = Math.round(wh * 1.25), wx = 5, wy = 2;
    if (wh >= 6) {
      p(wx - 1, wy - 1, ww + 2, wh + 2, '#FFFFFF');
      p(wx, wy, ww, wh, '#D4ECF7');
      cloud(p, wx + 1, wy + 3, Math.round(ww / 2.4), '#FFFFFF');
      cloud(p, wx + Math.round(ww / 2), wy + Math.round(wh * 0.6), Math.round(ww / 3), '#FFFFFF');
      p(wx + (ww >> 1), wy, 1, wh, '#FFFFFF');
      p(wx, wy + (wh >> 1), ww, 1, '#FFFFFF');
      p(wx - 3, wy - 1, 3, wh + 3, '#F4A3C0');
      p(wx + ww, wy - 1, 3, wh + 3, '#F4A3C0');
      p(wx - 2, wy, 1, wh + 2, '#EE8DB1');
      p(wx + ww + 1, wy, 1, wh + 2, '#EE8DB1');
      for (let x = wx - 3; x < wx + ww + 3; x += 2) p(x, wy - 2, 1, 2, '#F4A3C0');
      p(wx - 3, wy - 2, ww + 6, 1, '#F4A3C0');
      p(wx - 2, wy + wh + 1, ww + 4, 1, '#FFFFFF');
    }
    // makyaj masası + oval ayna (sağda); dar sahnede küçülür
    const vw = Math.min(16, Math.max(10, Math.round(W * 0.18))), vx = W - vw - 3, vt = G - Math.min(7, Math.max(5, Math.round(G * 0.25)));
    const mr = Math.min(5, Math.max(2.5, (vt - 3) / 3.2)), mcx = vx + vw / 2, mcy = vt - mr - 1.5;
    if (mcy - mr >= 0.5) {
      disk(p, mcx, mcy, mr + 1, '#E7B95A');
      disk(p, mcx, mcy, mr, '#E6F2F8');
      p(Math.round(mcx - mr / 2), Math.round(mcy - mr / 2), 1, Math.max(1, Math.round(mr / 2)), '#FFFFFF');
      p(Math.round(mcx) - 1, Math.round(mcy + mr), 2, Math.max(1, vt - Math.round(mcy + mr)), '#E7B95A');
    }
    p(vx, vt, vw, 2, '#FFF6EE');
    p(vx, vt + 2, vw, 1, '#EBCFC2');
    p(vx + 1, vt + 3, vw - 2, G - vt - 3, '#FBEDE6');
    p(vx + 2, vt + 4, Math.max(2, (vw >> 1) - 3), Math.max(1, G - vt - 6), '#F6DCD3');
    p(vx + (vw >> 1) + 1, vt + 4, Math.max(2, (vw >> 1) - 3), Math.max(1, G - vt - 6), '#F6DCD3');
    // masadaki şeyler: parfüm, ruj, vazoda çiçek
    p(vx + 1, vt - 3, 2, 3, '#C9B3E6');
    p(vx + 1, vt - 4, 2, 1, '#E7B95A');
    p(vx + 4, vt - 2, 1, 2, '#E0457B');
    p(vx + 4, vt - 3, 1, 1, '#B5285D');
    const fx = vx + vw - 4;
    p(fx, vt - 2, 3, 2, '#9FD3C7');
    p(fx + 1, vt - 4, 1, 2, '#5E9E4E');
    p(fx, vt - 5, 1, 1, '#F06A98');
    p(fx + 2, vt - 5, 1, 1, '#FFFFFF');
    p(fx + 1, vt - 6, 1, 1, '#F4C95D');
    // süpürgelik + açık ahşap zemin
    p(0, G - 2, W, 2, '#FFFFFF');
    p(0, G - 2, W, 1, '#F3D3DF');
    p(0, G, W, H - G, '#EDD3C4');
    for (let y = G + 2; y < H; y += 3) p(0, y, W, 1, '#E3C3B2');
    for (let y = G, i = 0; y < H; y += 3, i++) for (let x = (i % 2) * 8 + 4; x < W; x += 16) p(x, y, 1, 3, '#DDB9A6');
    p(0, G, W, 1, '#E3BFAE');
    // yuvarlak kilim (maskotun altında), fistolu kenar
    const rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1), rx = 3;
    p(rx + 1, ry, rw - 2, rh, '#F7BFD2');
    p(rx, ry + 1, rw, Math.max(1, rh - 2), '#F7BFD2');
    p(rx + 2, ry + 1, rw - 4, Math.max(1, rh - 2), '#FADCE7');
    for (let x = rx + 3; x < rx + rw - 3; x += 4) heart(x, ry + Math.max(0, (rh >> 1) - 1), '#F7BFD2');
    for (let x = rx + 1; x < rx + rw - 1; x += 2) {
      p(x, ry - 1, 1, 1, '#FFFFFF');
      if (ry + rh < H) p(x, ry + rh, 1, 1, '#FFFFFF');
    }
    // kalpli minder (sağda, zeminde)
    const cx = Math.min(W - 10, Math.round(W * 0.6)), cy = G + Math.max(1, Math.round((H - G) * 0.25));
    if (H - G >= 8 && cx > rx + rw + 1) {
      p(cx, cy, 2, 1, '#E0457B');
      p(cx + 3, cy, 2, 1, '#E0457B');
      p(cx - 1, cy + 1, 7, 2, '#E0457B');
      p(cx, cy + 3, 5, 1, '#E0457B');
      p(cx + 1, cy + 4, 3, 1, '#C7356B');
      p(cx + 2, cy + 5, 1, 1, '#C7356B');
      p(cx, cy + 1, 1, 1, '#FF9EC4');
    }
  },
  // Hamamcan: Türk oturma odası; çiçekli eski duvar kâğıdı, tül perdeli pencere, duvarda eski fotoğraf ve saat,
  // dantel örtülü bordo kanepe, parke, kırmızı kilim, sehpada ince belli bardakta çay ve bir kase cips
  karafatma(p, W, H, G) {
    p(0, 0, W, G, '#EEE2C6');
    for (let x = 0; x < W; x += 6) p(x, 0, 1, G, '#E5D5B2');
    for (let y = 3, i = 0; y < G - 4; y += 6, i++)
      for (let x = (i % 2) * 3 + 2; x < W; x += 6) {
        p(x, y, 1, 1, '#D39A84');
        p(x, y + 1, 1, 1, '#9DB78A');
      }
    // pencere + tül perde (solda; yazı panelinin arkasında kalabilir)
    const wh = Math.min(15, G - 8), ww = Math.round(wh * 1.2), wx = 4, wy = 2;
    if (wh >= 6) {
      p(wx - 1, wy - 1, ww + 2, wh + 2, '#8A5A3A');
      p(wx, wy, ww, wh, '#CFE3EE');
      cloud(p, wx + 2, wy + 3, Math.round(ww / 3), '#FFFFFF');
      p(wx + (ww >> 1), wy, 1, wh, '#8A5A3A');
      for (let x = wx; x < wx + ww; x += 2) p(x, wy, 1, wh - 1, '#F4EFE4');
      for (let x = wx; x < wx + ww; x += 3) p(x, wy + wh - 1, 2, 1, '#F4EFE4');
      p(wx - 2, wy + wh + 1, ww + 4, 1, '#7A4A2A');
    }
    // sağ duvar: altın çerçeveli eski fotoğraf, yanında duvar saati
    const fh = Math.min(9, G - 10), fw = Math.max(5, Math.round(fh * 0.8)), fx = W - fw - 4, fy = 3;
    if (fh >= 5) {
      p(fx - 1, fy - 1, fw + 2, fh + 2, '#C9A24A');
      p(fx, fy, fw, fh, '#D9CBB0');
      p(fx + (fw >> 1) - 1, fy + 1, 2, 2, '#8A6A50');
      p(fx + 1, fy + 3, fw - 2, fh - 3, '#7A6656');
      p(fx + (fw >> 1) - 1, fy + 3, 2, 1, '#F2E6C8');
      const cx = fx - 6, cy = fy + 3;
      if (cx > W * 0.6) {
        disk(p, cx, cy, 2.6, '#5A3B26');
        disk(p, cx, cy, 2, '#F6F1E6');
        p(Math.round(cx) - 1, Math.round(cy) - 1, 1, 1, '#2A1E1A');
        p(Math.round(cx), Math.round(cy) - 1, 1, 2, '#2A1E1A');
      }
    }
    // dantel örtülü bordo kanepe (arkada, ortada-sağda)
    const sw = Math.round(W * 0.4), sx = Math.round(W * 0.48), sh = Math.min(11, Math.max(5, Math.round(G * 0.42))), sy = G - sh;
    if (sx + sw < W - 2) {
      p(sx, sy, sw, sh, '#A8473A');
      p(sx, sy, sw, 1, '#C25E4E');
      for (let x = sx + Math.round(sw / 3); x < sx + sw - 2; x += Math.round(sw / 3)) p(x, sy + 2, 1, sh - 4, '#8E3A2F');
      p(sx - 3, sy + 3, 3, sh - 1, '#8E3A2F');
      p(sx + sw, sy + 3, 3, sh - 1, '#8E3A2F');
      p(sx - 3, sy + 3, 3, 1, '#B5533F');
      p(sx + sw, sy + 3, 3, 1, '#B5533F');
      const dx = sx + (sw >> 1) - 4;
      p(dx, sy, 8, 2, '#FBF6EC');
      for (let x = dx; x < dx + 8; x += 2) p(x, sy + 2, 1, 1, '#FBF6EC');
    }
    // süpürgelik + parke
    p(0, G - 1, W, 1, '#8A5A3A');
    p(0, G, W, H - G, '#B98A5D');
    for (let y = G + 2; y < H; y += 2) p(0, y, W, 1, '#AD7E52');
    for (let y = G, i = 0; y < H; y += 2, i++) for (let x = (i % 2) * 5 + 2; x < W; x += 10) p(x, y, 1, 2, '#A07047');
    // kırmızı kilim (solda), geometrik desen
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx, ry, rw, rh, '#B8352C');
    p(rx + 1, ry + 1, rw - 2, rh - 2, '#E5B94A');
    if (rh > 4) p(rx + 2, ry + 2, rw - 4, rh - 4, '#B8352C');
    for (let x = rx + 4; x < rx + rw - 3; x += 5) {
      const my = ry + (rh >> 1);
      p(x, my, 1, 1, '#F2E6C8');
      if (rh > 6) {
        p(x - 1, my, 3, 1, '#2F5E8A');
        p(x, my - 1, 1, 3, '#2F5E8A');
        p(x, my, 1, 1, '#F2E6C8');
      }
    }
    for (let x = rx; x < rx + rw; x += 2) {
      p(x, ry - 1, 1, 1, '#F2E6C8');
      if (ry + rh < H) p(x, ry + rh, 1, 1, '#F2E6C8');
    }
    // sehpa (en sağda, zeminde): dantel, çay bardağı (tabaklı) ve cips kasesi
    const tw = 10, tx = W - tw - 2, ty = G + 1;
    if (W >= 50 && H - ty >= 6) {
      p(tx, ty, tw, 2, '#7A4A2A');
      p(tx + 1, ty + 2, 1, Math.min(4, H - ty - 3), '#5E3820');
      p(tx + tw - 2, ty + 2, 1, Math.min(4, H - ty - 3), '#5E3820');
      p(tx + 1, ty, tw - 2, 1, '#FBF6EC');
      // çay: tabak, bardak, buhar
      p(tx + 1, ty - 1, 4, 1, '#F2F2F2');
      p(tx + 2, ty - 5, 2, 1, '#EDE6DA');
      p(tx + 2, ty - 4, 2, 1, '#B5361E');
      p(tx + 2, ty - 3, 1, 1, '#8E2512');
      p(tx + 2, ty - 2, 2, 1, '#B5361E');
      p(tx + 3, ty - 7, 1, 2, '#E0D8CC');
      // cips kasesi
      p(tx + 5, ty - 2, 4, 2, '#C0643F');
      p(tx + 5, ty - 3, 4, 1, '#E8B84E');
      p(tx + 6, ty - 4, 2, 1, '#F2CC6A');
    }
  },
  // Dora: macera ormanı; açık gök, güneş, bulut, uzakta yeşil tepeler, sağda palmiye, kenarlarda iri yapraklar,
  // çimenin üstünde kıvrılan toprak patika ve patikanın sonunda kırmızı X
  dora(p, W, H, G) {
    p(0, 0, W, G, '#BFE6F2');
    p(0, Math.round(G * 0.55), W, G - Math.round(G * 0.55), '#D7F0F2');
    const sr = Math.max(2, Math.min(4, G / 7));
    disk(p, W - 9, sr + 2.5, sr, '#FFD84D');
    cloud(p, Math.round(W * 0.28), 4, 12, '#FFFFFF');
    if (W > 60) cloud(p, Math.round(W * 0.58), Math.max(3, Math.round(G * 0.25)), 9, '#FFFFFF');
    // uzak tepeler
    for (let x = 0; x < W; x++) {
      const h = Math.round(4 + 3 * Math.sin(x / 6) + 2 * Math.sin(x / 2.7 + 1));
      p(x, G - h, 1, h, '#8CC57A');
      p(x, G - Math.max(1, h - 3), 1, Math.max(1, h - 3), '#7AB86A');
    }
    // palmiye (sağda)
    const tx = W - 7, th = Math.min(G - 3, 18);
    if (th >= 8) {
      for (let i = 0; i < th; i++) p(tx + Math.round(Math.sin(i / 5) * 1.2), G - i, 2, 1, i % 3 ? '#9A6A3A' : '#7A4E28');
      const top = G - th, cx = tx + Math.round(Math.sin(th / 5) * 1.2);
      const fronds: [number, number][] = [[-6, 2], [-4, -1], [0, -2], [4, -1], [6, 2]];
      for (const [dx, dy] of fronds) {
        const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
        for (let k = 0; k <= n; k++) p(cx + Math.round((dx * k) / n), top + Math.round((dy * k) / n) + (k > n / 2 ? 1 : 0), 2, 1, k % 2 ? '#3E8A4A' : '#4FA65A');
      }
      p(cx, top + 1, 2, 2, '#7A4E28');
    }
    // sol kenarda iri orman yaprakları
    const leaf = (x: number, y: number, w: number, col: string) => {
      for (let i = 0; i < w; i++) p(x + i, y - Math.round(Math.sin((i / w) * Math.PI) * 2), 1, 3, col);
    };
    leaf(0, G - 2, 7, '#3E8A4A');
    leaf(2, G - 6, 6, '#4FA65A');
    // çimen + patika
    p(0, G, W, H - G, '#7DBA62');
    p(0, G, W, 1, '#5E9E4E');
    const r = rng(11);
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 5); x < W; x += 5 + Math.floor(r() * 6)) p(x, y, 1, 1, '#6AA552');
    const pw = Math.max(3, Math.round((H - G) * 0.35));
    for (let y = G + 1; y < H; y++) {
      const t = (y - G) / Math.max(1, H - G);
      const cx = Math.round(W * 0.35 + Math.sin(t * 3.2) * W * 0.12 + t * W * 0.2);
      const w = Math.round(pw * (0.5 + t * 0.8));
      p(cx - (w >> 1), y, w, 1, '#D9B47A');
      p(cx - (w >> 1), y, 1, 1, '#C29A60');
      p(cx + w - (w >> 1) - 1, y, 1, 1, '#C29A60');
    }
    // patikanın ucunda kırmızı X, çimende çiçekler
    const xx = Math.round(W * 0.35), xy = G + 1;
    if (H - G >= 6) {
      p(xx - 1, xy, 1, 1, '#D2423A');
      p(xx + 1, xy, 1, 1, '#D2423A');
      p(xx, xy + 1, 1, 1, '#D2423A');
      p(xx - 1, xy + 2, 1, 1, '#D2423A');
      p(xx + 1, xy + 2, 1, 1, '#D2423A');
    }
    const flowers = ['#E86A5F', '#F2DC2E', '#F06CC0'];
    for (let i = 0; i < Math.round((W * (H - G)) / 70); i++) {
      const x = 1 + Math.floor(r() * (W - 2)), y = G + 2 + Math.floor(r() * Math.max(1, H - G - 3));
      p(x, y, 1, 1, flowers[i % 3]);
    }
  },
  // Kartopu: karlı kutup; açık gök, yağan kar, uzakta buzdağları, sağda iglo ve kardan adam, solda kaygan buz göleti
  kartopu(p, W, H, G) {
    p(0, 0, W, G, '#DCEBF5');
    p(0, Math.round(G * 0.6), W, G - Math.round(G * 0.6), '#E7F1F8');
    cloud(p, Math.round(W * 0.3), 4, 11, '#FFFFFF');
    // uzak buzdağları
    for (let x = 0; x < W; x++) {
      const h = Math.max(1, Math.round(3 + 3 * Math.abs(Math.sin(x / 7)) + Math.sin(x / 3)));
      p(x, G - h, 1, h, '#C3DAEA');
      if (x % 7 === 3) p(x, G - h, 1, 1, '#FFFFFF');
    }
    // iglo (sağda)
    const ir = Math.min(8, Math.max(4, Math.round(G * 0.3))), icx = W - ir - 4;
    for (let y = 0; y < ir; y++) {
      const half = Math.round(Math.sqrt(ir * ir - (ir - y - 0.5) ** 2));
      p(icx - half, G - ir + y, half * 2, 1, '#A9C4D8');
      if (y > 0 && half > 1) p(icx - half + 1, G - ir + y, half * 2 - 2, 1, '#F7FBFE');
    }
    for (let y = G - ir + 2; y < G; y += 2) p(icx - ir + 1, y, ir * 2 - 2, 1, '#D5E6F2');
    for (let y = G - ir + 3, i = 0; y < G; y += 2, i++) for (let x = icx - ir + 2 + (i % 2) * 2; x < icx + ir - 1; x += 4) p(x, y - 1, 1, 1, '#D5E6F2');
    const dw = Math.max(2, Math.round(ir * 0.6));
    p(icx - (dw >> 1), G - Math.round(ir * 0.6), dw, Math.round(ir * 0.6), '#3E5466');
    // kardan adam (iglonun solunda), kırmızı atkılı
    const sx = icx - ir - 6;
    if (G >= 18 && sx > W * 0.5) {
      disk(p, sx, G - 3, 3, '#FFFFFF');
      disk(p, sx, G - 8, 2.2, '#FFFFFF');
      p(Math.round(sx) - 1, G - 9, 1, 1, '#2E3442');
      p(Math.round(sx) + 1, G - 9, 1, 1, '#2E3442');
      p(Math.round(sx), G - 8, 2, 1, '#F08A3C');
      p(Math.round(sx) - 2, G - 6, 5, 1, '#C2453E');
      p(Math.round(sx) + 1, G - 5, 1, 2, '#C2453E');
      p(Math.round(sx) - 2, G - 11, 4, 1, '#2E3442');
      p(Math.round(sx) - 1, G - 13, 2, 2, '#2E3442');
      p(Math.round(sx), G - 4, 1, 1, '#2E3442');
    }
    // yağan kar
    const r = rng(17);
    for (let i = 0; i < Math.round((W * G) / 45); i++) p(Math.floor(r() * W), Math.floor(r() * (G - 2)), 1, 1, '#FFFFFF');
    // karlı zemin + buz göleti (maskotun altında)
    p(0, G, W, H - G, '#F4F8FB');
    p(0, G, W, 1, '#D5E6F2');
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 6); x < W; x += 6 + Math.floor(r() * 7)) p(x, y, 2, 1, '#E3EEF6');
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx + 1, ry, rw - 2, rh, '#A9D3EC');
    p(rx, ry + 1, rw, Math.max(1, rh - 2), '#A9D3EC');
    p(rx + 2, ry + 1, rw - 4, Math.max(1, rh - 2), '#BFE0F3');
    for (let x = rx + 4; x < rx + rw - 4; x += 7) p(x, ry + 1, 3, 1, '#E6F4FB');
    if (rh > 4) for (let x = rx + 7; x < rx + rw - 4; x += 9) p(x, ry + rh - 2, 2, 1, '#E6F4FB');
  },
  // Bambu: bambu korusu; yumuşak yeşil gök, arkada boğumlu bambu sapları ve yaprakları, sağda taş fener,
  // çimende hasır minder ve bir demet taze filiz
  bambu(p, W, H, G) {
    p(0, 0, W, G, '#E4F0DA');
    p(0, Math.round(G * 0.5), W, G - Math.round(G * 0.5), '#D8EACB');
    const sr = Math.max(2, Math.min(3.5, G / 8));
    disk(p, Math.round(W * 0.42), sr + 2.5, sr, '#F6E7A8');
    // bambu sapları
    const r = rng(23);
    for (let x = 2; x < W; x += 6 + Math.floor(r() * 5)) {
      const c = r() < 0.5 ? '#7FB069' : '#6A9E55';
      p(x, 0, 2, G, c);
      p(x, 0, 1, G, '#93C27C');
      for (let y = 3 + Math.floor(r() * 5); y < G - 2; y += 6 + Math.floor(r() * 3)) {
        p(x, y, 2, 1, '#4F7F3E');
        if (r() < 0.55) {
          const d = r() < 0.5 ? -1 : 1;
          p(d < 0 ? x - 3 : x + 2, y - 1, 3, 1, '#5E9A4A');
          p(d < 0 ? x - 4 : x + 4, y - 2, 2, 1, '#5E9A4A');
        }
      }
    }
    // taş fener (sağda)
    const lx = W - 9, lh = Math.min(13, G - 4);
    if (lh >= 8) {
      p(lx, G - 2, 6, 2, '#9C9A92');
      p(lx + 2, G - lh + 5, 2, lh - 7, '#A9A79F');
      p(lx, G - lh + 2, 6, 3, '#B7B5AD');
      p(lx + 2, G - lh + 3, 2, 1, '#F4C95D');
      p(lx - 1, G - lh + 1, 8, 1, '#8E8C84');
      p(lx, G - lh, 6, 1, '#8E8C84');
      p(lx + 2, G - lh - 1, 2, 1, '#8E8C84');
    }
    // çimen
    p(0, G, W, H - G, '#8CC06E');
    p(0, G, W, 1, '#6FA556');
    for (let x = 1; x < W; x += 3) p(x, G - 1, 1, 1, '#6FA556');
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 5); x < W; x += 5 + Math.floor(r() * 6)) p(x, y, 1, 1, '#7BB25E');
    // hasır minder (maskotun altında)
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx, ry, rw, rh, '#D9C38A');
    p(rx, ry, rw, 1, '#B89E62');
    if (ry + rh - 1 > ry) p(rx, ry + rh - 1, rw, 1, '#B89E62');
    for (let x = rx + 2; x < rx + rw - 1; x += 3) p(x, ry + 1, 1, Math.max(1, rh - 2), '#C9B077');
    p(rx, ry, 1, rh, '#3F7A34');
    p(rx + rw - 1, ry, 1, rh, '#3F7A34');
    // filiz demeti (sağda, zeminde)
    const fx = Math.min(W - 12, Math.round(W * 0.62)), fy = G + Math.max(1, Math.round((H - G) * 0.3));
    if (H - G >= 8 && fx > rx + rw + 1) {
      for (let i = 0; i < 3; i++) {
        p(fx + i * 2, fy - i, 1, 6, '#7FB069');
        p(fx + i * 2, fy + 2 - i, 1, 1, '#4F7F3E');
      }
      p(fx - 1, fy + 3, 6, 1, '#C2453E');
      p(fx + 4, fy - 3, 2, 1, '#5E9A4A');
    }
  },
  // Tarçın: sonbahar orman kenarı; turuncu-pembe gök, dökülen yapraklar, arkada ağaç gövdeleri, sağda kovuklu kütük,
  // yaprak kaplı toprakta mantarlar ve maskotun altında yaprak yığını
  tarcin(p, W, H, G) {
    p(0, 0, W, G, '#F8E4CF');
    p(0, Math.round(G * 0.55), W, G - Math.round(G * 0.55), '#F3D7BC');
    cloud(p, Math.round(W * 0.32), 4, 11, '#FFF6EC');
    // arka ağaçlar: gövde + yuvarlak taç
    const r = rng(31);
    const crowns = ['#E0873E', '#C9652A', '#E9A23B', '#B5532E'];
    for (let x = 6, i = 0; x < W - 14; x += 14 + Math.floor(r() * 8), i++) {
      const top = Math.max(3, Math.round(G * 0.25) + Math.floor(r() * 4));
      p(x + 2, top + 3, 2, G - top - 3, '#8A5A3A');
      disk(p, x + 3, top + 2, Math.min(5, G / 5), crowns[i % 4]);
      p(x + 1, top, 1, 1, '#F2C46A');
    }
    // kovuklu kütük (sağda)
    const lw = Math.min(14, Math.round(W * 0.16)), lh = Math.min(8, Math.max(4, G - 10)), lx = W - lw - 2;
    p(lx, G - lh, lw, lh, '#9A6A3A');
    p(lx, G - lh, lw, 1, '#B98A5D');
    for (let y = G - lh + 2; y < G; y += 2) p(lx + 1, y, lw - 2, 1, '#8A5A30');
    disk(p, lx + 2, G - (lh >> 1), Math.max(1.5, lh / 2.6), '#3A2A22');
    p(lx + lw - 4, G - lh - 2, 1, 2, '#5E9E4E');
    p(lx + lw - 5, G - lh - 3, 3, 1, '#7DBA62');
    // dökülen yapraklar
    const fall = ['#E0873E', '#C9652A', '#E9A23B'];
    for (let i = 0; i < Math.round(W / 6); i++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * (G - 3));
      p(x, y, 2, 1, fall[i % 3]);
      p(x + 1, y + 1, 1, 1, fall[(i + 1) % 3]);
    }
    // toprak + yapraklar
    p(0, G, W, H - G, '#B98A5D');
    p(0, G, W, 1, '#9A6A3A');
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 5); x < W; x += 5 + Math.floor(r() * 6)) p(x, y, 1, 1, fall[(x + y) % 3]);
    // yaprak yığını (maskotun altında)
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx + 1, ry, rw - 2, rh, '#D9762F');
    p(rx, ry + 1, rw, Math.max(1, rh - 2), '#D9762F');
    for (let x = rx + 1; x < rx + rw - 1; x += 2) p(x, ry + (x % 3 === 0 ? 0 : 1), 1, 1, '#E9A23B');
    for (let x = rx + 2; x < rx + rw - 2; x += 5) p(x, ry + Math.max(1, rh >> 1), 2, 1, '#B5532E');
    // mantarlar (sağda, zeminde)
    const mx = Math.min(W - 10, Math.round(W * 0.62)), my = G + Math.max(1, Math.round((H - G) * 0.3));
    if (H - G >= 8 && mx > rx + rw + 1) {
      p(mx, my, 4, 2, '#C2453E');
      p(mx + 1, my - 1, 2, 1, '#C2453E');
      p(mx + 1, my, 1, 1, '#FFFFFF');
      p(mx + 1, my + 2, 2, 2, '#F2EAD8');
      p(mx + 5, my + 2, 3, 1, '#C2453E');
      p(mx + 6, my + 3, 1, 1, '#F2EAD8');
    }
  },
  // Tospik: göl kenarı bahçesi; açık gök, güneş, sazlar, sağda taş fener yerine çakıl yığını ve tabela,
  // çimende nilüferli küçük gölet (maskotun altında) ve papatyalar
  tospik(p, W, H, G) {
    p(0, 0, W, G, '#D9EEF0');
    const sr = Math.max(2, Math.min(4, G / 7));
    disk(p, W - 9, sr + 2.5, sr, '#F6D365');
    cloud(p, Math.round(W * 0.26), 4, 12, '#FFFFFF');
    if (W > 60) cloud(p, Math.round(W * 0.55), Math.max(3, Math.round(G * 0.28)), 9, '#FFFFFF');
    // uzak çalılar
    for (let x = 0; x < W; x++) {
      const h = Math.max(1, Math.round(3 + 2 * Math.sin(x / 4) + Math.sin(x / 1.7)));
      p(x, G - h, 1, h, '#A5CF8A');
    }
    // sazlar (sol kenar ve ortada)
    const reed = (x: number, h: number) => {
      p(x, G - h, 1, h, '#5E8C3E');
      p(x, G - h - 2, 1, 2, '#8A5A3A');
    };
    reed(1, Math.min(10, G - 6));
    reed(3, Math.min(8, G - 7));
    reed(Math.round(W * 0.55), Math.min(7, G - 8));
    // tabela (sağda): "yavaş ama emin"
    const sx = W - 12;
    if (G >= 18) {
      p(sx + 3, G - 8, 1, 8, '#8A5A3A');
      p(sx, G - 11, 8, 4, '#C9A24A');
      p(sx, G - 11, 8, 1, '#E5B94A');
      p(sx + 1, G - 9, 2, 1, '#6E4A9A');
      p(sx + 4, G - 9, 3, 1, '#6E4A9A');
    }
    // çakıl taşları
    p(W - 18, G - 2, 4, 2, '#B7B5AD');
    p(W - 15, G - 3, 3, 3, '#A9A79F');
    // çimen
    p(0, G, W, H - G, '#8CC872');
    p(0, G, W, 1, '#6FA556');
    const r = rng(41);
    for (let y = G + 2; y < H; y += 2) for (let x = Math.floor(r() * 5); x < W; x += 5 + Math.floor(r() * 6)) p(x, y, 1, 1, '#7BB25E');
    // gölet + nilüfer yaprakları (maskotun altında)
    const rx = 3, rw = Math.round(W * 0.5), ry = G + Math.max(2, Math.round((H - G) * 0.3)), rh = Math.max(3, H - ry - 1);
    p(rx + 1, ry, rw - 2, rh, '#6FB3C9');
    p(rx, ry + 1, rw, Math.max(1, rh - 2), '#6FB3C9');
    p(rx + 2, ry + 1, rw - 4, Math.max(1, rh - 2), '#86C3D6');
    for (let x = rx + 1; x < rx + rw - 1; x += 3) p(x, ry - 1, 2, 1, '#B7A98A');
    for (let x = rx + 5; x < rx + rw - 4; x += 8) {
      const y = ry + Math.max(0, (rh >> 1) - 1);
      p(x, y, 3, 2, '#4F8F3E');
      p(x + 1, y, 1, 1, '#86C3D6');
    }
    if (rw > 20) {
      p(rx + rw - 6, ry + 1, 1, 1, '#F4A3C0');
      p(rx + rw - 7, ry + 2, 3, 1, '#F06A98');
    }
    // papatyalar
    for (let i = 0; i < Math.round((W * (H - G)) / 80); i++) {
      const x = 1 + Math.floor(r() * (W - 2)), y = G + 2 + Math.floor(r() * Math.max(1, H - G - 3));
      if (x >= rx - 1 && x <= rx + rw && y >= ry - 1) continue;
      p(x, y, 1, 1, i % 2 ? '#FFFFFF' : '#F6D365');
    }
  },
};

function sceneBg(key: MascotKey, size: SceneSize): Canvas {
  const [W, H, G] = SCENE_SIZES[size];
  const K = SCENE_KS[size] ?? SCENE_K;
  const c = new Canvas(W * K, H * K);
  SCENES[key]((x, y, w, h, col) => c.rect(Math.round(x * K), Math.round(y * K), Math.round(w * K), Math.round(h * K), col), W, H, G);
  return c;
}

function drawR(c: Canvas, rects: R[], ox: number, oy: number, k: number, flip = false) {
  for (const [x, y, w, h, col] of rects) {
    const xx = flip ? CW - x - w : x;
    c.rect(Math.round((ox + xx) * k), Math.round((oy + y) * k), w * k, h * k, col);
  }
}

/** Maskot + eşyaları, saydam zeminde, kare tuvalinde (SPRITE_W × SPRITE_H birim). pad: denetim için çevresine boşluk. */
/** Ayakları diğerlerinden alçakta biten maskotlar karede bu kadar yukarı alınır (ayaklar y=26'da bitsin). */
const BASE_DY: Partial<Record<MascotKey, number>> = { karafatma: -1, dora: -1, kartopu: -1, bambu: -1, tarcin: -1, tospik: -1 };
/** Kutu ölçümünde birim başına piksel: yarım birimlik (res 2) çizimler de tam ölçülsün. */
const MEASURE_K = 2;

function spriteFull(key: MascotKey, L: Live, k: number, outfit = 'plain', pad = 0): Canvas {
  const c = new Canvas((SPRITE_W + 2 * pad) * k, (SPRITE_H + 2 * pad) * k);
  const s = compose(key, 'calm', outfit, L);
  const x = pad + (L.dx ?? 0), y = pad + (L.dy ?? 0) + (BASE_DY[key] ?? 0);
  drawR(c, s.extras, x, y, k);
  drawR(c, s.figure, x, y, k, L.flip);
  drawR(c, s.over, pad, pad, k);
  return c;
}
/** Dolu piksellerin kutusu (birim; k px/birim). */
function alphaBox(c: Canvas, k: number): Box {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++)
      if (c.px[(y * c.w + x) * 4 + 3]) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x + 1);
        y1 = Math.max(y1, y + 1);
      }
  return { x0: Math.floor(x0 / k), y0: Math.floor(y0 / k), x1: Math.ceil(x1 / k), y1: Math.ceil(y1 / k) };
}
function union(a: Box, b: Box): Box {
  return { x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) };
}
function crop(c: Canvas, b: Box, k: number): Canvas {
  const out = new Canvas((b.x1 - b.x0) * k, (b.y1 - b.y0) * k);
  for (let y = 0; y < out.h; y++) {
    const sy = y + b.y0 * k;
    if (sy < 0 || sy >= c.h) continue;
    for (let x = 0; x < out.w; x++) {
      const sx = x + b.x0 * k;
      if (sx < 0 || sx >= c.w) continue;
      const si = (sy * c.w + sx) * 4, di = (y * out.w + x) * 4;
      for (let q = 0; q < 4; q++) out.px[di + q] = c.px[si + q];
    }
  }
  return out;
}

/** Tuval birimi kısayolları (maskot tuvali 32×30; kare tuvali SPRITE_W × SPRITE_H aynı koordinatlarda). */
const box = (x: number, y: number, w: number, h: number, c: string): R => [x, y, w, h, c];
const yarn = (x: number, y: number): R[] => [box(x, y + 1, 3, 1, '#D9566B'), box(x + 1, y, 1, 3, '#D9566B'), box(x, y, 1, 1, '#B23A50'), box(x + 2, y + 2, 1, 1, '#B23A50'), box(x + 1, y + 1, 1, 1, '#F08A9A'), box(x - 2, y + 2, 2, 1, '#D9566B')];
const acorn = (x: number, y: number): R[] => [box(x + 1, y - 1, 1, 1, '#5A3B26'), box(x, y, 3, 1, '#7A4A22'), box(x, y + 1, 3, 2, '#C98B4A'), box(x + 1, y + 3, 1, 1, '#A8703A')];
/** İnce belli çay bardağı (uygulamadaki 'tea' hareketiyle aynı). */
const tea = (x: number, y: number): R[] => [box(x, y, 3, 1, '#EDE6DA'), box(x, y + 1, 3, 1, '#B5361E'), box(x + 1, y + 2, 1, 1, '#8E2512'), box(x, y + 3, 3, 1, '#B5361E'), box(x, y + 4, 3, 1, '#EDE6DA')];
const ball = (x: number, y: number): R[] => [box(x, y, 3, 3, '#D2423A'), box(x, y + 1, 3, 1, '#FFFFFF'), box(x, y, 1, 1, '#E86A5F')];
const crumbs = (x: number, y: number): R[] => [box(x, y, 1, 1, '#C98B4A'), box(x + 2, y + 2, 1, 1, '#A8703A')];
const carrot = (x: number, y: number): R[] => [box(x, y, 4, 2, '#F08A3C'), box(x + 1, y + 1, 1, 1, '#C9652A'), box(x + 3, y, 1, 1, '#C9652A'), box(x + 4, y - 1, 1, 1, '#7DBA62'), box(x + 5, y - 2, 1, 2, '#5E9E4E'), box(x + 4, y + 1, 2, 1, '#7DBA62')];
const sniff = (x: number, y: number, n: number): R[] => Array.from({ length: n }, (_, i) => box(x - i * 2, y + (i % 2 ? -1 : 1), 1, 1, '#8A857C'));

/** Maskota özgü döngü: her öğe bir kare. */
const ANIMS: Record<MascotKey, Live[]> = {
  // Kedi yün yumağını kovalar
  fistik: [
    { look: [1, 0], over: yarn(29, 24) },
    { dx: 1, look: [1, 0], paws: 'face', over: yarn(31, 24) },
    { dx: 1, look: [1, -1], eyes: 'wide', over: yarn(32, 21) },
    { dx: 2, look: [1, 0], squash: true, paws: 'wave', over: yarn(33, 24) },
    { dx: 1, look: [1, 0], over: yarn(31, 24) },
    { dx: 0, look: [1, 0], squash: true, paws: 'face', over: yarn(29, 24) },
  ],
  // Baykuş başını çevirir, göz kırpar
  bilge: [
    { look: [0, 0] },
    { look: [1, 0] },
    { look: [1, 0], dx: 1 },
    { eyes: 'half' },
    { eyes: 'closed', squash: true },
    { look: [-1, 0], dx: -1 },
  ],
  // Sincap palamut kemirir
  ceviz: [
    { props: acorn(12, 18) },
    { dy: 0, squash: true, props: acorn(12, 17), eyes: 'happy' },
    { props: acorn(12, 16), eyes: 'happy', over: crumbs(11, 22) },
    { squash: true, props: acorn(12, 17), eyes: 'closed', over: crumbs(12, 24) },
    { props: acorn(12, 16), eyes: 'happy', over: crumbs(10, 23) },
    { look: [1, 0], props: acorn(12, 18) },
  ],
  // Kirpi yerleri koklar
  diken: [
    { look: [-1, 0] },
    { dx: -1, look: [-1, 1], over: sniff(10, 21, 2) },
    { dx: -1, squash: true, look: [-1, 1], over: sniff(10, 21, 3) },
    { look: [0, 0] },
    { dx: 1, look: [1, 1], over: sniff(26, 21, 2).map((r) => box(52 - r[0], r[1], 1, 1, r[4])) },
    { dx: 1, squash: true, look: [1, 0] },
  ],
  // Köpek kuyruk sallar, top zıplatır
  karamel: [
    { look: [1, 0], eyes: 'happy', over: ball(29, 24) },
    { look: [1, -1], squash: true, over: ball(29, 20), props: [box(25, 15, 2, 2, '#E2A75A'), box(25, 14, 2, 1, INK), box(27, 15, 1, 2, INK)] },
    { look: [1, -1], over: ball(29, 17) },
    { look: [1, -1], squash: true, over: ball(29, 20), props: [box(25, 15, 2, 2, '#E2A75A'), box(25, 14, 2, 1, INK), box(27, 15, 1, 2, INK)] },
    { look: [1, 0], eyes: 'happy', over: ball(29, 24) },
    { dx: 1, eyes: 'happy', squash: true, paws: 'wave', over: ball(30, 24) },
  ],
  // Tavşan zıplar, kurdelesini düzeltir, havuç kemirir
  pamuk: [
    { look: [1, 0] },
    { squash: true, eyes: 'happy' },
    { dy: -3, eyes: 'happy', paws: 'up' },
    { squash: true, eyes: 'happy', blush: true },
    { paws: 'wave2', look: [1, -1], over: [box(26, 4, 1, 1, '#FFFFFF'), box(25, 5, 3, 1, '#FFFFFF'), box(26, 6, 1, 1, '#FFFFFF'), box(29, 8, 1, 1, '#F06A98')] },
    { eyes: 'closed', blush: true, props: carrot(16, 17), over: crumbs(14, 22).map((r) => box(r[0], r[1], 1, 1, '#F08A3C')) },
  ],
  // Hamamcan çayını yudumlar, keyiflenir, pişkin pişkin bakar
  karafatma: [
    { look: [1, 0] },
    { look: [1, 0], props: tea(24, 17) },
    { eyes: 'closed', props: tea(16, 16), over: [box(17, 14, 1, 2, '#E0D8CC')] },
    { eyes: 'happy', blush: true, props: tea(24, 17), over: [box(25, 14, 1, 2, '#E0D8CC')] },
    { squash: true, look: [-1, 0] },
    { eyes: 'half', look: [1, 0] },
  ],
  // Dora haritaya bakar, yolu bulur, yumruğu havada zıplar: ¡Vámonos!
  dora: [
    { look: [1, 1], props: doraMap(11, 20) },
    { look: [-1, 1], props: doraMap(11, 20) },
    { eyes: 'happy', blush: true, props: doraMap(11, 20), over: star(25, 6) },
    { squash: true, eyes: 'happy' },
    { dy: -1, eyes: 'happy', paws: 'wave2' },
    { eyes: 'happy', paws: 'wave', blush: true },
  ],
  // Kartopu badi badi yürür, buzda kayar, üşüyüp titrer; üstüne kar yağar
  kartopu: [
    { look: [1, 0], over: flake(27, 3) },
    { dx: 1, squash: true, look: [1, 0], over: flake(28, 6) },
    { dx: 2, look: [1, 0], paws: 'wave', over: flake(29, 9) },
    { dx: 3, squash: true, eyes: 'happy', paws: 'up', over: [...flake(27, 12), box(1, 25, 3, 1, '#BFE0F3'), box(4, 25, 2, 1, '#E6F4FB')] },
    { dx: 1, eyes: 'squeeze', blush: true, over: [...flake(26, 4), box(4, 13, 1, 1, '#9CC9E8'), box(3, 15, 1, 1, '#9CC9E8')] },
    { dx: -1, eyes: 'squeeze', blush: true, over: [...flake(27, 7), box(27, 13, 1, 1, '#9CC9E8'), box(28, 15, 1, 1, '#9CC9E8')] },
  ],
  // Bambu bambu kemirir, esner, sırtüstü yuvarlanır gibi keyiflenir
  bambu: [
    { look: [1, 0], props: bambooStalk(24, 11) },
    { squash: true, eyes: 'happy', props: bambooStalk(24, 10), over: leafBits(17, 22) },
    { eyes: 'closed', props: bambooStalk(24, 12), over: leafBits(15, 23) },
    { squash: true, eyes: 'happy', blush: true, props: bambooStalk(24, 10), over: leafBits(18, 24) },
    { eyes: 'closed', paws: 'stretch', over: zz(23, 5) },
    { eyes: 'half', look: [1, 0], over: zz(25, 4) },
  ],
  // Tarçın yeri koklar, iz bulur, göz kırpar; arkasında yapraklar uçuşur
  tarcin: [
    { look: [-1, 1] },
    { dx: -1, squash: true, look: [-1, 1], over: sniff(10, 21, 3) },
    { look: [1, 0], eyes: 'wide', over: leaves(26, 6) },
    { dx: 1, eyes: 'happy', paws: 'wave', over: leaves(27, 10) },
    { squash: true, eyes: 'happy', blush: true, over: leaves(25, 15) },
    { look: [1, 0], eyes: 'half', over: leaves(26, 20) },
  ],
  // Tospik ağır ağır sağa sola bakar, başını sallar, bir papatya bulur
  tospik: [
    { look: [-1, 0] },
    { look: [0, 0] },
    { look: [1, 0] },
    { squash: true, eyes: 'happy' },
    { dx: 1, look: [1, 1], eyes: 'half', over: daisy(28, 23) },
    { dx: 1, eyes: 'happy', blush: true, over: [...daisy(28, 23), ...star(27, 6)] },
  ],
};

/** Kar tanesi, bambu sapı, kemirilen yaprak kırıntısı, uyku harfleri, uçuşan yapraklar, papatya. */
function flake(x: number, y: number): R[] {
  return [box(x + 1, y, 1, 3, '#9CC9E8'), box(x, y + 1, 3, 1, '#9CC9E8'), box(x + 1, y + 1, 1, 1, '#FFFFFF')];
}
function bambooStalk(x: number, y: number): R[] {
  return [
    box(x, y, 2, 11, '#7FB069'), box(x, y, 1, 11, '#93C27C'), box(x, y + 4, 2, 1, '#4F7F3E'), box(x, y + 8, 2, 1, '#4F7F3E'),
    box(x + 2, y + 1, 3, 1, '#5E9A4A'), box(x + 4, y, 2, 1, '#5E9A4A'), box(x - 3, y + 5, 3, 1, '#5E9A4A'),
  ];
}
function leafBits(x: number, y: number): R[] {
  return [box(x, y, 1, 1, '#7FB069'), box(x + 2, y + 2, 1, 1, '#5E9A4A')];
}
function zz(x: number, y: number): R[] {
  return [box(x, y, 3, 1, '#8A857C'), box(x + 1, y + 1, 1, 1, '#8A857C'), box(x, y + 2, 3, 1, '#8A857C'), box(x + 4, y - 3, 2, 1, '#B5B0A6'), box(x + 4, y - 2, 1, 1, '#B5B0A6'), box(x + 4, y - 1, 2, 1, '#B5B0A6')];
}
function leaves(x: number, y: number): R[] {
  return [box(x, y, 2, 1, '#E0873E'), box(x + 1, y + 1, 1, 1, '#C9652A'), box(x + 4, y + 3, 2, 1, '#E9A23B'), box(x + 4, y + 4, 1, 1, '#C9652A')];
}
function daisy(x: number, y: number): R[] {
  return [box(x + 1, y, 1, 1, '#FFFFFF'), box(x, y + 1, 3, 1, '#FFFFFF'), box(x + 1, y + 1, 1, 1, '#F6D365'), box(x + 1, y + 2, 1, 1, '#FFFFFF'), box(x + 1, y + 3, 1, 1, '#5E9E4E')];
}

/** Kâşif haritası (uygulamadaki 'map' hareketiyle aynı) ve küçük yıldız. */
function doraMap(x: number, y: number): R[] {
  return [
    box(x, y, 10, 6, '#F3E3B5'), box(x, y + 6, 10, 1, '#C9A86A'), box(x + 3, y, 1, 6, '#E6D29C'), box(x + 6, y, 1, 6, '#E6D29C'),
    box(x + 6, y + 1, 3, 2, '#7DB36A'), box(x + 1, y + 4, 1, 1, '#D2423A'), box(x + 3, y + 3, 1, 1, '#D2423A'), box(x + 5, y + 3, 1, 1, '#D2423A'),
    box(x + 7, y + 3, 1, 1, '#D2423A'), box(x + 8, y + 4, 1, 1, '#D2423A'), box(x + 7, y + 5, 1, 1, '#D2423A'),
  ];
}
function star(x: number, y: number): R[] {
  return [box(x + 1, y, 1, 1, '#E5B94A'), box(x, y + 1, 3, 1, '#E5B94A'), box(x + 1, y + 2, 1, 1, '#E5B94A')];
}

/** "Yazmaya gidiyorum": ajanda kolunun altında, yana bakıp yola koyulmuş. */
const WRITE: Live = { look: [1, 0], dx: 2, over: [box(30, 6, 1, 1, '#8A857C'), box(32, 5, 1, 1, '#8A857C'), box(34, 4, 1, 1, '#8A857C')] };
/** "Not aldım! ✓": mutlu gözler, kalkık patiler, yeşil onay işareti. */
const CHECK: R[] = [box(25, 5, 1, 1, '#3F8F6B'), box(26, 6, 1, 1, '#3F8F6B'), box(27, 7, 1, 1, '#3F8F6B'), box(28, 6, 1, 1, '#3F8F6B'), box(29, 5, 1, 1, '#3F8F6B'), box(30, 4, 1, 1, '#3F8F6B'), box(31, 3, 1, 1, '#3F8F6B'), box(26, 5, 1, 1, '#5DB58A'), box(28, 5, 1, 1, '#5DB58A'), box(30, 3, 1, 1, '#5DB58A')];
const NOTED: Live = { eyes: 'happy', paws: 'up', blush: true, over: [...CHECK, box(2, 6, 1, 1, '#E5B94A'), box(4, 2, 1, 1, '#E5B94A')] };

/** Dizinli (palet) PNG: ≤ 256 renkte RGBA'dan çok daha küçük. Satırlar "Up" süzgeciyle (tekrarlanan satırlar sıfırlanır). */
function encodePngIndexed(w: number, h: number, rgba: Uint8ClampedArray): Buffer | null {
  const index = new Map<number, number>();
  const colors: number[] = [];
  const idx = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = rgba[i * 4 + 3];
    // Tam saydam piksellerin rengi önemsiz: hepsi tek girdi.
    const key = a === 0 ? 0 : ((rgba[i * 4] << 24) | (rgba[i * 4 + 1] << 16) | (rgba[i * 4 + 2] << 8) | a) >>> 0;
    let n = index.get(key);
    if (n === undefined) {
      if (colors.length >= 256) return null;
      n = colors.length;
      index.set(key, n);
      colors.push(key);
    }
    idx[i] = n;
  }
  // Saydam girdiler başa: tRNS yalnız onları taşır.
  const order = colors.map((_, i) => i).sort((a, b) => ((colors[a] & 255) === 255 ? 1 : 0) - ((colors[b] & 255) === 255 ? 1 : 0) || a - b);
  const remap = new Uint8Array(colors.length);
  order.forEach((old, i) => (remap[old] = i));
  const plte = Buffer.alloc(colors.length * 3);
  const alphas: number[] = [];
  order.forEach((old, i) => {
    const c = colors[old];
    plte[i * 3] = c >>> 24;
    plte[i * 3 + 1] = (c >>> 16) & 255;
    plte[i * 3 + 2] = (c >>> 8) & 255;
    if ((c & 255) !== 255) alphas.push(c & 255);
  });
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w + 1)] = 2; // Up
    for (let x = 0; x < w; x++) {
      const cur = remap[idx[y * w + x]];
      const up = y ? remap[idx[(y - 1) * w + x]] : 0;
      raw[y * (w + 1) + 1 + x] = (cur - up) & 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 3; // palet
  const parts = [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('PLTE', plte)];
  if (alphas.length) parts.push(chunk('tRNS', Buffer.from(alphas)));
  parts.push(chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}
/** Araç görselleri: palete sığarsa dizinli, sığmazsa RGBA. */
function pngSmall(c: Canvas): Buffer {
  return encodePngIndexed(c.w, c.h, c.px) ?? c.png();
}

/** Yuvarlak köşe maskesi (kenarı yumuşatılmış). */
function roundMask(c: Canvas, r: number) {
  const N = 4;
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++) {
      if ((x >= r && x < c.w - r) || (y >= r && y < c.h - r)) continue;
      let n = 0;
      for (let sy = 0; sy < N; sy++)
        for (let sx = 0; sx < N; sx++) {
          const px = x + (sx + 0.5) / N, py = y + (sy + 0.5) / N;
          const qx = Math.max(r - px, 0, px - (c.w - r));
          const qy = Math.max(r - py, 0, py - (c.h - r));
          if (qx * qx + qy * qy <= r * r) n++;
        }
      const i = (y * c.w + x) * 4 + 3;
      c.px[i] = Math.round((c.px[i] * n) / (N * N));
    }
}

/**
 * Gizli toplamlarda (uygulamadaki "spy" kıyafeti: fötr şapka, güneş gözlüğü, yaka) yazma pozu ajandayı da tutar.
 * Yalnız bu betikte tanımlanır; uygulamadaki dolapta görünmez.
 */
OUTFITS.spyPlanner ??= { ...OUTFITS.spy, hold: OUTFITS.planner.hold };
/** Kıyafetli yazma pozu: giyilen kıyafet + koltuk altında ajanda (yalnız bu betikte tanımlanır). */
function withPlanner(k: MascotKey, worn: string): string {
  const id = `gen_${k}_${worn.replace(/\W/g, '_')}_planner`;
  OUTFITS[id] ??= { ...outfitFor(k, worn), hold: OUTFITS.planner.hold };
  return id;
}

/**
 * Bir maskotun tüm kareleri ve büstleri, sade ve gizli ajan ("_spy") takımı olarak.
 * Bir takımdaki kareler aynı kutuyla kırpılır (ViewFlipper'da kayma olmaz).
 *   widget_anim_<k>_<0..5|write|noted>.png, widget_anim_<k>_spy_<0..5|write|noted>.png
 *   widget_bust_<k>[_write|_noted].png,     widget_bust_<k>_spy[_write|_noted].png
 */
function widgetSprites(k: MascotKey, wear = 'plain') {
  const frames = ANIMS[k];
  // Dosya adı: sade için widget_anim_<k>…, kıyafetli için widget_anim_<k>_o_<kıyafet>… (CepWidgetProvider adla arar)
  const tag = wear === 'plain' ? k : `${k}_o_${wear}`;
  if (frames.length !== ANIM_FRAMES) throw new Error(`${k}: ${ANIM_FRAMES} kare olmalı`);
  for (const spy of [false, true]) {
    const sfx = spy ? '_spy' : '';
    // Giyilen: sade → 'plain' / 'spy'; kıyafetli → kıyafet / ajan kılığı üstünde ('spy+<kıyafet>'). Yazma pozu ajandayı da tutar.
    const worn = wear === 'plain' ? (spy ? 'spy' : 'plain') : spy ? SPY_OVER + wear : wear;
    const writing = wear === 'plain' ? (spy ? 'spyPlanner' : 'planner') : withPlanner(k, worn);
    const items: [string, Live, string][] = [...frames.map((L, i): [string, Live, string] => [String(i), L, worn]), ['write', WRITE, writing], ['noted', NOTED, worn]];
    let b: Box | null = null;
    for (const [, L, o] of items) {
      const PAD = 6;
      const raw = alphaBox(spriteFull(k, L, MEASURE_K, o, PAD), MEASURE_K);
      const bb: Box = { x0: raw.x0 - PAD, y0: raw.y0 - PAD, x1: raw.x1 - PAD, y1: raw.y1 - PAD };
      b = b ? union(b, bb) : bb;
    }
    // Kıyafetli karelerde ayakların altına sarkan tek satır (ör. kirpinin atkı ucu) alttan kırpılabilir; ayaklar zeminde kalır.
    const yMax = wear === 'plain' ? SPRITE_H : SPRITE_H + 1;
    if (!b || b.x0 < 0 || b.y0 < 0 || b.x1 > SPRITE_W || b.y1 > yMax) throw new Error(`${tag}${sfx}: kare tuvale sığmıyor ${JSON.stringify(b)}`);
    const fb: Box = { x0: Math.max(0, b.x0 - 1), y0: Math.max(0, b.y0 - 1), x1: Math.min(SPRITE_W, b.x1 + 1), y1: SPRITE_H };
    for (const [name, L, o] of items) write(join(RES, `drawable-nodpi/widget_anim_${tag}${sfx}_${name}.png`), pngSmall(crop(spriteFull(k, L, SPRITE_K, o), fb, SPRITE_K)));

    // Büst (küçük araç): baş + omuzlar, boynun biraz altında kesilir ve başın çevresine dar kırpılır
    // (≈ kare oran: aracın yüksekliğinin ≈ %88'ini kaplarken tutara yer kalır). Her poz kendi kutusuyla kırpılır.
    const { head, neck } = CHARACTERS[k].anchors;
    const bottom = OY + neck.y + 3 + (BASE_DY[k] ?? 0);
    const cx = OX + head.x;
    const busts: [string, Live, string][] = [['', frames[0], worn], ['_write', WRITE, writing], ['_noted', NOTED, worn]];
    for (const [suffix, L, o] of busts) {
      const region: Box = { x0: Math.max(0, cx - 10), y0: 0, x1: Math.min(SPRITE_W, cx + 11), y1: bottom };
      const x = alphaBox(crop(spriteFull(k, { ...L, over: [] }, MEASURE_K, o), region, MEASURE_K), MEASURE_K);
      const cb: Box = { x0: Math.max(0, region.x0 + x.x0 - 1), y0: Math.max(0, x.y0 - 1), x1: Math.min(SPRITE_W, region.x0 + x.x1 + 1), y1: bottom };
      write(join(RES, `drawable-nodpi/widget_bust_${tag}${sfx}${suffix}.png`), pngSmall(crop(spriteFull(k, L, SPRITE_K, o), cb, SPRITE_K)));
    }
  }
}

const GEN_NOTE = '<!-- scripts/gen-android-icons.ts tarafından üretildi; elle düzenleme. -->';
/**
 * Dokunulabilir şekil: <ripple> içinde (basınca maskot şeklinde yarı saydam mürekkep dalgası). Dalga, şeklin
 * kendisiyle sınırlanır (maske katmanı yok → çocuk katmanın alfası).
 */
function rippleXml(ripple: string, shape: string, oval = false): string {
  const body = shape
    .split('\n')
    .filter(Boolean)
    .map((l) => '        ' + l)
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>\n${GEN_NOTE}\n<ripple xmlns:android="http://schemas.android.com/apk/res/android" android:color="${ripple}">\n    <item>\n        <shape android:shape="${oval ? 'oval' : 'rectangle'}">\n${body}\n        </shape>\n    </item>\n</ripple>\n`;
}
function shapeXml(body: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>\n${GEN_NOTE}\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n${body}</shape>\n`;
}

/** Çerçeve: maskot renginin biraz koyusu (duvar kâğıdından ayırır). */
const FRAME_DARKEN = 0.22;

/**
 * Maskot renginde düğmeler: renk kaynakları + dalgalı (ripple) şekiller + çerçeve. Kontrast ≥ 4.5 değilse üretim durur.
 * Dolu düğmede dalga, yazı rengine göre açık (#4DFFFFFF) ya da koyu (#33000000); saydam tonlularda @color/widget_ripple.
 */
function widgetButtons() {
  const light: string[] = [], dark: string[] = [];
  for (const k of ANDROID_KEYS) {
    const { btn, ink } = WIDGET_BTN[k];
    const softL = mix(SOFT_BASE.light, btn, SOFT_MIX.light), softD = mix(SOFT_BASE.dark, btn, SOFT_MIX.dark);
    const checks: [string, string, string][] = [[btn, ink, 'düğme'], [softL, WIDGET_INK.light, 'açık ikincil'], [softD, WIDGET_INK.dark, 'koyu ikincil']];
    for (const [a, c, n] of checks) if (contrast(a, c) < 4.5) throw new Error(`${k}: ${n} kontrastı düşük (${contrast(a, c).toFixed(2)})`);
    const frame = mix(btn, '#000000', FRAME_DARKEN);
    light.push(
      `    <color name="widget_btn_${k}">${btn}</color>`,
      `    <color name="widget_btn_ink_${k}">${ink}</color>`,
      `    <color name="widget_soft_${k}">#${SOFT_ALPHA}${softL.slice(1)}</color>`,
      `    <color name="widget_frame_${k}">${frame}</color>`,
    );
    dark.push(`    <color name="widget_soft_${k}">#${SOFT_ALPHA}${softD.slice(1)}</color>`);
    const inkRipple = luminance(ink) > 0.5 ? '#4DFFFFFF' : '#33000000';
    const edge = '    <stroke android:width="1dp" android:color="#38FFFFFF" />\n';
    write(join(RES, `drawable/widget_btn_${k}.xml`), rippleXml(inkRipple, `    <solid android:color="@color/widget_btn_${k}" />\n${edge}    <corners android:radius="100dp" />\n`));
    write(join(RES, `drawable/widget_fab_${k}.xml`), rippleXml(inkRipple, `    <solid android:color="@color/widget_btn_${k}" />\n${edge}`, true));
    write(join(RES, `drawable/widget_btn_soft_${k}.xml`), rippleXml('@color/widget_ripple', `    <solid android:color="@color/widget_soft_${k}" />\n    <stroke android:width="1.5dp" android:color="@color/widget_btn_${k}" />\n    <corners android:radius="100dp" />\n`));
    write(join(RES, `drawable/widget_chip_${k}.xml`), rippleXml('@color/widget_ripple', `    <solid android:color="@color/widget_soft_${k}" />\n    <stroke android:width="1dp" android:color="@color/widget_btn_${k}" />\n    <corners android:radius="100dp" />\n`));
    // Kök zemini: dolu çerçeve rengi; sahne 2 dp içeride (widget_inner) durduğundan kenarda 2 dp'lik çizgi kalır.
    write(join(RES, `drawable/widget_frame_${k}.xml`), shapeXml(`    <solid android:color="@color/widget_frame_${k}" />\n    <corners android:radius="@dimen/widget_radius" />\n`));
  }
  const res = (comment: string, lines: string[]) => `<?xml version="1.0" encoding="utf-8"?>\n<!-- scripts/gen-android-icons.ts tarafından üretildi: ${comment} -->\n<resources>\n${lines.join('\n')}\n</resources>\n`;
  write(join(RES, 'values/widget_mascot_colors.xml'), res('araç düğmeleri maskotun renginde (WIDGET_BTN); ikincil düğme/çip saydam tonu; çerçeve biraz koyusu.', light));
  write(join(RES, 'values-night/widget_mascot_colors.xml'), res('koyu temada ikincil düğme/çip tonu.', dark));
}

/** Araç önizlemesi (Android 11 ve öncesi araç seçicisi; 12+ previewLayout'u gösterir): orta düzen, Fıstık. */
function widgetPreview(): Buffer {
  const K = 8, k = 3; // sahne birimi 8 px; ≈ 3 px / dp
  const [W, H, G] = SCENE_SIZES.wide;
  const c = new Canvas(W * K, H * K);
  SCENES[DEFAULT_KEY]((x, y, w, h, col) => c.rect(Math.round(x * K), Math.round(y * K), Math.round(w * K), Math.round(h * K), col), W, H, G);
  const sk = 11;
  const sprite = spriteFull(DEFAULT_KEY, ANIMS[DEFAULT_KEY][0], sk);
  const sb = alphaBox(sprite, sk);
  const sx = 14 * k, sy = c.h - 8 * k - (SPRITE_H - sb.y0) * sk;
  for (let y = sb.y0 * sk; y < SPRITE_H * sk; y++)
    for (let x = sb.x0 * sk; x < sb.x1 * sk; x++) {
      const i = (y * sprite.w + x) * 4;
      if (sprite.px[i + 3]) c.rect(sx + x - sb.x0 * sk, sy + y - sb.y0 * sk, 1, 1, '#' + [0, 1, 2].map((q) => sprite.px[i + q].toString(16).padStart(2, '0')).join(''));
    }
  const px = Math.round(c.w * 0.5), pw = c.w - px - 10 * k;
  c.roundRect(px, 10 * k, pw, 70 * k, 16 * k, '#FBF6EE');
  c.roundRect(px + 12 * k, 22 * k, 70 * k, 9 * k, 4 * k, '#B9B0A2');
  c.roundRect(px + 12 * k, 36 * k, Math.min(pw - 24 * k, 120 * k), 20 * k, 7 * k, '#23201B');
  c.roundRect(px + 12 * k, 61 * k, 90 * k, 9 * k, 4 * k, '#B9B0A2');
  const by = c.h - 10 * k - 36 * k, bw = (pw - 8 * k) / 2;
  c.roundRect(px, by, bw, 36 * k, 18 * k, WIDGET_BTN[DEFAULT_KEY].btn);
  c.roundRect(px + bw + 8 * k, by, bw, 36 * k, 18 * k, WIDGET_BTN[DEFAULT_KEY].btn);
  c.roundRect(px + bw + 8 * k + 2 * k, by + 2 * k, bw - 4 * k, 32 * k, 16 * k, mix(SOFT_BASE.light, WIDGET_BTN[DEFAULT_KEY].btn, SOFT_MIX.light));
  roundMask(c, 22 * k);
  return c.png();
}

function widgetAssets() {
  for (const k of ANDROID_KEYS) {
    for (const size of Object.keys(SCENE_SIZES) as SceneSize[]) write(join(RES, `drawable-nodpi/widget_scene_${k}_${size}.png`), pngSmall(sceneBg(k, size)));
    widgetSprites(k);
    // Dolaptaki her kıyafet (maskota özel olanlar dahil): araç seçilen kıyafeti giyer
    for (const o of wardrobeFor(k)) if (o !== 'plain') widgetSprites(k, o);
  }
  widgetButtons();
  write(join(RES, 'drawable-nodpi/widget_preview.png'), widgetPreview());
}

function main() {
  if (!existsSync(RES)) throw new Error(`Android projesi bulunamadı: ${RES}`);

  // Maskot başına başlatıcı simgeleri + zemin renkleri
  const colors = ANDROID_KEYS.map((k) => `    <color name="ic_launcher_bg_${k}">${CHARACTERS[k].palette.iconBg}</color>`).join('\n');
  write(join(RES, 'values/ic_launcher_mascots.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<!-- scripts/gen-android-icons.ts tarafından üretildi: maskot simgelerinin zemini (palette.iconBg). -->\n<resources>\n${colors}\n</resources>\n`);
  for (const k of ANDROID_KEYS) launcherSet(`ic_launcher_${k}`, k, CHARACTERS[k].palette.iconBg, `ic_launcher_bg_${k}`);

  // Varsayılan simge (uygulama bilgisi, eski başlatıcılar): Fıstık, kâğıt zemin (@color/ic_launcher_background)
  launcherSet('ic_launcher', DEFAULT_KEY, PAPER, 'ic_launcher_background');

  // Açılış ekranı
  // Yatay boyutlar (Capacitor şablonundakiyle aynı); dikey olanlar bunların tersi.
  const LAND: Record<string, [number, number]> = { mdpi: [480, 320], hdpi: [800, 480], xhdpi: [1280, 720], xxhdpi: [1600, 960], xxxhdpi: [1920, 1280] };
  const splashSizes: [string, number, number][] = [['drawable', 480, 320]];
  for (const [dn] of DENSITIES) {
    const [lw, lh] = LAND[dn];
    splashSizes.push([`drawable-land-${dn}`, lw, lh], [`drawable-port-${dn}`, lh, lw]);
  }
  for (const [dir, w, h] of splashSizes) write(join(RES, `${dir}/splash.png`), splash(w, h));

  // Ana ekran aracı
  for (const k of ANDROID_KEYS) write(join(RES, `drawable-nodpi/widget_mascot_${k}.png`), widgetMascot(k));
  widgetAssets();
  // Eski düzenin artık kullanılmayan görselleri
  for (const f of readdirSync(join(RES, 'drawable-nodpi'))) if (f.startsWith('widget_clawd') || f.startsWith('widget_pose_')) rmSync(join(RES, 'drawable-nodpi', f));

  // Web / PWA
  write(join(PUBLIC, 'icon-180.png'), webIcon(180));
  write(join(PUBLIC, 'icon-192.png'), webIcon(192));
  write(join(PUBLIC, 'icon-512.png'), webIcon(512));
  write(join(PUBLIC, 'icon.svg'), webSvg());

  console.log(`${written} dosya yazıldı.`);
}

main();
