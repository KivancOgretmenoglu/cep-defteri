/* Gofret tuzağı (gofret-tuzagi, ~22,8 sn; kavram: "3 al 2 öde" gibi çoklu alım kampanyası: birim fiyat düşer ama sepet
 * büyür; evdeki stok da tüketimi hızlandırır (Ailawadi ve Neslin, 1998, Journal of Marketing Research 35(3)).
 * Kullanıcı isteği (10 Aralık 2026): "azıcık linç yiyecek, tartışma yaratacak şekilde". Kanca karşı çıkışlı ama savunulabilir:
 * "Herkes kızacak ama bu kampanya indirim değil." Karşı görüş videonun içinde sorulur ("Ama zaten yiyecektin, değil mi?") ve
 * cevaplanır; kapanış sorusu tartışmayı yoruma taşır. Kampanya yasal; tuzak davranışta. Gerçek marka, market ya da ambalaj
 * yok (ambalajda yalnız "GOFRET" yazar); fiyatlar örnek. Ara soruda bekleme yok (aktuel-tuzagi denemesinin devamı).
 *  1 kanca (0–3,36): reyonda dev "3 AL 2 ÖDE" yıldızı, sepet dolusu gofret; gofrete uzanan alışverişçiler (Karamel, Diken,
 *    Bilge, Pamuk) "kızacak"ta kameraya döner: kızgın bakış, öfke işaretleri; "ama"da kamera yıldıza yaklaşır; "değil"de
 *    yıldızın üstüne kırmızı çarpı iner; kamera yıldıza dalar.
 *  2 tuzak (3,36–7,08): marketin önü: Ceviz yürüyerek gelir, aklında 1 gofret, 10 TL (düşünce balonu); otomatik kapıdan girer ·
 *    reyon: yıldızın sözcükleri seslendirmeyle tek tek parlar; "gördün"de altı gofret sepetten Ceviz'in kucağına uçar · Ceviz
 *    kucak dolusu gofretle kapıdan fırlar; fiş: 6 gofret, 40 TL (örnek); yanında planı: 1 gofret, 10 TL.
 *  3 soru (7,08–9,25): yurt odası, akşam: gofretler masaya dökülür; duvar takviminde her güne bir gofret (plan); "değil mi"de
 *    "?" zıplar. Bekleme yok.
 *  4 cevap (9,25–13,3): "evet"te "?" yeşil onaya döner; "haftalık"ta takvimin altında "1 HAFTA" ayracı; "evde"de hızlandırılmış
 *    zaman: pencerede iki gün geçer, gofretler tek tek yenir, ambalajlar birikir, takvimdeki gofretler ilk iki güne kayar ve
 *    biter; ayraç "2 GÜN"e daralır (kırmızı); "biter"de masa boş, Ceviz şaşkın. Tepede kaynak hapı (3,5 sn).
 *  5 kural (13,3–16,85): reyon: Ceviz sepetten tek gofret alır, başının üstünde tutar; "kampanya"da yıldız ayartır (sallanır,
 *    parlar); "sana değil"de Ceviz başını sallar, yıldız söner ve sarkar; Fıstık sevinir.
 *  6 kapanış (16,85–): VS: solda gofret yığınının arkasında Karamel (stok yapan), sağda tek gofretli Ceviz (tek alan); kapanış
 *    sorusu ve "Yoruma yaz"; ortak takip kartı. Döngü: ilk kareye döner.
 * Olaylar: angry, push, indirim, degil, dive, in, think, door, see, uc, al, iki, ode, gor, out, fis, cik, q, plan, qmark, ans,
 * evet, hafta, lapse, gun, biter, rule, one, kamp, sana, deg2, cta, stok, tek, follow, tapf, dim. Ses: audio.py'deki cue_gofret. */
