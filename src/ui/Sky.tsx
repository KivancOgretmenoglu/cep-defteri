/**
 * Ana ekran başlığının arkasındaki gökyüzü bandı: günün saatine göre yumuşak bir renk, gece minik yıldızlar
 * ve saate göre yükselip alçalan piksel güneş/ay. Renkler kâğıt zeminiyle ve maskotun vurgusuyla karıştırılır
 * (sky.css), böylece her karakter paletinde ve iki temada da metin okunur kalır.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { seasonFxFor, skyBand, skyBody, type SeasonFx, type SkyBand } from '../mascot/seasonal';
import { useStore } from '../store/store';
import { useFestive } from './festive';
import './sky.css';

/** Bant tonları: `a` üst, `b` orta renk; `p` kâğıda karışım oranı (%). Testler kontrastı bu değerlerle doğrular. */
export const SKY_TINTS: Record<SkyBand, { light: { a: string; b: string; p: number }; dark: { a: string; b: string; p: number } }> = {
  dawn: { light: { a: '#F6A57E', b: '#F7C98F', p: 42 }, dark: { a: '#B9603E', b: '#A8763F', p: 34 } },
  day: { light: { a: '#A9D6F0', b: '#CFE8F2', p: 46 }, dark: { a: '#3A6C8E', b: '#2F5D6E', p: 38 } },
  golden: { light: { a: '#F2A04E', b: '#EE9AA6', p: 44 }, dark: { a: '#B0632A', b: '#9C4860', p: 38 } },
  evening: { light: { a: '#B7A2E6', b: '#9DB4E4', p: 44 }, dark: { a: '#5A46A0', b: '#2F4C8C', p: 44 } },
  night: { light: { a: '#7B7FC8', b: '#A4A8DC', p: 28 }, dark: { a: '#1A1F66', b: '#1B2250', p: 72 } },
};

/** Accent'in bant rengine katkısı (%). */
export const SKY_ACCENT = 12;

/** Dakikada bir (dakika başında) güncellenen saat; sekmeye geri dönünce de tazelenir. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setNow((p) => (p.getHours() === d.getHours() && p.getMinutes() === d.getMinutes() ? p : d));
      t = setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50);
    };
    tick();
    const wake = () => {
      if (document.visibilityState !== 'visible') return;
      clearTimeout(t);
      tick();
    };
    document.addEventListener('visibilitychange', wake);
    return () => {
      clearTimeout(t);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);
  return now;
}

const SUN = ['..y..y..', '...yy...', '.yyyyyy.', 'yyyyyyyy', 'yyyyyyyy', '.yyyyyy.', '...yy...', '..y..y..'];
const MOON = ['...mmm..', '..mm....', '.mm.....', '.mm.....', '.mm.....', '.mm.....', '..mm....', '...mmm..'];

function Pixel({ rows, cls }: { rows: string[]; cls: string }) {
  return (
    <svg className={`sky-body__art ${cls}`} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rows.flatMap((row, y) => [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)))}
    </svg>
  );
}

const SUN_PX = 16;

/**
 * Güneş/ayın gezineceği şerit: ay etiketinin (eyebrow) sağı ile başlık simgelerinin (head-actions) solu arası.
 * Ekranda ölçülür; simge sayısı, dil, yazı boyutu ya da telefon genişliği değişse de güneş simgelerle çakışmaz.
 * Değerler bant öğesine CSS değişkeni olarak yazılır (--sun-l, --sun-w, --sun-top; px).
 */
