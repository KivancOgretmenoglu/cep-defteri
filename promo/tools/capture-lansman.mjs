/* Lansman reklamı için uygulamanın gerçek ekranlarını örnek veriyle çeker → promo/assets/ui-lansman/
 * Önce uygulamayı çalıştır: npx vite --port 5173   Sonra: node promo/tools/capture-lansman.mjs [ad,ad…]
 * Tarih 8 Aralık 2026 sabit. Örnek verinin banka açılış bakiyesi 1.965 TL düşürülür (harcama temposu değişmesin,
 * maskot "Bütçe yolunda" desin): kullanılabilir para tam 6.000 TL, ay sonuna 24 gün → "günde yaklaşık 250 TL"
 * (reklamın kancası). Sonra 85 TL'lik Yemek & kafe kaydı girilir. "ocak" modu (Nar reelsi): 1 Ocak 2027, açılış bakiyesi
 * kullanılabilir para tam 31 × 250 = 7.750 TL olacak şekilde kaydırılır. */
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'ui-lansman') + '/';
fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:5173/';
const WHEN = '2026-12-08T15:00:00+03:00';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });

async function page({ who = 'fistik', dpr = 3, when = WHEN, adj = -196500, perDay = 0 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, locale: 'tr-TR', timezoneId: 'Europe/Istanbul', reducedMotion: 'reduce' });
  await ctx.clock.install({ time: new Date(when) });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto(URL);
  await p.evaluate(async ({ who, iso, adj, perDay }) => {
    const { buildDemo } = await import('/src/domain/demo.ts');
    let demo = buildDemo(iso, 'tr');
    const bank = demo.accounts.find((a) => a.kind === 'bank');
    if (perDay) {  // banka açılışını kaydır: kullanılabilir para tam perDay × kalan gün olsun ("günde yaklaşık perDay TL")
      const { availability } = await import('/src/domain/ledger.ts');
      const av = availability(demo, iso);
      adj = perDay * 100 * av.daysLeft - av.available;
    }
    demo.accounts = demo.accounts.map((a) => (a.id === bank.id ? { ...a, openingBalance: a.openingBalance + adj } : a));
    demo.settings = { ...demo.settings, lang: 'tr', mascot: { ...demo.settings.mascot, key: who }, cameos: false, quips: false, hintsSeen: Array.from({ length: 60 }, (_, i) => 'h' + i), reportCardSeen: iso.slice(0, 7) };
    const { serializeBackup } = await import('/src/domain/backup.ts');
    localStorage.setItem('cep-defteri:v1:demo', serializeBackup(demo));
    localStorage.setItem('cep-defteri:v1:mode', 'demo');
  }, { who, iso: when.slice(0, 10), adj, perDay });
  await p.reload();
  await p.waitForTimeout(1600);
  await p.addStyleTag({ content: '.banner--demo,.hint-region,.tour,.guide{display:none!important}' });
  await p.waitForTimeout(200);
  return p;
}
const shot = (p, name) => p.screenshot({ path: OUT + name + '.png' });
const text = (p) => p.evaluate(() => document.body.innerText.slice(0, 400).replace(/\n+/g, ' | '));

const only = process.argv[2];
const want = (k) => !only || only.split(',').includes(k);

if (want('ozet') || want('kayit')) {
  const p = await page();
  await shot(p, 'ozet');
  console.log('ozet:', await text(p));
  if (want('kayit')) {
    await p.click('.tabbar__add');
    await p.waitForTimeout(800);
    await shot(p, 'add-0');
    const amount = p.locator('[role=dialog] input').first();
    await amount.click();
    await p.keyboard.type('8');
    await p.waitForTimeout(250);
    await shot(p, 'add-8');
    await p.keyboard.type('5');
    await p.waitForTimeout(250);
    await shot(p, 'add-85');
    await p.locator('.cat-btn', { hasText: 'Yemek & kafe' }).first().click();
    await p.waitForTimeout(350);
    await shot(p, 'add-cat');
    await p.locator('[role=dialog] .btn--primary').last().click();
    await p.waitForTimeout(700);
    await shot(p, 'ozet-kayit');
    console.log('kayit:', await text(p));
    // kayıttan sonra bildirim kapanır, bakiyeler gizlenir: maskot gizli ajan kılığında
    await p.locator('.toast button').last().click().catch(() => {});  // × (ilki "Geri al")
    await p.waitForTimeout(500);
    await p.locator('button[aria-label="Bakiyeleri gizle"]').first().click();
    await p.waitForTimeout(900);
    await shot(p, 'gizli');
  }
}
if (want('yaklasan')) {  // "Sabah gelen o bildirim" reklamı: Özet'teki Yaklaşan kartı (satır konumları konsola)
  const p = await page();
  const card = p.locator('section', { has: p.locator('h2', { hasText: 'Yaklaşan' }) }).first();
  await p.evaluate(() => { const t = document.querySelector('.tabbar'); if (t) t.style.display = 'none'; });  // alt çubuk kartı örtmesin
  await card.evaluate((c) => c.scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(300);
  await card.screenshot({ path: OUT + 'yaklasan.png' });
  const info = await card.evaluate((c) => {
    const r0 = c.getBoundingClientRect();
    const rows = [...c.querySelectorAll('.due-list__open')].map((b) => { const r = (b.closest('li') || b).getBoundingClientRect(); return [b.innerText.split('\n')[0], Math.round(r.top - r0.top), Math.round(r.height)]; });
    return { w: Math.round(r0.width), h: Math.round(r0.height), rows };
  });
  console.log('yaklasan:', JSON.stringify(info));
}
if (want('ocak')) {  // Nar (yılbaşı) reelsi: 1 Ocak 2027 öğlen, kullanılabilir para 7.750 TL → "günde yaklaşık 250 TL · 31 gün"
  const p = await page({ when: '2027-01-01T12:00:00+03:00', perDay: 250 });
  await shot(p, 'ocak');
  console.log('ocak:', await text(p));
  const box = await p.evaluate(() => {
    const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
    const h = document.getElementById('avail-h');
    const card = h && (h.closest('section') || h.parentElement);
    const pd = document.querySelector('.receipt__perday b');
    return { card: card && r(card), perDay: pd && r(pd) };
  });
  console.log('ocak kutular (css px, [x, y, w, h]):', JSON.stringify(box));
}
if (want('tema')) {
  for (const who of ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk']) {
    const p = await page({ who, dpr: 2 });
    await shot(p, 'tema-' + who);
    await p.context().close();
  }
}
await b.close();
console.log('bitti →', OUT);
