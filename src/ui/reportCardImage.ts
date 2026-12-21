/**
 * Ay karnesinin paylaşılan resmi: uygulamadaki karnenin aynısı (maskot + konuşma balonu, renkli 2×2 kutucuklar,
 * bütçe çubuğu, kategori halkası, kayıt günleri, çipler) tek bir PNG'de. Renkler o anki temadan (açık/koyu,
 * maskot) okunur; tutar metinleri çağıran taraftan biçimlenmiş gelir (gizle modunda maskeli).
 * Simgeler ve maskot ekrandaki SVG'lerden kopyalanır; bulunamayan simge atlanır, resim yine çıkar.
 */
import type { DonutSlice } from './donut';

export type CardTileKind = 'income' | 'spend' | 'invest' | 'net';

export interface CardImageInput {
  header: string;
  title: string;
  mascotSvg: SVGSVGElement | null;
  mascotName: string;
  cheer: string | null;
  comment: string;
  tiles: { kind: CardTileKind; label: string; value: string; icon: SVGSVGElement | null }[];
  budget: { label: string; text: string; pct: number } | null;
  categories: {
    title: string;
    centerLabel: string;
    centerValue: string;
    slices: (DonutSlice & { label: string; pct: string; icon: SVGSVGElement | null })[];
  } | null;
  days: { title: string; on: boolean[] };
  chips: { text: string; color: string | null; icon: SVGSVGElement | null }[];
  notes: string[];
}

const W = 1080;
const OUT = 44; // kâğıt kenarı
const PAD = 60; // kart içi
const X0 = OUT + PAD;
const CW = W - 2 * X0;
const DISPLAY = '"Bricolage Grotesque Variable", "Bricolage Grotesque", system-ui, sans-serif';
const BODY = '"Atkinson Hyperlegible Next Variable", "Atkinson Hyperlegible Next", system-ui, sans-serif';

type RGB = [number, number, number];

function parseColor(s: string): RGB | null {
  const v = s.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, (c) => c + c) : hex[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(v);
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3]];
  const srgb = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(v);
  if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255];
  return null;
}

const css = ([r, g, b]: RGB) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] * t + b[0] * (1 - t), a[1] * t + b[1] * (1 - t), a[2] * t + b[2] * (1 - t)];

/** Temanın renkleri: CSS değişkenlerini çözülmüş renk olarak okur; okunamazsa açık temanın değeri. */
function palette() {
  const fallback: Record<string, string> = {
    paper: '#f4efe6', surface: '#fffdf8', 'surface-2': '#efe8db', ink: '#23201b', 'ink-2': '#5b5448', 'ink-3': '#7d7567',
    line: '#e2d9c8', accent: '#c4542f', 'accent-soft': '#f7e0d3', pos: '#2c7550', invest: '#2b7178', 'invest-soft': '#dcecea',
    warn: '#a8661a', 'warn-soft': '#f6e6c9', danger: '#b03a2e',
  };
  const probe = document.createElement('i');
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const out: Record<string, RGB> = {};
  for (const k of Object.keys(fallback)) {
    probe.style.color = '';
    probe.style.color = `var(--${k}, ${fallback[k]})`;
    out[k] = parseColor(getComputedStyle(probe).color) ?? parseColor(fallback[k])!;
  }
  probe.remove();
  return out;
}

function svgToImage(svg: SVGSVGElement, w: number, h: number, color?: string): Promise<HTMLImageElement> {
  const c = svg.cloneNode(true) as SVGSVGElement;
  c.setAttribute('width', String(w));
  c.setAttribute('height', String(h));
  c.removeAttribute('class');
  c.removeAttribute('style');
  if (color) {
    c.setAttribute('color', color);
    c.style.color = color;
  }
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
  return img.decode().then(() => img);
}

async function drawIcon(g: CanvasRenderingContext2D, svg: SVGSVGElement | null, x: number, y: number, size: number, color: string) {
  if (!svg) return;
  try {
    g.drawImage(await svgToImage(svg, size, size, color), x, y, size, size);
  } catch {
    /* simge çizilemezse yalnız kutusu kalır */
  }
}

function lines(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > max && line) {
      out.push(line);
      line = w;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
}

