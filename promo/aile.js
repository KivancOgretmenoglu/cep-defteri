/* Aile boyu tuzağı (aile-boyu, ~25 sn; kavram: miktar zammı / "büyük paket her zaman ucuzdur" yanılgısı). Tek mekân: market
 * rafı, floresan ışık, raf etiketleri. Stokçu sincap Ceviz'in kuralı: büyük paket her zaman ucuzdur; raftan 1 kg'lık AİLE BOYU
 * makarnayı kapar, Fıstık iki yarım kiloluk alır. Seçenek kartları: A 1 kg 52,90 TL, B 2 × 500 g 24,90 TL'den. Gerçek 3 sn karar
 * anı. Cevap: iki küçük 49,80 TL, aile boyu 3,10 TL pahalı (Ceviz'in yanakları söner). Araştırma: Yeni Zelanda'da ürünlerin
 * yaklaşık dörtte birinde büyük paketin birim fiyatı daha yüksek (2026). Çözüm: etiketteki birim fiyat (Türkiye'de yazması zorunlu,
 * Fiyat Etiketi Yönetmeliği); büyüteç iki etiketin alt satırına iner. Kapanış sorusu, ortak takip kartı. Tutarlar örnek.
 * Olaylar: grab, cards, count, zero, sum, plus, sci, quart, tip, loupe, birim, cta, follow, tapf, dim. Ses audio.py'deki cue_aile. */
