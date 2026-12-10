/* Aktüel tuzağı (aktuel-tuzagi, ~21,9 sn; kavram: "stoklarla sınırlı" kıtlık baskısı ve aktüel günü plansız alım; resmî kural:
 * fiyatın geçerliliğinde stok sınırı varsa stok miktarı reklamda açıkça belirtilir (Reklam Kurulu, fiyat bilgisi içeren
 * reklamlar ve indirimli satış reklamları kılavuzu). Market uydurma ("KAP", 3 harfli); gerçek marka, logo yok.
 * Kullanıcı isteği (10 Aralık 2026): ara soru sorulur ama 3 sn karar beklemesi YOK (deneme); müzik ve altyazı durmaz,
 * geri sayım yok, cevap hemen gelir.
 *  1 kanca (0–3,12): şafakta KAP marketin kepengi önünde kuyruk; önde (kameraya en yakın) Ceviz sabırsızca zıplar, kepenk
 *    tıkırdar; "kuyruk"ta kamera kuyruk boyunca kapıya ilerler; "tuzak"ta kepenk fırlar, içeride kırmızı ışıkta
 *    "STOKLARLA SINIRLI!" tabelası; kamera kapıdan içeri dalar.
 *  2 koşu (3,12–7,3): aktüel reyonu: palet dolusu airfryer kutusu, arkada dönen ışık; tabela tavandan iner ve sallanır;
 *    Ceviz hız çizgileriyle koşarak gelir; listesi ekrana gelir (süt, ekmek, yumurta), airfryer listede yok (çarpı);
 *    "kaptın"da zıplar, en üstteki kutu patilerine uçar: kahraman pozu.
 *  3 soru (7,3–9,28): kamera tabelaya çıkar; altına "STOK: _ ADET" levhası iner, "kaç"ta "?" zıplar. Bekleme yok.
 *  4 cevap (9,28–12,62): gözlüklü Fıstık zıplayarak gelir, matkap kutularına konar; "açıkça"da levhaya "40" damgalanır
 *    (örnek), "zorunda"da "ZORUNLU" damgası; tepede kaynak hapı (3,5 sn).
 *  5 kural (12,62–15,9): dev liste: süt, ekmek, yumurta işaretlenir; "airfryer" satırı gelir ve çizilir; "sepette de yok"ta
 *    airfryer Ceviz'in sepetinden fırlar, Fıstık sevinir.
 *  6 kapanış (15,9–): balkon: aktüelden alınıp hiç açılmamış eşyalar (şişme bot, airfryer, matkap, kamp sandalyesi), örümcek
 *    ağı; Ceviz utanır, bot söner; kapanış sorusu ve "Yoruma yaz"; ortak takip kartı (Ceviz el sallar, dokunuşta zıplar).
 *    Döngü: ilk kareye döner. Adet ve tutarlar örnek.
 * Olaylar: rattle, kuyruk, tuzak, dive, in, sign, run, list, yok, grab, q, drop, qmark, ans, kac, write, zor, rule, chk,
 * listw, strike, back, cta, pff, follow, tapf, dim. Ses audio.py'deki cue_aktuel. */
