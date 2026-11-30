/**
 * Ham ekranlardan (capture.cjs) Play Store görsellerini üretir:
 *   graphics/raw/{tr,en}/04-widget.png   ana ekran aracı sahnesi (Android araç çizimleriyle)
 *   graphics/{tr,en}/01..08.png           1080×1920 telefon ekran görüntüleri
 *   graphics/feature-{tr,en}.png          1024×500 öne çıkan grafik
 *   graphics/overview.png                 hepsinin özeti (yalnız göz atmak için)
 */
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { launch, VIEWPORT, SCALE } = require('./lib.cjs');

const ROOT = path.resolve(__dirname, '../..');
const G = path.join(ROOT, 'docs/play-store/graphics');
const RAW = path.join(G, 'raw');
const ART = path.join(ROOT, 'android/app/src/main/res/drawable-nodpi');
const NM = path.join(ROOT, 'node_modules/@fontsource-variable');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'store-shots-'));
const url = (p) => 'file://' + p;
const art = (n) => url(path.join(ART, n + '.png'));

const FONTS = `
<link rel="stylesheet" href="${url(path.join(NM, 'bricolage-grotesque/wght.css'))}">
<link rel="stylesheet" href="${url(path.join(NM, 'atkinson-hyperlegible-next/wght.css'))}">`;
const DISPLAY = `'Bricolage Grotesque Variable', system-ui, sans-serif`;
const TEXT = `'Atkinson Hyperlegible Next Variable', system-ui, sans-serif`;

/** Maskot renkleri (android/.../widget_mascot_colors.xml ile aynı). */
const M = {
  fistik: { btn: '#E9893C', ink: '#2A1A0E', soft: 'rgba(251,227,204,.9)', frame: '#B66B2F', bg: '#F8E4D2', deep: '#7A3A12' },
  bilge: { btn: '#5867B5', ink: '#FFFFFF', soft: 'rgba(222,220,228,.9)', frame: '#45508D', bg: '#1F2350', deep: '#F3EEDF' },
  ceviz: { btn: '#9A5E33', ink: '#FFFFFF', soft: 'rgba(235,218,202,.9)', frame: '#784928', bg: '#F1E4CF', deep: '#5A3214' },
  diken: { btn: '#5F7A26', ink: '#FFFFFF', soft: 'rgba(223,224,200,.9)', frame: '#4A5F1E', bg: '#E5EDD6', deep: '#34481F' },
  karamel: { btn: '#E2A75A', ink: '#2A1A0E', soft: 'rgba(249,233,210,.9)', frame: '#B08246', bg: '#DCEAF6', deep: '#23466B' },
  pamuk: { btn: '#F06A98', ink: '#2A1A0E', soft: 'rgba(252,220,222,.9)', frame: '#BB5377', bg: '#FBE1EA', deep: '#8A2C52' },
};

const COPY = {
  tr: {
    feature: 'Paranın nereye gittiğini maskotunla takip et',
    widgetTitle: 'Kullanılabilir',
    amount: '5.160,00 TL',
    until: 'Kasım sonuna kadar',
    untilShort: 'Kasım sonu',
    expense: 'Gider',
    income: 'Gelir',
    clock: '14:20',
    date: '16 Kasım Pazartesi',
    slides: [
      ['Ay sonuna kadar ne kadar harcayabilirsin?', 'Yaklaşan ödemeler ve birikim payı düşülmüş, net rakam.'],
      ['3 dokunuşta kayıt', 'Tutar, kategori, kaydet. Bu kadar.'],
      ['Harcamanı plan çizgisiyle izle', 'Plandan hızlı gidersen maskotun nazikçe söyler.'],
      ['Ana ekranda maskotun', 'Kullanılabilir paran ve tek dokunuşla kayıt.'],
      ['Maskotun neden böyle düşündüğünü söyler', 'Her yorumun arkasında açık bir kural var.'],
      ['Altın ve döviz tek hesapta', 'Gram, çeyrek, dolar… güncel fiyatla.'],
      ['6 maskot, 6 tema', 'Yol arkadaşını sen seç.'],
      ['Her kayıt bir bakışta', 'Arama, etiketler; kaydırarak sil ya da kopyala.'],
    ],
  },
  en: {
    feature: 'Track your money with a pixel buddy',
    widgetTitle: 'Available',
    amount: '₺5,160.00',
    until: 'until end of November',
    untilShort: 'to 30 Nov',
    expense: 'Expense',
    income: 'Income',
    clock: '2:20',
    date: 'Monday, November 16',
    slides: [
      ['How much can you spend until month end?', 'Upcoming bills and savings already set aside.'],
      ['Log a spend in 3 taps', "Amount, category, save. That's it."],
      ['Track spending against a plan line', 'Go too fast and your buddy gently lets you know.'],
      ['Your buddy on the home screen', 'Available money and one-tap entries.'],
      ['Your buddy tells you the why', 'Every comment comes with a clear rule.'],
      ['Gold and currency in one place', 'Grams, coins, dollars… at current prices.'],
      ['6 buddies, 6 themes', 'Pick your own sidekick.'],
      ['Every entry at a glance', 'Search, tags; swipe to delete or copy.'],
    ],
  },
};

