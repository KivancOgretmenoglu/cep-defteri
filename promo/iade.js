/* İade saati (iade-saati, ~24,5 sn; kavram: internetten alınan üründe 14 gün cayma hakkı, satıcının anlaşmalı kargosuyla
 * ücretsiz iade ve asıl tuzak "sonra yaparım"). İki referans videodan: üçlü kanca (ilk karede görüntü, yazı ve söz aynı
 * şeyi söyler) ve "yenilik yanılsaması" (her ~2 sn'de yeni bir öğe ya da yeni bir soru). Tek mekân: Fıstık'ın yurt odası.
 *  1 kanca (0–2,75): ilk karede Fıstık kargodan çıkan bol beden neon montun içinde, yakasından fırlamış 1.500 TL etiketi
 *    sallanır, açık kutu ve ambalaj parçaları yerde; "rezalet"te ürperir (x göz, ter); "Saat"te duvar saati büyür, akrep ve
 *    yelkovan döner, ekran kırmızı nabız atar; takvime dalış.
 *  2 açıklama (2,75–5,8): takvim yakın çekim, 14 gün tek tek dolar, "SEBEP GEREKMEZ" damgası; kamera aşağı iner: Fıstık
 *    montu kutuya fırlatır, kutu kapanır, "İADE" etiketi.
 *  3 soru (5,8–7,84): çapraz VS: SEN (kutu başında) / SATICI (Diken tezgâhta); ortada "İADE KARGOSU ? TL" etiketi.
 *  4 karar (7,84–10,84): gerçek 3 sn; etiket her kalp atışında bir yana savrulur, kamera o yana kayar; kırmızı kenar.
 *  5 cevap (10,84–14,2): etiket satıcıya geçer ("SATICI ÖDER"), Diken terler; anlaşmalı kargo arabası kayarak gelir, kutu
 *    Fıstık'ın başından arabaya atlar, araba satıcıya gider; "SEN: 0 TL". Kaynak hapı 3,2 sn ekranda.
 *  6 tuzak (14,2–18,16): oda; Fıstık esner, yatağa atlar, "Sonra yaparım..." balonu; hızlandırılmış zaman (pencerede gece
 *    ve gündüz, saat döner, takvim 2→14, kutuya örümcek ağı); "15" kırmızı, İADE etiketi düşer, mont kutudan fırlayıp
 *    Fıstık'ın üstüne geçer, kanatlı para pencereden uçar.
 *  7 kapanış (18,16–): Fıstık dolabı açar, iade bekleyen kutular çığ gibi dökülür, biri başına şapka olur; kapanış sorusu;
 *    ortak takip kartı (Fıstık bol koluyla el sallar, dokunuşta zıplar). Döngü: ilk kareye döner. Tutarlar örnek.
 * Olaylar: puff, cringe, tik, dive, days, gun, stamp, tilt, pack, label, whip, sen, satici, fee, kim, count, zero, win, van,
 * stop, pick, away, ode, room, tuzak, flop, later, lapse, d15, peel, coat, fly, cta, open, spill, bonk, teeter, follow,
 * tapf, dim. Ses audio.py'deki cue_iade. */
