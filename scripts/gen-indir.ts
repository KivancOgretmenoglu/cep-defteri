/**
 * Play Store yönlendirme sayfasının (site/indir/index.html) maskot verisini uygulamanın kendi
 * çiziminden (src/mascot) üretir; maskotlar değişirse yeniden çalıştır:
 *
 *   npx tsx scripts/gen-indir.ts
 *
 * Sayfadaki `/*MASCOTS*\/ … /*END*\/` ve `<!--HERO-->…<!--/HERO-->` arasını yeniden yazar,
 * simgeyi (public/icon.svg) ve paylaşım görselini (Play tanıtım görseli) yanına kopyalar.
 */
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHARACTERS, MASCOT_KEYS } from '../src/mascot/characters';
import { compose, type R } from '../src/mascot/render';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'site/indir');
const PAGE = join(DIR, 'index.html');

/** Dikdörtgenleri renge göre tek path'te toplar (aynı görüntü, çok daha küçük). */
function paths(rs: R[]): string {
  const order: string[] = [];
  const by: Record<string, string> = {};
  for (const [x, y, w, h, c] of rs) {
    if (!(c in by)) {
      by[c] = '';
      order.push(c);
    }
    by[c] += `M${x} ${y}h${w}v${h}h${-w}z`;
  }
  return order.map((c) => `<path fill="${c}" d="${by[c]}"/>`).join('');
}

const data: Record<string, unknown> = {};
for (const k of MASCOT_KEYS) {
  const ch = CHARACTERS[k];
  const p = ch.palette;
  data[k] = {
    name: ch.name.tr,
    kind: ch.species.tr,
    intro: ch.intro.tr,
    pal: { accent: p.accent, soft: p.soft, line: p.line, paper: p.paper, darkAccent: p.darkAccent, darkSoft: p.darkSoft, darkLine: p.darkLine },
    idle: paths(compose(k, 'happy', 'plain').figure),
    wave: paths(compose(k, 'happy', 'plain', { paws: 'wave' }).figure),
    wave2: paths(compose(k, 'happy', 'plain', { paws: 'wave2' }).figure),
  };
}

const fistik = `<svg viewBox="0 0 32 30" shape-rendering="crispEdges" aria-hidden="true">${(data.fistik as { idle: string }).idle}</svg>`;
let html = readFileSync(PAGE, 'utf8');
html = html.replace(/\/\*MASCOTS\*\/[\s\S]*?\/\*END\*\//, () => `/*MASCOTS*/var M = ${JSON.stringify(data)};/*END*/`);
html = html.replace(/<!--HERO-->[\s\S]*?(<!--\/HERO-->)?(?=<\/div>)/, () => `<!--HERO-->${fistik}<!--/HERO-->`);
writeFileSync(PAGE, html);

copyFileSync(join(ROOT, 'public/icon.svg'), join(DIR, 'simge.svg'));
copyFileSync(join(ROOT, 'docs/play-store/graphics/feature-tr.png'), join(DIR, 'paylas.png'));
console.log(`${PAGE} güncellendi (${(html.length / 1024).toFixed(1)} KB)`);
