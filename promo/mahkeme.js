/* Sahne serisi: Para Mahkemesi (hesap bölüşme; Gneezy, Haruvy ve Yafe 2004, "The inefficiency of splitting the bill").
 * Karanlık mahkeme salonu, ahşap paneller, altın terazi; kürsüde cübbeli hakim Bilge (kanadında tokmak), önde delil
 * poşetinde 1.200 TL'lik hesap fişi. Solda Ceviz (çorba, 200 TL), sağda Diken (biftek + tatlı, 1.000 TL). Diken: "EŞİT
 * BÖLELİM!". Gerçek 3 sn karar anı (EŞİT mi, AYRI mı?); tokmak iner: pano 1.200 ÷ 2 = 600, "Ceviz +400 TL". Araştırma
 * kartı (restoran deneyi, kişi başı sipariş: eşit bölünce üçte bir fazla). Cep Defteri: Yeni işlem → Hesabı bölüş →
 * Diken payı 1.000 TL → "Bölüşüldü" bildirimi. Kapanış sorusu, ortak takip satırı ve kartı (indir.js: takipKarti), döngü.
 * Olaylar: corba, p200, diken, biftek, tatli, p1000, esit, ask, count, zero, b1, b2, p400, sci, s1, s2, app, tog, pay, kay, toast, cta, follow, tapf, dim.
 * Ses takvimi audio.py'deki cue_mahkeme ile aynı. */
const MK_TERAZI = ['........o........', '.......oYo.......', 'ooooooooYoooooooo', 'oYYYYYYYYYYYYYYYo', 'ooooooooYoooooooo', '..o.o...Y...o.o..', '.o...o..Y..o...o.', '.o...o..Y..o...o.', 'oYYYYYo.Y.oYYYYYo', '.ooooo..Y..ooooo.', '.......oYo.......', '......oYYYo......', '.....oYYYYYo.....', '....ooooooooo....'];
const MK_SOUP = ['..ooooooooooo..', '.oOOOOOOOOOOOo.', 'oWoOOoOOOoOOoWo', 'oWWoooooooooWWo', '.oWWWWWWWWWWWo.', '..oWWWWWWWWWo..', '...ooooooooo...'];
const MK_STEAK = ['....ooooooooo....', '..ooBBBBBBBBBoo..', '.oBBbBBBBBbBBBBo.', 'oWoBBBBBBBBBBBoWo', 'oWWooooooooooWWWo', '.oWWWWWWWWWWWWWo.', '..ooooooooooooo..'];
const MK_CAKE = ['....oo...', '..ooRRo..', '.oCCCCo..', 'oCCCCCCo.', 'oPPPPPPPo', 'oCCCCCCCo', 'oPPPPPPPo', 'ooooooooo'];