/** Metni genişliğe sığdırır: yazı küçülür, yine sığmazsa sonu "…" olur. */
function fitText(g: CanvasRenderingContext2D, text: string, weight: number, size: number, family: string, max: number, min = size * 0.6): string {
  let s = size;
  g.font = `${weight} ${s}px ${family}`;
  while (g.measureText(text).width > max && s > min) {
    s -= 2;
    g.font = `${weight} ${s}px ${family}`;
  }
  if (g.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t + '…';
}

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Sabit tohumlu, tekrar edilebilir "piksel konfeti" (maskotun piksel diliyle aynı). */
function confetti(g: CanvasRenderingContext2D, colors: string[], box: [number, number, number, number], n: number, seed: number, avoid?: [number, number, number, number]) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const [bx, by, bw, bh] = box;
  for (let i = 0; i < n; i++) {
    const x = bx + rnd() * bw;
    const y = by + rnd() * bh;
    const size = 8 + Math.floor(rnd() * 3) * 5;
    const col = colors[Math.floor(rnd() * colors.length)];
    if (avoid && x > avoid[0] - size && x < avoid[0] + avoid[2] && y > avoid[1] - size && y < avoid[1] + avoid[3]) continue;
    g.globalAlpha = 0.55 + rnd() * 0.4;
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), size, size);
  }
  g.globalAlpha = 1;
}