function defineGofret() {
  const INK = '#1F2A44', OUT = '#2A1E1A', RED = '#E04A3A', GREEN = '#2F8F5A', GOLD = '#FFD25A', ORANGE = '#E9893C';
  const FUR = '#A8683A', FURD = '#7E4A26';  // Ceviz'in kol ve pati rengi (sprite'tan)
  const OUTLINE = (w, c) => `${w}px 0 0 ${c}, -${w}px 0 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}, ${w - 1}px ${w - 1}px 0 ${c}, -${w - 1}px ${w - 1}px 0 ${c}, ${w - 1}px -${w - 1}px 0 ${c}, -${w - 1}px -${w - 1}px 0 ${c}`;
  /** Dönen ışık huzmesi */
  const rays = (parent, cx, cy, r, col, z = 0) => el('div', 'abs', parent, { left: px(cx - r), top: px(cy - r), width: px(2 * r), height: px(2 * r), borderRadius: '50%', zIndex: z, pointerEvents: 'none',
    background: `repeating-conic-gradient(from 0deg, ${col} 0 9deg, rgba(0,0,0,0) 9deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)', maskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)' });
  /** Kamera: dünyanın (fx, fy) noktası ekranda (fx + dx, fy + dy)'ye düşer, z katı büyür */
  const cam = (e, z, fx, fy, dx = 0, dy = 0) => {
    e.style.transformOrigin = '0 0';
    e.style.transform = `translate(${fx + dx}px,${fy + dy}px) scale(${z}) translate(${-fx}px,${-fy}px)`;
  };
  /** Mascot ile aynı kutu ve dönüşüm: içindeki çizim sprite biriminde (32 × 30) gövdeye oturur */
  const rigBox = (parent, w, z) => {
    const box = el('div', 'abs', parent, { left: 0, top: 0, width: px(w), height: px((w * 30) / 32), transformOrigin: '50% 100%', zIndex: z, pointerEvents: 'none', display: 'none' });
    const put = (cx, bottom, { sx = 1, sy = 1, rot = 0, op = 1 } = {}) => {
      const st = box.style;
      st.left = px(cx - w / 2); st.top = px(bottom - (w * 30) / 32); st.transform = `rotate(${rot}deg) scale(${sx}, ${sy})`; st.opacity = op;
    };
    return { box, put, U: w / 32 };
  };
  const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  /** Ambalajın tırtıklı uçları: iki ucu dişli dikdörtgen; k içe kayma (kontur katmanı için) */
  const crimpPts = (w, h, t, n, k) => {
    const x0 = k, x1 = w - k, y0 = k, y1 = h - k, H = y1 - y0, pts = [[x0 + t, y0], [x1 - t, y0]];
    for (let i = 0; i < n; i++) pts.push([x1, y0 + (H * (i + 0.5)) / n], [x1 - t, y0 + (H * (i + 1)) / n]);
    pts.push([x0 + t, y1]);
    for (let i = n - 1; i >= 0; i--) pts.push([x0, y0 + (H * (i + 0.5)) / n], [x0 + t, y0 + (H * i) / n]);
    return poly(pts);
  };
  /** Gofret ambalajı (uydurma, markasız): kırmızı ambalaj, çikolata bandı, altın tırtıklı uçlar, "GOFRET" */
  function gofretEl(parent, w, css = {}) {
    const h = Math.round(w * 0.4), b = Math.max(2, Math.round(w * 0.035)), t = Math.max(3, w * 0.045), n = w >= 90 ? 5 : 3, c = w * 0.12;
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), transformOrigin: '50% 50%', ...css });
    el('div', 'abs', e, { inset: 0, background: OUT, clipPath: crimpPts(w, h, t, n, 0) });
    const inn = el('div', 'abs', e, { inset: 0, background: '#C8343E', clipPath: crimpPts(w, h, t, n, b) });
    el('div', 'abs', inn, { left: 0, right: 0, bottom: 0, height: px(h * 0.34), background: '#5A2A17' });
    el('div', 'abs', inn, { left: 0, right: 0, bottom: px(h * 0.34), height: px(Math.max(2, h * 0.07)), background: GOLD });
    const rid = Math.max(2, Math.round(w * 0.014));
    [0, 1].forEach((i) => el('div', 'abs', inn, { [i ? 'right' : 'left']: 0, top: 0, bottom: 0, width: px(c), boxSizing: 'border-box', background: `repeating-linear-gradient(90deg, #F2CD62 0 ${px(rid)}, #B98A1E ${px(rid)} ${px(2 * rid)})`, [i ? 'borderLeft' : 'borderRight']: `${px(Math.max(2, Math.round(b * 0.8)))} solid ${OUT}` }));
    if (w >= 64) {
      const tx = el('div', 'abs it', inn, { left: px(c), right: px(c), top: px(h * 0.1), textAlign: 'center', fontSize: px(w * 0.16), lineHeight: px(h * 0.5), color: '#FFF1C8', whiteSpace: 'nowrap', textShadow: `${px(rid)} ${px(rid)} 0 ${OUT}` });
      tx.textContent = 'GOFRET';
    }
    return e;
  }
  /** Kampanya yıldızı: sarı patlama, kırmızı "3 AL / 2 ÖDE"; sözcükler ayrı ayrı canlanır */
  function starSign(parent, w, css = {}) {
    const e = el('div', 'abs', parent, { width: px(w), height: px(w), transformOrigin: '50% 50%', ...css });
    const star = (R, r, n = 14) => `polygon(${Array.from({ length: 2 * n }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2, q = i % 2 ? r : R; return `${(50 + q * Math.cos(a)).toFixed(2)}% ${(50 + q * Math.sin(a)).toFixed(2)}%`; }).join(',')})`;
    el('div', 'abs', e, { inset: 0, background: OUT, clipPath: star(50, 41) });
    const face = el('div', 'abs', e, { inset: 0, background: 'radial-gradient(circle, #FFF3B0 0 45%, #FFD84A 46%)', clipPath: star(47.4, 38.6) });
    const txt = el('div', 'abs it', e, { left: 0, right: 0, top: px(w * 0.215), textAlign: 'center', color: RED, fontSize: px(w * 0.235), lineHeight: px(w * 0.285), whiteSpace: 'nowrap', textShadow: OUTLINE(Math.max(3, Math.round(w * 0.011)), OUT) });
    txt.innerHTML = '<span>3</span> <span>AL</span><br><span>2</span> <span>ÖDE</span>';
    const toks = [...txt.querySelectorAll('span')];
    toks.forEach((sp) => Object.assign(sp.style, { display: 'inline-block', transformOrigin: '50% 60%' }));
    return { e, face, toks };
  }
  // öfke işareti (manga damarı)
  const ANGRYP = ['.R...R.', 'RR...RR', '..R.R..', '.......', '..R.R..', 'RR...RR', '.R...R.'];
  /** Ceviz kucak dolusu gofreti (2 sütun × 3 sıra) iki patisiyle tutar: kollar omuzdan çıkar, patiler alt sıranın yanlarını kavrar */
  const GW = 8.6, GH = GW * 0.4;
  const SLOTS = [[0, 0, -4], [1, 0, 3], [0, 1, 5], [1, 1, -3], [0, 2, -2], [1, 2, 6]].map(([c, r, rot]) => [15 - GW + c * GW + (r === 1 ? 0.5 : 0), 28.8 - (r + 1) * (GH - 0.1), rot]);
  function armfulRig(parent, w, z) {
    const r = rigBox(parent, w, z), U = r.U;
    const gs = SLOTS.map(([x, y, rot]) => gofretEl(r.box, GW * U, { left: px(x * U), top: px(y * U), transform: `rotate(${rot}deg)` }));
    const am = new Map(), pw = new Map(), yb = 28.8 - GH * 0.55;
    [[[9.4, 17.6], [5.0, 22.6], [15 - GW + 0.3, yb]], [[19.6, 17.6], [25.0, 22.6], [15 + GW + 0.2, yb]]].forEach(([S, C, P]) => {
      limbCurve(am, S, C, P, 2.1, FUR); limbDisk(pw, P[0], P[1], 1.5, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD);
    });
    el('div', 'abs', r.box, { inset: 0 }).innerHTML = limbSVG([{ cells: am }, { cells: pw }]);
    return { ...r, gs };
  }
  /** Ceviz tek gofreti başının üstünde tutar (kahraman pozu): kollar omuzdan, patiler ambalajın alt köşelerinde */
  const UPW = 12, UPH = UPW * 0.4, UPX = 15 - UPW / 2, UPY = -0.4 - UPH;
  function upRig(parent, w, z) {
    const r = rigBox(parent, w, z), U = r.U;
    const g = gofretEl(r.box, UPW * U, { left: px(UPX * U), top: px(UPY * U) });
    const am = new Map(), pw = new Map();
    [[[6.5, 13.0], [3.0, 6.0], [UPX + 1.0, UPY + UPH - 0.3]], [[27.2, 12.8], [29.5, 5.0], [UPX + UPW - 1.0, UPY + UPH - 0.3]]].forEach(([S, C, P]) => {
      limbCurve(am, S, C, P, 1.9, FUR); limbDisk(pw, P[0], P[1], 1.55, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD);
    });
    el('div', 'abs', r.box, { inset: 0 }).innerHTML = limbSVG([{ cells: am }, { cells: pw }]);
    return { ...r, g };
  }
  /** Düşünce balonu: bir gofret ve "10 TL" (Ceviz'in planı); küçük halkalar sol alta, başına iner */
  function thinkEl(parent, css = {}, tailR = false) {
    const e = el('div', 'abs', parent, { width: '380px', height: '270px', display: 'none', transformOrigin: tailR ? '90% 100%' : '10% 100%', ...css });
    const c = el('div', 'abs', e, { left: '30px', top: 0, width: '350px', height: '200px', background: '#FFFFFF', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '100px', boxShadow: '8px 10px 0 rgba(0,0,0,.18)' });
    gofretEl(c, 150, { left: '26px', top: '64px', transform: 'rotate(-8deg)' });
    const tx = el('div', 'abs it', c, { left: '186px', top: '44px', fontSize: '74px', lineHeight: '96px', color: INK, whiteSpace: 'nowrap' });
    tx.textContent = '10 TL';
    [[34, 196, 40], [8, 238, 26]].forEach(([x, y, d]) => el('div', 'abs', e, { left: px(tailR ? 380 - x - d : x), top: px(y), width: px(d), height: px(d), borderRadius: '50%', background: '#FFFFFF', border: `6px solid ${OUT}`, boxSizing: 'border-box' }));
    return e;
  }
  /** Market fişi: tırtıklı alt kenar; 6 gofret, toplam 40 TL; "örnek" etiketi */
  function receiptEl(parent, css = {}) {
    const w = 380, h = 440, b = 7, zz = (k) => {
      const pts = [[k, k], [w - k, k], [w - k, h - 24 - k]];
      const n = 9, st = (w - 2 * k) / n;
      for (let i = 0; i < n; i++) pts.push([w - k - st * (i + 0.5), h - k], [w - k - st * (i + 1), h - 24 - k]);
      return poly(pts);
    };
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), display: 'none', ...css });
    el('div', 'abs', e, { inset: 0, background: OUT, clipPath: zz(0) });
    const p = el('div', 'abs', e, { inset: 0, background: '#FFFDF5', clipPath: zz(b) });
    const line = (txt, top, size, col = INK, align = 'center') => { const d = el('div', 'abs it', p, { left: '30px', right: '30px', top: px(top), fontSize: px(size), lineHeight: px(size * 1.1), color: col, textAlign: align, whiteSpace: 'nowrap' }); d.textContent = txt; return d; };
    line('FİŞ', 24, 62);
    [104, 196].forEach((y) => el('div', 'abs', p, { left: '26px', right: '26px', top: px(y), height: '6px', background: `repeating-linear-gradient(90deg, #9AA3AB 0 14px, rgba(0,0,0,0) 14px 24px)` }));
    line('6 GOFRET', 124, 56, INK, 'left');
    line('TOPLAM', 214, 42, '#5E6B76', 'left');
    line('40 TL', 262, 116, RED);
    const tag = el('div', 'abs', e, { right: '-14px', top: '-22px', padding: '0 16px 4px', background: INK, color: '#FFFFFF', borderRadius: '12px', fontSize: '32px', lineHeight: '44px', fontWeight: 800, transform: 'rotate(6deg)' });
    tag.textContent = 'örnek';
    return e;
  }

  /** Market reyonu: duvar, floresanlar, iki raf dolusu gofret (fiyat şeritli), taban, zemin */
  function aisleBg(p) {
    el('div', 'abs', p, { left: '-300px', top: '-600px', width: '1680px', height: '2700px', background: 'linear-gradient(#EEF4F6, #E1E9EC 60%, #D7E0E4)' });
    for (let x = 60; x < 1080; x += 460) el('div', 'abs', p, { left: px(x), top: '70px', width: '260px', height: '22px', borderRadius: '11px', background: '#FFFFFF', boxShadow: '0 0 40px 14px rgba(255,255,255,.9), 0 6px 0 #B9C4CA' });
    el('div', 'abs', p, { left: '-280px', top: '620px', width: '1640px', height: '860px', background: 'linear-gradient(#D6DEE2, #C5CFD4)', boxShadow: 'inset 0 0 0 10px #AEB9C0' });
    [960, 1290].forEach((y, si) => {
      for (let r = 0; r < 2; r++) for (let x = -260 + r * 54 + si * 30, i = 0; x < 1340; x += 118, i++) gofretEl(p, 112, { left: px(x), top: px(y - 44 * (r + 1) + 2), transform: `rotate(${(((i * 7 + r * 3 + si) % 5) - 2) * 1.3}deg)` });
      el('div', 'abs', p, { left: '-280px', top: px(y), width: '1640px', height: '28px', background: '#AEB9C0', boxShadow: 'inset 0 -8px 0 #8E9AA2' });
      el('div', 'abs', p, { left: '-280px', top: px(y + 28), width: '1640px', height: '46px', background: '#FFFFFF', boxShadow: 'inset 0 -4px 0 #D9DFE2' });
      for (let x = -240; x < 1320; x += 112) {
        const tg = el('div', 'abs', p, { left: px(x), top: px(y + 33), width: '88px', height: '36px', background: '#FFD84A', boxShadow: `inset 0 0 0 3px ${INK}` });
        el('div', 'abs', tg, { left: '8px', right: '8px', top: '8px', height: '8px', background: RED });
      }
    });
    el('div', 'abs', p, { left: '-280px', top: '1377px', width: '1640px', height: '103px', background: '#7E8A92' });
    el('div', 'abs', p, { left: '-300px', top: '1480px', width: '1680px', height: '900px', background: 'repeating-linear-gradient(90deg, #CDD5D9 0 178px, #BFC8CD 178px 180px), #CDD5D9' });
    el('div', 'abs', p, { left: '-300px', top: '1480px', width: '1680px', height: '900px', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 108px, rgba(0,0,0,.08) 108px 110px)' });
  }
  /** Tel sepet (reyon ortasında kampanya sepeti): arkada tepeleme gofret, önde tel örgü; HEAP: tepedeki gofretlerin yerleri */
  const HEAP = [[-180, 30, -8], [-90, 12, 6], [0, 2, -3], [90, 14, 9], [180, 34, -6], [-135, -20, 12], [-45, -34, -10], [45, -30, 7], [135, -16, -12], [-90, -62, 4], [0, -70, -7], [90, -58, 10], [-40, -100, -4], [40, -98, 8]];
  function binEl(p, cx, top, w, h, z) {
    const gs = HEAP.map(([dx, dy, r]) => gofretEl(p, 130, { left: px(cx + dx - 65), top: px(top + dy - 26), transform: `rotate(${r}deg)`, zIndex: z }));
    const front = el('div', 'abs', p, { left: px(cx - w / 2), top: px(top), width: px(w), height: px(h), zIndex: z + 1 });
    const k = 0.06 * w;
    el('div', 'abs', front, { inset: 0, background: OUT, clipPath: poly([[0, 0], [w, 0], [w - k, h], [k, h]]) });
    el('div', 'abs', front, { inset: 0, clipPath: poly([[9, 9], [w - 9, 9], [w - k - 8, h - 9], [k + 8, h - 9]]), background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 34px, #8E99A4 34px 40px), repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 34px, #8E99A4 34px 40px), #DDE3E6' });
    el('div', 'abs', front, { left: '-10px', right: '-10px', top: '-8px', height: '28px', background: '#9AA3AB', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px' });
    // kampanya şeridi (sepetin önünde)
    const band = el('div', 'abs it', front, { left: px(w * 0.12), right: px(w * 0.12), top: px(h * 0.36), height: px(h * 0.3), background: RED, border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '12px', color: GOLD, fontSize: px(h * 0.2), lineHeight: px(h * 0.26), textAlign: 'center', whiteSpace: 'nowrap', textShadow: `4px 4px 0 ${OUT}` });
    band.textContent = '3 AL 2 ÖDE';
    return { gs, front };
  }
  /** Marketin önü (dışarıdan): gök, cephe, "MARKET" tabelası, tente, otomatik kapı (iki cam kanat), vitrinler, kaldırım */
  function storefront(p) {
    el('div', 'abs', p, { left: '-300px', top: '-600px', width: '1680px', height: '1500px', background: 'linear-gradient(#7CC6EE, #CDEBF8 75%)' });
    [[60, 430, 220], [720, 470, 260]].forEach(([x, y, w]) => { const c = el('div', 'abs', p, { left: px(x), top: px(y), width: px(w), height: '56px', borderRadius: '28px', background: '#FFFFFF', opacity: 0.9 }); el('div', 'abs', c, { left: px(w * 0.2), top: '-30px', width: px(w * 0.45), height: '70px', borderRadius: '35px', background: '#FFFFFF' }); });
    el('div', 'abs', p, { left: '-300px', top: '660px', width: '1680px', height: '720px', background: '#F4E7D6' });
    el('div', 'abs', p, { left: '-300px', top: '640px', width: '1680px', height: '44px', background: '#CDB89C', borderTop: `8px solid ${OUT}`, borderBottom: `8px solid ${OUT}`, boxSizing: 'border-box' });
    const sign = el('div', 'abs it', p, { left: '240px', top: '712px', width: '600px', height: '150px', background: GREEN, border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '16px', color: '#FFFFFF', fontSize: '120px', lineHeight: '132px', textAlign: 'center', letterSpacing: '.06em', textShadow: `7px 7px 0 ${ORANGE}`, boxShadow: '0 12px 0 rgba(0,0,0,.18)' });
    sign.textContent = 'MARKET';
    el('div', 'abs', p, { left: '-300px', top: '880px', width: '1680px', height: '64px', background: `repeating-linear-gradient(90deg, ${RED} 0 70px, #FFFFFF 70px 140px)`, borderTop: `7px solid ${OUT}`, borderBottom: `7px solid ${OUT}`, boxSizing: 'border-box' });
    for (let x = -300; x < 1380; x += 70) el('div', 'abs', p, { left: px(x), top: '936px', width: '70px', height: '22px', borderRadius: '0 0 35px 35px', background: (x / 70) % 2 ? '#FFFFFF' : RED, borderBottom: `6px solid ${OUT}`, boxSizing: 'border-box' });
    // vitrinler: solda kampanya afişi (yıldız), sağda gofret dizisi
    [[10, 300], [780, 300]].forEach(([x, w]) => el('div', 'abs', p, { left: px(x), top: '990px', width: px(w), height: '330px', background: 'linear-gradient(135deg, #9FC9DD, #D7ECF4 45%, #9FC9DD 55%, #BBDCEA)', border: `10px solid ${OUT}`, boxSizing: 'border-box' }));
    const poster = starSign(p, 230, { left: '45px', top: '1035px', transform: 'rotate(-8deg)' });
    for (let i = 0; i < 6; i++) gofretEl(p, 112, { left: px(800 + (i % 2) * 120), top: px(1050 + Math.floor(i / 2) * 60), transform: `rotate(${(i % 3) - 1}deg)` });
    // otomatik kapı: içi sıcak ışıklı reyon, iki cam kanat
    const DX = 330, DY = 980, DW = 420, DH = 400;
    const door = el('div', 'abs', p, { left: px(DX), top: px(DY), width: px(DW), height: px(DH), overflow: 'hidden', background: 'linear-gradient(#FFE9B8, #F4D39A)', border: `10px solid ${OUT}`, boxSizing: 'border-box' });
    [[30, 90], [150, 70], [270, 90]].forEach(([x, y]) => el('div', 'abs', door, { left: px(x), top: px(y), width: '100px', height: '260px', background: '#C9A36E', border: `5px solid ${OUT}`, boxSizing: 'border-box', boxShadow: 'inset 0 60px 0 #B07A45, inset 0 140px 0 #D9B37C' }));
    const pane = (x) => { const g = el('div', 'abs', door, { left: px(x), top: 0, width: px(DW / 2 - 10), height: '100%', background: 'linear-gradient(135deg, rgba(190,225,240,.75), rgba(235,248,252,.55) 45%, rgba(190,225,240,.75) 55%)', border: `6px solid #5E6B76`, boxSizing: 'border-box' }); el('div', 'abs', g, { left: '40%', top: '46%', width: '20%', height: '8px', background: '#5E6B76', borderRadius: '4px' }); return g; };
    const pL = pane(0), pR = pane(DW / 2 - 10);
    el('div', 'abs', p, { left: px(DX - 20), top: px(DY - 30), width: px(DW + 40), height: '36px', background: '#7C868E', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '8px' });
    el('div', 'abs', p, { left: '-300px', top: '1370px', width: '1680px', height: '900px', background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 4px, rgba(0,0,0,0) 4px 180px), repeating-linear-gradient(180deg, rgba(0,0,0,.07) 0 4px, rgba(0,0,0,0) 4px 120px), #D9D1C6' });
    el('div', 'abs', p, { left: '-300px', top: '1370px', width: '1680px', height: '18px', background: '#B9AFA2' });
    return { pL, pR, poster };
  }
  /** Yurt odası (akşam): duvar, pencere (gök, güneş, ay), haftalık takvim, masa, lamba */
  const CAL = { x: 300, y: 720, w: 740, h: 230, cw: 100, cx0: 23, cellTop: 92, ch: 112 };
  function roomBg(p) {
    el('div', 'abs', p, { left: '-300px', top: '-600px', width: '1680px', height: '2700px', background: 'radial-gradient(rgba(255,255,255,.05) 3px, rgba(0,0,0,0) 3.6px) 0 0 / 56px 56px, linear-gradient(#59609A, #474D80 60%, #3E4373)' });
    // pencere
    const win = el('div', 'abs', p, { left: '40px', top: '730px', width: '240px', height: '290px', overflow: 'hidden', border: `10px solid ${OUT}`, boxSizing: 'border-box', background: '#1E2550' });
    const sky = el('div', 'abs', win, { inset: 0, background: '#1E2550' });
    const stars = [[30, 40], [150, 30], [90, 90], [180, 120], [40, 170]].map(([x, y]) => el('div', 'abs', win, { left: px(x), top: px(y), width: '8px', height: '8px', background: '#FFFFFF' }));
    const sun = el('div', 'abs', win, { left: 0, top: 0, width: '70px', height: '70px', borderRadius: '50%', background: '#FFE27A', boxShadow: '0 0 30px 12px rgba(255,226,122,.6)' });
    const moon = el('div', 'abs', win, { left: 0, top: 0, width: '62px', height: '62px', borderRadius: '50%', background: '#F4F1E1', overflow: 'hidden' });
    el('div', 'abs', moon, { left: '20px', top: '-8px', width: '62px', height: '62px', borderRadius: '50%', background: '#1E2550' });
    el('div', 'abs', win, { left: '105px', top: 0, width: '10px', height: '100%', background: OUT });
    el('div', 'abs', win, { left: 0, top: '130px', width: '100%', height: '10px', background: OUT });
    el('div', 'abs', p, { left: '24px', top: '1012px', width: '272px', height: '22px', background: '#E3DED6', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '6px' });
    // takvim: kırmızı başlık şeridi (yazısız, iki halka), gün adları, gün hücreleri
    const cal = el('div', 'abs', p, { left: px(CAL.x), top: px(CAL.y), width: px(CAL.w), height: px(CAL.h), background: '#FFFDF5', border: `9px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '14px', boxShadow: '12px 14px 0 rgba(0,0,0,.25)' });
    el('div', 'abs', cal, { left: 0, right: 0, top: 0, height: '44px', background: RED, borderBottom: `6px solid ${OUT}` });
    [180, 520].forEach((x) => el('div', 'abs', cal, { left: px(x), top: '-26px', width: '22px', height: '50px', borderRadius: '11px', background: '#C9CCD2', border: `5px solid ${OUT}`, boxSizing: 'border-box' }));
    const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const cells = DAYS.map((d, i) => {
      const x = CAL.cx0 - 9 + i * CAL.cw;
      const lab = el('div', 'abs it', cal, { left: px(x), top: '50px', width: px(CAL.cw - 6), textAlign: 'center', fontSize: '34px', lineHeight: '38px', color: i > 4 ? RED : INK, whiteSpace: 'nowrap' });
      lab.textContent = d;
      return el('div', 'abs', cal, { left: px(x), top: px(CAL.cellTop), width: px(CAL.cw - 6), height: px(CAL.ch), background: '#F1EDE2', border: `4px solid #C9C2B2`, boxSizing: 'border-box', borderRadius: '10px' });
    });
    // masa, lamba
    el('div', 'abs', p, { left: '-300px', top: '1480px', width: '1680px', height: '64px', background: '#B07A45', borderTop: `8px solid ${OUT}`, borderBottom: `6px solid ${OUT}`, boxSizing: 'border-box', zIndex: 6 });
    el('div', 'abs', p, { left: '-300px', top: '1544px', width: '1680px', height: '700px', background: 'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 236px, rgba(0,0,0,.18) 236px 244px), #8A5A2E', zIndex: 6 });
    const glow = el('div', 'abs', p, { left: '700px', top: '1180px', width: '520px', height: '420px', background: 'radial-gradient(ellipse at 60% 40%, rgba(255,226,140,.55), rgba(255,226,140,0) 65%)', zIndex: 2, pointerEvents: 'none' });
    el('div', 'abs', p, { left: '940px', top: '1440px', width: '100px', height: '40px', background: '#3B6FD8', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px 10px 0 0', zIndex: 5 });
    el('div', 'abs', p, { left: '982px', top: '1290px', width: '16px', height: '160px', background: '#5E6B76', boxShadow: `0 0 0 4px ${OUT}`, zIndex: 5 });
    el('div', 'abs', p, { left: '900px', top: '1236px', width: '160px', height: '84px', background: GOLD, border: `7px solid ${OUT}`, boxSizing: 'border-box', clipPath: 'polygon(22% 0, 78% 0, 100% 100%, 0 100%)', zIndex: 5 });
    return { sky, stars, sun, moon, cal, cells, glow };
  }
  /** Buruşuk ambalaj (yenen gofretin artığı) */
  const wrapperEl = (p, css) => {
    const e = el('div', 'abs', p, { width: '70px', height: '46px', display: 'none', ...css });
    el('div', 'abs', e, { inset: 0, background: OUT, clipPath: 'polygon(8% 30%, 30% 0, 55% 18%, 80% 4%, 100% 40%, 86% 70%, 100% 96%, 60% 84%, 34% 100%, 12% 80%, 0 62%)' });
    el('div', 'abs', e, { inset: '5px', background: 'linear-gradient(160deg, #C8343E 0 55%, #5A2A17 56% 80%, #F2CD62 81%)', clipPath: 'polygon(8% 30%, 30% 0, 55% 18%, 80% 4%, 100% 40%, 86% 70%, 100% 96%, 60% 84%, 34% 100%, 12% 80%, 0 62%)' });
    return e;
  };

  SCENES.gofret = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    // seslendirme: g1 0,10 · g2 3,36 · g3 7,08 (beklemesiz) · g4 9,25 · g5 13,3 · g6 16,85 · takip 19,3
    const ANGRY = ev('angry', 0.51), PUSH = ev('push', 1.24), INDR = ev('indirim', 2.37), DEGIL = ev('degil', 2.84), DIVE = ev('dive', 3.02), IN = ev('in', 3.36);
    const THINK = ev('think', 3.56), DOOR = ev('door', 4.19), SEE = ev('see', 4.7), TOK = [ev('uc', 4.76), ev('al', 4.96), ev('iki', 5.16), ev('ode', 5.36)], GOR = ev('gor', 5.56);
    const OUTT = ev('out', 6.0), FIS = ev('fis', 6.12), CIK = ev('cik', 6.56);
    const Q = ev('q', 7.08), PLAN = ev('plan', 7.61), QMARK = ev('qmark', 8.64), ANS = ev('ans', 9.25), EVET = ev('evet', 9.92);
    const HAFTA = ev('hafta', 11.05), LAPSE = ev('lapse', 11.99), GUN = ev('gun', 12.32), BITER = ev('biter', 12.76);
    const RULE = ev('rule', 13.3), ONE = ev('one', 14.39), KAMP = ev('kamp', 15.55), SANA = ev('sana', 16.02), DEG2 = ev('deg2', 16.25);
    const CTA = ev('cta', 16.85), STOK = ev('stok', 16.93), TEK = ev('tek', 18.33), FOLLOW = ev('follow', 19.3), TAPF = ev('tapf', 21.75), DIM = ev('dim', 22.23);

    const s = scene(t0, '#E1E9EC', o.wipe || [540, 920], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';
    const shot = (bg = 'transparent') => el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: bg });
    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    /** geçişte hareket bulanıklığı */
    const blurOn = (e, ...ks) => { const m = Math.max(0, ...ks.map((k) => (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0))); e.style.filter = m > 0.01 ? `blur(${(9 * m).toFixed(1)}px)` : 'none'; };
    /** kamçı geçiş: a'da sağdan girer, b'de sola çıkar */
    const whip = (S, lt, a, b) => { const k = E.inOut(prog(lt, a, 0.22)), q = E.inOut(prog(lt, b, 0.22)); S.style.transform = `translateX(${1080 * (1 - k) - 1080 * q}px)`; blurOn(S, k, q); };

    // ═══ A · reyon (kanca, tuzak, kural; tek dünya) ═══
    const SA = shot('#E1E9EC');
    const wA = el('div', 'abs', SA, { left: 0, top: 0, width: '1080px', height: '1920px' });
    aisleBg(wA);
    const SGX = 540, SGY = 920, SGW = 400;
    const raysA = rays(wA, SGX, SGY, 620, 'rgba(255,214,90,.55)', 1);
    [SGX - 110, SGX + 110].forEach((x) => el('div', 'abs', wA, { left: px(x - 3), top: '-400px', width: '6px', height: px(SGY - SGW / 2 + 430), background: '#5A6670', zIndex: 3 }));
    const sgA = starSign(wA, SGW, { left: px(SGX - SGW / 2), top: px(SGY - SGW / 2), zIndex: 4 });
    const bars = [45, -45].map((r) => el('div', 'abs', sgA.e, { left: px(SGW / 2 - SGW * 0.06), top: px(SGW * 0.04), width: px(SGW * 0.12), height: px(SGW * 0.92), background: RED, borderRadius: px(SGW * 0.04), boxShadow: `0 0 0 ${px(Math.round(SGW * 0.016))} ${OUT}`, transform: `rotate(${r}deg) scale(0)`, display: 'none' }));
    const BINX = 540, BINT = 1240;
    // arkada iki, önde iki büyük alışverişçi (yüzler 1450'nin üstünde)
    const CROWD = [['bilge', 150, 1290, 300, 1], ['pamuk', 930, 1300, 300, 1], ['karamel', 220, 1678, 500, 8], ['diken', 860, 1665, 480, 8]].map(([who, x, b, w, z]) => {
      const m = new Mascot(wA, { who, w });
      m.root.style.zIndex = z;
      return { m, x, b, w };
    });
    const bin = binEl(wA, BINX, BINT, 460, 240, 2);
    const ANG = CROWD.map(() => pixEl(wA, ANGRYP, { R: RED }, 18, { left: 0, top: 0, display: 'none', zIndex: 10, transformOrigin: '50% 50%', filter: `drop-shadow(4px 0 0 #FFFFFF) drop-shadow(-4px 0 0 #FFFFFF) drop-shadow(0 4px 0 #FFFFFF) drop-shadow(0 -4px 0 #FFFFFF) drop-shadow(5px 6px 0 ${OUT})` }));
    // Ceviz (tuzak ve kural), kucak dolusu / tek gofret tutuşları, uçan gofretler, Fıstık
    const CWA = 580, CXA = 320, CBA = 1633;
    const cvA = new Mascot(wA, { who: 'ceviz', w: CWA });
    cvA.root.style.zIndex = 6;
    const armA = armfulRig(wA, CWA, 7), upA = upRig(wA, CWA, 7);
    const flyA = SLOTS.map(() => gofretEl(wA, GW * (CWA / 32), { left: 0, top: 0, display: 'none', zIndex: 9 }));
    const fs5 = new Mascot(wA, { who: 'fistik', outfit: 'scholar', w: 460 });
    fs5.root.style.zIndex = 6;
    const spark = new Burst(wA, { n: 18, t0: GOR, ox: CXA, oy: CBA - 0.8 * (CWA * 30) / 32, colors: [GOLD, '#FFFFFF', '#FFE98A'], speed: 640, grav: 300, life: 0.6, size: [10, 20], upBias: 0.5 });
    spark.ps.forEach((p) => (p.e.style.zIndex = 11));
    const conf5 = new Burst(wA, { n: 22, t0: DEG2 + 0.1, ox: 830, oy: 1180, colors: [GOLD, '#FFFFFF', GREEN, ORANGE], speed: 760, grav: 1400, life: 0.8, size: [12, 22], upBias: 0.6 });
    conf5.ps.forEach((p) => (p.e.style.zIndex = 11));

    // ═══ B · marketin önü (giriş ve çıkış) ═══
    const SB = shot('#CDEBF8');
    const wB = el('div', 'abs', SB, { left: 0, top: 0, width: '1080px', height: '1920px' });
    const bgB = el('div', 'abs', wB, { left: 0, top: 0, width: '1080px', height: '1920px', zIndex: 0 });
    const sf = storefront(bgB);
    const CWB = 600;
    const cvB = new Mascot(wB, { who: 'ceviz', w: CWB });
    cvB.root.style.zIndex = 5;
    const armB = armfulRig(wB, CWB, 6);

    // ═══ C · yurt odası (soru ve cevap) ═══
    const SC = shot('#474D80');
    const wC = el('div', 'abs', SC, { left: 0, top: 0, width: '1080px', height: '1920px' });
    const rm = roomBg(wC);
    const CWC = 640, CXC = 400, CBC = 1618;
    const cvC = new Mascot(wC, { who: 'ceviz', w: CWC });
    cvC.root.style.zIndex = 3;
    // masadaki yığın: 2 sütun × 3 sıra; tepeden yenir
    const PILE = [[730, 1438, -3], [856, 1440, 4], [742, 1390, 6], [866, 1392, -5], [736, 1342, -2], [860, 1344, 7]];
    const pileC = PILE.map(([x, y, r]) => gofretEl(wC, 124, { left: px(x - 62), top: px(y - 25), transform: `rotate(${r}deg)`, zIndex: 4 }));
    const wraps = [[960, 1452, -10], [1012, 1446, 14], [984, 1420, 4], [940, 1424, -18], [1004, 1398, 22], [962, 1392, -6]].map(([x, y, r]) => wrapperEl(wC, { left: px(x - 35), top: px(y - 23), transform: `rotate(${r}deg)`, zIndex: 5 }));
    const icons = [0, 1, 2, 3, 4, 5].map((i) => gofretEl(rm.cal, 84, { left: px(CAL.cx0 - 9 + i * CAL.cw + 5), top: px(CAL.cellTop + (CAL.ch - 34) / 2), display: 'none' }));
    const BRY = CAL.y + CAL.h + 18;
    const brk = el('div', 'abs', wC, { left: px(CAL.x + 14), top: px(BRY), width: px(7 * CAL.cw - 6), height: '20px', background: GREEN, border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '6px', display: 'none', zIndex: 4 });
    [0, 1].forEach((i) => el('div', 'abs', brk, { [i ? 'right' : 'left']: '-5px', top: '-18px', width: '14px', height: '28px', background: 'inherit', border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '4px' }));
    const brl = el('div', 'abs it', wC, { left: 0, top: px(BRY + 10 - 32), padding: '0 20px 6px', background: GREEN, border: `5px solid ${OUT}`, borderRadius: '14px', color: '#FFFFFF', fontSize: '50px', lineHeight: '50px', whiteSpace: 'nowrap', display: 'none', zIndex: 4, transformOrigin: '50% 50%' });
    const qm = el('div', 'abs it', wC, { left: '736px', top: '1056px', width: '150px', textAlign: 'center', fontSize: '210px', lineHeight: '210px', color: GOLD, textShadow: `${OUTLINE(7, OUT)}, 10px 12px 0 rgba(0,0,0,.3)`, display: 'none', zIndex: 7, transformOrigin: '50% 70%' });
    qm.textContent = '?';
    const ok = el('div', 'abs', wC, { left: '756px', top: '1086px', width: '110px', height: '110px', borderRadius: '50%', background: GREEN, border: `8px solid ${OUT}`, boxSizing: 'border-box', display: 'none', zIndex: 7, transformOrigin: '50% 50%' });
    el('div', 'abs', ok, { left: '30px', top: '10px', width: '30px', height: '56px', boxSizing: 'border-box', borderRight: `14px solid #FFFFFF`, borderBottom: `14px solid #FFFFFF`, transform: 'rotate(40deg)' });
    const night = el('div', 'abs', SC, { inset: 0, background: '#0A0E28', opacity: 0, zIndex: 8, pointerEvents: 'none' });
    const sweatC = [0, 1].map(() => pixEl(wC, SWEAT, SWEAT_C, 13, { left: 0, top: 0, display: 'none', zIndex: 9 }));
    const MOUTH = [CXC + 20, CBC - (CWC * 30) / 32 * 0.4];
    const bites = PILE.map((_, i) => { const b = new Burst(wC, { n: 8, t0: LAPSE + i * 0.12 + 0.13, ox: MOUTH[0], oy: MOUTH[1], colors: ['#E8B86A', '#5A2A17', '#F2CD62'], speed: 360, grav: 900, life: 0.4, size: [8, 14], upBias: 0.3 }); b.ps.forEach((p) => (p.e.style.zIndex = 9)); return b; });

    // ═══ D · kapanış: VS ═══
    const SD = shot('#F08A24');
    const wD = el('div', 'abs', SD, { left: 0, top: 0, width: '1080px', height: '1920px' });
    const panel = (pts, col) => el('div', 'abs', wD, { left: '-160px', top: '-160px', width: '1400px', height: '2240px', background: `radial-gradient(rgba(255,255,255,.16) 3px, rgba(0,0,0,0) 3.6px) 0 0 / 24px 24px, ${col}`, clipPath: `polygon(${pts})` });
    const pnL = panel('0 0, 790px 0, 610px 100%, 0 100%', '#F08A24'), pnR = panel('790px 0, 100% 0, 100% 100%, 610px 100%', '#2F9E8F');
    el('div', 'abs', wD, { left: '-160px', top: '1575px', width: '1400px', height: '700px', background: 'rgba(0,0,0,.16)' });
    const heapD = el('div', 'abs', wD, { left: 0, top: 0, width: '1px', height: '1px', zIndex: 4 });
    // yığın Karamel'in önünde, çenesinin altında kalır (en üst sıra ~1460)
    const CWD = 520, KXD = 280, CXD = 800, CBD = 1600;
    for (let r = 0, n = 5; n > 1; r++, n--) for (let i = 0; i < n; i++) gofretEl(heapD, 140, { left: px(KXD + (i - (n - 1) / 2) * 112 + (r % 2) * 10 - 70), top: px(1660 - r * 48 - 56), transform: `rotate(${(((i * 5 + r * 3) % 7) - 3) * 2.5}deg)` });
    const kmD = new Mascot(wD, { who: 'karamel', w: CWD });
    kmD.root.style.zIndex = 3;
    const cvD = new Mascot(wD, { who: 'ceviz', w: CWD });
    cvD.root.style.zIndex = 3;
    const upD = upRig(wD, CWD, 4);
    show(upD.box, true);
    const vs = el('div', 'abs it', wD, { left: '420px', top: '905px', width: '240px', textAlign: 'center', fontSize: '150px', lineHeight: '150px', color: GOLD, textShadow: `${OUTLINE(8, OUT)}, 12px 14px 0 ${RED}`, zIndex: 6, transformOrigin: '50% 50%' });
    vs.textContent = 'VS';
    const vsConf = new Burst(wD, { n: 18, t0: CTA + 0.32, ox: 540, oy: 980, colors: [GOLD, '#FFFFFF', RED], speed: 700, grav: 1300, life: 0.7, size: [12, 22], upBias: 0.5 });
    vsConf.ps.forEach((p) => (p.e.style.zIndex = 7));

    // ═══ ekran katmanları: flaş, kırmızı nabız, balon, fiş, kaynak hapı, karartma, takip kartı ═══
    const thinkB = thinkEl(s.root, { zIndex: 16 });
    const thinkK = thinkEl(s.root, { left: '30px', top: '770px', zIndex: 16 }, true);
    const rcpt = receiptEl(s.root, { left: '650px', top: '690px', zIndex: 16 });
    const flashG = el('div', 'abs', s.root, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 19, pointerEvents: 'none' });
    const redF = el('div', 'abs', s.root, { inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(224,74,58,0) 30%, rgba(224,74,58,.85) 100%)', opacity: 0, zIndex: 18, pointerEvents: 'none' });
    // kaynak: tepede, altyazının (y 590) üstünde iki satır; 3 sn'den uzun ekranda; kart başına ≤ 12 kelime
    const src = el('div', 'abs', s.root, { left: '44px', right: '44px', top: '292px', padding: '10px 0 12px', borderRadius: '18px', background: 'rgba(20,26,40,.92)', border: `3px solid ${GOLD}`, textAlign: 'center', fontSize: '36px', lineHeight: '46px', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', zIndex: 17, display: 'none' });
    src.innerHTML = `Kaynak: Ailawadi ve Neslin, 1998<br><span style="color:${GOLD}">Evde stok artınca tüketim hızlanabiliyor</span>`;
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,26,40,.55)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#0E1220', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: ORANGE });

    /** uçuş: a → b, yay yüksekliği h, dönüş */
    const fly = (e, k, a, b, h, spin) => { const q = E.inOut(k); e.style.transform = `translate(${lerp(a[0], b[0], q)}px,${lerp(a[1], b[1], q) - h * Math.sin(Math.PI * q)}px) rotate(${spin * q}deg)`; };
    const slotXY = (cx, bottom, w, i) => { const U = w / 32; return [cx - w / 2 + SLOTS[i][0] * U, bottom - (w * 30) / 32 + SLOTS[i][1] * U]; };

    s.update = (lt) => {
      [spark, conf5, vsConf, ...bites].forEach((b) => b.update(lt));
      flashG.style.opacity = Math.max(lt >= IN && lt < IN + 0.16 ? 0.9 * (1 - (lt - IN) / 0.16) : 0, lt >= FIS && lt < FIS + 0.12 ? 0.35 * (1 - (lt - FIS) / 0.12) : 0);
      redF.style.opacity = Math.max(lt >= ANGRY && lt < ANGRY + 0.6 ? 0.5 * Math.exp(-(lt - ANGRY) * 5) : 0, lt >= DEGIL && lt < DEGIL + 0.7 ? 0.8 * Math.exp(-(lt - DEGIL) * 5) : 0);

      // ═══ A · reyon ═══
      const onA1 = lt < IN + 0.06, onA2 = lt >= SEE && lt < OUTT + 0.24, onA5 = lt >= RULE && lt < CTA + 0.24;
      show(SA, onA1 || onA2 || onA5);
      CROWD.forEach((c) => show(c.m.root, onA1));
      show(cvA.root, onA2 || onA5);
      show(fs5.root, onA5 && lt >= RULE + 0.25);
      raysA.style.transform = `rotate(${lt * 20}deg)`;
      if (onA1) {
        SA.style.transform = 'none';
        const kp = E.inOut(prog(lt, PUSH, 0.95)), dk = E.inOut(prog(lt, DIVE, IN - DIVE + 0.06));
        const punch = (lt >= ANGRY ? 0.035 * Math.exp(-(lt - ANGRY) * 6) : 0) + (lt >= DEGIL ? 0.05 * Math.exp(-(lt - DEGIL) * 6) : 0);
        const z0 = lerp(1.02 + 0.025 * prog(lt, 0, PUSH), 1.42, kp) * (1 + punch);
        cam(wA, lerp(z0, 4.4, dk * dk), lerp(540, SGX, kp), lerp(960, SGY, kp), shake(lt, ANGRY, 10, 0.3) + shake(lt, DEGIL, 18, 0.4), lerp(0, 1010 - SGY, kp) + shake(lt, DEGIL + 0.02, 8, 0.35));
        SA.style.filter = dk > 0 ? `blur(${(18 * Math.sqrt(dk)).toFixed(1)}px)` : 'none';
        SA.style.opacity = 1 - clamp((dk - 0.65) / 0.35);
        // yıldız: hafif sallanır, "indirim"de nabız; "değil"de kırmızı çarpı iner
        const pul = lt >= INDR && lt < INDR + 0.4 ? 0.09 * Math.sin(Math.PI * prog(lt, INDR, 0.4)) : 0;
        sgA.e.style.transform = `rotate(${Math.sin(lt * 2.1) * 3}deg) scale(${1 + pul + 0.015 * Math.sin(lt * 9)})`;
        sgA.e.style.filter = 'none';
        sgA.toks.forEach((t) => (t.style.transform = 'none'));
        raysA.style.opacity = 1;
        bars.forEach((b, i) => {
          const k = prog(lt, DEGIL + i * 0.07, 0.16);
          show(b, k > 0);
          b.style.transform = `rotate(${i ? -45 : 45}deg) scale(${lerp(1.8, 1, E.out(k))})`; b.style.opacity = clamp(k * 5);
        });
        // alışverişçiler: gofrete uzanır; "kızacak"ta kameraya döner, kızgın bakar, öfke işareti zonklar
        CROWD.forEach(({ m, x, b, w }, i) => {
          const ta = ANGRY + i * 0.06, mad = lt >= ta;
          const j = mad ? (lt < ta + 0.3 ? hop(lt - ta, 0.3, 24) : { y: 0, sx: 1, sy: 1 }) : hop(lt, 0.46 + i * 0.04, 9, i * 0.13);
          const lean = mad ? 1 + 0.05 * E.out(prog(lt, ta, 0.3)) : 1;
          const tr = mad && lt > ta + 0.3 ? Math.sin(lt * 46 + i * 2) * 1.6 : 0;
          m.set(mad ? 'calm' : 'happy', mad ? null : 'up', mad ? 'half' : 'happy');
          m.put(x + tr, b - j.y, { sx: j.sx * lean, sy: j.sy * lean });
          const a = ANG[i], ak = prog(lt, ta + 0.05, 0.2);
          show(a, ak > 0);
          if (ak > 0) { const pz = 1 + 0.16 * Math.max(0, Math.sin((lt - ta) * 13)); a.style.transform = `translate(${x + (x < 540 ? 0.24 : -0.24) * w - 63 + tr}px,${b - j.y - (0.78 * w * 30) / 32 - 63}px) scale(${E.back(ak) * pz * (w / 440)})`; }
        });
        show(armA.box, false); show(upA.box, false); flyA.forEach((f) => show(f, false));
      } else {
        bars.forEach((b) => show(b, false));
        ANG.forEach((a) => show(a, false));
      }
      if (onA2 || onA5) {
        const a2 = onA2;
        if (a2) whip(SA, lt, SEE, OUTT); else whip(SA, lt, RULE, CTA);
        SA.style.opacity = 1;
        const zA = 1.06 + 0.04 * (a2 ? prog(lt, SEE, OUTT - SEE) : prog(lt, RULE, CTA - RULE)) + (a2 && lt >= GOR ? 0.03 * Math.exp(-(lt - GOR) * 5) : 0);
        cam(wA, zA, 540, SGY - SGW / 2, shake(lt, GOR, 8, 0.25) + shake(lt, DEG2, 10, 0.3), 0);
        // yıldız: tuzakta sözcükler seslendirmeyle parlar; kuralda ayartır, sonra söner
        const tempt = !a2 && lt >= KAMP && lt < DEG2 ? 1 : 0, dfl = !a2 ? E.out(prog(lt, DEG2, 0.5)) : 0;
        sgA.toks.forEach((t, i) => {
          const k = a2 ? prog(lt, TOK[i], 0.28) : tempt ? (((lt - KAMP) * 4 - i * 0.25) % 1 + 1) % 1 : 0;
          const sc = 1 + (a2 ? 0.45 : 0.25) * (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0);
          t.style.transform = `scale(${sc}) rotate(${(sc - 1) * -14}deg)`;
        });
        const wig = tempt ? 7 * Math.sin((lt - KAMP) * 18) : 0;
        sgA.e.style.transform = `translateY(${80 * dfl}px) rotate(${Math.sin(lt * 2.1) * 3 * (1 - dfl) + wig + 24 * dfl}deg) scale(${(1 + 0.015 * Math.sin(lt * 9) + 0.05 * tempt * Math.abs(Math.sin((lt - KAMP) * 9))) * (1 - 0.2 * dfl)})`;
        sgA.e.style.filter = dfl > 0 ? `saturate(${1 - 0.75 * dfl}) brightness(${1 - 0.15 * dfl})` : tempt ? `brightness(${1 + 0.15 * Math.abs(Math.sin((lt - KAMP) * 9))})` : 'none';
        raysA.style.opacity = (1 - dfl) * (tempt ? 1 : 0.8);
        // Ceviz
        let cx = CXA, cb = CBA, rot = 0, mood = 'calm', eyes = 'mood', paws = null, sx = 1, sy = 1, mode = 'none';
        if (a2) {
          // tuzak: yıldıza bakar, sözcüklerde gözleri büyür; "gördün"de zıplar, gofretler kucağına uçar
          const j = lt >= GOR && lt < GOR + 0.42 ? hop(lt - GOR, 0.42, 46) : null;
          if (j) { cb -= j.y; sx = j.sx; sy = j.sy; }
          mood = lt >= GOR ? 'happy' : 'calm';
          eyes = lt >= GOR ? 'happy' : lt >= TOK[0] ? 'wide' : blink(lt, 0.2) === 'closed' ? 'closed' : 'mood';
          paws = lt >= GOR && lt < GOR + 0.2 ? 'up' : null;
          mode = lt >= GOR + 0.2 ? 'arm' : 'none';
        } else {
          // kural: sakin yürüyerek gelir; "bir tane"de tek gofret alır; "sana"da başını sallar
          const kw = prog(lt, RULE + 0.05, 0.5);
          if (kw < 1) { const jw = hop(lt, 0.25, 16); cx = lerp(-260, CXA, E.out(kw)); cb -= jw.y * (1 - kw); rot = 4 * Math.sin(lt * 25) * (1 - kw); }
          const got = lt >= ONE + 0.26;
          const j = lt >= ONE + 0.26 && lt < ONE + 0.7 ? hop(lt - ONE - 0.26, 0.44, 40) : lt >= DEG2 + 0.1 && lt < DEG2 + 0.55 ? hop(lt - DEG2 - 0.1, 0.45, 36) : null;
          if (j) { cb -= j.y; sx = j.sx; sy = j.sy; }
          const shk = lt >= SANA && lt < SANA + 0.45 ? 8 * Math.sin((lt - SANA) * 34) * (1 - prog(lt, SANA, 0.45)) : 0;
          rot += shk;
          mood = got ? 'happy' : 'thoughtful';
          eyes = lt >= SANA && lt < SANA + 0.45 ? 'squeeze' : got ? 'happy' : blink(lt, 0.4) === 'closed' ? 'closed' : 'mood';
          if (!got && lt >= ONE) paws = 'up';
          mode = got ? 'up' : 'none';
        }
        cvA.set(mood, paws, eyes);
        const tf = { rot, sx, sy };
        cvA.put(cx, cb, tf);
        show(armA.box, mode === 'arm'); show(upA.box, mode === 'up');
        if (mode === 'arm') { armA.put(cx, cb, tf); armA.gs.forEach((g, i) => { const landed = lt >= GOR - 0.05 + i * 0.04 + 0.26; show(g, landed); g.style.transform = `rotate(${SLOTS[i][2] + Math.sin(lt * 14 + i) * 2}deg)`; }); }
        if (mode === 'up') upA.put(cx, cb, tf);
        // uçan gofretler: tuzakta sepetten kucağa altı tane; kuralda tek tane başının üstüne
        flyA.forEach((f, i) => {
          if (a2) {
            const ta = GOR - 0.05 + i * 0.04, k = prog(lt, ta, 0.26);
            show(f, k > 0 && k < 1);
            if (k > 0 && k < 1) { const [hx, hy] = HEAP[i + 8]; fly(f, k, [BINX + hx - 70, BINT + hy - 28], slotXY(cx, cb, CWA, i), 240, 360 + SLOTS[i][2]); }
          } else {
            const k = prog(lt, ONE, 0.26);
            show(f, i === 0 && k > 0 && k < 1);
            if (i === 0 && k > 0 && k < 1) { const U = CWA / 32; fly(f, k, [BINX - 70, BINT - 98], [cx - CWA / 2 + UPX * U + (UPW - GW) * U / 2, cb - (CWA * 30) / 32 + UPY * U], 200, -360); }
          }
        });
        bin.gs.forEach((g, i) => show(g, a2 ? !(i >= 8 && lt >= GOR - 0.05 + (i - 8) * 0.04) : !(i === 10 && lt >= ONE)));
        // Fıstık (kural): zıplayarak gelir; yıldız sönünce sevinir
        if (!a2 && lt >= RULE + 0.25) {
          const k = prog(lt, RULE + 0.25, 0.42), e = E.inOut(k), land = RULE + 0.67;
          const sq = lt >= land && lt < land + 0.22 ? Math.sin(Math.PI * prog(lt, land, 0.22)) : 0;
          const yay = lt >= DEG2 + 0.05, jy = yay ? hop(lt - DEG2 - 0.05, 0.45, 30).y : 0;
          fs5.set(yay ? 'celebrate' : 'calm', yay ? 'up' : null, k < 1 ? 'wide' : blink(lt, 0.6) === 'closed' ? 'closed' : 'mood');
          fs5.put(lerp(1300, 830, e), lerp(1200, 1585, e) - 300 * Math.sin(Math.PI * e) - jy, { sx: 1 + 0.1 * sq, sy: 1 - 0.12 * sq, rot: k < 1 ? -20 * (1 - e) : 0 });
        }
      }

      // ═══ B · marketin önü ═══
      const onB1 = lt >= IN - 0.02 && lt < SEE + 0.24, onB2 = lt >= OUTT && lt < Q + 0.24;
      show(SB, onB1 || onB2);
      if (!onB1) show(thinkB, false);
      if (onB1 || onB2) {
        let cx = 540, cb = 1650, sc = 1, rot = 0, op = 1, mood = 'happy', eyes = 'mood', j = null, carry = false;
        if (onB1) {
          SB.style.opacity = clamp(prog(lt, IN - 0.02, 0.1));
          const wo = E.inOut(prog(lt, SEE, 0.22));
          SB.style.transform = `translateX(${-1080 * wo}px)`; blurOn(SB, wo);
          const zB = lerp(1.12, 1.0, E.out(prog(lt, IN, 0.5))) + 0.025 * prog(lt, IN, SEE - IN);
          cam(wB, zB, 540, 780, 0, 0);
          bgB.style.filter = 'none';
          const opn = E.inOut(prog(lt, DOOR - 0.3, 0.24)) * (1 - E.inOut(prog(lt, DOOR + 0.42, 0.22)));
          sf.pL.style.transform = `translateX(${-176 * opn}px)`; sf.pR.style.transform = `translateX(${176 * opn}px)`;
          // yürür, kapıdan girer (küçülüp kaybolur)
          const kw = prog(lt, IN, DOOR - IN), ke = prog(lt, DOOR, 0.36);
          cx = lerp(-260, 540, 1 - (1 - kw) ** 1.6);
          j = ke < 1 ? hop(lt, 0.32, 14) : null;
          rot = 3 * Math.sin((lt * Math.PI) / 0.32) * (1 - ke);
          cb = lerp(1650, 1392, E.inOut(ke)); sc = lerp(1, 0.6, E.inOut(ke)); op = 1 - clamp((ke - 0.55) / 0.45);
          eyes = blink(lt, 0.1) === 'closed' ? 'closed' : 'mood';
          // düşünce balonu: başının üstünde, Ceviz'le gider
          const tk = prog(lt, THINK, 0.3), to = prog(lt, DOOR + 0.05, 0.2);
          show(thinkB, tk > 0 && to < 1);
          if (tk > 0 && to < 1) {
            const hx = (cx - 540) * zB + 540, hy = (cb - (CWB * 30) / 32 * sc - 780) * zB + 780;
            thinkB.style.left = px(hx + 30); thinkB.style.top = px(hy - 232);
            popIn(thinkB, tk, { fromY: 40 });
            thinkB.style.opacity = clamp(tk * 5) * (1 - to);
          }
        } else {
          whip(SB, lt, OUTT, Q);
          SB.style.opacity = 1;
          cam(wB, 1.0 + 0.03 * prog(lt, OUTT, Q - OUTT), 540, 780, shake(lt, CIK, 6, 0.25), 0);
          const kbl = clamp(prog(lt, FIS, 0.25));
          bgB.style.filter = kbl > 0 ? `blur(${(6 * kbl).toFixed(1)}px) brightness(${(1 - 0.12 * kbl).toFixed(3)})` : 'none';
          const opn = 1 - E.inOut(prog(lt, OUTT + 0.5, 0.25));
          sf.pL.style.transform = `translateX(${-176 * opn}px)`; sf.pR.style.transform = `translateX(${176 * opn}px)`;
          // kucak dolusu gofretle kapıdan fırlar
          const ko = prog(lt, OUTT + 0.04, 0.4);
          cb = lerp(1392, 1650, E.out(ko)) - 130 * Math.sin(Math.PI * ko); sc = lerp(0.6, 1, E.out(ko));
          const land = OUTT + 0.44;
          const sq = lt >= land && lt < land + 0.2 ? Math.sin(Math.PI * prog(lt, land, 0.2)) : 0;
          j = lt >= CIK && lt < CIK + 0.42 ? hop(lt - CIK, 0.42, 34) : { y: 0, sx: 1 + 0.08 * sq, sy: 1 - 0.1 * sq };
          eyes = 'happy'; carry = true;
          rot = Math.sin(lt * 7) * 2;
        }
        cvB.set(mood, null, eyes);
        const tf = { sx: sc * (j ? j.sx : 1), sy: sc * (j ? j.sy : 1), rot, op };
        cvB.put(cx, cb - (j ? j.y : 0), tf);
        show(armB.box, carry);
        if (carry) { armB.put(cx, cb - (j ? j.y : 0), tf); armB.gs.forEach((g, i) => (g.style.transform = `rotate(${SLOTS[i][2] + Math.sin(lt * 11 + i * 1.3) * 4}deg)`)); }
      }
      // plan ve fiş (ekran katmanı): 1 gofret 10 TL / 6 gofret 40 TL; odaya geçince uçup gider
      const rOn = lt >= FIS && lt < Q + 0.5;
      show(rcpt, rOn);
      if (rOn) {
        const kp = E.out(prog(lt, FIS, 0.32)), ko = E.inOut(prog(lt, Q + 0.24, 0.26));
        rcpt.style.clipPath = `inset(-40px -40px calc(${(100 * (1 - kp)).toFixed(1)}% + ${(40 * (1 - kp)).toFixed(1)}px) -40px)`;  // "örnek" etiketi kutunun dışına taşar
        rcpt.style.transform = `translate(${900 * ko}px,${-40 * (1 - kp) - 100 * ko}px) rotate(${4 + 28 * ko}deg) scale(.9)`;
      }
      const kOn = lt >= FIS + 0.16 && lt < Q + 0.5;
      show(thinkK, kOn);
      if (kOn) {
        const ko = E.inOut(prog(lt, Q + 0.24, 0.26));
        popIn(thinkK, prog(lt, FIS + 0.16, 0.3), { fromY: 40, base: `translate(${-900 * ko}px,${-100 * ko}px) rotate(${-24 * ko}deg)` });
      }

      // ═══ C · yurt odası ═══
      const onC = lt >= Q && lt < RULE + 0.24;
      show(SC, onC);
      if (onC) {
        whip(SC, lt, Q, RULE);
        const kb = lt >= BITER ? 0.05 * Math.exp(-(lt - BITER) * 5) : 0;
        cam(wC, lerp(1.0, 1.06, E.inOut(prog(lt, Q, RULE - Q))) * (1 + kb), 640, 1000, shake(lt, BITER, 12, 0.3), shake(lt, BITER + 0.02, 6, 0.3));
        // pencere: hızlandırılmış zamanda iki gün geçer (gece → gündüz → gece → gündüz → gece)
        const kL = prog(lt, LAPSE, 0.78), df = kL > 0 && kL < 1 ? 0.5 - 0.5 * Math.cos(4 * Math.PI * kL) : 0;
        const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
        rm.sky.style.background = mix([30, 37, 80], [142, 208, 242], df);
        rm.stars.forEach((st) => (st.style.opacity = 1 - df));
        const arc = (kL * 2) % 1;
        rm.sun.style.opacity = clamp((df - 0.35) * 4); rm.moon.style.opacity = clamp((0.65 - df) * 4);
        rm.sun.style.transform = `translate(${lerp(-20, 160, arc)}px,${120 - 90 * Math.sin(Math.PI * arc)}px)`;
        rm.moon.style.transform = kL > 0 && kL < 1 ? `translate(${lerp(-20, 160, (arc + 0.5) % 1)}px,${120 - 90 * Math.sin(Math.PI * ((arc + 0.5) % 1))}px)` : 'translate(150px,40px)';
        night.style.opacity = 0.16 * (1 - df);
        rm.glow.style.opacity = 1 - 0.8 * df;
        // masadaki yığın: düşer, sonra tepeden tek tek yenir
        const BT = (i) => LAPSE + i * 0.12;
        pileC.forEach((g, ii) => {
          const i = 5 - ii;  // tepeden başla
          const kd = prog(lt, Q + 0.04 + ii * 0.04, 0.26), kf = prog(lt, BT(i), 0.13);
          show(g, kf < 1);
          const [x, y, r] = PILE[ii];
          if (kf > 0) fly(g, kf, [0, 0], [MOUTH[0] - x, MOUTH[1] - y], 60, 30);
          else g.style.transform = `translateY(${-320 * (1 - E.out(kd)) + (kd > 0.7 && kd < 1 ? -18 * Math.sin(Math.PI * (kd - 0.7) / 0.3) : 0)}px) rotate(${r}deg)`;
          g.style.opacity = kd > 0 ? 1 : 0;
        });
        wraps.forEach((w, i) => { const k = prog(lt, BT(i) + 0.14, 0.18); show(w, k > 0); if (k > 0) popIn(w, k, { fromY: -60, rot: 40, base: '' }); });
        // takvim: plan (her güne bir gofret); "haftalık"ta nabız; hızlandırılmış zamanda ilk iki güne kayar ve yenir
        icons.forEach((g, i) => {
          const kin = prog(lt, PLAN + i * 0.1, 0.24), kh = prog(lt, HAFTA + i * 0.07, 0.24);
          const tm = LAPSE + (i - 2) * 0.06, km = i >= 2 ? E.inOut(prog(lt, tm, 0.2)) : 0;
          const ke = prog(lt, BT(i) + 0.13, 0.1);
          show(g, kin > 0 && ke < 1);
          const dx = (i % 2 - i) * CAL.cw * km, dy = -28 * Math.floor(i / 2) * km;
          const s1 = (kin < 1 ? E.back(kin) : 1) * (1 + 0.3 * (kh > 0 && kh < 1 ? Math.sin(Math.PI * kh) : 0)) * (1 - ke);
          g.style.transform = `translate(${dx}px,${dy + (i >= 2 ? -40 * Math.sin(Math.PI * km) : 0)}px) scale(${s1})`;
        });
        rm.cells.forEach((c, i) => (c.style.background = lt >= GUN && i >= 2 ? '#E2DED6' : '#F1EDE2'));
        // ayraç: "1 HAFTA" (yeşil, yedi gün) → "2 GÜN" (kırmızı, iki gün)
        const kbk = prog(lt, HAFTA, 0.28), kg = E.inOut(prog(lt, GUN, 0.26));
        show(brk, kbk > 0); show(brl, kbk > 0);
        if (kbk > 0) {
          const wFull = 7 * CAL.cw - 6, wNow = lerp(wFull, 2 * CAL.cw - 6, kg), col = lt >= GUN ? RED : GREEN;
          brk.style.width = px(wNow); brk.style.background = col; brl.style.background = col;
          brl.textContent = lt >= GUN + 0.13 ? '2 GÜN' : '1 HAFTA';
          const bw = brl.offsetWidth || 260;
          brl.style.left = px(CAL.x + 14 + wNow / 2 - bw / 2);
          const pk = lt >= GUN + 0.13 ? prog(lt, GUN + 0.13, 0.25) : kbk;
          brl.style.transform = `scale(${(pk < 1 ? E.back(pk) : 1) * (lt >= GUN + 0.13 ? 1.22 : 1)})`; brk.style.opacity = clamp(kbk * 4);
        }
        // "?" → yeşil onay
        const kq = prog(lt, QMARK, 0.26), kx = prog(lt, EVET, 0.12);
        show(qm, kq > 0 && kx < 1);
        if (kq > 0 && kx < 1) qm.style.transform = `scale(${(kq < 1 ? E.back(kq) : 1 + 0.06 * Math.sin((lt - QMARK) * 10)) * (1 - kx)}) rotate(${Math.sin((lt - QMARK) * 7) * 8}deg)`;
        const ko2 = prog(lt, EVET, 0.25), kfo = prog(lt, HAFTA - 0.3, 0.25);
        show(ok, ko2 > 0 && kfo < 1);
        if (ko2 > 0 && kfo < 1) ok.style.transform = `scale(${(ko2 < 1 ? E.back(ko2) : 1) * (1 - kfo)})`;
        // Ceviz: gururla başını sallar; hızlandırılmış zamanda çiğner; "biter"de şaşkın
        const chew = lt >= LAPSE && lt < BITER, shock = lt >= BITER;
        const nod = lt >= PLAN && lt < QMARK ? hop(lt - PLAN, 0.34, 10) : lt >= EVET && lt < EVET + 0.4 ? hop(lt - EVET, 0.4, 26) : null;
        const jb = shock && lt < BITER + 0.4 ? hop(lt - BITER, 0.4, 30) : null;
        const jj = nod || jb;
        cvC.set(shock ? 'calm' : 'happy', null, shock ? 'wide' : chew ? (Math.floor(lt / 0.06) % 2 ? 'squeeze' : 'happy') : lt < PLAN ? 'happy' : blink(lt, 0.3) === 'closed' ? 'closed' : 'mood');
        cvC.put(CXC + (chew ? Math.sin(lt * 60) * 3 : 0), CBC - (jj ? jj.y : 0), { sx: jj ? jj.sx : 1, sy: jj ? jj.sy : 1 });
        sweatC.forEach((e, i) => {
          const on = shock, ph = ((lt + i * 0.3) % 0.6) / 0.6;
          show(e, on);
          if (on) { e.style.transform = `translate(${CXC + [-0.34, 0.3][i] * CWC}px,${CBC - 0.9 * (CWC * 30) / 32 + ph * 110}px)`; e.style.opacity = 1 - ph; }
        });
      }
      show(src, lt >= ANS + 0.12 && lt < LAPSE + 0.96);
      if (lt >= ANS + 0.12) popIn(src, prog(lt, ANS + 0.12, 0.3), { fromY: -40 });

      // ═══ D · kapanış: VS ═══
      const onD = lt >= CTA;
      show(SD, onD);
      if (onD) {
        const wk = E.inOut(prog(lt, CTA, 0.22));
        SD.style.transform = `translateX(${1080 * (1 - wk)}px)`; blurOn(SD, wk);
        cam(wD, 1 + 0.04 * E.inOut(prog(lt, CTA, 2.4)), 540, 1300, shake(lt, CTA + 0.32, 10, 0.3), 0);
        const kv = prog(lt, CTA + 0.3, 0.2);
        vs.style.transform = `scale(${kv > 0 ? lerp(2.6, 1, E.out(kv)) * (1 + 0.06 * Math.sin(lt * 8)) : 0}) rotate(${-6 + Math.sin(lt * 3) * 3}deg)`;
        vs.style.opacity = clamp(kv * 5);
        pnL.style.filter = lt >= STOK && lt < STOK + 0.5 ? `brightness(${1 + 0.25 * Math.sin(Math.PI * prog(lt, STOK, 0.5))})` : 'none';
        pnR.style.filter = lt >= TEK && lt < TEK + 0.5 ? `brightness(${1 + 0.25 * Math.sin(Math.PI * prog(lt, TEK, 0.5))})` : 'none';
        const jk = lt >= STOK && lt < STOK + 0.45 ? hop(lt - STOK, 0.45, 40) : hop(lt, 0.52, 12, 0.1);
        kmD.set('celebrate', 'up', 'happy');
        kmD.put(KXD, CBD - jk.y, { sx: jk.sx, sy: jk.sy });
        const jc = lt >= TAPF && lt < TAPF + 0.42 ? hop(lt - TAPF, 0.42, 40) : lt >= TEK && lt < TEK + 0.45 ? hop(lt - TEK, 0.45, 40) : hop(lt, 0.56, 10, 0.3);
        cvD.set('happy', null, 'happy');
        const tf = { sx: jc.sx, sy: jc.sy };
        cvD.put(CXD, CBD - jc.y, tf); upD.put(CXD, CBD - jc.y, tf);
      }

      scrim.style.opacity = 0.7 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
