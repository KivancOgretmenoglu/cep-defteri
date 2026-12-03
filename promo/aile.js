/* Aile boyu tuzağı (aile-boyu, ~25 sn; kavram: miktar zammı / "büyük paket her zaman ucuzdur" yanılgısı). İkinci sürüm:
 * kullanıcı geri bildirimi (3 Aralık 2026) "çok statik, daha dramatik ve dinamik olsun" → sabit tek kamera yerine çekim dizisi.
 *  1 kanca (0–2,95): ilk karede Ceviz havada, raftaki parlayan AİLE BOYU pakete atlıyor (hız çizgileri, eğik kamera); tepede
 *    kapar, paketi iki patisiyle başının üstünde tutarak iner, alt açıdan kahraman pozu; "ucuzdur"da yanaklar şişer.
 *  2 soru (2,95–5,66): kamçı geçiş; çapraz bölünmüş VS ekranı (mavi Ceviz + 1 kg, turuncu Fıstık + 2 × 500 g); fiyatlar ve
 *    "VS" çarparak gelir.
 *  3 karar (5,66–8,66): gerçek 3 sn sayım; kamera her kalp atışında bir Ceviz'e bir Fıstık'a yaklaşır, kırmızı kenar.
 *  4 cevap (8,66–11,6): iki yazar kasa; Fıstık'ınki 24,90 → 49,80 (yeşil), Ceviz'inki 52,90 (kırmızı), "+3,10 TL" damgası.
 *  5 dram (11,6–12,45): Ceviz'in yüzüne ani yakınlaşma, kırmızı ışınlar.
 *  6 araştırma (12,45–16,03): kamera raf boyunca kayar, Ceviz paketini göğsüne bastırıp koşar, tepede siren; her dört paketten
 *    biri kırmızı "PAHALI!", "4'te 1" ve altında kaynak hapı.
 *  7 ipucu (16,03–18,86): etikete dalış; hesap makinesine çarpı; ışık birim fiyat satırına iner; "yazmak zorunlu".
 *  8 kapanış (18,86–): Ceviz büyüteci patisinde rafı tarar, Fıstık el sallar; kapanış sorusu, ortak takip kartı (Fıstık
 *    yeniden el sallar, dokunuşta ikisi zıplar). Tutarlar örnek.
 * Olaylar: grab, land, puff, whip, taga, tagb, vs, count, zero, scan1, sum, scana, pricea, plus, drama, sci, siren, quart,
 * tip, calcx, dive, birim, law, cta, follow, tapf, dim. Ses audio.py'deki cue_aile. */
