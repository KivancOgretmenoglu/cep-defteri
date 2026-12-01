/* Lansman reklamı (lansman): Cep Defteri Play Store'da. Gerçek uygulama ekranları (assets/ui-lansman, tools/capture-lansman.mjs;
 * 8 Aralık 2026, örnek veri) telefonda; kamera rakama yaklaşır, satırları izler. Büyük piksel Fıstık sunar.
 * Akış: kanca "Bugün 250 TL harcayabilirsin" (kullanılabilir para kartına yakın plan, "250 TL" çizilerek işaretlenir) →
 * "Bunu sana kedin söylüyor" (kamera geri çekilir, uygulamadaki Fıstık zıplar, YENİ ÇIKTI etiketi) → satırlar sırayla
 * işaretlenir (yaklaşan ödemeler, yatırım ve birikim payı, borç; kalan, günlük pay) → 3 dokunuşta kayıt (artı, 85 TL,
 * Yemek & kafe, Kaydet; bildirim, −85 TL, yeni tutar) → araştırma kartı (Soman 2001) ve akademisyen Bilge → altı maskot,
 * gerçek 3 sn karar anı (Hangisi sensin?), ışık maskotlar arasında gezer → sıfırda altı tema art arda → kapanış sorusu
 * (boş Yeni işlem, yanıp sönen imleç, defterli Fıstık) → ortak takip kartı ("Uygulama: link profilde" hapıyla).
 * Ses audio.py'deki cue_lansman; takvim reels.json'daki olay anlarıyla aynı. */
