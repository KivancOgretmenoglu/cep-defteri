/* Lansman reklamı (lansman, ~20,2 sn): Cep Defteri Play Store'da. Gerçek uygulama ekranları (assets/ui-lansman,
 * tools/capture-lansman.mjs; 8 Aralık 2026, örnek veri) telefonda; piksel maskotlar her sahnede bir şey yapar.
 * Kullanıcı geri bildirimiyle (1 Aralık 2026) ikinci sürüm: tek soru (sonda), ortada bekleme yok, kesintisiz müzik.
 * Akış: kanca "Bugün 250 TL harcayabilirsin" (kullanılabilir para kartı büyük ve tek başına, Fıstık ritimle zıplar,
 * "250"de kırmızı kalem halkası) → "Bunu sana kedin söylüyor": kart küçülüp telefondaki yerine iner, Fıstık dönerek
 * telefona atlar ve uygulamadaki maskotun yerine oturur → satırlar: düşülen tutarlar çip olup kenardan uzanan Bilge
 * (ödemeler), Ceviz (yatırım ve birikim) ve Karamel'e (borç) uçar; kalan yeşil, günlük pay yeniden çizilir → 3 dokunuşta
 * kayıt (1·2·3 rozetleri, bildirim, −85 TL) → "Hesap yok, reklam yok" damgaları, göz simgesi: bakiyeler gizlenir, gece
 * olur, gizli ajan Fıstık telefondan fırlar → altı maskot ekrandan koşarak geçer; geçtikçe arka plan ve telefon onun
 * rengine boyanır → kapanış sorusu "Sen hangisisin?" (altı maskot sırayla zıplar) → ortak takip kartı (link hapıyla).
 * Ses audio.py'deki cue_lansman; olay anları reels.json'da (voice.py place'in ölçtüğü kelime anları). */
