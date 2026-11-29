/* Sahne serisi: Taksitzilla (dev canavar filmi; "ayda sadece…" / parçalı fiyat. Gourville 1998, "pennies-a-day").
 * Gece, çatı katı: arkada neon tabelalı şehir (KAHVE, SİNEMA, MARKET, YURT), önde kargo kutuları ve Fıstık.
 * Kutudan minik, tatlı bir canavar çıkar: "TELEFON · 1.250 TL × 12 ay". Sonra KULAKLIK (500 × 6) ve MONT (1.000 × 3).
 * Gerçek 3 sn karar anı (HESAPLA: üçü birden ayda kaç TL?). Üçü birleşir: etiketler uçup "AYDA 2.750 TL" olur, şehrin
 * arkasından dev Taksitzilla yükselir, kükrer, KAHVE ve SİNEMA tabelalarını yer (binaların ışıkları söner).
 * Araştırma kartı (aynı bağış: "günde 1 dolar" / "yılda 350 dolar"). Cep Defteri: Özet'te kullanılabilir para, yaklaşan
 * taksitler alt alta ve düşülünce kalan; kapanış sorusu; ortak takip satırı ve kartı (indir.js: takipKarti, altında
 * "Uygulama: link profilde"); döngü.
 * Olaylar: p1250, kul, p500, mont, p1000, ask, count, zero, eat1, eat2, sci, r1, r2, app, rows, sum, kalan, gun, cta, follow, tapf, dim.
 * Canavarlar koddan çizilir (elips + üçgen + otomatik kontur): Fıstık'la aynı piksel ızgarası (11 px).
 * Ses takvimi audio.py'deki cue_taksit ile aynı. */

// ── piksel çizici: şekiller sırayla boyanır, sonra dışa tek piksellik kontur ──
function tzRaster(W, H, layers) {
  const g = Array.from({ length: H + 2 }, () => Array(W + 2).fill('.'));
  for (const [ch, test] of layers) for (let y = 0; y < H + 2; y++) for (let x = 0; x < W + 2; x++) if (test(x - 0.5, y - 0.5)) g[y][x] = ch;
  const out = g.map((r) => r.slice());
  for (let y = 0; y < H + 2; y++) for (let x = 0; x < W + 2; x++) {
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = g[y + dy]?.[x + dx]; return v && v !== '.'; })) out[y][x] = 'o';
  }
  return out.map((r) => r.join(''));
}
const tzE = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const tzSeg = (x1, y1, x2, y2, r) => (x, y) => {
  const dx = x2 - x1, dy = y2 - y1, t = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) <= r;
};
const tzTri = (ax, ay, bx, by, cx, cy) => (x, y) => {
  const s = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
  const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
};
const tzAnd = (a, b) => (x, y) => a(x, y) && b(x, y);
const tzPix = (cells) => (x, y) => cells.some(([cx, cy]) => Math.floor(x + 0.5) === cx && Math.floor(y + 0.5) === cy);

/** Minik canavar (18×17): tel, kulak (kulaklıklı), mont (atkılı). Sağ patisinde fiyat pankartı tutar (DOM). */
function tzMini(kind, blink = false) {
  const L = [];
  L.push(['B', tzSeg(4.6, 13.0, 1.4, 10.6, 1.25)]);  // kuyruk
  L.push(['S', tzTri(0.0, 9.2, 2.4, 9.4, 1.0, 11.4)]);
  if (kind !== 'kulak') {
    L.push(['S', tzTri(4.6, 3.8, 6.2, 0.6, 7.8, 3.2)]);
    L.push(['S', tzTri(7.4, 3.0, 9.0, -0.4, 10.6, 3.0)]);
    L.push(['S', tzTri(10.2, 3.2, 11.8, 0.6, 13.4, 3.8)]);
  }
  L.push(['B', tzE(9, 12.4, 5.4, 4.0)]);  // gövde
  L.push(['b', tzAnd(tzE(9, 12.4, 5.4, 4.0), (x, y) => y > 14.7)]);
  L.push(['L', tzE(9, 13.0, 3.3, 2.7)]);  // karın
  L.push(['B', tzE(9, 7.2, 6.6, 5.0)]);  // kafa
  L.push(['B', tzSeg(4.4, 11.0, 3.2, 12.9, 0.95)]);  // kollar
  L.push(['B', tzSeg(13.6, 11.0, 14.8, 12.9, 0.95)]);
  L.push(['b', tzE(6.2, 16.2, 1.9, 0.95)]);  // ayaklar
  L.push(['b', tzE(11.8, 16.2, 1.9, 0.95)]);
  if (blink) L.push(['K', tzPix([[6, 7], [7, 7], [11, 7], [12, 7]])]);
  else {
    L.push(['K', tzPix([[6, 6], [7, 6], [6, 7], [7, 7], [11, 6], [12, 6], [11, 7], [12, 7]])]);
    L.push(['W', tzPix([[6, 6], [11, 6]])]);
  }
  L.push(['C', tzPix([[5, 9], [13, 9]])]);
  L.push(['K', tzPix([[8, 9], [9, 10], [10, 9]])]);  // gülümseme
  if (kind === 'kulak') {
    L.push(['H', (x, y) => { const d = Math.hypot(x - 9, y - 7.8); return d >= 6.5 && d <= 7.6 && y < 7.4; }]);
    L.push(['H', tzE(2.3, 8.1, 1.3, 1.9)]); L.push(['H', tzE(15.7, 8.1, 1.3, 1.9)]);
    L.push(['h', tzE(2.9, 8.1, 0.55, 1.2)]); L.push(['h', tzE(15.1, 8.1, 0.55, 1.2)]);
  }
  if (kind === 'mont') {
    L.push(['Z', tzAnd(tzE(9, 12.4, 5.7, 4.3), (x, y) => y > 10.4 && y < 11.8)]);
    L.push(['Z', tzSeg(12.4, 11.4, 13.2, 14.2, 0.65)]);
    L.push(['z', tzPix([[6, 11], [9, 11], [12, 11]])]);
  }
  return tzRaster(18, 17, L);
}
const TZ_MINI_C = {
  tel: { B: '#3BA99C', b: '#2A7F75', L: '#CFF3EC', S: '#8FE3D9', P: '#2A1E1A', Q: '#9FE8FF' },
  kulak: { B: '#8D6CC8', b: '#6A4E9E', L: '#E8DDF7', S: '#C3AEEA', H: '#2E2A3A', h: '#F49AB6' },
  mont: { B: '#E0533F', b: '#A83A2C', L: '#FDE0D9', S: '#F59A87', Z: '#2F5FA8', z: '#FFFFFF' },
};
const TZ_COMMON = { o: '#2A1E1A', K: '#2A1E1A', W: '#FFFFFF', C: '#F49AB6' };