/* ---------------- Ana ekran aracı sahnesi (telefon ekranı boyutunda) ---------------- */

/** Android düzenlerinin (widget_medium / widget_square / widget_small) HTML karşılığı; 1 CSS px = 1 dp. */
function widgetHtml(lang) {
  const c = COPY[lang];
  const panel = (big = 28) => `
    <div class="panel">
      <div class="t">${c.widgetTitle}</div>
      <div class="a" style="font-size:${big}px">${c.amount}</div>
      <div class="t">${c.until}</div>
    </div>`;
  const medium = (k) => `
    <div class="w medium" style="--frame:${M[k].frame}">
      <div class="in" style="background-image:url(${art(`widget_scene_${k}_wide`)})">
        <div class="row">
          <div class="left"><img class="px" src="${art(`widget_anim_${k}_write`)}"></div>
          <div class="right">${panel(25)}
            <div class="sp"></div>
            <div class="btns">
              <div class="b" style="background:${M[k].btn};color:${M[k].ink}">${c.expense}</div>
              <div class="b" style="background:${M[k].soft}">${c.income}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  const square = (k, night) => `
    <div class="w square" style="--frame:${M[k].frame}">
      <div class="in" style="background-image:url(${art(`widget_scene_${k}_square`)})">
        <div class="col">${panel(19).replace('class="panel"', `class="panel${night ? ' dark' : ''}"`)}
          <div class="m"><img class="px" src="${art(`widget_anim_${k}_0`)}"></div>
        </div>
        <div class="plus" style="background:${M[k].btn};color:${M[k].ink}">+</div>
      </div>
    </div>`;
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
    * { box-sizing: border-box; margin: 0; }
    html, body { width: ${VIEWPORT.width}px; height: ${VIEWPORT.height}px; overflow: hidden; }
    body { font-family: Roboto, 'Noto Sans', system-ui, sans-serif; color: #23201B;
      background: radial-gradient(120% 70% at 20% 0%, #FCE6D3 0%, transparent 60%),
                  radial-gradient(120% 80% at 100% 100%, #F3C9B0 0%, transparent 60%),
                  linear-gradient(160deg, #F7DCC8, #EFC3AE 55%, #E6B4A6); }
    .status { display: flex; justify-content: space-between; padding: 10px 22px 0; font-size: 13px; font-weight: 600; color: #3A2A22; }
    .clock { padding: 64px 24px 0; font-family: ${DISPLAY}; color: #3A2A22; }
    .clock b { display: block; font-size: 66px; font-weight: 500; letter-spacing: -1px; line-height: 1; }
    .clock span { font-family: ${TEXT}; font-size: 15px; opacity: .8; }
    .grid { position: absolute; left: 16px; right: 16px; bottom: 96px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .w { background: var(--frame); border-radius: 20px; padding: 2px; box-shadow: 0 6px 18px rgba(80,40,20,.18); }
    .w { min-width: 0; } .w .in { width: 100%; height: 100%; border-radius: 18px; overflow: hidden; background-size: cover; background-position: center; background-color: #F4EFE6; image-rendering: pixelated; position: relative; }
    .medium { grid-column: span 2; height: 196px; }
    .square { height: 172px; }
    .row { display: flex; height: 100%; padding: 8px; }
    .left { flex: 44; min-width: 0; display: flex; align-items: flex-end; justify-content: center; }
    .left img { display: block; width: 100%; height: auto; max-height: 100%; object-fit: contain; object-position: bottom; }
    .right { flex: 56; min-width: 0; margin-left: 6px; display: flex; flex-direction: column; }
    .panel { background: rgba(251,247,240,.85); border-radius: 16px; padding: 6px 10px 6px 12px; }
    .panel.dark { background: rgba(35,32,27,.82); color: #F1EBE0; }
    .panel.dark .t { color: #C3B9A9; }
    .t { font-size: 11px; color: #5B5448; line-height: 1.25; white-space: nowrap; }
    .a { font-weight: 700; line-height: 30px; height: 30px; white-space: nowrap; letter-spacing: -.3px; }
    .sp { flex: 1; }
    .btns { display: flex; gap: 6px; height: 36px; }
    .b { flex: 1; border-radius: 100px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; border: 1px solid rgba(255,255,255,.22); }
    .col { display: flex; flex-direction: column; height: 100%; padding: 8px; }
    .m { flex: 1; display: flex; justify-content: center; align-items: flex-end; margin-top: 4px; min-height: 0; }
    .m img { display: block; height: 100%; max-width: 100%; object-fit: contain; object-position: bottom; }
    .plus { position: absolute; right: 8px; bottom: 8px; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 22px; font-weight: 500; line-height: 1; }
    .px { image-rendering: pixelated; }
    .dock { position: absolute; left: 0; right: 0; bottom: 24px; display: flex; justify-content: center; }
    .dock i { display: block; width: 110px; height: 5px; border-radius: 3px; background: rgba(58,42,34,.45); }
  </style></head><body>
    <div class="clock"><b>${c.clock}</b><span>${c.date}</span></div>
    <div class="grid">
      ${medium('fistik')}
      ${square('pamuk')}
      ${square('bilge', true)}
    </div>
    <div class="dock"><i></i></div>
  </body></html>`;
}