function defineAktuel() {
  const INK = '#1F2A44', OUT = '#2A1E1A', RED = '#E04A3A', GREEN = '#2F8F5A', GOLD = '#FFD25A', ORANGE = '#E9893C';
  const FUR = '#A8683A', FURD = '#7E4A26';  // Ceviz'in kol ve pati rengi (sprite'tan)
  /** Manga hız çizgileri: merkezde boşluk, dışa doğru ışınlar */
  const speedLines = (parent, cx, cy, col, z) => el('div', 'abs', parent, { left: px(cx - 1500), top: px(cy - 1500), width: '3000px', height: '3000px', borderRadius: '50%', zIndex: z, pointerEvents: 'none', opacity: 0,
    background: `repeating-conic-gradient(from 0deg, ${col} 0 2.2deg, rgba(255,255,255,0) 2.2deg 9deg)`, WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 16%, #000 36%)', maskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0 16%, #000 36%)' });
  /** Dönen ışık huzmesi */
  const rays = (parent, cx, cy, r, col, z = 0) => el('div', 'abs', parent, { left: px(cx - r), top: px(cy - r), width: px(2 * r), height: px(2 * r), borderRadius: '50%', zIndex: z, pointerEvents: 'none',
    background: `repeating-conic-gradient(from 0deg, ${col} 0 9deg, rgba(0,0,0,0) 9deg 22deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)', maskImage: 'radial-gradient(circle, #000 0 30%, rgba(0,0,0,0) 70%)' });
  /** Kamera: dünyanın (fx, fy) noktası ekranda (fx + dx, fy + dy)'ye düşer, z katı büyür */
  const cam = (e, z, fx, fy, dx = 0, dy = 0, rot = 0) => {
    e.style.transformOrigin = '0 0';
    e.style.transform = `translate(${fx + dx}px,${fy + dy}px) rotate(${rot}deg) scale(${z}) translate(${-fx}px,${-fy}px)`;
  };
  /** Mascot ile aynı kutu ve dönüşüm: içindeki çizim sprite biriminde (32 × 30) gövdeye oturur */
  const rigBox = (parent, w, z) => {
    const box = el('div', 'abs', parent, { left: 0, top: 0, width: px(w), height: px((w * 30) / 32), transformOrigin: '50% 100%', zIndex: z, pointerEvents: 'none', display: 'none' });
    const put = (cx, bottom, { sx = 1, sy = 1, rot = 0 } = {}) => {
      const st = box.style;
      st.left = px(cx - w / 2); st.top = px(bottom - (w * 30) / 32); st.transform = `rotate(${rot}deg) scale(${sx}, ${sy})`;
    };
    return { box, put, U: w / 32 };
  };

  /** Airfryer kutusu (aktüel ürünü): beyaz karton, turuncu şerit, siyah fritöz ve patates resmi, altında "AIRFRYER" */
  function fryerBox(parent, w, css = {}) {
    const h = Math.round(w * 0.84), b = Math.max(4, Math.round(w * 0.045));
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), background: '#FFFFFF', border: `${b}px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(w * 0.06), overflow: 'hidden', ...css });
    const iw = w - 2 * b, ih = h - 2 * b;
    el('div', 'abs', e, { left: 0, right: 0, top: 0, height: px(ih * 0.15), background: ORANGE });
    const fw = iw * 0.4, fh = ih * 0.52, fx = iw * 0.1, fy = ih * 0.22;
    el('div', 'abs', e, { left: px(fx), top: px(fy), width: px(fw), height: px(fh), background: '#2B2F3A', borderRadius: `${px(fw * 0.32)} ${px(fw * 0.32)} ${px(fw * 0.12)} ${px(fw * 0.12)}` });
    el('div', 'abs', e, { left: px(fx + fw * 0.2), top: px(fy + fh * 0.16), width: px(fw * 0.6), height: px(fh * 0.22), background: '#7FC4E8', borderRadius: px(fw * 0.06) });
    el('div', 'abs', e, { left: px(fx + fw * 0.28), top: px(fy + fh * 0.6), width: px(fw * 0.44), height: px(fh * 0.12), background: '#C9CCD2', borderRadius: px(fw * 0.06) });
    // patates kesesi: kırmızı kese, sarı çubuklar
    const cx = iw * 0.6, cw = iw * 0.3;
    [0.1, 0.32, 0.54, 0.76].forEach((k, i) => el('div', 'abs', e, { left: px(cx + cw * k), top: px(ih * (0.26 + (i % 2) * 0.05)), width: px(cw * 0.16), height: px(ih * 0.26), background: GOLD }));
    el('div', 'abs', e, { left: px(cx), top: px(ih * 0.42), width: px(cw), height: px(ih * 0.3), background: RED, clipPath: 'polygon(0 0, 100% 0, 86% 100%, 14% 100%)' });
    const tx = el('div', 'abs it', e, { left: 0, right: 0, top: px(ih * 0.76), textAlign: 'center', fontSize: px(iw * 0.18), lineHeight: px(ih * 0.22), color: INK, whiteSpace: 'nowrap' });
    tx.textContent = 'AIRFRYER';
    return e;
  }
  /** Şişme bot (dik duruyor, yaslanmış): turuncu kenar, sarı iç, iki oturak şeridi; söndüğünde scaleY küçülür */
  function boatEl(parent, w, h, css = {}) {
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), transformOrigin: '50% 100%', ...css });
    el('div', 'abs', e, { inset: 0, background: '#F08A24', border: `9px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(w / 2) });
    el('div', 'abs', e, { left: px(w * 0.17), right: px(w * 0.17), top: px(w * 0.17), bottom: px(w * 0.17), background: '#FFD23F', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(w * 0.34) });
    [0.36, 0.6].forEach((k) => el('div', 'abs', e, { left: px(w * 0.17), right: px(w * 0.17), top: px(h * k), height: px(h * 0.06), background: '#F08A24', borderTop: `6px solid ${OUT}`, borderBottom: `6px solid ${OUT}`, boxSizing: 'border-box' }));
    for (let i = 0; i < 6; i++) el('div', 'abs', e, { left: px(w * 0.06), top: px(h * (0.2 + i * 0.12)), width: '12px', height: '12px', borderRadius: '50%', background: '#FFFFFF', boxShadow: `0 0 0 3px ${OUT}` });  // kenar ipi halkaları
    return e;
  }
  /** Matkap kutusu: mavi karton, sarı matkap resmi, "MATKAP" */
  function drillBox(parent, w, css = {}) {
    const h = Math.round(w * 0.7), b = Math.max(4, Math.round(w * 0.045));
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), background: '#3B6FD8', border: `${b}px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(w * 0.05), overflow: 'hidden', ...css });
    const iw = w - 2 * b, ih = h - 2 * b;
    el('div', 'abs', e, { left: px(iw * 0.16), top: px(ih * 0.12), width: px(iw * 0.46), height: px(ih * 0.26), background: '#F2B63C', border: `4px solid ${OUT}`, boxSizing: 'border-box', borderRadius: `${px(ih * 0.1)} ${px(ih * 0.04)} ${px(ih * 0.04)} ${px(ih * 0.1)}` });
    el('div', 'abs', e, { left: px(iw * 0.3), top: px(ih * 0.36), width: px(iw * 0.14), height: px(ih * 0.28), background: '#2B2F3A', borderRadius: '4px' });
    el('div', 'abs', e, { left: px(iw * 0.62), top: px(ih * 0.21), width: px(iw * 0.22), height: px(ih * 0.07), background: '#C9CCD2' });
    const tx = el('div', 'abs it', e, { left: 0, right: 0, top: px(ih * 0.66), textAlign: 'center', fontSize: px(iw * 0.2), lineHeight: px(ih * 0.3), color: '#FFFFFF', whiteSpace: 'nowrap' });
    tx.textContent = 'MATKAP';
    return e;
  }
  /** Katlanmış kamp sandalyesi: yeşil kumaş, çapraz gri ayaklar */
  function chairEl(parent, css = {}) {
    const e = el('div', 'abs', parent, { width: '150px', height: '380px', ...css });
    [-9, 9].forEach((r, i) => el('div', 'abs', e, { left: px(i ? 92 : 38), top: '10px', width: '18px', height: '370px', background: '#9AA3AB', boxShadow: `0 0 0 4px ${OUT}`, transform: `rotate(${r}deg)` }));
    el('div', 'abs', e, { left: '30px', top: '40px', width: '90px', height: '250px', background: '#3F8F5A', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px', boxShadow: 'inset 0 -30px 0 #2F6F45' });
    return e;
  }
  /** Fiyat etiketi (yazısız): ipiyle asılı beyaz kart, kırmızı şerit */
  const priceTag = (parent, css) => {
    const e = el('div', 'abs', parent, { width: '56px', height: '74px', transformOrigin: '50% 0%', ...css });
    el('div', 'abs', e, { left: '25px', top: '-30px', width: '5px', height: '34px', background: OUT });
    el('div', 'abs', e, { inset: 0, background: '#FFFFFF', border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '8px', boxShadow: `inset 0 -20px 0 ${RED}` });
    return e;
  };
  /** Alışveriş listesi kâğıdı: "LİSTEM" başlığı, mavi çizgiler, kutucuklar; rows: [[metin, renk]] → { e, rows: [{ box, t, chk }] } */
  function listCard(parent, w, rows, css = {}) {
    const k = w / 760, h = Math.round((150 + rows.length * 96) * k);
    const e = el('div', 'abs', parent, { width: px(w), height: px(h), background: '#FFFDF5', border: `${Math.max(4, Math.round(9 * k))}px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(18 * k), boxShadow: `${px(12 * k)} ${px(14 * k)} 0 rgba(0,0,0,.18)`, overflow: 'hidden', ...css });
    el('div', 'abs', e, { left: 0, right: 0, top: px(120 * k), bottom: 0, background: `repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 ${px(92 * k)}, #CFE3F2 ${px(92 * k)} ${px(96 * k)})` });
    el('div', 'abs', e, { left: px(100 * k), top: 0, bottom: 0, width: px(Math.max(2, 5 * k)), background: '#F2A0A0' });
    const title = el('div', 'abs it', e, { left: px(124 * k), top: px(16 * k), fontSize: px(86 * k), lineHeight: px(96 * k), color: INK, whiteSpace: 'nowrap' });
    title.textContent = 'LİSTEM';
    const out = rows.map(([txt, col], i) => {
      const y = (124 + i * 96) * k;
      const box = el('div', 'abs', e, { left: px(120 * k), top: px(y + 18 * k), width: px(58 * k), height: px(58 * k), border: `${Math.max(3, Math.round(7 * k))}px solid ${OUT}`, boxSizing: 'border-box', borderRadius: px(10 * k), background: '#FFFFFF' });
      const t = el('div', 'abs it', e, { left: px(204 * k), top: px(y + 2 * k), fontSize: px(82 * k), lineHeight: px(92 * k), color: col || INK, whiteSpace: 'nowrap' });
      t.textContent = txt;
      const chk = el('div', 'abs', box, { left: px(12 * k), top: px(-12 * k), width: px(22 * k), height: px(44 * k), boxSizing: 'border-box', borderRight: `${px(11 * k)} solid ${GREEN}`, borderBottom: `${px(11 * k)} solid ${GREEN}`, transformOrigin: '50% 70%', transform: 'rotate(40deg) scale(0)' });
      return { box, t, chk };
    });
    return { e, rows: out, h, k };
  }
  /** Ceviz airfryer kutusunu iki patisiyle tutar (value.js'teki piksel uzuvlar): 'up' başının üstünde (kahraman pozu), 'hug'
   *  göğsünde. Kollar omuzdan çıkar, patiler kutunun kenarını kavrar, pati kutunun üstünde kalır (aile.js'teki tutuşun kutu hali). */
  function holdRig(parent, w, mode, z) {
    const r = rigBox(parent, w, z), U = r.U, up = mode === 'up';
    const PW = up ? 11.0 : 10.6, PH = PW * 0.84;
    const PX = 15 - PW / 2, PY = up ? -0.2 - PH : 15.2;
    fryerBox(r.box, PW * U, { left: px(PX * U), top: px(PY * U) });
    const arms = up
      ? [[[6.5, 13.0], [3.0, 6.0], [PX + 0.7, PY + PH - 0.4]], [[27.2, 12.8], [29.5, 5.0], [PX + PW - 0.7, PY + PH - 0.4]]]
      : [[[9.4, 17.6], [7.6, 20.6], [PX + 0.4, PY + 0.6 * PH]], [[19.6, 17.6], [21.6, 20.6], [PX + PW - 0.4, PY + 0.6 * PH]]];
    const am = new Map(), pw = new Map();
    arms.forEach(([S, C, P]) => { limbCurve(am, S, C, P, up ? 1.9 : 2.1, FUR); limbDisk(pw, P[0], P[1], up ? 1.55 : 1.45, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD); });
    el('div', 'abs', r.box, { inset: 0 }).innerHTML = limbSVG([{ cells: am }, { cells: pw }]);
    return { ...r, top: (bottom) => bottom - (w * 30) / 32 + PY * U, cxOff: 0 };
  }
  /** Ceviz market sepetini iki patisiyle önünde tutar: kırmızı plastik sepet (delik deseni), içinde süt kutusu ve ekmek;
   *  kollar omuzdan sepetin üst köşelerine iner, patiler kenarı kavrar */
  const BL = 6.4, BR = 23.6, BT = 19.4, BB = 27.4;  // sepetin kenarları (sprite birimi)
  function basketRig(parent, w, z) {
    const r = rigBox(parent, w, z);
    const items = new Map(), bask = new Map(), am = new Map(), pw = new Map();
    for (let i = 8; i <= 11; i++) for (let j = 14; j <= 19; j++) items.set(i + ',' + j, j <= 15 ? '#3E8FC9' : j === 16 ? '#2F6FA8' : '#FFFFFF');  // süt kutusu
    for (let i = 19; i <= 22; i++) for (let j = 15; j <= 19; j++) if (!(j === 15 && (i === 19 || i === 22))) items.set(i + ',' + j, j === 15 || i === 22 ? '#B8702E' : '#D9963E');  // ekmek
    for (let i = Math.floor(BL); i < Math.ceil(BR); i++) for (let j = Math.floor(BT); j < Math.ceil(BB); j++) {
      const hole = i % 2 === 0 && j % 2 === 1 && j > BT + 1 && j < BB - 1.5 && i > BL + 1 && i < BR - 1.5;
      bask.set(i + ',' + j, j < BT + 1.2 ? '#F05A4A' : hole ? '#8E2219' : '#D93A2E');
    }
    const arms = [[[9.4, 17.6], [6.0, 18.6], [BL + 1.0, BT + 0.5]], [[19.6, 17.6], [24.0, 18.6], [BR - 1.0, BT + 0.5]]];
    arms.forEach(([S, C, P]) => { limbCurve(am, S, C, P, 2.0, FUR); limbDisk(pw, P[0], P[1], 1.4, FUR); pw.set(Math.floor(P[0]) + ',' + Math.floor(P[1]), FURD); });
    r.box.innerHTML = limbSVG([{ cells: items }, { cells: bask }, { cells: am }, { cells: pw }]);
    return r;
  }
  // raflardaki süs paketleri (aile.js'teki paket çizimi)
  const PACK = ['.oooooooo.', 'oBBBBBBBBo', 'oBByyyyBBo', 'oByywwyyBo', 'oBywwwwyBo', 'oBywwwwyBo', 'oByywwyyBo', 'oBByyyyBBo', 'oBBBBBBBBo', 'orrrrrrrro', 'orrrrrrrro', 'oBBBBBBBBo', 'oBBBBBBBBo', '.oooooooo.'];
  const packC = (B, y = '#F2B63C', r = RED) => ({ o: INK, B, y, w: '#F6D58A', r });
  const DECOR = [packC('#3F8F5A'), packC(ORANGE, '#FFF1C8'), packC('#9A6A3E'), packC('#7A4FA8', '#FFE08A'), packC('#C8343E', '#FFF1C8', '#2E5AAC'), packC('#2E5AAC')];
  const SHELF = [935, 1295];
  /** Market reyonu: duvar, floresanlar, iki raf (fiyat şeritli), taban, zemin */
  function aisleBg(parent, W) {
    el('div', 'abs', parent, { left: '-300px', top: '-600px', width: px(W + 600), height: '2700px', background: 'linear-gradient(#EEF4F6, #E1E9EC 60%, #D7E0E4)' });
    for (let x = 60; x < W; x += 460) el('div', 'abs', parent, { left: px(x), top: '70px', width: '260px', height: '22px', borderRadius: '11px', background: '#FFFFFF', boxShadow: '0 0 40px 14px rgba(255,255,255,.9), 0 6px 0 #B9C4CA' });
    el('div', 'abs', parent, { left: '-280px', top: '600px', width: px(W + 560), height: '880px', background: '#C9D2D7', boxShadow: 'inset 0 0 0 10px #AEB9C0' });
    el('div', 'abs', parent, { left: '-270px', top: '610px', width: px(W + 540), height: '860px', background: 'linear-gradient(#D6DEE2, #C5CFD4)' });
    SHELF.forEach((y, si) => {
      el('div', 'abs', parent, { left: '-280px', top: px(y), width: px(W + 560), height: '30px', background: '#AEB9C0', boxShadow: 'inset 0 -8px 0 #8E9AA2' });
      el('div', 'abs', parent, { left: '-280px', top: px(y + 30), width: px(W + 560), height: '52px', background: '#FFFFFF', boxShadow: 'inset 0 -4px 0 #D9DFE2' });
      for (let x = -240; x < W + 240; x += 112) {
        const tg = el('div', 'abs', parent, { left: px(x), top: px(y + 36), width: '88px', height: '40px', background: '#FFD84A', boxShadow: `inset 0 0 0 3px ${INK}` });
        el('div', 'abs', tg, { left: '8px', right: '8px', top: '9px', height: '8px', background: RED });
      }
      for (let x = -230, i = si * 2; x < W + 230; x += 104, i++) pixEl(parent, PACK, DECOR[i % DECOR.length], 9, { left: px(x), top: px(y - 126) });
    });
    el('div', 'abs', parent, { left: '-280px', top: '1377px', width: px(W + 560), height: '103px', background: '#7E8A92' });
    el('div', 'abs', parent, { left: '-300px', top: '1480px', width: px(W + 600), height: '900px', background: 'repeating-linear-gradient(90deg, #CDD5D9 0 178px, #BFC8CD 178px 180px), #CDD5D9' });
    el('div', 'abs', parent, { left: '-300px', top: '1480px', width: px(W + 600), height: '900px', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 108px, rgba(0,0,0,.08) 108px 110px)' });
  }

  SCENES.aktuel = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    // seslendirme: a1 0,10 · a2 3,15 · a3 7,38 · a4 9,28 (beklemesiz) · a5 12,72 · a6 15,98 · takip 18,42
    const RATTLE = ev('rattle', 0.28), KUYRUK = ev('kuyruk', 0.9), TUZAK = ev('tuzak', 2.47), DIVE = ev('dive', 2.8), IN = ev('in', 3.12);
    const SIGN = ev('sign', 3.25), RUN = ev('run', 4.4), LIST = ev('list', 5.55), YOK = ev('yok', 5.88), GRAB = ev('grab', 6.55);
    const Q = ev('q', 7.3), DROP = ev('drop', 7.92), QMARK = ev('qmark', 8.32), ANS = ev('ans', 9.28), KAC = ev('kac', 10.27), WRITE = ev('write', 11.1), ZOR = ev('zor', 11.87);
    const RULE = ev('rule', 12.62), CHK = ev('chk', 12.95), LISTW = ev('listw', 13.7), STRIKE = ev('strike', 14.21), BACK = ev('back', 14.74);
    const CTA = ev('cta', 15.9), PFF = ev('pff', 16.9), FOLLOW = ev('follow', 18.42), TAPF = ev('tapf', 20.87), DIM = ev('dim', 21.35);

    const s = scene(t0, '#FFC48F', o.wipe || [460, 1150], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';
    const shot = (bg = 'transparent') => el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', overflow: 'hidden', display: 'none', background: bg });
    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    /** geçişte hareket bulanıklığı */
    const blurOn = (e, ...ks) => { const m = Math.max(0, ...ks.map((k) => (k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0))); e.style.filter = m > 0.01 ? `blur(${(9 * m).toFixed(1)}px)` : 'none'; };

    // ═══ 1 · kanca: şafakta KAP marketin kepengi önünde kuyruk ═══
    const S1 = shot();
    const w1 = el('div', 'abs', S1, { left: 0, top: 0, width: '1080px', height: '1920px' });
    el('div', 'abs', w1, { left: '-400px', top: '-400px', width: '1880px', height: '1800px', background: 'linear-gradient(#FF9C7C 0%, #FFC48F 42%, #FFE6BE 72%)' });
    el('div', 'abs', w1, { left: '760px', top: '440px', width: '170px', height: '170px', borderRadius: '50%', background: '#FFE27A', boxShadow: '0 0 70px 34px rgba(255,226,122,.55)' });
    [[-300, 450, 330, '#E9A9A1'], [80, 520, 240, '#E3A09C'], [640, 480, 200, '#E9A9A1'], [1000, 430, 320, '#E3A09C']].forEach(([x, y, w, c]) => {
      const b = el('div', 'abs', w1, { left: px(x), top: px(y), width: px(w), height: '400px', background: c });
      for (let j = 0; j < 3; j++) for (let i = 0; i < Math.floor(w / 80); i++) el('div', 'abs', b, { left: px(24 + i * 80), top: px(30 + j * 80), width: '36px', height: '44px', background: 'rgba(255,240,215,.55)' });
    });
    el('div', 'abs', w1, { left: '-300px', top: '680px', width: '1700px', height: '700px', background: '#F4E7D6' });
    el('div', 'abs', w1, { left: '-300px', top: '664px', width: '1700px', height: '46px', background: '#CDB89C', borderTop: `8px solid ${OUT}`, borderBottom: `8px solid ${OUT}`, boxSizing: 'border-box' });
    // vitrin camı ve açılış saati levhası (sağda)
    el('div', 'abs', w1, { left: '750px', top: '1000px', width: '400px', height: '330px', background: 'linear-gradient(135deg, #9FC9DD, #D7ECF4 45%, #9FC9DD 55%, #BBDCEA)', border: `10px solid ${OUT}`, boxSizing: 'border-box' });
    const hours = el('div', 'abs it', w1, { left: '770px', top: '1030px', width: '160px', height: '74px', background: '#FFFFFF', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px', color: INK, fontSize: '56px', lineHeight: '62px', textAlign: 'center' });
    hours.textContent = '09:00';
    // tabela: KAP (3 harf, uydurma market)
    const sign1 = el('div', 'abs it', w1, { left: '150px', top: '800px', width: '600px', height: '170px', background: GREEN, border: `10px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '16px', color: '#FFFFFF', fontSize: '156px', lineHeight: '152px', textAlign: 'center', letterSpacing: '.16em', paddingLeft: '.16em', textShadow: `8px 8px 0 ${ORANGE}`, boxShadow: '0 12px 0 rgba(0,0,0,.18)' });
    sign1.textContent = 'KAP';
    el('div', 'abs', w1, { left: '150px', top: '958px', width: '600px', height: '14px', background: ORANGE, border: `5px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '0 0 10px 10px' });
    // kapı boşluğu: içi karanlık, kırmızı ışık, küçük tabela; önünde kepenk
    const DX = 170, DY = 1000, DW = 560, DH = 340;
    const door = el('div', 'abs', w1, { left: px(DX), top: px(DY), width: px(DW), height: px(DH), overflow: 'hidden', background: '#141A2A', border: `10px solid ${OUT}`, boxSizing: 'border-box' });
    const glow1 = el('div', 'abs', door, { inset: 0, background: 'radial-gradient(ellipse at 50% 28%, rgba(255,80,60,.95), rgba(255,80,60,0) 72%)', opacity: 0 });
    [[50, 150], [170, 120], [290, 150], [410, 120]].forEach(([x, y]) => el('div', 'abs', door, { left: px(x), top: px(y + 60), width: '110px', height: '150px', background: '#2A3146', border: `5px solid ${OUT}`, boxSizing: 'border-box' }));
    const mini1 = el('div', 'abs it', door, { left: px(DW / 2 - 225), top: '28px', width: '430px', height: '86px', background: '#D93A2E', border: `6px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '10px', color: GOLD, fontSize: '54px', lineHeight: '76px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 0 40px 10px rgba(255,90,60,.6)', transformOrigin: '50% 50%' });
    mini1.textContent = 'STOKLARLA SINIRLI!';
    const shutter = el('div', 'abs', door, { left: 0, top: 0, width: '100%', height: '100%', background: 'repeating-linear-gradient(180deg, #BCC5CB 0 30px, #8E989F 30px 36px)' });
    el('div', 'abs', shutter, { left: 0, right: 0, bottom: 0, height: '26px', background: '#6F7A82', borderTop: `5px solid ${OUT}` });
    el('div', 'abs', shutter, { left: px(DW / 2 - 60), bottom: '6px', width: '100px', height: '14px', background: '#2B2F3A', borderRadius: '7px' });
    const poster = el('div', 'abs it', shutter, { left: px(DW / 2 - 150), top: '60px', width: '280px', height: '124px', background: '#FFE14D', border: `6px solid ${OUT}`, boxSizing: 'border-box', color: RED, fontSize: '92px', lineHeight: '108px', textAlign: 'center', transform: 'rotate(-4deg)' });
    poster.textContent = 'AKTÜEL!';
    [[-14, -10], [244, -12]].forEach(([x, y]) => el('div', 'abs', poster, { left: px(x), top: px(y), width: '50px', height: '22px', background: 'rgba(255,255,255,.7)', transform: 'rotate(-20deg)' }));
    el('div', 'abs', w1, { left: px(DX - 22), top: px(DY - 34), width: px(DW + 44), height: '42px', background: '#7C868E', border: `8px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '8px' });
    const sl1 = speedLines(w1, DX + DW / 2, DY + 120, 'rgba(255,214,120,.85)', 2);
    // kaldırım
    el('div', 'abs', w1, { left: '-300px', top: '1340px', width: '1700px', height: '900px', background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 4px, rgba(0,0,0,0) 4px 180px), repeating-linear-gradient(180deg, rgba(0,0,0,.07) 0 4px, rgba(0,0,0,0) 4px 120px), #D9D1C6' });
    el('div', 'abs', w1, { left: '-300px', top: '1340px', width: '1700px', height: '18px', background: '#B9AFA2' });
    // kuyruk: kepenge en yakın Bilge, sonra Pamuk, Karamel, Diken; en önde (kameraya en yakın) Ceviz
    const CROWD = [['bilge', 200, 1430, 220, 0.1], ['pamuk', 305, 1444, 220, 0.5], ['karamel', 410, 1432, 220, 0.3], ['diken', 515, 1450, 230, 0.7]].map(([who, x, b, w, ph], i) => {
      const m = new Mascot(w1, { who, w });
      m.root.style.zIndex = 3 + i;
      return { m, x, b, ph };
    });
    const cv1 = new Mascot(w1, { who: 'ceviz', w: 520 });
    cv1.root.style.zIndex = 9;

    // ═══ 2–4 · aktüel reyonu: koşu, soru, cevap (tek dünya, kamera gezer) ═══
    const S2 = shot('#E1E9EC');
    const w2 = el('div', 'abs', S2, { left: 0, top: 0, width: '1080px', height: '1920px' });
    aisleBg(w2, 1080);
    const glow2 = rays(w2, 540, 1380, 780, 'rgba(255,214,90,.55)', 1);
    const boat2 = boatEl(w2, 220, 460, { left: '22px', top: '1180px', transform: 'rotate(8deg)', zIndex: 2 });
    priceTag(w2, { left: '170px', top: '1290px', transform: 'rotate(10deg)', zIndex: 2 });
    const DRX = 770, DRW = 190, DRH = Math.round(DRW * 0.7);
    const DRTOP = 1650 - 2 * DRH - 4;  // Fıstık'ın konduğu yer
    el('div', 'abs', w2, { left: '250px', top: '1600px', width: '580px', height: '54px', background: 'repeating-linear-gradient(90deg, #C89A5E 0 90px, #8A6236 90px 110px)', border: `7px solid ${OUT}`, boxSizing: 'border-box', zIndex: 3 });
    const BW = 176, BH = Math.round(BW * 0.84);
    const STACK = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2]];  // [sütun, sıra]; en üst ortadaki Ceviz'in kaptığı
    const boxes2 = STACK.map(([c, r]) => fryerBox(w2, BW, { left: px(268 + c * 184), top: px(1600 - (r + 1) * (BH + 4)), zIndex: 3, transformOrigin: '50% 50%' }));
    drillBox(w2, DRW, { left: px(DRX), top: px(1650 - DRH), zIndex: 3 });
    drillBox(w2, DRW, { left: px(DRX + 6), top: px(DRTOP), zIndex: 3 });
    const grabbed = boxes2[7];
    grabbed.style.zIndex = 8;
    const G0 = [268 + 184 + BW / 2, 1600 - 3 * (BH + 4) + BH / 2];  // kaptığı kutunun merkezi
    // tabela: tavandan zincirle asılı; altına "STOK: _ ADET" levhası iner
    const sg = el('div', 'abs', w2, { left: 0, top: 0, width: '1080px', height: '1px', zIndex: 6, transformOrigin: '540px -300px' });
    [250, 830].forEach((x) => el('div', 'abs', sg, { left: px(x - 5), top: '-500px', width: '10px', height: '1222px', background: 'repeating-linear-gradient(180deg, #5A6670 0 18px, #8E99A4 18px 30px)' }));
    const board = el('div', 'abs it', sg, { left: '150px', top: '720px', width: '780px', height: '160px', boxSizing: 'border-box', background: '#D93A2E', border: `10px solid ${OUT}`, borderRadius: '18px', boxShadow: '0 14px 0 rgba(0,0,0,.2)', color: GOLD, fontSize: '90px', lineHeight: '142px', textAlign: 'center', textShadow: `5px 5px 0 ${OUT}`, whiteSpace: 'nowrap' });
    board.textContent = 'STOKLARLA SINIRLI!';
    const sub = el('div', 'abs', sg, { left: '330px', top: '872px', width: '420px', height: '170px', display: 'none' });
    [70, 350].forEach((x) => el('div', 'abs', sub, { left: px(x - 4), top: '0px', width: '8px', height: '40px', background: '#5A6670' }));
    const subB = el('div', 'abs it', sub, { left: 0, top: '34px', width: '420px', height: '108px', boxSizing: 'border-box', background: '#FFFFFF', border: `9px solid ${OUT}`, borderRadius: '16px', boxShadow: '0 10px 0 rgba(0,0,0,.18)', color: INK, fontSize: '82px', lineHeight: '92px', textAlign: 'center', whiteSpace: 'nowrap' });
    subB.innerHTML = 'STOK: <span style="display:inline-block;min-width:64px;transform-origin:50% 60%"></span> ADET';
    const qm = subB.querySelector('span');
    const ornek = el('div', 'abs', sub, { left: '296px', top: '132px', padding: '0 14px 4px', background: INK, color: '#FFFFFF', borderRadius: '12px', fontSize: '30px', lineHeight: '40px', fontWeight: 800, display: 'none', transformOrigin: '50% 0%' });
    ornek.textContent = 'örnek';
    const zor = el('div', 'abs it', w2, { left: '200px', top: '1040px', width: '420px', textAlign: 'center', padding: '2px 0 8px', border: `10px solid ${GREEN}`, borderRadius: '18px', color: GREEN, background: 'rgba(255,255,255,.95)', fontSize: '86px', lineHeight: '88px', zIndex: 9, display: 'none', transformOrigin: '50% 50%', boxSizing: 'border-box' });
    zor.textContent = 'ZORUNLU';
    // Ceviz: koşan sprite + iki tutuş (başının üstünde / göğsünde); arkadan koşan kalabalık; Fıstık
    const cv2 = new Mascot(w2, { who: 'ceviz', w: 500 });
    cv2.root.style.zIndex = 5;
    const up2 = holdRig(w2, 500, 'up', 7), hug2 = holdRig(w2, 500, 'hug', 7);
    const run2 = [['diken', 300], ['karamel', 300]].map(([who, w], i) => { const m = new Mascot(w2, { who, w }); m.root.style.zIndex = 10; m.root.style.filter = 'blur(3px)'; return m; });
    const fs2 = new Mascot(w2, { who: 'fistik', outfit: 'scholar', w: 380 });
    fs2.root.style.zIndex = 8;
    const CB2 = 1525;  // Ceviz'in reyondaki taban çizgisi (yüzü 1536'nın üstünde kalsın)
    const dust2 = new Burst(w2, { n: 16, t0: RUN + 0.6, ox: 330, oy: CB2, colors: ['#FFFFFF', '#E3E8EA', '#C9D2D7'], speed: 520, grav: 500, life: 0.6, size: [14, 26], upBias: 0.3 });
    dust2.ps.forEach((p) => (p.e.style.zIndex = 11));
    const conf2 = new Burst(w2, { n: 22, t0: GRAB + 0.24, ox: 320, oy: 960, colors: [GOLD, '#FFFFFF', ORANGE, GREEN], speed: 820, grav: 1500, life: 0.8, size: [12, 22], upBias: 0.6 });
    conf2.ps.forEach((p) => (p.e.style.zIndex = 11));
    const land2 = new Burst(w2, { n: 12, t0: ANS + 0.42, ox: DRX + DRW / 2, oy: DRTOP, colors: ['#FFFFFF', '#E3E8EA'], speed: 420, grav: 500, life: 0.5, size: [12, 22], upBias: 0.4 });
    land2.ps.forEach((p) => (p.e.style.zIndex = 11));
    const sl2 = speedLines(S2, 540, 1300, 'rgba(255,255,255,.8)', 12);
    const sweat2 = [0, 1].map(() => pixEl(w2, SWEAT, SWEAT_C, 12, { left: 0, top: 0, display: 'none', zIndex: 9 }));
    // liste eki (ekran katmanı, kamerayla gitmez): süt, ekmek, yumurta; yanında çarpılı mini airfryer
    const list2 = listCard(S2, 600, [['süt'], ['ekmek'], ['yumurta']], { left: '450px', top: '980px', zIndex: 14, display: 'none', transformOrigin: '50% 50%' });
    const mini2 = el('div', 'abs', S2, { left: '820px', top: '1250px', width: '220px', height: '185px', zIndex: 15, display: 'none', transformOrigin: '50% 50%' });
    fryerBox(mini2, 220, { left: 0, top: 0 });
    const xs2 = [45, -45].map((r) => el('div', 'abs', mini2, { left: '96px', top: '-32px', width: '28px', height: '250px', background: RED, borderRadius: '10px', boxShadow: `0 0 0 5px ${OUT}`, transform: `rotate(${r}deg) scale(0)` }));

    // ═══ 5 · kural: dev liste, sepet ═══
    const S5 = shot('#FFF1D6');
    const w5 = el('div', 'abs', S5, { left: 0, top: 0, width: '1080px', height: '1920px' });
    el('div', 'abs', w5, { left: '-200px', top: '-200px', width: '1480px', height: '2320px', background: 'radial-gradient(circle, rgba(0,0,0,.06) 3px, rgba(0,0,0,0) 3.5px) 0 0 / 64px 64px, linear-gradient(#FFF4DE, #FFE1AE)' });
    const rays5 = rays(w5, 540, 1030, 900, 'rgba(255,255,255,.55)', 0);
    el('div', 'abs', w5, { left: '-200px', top: '1660px', width: '1480px', height: '500px', background: 'repeating-linear-gradient(90deg, #CDD5D9 0 178px, #BFC8CD 178px 180px), #CDD5D9', borderTop: `8px solid ${OUT}` });
    const L5 = listCard(w5, 760, [['süt'], ['ekmek'], ['yumurta'], ['airfryer', RED]], { left: '160px', top: '720px', transform: 'rotate(-2deg)', zIndex: 2 });
    const strike5 = el('div', 'abs', L5.e, { left: '192px', top: px(124 + 3 * 96 + 44), height: '12px', width: '0px', display: 'none', background: RED, borderRadius: '6px', boxShadow: `0 0 0 3px ${OUT}` });
    const x5 = [45, -45].map((r) => el('div', 'abs', L5.rows[3].box, { left: '16px', top: '-10px', width: '12px', height: '66px', background: RED, borderRadius: '5px', transform: `rotate(${r}deg) scale(0)` }));
    const W5 = 600;  // Ceviz ve sepet
    const cv5 = new Mascot(w5, { who: 'ceviz', w: W5 });
    cv5.root.style.zIndex = 4;
    const fry5 = fryerBox(w5, 230, { left: 0, top: 0, zIndex: 5, transformOrigin: '50% 50%' });
    const bk5 = basketRig(w5, W5, 6);
    show(bk5.box, true);
    const fs5 = new Mascot(w5, { who: 'fistik', outfit: 'scholar', w: 520 });
    fs5.root.style.zIndex = 4;
    const sweat5 = pixEl(w5, SWEAT, SWEAT_C, 12, { left: 0, top: 0, display: 'none', zIndex: 9 });
    const conf5 = new Burst(w5, { n: 18, t0: BACK + 0.1, ox: 800, oy: 1340, colors: [GOLD, '#FFFFFF', GREEN, ORANGE], speed: 700, grav: 1400, life: 0.8, size: [12, 22], upBias: 0.55 });

    // ═══ 6 · kapanış: balkondaki aktüel mezarlığı ═══
    const S6 = shot('#9ED8F5');
    const w6 = el('div', 'abs', S6, { left: 0, top: 0, width: '1080px', height: '1920px' });
    el('div', 'abs', w6, { left: '-200px', top: '-200px', width: '1480px', height: '1800px', background: 'linear-gradient(#8ED0F2, #D9F1FB 70%)' });
    [[-60, 800, 280, '#C9D3E0'], [240, 740, 230, '#B9C6D6'], [480, 840, 290, '#CCD6E2'], [780, 760, 250, '#B6C3D4'], [1010, 820, 280, '#C9D3E0']].forEach(([x, y, w, c]) => {
      const b = el('div', 'abs', w6, { left: px(x), top: px(y), width: px(w), height: '900px', background: c, borderTop: '8px solid rgba(0,0,0,.08)' });
      for (let j = 0; j < 6; j++) for (let i = 0; i < Math.floor(w / 70); i++) el('div', 'abs', b, { left: px(20 + i * 70), top: px(30 + j * 90), width: '34px', height: '46px', background: 'rgba(255,255,255,.55)' });
    });
    el('div', 'abs', w6, { left: '-200px', top: '1150px', width: '1480px', height: '30px', background: '#5E6B76', border: `7px solid ${OUT}`, boxSizing: 'border-box', borderRadius: '12px', zIndex: 1 });
    for (let x = -160; x < 1240; x += 70) el('div', 'abs', w6, { left: px(x), top: '1178px', width: '16px', height: '260px', background: '#5E6B76', boxShadow: `0 0 0 4px ${OUT}`, zIndex: 1 });
    el('div', 'abs', w6, { left: '-200px', top: '1430px', width: '1480px', height: '64px', background: '#E3DED6', borderTop: `7px solid ${OUT}`, borderBottom: `7px solid ${OUT}`, boxSizing: 'border-box', zIndex: 1 });
    el('div', 'abs', w6, { left: '-200px', top: '1494px', width: '1480px', height: '700px', background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.1) 0 4px, rgba(0,0,0,0) 4px 150px), repeating-linear-gradient(180deg, rgba(0,0,0,.1) 0 4px, rgba(0,0,0,0) 4px 110px), #D9906A' });
    const boat6 = boatEl(w6, 290, 560, { left: '34px', top: '944px', zIndex: 3 });
    const tag6 = priceTag(w6, { left: '250px', top: '1080px', zIndex: 4 });
    chairEl(w6, { left: '350px', top: '1110px', zIndex: 2, transform: 'rotate(6deg)' });
    fryerBox(w6, 240, { left: '330px', top: px(1600 - Math.round(240 * 0.84)), zIndex: 5 });
    const tagF = priceTag(w6, { left: '520px', top: '1440px', zIndex: 6 });
    drillBox(w6, 220, { left: '80px', top: px(1700 - Math.round(220 * 0.7)), zIndex: 6 });
    pixEl(w6, COBWEB, COBWEB_C, 12, { left: '34px', top: '930px', zIndex: 7 });
    pixEl(w6, COBWEB, COBWEB_C, 10, { left: '510px', top: '1404px', transform: 'scaleX(-1)', zIndex: 7 });
    pixEl(w6, COBWEB, COBWEB_C, 10, { left: '238px', top: '1555px', zIndex: 7 });
    const puff6 = new Burst(w6, { n: 16, t0: PFF, ox: 120, oy: 1000, colors: ['#FFFFFF', '#E8F4FA'], speed: 520, grav: -200, life: 0.7, size: [16, 30], upBias: 0.4 });
    puff6.ps.forEach((p) => (p.e.style.zIndex = 8));
    const cv6 = new Mascot(w6, { who: 'ceviz', w: 600 });
    cv6.root.style.zIndex = 5;
    const sweat6 = pixEl(w6, SWEAT, SWEAT_C, 13, { left: 0, top: 0, display: 'none', zIndex: 9 });

    // ═══ katmanlar üstü: flaş, kırmızı nabız, kaynak hapı, karartma, takip kartı ═══
    const flashG = el('div', 'abs', s.root, { inset: 0, background: '#FFFFFF', opacity: 0, zIndex: 19, pointerEvents: 'none' });
    const redF = el('div', 'abs', s.root, { inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(224,74,58,0) 30%, rgba(224,74,58,.85) 100%)', opacity: 0, zIndex: 18, pointerEvents: 'none' });
    // kaynak: tepede, altyazının (y 590) üstünde iki satır; 3 sn'den uzun ekranda; kart başına ≤ 12 kelime
    const src = el('div', 'abs', s.root, { left: '44px', right: '44px', top: '292px', padding: '10px 0 12px', borderRadius: '18px', background: 'rgba(20,26,40,.92)', border: `3px solid ${GOLD}`, textAlign: 'center', fontSize: '36px', lineHeight: '46px', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap', zIndex: 17, display: 'none' });
    src.innerHTML = `Kaynak: Reklam Kurulu fiyat reklamları kılavuzu<br><span style="color:${GOLD}">Stok sınırlıysa adedi açıkça yazılmalı</span>`;
    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,26,40,.55)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#0E1220', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: ORANGE });

    s.update = (lt) => {
      [dust2, conf2, land2, conf5, puff6].forEach((b) => b.update(lt));
      flashG.style.opacity = Math.max(
        lt >= IN && lt < IN + 0.16 ? 0.9 * (1 - (lt - IN) / 0.16) : 0,
        lt >= WRITE && lt < WRITE + 0.12 ? 0.55 * (1 - (lt - WRITE) / 0.12) : 0);
      redF.style.opacity = Math.max(lt >= TUZAK && lt < TUZAK + 0.7 ? 0.8 * Math.exp(-(lt - TUZAK) * 5) : 0, lt >= STRIKE && lt < STRIKE + 0.45 ? 0.35 * Math.exp(-(lt - STRIKE) * 7) : 0);

      // ═══ 1 · kanca ═══
      const on1 = lt < IN + 0.06;
      show(S1, on1);
      if (on1) {
        const kq = E.inOut(prog(lt, KUYRUK, 1.1)), dk = E.inOut(prog(lt, DIVE, IN - DIVE + 0.06));
        // kadraj: tabela üstü altyazının (590–694) altında, Ceviz'in yüzü 1536'nın üstünde kalır
        const z0 = lerp(1.31, 1.42, kq) * (1 + (lt >= TUZAK ? 0.03 * Math.exp(-(lt - TUZAK) * 5) : 0));
        const fx0 = lerp(542, 470, kq), fy0 = lerp(1200, 1150, kq), dy0 = lerp(64, 60, kq);
        cam(w1, lerp(z0, 4.2, dk * dk), lerp(fx0, DX + DW / 2, dk), lerp(fy0, DY + 160, dk),
          shake(lt, TUZAK, 16, 0.4) + shake(lt, RATTLE, 5, 0.3) + (540 - DX - DW / 2) * dk, lerp(dy0, 960 - DY - 160, dk) + shake(lt, TUZAK + 0.02, 8, 0.35));
        S1.style.filter = dk > 0 ? `blur(${(18 * Math.sqrt(dk)).toFixed(1)}px)` : 'none';
        S1.style.opacity = 1 - clamp((dk - 0.65) / 0.35);
        // kepenk: tıkırdar, "tuzak"ta fırlar; içeride kırmızı ışık
        const rk = prog(lt, RATTLE, 0.45);
        const rat = rk > 0 && rk < 1 ? Math.abs(Math.sin((lt - RATTLE) * 40)) * 14 * (1 - rk) + 12 * Math.sin(Math.PI * rk) : 0;
        const upk = E.out(prog(lt, TUZAK, 0.24));
        shutter.style.transform = `translateY(${-rat - (DH + 20) * upk}px)`;
        glow1.style.opacity = upk * (0.75 + 0.25 * Math.sin(lt * 18));
        mini1.style.transform = `scale(${1 + 0.06 * upk * Math.sin(lt * 12)})`;
        sl1.style.opacity = lt >= TUZAK && lt < TUZAK + 0.6 ? 0.8 * (1 - (lt - TUZAK) / 0.6) : 0;
        sl1.style.transform = `rotate(${lt * 30}deg)`;
        // kuyruk: hafif salınım; tıkırtıda öne eğilir; "tuzak"ta zıplar
        const lean = rk > 0 && rk < 1 ? Math.sin(Math.PI * rk) : 0;
        CROWD.forEach(({ m, x, b, ph }, i) => {
          const j = lt >= TUZAK && lt < TUZAK + 0.4 ? hop(lt - TUZAK + i * 0.03, 0.4, 34) : hop(lt, 0.9 + i * 0.07, 5, ph);
          m.set(lt >= TUZAK ? 'happy' : 'calm', lt >= TUZAK && i % 2 ? 'up' : null, lt >= TUZAK ? 'wide' : blink(lt, i * 0.37) === 'closed' ? 'closed' : 'mood');
          m.put(x, b - j.y, { sx: j.sx * (1 - 0.03 * lean), sy: j.sy * (1 + 0.05 * lean), rot: 3 * lean * (i % 2 ? 1 : -1) });
        });
        // Ceviz: sabırsız zıplar, tıkırtıda patileri havada
        const cj = lt >= TUZAK ? hop(lt - TUZAK, 0.42, 56) : hop(lt, 0.42, 18);
        cv1.set('happy', lt >= RATTLE && lt < RATTLE + 0.55 ? 'up' : null, lt >= TUZAK ? 'wide' : blink(lt, 0.3) === 'closed' ? 'closed' : 'mood');
        cv1.put(790, 1570 - cj.y, { sx: cj.sx, sy: cj.sy });
      }

      // ═══ 2–4 · reyon: koşu, soru, cevap ═══
      const on2 = lt >= IN - 0.02 && lt < RULE + 0.24;
      show(S2, on2);
      if (on2) {
        const wo = E.inOut(prog(lt, RULE, 0.22));
        S2.style.opacity = clamp(prog(lt, IN - 0.02, 0.1));
        S2.style.transform = `translateX(${-1080 * wo}px)`;
        blurOn(S2, wo);
        // kamera: dalıştan iniş, koşuyu izler, kapışta itme, soruda tabelaya çıkar, cevapta Fıstık'ı da alır
        const kin = E.out(prog(lt, IN, 0.5)), kr = E.inOut(prog(lt, RUN, 0.9)), kq = E.inOut(prog(lt, Q, 0.32)), ka = E.inOut(prog(lt, ANS, 0.4));
        // kadraj: tabela altyazının altında, Ceviz'in yüzü 1536'nın üstünde (z 1,24–1,3)
        let z = lerp(1.6, 1.24, kin), fx = lerp(540, 480, kr), fy = 1000, dy = 87;
        z *= 1 + (lt >= GRAB + 0.21 ? 0.07 * Math.exp(-(lt - GRAB - 0.21) * 4) : 0);
        z = lerp(z, 1.3, kq); fx = lerp(fx, 540, kq); dy = lerp(dy, 94, kq);
        z = lerp(z, 1.24, ka); fx = lerp(fx, 640, ka); dy = lerp(dy, 87, ka);
        z *= lt >= QMARK && lt < QMARK + 0.4 ? 1 + 0.035 * Math.sin(Math.PI * prog(lt, QMARK, 0.4)) : 1;
        const sh = shake(lt, SIGN + 0.3, 14, 0.3) + shake(lt, GRAB + 0.21, 10, 0.25) + shake(lt, ANS + 0.42, 12, 0.3) + shake(lt, WRITE, 14, 0.3) + shake(lt, ZOR, 16, 0.35);
        cam(w2, z, fx, fy, sh, dy + shake(lt, SIGN + 0.32, 8, 0.3));
        glow2.style.transform = `rotate(${lt * 18}deg)`;
        glow2.style.opacity = 1 - 0.6 * prog(lt, Q, 0.3);
        // tabela iner ve sallanır; levha "stokta"da iner
        const skk = prog(lt, SIGN, 0.32);
        const drop = lt < SIGN ? -1000 : lerp(-1000, 0, E.back(skk));
        const sw = (lt >= SIGN + 0.32 ? 5 * Math.exp(-(lt - SIGN - 0.32) * 1.6) * Math.sin((lt - SIGN - 0.32) * 7) : 0)
          + (lt >= DROP ? 3 * Math.exp(-(lt - DROP) * 2) * Math.sin((lt - DROP) * 8) : 0) + (lt >= WRITE ? 2.5 * Math.exp(-(lt - WRITE) * 3) * Math.sin((lt - WRITE) * 10) : 0);
        sg.style.transform = `translateY(${drop}px) rotate(${sw + Math.sin(lt * 1.3) * 0.5}deg)`;
        show(sub, lt >= DROP);
        if (lt >= DROP) {
          sub.style.transform = `translateY(${lerp(-150, 0, E.back(prog(lt, DROP, 0.3)))}px)`;
          const written = lt >= WRITE;
          qm.textContent = written ? '40' : lt >= QMARK ? '?' : '_';
          qm.style.color = written ? GREEN : RED;
          const qk = prog(lt, QMARK, 0.25), kk = prog(lt, KAC, 0.25), wk = prog(lt, WRITE, 0.22);
          const qs = written ? lerp(2.4, 1, E.out(wk)) : lt >= QMARK ? (qk < 1 ? lerp(2.2, 1, E.out(qk)) : 1 + 0.25 * Math.sin(Math.PI * kk)) : 1;
          qm.style.transform = `scale(${qs}) rotate(${!written && lt >= QMARK ? Math.sin(lt * 9) * 9 : 0}deg)`;
          subB.style.borderColor = written ? GREEN : OUT;
          show(ornek, written);
          if (written) ornek.style.transform = `scale(${E.back(prog(lt, WRITE + 0.15, 0.25))})`;
        }
        const zk = prog(lt, ZOR, 0.2);
        show(zor, lt >= ZOR);
        zor.style.transform = `rotate(-7deg) scale(${lerp(2.6, 1, E.out(zk))})`; zor.style.opacity = clamp(zk * 4);
        // liste eki ve çarpılı airfryer; "kaptın"da uçup gider
        const li = prog(lt, LIST, 0.25), lo = prog(lt, GRAB - 0.05, 0.3);
        show(list2.e, lt >= LIST && lo < 1);
        if (lt >= LIST && lo < 1) {
          list2.e.style.transform = `translate(${700 * E.inOut(lo)}px,${-260 * lo}px) rotate(${5 + 70 * lo}deg) scale(${lerp(0.4, 1, E.back(li))})`;
          list2.e.style.opacity = clamp(li * 4);
        }
        const yk = prog(lt, YOK, 0.22);
        show(mini2, lt >= YOK && lo < 1);
        if (lt >= YOK && lo < 1) {
          mini2.style.transform = `translate(${700 * E.inOut(lo)}px,${-200 * lo}px) rotate(${-6 + 80 * lo}deg) scale(${lerp(0.3, 1, E.back(yk))})`;
          xs2.forEach((b, i) => { const k = prog(lt, YOK + 0.14 + i * 0.07, 0.14); b.style.transform = `rotate(${i ? -45 : 45}deg) scale(${k > 0 ? E.back(k) : 0})`; });
        }
        // arkadan koşan kalabalık (ön planda bulanık geçer)
        run2.forEach((m, i) => {
          const k = prog(lt, RUN + 0.12 + i * 0.16, 0.7);
          show(m.root, k > 0 && k < 1);
          if (k > 0 && k < 1) { const j = hop(lt, 0.22, 30, i * 0.1); m.set('happy', 'up', 'wide'); m.put(lerp(-260, 1340, k), 1720 - j.y, { rot: 10, sx: j.sx, sy: j.sy }); }
        });
        sl2.style.opacity = (lt >= RUN && lt < RUN + 0.6) ? 0.75 : 0;
        sl2.style.transform = `rotate(${lt * 40}deg)`;
        // Ceviz: koşar gelir, listeye bakar, "kaptın"da zıplar, kutu patilerine uçar; soruda kutuyu göğsüne alır
        const ARR = RUN + 0.6, JD = 0.42, GP = GRAB + JD / 2;  // GP: zıplamanın tepesi, kutu o an patilere ulaşır
        let cx = 330, cb = CB2, crot = 0, mood = 'happy', eyes = 'mood', paws = null, mode = 'none', csx = 1, csy = 1;
        if (lt < RUN) cx = -500;
        else if (lt < ARR) {
          const k = E.out(prog(lt, RUN, 0.6)), j = hop(lt, 0.2, 36);
          cx = lerp(-320, 330, k); cb = CB2 - j.y * (1 - k); crot = 10 * (1 - k); eyes = 'wide';
        } else if (lt < GRAB) {
          const skid = lt < ARR + 0.2 ? Math.sin(Math.PI * prog(lt, ARR, 0.2)) : 0;
          crot = -6 * skid; csx = 1 + 0.06 * skid; csy = 1 - 0.07 * skid;
          if (lt >= LIST && lt < YOK) { mood = 'thoughtful'; eyes = 'half'; }
          else if (lt >= YOK && lt < YOK + 0.4) { mood = 'calm'; eyes = 'squeeze'; }
          else if (lt >= YOK + 0.4) { mood = 'happy'; eyes = 'happy'; }
        } else if (lt < GRAB + JD) {
          const k = prog(lt, GRAB, JD);
          cb = CB2 - 60 * Math.sin(Math.PI * k); eyes = 'happy';
          if (lt >= GP) { mode = 'up'; mood = 'celebrate'; } else paws = 'up';
        } else if (lt < Q + 0.12) {
          const land = lt < GRAB + JD + 0.18 ? Math.sin(Math.PI * prog(lt, GRAB + JD, 0.18)) : 0;
          csx = 1 + 0.08 * land; csy = 1 - 0.1 * land; mode = 'up'; mood = 'celebrate'; eyes = 'happy';
        } else {
          mode = 'hug';
          const wrote = lt >= WRITE, busted = lt >= ZOR;
          mood = busted ? 'calm' : wrote ? 'calm' : lt >= ANS ? 'calm' : 'curious';
          eyes = busted ? (lt < ZOR + 0.6 ? 'x' : 'half') : wrote ? 'wide' : lt >= QMARK && lt < ANS ? 'wide' : blink(lt, 0.2) === 'closed' ? 'closed' : 'mood';
          if (busted && lt < ZOR + 0.5) cx += Math.sin(lt * 60) * 5 * (1 - prog(lt, ZOR, 0.5));
        }
        show(cv2.root, lt >= RUN);
        cv2.set(mood, paws, eyes);
        const tf = { rot: crot, sx: csx, sy: csy };
        cv2.put(cx, cb, tf);
        show(up2.box, mode === 'up'); show(hug2.box, mode === 'hug');
        if (mode === 'up') up2.put(cx, cb, tf);
        if (mode === 'hug') hug2.put(cx, cb, tf);
        // kaptığı kutu istiften patilere uçar (zıplamanın tepesinde başının üstündeki yere oturur)
        const gk = prog(lt, GRAB, JD / 2);
        show(grabbed, gk < 1);
        if (gk > 0 && gk < 1) {
          const e = E.inOut(gk), tx = 330 - 500 / 2 + 15 * (500 / 32), ty = CB2 - 60 - (500 * 30) / 32 + (-0.2 - 11 * 0.84 / 2) * (500 / 32);
          grabbed.style.transform = `translate(${lerp(0, tx - G0[0], e)}px,${lerp(0, ty - G0[1], e) - 170 * Math.sin(Math.PI * e)}px) rotate(${-360 * e}deg)`;
        } else grabbed.style.transform = 'none';
        // ter: Fıstık yazınca
        sweat2.forEach((e, i) => {
          const sOn = lt >= WRITE && lt < RULE + 0.24;
          const ph = ((lt + i * 0.3) % 0.6) / 0.6;
          show(e, sOn);
          if (sOn) { e.style.transform = `translate(${cx + [-170, 150][i]}px,${cb - 430 + ph * 110}px)`; e.style.opacity = 1 - ph; }
        });
        // Fıstık: zıplayarak gelir, matkap kutularına konar; "açıkça"da patiler havada, "zorunda"da sevinç
        show(fs2.root, lt >= ANS);
        if (lt >= ANS) {
          const k = prog(lt, ANS, 0.42), e = E.inOut(k), landT = ANS + 0.42;
          const fxp = lerp(1320, DRX + DRW / 2, e), fb = lerp(980, DRTOP, e) - 330 * Math.sin(Math.PI * e);
          const sq = lt >= landT && lt < landT + 0.25 ? Math.sin(Math.PI * prog(lt, landT, 0.25)) : 0;
          const cheer = lt >= WRITE && lt < ZOR, yay = lt >= ZOR;
          const jY = yay ? hop(lt - ZOR, 0.45, 26).y : cheer ? 34 * Math.sin(Math.PI * prog(lt, WRITE, 0.45)) : 0;
          fs2.set(yay ? 'happy' : cheer ? 'celebrate' : 'calm', cheer || yay ? 'up' : null, k < 1 ? 'wide' : blink(lt, 0.2) === 'closed' ? 'closed' : 'mood');
          fs2.put(fxp, fb - jY, { sx: 1 + 0.1 * sq, sy: 1 - 0.12 * sq, rot: k < 1 ? -24 * (1 - e) : 0 });
        }
      }
      show(src, lt >= ANS + 0.12 && lt < RULE + 0.35);
      if (lt >= ANS + 0.12) popIn(src, prog(lt, ANS + 0.12, 0.3), { fromY: -40 });

      // ═══ 5 · kural: liste ve sepet ═══
      const on5 = lt >= RULE && lt < CTA + 0.24;
      show(S5, on5);
      if (on5) {
        const wk = E.inOut(prog(lt, RULE, 0.22)), wo = E.inOut(prog(lt, CTA, 0.22));
        S5.style.transform = `translateX(${1080 * (1 - wk) - 1080 * wo}px)`;
        blurOn(S5, wk, wo);
        cam(w5, 1 + 0.04 * prog(lt, RULE, CTA - RULE), 540, 1300, shake(lt, STRIKE, 12, 0.3) + shake(lt, BACK, 10, 0.25), 0);
        rays5.style.transform = `rotate(${lt * 14}deg)`;
        L5.rows.forEach((r, i) => {
          if (i < 3) { const k = prog(lt, CHK + i * 0.25, 0.22); r.chk.style.transform = `rotate(40deg) scale(${k > 0 ? E.back(k) : 0})`; return; }
          const ak = prog(lt, LISTW, 0.25);
          r.t.style.opacity = r.box.style.opacity = clamp(ak * 3);
          r.t.style.transform = `translateX(${(1 - E.out(ak)) * 180}px)`;
        });
        show(strike5, lt >= STRIKE);
        strike5.style.width = px(320 * E.out(prog(lt, STRIKE, 0.16)));
        x5.forEach((b, i) => { const k = prog(lt, STRIKE + 0.05 + i * 0.06, 0.15); b.style.transform = `rotate(${i ? -45 : 45}deg) scale(${k > 0 ? E.back(k) : 0})`; });
        // Ceviz: çizilince irkilir; airfryer sepetten fırlayınca sevinir
        const busted = lt >= STRIKE && lt < BACK, happy = lt >= BACK;
        const jC = happy && lt < BACK + 0.45 ? hop(lt - BACK, 0.45, 50) : null;
        const CX = 300, cb = 1750 - (jC ? jC.y : 0), tf = { sx: jC ? jC.sx : 1, sy: jC ? jC.sy : 1 };
        cv5.set(happy ? 'happy' : 'calm', null, busted ? 'wide' : happy ? 'happy' : blink(lt, 0.1) === 'closed' ? 'closed' : 'mood');
        cv5.put(CX + (busted && lt < STRIKE + 0.4 ? Math.sin(lt * 60) * 5 : 0), cb, tf);
        bk5.put(CX, cb, tf);
        const U5 = W5 / 32, rimY = cb - (W5 * 30) / 32 + BT * U5;
        const fk = prog(lt, BACK, 0.55);
        show(fry5, fk < 1);
        if (fk < 1) {
          const e = fk * fk, wob = lt >= STRIKE && lt < BACK ? Math.sin(lt * 40) * 4 : Math.sin(lt * 3) * 2;
          fry5.style.transform = `translate(${lerp(CX - W5 / 2 + 15 * U5, 1300, e) - 115}px,${lerp(rimY - 138, 560, e) - 420 * Math.sin(Math.PI * Math.min(1, fk * 1.2))}px) rotate(${wob + 420 * e}deg)`;
        }
        show(sweat5, busted);
        if (busted) { const ph = ((lt - STRIKE) % 0.6) / 0.6; sweat5.style.transform = `translate(${CX + 185}px,${cb - 510 + ph * 110}px)`; sweat5.style.opacity = 1 - ph; }
        // Fıstık: listeyi gösterir; airfryer gidince sevinir
        const jF = happy ? hop(lt - BACK - 0.05, 0.45, 40) : null;
        fs5.set(happy ? 'celebrate' : 'calm', happy ? 'up' : null, blink(lt, 0.6) === 'closed' ? 'closed' : 'mood');
        fs5.put(800, 1715 - (jF ? jF.y : 0), { sx: jF ? jF.sx : 1, sy: jF ? jF.sy : 1 });
      }

      // ═══ 6 · kapanış: balkon + takip ═══
      const on6 = lt >= CTA;
      show(S6, on6);
      if (on6) {
        const wk = E.inOut(prog(lt, CTA, 0.22));
        S6.style.transform = `translateX(${1080 * (1 - wk)}px)`;
        blurOn(S6, wk);
        cam(w6, 1 + 0.05 * E.inOut(prog(lt, CTA, 2.5)) + 0.04 * E.inOut(prog(lt, FOLLOW, DIM - FOLLOW)), 540, 1400, shake(lt, PFF, 8, 0.3), 0);
        // bot söner: büzülür, sallanır
        const pk = prog(lt, PFF, 0.6);
        boat6.style.transform = `rotate(${-8 + 12 * E.out(pk)}deg) scale(${1 + 0.06 * pk}, ${lerp(1, 0.56, E.out(pk)) + (pk > 0 && pk < 1 ? 0.05 * Math.sin(pk * 30) : 0)})`;
        tag6.style.transform = `translateY(${210 * E.out(pk)}px) rotate(${Math.sin(lt * 3) * 8 + (pk > 0 ? Math.sin(lt * 20) * 10 * (1 - pk) : 0)}deg)`;
        tagF.style.transform = `rotate(${Math.sin(lt * 2.4 + 1) * 7}deg)`;
        // Ceviz: utanır (patiler yüzünde); bot sönünce irkilir; takipte el sallar, dokunuşta zıplar
        const startle = lt >= PFF && lt < PFF + 0.55, waving = lt >= FOLLOW + 0.1;
        const jT = lt >= TAPF ? hop(lt - TAPF, 0.42, 40) : startle ? hop(lt - PFF, 0.55, 46) : null;
        cv6.set(waving ? 'happy' : 'calm', waving ? (Math.floor(lt / 0.22) % 2 ? 'wave' : 'wave2') : startle ? null : 'face', startle ? 'wide' : waving ? 'mood' : 'half');
        const c6 = 800, b6 = 1740 - (jT ? jT.y : 0);
        cv6.put(c6, b6, { sx: jT ? jT.sx : 1, sy: jT ? jT.sy : 1 });
        const swOn = lt >= CTA + 0.2 && lt < FOLLOW;
        show(sweat6, swOn);
        if (swOn) { const ph = ((lt - CTA) % 0.6) / 0.6; sweat6.style.transform = `translate(${c6 + 185}px,${b6 - 510 + ph * 110}px)`; sweat6.style.opacity = 1 - ph; }
      }

      scrim.style.opacity = 0.7 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