/** Dev Taksitzilla (64×74): mouth 'shut' | 'open'; dikenleri üç taksidin renginde. */
function tzGiant(mouth = 'shut', blink = false) {
  const L = [];
  L.push(['B', tzSeg(47, 61, 61, 70, 3.4)]);  // kuyruk
  L.push(['P', tzTri(57.5, 63.5, 63.5, 61.5, 61, 68.5)]);
  [[13, 15, 'S'], [20, 9, 'P'], [27.5, 5.5, 'O'], [36.5, 5.5, 'P'], [44, 9, 'O'], [51, 15, 'S']].forEach(([x, y, c]) => L.push([c, tzTri(x - 3.8, y + 7, x, y - 4.5, x + 3.8, y + 7)]));
  L.push(['O', tzTri(5, 39, 8.5, 30.5, 13, 36)]); L.push(['P', tzTri(51, 36, 55.5, 30.5, 59, 39)]);
  L.push(['B', tzE(32, 52, 22, 19)]);  // gövde
  L.push(['b', tzAnd(tzE(32, 52, 22, 19), (x, y) => y > 64)]);
  L.push(['L', tzE(32, 55, 13, 14)]);  // karın
  L.push(['l', tzAnd(tzE(32, 55, 12.2, 13.2), (x, y) => Math.floor(y) % 4 === 1)]);
  L.push(['B', tzSeg(13, 41, 5, 52, 3.8)]); L.push(['B', tzSeg(51, 41, 59, 52, 3.8)]);  // kollar
  [[1.6, 53], [4.6, 55.4], [7.8, 55]].forEach(([x, y]) => L.push(['W', tzTri(x - 1.1, y - 1.6, x + 1.1, y - 1.6, x, y + 1.4)]));
  [[62.4, 53], [59.4, 55.4], [56.2, 55]].forEach(([x, y]) => L.push(['W', tzTri(x - 1.1, y - 1.6, x + 1.1, y - 1.6, x, y + 1.4)]));
  L.push(['b', tzE(20, 71, 7.5, 3.6)]); L.push(['b', tzE(44, 71, 7.5, 3.6)]);  // ayaklar
  L.push(['B', tzE(32, 21, 20, 14)]);  // kafa
  L.push(['B', tzE(32, 29.5, 16.5, 7.8)]);  // çene
  L.push(['b', tzAnd(tzE(32, 29.5, 16.5, 7.8), (x, y) => y > 35)]);
  L.push(['S', tzAnd(tzE(32, 21, 20, 14), (x, y) => y < 11 && x > 22 && x < 42)]);  // kafada parlama
  if (blink) { L.push(['K', tzAnd(tzE(24, 20, 3.8, 2.7), (x, y) => Math.abs(y - 20.4) < 0.75)]); L.push(['K', tzAnd(tzE(40, 20, 3.8, 2.7), (x, y) => Math.abs(y - 20.4) < 0.75)]); }
  else {
    L.push(['Y', tzE(24, 20, 3.8, 2.7)]); L.push(['Y', tzE(40, 20, 3.8, 2.7)]);
    L.push(['K', tzE(24.4, 20.5, 1.3, 1.7)]); L.push(['K', tzE(39.6, 20.5, 1.3, 1.7)]);
  }
  L.push(['K', tzSeg(18.6, 14.8, 28.6, 17.8, 1.0)]); L.push(['K', tzSeg(45.4, 14.8, 35.4, 17.8, 1.0)]);  // öfkeli kaşlar
  L.push(['K', tzPix([[29, 26], [35, 26]])]);  // burun delikleri
  if (mouth === 'open') {
    L.push(['M', tzE(32, 32.2, 9.6, 5.4)]);
    L.push(['R', tzE(32, 35.4, 5.6, 2.0)]);
    [24.5, 28, 32, 36, 39.5].forEach((x) => L.push(['W', tzTri(x - 1.3, 27.2, x + 1.3, 27.2, x, 30.0)]));
    [27, 32, 37].forEach((x) => L.push(['W', tzTri(x - 1.2, 37.4, x + 1.2, 37.4, x, 35.2)]));
  } else {
    L.push(['K', tzSeg(21.5, 31.6, 42.5, 31.6, 0.6)]);
    L.push(['W', tzTri(25.2, 31.9, 28.2, 31.9, 26.7, 35.2)]); L.push(['W', tzTri(35.8, 31.9, 38.8, 31.9, 37.3, 35.2)]);
  }
  return tzRaster(64, 74, L);
}
const TZ_GIANT_C = { o: '#16110F', B: '#2F8F84', b: '#1F6A62', L: '#D9F2EC', l: '#B5DDD3', P: '#8D6CC8', O: '#E0533F', S: '#7FD6CC', Y: '#FFE14D', K: '#16110F', W: '#FFF8E8', M: '#4A0F1C', R: '#E04A5A' };
const TZ_MOON = ['....oooooo....', '..ooMMMMMMoo..', '.oMMMMMMmMMMo.', '.oMMmMMMMMMMo.', 'oMMMMMMMMMmMMo', 'oMMMMMMMMMMMMo', 'oMMMMmmMMMMMMo', 'oMMMMmmMMMMMMo', 'oMMMMMMMMMmMMo', 'oMMmMMMMMMMMMo', '.oMMMMMMMMMMo.', '.oMMMMMmMMMMo.', '..ooMMMMMMoo..', '....oooooo....'];

