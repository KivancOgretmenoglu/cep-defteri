/**
 * Play Store yönlendirme sayfasının (site/indir/) maskot görsellerini ve verisini uygulamanın kendi
 * çiziminden (src/mascot) üretir; maskotlar değişirse yeniden çalıştır:
 *
 *   npx tsx scripts/gen-indir.ts
 *
 * Maskotlar satır içi SVG değil PNG'dir: bazı uygulama içi tarayıcılar (ör. Google uygulaması) sayfayı
 * zorla koyulaştırırken SVG'nin siyah çizgilerini metin gibi açık renge çeviriyor, gözler kayboluyordu.
 * Renkli raster görsellere bu koyulaştırma dokunmaz.
 *
 * Üretilenler: site/indir/maskot/<anahtar>-<poz>.png (poz: idle, wave, wave2; 8× büyütülmüş, keskin),
 * sayfadaki `/*MASCOTS*\/ … /*END*\/` verisi, simge.png (public/icon-192.png) ve paylas.png (Play tanıtım görseli).
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { CHARACTERS, MASCOT_KEYS } from '../src/mascot/characters';
import { CH, CW, compose, type MascotLive, type R } from '../src/mascot/render';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'site/indir');
const PAGE = join(DIR, 'index.html');
const SCALE = 8;

// ── Küçük PNG kodlayıcı (RGBA, filtresiz; gen-android-icons.ts ile aynı yaklaşım) ──
const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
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
function png(rects: R[]): Buffer {
  const w = CW * SCALE;
  const h = CH * SCALE;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (const [rx, ry, rw, rh, fill] of rects) {
    const n = parseInt(fill.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    for (let y = Math.max(0, ry * SCALE); y < Math.min(h, (ry + rh) * SCALE); y++)
      for (let x = Math.max(0, rx * SCALE); x < Math.min(w, (rx + rw) * SCALE); x++) {
        const i = y * (w * 4 + 1) + 1 + x * 4;
        raw[i] = r;
        raw[i + 1] = g;
        raw[i + 2] = b;
        raw[i + 3] = 255;
      }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const POSES: Record<string, MascotLive> = { idle: {}, wave: { paws: 'wave' }, wave2: { paws: 'wave2' } };
mkdirSync(join(DIR, 'maskot'), { recursive: true });
let bytes = 0;
const data: Record<string, unknown> = {};
for (const k of MASCOT_KEYS) {
  const ch = CHARACTERS[k];
  const p = ch.palette;
  for (const [pose, live] of Object.entries(POSES)) {
    const buf = png(compose(k, 'happy', 'plain', live).figure);
    bytes += buf.length;
    writeFileSync(join(DIR, 'maskot', `${k}-${pose}.png`), buf);
  }
  data[k] = {
    name: ch.name.tr,
    kind: ch.species.tr,
    intro: ch.intro.tr,
    pal: { accent: p.accent, soft: p.soft, line: p.line, paper: p.paper, darkAccent: p.darkAccent, darkSoft: p.darkSoft, darkLine: p.darkLine },
  };
}

let html = readFileSync(PAGE, 'utf8');
html = html.replace(/\/\*MASCOTS\*\/[\s\S]*?\/\*END\*\//, () => `/*MASCOTS*/var M = ${JSON.stringify(data)};/*END*/`);
writeFileSync(PAGE, html);

copyFileSync(join(ROOT, 'public/icon-192.png'), join(DIR, 'simge.png'));
copyFileSync(join(ROOT, 'docs/play-store/graphics/feature-tr.png'), join(DIR, 'paylas.png'));
console.log(`${PAGE} güncellendi (${(html.length / 1024).toFixed(1)} KB), maskot PNG'leri ${(bytes / 1024).toFixed(1)} KB`);
