/* Sabah gelen o bildirim (bildirim, ~21,8 sn): Cep Defteri'nin hikâyeli reklamı (lansman reklamının üçüncü sürümü).
 * Kullanıcı geri bildirimi (1 Aralık 2026): reklam gibi açılmasın, özellik listesi olmasın, satıcı sesi olmasın, gürültü
 * azalsın, Fıstık bir karakter olsun. İlk kare uygulama değil: sabah 7, yurt odası, Fıstık pijamasıyla uyuyor, telefonda
 * banka bildirimi. Taksit, fatura, abonelik bildirimleri yığılır; Fıstık uyanır, terler, yüzünü kapatır, bayılır (gözler x,
 * yıldızlar). VHS geri sarma ("◀◀ GERİ SAR"): sahne gerçekten geriye oynar. "Bir de Cep Defteri'yle": aynı sabah, aynı
 * bildirimler; Fıstık kupasıyla sakin. Bildirimler uygulamanın gerçek Yaklaşan kartındaki satırlarına uçar (✓), ardından
 * kullanılabilir para kartı: değişmedi, günde 250 TL. Fıstık yudumlar. Tek soru sonda, ardından ortak takip kartı.
 * Gerçek ekranlar: assets/ui-lansman/yaklasan.png ve ozet.png (tools/capture-lansman.mjs). Ses audio.py'deki cue_bildirim. */
