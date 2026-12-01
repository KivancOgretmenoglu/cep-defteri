/* Yılbaşı "Nar kırmak yetmez" (nar, 23,13 sn). Hikâye bir apartmanda geçer: giriş kapısında nar kırılır (klip 1, gerçek
 * görüntü), tek tane kameraya uçar (klip 2), kırmızı pikseller dağılır. Piksel dünyada aynı kapının önünde Fıstık narını kırar,
 * "bereket gelsin"de cüzdanı dolar, kapıdan içeri girer. Ocak = merdiven: kat numarası yerine tarih yazar (1, 10, 20 Ocak).
 * Fıstık çıktıkça "bu seferlik"ler başında birikir (basamaktaki kurye poşeti, kargoyu alan komşu Karamel'in uzattığı kutu,
 * basamaktaki kahve), her birinde cüzdandan bir para uçar. 20 Ocak katında merdiven otomatiği "tık" diye söner: karanlıkta
 * yalnız düğmenin turuncu ışığı, cüzdan açılır, bomboş, güve uçar. "Narı kır, planı kur": ışık yanar, her şey geri sarılır,
 * 1 Ocak katında Fıstık telefonunu çıkarır, uygulamanın gerçek kartı telefondan büyür (kullanılabilir para 7.750 TL, günde
 * yaklaşık 250 TL · 31 gün; "250"de kırmızı halka). Sonra eli boş, cüzdanı dolu, hızla yukarı çıkar, kendi kapısını açar:
 * pencereden havai fişekli şehir (klip 3), Fıstık pervazda. Tek soru sonda, ardından ortak takip kartı.
 * Klipler reels.json → clips (tools/klipler.py ile out/klip/nar/*.webm); verilmezse çizim yer tutucular ("TASLAK" etiketi).
 * Gerçek ekran: assets/ui-lansman/ocak.png (tools/capture-lansman.mjs ocak). Ses audio.py'deki cue_nar. */