/* ---------------- 1080×1920 mağaza kareleri ---------------- */

const SLIDES = [
  { raw: '01-home', k: 'fistik' },
  { raw: '02-add', k: 'karamel' },
  { raw: '03-spending', k: 'diken' },
  { raw: '04-widget', k: 'fistik', bg: '#F6E7DA', peek: false },
  { raw: '04-night-why', k: 'bilge', dark: true },
  { raw: '05-invest', k: 'ceviz' },
  { fan: ['06-theme-pamuk', '07-theme-ceviz', '08-theme-karamel'], k: 'pamuk' },
  { raw: '09-tx', k: 'pamuk', bg: '#F7E6EC' },
];

/** Telefon: ekran 384×700 CSS px → 836 px genişlik (×2,18). */
const SCREEN_W = 800;
const SCREEN_H = Math.round((SCREEN_W * VIEWPORT.height) / VIEWPORT.width);

function phone(src, { w = SCREEN_W, extra = '' } = {}) {
  const h = Math.round((w * VIEWPORT.height) / VIEWPORT.width);
  const bez = Math.round(w * 0.022);
  return `<div class="phone" style="width:${w + 2 * bez}px;height:${h + 2 * bez}px;padding:${bez}px;border-radius:${Math.round(w * 0.085)}px;${extra}">
    <img src="${url(src)}" style="width:${w}px;height:${h}px;border-radius:${Math.round(w * 0.065)}px">
  </div>`;
}