function defineBildirim() {
  const U = 'assets/ui-lansman/';
  const INK = '#2A1E1A', ACC = '#AE4716', GOLD = '#FFD25A', RED = '#E04A3A', GREEN = '#2F8F5A';
  // Yaklaşan kartı (capture-lansman.mjs yaklasan): 358 × 390 css; satırların kart içindeki [üst, yükseklik]
  const YK = { w: 358, h: 390, rows: { muzik: [140, 61], kulaklik: [201, 79], telefon: [280, 60] }, btn: [262, 346] };
  const NOTES = [  // bildirimler: [satır, kalem, tutar] (uygulamadaki Yaklaşan satırlarıyla aynı)
    ['kulaklik', 'Kulaklık taksiti 3/6', '−415 TL'],
    ['telefon', 'Telefon faturası', '−350 TL'],
    ['muzik', 'Müzik aboneliği', '−60 TL'],
  ];
  const BANK = ['....oo....', '..oooooo..', 'oooooooooo', '..........', '.o..oo..o.', '.o..oo..o.', '.o..oo..o.', '..........', 'oooooooooo'];

  SCENES.bildirim = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const TIT = ev('tit', 1.92), TAK = ev('tak', 2.82), FAT = ev('fat', 3.55), ABO = ev('abo', 4.22), HEP = ev('hep', 5.05), UNU = ev('unu', 5.45);
    const FAINT = ev('faint', 5.75), RW = ev('rw', 6.85), RWE = ev('rwe', 7.75);
    const W1 = ev('w1', 10.35), W2 = ev('w2', 10.7), W3 = ev('w3', 11.05), LIST = ev('list', 11.42), HERO = ev('hero', 12.6);
    const DEG = ev('deg', 13.2), D250 = ev('d250', 14.33), SIP = ev('sip', 15.45), CTA = ev('cta', 15.85);
    const FOLLOW = ev('follow', 18.3), TAPF = ev('tapf', 20.75), DIM = ev('dim', 21.23);
    const THUD = FAINT + 0.32, CARD = LIST - 0.45;
    const FLY = NOTES.map((_, i) => LIST - 0.05 + i * 0.2);  // bildirim kartın satırına uçar (0,3 sn)

    const s = scene(t0, '#F7DEC8', o.wipe || [540, 1100], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';

    // ── oda (sabah) ──
    const room = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1920px' });
    el('div', 'abs', room, { left: '-60px', top: '-60px', width: '1200px', height: '2040px', background: 'linear-gradient(#FFEBD6, #F9DCC2 55%, #F2CDAF)' });
    pattern(room, 'rgba(174,71,22,.07)');
    // pencere: gün doğumu, güneş, bulut; perdeler
    const win = el('div', 'abs', room, { left: '70px', top: '560px', width: '330px', height: '360px', boxSizing: 'border-box', border: '14px solid #8A5A3C', background: 'linear-gradient(#9FD3F5, #CFE9F7 55%, #FFE2B8)', overflow: 'hidden' });
    const sun = el('div', 'abs', win, { left: '170px', top: '210px', width: '96px', height: '96px', borderRadius: '50%', background: '#FFD36B', boxShadow: '0 0 60px 20px rgba(255,211,107,.55)' });
    const cloud = el('div', 'abs', win, { left: '20px', top: '70px', width: '150px', height: '44px', borderRadius: '22px', background: 'rgba(255,255,255,.9)', boxShadow: '40px -16px 0 -4px rgba(255,255,255,.9)' });
    el('div', 'abs', win, { left: '137px', top: 0, width: '14px', height: '100%', background: '#8A5A3C' });
    el('div', 'abs', win, { left: 0, top: '160px', width: '100%', height: '14px', background: '#8A5A3C' });
    el('div', 'abs', room, { left: '40px', top: '548px', width: '64px', height: '410px', background: 'repeating-linear-gradient(90deg, #E9893C 0 16px, #D9772C 16px 32px)', borderRadius: '0 0 18px 18px' });
    el('div', 'abs', room, { left: '366px', top: '548px', width: '64px', height: '410px', background: 'repeating-linear-gradient(90deg, #D9772C 0 16px, #E9893C 16px 32px)', borderRadius: '0 0 18px 18px' });
    el('div', 'abs', room, { left: '24px', top: '536px', width: '424px', height: '18px', borderRadius: '9px', background: '#6E4630' });
    const beam = el('div', 'abs', room, { left: '120px', top: '900px', width: '820px', height: '720px', clipPath: 'polygon(0 0, 40% 0, 100% 100%, 46% 100%)', background: 'linear-gradient(rgba(255,231,170,.42), rgba(255,231,170,.05))', mixBlendMode: 'screen' });
    // duvar rafı ve küçük bitki
    el('div', 'abs', room, { left: '640px', top: '760px', width: '300px', height: '16px', background: '#8A5A3C', borderRadius: '6px' });
    el('div', 'abs', room, { left: '676px', top: '688px', width: '60px', height: '72px', background: '#C8955A', border: `5px solid ${INK}`, borderRadius: '6px 6px 14px 14px', boxSizing: 'border-box' });
    el('div', 'abs', room, { left: '672px', top: '640px', width: '70px', height: '56px', background: '#5FA35A', border: `5px solid ${INK}`, borderRadius: '50% 50% 30% 30%', boxSizing: 'border-box' });
    ['#4351A3', '#E04A3A', '#56661B'].forEach((c, i) => el('div', 'abs', room, { left: px(790 + i * 40), top: px(668 + (i === 1 ? 14 : 0)), width: '34px', height: px(92 - (i === 1 ? 14 : 0)), background: c, border: `4px solid ${INK}`, boxSizing: 'border-box' }));
    // karyola, yastık
    el('div', 'abs', room, { left: '210px', top: '1040px', width: '660px', height: '460px', boxSizing: 'border-box', border: `10px solid #4A2E1F`, borderRadius: '46px 46px 0 0', background: 'linear-gradient(#B07A52, #8E5E3E)' });
    el('div', 'abs', room, { left: '250px', top: '1086px', width: '580px', height: '12px', background: '#C89468' });
    el('div', 'abs', room, { left: '322px', top: '1180px', width: '436px', height: '150px', boxSizing: 'border-box', border: `8px solid #6B7AA8`, borderRadius: '60px', background: 'linear-gradient(#FFFFFF, #E3E8F6)' });
    // komodinler: solda çalar saat, sağda telefon
    [[-40, 236], [884, 236]].forEach(([x, w]) => {
      el('div', 'abs', room, { left: px(x), top: '1392px', width: px(w), height: '560px', boxSizing: 'border-box', border: `8px solid #4A2E1F`, background: '#A06E4A', zIndex: 2 });
      el('div', 'abs', room, { left: px(x - 10), top: '1376px', width: px(w + 20), height: '26px', boxSizing: 'border-box', border: `6px solid #4A2E1F`, background: '#BC875E', zIndex: 2 });
    });
    const clock = el('div', 'abs it', room, { left: '-4px', top: '1276px', width: '184px', height: '100px', boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: '14px', background: '#1E1A20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '76px', color: '#FF5A4A', zIndex: 3, textShadow: '0 0 12px rgba(255,90,74,.7)' });
    clock.innerHTML = '07<span>:</span>00';
    const colon = clock.querySelector('span');
    const phone = el('div', 'abs', room, { left: '936px', top: '1186px', width: '118px', height: '196px', boxSizing: 'border-box', border: `7px solid ${INK}`, borderRadius: '20px', background: '#2A2D3E', zIndex: 3, transformOrigin: '50% 100%' });
    const pscr = el('div', 'abs', phone, { left: '5px', top: '8px', right: '5px', bottom: '8px', borderRadius: '10px', background: '#CFE8FF' });
    el('div', 'abs', pscr, { left: '8px', right: '8px', top: '20px', height: '30px', borderRadius: '8px', background: '#FFFFFF' });
    const pglow = el('div', 'abs', room, { left: '850px', top: '1100px', width: '290px', height: '290px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(170,215,255,.75), rgba(170,215,255,0))', zIndex: 2, opacity: 0 });
    // titreşim çizgileri: telefonun iki yanında kısa çubuklar (bildirimin ne olduğu kancada görünmez, yalnız titreşim)
    const vib = [-1, 1].flatMap((side) => [0, 1].map((j) => el('div', 'abs', room, { left: px(side < 0 ? 900 - j * 24 : 1066 + j * 24), top: px(1236 + j * 18), width: '10px', height: px(96 - j * 36), borderRadius: '5px', background: INK, zIndex: 3, opacity: 0 })));

    // Fıstık (pijama) ve battaniye; uyurken z'ler, terlerken damlalar, bayılınca yıldızlar
    const FX = 540, FB = 1600, FW = 600, HEADY = 1250;  // HEADY: başın ortası
    const fs = new Mascot(room, { who: 'fistik', w: FW, outfit: 'pajama' });
    fs.root.style.zIndex = 1;
    el('div', 'abs', room, { left: '120px', top: '1440px', width: '840px', height: '560px', boxSizing: 'border-box', border: `9px solid #4A2E1F`, borderRadius: '50px 50px 0 0', background: 'repeating-conic-gradient(#F3A46A 0 25%, #F7C08F 0 50%) 0 0 / 84px 84px', zIndex: 2 });
    el('div', 'abs', room, { left: '129px', top: '1449px', width: '822px', height: '46px', borderRadius: '42px 42px 0 0', background: '#FFF4E6', zIndex: 2 });
    const zz = [0, 1, 2].map((i) => { const e = el('div', 'abs it', room, { fontSize: px(84 - i * 16), color: '#6B7AA8', zIndex: 4 }); e.textContent = 'z'; return e; });
    const sweats = [0, 1, 2].map(() => pixEl(room, SWEAT, SWEAT_C, 11, { left: 0, top: 0, display: 'none', zIndex: 4 }));
    const stars = [0, 1, 2].map(() => { const e = el('div', 'abs it', room, { fontSize: '64px', color: GOLD, textShadow: `3px 3px 0 ${INK}`, zIndex: 4, display: 'none' }); e.textContent = '★'; return e; });
    // kupa (Cep Defteri'li sabah): beyaz kupa, turuncu şerit, kahve, buhar
    const mug = el('div', 'abs', room, { width: '96px', height: '104px', zIndex: 3, display: 'none' });
    el('div', 'abs', mug, { left: 0, top: '10px', width: '76px', height: '94px', boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: '8px 8px 18px 18px', background: 'linear-gradient(#FFFFFF 0 46%, #E9893C 46% 64%, #FFFFFF 64%)' });
    el('div', 'abs', mug, { left: '64px', top: '30px', width: '34px', height: '44px', boxSizing: 'border-box', border: `6px solid ${INK}`, borderRadius: '0 18px 18px 0' });
    el('div', 'abs', mug, { left: '6px', top: '16px', width: '64px', height: '12px', borderRadius: '6px', background: '#6B3E22' });
    const steam = [0, 1].map((i) => el('div', 'abs', mug, { left: px(18 + i * 26), top: '-46px', width: '8px', height: '46px', borderRadius: '4px', background: 'rgba(255,255,255,.85)' }));

    // ── bildirimler (ekran katmanı) ──
    const BY = (i) => 676 + i * 140;
    const banners = NOTES.map(([row, title, amt]) => {
      const e = el('div', 'abs', s.root, { left: '86px', width: '908px', height: '126px', boxSizing: 'border-box', borderRadius: '34px', background: 'rgba(255,255,255,.96)', boxShadow: '0 18px 40px rgba(60,25,5,.22)', display: 'none', zIndex: 12, transformOrigin: '50% 50%' });
      const ic = el('div', 'abs', e, { left: '22px', top: '24px', width: '78px', height: '78px', borderRadius: '20px', background: '#2E5AAC', display: 'flex', alignItems: 'center', justifyContent: 'center' });
      ic.innerHTML = pix(BANK, { o: '#FFFFFF' }, 5);
      el('div', 'abs', e, { left: '124px', top: '14px', right: '30px', fontSize: '28px', fontWeight: 800, color: '#7A706A', letterSpacing: '.04em', display: 'flex', justifyContent: 'space-between' }).innerHTML = '<span>BANKA</span><span style="font-weight:600;letter-spacing:0">şimdi</span>';
      el('div', 'abs', e, { left: '124px', top: '50px', right: '30px', fontSize: '46px', fontWeight: 800, color: INK, display: 'flex', justifyContent: 'space-between', whiteSpace: 'nowrap' }).innerHTML = `<span>${title}</span><span style="color:${RED}">${amt}</span>`;
      return { e, row };
    });

    // ── uygulama kartları: Yaklaşan (satırlara ✓) ve kullanılabilir para (kanca kartı gibi) ──
    const YS = 1.75, YX = 540 - (YK.w * YS) / 2, YY = 640;
    const ycard = el('div', 'abs', s.root, { left: px(YX), top: px(YY), width: px(YK.w * YS), height: px(YK.h * YS), borderRadius: px(26 * YS), overflow: 'hidden', boxShadow: '0 30px 70px -20px rgba(60,25,5,.5)', zIndex: 11, display: 'none', transformOrigin: '90% 100%' });
    const yimg = el('img', '', ycard, { position: 'absolute', left: 0, top: 0, width: '100%' });
    yimg.src = U + 'yaklasan.png';
    const checks = Object.fromEntries(Object.entries(YK.rows).map(([k, [top, h]]) => {
      const c = el('div', 'abs', ycard, { left: px(YK.btn[0] * YS), top: px((top + h / 2 - 17) * YS), width: px((YK.btn[1] - YK.btn[0]) * YS), height: px(34 * YS), borderRadius: px(10 * YS), background: GREEN, color: '#FFFFFF', fontSize: px(17 * YS), fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transformOrigin: '50% 50%' });
      c.textContent = '✓ Ödendi';
      return [k, c];
    }));
    const HS = 960 / 358, CR = [16, 206, 358, 139], HX = 60, HY = 760;
    const heroSh = el('div', 'abs', s.root, { left: px(HX), top: px(HY), width: px(CR[2] * HS), height: px(CR[3] * HS), borderRadius: px(22 * HS), background: '#FFFCF6', boxShadow: '0 34px 80px -24px rgba(60,25,5,.5)', zIndex: 11, display: 'none' });
    const hero = el('img', '', s.root, { position: 'absolute', left: px(HX - CR[0] * HS), top: px(HY - CR[1] * HS), width: px(390 * HS), zIndex: 12, display: 'none',
      clipPath: `inset(${CR[1] * HS}px ${(390 - CR[0] - CR[2]) * HS}px ${(844 - CR[1] - CR[3]) * HS}px ${CR[0] * HS}px round ${22 * HS}px)` });
    hero.src = U + 'ozet.png';
    const ring = el('div', 'abs', s.root, { left: px(HX + (137 - 17 - CR[0]) * HS), top: px(HY + (310 - 13 - CR[1]) * HS), width: px((49 + 34) * HS), height: px((20 + 26) * HS), zIndex: 13, display: 'none' });
    ring.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 130 72" preserveAspectRatio="none" style="overflow:visible"><path d="M8 40 C 6 12, 60 4, 104 10 C 132 16, 128 58, 92 64 C 52 70, 8 64, 12 34 C 14 24, 30 14, 48 12" fill="none" stroke="${RED}" stroke-width="${(10 / HS).toFixed(2)}" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    const ringPath = ring.querySelector('path');
    const same = el('div', 'abs it', s.root, { left: px(HX + 560), top: px(HY + 64), padding: '0 18px 8px', background: GREEN, color: '#FFFFFF', fontSize: '60px', borderRadius: '14px', border: `5px solid ${INK}`, boxShadow: `4px 5px 0 ${INK}`, zIndex: 13, display: 'none', transformOrigin: '0 50%' });
    same.textContent = '✓ değişmedi';
    const spark = new Burst(s.root, { n: 16, t0: D250 + 0.3, ox: HX + (160 - CR[0]) * HS, oy: HY + (320 - CR[1]) * HS, colors: [GOLD, RED, '#FFFFFF'], speed: 560, grav: 800, life: 0.8, size: [12, 20], upBias: 0.6 });
    spark.ps.forEach((p) => (p.e.style.zIndex = 13));

    // ── VHS geri sarma ──
    const vhs = el('div', 'abs', s.root, { inset: 0, zIndex: 25, pointerEvents: 'none', display: 'none', background: 'repeating-linear-gradient(rgba(0,0,0,.16) 0 3px, transparent 3px 7px)' });
    const bands = [0, 1, 2].map(() => el('div', 'abs', vhs, { left: 0, right: 0, height: '46px', background: 'linear-gradient(rgba(255,255,255,0), rgba(255,255,255,.55), rgba(255,255,255,0))' }));
    const osd = el('div', 'abs it', s.root, { left: '70px', top: '300px', fontSize: '96px', color: '#FFFFFF', textShadow: `4px 4px 0 ${INK}`, zIndex: 26, display: 'none', whiteSpace: 'nowrap' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(42,30,26,.5)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#1A120E', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    const buzzAt = (w, ts) => ts.some((t) => w >= t && w < t + 0.4);
    const shakeX = (w) => 6 * Math.sin(w * 95);

    // ── kötü sabah (geri sarmada aynı fonksiyon geriye oynatılır) ──
    const drawWithout = (w) => {
      // telefon: bildirim geldikçe titrer ve parlar
      const buzzing = buzzAt(w, [0.0, 0.55, TIT, TAK, FAT, ABO]);
      phone.style.transform = `translateX(${buzzing ? shakeX(w) : 0}px) rotate(${buzzing ? Math.sin(w * 70) * 3 : 0}deg)`;
      vib.forEach((e, i) => (e.style.opacity = buzzing && Math.floor(w * 16 + i) % 2 ? 0.85 : 0));
      const lit = [0, TIT, TAK, FAT, ABO].some((t) => w >= t - 0.05 && w < t + 1.3) || w < 1.3;
      pglow.style.opacity = lit ? 0.9 : 0;
      pscr.style.background = lit ? '#CFE8FF' : '#2A2D3E';
      // bildirimler: ilki ilk karede hazır, diğerleri "fatura" ve "abonelik"te iner
      banners.forEach(({ e }, i) => {
        const at = [TAK, FAT, ABO][i];  // kancada bildirim yazısı yok: "Taksit"te ilki iner
        const q = E.back(prog(w, at, 0.35));
        const on = w >= at;
        e.style.display = on ? 'block' : 'none';
        if (!on) return;
        const jolt = w >= THUD && w < THUD + 0.3 ? Math.sin((w - THUD) * 60) * 10 * (1 - (w - THUD) / 0.3) : 0;
        e.style.top = px(BY(i) - (1 - q) * 170 + jolt);
        e.style.opacity = clamp(prog(w, at, 0.15));
        e.style.transform = `scale(${0.92 + 0.08 * q})`;
      });
      // Fıstık
      const awake = w >= FAT, panic = w >= ABO, palm = w >= HEP && w < FAINT, out = w >= UNU;
      const fq = E.inOut(prog(w, FAINT, 0.35));
      const jump = w >= FAT && w < FAT + 0.45 ? hop(w - FAT, 0.45, 70) : { y: 0, sx: 1, sy: 1 };
      const breathe = awake ? 1 : 1 + 0.025 * Math.sin(w * 3);
      const trem = panic && !out ? Math.sin(w * 80) * 4 : 0;
      fs.set(out ? 'thoughtful' : panic ? 'thoughtful' : awake ? 'curious' : 'calm', palm ? 'face' : null, out ? 'x' : panic || awake ? 'wide' : w >= TAK ? 'half' : 'closed');
      fs.put(FX + trem - fq * 30, FB - jump.y + fq * 150, { sx: jump.sx, sy: jump.sy * breathe, rot: -22 * fq });
      // z'ler (uyurken), ter (panikte), yıldızlar (bayılınca)
      zz.forEach((e, i) => {
        const ph = ((w + i * 0.55) % 1.65) / 1.65;
        const on = w < TAK;
        e.style.display = on ? 'block' : 'none';
        if (!on) return;
        e.style.left = px(FX + 170 + ph * 90 + i * 8); e.style.top = px(HEADY - 150 - ph * 200);
        e.style.opacity = Math.sin(Math.PI * ph);
      });
      sweats.forEach((e, i) => {
        const ph = ((w + i * 0.27) % 0.8) / 0.8;
        const on = panic && w < THUD;
        e.style.display = on ? 'block' : 'none';
        if (!on) return;
        e.style.left = px(FX + [-200, 170, 130][i]); e.style.top = px(HEADY - 120 + [10, -10, 40][i] + ph * 120);
        e.style.opacity = 1 - ph;
      });
      stars.forEach((e, i) => {
        const on = w >= THUD;
        e.style.display = on ? 'block' : 'none';
        if (!on) return;
        const a = (w - THUD) * 7 + (i * Math.PI * 2) / 3;
        e.style.left = px(FX - 60 + Math.cos(a) * 150 - 30); e.style.top = px(HEADY - 60 + 150 * 0.6 + Math.sin(a) * 40 - 40);
      });
      mug.style.display = 'none';
      colon.style.opacity = Math.floor(w * 2) % 2 ? 0.2 : 1;
    };

    // ── iyi sabah: aynı sabah, Cep Defteri'yle ──
    const drawWith = (lt) => {
      const shift = E.inOut(prog(lt, CARD - 0.1, 0.45)) * (1 - E.inOut(prog(lt, CTA, 0.45)));
      room.style.transform = `translateY(${shift * 150}px) scale(${1 - 0.06 * shift})`;
      const buzzing = buzzAt(lt, [W1, W2, W3]);
      phone.style.transform = `translateX(${buzzing ? shakeX(lt) * 0.6 : 0}px)`;
      vib.forEach((e) => (e.style.opacity = 0));
      const lit = [W1, W2, W3].some((t) => lt >= t - 0.05 && lt < t + 1.0);
      pglow.style.opacity = lit ? 0.7 : 0;
      pscr.style.background = lit ? '#CFE8FF' : '#2A2D3E';
      // bildirimler aynı yerden gelir, sonra Yaklaşan kartındaki satırlarına uçar
      banners.forEach(({ e, row }, i) => {
        const at = [W1, W2, W3][i];
        const q = E.back(prog(lt, at, 0.35)), fq = E.inOut(prog(lt, FLY[i], 0.3));
        const on = lt >= at && fq < 1;
        e.style.display = on ? 'block' : 'none';
        if (!on) return;
        const [top, h] = YK.rows[row];
        const tx = YX + ((YK.btn[0] + YK.btn[1]) / 2) * YS - 454, ty = YY + (top + h / 2) * YS - 61;
        e.style.top = px(lerp(BY(i) - (1 - q) * 170, ty, fq));
        e.style.left = px(lerp(86, tx, fq));
        e.style.opacity = clamp(prog(lt, at, 0.15)) * (1 - fq * 0.6);
        e.style.transform = `scale(${(0.92 + 0.08 * q) * (1 - 0.82 * fq)})`;
      });
      // Yaklaşan kartı: telefondan büyür; satırlara ✓; kullanılabilir para kartına yer açar
      const yin = E.back(prog(lt, CARD, 0.4)), yout = E.inOut(prog(lt, HERO - 0.1, 0.35));
      const yon = lt >= CARD && yout < 1;
      ycard.style.display = yon ? 'block' : 'none';
      if (yon) {
        ycard.style.transform = `translateY(${-yout * 700}px) scale(${0.25 + 0.75 * yin})`;
        ycard.style.opacity = clamp(prog(lt, CARD, 0.12)) * (1 - yout);
        NOTES.forEach(([row], i) => {
          const q = prog(lt, FLY[i] + 0.28, 0.25);
          checks[row].style.opacity = clamp(q * 4);
          checks[row].style.transform = `scale(${0.4 + 0.6 * E.back(q)})`;
        });
      }
      // kullanılabilir para: "değişmedi", "250"de kırmızı halka
      const hin = E.out(prog(lt, HERO, 0.4)), hout = E.inOut(prog(lt, CTA - 0.05, 0.3));
      const hon = lt >= HERO && hout < 1;
      hero.style.display = heroSh.style.display = ring.style.display = hon ? 'block' : 'none';
      if (hon) {
        const dy = (1 - hin) * 520 - hout * 80;
        [hero, heroSh, ring].forEach((e) => { e.style.transform = `translateY(${dy}px)`; e.style.opacity = clamp(prog(lt, HERO, 0.15)) * (1 - hout); });
        const rq = E.inOut(prog(lt, D250 - 0.05, 0.4));  // halka "250"de çizilir (kutu en-boyu viewBox'la aynı oranda: kalınlık sabit)
        ringPath.setAttribute('stroke-dashoffset', String(100 - 100 * rq));
        ringPath.style.opacity = rq > 0 ? 1 : 0;
      }
      const sq = prog(lt, DEG, 0.3);
      same.style.display = lt >= DEG && hout < 1 ? 'block' : 'none';
      same.style.transform = `translateY(${(1 - hin) * 520}px) scale(${0.4 + 0.6 * E.back(sq)}) rotate(-4deg)`;
      same.style.opacity = clamp(sq * 4) * (1 - hout);
      // Fıstık: uyanık, kupasıyla sakin; bildirimlere göz ucuyla bakar, "250"de keyiflenir, yudumlar
      const sip = prog(lt, SIP, 0.6), sipping = sip > 0 && sip < 1;
      const glance = [W1, W2, W3].some((t) => lt >= t && lt < t + 0.35);
      const cheer = lt >= D250 && lt < D250 + 0.7 ? hop(lt - D250, 0.7, 36) : hop(lt, 1.6, 6);
      const mood = lt >= CTA ? 'happy' : 'happy';
      const eyes = sipping ? 'closed' : glance ? 'half' : lt >= D250 && lt < D250 + 0.7 ? 'happy' : blink(lt, 0.3);
      fs.set(lt >= CTA ? 'curious' : mood, lt >= CTA + 0.6 ? (Math.floor(lt / 0.35) % 2 ? 'wave' : 'wave2') : null, lt >= CTA + 0.9 ? 'happy' : eyes);
      fs.put(FX, FB - cheer.y, { sx: cheer.sx, sy: cheer.sy });
      // kupa patilerin yanında; yudumda kalkar, buhar tüter
      const lift = sipping ? Math.sin(Math.PI * sip) * 60 : 0;
      mug.style.display = lt < CTA + 0.6 ? 'block' : 'none';
      mug.style.left = px(FX + 150); mug.style.top = px(FB - 280 - cheer.y - lift);
      mug.style.transform = `rotate(${sipping ? -18 * Math.sin(Math.PI * sip) : 0}deg)`;
      steam.forEach((e, i) => { const ph = ((lt + i * 0.4) % 1.2) / 1.2; e.style.opacity = 0.8 * Math.sin(Math.PI * ph); e.style.transform = `translate(${Math.sin(ph * 6 + i) * 6}px,${-ph * 30}px)`; });
      zz.forEach((e) => (e.style.display = 'none'));
      sweats.forEach((e) => (e.style.display = 'none'));
      stars.forEach((e) => (e.style.display = 'none'));
      colon.style.opacity = Math.floor(lt * 2) % 2 ? 0.2 : 1;
    };

    s.update = (lt) => {
      spark.update(lt);  // parçacıklar her karede güncellensin (yoksa ilk sahnede köşede görünürler)
      // güneş ve bulut yavaşça kayar
      sun.style.transform = `translateY(${-Math.min(lt, 22) * 2}px)`;
      cloud.style.transform = `translateX(${(lt * 6) % 260}px)`;
      beam.style.opacity = 0.9 + 0.1 * Math.sin(lt * 1.3);
      if (lt < RW) {
        room.style.transform = 'none';
        drawWithout(lt);
      } else if (lt < RWE) {  // geri sar: kötü sabah geriye oynar
        room.style.transform = `translateX(${Math.sin(lt * 140) * 5}px)`;
        drawWithout(lerp(RW, 0.25, E.inOut(prog(lt, RW, RWE - RW))));
        [ycard, hero, heroSh, ring, same].forEach((e) => (e.style.display = 'none'));
      } else {
        drawWith(lt);
      }
      if (lt < RWE) [ycard, hero, heroSh, ring, same].forEach((e) => (e.style.display = 'none'));
      // VHS katmanı ve ekran yazısı
      const vOn = lt >= RW - 0.04 && lt < RWE + 0.12;
      vhs.style.display = vOn ? 'block' : 'none';
      room.style.filter = vOn ? 'saturate(.55) contrast(1.15) hue-rotate(-12deg) brightness(1.04)' : 'none';
      bands.forEach((b, i) => { b.style.top = px(((lt * (900 + i * 170) + i * 600) % 2100) - 100); });
      const osdOn = lt >= RW && lt < RWE + 0.45;
      osd.style.display = osdOn ? 'block' : 'none';
      osd.innerHTML = lt < RWE ? '◀◀ GERİ SAR' : '▶ OYNAT';
      osd.style.opacity = lt < RWE ? (Math.floor(lt * 6) % 2 ? 1 : 0.75) : 1 - prog(lt, RWE + 0.25, 0.2);
      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