function defineNar() {
  const U = 'assets/ui-lansman/';
  const INK = '#2A1E1A', GOLD = '#FFD25A', RED = '#E04A3A';
  const NARP = ['....cc....', '...cddc...', '..oooooo..', '.orrrrrro.', 'orrhhrrrro', 'orhrrrrrro', 'orrrrrrrdo', 'orrrrrrddo', '.orrrrddo.', '..oooooo..'];
  const NARP_C = { o: '#3A0A10', r: '#D6283A', d: '#96142A', h: '#FF9AA0', c: '#7A1020' };
  const BOX = ['.oooooooo.', 'oBBByyBBBo', 'oBBByyBBBo', 'oooooooooo', 'oBBBBBBBBo', 'oBBBBBBBBo', 'oBBBBBBBBo', 'oooooooooo'];  // kargo kutusu
  const BOX_C = { o: INK, B: '#C8955A', y: '#F2B63C' };
  const BAG = ['..o....o..', '.o.o..o.o.', '.o.o..o.o.', 'oooooooooo', 'owwwwwwwwo', 'owwrrrrwwo', 'owwwwwwwwo', 'owwwwwwwwo', 'owwwwwwwwo', 'oooooooooo'];  // kurye poşeti
  const BAG_C = { o: INK, w: '#F2E6D2', r: '#E04A3A' };
  const PHONE = ['oooooo', 'osssso', 'osssso', 'osssso', 'osssso', 'oooooo'];
  const PHONE_C = { o: '#1E1A20', s: '#BFE6FF' };
  const SHOE = ['...oo', 'ooooo'];
  const TZ = 'radial-gradient(#8E8476 1.6px, rgba(0,0,0,0) 2.2px) 0 0 / 15px 13px, radial-gradient(#F6F0E6 1.6px, rgba(0,0,0,0) 2.2px) 7px 6px / 17px 15px, #C9BFAF';  // mozaik (terrazzo)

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
    const IMP = ev('imp', 2.55), C2 = ev('c2', 4.4), PX = ev('px', 5.9), SMASH = ev('smash', 6.85), BER = ev('ber', 7.4), IN = ev('in', 7.62);
    const D1 = ev('d1', 7.95), TF1 = ev('f1', 8.2), TL2 = ev('l2', 9.2), TF2 = ev('f2', 9.45), D20 = ev('d20', 10.4), BOS = ev('bos', 11.42);
    const PLAN = ev('plan', 12.35), TEL = ev('tel', 13.0), HERO = ev('hero', 13.55), D250 = ev('d250', 15.95), RUN = ev('run', 16.3), HOME = ev('home', 16.85);
    const CITY = ev('city', 17.0), FOLLOW = ev('follow', 19.65), TAPF = ev('tapf', 22.1), DIM = ev('dim', 22.58);
    const I1 = TF1 + 0.5 * (TL2 - TF1), I2 = TL2 + 0.1, I3 = TF2 + 0.5 * (D20 - TF2);  // "bu seferlik"lerin alındığı anlar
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
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1120px', height: '150px', background: 'linear-gradient(#8F8780, #A9A098 45%, #8A847E)', clipPath: 'polygon(7% 0, 93% 0, 100% 100%, 0 100%)' });
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1270px', height: '650px', background: 'linear-gradient(#625C57, #403B37 55%, #2B2725)' });
    el('div', 'abs', real1, { left: '40px', width: '1000px', top: '1120px', height: '800px', background: 'radial-gradient(ellipse 60% 30% at 50% 8%, rgba(255,190,110,.28), rgba(255,190,110,0))' });
    el('div', 'abs', real1, { left: '-40px', top: 0, width: '130px', height: '1920px', background: 'linear-gradient(90deg, #0E0907, #2A1D16)', filter: 'blur(7px)' });
    el('div', 'abs', real1, { left: '990px', top: 0, width: '130px', height: '1920px', background: 'linear-gradient(90deg, #2A1D16, #0E0907)', filter: 'blur(7px)' });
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

    // ════ piksel apartman girişi (yılbaşı gecesi): ışık zinciri, kapı; kapı açılınca içerisi (merdivenin yağlı boyası) ════
    const door = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: 'linear-gradient(#171B3C, #262B5A 45%, #2E2A55)', zIndex: 3 });
    for (let i = 0; i < 34; i++) el('div', 'abs', door, { left: px(rnd() * 1060), top: px(110 + rnd() * 660), width: '8px', height: '8px', background: '#FFF4C8', opacity: 0.35 + rnd() * 0.6 });
    const fwPix = [[300, 420, PX + 0.25], [800, 330, PX + 0.85], [560, 520, SMASH + 0.15]].map(([x, y, t], i) => new Burst(door, { n: 26, t0: t, ox: x, oy: y, colors: [[GOLD, '#FFFFFF', '#FF6B7A'], ['#7AD0FF', '#FFFFFF', GOLD], ['#FF6B7A', GOLD, '#FFFFFF']][i], speed: 430, grav: 260, life: 1.25, size: [12, 16], upBias: 0 }));
    el('div', 'abs', door, { left: 0, right: 0, top: '820px', height: '880px', background: 'repeating-linear-gradient(0deg, #4E2A20 0 8px, rgba(0,0,0,0) 8px 60px), repeating-linear-gradient(90deg, #4E2A20 0 8px, rgba(0,0,0,0) 8px 120px), #7A3E2E' });
    el('div', 'abs', door, { left: 0, right: 0, top: '826px', height: '6px', background: '#1A1410' });  // ışık zinciri teli
    const bulbs = Array.from({ length: 14 }, (_, i) => el('div', 'abs', door, { left: px(24 + i * 76), top: px(832 + (i % 2) * 10), width: '20px', height: '24px', background: ['#FF5A4A', GOLD, '#5FD27A', '#7AB8FF'][i % 4] }));
    el('div', 'abs', door, { left: '100px', top: '930px', width: '380px', height: '700px', background: '#3E2414' });
    const inside = el('div', 'abs', door, { left: '128px', top: '958px', width: '324px', height: '672px', overflow: 'hidden', background: '#EDE3CF' });  // kapının ardı: merdiven boşluğu
    el('div', 'abs', inside, { left: 0, right: 0, bottom: 0, height: '230px', background: '#8FC1A3', boxShadow: 'inset 0 12px 0 #3F6B52' });
    el('div', 'abs', inside, { left: 0, right: 0, top: 0, bottom: 0, background: 'radial-gradient(ellipse at 50% 20%, rgba(255,220,140,.55), rgba(255,220,140,0) 70%)' });
    const dpanel = el('div', 'abs', door, { left: '128px', top: '958px', width: '324px', height: '672px', background: '#8B5A2B', boxShadow: 'inset 0 0 0 10px #6E4420', transformOrigin: '0 50%' });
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

    // ════ apartman merdiveni (ocak): kat numarası yerine tarih; mozaik basamaklar, korkuluk, yağlı boya, kapılar, otomatik ════
    const FL = [3000, 2300, 1600];  // 1, 10 ve 20 Ocak katlarının zemini (dünya y)
    const NST = 16, RISE = (FL[0] - FL[1]) / NST;
    const FLT = [{ x0: 300, x1: 760, y0: FL[0], y1: FL[1] }, { x0: 760, x1: 200, y0: FL[1], y1: FL[2] }];
    const FEET = 1450, Z = 1.35;  // merdivende Fıstık'ın ayakları ekranda hep bu yükseklikte; kamera 1,35 kat yakın, onu izler
    const stair = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '3500px', display: 'none', zIndex: 3, background: '#E9E2D3', transformOrigin: '0 0' });
    const poly = (pts, bg) => el('div', 'abs', stair, { left: 0, top: 0, width: '1080px', height: '3500px', background: bg, clipPath: `polygon(${pts.map(([x, y]) => `${x}px ${y}px`).join(',')})` });
    const dado = (x0, y0, x1, y1) => {  // duvarın alt yarısı yağlı boya: basamağı izleyen su yeşili bant, üstünde koyu yeşil çizgi
      poly([[x0, y0 - 230], [x1, y1 - 230], [x1, y1], [x0, y0]], '#8FC1A3');
      poly([[x0, y0 - 244], [x1, y1 - 244], [x1, y1 - 230], [x0, y0 - 230]], '#3F6B52');
    };
    dado(0, FL[0], 1080, FL[0]); dado(FLT[0].x0, FL[0], FLT[0].x1, FL[1]); dado(FLT[0].x1, FL[1], 1080, FL[1]);
    dado(FLT[1].x0, FL[1], FLT[1].x1, FL[2]); dado(0, FL[2], FLT[1].x1, FL[2]);
    FLT.forEach((f) => {  // basamaklar (dolu mozaik kütle) ve korkuluk
      for (let k = 0; k < NST; k++) {
        const xa = lerp(f.x0, f.x1, k / NST), xb = lerp(f.x0, f.x1, (k + 1) / NST), top = f.y0 - RISE * (k + 1);
        el('div', 'abs', stair, { left: px(Math.min(xa, xb) - 0.5), top: px(top), width: px(Math.abs(xb - xa) + 1), height: px(f.y0 - top + 2), background: TZ, boxShadow: 'inset 0 7px 0 #A79C8C' });
      }
      const hr = (x) => f.y0 - 150 + ((f.y1 - f.y0) * (x - f.x0)) / (f.x1 - f.x0);
      for (let k = 1; k < NST; k += 2) {
        const x = lerp(f.x0, f.x1, (k + 0.5) / NST), top = f.y0 - RISE * (k + 1);
        el('div', 'abs', stair, { left: px(x - 4), top: px(hr(x)), width: '8px', height: px(top - hr(x)), background: '#2B2B2E' });
      }
      const L = Math.hypot(f.x1 - f.x0, f.y1 - f.y0), ang = Math.atan2(f.y1 - f.y0, f.x1 - f.x0);
      el('div', 'abs', stair, { left: px(f.x0), top: px(f.y0 - 157), width: px(L), height: '14px', borderRadius: '7px', background: '#5A3A24', transformOrigin: '0 50%', transform: `rotate(${ang}rad)` });
    });
    el('div', 'abs', stair, { left: '200px', top: px(FL[1] - 2), width: '560px', height: '14px', background: '#7D7366' });  // üst kolun alt yüzü
    el('div', 'abs', stair, { left: 0, top: px(FL[0]), width: '1080px', height: '500px', background: TZ, boxShadow: 'inset 0 8px 0 #A79C8C' });
    el('div', 'abs', stair, { left: '700px', top: px(FL[1]), width: '380px', height: '46px', background: TZ, boxShadow: 'inset 0 8px 0 #A79C8C, inset 0 -12px 0 #7D7366' });
    el('div', 'abs', stair, { left: 0, top: px(FL[2]), width: '300px', height: '46px', background: TZ, boxShadow: 'inset 0 8px 0 #A79C8C, inset 0 -12px 0 #7D7366' });
    // kapılar: girişin camlı kapısı (içeriden), komşunun kapısı (Karamel), Fıstık'ın kapısı
    const mkDoor = (x, fl, w, { glass = false, hinge = '0 50%', backBg = '#2A1C16' } = {}) => {
      el('div', 'abs', stair, { left: px(x - 16), top: px(fl - 410), width: px(w + 32), height: '410px', background: '#4A2C1A' });
      const back = el('div', 'abs', stair, { left: px(x), top: px(fl - 394), width: px(w), height: '394px', background: backBg, overflow: 'hidden' });
      const pnl = el('div', 'abs', stair, { left: px(x), top: px(fl - 394), width: px(w), height: '394px', background: glass ? '#25305E' : '#8B5A2B', boxShadow: `inset 0 0 0 9px ${glass ? '#4A2C1A' : '#6E4420'}`, transformOrigin: hinge });
      return { back, pnl };
    };
    const entry = mkDoor(40, FL[0], 210, { glass: true });
    [[70, 70], [150, 120], [190, 50]].forEach(([x, y]) => el('div', 'abs', entry.pnl, { left: px(x), top: px(y), width: '10px', height: '10px', background: '#FFF4C8' }));  // camdan gece
    el('div', 'abs', entry.pnl, { left: '20px', right: '20px', top: '200px', height: '14px', background: '#C9A24A' });
    const nb = mkDoor(830, FL[1], 190, { hinge: '100% 50%', backBg: '#3A2A22' });
    const kwrap = el('div', 'abs', nb.back, { left: 0, top: 0, width: '190px', height: '394px', overflow: 'hidden' });
    const kar = new Mascot(kwrap, { who: 'karamel', w: 300 });
    el('div', 'abs', nb.pnl, { left: '30px', top: '170px', width: '22px', height: '22px', background: GOLD, boxShadow: `0 0 0 4px ${INK}` });
    el('div', 'abs', nb.pnl, { left: '88px', top: '110px', width: '14px', height: '14px', borderRadius: '50%', background: '#1A1410' });  // dürbün
    const home = mkDoor(20, FL[2], 180, { backBg: '#FFD58A' });
    el('div', 'abs', home.back, { inset: 0, background: 'radial-gradient(ellipse at 50% 30%, #FFF0C2, rgba(255,213,138,0) 75%)' });
    el('div', 'abs', home.pnl, { left: '142px', top: '170px', width: '22px', height: '22px', background: GOLD, boxShadow: `0 0 0 4px ${INK}` });
    el('div', 'abs', stair, { left: '815px', top: px(FL[1] - 14), width: '220px', height: '16px', background: '#B5502E', boxShadow: 'inset 0 -5px 0 #7E3A22' });  // paspaslar
    el('div', 'abs', stair, { left: '8px', top: px(FL[2] - 14), width: '204px', height: '16px', background: '#4E6FA8', boxShadow: 'inset 0 -5px 0 #34507E' });
    [[845, FL[1]], [968, FL[1]], [150, FL[2]]].forEach(([x, y], i) => pixEl(stair, SHOE, { o: ['#2A2A2E', '#7A3E2E', '#2A2A2E'][i] }, 11, { left: px(x), top: px(y - 36) }));  // kapı önünde ayakkabılar
    // kat tarihleri (şablonla boyanmış kat numarası gibi), aplikler, otomatik düğmeleri
    [['1 OCAK', 40, FL[0]], ['10 OCAK', 640, FL[1]], ['20 OCAK', 20, FL[2]]].forEach(([t, x, fl]) => { el('div', 'abs it', stair, { left: px(x), top: px(fl - 650), fontSize: '108px', color: '#3F6B52', whiteSpace: 'nowrap', letterSpacing: '.04em' }).textContent = t; });
    const lamps = [[360, FL[0]], [790, FL[1]], [300, FL[2]]].map(([x, fl]) => {
      el('div', 'abs', stair, { left: px(x - 10), top: px(fl - 468), width: '20px', height: '26px', background: '#6E655C' });
      const glow = el('div', 'abs', stair, { left: px(x - 230), top: px(fl - 640), width: '460px', height: '460px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(255,226,150,.55), rgba(255,226,150,0))' });
      const globe = el('div', 'abs', stair, { left: px(x - 32), top: px(fl - 444), width: '64px', height: '64px', borderRadius: '50%', boxShadow: `0 0 0 5px ${INK}` });
      return { glow, globe };
    });
    const SW = [[262, FL[0]], [775, FL[1]], [222, FL[2]]].map(([x, fl]) => {
      el('div', 'abs', stair, { left: px(x), top: px(fl - 300), width: '30px', height: '44px', borderRadius: '5px', background: '#F4F0E6', boxShadow: '0 0 0 4px #B8B0A0' });
      return [x + 15, fl - 278];
    });
    const led = el('div', 'abs', s.root, { width: '12px', height: '12px', borderRadius: '3px', background: '#FF8A2A', zIndex: 10, display: 'none' });  // 20 Ocak katındaki düğmenin ışığı
    // "bu seferlik"ler: basamakta poşet, komşunun paspasında kargo, basamakta kahve
    const items = [[BAG, BAG_C, 10, 100, 100, 530, FL[0] - 350, I1], [BOX, BOX_C, 10, 100, 80, 925, FL[1], I2], [CUP, CUP_C, 14, 84, 70, 480, FL[1] - 350, I3]].map(([rows, cols, cell, w, h, wx, wy, t]) => {
      const e = pixEl(s.root, rows, cols, cell, { left: 0, top: 0, display: 'none', zIndex: 7, transformOrigin: '0 0' });
      const tg = el('div', 'abs it', s.root, { left: 0, top: 0, padding: '0 12px', background: '#FFE27A', border: `4px solid ${INK}`, borderRadius: '6px', fontSize: '40px', lineHeight: '46px', color: INK, whiteSpace: 'nowrap', zIndex: 7, display: 'none', transformOrigin: '0 0' });
      tg.textContent = 'bu seferlik';
      return { e, tg, w, h, wx, wy, t };
    });
    const darkSt = el('div', 'abs', s.root, { inset: 0, background: '#05060E', opacity: 0, zIndex: 9, display: 'none', pointerEvents: 'none' });  // otomatik söndü
    const dimSt = el('div', 'abs', s.root, { inset: 0, background: '#120E1E', opacity: 0, zIndex: 5, display: 'none', pointerEvents: 'none' });  // kart açıkken merdiven kısılır
    const phGlow = el('div', 'abs', s.root, { width: '520px', height: '520px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(191,230,255,.55), rgba(191,230,255,0))', zIndex: 5, display: 'none' });
    const phone = pixEl(s.root, PHONE, PHONE_C, 14, { left: 0, top: 0, display: 'none', zIndex: 8, transformOrigin: '50% 100%' });

    // ════ uygulama: kullanılabilir para kartı (gerçek 1 Ocak ekranı) telefondan büyür; "250"de kırmızı halka ════
    const HS = 960 / 358, CR = [16, 206, 358, 139], HX = 60, HY = 690;
    const CX = HX + (CR[2] * HS) / 2, CY = HY + (CR[3] * HS) / 2;  // kartın ortası
    const heroSh = el('div', 'abs', s.root, { left: px(HX), top: px(HY), width: px(CR[2] * HS), height: px(CR[3] * HS), borderRadius: px(22 * HS), background: '#FFFCF6', boxShadow: '0 34px 80px -24px rgba(0,0,0,.6)', zIndex: 11, display: 'none', transformOrigin: '50% 50%' });
    const hero = el('img', '', s.root, { position: 'absolute', left: px(HX - CR[0] * HS), top: px(HY - CR[1] * HS), width: px(390 * HS), zIndex: 12, display: 'none',
      clipPath: `inset(${CR[1] * HS}px ${(390 - CR[0] - CR[2]) * HS}px ${(844 - CR[1] - CR[3]) * HS}px ${CR[0] * HS}px round ${22 * HS}px)`, transformOrigin: `${CX - (HX - CR[0] * HS)}px ${CY - (HY - CR[1] * HS)}px` });
    hero.src = U + 'ocak.png';
    const RL = HX + (137 - 17 - CR[0]) * HS, RT = HY + (310 - 13 - CR[1]) * HS;
    const ring = el('div', 'abs', s.root, { left: px(RL), top: px(RT), width: px((49 + 34) * HS), height: px((20 + 26) * HS), zIndex: 13, display: 'none', transformOrigin: `${CX - RL}px ${CY - RT}px` });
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
    el('div', 'abs', city, { left: 0, top: 0, width: '58px', height: '1920px', background: 'linear-gradient(90deg, #3A2414, #5A3A22)' });
    el('div', 'abs', city, { left: '1022px', top: 0, width: '58px', height: '1920px', background: 'linear-gradient(90deg, #5A3A22, #3A2414)' });
    el('div', 'abs', city, { left: 0, right: 0, top: '1440px', height: '50px', background: 'linear-gradient(#C08A55, #9A6A3E)' });
    el('div', 'abs', city, { left: 0, right: 0, top: '1490px', height: '440px', background: 'linear-gradient(#6B4428, #3E2616)' });
    el('div', 'abs', city, { left: 0, right: 0, top: '1440px', height: '480px', background: 'radial-gradient(ellipse 60% 40% at 50% 0, rgba(255,190,120,.3), rgba(255,190,120,0))' });

    // ════ Fıstık, cüzdan, paralar, güve, ter (sahneler arası ortak) ════
    const fs = new Mascot(s.root, { who: 'fistik', w: 520, outfit: 'winter' });
    fs.root.style.zIndex = 6;
    const sillShadow = el('div', 'abs', s.root, { width: '300px', height: '40px', borderRadius: '50%', background: 'rgba(20,10,4,.45)', filter: 'blur(7px)', zIndex: 5, display: 'none' });
    const walletC = pixEl(s.root, WALLET_C, WALLET_COL, 30, { left: 0, top: 0, display: 'none', zIndex: 10, transformOrigin: '50% 100%' });  // 270 × 210
    const walletO = pixEl(s.root, WALLET_O, WALLET_COL, 30, { left: 0, top: 0, display: 'none', zIndex: 10, transformOrigin: '50% 100%' });
    const coins = [0, 1, 2].map(() => pixEl(s.root, TLCOIN, TLCOIN_C, 12, { left: 0, top: 0, display: 'none', zIndex: 10, transformOrigin: '0 0' }));
    const moth = [MOTH_A, MOTH_B].map((m) => pixEl(s.root, m, MOTH_C, 18, { left: 0, top: 0, display: 'none', zIndex: 10, transformOrigin: '0 0' }));
    const sweats = [0, 1].map(() => pixEl(s.root, SWEAT, SWEAT_C, 11, { left: 0, top: 0, display: 'none', zIndex: 8 }));

    // ════ katmanlar üstü: TASLAK etiketi, karartma, takip kartı ════
    const tag = el('div', 'abs', s.root, { left: '36px', top: '44px', padding: '10px 24px', borderRadius: '26px', background: 'rgba(0,0,0,.62)', color: '#FFFFFF', fontSize: '31px', fontWeight: 700, zIndex: 40, display: 'none', whiteSpace: 'nowrap' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,14,30,.5)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#120C10', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    const WX = 640;  // kapı önünde Fıstık'ın yatay konumu
    const putWallet = (cx, bottom, sc = 1, open = false, op = 1) => {
      [walletC, walletO].forEach((w, i) => {
        const on = op > 0 && (i === 1) === open;
        show(w, on);
        if (!on) return;
        w.style.left = px(cx - 135); w.style.top = px(bottom - 210);
        w.style.transform = `scale(${sc})`; w.style.opacity = op;
      });
    };
    // merdivende Fıstık'ın dünya konumu, sanal zamana göre (geri sarma ve hızlı tırmanış aynı yolu kullanır)
    const climb = (vt) => {
      if (vt < TF1) return { x: lerp(225, FLT[0].x0, clamp((vt - D1) / (TF1 - D1))), y: FL[0], dir: 1, u: 0, walk: vt > D1 };
      if (vt < TL2) { const u = (vt - TF1) / (TL2 - TF1); return { x: lerp(FLT[0].x0, FLT[0].x1, u), y: lerp(FL[0], FL[1], u), dir: 1, u, walk: true }; }
      if (vt < TF2) return { x: FLT[0].x1, y: FL[1], dir: 1, u: 0, walk: false };
      if (vt < D20) { const u = (vt - TF2) / (D20 - TF2); return { x: lerp(FLT[1].x0, FLT[1].x1, u), y: lerp(FL[1], FL[2], u), dir: -1, u, walk: true }; }
      return { x: lerp(FLT[1].x1, 170, clamp((vt - D20) / 0.3)), y: FL[2], dir: -1, u: 0, walk: false };
    };

    s.update = (lt) => {
      [pixSeeds, spark].forEach((b) => b.update(lt));  // parçacıklar her karede güncellensin
      fwPix.forEach((b) => b.update(lt));
      const inR1 = lt < C2, inR2 = lt >= C2 && lt < PX, inDoor = lt >= PX && lt < D1 + 0.3, inStair = lt >= D1 && lt < CITY + 0.4, inCity = lt >= CITY;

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

      // ── piksel apartman girişi: nar kırılır, paralar cüzdana, kapı açılır ──
      show(door, inDoor);
      if (inDoor) {
        bulbs.forEach((b, i) => (b.style.opacity = Math.floor(lt * 3 + i) % 2 ? 1 : 0.35));
        dpanel.style.transform = `scaleX(${1 - 0.88 * E.inOut(prog(lt, IN, 0.28))})`;
      }
      const throwK = prog(lt, SMASH - 0.24, 0.24);
      show(narPix, lt >= PX && lt < SMASH);
      if (lt >= PX && lt < SMASH) {
        const lift = Math.sin(lt * 6) * 6;
        narPix.style.transform = `translate(${lerp(570, 310, E.inOut(throwK))}px,${lerp(1030 + lift, 1500, throwK ** 1.6) - 140 * Math.sin(Math.PI * throwK)}px) rotate(${-200 * throwK}deg)`;
      }
      coinsIn.forEach((c, i) => {
        const k = prog(lt, BER + i * 0.045, 0.3);
        show(c, k > 0 && k < 1 && lt < D1);
        if (!(k > 0 && k < 1)) return;
        const tx = WX + 120 - 36 + (i % 3 - 1) * 26, ty = 1690 - 150;
        c.style.transform = `translate(${lerp(350 + i * 12, tx, E.inOut(k))}px,${lerp(1560, ty, k) - 240 * Math.sin(Math.PI * k)}px)`;
      });

      // ── merdiven: sanal zaman (geri sarma ve hızlı tırmanış), kamera Fıstık'ı izler ──
      let vt = Math.min(lt, D20 + 0.3);
      if (lt >= PLAN && lt < TEL) vt = lerp(D20 + 0.3, TF1, E.inOut(prog(lt, PLAN + 0.05, 0.5)));
      else if (lt >= TEL && lt < RUN) vt = TF1;
      else if (lt >= RUN) vt = lerp(TF1, D20 + 0.3, E.inOut(prog(lt, RUN + 0.05, HOME - RUN - 0.1)));
      const noBuy = lt >= PLAN + 0.55;  // planla çıkarken "bu seferlik" yok
      const P = climb(vt);
      const bob = P.walk ? Math.abs(Math.sin(P.u * NST * Math.PI)) * 14 : 0;
      const camX = clamp(P.x - 540 / Z, 0, 1080 - 1080 / Z), camY = P.y - FEET / Z;
      const toS = (x, y) => [Z * (x - camX), Z * (y - camY)];  // merdiven dünyasından ekrana
      const [sx0, sFeet] = toS(P.x, P.y), sy0 = sFeet - Z * bob;  // Fıstık'ın ekran konumu (ayaklar)
      show(stair, inStair);
      if (inStair) {
        stair.style.transform = `scale(${Z}) translate(${-camX}px,${-camY}px)`;
        stair.style.opacity = E.inOut(prog(lt, D1, 0.25));
        const lightsOn = !(lt >= BOS && lt < PLAN);
        lamps.forEach(({ glow, globe }) => { glow.style.opacity = lightsOn ? 1 : 0; globe.style.background = lightsOn ? '#FFF3C4' : '#7E7A72'; });
        // komşunun kapısı: Karamel kargoyu uzatır
        const ko = E.inOut(prog(lt, TL2 - 0.3, 0.2)) * (1 - E.inOut(prog(lt, I2 + 0.45, 0.2)));
        nb.pnl.style.transform = `scaleX(${1 - 0.75 * ko})`;
        const kin = E.out(prog(lt, TL2 - 0.22, 0.25)) * (1 - E.inOut(prog(lt, I2 + 0.3, 0.2)));
        kar.set(lt >= I2 ? 'happy' : 'curious', lt >= I2 && lt < I2 + 0.35 ? (Math.floor(lt / 0.12) % 2 ? 'wave' : 'wave2') : null, blink(lt, 0.4));
        kar.put(lerp(320, 95, kin), 394, { flip: true });
        // eve dönüş: Fıstık'ın kapısı açılır, sıcak ışık
        home.pnl.style.transform = `scaleX(${1 - 0.88 * E.inOut(prog(lt, HOME, 0.2))})`;
      }
      // otomatik söndü: karanlık; düğmenin turuncu ışığı yanar. "Narı kır"da ışık tık diye yanar (kısa titreme)
      const darkK = lt >= BOS && lt < PLAN ? 0.84 : lt >= PLAN && lt < PLAN + 0.12 ? (Math.floor((lt - PLAN) / 0.04) % 2 ? 0 : 0.5) : 0;
      show(darkSt, inStair && darkK > 0);
      darkSt.style.opacity = darkK;
      const [lx, ly] = toS(...SW[2]);
      show(led, inStair && ly > 0 && ly < 1920);
      led.style.left = px(lx - 6); led.style.top = px(ly - 6); led.style.transform = `scale(${Z})`;
      led.style.boxShadow = `0 0 ${darkK > 0 ? 26 : 8}px ${darkK > 0 ? 10 : 2}px rgba(255,138,42,${darkK > 0 ? 0.8 : 0.5})`;
      // "bu seferlik"ler: basamakta durur, Fıstık geçerken başına zıplar (geri sarmada yerine döner)
      let stackY = sy0 - 430;  // Fıstık'ın başının üstü
      items.forEach((it, k) => {
        const q = noBuy ? 0 : E.inOut(clamp((vt - it.t) / 0.25));
        const on = inStair && lt < CITY;
        const tagOn = on && !noBuy && lt < PLAN && vt > it.t - 0.75 && q < 0.5;  // etiket yalnız Fıstık yaklaşırken
        show(it.e, on); show(it.tg, tagOn);
        if (!on) return;
        const [spotX, spotY] = toS(it.wx - it.w / 2, it.wy - it.h);
        const wob = Math.sin(lt * 9 + k) * (3 + 3 * k) * (P.walk ? 1 : 0.3);
        const stX = sx0 - (it.w * Z) / 2 + wob, stY = stackY - it.h * Z;
        it.e.style.transform = `translate(${lerp(spotX, stX, q)}px,${lerp(spotY, stY, q) - 150 * Math.sin(Math.PI * q)}px) rotate(${q * wob * 0.6}deg) scale(${Z})`;
        if (q > 0.5) stackY -= (it.h - 6) * Z;
        if (tagOn) it.tg.style.transform = `translate(${spotX + (it.w * Z) / 2 - 125 * Z}px,${spotY - 76 * Z}px) rotate(${k % 2 ? 4 : -4}deg) scale(${Z})`;
      });

      // ── telefon ve kart: 1 Ocak katında telefon parlar, kart telefondan büyür; koşmadan önce telefona geri döner ──
      const telOn = inStair && lt >= TEL && lt < RUN + 0.1;
      const phX = sx0 + 70 * Z, phY = sy0 - 205 * Z;
      show(phone, telOn); show(phGlow, telOn);
      if (telOn) {
        const pk = E.back(prog(lt, TEL, 0.25)) * (1 - E.inOut(prog(lt, RUN, 0.1)));
        phone.style.transform = `translate(${phX - 42}px,${phY - 84}px) scale(${pk * Z})`;
        phGlow.style.left = px(phX - 260); phGlow.style.top = px(phY - 300);
        phGlow.style.opacity = pk * (0.8 + 0.2 * Math.sin(lt * 9));
      }
      const dimK = 0.5 * E.inOut(prog(lt, HERO - 0.1, 0.3)) * (1 - E.inOut(prog(lt, RUN - 0.15, 0.2)));
      show(dimSt, inStair && dimK > 0);
      dimSt.style.opacity = dimK;
      const hq = E.out(prog(lt, HERO, 0.45)) * (1 - E.inOut(prog(lt, RUN - 0.2, 0.22)));
      const hon = inStair && lt >= HERO && hq > 0.001;
      [hero, heroSh, ring].forEach((e) => show(e, hon));
      if (hon) {
        const tx = (1 - hq) * (phX - CX), ty = (1 - hq) * (phY - 40 - CY);
        [hero, heroSh, ring].forEach((e) => { e.style.transform = `translate(${tx}px,${ty}px) scale(${lerp(0.08, 1, hq)})`; e.style.opacity = clamp(hq * 3); });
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

      // ── TASLAK etiketi (yalnız klip yoksa) ──
      const tg = inR1 && !vids.k1 ? 'TASLAK · Higgsfield klip 1: nar düşer, patlar' : inR2 && !vids.k2 ? 'TASLAK · Higgsfield klip 2: tane kameraya' : inCity && !vids.k3 ? 'TASLAK · Higgsfield klip 3: şehir, pervaz' : '';
      show(tag, !!tg && lt < FOLLOW);
      tag.textContent = tg;

      // ── Fıstık ──
      show(fs.root, lt >= PX);
      let fx = WX, fb = 1690, fsc = 1;
      if (lt >= PX) {
        let mood = 'happy', paws = null, eyes = blink(lt), flip = false;
        if (lt < SMASH - 0.24) { paws = 'up'; eyes = 'mood'; }
        else if (lt < IN) { const h = hop(lt - SMASH, 0.5, lt < SMASH + 0.5 ? 50 : 0); mood = lt < BER ? 'celebrate' : 'happy'; paws = lt < BER ? 'wave' : null; eyes = 'happy'; fb -= h.y; }
        else if (lt < D1) { const k = E.inOut(prog(lt, IN, D1 - IN)); fx = lerp(WX, 300, k); fb = 1690 - hop(lt - IN, 0.16, 16).y; fsc = lerp(1, 0.85, k); flip = true; }  // kapıya yürür
        else if (lt < CITY) {
          fx = sx0; fb = sy0; fsc = 0.7 * Z; flip = P.dir < 0;
          const near = (t) => !noBuy && Math.abs(vt - t) < 0.22;
          if (lt < PLAN) {
            if (vt < TF1) { mood = 'happy'; eyes = 'mood'; }
            else if (vt < TF2) { mood = 'happy'; paws = near(I1) || near(I2) ? 'up' : null; eyes = blink(lt); }
            else if (vt < D20) { mood = 'curious'; paws = near(I3) ? 'up' : null; eyes = 'mood'; }
            else if (lt < BOS) { mood = 'thoughtful'; eyes = 'half'; fb -= Math.abs(Math.sin(lt * 7)) * 5; }  // nefes nefese
            else { mood = 'thoughtful'; eyes = 'wide'; fx += Math.sin(lt * 80) * 3; }
          } else if (lt < TEL) { mood = 'curious'; eyes = 'wide'; }
          else if (lt < RUN) {
            const cheer = lt >= D250 && lt < D250 + 0.7;
            mood = cheer ? 'celebrate' : 'happy'; eyes = cheer ? 'happy' : blink(lt, 0.2);
            if (cheer) { paws = Math.floor(lt / 0.18) % 2 ? 'wave' : 'wave2'; fb -= hop(lt - D250, 0.7, 34).y; }
          } else { mood = 'happy'; eyes = 'mood'; paws = lt >= HOME ? 'wave' : null; }
        } else {  // pencere pervazına zıplar, havai fişekleri izler
          const k = E.inOut(prog(lt, CITY, 0.5));
          const [sb, ss] = vids.k3 ? [1520, 0.75] : [1452, 0.8];  // gerçek klipte pervazın ortası daha aşağıda
          fx = lerp(Z * 170, 540, k); fb = lerp(FEET, sb, k) - 150 * Math.sin(Math.PI * k); fsc = lerp(0.7 * Z, ss, k);
          mood = 'happy'; eyes = lt < CITY + 0.6 ? 'happy' : blink(lt, 0.3);
        }
        fs.set(mood, paws, eyes);
        fs.put(fx, fb, { sx: fsc, sy: fsc, flip });
        const onSill = !!vids.k3 && lt >= CITY + 0.35;
        show(sillShadow, onSill);
        if (onSill) { sillShadow.style.left = px(fx - 150); sillShadow.style.top = px(fb - 26); sillShadow.style.opacity = E.inOut(prog(lt, CITY + 0.35, 0.2)); }
      }

      // ── cüzdan Fıstık'ın yanında: kapıda dolar; her "bu seferlik"te bir para uçar; 20'sinde söner, açılır, bomboş ──
      const walOn = lt >= BER - 0.1 && lt < CITY;
      if (walOn) {
        const inSt = lt >= D1;
        const dir = inSt && P.dir < 0 ? -1 : 1;
        const sc = inSt ? 0.5 * Z : 0.6 * fsc;
        const wx = fx + dir * (inSt ? 110 * Z : 125), wb = fb - (inSt ? 40 * Z : 60);
        const spent = items.filter((it) => !noBuy && vt >= it.t).length;
        const pop = prog(lt, BER - 0.1, 0.25) < 1 ? E.back(prog(lt, BER - 0.1, 0.25)) : 1 + 0.07 * Math.sin(Math.PI * prog(lt, BER + 0.35, 0.25));
        const open = lt >= BOS && lt < PLAN;
        putWallet(wx, wb, sc * pop * (1 - 0.06 * spent), open, 1);
        coins.forEach((c, k) => {
          const it = items[k];
          const q2 = noBuy ? 0 : clamp((vt - it.t) / 0.3);
          const on = inSt && q2 < 1 && !open;
          show(c, on);
          if (!on) return;
          const bx = wx - 36 * Z + (k - 1) * 32 * Z, by = wb - 210 * sc - 70 * Z - (k === 1 ? 18 * Z : 0) - Math.abs(Math.sin((lt + k * 0.3) * 6)) * 10;
          const [tx, ty] = toS(it.wx - 36, it.wy - it.h - 40);
          c.style.transform = `translate(${lerp(bx, tx, E.inOut(q2))}px,${lerp(by, ty, q2) - 140 * Math.sin(Math.PI * q2)}px) scale(${Z})`;
        });
        // güve: bomboş cüzdandan karanlığa uçar
        const mk = prog(lt, BOS + 0.05, 0.95);
        moth.forEach((m, i) => {
          const mo = mk > 0 && mk < 1 && Math.floor(lt / 0.07) % 2 === i;
          show(m, mo);
          if (mo) m.style.transform = `translate(${wx - 60 + 220 * mk + Math.sin(mk * 18) * 34}px,${wb - 150 - 420 * mk}px) scale(${Z})`;
        });
        sweats.forEach((e, i) => {
          const ph = ((lt + i * 0.35) % 0.7) / 0.7;
          const so = inSt && lt < PLAN && vt >= TF2 + 0.2;
          show(e, so);
          if (so) { e.style.transform = `translate(${fx + [-150, 120][i] * Z}px,${fb - 300 * Z + ph * 100}px) scale(${Z})`; e.style.opacity = 1 - ph; }
        });
      } else { putWallet(0, 0, 1, false, 0); [...coins, ...moth, ...sweats].forEach((e) => show(e, false)); }

      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
