// @ts-expect-error -- node:fs vitest altında mevcut (tsconfig yalnız vite/client tiplerini içerir)
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PLAY_STORE_URL } from '../domain/feedback';

// cepdefteri.com.tr (Instagram bio linki): kök tanıtım sayfası Play Store'a düğmeyle geçer, web uygulaması
// /uygulama/ altında. 1.1 hattı main'e alınırken (#8) site/ klasörü ve pages.yml'deki birleştirme adımı
// silinmiş, alan adı doğrudan web uygulamasını açar olmuştu. Bu test aynı şeyin sessizce tekrarlanmasını önler.
// Yollar depo kökünden (vitest kökte çalışır).
const read = (p: string) => readFileSync(p, 'utf8');

describe('cepdefteri.com.tr sitesi', () => {
  it('tanıtım sayfası var ve Play Store uygulama sayfasına gider', () => {
    expect(existsSync('site/index.html')).toBe(true);
    const page = read('site/index.html');
    const pkg = new URL(PLAY_STORE_URL).searchParams.get('id');
    expect(pkg).toBeTruthy();
    expect(page).toContain(`play.google.com/store/apps/details?id=${pkg}`);
  });

  it('eski /indir/ linki tanıtım sayfasına yönlenir', () => {
    expect(read('site/indir/index.html')).toMatch(/location\.replace\('\.\.\/'/);
  });

  it('alan adı ve yayın adımı yerinde', () => {
    expect(read('site/CNAME').trim()).toBe('cepdefteri.com.tr');
    const wf = read('.github/workflows/pages.yml');
    expect(wf).toContain('cp -r site/. _site/');
    expect(wf).toContain('cp -r dist _site/uygulama');
    expect(wf).toMatch(/path:\s*_site/);
  });
});