function defineLansman() {
  const U = 'assets/ui-lansman/';
  const INK = '#2A1E1A', ACC = '#AE4716', GOLD = '#FFD25A', RED = '#E04A3A';
  // telefon: dış genişlik 640, ekran 608 × 1316 (390 × 844 css, ölçek S); dünya = kamera kabının koordinatı
  const PW = 640, PAD = 16, SW = PW - 2 * PAD, S = SW / 390, SH = 844 * S, PX0 = 220, PY0 = 660;
  const wx = (cx) => PX0 + PAD + cx * S, wy = (cy) => PY0 + PAD + cy * S;
  // capture-lansman.mjs ile ölçülen css kutuları (390 × 844 görünüm)
  const R = {
    d250: [137, 310, 49, 20], avatar: [16, 104, 96, 90], avSvg: [18, 106, 92, 86], eye: [284, 21, 44, 44],
    fab: [166, 772, 58, 58], amountIn: [20, 216, 319, 50], cat: [18, 523, 84, 86], save: [18, 786, 354, 46], toast: [45, 708, 300, 54], sheetTop: 51,
  };
  const WHO = ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk'];
  const PARADE = ['bilge', 'ceviz', 'diken', 'karamel', 'pamuk', 'fistik'];  // son koşan Fıstık: kapanış zemini onun rengi
  const TRAIT = { fistik: 'şakacı', bilge: 'meraklı', ceviz: 'tutumlu', diken: 'sakin', karamel: 'neşeli', pamuk: 'şefkatli' };
  const pal = (w) => SP.__meta.pal[w];
  const BEAT = 0.5;  // müzik 120 BPM

  SCENES.lansman = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const D250 = ev('d250', 0.63), REV = ev('rev', 2.25), KEDIN = ev('kedin', 2.9), EXP = ev('exp', 3.95);
    const PAY = ev('pay', 4.44), SAV = ev('sav', 5.18), DEBT = ev('debt', 5.85), DUS = ev('dus', 6.16), GUN = ev('gun', 7.08);
    const REC = ev('rec', 7.72), FAB = ev('fab', 7.85), T1 = ev('t1', 8.63), T2 = ev('t2', 8.95), T3 = ev('t3', 9.3);
    const PRIV = ev('priv', 9.85), ST1 = ev('st1', 10.2), ST2 = ev('st2', 10.94), EYE = ev('eye', 11.34), TEL = ev('tel', 11.74);
    const PAR = ev('par', 12.7), CLO = ev('clo', 14.5), FOLLOW = ev('follow', 16.75), TAPF = ev('tapf', 19.2), DIM = ev('dim', 19.68);
    const SAVED = T3 + 0.13, LEAP = KEDIN - 0.05, LAND = KEDIN + 0.32;

    const s = scene(t0, '#F6EEE6', o.wipe || [540, 1100], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';  // döngüde eski sahnenin z-index'li katmanları yeni sahnenin üstüne taşmasın

    // ── zemin: sıcak degrade, geçitte maskot renkleri soldan sağa boyar, akan noktalar, gizli modda gece ──
    el('div', 'abs', s.root, { inset: 0, background: 'linear-gradient(#FBE3D2, #F6EEE6 62%)' });
    const wipes = PARADE.map((w) => el('div', 'abs', s.root, { inset: 0, background: `linear-gradient(${pal(w).soft}, ${pal(w).paper} 75%)`, clipPath: 'inset(0 100% 0 0)' }));
    const pat = pattern(s.root, 'rgba(174,71,22,.10)');
    const night = el('div', 'abs', s.root, { inset: 0, background: 'radial-gradient(ellipse 62% 44% at 50% 56%, #3B4372 0%, #1E2340 62%, #131729 100%)', opacity: 0 });

    // ── kamera kabı, telefon ve gerçek ekranlar ──
    const cam = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '0 0', zIndex: 4 });
    const phone = el('div', 'phone', cam, { left: px(PX0), top: px(PY0), width: px(PW), height: px(SH + 2 * PAD), borderRadius: '96px' });
    const scr = el('div', 'screen', phone);
    const img = (src, parent = scr) => { const i = el('img', '', parent); i.src = U + src; i.style.opacity = 0; return i; };
    const base = { ozet: img('ozet.png'), kayit: img('ozet-kayit.png'), gizli: img('gizli.png') };
    WHO.forEach((w) => (base[w] = img(`tema-${w}.png`)));
    const showBase = (k) => Object.entries(base).forEach(([n, e]) => (e.style.opacity = n === k ? 1 : 0));
    // uygulamadaki maskotun yeri: zemin rengi yama (Fıstık atlayınca kalkar, ajan fırlayınca yine örter)
    const patch = el('div', 'abs', scr, { left: px(14 * S), top: px(102 * S), width: px(100 * S), height: px(94 * S), background: '#F6EEE6' });
    const avCopy = (src) => {  // avatar bölgesinin büyütülen kopyası (aslını tamamen örter)
      const [x, y, w, h] = R.avatar.map((v) => v * S);
      const e = img(src);
      Object.assign(e.style, { clipPath: `inset(${y}px ${SW - x - w}px ${SH - y - h}px ${x}px)`, transformOrigin: `${x + w / 2}px ${y + h}px` });
      return e;
    };
    const av1 = avCopy('ozet.png'), av2 = avCopy('ozet-kayit.png');
    const toast = img('ozet-kayit.png');
    { const [x, y, w, h] = R.toast.map((v) => v * S); Object.assign(toast.style, { clipPath: `inset(${y}px ${SW - x - w}px ${SH - y - h}px ${x}px)`, transformOrigin: `${x + w / 2}px ${y + h / 2}px` }); }
    const dimL = el('div', 'abs', scr, { inset: 0, background: 'rgba(32,22,16,.34)', opacity: 0 });
    const sheet = el('div', 'abs', scr, { left: 0, top: 0, width: '100%', height: '100%', clipPath: `inset(${R.sheetTop * S}px 0 0 0)` });
    const sh = { a0: img('add-0.png', sheet), a8: img('add-8.png', sheet), a85: img('add-85.png', sheet), cat: img('add-cat.png', sheet) };
    const showSheet = (k) => Object.entries(sh).forEach(([n, e]) => (e.style.opacity = n === k ? 1 : 0));
    // satırlarda odak: kartın üstü ve altı soluklaşır
    const maskT = el('div', 'abs', scr, { left: 0, right: 0, top: 0, height: px(204 * S), background: 'linear-gradient(rgba(246,238,230,.94) 82%, rgba(246,238,230,0))', opacity: 0 });
    const maskB = el('div', 'abs', scr, { left: 0, right: 0, top: px(596 * S), bottom: 0, background: 'linear-gradient(rgba(246,238,230,0), rgba(246,238,230,.94) 14%)', opacity: 0 });

    // ── dünya katmanında işaretler (kamerayla büyür) ──
    const mk = el('div', 'abs', cam, { left: 0, top: 0, width: '1080px', height: '1920px', pointerEvents: 'none' });
    const RING = (w) => `<svg width="100%" height="100%" viewBox="0 0 130 72" preserveAspectRatio="none" style="overflow:visible"><path d="M8 40 C 6 12, 60 4, 104 10 C 132 16, 128 58, 92 64 C 52 70, 8 64, 12 34 C 14 24, 30 14, 48 12" fill="none" stroke="${RED}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    const [dx, dy, dw, dh] = R.d250;
    const ring250 = el('div', 'abs', mk, { left: px(wx(dx - 17)), top: px(wy(dy - 13)), width: px((dw + 34) * S), height: px((dh + 26) * S), opacity: 0 });
    ring250.innerHTML = RING(6);
    const ringPath = ring250.querySelector('path');
    const bar = (cy, h = 28, col = 'rgba(255,207,74,.55)') => el('div', 'abs', mk, { left: px(wx(27)), top: px(wy(cy - 3)), width: px(336 * S), height: px(h * S), background: col, mixBlendMode: 'multiply', borderRadius: '8px', transformOrigin: '0 50%', transform: 'scaleX(0)' });
    const marks = [[PAY, bar(387)], [SAV, bar(415)], [SAV + 0.15, bar(442)], [DEBT, bar(470)], [DUS, bar(502, 30, 'rgba(120,200,140,.6)')], [GUN, bar(310, 26)]];
    const avSpark = new Burst(mk, { n: 18, t0: LAND, ox: wx(64), oy: wy(140), colors: [GOLD, '#FF9A3C', '#FFFFFF'], speed: 520, grav: 800, life: 0.8, size: [10, 20], upBias: 0.5 });
    const yeni = el('div', 'abs it', mk, { left: px(wx(250)), top: px(wy(24)), padding: '6px 22px 12px', background: RED, color: '#FFFFFF', fontSize: '64px', borderRadius: '14px', border: `5px solid ${INK}`, boxShadow: `5px 6px 0 ${INK}`, transformOrigin: '50% 50%', whiteSpace: 'nowrap', opacity: 0 });
    yeni.textContent = 'YENİ ÇIKTI';
    const taps = [[FAB, R.fab], [T1, R.amountIn], [T2, R.cat], [T3, R.save], [EYE, R.eye]].map(([t, r]) => ({ t, x: wx(r[0] + r[2] / 2), y: wy(r[1] + r[3] / 2), e: el('div', 'tap', mk, { width: '150px', height: '150px' }) }));
    const badge = (n, x, y) => {
      const e = el('div', 'abs it', mk, { left: px(x - 50), top: px(y - 50), width: '100px', height: '100px', borderRadius: '50%', background: ACC, color: '#FFFFFF', border: `6px solid ${INK}`, boxShadow: `4px 5px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '86px', opacity: 0 });
      e.textContent = n;
      return e;
    };
    const badges = [[T1, badge('1', wx(250), wy(241))], [T2, badge('2', wx(112), wy(522))], [T3, badge('3', wx(352), wy(780))]];
    const minus = el('div', 'abs it', mk, { left: px(wx(214)), top: px(wy(256)), fontSize: '74px', color: RED, textShadow: '3px 3px 0 #FFFFFF', opacity: 0 });
    minus.textContent = '−85 TL';
    const saveSpark = new Burst(mk, { n: 16, t0: SAVED + 0.25, ox: wx(64), oy: wy(140), colors: ['#FF7FA0', GOLD, '#FFFFFF'], speed: 480, grav: 700, life: 0.8, size: [10, 18], upBias: 0.6 });

    // ── ekran katmanı ──
    // kanca kartı: kullanılabilir paranın üst kısmı büyük; "Bunu sana"da küçülüp telefondaki yerine iner (aynı görüntü)
    const HS = 960 / 358, HX = 60, HY = 720, CARD = [16, 206, 358, 139];
    const heroSh = el('div', 'abs', s.root, { background: '#FFFCF6', boxShadow: '0 34px 80px -24px rgba(60,25,5,.5)', zIndex: 5 });
    const hero = el('img', '', s.root, { position: 'absolute', zIndex: 6, display: 'block' });
    hero.src = U + 'ozet.png';
    const heroRing = el('div', 'abs', s.root, { zIndex: 7 });
    heroRing.innerHTML = RING(10);
    const heroPath = heroRing.querySelector('path');
    const heroSpark = new Burst(s.root, { n: 20, t0: D250 + 0.3, ox: 470, oy: 1000, colors: [GOLD, RED, '#FFFFFF'], speed: 640, grav: 900, life: 0.9, size: [12, 22], upBias: 0.6 });
    heroSpark.ps.forEach((p) => (p.e.style.zIndex = 7));

    // büyük Fıstık (kanca ve telefona atlayış), gizli ajan Fıstık, kenardan uzanan yakalayıcılar
    const fs = new Mascot(s.root, { who: 'fistik', w: 360 });
    fs.root.style.zIndex = 8;
    const spy = new Mascot(s.root, { who: 'fistik', w: 380, outfit: 'spy' });
    spy.root.style.zIndex = 8;
    const puff = Array.from({ length: 9 }, (_, i) => el('div', 'abs', s.root, { width: px(90 + (i % 3) * 36), height: px(90 + (i % 3) * 36), borderRadius: '50%', background: 'rgba(230,226,240,.92)', zIndex: 9, display: 'none' }));
    const CATCH = [  // [olay, kim, taraf, çipler]
      [PAY, 'bilge', 1, [[387, '−825 TL']]],
      [SAV, 'ceviz', -1, [[415, '−1.000 TL'], [442, '−1.000 TL']]],
      [DEBT, 'karamel', 1, [[470, '−180 TL']]],
    ].map(([t, who, side, chips]) => {
      const m = new Mascot(s.root, { who, w: 270 });
      m.root.style.zIndex = 9;
      const cs = chips.map(([row, txt], j) => {
        const e = el('div', 'abs it', s.root, { padding: '0 16px 6px', background: RED, color: '#FFFFFF', fontSize: '58px', borderRadius: '12px', border: `5px solid ${INK}`, boxShadow: `4px 5px 0 ${INK}`, whiteSpace: 'nowrap', zIndex: 10, display: 'none', transformOrigin: '50% 50%' });
        e.textContent = txt;
        return { e, row, t: t + j * 0.15 };
      });
      const spark = new Burst(s.root, { n: 12, t0: t + 0.42 + (chips.length - 1) * 0.15, ox: side > 0 ? 960 : 120, oy: 1640, colors: [GOLD, '#FFFFFF', '#9BE07A'], speed: 420, grav: 700, life: 0.7, size: [10, 18], upBias: 0.6 });
      spark.ps.forEach((p) => (p.e.style.zIndex = 10));
      return { t, who, side, m, cs, spark, x: side > 0 ? 960 : 120 };
    });
    // damgalar
    const stamp = (txt, cx, cy, rot) => {
      const e = el('div', 'abs it', s.root, { left: px(cx - 300), top: px(cy - 80), width: '600px', textAlign: 'center', fontSize: '124px', lineHeight: '140px', color: RED, border: `12px solid ${RED}`, borderRadius: '22px', background: 'rgba(255,252,246,.9)', boxShadow: '0 16px 40px rgba(60,25,5,.3)', letterSpacing: '.04em', zIndex: 18, display: 'none', transformOrigin: '50% 50%' });
      e.textContent = txt;
      return { e, rot };
    };
    const stamps = [[ST1, stamp('HESAP YOK', 540, 1010, -7)], [ST2, stamp('REKLAM YOK', 540, 1260, 5)]];
    // geçit: altı maskot koşar; arkalarında hız çizgileri
    const runners = PARADE.map((w, i) => {
      const m = new Mascot(s.root, { who: w, w: 300 });
      m.root.style.zIndex = 11;
      const lines = [0, 1, 2].map(() => el('div', 'abs', s.root, { height: '12px', borderRadius: '6px', background: '#FFFFFF', opacity: 0, zIndex: 10 }));
      return { w, m, lines, t: PAR + i * 0.25 };
    });
    // kapanış: altı maskot iki sırada, adları ve tek kelimelik kişilikleri
    const XS = [200, 540, 880], BOT = [1085, 1475];
    const line = WHO.map((w, i) => {
      const x = XS[i % 3], b = BOT[Math.floor(i / 3)];
      const m = new Mascot(s.root, { who: w, w: 300 });
      m.root.style.zIndex = 10;
      const lab = el('div', 'abs', s.root, { left: px(x - 120), top: px(b + 4), width: '240px', textAlign: 'center', background: '#FFFFFF', borderRadius: '22px', padding: '4px 0 8px', boxShadow: '0 8px 20px rgba(60,25,5,.16)', zIndex: 10, opacity: 0 });
      lab.innerHTML = `<div style="font-size:42px;font-weight:800;color:${INK};line-height:1.15">${SP.__meta.names[w]}</div><div style="font-size:30px;font-weight:700;color:#7A6A5E;line-height:1.1">${TRAIT[w]}</div>`;
      return { w, m, lab, x, b, i };
    });
    const conf = new Burst(s.root, { n: 34, t0: CLO + 0.05, ox: 540, oy: 760, colors: [RED, GOLD, '#4351A3', '#56661B', '#1F5F96', '#E979A8', '#FFFFFF'], speed: 1000, grav: 1500, life: 1.6, size: [14, 26], upBias: 0.6 });
    conf.ps.forEach((p) => (p.e.style.zIndex = 12));

    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(42,30,26,.5)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#1A120E', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    // ── kamera planları: z yakınlık; (fx, fy) dünya noktası ekranda (540, cy)'ye gelir ──
    const SHOT = {
      base: { z: 1, fx: 540, fy: 1100, cy: 1100 },
      rows: { z: 1.5, fx: 540, fy: wy(445), cy: 1230 },
      day: { z: 1.75, fx: 540, fy: wy(321), cy: 950 },
      rec: { z: 0.85, fx: 540, fy: 1100, cy: 789 },
      spy: { z: 1.06, fx: 540, fy: 1080, cy: 1080 },
    };
    const mix = (a, b, k) => ({ z: lerp(a.z, b.z, k), fx: lerp(a.fx, b.fx, k), fy: lerp(a.fy, b.fy, k), cy: lerp(a.cy, b.cy, k) });
    const camAt = (lt) => {
      const seq = [[EXP - 0.05, SHOT.rows, 0.4], [GUN - 0.12, SHOT.day, 0.35], [REC - 0.1, SHOT.rec, 0.35], [PRIV - 0.05, SHOT.base, 0.35], [EYE, SHOT.spy, 0.5], [PAR - 0.05, SHOT.base, 0.35]];
      let c = { ...SHOT.base };
      seq.forEach(([t, sh, d]) => (c = mix(c, sh, E.inOut(prog(lt, t, d)))));
      return c;
    };
    const toScreen = (c, x, y) => [540 + (x - c.fx) * c.z, c.cy + (y - c.fy) * c.z];
    const punch = (lt, t, a = 0.05) => { const q = prog(lt, t, 0.22); return q > 0 && q < 1 ? a * Math.sin(Math.PI * q) : 0; };
    const shakeAt = (lt, t) => { const k = lt - t; return k < 0 || k > 0.3 ? 0 : 14 * (1 - k / 0.3) * Math.sin(k * 90); };

    s.update = (lt) => {
      // zemin: noktalar akar; geçitte renkler koşanın arkasından boyar; gizli modda gece
      pat.style.transform = `translate(${(lt * 40) % 72}px,${(lt * 40) % 72}px)`;
      night.style.opacity = E.inOut(prog(lt, EYE + 0.1, 0.25)) * (1 - E.inOut(prog(lt, PAR - 0.05, 0.3)));

      // kamera (dokunuşlarda küçük vuruş, damgalarda sarsıntı)
      const c0 = camAt(lt);
      const c = { ...c0, z: c0.z * (1 + punch(lt, T1) + punch(lt, T2) + punch(lt, T3) + punch(lt, EYE, 0.03)) };
      const shk = shakeAt(lt, ST1) + shakeAt(lt, ST2);
      cam.style.transform = `translate(${540 - c.fx * c.z + shk}px,${c.cy - c.fy * c.z + shk * 0.5}px) scale(${c.z})`;

      // telefon: kancada aşağıda; "Bunu sana"da yükselir; kapanışta iner
      const intro = 1 - E.out(prog(lt, REV - 0.05, 0.55));
      const away = E.inOut(prog(lt, CLO - 0.1, 0.4));
      const phoneY = (intro + away) * 1500;
      phone.style.transform = `translateY(${phoneY}px) rotate(${away * 6}deg)`;
      phone.style.display = intro + away > 0.995 ? 'none' : 'block';

      // ekran: özet → kayıt sonrası → gizli → geçitte koşanın teması
      let k = lt >= EYE + 0.08 ? 'gizli' : lt >= T3 + 0.2 ? 'kayit' : 'ozet';
      let themeOn = false;
      runners.forEach((r) => { if (lt >= r.t + 0.27) { k = r.w; themeOn = true; } });
      showBase(k);
      wipes.forEach((e, i) => {
        const r = runners[i], q = prog(lt, r.t, 0.6);
        const x = lerp(-260, 1340, q);
        e.style.clipPath = `inset(0 ${100 - clamp((x + 40) / 1080) * 100}% 0 0)`;
      });
      patch.style.opacity = (lt < LAND || (lt >= TEL && !themeOn)) ? 1 : 0;

      // kanca kartı → telefondaki yeri
      {
        const k2 = E.inOut(prog(lt, REV, 0.5));
        const on = lt < REV + 0.5;
        hero.style.display = heroSh.style.display = heroRing.style.display = on ? 'block' : 'none';
        if (on) {
          const bob = (1 - k2) * 4 * Math.sin(lt * Math.PI * 2);
          const pk = 1 + (1 - k2) * punch(lt, D250 + 0.3, 0.06);
          const sc = lerp(HS, S, k2) * pk, ox = lerp(HX, wx(CARD[0]), k2) - (pk - 1) * 480, oy = lerp(HY, wy(CARD[1]) + phoneY, k2) + bob - (pk - 1) * 180;
          const [cx, cy, cw, ch] = CARD;
          Object.assign(hero.style, { left: px(ox - cx * sc), top: px(oy - cy * sc), width: px(390 * sc),
            clipPath: `inset(${cy * sc}px ${(390 - cx - cw) * sc}px ${(844 - cy - ch) * sc}px ${cx * sc}px round ${22 * sc}px)` });
          Object.assign(heroSh.style, { left: px(ox), top: px(oy), width: px(cw * sc), height: px(ch * sc), borderRadius: px(22 * sc), opacity: 1 - k2 });
          const [ax, ay, aw, ah] = R.d250;
          Object.assign(heroRing.style, { left: px(ox + (ax - 17 - cx) * sc), top: px(oy + (ay - 13 - cy) * sc), width: px((aw + 34) * sc), height: px((ah + 26) * sc), opacity: 1 - prog(lt, REV, 0.2) });
          const dq = E.inOut(prog(lt, D250 - 0.05, 0.4));
          heroPath.setAttribute('stroke-dashoffset', String(100 - 100 * dq));
          heroPath.style.opacity = dq > 0 ? 1 : 0;
        }
      }
      heroSpark.update(lt);
      maskT.style.opacity = maskB.style.opacity = E.inOut(prog(lt, EXP, 0.4)) * (1 - E.inOut(prog(lt, REC - 0.2, 0.3)));

      // uygulamadaki maskot: Fıstık oturunca ve kayıttan sonra zıplar
      const pulse = (t) => { const q = prog(lt, t, 0.45); return q > 0 && q < 1 ? 1 + 0.22 * Math.sin(Math.PI * q) : 1; };
      const p1 = pulse(LAND), p2 = pulse(SAVED + 0.25);
      av1.style.opacity = k === 'ozet' && p1 > 1 ? 1 : 0; av1.style.transform = `scale(${p1})`;
      av2.style.opacity = k === 'kayit' && p2 > 1 ? 1 : 0; av2.style.transform = `scale(${p2})`;
      avSpark.update(lt); saveSpark.update(lt);
      const tq = prog(lt, T3 + 0.3, 0.3);
      toast.style.opacity = k === 'kayit' && tq < 1 ? clamp(tq * 3) : 0;
      toast.style.transform = `scale(${1.25 - 0.25 * E.back(tq)})`;

      // Yeni işlem
      const up = E.out(prog(lt, FAB + 0.05, 0.25)) * (1 - E.inOut(prog(lt, T3 + 0.12, 0.3)));
      sheet.style.transform = `translateY(${(1 - up) * SH}px)`;
      sheet.style.display = up > 0.002 ? 'block' : 'none';
      dimL.style.opacity = up;
      showSheet(lt < T1 + 0.05 ? 'a0' : lt < T1 + 0.17 ? 'a8' : lt < T2 + 0.05 ? 'a85' : 'cat');

      // işaretler
      ringPath.setAttribute('stroke-dashoffset', String(100 - 100 * E.inOut(prog(lt, GUN + 0.05, 0.3))));
      ring250.style.opacity = lt >= GUN + 0.05 ? 1 - prog(lt, REC - 0.2, 0.2) : 0;
      marks.forEach(([t, e]) => {
        e.style.transform = `scaleX(${E.out(prog(lt, t, 0.22))})`;
        e.style.opacity = 1 - prog(lt, REC - 0.2, 0.25);
      });
      const yq = prog(lt, LAND + 0.08, 0.4);
      yeni.style.opacity = clamp(yq * 4) * (1 - prog(lt, EXP + 0.3, 0.2));
      yeni.style.transform = `rotate(${8 - 14 * (1 - E.back(yq))}deg) scale(${0.4 + 0.6 * E.back(yq)})`;
      taps.forEach((tp) => tapAt(tp.e, lt, tp.t, tp.x, tp.y));
      badges.forEach(([t, e]) => {
        const q = prog(lt, t, 0.3);
        e.style.opacity = clamp(q * 5) * (1 - prog(lt, SAVED + 0.45, 0.2));
        e.style.transform = `scale(${0.3 + 0.7 * E.back(q)}) rotate(${(1 - E.back(q)) * -20}deg)`;
      });
      const mq = prog(lt, SAVED + 0.3, 0.9);
      minus.style.opacity = mq > 0 && mq < 1 ? Math.min(1, mq * 6) * (1 - prog(lt, SAVED + 0.95, 0.25)) : 0;
      minus.style.transform = `translateY(${-70 * E.out(mq)}px)`;

      // büyük Fıstık: ritimle zıplar, "250"de sıçrar, "kedin"de dönerek telefona atlar
      {
        const big = lt >= D250 + 0.25 && lt < D250 + 0.75 ? hop(lt - D250 - 0.25, 0.5, 90) : hop(lt, BEAT, 18);
        const lq = E.inOut(prog(lt, LEAP, LAND - LEAP));
        const [ax, ay, aw, ah] = R.avSvg;
        const tx = wx(ax + aw / 2), tb = wy(ay + ah);  // uygulamadaki avatarın alt ortası (taban kamera = ekran)
        const x = lerp(540, tx, lq), bottom = lerp(1560, tb, lq) - 300 * Math.sin(Math.PI * lq);
        const sc = lerp(1, (aw * S) / 360, lq);
        const hyped = lt >= D250 + 0.25 && lt < D250 + 1.1;
        fs.set('happy', lq > 0 ? 'up' : Math.floor(lt / BEAT) % 2 ? 'wave' : 'wave2', hyped || lq > 0 ? 'happy' : blink(lt, 0.4));
        fs.put(x, bottom - (lq > 0 ? 0 : big.y), { sx: (lq > 0 ? 1 : big.sx) * sc, sy: (lq > 0 ? 1 : big.sy) * sc, rot: 360 * lq });
        fs.root.style.display = lt < LAND ? 'block' : 'none';
      }

      // düşülen tutarlar çip olup kenardan uzanan maskotlara uçar
      CATCH.forEach((cx) => {
        const last = cx.cs[cx.cs.length - 1].t + 0.42;
        const pin = E.out(prog(lt, cx.t - 0.32, 0.3)), pout = E.inOut(prog(lt, last + 0.45, 0.3));
        const on = lt >= cx.t - 0.32 && pout < 1;
        cx.m.root.style.display = on ? 'block' : 'none';
        if (on) {
          const caught = lt >= cx.cs[0].t + 0.42;
          const h = caught ? hop(lt - cx.cs[0].t - 0.42, 0.45, 40) : { y: 0, sx: 1, sy: 1 };
          cx.m.set(caught ? 'celebrate' : 'curious', caught ? 'up' : 'wave', caught ? 'happy' : blink(lt, 0.2));
          const x = cx.x + cx.side * (1 - pin) * 300 + cx.side * pout * 320;
          cx.m.put(x, 1770 - h.y, { sx: h.sx, sy: h.sy, flip: cx.side > 0, rot: cx.side * -8 * (1 - pin) });
        }
        cx.spark.update(lt);
        cx.cs.forEach((ch) => {
          const q = prog(lt, ch.t, 0.42);
          const vis = q > 0 && q < 1;
          ch.e.style.display = vis ? 'block' : 'none';
          if (!vis) return;
          const [x0, y0] = toScreen(camAt(ch.t), wx(325), wy(ch.row + 11));
          const x1 = cx.x + cx.side * -20, y1 = 1600;
          const x = lerp(x0, x1, q), y = lerp(y0, y1, q) - 260 * Math.sin(Math.PI * q);
          ch.e.style.left = px(x - 120); ch.e.style.top = px(y - 40);
          ch.e.style.transform = `rotate(${cx.side * 200 * q}deg) scale(${1.15 - 0.45 * q})`;
        });
      });

      // damgalar: "yok"larda iner, göz simgesine dokununca uçar
      stamps.forEach(([t, st]) => {
        const q = prog(lt, t, 0.16), out = prog(lt, EYE - 0.08, 0.25);
        const on = lt >= t && out < 1;
        st.e.style.display = on ? 'block' : 'none';
        if (!on) return;
        st.e.style.opacity = clamp(q * 4) * (1 - out);
        st.e.style.transform = `translateY(${-500 * E.inOut(out)}px) rotate(${st.rot + 20 * out}deg) scale(${2.4 - 1.4 * E.out(q)})`;
      });

      // gizli ajan Fıstık: "telefonunda"da telefondan fırlar; geçitte koşarak çıkar
      {
        const jq = E.out(prog(lt, TEL, 0.4)), run = E.inOut(prog(lt, PAR - 0.15, 0.4));
        const [ax, ay, aw, ah] = R.avSvg;
        const c1 = camAt(TEL);
        const [sx0, sb0] = toScreen(c1, wx(ax + aw / 2), wy(ay + ah));
        const x = lerp(sx0, 200, jq) - run * 620, bottom = lerp(sb0, 1660, jq) - 340 * Math.sin(Math.PI * jq);
        const sc = lerp((aw * S * c1.z) / 380, 1, jq);
        const on = lt >= TEL && run < 1;
        spy.root.style.display = on ? 'block' : 'none';
        if (on) {
          const h = jq >= 1 ? hop(lt, 0.9, 10) : { y: 0, sx: 1, sy: 1 };
          spy.set('happy', jq >= 1 && Math.floor(lt / 0.45) % 2 ? 'wave' : null, jq >= 1 ? (Math.floor(lt / 0.6) % 3 === 2 ? 'half' : 'mood') : 'mood');
          spy.put(x, bottom - h.y, { sx: sc * h.sx, sy: sc * h.sy, rot: jq < 1 ? -360 * (1 - jq) : 0 });
        }
        puff.forEach((e, i) => {
          const q = prog(lt, TEL + (i % 3) * 0.03, 0.55);
          e.style.display = q > 0 && q < 1 ? 'block' : 'none';
          if (q <= 0 || q >= 1) return;
          const a = (i / puff.length) * Math.PI * 2, r = 40 + 150 * E.out(q);
          e.style.left = px(sx0 + Math.cos(a) * r - 60); e.style.top = px(sb0 - 70 + Math.sin(a) * r * 0.7 - 60);
          e.style.opacity = 0.9 * (1 - q); e.style.transform = `scale(${0.5 + 0.8 * q})`;
        });
      }

      // geçit: altı maskot sırayla soldan sağa koşar
      runners.forEach((r) => {
        const q = prog(lt, r.t, 0.6);
        const on = q > 0 && q < 1;
        r.m.root.style.display = on ? 'block' : 'none';
        r.lines.forEach((e) => (e.style.opacity = 0));
        if (!on) return;
        const x = lerp(-260, 1340, q), h = hop(lt, 0.2, 30);
        r.m.set('happy', Math.floor(lt / 0.1) % 2 ? 'wave' : 'wave2', 'happy');
        r.m.put(x, 1620 - h.y, { sx: h.sx, sy: h.sy, rot: 8 });
        r.lines.forEach((e, j) => {
          Object.assign(e.style, { left: px(x - 230 - j * 40), top: px(1620 - 210 + j * 60), width: px(150 + j * 30), opacity: 0.75 });
        });
      });

      // kapanış: altı maskot, sırayla zıplayan dalga
      line.forEach(({ m, lab, x, b, i }) => {
        const tin = CLO + i * 0.07;
        const on = lt >= tin;
        m.root.style.display = lab.style.display = on ? 'block' : 'none';
        if (!on) return;
        const pin = E.back(prog(lt, tin, 0.4));
        const h = hop(lt, 0.9, 26, i * 0.13);
        m.set(lt >= tin + 0.5 ? 'happy' : 'curious', Math.floor((lt + i * 0.2) / 0.3) % 2 ? 'wave' : 'wave2', blink(lt, i * 0.37));
        m.put(x, b + (1 - pin) * 700 - h.y, { sx: h.sx, sy: h.sy, flip: i % 3 === 2 });
        lab.style.opacity = clamp(prog(lt, tin + 0.15, 0.2));
      });
      conf.update(lt);

      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