function defineAile() {
  const INK = '#1F2A44', RED = '#E04A3A', GREEN = '#2F8F5A', GOLD = '#FFD25A', BLUE = '#2E5AAC', ORANGE = '#E9893C';
  const PACK = ['.oooooooo.', 'oBBBBBBBBo', 'oBByyyyBBo', 'oByywwyyBo', 'oBywwwwyBo', 'oBywwwwyBo', 'oByywwyyBo', 'oBByyyyBBo', 'oBBBBBBBBo', 'orrrrrrrro', 'orrrrrrrro', 'oBBBBBBBBo', 'oBBBBBBBBo', '.oooooooo.'];
  const packC = (B, y = '#F2B63C', r = RED) => ({ o: INK, B, y, w: '#F6D58A', r });
  const MAK = packC(BLUE);
  const DECOR = [packC('#3F8F5A'), packC(ORANGE, '#FFF1C8'), packC('#9A6A3E'), packC('#7A4FA8', '#FFE08A'), packC('#C8343E', '#FFF1C8', BLUE)];
  const CALC = ['oooooooooo', 'oSSSSSSSSo', 'oSSSSSSSSo', 'oooooooooo', 'oKKoKKoKKo', 'oKKoKKoKKo', 'oooooooooo', 'oKKoKKoRRo', 'oKKoKKoRRo', 'oooooooooo'];
  const CALC_C = { o: INK, S: '#9FD8A8', K: '#E6EAF0', R: ORANGE };
  const SHELF = [935, 1295];  // raf tahtalarının üstü

  /** Market reyonu: duvar, floresan, iki raf (etiket şeritli), taban, zemin. W genişliğinde (kayan çekim için uzun) */
  function aisle(parent, W) {
    el('div', 'abs', parent, { left: 0, top: 0, width: px(W), height: '1920px', background: 'linear-gradient(#EEF4F6, #E1E9EC 60%, #D7E0E4)' });
    const tubes = [];
    for (let x = 180; x < W; x += 460) tubes.push(el('div', 'abs', parent, { left: px(x), top: '70px', width: '260px', height: '22px', borderRadius: '11px', background: '#FFFFFF', boxShadow: '0 0 40px 14px rgba(255,255,255,.9), 0 6px 0 #B9C4CA' }));
    el('div', 'abs', parent, { left: '20px', top: '600px', width: px(W - 40), height: '880px', background: '#C9D2D7', boxShadow: 'inset 0 0 0 10px #AEB9C0' });
    el('div', 'abs', parent, { left: '30px', top: '610px', width: px(W - 60), height: '860px', background: 'linear-gradient(#D6DEE2, #C5CFD4)' });
    SHELF.forEach((y) => {
      el('div', 'abs', parent, { left: '20px', top: px(y), width: px(W - 40), height: '30px', background: '#AEB9C0', boxShadow: 'inset 0 -8px 0 #8E9AA2' });
      el('div', 'abs', parent, { left: '20px', top: px(y + 30), width: px(W - 40), height: '52px', background: '#FFFFFF', boxShadow: 'inset 0 -4px 0 #D9DFE2' });
      for (let x = 58; x < W - 100; x += 112) {
        const tg = el('div', 'abs', parent, { left: px(x), top: px(y + 36), width: '88px', height: '40px', background: '#FFD84A', boxShadow: `inset 0 0 0 3px ${INK}` });
        el('div', 'abs', tg, { left: '8px', right: '8px', top: '9px', height: '8px', background: RED });
        el('div', 'abs', tg, { left: '8px', right: '30px', top: '25px', height: '5px', background: '#7A6A3A' });
      }
    });
    el('div', 'abs', parent, { left: '20px', top: '1377px', width: px(W - 40), height: '103px', background: '#7E8A92' });
    el('div', 'abs', parent, { left: 0, top: '1480px', width: px(W), height: '440px', background: 'repeating-linear-gradient(90deg, #CDD5D9 0 178px, #BFC8CD 178px 180px), #CDD5D9' });
    el('div', 'abs', parent, { left: 0, top: '1480px', width: px(W), height: '440px', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 108px, rgba(0,0,0,.08) 108px 110px)' });
    return { tubes };
  }
  /** Manga hız çizgileri: merkezde boşluk, dışa doğru beyaz ışınlar */
  const speedLines = (parent, cx, cy, col = 'rgba(255,255,255,.9)', z = 1) => el('div', 'abs', parent, { left: px(cx - 1500), top: px(cy - 1500), width: '3000px', height: '3000px', borderRadius: '50%', zIndex: z, pointerEvents: 'none',
    background: `repeating-conic-gradient(from 0deg, ${col} 0 2.2deg, rgba(255,255,255,0) 2.2deg 9deg)`, WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 14%, #000 34%)', maskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 14%, #000 34%)' });
  /** Dönen ışık huzmesi (parlama ya da dram arka planı) */
  const rays = (parent, cx, cy, r, col, z = 1) => el('div', 'abs', parent, { left: px(cx - r), top: px(cy - r), width: px(2 * r), height: px(2 * r), borderRadius: '50%', zIndex: z, pointerEvents: 'none',
    background: `repeating-conic-gradient(from 0deg, ${col} 0 9deg, rgba(0,0,0,0) 9deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)', maskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)' });
  const OUTLINE = (w, c) => `${w}px 0 0 ${c}, -${w}px 0 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}, ${w - 2}px ${w - 2}px 0 ${c}, -${w - 2}px ${w - 2}px 0 ${c}, ${w - 2}px -${w - 2}px 0 ${c}, -${w - 2}px -${w - 2}px 0 ${c}`;
  const FUR = '#A8683A', FURD = '#7E4A26';  // Ceviz'in kol ve pati rengi (sprite'tan)
  /** Mascot ile aynı kutu ve dönüşüm: içindeki çizim sprite biriminde (32 × 30) gövdeye oturur */
  const rigBox = (parent, w, z) => {
    const box = el('div', 'abs', parent, { left: 0, top: 0, width: px(w), height: px((w * 30) / 32), transformOrigin: '50% 100%', zIndex: z, pointerEvents: 'none', display: 'none' });
    const put = (cx, bottom, { sx = 1, sy = 1, rot = 0 } = {}) => {
      const st = box.style;
      st.left = px(cx - w / 2); st.top = px(bottom - (w * 30) / 32); st.transform = `rotate(${rot}deg) scale(${sx}, ${sy})`;
    };
    return { box, put, U: w / 32 };
  };
  /** Ceviz paketi iki patisiyle tutar (value.js'teki piksel uzuvlar): kollar omuzdan çıkar, patiler paketin kenarını kavrar,
   *  pati paketin üstünde kalır. mode 'up': başının üstüne kaldırır (kahraman pozu); 'hug': göğsüne bastırıp taşır. */
  function holdRig(parent, w, mode, z) {
    const r = rigBox(parent, w, z), U = r.U, up = mode === 'up';
    // gövdenin orta çizgisi x = 15 (burun, fındık, karın). 'up': paket rafta durduğu boyda (cz1 500 px'te 160 × 224),
    // alt kenarı kulak hizasının üstünde; 'hug': raftaki paketler boyunda, burnun altından ayak hizasına
    const PW = up ? 10.2 : 7.6, PH = PW * 1.4;  // paket 10 × 14 hücre
    const PX = 15 - PW / 2, PY = up ? -0.2 - PH : 16.0;  // 'up': patiler kulakların 5 hücre üstünde
    const pack = el('div', 'abs', r.box, { left: px(PX * U), top: px(PY * U), width: px(PW * U), height: px(PH * U) });
    pack.innerHTML = pix(PACK, MAK, (PW * U) / 10);
    const k = (PW * U) / 160;  // big1'deki "1 KG" yazısının ölçeği
    if (up) el('div', 'abs it', pack, { left: px(18 * k), right: px(18 * k), top: px(146 * k), textAlign: 'center', fontSize: px(40 * k), color: '#FFFFFF', lineHeight: px(30 * k) }).textContent = '1 KG';
    // [omuz, dirsek (denetim noktası), pati]: 'up'ta kollar sprite'ın "kollar yukarı" pozundaki yerden (başın solu, kuyruğun
    // sağı) çıkar, başın ve kuyruğun dışından kavis çizip paketin alt köşelerini kavrar;
    // 'hug'da kollar paketin iki yanından iner, patiler kırmızı kuşak hizasında yanları kavrar (amblem açık kalır)
    const arms = up
      ? [[[6.5, 13.0], [3.0, 6.0], [PX + 0.7, PY + PH - 0.4]], [[27.2, 12.8], [29.5, 5.0], [PX + PW - 0.7, PY + PH - 0.4]]]
      : [[[9.4, 17.6], [8.4, 21.6], [PX + 0.4, PY + 0.68 * PH]], [[19.6, 17.6], [20.9, 21.6], [PX + PW - 0.4, PY + 0.68 * PH]]];
    const am = new Map(), pw = new Map();
    arms.forEach(([S, E, P]) => { limbCurve(am, S, E, P, up ? 1.9 : 2.1, FUR); limbDisk(pw, P[0], P[1], up ? 1.55 : 1.35, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD); });
    el('div', 'abs', r.box, { inset: 0 }).innerHTML = limbSVG([{ cells: am }, { cells: pw }]);
    const c0 = [(PX + PW / 2) * U, (PY + PH / 2) * U];
    // paketin merkezi (sahne koordinatı; kutunun dönüşümü yok sayılır): parıltı ve yıldız onu izler
    return { ...r, center: (cx, bottom) => [cx - w / 2 + c0[0], bottom - (w * 30) / 32 + c0[1]] };
  }
  /** Dedektif Ceviz'in büyüteci sol patisinde: kol omuzdan çıkar, dirsekten kalkar, pati sapı kavrar; cam tarar gibi kıpırdar.
   *  Cam ve altın çerçeve tek katman (kontur yalnız dışta); sap çerçevenin üstünden çıkar, pati sapın ucunu kavrar. */
  function loupeRig(parent, w, z) {
    const r = rigBox(parent, w, z);
    const D = [0.65, 0.76], R = 3.5;  // sapın yönü (aşağı-sağ), cam yarıçapı
    const draw = (dx, dy) => {
      const C = [2.4 + dx, 8.6 + dy], at = (k) => [C[0] + D[0] * k, C[1] + D[1] * k];
      const P = at(R + 3.4);
      const am = new Map(), hd = new Map(), lens = new Map(), pw = new Map();
      limbCurve(am, [8.8, 17.6], [5.2, 18.8], P, 2.0, FUR);
      limbCurve(hd, at(R - 0.5), at(R + 1.7), at(R + 3.9), 1.8, '#6B3E22');
      limbDisk(lens, C[0], C[1], R, (i, j) => {
        const u = i + 0.5 - C[0], v = j + 0.5 - C[1], d = Math.hypot(u, v);
        if (d > R - 1.05) return '#E9A93A';  // çerçeve
        return u + v < -1.6 && d > R - 2.3 ? '#FFFFFF' : '#BFE0F5';  // cam ve parıltı
      });
      limbDisk(pw, P[0], P[1], 1.45, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD);
      r.box.innerHTML = limbSVG([{ cells: am }, { cells: lens }, { cells: hd }, { cells: pw }]);
    };
    return { ...r, draw };
  }

  SCENES.aile = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const GRAB = ev('grab', 0.35), LAND = ev('land', 0.6), PUFF = ev('puff', 2.25), WHIP = ev('whip', 2.95), TAGA = ev('taga', 3.57), TAGB = ev('tagb', 4.57), VS = ev('vs', 5.2);
    const COUNT = ev('count', 5.66), ZERO = ev('zero', 8.66), SCAN1 = ev('scan1', 8.85), SUM = ev('sum', 9.45), SCANA = ev('scana', 10.4), PRICEA = ev('pricea', 10.59);
    const PLUS = ev('plus', 11.12), DRAMA = ev('drama', 11.6), SCI = ev('sci', 12.45), SIREN = ev('siren', 13.43), QUART = ev('quart', 14.03);
    const TIP = ev('tip', 16.03), CALCX = ev('calcx', 16.5), DIVE = ev('dive', 17.15), BIRIM = ev('birim', 17.75), LAW = ev('law', 18.2);
    const CTA = ev('cta', 18.86), FOLLOW = ev('follow', 21.5), TAPF = ev('tapf', 23.95), DIM = ev('dim', 24.43);

    const s = scene(t0, '#E6EEF1', o.wipe || [540, 1200], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';
    const shot = (bg = 'transparent') => el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: bg });
    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');

    // ═══ 1 · kanca: atlayış ═══
    const S1 = shot();
    const w1 = el('div', 'abs', S1, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1500px' });
    const a1 = aisle(w1, 1080);
    [[60, 0], [175, 1], [690, 2], [800, 3], [910, 4]].forEach(([x, ci]) => pixEl(w1, PACK, DECOR[ci], 9, { left: px(x), top: px(SHELF[0] - 126) }));
    [[60, 2], [165, 3], [700, 0], [810, 1], [920, 2]].forEach(([x, ci]) => pixEl(w1, PACK, DECOR[ci], 9, { left: px(x), top: px(SHELF[1] - 126) }));
    pixEl(w1, PACK, MAK, 11, { left: '560px', top: px(SHELF[1] - 154) }); pixEl(w1, PACK, MAK, 11, { left: '676px', top: px(SHELF[1] - 154) });
    const glow1 = rays(w1, 420, SHELF[0] - 112, 420, 'rgba(255,214,90,.55)', 2);
    const sl1 = speedLines(w1, 420, 1100, 'rgba(255,255,255,.8)', 3);
    const big1 = pixEl(w1, PACK, MAK, 16, { left: 0, top: 0, zIndex: 6 });
    el('div', 'abs it', big1, { left: '18px', right: '18px', top: '146px', textAlign: 'center', fontSize: '40px', color: '#FFFFFF', lineHeight: '30px' }).textContent = '1 KG';
    const burst1 = el('div', 'abs it', w1, { width: '200px', height: '200px', display: 'flex', zIndex: 7, alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '42px', lineHeight: '38px', color: RED, background: GOLD, clipPath: 'polygon(50% 0%, 61% 18%, 82% 10%, 79% 32%, 100% 38%, 84% 54%, 96% 74%, 74% 76%, 70% 98%, 52% 84%, 34% 100%, 29% 78%, 6% 80%, 16% 58%, 0% 40%, 21% 33%, 16% 10%, 38% 18%)' });
    burst1.innerHTML = 'AİLE<br>BOYU!';
    const cz1 = new Mascot(w1, { who: 'ceviz', w: 500 });
    cz1.root.style.zIndex = 5;
    const lift1 = holdRig(w1, 500, 'up', 6);  // kaptıktan sonra paket iki patisinde, başının üstünde
    const dust = new Burst(w1, { n: 12, t0: LAND, ox: 400, oy: 1650, colors: ['#FFFFFF', '#DDE4E8', '#C2CBD0'], speed: 420, grav: 500, life: 0.6, size: [14, 24], upBias: 0.25 });
    const spark1 = new Burst(w1, { n: 16, t0: GRAB, ox: 420, oy: 935, colors: [GOLD, '#FFFFFF', RED], speed: 620, grav: 700, life: 0.75, size: [12, 20], upBias: 0.4 });
    [dust, spark1].forEach((b) => b.ps.forEach((p) => (p.e.style.zIndex = 8)));
    const flash1 = el('div', 'abs', S1, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 9, pointerEvents: 'none' });

    // ═══ 2–3 · VS ekranı ve karar anı ═══
    const S2 = shot(INK);
    const w2 = el('div', 'abs', S2, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1200px' });
    const half = (pts, col) => el('div', 'abs', w2, { inset: 0, background: `radial-gradient(rgba(255,255,255,.16) 3px, rgba(0,0,0,0) 3.6px) 0 0 / 24px 24px, ${col}`, clipPath: `polygon(${pts})` });
    const pL = half('0 0, 700px 0, 380px 1920px, 0 1920px', BLUE), pR = half('700px 0, 1080px 0, 1080px 1920px, 380px 1920px', ORANGE);
    el('div', 'abs', w2, { inset: 0, background: '#FFFFFF', clipPath: 'polygon(690px 0, 716px 0, 396px 1920px, 370px 1920px)' });  // çapraz ayırıcı
    const czV = new Mascot(w2, { who: 'ceviz', w: 620 }), fsV = new Mascot(w2, { who: 'fistik', w: 600 });
    const bigV = pixEl(w2, PACK, MAK, 18, { left: 0, top: 0, zIndex: 4 });
    el('div', 'abs it', bigV, { left: '20px', right: '20px', top: '164px', textAlign: 'center', fontSize: '46px', color: '#FFFFFF', lineHeight: '34px' }).textContent = '1 KG';
    const smV = [0, 1].map(() => { const e = pixEl(w2, PACK, MAK, 12, { left: 0, top: 0, zIndex: 4 }); el('div', 'abs it', e, { left: '8px', right: '8px', top: '108px', textAlign: 'center', fontSize: '30px', color: '#FFFFFF', lineHeight: '24px' }).textContent = '500 G'; return e; });
    const tag = (txt, sub, col) => {
      const e = el('div', 'abs it', S2, { left: 0, top: 0, padding: '0 26px 10px', background: '#FFFFFF', border: `8px solid ${INK}`, borderRadius: '20px', boxShadow: `10px 12px 0 ${INK}`, color: col, fontSize: '128px', lineHeight: '124px', whiteSpace: 'nowrap', display: 'none', zIndex: 6, transformOrigin: '50% 50%', textAlign: 'center' });
      e.innerHTML = `${txt}<div style="font-size:52px;line-height:46px;color:${INK}">${sub}</div>`;
      return e;
    };
    const tagA = tag('52,90 TL', '1 kg AİLE BOYU', BLUE), tagB = tag('24,90 TL', 'tanesi · 2 tane', '#C2611A');
    const vs = el('div', 'abs it', S2, { left: '400px', top: '1010px', width: '300px', textAlign: 'center', fontSize: '230px', lineHeight: '200px', color: GOLD, display: 'none', zIndex: 7, transformOrigin: '50% 50%', textShadow: `${OUTLINE(8, INK)}, 14px 16px 0 ${RED}` });
    vs.textContent = 'VS';
    const bolts = [[-1, 110, 960], [1, 700, 1150]].map(([d, x, y]) => el('div', 'abs', S2, { left: px(x), top: px(y), width: '90px', height: '170px', background: GOLD, clipPath: 'polygon(40% 0, 100% 0, 62% 42%, 92% 42%, 18% 100%, 40% 54%, 6% 54%)', display: 'none', zIndex: 5, transform: `scaleX(${d})` }));
    const sweatV = [0, 1].map(() => pixEl(S2, SWEAT, SWEAT_C, 12, { left: 0, top: 0, display: 'none', zIndex: 8 }));
    const vign = el('div', 'abs', S2, { inset: 0, background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(224,74,58,.75) 100%)', opacity: 0, zIndex: 9, pointerEvents: 'none' });
    const cdg = el('div', 'abs', S2, { left: 0, right: 0, top: '540px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 10 });
    const ring = el('div', '', cdg, { position: 'relative', width: '150px', height: '150px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '14px', top: '14px', width: '122px', height: '122px', borderRadius: '50%', background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '108px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: INK, border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:80px;color:#fff">KARAR VER</div><div style="font-size:58px;color:${GOLD}">Hangisi daha ucuz?</div>`;

    // ═══ 4 · kasa: iki yazar kasa ═══
    const S4 = shot('#2A3348');
    const w4 = el('div', 'abs', S4, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1000px' });
    el('div', 'abs', w4, { inset: 0, background: 'linear-gradient(#3A4560, #2A3348 55%, #1E2638)' });
    el('div', 'abs', w4, { left: 0, right: 0, top: '1250px', height: '670px', background: 'repeating-linear-gradient(90deg, #4A5570 0 178px, #434D66 178px 180px)' });
    const reg = (x, lane, col) => {
      const g = el('div', 'abs', w4, { left: px(x), top: '640px', width: '440px', height: '600px' });
      const sign = el('div', 'abs it', g, { left: '120px', top: '0px', width: '200px', height: '76px', borderRadius: '12px', background: col, border: `5px solid ${INK}`, boxSizing: 'border-box', color: '#FFFFFF', fontSize: '58px', lineHeight: '64px', textAlign: 'center' });
      sign.textContent = `KASA ${lane}`;
      el('div', 'abs', g, { left: '214px', top: '76px', width: '12px', height: '70px', background: '#7E8A92' });
      el('div', 'abs', g, { left: '30px', top: '146px', width: '380px', height: '300px', borderRadius: '24px', background: '#5E6670', border: `7px solid ${INK}`, boxSizing: 'border-box', boxShadow: 'inset 0 -16px 0 #4A5158' });
      const lcd = el('div', 'abs it', g, { left: '56px', top: '172px', width: '328px', height: '128px', borderRadius: '12px', background: '#14241A', border: `5px solid ${INK}`, boxSizing: 'border-box', color: '#7CFF9A', fontSize: '104px', lineHeight: '116px', textAlign: 'right', padding: '0 18px', textShadow: '0 0 12px rgba(124,255,154,.7)', overflow: 'hidden' });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) el('div', 'abs', g, { left: px(66 + c * 62), top: px(322 + r * 52), width: '48px', height: '38px', borderRadius: '8px', background: c === 4 ? (r ? GREEN : RED) : '#D9DFE2', boxShadow: 'inset 0 -5px 0 rgba(0,0,0,.25)' });
      el('div', 'abs', g, { left: '-20px', top: '446px', width: '480px', height: '80px', background: 'repeating-linear-gradient(90deg, #1E2638 0 26px, #2A3348 26px 52px)', border: `6px solid ${INK}`, boxSizing: 'border-box', borderRadius: '10px' });  // bant
      return { g, lcd };
    };
    const RA = reg(40, 1, BLUE), RB = reg(600, 2, ORANGE);
    const czK = new Mascot(w4, { who: 'ceviz', w: 560 }), fsK = new Mascot(w4, { who: 'fistik', w: 540 });
    const bigK = pixEl(w4, PACK, MAK, 10, { left: '150px', top: '1032px', zIndex: 3 });
    const smK = [0, 1].map((i) => pixEl(w4, PACK, MAK, 7, { left: px(700 + i * 90), top: '1060px', zIndex: 3 }));
    const stampK = el('div', 'abs it', S4, { left: '70px', top: '960px', padding: '0 22px 6px', border: `9px solid ${RED}`, borderRadius: '16px', color: RED, background: 'rgba(255,255,255,.95)', fontSize: '110px', lineHeight: '118px', zIndex: 8, display: 'none', whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
    stampK.textContent = '+3,10 TL';
    const okK = el('div', 'abs it', S4, { left: '640px', top: '960px', padding: '0 22px 6px', border: `9px solid ${GREEN}`, borderRadius: '16px', color: GREEN, background: 'rgba(255,255,255,.95)', fontSize: '92px', lineHeight: '100px', zIndex: 8, display: 'none', whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
    okK.textContent = 'UCUZ ✓';
    const flash4 = el('div', 'abs', S4, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 9, pointerEvents: 'none' });

    // ═══ 5 · dram: Ceviz'in yüzüne ani yakınlaşma ═══
    const S5 = shot('#7A1010');
    const raysD = rays(S5, 540, 900, 1500, 'rgba(255,90,70,.55)', 1);
    const czD = new Mascot(S5, { who: 'ceviz', w: 2000 });
    czD.root.style.zIndex = 2;
    el('div', 'abs', S5, { inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(20,0,0,.8) 100%)', zIndex: 3 });

    // ═══ 6 · araştırma: raf boyunca kayan kamera, siren, her dört paketten biri ═══
    const S6 = shot();
    const LONG = 3600;
    const w6 = el('div', 'abs', S6, { left: 0, top: 0, width: px(LONG), height: '1920px' });
    aisle(w6, LONG);
    const redPacks = [];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 28; i++) {
      const x = 60 + i * 124, bad = i % 4 === 3;
      const e = pixEl(w6, PACK, bad ? MAK : DECOR[(i + row) % 4], 10, { left: px(x), top: px(SHELF[row] - 140), transformOrigin: '50% 100%' });
      if (bad) redPacks.push({ e, x: x + 50, row });
    }
    const pTags = redPacks.map(({ x, row }) => { const t = el('div', 'abs it', w6, { left: px(x - 80), top: px(SHELF[row] - 210), padding: '0 12px 4px', background: RED, border: `4px solid ${INK}`, borderRadius: '10px', color: '#FFFFFF', fontSize: '40px', display: 'none', transform: 'rotate(-6deg)', zIndex: 3 }); t.textContent = 'PAHALI!'; return t; });
    const czR = new Mascot(S6, { who: 'ceviz', w: 440 });
    czR.root.style.zIndex = 4;
    const carry6 = holdRig(S6, 440, 'hug', 5);  // paket göğsünde, iki patisiyle sarılmış
    show(carry6.box, true);
    const siren = el('div', 'abs', S6, { left: '480px', top: '150px', width: '120px', height: '92px', zIndex: 6 });
    el('div', 'abs', siren, { left: '10px', top: '0px', width: '100px', height: '74px', borderRadius: '50px 50px 8px 8px', background: RED, border: `6px solid ${INK}`, boxSizing: 'border-box' });
    el('div', 'abs', siren, { left: '0', top: '70px', width: '120px', height: '22px', borderRadius: '6px', background: INK });
    const beam = el('div', 'abs', S6, { left: '-460px', top: '-800px', width: '2000px', height: '2000px', borderRadius: '50%', zIndex: 5, pointerEvents: 'none', display: 'none',
      background: 'conic-gradient(from 0deg, rgba(255,60,40,.38) 0 24deg, rgba(255,60,40,0) 24deg 180deg, rgba(255,60,40,.38) 180deg 204deg, rgba(255,60,40,0) 204deg 360deg)', mixBlendMode: 'multiply' });
    const quart = el('div', 'abs it', S6, { left: 0, right: 0, top: '280px', textAlign: 'center', fontSize: '200px', lineHeight: '180px', color: '#FFFFFF', display: 'none', zIndex: 7, transformOrigin: '50% 50%', textShadow: `${OUTLINE(8, INK)}, 14px 16px 0 ${RED}` });
    quart.innerHTML = `4'te <span style="color:${RED}">1</span>`;
    // kaynak: "4'te 1"in hemen altında, koyu hap üstünde iki satır (altyazı y 590'dan önce biter)
    const src6 = el('div', 'abs', S6, { left: '60px', right: '60px', top: '474px', padding: '8px 0 10px', borderRadius: '16px', background: 'rgba(20,26,40,.88)', textAlign: 'center', fontSize: '33px', lineHeight: '40px', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', zIndex: 7, display: 'none' });
    src6.innerHTML = `Kaynak: Banerjee 2026 · Victoria University of Wellington<br><span style="color:${GOLD}">Yeni Zelanda süpermarketleri · ürünlerin %26'sı</span>`;

    // ═══ 7 · ipucu: etikete dalış ═══
    const S7 = shot('#2A3348');
    const w7 = el('div', 'abs', S7, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1260px' });
    el('div', 'abs', w7, { inset: 0, background: 'linear-gradient(#C9D2D7, #B5C0C6)' });
    el('div', 'abs', w7, { left: 0, right: 0, top: '700px', height: '700px', background: '#FFFFFF', boxShadow: `0 0 0 8px ${INK}` });  // raf şeridi (yakın)
    const bigLabel = (x, name, price, unit, good) => {
      const c = el('div', 'abs', w7, { left: px(x), top: '740px', width: '470px', height: '620px', boxSizing: 'border-box', borderRadius: '10px', background: '#FFFFFF', border: `7px solid ${INK}`, overflow: 'hidden' });
      el('div', 'abs', c, { left: 0, right: 0, top: 0, height: '110px', background: '#FFD84A', borderBottom: `6px solid ${INK}`, fontSize: '50px', fontWeight: 800, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }).textContent = name;
      el('div', 'abs it', c, { left: 0, right: 0, top: '150px', textAlign: 'center', fontSize: '210px', lineHeight: '190px', color: RED }).textContent = price;
      el('div', 'abs', c, { left: 0, right: 0, top: '350px', textAlign: 'center', fontSize: '46px', fontWeight: 800, color: '#5E6670' }).textContent = 'TL';
      const u = el('div', 'abs', c, { left: '18px', right: '18px', top: '470px', height: '110px', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: 800, color: INK, lineHeight: 1.15 });
      u.innerHTML = `<span>Birim fiyat</span><b style="font-size:50px;color:${good ? GREEN : RED}">${unit}</b>`;
      return { c, u };
    };
    const LA = bigLabel(40, 'MAKARNA 1 KG', '52,90', '52,90 TL/kg', false), LB = bigLabel(570, 'MAKARNA 500 G', '24,90', '49,80 TL/kg', true);
    const calc = pixEl(S7, CALC, CALC_C, 22, { left: '430px', top: '1440px', display: 'none', zIndex: 5, transformOrigin: '50% 50%' });
    const calcX = el('div', 'abs it', S7, { left: '400px', top: '1380px', width: '280px', height: '280px', textAlign: 'center', fontSize: '300px', lineHeight: '280px', color: RED, display: 'none', zIndex: 6, textShadow: `6px 6px 0 ${INK}` });
    calcX.textContent = '✕';
    const dimL = el('div', 'abs', S7, { inset: 0, zIndex: 4, pointerEvents: 'none', opacity: 0, background: 'rgba(10,14,28,.62)', clipPath: 'polygon(0 0, 1080px 0, 1080px 1920px, 0 1920px, 0 1350px, 1066px 1350px, 1066px 1180px, 14px 1180px, 14px 1350px, 0 1350px)' });  // birim fiyat şeridi açık kalır
    const law = el('div', 'abs', S7, { left: '90px', right: '90px', top: '1385px', textAlign: 'center', padding: '14px 18px', borderRadius: '18px', background: GOLD, border: `6px solid ${INK}`, color: INK, fontSize: '42px', fontWeight: 800, zIndex: 7, display: 'none', transformOrigin: '50% 50%' });
    law.textContent = 'Etikette birim fiyat yazmak zorunlu';

    // ═══ 8 · kapanış: dedektif Ceviz ═══
    const S8 = shot();
    const w8 = el('div', 'abs', S8, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1300px' });
    aisle(w8, 1080);
    [[60, 0], [175, 1], [690, 2], [800, 3], [910, 4]].forEach(([x, ci]) => pixEl(w8, PACK, DECOR[ci], 9, { left: px(x), top: px(SHELF[0] - 126) }));
    [[60, 2], [165, 3], [430, 0], [560, 4], [700, 0], [810, 1], [920, 2]].forEach(([x, ci]) => pixEl(w8, PACK, DECOR[ci], 9, { left: px(x), top: px(SHELF[1] - 126) }));
    const cz8 = new Mascot(w8, { who: 'ceviz', w: 470 }), fs8 = new Mascot(w8, { who: 'fistik', w: 440 });
    const loupe8 = loupeRig(w8, 470, 8);  // büyüteç Ceviz'in sol patisinde
    show(loupe8.box, true);

    // ═══ katmanlar üstü: geçiş flaşı, karartma, takip kartı ═══
    const flashG = el('div', 'abs', s.root, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 19, pointerEvents: 'none' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,26,40,.55)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#0E1220', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    const beats = [];  // kalp atışı (audio.py ile aynı takvim): sayımda hızlanır
    for (let t = COUNT + 0.05, k = 0; t < ZERO - 0.1; t += Math.max(0.42, 0.6 - 0.03 * k), k++) beats.push(t);
    const money = (v) => v.toFixed(2).replace('.', ',');

    s.update = (lt) => {
      [dust, spark1].forEach((b) => b.update(lt));
      const whip = (a, d = 0.22) => E.inOut(prog(lt, a, d));
      flashG.style.opacity = Math.max(lt >= ZERO && lt < ZERO + 0.14 ? 1 - (lt - ZERO) / 0.14 : 0, lt >= DRAMA && lt < DRAMA + 0.1 ? 0.9 * (1 - (lt - DRAMA) / 0.1) : 0);

      // ═══ 1 · kanca ═══
      const on1 = lt < WHIP + 0.22;
      show(S1, on1);
      if (on1) {
        const wk = whip(WHIP);
        S1.style.transform = `translateX(${-1080 * wk}px)`; S1.style.filter = wk > 0 && wk < 1 ? `blur(${8 * Math.sin(Math.PI * wk)}px)` : 'none';
        const jumpK = clamp(lt / GRAB), fallK = prog(lt, GRAB, LAND - GRAB), air = lt < LAND;
        // tepe (GRAB) anında başın üstündeki paket raftaki paketle aynı yerde ve boyda: kapış kesintisiz
        const yAir = lt < GRAB ? lerp(1590, 1406, E.out(jumpK)) : lerp(1406, 1650, fallK ** 2);
        const squash = lt >= LAND && lt < LAND + 0.25 ? 1 - 0.18 * Math.sin(Math.PI * prog(lt, LAND, 0.25)) : 1;
        const puff = lt >= PUFF && lt < PUFF + 0.6 ? 1 + 0.08 * Math.sin(Math.PI * prog(lt, PUFF, 0.6)) : 1;
        const cx = lt < GRAB ? lerp(330, 435, E.out(jumpK)) : lerp(435, 400, fallK);
        const held = lt >= GRAB;  // kaparken flaş: raftaki paket patilerdeki pakete geçer
        const cy = air ? yAir : 1650, tf = { sx: (2 - squash) * puff, sy: squash * puff, rot: air ? (lt < GRAB ? -8 * (1 - E.out(jumpK)) : 5 * Math.sin(Math.PI * fallK)) : 0 };
        cz1.set(air && !held ? 'celebrate' : 'happy', held ? null : 'up', air ? 'wide' : lt >= PUFF ? 'happy' : 'mood');  // celebrate pozunda kollar sprite'ta: tutarken kolsuz poz + çizili kollar
        cz1.put(cx, cy, tf);
        show(big1, !held); show(lift1.box, held);
        if (held) lift1.put(cx, cy, tf);
        big1.style.transform = `translate(340px,${SHELF[0] - 224}px)`;
        const [pcx, pcy] = held ? lift1.center(cx, cy) : [420, SHELF[0] - 112];
        glow1.style.transform = `translate(${pcx - 420}px,${pcy - (SHELF[0] - 112)}px) rotate(${lt * 40}deg)`;
        glow1.style.opacity = held ? 0.55 + 0.2 * Math.sin(lt * 6) : 1;
        const bq = E.back(prog(lt, GRAB + 0.05, 0.3));
        show(burst1, lt >= GRAB + 0.05, 'flex');
        burst1.style.transform = `translate(${pcx + 50}px,${pcy - 172}px) rotate(${10 + Math.sin(lt * 3) * 6}deg) scale(${bq})`;
        sl1.style.opacity = lt < LAND ? 1 : Math.max(0, 1 - (lt - LAND) / 0.3);
        sl1.style.transform = `rotate(${lt * 30}deg)`;
        const camZ = lt < LAND ? 1.18 - 0.05 * jumpK : lerp(1.13, 1.3, E.inOut(prog(lt, LAND, WHIP - LAND)));
        const camR = lt < LAND ? -4 : lerp(-4, 2, E.inOut(prog(lt, LAND, 1.2)));
        w1.style.transform = `translate(${shake(lt, LAND, 12, 0.3)}px,${shake(lt, GRAB, 8, 0.2)}px) rotate(${camR}deg) scale(${camZ})`;
        flash1.style.opacity = lt >= GRAB && lt < GRAB + 0.1 ? 0.8 * (1 - (lt - GRAB) / 0.1) : 0;
        a1.tubes.forEach((t, i) => (t.style.opacity = (lt * 1000 + i * 700) % 4100 < 70 ? 0.55 : 1));
      }

      // ═══ 2–3 · VS ve karar ═══
      const on2 = lt >= WHIP && lt < ZERO + 0.02;
      show(S2, on2);
      if (on2) {
        const wk = whip(WHIP);
        let beat = -9, bi = -1;
        beats.forEach((t, i) => { if (lt >= t) { beat = t; bi = i; } });
        const counting = lt >= COUNT && lt < ZERO;
        const kick = counting ? 1 + 0.025 * Math.exp(-(lt - beat) * 10) : 1;
        const side = counting && bi >= 0 ? (bi % 2 ? 1 : -1) : 0;  // her vuruşta bir yana: Ceviz (sol) / Fıstık (sağ)
        const ping = counting ? E.out(clamp((lt - beat) / 0.25)) : 0;
        const z = counting ? 1.08 + 0.05 * ping : 1;
        const sh = shake(lt, TAGA, 14, 0.25) + shake(lt, TAGB, 14, 0.25) + shake(lt, VS, 22, 0.35);
        w2.style.transform = `translateX(${1080 * (1 - wk) + sh - side * 70 * ping}px) scale(${z * kick})`;
        S2.style.filter = wk > 0 && wk < 1 ? `blur(${8 * Math.sin(Math.PI * wk)}px)` : 'none';
        pL.style.backgroundPosition = `${lt * 40}px ${lt * 20}px, 0 0`; pR.style.backgroundPosition = `${-lt * 40}px ${lt * 20}px, 0 0`;
        const cIn = E.back(prog(lt, WHIP + 0.15, 0.35)), fIn = E.back(prog(lt, TAGB - 0.1, 0.35));
        const cX = lerp(-200, 300, cIn), fX = lerp(1300, 800, fIn);
        czV.set(counting ? 'happy' : 'celebrate', 'up', counting ? 'mood' : 'happy');
        czV.put(cX, 1720 - hop(lt, 0.9, 10).y, { sx: kick, sy: kick });
        fsV.set(counting ? 'thoughtful' : 'happy', 'up', counting ? 'half' : 'mood');
        fsV.put(fX, 1720 - hop(lt + 0.3, 0.9, 10).y, { flip: true, sx: kick, sy: kick });
        bigV.style.transform = `translate(${cX - 90}px,${1720 - 581 - 262 + Math.sin(lt * 5) * 6}px)`;
        smV.forEach((e, i) => { e.style.transform = `translate(${fX - 140 + i * 150}px,${1720 - 562 - 178 + Math.sin(lt * 5 + i) * 5}px) rotate(${i ? 6 : -6}deg)`; });
        const ta = prog(lt, TAGA, 0.22), tb = prog(lt, TAGB, 0.22);
        show(tagA, lt >= TAGA); show(tagB, lt >= TAGB);
        tagA.style.transform = `translate(40px,720px) rotate(-6deg) scale(${lerp(2.6, 1, E.out(ta)) * (side < 0 ? 1 + 0.05 * ping : 1)})`; tagA.style.opacity = clamp(ta * 4);
        tagB.style.transform = `translate(560px,760px) rotate(5deg) scale(${lerp(2.6, 1, E.out(tb)) * (side > 0 ? 1 + 0.05 * ping : 1)})`; tagB.style.opacity = clamp(tb * 4);
        const vq = prog(lt, VS, 0.25);
        show(vs, lt >= VS);
        vs.style.transform = `translateY(-40px) scale(${lerp(3.4, 1, E.out(vq)) * kick}) rotate(${-8 + Math.sin(lt * 7) * 2}deg)`; vs.style.opacity = clamp(vq * 4);
        bolts.forEach((b, i) => show(b, lt >= VS && Math.floor(lt * 10 + i) % 3 !== 0));
        show(cdg, counting, 'flex');
        if (counting) {
          const k = (lt - COUNT) / (ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT));
          ring.style.background = `conic-gradient(${RED} ${360 * (1 - k)}deg, rgba(255,255,255,.25) 0)`;
          num.textContent = String(3 - st);
          cdg.style.transform = `scale(${kick})`;
        }
        vign.style.opacity = counting ? 0.35 + 0.45 * prog(lt, COUNT, ZERO - COUNT) + 0.2 * Math.exp(-(lt - beat) * 8) : 0;
        sweatV.forEach((e, i) => {
          const ph = ((lt + i * 0.3) % 0.6) / 0.6;
          show(e, counting);
          if (counting) { e.style.transform = `translate(${[150, 950][i]}px,${1180 + ph * 120}px)`; e.style.opacity = 1 - ph; }
        });
      }

      // ═══ 4 · kasa ═══
      const on4 = lt >= ZERO && lt < DRAMA;
      show(S4, on4);
      if (on4) {
        w4.style.transform = `translate(${shake(lt, PLUS, 16, 0.3) + shake(lt, SUM, 6, 0.2)}px,0) scale(${1 + 0.05 * prog(lt, ZERO, DRAMA - ZERO)})`;
        // Fıstık'ın kasası: iki okutma, 24,90 → 49,80 (yeşil)
        RB.lcd.textContent = lt < SCAN1 ? '0,00' : lt < SUM - 0.25 ? '24,90' : lt < SUM ? money(lerp(24.9, 49.8, prog(lt, SUM - 0.25, 0.25))) : '49,80';
        RB.lcd.style.color = lt >= SUM ? '#7CFF9A' : '#B8FFC8';
        RB.lcd.style.background = lt >= SUM && lt < SUM + 0.3 ? '#2F6A40' : '#14241A';
        // Ceviz'in kasası: okutma, 52,90 (kırmızı); "+3,10 TL"
        RA.lcd.textContent = lt < PRICEA ? '0,00' : '52,90';
        RA.lcd.style.color = lt >= PRICEA ? '#FF6A5A' : '#B8FFC8';
        RA.lcd.style.textShadow = lt >= PRICEA ? '0 0 14px rgba(255,90,70,.8)' : '0 0 12px rgba(124,255,154,.7)';
        RA.lcd.style.background = lt >= PRICEA && lt < PLUS + 0.4 && Math.floor(lt * 8) % 2 ? '#4A1410' : '#14241A';
        const pq = prog(lt, PLUS, 0.22), oq = prog(lt, SUM + 0.1, 0.22);
        show(stampK, lt >= PLUS); stampK.style.transform = `rotate(-9deg) scale(${lerp(2.4, 1, E.out(pq))})`; stampK.style.opacity = clamp(pq * 3);
        show(okK, lt >= SUM + 0.1); okK.style.transform = `rotate(7deg) scale(${lerp(2.2, 1, E.out(oq))})`; okK.style.opacity = clamp(oq * 3);
        czK.set(lt >= PLUS ? 'thoughtful' : lt >= PRICEA ? 'curious' : 'happy', lt >= PLUS ? 'face' : null, lt >= PLUS ? 'x' : lt >= PRICEA ? 'wide' : 'mood');
        czK.put(260 + (lt >= PLUS ? Math.sin(lt * 70) * 5 : 0), 1720);
        fsK.set(lt >= SUM ? 'celebrate' : 'happy', lt >= SUM && lt < SUM + 0.9 ? (Math.floor(lt / 0.15) % 2 ? 'wave' : 'wave2') : null, lt >= SUM ? 'happy' : blink(lt));
        fsK.put(820, 1720 - (lt >= SUM && lt < SUM + 0.7 ? hop(lt - SUM, 0.7, 34).y : 0), { flip: true });
        bigK.style.transform = `translateX(${-60 * E.inOut(prog(lt, SCANA, 0.3))}px)`;
        smK.forEach((e, i) => (e.style.transform = `translateX(${60 * E.inOut(prog(lt, SCAN1 + i * 0.27, 0.25))}px)`));
        flash4.style.opacity = lt >= PLUS && lt < PLUS + 0.1 ? 0.7 * (1 - (lt - PLUS) / 0.1) : 0;
      }

      // ═══ 5 · dram ═══
      const on5 = lt >= DRAMA && lt < SCI + 0.22;
      show(S5, on5);
      if (on5) {
        const wk = whip(SCI);
        const z = lerp(1.25, 1, E.out(prog(lt, DRAMA, 0.12))) * (1 + 0.08 * prog(lt, DRAMA + 0.12, SCI - DRAMA - 0.12));
        S5.style.transform = `translateX(${-1080 * wk}px)`; S5.style.filter = wk > 0 && wk < 1 ? `blur(${8 * Math.sin(Math.PI * wk)}px)` : 'none';
        czD.set('thoughtful', null, 'wide');
        czD.root.style.transformOrigin = '50% 40%';
        czD.put(540 + Math.sin(lt * 60) * 6, 2025 + Math.sin(lt * 47) * 5, { sx: z, sy: z });
        raysD.style.transform = `rotate(${lt * 60}deg) scale(${1 + 0.1 * Math.sin(lt * 9)})`;
      }

      // ═══ 6 · araştırma ═══
      const on6 = lt >= SCI && lt < TIP + 0.2;
      show(S6, on6);
      if (on6) {
        const wk = whip(SCI), out = E.inOut(prog(lt, TIP, 0.2));
        S6.style.transform = `translateX(${1080 * (1 - wk)}px) scale(${1 + 0.6 * out})`; S6.style.opacity = 1 - out;
        S6.style.filter = wk > 0 && wk < 1 ? `blur(${8 * Math.sin(Math.PI * wk)}px)` : 'none';
        const camX = lerp(0, LONG - 1080, E.inOut(prog(lt, SCI + 0.1, TIP - SCI - 0.2)));
        w6.style.transform = `translateX(${-camX}px)`;
        const sirenOn = lt >= SIREN;
        show(beam, sirenOn);
        beam.style.transform = `rotate(${lt * 420}deg)`;
        siren.style.filter = sirenOn && Math.floor(lt * 8) % 2 ? 'brightness(1.6)' : 'none';
        redPacks.forEach(({ e, x }, i) => {
          const sx = x - camX;
          const hot = sirenOn && sx > 60 && sx < 1020;
          e.style.filter = hot ? 'drop-shadow(0 0 0 #E04A3A) drop-shadow(0 0 16px rgba(224,74,58,.95))' : 'none';
          e.style.transform = `scale(${hot ? 1.12 + 0.05 * Math.sin(lt * 14 + i) : 1})`;
          show(pTags[i], hot);
        });
        const qq = prog(lt, QUART, 0.25);
        show(quart, lt >= QUART);
        quart.style.transform = `scale(${lerp(3, 1, E.out(qq)) * (1 + 0.03 * Math.sin(lt * 8))}) rotate(-4deg)`; quart.style.opacity = clamp(qq * 4);
        show(src6, lt >= SCI + 0.5);
        const run = hop(lt, 0.32, 26);  // Ceviz paketiyle koşar, kırmızı paketlere bakar
        czR.set(lt >= QUART ? 'thoughtful' : 'curious', null, 'wide');
        czR.put(300, 1720 - run.y, { sx: run.sx, sy: run.sy });
        carry6.put(300, 1720 - run.y, { sx: run.sx, sy: run.sy });
      }

      // ═══ 7 · ipucu ═══
      const on7 = lt >= TIP && lt < CTA + 0.22;
      show(S7, on7);
      if (on7) {
        const zin = E.out(prog(lt, TIP, 0.3)), zout = E.inOut(prog(lt, CTA, 0.22)), dv = E.inOut(prog(lt, DIVE, 0.45));
        w7.style.transform = `scale(${lerp(0.55, 1, zin) * (1 + 0.08 * dv)})`;
        S7.style.opacity = clamp(prog(lt, TIP, 0.12) * 4) * (1 - zout);
        const cq = E.back(prog(lt, TIP + 0.1, 0.3)), xq = prog(lt, CALCX, 0.2), cOut = E.inOut(prog(lt, DIVE - 0.1, 0.25));
        show(calc, lt >= TIP + 0.1 && cOut < 1); show(calcX, lt >= CALCX && cOut < 1);
        calc.style.transform = `translateY(${cOut * 600}px) scale(${cq}) rotate(${lt >= CALCX ? Math.sin(lt * 50) * 6 : 0}deg)`;
        calcX.style.transform = `translateY(${cOut * 600}px) scale(${lerp(2.4, 1, E.out(xq))})`; calcX.style.opacity = clamp(xq * 4);
        dimL.style.opacity = 0.95 * E.inOut(prog(lt, BIRIM, 0.3));
        [LA, LB].forEach(({ u }, i) => {
          const h = prog(lt, BIRIM + i * 0.22, 0.25);
          u.style.background = h > 0 ? `rgba(255,216,74,${h})` : 'transparent';
          u.style.boxShadow = h > 0 ? `0 0 0 ${Math.round(6 * h)}px ${i ? GREEN : RED}, 0 0 ${Math.round(40 * h)}px rgba(255,216,74,.9)` : 'none';
        });
        const lq = prog(lt, LAW, 0.25);
        show(law, lt >= LAW); law.style.transform = `scale(${lerp(1.8, 1, E.out(lq))}) rotate(-1.5deg)`; law.style.opacity = clamp(lq * 4);
      }

      // ═══ 8 · kapanış ═══
      const on8 = lt >= CTA;
      show(S8, on8);
      if (on8) {
        S8.style.opacity = E.inOut(prog(lt, CTA, 0.25));
        // takip kartı açıkken kamera yavaşça içeri iter (kart sabit kalırken sahne akar)
        w8.style.transform = `scale(${1.08 - 0.06 * E.inOut(prog(lt, CTA, 2.5)) + 0.07 * E.inOut(prog(lt, FOLLOW, DIM - FOLLOW))}) translateX(${Math.sin(lt * 0.8) * 10}px)`;
        const walk = prog(lt, CTA + 0.2, 2.2);
        const step = hop(lt, 0.4, walk > 0 && walk < 1 ? 14 : 0);
        const cx = lerp(220, 470, E.inOut(walk));
        // takip kartı açıkken sahne durmasın: Fıstık yeniden el sallar, dokunuşta ikisi de sevinçle zıplar
        const cheer = lt >= TAPF + 0.1, jC = cheer ? hop(lt - TAPF - 0.1, 0.42, 34) : null;
        cz8.set(cheer ? 'happy' : 'curious', null, cheer ? 'happy' : blink(lt, 0.3));
        cz8.put(cx, 1650 - (jC ? jC.y : step.y), jC ? { sx: jC.sx, sy: jC.sy } : { sx: step.sx, sy: step.sy });
        loupe8.draw(Math.round(Math.sin(lt * 2.6) * 2) / 2, Math.round(Math.cos(lt * 1.9) * 2) / 2);
        loupe8.put(cx, 1650 - (jC ? jC.y : step.y), jC ? { sx: jC.sx, sy: jC.sy } : { sx: step.sx, sy: step.sy });
        const waving = lt < CTA + 1.6 || (lt >= FOLLOW + 0.25 && lt < TAPF + 0.35), jF = lt >= TAPF ? hop(lt - TAPF, 0.42, 38) : null;
        fs8.set(jF ? 'celebrate' : 'happy', waving ? (Math.floor(lt / 0.3) % 2 ? 'wave' : 'wave2') : jF ? 'up' : null, blink(lt, 0.1));
        fs8.put(820, 1650 - (jF ? jF.y : 0), { flip: true, sx: jF ? jF.sx : 1, sy: jF ? jF.sy : 1 });
      }

      scrim.style.opacity = 0.7 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
