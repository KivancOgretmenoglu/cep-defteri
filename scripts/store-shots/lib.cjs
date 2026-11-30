/**
 * Play Store çekimleri için ortak yardımcılar.
 * Uygulama `npx vite --port 5199` ile çalışırken kullanılır; veri, uygulamanın kendi örnek veri üreticisiyle
 * (src/domain/demo.ts) sayfanın içinde kurulur ve gerçek veri olarak yazılır (örnek veri şeridi görünmesin).
 */
let pw;
try {
  pw = require('playwright');
} catch {
  pw = require('playwright-core');
}

const BASE = process.env.APP_URL || 'http://localhost:5199/';
/** Çekim tarihi: ayın ortası, rakamlar dolu görünsün. */
const DAY = process.env.SHOT_DAY || '2026-11-16';

/** Telefon ekranı (CSS px). Mağaza karesinde ekran bu oranla yerleşir. */
const VIEWPORT = { width: 384, height: 700 };
const SCALE = 3;

async function launch() {
  const opts = {};
  if (process.env.CHROME_PATH) opts.executablePath = process.env.CHROME_PATH;
  return pw.chromium.launch(opts);
}

/**
 * Yeni bir bağlam açar, saati ayarlar, veriyi kurar ve uygulamayı açar.
 * o: { lang, mascot, theme, hour, minute, seed?(page) , query }
 */
async function openApp(browser, o) {
  const ctx = await browser.newContext({
    viewport: o.viewport || VIEWPORT,
    deviceScaleFactor: o.scale || SCALE,
    locale: o.lang === 'en' ? 'en-US' : 'tr-TR',
    timezoneId: 'Europe/Istanbul',
    colorScheme: o.theme === 'dark' ? 'dark' : 'light',
    reducedMotion: 'no-preference',
    hasTouch: true,
    isMobile: true,
  });
  // Fiyat isteklerini kapat (fiyatlar aşağıda elle yazılır).
  await ctx.route(/truncgil|currency-api|jsdelivr|frankfurter|exchangerate/, (r) => r.abort());
  const page = await ctx.newPage();
  const hh = String(o.hour ?? 13).padStart(2, '0');
  const mm = String(o.minute ?? 20).padStart(2, '0');
  await page.clock.install({ time: new Date(`${o.day || DAY}T${hh}:${mm}:00+03:00`) });
  await page.goto(BASE);
  await page.evaluate(seedInPage, { lang: o.lang, mascot: o.mascot, theme: o.theme || 'light', extra: o.extra || {} });
  await page.goto(BASE + (o.query || ''));
  await page.waitForSelector('.app', { timeout: 15000 });
  await page.waitForTimeout(o.settle ?? 1800);
  return { ctx, page };
}

/** Sayfanın içinde çalışır: örnek veriyi kurar, ipuçlarını/rehberi kapatır. */
async function seedInPage({ lang, mascot, theme, extra }) {
  const demo = await import('/src/domain/demo.ts');
  const A = await import('/src/domain/actions.ts');
  const backup = await import('/src/domain/backup.ts');
  const steps = await import('/src/guide/steps.ts');
  const dates = await import('/src/domain/dates.ts');
  const today = dates.todayISO();
  let d = demo.buildDemo(today, lang);

  // Altın/döviz hesabı: birden çok birim (gram, çeyrek, dolar), ayın başında açılmış.
  const start = dates.monthStart(dates.addMonths(dates.monthOf(today), -2));
  const gold = A.addAccount(
    d,
    {
      name: lang === 'en' ? 'Gold & FX' : 'Altın & döviz',
      kind: 'investment',
      openingBalance: 0,
      openingDate: start,
      priorContribution: null,
      asset: {
        opening: [
          { unit: 'gram', qty: 5, price: 548000 },
          { unit: 'ceyrek', qty: 2, price: 905000 },
          { unit: 'USD', qty: 150, price: 4150 },
        ],
      },
    },
    1_800_000_000_000,
  );
  d = gold.data;
  const acc = d.accounts.find((a) => a.id === gold.account.id);
  acc.openingBalance = acc.asset.opening.reduce((s, l) => s + Math.round(l.qty * l.price), 0);
  acc.priorContribution = acc.openingBalance;

  d = A.updateCategory(d, 'e-fun', { limit: 200000 });
  d = A.updateSettings(d, {
    mascot: { key: mascot, name: null, outfit: extra.outfit || 'plain' },
    theme,
    lang,
    guideVersion: steps.GUIDE_VERSION,
    hintsSeen: ['budget', 'cats', 'edit', 'invest', 'balance', 'home', 'tx', 'reports', 'swipe', 'search', 'chart', 'widget', 'people'],
    lastBackupAt: Date.now(),
    appIconFollows: false,
    reportCardSeen: dates.monthOf(today),
    cameos: !!extra.cameos,
    monthEndFloor: 150000,
    monthlyBudget: extra.budget ?? 1250000,
  });
  localStorage.clear();
  localStorage.setItem('cep-defteri:v1:real', backup.serializeBackup(d));
  localStorage.setItem('cep-defteri:v1:mode', 'real');
  localStorage.setItem('cep-defteri:backup-later', String(Date.now() + 30 * 86400000));
  const now = Date.now();
  const p = (buy, sell) => ({ buy, sell, at: now - 4 * 60000, source: 'live' });
  localStorage.setItem(
    'cep-defteri:prices',
    JSON.stringify({ fetchedAt: now - 4 * 60000, auto: false, book: { gram: p(578000, 585000), ceyrek: p(952000, 968000), yarim: p(1898000, 1930000), tam: p(3790000, 3860000), cumhuriyet: p(3920000, 3990000), bilezik22: p(527000, 545000), USD: p(4235, 4245), EUR: p(4890, 4905), GBP: p(5560, 5580) } }),
  );
  if (extra.chartView) localStorage.setItem('cep.chartView', extra.chartView);
  if (extra.cameoForce) localStorage.setItem('cd.cameo.force', extra.cameoForce);
}

module.exports = { launch, openApp, BASE, DAY, VIEWPORT, SCALE };