export async function renderReportCard(input: CardImageInput): Promise<Blob> {
  try {
    await Promise.all([document.fonts?.load(`800 40px ${DISPLAY}`), document.fonts?.load(`700 40px ${BODY}`)]);
  } catch {
    /* yazı tipi yüklenemezse sistem yazısı */
  }
  const P = palette();
  const c = document.createElement('canvas');
  c.width = W;
  c.height = 3600; // önce uzun çizilir, sonra içerik boyuna kırpılır
  const g = c.getContext('2d')!;
  g.textBaseline = 'alphabetic';
  const ink = css(P.ink), ink2 = css(P['ink-2']), ink3 = css(P['ink-3']);
  const tileColor: Record<CardTileKind, RGB> = { income: P.pos, spend: P.accent, invest: P.invest, net: P.warn };
  const tileSoft: Record<CardTileKind, RGB> = {
    income: mix(P.pos, P.surface, 0.13),
    spend: P['accent-soft'],
    invest: P['invest-soft'],
    net: P['warn-soft'],
  };
  const fun = [P.accent, P.pos, P.invest, P.warn].map(css);

  // Kart içeriği OUT+PAD'den başlar; zemin ve kart en sonda, içeriğin altına çizilir (önce ölçülür).
  const content = document.createElement('canvas');
  content.width = W;
  content.height = c.height;
  const h = content.getContext('2d')!;
  let y = OUT + PAD + 30;

  // Başlık
  h.fillStyle = ink3;
  h.font = `700 30px ${BODY}`;
  h.fillText(input.header, X0, y);
  y += 84;
  h.fillStyle = ink;
  h.fillText(fitText(h, input.title, 800, 82, DISPLAY, CW), X0, y);
  y += 36;

  // Maskot
  const mascotBox: [number, number, number, number] = [W / 2 - 170, y, 340, 280];
  if (input.mascotSvg) {
    const vb = input.mascotSvg.viewBox?.baseVal;
    const ar = vb && vb.width ? vb.height / vb.width : 0.8;
    const mw = Math.round(Math.min(340, 280 / ar));
    const mh = Math.round(mw * ar);
    try {
      const img = await svgToImage(input.mascotSvg, mw, mh);
      h.imageSmoothingEnabled = false;
      h.drawImage(img, Math.round(W / 2 - mw / 2), y, mw, mh);
      h.imageSmoothingEnabled = true;
      mascotBox[3] = mh;
    } catch {
      /* maskot yoksa balon yine çizilir */
    }
  }
  y += mascotBox[3] + 26;

  // Konuşma balonu: maskotun adı + yorumu
  {
    const bx = X0, bw = CW, padX = 44;
    h.font = `700 42px ${BODY}`;
    const ls = lines(h, input.comment, bw - 2 * padX);
    const top = y;
    const nameH = 40;
    const cheerH = input.cheer ? 52 : 0;
    const bh = 36 + nameH + cheerH + ls.length * 56 + 28;
    h.fillStyle = css(P['surface-2']);
    rr(h, bx, top, bw, bh, 36);
    h.fill();
    // balonun kuyruğu maskota doğru
    h.beginPath();
    h.moveTo(W / 2 - 26, top + 1);
    h.lineTo(W / 2, top - 26);
    h.lineTo(W / 2 + 26, top + 1);
    h.closePath();
    h.fill();
    let ty = top + 36 + 30;
    h.textAlign = 'center';
    h.fillStyle = css(P.accent);
    h.font = `800 32px ${DISPLAY}`;
    h.fillText(input.mascotName, W / 2, ty);
    ty += nameH;
    if (input.cheer) {
      h.fillStyle = css(P.pos);
      h.font = `800 40px ${DISPLAY}`;
      h.fillText(input.cheer, W / 2, ty + 6);
      ty += cheerH;
    }
    h.fillStyle = ink;
    h.font = `700 42px ${BODY}`;
    for (const l of ls) {
      h.fillText(l, W / 2, ty + 8);
      ty += 56;
    }
    h.textAlign = 'left';
    y = top + bh + 40;
  }

  // 2×2 kutucuklar
  {
    const gap = 24, tw = (CW - gap) / 2, th = 216;
    for (let i = 0; i < input.tiles.length; i++) {
      const t = input.tiles[i];
      const tx = X0 + (i % 2) * (tw + gap);
      const ty = y + Math.floor(i / 2) * (th + gap);
      h.fillStyle = css(tileSoft[t.kind]);
      rr(h, tx, ty, tw, th, 34);
      h.fill();
      h.fillStyle = css(tileColor[t.kind]);
      rr(h, tx + 30, ty + 28, 72, 72, 22);
      h.fill();
      await drawIcon(h, t.icon, tx + 30 + 16, ty + 28 + 16, 40, '#ffffff');
      h.fillStyle = ink2;
      h.fillText(fitText(h, t.label, 650, 30, BODY, tw - 60), tx + 30, ty + 140);
      h.fillStyle = ink;
      h.fillText(fitText(h, t.value, 800, 46, DISPLAY, tw - 60), tx + 30, ty + 192);
    }
    y += Math.ceil(input.tiles.length / 2) * (th + gap) + 16;
  }

  // Bütçe çubuğu
  if (input.budget) {
    const b = input.budget;
    h.fillStyle = ink;
    h.font = `700 32px ${BODY}`;
    h.fillText(b.label, X0, y + 30);
    const lw = h.measureText(b.label).width;
    h.textAlign = 'right';
    h.fillText(fitText(h, b.text, 800, 32, BODY, CW - lw - 30), X0 + CW, y + 30);
    h.textAlign = 'left';
    y += 54;
    h.fillStyle = css(P['surface-2']);
    rr(h, X0, y, CW, 26, 13);
    h.fill();
    const over = b.pct > 100;
    const fw = Math.max(26, (CW * Math.min(100, Math.max(0, b.pct))) / 100);
    h.fillStyle = css(over ? P.danger : P.pos);
    rr(h, X0, y, fw, 26, 13);
    h.fill();
    y += 26 + 56;
  }

  // Kategori halkası + liste
  if (input.categories && input.categories.slices.length) {
    const k = input.categories;
    h.fillStyle = ink;
    h.font = `800 36px ${DISPLAY}`;
    h.fillText(k.title, X0, y + 32);
    y += 64;
    const D = 320, R = D / 2, ring = 62;
    const cx = X0 + R, cy = y + R;
    h.lineWidth = ring;
    h.lineCap = 'butt';
    h.strokeStyle = css(P['surface-2']);
    h.beginPath();
    h.arc(cx, cy, R - ring / 2, 0, Math.PI * 2);
    h.stroke();
    for (const s of k.slices) {
      h.strokeStyle = s.color;
      h.beginPath();
      h.arc(cx, cy, R - ring / 2, s.start * Math.PI * 2 - Math.PI / 2, s.end * Math.PI * 2 - Math.PI / 2);
      h.stroke();
    }
    if (k.slices.length > 1) {
      h.strokeStyle = css(P.surface);
      h.lineWidth = 5;
      for (const s of k.slices) {
        const a = s.start * Math.PI * 2 - Math.PI / 2;
        h.beginPath();
        h.moveTo(cx + (R - ring - 4) * Math.cos(a), cy + (R - ring - 4) * Math.sin(a));
        h.lineTo(cx + (R + 4) * Math.cos(a), cy + (R + 4) * Math.sin(a));
        h.stroke();
      }
    }
    h.textAlign = 'center';
    h.fillStyle = ink3;
    h.font = `650 26px ${BODY}`;
    h.fillText(k.centerLabel, cx, cy - 6);
    h.fillStyle = ink;
    h.fillText(fitText(h, k.centerValue, 800, 36, DISPLAY, (R - ring) * 2 - 16), cx, cy + 36);
    h.textAlign = 'left';
    // liste
    const lx = X0 + D + 44, lw = CW - D - 44, rowH = 62;
    const listH = k.slices.length * rowH;
    let ly = y + Math.max(0, (D - listH) / 2);
    for (const s of k.slices) {
      h.fillStyle = s.color;
      rr(h, lx, ly + 8, 44, 44, 14);
      h.fill();
      await drawIcon(h, s.icon, lx + 10, ly + 18, 24, '#ffffff');
      h.fillStyle = ink;
      h.font = `800 30px ${BODY}`;
      h.textAlign = 'right';
      h.fillText(s.pct, lx + lw, ly + 41);
      const pw = h.measureText(s.pct).width;
      h.textAlign = 'left';
      h.fillStyle = ink2;
      h.fillText(fitText(h, s.label, 650, 30, BODY, lw - 64 - pw - 16), lx + 64, ly + 41);
      ly += rowH;
    }
    y += Math.max(D, listH) + 56;
  }

  // Kayıt girilen günler: ayın günleri tek şerit hâlinde
  {
    h.fillStyle = ink;
    h.font = `800 36px ${DISPLAY}`;
    h.fillText(fitText(h, input.days.title, 800, 36, DISPLAY, CW), X0, y + 32);
    y += 60;
    const n = input.days.on.length;
    const cols = Math.ceil(n / 2), gap = 10;
    const sz = Math.floor((CW - (cols - 1) * gap) / cols);
    for (let i = 0; i < n; i++) {
      const dx = X0 + (i % cols) * (sz + gap);
      const dy = y + Math.floor(i / cols) * (sz + gap);
      h.fillStyle = css(input.days.on[i] ? P.pos : P['surface-2']);
      rr(h, dx, dy, sz, sz, 10);
      h.fill();
    }
    y += 2 * sz + gap + 40;
  }

  // Çipler
  if (input.chips.length) {
    let cx = X0;
    const ch = 62;
    for (const chip of input.chips) {
      h.font = `700 28px ${BODY}`;
      const icon = chip.icon ? 34 : 0;
      const text = fitText(h, chip.text, 700, 28, BODY, CW - 56 - icon);
      const w = Math.min(CW, h.measureText(text).width + 48 + (icon ? icon + 10 : 0));
      if (cx > X0 && cx + w > X0 + CW) {
        cx = X0;
        y += ch + 14;
      }
      const tint = chip.color ? parseColor(chip.color) : null;
      h.fillStyle = css(tint ? mix(tint, P.surface, 0.16) : P['surface-2']);
      rr(h, cx, y, w, ch, ch / 2);
      h.fill();
      if (chip.icon) await drawIcon(h, chip.icon, cx + 22, y + (ch - icon) / 2, icon, chip.color ?? css(P['ink-2']));
      h.fillStyle = ink;
      h.fillText(text, cx + 24 + (icon ? icon + 10 : 0), y + 41);
      cx += w + 14;
    }
    y += ch + 36;
  }

  // Notlar
  h.fillStyle = ink3;
  for (const note of input.notes) {
    h.font = `600 27px ${BODY}`;
    for (const l of lines(h, note, CW)) {
      h.fillText(l, X0, y + 26);
      y += 38;
    }
    y += 6;
  }

  const H = Math.max(1350, Math.ceil(y + PAD + OUT - 10));
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const o = out.getContext('2d')!;
  o.fillStyle = css(P.paper);
  o.fillRect(0, 0, W, H);
  // Kâğıt kenarındaki piksel konfeti
  confetti(o, fun, [0, 0, W, OUT], 18, 7);
  confetti(o, fun, [0, H - OUT, W, OUT], 18, 11);
  o.fillStyle = css(P.surface);
  rr(o, OUT, OUT, W - 2 * OUT, H - 2 * OUT, 44);
  o.fill();
  o.strokeStyle = css(P.line);
  o.lineWidth = 2;
  o.stroke();
  // Bütçe içinde kalınan ayda maskotun çevresinde konfeti (maskotun üstüne binmez); aşan ayda kutlama yok.
  if (input.cheer) confetti(o, fun, [X0, mascotBox[1] - 10, CW, mascotBox[3] + 10], 22, 3, [mascotBox[0] - 20, mascotBox[1] - 20, mascotBox[2] + 40, mascotBox[3] + 40]);
  o.drawImage(content, 0, 0, W, H, 0, 0, W, H);
  return new Promise<Blob>((res, rej) => out.toBlob((x) => (x ? res(x) : rej(new Error('png'))), 'image/png'));
}
