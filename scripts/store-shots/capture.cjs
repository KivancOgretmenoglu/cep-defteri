/**
 * Play Store için ham ekran görüntülerini çeker: docs/play-store/graphics/raw/{tr,en}/*.png
 *
 *   npx vite --port 5199 --strictPort &      # uygulama
 *   node scripts/store-shots/capture.cjs      # ham ekranlar
 *   node scripts/store-shots/compose.cjs      # mağaza kareleri + tanıtım görseli
 *
 * İsteğe bağlı: `node capture.cjs tr 03` yalnız bir dil/sahne çeker.
 */
const path = require('node:path');
const fs = require('node:fs');
const { launch, openApp } = require('./lib.cjs');

const OUT = path.resolve(__dirname, '../../docs/play-store/graphics/raw');

const nav = (page, screen) => page.evaluate(async (s) => (await import('/src/ui/nav.ts')).go(s), screen);
const sheet = (page, s) => page.evaluate(async (x) => (await import('/src/ui/nav.ts')).openSheet(x), s);

/** Her sahne: açılış ayarları + ekranda yapılacaklar. */
const SCENES = [
  {
    id: '01-home',
    open: { mascot: 'fistik' },
  },
  {
    id: '02-add',
    open: { mascot: 'karamel' },
    async run(page) {
      await sheet(page, { kind: 'add' });
      await page.waitForSelector('.cat-grid');
      await page.waitForTimeout(500);
      const input = page.locator('input[inputmode="decimal"]').first();
      await input.fill('85');
      await page.locator('.cat-btn').first().click();
      await input.blur();
      await page.waitForTimeout(900);
    },
  },
  {
    id: '03-spending',
    open: { mascot: 'diken', extra: { chartView: 'spend' } },
    async run(page) {
      await nav(page, 'balance');
      await page.waitForTimeout(1800);
    },
  },
  {
    id: '04-night-why',
    open: { mascot: 'bilge', theme: 'dark', hour: 22, minute: 40 },
    async run(page) {
      await page.getByRole('button', { name: /Neden böyle|Why/ }).first().click();
      await page.waitForTimeout(900);
    },
  },
  {
    id: '05-invest',
    open: { mascot: 'ceviz' },
    async run(page) {
      await nav(page, 'invest');
      await page.waitForTimeout(800);
      await page.getByRole('button', { name: /Altın & döviz|Gold & FX/ }).first().click();
      await page.waitForTimeout(1500);
    },
  },
  { id: '06-theme-pamuk', open: { mascot: 'pamuk' } },
  { id: '07-theme-ceviz', open: { mascot: 'ceviz' } },
  { id: '08-theme-karamel', open: { mascot: 'karamel' } },
  {
    id: '09-tx',
    open: { mascot: 'pamuk' },
    async run(page) {
      await nav(page, 'tx');
      await page.waitForTimeout(1500);
    },
  },
];

(async () => {
  const [onlyLang, onlyScene] = process.argv.slice(2);
  const browser = await launch();
  for (const lang of ['tr', 'en']) {
    if (onlyLang && onlyLang !== lang) continue;
    fs.mkdirSync(path.join(OUT, lang), { recursive: true });
    for (const s of SCENES) {
      if (onlyScene && !s.id.startsWith(onlyScene)) continue;
      const { ctx, page } = await openApp(browser, { lang, ...s.open });
      if (s.run) await s.run(page);
      const file = path.join(OUT, lang, s.id + '.png');
      await page.screenshot({ path: file });
      console.log('✓', lang, s.id);
      await ctx.close();
    }
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
