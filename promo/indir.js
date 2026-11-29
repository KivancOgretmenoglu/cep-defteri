/* Ortak İNDİR kartı (isteğe bağlı; varsayılan değil: CLAUDE.md gereği son satır takip satırıdır, aşağıdaki takipKarti).
 * Aynı beyaz kart ölçüsü ve konumu; profil yerine uygulama simgesi, mavi "Takip et" yerine yeşil "Yükle".
 * Maskotun patisi düğmeye basar: "Yükleniyor" çubuğu dolar, düğme "Aç" olur. Altında "Link profilde" hapı.
 * Seslendirme: assets/voice/ortak/indir.mp3 ("Cep Defteri Play Store'da, ücretsiz. Link profilde!").
 * Kullanım: const dl = indirKarti(s.root, { FOLLOW, TAPF, OFF, paw: '#E9893C' }); s.update içinde dl.update(lt).
 * Ses: audio.py'deki cue'larda 'follow' ve 'tapf' anlarına indir_sfx(T, o) eklenir. */
function indirKarti(root, { FOLLOW, TAPF, OFF, paw = '#E9893C', z = 26 }) {
  const INK = '#2A1E1A';
  const FWD = 620, FT = 300, FH = 450;
  const card = el('div', 'abs', root, { left: px((1080 - FWD) / 2), top: px(FT), width: px(FWD), height: px(FH), borderRadius: '44px', background: '#FFFFFF', boxShadow: '0 24px 60px rgba(0,0,0,.45)', display: 'none', zIndex: z, transformOrigin: '50% 50%', textAlign: 'center' });
  const icon = el('img', 'abs', card, { left: px(FWD / 2 - 75), top: '34px', width: '150px', height: '150px', borderRadius: '36px', boxShadow: '0 0 0 4px #FFFFFF, 0 0 0 8px #E9E2D8' });
  icon.src = 'assets/icon.png';
  el('div', 'abs', card, { left: 0, right: 0, top: '200px', fontSize: '52px', fontWeight: 800, color: '#141414', letterSpacing: '-.01em' }).textContent = 'Cep Defteri';
  el('div', 'abs', card, { left: 0, right: 0, top: '266px', fontSize: '31px', fontWeight: 600, color: '#5E5650' }).textContent = 'Maskotlu bütçe · Android · Ücretsiz';
  const btn = el('div', 'abs', card, { left: '44px', right: '44px', top: '334px', height: '82px', borderRadius: '41px', background: '#01875F', color: '#FFFFFF', fontSize: '42px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transformOrigin: '50% 50%', overflow: 'hidden' });
  const bar = el('div', 'abs', btn, { left: 0, top: 0, bottom: 0, width: '0%', background: 'rgba(1,135,95,.22)' });
  const lab = el('span', '', btn, { position: 'relative' });
  const pill = el('div', 'abs', root, { left: px(540 - 240), top: px(FT + FH + 26), width: '480px', height: '96px', borderRadius: '48px', background: 'rgba(255,255,255,.96)', color: '#141414', fontSize: '48px', fontWeight: 800, display: 'none', alignItems: 'center', justifyContent: 'center', gap: '14px', zIndex: z, boxShadow: '0 12px 30px rgba(0,0,0,.35)' });
  pill.innerHTML = '<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#141414" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg><span>Link profilde</span>';
  const BX = 740, BY = FT + 334 + 41;
  const fpaw = pixEl(root, PAWP, { o: INK, B: paw }, 16, { left: 0, top: 0, display: 'none', zIndex: z + 1, transformOrigin: '50% 30%' });
  const ring = el('div', 'abs', root, { left: px(BX - 60), top: px(BY - 60), width: '120px', height: '120px', boxSizing: 'border-box', borderRadius: '50%', border: '8px solid rgba(1,135,95,.75)', display: 'none', zIndex: z + 1 });
  return {
    update(lt) {
      const on = lt >= FOLLOW && lt < OFF;
      card.style.display = on ? 'block' : 'none';
      pill.style.display = on && lt >= FOLLOW + 0.5 ? 'flex' : 'none';
      if (!on) { fpaw.style.display = ring.style.display = 'none'; return; }
      popIn(card, prog(lt, FOLLOW, 0.35), { fromY: -60 });
      if (lt >= FOLLOW + 0.5) popIn(pill, prog(lt, FOLLOW + 0.5, 0.3), { fromY: 30 });
      // düğme: Yükle → (bas) Yükleniyor (çubuk dolar) → Aç
      const k = prog(lt, TAPF + 0.05, 0.7);
      const state = lt < TAPF + 0.02 ? 0 : k < 1 ? 1 : 2;
      lab.textContent = ['Yükle', 'Yükleniyor…', 'Aç'][state];
      btn.style.background = state === 1 ? '#E6F4EA' : '#01875F';
      btn.style.color = state === 1 ? '#01875F' : '#FFFFFF';
      bar.style.width = state === 1 ? `${Math.round(100 * E.inOut(k))}%` : '0%';
      const fd = lt - TAPF + 0.45;
      btn.style.transform = `scale(${fd >= 0.42 && fd < 0.55 ? 0.94 : state === 2 ? 1 + 0.06 * Math.sin(Math.PI * prog(lt, TAPF + 0.75, 0.3)) : state === 0 ? 1 + 0.03 * Math.sin(lt * 8) : 1})`;
      const tap = fd >= 0.1 && fd < 0.95;
      fpaw.style.display = tap ? 'block' : 'none';
      if (tap) {
        const k1 = E.out(prog(fd, 0.1, 0.3)), k2 = E.inOut(prog(fd, 0.62, 0.33));
        const x = lerp(BX + 320, BX + 8, k1) + 320 * k2, y = lerp(BY + 480, BY + 16, k1) + 480 * k2 + (fd >= 0.42 && fd < 0.55 ? 8 : 0);
        fpaw.style.transform = `translate(${x - 56}px,${y - 34}px) rotate(${-20 * (1 - k1) - 20 * k2}deg)`;
        fpaw.style.opacity = 1 - k2;
      }
      const rk = prog(lt, TAPF, 0.4);
      ring.style.display = rk > 0 && rk < 1 ? 'block' : 'none';
      ring.style.transform = `scale(${0.4 + 1.6 * rk})`;
      ring.style.opacity = 1 - rk;
    },
  };
}

/* Ortak TAKİP kartı (CLAUDE.md: her reelsin son satırı ortak takip satırı + takip kartı). sihir.js ve bilet.js'teki kartın
 * paylaşılan hali: profil simgesi, "cep_defteri", "Her hafta bir para tuzağı", mavi "Takip et" → pati basar → "Takip ediliyor".
 * link: true ise kartın altında "Uygulama: link profilde · Android · ücretsiz" hapı (indirme yolu; seslendirmede söylenmez).
 * Seslendirme: assets/voice/ortak/takip.mp3. Ses: audio.py'deki takip_sfx(T, o) ('follow', 'tapf').
 * Kullanım: const fc = takipKarti(s.root, { FOLLOW, TAPF, OFF, paw }); s.update içinde fc.update(lt). */
function takipKarti(root, { FOLLOW, TAPF, OFF, paw = '#E9893C', link = true, z = 26 }) {
  const INK = '#2A1E1A';
  const FWD = 620, FT = 300, FH = 410;
  const card = el('div', 'abs', root, { left: px((1080 - FWD) / 2), top: px(FT), width: px(FWD), height: px(FH), borderRadius: '44px', background: '#FFFFFF', boxShadow: '0 24px 60px rgba(0,0,0,.45)', display: 'none', zIndex: z, transformOrigin: '50% 50%', textAlign: 'center' });
  const icon = el('img', 'abs', card, { left: px(FWD / 2 - 68), top: '34px', width: '136px', height: '136px', borderRadius: '50%', boxShadow: '0 0 0 4px #FFFFFF, 0 0 0 8px #E9E2D8' });
  icon.src = 'assets/icon.png';
  el('div', 'abs', card, { left: 0, right: 0, top: '186px', fontSize: '50px', fontWeight: 800, color: '#141414', letterSpacing: '-.01em' }).textContent = 'cep_defteri';
  el('div', 'abs', card, { left: 0, right: 0, top: '252px', fontSize: '32px', fontWeight: 600, color: '#5E5650' }).textContent = 'Her hafta bir para tuzağı';
  const btn = el('div', 'abs', card, { left: '44px', right: '44px', top: '310px', height: '72px', borderRadius: '18px', background: '#0095F6', color: '#FFFFFF', fontSize: '38px', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transformOrigin: '50% 50%' });
  const pill = link ? el('div', 'abs', root, { left: px(540 - 300), top: px(FT + FH + 26), width: '600px', height: '116px', borderRadius: '30px', background: 'rgba(255,255,255,.96)', color: '#141414', display: 'none', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: z, boxShadow: '0 12px 30px rgba(0,0,0,.35)' }) : null;
  if (pill) pill.innerHTML = '<div style="display:flex;align-items:center;gap:12px;font-size:40px;font-weight:800;line-height:1.1;white-space:nowrap"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#141414" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg><span>Uygulama: link profilde</span></div><div style="font-size:28px;font-weight:700;color:#5E5650;margin-top:4px">Android · ücretsiz</div>';
  const BX = 740, BY = FT + 310 + 36;
  const fpaw = pixEl(root, PAWP, { o: INK, B: paw }, 16, { left: 0, top: 0, display: 'none', zIndex: z + 1, transformOrigin: '50% 30%' });
  const ring = el('div', 'abs', root, { left: px(BX - 60), top: px(BY - 60), width: '120px', height: '120px', boxSizing: 'border-box', borderRadius: '50%', border: '8px solid rgba(0,149,246,.75)', display: 'none', zIndex: z + 1 });
  return {
    update(lt) {
      const on = lt >= FOLLOW && lt < OFF;
      card.style.display = on ? 'block' : 'none';
      if (pill) pill.style.display = on && lt >= FOLLOW + 0.5 ? 'flex' : 'none';
      if (!on) { fpaw.style.display = ring.style.display = 'none'; return; }
      popIn(card, prog(lt, FOLLOW, 0.35), { fromY: -60 });
      if (pill && lt >= FOLLOW + 0.5) popIn(pill, prog(lt, FOLLOW + 0.5, 0.3), { fromY: 30 });
      const followed = lt >= TAPF + 0.02;
      btn.textContent = followed ? 'Takip ediliyor' : 'Takip et';
      btn.style.background = followed ? '#EFEFEF' : '#0095F6';
      btn.style.color = followed ? '#141414' : '#FFFFFF';
      const fd = lt - TAPF + 0.45;
      btn.style.transform = `scale(${fd >= 0.42 && fd < 0.55 ? 0.94 : followed ? 1 + 0.08 * Math.sin(Math.PI * prog(fd, 0.55, 0.25)) : 1 + 0.03 * Math.sin(lt * 8)})`;
      const tap = fd >= 0.1 && fd < 0.95;
      fpaw.style.display = tap ? 'block' : 'none';
      if (tap) {
        const k1 = E.out(prog(fd, 0.1, 0.3)), k2 = E.inOut(prog(fd, 0.62, 0.33));
        const x = lerp(BX + 320, BX + 8, k1) + 320 * k2, y = lerp(BY + 480, BY + 16, k1) + 480 * k2 + (fd >= 0.42 && fd < 0.55 ? 8 : 0);
        fpaw.style.transform = `translate(${x - 56}px,${y - 34}px) rotate(${-20 * (1 - k1) - 20 * k2}deg)`;
        fpaw.style.opacity = 1 - k2;
      }
      const rk = prog(lt, TAPF, 0.4);
      ring.style.display = rk > 0 && rk < 1 ? 'block' : 'none';
      ring.style.transform = `scale(${0.4 + 1.6 * rk})`;
      ring.style.opacity = 1 - rk;
    },
  };
}