function defineAile() {
  const INK = '#1F2A44', RED = '#E04A3A', GREEN = '#2F8F5A', GOLD = '#FFD25A';
  const PACK = ['.oooooooo.', 'oBBBBBBBBo', 'oBByyyyBBo', 'oByywwyyBo', 'oBywwwwyBo', 'oBywwwwyBo', 'oByywwyyBo', 'oBByyyyBBo', 'oBBBBBBBBo', 'orrrrrrrro', 'orrrrrrrro', 'oBBBBBBBBo', 'oBBBBBBBBo', '.oooooooo.'];
  const packC = (B, y = '#F2B63C', r = RED) => ({ o: INK, B, y, w: '#F6D58A', r });
  const MAK = packC('#2E5AAC');  // makarna: mavi paket
  const DECOR = [packC('#3F8F5A'), packC('#E9893C', '#FFF1C8'), packC('#9A6A3E'), packC('#7A4FA8', '#FFE08A'), packC('#C8343E', '#FFF1C8', '#2E5AAC')];
  const BOXR = ['oooooooo', 'oWWWWWWo', 'oWccccWo', 'oWccccWo', 'oWWWWWWo', 'oddddddo', 'oddddddo', 'oooooooo'];
  const boxC = (d, c) => ({ o: INK, W: '#FFF6E6', c, d });

  SCENES.aile = (t0, o = {}) => {
    const ev = (k, d) => o[k] ?? d;
    const GRAB = ev('grab', -0.3), CARDS = ev('cards', 2.97), COUNT = ev('count', 5.66), ZERO = ev('zero', 8.66), SUM = ev('sum', 9.45);
    const PLUS = ev('plus', 11.1), SCI = ev('sci', 12.5), QUART = ev('quart', 14.0), TIP = ev('tip', 16.08), LOUPE = ev('loupe', 17.15);
    const BIRIM = ev('birim', 17.75), CTA = ev('cta', 18.86), FOLLOW = ev('follow', 21.5), TAPF = ev('tapf', 23.95), DIM = ev('dim', 24.43);

    const s = scene(t0, '#E6EEF1', o.wipe || [540, 1200], o.wdur ?? 0.35);
    s.root.style.isolation = 'isolate';
    const cam = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '540px 1300px' });

    // ── market reyonu: duvar, floresan, iki raf (etiket şeritli), zemin ──
    el('div', 'abs', cam, { inset: 0, background: 'linear-gradient(#EEF4F6, #E1E9EC 60%, #D7E0E4)' });
    const tubes = [180, 640].map((x) => el('div', 'abs', cam, { left: px(x), top: '70px', width: '260px', height: '22px', borderRadius: '11px', background: '#FFFFFF', boxShadow: '0 0 40px 14px rgba(255,255,255,.9), 0 6px 0 #B9C4CA' }));
    el('div', 'abs', cam, { left: '20px', right: '20px', top: '600px', height: '880px', background: '#C9D2D7', boxShadow: `inset 0 0 0 10px #AEB9C0` });  // raf dolabı
    el('div', 'abs', cam, { left: '30px', right: '30px', top: '610px', height: '860px', background: 'linear-gradient(#D6DEE2, #C5CFD4)' });
    const SHELF = [935, 1295];  // raf tahtalarının üstü (paketlerin bastığı yer)
    SHELF.forEach((y) => {
      el('div', 'abs', cam, { left: '20px', right: '20px', top: px(y), height: '30px', background: '#AEB9C0', boxShadow: 'inset 0 -8px 0 #8E9AA2' });
      el('div', 'abs', cam, { left: '20px', right: '20px', top: px(y + 30), height: '52px', background: '#FFFFFF', boxShadow: 'inset 0 -4px 0 #D9DFE2' });  // etiket şeridi
    });
    el('div', 'abs', cam, { left: '20px', right: '20px', top: '1377px', height: '103px', background: '#7E8A92' });  // raf tabanı
    el('div', 'abs', cam, { left: 0, right: 0, top: '1480px', height: '440px', background: 'repeating-linear-gradient(90deg, #CDD5D9 0 178px, #BFC8CD 178px 180px), #CDD5D9' });
    el('div', 'abs', cam, { left: 0, right: 0, top: '1480px', height: '440px', background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0) 0 108px, rgba(0,0,0,.08) 108px 110px)' });
    // reyon tabelası (tavandan iki telle asılı) ve rafa asılı "avantajlı paket" kartonu
    [370, 710].forEach((x) => el('div', 'abs', cam, { left: px(x), top: 0, width: '6px', height: '156px', background: '#7E8A92' }));
    const sign = el('div', 'abs', cam, { left: '240px', top: '150px', width: '600px', height: '96px', borderRadius: '12px', background: INK, boxShadow: '0 8px 0 #0F1628', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '18px', color: '#FFFFFF', fontSize: '46px', fontWeight: 800, letterSpacing: '.04em', transformOrigin: '50% 0' });
    sign.innerHTML = `<span style="background:${GOLD};color:${INK};border-radius:8px;padding:0 12px">4</span>MAKARNA · BAKLİYAT`;
    const wob = el('div', 'abs it', cam, { left: '298px', top: '1012px', width: '150px', height: '150px', borderRadius: '50%', background: GOLD, border: `6px solid ${INK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '33px', lineHeight: '32px', color: RED, transformOrigin: '50% -20px', zIndex: 2 });
    wob.innerHTML = 'AVANTAJLI<br>PAKET';
    el('div', 'abs', cam, { left: '370px', top: '992px', width: '6px', height: '24px', background: INK, zIndex: 2 });
    // raftaki paketler (dekor) ve sarı fiyat etiketleri
    const shelfPacks = [];
    [[60, 0, 9], [175, 1, 9], [690, 2, 9], [800, 3, 9], [910, 4, 9], [60, 2, 9, 1], [165, 3, 9, 1], [700, 0, 9, 1], [810, 1, 9, 1], [920, 2, 9, 1]].forEach(([x, ci, cell, row]) => {
      const y = SHELF[row || 0] - 14 * cell;
      shelfPacks.push(pixEl(cam, PACK, DECOR[ci], cell, { left: px(x), top: px(y) }));
    });
    [[400, 0], [520, 0]].forEach(([x]) => pixEl(cam, BOXR, boxC('#2E5AAC', '#F2B63C'), 12, { left: px(x), top: px(SHELF[0] - 96) }));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
      const tg = el('div', 'abs', cam, { left: px(58 + i * 112), top: px(SHELF[r] + 36), width: '88px', height: '40px', background: '#FFD84A', boxShadow: `inset 0 0 0 3px ${INK}` });
      el('div', 'abs', tg, { left: '8px', right: '8px', top: '9px', height: '8px', background: RED });
      el('div', 'abs', tg, { left: '8px', right: '30px', top: '25px', height: '5px', background: '#7A6A3A' });
    }
    // makarna yeri: alt rafta boşluk (Ceviz'in kaptığı aile boyu ve Fıstık'ın küçükleri buradan)
    const bigOnShelf = pixEl(cam, PACK, MAK, 16, { left: '330px', top: px(SHELF[1] - 224) });
    const smallOnShelf = [0, 1].map((i) => pixEl(cam, PACK, MAK, 11, { left: px(560 + i * 118), top: px(SHELF[1] - 154) }));

    // ── karakterler: Ceviz (stokçu sincap, sepeti taşıyor) ve Fıstık ──
    const cz = new Mascot(cam, { who: 'ceviz', w: 470 });
    const fs = new Mascot(cam, { who: 'fistik', w: 440 });
    cz.root.style.zIndex = 5; fs.root.style.zIndex = 5;
    const CZ = [290, 1650], FS = [800, 1650];
    const basket = el('div', 'abs', cam, { left: '400px', top: '1500px', width: '170px', height: '120px', zIndex: 6 });
    el('div', 'abs', basket, { left: 0, right: 0, top: '30px', bottom: 0, background: `repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 20px, rgba(0,0,0,.18) 20px 26px), ${RED}`, clipPath: 'polygon(0 0, 100% 0, 88% 100%, 12% 100%)', boxShadow: `inset 0 6px 0 #B5302A` });
    [['#3F8F5A', 18, -30], ['#E9893C', 60, -44], ['#7A4FA8', 104, -26], [GOLD, 140, -12]].forEach(([c, x, y]) => el('div', 'abs', basket, { left: px(x), top: px(32 + y), width: '30px', height: px(-y + 10), background: c, boxShadow: `inset 0 0 0 4px ${INK}` }));
    // elde tutulan paketler (başın üstünde)
    const big = pixEl(cam, PACK, MAK, 16, { left: 0, top: 0, display: 'none', zIndex: 7 });
    const kgTag = el('div', 'abs it', big, { left: '18px', right: '18px', top: '146px', textAlign: 'center', fontSize: '40px', color: '#FFFFFF', lineHeight: '30px' });
    kgTag.textContent = '1 KG';
    const burst = el('div', 'abs it', cam, { width: '190px', height: '190px', display: 'none', zIndex: 8, alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '40px', lineHeight: '36px', color: RED, background: GOLD, clipPath: 'polygon(50% 0%, 61% 18%, 82% 10%, 79% 32%, 100% 38%, 84% 54%, 96% 74%, 74% 76%, 70% 98%, 52% 84%, 34% 100%, 29% 78%, 6% 80%, 16% 58%, 0% 40%, 21% 33%, 16% 10%, 38% 18%)' });
    burst.innerHTML = 'AİLE<br>BOYU!';
    const smalls = [0, 1].map(() => { const e = pixEl(cam, PACK, MAK, 11, { left: 0, top: 0, display: 'none', zIndex: 7 }); el('div', 'abs it', e, { left: '8px', right: '8px', top: '98px', textAlign: 'center', fontSize: '28px', color: '#FFFFFF', lineHeight: '24px' }).textContent = '500 G'; return e; });
    const grabFx = new Burst(cam, { n: 14, t0: GRAB + 0.3, ox: 330, oy: 1030, colors: [GOLD, '#FFFFFF', RED], speed: 520, grav: 700, life: 0.7, size: [12, 18], upBias: 0.5 });
    grabFx.ps.forEach((p) => (p.e.style.zIndex = 8));
    const sweats = [0, 1].map(() => pixEl(cam, SWEAT, SWEAT_C, 11, { left: 0, top: 0, display: 'none', zIndex: 8 }));
    const loupe = el('div', 'abs', cam, { width: '120px', height: '120px', display: 'none', zIndex: 8 });
    el('div', 'abs', loupe, { left: 0, top: 0, width: '96px', height: '96px', borderRadius: '50%', border: `12px solid ${INK}`, boxSizing: 'border-box', background: 'rgba(190,230,255,.45)' });
    el('div', 'abs', loupe, { left: '78px', top: '74px', width: '20px', height: '62px', borderRadius: '8px', background: '#6B3E22', transform: 'rotate(-45deg)', transformOrigin: '50% 0' });

    // ── seçenek kartları: A aile boyu, B iki küçük ──
    const card = (x, letter, col) => {
      const c = el('div', 'abs', s.root, { left: px(x), top: '700px', width: '440px', height: '440px', boxSizing: 'border-box', borderRadius: '34px', background: '#FFFFFF', border: `7px solid ${INK}`, boxShadow: `8px 10px 0 ${INK}`, display: 'none', zIndex: 12, transformOrigin: '50% 100%' });
      const b = el('div', 'abs it', c, { left: '-26px', top: '-26px', width: '96px', height: '96px', borderRadius: '50%', background: col, border: `6px solid ${INK}`, boxSizing: 'border-box', color: '#FFFFFF', fontSize: '76px', lineHeight: '84px', textAlign: 'center' });
      b.textContent = letter;
      return c;
    };
    const cA = card(70, 'A', '#2E5AAC'), cB = card(570, 'B', '#E9893C');
    pixEl(cA, PACK, MAK, 12, { left: '160px', top: '34px' });
    pixEl(cB, PACK, MAK, 9, { left: '120px', top: '72px' }); pixEl(cB, PACK, MAK, 9, { left: '230px', top: '72px' });
    const lineA = el('div', 'abs', cA, { left: 0, right: 0, top: '214px', textAlign: 'center', fontSize: '42px', fontWeight: 800, color: INK });
    lineA.innerHTML = '1 kg <span style="color:#2E5AAC">AİLE BOYU</span>';
    const lineB = el('div', 'abs', cB, { left: 0, right: 0, top: '214px', textAlign: 'center', fontSize: '42px', fontWeight: 800, color: INK });
    lineB.textContent = '2 × 500 g';
    const priceA = el('div', 'abs it', cA, { left: 0, right: 0, top: '276px', textAlign: 'center', fontSize: '112px', lineHeight: '110px', color: INK });
    priceA.textContent = '52,90 TL';
    const priceB = el('div', 'abs it', cB, { left: 0, right: 0, top: '276px', textAlign: 'center', fontSize: '112px', lineHeight: '110px', color: INK });
    priceB.textContent = '24,90 TL';
    const eachB = el('div', 'abs', cB, { left: 0, right: 0, top: '380px', textAlign: 'center', fontSize: '30px', fontWeight: 700, color: '#5E6670' });
    eachB.textContent = 'tanesi';
    const sumB = el('div', 'abs it', s.root, { left: '570px', top: '1160px', width: '440px', textAlign: 'center', fontSize: '64px', color: '#FFFFFF', background: GREEN, border: `6px solid ${INK}`, borderRadius: '18px', boxSizing: 'border-box', zIndex: 13, display: 'none', padding: '4px 0 10px' });
    sumB.textContent = '2 tane = 49,80 TL';
    const stampA = el('div', 'abs it', s.root, { left: '150px', top: '1010px', padding: '0 20px 6px', border: `8px solid ${RED}`, borderRadius: '16px', color: RED, background: 'rgba(255,255,255,.92)', fontSize: '86px', lineHeight: '96px', zIndex: 14, display: 'none', whiteSpace: 'nowrap', transformOrigin: '50% 50%' });
    stampA.textContent = '+3,10 TL';

    // ── karar anı: gerçek 3 saniyelik sayım ──
    const cdg = el('div', 'abs', s.root, { left: 0, right: 0, top: '540px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 24 });
    const ring = el('div', '', cdg, { position: 'relative', width: '150px', height: '150px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '14px', top: '14px', width: '122px', height: '122px', borderRadius: '50%', background: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '108px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: INK, border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:80px;color:#fff">KARAR VER</div><div style="font-size:58px;color:${GOLD}">Hangisi daha ucuz?</div>`;

    // ── araştırma: dört paketten biri pahalı ──
    const sci = el('div', 'abs', s.root, { left: '60px', top: '690px', width: '960px', height: '470px', boxSizing: 'border-box', borderRadius: '34px', background: '#FFFFFF', border: `7px solid ${INK}`, boxShadow: `8px 10px 0 ${INK}`, display: 'none', zIndex: 12 });
    const sciT = el('div', 'abs it', sci, { left: 0, right: 0, top: '18px', textAlign: 'center', fontSize: '60px', color: INK });
    sciT.innerHTML = 'Büyük paket daha pahalı: <span style="color:#E04A3A;font-size:92px">4\'te 1</span>';
    const sciPacks = [MAK, DECOR[1], DECOR[0], DECOR[3]].map((c, i) => pixEl(sci, PACK, c, 11, { left: px(70 + i * 218), top: '140px', transformOrigin: '50% 100%' }));
    const sciTag = el('div', 'abs it', sci, { left: px(70 + 3 * 218 - 30), top: '296px', padding: '0 14px 4px', background: RED, color: '#FFFFFF', fontSize: '46px', borderRadius: '10px', border: `4px solid ${INK}`, display: 'none', transform: 'rotate(-6deg)' });
    sciTag.textContent = 'PAHALI!';
    const sciSrc = el('div', 'abs', sci, { left: 0, right: 0, bottom: '18px', textAlign: 'center', fontSize: '26px', fontWeight: 700, color: '#5E6670' });
    sciSrc.textContent = 'Kaynak: Yeni Zelanda süpermarketleri, 2026 · ürünlerin %26\'sı';

    // ── çözüm: raf etiketi yakın plan, alt satırda birim fiyat ──
    const label = (x, name, price, unit, good) => {
      const c = el('div', 'abs', s.root, { left: px(x), top: '700px', width: '450px', height: '360px', boxSizing: 'border-box', borderRadius: '10px', background: '#FFFFFF', border: `6px solid ${INK}`, boxShadow: `8px 10px 0 ${INK}`, display: 'none', zIndex: 12, overflow: 'hidden' });
      const h = el('div', 'abs', c, { left: 0, right: 0, top: 0, height: '78px', background: '#FFD84A', borderBottom: `5px solid ${INK}`, fontSize: '34px', fontWeight: 800, color: INK, display: 'flex', alignItems: 'center', padding: '0 20px', boxSizing: 'border-box', whiteSpace: 'nowrap' });
      h.textContent = name;
      el('div', 'abs it', c, { left: 0, right: 0, top: '92px', textAlign: 'center', fontSize: '128px', lineHeight: '120px', color: RED }).textContent = price;
      const u = el('div', 'abs', c, { left: '16px', right: '16px', top: '250px', height: '70px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px', fontWeight: 800, color: INK, whiteSpace: 'nowrap' });
      u.innerHTML = `Birim fiyat: <b style="margin-left:10px;color:${good ? GREEN : RED}">${unit}</b>`;
      return { c, u };
    };
    const LA = label(65, 'MAKARNA 1 KG', '52,90', '52,90 TL/kg', false), LB = label(565, 'MAKARNA 500 G', '24,90', '49,80 TL/kg', true);
    const law = el('div', 'abs', s.root, { left: '120px', right: '120px', top: '1090px', textAlign: 'center', padding: '10px 16px', borderRadius: '16px', background: INK, color: '#FFFFFF', fontSize: '34px', fontWeight: 800, zIndex: 12, display: 'none' });
    law.textContent = 'Etikette birim fiyat yazmak zorunlu';
    const big2 = el('div', 'abs', s.root, { width: '170px', height: '170px', display: 'none', zIndex: 13 });  // büyük büyüteç
    el('div', 'abs', big2, { left: 0, top: 0, width: '140px', height: '140px', borderRadius: '50%', border: `14px solid ${INK}`, boxSizing: 'border-box', background: 'rgba(190,230,255,.35)' });
    el('div', 'abs', big2, { left: '114px', top: '108px', width: '26px', height: '86px', borderRadius: '10px', background: '#6B3E22', transform: 'rotate(-45deg)', transformOrigin: '50% 0' });

    const scrim = el('div', 'abs', s.root, { inset: 0, zIndex: 20, opacity: 0, pointerEvents: 'none', background: 'rgba(20,26,40,.55)' });
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#0E1220', opacity: 0 });
    const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#E9893C' });

    const show = (e, on, d = 'block') => (e.style.display = on ? d : 'none');
    // kalp atışı (audio.py ile aynı takvim): sayımda hızlanır
    const beats = [];
    for (let t = COUNT + 0.05, k = 0; t < ZERO - 0.1; t += Math.max(0.42, 0.6 - 0.03 * k), k++) beats.push(t);

    s.update = (lt) => {
      grabFx.update(lt);
      let beat = -9;
      beats.forEach((t) => { if (lt >= t) beat = t; });
      const counting = lt >= COUNT && lt < ZERO;
      const kick = counting ? 1 + 0.02 * Math.exp(-(lt - beat) * 10) : 1;
      const shk = shake(lt, ZERO, 10, 0.3) + shake(lt, PLUS, 12, 0.3) + shake(lt, QUART, 6, 0.25);
      cam.style.transform = `translateX(${shk}px) scale(${1 + 0.035 * Math.min(1, lt / 20)})`;
      tubes.forEach((t, i) => (t.style.opacity = (lt * 1000 + i * 700) % 4100 < 70 ? 0.55 : 1));
      sign.style.transform = `rotate(${Math.sin(lt * 1.4) * 1.2}deg)`;
      wob.style.transform = `rotate(${Math.sin(lt * 2.6) * 7}deg)`;

      // ── Ceviz aile boyunu kapar; Fıstık iki küçüğü ──
      const g = E.inOut(prog(lt, GRAB, 0.35));
      show(bigOnShelf, g < 1); bigOnShelf.style.opacity = 1 - g;
      smallOnShelf.forEach((e) => { show(e, g < 1); e.style.opacity = 1 - g; });
      const holdUp = lt < CARDS + 0.25;  // kartlar gelince paketler karta "uçar"
      const toCard = E.inOut(prog(lt, CARDS - 0.05, 0.3));
      show(big, g > 0 && toCard < 1);
      if (g > 0 && toCard < 1) {
        const bx = lerp(330, CZ[0] - 80, g), by = lerp(SHELF[1] - 224, CZ[1] - 640, g) - 40 * Math.sin(Math.PI * g) + Math.sin(lt * 5) * 6;
        big.style.transform = `translate(${lerp(bx, 210, toCard)}px,${lerp(by, 740, toCard)}px) scale(${1 - 0.3 * toCard})`;
        big.style.opacity = 1 - toCard;
      }
      const bq = E.back(prog(lt, GRAB + 0.3, 0.3));
      show(burst, lt >= GRAB + 0.3 && toCard < 1, 'flex');
      burst.style.transform = `translate(${CZ[0] + 40}px,${CZ[1] - 700 + Math.sin(lt * 5) * 6}px) rotate(${8 + Math.sin(lt * 3) * 6}deg) scale(${bq})`;
      burst.style.opacity = 1 - toCard;
      smalls.forEach((e, i) => {
        show(e, g > 0 && toCard < 1);
        if (!(g > 0 && toCard < 1)) return;
        const sx = lerp(560 + i * 118, FS[0] - 130 + i * 140, g), sy = lerp(SHELF[1] - 154, FS[1] - 590, g) - 30 * Math.sin(Math.PI * g) + Math.sin(lt * 5 + i) * 5;
        e.style.transform = `translate(${lerp(sx, 680 + i * 110, toCard)}px,${lerp(sy, 780, toCard)}px) rotate(${(i ? 6 : -6) * g}deg)`;
        e.style.opacity = 1 - toCard;
      });

      // ── seçenek kartları, karar anı, cevap ──
      const cin = E.back(prog(lt, CARDS, 0.4)), cout = E.inOut(prog(lt, SCI - 0.15, 0.3));
      const cOn = lt >= CARDS && cout < 1;
      [cA, cB].forEach((c, i) => {
        show(c, cOn);
        if (!cOn) return;
        const pulse = counting ? kick * (1 + 0.015 * Math.sin(lt * 9 + i * 3)) : 1;
        c.style.transform = `translateY(${-cout * 900}px) scale(${(0.3 + 0.7 * cin) * pulse}) rotate(${(i ? 2 : -2) * (1 - cin)}deg)`;
        c.style.opacity = clamp(prog(lt, CARDS, 0.12) * 4) * (1 - cout);
      });
      const revealed = lt >= ZERO;
      priceA.style.color = lt >= PLUS ? RED : INK;
      priceB.style.color = lt >= SUM ? GREEN : INK;
      const sq = E.back(prog(lt, SUM, 0.3));
      show(sumB, lt >= SUM && cOn);
      sumB.style.transform = `translateY(${-cout * 900}px) scale(${sq})`;
      const pq = prog(lt, PLUS, 0.22);
      show(stampA, lt >= PLUS && cOn);
      stampA.style.transform = `translateY(${-cout * 900}px) rotate(-10deg) scale(${lerp(2.2, 1, E.out(pq))})`;
      stampA.style.opacity = clamp(pq * 3) * (1 - cout);
      show(cdg, counting, 'flex');
      if (counting) {
        const k = (lt - COUNT) / (ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT));
        ring.style.background = `conic-gradient(${RED} ${360 * (1 - k)}deg, rgba(31,42,68,.18) 0)`;
        num.textContent = String(3 - st);
        cdg.style.transform = `scale(${kick})`;
      }

      // ── araştırma paneli ──
      const sin = E.back(prog(lt, SCI, 0.4)), sout = E.inOut(prog(lt, TIP - 0.15, 0.3));
      const sOn = lt >= SCI && sout < 1;
      show(sci, sOn);
      if (sOn) {
        sci.style.transform = `translateY(${(1 - sin) * 500 - sout * 900}px)`;
        sci.style.opacity = clamp(prog(lt, SCI, 0.12) * 4) * (1 - sout);
        sciPacks.forEach((p, i) => {
          const pop = E.back(prog(lt, SCI + 0.15 + i * 0.12, 0.3));
          const bad = i === 3 && lt >= QUART;
          p.style.transform = `scale(${pop * (bad ? 1.12 + 0.04 * Math.sin(lt * 12) : 1)})`;
          p.style.filter = bad ? 'drop-shadow(0 0 0 #E04A3A) drop-shadow(0 0 14px rgba(224,74,58,.9))' : 'none';
        });
        show(sciTag, lt >= QUART);
      }

      // ── çözüm: iki etiket yakın plan, büyüteç birim fiyata iner ──
      const lin = E.back(prog(lt, TIP, 0.4)), lout = E.inOut(prog(lt, CTA - 0.15, 0.3));
      const lOn = lt >= TIP && lout < 1;
      [LA, LB].forEach(({ c, u }, i) => {
        show(c, lOn);
        if (!lOn) return;
        c.style.transform = `translateY(${(1 - lin) * 500 - lout * 900}px) rotate(${(i ? 1.5 : -1.5)}deg)`;
        c.style.opacity = clamp(prog(lt, TIP, 0.12) * 4) * (1 - lout);
        const hl = prog(lt, BIRIM + i * 0.25, 0.25);
        u.style.background = hl > 0 ? `rgba(255,216,74,${0.9 * hl})` : 'transparent';
        u.style.boxShadow = hl > 0 ? `0 0 0 ${Math.round(5 * hl)}px ${i ? GREEN : RED}` : 'none';
      });
      show(law, lOn && lt >= BIRIM + 0.4);
      law.style.opacity = clamp(prog(lt, BIRIM + 0.4, 0.2)) * (1 - lout);
      const lk = E.inOut(prog(lt, LOUPE, 0.45));
      show(big2, lOn && lt >= LOUPE);
      if (lOn && lt >= LOUPE) {
        const k2 = E.inOut(prog(lt, BIRIM + 0.2, 0.35));
        big2.style.transform = `translate(${lerp(1100, lerp(160, 660, k2), lk)}px,${lerp(1300, 930, lk) + Math.sin(lt * 4) * 6}px)`;
        big2.style.opacity = 1 - lout;
      }

      // ── Ceviz ve Fıstık ──
      let cm = 'happy', cp = null, ce = blink(lt), cb = 0, csc = 1;
      if (lt < GRAB) { cm = 'happy'; cp = null; ce = 'happy'; }
      else if (lt < CARDS) { cm = 'celebrate'; cp = 'up'; ce = 'happy'; cb = hop(lt - GRAB, 0.6, lt < GRAB + 1.2 ? 26 : 0).y; }
      else if (lt < ZERO) { cm = 'happy'; ce = counting ? 'mood' : blink(lt); cp = counting && Math.floor((lt - COUNT) / 0.6) % 2 ? 'wave' : null; }  // kendinden emin
      else if (lt < PLUS) { cm = 'curious'; ce = 'wide'; }
      else if (lt < CTA) { cm = 'thoughtful'; ce = lt < PLUS + 0.9 ? 'x' : 'wide'; cp = lt >= PLUS + 0.3 && lt < PLUS + 1.2 ? 'face' : null; csc = lt < PLUS + 0.9 ? 1 - 0.06 * Math.sin(Math.PI * prog(lt, PLUS, 0.9)) : 1; }  // yanakları söner
      else { cm = 'curious'; ce = blink(lt, 0.3); }  // artık etiketi büyüteçle okuyor
      cz.set(cm, cp, ce);
      cz.put(CZ[0] + (lt >= PLUS && lt < PLUS + 0.5 ? Math.sin(lt * 70) * 4 : 0), CZ[1] - cb, { sx: csc, sy: 2 - csc });
      let fm = 'happy', fp = null, fe = blink(lt, 0.4), fb = 0;
      if (lt >= GRAB && lt < CARDS) { fp = 'up'; fe = 'mood'; }
      else if (counting) { fm = 'thoughtful'; fe = 'half'; }
      else if (lt >= ZERO && lt < SCI) { fm = lt >= SUM ? 'celebrate' : 'curious'; fe = lt >= SUM ? 'happy' : 'wide'; fp = lt >= SUM && lt < SUM + 0.8 ? (Math.floor(lt / 0.15) % 2 ? 'wave' : 'wave2') : null; fb = lt >= SUM && lt < SUM + 0.7 ? hop(lt - SUM, 0.7, 30).y : 0; }
      else if (lt >= TIP && lt < CTA) { fm = 'happy'; fp = lt >= LOUPE && lt < BIRIM + 0.8 ? 'wave' : null; }
      else if (lt >= CTA) { fm = 'happy'; fe = blink(lt, 0.1); }
      fs.set(fm, fp, fe);
      fs.put(FS[0], FS[1] - fb, { flip: true });
      sweats.forEach((e, i) => {
        const ph = ((lt + i * 0.33) % 0.66) / 0.66;
        const on = lt >= PLUS && lt < SCI + 0.5;
        show(e, on);
        if (on) { e.style.transform = `translate(${CZ[0] + [-170, 140][i]}px,${CZ[1] - 420 + ph * 110}px)`; e.style.opacity = 1 - ph; }
      });
      // kapanışta Ceviz büyüteçle raftaki etiketi okur
      const lp = E.out(prog(lt, CTA + 0.1, 0.4));
      show(loupe, lt >= CTA);
      loupe.style.transform = `translate(${lerp(CZ[0] + 60, 330, lp)}px,${lerp(CZ[1] - 200, SHELF[1] + 6, lp) + Math.sin(lt * 3) * 8}px)`;

      scrim.style.opacity = 0.9 * E.inOut(prog(lt, FOLLOW - 0.1, 0.3));
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      fc.update(lt);
    };
  };
}