function defineLansman() {
  const U = 'assets/ui-lansman/';
  const INK = '#2A1E1A', ACC = '#AE4716', GOLD = '#FFD25A', GREEN = '#2F8F5A';
  // telefon: dış genişlik 640, ekran 608 × 1316 (390 × 844 css, ölçek S); dünya = kamera kabının koordinatı
  const PW = 640, PAD = 16, SW = PW - 2 * PAD, S = SW / 390, SH = 844 * S, PX0 = 220, PY0 = 660;
  const wx = (cx) => PX0 + PAD + cx * S, wy = (cy) => PY0 + PAD + cy * S;
  // capture-lansman.mjs ile ölçülen css kutuları (390 × 844 görünüm)
  const R = {
    d250: [137, 310, 49, 20], perday: [35, 310, 320, 22], amount: [35, 258, 166, 43], avatar: [16, 104, 96, 90],
    fab: [166, 772, 58, 58], amountIn: [20, 216, 319, 50], cat: [18, 523, 84, 86], save: [18, 786, 354, 46], toast: [45, 708, 300, 54], sheetTop: 51,
  };
  const WHO = ['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk'];
  const TRAIT = { fistik: 'şakacı', bilge: 'meraklı', ceviz: 'tutumlu', diken: 'sakin', karamel: 'neşeli', pamuk: 'şefkatli' };

  SCENES.lansman = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const D250 = ev('d250', 0.63), REV = ev('rev', 2.38), KEDIN = ev('kedin', 3.03), EXP = ev('exp', 4.17);
    const PAY = ev('pay', 4.66), SAV = ev('sav', 5.4), DEBT = ev('debt', 6.07), KAL = ev('kal', 7.0), GUN = ev('gun', 7.3);
    const REC = ev('rec', 8.11), FAB = ev('fab', 8.3), T1 = ev('t1', 9.02), T2 = ev('t2', 9.4), T3 = ev('t3', 9.69);
    const SCI = ev('sci', 10.3), R1 = ev('r1', 11.3), AZ = ev('az', 12.6), R2 = ev('r2', 12.85), LES = ev('les', 13.25);
    const MAS = ev('mas', 13.85), ALTI = ev('alti', 13.85), SEN = ev('sen', 14.98), COUNT = ev('count', 16.05), ZERO = ev('zero', 19.05);
    const CTA = ev('cta', 19.2), FOLLOW = ev('follow', 21.3), TAPF = ev('tapf', 23.75), DIM = ev('dim', 24.23);
    const SAVED = T3 + 0.13;
    const SCIV = SCI + 0.5;  // görselde araştırmaya geçiş: yeni tutar ve bildirim yarım saniye daha görünsün

    const s = scene(t0, 'var(--paper)', o.wipe || [540, 1100], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';  // döngüde eski sahnenin z-index'li katmanları yeni sahnenin üstüne taşmasın
    const bg = el('div', 'abs', s.root, { inset: 0, background: '#F6EEE6' });
    pattern(s.root, 'rgba(174,71,22,.10)');
    el('div', 'abs', s.root, { inset: 0, background: 'radial-gradient(ellipse 72% 46% at 50% 55%, rgba(255,252,246,.9), rgba(255,252,246,0) 72%)' });

    // ── kamera kabı, telefon ve gerçek ekranlar ──
    const cam = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '0 0', zIndex: 4 });
    const phone = el('div', 'phone', cam, { left: px(PX0), top: px(PY0), width: px(PW), height: px(SH + 2 * PAD), borderRadius: '96px' });
    const scr = el('div', 'screen', phone);
    const img = (src, parent = scr) => { const i = el('img', '', parent); i.src = U + src; i.style.opacity = 0; return i; };
    const base = { ozet: img('ozet.png'), kayit: img('ozet-kayit.png') };
    WHO.forEach((w) => (base[w] = img(`tema-${w}.png`)));
    const showBase = (k) => Object.entries(base).forEach(([n, e]) => (e.style.opacity = n === k ? 1 : 0));
    // uygulamadaki maskot: avatar bölgesinin büyütülen kopyası (aslını tamamen örter, çift görüntü olmaz)
    const avCopy = (src) => {
      const [x, y, w, h] = R.avatar.map((v) => v * S);
      const e = img(src);
      Object.assign(e.style, { clipPath: `inset(${y}px ${SW - x - w}px ${SH - y - h}px ${x}px)`, transformOrigin: `${x + w / 2}px ${y + h}px` });
      return e;
    };
    const av1 = avCopy('ozet.png'), av2 = avCopy('ozet-kayit.png');
    // bildirimin kopyası (kayıttan sonra küçülerek oturur)
    const toast = img('ozet-kayit.png');
    { const [x, y, w, h] = R.toast.map((v) => v * S); Object.assign(toast.style, { clipPath: `inset(${y}px ${SW - x - w}px ${SH - y - h}px ${x}px)`, transformOrigin: `${x + w / 2}px ${y + h / 2}px` }); }
    // Yeni işlem sayfası: aşağıdan kayar; arka plan karartması ayrı katman
    const dimL = el('div', 'abs', scr, { inset: 0, background: 'rgba(32,22,16,.34)', opacity: 0 });
    const sheet = el('div', 'abs', scr, { left: 0, top: 0, width: '100%', height: '100%', clipPath: `inset(${R.sheetTop * S}px 0 0 0)` });
    const sh = { a0: img('add-0.png', sheet), a8: img('add-8.png', sheet), a85: img('add-85.png', sheet), cat: img('add-cat.png', sheet) };
    const showSheet = (k) => Object.entries(sh).forEach(([n, e]) => (e.style.opacity = n === k ? 1 : 0));
    const caret = el('div', 'abs', scr, { left: px(52 * S), top: px(223 * S), width: px(3 * S), height: px(38 * S), background: ACC, borderRadius: '3px', opacity: 0 });
    // satırlarda odak: kartın üstü ve altı soluklaşır (yazı kutusu sakin zemine oturur)
    const maskT = el('div', 'abs', scr, { left: 0, right: 0, top: 0, height: px(204 * S), background: 'linear-gradient(rgba(246,238,230,.94) 82%, rgba(246,238,230,0))', opacity: 0 });
    const maskB = el('div', 'abs', scr, { left: 0, right: 0, top: px(596 * S), bottom: 0, background: 'linear-gradient(rgba(246,238,230,0), rgba(246,238,230,.94) 14%)', opacity: 0 });

    // ── dünya katmanında işaretler (kamerayla büyür) ──
    const mk = el('div', 'abs', cam, { left: 0, top: 0, width: '1080px', height: '1920px', pointerEvents: 'none' });
    // "250 TL" çevresine elle çizilmiş halka
    const [dx, dy, dw, dh] = R.d250;
    const RING = (w) => `<svg width="100%" height="100%" viewBox="0 0 130 72" preserveAspectRatio="none" style="overflow:visible"><path d="M8 40 C 6 12, 60 4, 104 10 C 132 16, 128 58, 92 64 C 52 70, 8 64, 12 34 C 14 24, 30 14, 48 12" fill="none" stroke="#E04A3A" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    const ring250 = el('div', 'abs', mk, { left: px(wx(dx - 17)), top: px(wy(dy - 13)), width: px((dw + 34) * S), height: px((dh + 26) * S), opacity: 0 });
    ring250.innerHTML = RING(6);
    const ringPath = ring250.querySelector('path');
    // satır işaretleri (fosforlu kalem)
    const bar = (cy, h = 28) => el('div', 'abs', mk, { left: px(wx(27)), top: px(wy(cy - 3)), width: px(336 * S), height: px(h * S), background: 'rgba(255,207,74,.55)', mixBlendMode: 'multiply', borderRadius: '8px', transformOrigin: '0 50%', transform: 'scaleX(0)' });
    const marks = [[PAY, bar(387)], [SAV, bar(415)], [SAV + 0.12, bar(442)], [DEBT, bar(470)], [KAL, bar(502, 30)], [GUN, bar(310, 26)]];
    const totalMark = marks[4][1];
    totalMark.style.background = 'rgba(120,200,140,.55)';
    // uygulamadaki maskotun halkası
    const avRing = el('div', 'abs', mk, { left: px(wx(64) - 95), top: px(wy(149) - 95), width: '190px', height: '190px', borderRadius: '50%', border: `8px solid ${GOLD}`, opacity: 0 });
    const avSpark = new Burst(mk, { n: 14, t0: KEDIN + 0.05, ox: wx(64), oy: wy(140), colors: [GOLD, '#FF9A3C', '#FFFFFF'], speed: 420, grav: 700, life: 0.8, size: [10, 18], upBias: 0.5 });
    // YENİ ÇIKTI etiketi
    const yeni = el('div', 'abs it', mk, { left: px(wx(250)), top: px(wy(24)), padding: '6px 22px 12px', background: '#E04A3A', color: '#FFFFFF', fontSize: '64px', borderRadius: '14px', border: `5px solid ${INK}`, boxShadow: `5px 6px 0 ${INK}`, transformOrigin: '50% 50%', whiteSpace: 'nowrap', opacity: 0 });
    yeni.textContent = 'YENİ ÇIKTI';
    // dokunuşlar ve 1·2·3 rozetleri
    const taps = [[FAB, R.fab], [T1, R.amountIn], [T2, R.cat], [T3, R.save]].map(([t, r]) => ({ t, x: wx(r[0] + r[2] / 2), y: wy(r[1] + r[3] / 2), e: el('div', 'tap', mk, { width: '150px', height: '150px' }) }));
    const badge = (n, x, y) => {
      const e = el('div', 'abs it', mk, { left: px(x - 50), top: px(y - 50), width: '100px', height: '100px', borderRadius: '50%', background: ACC, color: '#FFFFFF', border: `6px solid ${INK}`, boxShadow: `4px 5px 0 ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '86px', opacity: 0 });
      e.textContent = n;
      return e;
    };
    const badges = [[T1, badge('1', wx(250), wy(241))], [T2, badge('2', wx(112), wy(522))], [T3, badge('3', wx(352), wy(780))]];
    // −85 TL
    const minus = el('div', 'abs it', mk, { left: px(wx(214)), top: px(wy(256)), fontSize: '74px', color: '#E04A3A', textShadow: `3px 3px 0 #FFFFFF`, opacity: 0 });
    minus.textContent = '−85 TL';

    // ── ekran katmanı: kanca kartı, büyük Fıstık, Bilge, araştırma kartı, maskot dizisi ──
    // kanca: kullanılabilir para kartının üst kısmı (başlık, tutar, günlük pay) büyük ve tek başına; "Bunu sana kedin
    // söylüyor"da küçülüp telefondaki yerine oturur (aynı ekran görüntüsü, dikişsiz geçiş)
    const HS = 960 / 358, HX = 60, HY = 720, CARD = [16, 206, 358, 139];
    const heroSh = el('div', 'abs', s.root, { background: '#FFFCF6', boxShadow: '0 34px 80px -24px rgba(60,25,5,.5)', zIndex: 5 });
    const hero = el('img', '', s.root, { position: 'absolute', zIndex: 6, display: 'block' });
    hero.src = U + 'ozet.png';
    const heroRing = el('div', 'abs', s.root, { zIndex: 7 });
    heroRing.innerHTML = RING(10);
    const heroPath = heroRing.querySelector('path');
    const fs = new Mascot(s.root, { who: 'fistik', w: 360 });
    fs.root.style.zIndex = 8;
    const fsLedger = new Mascot(s.root, { who: 'fistik', w: 380, outfit: 'ledger' });
    fsLedger.root.style.zIndex = 8;
    const bilge = new Mascot(s.root, { who: 'bilge', w: 340, outfit: 'scholar' });
    bilge.root.style.zIndex = 16;

    const card = el('div', 'abs', s.root, { left: '100px', top: '720px', width: '880px', boxSizing: 'border-box', borderRadius: '22px', background: 'rgba(42,30,26,.95)', border: `5px solid ${INK}`, boxShadow: '0 16px 40px rgba(60,25,5,.35)', zIndex: 15, transformOrigin: '50% 0', overflow: 'hidden', display: 'none' });
    el('div', 'it', card, { background: ACC, color: '#FFFFFF', textAlign: 'center', fontSize: '56px', lineHeight: '70px', textShadow: `3px 3px 0 ${INK}` }).textContent = 'ÖDEME DENEYİ: YAZMAK';
    const crow = (top, lab, res, col) => {
      const e = el('div', 'abs', card, { left: '28px', right: '28px', top: px(top), height: '70px', opacity: 0 });
      el('div', 'abs it', e, { left: 0, top: '8px', fontSize: '54px', color: '#FFFFFF' }).textContent = lab;
      const chip = el('div', 'abs it', e, { right: 0, top: '4px', padding: '2px 18px 6px', borderRadius: '12px', background: col, color: '#FFFFFF', fontSize: '48px', textShadow: `2px 2px 0 ${INK}`, transformOrigin: '100% 50%', opacity: 0 });
      chip.textContent = res;
      return { e, chip };
    };
    const cr1 = crow(88, 'Ödediğini yazanlar', 'DAHA AZ İSTEK', GREEN), cr2 = crow(166, 'Yazmayanlar', 'DAHA ÇOK İSTEK', '#C2552E');
    const lesson = el('div', 'abs it', card, { left: 0, right: 0, top: '244px', textAlign: 'center', fontSize: '50px', color: GOLD, opacity: 0 });
    lesson.textContent = 'Yazmak harcamayı frenler';
    el('div', '', card, { height: '244px' });
    el('div', '', card, { height: '66px' });
    const src = el('div', 'abs', s.root, { left: '90px', right: '90px', top: '1112px', padding: '6px 0 8px', borderRadius: '14px', background: 'rgba(42,30,26,.88)', textAlign: 'center', fontSize: '32px', fontWeight: 800, color: '#FFFFFF', zIndex: 15, display: 'none' });
    src.textContent = 'Kaynak: Soman 2001 · Journal of Consumer Research';

    // altı maskot: iki sıra, adları ve birer kelimelik kişilikleri
    const XS = [200, 540, 880], BOT = [1085, 1475];
    const spot = el('div', 'abs', s.root, { width: '420px', height: '420px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,140,.95) 0%, rgba(255,226,140,.55) 38%, rgba(255,226,140,0) 70%)', zIndex: 9, opacity: 0 });
    const line = WHO.map((w, i) => {
      const x = XS[i % 3], b = BOT[Math.floor(i / 3)];
      const m = new Mascot(s.root, { who: w, w: 300 });
      m.root.style.zIndex = 10;
      const lab = el('div', 'abs', s.root, { left: px(x - 120), top: px(b + 4), width: '240px', textAlign: 'center', background: '#FFFFFF', borderRadius: '22px', padding: '4px 0 8px', boxShadow: '0 8px 20px rgba(60,25,5,.16)', zIndex: 10, opacity: 0 });
      lab.innerHTML = `<div style="font-size:42px;font-weight:800;color:${INK};line-height:1.15">${SP.__meta.names[w]}</div><div style="font-size:30px;font-weight:700;color:#7A6A5E;line-height:1.1">${TRAIT[w]}</div>`;
      return { w, m, lab, x, b, i };
    });
    const conf = new Burst(s.root, { n: 36, t0: ZERO + 0.02, ox: 540, oy: 980, colors: ['#E04A3A', GOLD, '#4351A3', '#56661B', '#1F5F96', '#E979A8', '#FFFFFF'], speed: 1150, grav: 1700, life: 1.5, size: [16, 30], upBias: 0.55 });
    conf.ps.forEach((p) => (p.e.style.zIndex = 12));

    // karar anı: gerçek 3 saniye
    const cdg = el('div', 'abs', s.root, { left: 0, right: 0, top: '560px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 24 });
    const ring = el('div', '', cdg, { position: 'relative', width: '156px', height: '156px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '15px', top: '15px', width: '126px', height: '126px', borderRadius: '50%', background: 'rgba(42,30,26,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '112px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: 'rgba(42,30,26,.92)', border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:82px;color:#fff">KARAR VER</div><div style="font-size:58px;color:${GOLD}">Hangisi sensin? Yoruma yaz</div>`;

    const flash = el('div', 'abs', s.root, { inset: 0, zIndex: 31, opacity: 0, pointerEvents: 'none', background: '#FFFFFF' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(42,30,26,.5)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#1A120E', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    // ── kamera planları: z yakınlık; (fx, fy) dünya noktası ekranda (540, cy)'ye gelir ──
    const SHOT = {
      base: { z: 1, fx: 540, fy: 1100, cy: 1100 },
      rows: { z: 1.5, fx: 540, fy: wy(445), cy: 1230 },
      day: { z: 1.75, fx: 540, fy: wy(321), cy: 950 },
      rec: { z: 0.85, fx: 540, fy: 1100, cy: 789 },
    };
    const mix = (a, b, k) => ({ z: lerp(a.z, b.z, k), fx: lerp(a.fx, b.fx, k), fy: lerp(a.fy, b.fy, k), cy: lerp(a.cy, b.cy, k) });
    const camAt = (lt) => {
      const seq = [[EXP, SHOT.rows, 0.45], [GUN - 0.15, SHOT.day, 0.4], [REC - 0.12, SHOT.rec, 0.4], [SCIV, SHOT.base, 0.4]];
      let c = { ...SHOT.base };
      seq.forEach(([t, sh, d]) => (c = mix(c, sh, E.inOut(prog(lt, t, d)))));
      return c;
    };
    const pal = (w) => SP.__meta.pal[w];

    s.update = (lt) => {
      // kamera
      const c = camAt(lt);
      cam.style.transform = `translate(${540 - c.fx * c.z}px,${c.cy - c.fy * c.z}px) scale(${c.z})`;

      // telefon: araştırmada aşağı iner, sıfırda temalarla geri çıkar
      const intro = 1 - E.out(prog(lt, REV - 0.05, 0.55));
      const away = E.inOut(prog(lt, SCIV + 0.05, 0.4)) * (1 - E.back(prog(lt, ZERO + 0.06, 0.45)));
      const phoneY = (intro + away) * 1500;
      phone.style.transform = `translateY(${phoneY}px) rotate(${away * 6}deg)`;
      phone.style.display = intro + away > 0.995 ? 'none' : 'block';
      // kanca kartı → telefondaki yeri
      {
        const k2 = E.inOut(prog(lt, REV, 0.5));
        const on = lt < REV + 0.5;
        hero.style.display = heroSh.style.display = heroRing.style.display = on ? 'block' : 'none';
        if (on) {
          const sc = lerp(HS, S, k2), ox = lerp(HX, wx(CARD[0]), k2), oy = lerp(HY, wy(CARD[1]) + phoneY, k2);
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
      maskT.style.opacity = maskB.style.opacity = E.inOut(prog(lt, EXP, 0.4)) * (1 - E.inOut(prog(lt, REC - 0.2, 0.3)));

      // ana ekran: özet → kayıt sonrası → (sıfırda) temalar → Fıstık teması
      let k = 'ozet';
      if (lt >= T3 + 0.2) k = 'kayit';
      if (lt >= ZERO) {
        const fl = Math.floor((lt - ZERO - 0.12) / 0.13);
        k = lt < ZERO + 0.12 ? 'fistik' : fl < WHO.length ? WHO[fl] : 'fistik';
      }
      showBase(k);
      // arka plan rengi temayla döner
      const themed = lt >= ZERO + 0.12 && lt < ZERO + 0.12 + WHO.length * 0.13;
      bg.style.background = themed ? pal(k).soft : '#F6EEE6';

      // uygulamadaki maskot zıplar ("kedin") ve kayıttan sonra
      const pulse = (t) => { const q = prog(lt, t, 0.45); return q > 0 && q < 1 ? 1 + 0.2 * Math.sin(Math.PI * q) : 1; };
      const p1 = pulse(KEDIN), p2 = pulse(SAVED + 0.25);
      av1.style.opacity = k === 'ozet' && p1 > 1 ? 1 : 0; av1.style.transform = `scale(${p1})`;
      av2.style.opacity = k === 'kayit' && p2 > 1 ? 1 : 0; av2.style.transform = `scale(${p2})`;
      avRing.style.opacity = clamp(1 - prog(lt, KEDIN + 0.1, 0.6)) * (lt >= KEDIN ? 1 : 0);
      avRing.style.transform = `scale(${0.7 + 0.5 * E.out(prog(lt, KEDIN, 0.5))})`;
      avSpark.update(lt);
      // bildirim kopyası: kayıttan sonra büyükten oturur
      const tq = prog(lt, T3 + 0.3, 0.3);
      toast.style.opacity = k === 'kayit' && tq < 1 ? clamp(tq * 3) : 0;
      toast.style.transform = `scale(${1.25 - 0.25 * E.back(tq)})`;

      // Yeni işlem: artıya basılınca çıkar, kaydedince iner; kapanışta boş sayfa yeniden çıkar
      const upA = E.out(prog(lt, FAB + 0.05, 0.3)) * (1 - E.inOut(prog(lt, T3 + 0.12, 0.3)));
      const upB = E.out(prog(lt, CTA + 0.75, 0.35));
      const up = lt < ZERO ? upA : upB;
      sheet.style.transform = `translateY(${(1 - up) * SH}px)`;
      sheet.style.display = up > 0.002 ? 'block' : 'none';
      dimL.style.opacity = up;
      showSheet(lt >= ZERO ? 'a0' : lt < T1 + 0.05 ? 'a0' : lt < T1 + 0.17 ? 'a8' : lt < T2 + 0.05 ? 'a85' : 'cat');
      caret.style.opacity = lt > CTA + 1.1 && lt < FOLLOW && Math.floor((lt - CTA) * 2.2) % 2 === 0 ? 1 : 0;

      // işaretler
      // "250 TL" halkası telefonda "güne böler"de yeniden çizilir
      const draw = E.inOut(prog(lt, GUN + 0.05, 0.3));
      ringPath.setAttribute('stroke-dashoffset', String(100 - 100 * draw));
      ring250.style.opacity = lt >= GUN + 0.05 ? 1 - prog(lt, REC - 0.2, 0.2) : 0;
      marks.forEach(([t, e]) => {
        const q = E.out(prog(lt, t, 0.22));
        e.style.transform = `scaleX(${q})`;
        e.style.opacity = 1 - prog(lt, REC - 0.2, 0.25);
      });
      const yq = prog(lt, REV + 0.35, 0.4);
      yeni.style.opacity = clamp(yq * 4) * (1 - prog(lt, EXP + 0.4, 0.2));
      yeni.style.transform = `rotate(${8 - 14 * (1 - E.back(yq))}deg) scale(${0.4 + 0.6 * E.back(yq)})`;
      taps.forEach((tp) => tapAt(tp.e, lt, tp.t, tp.x, tp.y));
      badges.forEach(([t, e]) => {
        const q = prog(lt, t, 0.35);
        e.style.opacity = clamp(q * 5) * (1 - prog(lt, SAVED + 0.45, 0.2));
        e.style.transform = `scale(${0.3 + 0.7 * E.back(q)}) rotate(${(1 - E.back(q)) * -20}deg)`;
      });
      const mq = prog(lt, SAVED + 0.3, 0.9);
      minus.style.opacity = mq > 0 && mq < 1 ? Math.min(1, mq * 6) * (1 - prog(lt, SAVED + 0.95, 0.25)) : 0;
      minus.style.transform = `translateY(${-70 * E.out(mq)}px)`;

      // büyük Fıstık: kancada rakamı gösterir, satırlarda aşağı iner, kayıtta izler, araştırmada çıkar
      {
        const down = E.inOut(prog(lt, EXP + 0.05, 0.35)) * (1 - E.inOut(prog(lt, REC, 0.35)));
        const out = E.inOut(prog(lt, SCIV, 0.35));
        const big = lt >= KEDIN && lt < KEDIN + 0.5 ? hop(lt - KEDIN, 0.5, 70) : hop(lt, 1.1, 10);
        const happy = (lt >= KEDIN && lt < KEDIN + 0.9) || (lt >= SAVED + 0.1 && lt < SCIV);
        const mood = happy ? 'happy' : lt >= EXP && lt < SCIV ? 'curious' : 'happy';
        const paws = lt < REV ? 'wave' : happy ? 'wave' : lt >= EXP && lt < REC ? 'face' : null;
        fs.set(mood, paws, happy ? 'happy' : blink(lt, 0.4));
        const rq = E.inOut(prog(lt, REC, 0.35)), vq = E.inOut(prog(lt, REV, 0.5));
        const fx = lerp(lerp(540, 140, vq), 120, rq), fb = lerp(lerp(1540, 1585, vq), 1700, rq);
        fs.put(fx, fb + down * 240 + out * 700 - big.y, { sx: big.sx, sy: big.sy });
        fs.root.style.display = out > 0.99 ? 'none' : 'block';
      }

      // araştırma kartı ve Bilge
      const sciOn = lt >= SCIV + 0.05 && lt < MAS + 0.4;
      card.style.display = src.style.display = sciOn ? 'block' : 'none';
      if (sciOn) {
        const ci = E.back(prog(lt, SCIV + 0.05, 0.4)), co = E.inOut(prog(lt, MAS, 0.35));
        card.style.transform = `translateX(${co * -1200}px) scale(${0.6 + 0.4 * ci})`;
        card.style.opacity = clamp(prog(lt, SCIV + 0.05, 0.12));
        src.style.transform = `translateX(${co * -1200}px)`;
        src.style.opacity = clamp(prog(lt, SCIV + 0.25, 0.2));
        [[cr1, R1, AZ], [cr2, R2, R2 + 0.15]].forEach(([r, a, b]) => {
          r.e.style.opacity = clamp(prog(lt, a, 0.2));
          r.e.style.transform = `translateX(${(1 - E.out(prog(lt, a, 0.3))) * -40}px)`;
          const q = prog(lt, b, 0.3);
          r.chip.style.opacity = clamp(q * 4);
          r.chip.style.transform = `scale(${0.5 + 0.5 * E.back(q)})`;
        });
        lesson.style.opacity = clamp(prog(lt, LES, 0.25));
      }
      {
        const bi = E.back(prog(lt, SCIV + 0.2, 0.45)), bo = E.inOut(prog(lt, MAS, 0.35));
        const h = hop(lt, 0.9, lt > SCIV + 0.6 && lt < MAS ? 14 : 0);
        bilge.set(lt >= AZ ? 'happy' : 'curious', lt >= R1 && lt < MAS ? (Math.floor(lt / 0.3) % 2 ? 'wave' : 'wave2') : null, blink(lt, 1.1));
        bilge.put(210 - bo * 600, 1590 + (1 - bi) * 600 - h.y, { sx: h.sx, sy: h.sy, flip: true });
        bilge.root.style.display = lt >= SCIV + 0.15 && lt < MAS + 0.4 ? 'block' : 'none';
      }

      // altı maskot, karar anı ve ışık
      const counting = lt >= COUNT && lt < ZERO;
      const lit = counting ? Math.min(5, Math.floor((lt - COUNT) / 0.5)) : -1;
      line.forEach(({ w, m, lab, x, b, i }) => {
        const tin = ALTI + i * 0.09;
        const on = lt >= tin && lt < ZERO + 0.9;
        m.root.style.display = lab.style.display = on ? 'block' : 'none';
        if (!on) return;
        const pin = E.back(prog(lt, tin, 0.4));
        // sıfırdan sonra sevinip iki yana uçarak çıkarlar (telefonun önüne düşmesinler)
        const fall = lt > ZERO + 0.22 ? (lt - ZERO - 0.22) : 0;
        const dir = x < 540 ? -1 : x > 540 ? 1 : i < 3 ? -1 : 1;
        const fx_ = dir * (700 * fall + 2600 * fall * fall);
        const fy = fall > 0 ? -520 * fall + 1500 * fall * fall : 0;
        let mood = 'happy', paws = null, eyes = blink(lt, i * 0.37), amp = 8;
        if (lt >= SEN) mood = 'curious';
        if (counting) { if (i === lit) { mood = 'happy'; paws = Math.floor(lt / 0.16) % 2 ? 'wave' : 'wave2'; eyes = 'happy'; amp = 34; } else { mood = 'calm'; amp = 0; } }
        if (lt >= ZERO) { mood = 'celebrate'; paws = 'up'; eyes = 'happy'; amp = 60; }
        const h = hop(lt, counting && i === lit ? 0.5 : 0.8, amp, i * 0.13);
        m.set(mood, paws, eyes);
        m.put(x + fx_, b + (1 - pin) * 700 - h.y + fy, { sx: h.sx, sy: h.sy, flip: i % 3 === 2, rot: fall > 0 ? dir * fall * 260 : 0 });
        lab.style.opacity = clamp(prog(lt, tin + 0.15, 0.2)) * (1 - prog(lt, ZERO + 0.1, 0.15));
        lab.style.transform = `translate(${fx_}px,${fy}px)`;
        m.root.style.opacity = counting && i !== lit ? 0.62 : 1;
      });
      spot.style.opacity = counting ? 1 : 0;
      if (counting) {
        const L = line[lit], q = E.out(prog(lt, COUNT + lit * 0.5, 0.16));
        spot.style.left = px(L.x - 210); spot.style.top = px(L.b - 150 - 210);
        spot.style.transform = `scale(${0.7 + 0.3 * q})`;
      }
      conf.update(lt);
      cdg.style.display = counting ? 'flex' : 'none';
      if (counting) {
        const kk = prog(lt, COUNT, ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT)), loc = lt - COUNT - st;
        ring.style.background = `conic-gradient(#E04A3A ${360 * (1 - kk)}deg, rgba(42,30,26,.18) 0)`;
        num.textContent = String(3 - st);
        num.style.transform = `scale(${1 + 0.35 * (1 - E.out(Math.min(1, loc * 4)))})`;
        cdg.style.opacity = Math.min(1, (lt - COUNT) * 8);
      }
      flash.style.opacity = lt >= ZERO && lt < ZERO + 0.3 ? 0.8 * (1 - prog(lt, ZERO, 0.3)) : 0;

      // kapanış: defterli Fıstık
      {
        const li = E.back(prog(lt, CTA + 0.55, 0.45)), lo = E.inOut(prog(lt, FOLLOW - 0.1, 0.35));
        const h = hop(lt, 1.0, 12);
        fsLedger.set(lt < CTA + 1.6 ? 'curious' : 'happy', null, blink(lt, 0.8));
        fsLedger.put(170, 1640 + (1 - li) * 700 + lo * 700 - h.y, { sx: h.sx, sy: h.sy });
        fsLedger.root.style.display = lt >= CTA + 0.5 && lo < 0.99 ? 'block' : 'none';
      }
      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