function defineMahkeme() {
  SCENES.mahkeme = (t0, o = {}) => {
    const s = scene(t0, '#120A07', undefined, o.wdur ?? 0.4);
    s.root.style.isolation = 'isolate';
    const ev = (k) => o[k] ?? 99;
    const CORBA = ev('corba'), P200 = ev('p200'), DIKEN = ev('diken'), BIFTEK = ev('biftek'), TATLI = ev('tatli'), P1000 = ev('p1000'), ESIT = ev('esit');
    const ASK = ev('ask'), COUNT = ev('count'), ZERO = ev('zero'), B1 = ev('b1'), B2 = ev('b2'), P400 = ev('p400');
    const SCI = ev('sci'), S1 = ev('s1'), S2 = ev('s2'), APP = ev('app'), TOG = ev('tog'), PAY = ev('pay'), KAY = ev('kay'), TOAST = ev('toast');
    const CTA = ev('cta'), FOLLOW = ev('follow'), TAPF = ev('tapf'), DIM = ev('dim');
    const SY = 960, INK = '#2A1E1A', GOLD = '#F2B63C', BRASS = '#C9962E', RED = '#C0392B', GREEN = '#2F8F5A';
    const ramp = (lt, a, d) => E.inOut(prog(lt, a, d));
    const outline = (c, w = 5) => `${w}px 0 0 ${c}, -${w}px 0 0 ${c}, 0 ${w}px 0 ${c}, 0 -${w}px 0 ${c}`;
    const BT = 880, TT = 1240;  // kürsü üstü, sehpa üstü

    // ── kamera katmanı: duvar, terazi, kürsü, masalar ──
    const cam = el('div', 'abs', s.root, { left: 0, top: 0, width: '1080px', height: '1920px', transformOrigin: '0 0' });
    el('div', 'abs', cam, { left: '-800px', top: '-900px', width: '2700px', height: '2120px', background: 'repeating-linear-gradient(90deg, #3E2418 0 150px, #2B1810 150px 160px)' });
    el('div', 'abs', cam, { left: '-800px', top: '-900px', width: '2700px', height: '2120px', background: 'linear-gradient(rgba(10,4,2,.85), rgba(10,4,2,.15) 55%, rgba(10,4,2,.45))' });
    el('div', 'abs', cam, { left: '-800px', top: '470px', width: '2700px', height: '18px', background: '#6B4428', boxShadow: '0 6px 0 #2B1810' });  // pervaz
    el('div', 'abs', cam, { left: '-800px', top: '990px', width: '2700px', height: '400px', background: 'linear-gradient(#2B1810, #1E110B)', borderTop: '10px solid #6B4428' });  // lambri
    const emblemGlow = el('div', 'abs', cam, { left: '390px', top: '505px', width: '300px', height: '240px', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(242,182,60,.28), rgba(242,182,60,0))' });
    pixEl(cam, MK_TERAZI, { o: '#3A2410', Y: GOLD }, 10, { left: '455px', top: '560px', filter: 'drop-shadow(0 0 10px rgba(242,182,60,.35))' });
    // spot ışıkları: kürsü, Ceviz, Diken
    const beam = (x, bx, half) => el('div', 'abs', cam, { left: px(Math.min(x, bx) - half), top: '-300px', width: px(Math.abs(bx - x) + half * 2), height: '1800px', clipPath: x < bx ? `polygon(${half - 30}px 0, ${half + 30}px 0, 100% 100%, ${Math.abs(bx - x)}px 100%)` : x > bx ? `polygon(calc(100% - ${half + 30}px) 0, calc(100% - ${half - 30}px) 0, calc(100% - ${Math.abs(bx - x)}px) 100%, 0 100%)` : `polygon(${half - 40}px 0, ${half + 40}px 0, 100% 100%, 0 100%)`, background: 'linear-gradient(rgba(255,226,170,.30), rgba(255,226,170,0) 92%)', pointerEvents: 'none' });
    const bM = beam(540, 540, 330), bL = beam(360, 180, 230), bR = beam(720, 900, 230);
    // hakim Bilge (cübbe), kanadında tokmak; kürsü
    const BW = 300, BX = 540, BY = 960;
    const bilge = new Mascot(cam, { who: 'bilge', w: BW });
    const brig = el('div', 'abs', cam, { left: 0, top: 0, width: px(BW), height: px((BW * 30) / 32), transformOrigin: '50% 100%' });
    const WING = { S: [23.5, 16.5], rest: { E: [27, 18], P: [27.5, 14.5], a: -62 }, up: { E: [28, 14], P: [28.5, 9.5], a: -100 }, hit: { E: [27.5, 18.5], P: [28.5, 16], a: 24 } };
    // cübbe: Bilge'nin gövde hücreleri (kontur hariç) siyah, boyunda kırmızı yaka
    const robe = new Map();
    {
      const fill = new Map();
      SP['bilge|calm|null|mood'].forEach(([x, y, w, h, f]) => { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) fill.set(i + ',' + j, f); });
      fill.forEach((f, k) => {
        const [i, j] = k.split(',').map(Number);
        if (f === '#2A1E1A' || j < 17 || j > 27) return;
        robe.set(k, j <= 18 ? '#B8323A' : (i === 15 || i === 16) && j <= 23 ? '#F4EFE6' : '#1E1A24');
      });
    }
    el('div', 'abs', cam, { left: '250px', top: px(BT - 14), width: '580px', height: '32px', background: 'linear-gradient(#946240, #6B4428)', border: `5px solid ${INK}`, borderRadius: '8px', boxSizing: 'border-box', zIndex: 3 });
    const benchF = el('div', 'abs', cam, { left: '270px', top: px(BT + 12), width: '540px', height: '210px', background: 'linear-gradient(90deg, #4A2E1C, #613D26 35%, #613D26 65%, #4A2E1C)', border: `5px solid ${INK}`, borderTop: 'none', boxSizing: 'border-box', zIndex: 2 });
    el('div', 'abs', benchF, { left: '22px', right: '22px', top: '12px', bottom: '24px', border: `5px solid ${BRASS}`, borderRadius: '8px' });
    const plate = el('div', 'abs it', cam, { left: '430px', top: px(BT - 48), width: '220px', height: '44px', boxSizing: 'border-box', background: 'linear-gradient(#E0AE4C, #B8862E)', border: `4px solid ${INK}`, borderRadius: '6px', textAlign: 'center', fontSize: '32px', lineHeight: '38px', color: '#3A2410', zIndex: 4 });
    plate.textContent = 'HAKİM BİLGE';
    const block = el('div', 'abs', cam, { left: '640px', top: px(BT - 30), width: '70px', height: '26px', borderRadius: '50%', background: 'linear-gradient(#7A5032, #4A2E1C)', border: `4px solid ${INK}`, boxSizing: 'border-box', zIndex: 3 });
    // sanıklar ayakta (Ceviz sol, Diken sağ); aralarında iki sehpa: çorba ve biftek + tatlı
    const CX = 250, DX = 850, MWD = 400, FLR = 1420;  // FLR: zemin (ayak hizası)
    el('div', 'abs', cam, { left: '-800px', top: px(FLR - 40), width: '2700px', height: '900px', background: 'repeating-linear-gradient(90deg, #3A2418 0 120px, #2E1C12 120px 126px)', borderTop: '8px solid #1E110B' });
    el('div', 'abs', cam, { left: '-800px', top: px(FLR - 40), width: '2700px', height: '900px', background: 'linear-gradient(rgba(0,0,0,.15), rgba(0,0,0,.55))' });
    const cz = new Mascot(cam, { who: 'ceviz', w: MWD });
    const dk = new Mascot(cam, { who: 'diken', w: MWD });
    const stand = (cx) => {
      el('div', 'abs', cam, { left: px(cx - 80), top: px(TT - 8), width: '160px', height: '26px', borderRadius: '50%', background: 'linear-gradient(#946240, #6B4428)', border: `5px solid ${INK}`, boxSizing: 'border-box', zIndex: 6 });
      el('div', 'abs', cam, { left: px(cx - 12), top: px(TT + 14), width: '24px', height: px(FLR - TT - 26), background: '#4A2E1C', border: `5px solid ${INK}`, borderTop: 'none', boxSizing: 'border-box', zIndex: 5 });
      el('div', 'abs', cam, { left: px(cx - 52), top: px(FLR - 22), width: '104px', height: '18px', borderRadius: '9px', background: '#4A2E1C', border: `5px solid ${INK}`, boxSizing: 'border-box', zIndex: 5 });
    };
    stand(430); stand(650);
    const soup = pixEl(cam, MK_SOUP, { o: INK, O: '#E8892F', W: '#FFF4E4' }, 11, { left: px(430 - 82), top: px(TT - 8 - 77), zIndex: 7 });
    const steam = Array.from({ length: 3 }, (_, i) => el('div', 'abs', cam, { left: px(400 + i * 26), top: px(TT - 122), width: '10px', height: '34px', borderRadius: '5px', background: 'rgba(255,255,255,.55)', zIndex: 7 }));
    pixEl(cam, MK_STEAK, { o: INK, B: '#8A4A24', b: '#C46A3A', W: '#F4F1EA' }, 10, { left: px(628 - 85), top: px(TT - 8 - 70), zIndex: 7 });
    pixEl(cam, MK_CAKE, { o: INK, R: '#E0533F', C: '#FFF4E4', P: '#F49AB6' }, 9, { left: px(712 - 40), top: px(TT - 8 - 72), zIndex: 8 });
    // fiyat etiketleri: söylenince belirir
    const ptag = (cx, who, name, val) => {
      const e = el('div', 'abs', cam, { left: px(cx - 92), top: px(TT - 262), width: '184px', height: '150px', boxSizing: 'border-box', background: '#FFFDF4', border: `6px solid ${INK}`, borderRadius: '14px', textAlign: 'center', transformOrigin: '50% 100%', display: 'none', zIndex: 8 });
      e.innerHTML = `<div class="it" style="font-size:30px;line-height:32px;color:#AE4716;margin-top:4px">${who}</div><div class="it" style="font-size:30px;line-height:30px;color:#6E5A4A">${name}</div><div class="it" style="font-size:60px;line-height:60px;color:${RED}">${val}</div>`;
      el('div', 'abs', e, { left: '82px', top: '144px', width: '8px', height: '30px', background: INK });  // ayak: tabağın arkasında sehpaya
      return e;
    };
    const tagC = ptag(430, 'CEVİZ', 'ÇORBA', '200 TL'), tagK = ptag(650, 'DİKEN', 'BİFTEK+TATLI', '1.000 TL');
    // Diken'in balonu
    const balloon = el('div', 'abs it', cam, { left: px(DX - 150), top: px(FLR - 548), width: '300px', padding: '14px 0 18px', boxSizing: 'border-box', background: '#FFFFFF', border: `6px solid ${INK}`, borderRadius: '26px', textAlign: 'center', fontSize: '58px', lineHeight: '56px', color: INK, display: 'none', transformOrigin: '25% 100%', zIndex: 9 });
    balloon.innerHTML = 'EŞİT<br>BÖLELİM!';
    el('div', 'abs', balloon, { left: '92px', bottom: '-30px', width: '34px', height: '34px', background: '#FFFFFF', borderRight: `6px solid ${INK}`, borderBottom: `6px solid ${INK}`, transform: 'rotate(45deg) skew(8deg, 8deg)' });

    // ── ekran katmanları ──
    el('div', 'abs', s.root, { inset: 0, zIndex: 9, pointerEvents: 'none', background: 'radial-gradient(ellipse 96% 70% at 50% 56%, transparent 58%, rgba(8,3,1,.62) 100%)' });
    el('div', 'abs', s.root, { left: 0, right: 0, top: 0, height: '300px', zIndex: 9, pointerEvents: 'none', background: 'linear-gradient(rgba(8,3,1,.55), rgba(8,3,1,0))' });
    const shade = el('div', 'abs', s.root, { inset: 0, zIndex: 12, background: '#080301', opacity: 0, pointerEvents: 'none' });
    // karar panosu: eşit bölününce
    const board = el('div', 'abs it', s.root, { left: '150px', top: '722px', width: '780px', height: '196px', boxSizing: 'border-box', borderRadius: '22px', background: '#140A06', border: `6px solid ${BRASS}`, boxShadow: '0 12px 30px rgba(0,0,0,.4)', display: 'none', zIndex: 15, transformOrigin: '50% 0', overflow: 'hidden', color: '#FFFFFF' });
    const brow = (top, html) => { const e = el('div', 'abs', board, { left: '30px', right: '30px', top: px(top), height: '84px', fontSize: '66px', whiteSpace: 'nowrap' }); e.innerHTML = html; return e; };
    const r1 = brow(12, `<span style="color:#D8C2A8;font-size:46px">EŞİT:</span> 1.200 ÷ 2 = <span style="color:${GOLD}">600 TL</span>`);
    const r2 = brow(98, `<span style="color:#D8C2A8;font-size:46px">CEVİZ:</span> yedi 200, öder <span style="color:${GOLD}">600</span>`);
    const st400 = el('div', 'abs it', s.root, { left: '640px', top: '868px', padding: '0 22px 6px', borderRadius: '18px', background: '#D63B2F', border: `7px solid ${INK}`, color: '#FFFFFF', fontSize: '92px', lineHeight: '96px', textShadow: `4px 4px 0 ${INK}`, display: 'none', zIndex: 16, transformOrigin: '50% 50%' });
    st400.textContent = '+400 TL';
    // araştırma kartı: restoran deneyi
    const card = el('div', 'abs', s.root, { left: '120px', top: '722px', width: '840px', boxSizing: 'border-box', borderRadius: '22px', background: '#140A06', border: `5px solid ${INK}`, boxShadow: '0 12px 30px rgba(0,0,0,.4)', display: 'none', zIndex: 15, transformOrigin: '50% 0', overflow: 'hidden' });
    el('div', 'it', card, { background: GREEN, color: '#FFFFFF', textAlign: 'center', fontSize: '50px', lineHeight: '66px', textShadow: `3px 3px 0 ${INK}` }).textContent = 'RESTORAN DENEYİ · 6 KİŞİLİK MASALAR';
    const crow = (top, lab, col, w) => {
      const e = el('div', 'abs it', card, { left: '26px', right: '26px', top: px(top), height: '64px', opacity: 0 });
      el('div', 'abs', e, { left: 0, top: '8px', width: '330px', fontSize: '44px', color: '#FFFFFF' }).textContent = lab;
      const bg = el('div', 'abs', e, { left: '340px', right: '120px', top: '20px', height: '30px', borderRadius: '15px', background: 'rgba(255,255,255,.14)', overflow: 'hidden' });
      const bar = el('div', 'abs', bg, { left: 0, top: 0, bottom: 0, width: 0, borderRadius: '15px', background: col });
      return { e, bar, w };
    };
    const c1 = crow(80, 'Ayrı ödeyince', '#7CE3A0', 73), c2 = crow(148, 'Eşit bölününce', '#FFB35A', 100);
    const third = el('div', 'abs it', card, { right: '22px', top: '138px', fontSize: '66px', color: '#FFB35A', textShadow: `3px 3px 0 ${INK}`, opacity: 0, transformOrigin: '100% 50%' });
    third.textContent = '+1/3';
    const lesson = el('div', 'abs it', card, { left: 0, right: 0, top: '222px', textAlign: 'center', fontSize: '44px', color: GOLD, opacity: 0 });
    lesson.textContent = 'Eşit bölününce kişi başı ≈ 1/3 fazla sipariş';
    el('div', '', card, { height: '220px' });
    el('div', '', card, { height: '64px' });
    const src = el('div', 'abs', s.root, { left: '90px', right: '90px', top: '1066px', padding: '6px 0 8px', borderRadius: '14px', background: 'rgba(20,10,6,.9)', textAlign: 'center', fontSize: '32px', fontWeight: 800, color: '#FFFFFF', display: 'none', zIndex: 15 });
    src.textContent = 'Kaynak: Gneezy, Haruvy ve Yafe 2004 · Economic Journal';
    // ── Cep Defteri: Yeni işlem → Hesabı bölüş ──
    const PHW = 580, PHX = 250, PHY = 712;
    const phone = el('div', 'phone', s.root, { left: px(PHX), top: px(PHY), width: px(PHW), height: '900px', zIndex: 16, display: 'none', borderRadius: '80px' });
    const scr = el('div', 'screen', phone, { background: '#FFFCF6', borderRadius: '66px' });
    const A = '#AE4716';
    el('div', 'abs', scr, { left: '34px', top: '34px', fontSize: '40px', fontWeight: 800, color: INK }).textContent = 'Yeni işlem';
    el('div', 'abs', scr, { right: '36px', top: '30px', fontSize: '44px', fontWeight: 600, color: '#8A7D72' }).textContent = '×';
    const tabs = el('div', 'abs', scr, { left: '28px', right: '28px', top: '92px', height: '50px', borderRadius: '25px', background: '#F1E8DC', display: 'flex', alignItems: 'center', justifyContent: 'space-around', fontSize: '24px', fontWeight: 700, color: '#6E6258' });
    tabs.innerHTML = `<span style="background:#FFFFFF;border-radius:20px;padding:6px 18px;color:${INK};box-shadow:0 2px 8px rgba(0,0,0,.08)">Gider</span><span>Gelir</span><span>Transfer</span><span>Borç</span>`;
    el('div', 'abs', scr, { left: '34px', top: '154px', fontSize: '23px', fontWeight: 700, color: '#8A7D72' }).textContent = 'Tutar';
    el('div', 'abs', scr, { left: '32px', top: '176px', fontSize: '62px', fontWeight: 800, color: INK, letterSpacing: '-.02em' }).innerHTML = '1.200 <span style="font-size:40px;color:#8A7D72">TL</span>';
    const cat = el('div', 'abs', scr, { left: '32px', top: '262px', padding: '8px 20px', borderRadius: '18px', border: `3px solid ${A}`, background: '#F8DCC8', color: A, fontSize: '26px', fontWeight: 800 });
    cat.textContent = 'Yemek & kafe';
    el('div', 'abs', scr, { left: '252px', top: '262px', padding: '8px 18px', borderRadius: '18px', border: '3px solid #E2D7CA', background: '#FFFFFF', color: INK, fontSize: '26px', fontWeight: 800 }).textContent = 'Hesap: Banka';
    const togRow = el('div', 'abs', scr, { left: '22px', right: '22px', top: '322px', height: '72px', borderRadius: '20px', background: '#F6EEE6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', boxSizing: 'border-box' });
    el('span', '', togRow, { fontSize: '30px', fontWeight: 800, color: INK }).textContent = 'Hesabı bölüş';
    const sw = el('span', '', togRow, { position: 'relative', width: '76px', height: '42px', borderRadius: '21px', background: '#CFC4B8' });
    const knob = el('span', '', sw, { position: 'absolute', left: '4px', top: '4px', width: '34px', height: '34px', borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 2px 6px rgba(0,0,0,.25)' });
    const split = el('div', 'abs', scr, { left: '22px', right: '22px', top: '406px', height: '280px', opacity: 0 });
    el('div', 'abs', split, { left: '12px', top: 0, fontSize: '23px', fontWeight: 700, color: '#8A7D72' }).textContent = 'Kiminle bölüştün?';
    const chips = el('div', 'abs', split, { left: '8px', right: '8px', top: '32px', display: 'flex', gap: '12px' });
    const pchip = (who, name) => { const c = el('span', '', chips, { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 16px 4px 6px', borderRadius: '24px', border: '3px solid #E2D7CA', background: '#FFFFFF', fontSize: '25px', fontWeight: 800, color: INK }); c.innerHTML = `<span style="width:40px;height:40px;border-radius:50%;overflow:hidden;background:#F1E8DC;display:inline-block">${avatarSVG(who, 40)}</span>${name}`; return c; };
    const chD = pchip('diken', 'Diken'); pchip('karamel', 'Karamel'); pchip('pamuk', 'Pamuk');
    el('div', 'abs', split, { left: '12px', top: '90px', fontSize: '23px', fontWeight: 700, color: '#8A7D72' }).textContent = 'Diken payı';
    const payF = el('div', 'abs', split, { left: '8px', right: '8px', top: '116px', height: '62px', borderRadius: '16px', border: `3px solid ${A}`, background: '#FFFFFF', fontSize: '40px', fontWeight: 800, color: INK, padding: '6px 18px', boxSizing: 'border-box' });
    const note = el('div', 'abs', split, { left: '12px', right: '8px', top: '188px', fontSize: '22px', fontWeight: 600, color: '#5E5650', lineHeight: 1.3, opacity: 0 });
    note.innerHTML = 'Senin harcaman <b>200 TL</b> olarak yazılır; Diken sana <b>1.000 TL</b> borçlu olur.';
    const save = el('div', 'abs', scr, { left: '22px', right: '22px', top: '692px', height: '66px', borderRadius: '20px', background: A, color: '#FFFFFF', fontSize: '32px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transformOrigin: '50% 50%' });
    save.textContent = 'Kaydet';
    const tapR = el('div', 'tap', scr, {});
    const toast = el('div', 'abs', scr, { left: '20px', right: '20px', top: '600px', padding: '18px 22px', borderRadius: '22px', background: '#2A1E1A', color: '#FFFCF6', fontSize: '25px', fontWeight: 700, lineHeight: 1.3, display: 'none', zIndex: 3 });
    toast.innerHTML = '<span style="color:#7CE3A0">✓</span> Bölüşüldü · senin payın 200 TL, Diken 1.000 TL borçlu';
    // karar anı
    const cdg = el('div', 'abs', s.root, { left: 0, right: 0, top: '548px', display: 'none', justifyContent: 'center', alignItems: 'center', zIndex: 24 });
    const ring = el('div', '', cdg, { position: 'relative', width: '156px', height: '156px', borderRadius: '50%', flex: 'none' });
    const num = el('div', 'abs it', ring, { left: '15px', top: '15px', width: '126px', height: '126px', borderRadius: '50%', background: 'rgba(20,10,6,.94)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '112px', color: '#fff' });
    const pill = el('div', 'it', cdg, { marginLeft: '18px', padding: '6px 26px 12px', background: 'rgba(20,10,6,.9)', border: `4px solid ${GOLD}`, borderRadius: '16px', textAlign: 'left', lineHeight: 1.05 });
    pill.innerHTML = `<div style="font-size:82px;color:#fff">KARAR VER</div><div style="font-size:58px;color:${GOLD}">EŞİT mi, AYRI mı? Yoruma yaz</div>`;
    const dark = el('div', 'abs', s.root, { inset: 0, zIndex: 30, pointerEvents: 'none', background: '#080301', opacity: 0 });
    const flash = el('div', 'abs', s.root, { inset: 0, zIndex: 31, opacity: 0, pointerEvents: 'none', background: '#FFFFFF' });
    const dl = takipKarti(s.root, { FOLLOW, TAPF, OFF: DIM + 0.1, paw: '#C27F48' });

    const beats = [];
    for (let t = ASK + 0.15, k = 0; t < ZERO - 0.1; t += Math.max(0.42, 0.62 - 0.03 * k), k++) beats.push(t);
    const blinkE = (e, lt, off) => (e === 'mood' && ((lt + off) * 1000) % 2900 < 120 ? 'closed' : e);
    const typed = (lt, txt, a, d = 0.4) => txt.slice(0, Math.floor(prog(lt, a, d) * txt.length));
    const pose = (a, b, k) => ({ E: [lerp(a.E[0], b.E[0], k), lerp(a.E[1], b.E[1], k)], P: [lerp(a.P[0], b.P[0], k), lerp(a.P[1], b.P[1], k)], a: lerp(a.a, b.a, k) });
    const bang = (lt, T) => (lt >= T - 0.35 && lt < T ? pose(WING.rest, WING.up, E.out(prog(lt, T - 0.35, 0.25))) : lt >= T && lt < T + 0.8 ? (lt < T + 0.4 ? pose(WING.up, WING.hit, prog(lt, T, 0.06)) : pose(WING.hit, WING.rest, E.inOut(prog(lt, T + 0.4, 0.4)))) : null);

    s.update = (lt) => {
      const counting = lt >= COUNT && lt < ZERO;
      let beat = -9;
      beats.forEach((t) => { if (lt >= t) beat = t; });

      // ── kamera ──
      let z = 1.3, fx = 540, fy = 880;
      if (lt < ASK) {
        const qc = ramp(lt, CORBA + 0.15, 0.5), qd = ramp(lt, DIKEN - 0.25, 0.5);
        fx = lerp(lerp(540, 360, qc), 720, qd); fy = lerp(880, 1130, Math.max(qc, qd));
        z = lerp(1.3, 1.42, Math.max(qc, qd)) + 0.04 * ramp(lt, ESIT - 0.2, 0.4);
      } else if (lt < ZERO) { const q = ramp(lt, ASK, 0.35); fx = lerp(720, 540, q); fy = lerp(1130, 890, q); z = lerp(1.46, 1.3, q) + 0.06 * ramp(lt, COUNT, ZERO - COUNT); }
      else if (lt < CTA) { const q = ramp(lt, ZERO, 0.4); fx = 540; fy = lerp(890, 880, q); z = lerp(1.36, 1.3, q); }
      else { fx = 540; fy = 880; z = 1.3; }
      if (lt < ZERO) z *= 1 + 0.012 * Math.exp(-(lt - beat) * 10);
      const sx = shake(lt, 0.15, 10, 0.25) + shake(lt, ZERO, 16, 0.35) + shake(lt, P400, 8, 0.25);
      cam.style.transform = `translate(${540 - fx * z + sx}px,${SY - fy * z}px) scale(${z})`;

      // ── ışıklar ──
      const pulse = counting ? 1 - 0.25 * Math.exp(-(lt - beat) * 12) : 1;
      bM.style.opacity = (lt >= CORBA && lt < ASK ? 0.45 : 1) * pulse;
      bL.style.opacity = (lt >= CORBA && lt < DIKEN ? 1 : lt >= ASK && lt < CTA ? 0.7 : 0.35) * pulse;
      bR.style.opacity = (lt >= DIKEN && lt < ASK ? 1 : lt >= ASK && lt < CTA ? 0.7 : 0.35) * pulse;
      emblemGlow.style.opacity = 0.7 + 0.3 * Math.sin(lt * 1.6);
      steam.forEach((e, i) => { const k = ((lt * 0.8 + i * 0.33) % 1); e.style.transform = `translate(${Math.sin(lt * 3 + i) * 6}px,${-60 * k}px)`; e.style.opacity = 0.6 * Math.sin(Math.PI * k); });

      // ── hakim Bilge: tokmak açılışta ve kararda iner; sayımda havada titrer ──
      let bm = ['calm', null, 'half'];
      if (lt >= ZERO && lt < SCI) bm = ['calm', null, 'mood'];
      if (lt >= CTA) bm = ['happy', null, 'happy'];
      bilge.set(bm[0], bm[1], blinkE(bm[2], lt, 0.3));
      const by = BY + Math.sin(lt * 1.4) * 2;
      bilge.put(BX, by);
      brig.style.left = bilge.root.style.left; brig.style.top = bilge.root.style.top;
      let gp = lt < 0.15 ? WING.up : WING.rest;
      const b0 = bang(lt, 0.15); if (b0 && lt >= 0.15) gp = b0;
      if (lt >= COUNT - 0.35 && lt < ZERO) { gp = pose(WING.rest, WING.up, E.out(prog(lt, COUNT - 0.35, 0.3))); const k = (lt - COUNT) % 1; if (lt >= COUNT) gp = { ...gp, a: gp.a + 14 * Math.exp(-k * 9) * (k < 0.5 ? 1 : 0) }; }
      const bz = bang(lt, ZERO); if (bz && lt >= ZERO) gp = bz;
      {
        const gv = new Map(), wg = new Map(), tp = new Map(), d = [Math.cos((gp.a * Math.PI) / 180), Math.sin((gp.a * Math.PI) / 180)];
        limbCurve(gv, gp.P, [gp.P[0] + d[0] * 2.1, gp.P[1] + d[1] * 2.1], [gp.P[0] + d[0] * 4.2, gp.P[1] + d[1] * 4.2], 1.2, '#8B5A2B');
        const H = [gp.P[0] + d[0] * 5.4, gp.P[1] + d[1] * 5.4];
        for (let i = Math.floor(H[0] - 4); i <= H[0] + 4; i++) for (let j = Math.floor(H[1] - 4); j <= H[1] + 4; j++) {
          const al = (i + 0.5 - H[0]) * d[0] + (j + 0.5 - H[1]) * d[1], pe = -(i + 0.5 - H[0]) * d[1] + (j + 0.5 - H[1]) * d[0];
          if (Math.abs(al) <= 1.35 && Math.abs(pe) <= 2.3) gv.set(i + ',' + j, Math.abs(pe) > 1.4 ? '#E0AE4C' : '#6B4428');
        }
        limbCurve(wg, WING.S, gp.E, gp.P, 2.2, '#1E1A24');  // cübbe kolu
        limbDisk(tp, gp.P[0], gp.P[1], 1.5, '#5867B5');
        brig.innerHTML = limbSVG([{ cells: robe }, { cells: gv }, { cells: wg }, { cells: tp }]);
      }
      const hitK = (T) => (lt >= T && lt < T + 0.25 ? 1 - prog(lt, T, 0.25) : 0);
      block.style.transform = `scaleY(${1 - 0.25 * Math.max(hitK(0.15), hitK(ZERO))})`;

      // ── Ceviz ──
      let cm = ['calm', null, 'mood'];
      if (lt >= CORBA - 0.1 && lt < DIKEN) cm = ['happy', 'up', 'happy'];
      if (lt >= DIKEN && lt < ESIT) cm = ['curious', null, 'mood'];
      if (lt >= ESIT) cm = ['curious', 'face', 'wide'];
      if (counting) cm = ['thoughtful', 'face', 'squeeze'];
      if (lt >= ZERO) cm = ['curious', 'face', 'wide'];
      if (lt >= P400 + 0.4) cm = ['thoughtful', null, 'half'];
      if (lt >= APP) cm = ['happy', 'up', 'happy'];
      if (lt >= CTA) cm = ['curious', null, 'mood'];
      if (lt >= FOLLOW) cm = ['happy', 'wave', 'happy'];
      cz.set(cm[0], cm[1], blinkE(cm[2], lt, 1.1));
      let cy = FLR, crot = Math.sin(lt * 1.2 + 1) * 1.5;
      if (lt >= CORBA && lt < DIKEN) cy -= hop(lt, 0.7, 6).y;
      if (lt >= ZERO && lt < ZERO + 0.35) cy -= 26 * Math.sin(Math.PI * prog(lt, ZERO, 0.35));
      cz.put(CX, cy, { rot: crot });
      // ── Diken ──
      let dm = ['calm', null, 'half'];
      if (lt >= BIFTEK - 0.1 && lt < ESIT) dm = ['happy', 'up', 'happy'];
      if (lt >= ESIT && lt < ZERO) dm = ['happy', null, 'half'];
      if (counting) dm = ['calm', null, 'half'];
      if (lt >= ZERO && lt < SCI) dm = ['happy', null, 'half'];
      if (lt >= SCI) dm = ['curious', 'face', 'wide'];
      if (lt >= CTA) dm = ['calm', null, 'mood'];
      if (lt >= FOLLOW) dm = ['happy', null, 'happy'];
      dk.set(dm[0], dm[1], blinkE(dm[2], lt, 0.5));
      let dy = FLR, drot = Math.sin(lt * 1.3) * 1.5;
      if (lt >= BIFTEK && lt < ESIT) dy -= hop(lt, 0.6, 6).y;
      dk.put(DX, dy, { rot: drot });

      // fiyat etiketleri ve balon
      const tagOn = (e, t, until) => { const on = lt < until; e.style.display = on ? 'block' : 'none'; if (on) e.style.transform = `scale(${lt >= t ? 1 + 0.2 * Math.exp(-(lt - t) * 6) * Math.cos((lt - t) * 14) : 1}) rotate(${Math.sin(lt * 2 + t) * 2.5}deg)`; };
      tagOn(tagC, P200, ZERO + 0.2); tagOn(tagK, P1000, ZERO + 0.2);
      const blOn = lt >= ESIT && lt < COUNT;
      balloon.style.display = blOn ? 'block' : 'none';
      if (blOn) balloon.style.transform = `scale(${E.back(prog(lt, ESIT, 0.3)) * (counting ? 0.9 : 1)})`;

      // ── pano: eşit bölününce ──
      const bOn = lt >= B1 - 0.05 && lt < SCI;
      board.style.display = bOn ? 'block' : 'none';
      if (bOn) {
        board.style.transform = `scaleY(${E.out(prog(lt, B1 - 0.05, 0.3))})`;
        r1.style.opacity = clamp(prog(lt, B1, 0.2)); r2.style.opacity = clamp(prog(lt, B2, 0.2));
      }
      const sOn = lt >= P400 && lt < SCI;
      st400.style.display = sOn ? 'block' : 'none';
      if (sOn) st400.style.transform = `rotate(-8deg) scale(${1 + 1.2 * (1 - E.out(prog(lt, P400, 0.22)))})`;
      // ── araştırma kartı ──
      const cOn = lt >= SCI && lt < APP;
      card.style.display = cOn ? 'block' : 'none';
      if (cOn) {
        card.style.transform = `scaleY(${E.out(prog(lt, SCI, 0.3))})`;
        [[c1, S1], [c2, S2]].forEach(([c, t]) => { c.e.style.opacity = clamp(prog(lt, t - 0.3, 0.2)); c.bar.style.width = `${c.w * E.out(prog(lt, t, 0.5))}%`; });
        third.style.opacity = clamp(prog(lt, S2 + 0.45, 0.15));
        third.style.transform = `scale(${lt >= S2 + 0.45 ? 1 + 0.3 * Math.exp(-(lt - S2 - 0.45) * 6) : 0.6})`;
      }
      src.style.display = lt >= SCI + 0.3 && lt < APP ? 'block' : 'none';
      if (cOn) lesson.style.opacity = clamp(prog(lt, S2 + 0.5, 0.25));
      // ── uygulama ──
      const pOn = lt >= APP && lt < CTA + 0.3;
      phone.style.display = pOn ? 'block' : 'none';
      shade.style.opacity = 0.5 * Math.min(ramp(lt, APP, 0.3), 1 - ramp(lt, CTA - 0.05, 0.3));
      if (pOn) {
        const up = E.out(prog(lt, APP, 0.35)), down = E.inOut(prog(lt, CTA - 0.05, 0.3));
        phone.style.transform = `translateY(${(1 - up) * 1300 + down * 1300}px) rotate(${(1 - up) * 6}deg)`;
        const on = lt >= TOG;
        sw.style.background = on ? A : '#CFC4B8';
        knob.style.left = px(lerp(4, 38, E.out(prog(lt, TOG, 0.15))));
        togRow.style.boxShadow = lt >= TOG && lt < TOG + 0.4 ? `0 0 0 4px ${A}55` : 'none';
        split.style.opacity = clamp(prog(lt, TOG + 0.08, 0.2));
        split.style.transform = `translateY(${(1 - E.out(prog(lt, TOG + 0.08, 0.3))) * -20}px)`;
        const dSel = lt >= TOG + 0.3;
        chD.style.borderColor = dSel ? A : '#E2D7CA'; chD.style.background = dSel ? '#F8DCC8' : '#FFFFFF';
        payF.textContent = lt >= PAY ? `${typed(lt, '1.000', PAY, 0.35)} TL` : '';
        note.style.opacity = clamp(prog(lt, PAY + 0.4, 0.2));
        save.style.transform = `scale(${lt >= KAY && lt < KAY + 0.12 ? 0.95 : 1})`;
        tapAt(tapR, lt, KAY, 290, 725);
        const tOn = lt >= TOAST;
        toast.style.display = tOn ? 'block' : 'none';
        if (tOn) toast.style.transform = `translateY(${(1 - E.back(prog(lt, TOAST, 0.3))) * 40}px)`;
      }
      // ── karar anı ──
      cdg.style.display = counting ? 'flex' : 'none';
      if (counting) {
        const k = prog(lt, COUNT, ZERO - COUNT), st = Math.min(2, Math.floor(lt - COUNT)), loc = lt - COUNT - st;
        ring.style.background = `conic-gradient(#E04A3A ${360 * (1 - k)}deg, rgba(255,255,255,.18) 0)`;
        num.textContent = String(3 - st);
        num.style.transform = `scale(${1 + 0.35 * (1 - E.out(Math.min(1, loc * 4)))})`;
        cdg.style.opacity = Math.min(1, (lt - COUNT) * 8);
      }
      flash.style.opacity = lt >= ZERO && lt < ZERO + 0.25 ? 0.35 * (1 - prog(lt, ZERO, 0.25)) : 0;
      dark.style.opacity = 0.75 * E.inOut(prog(lt, DIM, 0.4));
      dl.update(lt);
    };
  };
}
