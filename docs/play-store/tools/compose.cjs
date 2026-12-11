// cap.cjs'in çektiği görüntülerden Play Store slaytlarını dizer (1080×1920) ve tanıtım görselini (1024×500) üretir.
// node docs/play-store/tools/compose.cjs <tr|en>   → docs/play-store/graphics/<lang>/01–08.png, graphics/feature-<lang>.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const S = process.env.WORK || path.join(require('os').tmpdir(), 'cep-store');
const REPO = path.resolve(__dirname, '../../..');
const GFX = path.join(REPO, 'docs/play-store/graphics');
const RES = `${REPO}/android/app/src/main/res/drawable-nodpi`;
const lang = process.argv[2] || 'tr';
const OUT = `${GFX}/${lang}`;
fs.mkdirSync(OUT, { recursive: true });
const raw = (n) => `file://${S}/raw/${lang}/${n}.png`;
const sprite = (k) => `file://${RES}/widget_mascot_${k}.png`;
const anim = (k, f = 0) => `file://${RES}/widget_anim_${k}_${f}.png`;
const scene = (k, s) => `file://${RES}/widget_scene_${k}_${s}.png`;
const cssFile = fs.readdirSync(`${REPO}/dist/assets`).find((f) => /^index-.*\.css$/.test(f));
const FONTS = (fs.readFileSync(`${REPO}/dist/assets/${cssFile}`, 'utf8').match(/@font-face\{[^}]*\}/g) || [])
  .filter((r) => /Bricolage|Atkinson/.test(r) && !/vietnamese/.test(r))
  .map((r) => r.replace(/url\(\.\//g, `url(file://${REPO}/dist/assets/`).replace(/font-display:swap;/, ''))
  .join('\n');
const PUBLIC = ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk', 'kartopu', 'bambu', 'tarcin', 'tospik'];
const NEW = ['kartopu', 'bambu', 'tarcin', 'tospik'];

const T = {
  tr: {
    new: 'YENİ',
    s1: ['Bütçe tutmanın<br>en tatlı hâli', 'Paranı 3 dokunuşta kaydet, ay sonuna kadar ne kadar harcayabileceğini bil.'],
    chips1: ['Reklam yok', 'Hesap yok', 'Ücretsiz'],
    s2: ['10 maskot, 10 tema', 'Yol arkadaşını seç. Dört yeni dost aramıza katıldı!'],
    s3: ['Ana ekranda<br>maskotun', 'Kalan paran bir bakışta, kayıt tek dokunuşta.'],
    s4: ['3 dokunuşta kayıt', 'Tutar, kategori, kaydet. Bu kadar.'],
    steps4: ['Tutar', 'Kategori', 'Kaydet'],
    s5: ['Paran nereye<br>gidiyor?', 'Kategori pastası tek bakışta gösterir.'],
    s6: ['Haftan ve ayın<br>bir bakışta', 'Haftalık grafik ve renkli ay karnesi.'],
    s7: ['Altın, döviz ve<br>kripto tek yerde', 'Alış fiyatını gir, kârını ve zararını gör.'],
    s8: ['Hesap yok,<br>reklam yok', 'Kayıtların telefonunda kalır. Tek dokunuşla tüm tutarları gizle.'],
    w: { avail: 'Kullanılabilir', until: 'Aralık sonuna kadar', exp: 'Gider', inc: 'Gelir', amt: '7.775,00 TL', date: '11 Aralık Cuma' },
    feat: ['Cep Defteri', 'Maskotlu bütçe defteri'],
  },
  en: {
    new: 'NEW',
    s1: ['The cutest way<br>to budget', 'Log money in 3 taps and know what you can spend until month end.'],
    chips1: ['No ads', 'No account', 'Free'],
    s2: ['10 mascots, 10 themes', 'Pick your buddy. Four new friends just arrived!'],
    s3: ['Your mascot on<br>the home screen', 'What’s left at a glance, logging in one tap.'],
    s4: ['Log it in 3 taps', 'Amount, category, save. That’s it.'],
    steps4: ['Amount', 'Category', 'Save'],
    s5: ['Where does your<br>money go?', 'The category pie shows it at a glance.'],
    s6: ['Week & month<br>at a glance', 'A weekly chart and a colorful monthly report card.'],
    s7: ['Gold, FX and crypto<br>in one place', 'Enter your buy price, see your gain or loss.'],
    s8: ['No account.<br>No ads.', 'Your records stay on your phone. Hide every amount in one tap.'],
    w: { avail: 'Available', until: 'until end of December', exp: 'Expense', inc: 'Income', amt: '₺7,775.00', date: 'Friday, December 11' },
    feat: ['Cep Defteri', 'A pixel-mascot budget book'],
  },
}[lang];

const CSS = `
${FONTS}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:'Atkinson Hyperlegible Next Variable',sans-serif;position:relative}
.bg{position:absolute;inset:0}
.px{position:absolute;inset:0;background-image:
  linear-gradient(var(--dot) 0 0),linear-gradient(var(--dot) 0 0);
  background-size:12px 12px;background-repeat:no-repeat;opacity:.55}
.head{position:absolute;left:0;right:0;top:110px;text-align:center;padding:0 70px;color:var(--ink)}
h1{font-family:'Bricolage Grotesque Variable';font-weight:800;font-size:100px;line-height:1.0;letter-spacing:-2px}
.sub{font-size:40px;line-height:1.3;margin-top:28px;font-weight:600;opacity:.85}
.badge{display:inline-block;background:#E8443A;color:#fff;font-family:'Bricolage Grotesque Variable';font-weight:800;font-size:34px;letter-spacing:2px;padding:8px 22px;border-radius:999px;transform:rotate(-4deg);box-shadow:0 6px 0 rgba(0,0,0,.15);margin-bottom:22px}
.phone{position:absolute;left:50%;transform:translateX(-50%);background:#1d1b19;border-radius:96px;padding:20px;box-shadow:0 40px 80px rgba(0,0,0,.28),0 0 0 4px rgba(255,255,255,.25) inset}
.phone .scr{border-radius:78px;overflow:hidden;position:relative;background:#fff}
.phone .scr img.shot{display:block;width:100%}
.pix{image-rendering:pixelated;position:absolute}
.chips{display:flex;gap:16px;justify-content:center;margin-top:30px}
.chip{background:rgba(255,255,255,.75);color:var(--ink);font-weight:700;font-size:30px;padding:10px 24px;border-radius:999px}
.spark{position:absolute;image-rendering:pixelated}
`;

// Arka planda serpiştirilmiş piksel yıldızlar
function sparkles(seed, col, n = 22) {
  let x = seed;
  const r = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  let h = '';
  for (let i = 0; i < n; i++) {
    const s = 6 + Math.floor(r() * 3) * 3, X = Math.floor(r() * 1040), Y = Math.floor(r() * 1880);
    h += `<svg class="spark" style="left:${X}px;top:${Y}px;opacity:${0.35 + r() * 0.4}" width="${s * 3}" height="${s * 3}" viewBox="0 0 3 3"><path d="M1 0h1v1h1v1h-1v1h-1v-1h-1v-1h1z" fill="${col}"/></svg>`;
  }
  return h;
}

function phone({ shot, w = 720, top = 560, inner = '', crop = 0, rot = 0, left = null, z = 1 }) {
  const sw = w - 40, sh = Math.round(sw * 2532 / 1170);
  const pos = left === null ? '' : `left:${left}px;transform:rotate(${rot}deg);`;
  return `<div class="phone" style="top:${top}px;width:${w}px;${pos}z-index:${z}">
    <div class="scr" style="height:${sh}px">${shot ? `<img class="shot" src="${shot}" style="margin-top:${-crop}px">` : ''}${inner}</div></div>`;
}

function slide({ bg, ink = '#24180F', dot = 'rgba(255,255,255,.5)', head, sub, badge = false, body, seed = 3, extra = '' }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
  <body style="--ink:${ink};--dot:${dot}"><div class="bg" style="background:${bg}"></div>${sparkles(seed, dot)}
  <div class="head">${badge ? `<div class="badge">${T.new}</div><br>` : ''}<h1>${head}</h1><div class="sub">${sub}</div>${extra}</div>
  ${body}</body></html>`;
}

// Ana ekran araçları (gerçek araç düzenine yakın: sahne, maskot, tutar paneli, düğmeler)
function widgets() {
  const W = T.w;
  const panel = (fs = 1) => `<div style="background:rgba(255,249,240,.92);border-radius:${22 * fs}px;padding:${12 * fs}px ${16 * fs}px;color:#23201B">
      <div style="font-size:${17 * fs}px;font-weight:700;opacity:.7">${W.avail}</div>
      <div style="font-family:'Bricolage Grotesque Variable';font-weight:800;font-size:${31 * fs}px;letter-spacing:-.5px;white-space:nowrap">${W.amt}</div>
      <div style="font-size:${15 * fs}px;opacity:.65">${W.until}</div></div>`;
  const wide = (k, btn, ink, soft) => `<div style="position:absolute;left:30px;top:270px;width:620px;height:330px;border-radius:40px;overflow:hidden;background:url(${scene(k, 'wide')}) center/cover;box-shadow:0 10px 24px rgba(0,0,0,.2)">
      <img class="pix" src="${anim(k, 0)}" style="left:28px;bottom:26px;height:190px">
      <div style="position:absolute;right:22px;top:22px">${panel(1.1)}</div>
      <div style="position:absolute;right:22px;bottom:24px;display:flex;gap:12px">
        <div style="background:${btn};color:${ink};font-weight:800;font-size:26px;padding:14px 30px;border-radius:999px">${W.exp}</div>
        <div style="background:${soft};color:#23201B;font-weight:800;font-size:26px;padding:14px 30px;border-radius:999px">${W.inc}</div></div></div>`;
  const sq = (k, x, btn, ink) => `<div style="position:absolute;left:${x}px;top:630px;width:295px;height:295px;border-radius:40px;overflow:hidden;background:url(${scene(k, 'square')}) center/cover;box-shadow:0 10px 24px rgba(0,0,0,.2)">
      <div style="position:absolute;left:14px;top:14px;right:14px">${panel(0.82)}</div>
      <img class="pix" src="${anim(k, 0)}" style="left:10px;bottom:12px;height:130px">
      <div style="position:absolute;right:16px;bottom:16px;width:64px;height:64px;border-radius:50%;background:${btn};color:${ink};font-size:46px;font-weight:700;display:grid;place-items:center;line-height:1">+</div></div>`;
  const strip = (k, btn, ink) => `<div style="position:absolute;left:30px;top:955px;width:620px;height:190px;border-radius:40px;overflow:hidden;background:url(${scene(k, 'strip')}) center/cover;box-shadow:0 10px 24px rgba(0,0,0,.2)">
      <img class="pix" src="${anim(k, 0)}" style="left:30px;bottom:10px;height:140px">
      <div style="position:absolute;left:230px;top:30px">${panel(0.95)}</div>
      <div style="position:absolute;right:24px;top:58px;width:72px;height:72px;border-radius:50%;background:${btn};color:${ink};font-size:52px;font-weight:700;display:grid;place-items:center;line-height:1">+</div></div>`;
  const icons = PUBLIC.slice(0, 4).concat(['tospik']).map((k) => `<div style="width:96px;height:96px;border-radius:26px;background:#fff8ef;display:grid;place-items:center;box-shadow:0 4px 10px rgba(0,0,0,.15)"><img src="${sprite(k)}" style="width:80px;image-rendering:pixelated"></div>`).join('');
  return `<div style="position:absolute;inset:0;background:linear-gradient(170deg,#F9D9C4 0%,#EFC6D8 45%,#C9D6F2 100%)">
    <div style="position:absolute;left:44px;top:80px;color:#3A2A30"><div style="font-family:'Bricolage Grotesque Variable';font-weight:700;font-size:120px;letter-spacing:-3px;line-height:1">14:20</div><div style="font-size:28px;font-weight:700;margin-top:8px;opacity:.75">${W.date}</div></div>
    ${wide('kartopu', '#5B9BD5', '#14202E', '#E6EEF5')}
    ${sq('bambu', 30, '#3F7A34', '#FFFFFF')}${sq('tarcin', 355, '#E27A3B', '#2A1A0E')}
    ${strip('tospik', '#6FB45C', '#14240E')}
    <div style="position:absolute;left:40px;right:40px;top:1180px;display:flex;justify-content:space-between">${icons}</div></div>`;
}

const slides = [
  // 1: Kahraman
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 30%,#FFC98A 0%,#F59F55 70%)', seed: 11,
    head: T.s1[0], sub: T.s1[1], extra: `<div class="chips">${T.chips1.map((c) => `<span class="chip">${c}</span>`).join('')}</div>`,
    body: phone({ shot: raw('home-fistik'), top: 720 }) +
      `<img class="pix" src="${sprite('fistik')}" style="left:770px;top:600px;width:280px;z-index:3;transform:scaleX(-1)">`,
  }),
  // 2: 10 maskot
  () => {
    const row = PUBLIC.map((k, i) => `<div style="position:relative;width:98px;text-align:center">
        <img src="${sprite(k)}" style="width:98px;image-rendering:pixelated;display:block">
        ${NEW.includes(k) ? `<span style="position:absolute;top:-16px;left:50%;transform:translateX(-50%) rotate(-6deg);background:#E8443A;color:#fff;font:800 17px 'Bricolage Grotesque Variable';padding:3px 9px;border-radius:99px;letter-spacing:1px">${T.new}</span>` : ''}</div>`).join('');
    return slide({
      bg: 'linear-gradient(180deg,#FFF3D9 0%,#FFE1B8 100%)', dot: 'rgba(240,150,90,.45)', seed: 5,
      head: T.s2[0], sub: T.s2[1],
      body: `<div style="position:absolute;left:30px;right:30px;top:530px;display:flex;justify-content:space-between">${row}</div>` +
        phone({ shot: raw('home-bambu'), w: 470, top: 760, left: 30, rot: -8, z: 1 }) +
        phone({ shot: raw('home-tospik'), w: 470, top: 760, left: 580, rot: 8, z: 1 }) +
        phone({ shot: raw('home-kartopu'), w: 520, top: 700, left: 280, z: 2 }),
    });
  },
  // 3: Araçlar
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 25%,#C8E8FB 0%,#86C3EC 75%)', ink: '#10283A', seed: 21,
    head: T.s3[0], sub: T.s3[1],
    body: phone({ inner: widgets(), top: 600 }),
  }),
  // 4: 3 dokunuş
  () => {
    const dot = (n, x, y, label) => `<div style="position:absolute;left:${x}px;top:${y}px;display:flex;align-items:center;gap:14px;z-index:5">
       <div style="width:76px;height:76px;border-radius:50%;background:#E8443A;color:#fff;font:800 44px 'Bricolage Grotesque Variable';display:grid;place-items:center;box-shadow:0 6px 0 rgba(0,0,0,.18)">${n}</div>
       </div>`;
    return slide({
      bg: 'radial-gradient(120% 70% at 50% 25%,#FFC2D1 0%,#F38BA8 75%)', seed: 9,
      head: T.s4[0], sub: T.s4[1],
      body: phone({ shot: raw('add'), w: 680, top: 470 }) +
        dot(1, 98, 790, T.steps4[0]) + dot(2, 98, 1445, T.steps4[1]) + dot(3, 98, 1760, T.steps4[2]),
    });
  },
  // 5: Pasta
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 25%,#DCCFFC 0%,#A891EA 75%)', ink: '#1F1640', seed: 15, badge: true,
    head: T.s5[0], sub: T.s5[1],
    body: phone({ shot: raw('reports-top'), top: 700 }) + `<img class="pix" src="${sprite('tarcin')}" style="left:800px;top:600px;width:240px;z-index:4;transform:scaleX(-1)">` +
      `<div style="position:absolute;left:50px;top:1130px;width:980px;height:600px;overflow:hidden;border-radius:44px;z-index:3;box-shadow:0 30px 60px rgba(30,20,60,.35);transform:rotate(-2deg);background:#FFFDF8"><img src="${raw('donutcard')}" style="width:100%;display:block"></div>`,
  }),
  // 6: Hafta + karne
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 25%,#C9F0D6 0%,#7FCF9D 75%)', ink: '#10301C', seed: 31, badge: true,
    head: T.s6[0], sub: T.s6[1],
    body: phone({ shot: raw('week'), w: 500, top: 800, left: 40, rot: -6, z: 1 }) + phone({ shot: raw('reportcard'), w: 540, top: 740, left: 500, rot: 4, z: 2 }),
  }),
  // 7: Yatırım
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 25%,#FFE7A6 0%,#F0C14B 75%)', seed: 41, badge: true,
    head: T.s7[0], sub: T.s7[1],
    body: phone({ shot: raw('invest-gold'), top: 700 }) + `<img class="pix" src="${sprite('ceviz')}" style="left:20px;top:620px;width:250px;z-index:3">`,
  }),
  // 8: Gizlilik
  () => slide({
    bg: 'radial-gradient(120% 70% at 50% 25%,#4A4880 0%,#24234A 75%)', ink: '#FFFFFF', dot: 'rgba(255,230,150,.7)', seed: 51,
    head: T.s8[0], sub: T.s8[1],
    body: phone({ shot: raw('home-hidden'), top: 700 }),
  }),
];

function feature() {
  const row = PUBLIC.map((k) => `<img src="${sprite(k)}" style="width:84px;image-rendering:pixelated">`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS} body{width:1024px;height:500px}</style></head>
  <body style="--dot:rgba(255,255,255,.55)"><div class="bg" style="background:radial-gradient(120% 120% at 30% 20%,#FFC98A 0%,#F59F55 75%)"></div>${sparkles(77, 'rgba(255,255,255,.6)', 14)}
  <div style="position:absolute;left:60px;top:80px;color:#24180F">
    <div style="font-family:'Bricolage Grotesque Variable';font-weight:800;font-size:96px;letter-spacing:-2px;line-height:1">${T.feat[0]}</div>
    <div style="font-size:38px;font-weight:700;margin-top:14px;opacity:.85">${T.feat[1]}</div></div>
  <img class="pix" src="${sprite('fistik')}" style="right:60px;top:40px;width:230px;transform:scaleX(-1)">
  <div style="position:absolute;left:50px;right:50px;bottom:40px;display:flex;justify-content:space-between;background:rgba(255,248,236,.75);border-radius:30px;padding:10px 16px">${row}</div>
  </body></html>`;
}

(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const render = async (html, path, w = 1080, h = 1920) => {
    await p.setViewportSize({ width: w, height: h });
    fs.writeFileSync(`${S}/tmp.html`, html);
    await p.goto(`file://${S}/tmp.html`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path });
  };
  for (const f of fs.readdirSync(OUT)) if (/^\d\d\.png$/.test(f)) fs.unlinkSync(`${OUT}/${f}`);
  for (let i = 0; i < slides.length; i++) await render(slides[i](), `${OUT}/0${i + 1}.png`);
  await render(feature(), `${GFX}/feature-${lang}.png`, 1024, 500);
  await b.close();
})();