function useSunLane() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sky = ref.current;
    const head = sky?.parentElement;
    if (!sky || !head) return;
    const measure = () => {
      const eyebrow = head.querySelector<HTMLElement>('.eyebrow');
      const actions = head.querySelector<HTMLElement>('.head-actions');
      if (!eyebrow) return;
      const box = sky.getBoundingClientRect();
      const e = eyebrow.getBoundingClientRect();
      // Yazının gerçek genişliği (blok öğe satır boyu uzanabilir)
      const range = document.createRange();
      range.selectNodeContents(eyebrow);
      const textRight = range.getBoundingClientRect().right || e.right;
      const left = textRight - box.left + 14;
      const right = (actions ? actions.getBoundingClientRect().left : box.right - 24) - box.left - 14;
      const width = Math.max(0, right - left - SUN_PX);
      sky.style.setProperty('--sun-l', `${Math.round(left)}px`);
      sky.style.setProperty('--sun-w', `${Math.round(width)}px`);
      sky.style.setProperty('--sun-top', `${Math.round(e.top - box.top + e.height / 2 - SUN_PX / 2)}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(head);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, []);
  return ref;
}

/** Bant; başlığın (position: relative) ilk çocuğu olarak konur. */
export function Sky() {
  const now = useNow();
  const band = skyBand(now.getHours());
  const body = skyBody(now);
  const tint = SKY_TINTS[band];
  const style = {
    '--sky-a-l': tint.light.a,
    '--sky-b-l': tint.light.b,
    '--sky-p-l': `${tint.light.p}%`,
    '--sky-a-d': tint.dark.a,
    '--sky-b-d': tint.dark.b,
    '--sky-p-d': `${tint.dark.p}%`,
    '--sky-x': body.x,
    '--sky-y': body.y,
  } as React.CSSProperties;
  const ref = useSunLane();
  const fx = seasonFxFor(useStore((s) => s.today));
  const festive = useFestive();
  return (
    <div ref={ref} className="sky" data-band={band} style={style} aria-hidden="true">
      <span className="sky__stars" />
      <SeasonLayer fx={fx} />
      {festive && <Garland />}
      <span className={`sky-body sky-body--${body.kind}`}>
        <Pixel rows={body.kind === 'sun' ? SUN : MOON} cls={body.kind} />
      </span>
    </div>
  );
}

/** Sabit (rastgele olmayan) parçacık yerleri: [sol %, gecikme s, süre s, boyut px, başlangıç üst %]. */
const FLAKES: [number, number, number, number, number][] = [
  [6, 0, 9, 3, 10], [14, 3.2, 11, 2, 60], [23, 1.4, 8, 3, 30], [31, 5.1, 12, 2, 80], [40, 2.2, 10, 3, 20],
  [49, 6.3, 9, 2, 50], [57, 0.8, 11, 3, 70], [66, 4.4, 8.5, 2, 15], [74, 2.9, 12, 3, 45], [83, 5.8, 9.5, 2, 85],
  [91, 1.1, 10.5, 3, 35], [97, 3.7, 9, 2, 65],
];

/**
 * Gökyüzü bandında mevsim süsü: kar taneleri, Ramazan fenerleri, bahar yaprakları ya da sonbahar yaprakları.
 * Yalnız süs (aria-hidden); hareket azaltma tercihinde parçacıklar yerinde durur.
 */
function SeasonLayer({ fx }: { fx: SeasonFx }) {
  if (!fx) return null;
  if (fx === 'lantern') {
    return (
      <span className="sfx sfx--lantern">
        {[18, 42, 70].map((x, i) => (
          <span key={x} className="sfx__lantern" style={{ '--x': `${x}%`, '--d': `${i * 0.7}s`, '--len': `${10 + (i % 2) * 8}px` } as React.CSSProperties}>
            <svg viewBox="0 0 6 9" shapeRendering="crispEdges" width="12" height="18">
              <rect x="2" y="0" width="2" height="1" className="sfx__lantern-top" />
              <rect x="1" y="1" width="4" height="1" className="sfx__lantern-top" />
              <rect x="0" y="2" width="6" height="5" className="sfx__lantern-body" />
              <rect x="1" y="3" width="4" height="3" className="sfx__lantern-glow" />
              <rect x="1" y="7" width="4" height="1" className="sfx__lantern-top" />
              <rect x="2" y="8" width="2" height="1" className="sfx__lantern-body" />
            </svg>
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={`sfx sfx--${fx}`}>
      {FLAKES.map(([x, delay, dur, size, top], i) => (
        <span
          key={i}
          className="sfx__p"
          style={{ '--x': `${x}%`, '--delay': `${-delay}s`, '--dur': `${fx === 'snow' ? dur : dur * 1.3}s`, '--s': `${fx === 'snow' ? size : size + 2}px`, '--top': `${top}%`, '--hue': i % 3 } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

/** Işık zinciri: üç sarkan kavis boyunca yanıp sönen piksel ampuller (yılbaşı süsü, bkz. festive.ts). */
const SWAGS = 3;
const BULBS = 18;
const sag = (x: number) => 1 + 4.5 * Math.sin(Math.PI * ((x * SWAGS) % 1));
function Garland() {
  const wire = Array.from({ length: 61 }, (_, i) => {
    const x = i / 60;
    return `${i ? 'L' : 'M'}${(x * 100).toFixed(2)} ${sag(x).toFixed(2)}`;
  }).join(' ');
  return (
    <span className="garland">
      <svg className="garland__wire" viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d={wire} />
      </svg>
      {Array.from({ length: BULBS }, (_, i) => {
        const x = (i + 0.5) / BULBS;
        return <i key={i} className={`garland__bulb garland__bulb--${i % 4}`} style={{ left: `${x * 100}%`, top: `${sag(x) * 1.6 - 1}px`, '--d': `${(i % 3) * 0.6 + (i % 2) * 0.25}s` } as React.CSSProperties} />;
      })}
    </span>
  );
}
