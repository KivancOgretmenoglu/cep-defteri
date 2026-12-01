/* Yılbaşı "Nar" reelsi, TASLAK (nar, 23,13 sn). Hikâye: yılbaşı gecesi kapıda nar kırılır, taneler ne kadar saçılırsa o kadar
 * bereket. Fıstık da kırar ("bereket gelsin": cüzdan dolar) ama ocak montajında (takvim 1 → 10: "bu seferlik"ler → 20) cüzdan
 * bomboş kalır, içinden güve uçar. "Narı kır, planı kur": takvim geri sarılır, PLAN mührü, uygulamanın gerçek 1 Ocak ekranı
 * (kullanılabilir para 7.750 TL, günde yaklaşık 250 TL · 31 gün; "250"de kırmızı halka). Kapanışta Fıstık pencere pervazında,
 * havai fişekler; tek soru sonda, ardından ortak takip kartı.
 * Higgsfield klipleri (brief/nar-videosu-brief.md) gelene kadar yerlerinde basit çizim yer tutucular var, köşede "TASLAK"
 * etiketiyle: klip 1 (0–4,9 sn) nar ağır çekimde taş basamağa düşüp patlar; klip 2 (4,9–5,9) tek tane kameraya uçar, ekran
 * kırmızıyla dolar; klip 3 (17,0–sona) havai fişekli şehir, önde pencere pervazı. Klipler gelince real1/real2/city katmanlarının
 * yerine video kareleri konacak. Geri kalanı (piksel sahneler, takvim, uygulama ekranı, takip kartı) son hali.
 * Gerçek ekran: assets/ui-lansman/ocak.png (tools/capture-lansman.mjs ocak). Ses audio.py'deki cue_nar. */
