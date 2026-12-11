// Mağaza görselleri için uygulamadan ekran görüntüsü alır (3x). Önce: npm run build && npx vite preview --port 4173
// node docs/play-store/tools/cap.cjs <tr|en> [yalnız-bu-adla-başlayanlar]   → $WORK/raw/<lang>/*.png
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const WORK = process.env.WORK || path.join(require('os').tmpdir(), 'cep-store');
const lang = process.argv[2] || 'tr', only = process.argv[3];
const L = (tr, en) => (lang === 'tr' ? tr : en);
const OUT = `${WORK}/raw/${lang}`;
fs.mkdirSync(OUT, { recursive: true });
const NOW = 1797000000000;
const caps = [
  { name: 'home-fistik', mascot: 'fistik', steps: [] },
  { name: 'home-kartopu', mascot: 'kartopu', steps: [] },
  { name: 'home-bambu', mascot: 'bambu', steps: [] },
  { name: 'home-tarcin', mascot: 'tarcin', steps: [] },
  { name: 'home-tospik', mascot: 'tospik', steps: [] },
  { name: 'home-bilge-dark', mascot: 'bilge', theme: 'dark', steps: [] },
  { name: 'home-hidden', mascot: 'pamuk', hide: true, steps: [] },
  { name: 'add', mascot: 'karamel', steps: [{ css: '[data-tour=add]', wait: 900 }, { css: '.cat-btn:has-text("' + L('Yemek', 'Food') + '")', wait: 300 }, { eval: "const i=document.querySelector('.sheet input, [role=dialog] input'); i.focus(); i.select && i.select()", wait: 200 }, { type: '85', wait: 600 }] },
  { name: 'reports', mascot: 'tarcin', steps: [{ css: '[data-tour=reports]', wait: 1200 }, { eval: "document.querySelector('.donut').scrollIntoView({block:'start'}); window.scrollBy(0,-150)", wait: 700 }] },
  { name: 'donutcard', mascot: 'tarcin', el: "document.querySelector('.donut').closest('section')", steps: [{ css: '[data-tour=reports]', wait: 1200 }, { eval: "document.querySelector('.donut').scrollIntoView({block:'center'})", wait: 700 }] },
  { name: 'reports-top', mascot: 'tarcin', steps: [{ css: '[data-tour=reports]', wait: 1500 }] },
  { name: 'week', mascot: 'kartopu', steps: [{ css: '[data-tour=reports]', wait: 1200 }, { eval: "document.querySelector('.week-card, [class*=week]')?.scrollIntoView({block:'start'}); window.scrollBy(0,-90)", wait: 700 }] },
  { name: 'reportcard', mascot: 'bambu', steps: [{ css: '[data-tour=reports]', wait: 900 }, { css: "button[aria-label*='" + L('Önceki', 'Prev') + "'], .month-switcher button", wait: 700 }, { css: '.report-prompt', wait: 1600 }] },
  { name: 'invest', mascot: 'ceviz', steps: [{ role: 'button', name: L('^Yatırım', '^Invest'), wait: 1500 }] },
  { name: 'invest-ret', mascot: 'ceviz', steps: [{ role: 'button', name: L('^Yatırım', '^Invest'), wait: 1500 }, { eval: "document.querySelector('#ret-h').scrollIntoView({block:'start'}); window.scrollBy(0,-80)", wait: 800 }] },
  { name: 'invest-gold', mascot: 'ceviz', steps: [{ role: 'button', name: L('^Yatırım', '^Invest'), wait: 1500 }, { role: 'button', name: L('Altın & kripto', 'Gold & crypto'), wait: 1200 }] },
  { name: 'why', mascot: 'bilge', steps: [{ click: L('Neden böyle?', 'Why?'), wait: 900 }] },
];
(async () => {
  const b = await chromium.launch();
  const raw0 = JSON.parse(fs.readFileSync(path.join(__dirname, 'demo.json'), 'utf8'));
  for (const c of caps) {
    if (only && !c.name.startsWith(only)) continue;
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    let rawText = JSON.stringify(raw0);
    if (lang === 'en') {
      const EN = [['Akşam yemeği · Ali payı', 'Dinner · Ali’s share'], ['Ali kısmen ödedi', 'Ali paid part'], ['Akşam yemeği', 'Dinner'], ['Aile desteği', 'Family support'],
        ['Aylık yatırım', 'Monthly investing'], ['Dolmuş', 'Bus'], ['KYK bursu', 'Scholarship'], ['Kafeterya', 'Cafeteria'], ['Kahve', 'Coffee'], ['Kitap', 'Book'],
        ['Konser', 'Concert'], ['Kulaklık taksiti', 'Headphones installment'], ['Mont iadesi', 'Jacket refund'], ['Mont', 'Jacket'], ['Müzik aboneliği', 'Music subscription'],
        ['Sinema bileti', 'Movie ticket'], ['Sinema', 'Cinema'], ['Telefon faturası', 'Phone bill'], ['Yurt ödemesi', 'Dorm payment'], ['Özel ders', 'Tutoring'],
        ['doğum günü', 'birthday'], ['kampüs', 'campus'], ['Yaz okulu fonu', 'Summer school fund'], ['Yatırım fonu', 'Index fund'], ['"Banka"', '"Bank"'], ['"Nakit"', '"Cash"']];
      for (const [a, b2] of EN) rawText = rawText.split(a).join(b2);
    }
    const raw = JSON.parse(rawText);
    Object.assign(raw.data.settings, {
      lang, theme: c.theme || 'light', mascot: { key: c.mascot, name: null, outfit: 'plain' },
      lastBackupAt: NOW - 3600e3, reportCardSeen: '2026-11', hintsSeen: ['cats', 'edit', 'budget', 'invest'],
      cameos: false, hideTotals: !!c.hide, guideVersion: 99,
    });
    const gold = { id: 'acc-gold', name: L('Altın & kripto', 'Gold & crypto'), kind: 'investment', openingBalance: 0, openingDate: '2026-10-01', createdAt: 1700000004000,
      asset: { opening: [{ unit: 'gram', qty: 5, price: 520000 }, { unit: 'ceyrek', qty: 2, price: 840000 }, { unit: 'USD', qty: 150, price: 4100 }, { unit: 'BTC', qty: 0.002, price: 360000000 }, { unit: 'ETH', qty: 0.05, price: 14000000 }] } };
    raw.data.accounts.push(gold);
    const P = (b, s2) => ({ buy: b, sell: s2, at: NOW - 240000, source: 'live' });
    const prices = JSON.stringify({ base: { gram: P(578000, 585000), ceyrek: P(952000, 970000), USD: P(4235, 4240), BTC: P(395000000, 395100000), ETH: P(15000000, 15005000) }, quotes: {}, fetchedAt: NOW - 240000, auto: false });
    await p.addInitScript(([s, now, pr]) => {
      localStorage.clear();
      localStorage.setItem('cep-defteri:v1:real', s);
      localStorage.setItem('cep-defteri:v1:mode', 'real');
      localStorage.setItem('cep-defteri:prices', pr);
      localStorage.setItem('cep-defteri:festive', 'off');
      localStorage.setItem('cep-defteri:backup-later', String(now + 30 * 864e5));
      const N = now, D = Date;
      globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [N])); } static now() { return N; } };
      Math.random = (() => { let x = 7; return () => ((x = (x * 16807) % 2147483647) / 2147483647); })();
    }, [JSON.stringify(raw), NOW, prices]);
    await p.goto('http://localhost:4173/');
    await p.waitForTimeout(1500);
    for (const s of c.steps) {
      try {
        if (s.click) await p.getByText(s.click, { exact: true }).first().click({ force: true, timeout: 5000 });
        if (s.role) await p.getByRole(s.role, { name: new RegExp(s.name, 'i') }).first().click({ force: true, timeout: 5000 });
        if (s.css) await p.locator(s.css + ' >> visible=true').first().click({ force: true, timeout: 5000 });
        if (s.type) await p.keyboard.type(s.type);
        if (s.eval) await p.evaluate(s.eval);
        await p.waitForTimeout(s.wait || 500);
      } catch (e) { errs.push(JSON.stringify(s) + ': ' + e.message.split('\n')[0]); }
    }
    await p.waitForTimeout(600);
    if (c.el) {
      await p.evaluate(`(${c.el}).id='capel'`);
      await p.locator('#capel').screenshot({ path: `${OUT}/${c.name}.png` });
    } else await p.screenshot({ path: `${OUT}/${c.name}.png` });
    if (errs.length) console.log(c.name, errs);
    await p.close();
  }
  await b.close();
})();