function slideHtml(lang, i) {
  const s = SLIDES[i];
  const [title, sub] = COPY[lang].slides[i];
  const col = M[s.k];
  const dark = !!s.dark;
  const bg = s.bg || col.bg;
  const ink = dark ? '#F3EEDF' : '#23201B';
  const deep = dark ? '#C9CDF2' : col.deep;
  const raw = (n) => path.join(RAW, lang, n + '.png');
  let body;
  if (s.fan) {
    const w = 560;
    body = `<div class="fan">
      ${phone(raw(s.fan[0]), { w, extra: 'position:absolute;left:18px;top:120px;transform:rotate(-8deg);' })}
      ${phone(raw(s.fan[2]), { w, extra: 'position:absolute;right:18px;top:120px;transform:rotate(8deg);' })}
      ${phone(raw(s.fan[1]), { w, extra: 'position:absolute;left:50%;top:40px;transform:translateX(-50%);' })}
    </div>
    <div class="row6">${Object.keys(M).map((k) => `<img class="px" src="${art(`widget_mascot_${k}`)}">`).join('')}</div>`;
  } else {
    const peek = s.peek === false ? '' : `<img class="peek px" src="${art(`widget_anim_${s.k}_0`)}">`;
    body = `<div class="stage">${phone(raw(s.raw))}${peek}</div>`;
  }
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
    * { box-sizing: border-box; margin: 0; }
    html, body { width: 1080px; height: 1920px; overflow: hidden; }
    body { background: ${bg}; color: ${ink}; font-family: ${TEXT}; position: relative;
      background-image: radial-gradient(${dark ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.045)'} 3px, transparent 3.5px);
      background-size: 48px 48px; background-position: 12px 12px; }
    .glow { position: absolute; inset: 0; background: radial-gradient(70% 45% at 50% 62%, ${dark ? 'rgba(120,130,220,.28)' : 'rgba(255,255,255,.6)'}, transparent 70%); }
    .cap { position: absolute; top: 74px; left: 70px; right: 70px; text-align: center; }
    h1 { font-family: ${DISPLAY}; font-weight: 750; font-size: ${title.length > 30 ? 70 : 80}px; line-height: 1.04; letter-spacing: -1.5px; text-wrap: balance; }
    p { margin-top: 18px; font-size: 36px; line-height: 1.25; color: ${deep}; font-weight: 600; text-wrap: balance; }
    .stage { position: absolute; left: 50%; transform: translateX(-50%); transform-origin: 50% 100%; bottom: 30px; }
    .phone { background: #1E1A17; box-shadow: 0 30px 70px rgba(40,20,10,${dark ? '.55' : '.22'}), 0 0 0 3px rgba(255,255,255,${dark ? '.08' : '.5'}); }
    .phone img { display: block; }
    .peek { position: absolute; width: 210px; right: -46px; top: -128px; filter: drop-shadow(0 6px 0 rgba(0,0,0,.08)); }
    .px { image-rendering: pixelated; }
    .fan { position: absolute; left: 0; right: 0; top: 380px; height: 1300px; }
    .row6 { position: absolute; bottom: 40px; left: 0; right: 0; display: flex; justify-content: center; gap: 22px; }
    .row6 img { width: 130px; height: 130px; background: rgba(255,255,255,.7); border-radius: 30px; padding: 4px; box-shadow: 0 6px 16px rgba(80,30,50,.12); }
  </style></head><body><div class="glow"></div>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    ${body}
    <script>
      // Telefon (ve üstündeki maskot) başlığın altına sığsın: gerekirse küçülür.
      const st = document.querySelector('.stage');
      if (st) {
        const cap = document.querySelector('.cap').getBoundingClientRect().bottom;
        const peek = st.querySelector('.peek') ? 128 : 0;
        const k = Math.min(1, (1920 - 30 - cap - 36) / (st.offsetHeight + peek));
        st.style.transform = 'translateX(-50%) scale(' + k + ')';
      }
    </script>
  </body></html>`;
}

/* ---------------- 1024×500 öne çıkan grafik: Fıstık'ın odası ---------------- */

function featureHtml(lang) {
  const cell = 6; // maskot piksel boyutu (araç çizimleri 12 px = 1 piksel, 35 piksel genişlik)
  // Altı maskot halının üstünde yan yana; ortadaki Fıstık defterine yazıyor. [çizim, içerik başı (piksel), aynala]
  const row = [
    ['widget_anim_bilge_0', 6, false],
    ['widget_anim_ceviz_0', 6, false],
    ['widget_anim_fistik_write', 8, false],
    ['widget_anim_karamel_0', 4, true],
    ['widget_anim_pamuk_0', 4, true],
    ['widget_anim_diken_0', 4, true],
  ];
  const slot = 150, gap = 16, x0 = Math.round((1024 - (6 * slot + 5 * gap)) / 2);
  const sprites = row
    .map(([n, off, flip], i) => {
      const left = x0 + i * (slot + gap) - off * cell;
      return `<img class="px" src="${art(n)}" style="position:absolute;left:${left}px;bottom:18px;width:${35 * cell}px;${flip ? 'transform:scaleX(-1);' : ''}">`;
    })
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
    * { box-sizing: border-box; margin: 0; }
    html, body { width: 1024px; height: 500px; overflow: hidden; }
    body { position: relative; background: #F4EFE6; }
    .scene { position: absolute; left: -38px; top: -30px; width: 1100px; height: 540px; image-rendering: pixelated; }
    .shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,246,236,.0) 0%, rgba(255,246,236,.0) 60%, rgba(60,30,10,.10) 100%); }
    .panel { position: absolute; left: 50%; top: 42px; transform: translateX(-50%); padding: 20px 44px 24px; text-align: center;
      background: rgba(251,247,240,.92); border-radius: 26px; box-shadow: 0 10px 0 rgba(120,70,30,.12), 0 0 0 3px rgba(182,107,47,.35); }
    h1 { font-family: ${DISPLAY}; font-weight: 800; font-size: 82px; line-height: 1; letter-spacing: -2px; color: #23201B; white-space: nowrap; }
    h1 span { color: #B4501E; }
    p { margin-top: 12px; font-family: ${DISPLAY}; font-weight: 650; font-size: 25px; color: #7A3A12; white-space: nowrap; }
    .px { image-rendering: pixelated; }
  </style></head><body>
    <img class="scene" src="${art('widget_scene_fistik_wide')}">
    <div class="shade"></div>
    ${sprites}
    <div class="panel"><h1>Cep <span>Defteri</span></h1><p>${COPY[lang].feature}</p></div>
  </body></html>`;
}

async function render(browser, html, out, size, scale = 1) {
  const file = path.join(TMP, path.basename(out) + '.html');
  fs.writeFileSync(file, html);
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: scale });
  await page.goto(url(file));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelectorAll('script').forEach((sc) => eval(sc.textContent)));
  await page.waitForTimeout(150);
  await page.screenshot({ path: out });
  await page.close();
  console.log('✓', path.relative(ROOT, out));
}