function defineNar() {
  const U = 'assets/ui-lansman/';
  const INK = '#2A1E1A', GOLD = '#FFD25A', RED = '#E04A3A';
  const NARP = ['....cc....', '...cddc...', '..oooooo..', '.orrrrrro.', 'orrhhrrrro', 'orhrrrrrro', 'orrrrrrrdo', 'orrrrrrddo', '.orrrrddo.', '..oooooo..'];
  const NARP_C = { o: '#3A0A10', r: '#D6283A', d: '#96142A', h: '#FF9AA0', c: '#7A1020' };
  const BOX = ['.oooooooo.', 'oBBByyBBBo', 'oBBByyBBBo', 'oooooooooo', 'oBBBBBBBBo', 'oBBBBBBBBo', 'oBBBBBBBBo', 'oooooooooo'];
  const BOX_C = { o: INK, B: '#C8955A', y: '#F2B63C' };

  /** Yer tutucu klipler için havai fişek: merkezden açılan ışık noktaları (blur > 0: flu arka plan) */
  function firework(parent, { x, y, t, c, n = 22, r = 200, blur = 0, size = 12, life = 1.6 }) {
    const g = el('div', 'abs', parent, { left: 0, top: 0, width: '1080px', height: '1920px', filter: blur ? `blur(${blur}px)` : 'none', mixBlendMode: 'screen', pointerEvents: 'none', display: 'none' });
    const core = el('div', 'abs', g, { left: px(x - 45), top: px(y - 45), width: '90px', height: '90px', borderRadius: '50%', background: `radial-gradient(closest-side, ${c}, rgba(0,0,0,0))` });
    const ds = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + rnd() * 0.25, k = 0.72 + rnd() * 0.32;
      const e = el('div', 'abs', g, { left: 0, top: 0, width: px(size), height: px(size), borderRadius: '50%', background: c, boxShadow: `0 0 ${size}px ${c}` });
      return { e, a, k };
    });
    return {
      update(lt) {
        const k = (lt - t) / life;
        const on = k >= 0 && k < 1;
        g.style.display = on ? 'block' : 'none';
        if (!on) return;
        const rr = r * E.out(Math.min(1, k * 1.7));
        const op = k < 0.06 ? k / 0.06 : 1 - Math.max(0, (k - 0.3) / 0.7);
        ds.forEach(({ e, a, k: kk }) => {
          e.style.transform = `translate(${x + Math.cos(a) * rr * kk - size / 2}px,${y + Math.sin(a) * rr * kk + 120 * k * k - size / 2}px)`;
          e.style.opacity = op;
        });
        core.style.opacity = 0.6 * Math.max(0, 1 - k * 5);
      },
    };
  }

  SCENES.nar = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const IMP = ev('imp', 2.55), C2 = ev('c2', 4.9), PX = ev('px', 5.9), SMASH = ev('smash', 6.85), BER = ev('ber', 7.4);
    const D1 = ev('d1', 7.75), D10 = ev('d10', 8.95), D20 = ev('d20', 10.4), BOS = ev('bos', 11.42);
    const PLAN = ev('plan', 12.35), STAMP = ev('stamp', 13.3), HERO = ev('hero', 13.55), D250 = ev('d250', 15.95);
    const CITY = ev('city', 17.0), FOLLOW = ev('follow', 19.65), TAPF = ev('tapf', 22.1), DIM = ev('dim', 22.58);
    const SLAP = [D10 + 0.12, D10 + 0.45, D10 + 0.78];  // "bu seferlik" notları
    const uid = 'nar' + Math.round(t0 * 100);  // SVG gradyan kimlikleri (döngü sahnesi ikinci kez kurar)

    const s = scene(t0, '#0B1026', o.wipe || [540, 960], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';

    // ════ gerçek klipler (reels.json → clips): varsa yer tutucuların yerine geçer; her karede tam o kareye sarılır ════
    const CLIP = o.clips || null, KFPS = (CLIP && CLIP.fps) || 24;
    const vids = {};
    if (CLIP) ['k1', 'k2', 'k3'].forEach((k, i) => {
      if (!CLIP[k]) return;
      const v = el('video', '', s.root, { position: 'absolute', left: 0, top: 0, width: '1080px', height: '1920px', objectFit: 'cover', display: 'none', zIndex: [1, 2, 4][i] });
      v.muted = true; v.preload = 'auto';
      (window.LOADS ||= []).push(fetch(CLIP[k]).then((r) => r.arrayBuffer()).then((buf) => new Promise((res, rej) => {
        v.onloadeddata = () => res();
        v.onerror = () => rej(new Error('klip açılamadı: ' + CLIP[k]));
        v.src = URL.createObjectURL(new Blob([buf], { type: 'video/webm' }));
      })));
      vids[k] = v;
    });
    const clipAt = (k, on, t) => {  // klibi t saniyesindeki karesine sar (render.mjs window.WAITS'i bekler); görünmüyorsa gizle
      const v = vids[k];
      if (!v) return;
      v.style.display = on ? 'block' : 'none';
      if (!on) return;
      const ft = Math.min((Math.floor(Math.max(0, t) * KFPS) + 0.5) / KFPS, v.duration - 0.5 / KFPS);
      if (Math.abs(v.currentTime - ft) < 1e-3) return;
      window.WAITS.push(new Promise((res) => {
        let done = false;
        const fin = () => { if (!done) { done = true; res(); } };
        if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(fin);
        v.addEventListener('seeked', () => setTimeout(fin, 150), { once: true });
        v.currentTime = ft;
      }));
    };
    const redOver = el('div', 'abs', s.root, { inset: 0, background: '#7E0B1C', opacity: 0, zIndex: 3, pointerEvents: 'none', display: 'none' });  // klip 2'nin kırmızısı piksel bloklarının tonuna

    // ════ klip 1 yer tutucusu: kapı eşiği, gece, flu sokak ve havai fişekler; nar düşer, taşa çarpar, taneler saçılır ════
    const real1 = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', transformOrigin: '540px 1150px', zIndex: 1 });
    el('div', 'abs', real1, { inset: 0, background: 'linear-gradient(#060A1C 0%, #0D1533 40%, #1A1C36 60%, #241C28 100%)' });
    const fw1 = [[250, 380, 0.05, '#FFD27A'], [830, 300, 1.15, '#FF6A5A'], [440, 520, 2.7, '#FFD27A'], [770, 450, 3.55, '#FF8A5A'], [300, 300, 4.25, '#FFC870']]
      .map(([x, y, t, c]) => firework(real1, { x, y, t, c, n: 20, r: 190, blur: 6, size: 18, life: 1.8 }));
    const street = el('div', 'abs', real1, { left: '-40px', width: '1160px', top: '600px', height: '600px', filter: 'blur(9px)', opacity: 0.9 });
    [[0, 190, 320], [170, 240, 230], [390, 210, 350], [580, 260, 250], [820, 220, 320], [1010, 170, 270]].forEach(([x, w, h]) => {
      const b = el('div', 'abs', street, { left: px(x), bottom: '0px', width: px(w), height: px(h), background: '#11172F' });
      for (let r = 0; r < Math.floor((h - 20) / 62); r++) for (let c = 0; c < Math.floor((w - 10) / 52); c++) {
        if (rnd() < 0.5) el('div', 'abs', b, { left: px(16 + c * 52), top: px(20 + r * 62), width: '24px', height: '30px', background: rnd() < 0.5 ? '#FFC870' : '#FF9F5A' });
      }
    });
    el('div', 'abs', real1, { left: '190px', top: '-330px', width: '700px', height: '700px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,196,110,.5), rgba(255,196,110,0))' });  // kapı lambası
    // taş basamak: üst yüz (arkası dar) ve ön yüz; lambanın sıcak ışığı
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1120px', height: '150px', background: 'linear-gradient(#8F8780, #A9A098 45%, #8A847E)', clipPath: 'polygon(7% 0, 93% 0, 100% 100%, 0 100%)' });
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1270px', height: '650px', background: 'linear-gradient(#625C57, #403B37 55%, #2B2725)' });
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1120px', height: '800px', background: 'radial-gradient(ellipse 60% 30% at 50% 8%, rgba(255,190,110,.28), rgba(255,190,110,0))' });
    el('div', 'abs', real1, { left: '-40px', top: 0, width: '130px', height: '1920px', background: 'linear-gradient(90deg, #0E0907, #2A1D16)', filter: 'blur(7px)' });  // kapı kasası (önde, flu)
    el('div', 'abs', real1, { left: '990px', top: 0, width: '130px', height: '1920px', background: 'linear-gradient(90deg, #2A1D16, #0E0907)', filter: 'blur(7px)' });
    // nar
    const grad = `<defs><radialGradient id="${uid}g" cx="38%" cy="36%" r="70%"><stop offset="0" stop-color="#F2566A"/><stop offset=".45" stop-color="#B8142C"/><stop offset="1" stop-color="#5E0716"/></radialGradient></defs>`;
    const nar = el('div', 'abs', real1, { left: 0, top: 0, width: '220px', height: '231px', zIndex: 3 });
    nar.innerHTML = `<svg viewBox="0 0 200 210" width="100%" height="100%">${grad}<path d="M84 32 L78 6 L91 17 L100 2 L109 17 L122 6 L116 32 Z" fill="#7A1020" stroke="#3E0810" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="118" r="88" fill="url(#${uid}g)"/><ellipse cx="70" cy="84" rx="26" ry="14" fill="#FFFFFF" opacity=".26" transform="rotate(-32 70 84)"/><path d="M58 172 Q100 198 148 160" stroke="#4A0612" stroke-width="6" fill="none" opacity=".35"/></svg>`;
    const halfSVG = (flip) => {
      let dots = '';
      for (let i = 0; i < 16; i++) { const a = rnd() * Math.PI - Math.PI / 2, r = 14 + rnd() * 52; dots += `<circle cx="${(100 - Math.abs(Math.cos(a)) * r).toFixed(1)}" cy="${(100 + Math.sin(a) * r).toFixed(1)}" r="${(6 + rnd() * 4).toFixed(1)}" fill="#C8102E"/>`; }
      return `<svg viewBox="0 0 110 200" width="100%" height="100%" style="transform:scaleX(${flip ? -1 : 1})"><path d="M100 10 A90 90 0 0 0 100 190 Z" fill="url(#${uid}g)"/><path d="M100 24 A76 76 0 0 0 100 176 Z" fill="#F4D7BC"/>${dots}</svg>`;
    };
    const halves = [0, 1].map((k) => { const e = el('div', 'abs', real1, { left: 0, top: 0, width: '115px', height: '210px', display: 'none', zIndex: 3 }); e.innerHTML = halfSVG(k === 1); return e; });
    const SLOW = 0.42, GRAV = 2600;  // ağır çekim: fizik saati gerçek saatin 0,42'si
    const seeds = Array.from({ length: 90 }, () => {
      const a = -Math.PI * (0.05 + 0.9 * rnd()), v = 450 + rnd() * 950, depth = rnd(), sz = 12 + depth * 14;
      const e = el('div', 'abs', real1, { left: 0, top: 0, width: px(sz), height: px(sz * 1.2), borderRadius: '45% 45% 50% 50%', background: 'radial-gradient(circle at 35% 30%, #FFC9CF 0 14%, #E8223C 38%, #8E0A22 80%)', boxShadow: '0 0 8px rgba(255,70,90,.45)', display: 'none', zIndex: 4 });
      return { e, vx: Math.cos(a) * v * (0.6 + depth * 0.6), vy: Math.sin(a) * v, floor: 1140 + depth * 115, sz, rot: (rnd() - 0.5) * 720 };
    });
    const drops = Array.from({ length: 24 }, () => {
      const a = -Math.PI * (0.1 + 0.8 * rnd()), v = 900 + rnd() * 800, sz = 5 + rnd() * 5;
      const e = el('div', 'abs', real1, { left: 0, top: 0, width: px(sz), height: px(sz), borderRadius: '50%', background: 'rgba(205,20,45,.85)', display: 'none', zIndex: 4 });
      return { e, vx: Math.cos(a) * v, vy: Math.sin(a) * v, floor: 1150 + rnd() * 100, sz, rot: 0 };
    });
    const fly = (p, tau, bounce) => {  // ağır çekim fizik: taşa çarpınca seker, sonra durur
      let x = 540, y = 1110, vx = p.vx, vy = p.vy, hit = false;
      for (let k = 0; k < tau; k += 1 / 200) {
        x += vx / 200; y += vy / 200; vy += GRAV / 200;
        if (y > p.floor) { y = p.floor; hit = true; vy = bounce ? -vy * 0.32 : 0; vx *= bounce ? 0.72 : 0; if (Math.abs(vy) < 40) vy = 0; }
      }
      return [x, y, hit];
    };
    const flash1 = el('div', 'abs', real1, { inset: 0, background: 'radial-gradient(circle at 540px 1130px, rgba(255,225,180,.75), rgba(255,225,180,0) 55%)', opacity: 0, zIndex: 5 });

    // ════ klip 2 yer tutucusu: tek tane kameraya uçar, ekran kırmızıyla dolar ════
    const real2 = el('div', 'abs', s.root, { inset: 0, overflow: 'hidden', display: 'none', background: 'radial-gradient(circle at 50% 45%, #1C1022, #07060C 70%)', zIndex: 2 });
    const bokeh = Array.from({ length: 11 }, (_, i) => el('div', 'abs', real2, { left: px(80 + rnd() * 920), top: px(250 + rnd() * 1300), width: px(70 + rnd() * 120), height: px(70 + rnd() * 120), borderRadius: '50%', background: i % 2 ? 'rgba(255,200,110,.5)' : 'rgba(255,80,80,.45)', filter: 'blur(14px)' }));
    const seed = el('div', 'abs', real2, { left: '440px', top: '780px', width: '200px', height: '240px', transformOrigin: '50% 55%' });
    seed.innerHTML = `<svg viewBox="0 0 100 120" width="100%" height="100%"><defs><radialGradient id="${uid}s" cx="40%" cy="35%" r="78%"><stop offset="0" stop-color="#FF9AA6"/><stop offset=".3" stop-color="#E8203C"/><stop offset=".75" stop-color="#8E0A22"/><stop offset="1" stop-color="#5A0614"/></radialGradient></defs><path d="M50 4 C78 8 96 34 94 66 C92 98 72 116 50 116 C28 116 8 98 6 66 C4 34 22 8 50 4 Z" fill="url(#${uid}s)"/><ellipse cx="54" cy="72" rx="11" ry="20" fill="#FFE9E0" opacity=".5"/><ellipse cx="34" cy="30" rx="12" ry="7" fill="#FFFFFF" opacity=".6" transform="rotate(-30 34 30)"/></svg>`;
    const redFill = el('div', 'abs', real2, { inset: 0, background: '#7E0B1C', opacity: 0 });

    // ════ piksel dünyaya geçiş: kırmızı bloklar merkezden dışa dağılır ════
    const grid = el('div', 'abs', s.root, { inset: 0, zIndex: 30, display: 'none', pointerEvents: 'none' });
    const cells = [];
    for (let r = 0; r < 22; r++) for (let c = 0; c < 12; c++) {
      const e = el('div', 'abs', grid, { left: px(c * 90), top: px(r * 90 - 30), width: '91px', height: '91px', background: (r + c) % 2 ? '#8A0E22' : '#7A0B1E' });
      cells.push({ e, at: (Math.hypot(c * 90 + 45 - 540, r * 90 + 15 - 960) / 1100) * 0.42 + rnd() * 0.12 });
    }

    // ════ piksel kapı önü (yılbaşı gecesi) ════
    const door = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: 'linear-gradient(#171B3C, #262B5A 45%, #2E2A55)', zIndex: 3 });
    for (let i = 0; i < 34; i++) el('div', 'abs', door, { left: px(rnd() * 1060), top: px(110 + rnd() * 660), width: '8px', height: '8px', background: '#FFF4C8', opacity: 0.35 + rnd() * 0.6 });
    const fwPix = [[300, 420, PX + 0.25], [800, 330, PX + 0.85], [560, 520, SMASH + 0.15]].map(([x, y, t], i) => new Burst(door, { n: 26, t0: t, ox: x, oy: y, colors: [[GOLD, '#FFFFFF', '#FF6B7A'], ['#7AD0FF', '#FFFFFF', GOLD], ['#FF6B7A', GOLD, '#FFFFFF']][i], speed: 430, grav: 260, life: 1.25, size: [12, 16], upBias: 0 }));
    el('div', 'abs', door, { left: 0, right: 0, top: '820px', height: '880px', background: 'repeating-linear-gradient(0deg, #4E2A20 0 8px, rgba(0,0,0,0) 8px 60px), repeating-linear-gradient(90deg, #4E2A20 0 8px, rgba(0,0,0,0) 8px 120px), #7A3E2E' });
    el('div', 'abs', door, { left: 0, right: 0, top: '826px', height: '6px', background: '#1A1410' });  // ışık zinciri teli
    const bulbs = Array.from({ length: 14 }, (_, i) => el('div', 'abs', door, { left: px(24 + i * 76), top: px(832 + (i % 2) * 10), width: '20px', height: '24px', background: ['#FF5A4A', GOLD, '#5FD27A', '#7AB8FF'][i % 4] }));
    el('div', 'abs', door, { left: '100px', top: '930px', width: '380px', height: '700px', background: '#3E2414' });
    const dpanel = el('div', 'abs', door, { left: '128px', top: '958px', width: '324px', height: '672px', background: '#8B5A2B', boxShadow: 'inset 0 0 0 10px #6E4420' });
    el('div', 'abs', dpanel, { left: '40px', top: '48px', width: '244px', height: '230px', boxShadow: 'inset 0 0 0 8px #6E4420' });
    el('div', 'abs', dpanel, { left: '40px', top: '330px', width: '244px', height: '270px', boxShadow: 'inset 0 0 0 8px #6E4420' });
    el('div', 'abs', dpanel, { left: '262px', top: '296px', width: '30px', height: '30px', background: GOLD, boxShadow: `0 0 0 5px ${INK}` });
    el('div', 'abs', door, { left: '255px', top: '862px', width: '70px', height: '56px', background: '#FFD36B', boxShadow: '0 0 70px 34px rgba(255,211,107,.42)' });
    el('div', 'abs', door, { left: '40px', top: '1630px', width: '580px', height: '56px', background: '#9A948E', boxShadow: 'inset 0 -12px 0 #6E6A66' });  // basamak
    el('div', 'abs', door, { left: 0, right: 0, top: '1686px', height: '240px', background: 'repeating-linear-gradient(90deg, #3B3550 0 112px, #332E46 112px 120px)' });
    const narPix = pixEl(s.root, NARP, NARP_C, 14, { left: 0, top: 0, display: 'none', zIndex: 8 });
    const pixSeeds = new Burst(s.root, { n: 30, t0: SMASH, ox: 380, oy: 1600, colors: ['#D6283A', '#FF6B7A', '#96142A', '#FFE0E4'], speed: 760, grav: 1700, life: 1.0, size: [14, 22], upBias: 0.65 });
    pixSeeds.ps.forEach((p) => (p.e.style.zIndex = 8));
    const coinsIn = Array.from({ length: 6 }, () => pixEl(s.root, TLCOIN, TLCOIN_C, 12, { left: 0, top: 0, display: 'none', zIndex: 8 }));

    // ════ ocak: krem zemin, yırtmalı takvim, "bu seferlik" notları ════
    const month = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: '#F7DEC8', zIndex: 3 });
    pattern(month, 'rgba(174,71,22,.07)');
    const cal = el('div', 'abs', month, { left: '110px', top: '640px', width: '420px', height: '380px' });
    [96, 300].forEach((x) => el('div', 'abs', cal, { left: px(x), top: '-26px', width: '24px', height: '60px', borderRadius: '12px', background: INK, zIndex: 20 }));
    const pages = ['1', '10', '20'].map((d, k) => {
      const pg = el('div', 'abs', cal, { left: 0, top: 0, width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: '18px', overflow: 'hidden', background: '#FFFCF6', border: `6px solid ${INK}`, boxShadow: `6px 8px 0 ${INK}`, transformOrigin: '50% 0', zIndex: 10 - k });
      el('div', 'abs it', pg, { left: 0, right: 0, top: 0, height: '96px', background: '#D6283A', color: '#FFFFFF', fontSize: '80px', textAlign: 'center', lineHeight: '100px', letterSpacing: '.1em' }).textContent = 'OCAK';
      const num = el('div', 'abs it', pg, { left: 0, right: 0, top: '96px', bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '240px', color: INK });
      num.textContent = d;
      return { pg, num };
    });
    const showAt = [D1, D10, D20];
    const stampEl = el('div', 'abs it', cal, { left: '170px', top: '250px', padding: '0 18px', border: '8px solid #2F8F5A', borderRadius: '16px', color: '#2F8F5A', background: 'rgba(255,252,246,.85)', fontSize: '82px', lineHeight: '96px', zIndex: 30, display: 'none', whiteSpace: 'nowrap' });
    stampEl.textContent = 'PLAN ✓';
    const notes = [[CUP, CUP_C, 14, 34, 1070, -7], [TOST, TOST_C, 9, 712, 1120, 6], [BOX, BOX_C, 10, 58, 1330, 4]].map(([rows, cols, cell, x, y, rot]) => {
      const n = el('div', 'abs', s.root, { left: px(x), top: px(y), width: '330px', height: '138px', boxSizing: 'border-box', background: '#FFE27A', border: `5px solid ${INK}`, boxShadow: `5px 6px 0 ${INK}`, borderRadius: '8px', display: 'none', alignItems: 'center', gap: '14px', padding: '0 18px', zIndex: 9, transformOrigin: '50% 50%' });
      n.innerHTML = pix(rows, cols, cell);
      el('div', 'it', n, { fontSize: '62px', color: INK, whiteSpace: 'nowrap', lineHeight: 1 }).textContent = 'bu seferlik';
      return { n, x, y, rot };
    });

    // ════ uygulama: kullanılabilir para kartı (gerçek 1 Ocak ekranı), "250"de kırmızı halka ════
    const HS = 960 / 358, CR = [16, 206, 358, 139], HX = 60, HY = 690;
    const heroSh = el('div', 'abs', s.root, { left: px(HX), top: px(HY), width: px(CR[2] * HS), height: px(CR[3] * HS), borderRadius: px(22 * HS), background: '#FFFCF6', boxShadow: '0 34px 80px -24px rgba(60,25,5,.5)', zIndex: 11, display: 'none' });
    const hero = el('img', '', s.root, { position: 'absolute', left: px(HX - CR[0] * HS), top: px(HY - CR[1] * HS), width: px(390 * HS), zIndex: 12, display: 'none',
      clipPath: `inset(${CR[1] * HS}px ${(390 - CR[0] - CR[2]) * HS}px ${(844 - CR[1] - CR[3]) * HS}px ${CR[0] * HS}px round ${22 * HS}px)` });
    hero.src = U + 'ocak.png';
    const ring = el('div', 'abs', s.root, { left: px(HX + (137 - 17 - CR[0]) * HS), top: px(HY + (310 - 13 - CR[1]) * HS), width: px((49 + 34) * HS), height: px((20 + 26) * HS), zIndex: 13, display: 'none' });
    ring.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 130 72" preserveAspectRatio="none" style="overflow:visible"><path d="M8 40 C 6 12, 60 4, 104 10 C 132 16, 128 58, 92 64 C 52 70, 8 64, 12 34 C 14 24, 30 14, 48 12" fill="none" stroke="${RED}" stroke-width="${(10 / HS).toFixed(2)}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    const ringPath = ring.querySelector('path');
    const spark = new Burst(s.root, { n: 16, t0: D250 + 0.3, ox: HX + (160 - CR[0]) * HS, oy: HY + (320 - CR[1]) * HS, colors: [GOLD, RED, '#FFFFFF'], speed: 560, grav: 800, life: 0.8, size: [12, 20], upBias: 0.6 });
    spark.ps.forEach((p) => (p.e.style.zIndex = 13));

    // ════ klip 3 yer tutucusu: yüksek pencereden havai fişekli şehir, önde ahşap pervaz ════
    const city = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: 'linear-gradient(#050816 0%, #0D1330 48%, #1B1E3C 76%)', zIndex: 4 });
    const glow3 = el('div', 'abs', city, { inset: 0, background: 'radial-gradient(ellipse 80% 45% at 50% 30%, rgba(255,200,140,.22), rgba(255,200,140,0))', opacity: 0 });
    const FW3 = [[300, 560, 0.1, '#FFD27A'], [770, 430, 0.75, '#FF5A4A'], [520, 680, 1.45, '#7AB8FF'], [230, 400, 2.2, '#FFF1B8'], [850, 620, 2.95, '#FFD27A'], [430, 470, 3.7, '#FF6A5A'], [690, 330, 4.45, '#7AB8FF'], [300, 640, 5.2, '#FFD27A'], [790, 520, 5.9, '#FF5A4A']];
    const fw3 = FW3.map(([x, y, t, c]) => firework(city, { x, y, t: CITY + t, c, n: 28, r: 230, blur: 1, size: 11, life: 1.7 }));
    [0, 1, 2].forEach((i) => el('div', 'abs', city, { left: px(-200 + i * 420), top: px(760 + i * 60), width: '700px', height: '260px', borderRadius: '50%', background: 'rgba(190,180,215,.07)', filter: 'blur(30px)' }));
    const sky = el('div', 'abs', city, { left: '-20px', width: '1120px', top: '900px', height: '560px', filter: 'blur(1.5px)' });
    [[0, 160, 430], [150, 210, 300], [340, 170, 500], [500, 240, 360], [720, 180, 450], [890, 230, 330]].forEach(([x, w, h]) => {
      const b = el('div', 'abs', sky, { left: px(x), bottom: '20px', width: px(w), height: px(h), background: '#0C1126' });
      for (let r = 0; r < Math.floor((h - 20) / 56); r++) for (let c = 0; c < Math.floor((w - 10) / 46); c++) {
        if (rnd() < 0.45) el('div', 'abs', b, { left: px(14 + c * 46), top: px(18 + r * 56), width: '20px', height: '26px', background: rnd() < 0.6 ? '#FFC870' : '#FFE3A8', opacity: 0.85 });
      }
    });
    el('div', 'abs', city, { left: 0, top: 0, width: '58px', height: '1920px', background: 'linear-gradient(90deg, #3A2414, #5A3A22)' });  // pencere kasası
    el('div', 'abs', city, { left: '1022px', top: 0, width: '58px', height: '1920px', background: 'linear-gradient(90deg, #5A3A22, #3A2414)' });
    el('div', 'abs', city, { left: 0, right: 0, top: '1440px', height: '50px', background: 'linear-gradient(#C08A55, #9A6A3E)' });  // pervaz
    el('div', 'abs', city, { left: 0, right: 0, top: '1490px', height: '440px', background: 'linear-gradient(#6B4428, #3E2616)' });
    el('div', 'abs', city, { left: 0, right: 0, top: '1440px', height: '480px', background: 'radial-gradient(ellipse 60% 40% at 50% 0, rgba(255,190,120,.3), rgba(255,190,120,0))' });

    // ════ Fıstık, cüzdan, paralar, güve, ter (sahneler arası ortak) ════
    const fs = new Mascot(s.root, { who: 'fistik', w: 520, outfit: 'winter' });
    fs.root.style.zIndex = 6;
    const sillShadow = el('div', 'abs', s.root, { width: '300px', height: '40px', borderRadius: '50%', background: 'rgba(20,10,4,.45)', filter: 'blur(7px)', zIndex: 5, display: 'none' });  // gerçek pervazda ayak gölgesi
    const walletC = pixEl(s.root, WALLET_C, WALLET_COL, 30, { left: 0, top: 0, display: 'none', zIndex: 7, transformOrigin: '50% 100%' });  // 270 × 210
    const walletO = pixEl(s.root, WALLET_O, WALLET_COL, 30, { left: 0, top: 0, display: 'none', zIndex: 7, transformOrigin: '50% 100%' });
    const stack = [0, 1, 2].map(() => pixEl(s.root, TLCOIN, TLCOIN_C, 12, { left: 0, top: 0, display: 'none', zIndex: 8 }));
    const moth = [MOTH_A, MOTH_B].map((m) => pixEl(s.root, m, MOTH_C, 18, { left: 0, top: 0, display: 'none', zIndex: 9 }));
    const sweats = [0, 1].map(() => pixEl(s.root, SWEAT, SWEAT_C, 11, { left: 0, top: 0, display: 'none', zIndex: 8 }));

    // ════ katmanlar üstü: TASLAK etiketi, karartma, takip kartı ════
    const tag = el('div', 'abs', s.root, { left: '36px', top: '44px', padding: '10px 24px', borderRadius: '26px', background: 'rgba(0,0,0,.62)', color: '#FFFFFF', fontSize: '31px', fontWeight: 700, zIndex: 40, display: 'none', whiteSpace: 'nowrap' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,14,30,.5)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#120C10', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    const WX = { door: 640, month: 540 };  // Fıstık'ın yatay konumu
    const WAL = { door: [930, 1660, 0.75], month: [800, 1010, 1] };  // cüzdan: [orta x, alt y, ölçek]
    const putWallet = (cx, bottom, sc = 1, open = false, op = 1) => {
      [walletC, walletO].forEach((w, i) => {
        const on = op > 0 && (i === 1) === open;
        show(w, on);
        if (!on) return;
        w.style.left = px(cx - 135); w.style.top = px(bottom - 210);
        w.style.transform = `scale(${sc})`; w.style.opacity = op;
      });
    };

    s.update = (lt) => {
      [pixSeeds, spark].forEach((b) => b.update(lt));  // parçacıklar her karede güncellensin
      fwPix.forEach((b) => b.update(lt));
      const inR1 = lt < C2, inR2 = lt >= C2 && lt < PX, inDoor = lt >= PX && lt < D1 + 0.3, inMonth = lt >= D1 && lt < CITY + 0.4, inCity = lt >= CITY;

      // ── klip 1 ──
      show(real1, inR1 && !vids.k1);
      clipAt('k1', inR1, ((CLIP && CLIP.k1off) || 0) + lt);
      if (inR1 && !vids.k1) {
        real1.style.transform = `scale(${1 + 0.05 * (lt / C2)})`;
        fw1.forEach((f) => f.update(lt));
        const k = clamp(lt / IMP);
        show(nar, lt < IMP);
        nar.style.transform = `translate(430px,${lerp(560, 1006, k ** 1.25)}px) rotate(${lerp(24, -8, k)}deg)`;
        const tau = Math.max(0, lt - IMP) * SLOW, hk = E.out(prog(lt, IMP, 1.6));
        halves.forEach((h, i) => {
          show(h, lt >= IMP);
          const sx = i ? 1 : -1;
          h.style.transform = `translate(${540 - (i ? 0 : 115) + sx * 150 * hk}px,${1006 + 30 * hk - 60 * Math.sin(Math.PI * Math.min(1, hk * 1.4))}px) rotate(${sx * 50 * hk}deg)`;
        });
        [...seeds, ...drops].forEach((p, i) => {
          show(p.e, lt >= IMP);
          if (lt < IMP) return;
          const [x, y, hit] = fly(p, tau, i < seeds.length);
          p.e.style.transform = `translate(${x - p.sz / 2}px,${y - p.sz}px) rotate(${hit && i < seeds.length ? p.rot * 0.4 : p.rot * tau}deg)`;
          if (i >= seeds.length) p.e.style.opacity = hit ? 0 : 1;
        });
        flash1.style.opacity = lt >= IMP ? 0.9 * (1 - prog(lt, IMP, 0.35)) : 0;
      }

      // ── klip 2 ──
      show(real2, inR2 && !vids.k2);
      if (vids.k2) clipAt('k2', inR2, CLIP.k2a + ((lt - C2) * (CLIP.k2b - CLIP.k2a)) / (PX - C2));
      show(redOver, inR2 && !!vids.k2);
      redOver.style.opacity = 0.85 * prog(lt, PX - 0.25, 0.22);
      if (inR2 && !vids.k2) {
        const k = prog(lt, C2, PX - C2 - 0.08);
        seed.style.transform = `scale(${0.12 * 240 ** (k ** 2.1)}) rotate(${-14 + 30 * k}deg)`;
        redFill.style.opacity = prog(lt, PX - 0.24, 0.16);
        bokeh.forEach((b, i) => { b.style.transform = `scale(${1 + 0.6 * k}) translate(${(i % 2 ? 1 : -1) * 40 * k}px,${(i % 3 - 1) * 30 * k}px)`; });
      }

      // ── geçiş: kırmızı pikseller dağılır ──
      show(grid, lt >= PX && lt < PX + 0.75);
      if (lt >= PX && lt < PX + 0.75) cells.forEach(({ e, at }) => { const k = prog(lt, PX + at, 0.16); e.style.transform = `scale(${1 - k})`; e.style.opacity = 1 - k * 0.3; });

      // ── piksel kapı önü ──
      show(door, inDoor);
      const whip = E.inOut(prog(lt, D1, 0.3));
      if (inDoor) {
        door.style.transform = `translateX(${-1080 * whip}px)`;
        bulbs.forEach((b, i) => (b.style.opacity = Math.floor(lt * 3 + i) % 2 ? 1 : 0.35));
      }
      // nar: Fıstık başının üstünde tutar, atar; taşta tanelere ayrılır
      const throwK = prog(lt, SMASH - 0.24, 0.24);
      show(narPix, lt >= PX && lt < SMASH);
      if (lt >= PX && lt < SMASH) {
        const lift = Math.sin(lt * 6) * 6;
        narPix.style.transform = `translate(${lerp(570, 310, E.inOut(throwK))}px,${lerp(1030 + lift, 1500, throwK ** 1.6) - 140 * Math.sin(Math.PI * throwK)}px) rotate(${-200 * throwK}deg)`;
      }
      coinsIn.forEach((c, i) => {
        const k = prog(lt, BER + i * 0.07, 0.42);
        show(c, k > 0 && k < 1);
        if (!(k > 0 && k < 1)) return;
        const tx = WAL.door[0] - 36 + (i % 3 - 1) * 34, ty = 1470;
        c.style.transform = `translate(${lerp(350 + i * 12, tx, E.inOut(k))}px,${lerp(1560, ty, k) - 260 * Math.sin(Math.PI * k)}px)`;
      });

      // ── ocak ──
      show(month, inMonth);
      if (inMonth) month.style.transform = `translateX(${1080 * (1 - whip)}px)`;
      const calOut = E.inOut(prog(lt, HERO - 0.12, 0.35));
      cal.style.transform = `translateY(${-760 * calOut}px)`;
      cal.style.opacity = 1 - calOut;
      pages.forEach(({ pg, num }, k) => {
        const next = showAt[k + 1];
        const flip = next ? E.inOut(prog(lt, next, 0.3)) : 0;
        show(pg, lt >= showAt[k] - 0.01 && flip < 1);
        pg.style.transform = `perspective(900px) rotateX(${-108 * flip}deg)`;
        if (k === 2) {  // "Narı kır, planı kur": geri sarma 20 → 1
          const rk = prog(lt, PLAN, 0.45);
          num.textContent = String(Math.round(lerp(20, 1, E.inOut(rk))));
        }
      });
      cal.style.left = px(110 + (lt >= PLAN && lt < PLAN + 0.45 ? Math.sin(lt * 120) * 6 : 0));
      const sq = prog(lt, STAMP, 0.22);
      show(stampEl, lt >= STAMP);
      stampEl.style.transform = `rotate(-10deg) scale(${lerp(2.2, 1, E.out(sq))})`;
      stampEl.style.opacity = clamp(sq * 3);
      notes.forEach(({ n, rot }, i) => {
        const k = prog(lt, SLAP[i], 0.18), out = E.inOut(prog(lt, PLAN + i * 0.06, 0.3));
        show(n, lt >= SLAP[i] && out < 1 && inMonth, 'flex');
        n.style.transform = `translateY(${out * 90}px) rotate(${rot + out * rot * 2}deg) scale(${lerp(1.7, 1, E.back(k))})`;
        n.style.opacity = clamp(k * 4) * (1 - out);
      });

      // ── uygulama kartı ──
      const hin = E.out(prog(lt, HERO, 0.4)), hout = E.inOut(prog(lt, CITY - 0.12, 0.3));
      const hon = lt >= HERO && hout < 1;
      [hero, heroSh, ring].forEach((e) => show(e, hon));
      if (hon) {
        [hero, heroSh, ring].forEach((e) => { e.style.transform = `translateY(${(1 - hin) * 560 - hout * 60}px)`; e.style.opacity = clamp(prog(lt, HERO, 0.15)) * (1 - hout); });
        const rq = E.inOut(prog(lt, D250 - 0.05, 0.4));
        ringPath.setAttribute('stroke-dashoffset', String(100 - 100 * rq));
        ringPath.style.opacity = rq > 0 ? 1 : 0;
      }

      // ── klip 3: şehir ──
      show(city, inCity && !vids.k3);
      clipAt('k3', inCity, lt - CITY);
      if (vids.k3) vids.k3.style.opacity = E.inOut(prog(lt, CITY, 0.35));
      if (inCity && !vids.k3) {
        city.style.opacity = E.inOut(prog(lt, CITY, 0.35));
        fw3.forEach((f) => f.update(lt));
        const last = Math.max(...FW3.map(([, , t]) => (lt >= CITY + t ? CITY + t : -9)));
        glow3.style.opacity = last > 0 ? 0.9 * Math.max(0, 1 - (lt - last) / 0.6) : 0;
      }

      // ── TASLAK etiketi ──
      const tg = inR1 && !vids.k1 ? 'TASLAK · Higgsfield klip 1: nar düşer, patlar' : inR2 && !vids.k2 ? 'TASLAK · Higgsfield klip 2: tane kameraya' : inCity && !vids.k3 ? 'TASLAK · Higgsfield klip 3: şehir, pervaz' : '';
      show(tag, !!tg && lt < FOLLOW);
      tag.textContent = tg;

      // ── Fıstık ──
      show(fs.root, lt >= PX);
      if (lt >= PX) {
        let cx = WX.door, bottom = 1690, sc = 1, mood = 'happy', paws = null, eyes = blink(lt), rot = 0;
        if (lt < SMASH - 0.24) { mood = 'happy'; paws = 'up'; eyes = 'mood'; }
        else if (lt < D1) {
          const h = hop(lt - SMASH, 0.5, lt < SMASH + 0.5 ? 50 : 0);
          mood = lt < BER ? 'celebrate' : 'happy'; paws = lt < BER ? 'wave' : null; eyes = 'happy'; bottom -= h.y;
        } else {
          cx = lerp(WX.door, WX.month, whip); bottom = lerp(1690, 1640, whip);
          if (lt < D10) { mood = 'happy'; eyes = lt < D1 + 0.6 ? 'happy' : blink(lt); bottom -= hop(lt - D1, 0.55, lt < D1 + 0.55 ? 40 : 0).y; }
          else if (lt < D20) { const slap = SLAP.some((t) => lt >= t && lt < t + 0.28); mood = 'happy'; eyes = slap ? 'squeeze' : 'mood'; paws = lt >= SLAP[2] + 0.3 ? 'face' : null; }
          else if (lt < BOS) { mood = 'curious'; eyes = 'wide'; }
          else if (lt < PLAN) { mood = 'thoughtful'; eyes = 'wide'; cx += Math.sin(lt * 80) * 4; }
          else if (lt < STAMP) { mood = 'calm'; eyes = 'mood'; }
          else if (lt < CITY) {
            mood = 'happy';
            const cheer = lt >= D250 && lt < D250 + 0.7;
            if (cheer) { mood = 'celebrate'; paws = Math.floor(lt / 0.18) % 2 ? 'wave' : 'wave2'; eyes = 'happy'; bottom -= hop(lt - D250, 0.7, 40).y; }
          } else {  // pencere pervazına zıplar, havai fişekleri izler
            const k = E.inOut(prog(lt, CITY, 0.5));
            const [sb, ss] = vids.k3 ? [1520, 0.75] : [1452, 0.8];  // gerçek klipte pervazın ortası daha aşağıda
            bottom = lerp(1640, sb, k) - 150 * Math.sin(Math.PI * k); sc = lerp(1, ss, k);
            mood = 'happy'; eyes = lt < CITY + 0.6 ? 'happy' : blink(lt, 0.3);
          }
        }
        fs.set(mood, paws, eyes);
        fs.put(cx, bottom, { sx: sc, sy: sc, rot });
        const onSill = !!vids.k3 && lt >= CITY + 0.35;
        show(sillShadow, onSill);
        if (onSill) { sillShadow.style.left = px(cx - 150); sillShadow.style.top = px(bottom - 26); sillShadow.style.opacity = E.inOut(prog(lt, CITY + 0.35, 0.2)); }
      }

      // ── cüzdan: kapıda "bereket gelsin"le dolar; ocakta incelir, 20'sinde açılır, bomboş; planla yine dolu ──
      if (lt >= BER - 0.1 && lt < HERO + 0.25) {
        const cx = lerp(WAL.door[0], WAL.month[0], whip), bottom = lerp(WAL.door[1], WAL.month[1], whip), base = lerp(WAL.door[2], WAL.month[2], whip);
        const spent = SLAP.filter((t) => lt >= t).length;
        const full = lt < PLAN + 0.2 ? Math.max(0, 1.15 - 0.1 * spent - (lt >= D20 ? 0.1 : 0)) : 1.15;
        const pop = prog(lt, BER - 0.1, 0.25) < 1 ? E.back(prog(lt, BER - 0.1, 0.25)) : 1 + 0.06 * Math.sin(Math.PI * prog(lt, BER + 0.45, 0.25));
        const fade = 1 - prog(lt, HERO - 0.1, 0.3);
        putWallet(cx, bottom, base * Math.max(0.85, full) * pop, lt >= BOS && lt < PLAN + 0.2, fade);
        stack.forEach((c, i) => {
          const backK = prog(lt, PLAN + 0.15 + i * 0.06, 0.25);
          const flyK = prog(lt, SLAP[i] + 0.05, 0.3);
          const on = lt >= D1 && fade > 0 && (flyK < 1 || backK > 0);
          show(c, on);
          if (!on) return;
          const bx = cx - 36 + (i - 1) * 64 * base, by = bottom - 210 * base * Math.max(0.85, full) - 62 - (i === 1 ? 26 : 0) - Math.abs(Math.sin((lt + i * 0.3) * 6)) * 14;
          const [nx, ny] = [notes[i].x + 140, notes[i].y + 30];
          const k = backK > 0 ? 1 - E.out(backK) : E.inOut(flyK);
          c.style.transform = `translate(${lerp(bx, nx, k)}px,${lerp(by, ny, k) - 160 * Math.sin(Math.PI * k)}px)`;
          c.style.opacity = fade * (k > 0.95 && backK === 0 ? 0 : 1);
        });
      } else { putWallet(0, 0, 1, false, 0); stack.forEach((c) => show(c, false)); }

      // güve: bomboş cüzdandan uçar
      const mk = prog(lt, BOS + 0.05, 0.95);
      moth.forEach((m, i) => {
        const on = mk > 0 && mk < 1 && Math.floor(lt / 0.07) % 2 === i;
        show(m, on);
        if (on) m.style.transform = `translate(${lerp(WAL.month[0] - 60, WAL.month[0] + 120, mk) + Math.sin(mk * 18) * 34}px,${lerp(WAL.month[1] - 190, WAL.month[1] - 520, mk)}px)`;
      });
      sweats.forEach((e, i) => {
        const ph = ((lt + i * 0.35) % 0.7) / 0.7;
        const on = lt >= BOS && lt < PLAN;
        show(e, on);
        if (on) { e.style.transform = `translate(${[340, 700][i]}px,${1230 + ph * 110}px)`; e.style.opacity = 1 - ph; }
      });

      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