function defineIade() {
  const INK = '#1F2A44', OUT = '#2A1E1A', RED = '#E04A3A', GREEN = '#2F8F5A', GOLD = '#FFD25A', BLUE = '#2E5AAC', ORANGE = '#E9893C';
  const NEON = '#C8F03A', NEOND = '#93B81E', NEONH = '#E8FF8C', PINK = '#FF4FA0';
  // kargo kutusu: kapalı (bantlı), açık (kapaklar dışa), mont dolu; üçü de aynı 20 × 14 ızgarada
  const BODY = ['..oCCCCCCCCCCCCCCo..', '..oCCCCCCCCCCCCCCo..', '..oCCCCCCCCCCCCCCo..', '..oDDDDDDDDDDDDDDo..', '..oooooooooooooooo..'];
  const BOXC = ['....................', '....................', '....................', '..oooooooooooooooo..', '..oKKKKKKTTKKKKKKo..', '..oKKKKKKTTKKKKKKo..', '..oooooooTTooooooo..', '..oCCCCCCTTCCCCCCo..', '..oCCCCCCTTCCCCCCo..', ...BODY];
  const BOXO = ['ooo..............ooo', 'oKKo............oKKo', '.oKKo..........oKKo.', '..oKKooooooooooKKo..', '..oIIIIIIIIIIIIIIo..', '..oIIIIIIIIIIIIIIo..', '..oooooooooooooooo..', '..oCCCCCCCCCCCCCCo..', '..oCCCCCCCCCCCCCCo..', ...BODY];
  const BOXN = ['ooo..............ooo', 'oKKo...oooooo...oKKo', '.oKKo.oNNNNNNo.oKKo.', '..oKKoNNNPNNNNoKKo..', '..oNNNNNPNNNNNNNNo..', '..oNNPNNNNNNNPNNNo..', '..oooooooooooooooo..', '..oCCCCCCCCCCCCCCo..', '..oCCCCCCCCCCCCCCo..', ...BODY];
  const BOX_COL = { o: OUT, K: '#DDAE6E', C: '#C88D4F', D: '#A87038', T: '#EBD9A6', I: '#5A3A1E', N: NEON, P: PINK };
  const OUTLINE = (w, c) => `${w}px 0 0 ${c}, -${w}px 0 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}, ${w - 2}px ${w - 2}px 0 ${c}, -${w - 2}px ${w - 2}px 0 ${c}, ${w - 2}px -${w - 2}px 0 ${c}, -${w - 2}px -${w - 2}px 0 ${c}`;
  /** Manga hız çizgileri: merkezde boşluk, dışa doğru beyaz ışınlar */
  const speedLines = (parent, cx, cy, col, z) => el('div', 'abs', parent, { left: px(cx - 1500), top: px(cy - 1500), width: '3000px', height: '3000px', borderRadius: '50%', zIndex: z, pointerEvents: 'none', opacity: 0,
    background: `repeating-conic-gradient(from 0deg, ${col} 0 2.2deg, rgba(255,255,255,0) 2.2deg 9deg)`, WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 16%, #000 36%)', maskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 16%, #000 36%)' });
  /** Kamera: dünyanın (fx, fy) noktası ekranda (fx + dx, fy + dy)'ye düşer, z katı büyür ve rot kadar döner */
  const cam = (e, z, fx, fy, dx = 0, dy = 0, rot = 0) => {
    e.style.transformOrigin = '0 0';
    e.style.transform = `translate(${fx + dx}px,${fy + dy}px) rotate(${rot}deg) scale(${z}) translate(${-fx}px,${-fy}px)`;
  };

  /** Yurt odası: çizgili duvar kâğıdı, süpürgelik, ahşap zemin; fy zemin çizgisi. Kenarlar kamera sarsıntısına pay bırakır. */
  function roomBg(parent, fy, H = 1920) {
    el('div', 'abs', parent, { left: '-240px', top: '-240px', width: '1560px', height: px(fy + 240), background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.2) 0 56px, rgba(255,255,255,0) 56px 112px), linear-gradient(#F3DFC2, #E5C69E)' });
    el('div', 'abs', parent, { left: '-240px', top: px(fy), width: '1560px', height: px(H - fy + 240), background: 'repeating-linear-gradient(180deg, #C69866 0 62px, #AD7D50 62px 68px)' });
    el('div', 'abs', parent, { left: '-240px', top: px(fy - 26), width: '1560px', height: '30px', background: '#FFF6E8', borderBottom: `6px solid ${OUT}` });
  }
  /** Pencere: gündüz göğü ve üstünde gece katmanı, güneş/ay, bulut, kayıt kolu ve perdeler */
  function windowEl(parent, x, y, w, h) {
    el('div', 'abs', parent, { left: px(x - 70), top: px(y - 46), width: px(w + 140), height: '20px', borderRadius: '10px', background: '#8B5A2B', border: `5px solid ${OUT}`, boxSizing: 'border-box', zIndex: 2 });
    const f = el('div', 'abs', parent, { left: px(x), top: px(y), width: px(w), height: px(h), border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px', overflow: 'hidden', background: '#6FBDEB' });
    el('div', 'abs', f, { inset: 0, background: 'linear-gradient(#6FBDEB, #CFEFFB)' });
    const night = el('div', 'abs', f, { inset: 0, background: 'radial-gradient(circle, #FFFFFF 2px, rgba(255,255,255,0) 3px) 0 0 / 44px 52px, linear-gradient(#141B40, #2C3A74)', opacity: 0 });
    const orb = el('div', 'abs', f, { left: px(w * 0.56), top: px(h * 0.14), width: '74px', height: '74px', borderRadius: '50%', background: '#FFE27A', boxShadow: '0 0 30px 10px rgba(255,226,122,.55)' });
    pixEl(f, CLOUD, { c: '#FFFFFF', d: '#D6E8F2' }, 8, { left: px(w * 0.06), top: px(h * 0.56) });
    el('div', 'abs', f, { left: px((w - 20) / 2 - 7), top: '-10px', width: '14px', height: px(h + 20), background: '#FFF6E8', boxShadow: `0 0 0 4px ${OUT}` });
    el('div', 'abs', f, { left: '-10px', top: px((h - 20) / 2 - 7), width: px(w + 20), height: '14px', background: '#FFF6E8', boxShadow: `0 0 0 4px ${OUT}` });
    [0, 1].forEach((i) => el('div', 'abs', parent, { left: px(i ? x + w - 40 : x - 40), top: px(y - 30), width: '80px', height: px(h + 80), background: 'repeating-linear-gradient(90deg, #E46A5A 0 18px, #C8503F 18px 24px)', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '0 0 20px 20px', zIndex: 1 }));
    return { f, night, orb };
  }
  /** Duvar saati; set(dakika, saniye): akrep, yelkovan ve kırmızı saniye ibresi */
  function clockEl(parent, cx, cy, r) {
    const c = el('div', 'abs', parent, { left: px(cx - r), top: px(cy - r), width: px(2 * r), height: px(2 * r), borderRadius: '50%', background: '#FFFFFF', border: `9px solid ${OUT}`, boxSizing: 'border-box', boxShadow: '0 8px 0 rgba(0,0,0,.14)', transformOrigin: '50% 50%', zIndex: 2 });
    const R = r - 9;  // iç yarıçap: çocuklar dolgu kutusuna göre konumlanır
    for (let i = 0; i < 12; i++) el('div', 'abs', c, { left: px(R - 4), top: '6px', width: '8px', height: px(i % 3 ? 10 : 18), background: OUT, transformOrigin: `4px ${R - 6}px`, transform: `rotate(${i * 30}deg)` });
    const hand = (len, wd, col) => el('div', 'abs', c, { left: px(R - wd / 2), top: px(R - len), width: px(wd), height: px(len), background: col, borderRadius: px(wd / 2), transformOrigin: '50% 100%' });
    const hh = hand(R * 0.5, 12, OUT), mh = hand(R * 0.74, 8, OUT), sh = hand(R * 0.8, 4, RED);
    el('div', 'abs', c, { left: px(R - 9), top: px(R - 9), width: '18px', height: '18px', borderRadius: '50%', background: RED });
    return { c, set: (m, sec) => { hh.style.transform = `rotate(${m * 0.5}deg)`; mh.style.transform = `rotate(${m * 6}deg)`; sh.style.transform = `rotate(${sec * 6}deg)`; } };
  }
  /** Duvar takvimi (kargonun geldiği günden sayar): kırmızı başlık "GÜN", büyük gün sayısı */
  function calEl(parent, x, y, w, h) {
    const c = el('div', 'abs', parent, { left: px(x), top: px(y), width: px(w), height: px(h), background: '#FFFFFF', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '14px', boxShadow: '0 10px 0 rgba(0,0,0,.14)', transformOrigin: '50% 0%', zIndex: 2 });
    const head = el('div', 'abs it', c, { left: 0, right: 0, top: 0, height: px(h * 0.27), borderRadius: '6px 6px 0 0', background: RED, color: '#FFFFFF', fontSize: px(h * 0.17), display: 'flex', alignItems: 'center', justifyContent: 'center' });
    head.textContent = 'GÜN';
    [0.27, 0.73].forEach((k) => el('div', 'abs', c, { left: px(w * k - 19), top: '-30px', width: '22px', height: '44px', borderRadius: '11px', background: '#8E99A4', border: `5px solid ${OUT}`, boxSizing: 'border-box' }));
    const num = el('div', 'abs it', c, { left: 0, right: 0, top: px(h * 0.31), textAlign: 'center', fontSize: px(h * 0.56), lineHeight: px(h * 0.6), color: OUT });
    num.textContent = '1';
    return { c, head, num };
  }
  /** Kargo kutusu: set('c' kapalı | 'o' açık | 'n' mont dolu); label: önünde "İADE" etiketi */
  function boxEl(parent, cell, css = {}, label = false) {
    const e = el('div', 'abs', parent, { width: px(20 * cell), height: px(14 * cell), ...css });
    const art = el('div', 'abs', e, { left: 0, top: 0 });
    const lab = label ? el('div', 'abs it', e, { left: px(5 * cell), top: px(8.1 * cell), width: px(10 * cell), height: px(3.5 * cell), boxSizing: 'border-box', background: '#FFFFFF', border: `${Math.max(3, Math.round(cell * 0.3))}px solid ${OUT}`, borderRadius: px(cell * 0.45), color: RED, fontSize: px(2.7 * cell), lineHeight: px(3.0 * cell), textAlign: 'center', display: 'none' }) : null;
    if (lab) lab.textContent = 'İADE';
    let k = '';
    const set = (kind) => { if (kind !== k) { k = kind; art.innerHTML = pix(kind === 'o' ? BOXO : kind === 'n' ? BOXN : BOXC, BOX_COL, cell); } };
    set('c');
    return { e, lab, set };
  }
  /** Mascot ile aynı kutu ve dönüşüm: içindeki çizim sprite biriminde (32 × 30) gövdeye oturur */
  const rigBox = (parent, w, z) => {
    const box = el('div', 'abs', parent, { left: 0, top: 0, width: px(w), height: px((w * 30) / 32), transformOrigin: '50% 100%', zIndex: z, pointerEvents: 'none', display: 'none' });
    const put = (cx, bottom, { sx = 1, sy = 1, rot = 0 } = {}) => {
      const st = box.style;
      st.left = px(cx - w / 2); st.top = px(bottom - (w * 30) / 32); st.transform = `rotate(${rot}deg) scale(${sx}, ${sy})`;
    };
    return { box, put, U: w / 32 };
  };
  /** Kargodan çıkan bol beden neon mont (value.js'teki piksel uzuvlarla, sprite biriminde): kabarık gövde pembe dikişli,
   *  yakada şişkin kapüşon (ağız ve burun açık kalır), omuzdan çıkıp patilerin çok altına sarkan kollar (pati görünmez).
   *  draw(swL, swR, wave, ph, reach): kolların salınımı; wave 0–1 sağ kolu kaldırıp sallar, reach 0–1 sağ kolu yana uzatır. */
  function coatRig(parent, w, z) {
    const r = rigBox(parent, w, z);
    let key = '';
    const q = (v) => Math.round(v * 4) / 4;
    const draw = (swL = 0, swR = 0, wave = 0, ph = 0, reach = 0) => {
      const k = [q(swL), q(swR), q(wave), q(Math.sin(ph)), q(reach)].join();
      if (k === key) return;
      key = k;
      const body = new Map(), collar = new Map(), sl = new Map(), cuffs = new Map();
      for (let j = 19; j <= 29; j++) {
        const L = 7.6 - (j - 19) * 0.24, R = 25.4 + (j - 19) * 0.24;  // A kesim: etek açılır
        for (let i = Math.floor(L); i <= Math.ceil(R); i++) {
          if (i + 0.5 < L || i + 0.5 > R) continue;
          body.set(i + ',' + j, i === 16 ? '#4A5560' : (j - 19) % 3 === 2 ? PINK : i + 0.5 < L + 1.6 || i + 0.5 > R - 1.6 ? NEOND : NEON);
        }
      }
      body.set('16,22', '#E6EAF0'); body.set('17,22', '#E6EAF0');  // fermuar çekeceği
      for (let i = 6; i <= 26; i++) {
        const d = Math.abs(i + 0.5 - 16.5);
        if (d > 10) continue;
        const top = 18.7 - 1.9 * clamp((d - 4.5) / 4.6);  // ortada çenenin altında, yanlarda yanaklara kadar kabarır
        for (let j = Math.floor(top); j <= 20; j++) if (j + 0.5 >= top) collar.set(i + ',' + j, j + 0.5 < top + 1 ? NEONH : NEON);
      }
      const armL = [[7.4, 20.8], [4.4 + swL * 0.4, 24.6], [4.0 + swL, 29.2]];
      const down = [[25.6, 20.8], [28.6 + swR * 0.4, 24.6], [29.0 + swR, 29.2]];
      const up = [[25.6, 20.6], [31.2, 16.5], [29.8 + 1.8 * Math.sin(ph), 9.2]];
      const side = [[25.6, 20.6], [30.0, 19.2], [34.5, 19.6]];
      const mix = (A, B, t) => A.map((p, n) => [lerp(p[0], B[n][0], t), lerp(p[1], B[n][1], t)]);
      const armR = reach > 0 ? mix(down, side, reach) : mix(down, up, wave);
      [armL, armR].forEach(([S, C, P]) => { limbCurve(sl, S, C, P, 3.6, NEON); limbDisk(cuffs, P[0], P[1], 1.55, NEOND); });
      r.box.innerHTML = limbSVG([{ cells: body }, { cells: collar }, { cells: sl }, { cells: cuffs }]);
    };
    draw();
    return { ...r, draw };
  }
  /** Yakaya iliştirilmiş dev fiyat etiketi: ip sol yakadan çıkar, etiket yukarı fırlamış; put(x, y, açı) ipin ucundan döndürür */
  function neckTag(parent, z) {
    const g = el('div', 'abs', parent, { left: 0, top: 0, width: '1px', height: '1px', zIndex: z, transformOrigin: '0 0' });
    el('div', 'abs', g, { left: '-4px', top: '-118px', width: '8px', height: '122px', background: OUT });
    const card = el('div', 'abs it', g, { left: '-150px', top: '-252px', width: '300px', height: '140px', boxSizing: 'border-box', background: '#FFFFFF', border: `8px solid ${OUT}`, borderRadius: '24px', boxShadow: '8px 10px 0 rgba(0,0,0,.2)', color: RED, fontSize: '58px', lineHeight: '58px', textAlign: 'center', paddingTop: '16px', whiteSpace: 'nowrap' });
    card.appendChild(document.createTextNode('1.500 TL'));
    el('div', 'abs', card, { left: '128px', top: '86px', width: '28px', height: '28px', borderRadius: '50%', background: '#D9DFE2', border: `5px solid ${OUT}`, boxSizing: 'border-box' });
    return { g, put: (x, y, rot) => { g.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; } };
  }
  /** Anlaşmalı kargo arabası (sağa bakar): kasa solda, kabin sağda */
  function vanEl(parent, z) {
    const g = el('div', 'abs', parent, { left: 0, top: 0, width: '620px', height: '360px', zIndex: z, display: 'none', transformOrigin: '80% 100%' });
    el('div', 'abs', g, { left: '0px', top: '0px', width: '430px', height: '290px', background: '#FFFFFF', border: `9px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '20px' });
    el('div', 'abs', g, { left: '0px', top: '200px', width: '430px', height: '34px', background: GOLD, borderLeft: `9px solid ${OUT}`, borderRight: `9px solid ${OUT}`, boxSizing: 'border-box' });
    const lab = el('div', 'abs it', g, { left: '12px', top: '40px', width: '406px', textAlign: 'center', fontSize: '54px', lineHeight: '60px', color: INK });
    lab.innerHTML = 'ANLAŞMALI<br>KARGO';
    el('div', 'abs', g, { left: '412px', top: '78px', width: '200px', height: '212px', background: GOLD, border: `9px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '18px 74px 22px 18px' });
    el('div', 'abs', g, { left: '446px', top: '102px', width: '126px', height: '78px', background: '#9ED8F5', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '8px 52px 8px 8px' });
    el('div', 'abs', g, { left: '578px', top: '226px', width: '40px', height: '26px', background: '#FFE27A', border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '6px' });
    const wheels = [112, 500].map((x) => {
      const wh = el('div', 'abs', g, { left: px(x - 54), top: '244px', width: '108px', height: '108px', borderRadius: '50%', background: '#2A2D3C', border: `9px solid ${OUT}`, boxSizing: 'border-box' });
      el('div', 'abs', wh, { left: '26px', top: '26px', width: '38px', height: '38px', borderRadius: '50%', background: '#C9CCD2' });
      el('div', 'abs', wh, { left: '40px', top: '2px', width: '10px', height: '30px', background: '#C9CCD2' });
      return wh;
    });
    return { g, wheels };
  }
  /** Kanatlı para (200 TL banknotu, iki beyaz kanat çırpar) */
  function wingNote(parent, z) {
    const g = el('div', 'abs', parent, { left: 0, top: 0, width: '264px', height: '120px', zIndex: z, display: 'none', transformOrigin: '50% 50%' });
    const wings = [0, 1].map((i) => el('div', 'abs', g, { left: px(i ? 214 : -64), top: '-70px', width: '114px', height: '110px', background: '#FFFFFF', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: i ? '12px 90px 20px 70px' : '90px 12px 70px 20px', transformOrigin: i ? '0% 100%' : '100% 100%' }));
    el('div', 'abs', g, { left: 0, top: 0 }).innerHTML = pix(NOTE, NOTE_CS[0], 24);
    return { g, wings };
  }
  /** Ortadaki "İADE KARGOSU ? TL" etiketi: tepeden iple asılı, çivi dönme ekseni */
  function feeTag(parent, z) {
    const g = el('div', 'abs', parent, { left: 0, top: 0, width: '420px', height: '300px', transformOrigin: '210px 0px', zIndex: z, display: 'none' });
    el('div', 'abs', g, { left: '206px', top: '0px', width: '8px', height: '72px', background: '#FFFFFF', boxShadow: `0 0 0 3px ${OUT}` });
    el('div', 'abs', g, { left: '196px', top: '-14px', width: '28px', height: '28px', borderRadius: '50%', background: GOLD, border: `5px solid ${OUT}`, boxSizing: 'border-box' });
    const card = el('div', 'abs it', g, { left: '10px', top: '64px', width: '400px', height: '226px', boxSizing: 'border-box', background: '#FFFFFF', border: `9px solid ${OUT}`, borderRadius: '26px', boxShadow: `10px 12px 0 ${OUT}`, textAlign: 'center' });
    el('div', 'abs', card, { left: '176px', top: '10px', width: '30px', height: '30px', borderRadius: '50%', background: '#D9DFE2', border: `5px solid ${OUT}`, boxSizing: 'border-box' });
    el('div', '', card, { marginTop: '48px', fontSize: '44px', lineHeight: '44px', color: INK }).textContent = 'İADE KARGOSU';
    const big = el('div', '', card, { fontSize: '100px', lineHeight: '104px', color: RED, transformOrigin: '50% 50%' });
    big.textContent = '? TL';
    let won = false;
    const setWon = (w) => {
      if (w === won) return;
      won = w;
      big.innerHTML = w ? 'SATICI<br>ÖDER' : '? TL';
      Object.assign(big.style, w ? { fontSize: '58px', lineHeight: '58px', color: GREEN, marginTop: '8px' } : { fontSize: '100px', lineHeight: '104px', color: RED, marginTop: '0px' });
      card.style.borderColor = w ? GREEN : OUT;
    };
    return { g, card, big, setWon };
  }

  SCENES.iade = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    // seslendirme: i1 0,10 · i2 2,85 · i3 5,80 · karar 7,84–10,84 · i4 10,89 · i5 14,25 · i6 18,16 · takip 21,06
    const PUFF = ev('puff', 0.35), CRINGE = ev('cringe', 1.1), TIK = ev('tik', 1.965), DIVE = ev('dive', 2.72), DAYS = ev('days', 2.92), GUN = ev('gun', 3.25), STAMP = ev('stamp', 3.92);
    const TILT = ev('tilt', 4.5), PACK = ev('pack', 4.78), LABEL = ev('label', 5.05), WHIP = ev('whip', 5.72), SEN = ev('sen', 5.92), SAT = ev('satici', 6.2), FEE = ev('fee', 6.73), KIM = ev('kim', 7.27);
    const COUNT = ev('count', 7.84), ZERO = ev('zero', 10.84), WIN = ev('win', 11.02), VAN = ev('van', 11.62), STOP = ev('stop', 12.2), PICK = ev('pick', 12.52), AWAY = ev('away', 12.86), ODE = ev('ode', 13.36);
    const ROOM = ev('room', 14.2), TUZAK = ev('tuzak', 14.58), FLOP = ev('flop', 14.84), LATER = ev('later', 15.25), LAPSE = ev('lapse', 15.55), D15 = ev('d15', 16.03), PEEL = ev('peel', 16.15), COAT = ev('coat', 16.83), FLY = ev('fly', 17.5);
    const CTA = ev('cta', 18.16), OPEN = ev('open', 18.34), SPILL = ev('spill', 18.56), BONK = ev('bonk', 18.98), TEETER = ev('teeter', 20.2), FOLLOW = ev('follow', 21.06), TAPF = ev('tapf', 23.51), DIM = ev('dim', 23.99);

    const s = scene(t0, '#E5C69E', o.wipe || [560, 1400], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';
    const shot = (bg = 'transparent') => el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: bg });
    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    /** geçişte hareket bulanıklığı: verilen ilerlemelerden en büyüğünün sinüsü */
    const blurOn = (e, ...ks) => { const m = Math.max(0, ...ks.map((k) => (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0))); e.style.filter = m > 0.01 ? `blur(${(9 * m).toFixed(1)}px)` : 'none'; };

    // ═══ 1 · kanca: dev neon mont ═══
    const S1 = shot();
    const w1 = el('div', 'abs', S1, { left: 0, top: 0, width: '1080px', height: '1920px' });
    roomBg(w1, 1560);
    windowEl(w1, 90, 880, 300, 330);
    const clk1 = clockEl(w1, 905, 962, 86);
    const cal1 = calEl(w1, 805, 1082, 200, 226);
    const box1 = boxEl(w1, 19, { left: '-78px', top: '1430px' });
    box1.set('o');
    [[30, 1740, 10], [170, 1830, -24], [320, 1890, 18], [720, 1770, -12], [880, 1860, 30], [1000, 1730, -6], [560, 1900, 8]].forEach(([x, y, r], i) =>
      el('div', 'abs', w1, { left: px(x), top: px(y), width: px(36 + (i % 3) * 10), height: '20px', borderRadius: '10px', background: i % 2 ? '#FFFFFF' : '#F1E2BE', border: `4px solid ${OUT}`, transform: `rotate(${r}deg)` }));
    const fs1 = new Mascot(w1, { who: 'fistik', outfit: 'pajama', w: 740 });
    fs1.root.style.zIndex = 4;
    const coat1 = coatRig(w1, 740, 5);
    show(coat1.box, true);
    const tag1 = neckTag(w1, 6);
    const sweat1 = [0, 1].map(() => pixEl(w1, SWEAT, SWEAT_C, 14, { left: 0, top: 0, display: 'none', zIndex: 7 }));
    const pulse1 = el('div', 'abs', S1, { inset: 0, background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 42%, rgba(224,74,58,.75) 100%)', opacity: 0, zIndex: 8, pointerEvents: 'none' });

    // ═══ 2 · takvim yakın çekim → kamera aşağı iner: mont kutuya (uzun dünya: alt bölüm dünya y 1500'den başlar) ═══
    const DN = 1500;  // kamera inişi: takvim kadrajdan tamamen çıkar
    const S2 = shot('#E5C69E');
    const w2 = el('div', 'abs', S2, { left: 0, top: 0, width: '1080px', height: px(DN + 1920) });
    roomBg(w2, DN + 1380, DN + 1920);
    // alt bölümün duvarı: raf ve kitaplar, çerçeveli resim
    el('div', 'abs', w2, { left: '80px', top: px(DN + 1010), width: '400px', height: '24px', background: '#8B5A2B', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '6px' });
    [[100, 92, '#3F8F5A'], [148, 112, BLUE], [206, 84, '#C8343E'], [252, 104, GOLD], [306, 96, '#7A4FA8']].forEach(([x, h, c]) => el('div', 'abs', w2, { left: px(x), top: px(DN + 1010 - h), width: '44px', height: px(h), background: c, border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '4px' }));
    const pic = el('div', 'abs', w2, { left: '640px', top: px(DN + 800), width: '330px', height: '250px', background: '#FFF6E8', border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '8px', overflow: 'hidden' });
    el('div', 'abs', pic, { inset: '14px', background: 'linear-gradient(#9ED8F5, #DDF2FB)' });
    el('div', 'abs', pic, { left: '14px', right: '14px', bottom: '14px', height: '120px', background: '#4E9A62', clipPath: 'polygon(0 100%, 0 60%, 28% 10%, 50% 55%, 70% 25%, 100% 70%, 100% 100%)' });
    const calB = el('div', 'abs', w2, { left: '80px', top: '760px', width: '920px', height: '700px', background: '#FFFFFF', border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '26px', boxShadow: '0 16px 0 rgba(0,0,0,.16)' });
    const calH = el('div', 'abs it', calB, { left: 0, right: 0, top: 0, height: '124px', borderRadius: '16px 16px 0 0', background: RED, color: '#FFFFFF', fontSize: '84px', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    calH.textContent = 'İADE SÜRESİ';
    [0.22, 0.5, 0.78].forEach((k) => el('div', 'abs', calB, { left: px(900 * k - 16), top: '-40px', width: '32px', height: '64px', borderRadius: '16px', background: '#8E99A4', border: `6px solid ${OUT}`, boxSizing: 'border-box' }));
    const days = Array.from({ length: 14 }, (_, i) => {
      const c = el('div', 'abs it', calB, { left: px(31 + (i % 7) * 122), top: px(150 + Math.floor(i / 7) * 122), width: '106px', height: '106px', borderRadius: '14px', border: `6px solid ${OUT}`, boxSizing: 'border-box', background: '#F1F3F5', color: OUT, fontSize: '60px', lineHeight: '98px', textAlign: 'center' });
      c.textContent = String(i + 1);
      return c;
    });
    const g14 = el('div', 'abs it', calB, { left: 0, right: 0, top: '420px', textAlign: 'center', fontSize: '170px', lineHeight: '160px', color: GREEN, display: 'none', transformOrigin: '50% 50%' });
    g14.textContent = '14 GÜN';
    const stamp2 = el('div', 'abs it', w2, { left: '110px', top: '930px', width: '860px', boxSizing: 'border-box', textAlign: 'center', padding: '6px 0 10px', border: `10px solid ${RED}`, borderRadius: '18px', color: RED, background: 'rgba(255,255,255,.93)', fontSize: '92px', lineHeight: '100px', whiteSpace: 'nowrap', zIndex: 3, display: 'none', transformOrigin: '50% 50%' });
    stamp2.textContent = 'SEBEP GEREKMEZ';
    const box2 = boxEl(w2, 26, { left: '24px', top: px(DN + 1180), transformOrigin: '50% 100%' }, true);
    box2.set('o');
    const fs2 = new Mascot(w2, { who: 'fistik', outfit: 'pajama', w: 600 });
    fs2.root.style.zIndex = 4;
    const coat2 = coatRig(w2, 600, 5);
    show(coat2.box, true);
    const conf2 = new Burst(w2, { n: 18, t0: LABEL, ox: 284, oy: DN + 1330, colors: [GOLD, '#FFFFFF', GREEN, NEON], speed: 760, grav: 1400, life: 0.8, size: [12, 22], upBias: 0.55 });

    // ═══ 3–5 · VS: SEN / SATICI, karar, cevap ═══
    const S3 = shot(INK);
    const w3 = el('div', 'abs', S3, { left: 0, top: 0, width: '1080px', height: '1920px' });
    const panel = (pts, col) => el('div', 'abs', w3, { left: '-160px', top: '-160px', width: '1400px', height: '2240px', background: `radial-gradient(rgba(255,255,255,.16) 3px, rgba(0,0,0,0) 3.6px) 0 0 / 24px 24px, ${col}`, clipPath: `polygon(${pts})` });
    const pL = panel('0 0, 887px 0, 513px 2240px, 0 2240px', BLUE), pR = panel('887px 0, 1400px 0, 1400px 2240px, 513px 2240px', ORANGE);
    el('div', 'abs', w3, { left: '-160px', top: '-160px', width: '1400px', height: '2240px', background: '#FFFFFF', clipPath: 'polygon(874px 0, 900px 0, 526px 2240px, 500px 2240px)' });  // çapraz ayırıcı
    // SATICI: tente ve tezgâh (Diken tezgâhın arkasında)
    el('div', 'abs', w3, { left: '600px', top: '1040px', width: '560px', height: '86px', background: 'repeating-linear-gradient(90deg, #E04A3A 0 56px, #FFFFFF 56px 112px)', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '0 0 30px 30px', zIndex: 2 });
    el('div', 'abs', w3, { left: '590px', top: '1500px', width: '600px', height: '480px', background: '#9A6A3E', border: `9px solid ${OUT}`, boxSizing: 'border-box', boxShadow: 'inset 0 22px 0 #B88454', zIndex: 5 });
    const fs3 = new Mascot(w3, { who: 'fistik', outfit: 'pajama', w: 560 }), dk3 = new Mascot(w3, { who: 'diken', w: 560 });
    fs3.root.style.zIndex = 4; dk3.root.style.zIndex = 4;
    const box3 = boxEl(w3, 14, { left: 0, top: 0, zIndex: 6, transformOrigin: '50% 100%' }, true);
    show(box3.lab, true);
    const van3 = vanEl(w3, 9);
    const dust3 = new Burst(w3, { n: 14, t0: STOP, ox: 560, oy: 1680, colors: ['#FFFFFF', '#DDE4E8', '#C2CBD0'], speed: 520, grav: 500, life: 0.6, size: [14, 26], upBias: 0.3 });
    dust3.ps.forEach((p) => (p.e.style.zIndex = 10));
    const sl3 = speedLines(S3, 540, 1400, 'rgba(255,255,255,.75)', 8);
    const tag3 = feeTag(S3, 7);
    const lab3 = (txt, x, col) => { const e = el('div', 'abs it', S3, { left: px(x), top: '770px', fontSize: '104px', lineHeight: '100px', color: '#FFFFFF', textShadow: `${OUTLINE(7, INK)}, 10px 12px 0 ${col}`, zIndex: 6, display: 'none', transformOrigin: '50% 50%', whiteSpace: 'nowrap' }); e.textContent = txt; return e; };
    const senL = lab3('SEN', 80, BLUE), satL = lab3('SATICI', 650, ORANGE);
    const vign3 = el('div', 'abs', S3, { inset: 0, background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(224,74,58,.75) 100%)', opacity: 0, zIndex: 9, pointerEvents: 'none' });
    const sweat3 = [0, 1].map(() => pixEl(S3, SWEAT, SWEAT_C, 12, { left: 0, top: 0, display: 'none', zIndex: 8 }));
    const cdg = el('div', 'abs', S3, { left: 0, right: 0, top: '470px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 10 });
    const ring = el('div', '', cdg, { position: 'relative', width: '150px', height: '150px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '14px', top: '14px', width: '122px', height: '122px', borderRadius: '50%', background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '108px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: INK, border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:80px;color:#fff">KARAR VER</div><div style="font-size:58px;color:${GOLD}">Sen mi, satıcı mı?</div>`;
    const zero3 = el('div', 'abs it', S3, { left: '46px', top: '1000px', padding: '2px 24px 10px', border: `10px solid ${GREEN}`, borderRadius: '18px', color: GREEN, background: 'rgba(255,255,255,.95)', fontSize: '88px', lineHeight: '96px', zIndex: 8, display: 'none', whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
    zero3.textContent = 'SEN: 0 TL';
    // kaynak: tepede, altyazının (y 590) üstünde iki satır; 3 sn'den uzun ekranda
    const src3 = el('div', 'abs', S3, { left: '44px', right: '44px', top: '292px', padding: '10px 0 12px', borderRadius: '18px', background: 'rgba(20,26,40,.92)', border: `3px solid ${GOLD}`, textAlign: 'center', fontSize: '36px', lineHeight: '46px', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', zIndex: 11, display: 'none' });
    src3.innerHTML = `Kaynak: Mesafeli Sözleşmeler Yönetmeliği, md. 9 ve 12<br><span style="color:${GOLD}">Satıcının kargosuyla iade ücretsiz</span>`;  // kart başına ≤ 12 kelime

    // ═══ 6 · tuzak: oda, "sonra yaparım", hızlandırılmış zaman ═══
    const S6 = shot();
    const w6 = el('div', 'abs', S6, { left: 0, top: 0, width: '1080px', height: '1920px' });
    roomBg(w6, 1420);
    const door6 = el('div', 'abs', w6, { left: '36px', top: '760px', width: '300px', height: '664px', background: '#B07A48', border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px 10px 0 0', boxShadow: 'inset 0 0 0 20px #C48A55' });
    el('div', 'abs', door6, { left: '222px', top: '330px', width: '34px', height: '34px', borderRadius: '50%', background: GOLD, border: `5px solid ${OUT}`, boxSizing: 'border-box' });
    const clk6 = clockEl(w6, 545, 905, 72);
    const cal6 = calEl(w6, 435, 1010, 220, 250);
    const win6 = windowEl(w6, 730, 800, 300, 400);
    // yatak: başlık solda, yastık, şilte sağa uzanır
    el('div', 'abs', w6, { left: '560px', top: '1180px', width: '46px', height: '330px', background: '#8B5A2B', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '14px 14px 4px 4px', zIndex: 1 });
    el('div', 'abs', w6, { left: '590px', top: '1380px', width: '560px', height: '120px', background: '#8B5A2B', border: `8px solid ${OUT}`, boxSizing: 'border-box', zIndex: 1 });
    el('div', 'abs', w6, { left: '590px', top: '1330px', width: '560px', height: '60px', background: '#F4F1EA', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '12px', zIndex: 1 });
    el('div', 'abs', w6, { left: '604px', top: '1292px', width: '150px', height: '62px', background: '#FFFFFF', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '30px', zIndex: 1 });
    const box6 = boxEl(w6, 18, { left: '24px', top: '1238px', zIndex: 3 }, true);
    show(box6.lab, true);
    box6.lab.style.transformOrigin = '0% 0%';
    const webs = [0, 1].map((i) => pixEl(w6, COBWEB, COBWEB_C, 12, { left: px(i ? 304 : 52), top: '1290px', display: 'none', transform: i ? 'scaleX(-1)' : 'none', zIndex: 4 }));
    const fs6 = new Mascot(w6, { who: 'fistik', outfit: 'pajama', w: 560 });
    fs6.root.style.zIndex = 5;
    const blanket = el('div', 'abs', w6, { left: '780px', top: '1310px', width: '360px', height: '112px', background: 'repeating-linear-gradient(90deg, #5B8BD6 0 30px, #4A78C0 30px 36px)', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '34px 12px 12px 34px', zIndex: 6, display: 'none' });
    const coat6 = coatRig(w6, 560, 7);
    const note6 = wingNote(w6, 8);
    const bub6 = el('div', 'abs it', w6, { left: '30px', top: '1030px', padding: '12px 24px 16px', background: '#FFFFFF', border: `7px solid ${OUT}`, borderRadius: '30px', fontSize: '52px', lineHeight: '54px', color: INK, whiteSpace: 'nowrap', zIndex: 9, display: 'none', transformOrigin: '80% 100%' });
    bub6.textContent = 'Sonra yaparım...';
    el('div', 'abs', bub6, { left: '84%', bottom: '-27px', width: '40px', height: '40px', background: '#FFFFFF', borderRight: `7px solid ${OUT}`, borderBottom: `7px solid ${OUT}`, boxSizing: 'border-box', transform: 'rotate(45deg)' });
    const zzz = [0, 1, 2].map((i) => { const e = el('div', 'abs it', w6, { left: 0, top: 0, fontSize: px(54 + i * 14), color: '#FFFFFF', textShadow: OUTLINE(4, INK), zIndex: 9, display: 'none' }); e.textContent = 'z'; return e; });
    const sweat6 = pixEl(w6, SWEAT, SWEAT_C, 14, { left: 0, top: 0, display: 'none', zIndex: 9 });

    // ═══ 7 · kapanış: dolap çığı ═══
    const S7 = shot();
    const w7 = el('div', 'abs', S7, { left: 0, top: 0, width: '1080px', height: '1920px' });
    roomBg(w7, 1560);
    const ward = el('div', 'abs', w7, { left: '430px', top: '770px', width: '610px', height: '830px', background: '#9A6A3E', border: `12px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '16px 16px 6px 6px', boxShadow: 'inset 0 -44px 0 #7E5530' });
    const inside = el('div', 'abs', ward, { left: '10px', top: '10px', width: '566px', height: '730px', background: '#3A2616', overflow: 'hidden' });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) pixEl(inside, BOXC, BOX_COL, 9, { left: px(-10 + c * 190 + (r % 2) * 40), top: px(-40 + r * 140), transform: `rotate(${((r * 3 + c * 5) % 9) - 4}deg)` });
    const doors = [0, 1].map((i) => el('div', 'abs', ward, { left: px(i ? 293 : 10), top: '10px', width: '283px', height: '730px', background: '#B07A48', border: `8px solid ${OUT}`, boxSizing: 'border-box', boxShadow: 'inset 0 0 0 16px #C48A55', transformOrigin: i ? '100% 50%' : '0% 50%', zIndex: 2 }));
    doors.forEach((d, i) => el('div', 'abs', d, { left: i ? '24px' : '230px', top: '330px', width: '22px', height: '84px', borderRadius: '11px', background: GOLD, border: `5px solid ${OUT}`, boxSizing: 'border-box' }));
    // [hücre, durduğu yer (alt orta x, y), açı, gecikme, ön katman mı]
    const PILE = [[13, 600, 1830, -3, 0, 1], [12, 830, 1850, 5, 0.03, 1], [12, 1030, 1800, -6, 0.07, 1], [11, 430, 1890, 7, 0.1, 1],
      [11, 690, 1700, 9, 0.14, 0], [10, 920, 1712, -8, 0.17, 0], [10, 790, 1582, -13, 0.22, 0]];
    const pile = PILE.map(([cell, x, y, r, d, front], i) => ({ e: pixEl(w7, BOXC, BOX_COL, cell, { left: 0, top: 0, zIndex: front ? 9 : 4, transformOrigin: '50% 80%', display: 'none' }), cell, x, y, r, d, sx: 600 + (i % 3) * 150, sy: 1000 + Math.floor(i / 3) * 190 }));
    const bonkB = pixEl(w7, BOXC, BOX_COL, 9, { left: 0, top: 0, zIndex: 8, transformOrigin: '50% 100%', display: 'none' });
    const fs7 = new Mascot(w7, { who: 'fistik', outfit: 'pajama', w: 560 });
    fs7.root.style.zIndex = 5;
    const coat7 = coatRig(w7, 560, 6);
    show(coat7.box, true);
    const dust7 = new Burst(w7, { n: 18, t0: SPILL + 0.3, ox: 740, oy: 1780, colors: ['#FFFFFF', '#EADBC4', '#D2BFA2'], speed: 640, grav: 600, life: 0.7, size: [14, 28], upBias: 0.35 });
    dust7.ps.forEach((p) => (p.e.style.zIndex = 10));

    // ═══ katmanlar üstü: geçiş flaşı, kırmızı nabız, karartma, takip kartı ═══
    const flashG = el('div', 'abs', s.root, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 19, pointerEvents: 'none' });
    const redF = el('div', 'abs', s.root, { inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(224,74,58,0) 30%, rgba(224,74,58,.85) 100%)', opacity: 0, zIndex: 18, pointerEvents: 'none' });
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,26,40,.55)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#0E1220', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: ORANGE });

    const beats = [];  // kalp atışı (audio.py ile aynı takvim): sayımda hızlanır
    for (let t = COUNT + 0.05, k = 0; t < ZERO - 0.1; t += Math.max(0.42, 0.6 - 0.03 * k), k++) beats.push(t);

    s.update = (lt) => {
      [conf2, dust3, dust7].forEach((b) => b.update(lt));
      flashG.style.opacity = Math.max(
        lt >= DIVE + 0.12 && lt < DIVE + 0.3 ? 0.9 * (1 - (lt - DIVE - 0.12) / 0.18) : 0,
        lt >= ZERO && lt < ZERO + 0.14 ? 1 - (lt - ZERO) / 0.14 : 0,
        lt >= COAT + 0.26 && lt < COAT + 0.36 ? 0.6 * (1 - (lt - COAT - 0.26) / 0.1) : 0);
      redF.style.opacity = Math.max(lt >= D15 && lt < D15 + 0.7 ? 0.85 * Math.exp(-(lt - D15) * 5) : 0, lt >= TUZAK && lt < TUZAK + 0.5 ? 0.5 * Math.exp(-(lt - TUZAK) * 6) : 0);

      // ═══ 1 · kanca ═══
      const on1 = lt < DIVE + 0.3;
      show(S1, on1);
      if (on1) {
        const dk = E.inOut(prog(lt, DIVE, 0.28));
        const z0 = 1 + 0.1 * E.inOut(prog(lt, 0, 2.6)) + (lt >= CRINGE ? 0.05 * Math.exp(-(lt - CRINGE) * 6) : 0) + (lt >= TIK ? 0.04 * Math.exp(-(lt - TIK) * 6) : 0);
        // takvime dalış: takvimin ortası ekranın ortasına gelirken büyür
        cam(w1, lerp(z0, 4.6, dk * dk), lerp(560, 905, dk), lerp(1420, 1225, dk), shake(lt, CRINGE, 10, 0.35) + shake(lt, TIK, 14, 0.3) + (540 - 905) * dk, (960 - 1225) * dk, (1 - dk) * lerp(-1.5, 0.8, E.inOut(prog(lt, 0, 2.6))));
        S1.style.filter = dk > 0 ? `blur(${(12 * dk).toFixed(1)}px)` : 'none';
        S1.style.opacity = 1 - clamp((dk - 0.6) / 0.4);
        const B = 1770, U = 740 / 32;
        const cringe = lt >= CRINGE && lt < TIK;
        const jolt = lt < 0.3 ? Math.sin((Math.PI * lt) / 0.3) : 0;  // ilk karelerde hafif sıçrama: hareket 0,5 sn içinde
        const puff = lt >= PUFF && lt < PUFF + 0.55 ? Math.sin(Math.PI * prog(lt, PUFF, 0.55)) : 0;
        const fx = 560 + (cringe ? Math.sin(lt * 62) * 6 * Math.exp(-(lt - CRINGE) * 2.5) : 0), fy = B - 18 * jolt;
        fs1.set('calm', null, cringe ? 'x' : blink(lt, 0.9) === 'closed' ? 'closed' : 'wide');  // işaretsiz poz: "?" ve düşünce noktaları takvimin üstüne binmesin
        fs1.put(fx, fy, { sx: 1 + 0.03 * jolt, sy: 1 - 0.03 * jolt });
        const sw = Math.sin(lt * 3.4);
        coat1.draw(sw * 0.8 - puff * 0.8, -sw * 0.8 + puff * 0.8);
        coat1.put(fx, fy, { sx: 1 + 0.12 * puff + 0.03 * jolt, sy: 1 + 0.07 * puff - 0.03 * jolt });
        tag1.put(fx - 370 + 8.8 * U, fy - 30 * U + 18.6 * U, -34 + 9 * Math.sin(lt * 4.3) + 16 * puff * Math.sin(lt * 22));
        sweat1.forEach((e, i) => {
          const ph = ((lt - CRINGE + i * 0.3) % 0.6) / 0.6;
          show(e, cringe);
          if (cringe) { e.style.transform = `translate(${fx + [-225, 200][i]}px,${B - 560 + ph * 110}px)`; e.style.opacity = 1 - ph; }
        });
        // saat: "Saat"te büyür, akrep ve yelkovan hızla döner; ekran her yarım saniyede kırmızı nabız atar
        const tk = lt >= TIK ? lt - TIK : -1;
        clk1.set(610 + (tk > 0 ? tk * 240 : 0), Math.floor(lt * 2) + (tk > 0 ? tk * 90 : 0));
        clk1.c.style.transform = `scale(${1 + (tk >= 0 ? 0.45 * Math.exp(-tk * 4) : 0)}) rotate(${shake(lt, TIK, 8, 0.4)}deg)`;
        pulse1.style.opacity = tk >= 0 ? 0.6 * Math.exp(-(tk % 0.5) * 6) : 0;
        cal1.head.style.background = tk >= 0 && Math.floor(tk / 0.22) % 2 === 0 ? '#FF2A1A' : RED;
        cal1.c.style.transform = `rotate(${shake(lt, TIK + 0.05, 5, 0.5)}deg)`;
      }

      // ═══ 2 · takvim → kutu ═══
      const on2 = lt >= DIVE + 0.1 && lt < WHIP + 0.24;
      show(S2, on2);
      if (on2) {
        const inK = E.out(prog(lt, DIVE + 0.1, 0.3)), tk = E.inOut(prog(lt, TILT, 0.26)), wk = E.inOut(prog(lt, WHIP, 0.22));
        const zc = lerp(0.5, 1, inK) * (1 + 0.06 * prog(lt, DIVE + 0.4, TILT - DIVE - 0.4));
        cam(w2, lerp(zc, 1 + 0.05 * prog(lt, PACK, WHIP - PACK), tk), 540, lerp(1110, 1110 + DN, tk), shake(lt, STAMP, 18, 0.35) + shake(lt, LABEL, 10, 0.25), lerp(0, -DN, tk) + shake(lt, PACK + 0.22, 8, 0.2));
        S2.style.opacity = clamp(prog(lt, DIVE + 0.1, 0.12));
        S2.style.transform = `translateX(${-1080 * wk}px)`;
        blurOn(S2, tk, wk);
        days.forEach((c, i) => {
          const f = prog(lt, DAYS + i * 0.05, 0.1);
          c.style.background = f > 0 ? GREEN : '#F1F3F5';
          c.style.color = f > 0 ? '#FFFFFF' : OUT;
          c.style.transform = `scale(${f > 0 && f < 1 ? 1 + 0.25 * Math.sin(Math.PI * f) : 1})`;
        });
        const gq = prog(lt, GUN, 0.22), sq = prog(lt, STAMP, 0.2);
        show(g14, lt >= GUN);
        g14.style.transform = `scale(${lerp(2.2, 1, E.out(gq)) * (1 + 0.02 * Math.sin(lt * 9))})`; g14.style.opacity = clamp(gq * 4);
        show(stamp2, lt >= STAMP);
        stamp2.style.transform = `rotate(-8deg) scale(${lerp(2.6, 1, E.out(sq))})`; stamp2.style.opacity = clamp(sq * 4);
        // mont kutuya: Fıstık silkinir, mont kavis çizip dönerek kutuya uçar; kutu kapanır, "İADE" etiketi
        const B2 = DN + 1700, U2 = 600 / 32, off = lt >= PACK;
        const hopF = lt >= PACK - 0.05 && lt < PACK + 0.3 ? Math.sin(Math.PI * prog(lt, PACK - 0.05, 0.35)) : 0;
        const wiggle = off ? 0 : Math.sin(lt * 34) * 4 * prog(lt, PACK - 0.3, 0.3);
        fs2.set(off ? (lt >= LABEL ? 'happy' : 'celebrate') : 'thoughtful', off && lt < LABEL + 0.3 ? 'up' : null, off ? (lt >= LABEL ? 'closed' : 'wide') : 'half');
        fs2.put(800, (off ? B2 + 4 * U2 * E.out(prog(lt, PACK, 0.3)) : B2) - 70 * hopF, { sx: 1 - 0.04 * hopF, sy: 1 + 0.06 * hopF, rot: wiggle });
        const fk = prog(lt, PACK, 0.26);
        show(coat2.box, fk < 1);
        if (fk < 1) {
          const k = E.inOut(fk);
          coat2.draw(Math.sin(lt * 3) * 0.7 + 1.5 * k, -Math.sin(lt * 3) * 0.7 - 1.5 * k);
          coat2.put(lerp(800, 284, k), lerp(B2, DN + 1180 + 5 * 26, k) - 300 * Math.sin(Math.PI * k), { sx: lerp(1, 0.42, k), sy: lerp(1, 0.42, k), rot: off ? -320 * k : wiggle });
        }
        box2.set(lt < PACK + 0.22 ? 'o' : lt < LABEL ? 'n' : 'c');
        const lq = prog(lt, LABEL, 0.2);
        show(box2.lab, lt >= LABEL);
        box2.lab.style.transform = `rotate(-6deg) scale(${lerp(2.4, 1, E.out(lq))})`; box2.lab.style.opacity = clamp(lq * 4);
        const bq = lt >= PACK + 0.22 && lt < PACK + 0.42 ? Math.sin(Math.PI * prog(lt, PACK + 0.22, 0.2)) : lt >= LABEL && lt < LABEL + 0.2 ? 0.6 * Math.sin(Math.PI * prog(lt, LABEL, 0.2)) : 0;
        box2.e.style.transform = `scale(${1 + 0.06 * bq}, ${1 - 0.08 * bq})`;
      }

      // ═══ 3–5 · VS, karar, cevap ═══
      const on3 = lt >= WHIP && lt < ROOM + 0.24;
      show(S3, on3);
      if (on3) {
        const wk = E.inOut(prog(lt, WHIP, 0.22)), wo = E.inOut(prog(lt, ROOM, 0.22));
        S3.style.transform = `translateX(${1080 * (1 - wk) - 1080 * wo}px)`;
        blurOn(S3, wk, wo);
        let beat = -9, bi = -1;
        beats.forEach((t, i) => { if (lt >= t) { beat = t; bi = i; } });
        const counting = lt >= COUNT && lt < ZERO;
        const kick = counting ? 1 + 0.025 * Math.exp(-(lt - beat) * 10) : 1;
        const side = counting && bi >= 0 ? (bi % 2 ? 1 : -1) : 0;  // her vuruşta bir yana: Fıstık (sol) / Diken (sağ)
        const ping = counting ? E.out(clamp((lt - beat) / 0.25)) : 0;
        const wz = lt >= WIN && lt < VAN ? Math.sin(Math.PI * prog(lt, WIN, VAN - WIN)) : 0;  // "Satıcı!": Diken'e ani yakınlaşma
        const sh = shake(lt, FEE, 14, 0.3) + shake(lt, ZERO, 22, 0.35) + shake(lt, STOP, 18, 0.3) + shake(lt, ODE, 12, 0.25);
        cam(w3, (counting ? 1.08 + 0.05 * ping : 1) * kick * (1 + 0.14 * wz), lerp(540, 840, wz), lerp(1250, 1360, wz), sh - side * 70 * ping, 0);
        pL.style.backgroundPosition = `${lt * 40}px ${lt * 20}px, 0 0`; pR.style.backgroundPosition = `${-lt * 40}px ${lt * 20}px, 0 0`;
        // kargo arabası: soldan kayarak gelir, Fıstık'ın önünde frenler, kutuyu alıp sağa, satıcıya gider
        const vIn = E.out(prog(lt, VAN, STOP - VAN)), vOut = prog(lt, AWAY, 0.42);
        const vanX = lt < AWAY ? lerp(-700, 40, vIn) : lerp(40, 1260, vOut * vOut);
        show(van3.g, lt >= VAN && vOut < 1);
        const brake = lt >= STOP - 0.08 && lt < STOP + 0.3 ? Math.sin(Math.PI * prog(lt, STOP - 0.08, 0.38)) : 0;
        van3.g.style.transform = `translate(${vanX}px,${1330 + (lt < STOP || lt >= AWAY ? Math.sin(lt * 45) * 3 : 0)}px) rotate(${4 * brake}deg)`;
        van3.wheels.forEach((w) => (w.style.transform = `rotate(${vanX * 1.1}deg)`));
        sl3.style.opacity = (lt >= VAN && lt < STOP) || (lt >= AWAY && vOut < 1) ? 0.8 : 0;
        sl3.style.transform = `rotate(${lt * 40}deg)`;
        // Fıstık (SEN): kutu başının üstünde dengede; alışta kutu arabanın kasasına atlar; "sen ödemezsin"de sevinç
        const fIn = E.back(prog(lt, WHIP + 0.08, 0.35)), dIn = E.back(prog(lt, SAT - 0.12, 0.35));
        const fX = lerp(-260, 240, fIn), dX = lerp(1340, 840, dIn);
        const party = lt >= ODE - 0.14;
        const jF = party ? hop(lt - ODE + 0.14, 0.42, 46) : null;
        const fB = 1720 - (jF ? jF.y : hop(lt, 1.1, 6).y);
        fs3.set(party ? 'celebrate' : lt >= ZERO ? 'happy' : 'curious', party ? 'up' : null, counting ? 'half' : party ? 'mood' : blink(lt) === 'closed' ? 'closed' : 'wide');
        fs3.put(fX, fB, { sx: kick * (jF ? jF.sx : 1), sy: kick * (jF ? jF.sy : 1) });
        const pk = prog(lt, PICK, 0.3);
        show(box3.e, pk < 1);
        if (pk < 1) {
          const k = E.inOut(pk), hx = fX + 9, hy = fB - 525 + 3 * 17.5 + 6;  // takkenin tepesi
          box3.e.style.transform = `translate(${lerp(hx, vanX + 215, k) - 140}px,${lerp(hy, 1400, k) - 196 - 200 * Math.sin(Math.PI * k)}px) rotate(${Math.sin(lt * 5) * 4 * (1 - k) + 160 * k}deg)`;
        }
        // Diken (SATICI): cevapta yüzünü kapatır, terler
        const hit = lt >= WIN;
        dk3.set('calm', hit && lt < AWAY ? 'face' : null,  // aynalı sprite: "?" ve düşünce noktaları ters çıkar, işaretsiz poz
          hit ? (lt < VAN ? 'x' : 'half') : counting ? 'wide' : blink(lt, 0.4) === 'closed' ? 'closed' : 'mood');
        dk3.put(dX + (hit && lt < WIN + 0.5 ? Math.sin(lt * 70) * 6 : 0), 1660, { flip: true, sx: kick, sy: kick });
        sweat3.forEach((e, i) => {
          const sOn = counting || (hit && lt < ROOM);
          const ph = ((lt + i * 0.3) % 0.6) / 0.6;
          show(e, sOn);
          if (sOn) { e.style.transform = `translate(${counting ? [96, 990][i] : [1010, 668][i]}px,${(counting ? [1210, 1180][i] : 1180) + ph * 120}px)`; e.style.opacity = 1 - ph; }
        });
        // SEN / SATICI tabelaları; cevapta yeşil yanar
        const sq = prog(lt, SEN, 0.25), aq = prog(lt, SAT, 0.25);
        show(senL, lt >= SEN); show(satL, lt >= SAT);
        senL.style.transform = `scale(${lerp(2.2, 1, E.out(sq)) * (lt >= ODE ? 1 + 0.14 * Math.exp(-(lt - ODE) * 5) : 1)})`; senL.style.opacity = clamp(sq * 4);
        satL.style.transform = `scale(${lerp(2.2, 1, E.out(aq)) * (lt >= WIN ? 1 + 0.16 * Math.exp(-(lt - WIN) * 5) : 1)})`; satL.style.opacity = clamp(aq * 4);
        senL.style.textShadow = `${OUTLINE(7, INK)}, 10px 12px 0 ${lt >= ODE ? GREEN : BLUE}`;
        satL.style.textShadow = `${OUTLINE(7, INK)}, 10px 12px 0 ${hit ? GREEN : ORANGE}`;
        // ücret etiketi: ortada asılı; karar anında her vuruşta bir yana savrulur; cevapta satıcının tarafına geçer
        const fq = prog(lt, FEE, 0.25);
        show(tag3.g, lt >= FEE);
        let tx = 350, ty = 900, rot = Math.sin(lt * 2.6) * 7;
        if (counting) rot = side * 18 * ping + Math.sin(lt * 9) * 2;
        if (lt >= ZERO) { const k = E.inOut(prog(lt, ZERO + 0.04, 0.26)); tx = lerp(350, 640, k); ty = lerp(900, 920, k); rot = lerp(-20, 5, k) + Math.sin(lt * 3) * 3; }
        const tpop = lt >= ZERO && lt < ZERO + 0.4 ? 1 + 0.1 * Math.sin(Math.PI * prog(lt, ZERO, 0.4)) : 1;
        tag3.g.style.transform = `translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${lerp(2.2, 1, E.out(fq)) * tpop})`;
        tag3.g.style.opacity = clamp(fq * 4);
        tag3.setWon(lt >= WIN - 0.04);
        tag3.big.style.transform = `scale(${lt >= KIM && lt < KIM + 0.5 ? 1 + 0.25 * Math.sin(Math.PI * prog(lt, KIM, 0.5)) : hit ? 1 + 0.25 * Math.exp(-(lt - WIN) * 6) : 1})`;
        // karar anı
        show(cdg, counting, 'flex');
        if (counting) {
          const k = (lt - COUNT) / (ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT));
          ring.style.background = `conic-gradient(${RED} ${360 * (1 - k)}deg, rgba(255,255,255,.25) 0)`;
          num.textContent = String(3 - st);
          cdg.style.transform = `scale(${kick})`;
        }
        vign3.style.opacity = counting ? 0.35 + 0.45 * prog(lt, COUNT, ZERO - COUNT) + 0.2 * Math.exp(-(lt - beat) * 8) : 0;
        const zq = prog(lt, ODE, 0.22);
        show(zero3, lt >= ODE);
        zero3.style.transform = `rotate(7deg) scale(${lerp(2.4, 1, E.out(zq))})`; zero3.style.opacity = clamp(zq * 3);
        show(src3, lt >= WIN - 0.02);
        if (lt >= WIN - 0.02) popIn(src3, prog(lt, WIN - 0.02, 0.3), { fromY: -40 });
      }

      // ═══ 6 · tuzak ═══
      const on6 = lt >= ROOM && lt < CTA + 0.24;
      show(S6, on6);
      if (on6) {
        const wk = E.inOut(prog(lt, ROOM, 0.22)), wo = E.inOut(prog(lt, CTA, 0.22));
        S6.style.transform = `translateX(${1080 * (1 - wk) - 1080 * wo}px)`;
        blurOn(S6, wk, wo);
        const tz = lt >= TUZAK && lt < TUZAK + 0.6 ? Math.sin(Math.PI * prog(lt, TUZAK, 0.6)) : 0;  // "tuzak": kutuya ani yakınlaşma
        cam(w6, 1.02 + 0.1 * tz, lerp(540, 220, tz), lerp(1300, 1360, tz), shake(lt, D15, 24, 0.45) + shake(lt, COAT + 0.26, 14, 0.3), shake(lt, D15 + 0.02, 10, 0.4));
        // hızlandırılmış zaman: pencerede üç gece-gündüz, saat döner, takvim 2 → 14, kutuya ağ ve toz
        const lapsing = lt >= LAPSE && lt < D15, lk = prog(lt, LAPSE, D15 - LAPSE);
        const nightK = lapsing ? 0.5 - 0.5 * Math.cos(2 * Math.PI * 3 * lk) : 0;
        win6.night.style.opacity = nightK;
        win6.orb.style.transform = lapsing ? `translate(${lerp(-190, 110, (lk * 3) % 1)}px,${-50 * Math.sin(Math.PI * ((lk * 3) % 1))}px)` : 'none';
        win6.orb.style.background = nightK > 0.5 ? '#F4F1E0' : '#FFE27A';
        const dayN = lt < LAPSE ? 1 : lt < D15 ? 2 + Math.min(12, Math.floor(lk * 13)) : 15;
        cal6.num.textContent = String(dayN);
        cal6.num.style.color = dayN >= 15 ? RED : OUT;
        cal6.head.style.background = dayN >= 15 && Math.floor((lt - D15) / 0.2) % 2 ? '#8E1C12' : RED;
        cal6.c.style.transform = `scale(${dayN >= 15 ? 1 + 0.4 * Math.exp(-(lt - D15) * 5) : lapsing ? 1 + 0.04 * Math.sin(lt * 60) : 1}) rotate(${shake(lt, D15, 8, 0.5)}deg)`;
        clk6.set(540 + 3600 * lk, Math.floor(lt * 2) + 900 * lk);
        clk6.c.style.transform = `scale(${lapsing ? 1.08 : 1})`;
        webs.forEach((e, i) => { const k = prog(lt, LAPSE + 0.08 + i * 0.12, 0.2); show(e, k > 0); e.style.opacity = k; });
        box6.e.style.filter = lk > 0 ? `grayscale(${(0.55 * lk).toFixed(2)}) brightness(${(1 - 0.12 * lk).toFixed(2)})` : 'none';
        // İADE etiketi köşesinden kalkar, düşerken solar
        const pk = prog(lt, PEEL, 0.5);
        box6.lab.style.transform = pk > 0 ? `translate(${40 * pk}px,${150 * pk * pk}px) rotate(${70 * E.out(clamp(pk * 1.6))}deg)` : `rotate(${-4 + (lt >= D15 ? Math.sin(lt * 60) * 3 : 0)}deg)`;
        box6.lab.style.opacity = 1 - clamp((pk - 0.55) / 0.4);
        box6.set(lt >= COAT ? 'o' : 'c');
        // Fıstık: esner, yatağa atlar; hızlandırılmış zamanda pozlar sıçrar; "15"te fırlar; mont üstüne çöker
        const BED = [1010, 1452, -82];
        let fx = 540, fb = 1760, frot = 0, mood = 'calm', eyes = 'half', flip = false, lying = false;
        if (lt < FLOP) { eyes = lt >= TUZAK - 0.05 && lt < TUZAK + 0.4 ? 'closed' : 'half'; mood = lt >= TUZAK - 0.05 && lt < TUZAK + 0.4 ? 'happy' : 'calm'; }
        else if (lt < LAPSE) {
          const k = E.inOut(prog(lt, FLOP, 0.36));
          fx = lerp(540, BED[0], k); fb = lerp(1760, BED[1], k) - 260 * Math.sin(Math.PI * k); frot = lerp(0, BED[2], k);
          lying = k >= 1; eyes = k < 1 ? 'wide' : 'half'; mood = k < 1 ? 'happy' : 'calm';
        } else if (lt < D15) {
          const f = Math.floor((lt - LAPSE) / 0.15) % 3;  // durdur-oynat pozları
          if (f === 1) { fx = 860; fb = 1446; eyes = 'half'; mood = 'curious'; }
          else { fx = BED[0]; fb = BED[1]; frot = BED[2]; eyes = 'closed'; flip = f === 2; lying = true; }
        } else if (lt < D15 + 0.14) {
          fx = BED[0]; fb = BED[1]; frot = BED[2]; eyes = 'wide'; lying = true;  // "15": yatakta gözler fal taşı
        } else {
          const hk = prog(lt, D15 + 0.14, 0.3);  // durdur-oynat: tek karede dikilir, küçük sıçrama
          fx = 800; fb = 1760 - 100 * Math.sin(Math.PI * hk);
          eyes = lt >= COAT + 0.26 ? 'x' : 'wide';
        }
        const land = lt >= COAT + 0.26 && lt < COAT + 0.5 ? Math.sin(Math.PI * prog(lt, COAT + 0.26, 0.24)) : 0;
        fs6.set(mood, null, eyes);
        fs6.put(fx, fb, { rot: frot, flip, sx: 1 + 0.1 * land, sy: 1 - 0.12 * land });
        show(blanket, lying);
        zzz.forEach((e, i) => {
          const ph = ((lt + i * 0.25) % 0.75) / 0.75, zOn = lying && lt >= FLOP + 0.4 && eyes === 'closed';
          show(e, zOn);
          if (zOn) { e.style.transform = `translate(${700 + i * 40 + ph * 60}px,${1270 - ph * 170}px) rotate(${-12 + ph * 20}deg)`; e.style.opacity = Math.sin(Math.PI * ph); }
        });
        const bq = prog(lt, LATER, 0.25);
        show(bub6, lt >= LATER && lt < D15);  // söz asılı kalır, günler akar; "15"te söner
        if (lt >= LATER) popIn(bub6, bq, { fromY: 40 });
        // mont kutudan fırlar, kavis çizip Fıstık'ın üstüne oturur; sonra kol uçan parayı kovalar
        const ck = prog(lt, COAT, 0.26);
        show(coat6.box, lt >= COAT);
        if (lt >= COAT) {
          const k = E.inOut(ck), reach = lt >= FLY ? Math.sin(Math.PI * prog(lt, FLY, 0.6)) : 0;
          coat6.draw(Math.sin(lt * 3) * 0.6, -Math.sin(lt * 3) * 0.6, 0, 0, reach);
          coat6.put(lerp(205, fx, k), lerp(1238 + 5 * 18, fb, k) - 380 * Math.sin(Math.PI * k), { sx: lerp(0.4, 1, k) * (1 + 0.1 * land), sy: lerp(0.4, 1, k) * (1 - 0.12 * land), rot: lerp(200, 0, k) });
        }
        const sw6 = lt >= D15 && lt < CTA;
        show(sweat6, sw6);
        if (sw6) { const ph = ((lt - D15) % 0.6) / 0.6; sweat6.style.transform = `translate(${fx + 170}px,${fb - 470 + ph * 110}px)`; sweat6.style.opacity = 1 - ph; }
        // kanatlı para pencereden uçup gider
        const nk = prog(lt, FLY, 0.6);
        show(note6.g, lt >= FLY && nk < 1);
        if (lt >= FLY && nk < 1) {
          const k = E.inOut(nk);
          note6.g.style.transform = `translate(${lerp(fx - 132, 800, k) + 160 * Math.sin(Math.PI * k)}px,${lerp(fb - 230, 900, k) - 140 * Math.sin(Math.PI * k)}px) rotate(${Math.sin(lt * 9) * 12}deg) scale(${lerp(1, 0.3, k * k)})`;
          note6.g.style.opacity = 1 - clamp((nk - 0.8) / 0.2);
          note6.wings.forEach((w, i) => (w.style.transform = `scaleY(${0.35 + 0.65 * Math.abs(Math.sin(lt * 26))}) rotate(${(i ? 1 : -1) * 10}deg)`));
        }
      }

      // ═══ 7 · kapanış: dolap çığı + takip ═══
      const on7 = lt >= CTA;
      show(S7, on7);
      if (on7) {
        const wk = E.inOut(prog(lt, CTA, 0.22));
        S7.style.transform = `translateX(${1080 * (1 - wk)}px)`;
        blurOn(S7, wk);
        // takip kartı açıkken kamera yavaşça içeri iter (kart sabit kalırken sahne akar)
        cam(w7, 1 + 0.04 * E.inOut(prog(lt, CTA, 2.8)) + 0.05 * E.inOut(prog(lt, FOLLOW, DIM - FOLLOW)), 540, 1400, shake(lt, SPILL + 0.3, 20, 0.4) + shake(lt, BONK, 12, 0.25) + shake(lt, TEETER + 0.45, 8, 0.2), 0);
        const dq = E.out(prog(lt, OPEN, 0.2));
        doors.forEach((d) => (d.style.transform = `scaleX(${1 - 1.2 * dq})`));
        pile.forEach((b, i) => {
          const st = SPILL + b.d, k = prog(lt, st, 0.42 + b.d);
          show(b.e, lt >= st);
          if (lt < st) return;
          let x = lerp(b.sx, b.x, E.out(k)), y = b.sy + (b.y - b.sy) * k * k - 480 * k * (1 - k), r = b.r + (1 - k) * (i % 2 ? 160 : -160);
          const land = st + 0.42 + b.d;
          if (lt >= land) y -= 22 * Math.abs(Math.sin((Math.PI * (lt - land)) / 0.16)) * Math.exp(-(lt - land) * 12);
          if (i === PILE.length - 1 && lt >= TEETER) {  // tepedeki kutu sallanır ve yuvarlanıp düşer
            const fk = prog(lt, TEETER + 0.25, 0.3);
            r += fk > 0 ? 100 * fk : Math.sin((lt - TEETER) * 40) * 7;
            x += 190 * fk; y += 300 * fk * fk;
          }
          b.e.style.transform = `translate(${x - 10 * b.cell}px,${y - 14 * b.cell}px) rotate(${r}deg)`;
        });
        // Fıstık: kolunu dolaba uzatır, kapak açılınca çığ; bir kutu başına konar; takipte bol koluyla el sallar
        const FX = 230, FB = 1740;  // yüz IG alt arayüzünün (y > 1536) üstünde kalsın
        const reach = lt < OPEN ? E.inOut(prog(lt, CTA + 0.05, OPEN - CTA - 0.05)) : 1 - E.out(prog(lt, OPEN, 0.25));
        const startle = lt >= SPILL + 0.1 && lt < BONK, bonked = lt >= BONK;
        const wave = E.inOut(prog(lt, FOLLOW + 0.1, 0.25)) * (1 - E.inOut(prog(lt, TAPF + 0.3, 0.25)));
        const jT = lt >= TAPF ? hop(lt - TAPF, 0.42, 40) : null;
        const sq7 = lt >= BONK && lt < BONK + 0.22 ? Math.sin(Math.PI * prog(lt, BONK, 0.22)) : 0;
        fs7.set(wave > 0.3 || jT ? 'happy' : bonked ? 'calm' : startle ? 'curious' : 'calm', null, bonked && lt < BONK + 0.7 ? 'x' : startle ? 'wide' : blink(lt, 0.2) === 'closed' ? 'closed' : bonked ? 'half' : 'mood');
        const fy7 = FB - (jT ? jT.y : 0), tf7 = { sx: (jT ? jT.sx : 1) * (1 + 0.08 * sq7), sy: (jT ? jT.sy : 1) * (1 - 0.1 * sq7) };
        fs7.put(FX, fy7, tf7);
        coat7.draw(Math.sin(lt * 3) * 0.6, -Math.sin(lt * 3) * 0.6, wave, lt * 14, wave > 0 ? 0 : reach);
        coat7.put(FX, fy7, tf7);
        const bk = prog(lt, BONK - 0.42, 0.42);
        show(bonkB, lt >= BONK - 0.42);
        if (lt >= BONK - 0.42) {
          const hx = FX + 9, hy = fy7 - 525 * tf7.sy + 3 * 17.5 + 6;  // takkenin tepesi
          const k = E.inOut(bk);
          bonkB.style.transform = `translate(${lerp(640, hx, k) - 90}px,${lerp(1050, hy, k * k) - 126 - 260 * k * (1 - k)}px) rotate(${(1 - k) * 220 + (bk >= 1 ? Math.sin(lt * 4) * 3 : 0)}deg)`;
        }
      }

      scrim.style.opacity = 0.7 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