(async () => {
  const browser = await launch();
  for (const lang of ['tr', 'en']) {
    await render(browser, widgetHtml(lang), path.join(RAW, lang, '04-widget.png'), VIEWPORT, SCALE);
    fs.mkdirSync(path.join(G, lang), { recursive: true });
    for (const f of fs.readdirSync(path.join(G, lang))) if (f.endsWith('.png')) fs.unlinkSync(path.join(G, lang, f));
    for (let i = 0; i < SLIDES.length; i++) {
      await render(browser, slideHtml(lang, i), path.join(G, lang, String(i + 1).padStart(2, '0') + '.png'), { width: 1080, height: 1920 });
    }
    await render(browser, featureHtml(lang), path.join(G, `feature-${lang}.png`), { width: 1024, height: 500 });
  }
  // Özet sayfası
  const thumbs = (lang) => SLIDES.map((_, i) => `<img src="${url(path.join(G, lang, String(i + 1).padStart(2, '0') + '.png'))}">`).join('');
  await render(
    browser,
    `<!doctype html><html><head><meta charset="utf-8">${FONTS}<style>
      body { margin: 0; padding: 24px; background: #F3EEE8; font-family: ${DISPLAY}; width: 1952px; }
      h2 { margin: 18px 0 10px; font-size: 26px; color: #23201B; }
      .r { display: flex; gap: 12px; } .r img { width: 233px; border-radius: 6px; }
      .f { display: flex; gap: 16px; align-items: center; } .f img { width: 600px; border-radius: 6px; } .f img.i { width: 200px; }
    </style></head><body>
      <h2>TR · 1080×1920</h2><div class="r">${thumbs('tr')}</div>
      <h2>EN · 1080×1920</h2><div class="r">${thumbs('en')}</div>
      <h2>Öne çıkan grafik 1024×500 · simge 512</h2>
      <div class="f"><img src="${url(path.join(G, 'feature-tr.png'))}"><img src="${url(path.join(G, 'feature-en.png'))}"><img class="i" src="${url(path.join(G, 'icon-512.png'))}"></div>
    </body></html>`,
    path.join(G, 'overview.png'),
    { width: 2000, height: 1360 },
  );
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