function defineTaksit() {
  SCENES.taksit = (t0, o = {}) => {
    const s = scene(t0, '#0B1030', undefined, o.wdur ?? 0.4);
    s.root.style.isolation = 'isolate';  // z-index'li katmanlar döngü sahnesinin üstüne binmesin
    const ev = (k) => o[k] ?? 99;
    const P1250 = ev('p1250'), KUL = ev('kul'), P500 = ev('p500'), MONT = ev('mont'), P1000 = ev('p1000');
    const ASK = ev('ask'), COUNT = ev('count'), ZERO = ev('zero'), EAT1 = ev('eat1'), EAT2 = ev('eat2');
    const SCI = ev('sci'), R1 = ev('r1'), R2 = ev('r2'), APP = ev('app'), ROWS = ev('rows'), SUM = ev('sum'), KALAN = ev('kalan'), GUN = ev('gun');
    const CTA = ev('cta'), FOLLOW = ev('follow'), TAPF = ev('tapf'), DIM = ev('dim');
    const SY = 1100, FL = 1740, CELL = 11;
    const INK = '#2A1E1A', GOLD = '#F2B63C', RED = '#C0392B', GREEN = '#2F8F5A';
    const ramp = (lt, a, d) => E.inOut(prog(lt, a, d));
    const outline = (c, w = 5) => `${w}px 0 0 ${c}, -${w}px 0 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}`;

    // ── kamera katmanı ──
    const cam = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '0 0' });
    // gökyüzü, yıldızlar, ay
    el('div', 'abs', cam, { left: '-900px', top: '-1400px', width: '2900px', height: '2900px', background: 'linear-gradient(#050820 0%, #0C1238 38%, #1E1A48 62%, #3A2452 80%, #4A2A55 100%)' });
    seed = 41;
    const stars = Array.from({ length: 46 }, () => ({ e: el('div', 'abs', cam, { left: px(-500 + rnd() * 2100), top: px(-700 + rnd() * 1380), width: px(rnd() < 0.25 ? 10 : 6), height: px(rnd() < 0.25 ? 10 : 6), background: '#FFF4D6' }), ph: rnd() * 6 }));
    pixEl(cam, TZ_MOON, { o: '#2A2346', M: '#FFF1C9', m: '#E8D7A6' }, 14, { left: '800px', top: '150px', filter: 'drop-shadow(0 0 30px rgba(255,236,180,.45))' });
    // uzak siluet
    seed = 9;
    for (let x = -700; x < 1800; x += 70 + Math.floor(rnd() * 60)) {
      const h = 260 + rnd() * 330, w = 90 + rnd() * 90;
      const b = el('div', 'abs', cam, { left: px(x), top: px(1380 - h - 150), width: px(w), height: px(h + 300), background: '#1A1838' });
      for (let k = 0; k < 6; k++) if (rnd() < 0.5) el('div', 'abs', b, { left: px(14 + rnd() * (w - 30)), top: px(20 + rnd() * (h - 40)), width: '10px', height: '14px', background: 'rgba(255,214,120,.55)' });
    }
    // ── Taksitzilla: uzak siluetin önünde, binaların arkasında ──
    const GW = 66 * CELL, GH = 76 * CELL, GX = 540 - GW / 2, GY = 250;
    const giant = el('div', 'abs', cam, { left: px(GX), top: px(GY), width: px(GW), height: px(GH), transformOrigin: '50% 100%', display: 'none' });
    const gShut = pixEl(giant, tzGiant('shut'), TZ_GIANT_C, CELL, { left: 0, top: 0 });
    const gOpen = pixEl(giant, tzGiant('open'), TZ_GIANT_C, CELL, { left: 0, top: 0 });
    const gBlink = pixEl(giant, tzGiant('shut', true), TZ_GIANT_C, CELL, { left: 0, top: 0 });
    const MOUTH = { x: GX + 33 * CELL, y: GY + 33 * CELL };
    // göğüsteki dev etiket: AYDA 2.750 TL
    const bigTag = el('div', 'abs', giant, { left: px(GW / 2 - 215), top: px(39 * CELL), width: '430px', height: '206px', boxSizing: 'border-box', background: '#FFFDF4', border: `7px solid ${INK}`, borderRadius: '18px', textAlign: 'center', transformOrigin: '50% 0', display: 'none' });
    bigTag.innerHTML = `<div class="it" style="font-size:44px;line-height:46px;color:#6E5A4A;margin-top:4px">AYDA</div><div class="it" style="font-size:104px;line-height:88px;color:${RED}">2.750 TL</div><div class="it" style="font-size:38px;line-height:40px;color:#6E5A4A">1.250 + 500 + 1.000</div>`;
    el('div', 'abs', giant, { left: px(GW / 2 - 4), top: px(37.5 * CELL), width: '8px', height: px(1.5 * CELL + 6), background: INK, display: 'none' }).className = 'abs tzstring';
    // ── şehir: neon tabelalı binalar (devin önünde) ──
    seed = 23;
    const SIGN_Y = 330;  // tabela binanın üstünden bu kadar aşağıda: altyazı hizasının (y 590) altında kalsın
    const BLD = [
      { x: -170, w: 260, top: 990, col: '#2B2450' },
      { x: 90, w: 260, top: 930, col: '#3A2E5C', sign: 'KAHVE', sc: '#FF9A3C', key: 'kahve' },
      { x: 350, w: 300, top: 870, col: '#46305F', sign: 'SİNEMA', sc: '#FF4D6A', key: 'sinema' },
      { x: 650, w: 240, top: 955, col: '#2F3A5E', sign: 'MARKET', sc: '#4DE08A' },
      { x: 890, w: 270, top: 905, col: '#3A345C', sign: 'YURT', sc: '#5AA8FF' },
      { x: 1160, w: 260, top: 985, col: '#2B2450' },
    ].map((b) => {
      const e = el('div', 'abs', cam, { left: px(b.x), top: px(b.top), width: px(b.w), height: px(1420 - b.top), background: b.col, boxShadow: 'inset -14px 0 0 rgba(0,0,0,.22)' });
      el('div', 'abs', e, { left: '-6px', right: '-6px', top: '-14px', height: '16px', background: '#1B1636' });  // çatı kenarı
      const wins = [];
      const w0 = b.sign ? SIGN_Y + 130 : 120;
      for (let r = 0; w0 + r * 62 < 1400 - b.top; r++) for (let c = 0; c < Math.floor((b.w - 40) / 54); c++) {
        const lit = rnd() < 0.62;
        wins.push({ e: el('div', 'abs', e, { left: px(26 + c * 54), top: px(w0 + r * 62), width: '30px', height: '38px', background: lit ? '#FFD36B' : '#251E44', boxShadow: lit ? '0 0 12px rgba(255,211,107,.35)' : 'none' }), lit });
      }
      let sign = null;
      if (b.sign) {
        el('div', 'abs', e, { left: '16px', right: '16px', top: px(SIGN_Y - 14), height: '106px', background: '#17122E', boxShadow: `0 0 0 5px #0E0A20, 0 0 24px ${b.sc}33`, borderRadius: '6px' });
        sign = el('div', 'abs it', cam, { left: px(b.x), width: px(b.w), top: px(b.top + SIGN_Y), textAlign: 'center', fontSize: '76px', lineHeight: '76px', color: '#FFF7EA', textShadow: `0 0 10px ${b.sc}, 0 0 26px ${b.sc}, 0 0 4px ${b.sc}`, transformOrigin: '50% 50%' });
        sign.textContent = b.sign;
      }
      return { ...b, e, wins, sign };
    });
    const bOf = (k) => BLD.find((b) => b.key === k);
    // çatı: korkuluk duvarı (tuğla) ve zemin
    el('div', 'abs', cam, { left: '-900px', top: '1380px', width: '2900px', height: '30px', background: '#7A5544', boxShadow: '0 -6px 0 #9A6E58' });
    el('div', 'abs', cam, { left: '-900px', top: '1410px', width: '2900px', height: '120px', background: 'repeating-linear-gradient(#5A3C33 0 34px, #3E2823 34px 40px)' });
    el('div', 'abs', cam, { left: '-900px', top: '1410px', width: '2900px', height: '120px', background: 'repeating-linear-gradient(90deg, transparent 0 70px, rgba(40,25,22,.85) 70px 76px)', opacity: 0.8 });
    el('div', 'abs', cam, { left: '-900px', top: '1530px', width: '2900px', height: '1100px', background: 'radial-gradient(circle, rgba(255,255,255,.06) 3px, transparent 3.5px) 0 0 / 34px 34px, linear-gradient(#2C2540, #1A1628)' });
    // ── kargo kutuları ──
    const box = (cx) => {
      const e = el('div', 'abs', cam, { left: px(cx - 92), top: px(FL - 150), width: '184px', height: '132px', boxSizing: 'border-box', background: '#C8955A', border: `6px solid ${INK}`, borderRadius: '8px', zIndex: 3 });
      el('div', 'abs', e, { left: '74px', top: 0, width: '24px', height: '120px', background: '#E8D2A0' });
      el('div', 'abs it', e, { left: 0, right: 0, top: '58px', textAlign: 'center', fontSize: '40px', color: '#7A4E22' }).textContent = 'KARGO';
      const fl = el('div', 'abs', cam, { left: px(cx - 92), top: px(FL - 162), width: '92px', height: '22px', boxSizing: 'border-box', background: '#B07C42', border: `6px solid ${INK}`, transformOrigin: '0 50%', zIndex: 3 });
      const fr = el('div', 'abs', cam, { left: px(cx), top: px(FL - 162), width: '92px', height: '22px', boxSizing: 'border-box', background: '#B07C42', border: `6px solid ${INK}`, transformOrigin: '100% 50%', zIndex: 3 });
      return { e, fl, fr, cx };
    };
    const MX = { kulak: 270, tel: 470, mont: 670 };
    const boxes = { kulak: box(MX.kulak), tel: box(MX.tel), mont: box(MX.mont) };
    // ── minik canavarlar, etiketleri ──
    const MW = 20 * CELL, MH = 19 * CELL;
    const mini = (k) => {
      const e = el('div', 'abs', cam, { left: 0, top: 0, width: px(MW), height: px(MH), transformOrigin: '50% 100%', zIndex: 2 });
      const a = pixEl(e, tzMini(k), { ...TZ_COMMON, ...TZ_MINI_C[k] }, CELL, { left: 0, top: 0 });
      const b = pixEl(e, tzMini(k, true), { ...TZ_COMMON, ...TZ_MINI_C[k] }, CELL, { left: 0, top: 0, display: 'none' });
      return { e, a, b, k };
    };
    const minis = { tel: mini('tel'), kulak: mini('kulak'), mont: mini('mont') };
    const TAGS = { tel: ['TELEFON', '1.250', '12 ay'], kulak: ['KULAKLIK', '500', '6 ay'], mont: ['MONT', '1.000', '3 ay'] };
    const TW = 190, TH = 142, STICK = 150;
    const PAW = { x: 15.6 * CELL - MW / 2, y: 13.7 * CELL - MH };  // sağ pati (minik canavarın alt-ortasına göre)
    const tags = Object.fromEntries(Object.entries(TAGS).map(([k, [n, v, d]]) => {
      const str = el('div', 'abs', cam, { left: 0, top: 0, width: '10px', height: px(STICK), background: '#8B5A2B', boxShadow: `0 0 0 4px ${INK}`, transformOrigin: '50% 100%', zIndex: 4 });
      const e = el('div', 'abs', cam, { left: 0, top: 0, width: px(TW), height: px(TH), boxSizing: 'border-box', background: '#FFFDF4', border: `6px solid ${INK}`, borderRadius: '14px', textAlign: 'center', transformOrigin: '50% 100%', zIndex: 5 });
      e.innerHTML = `<div class="it" style="font-size:34px;line-height:36px;color:#6E5A4A;margin-top:2px">${n}</div><div class="it" style="font-size:60px;line-height:56px;color:${RED}">${v} TL</div><div class="it" style="font-size:30px;line-height:30px;color:#6E5A4A">× ${d}</div>`;
      return [k, { e, str }];
    }));
    // Fıstık
    const FX = 925;
    const fs = new Mascot(cam, { who: 'fistik', w: 32 * CELL });
    fs.root.style.zIndex = 6;
    // birleşme: duman, toz, kıvılcım
    const smoke = Array.from({ length: 12 }, (_, i) => el('div', 'abs', cam, { left: 0, top: 0, width: px(90 + (i % 3) * 40), height: px(90 + (i % 3) * 40), borderRadius: '50%', background: 'rgba(225,220,240,.9)', display: 'none', zIndex: 7 }));
    const dust = new Burst(cam, { n: 26, t0: ZERO + 0.25, ox: 540, oy: 1000, colors: ['#5A5070', '#3E3658', '#7A6E90'], speed: 760, grav: 900, life: 1.3, size: [22, 44], upBias: 0.8 });
    const crumbs1 = new Burst(cam, { n: 16, t0: EAT1 + 0.32, ox: MOUTH.x, oy: MOUTH.y, colors: ['#FF9A3C', '#FFF7EA', '#FFD36B'], speed: 520, grav: 1500, life: 0.9, size: [12, 22], upBias: 0.4 });
    const crumbs2 = new Burst(cam, { n: 16, t0: EAT2 + 0.3, ox: MOUTH.x, oy: MOUTH.y, colors: ['#FF4D6A', '#FFF7EA', '#FFD36B'], speed: 520, grav: 1500, life: 0.9, size: [12, 22], upBias: 0.4 });

    // ── ekran katmanları ──
    el('div', 'abs', s.root, { inset: 0, zIndex: 9, pointerEvents: 'none', background: 'radial-gradient(ellipse 96% 70% at 50% 56%, transparent 60%, rgba(4,3,16,.55) 100%)' });
    el('div', 'abs', s.root, { left: 0, right: 0, top: 0, height: '300px', zIndex: 9, pointerEvents: 'none', background: 'linear-gradient(rgba(4,3,16,.5), rgba(4,3,16,0))' });
    const shade = el('div', 'abs', s.root, { inset: 0, zIndex: 12, background: '#05040F', opacity: 0, pointerEvents: 'none' });
    // araştırma kartı: aynı bağış, iki istek (Gourville 1998)
    const card = el('div', 'abs', s.root, { left: '120px', top: '1110px', width: '840px', boxSizing: 'border-box', borderRadius: '22px', background: 'rgba(8,10,30,.92)', border: `5px solid ${INK}`, boxShadow: '0 12px 30px rgba(0,0,0,.4)', display: 'none', zIndex: 15, transformOrigin: '50% 0', overflow: 'hidden' });
    el('div', 'it', card, { background: GREEN, color: '#FFFFFF', textAlign: 'center', fontSize: '54px', lineHeight: '68px', textShadow: `3px 3px 0 ${INK}` }).textContent = 'BAĞIŞ DENEYİ: AYNI PARA';
    const crow = (top, lab, res, col) => {
      const e = el('div', 'abs', card, { left: '26px', right: '26px', top: px(top), height: '70px', opacity: 0 });
      el('div', 'abs it', e, { left: 0, top: '8px', fontSize: '52px', color: '#FFFFFF' }).textContent = lab;
      const chip = el('div', 'abs it', e, { right: 0, top: '4px', padding: '2px 18px 6px', borderRadius: '12px', background: col, color: '#FFFFFF', fontSize: '46px', textShadow: `2px 2px 0 ${INK}`, transformOrigin: '100% 50%' });
      chip.textContent = res;
      return { e, chip };
    };
    const cr1 = crow(84, '“Günde 1 dolar”', 'DAHA ÇOK EVET', GREEN), cr2 = crow(160, '“Yılda 350 dolar”', 'DAHA AZ EVET', '#C2552E');
    const lesson = el('div', 'abs it', card, { left: 0, right: 0, top: '236px', textAlign: 'center', fontSize: '46px', color: GOLD, opacity: 0 });
    lesson.textContent = 'Parçaya bölünen fiyat ucuz görünür';
    el('div', '', card, { height: '236px' });
    el('div', '', card, { height: '62px' });
    const src = el('div', 'abs', s.root, { left: '90px', right: '90px', top: '1474px', padding: '6px 0 8px', borderRadius: '14px', background: 'rgba(8,10,30,.85)', textAlign: 'center', fontSize: '32px', fontWeight: 800, color: '#FFFFFF', display: 'none', zIndex: 15 });
    src.textContent = 'Kaynak: Gourville 1998 · Journal of Consumer Research';
    // ── Cep Defteri: Özet (kullanılabilir para) ve yaklaşan taksitler; altyazı (y 590) telefonun üstünde kalır ──
    const PHW = 580, PHX = 250, PHY = 712;
    const phone = el('div', 'phone', s.root, { left: px(PHX), top: px(PHY), width: px(PHW), height: '900px', zIndex: 16, display: 'none', borderRadius: '80px' });
    const scr = el('div', 'screen', phone, { background: '#F6EEE6', borderRadius: '66px' });
    const head = el('div', 'abs', scr, { left: 0, right: 0, top: 0, height: '150px', background: '#AE4716' });
    el('div', 'abs', head, { left: '38px', top: '30px', fontSize: '24px', fontWeight: 700, color: '#FFD9C4' }).textContent = 'Cep Defteri';
    el('div', 'abs', head, { left: '38px', top: '58px', fontSize: '54px', fontWeight: 800, color: '#FFFCF6', letterSpacing: '-.02em' }).textContent = 'Özet';
    const hm = new Mascot(head, { who: 'fistik', w: 136 });
    hm.set('happy', null, 'happy'); hm.put(440, 154);
    const avail = el('div', 'abs', scr, { left: '22px', right: '22px', top: '166px', height: '204px', borderRadius: '30px', background: '#FFFCF6', boxShadow: '0 10px 30px rgba(60,20,0,.12)' });
    el('div', 'abs', avail, { left: '28px', top: '22px', fontSize: '30px', fontWeight: 800, color: INK }).textContent = 'Kullanılabilir para';
    el('div', 'abs', avail, { right: '26px', top: '29px', fontSize: '21px', fontWeight: 700, color: '#8A7D72' }).textContent = 'Ay sonuna kadar';
    const amt = el('div', 'abs', avail, { left: '26px', top: '62px', fontSize: '78px', fontWeight: 800, color: INK, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', transformOrigin: '0 50%' });
    const perDay = el('div', 'abs', avail, { left: '28px', top: '154px', fontSize: '27px', fontWeight: 700, color: '#5E5650', opacity: 0 });
    perDay.innerHTML = 'günde yaklaşık <b style="color:#AE4716">180 TL</b> · 23 gün';
    const due = el('div', 'abs', scr, { left: '22px', right: '22px', top: '386px', height: '410px', borderRadius: '30px', background: '#FFFCF6', boxShadow: '0 10px 30px rgba(60,20,0,.12)', overflow: 'hidden' });
    el('div', 'abs', due, { left: '28px', top: '22px', fontSize: '30px', fontWeight: 800, color: INK }).textContent = 'Yaklaşan ödemeler';
    const CAL = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#8A7D72" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 10h18"/></svg>';
    const ROWS_ = [['Telefon taksiti', '1/12', 'Her ay · 12 taksit', 1250], ['Kulaklık taksiti', '1/6', 'Her ay · 6 taksit', 500], ['Mont taksiti', '1/3', 'Her ay · 3 taksit', 1000]];
    const drows = ROWS_.map(([n, tg, sub, a], i) => {
      const r = el('div', 'abs', due, { left: '14px', right: '14px', top: px(72 + i * 108), height: '104px', boxSizing: 'border-box', padding: '14px 20px 0 64px', borderTop: i ? '2px solid #EFE6DA' : 'none', borderRadius: '18px', opacity: 0, transformOrigin: '50% 50%' });
      r.innerHTML = `<div style="position:absolute;left:18px;top:28px">${CAL}</div><div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-size:30px;font-weight:800;color:${INK}">${n} <span style="font-size:22px;font-weight:800;color:#AE4716;background:#F8DCC8;border-radius:10px;padding:2px 9px;vertical-align:3px">${tg}</span></span><span style="font-size:30px;font-weight:800;color:${INK}">${fmt(a)} TL</span></div>`
        + `<div style="font-size:23px;font-weight:600;color:#8A7D72;margin-top:8px">${sub}</div>`;
      return r;
    });
    // karar anı: gerçek 3 saniye (HESAPLA)
    const cdg = el('div', 'abs', s.root, { left: 0, right: 0, top: '548px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 24 });
    const ring = el('div', '', cdg, { position: 'relative', width: '156px', height: '156px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '15px', top: '15px', width: '126px', height: '126px', borderRadius: '50%', background: 'rgba(8,10,30,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '112px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: 'rgba(8,10,30,.9)', border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:82px;color:#fff">HESAPLA</div><div style="font-size:58px;color:${GOLD}">Ayda kaç TL? Yoruma yaz</div>`;
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#05040F', opacity: 0 });
    const flash = el('div', 'abs', s.root, { inset: 0, zIndex: 31, opacity: 0, pointerEvents: 'none', background: '#FFFFFF' });
    const dl = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    // kalp atışları (audio.py ile aynı takvim)
    const beats = [];
    for (let t = ASK + 0.15, k = 0; t < ZERO - 0.1; t += Math.max(0.42, 0.62 - 0.03 * k), k++) beats.push(t);
    const blinkE = (e, lt, off) => (e === 'mood' && ((lt + off) * 1000) % 2900 < 120 ? 'closed' : e);
    // minik canavarların sahne takvimi: kutudan çıkış anı ve dizilme
    const OUT = { tel: -1, kulak: KUL - 0.06, mont: MONT - 0.06 };
    const LINE = MX;  // soru anında yerlerinde öne sıçrarlar

    s.update = (lt) => {
      const counting = lt >= COUNT && lt < ZERO;
      const MERGED = lt >= ZERO + 0.25;
      let beat = -9;
      beats.forEach((t) => { if (lt >= t) beat = t; });

      // ── kamera ──
      let z = 1.25, fx = 600, fy = 1400;
      if (lt < ASK) { z = 1.42 + 0.03 * prog(lt, 0, ASK); fx = 680 - 170 * ramp(lt, KUL - 0.4, 0.6) + 90 * ramp(lt, MONT - 0.4, 0.6); fy = 1440; }
      else if (lt < ZERO) { const q = ramp(lt, ASK, 0.5); z = lerp(1.45, 1.2, q) + 0.08 * ramp(lt, COUNT, ZERO - COUNT); fx = lerp(600, 590, q); fy = lerp(1440, 1420, q); }
      else { const q = ramp(lt, ZERO + 0.12, 0.95); z = lerp(1.3, 0.8, q); fx = lerp(590, 545, q); fy = lerp(1420, 900, q); }
      if (lt < ZERO) z *= 1 + 0.014 * Math.exp(-(lt - beat) * 10);
      const sx = shake(lt, ZERO + 0.25, 22, 0.5) + shake(lt, ZERO + 0.6, 16, 0.9) + shake(lt, EAT1 + 0.32, 12, 0.3) + shake(lt, EAT2 + 0.3, 12, 0.3);
      cam.style.transform = `translate(${540 - fx * z + sx}px,${SY - fy * z + sx * 0.4}px) scale(${z})`;

      stars.forEach((st) => (st.e.style.opacity = 0.45 + 0.55 * Math.abs(Math.sin(lt * 1.3 + st.ph))));
      BLD.forEach((b) => {
        if (!b.sign) return;
        const eaten = (b.key === 'kahve' && lt >= EAT1) || (b.key === 'sinema' && lt >= EAT2);
        const T = b.key === 'kahve' ? EAT1 : EAT2;
        const fl = 0.85 + 0.15 * Math.sin(lt * 7 + b.x);
        if (!eaten) { b.sign.style.display = 'block'; b.sign.style.opacity = fl; b.sign.style.transform = 'none'; }
        else {
          // tabela kopar, kavis çizerek ağza uçar, küçülür
          const k = prog(lt, T, 0.3);
          b.sign.style.display = k < 1 ? 'block' : 'none';
          const x0 = b.x + b.w / 2, y0 = b.top + SIGN_Y + 38, x = lerp(x0, MOUTH.x, E.inOut(k)), y = lerp(y0, MOUTH.y, E.inOut(k)) - 160 * Math.sin(Math.PI * k);
          b.sign.style.transform = `translate(${x - x0}px,${y - y0}px) scale(${1 - 0.8 * k}) rotate(${-30 * k}deg)`;
        }
        // ışıklar söner: yendikten sonra pencereler kararır
        const off = eaten ? prog(lt, T + 0.3, 0.4) : 0;
        b.wins.forEach((w, i) => { if (w.lit) w.e.style.opacity = 1 - off * (i % 5 === 0 ? 0.6 : 1); });
      });

      // ── kutular ──
      Object.entries(boxes).forEach(([k, b]) => {
        const op = k === 'tel' ? 1 : E.back(prog(lt, OUT[k] - 0.12, 0.25));
        b.fl.style.transform = `rotate(${-130 * op}deg)`;
        b.fr.style.transform = `rotate(${130 * op}deg)`;
        const jig = lt < OUT[k] && lt > OUT[k] - 0.6 ? Math.sin(lt * 40) * 3 : 0;
        b.e.style.transform = `translateX(${jig}px)`;
      });
      // ── minikler ──
      Object.entries(minis).forEach(([k, m], idx) => {
        const born = lt >= OUT[k];
        m.e.style.display = born && !MERGED ? 'block' : 'none';
        if (!born || MERGED) return;
        const bx = boxes[k].cx;
        let x = bx, y = FL + 8, sc = 1, rot = Math.sin(lt * 2.4 + idx) * 3, zi = 4;
        const t1 = lt - OUT[k];
        if (k !== 'tel' && t1 < 0.55) {  // kutudan fırlar, öne düşer
          const q = t1 / 0.55;
          y = lerp(FL - 120, FL + 8, q) - 260 * Math.sin(Math.PI * q);
          zi = q < 0.5 ? 2 : 4;
          sc = 0.9 + 0.1 * q;
        } else {
          const h = hop(lt, 0.62 + idx * 0.07, 16, idx * 0.2);
          y -= h.y; sc = 1;
        }
        if (lt >= ASK) {  // dizilirler: soru ve sayım
          const q = E.out(prog(lt, ASK + 0.05 * idx, 0.4));
          x = lerp(x, LINE[k], q);
          y = lerp(y, FL + 20, q) - 40 * Math.sin(Math.PI * q);
          if (counting) { rot = Math.sin(lt * 18 + idx) * 4; y -= 16 * Math.exp(-(lt - beat) * 9); }
        }
        if (lt >= ZERO) {  // birleşme: ortaya sıçrar
          const q = E.inOut(prog(lt, ZERO, 0.25));
          x = lerp(x, 540, q); y = lerp(y, FL - 140, q) - 120 * Math.sin(Math.PI * q); sc = 1 - 0.4 * q;
        }
        m.e.style.zIndex = zi;
        m.e.style.transform = `translate(${x - MW / 2}px,${y - MH}px) rotate(${rot}deg) scale(${sc})`;
        const bl = ((lt + idx * 0.9) * 1000) % 2600 < 130;
        m.a.style.display = bl ? 'none' : 'block';
        m.b.style.display = bl ? 'block' : 'none';
        m.x = x; m.y = y;
      });
      // ── pankartlar: minik canavar sağ patisinde tutar; birleşmede uçup devin göğsündeki etikete dönüşür ──
      const tagT = { tel: P1250, kulak: P500, mont: P1000 };
      Object.entries(tags).forEach(([k, g], idx) => {
        const m = minis[k];
        const show = lt >= Math.min(tagT[k], OUT[k] + 0.4) && lt < ZERO + 0.75;
        g.e.style.display = show ? 'block' : 'none';
        g.str.style.display = show && lt < ZERO + 0.25 ? 'block' : 'none';
        if (!show) return;
        const pop = lt >= tagT[k] ? 1 + 0.18 * Math.exp(-(lt - tagT[k]) * 6) * Math.cos((lt - tagT[k]) * 14) : 1;
        const mx = m.x ?? boxes[k].cx, my = m.y ?? FL;
        const px_ = mx + PAW.x, py_ = my + PAW.y;  // pati
        const sw = Math.sin(lt * 2 + idx * 1.7) * 4;  // pankart hafif sallanır (pati ekseninde)
        let tx = px_ - TW / 2, ty = py_ - STICK - TH, sc = (k === 'tel' ? 1 : E.back(prog(lt, OUT[k] + 0.35, 0.3))) * pop, rot = sw;
        if (counting) sc *= 1 + 0.06 * Math.exp(-(lt - beat) * 8);
        g.str.style.transform = `translate(${px_ - 5}px,${py_ - STICK}px) rotate(${sw}deg) scaleY(${Math.min(1, sc)})`;
        if (lt >= ZERO + 0.25) {  // devin göğsüne uçar
          const q = E.inOut(prog(lt, ZERO + 0.25, 0.45));
          const gx = MOUTH.x - TW / 2, gy = GY + 41 * CELL + (1 - E.out(prog(lt, ZERO + 0.15, 0.85))) * 950;
          tx = lerp(540 - TW / 2, gx, q); ty = lerp(FL - 460, gy, q) - 200 * Math.sin(Math.PI * q);
          sc = 1 - 0.3 * q; rot = 30 * q * (idx - 1);
          g.e.style.opacity = 1 - prog(lt, ZERO + 0.6, 0.15);
          g.e.style.transformOrigin = '50% 50%';
        } else { g.e.style.opacity = 1; g.e.style.transformOrigin = '50% 100%'; }
        // pankart çubuğun ucunda: dönme pati çevresinde
        const ang = (rot * Math.PI) / 180;
        const ox = lt >= ZERO + 0.25 ? 0 : Math.sin(ang) * (STICK), oy = lt >= ZERO + 0.25 ? 0 : STICK - Math.cos(ang) * STICK;
        g.e.style.transform = `translate(${tx + ox}px,${ty + oy}px) rotate(${rot}deg) scale(${sc})`;
      });
      // duman ve flaş: birleşme
      smoke.forEach((m, i) => {
        const k = prog(lt, ZERO + 0.2 + (i % 4) * 0.03, 0.8), on = k > 0 && k < 1;
        m.style.display = on ? 'block' : 'none';
        if (!on) return;
        const a = i * 0.52, r = 40 + 150 * E.out(k), d = 90 + (i % 3) * 40;
        m.style.transform = `translate(${540 + Math.cos(a) * r - d / 2}px,${FL - 200 + Math.sin(a) * r * 0.6 - 60 * k - d / 2}px) scale(${0.5 + 1.1 * E.out(k)})`;
        m.style.opacity = (1 - k) * 0.95;
      });
      dust.update(lt); crumbs1.update(lt); crumbs2.update(lt);

      // ── Taksitzilla ──
      const gOn = lt >= ZERO + 0.15;
      giant.style.display = gOn ? 'block' : 'none';
      if (gOn) {
        const rise = E.out(prog(lt, ZERO + 0.15, 0.85));
        const breath = 1 + 0.012 * Math.sin(lt * 2.2);
        const gy = (1 - rise) * 950 + Math.sin(lt * 1.7) * 4 + shake(lt, ZERO + 0.6, 6, 0.6);
        giant.style.transform = `translate(${Math.sin(lt * 1.1) * 6}px,${gy}px) scaleY(${breath})`;
        const roar = lt >= ZERO + 0.3 && lt < ZERO + 1.15;
        const eat = (lt >= EAT1 - 0.12 && lt < EAT1 + 0.32) || (lt >= EAT2 - 0.12 && lt < EAT2 + 0.3);
        const open = roar || eat;
        const bl = !open && lt > SCI && ((lt * 1000) % 3100 < 140);
        gShut.style.display = !open && !bl ? 'block' : 'none';
        gOpen.style.display = open ? 'block' : 'none';
        gBlink.style.display = bl ? 'block' : 'none';
        const tg = lt >= ZERO + 0.62;
        bigTag.style.display = tg ? 'block' : 'none';
        giant.querySelector('.tzstring').style.display = tg ? 'block' : 'none';
        if (tg) bigTag.style.transform = `rotate(${Math.sin(lt * 1.6) * 3}deg) scale(${E.back(prog(lt, ZERO + 0.62, 0.3))})`;
      }

      // ── Fıstık ──
      let fm = ['happy', null, 'happy'];
      if (lt >= P1250 - 0.1 && lt < KUL) fm = ['happy', null, 'happy'];
      if (lt >= KUL - 0.1 && lt < ASK) fm = ['celebrate', Math.floor(lt / 0.25) % 2 ? 'wave' : 'wave2', 'happy'];
      if (lt >= ASK) fm = ['thoughtful', null, 'half'];
      if (counting) fm = ['thoughtful', 'face', 'squeeze'];
      if (lt >= ZERO) fm = ['curious', 'face', 'wide'];
      if (lt >= SCI) fm = ['thoughtful', null, 'half'];
      if (lt >= CTA) fm = ['curious', null, 'mood'];
      if (lt >= FOLLOW) fm = ['happy', 'up', 'happy'];
      fs.set(fm[0], fm[1], blinkE(fm[2], lt, 0.4));
      let fy2 = FL, frot = Math.sin(lt * 1.3) * 1.5, fsy = 1;
      if (lt >= P1250 && lt < P1250 + 0.3) fsy = 1 - 0.05 * Math.sin(Math.PI * prog(lt, P1250, 0.3));
      if (lt >= KUL - 0.1 && lt < ASK) fy2 -= hop(lt, 0.5, 18).y;
      if (lt >= ZERO && lt < SCI) { frot = Math.sin(lt * 40) * 2.5; if (lt < ZERO + 0.4) fy2 -= 60 * Math.sin(Math.PI * prog(lt, ZERO, 0.4)); }
      fs.put(FX, fy2, { rot: frot, sy: fsy });

      // ── araştırma kartı ──
      const cOn = lt >= SCI && lt < APP;
      card.style.display = cOn ? 'block' : 'none';
      if (cOn) {
        card.style.transform = `scaleY(${E.out(prog(lt, SCI, 0.3))})`;
        [[cr1, R1], [cr2, R2]].forEach(([r, t]) => {
          r.e.style.opacity = clamp(prog(lt, t, 0.2));
          r.chip.style.transform = `scale(${lt >= t + 0.15 ? 1 + 0.25 * Math.exp(-(lt - t - 0.15) * 7) : 0})`;
        });
      }
      src.style.display = lt >= SCI + 0.3 && lt < APP ? 'block' : 'none';
      if (cOn) lesson.style.opacity = clamp(prog(lt, R2 + 0.5, 0.25));

      // ── uygulama: Özet ve yaklaşan taksitler ──
      const pOn = lt >= APP && lt < CTA + 0.3;
      phone.style.display = pOn ? 'block' : 'none';
      shade.style.opacity = 0.5 * Math.min(ramp(lt, APP, 0.3), 1 - ramp(lt, CTA - 0.05, 0.3));
      if (pOn) {
        const up = E.out(prog(lt, APP, 0.35)), down = E.inOut(prog(lt, CTA - 0.05, 0.3));
        phone.style.transform = `translateY(${(1 - up) * 1300 + down * 1300}px) rotate(${(1 - up) * 6}deg)`;
        drows.forEach((r, i) => {
          const t = ROWS + i * 0.14;
          r.style.opacity = clamp(prog(lt, t, 0.15));
          r.style.transform = `translateX(${(1 - E.out(prog(lt, t, 0.3))) * 80}px)`;
          r.style.background = lt >= SUM + i * 0.15 && lt < SUM + i * 0.15 + 0.35 ? '#FFF3D6' : 'transparent';
        });
        // tutar: 6.900 → (taksitler düşülür) → 4.150
        const steps = [6900, 5650, 5150, 4150];  // her taksit düşünce tutar bir basamak iner (ara değer yok)
        const si = [0, 1, 2].filter((i) => lt >= SUM + i * 0.15).length;
        amt.textContent = `${fmt(steps[si])} TL`;
        const sk = si ? prog(lt, SUM + (si - 1) * 0.15, 0.12) : 1;
        amt.style.opacity = 0.35 + 0.65 * sk;
        const kal = lt >= KALAN;
        amt.style.color = kal ? '#2F8F5A' : INK;
        amt.style.transform = `scale(${kal ? 1 + 0.08 * Math.exp(-(lt - KALAN) * 5) : 1})`;
        perDay.style.opacity = clamp(prog(lt, GUN, 0.2));
        perDay.style.transform = `translateY(${(1 - E.out(prog(lt, GUN, 0.3))) * 16}px)`;
      }

      // ── karar anı ──
      cdg.style.display = counting ? 'flex' : 'none';
      if (counting) {
        const k = prog(lt, COUNT, ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT)), loc = lt - COUNT - st;
        ring.style.background = `conic-gradient(#E04A3A ${360 * (1 - k)}deg, rgba(255,255,255,.18) 0)`;
        num.textContent = String(3 - st);
        num.style.transform = `scale(${1 + 0.35 * (1 - E.out(Math.min(1, loc * 4)))})`;
        cdg.style.opacity = Math.min(1, (lt - COUNT) * 8);
      }
      flash.style.opacity = lt >= ZERO + 0.2 && lt < ZERO + 0.55 ? 0.85 * (1 - prog(lt, ZERO + 0.2, 0.35)) : 0;
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      dl.update(lt);
    };
  };
}
