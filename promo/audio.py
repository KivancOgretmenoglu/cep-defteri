"""Cep Defteri Reels: müzik + ses tasarımı.

Kullanım: python3 promo/audio.py <reels>   → promo/out/<reels>.wav
Sahneler ve zamanları reels.json'dan okunur (görüntüyle aynı kaynak). Her efekt sentezlenir
(örnek dosya yok). Üç kanal: müzik, efekt, ortam; efektler hafif yankıya gönderilir, müzik
büyük efektlerin altında kısılır (sidechain), en sonda yumuşak sınırlayıcı.
"""
import json
import os
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
REEL_NAME = sys.argv[1] if len(sys.argv) > 1 else 'tanitim'
REEL = json.load(open(os.path.join(HERE, 'reels.json'), encoding='utf-8'))[REEL_NAME]
SR = 44100
DUR = REEL['end']
N = int(SR * DUR)
BEAT = 0.5
rng = np.random.default_rng(11)

MUS = np.zeros((N, 2))
SFX = np.zeros((N, 2))
AMB = np.zeros((N, 2))
ACC = np.zeros((N, 2))  # müzik vurguları (ör. vurucu akor): konuşma kısmasına uğramaz, iki satırın arasına konur


# ───────── temel yardımcılar ─────────
def tt(d):
    return np.arange(int(d * SR)) / SR


def put(bus, sig, t0, vol=1.0, pan=0.0):
    """Mono ya da stereo sinyali t0 anına ekler; pan −1 (sol) … +1 (sağ)."""
    n = len(bus)
    i = int(round(t0 * SR))
    if i >= n or len(sig) == 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: n - i] * vol
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        bus[i : i + len(sig), 0] += sig * l * 1.414
        bus[i : i + len(sig), 1] += sig * r * 1.414
    else:
        bus[i : i + len(sig)] += sig


def freq(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def adsr(n, a=0.005, d=0.1, s=0.6, r=0.05):
    e = np.full(n, s, float)
    na, nd, nr = max(1, int(a * SR)), max(1, int(d * SR)), max(1, int(r * SR))
    e[: min(na, n)] = np.linspace(0, 1, na)[: min(na, n)]
    seg = np.linspace(1, s, nd)
    e[na : na + nd] = seg[: max(0, min(nd, n - na))]
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def expd(d, k):
    return np.exp(-tt(d) * k)


def phase(f):
    """f: sabit ya da örnek başına frekans dizisi → faz (0..1)"""
    return np.cumsum(np.broadcast_to(f, f.shape) / SR) % 1.0


def wave_(ph, kind='square', duty=0.5):
    if kind == 'square':
        return np.where(ph < duty, 1.0, -1.0)
    if kind == 'saw':
        return 2 * ph - 1
    if kind == 'tri':
        return 4 * np.abs(ph - 0.5) - 1
    return np.sin(2 * np.pi * ph)


def lp(x, f, o=2):
    return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'), x)


def sweep_bp(x, centers, q=1.5, block=256):
    """Zamanla değişen bant geçiren: centers örnek başına merkez frekans."""
    out = np.zeros_like(x)
    zi = np.zeros((2, 2))
    for i in range(0, len(x), block):
        c = float(np.clip(centers[min(i, len(centers) - 1)], 60, SR / 2 - 2000))
        bw = c / q
        sos = butter(2, [max(30, c - bw / 2), c + bw / 2], 'band', fs=SR, output='sos')
        out[i : i + block], zi = sosfilt(sos, x[i : i + block], zi=zi)
    return out


def sweep_lp(x, cut, block=256):
    out = np.zeros_like(x)
    zi = np.zeros((1, 2))
    for i in range(0, len(x), block):
        c = float(np.clip(cut[min(i, len(cut) - 1)], 80, SR / 2 - 2000))
        sos = butter(2, c, 'low', fs=SR, output='sos')
        out[i : i + block], zi = sosfilt(sos, x[i : i + block], zi=zi)
    return out


def noise(d):
    return rng.uniform(-1, 1, int(d * SR))


def glide(f0, f1, d, curve=1.0):
    k = np.linspace(0, 1, int(d * SR)) ** curve
    return f0 * (f1 / f0) ** k


def varispeed(x, speed):
    pos = np.cumsum(speed)
    pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x)


# ───────── davul ve müzik sesleri ─────────
def kick(v=1.0):
    d = 0.28
    f = 50 + 160 * expd(d, 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * expd(d, 11)
    click = bp(noise(0.012), 2000, 6000) * expd(0.012, 300) * 0.5
    body[: len(click)] += click
    return np.tanh(body * 1.6) * v


def snare(v=1.0):
    d = 0.22
    tone = np.sin(2 * np.pi * phase(glide(240, 180, d))) * expd(d, 30) * 0.5
    nz = bp(noise(d), 1200, 9000) * expd(d, 18)
    return (tone + nz) * v


def clap(v=1.0):
    d = 0.25
    nz = bp(noise(d), 900, 5000)
    env = np.zeros(int(d * SR))
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        env[i:] += np.exp(-np.arange(len(env) - i) / SR * (60 if k < 2 else 16)) * (0.7 if k < 2 else 1)
    return nz * env * v * 0.7


def hat(v=1.0, open_=False):
    d = 0.25 if open_ else 0.05
    return hp(noise(d), 7000, 4) * expd(d, 12 if open_ else 90) * v


def crash(v=1.0, d=1.8):
    x = hp(noise(d), 3500, 2) * expd(d, 2.4)
    x += bp(noise(d), 5000, 12000) * expd(d, 5) * 0.6
    return x * v


def pluck(m, d, kind='square', duty=0.5, cut=3000, v=0.2, vib=0.0):
    t = tt(d)
    f = freq(m) * (1 + vib * np.sin(2 * np.pi * 6 * t) * np.clip(t / 0.15, 0, 1))
    x = wave_(phase(f), kind, duty)
    x = sweep_lp(x, cut * (0.35 + 0.65 * np.exp(-t * 10)) + 300)
    return x * adsr(len(x), 0.003, 0.12, 0.55, 0.04) * v


def pad(ms, d, v=0.08):
    t = tt(d)
    x = sum(wave_(phase(np.full(len(t), freq(m) * det)), 'saw') for m in ms for det in (0.996, 1.004))
    x = lp(x, 1800)
    return x * adsr(len(x), 0.05, 0.3, 0.8, 0.2) * v / len(ms)


def bass(m, d, v=0.45):
    t = tt(d)
    x = wave_(phase(np.full(len(t), freq(m))), 'square', 0.3) * 0.6 + np.sin(2 * np.pi * freq(m) * t)
    x = lp(x, 900)
    return x * adsr(len(x), 0.003, 0.08, 0.75, 0.03) * v


# ───────── ses efektleri ─────────
def reverb_ir(d=1.4):
    n = int(d * SR)
    t = np.arange(n) / SR
    ir = np.stack([lp(rng.normal(0, 1, n), 6000) * np.exp(-t * 4.2) for _ in range(2)], 1)
    ir[0] = 1.0
    return ir / np.abs(ir).sum(0) * 6


def cash_register():
    out = np.zeros(int(0.9 * SR))
    # mekanik "ka": çekmece
    ka = bp(noise(0.06), 500, 2500) * expd(0.06, 60) * 0.9
    ka += np.sin(2 * np.pi * 110 * tt(0.06)) * expd(0.06, 40) * 0.8
    out[: len(ka)] += ka
    # "çing": zil (inharmonik kısmi tonlar)
    t = tt(0.8)
    bell = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(2093, 1, 3.5), (3135, 0.6, 5), (4186, 0.5, 6), (5274, 0.35, 8), (6644, 0.25, 11)])
    i = int(0.07 * SR)
    out[i : i + len(bell)] += bell[: len(out) - i] * 0.5
    # bozuk para şıngırtısı
    for _ in range(9):
        j = int((0.08 + rng.uniform(0, 0.35)) * SR)
        f = rng.uniform(4500, 8500)
        p = np.sin(2 * np.pi * f * tt(0.05)) * expd(0.05, 90) * 0.15
        out[j : j + len(p)] += p[: len(out) - j]
    return out


def paper_tear(d=0.32):
    x = noise(d)
    cen = np.linspace(1800, 5500, len(x))
    x = sweep_bp(x, cen, q=1.2)
    # cızırtı: rastgele yırtılma lifleri
    crack = np.zeros(len(x))
    idx = rng.choice(len(x), 160, replace=False)
    crack[idx] = rng.uniform(0.4, 1, 160)
    crack = np.convolve(crack, np.exp(-np.arange(80) / 12), 'same')
    env = np.sin(np.pi * np.linspace(0, 1, len(x)) ** 0.6) ** 0.7
    return (x * 2.4 * (0.4 + crack)) * env * 0.7


def whoosh(d=0.45, f0=300, f1=3500, v=1.0):
    x = noise(d)
    k = np.linspace(0, 1, len(x))
    cen = f0 * (f1 / f0) ** np.sin(k * np.pi / 2)
    x = sweep_bp(x, cen, q=0.9)
    return x * np.sin(np.pi * k) ** 1.4 * v * 1.6


def stereo_move(x, p0, p1):
    pan = np.linspace(p0, p1, len(x))
    return np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414


def pling(f, v=0.3, d=0.5):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 14) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 25)
    return x * v


def gulp():
    d = 0.22
    f = np.concatenate([glide(260, 110, 0.12), glide(110, 300, 0.1)])
    x = np.sin(2 * np.pi * phase(f)) * adsr(len(f), 0.01, 0.1, 0.8, 0.05)
    return lp(x, 900) * 0.8


def thunder():
    d = 1.8
    x = lp(noise(d), 180, 4) * 6
    env = expd(d, 1.6) * (0.6 + 0.4 * np.abs(lp(noise(d), 6, 1)) * 8).clip(0, 1.4)
    crackl = bp(noise(0.25), 400, 3000) * expd(0.25, 14) * 0.6
    x = x * env
    x[: len(crackl)] += crackl
    return np.tanh(x * 1.3)


def rain(d):
    x = hp(noise(d), 2500) * 0.12 + bp(noise(d), 600, 2000) * 0.05
    n = int(d * SR)
    for _ in range(int(d * 40)):
        j = rng.integers(0, n - 800)
        f = rng.uniform(2000, 5000)
        x[j : j + 400] += np.sin(2 * np.pi * f * tt(400 / SR)) * expd(400 / SR, 250) * 0.08
    return x


def creak(d=0.42):
    t = tt(d)
    f = 150 + 70 * np.sin(2 * np.pi * 3 * t) + 40 * lp(noise(d), 30) * 10
    x = wave_(phase(f), 'saw')
    # sürtünme: düzensiz darbe zinciri
    x *= 0.5 + 0.5 * (np.sin(2 * np.pi * 34 * t) > 0)
    x = bp(x, 400, 2200)
    return x * np.sin(np.pi * t / d) * 0.6


def flutter(d=0.9):
    t = tt(d)
    x = bp(noise(d), 180, 900) * 2.2
    am = (np.sin(2 * np.pi * 24 * t) > 0.1).astype(float)
    am = lp(am, 120)
    return x * am * np.sin(np.pi * t / d) ** 0.5 * 0.9


def sad_trombone():
    """vah – vah – vah – vaaaah"""
    notes = [(67, 0.2), (66, 0.2), (65, 0.22), (64, 0.75)]
    out = []
    for i, (m, d) in enumerate(notes):
        t = tt(d)
        last = i == len(notes) - 1
        vib = 0.018 * np.sin(2 * np.pi * 6.5 * t) * np.clip((t - 0.15) / 0.2, 0, 1) if last else 0
        drop = (1 - 0.06 * np.clip((t - 0.45) / 0.3, 0, 1)) if last else 1
        f = freq(m - 12) * (1 + vib) * drop * np.ones(len(t))
        x = wave_(phase(f), 'saw') * 0.7 + wave_(phase(f * 1.003), 'square', 0.4) * 0.3
        # "vah": filtre açılıp kapanır
        cut = 350 + 2200 * np.sin(np.pi * np.clip(t / (0.18 if not last else 0.35), 0, 1)) ** 1.5
        if last:
            cut = np.where(t > 0.35, 350 + 1300 * (0.6 + 0.4 * np.sin(2 * np.pi * 6.5 * t)), cut)
        x = sweep_lp(x, cut)
        out.append(x * adsr(len(x), 0.02, 0.05, 0.9, 0.06 if not last else 0.25))
    return np.concatenate(out) * 0.55


def slam_hit(pitch=1.0):
    k = kick(1.0)
    nz = bp(noise(0.12), 1200 * pitch, 5000) * expd(0.12, 30) * 0.9
    k[: len(nz)] += nz
    return k


def riser(d=0.5):
    t = tt(d)
    k = t / d
    nz = sweep_bp(noise(d), 200 * (40 ** k), q=1.0) * k ** 2 * 1.8
    tone = np.sin(2 * np.pi * phase(glide(180, 1400, d, 1.6))) * k ** 2 * 0.35
    roll = np.zeros(len(t))
    tm = 0.0
    while tm < d:  # hızlanan trampet
        i = int(tm * SR)
        s = snare(0.15 + 0.6 * tm / d)
        roll[i : i + len(s)] += s[: len(roll) - i]
        tm += 0.11 - 0.08 * tm / d
    return nz + tone + roll


def boom(v=1.0):
    d = 1.6
    f = glide(85, 32, d, 0.5)
    sub = np.sin(2 * np.pi * phase(f)) * expd(d, 2.2)
    out = np.tanh(sub * 1.5)
    k = kick(1.0)
    out[: len(k)] += k
    c = crash(0.7)
    out[: len(c)] += c[: len(out)]
    return out * v


def bloop(f0=380, f1=1300, d=0.09, v=0.5):
    f = glide(f0, f1, d, 0.6)
    x = np.sin(2 * np.pi * phase(f)) * adsr(len(f), 0.002, 0.05, 0.5, 0.03)
    return x * v


def boing(d=0.45, v=0.4):
    t = tt(d)
    f = 220 * (1 + 0.8 * np.exp(-t * 6) * np.sin(2 * np.pi * 14 * t)) * glide(1, 1.8, d)
    x = np.sin(2 * np.pi * phase(f)) * expd(d, 5)
    return x * v


def popper():
    pop = bp(noise(0.05), 300, 4000) * expd(0.05, 70) * 1.2
    pop = np.concatenate([pop, np.zeros(int(0.9 * SR))])
    pop[: int(0.08 * SR)] += kick(0.6)[: int(0.08 * SR)]
    for _ in range(26):  # ışıltı
        j = int(rng.uniform(0.04, 0.7) * SR)
        f = rng.uniform(3000, 9000)
        s = np.sin(2 * np.pi * f * tt(0.06)) * expd(0.06, 70) * rng.uniform(0.05, 0.14)
        pop[j : j + len(s)] += s[: len(pop) - j]
    shimmer = hp(noise(0.95), 6000) * expd(0.95, 4) * 0.1
    pop[: len(shimmer)] += shimmer
    return pop


def ui_tap(v=0.6):
    x = bp(noise(0.012), 1800, 6000) * expd(0.012, 380) * 1.2
    x = np.concatenate([x, np.zeros(int(0.03 * SR))])
    tone = np.sin(2 * np.pi * 1750 * tt(0.03)) * expd(0.03, 140) * 0.35
    x[: len(tone)] += tone
    return x * v


def key_click(v=0.5):
    x = bp(noise(0.02), 900, 4000) * expd(0.02, 250)
    x += np.sin(2 * np.pi * 420 * tt(0.02)) * expd(0.02, 200) * 0.4
    return x * v


def tick(hi=True, v=0.35):
    x = bp(noise(0.015), 2600 if hi else 1700, 4200 if hi else 2800, 3) * expd(0.015, 400) * 3
    return x * v


def fm_bell(f, d=1.1, v=0.35, ratio=3.5):
    t = tt(d)
    idx = 3.0 * np.exp(-t * 6)
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * ratio * t)) * np.exp(-t * 3.2)
    return x * v


def ding_ding():
    a = fm_bell(1046.5, 0.8)
    b = fm_bell(1568, 1.2)
    out = np.zeros(int(1.4 * SR))
    out[: len(a)] += a
    j = int(0.11 * SR)
    out[j : j + len(b)] += b[: len(out) - j]
    return out


def stamp():
    """KA-ÇUNK: mekanik tık + ağır gövde + kâğıt şaplağı"""
    out = np.zeros(int(0.5 * SR))
    ka = bp(noise(0.02), 2500, 7000) * expd(0.02, 250) * 0.7
    out[: len(ka)] += ka
    j = int(0.045 * SR)
    body = np.sin(2 * np.pi * phase(glide(140, 55, 0.25))) * expd(0.25, 16) * 1.2
    slap = bp(noise(0.12), 300, 1800) * expd(0.12, 35) * 1.1
    out[j : j + len(body)] += body
    out[j : j + len(slap)] += slap
    rattle = bp(noise(0.15), 3000, 6000) * expd(0.15, 25) * 0.15
    out[j + 400 : j + 400 + len(rattle)] += rattle
    return np.tanh(out * 1.4)


def slot_roll(d=0.9):
    out = np.zeros(int(d * SR) + SR)
    tm = 0.0
    k = 0
    while tm < d:
        s = tick(k % 2 == 0, 0.5)
        tone = np.sin(2 * np.pi * (900 + 30 * k) * tt(0.025)) * expd(0.025, 120) * 0.12
        i = int(tm * SR)
        out[i : i + len(s)] += s
        out[i : i + len(tone)] += tone
        tm += 0.035 + 0.11 * (tm / d) ** 2  # yavaşlayarak durur
        k += 1
    return out


def voice(f0s, vowels, d, kind='saw', breath=0.15, vib=0.03, v=0.5):
    """Basit formant sesi. f0s: (başlangıç, tepe, bitiş) perde; vowels: [(F1,F2)...] zaman boyunca."""
    t = tt(d)
    k = t / d
    f0 = np.interp(k, np.linspace(0, 1, len(f0s)), f0s) * (1 + vib * np.sin(2 * np.pi * 7 * t))
    src = wave_(phase(f0), kind) + noise(d) * breath
    F1 = np.interp(k, np.linspace(0, 1, len(vowels)), [a for a, _ in vowels])
    F2 = np.interp(k, np.linspace(0, 1, len(vowels)), [b for _, b in vowels])
    x = sweep_bp(src, F1, q=3.0) * 1.0 + sweep_bp(src, F2, q=4.0) * 0.7
    return x * adsr(len(x), 0.03, 0.1, 0.9, 0.08) * v * 2.5


def meow(scale=1.0, d=0.5, v=0.55):
    return voice([620 * scale, 900 * scale, 560 * scale], [(400, 2600), (900, 1500), (700, 1100), (380, 850)], d, v=v)


def mrrp():
    d = 0.24
    x = voice([500, 760, 700], [(450, 1800), (750, 1300)], d, v=0.5)
    return x * (0.55 + 0.45 * np.sin(2 * np.pi * 32 * tt(d)))


def hoot():
    out = np.zeros(int(0.75 * SR))
    for off, d, f in [(0, 0.16, 470), (0.26, 0.4, 440)]:
        t = tt(d)
        x = np.sin(2 * np.pi * phase(glide(f, f * 0.93, d))) + lp(noise(d), 900) * 0.25
        x *= np.sin(np.pi * t / d) ** 1.3
        i = int(off * SR)
        out[i : i + len(x)] += x * 0.55
    return out


def chitter():
    out = np.zeros(int(0.45 * SR))
    for k in range(7):
        d = 0.035
        f = glide(2600 + 120 * k, 3600, d)
        x = wave_(phase(f), 'tri') * np.sin(np.pi * tt(d) / d)
        i = int(k * 0.055 * SR)
        out[i : i + len(x)] += x * 0.4
    return out


def sniff():
    out = np.zeros(int(0.55 * SR))
    for k in range(3):
        d = 0.08
        x = bp(noise(d), 1500, 4500) * np.sin(np.pi * tt(d) / d) ** 2 * 1.4
        out[int(k * 0.11 * SR) : int(k * 0.11 * SR) + len(x)] += x
    sq = voice([900, 1100, 950], [(500, 2200), (450, 2000)], 0.14, kind='tri', v=0.35)
    out[int(0.36 * SR) : int(0.36 * SR) + len(sq)] += sq
    return out


def woof():
    out = np.zeros(int(0.5 * SR))
    for off, sc in [(0, 1.0), (0.2, 1.15)]:
        x = voice([260 * sc, 300 * sc, 150 * sc], [(500, 1100), (650, 1200), (400, 800)], 0.15, breath=0.4, vib=0.0, v=0.6)
        x = np.tanh(x * 2)
        i = int(off * SR)
        out[i : i + len(x)] += x
    return out


def fanfare(t0):
    for i, (m, d) in enumerate([(67, 0.12), (67, 0.12), (67, 0.12), (72, 0.6)]):
        st = t0 + [0, 0.13, 0.26, 0.39][i]
        for interval in (0, 4, 7):
            put(SFX, pluck(m + interval, d, 'square', 0.35, cut=4000, v=0.09, vib=0.01 if i == 3 else 0), st)



# ───────── hikâye efektleri ─────────
def notif_ding():
    """telefon bildirimi: kısa üçlü tını"""
    out = np.zeros(int(0.6 * SR))
    for i, f in enumerate([1318.5, 1760, 2093]):
        b = fm_bell(f, 0.35, 0.22, ratio=2.0)
        j = int(i * 0.07 * SR)
        out[j : j + len(b)] += b[: len(out) - j]
    return out


def crunch():
    d = 0.16
    x = bp(noise(d), 1500, 7000) * 1.6
    cr = np.zeros(int(d * SR))
    idx = rng.choice(len(cr), 70, replace=False)
    cr[idx] = rng.uniform(0.3, 1, 70)
    cr = np.convolve(cr, np.exp(-np.arange(60) / 8), 'same')
    return x * (0.2 + cr) * expd(d, 14) * 0.9


def sting():
    """dramatik "dan dan daaan"""
    out = np.zeros(int(1.6 * SR))
    for off, m, d in [(0, 43, 0.18), (0.22, 41, 0.18), (0.44, 40, 1.0)]:
        t = tt(d)
        x = sum(wave_(phase(np.full(len(t), freq(m + iv) * det)), 'saw') for iv in (0, 12) for det in (0.995, 1.005))
        x = sweep_lp(x, 600 + 1600 * np.exp(-t * 3)) * adsr(len(t), 0.01, 0.1, 0.8, 0.2 if d > 0.5 else 0.05) * 0.35
        i = int(off * SR)
        out[i : i + len(x)] += x
    k = kick(1.0)
    out[: len(k)] += k
    j = int(0.44 * SR)
    out[j : j + len(k)] += k
    return np.tanh(out * 1.2)


def alarm(d=0.7):
    t = tt(d)
    f = np.where((t * 8) % 1 < 0.5, 1100, 820)
    x = wave_(phase(f), 'square', 0.5) * 0.3
    return lp(x, 4000) * adsr(len(x), 0.005, 0.05, 0.9, 0.05)


def pew():
    d = 0.22
    x = wave_(phase(glide(2400, 180, d, 0.5)), 'square', 0.3)
    return lp(x, 5000) * expd(d, 9) * 0.4


def spy_riff(t0, bus):
    """dedektif girişi: alçak, dolanan bas"""
    for i, (off, m) in enumerate([(0, 40), (0.15, 43), (0.3, 45), (0.45, 46), (0.6, 45), (0.75, 43)]):
        put(bus, pluck(m, 0.16, 'saw', cut=1400, v=0.22), t0 + off)


def whistle(t0, bus, notes):
    """ıslık: titreşimli saf ton ezgisi"""
    for off, m, d in notes:
        t = tt(d)
        f = freq(m) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t)) * glide(0.97, 1.0, d, 0.2)
        x = np.sin(2 * np.pi * phase(f)) + lp(noise(d), 3000) * 0.05
        put(bus, x * adsr(len(x), 0.03, 0.05, 0.85, 0.06) * 0.22, t0 + off)


def crickets(d):
    out = np.zeros(int(d * SR))
    tm = 0.0
    while tm < d - 0.2:
        for k in range(3):
            c = np.sin(2 * np.pi * 4600 * tt(0.025)) * np.sin(np.pi * np.linspace(0, 1, int(0.025 * SR))) * 0.06
            i = int((tm + k * 0.04) * SR)
            out[i : i + len(c)] += c[: len(out) - i]
        tm += 0.5
    return out


def wind(d):
    t = tt(d)
    return sweep_bp(noise(d), 500 + 300 * np.sin(2 * np.pi * 0.8 * t), q=3) * np.sin(np.pi * t / d) * 0.5


def growl_meow():
    x = voice([520, 640, 420], [(500, 2000), (850, 1300), (600, 900)], 0.45, v=0.6)
    return x * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * tt(0.45)))


def clink():
    b = fm_bell(3135, 0.35, 0.18, ratio=2.7)
    n = bp(noise(0.05), 3000, 9000) * expd(0.05, 60) * 0.2
    b[: len(n)] += n
    return b


def snore(d=0.6):
    t = tt(d)
    x = lp(noise(d), 500) * 3 * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / d) ** 2
    return x * 0.35


# ═════════ SAHNE SESLERİ ═════════
# Her fonksiyon sahnenin başladığı an (t0) ve atlanan süreyle (skip) çağrılır;
# içerdeki zamanlar reel.js'teki sahne içi zamanlarla (lt) aynıdır.
def at(t0, skip):
    return lambda rel: t0 + rel - skip


def groove(length, transpose=0):
    """Ayın 1'i: neşeli funk zemini"""
    buf = np.zeros((int(length * SR) + SR, 2))
    roots = [36, 36, 41]  # C C F (yarım ölçüler)
    for b in range(int(length / BEAT) + 1):
        tb = b * BEAT
        if tb >= length:
            break
        put(buf, kick(0.9), tb)
        if b % 2 == 1:
            put(buf, clap(0.8), tb)
        put(buf, hat(0.25), tb + 0.25)
        root = roots[min(b // 2, 2)] + transpose
        for off, oc in [(0, 0), (0.125, 12), (0.25, 0), (0.375, 12)]:
            put(buf, bass(root + oc, 0.11, 0.42), tb + off)
        for m in [root + 24 + x for x in (4, 7, 10, 14)]:  # vuruş arası akor
            put(buf, pluck(m, 0.12, 'square', 0.3, cut=5000, v=0.05), tb + 0.25, pan=0.3)
    return buf[: int(length * SR)]


def cue_hook(t0, skip=0, o=None):
    T = at(t0, skip)
    g1 = groove(1.5)
    put(MUS, g1, T(0.0))
    # Ayın 15'i: aynı zemin, boğuk ve yavaşlayan ("parti bitiyor")
    g2 = groove(1.0, transpose=-1)
    g2m = np.stack([lp(g2[:, c], 650, 3) for c in range(2)], 1)
    wob = 1 + 0.012 * np.sin(2 * np.pi * 2.5 * np.arange(len(g2m)) / SR)
    spd = np.linspace(1.0, 0.94, len(g2m)) * wob
    put(MUS, np.stack([varispeed(g2m[:, c], spd) for c in range(2)], 1) * 1.3, T(1.5))
    put(AMB, hp(noise(1.0), 3000) * 0.025 * (rng.random(int(SR)) > 0.995) * 10, T(1.5))  # plak cızırtısı
    put(SFX, cash_register(), T(0.0), 0.95, pan=-0.1)
    put(SFX, popper(), T(0.05), 0.5, pan=0.4)
    for k in range(5):  # para hışırtısı
        put(SFX, bp(noise(0.12), 2500, 8000) * expd(0.12, 25) * 0.25, T(0.3 + k * 0.23), pan=rng.uniform(-0.8, 0.8))
    put(SFX, meow(1.15, 0.38), T(0.85), 0.6, pan=0.1)
    put(SFX, paper_tear(), T(1.42), 1.0, pan=-0.2)
    put(SFX, stereo_move(whoosh(0.35, 400, 4000), 0.4, -0.8), T(1.45), 0.6)
    put(SFX, gulp(), T(1.62), 0.9)
    for i, tc in enumerate([1.7, 1.9, 2.1, 2.3]):  # paralar uçup gidiyor
        put(SFX, pling(1568 / (1.12 ** i), 0.32), T(tc), pan=-0.5 if i < 2 else 0.5)
        put(SFX, stereo_move(whoosh(0.25, 800, 5000), 0, -0.9 if i < 2 else 0.9), T(tc + 0.05), 0.35)
    put(SFX, paper_tear(0.3), T(2.42), 1.0, pan=-0.2)
    put(SFX, stereo_move(whoosh(0.35, 400, 4000), 0.4, -0.8), T(2.45), 0.6)
    # Ayın 30'u: gök gürültüsü, yağmur, trombon; 3,45'te bant durması
    bed = np.zeros((int(1.2 * SR), 2))
    put(bed, thunder(), 0.0, 0.9)
    put(bed, np.stack([rain(1.2), rain(1.2)], 1), 0.0, 1.0)
    put(bed, sad_trombone(), 0.08, 0.95)
    put(bed, creak(), 0.27, 0.8, pan=0.3)
    put(bed, stereo_move(flutter(0.85), 0.3, -0.3), 0.33, 0.9)
    cut = int(0.95 * SR)
    tail = np.stack([varispeed(bed[cut:, c], np.linspace(1, 0.05, int(0.16 * SR))) for c in range(2)], 1)
    tail *= np.linspace(1, 0, len(tail))[:, None]
    put(SFX, np.concatenate([bed[:cut], tail]), T(2.5))
    # plak cızırtısı: ilk zemini ileri-geri sür
    src = g1[:, 0] + g1[:, 1]
    d_sc = 0.32
    ts = tt(d_sc)
    pos = int(0.4 * SR) + (np.sin(2 * np.pi * ts / d_sc * 2 - np.pi / 2) + 1) * 0.045 * SR
    scr = np.interp(pos, np.arange(len(src)), src)
    scr = hp(scr, 300) * 1.4 + sweep_bp(noise(d_sc), 1500 + 1200 * np.abs(np.gradient(pos)), q=2) * 0.6
    put(SFX, scr * np.sin(np.pi * ts / d_sc) ** 0.3, T(3.46), 0.9)
    # "Tanıdık geldi mi?" çarpmaları + gerilim yükselişi
    for i, tw in enumerate([3.58, 3.80, 4.02]):
        put(SFX, slam_hit(1 + i * 0.25), T(tw), 0.85)
    put(SFX, riser(0.48), T(4.02), 0.8)


def cue_brand(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, popper(), T(0.12), 0.6, pan=-0.3)
    put(SFX, bloop(400, 1500, 0.1, 0.5), T(0.16))
    put(SFX, popper(), T(0.36), 0.55, pan=0.35)
    for tw, f1 in [(0.55, 3000), (0.85, 4500), (1.22, 3000)]:
        put(SFX, stereo_move(whoosh(0.3, 300, f1), -0.3, 0.3), T(tw - 0.12), 0.45)
    put(SFX, meow(1.0, 0.5), T(0.95), 0.75, pan=0.1)
    put(SFX, boing(0.4, 0.25), T(1.75), pan=0.1)


def cue_quickAdd(t0, skip=0, o=None):
    T = at(t0, skip)
    if not (o or {}).get('poster'):
        put(SFX, stereo_move(whoosh(0.45, 150, 1800), 0, 0), T(0.3), 0.45)
        put(SFX, bloop(300, 900, 0.1, 0.35), T(0.9), pan=-0.6)  # maskot balonu
    put(SFX, ui_tap(), T(1.0))
    put(SFX, key_click(0.7), T(1.6), pan=-0.1)
    put(SFX, key_click(0.7), T(1.7), pan=0.1)
    for k, tk in enumerate(np.arange(1.0, 3.45, 0.25)):  # kronometre
        put(SFX, tick(k % 2 == 0, 0.28), T(tk), pan=0.55)
    put(SFX, ui_tap(), T(2.5), pan=0.25)
    put(SFX, bloop(700, 1400, 0.06, 0.25), T(2.53), pan=0.25)
    put(SFX, ui_tap(0.7), T(3.3))
    put(SFX, ding_ding(), T(3.45), 0.75)
    put(SFX, popper(), T(3.47), 0.6)
    put(SFX, mrrp(), T(3.65), 0.8, pan=-0.5)


def cue_daily(t0, skip=0, o=None):
    T = at(t0, skip)
    if not (o or {}).get('poster'):
        put(SFX, stereo_move(whoosh(0.45, 150, 1800), 0.4, 0.4), T(0.4), 0.45)
    for i in range(4):
        put(SFX, stereo_move(whoosh(0.2, 600, 4000), -0.9, -0.3), T(0.85 + 0.28 * i), 0.35)
        if i:
            put(SFX, bloop(900 / (1.1 ** i), 500 / (1.1 ** i), 0.09, 0.35), T(0.92 + 0.28 * i), pan=-0.5)
    put(SFX, bloop(1100, 1500, 0.07, 0.35), T(0.92), pan=-0.5)  # ilk satır (artı)
    put(SFX, slam_hit(0.8), T(2.15), 0.55)
    put(SFX, slot_roll(0.85), T(2.2), 0.7)
    put(SFX, cash_register(), T(3.05), 0.7)
    put(SFX, meow(1.1, 0.35), T(2.45), 0.45, pan=0.6)


def cue_bills(t0, skip=0, o=None):
    T = at(t0, skip)
    for tc, pn in [(0.9, -0.7), (1.35, 0.7), (1.8, -0.7)]:
        put(SFX, stereo_move(whoosh(0.3, 500, 3500), pn * 1.2, pn * 0.4), T(tc - 0.05), 0.5)
    for ts_ in [1.45, 1.9, 2.35]:
        put(SFX, stamp(), T(ts_), 0.95)
    put(SFX, boing(0.45, 0.3), T(1.4), pan=0.5)
    put(SFX, fm_bell(1318.5, 1.0, 0.25), T(2.7), pan=0.2)


def cue_savings(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, stereo_move(whoosh(0.5, 120, 1500), -0.5, -0.5), T(0.5), 0.4)
    put(SFX, stereo_move(whoosh(0.5, 120, 1500), 0.5, 0.5), T(0.8), 0.4)
    put(SFX, bloop(500, 1200, 0.08, 0.4), T(1.1))
    for k, tc in enumerate(np.arange(1.2, 2.2, 0.083)):  # biriken paralar
        put(SFX, pling(1046.5 * 2 ** (k / 12), 0.13, 0.25), T(tc), pan=0.3 * np.sin(k))
    put(SFX, bloop(400, 1000, 0.08, 0.35), T(1.7))
    t_b = tt(0.9)
    sw = np.sin(2 * np.pi * phase(glide(300, 1200, 0.9, 0.7))) * (0.6 + 0.4 * np.sin(2 * np.pi * 16 * t_b)) * np.sin(np.pi * t_b / 0.9) ** 0.5 * 0.12
    put(SFX, sw, T(1.9))
    put(SFX, fm_bell(2093, 1.0, 0.25), T(2.8))


def cue_mascots(t0, skip=0, o=None):
    T = at(t0, skip)
    voices = [(meow(1.0, 0.45), -0.6), (hoot(), 0.0), (chitter(), 0.6), (sniff(), -0.3), (woof(), 0.3)]
    for i, (vc, pn) in enumerate(voices):
        tc = 0.55 + 0.28 * i
        put(SFX, bloop(350 + 60 * i, 1100 + 120 * i, 0.08, 0.35), T(tc), pan=pn)
        put(SFX, vc, T(tc + 0.12), 0.75, pan=pn)


def cue_outro(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, popper(), T(0.12), 0.7, pan=-0.5)
    put(SFX, popper(), T(0.2), 0.7, pan=0.5)
    put(SFX, bloop(400, 1500, 0.1, 0.5), T(0.16))
    fanfare(T(0.35))
    put(SFX, stereo_move(whoosh(0.3, 300, 3000), -0.3, 0.3), T(0.8), 0.4)
    put(SFX, bloop(350, 1300, 0.12, 0.55), T(1.7))
    put(SFX, fm_bell(2637, 1.2, 0.2), T(1.75), pan=0.3)
    put(SFX, meow(1.2, 0.5), T(2.25), 0.8)


def cue_app(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    put(SFX, stereo_move(whoosh(0.45, 150, 1800), 0, 0), T(0.3), 0.45)
    for i, c in enumerate(o.get('chips', [])):
        fr = 1 if c.get('from', -300) > 0 else -1
        put(SFX, stereo_move(whoosh(0.22, 600, 4000), fr * 0.9, fr * 0.3), T(c['t'] - 0.05), 0.35)
        put(SFX, bloop(700 + 120 * i, 1300 + 150 * i, 0.07, 0.35), T(c['t'] + 0.05), pan=fr * 0.4)
    for tp in o.get('taps', []):
        put(SFX, ui_tap(), T(tp['t']))
    m = o.get('mascot')
    if m:
        mt = m.get('t', 1.4)
        put(SFX, boing(0.35, 0.22), T(mt), pan=0.5)
        voice_ = {'karamel': woof(), 'bilge': hoot()}.get(m.get('who'), meow(1.1, 0.4))
        put(SFX, voice_, T(mt + 0.45), 0.55, pan=0.5)


def cue_bursStory(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, snore(0.5), T(0.0), 0.8)
    put(SFX, stereo_move(whoosh(0.3, 300, 2500), 0, 0), T(0.25), 0.35)
    put(SFX, notif_ding(), T(0.32), 0.85)
    put(SFX, boing(0.35, 0.35), T(0.55))
    put(SFX, meow(1.35, 0.3), T(0.62), 0.6)
    put(SFX, popper(), T(1.1), 0.55)
    for i, t in enumerate([1.5, 1.9, 2.3, 2.7]):
        put(SFX, cash_register(), T(t), 0.6, pan=-0.4 if i % 2 == 0 else 0.4)
        put(SFX, stereo_move(whoosh(0.22, 600, 4000), -0.9 if i % 2 == 0 else 0.9, 0), T(t - 0.05), 0.3)
    put(SFX, sad_trombone(), T(3.38), 0.9)
    put(SFX, np.stack([rain(1.7), rain(1.7)], 1), T(3.3), 0.6)


def cue_tostStory(t0, skip=0, o=None):
    T = at(t0, skip)
    for i, t in enumerate([0.4, 0.8, 1.2]):
        put(SFX, stereo_move(whoosh(0.16, 900, 5000), 0.6 if i % 2 else -0.6, 0), T(t), 0.3)
    put(SFX, fm_bell(1568, 0.6, 0.25), T(1.6))
    put(SFX, stereo_move(whoosh(0.3, 300, 2500), 0.3, -0.6), T(1.62), 0.4)
    for t in [1.95, 2.15, 2.35]:
        put(SFX, crunch(), T(t), 0.9, pan=-0.4)
    put(SFX, voice([480, 520, 470], [(400, 900), (420, 850)], 0.35, kind='tri', v=0.4), T(2.42), 0.6, pan=-0.4)  # "mmm"
    put(SFX, stereo_move(whoosh(0.4, 200, 3000), -0.5, 0.5), T(2.55), 0.5)
    put(SFX, slot_roll(0.7), T(2.8), 0.55)
    put(SFX, sting(), T(4.0), 0.9)


def cue_subsStory(t0, skip=0, o=None):
    T = at(t0, skip)
    for i, t in enumerate([0.15, 0.35, 0.55]):
        put(SFX, bloop(500 + 150 * i, 1400 + 200 * i, 0.08, 0.4), T(t), pan=(i - 1) * 0.6)
    put(SFX, alarm(0.6), T(1.4), 0.7)
    put(SFX, slam_hit(0.9), T(1.4), 0.6)
    put(SFX, stereo_move(whoosh(0.4, 200, 2000), 0.9, 0.4), T(1.85), 0.45)
    spy_riff(T(1.9), SFX)
    for t in [2.4, 2.8, 3.2]:
        put(SFX, pew(), T(t - 0.1), 0.8, pan=0.5)
        put(SFX, stamp(), T(t), 0.8)
    put(SFX, ding_ding(), T(3.8), 0.7)
    put(SFX, cash_register(), T(3.85), 0.5)
    put(SFX, popper(), T(3.9), 0.5)


def cue_debtStory(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, woof(), T(0.25), 0.6, pan=-0.5)
    put(SFX, meow(1.1, 0.4), T(1.2), 0.65, pan=0.5)
    for i in range(3):
        put(SFX, pling(1568 * 1.06 ** i, 0.25, 0.35), T(1.4 + i * 0.15), pan=0.4 - i * 0.4)
    put(SFX, woof(), T(1.75), 0.5, pan=-0.5)
    for t in [2.1, 2.55, 3.0, 3.45]:
        put(SFX, paper_tear(0.22), T(t), 0.6)
    whistle(T(2.2), SFX, [(0, 79, 0.2), (0.22, 84, 0.2), (0.44, 81, 0.35), (0.85, 79, 0.2), (1.07, 76, 0.2), (1.29, 77, 0.45)])
    put(SFX, crickets(1.6), T(2.4), 0.8)
    put(SFX, np.stack([wind(1.0), wind(1.0)], 1), T(3.4), 0.5)
    put(SFX, growl_meow(), T(4.05), 0.7, pan=0.5)
    put(SFX, voice([300, 380, 260], [(500, 1100), (650, 1200)], 0.3, breath=0.3, v=0.55), T(4.6), 0.7, pan=-0.5)  # "hm?"
    put(SFX, boing(0.4, 0.25), T(4.75), pan=-0.5)


def cue_examStory(t0, skip=0, o=None):
    T = at(t0, skip)
    for k, tk in enumerate(np.arange(0.3, 2.95, 0.25)):
        put(SFX, tick(k % 2 == 0, 0.3), T(tk), pan=0.4)
    for i in range(5):
        put(SFX, clink(), T(0.5 + i * 0.45), 0.6, pan=-0.5 if i % 2 == 0 else 0.5)
    put(SFX, snore(0.7), T(2.2), 0.6)
    put(SFX, notif_ding(), T(3.0), 0.85)
    put(SFX, boing(0.35, 0.35), T(3.05))
    put(SFX, growl_meow(), T(3.55), 0.8)
    put(SFX, stereo_move(whoosh(0.35, 3000, 300), 0, 0), T(3.85), 0.5)
    put(SFX, bloop(900, 300, 0.15, 0.4), T(4.3))




# ───────── organik sahneler (native.js) ─────────
def cue_pov(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    if o.get('rise'):
        put(SFX, stereo_move(whoosh(0.4, 150, 1800), 0, 0), T(0.0), 0.4)
    for i, st in enumerate(o.get('steps', [])):
        if i and st.get('t', 0) >= 0:
            put(SFX, stereo_move(whoosh(0.28, 500, 4000), 0.8, -0.8), T(st['t'] - 0.03), 0.45)
        for j, (ts, _) in enumerate(st.get('seq', [])):
            if j == 1:  # tutar yazılıyor
                put(SFX, key_click(0.7), T(ts - 0.12), pan=-0.1)
                put(SFX, key_click(0.7), T(ts - 0.04), pan=0.1)
    for tp in o.get('taps', []):
        put(SFX, ui_tap(), T(tp['t']))
    if o.get('stopwatch'):
        a, b = o['stopwatch'][0], o['stopwatch'][1]
        for k, tk in enumerate(np.arange(a, b, 0.25)):
            put(SFX, tick(k % 2 == 0, 0.26), T(tk), pan=0.5)
        put(SFX, ding_ding(), T(b), 0.7)
        put(SFX, popper(), T(b + 0.02), 0.45)
    for i, c in enumerate(o.get('chips', [])):
        put(SFX, bloop(700 + 100 * i, 1400, 0.07, 0.35), T(c['t'] + 0.05), pan=-0.4)
    m = o.get('mascot')
    if m:
        if m.get('enter') is not None:
            put(SFX, boing(0.35, 0.22), T(m['enter']), pan=0.5)
        if m.get('cheer') is not None:
            put(SFX, meow(1.15, 0.35), T(m['cheer'] + 0.1), 0.5, pan=-0.5 if m.get('x', 230) < 540 else 0.5)
    c = o.get('confetti')
    if c and c['t'] >= 0:
        put(SFX, popper(), T(c['t']), 0.5)


def cue_chat(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    for t, who, _ in o.get('messages', []):
        if t < 0:
            continue
        if who == 'me':
            put(SFX, bloop(900, 1500, 0.06, 0.38), T(t), pan=0.4)
        else:
            put(SFX, bloop(520, 820, 0.07, 0.34), T(t), pan=-0.3)
    for h in o.get('hits', []):  # büyük cevap mesajı
        put(SFX, slam_hit(1.0), T(h), 0.5)
        put(SFX, ding_ding(), T(h + 0.05), 0.7)
    if o.get('typing'):
        a, b = o['typing'][0], o['typing'][1]
        for tk in np.arange(a + 0.05, b - 0.05, 0.11):
            put(SFX, key_click(0.35), T(tk), pan=0.3)


def cue_talk(t0, skip=0, o=None):
    T = at(t0, skip)
    for a, b in (o or {}).get('shake', []):
        put(SFX, stereo_move(whoosh(0.18, 800, 3000), -0.5, 0.5), T(a), 0.3)


def cue_lineup(t0, skip=0, o=None):
    T = at(t0, skip)
    voices = [(hoot(), -0.7), (chitter(), -0.4), (meow(1.0, 0.4), -0.1), (squeak(), 0.1), (sniff(), 0.4), (woof(), 0.7)]
    for i, (vc, pn) in enumerate(voices):
        tc = 0.1 + i * 0.14
        put(SFX, bloop(350 + 60 * i, 1100 + 120 * i, 0.08, 0.3), T(tc), pan=pn)
        put(SFX, vc, T(tc + 0.15), 0.55, pan=pn)


def cue_end(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, fm_bell(1568, 1.0, 0.22), T(0.5), pan=0.2)
    put(SFX, meow(1.15, 0.45), T(0.25), 0.6)
    if (o or {}).get('friend') == 'karamel':
        put(SFX, voice([300, 340, 280], [(500, 1100), (600, 1150)], 0.25, breath=0.3, v=0.45), T(0.6), 0.5, pan=-0.5)


# Fıstık'ın "konuşması": altyazıdaki her sözcük çıkarken ünlülerine göre minik heceler
VOWELS = {'a': (800, 1250), 'e': (520, 1900), 'ı': (420, 1500), 'i': (320, 2300), 'o': (520, 900), 'ö': (460, 1550), 'u': (340, 850), 'ü': (330, 1750)}


def cap_step(a, b, n):
    return min(0.2, ((b - a) * 0.72) / n)


def babble(captions, base=640):
    for cap in captions:
        a, b, text = cap[0], cap[1], cap[2]
        words = text.split(' ')
        step = cap_step(a, b, len(words))
        for i, w in enumerate(words):
            vs = [c for c in w.lower() if c in VOWELS][:3] or ['a']
            for j, v in enumerate(vs):
                d = min(0.075, step / len(vs) * 0.9)
                f = base * rng.uniform(0.88, 1.22) * (1.08 if w.endswith('?') and j == len(vs) - 1 else 1)
                F1, F2 = VOWELS[v]
                x = voice([f, f * 1.08, f * 0.95], [(F1, F2), (F1, F2)], d, kind='square', breath=0.08, vib=0.0, v=0.32)
                put(SFX, x, a + i * step + j * d, 1.0, pan=0.0)


def cue_boxes(boxes):
    for bx in boxes:
        quiet = len(bx) > 4 and isinstance(bx[4], dict) and bx[4].get('quiet')  # sahnenin kendi geçiş sesi varsa
        if bx[0] > 0 and not quiet:
            put(SFX, bloop(620, 980, 0.05, 0.22), bx[0])

# ───────── yaratıcı hook sesleri ─────────
def squeak():
    """tavşan: iki minik cıyak"""
    out = np.zeros(int(0.35 * SR))
    for off, f0 in ((0, 1500), (0.13, 1750)):
        x = np.sin(2 * np.pi * phase(glide(f0, f0 * 1.35, 0.08))) * np.sin(np.pi * np.linspace(0, 1, int(0.08 * SR))) * 0.35
        i = int(off * SR)
        out[i : i + len(x)] += x
    return out


def scare_sting():
    """korku filmi ani vuruşu: uyumsuz yaylı küme + gürültü + alt vuruş"""
    d = 1.4
    t = tt(d)
    x = sum(wave_(phase(np.full(len(t), f)), 'saw') for f in (311, 330, 349, 466, 494, 523, 698, 740))
    x = sweep_lp(x, 6000 * np.exp(-t * 2) + 600) * np.exp(-t * 2.2) * 0.16
    x += bp(noise(d), 800, 7000) * np.exp(-t * 6) * 0.7
    k = kick(1.0)
    x[: len(k)] += k * 1.2
    return np.tanh(x * 1.3)


def inhale(d=0.3):
    t = tt(d)
    return sweep_bp(noise(d), 600 + 2500 * (t / d), q=2) * (t / d) ** 2 * 0.6


def woodblock(hi=True):
    f = 1250 if hi else 900
    return (np.sin(2 * np.pi * f * tt(0.06)) + 0.4 * np.sin(2 * np.pi * f * 2.7 * tt(0.06))) * expd(0.06, 60) * 0.45


def drumroll(d):
    out = np.zeros(int(d * SR) + SR)
    tm = 0.0
    while tm < d:
        s_ = lp(snare(0.12 + 0.5 * tm / d), 6000)[: int(0.08 * SR)]
        i = int(tm * SR)
        out[i : i + len(s_)] += s_
        tm += 0.045
    return out[: int(d * SR)]


def applause(d=1.6):
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 140)):
        c = bp(noise(0.03), 900, 5000) * expd(0.03, 120) * rng.uniform(0.1, 0.35)
        i = rng.integers(0, len(out) - len(c))
        out[i : i + len(c)] += c
    env = np.minimum(1, np.linspace(0, 6, len(out))) * np.linspace(1, 0.2, len(out))
    return out * env


def slide_whistle(f0=1700, f1=260, d=0.6):
    x = np.sin(2 * np.pi * phase(glide(f0, f1, d, 0.7)) + 0.3 * np.sin(2 * np.pi * 6 * tt(d)))
    return x * adsr(int(d * SR), 0.02, 0.1, 0.8, 0.1) * 0.25


def cue_dread(t0, skip=0, o=None):
    T = at(t0, skip)
    S = (o or {}).get('scare', 3.3)
    for t in (1.0, 2.0):
        put(SFX, np.sin(2 * np.pi * phase(glide(90, 38, 0.6))) * expd(0.6, 4) * 0.9, T(t))
    put(SFX, inhale(0.32), T(S - 0.33), 0.8)
    put(SFX, scare_sting(), T(S), 0.95)
    put(SFX, voice([900, 1250, 600], [(800, 1300), (700, 1200), (500, 1000)], 0.6, breath=0.25, v=0.6), T(S + 0.05), 0.55)  # "aaaa!"
    put(SFX, slide_whistle(900, 200, 0.7), T(S + 0.55), 0.6)


def cue_coffeeQuiz(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    R_ = o.get('reveal', 3.0)
    for k, tk in enumerate(np.arange(0.0, R_ - 0.9, 0.5)):
        put(SFX, woodblock(k % 2 == 0), T(tk), pan=0.4)
    put(SFX, drumroll(1.0), T(R_ - 1.0), 0.7)
    put(SFX, crash(0.8), T(R_))
    put(SFX, popper(), T(R_ + 0.02), 0.6)
    put(SFX, slot_roll(0.75), T(R_ + 0.02), 0.5)
    put(SFX, ding_ding(), T(R_ + 0.8), 0.7)
    put(SFX, applause(1.8), T(R_ + 0.1), 0.8)
    put(SFX, slide_whistle(), T(R_ + 0.45), 0.9)
    put(SFX, kick(0.8), T(R_ + 1.0), 0.6)  # yere düşüş
    put(SFX, boing(0.4, 0.3), T(o.get('up', 5.2)), pan=0.5)
    put(SFX, meow(1.15, 0.4), T(o.get('up', 5.2) + 0.2), 0.6, pan=0.5)


def mascot_voice(k):
    return {'fistik': meow(1.0, 0.4), 'bilge': hoot(), 'ceviz': chitter(), 'diken': sniff(), 'karamel': woof(), 'pamuk': squeak()}[k]


def cue_persona(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    C0, D = o.get('c0', 1.8), o.get('d', 1.55)
    for i in range(6):
        put(SFX, bloop(500 + 40 * i, 900 + 60 * i, 0.06, 0.18), T(0.05 + i * 0.05), pan=(i % 3 - 1) * 0.6)
    for i, k in enumerate(['fistik', 'bilge', 'ceviz', 'diken', 'karamel', 'pamuk']):
        tc = C0 + i * D
        put(SFX, stereo_move(whoosh(0.25, 500, 4000), 0.8, -0.3), T(tc - 0.04), 0.4)
        put(SFX, fm_bell(1046.5 * 2 ** (i / 12 * 2), 0.6, 0.18), T(tc + 0.18))
        put(SFX, mascot_voice(k), T(tc + 0.35), 0.7)

# ───────── bilgi reelsleri ─────────
def cue_cards(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    RS, RG, CD = o.get('rowStart', 0.9), o.get('rowGap', 0.45), o.get('countDur', 0.7)
    for i, it in enumerate(o.get('items', [])):
        t = it['t']
        put(SFX, stereo_move(whoosh(0.3, 400, 3500), 0.9, -0.2), T(t - 0.02), 0.45)
        put(SFX, bloop(500, 900, 0.06, 0.2), T(t + 0.25))
        rows = it.get('ex', [])
        for j in range(len(rows)):
            put(SFX, tick(True, 0.25), T(t + RS + j * RG))
        if it.get('big'):
            a = t + RS + len(rows) * RG
            if it.get('bigTo') is not None:
                put(SFX, slot_roll(CD * 0.85), T(a), 0.45)
            put(SFX, fm_bell(1318.5 * 2 ** (i / 12 * 2), 0.8, 0.22), T(a + CD))
            if o.get('fast'):
                put(SFX, slam_hit(1.2), T(a + CD), 0.45)
            if o.get('decor'):  # kıvılcımlar
                for j in range(4):
                    put(SFX, pling(2093 * 2 ** (j / 12 * 3), 0.1, 0.12), T(a + CD + 0.04 + j * 0.05), pan=(j - 1.5) * 0.4)
        m = it.get('mascot')
        if m and o.get('decor') and m.get('say'):  # tepki balonu
            sa = m.get('sayAt', (t + RS + len(rows) * RG + CD + 0.1) if it.get('big') else (t + RS + len(rows) * RG + 0.2))
            if 'sayAt' in m:
                sa = t + m['sayAt']
            put(SFX, bloop(700, 1300, 0.06, 0.25), T(sa), pan=0.3)
        if m:
            put(SFX, boing(0.3, 0.18), T(t + 0.35), pan=0.5)
            put(SFX, mascot_voice(m.get('who', 'fistik')), T(t + 0.5), 0.45, pan=0.5)


def cue_cartHook(t0, skip=0, o=None):
    T = at(t0, skip)
    st = (o or {}).get('stop')
    if st is not None:  # pati yaklaşır → plak cızırtısı + "DUR!" damgası
        put(SFX, stereo_move(whoosh(st, 300, 1500), 0.5, 0), T(0.0), 0.3)
        d_sc = 0.25
        put(SFX, sweep_bp(noise(d_sc), np.linspace(2500, 600, int(d_sc * SR)), q=2) * 1.6, T(st - 0.1), 0.7)
        put(SFX, stamp(), T(st), 1.0)
        put(SFX, slam_hit(0.7), T(st), 0.7)
        put(SFX, meow(1.3, 0.3), T(st + 0.15), 0.6)
        return
    for k in range(4):  # tereddüt: düğmeye uzanıp geri çekilme
        put(SFX, ui_tap(0.35), T(0.15 + k * 1.96), pan=0.2)
    put(SFX, gulp(), T(1.1), 0.6)


def cue_drainHook(t0, skip=0, o=None):
    T = at(t0, skip)
    END = (o or {}).get('end', 1.5)
    for k, tc in enumerate(np.arange(0.15, END, 0.09)):  # paralar uçuşur, perde iner
        put(SFX, pling(2093 / (1.04 ** k), 0.12, 0.2), T(tc), pan=0.3 * np.sin(k))
    put(SFX, sad_trombone()[: int(0.9 * SR)], T(END), 0.7)
    put(SFX, slam_hit(0.8), T(END), 0.5)


def cue_pieHook(t0, skip=0, o=None):
    T = at(t0, skip)
    for i in range(3):
        put(SFX, bloop(500 + 200 * i, 1100 + 200 * i, 0.07, 0.3), T(0.1 + i * 0.18), pan=(i - 1) * 0.6)


def cue_mailHook(t0, skip=0, o=None):
    T = at(t0, skip)
    put(SFX, notif_ding(), T(0.05), 0.7)
    put(SFX, popper(), T(0.3), 0.4)

def cue_tagHook(t0, skip=0, o=None):
    T = at(t0, skip)
    fl = (o or {}).get('flip', 0.6)
    for k in range(3):  # gözler etiketler arasında gidip gelir
        put(SFX, ui_tap(0.3), T(0.05 + k * 0.18), pan=(-0.5 if k % 2 else 0.5))
    put(SFX, stamp(), T(fl), 0.9)
    put(SFX, slam_hit(0.8), T(fl), 0.6)
    put(SFX, fm_bell(1568, 0.8, 0.25), T(fl + 0.12))


def cue_percentHook(t0, skip=0, o=None):
    T = at(t0, skip)
    o = o or {}
    st = o.get('stop', 0.7)
    n = len(o.get('text', '%3×12=%36'))
    for k in range(n):  # tuşlara basılır
        put(SFX, tick(k % 2 == 0, 0.3), T(k * (st - 0.1) / n), pan=0.2)
    put(SFX, stamp(), T(st), 1.0)
    put(SFX, slam_hit(0.7), T(st), 0.7)

def buzzer(d=0.35):
    t = tt(d)
    x = np.sign(np.sin(2 * np.pi * 110 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * t)) * 0.5
    return lp(x, 1800) * adsr(len(t), 0.005, 0.05, 0.8, 0.08) * 0.35


def cue_quiz(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    OPT, CD0, STEP = o.get('optAt', 0.3), o.get('countAt', 0.9), o.get('step', 0.6)
    REV = CD0 + 3 * STEP
    for i, it in enumerate(o.get('items', [])):
        t = it['t']
        put(SFX, stereo_move(whoosh(0.3, 400, 3500), 0.9, -0.2), T(t - 0.02), 0.45)
        for j in range(2):
            put(SFX, bloop(500 + 250 * j, 900 + 250 * j, 0.06, 0.25), T(t + OPT + j * 0.12), pan=(j - 0.5))
        for k in range(3):  # geri sayım
            put(SFX, woodblock(k == 2), T(t + CD0 + k * STEP), 0.8, pan=0.3)
        put(SFX, buzzer(), T(t + REV), 0.5, pan=-0.3)
        put(SFX, ding_ding(), T(t + REV + 0.05), 0.7, pan=0.3)
        put(SFX, popper(), T(t + REV), 0.35)
        m = it.get('mascot')
        if m:
            put(SFX, boing(0.3, 0.18), T(t + 0.35), pan=0.5)
            put(SFX, mascot_voice(m.get('who', 'fistik')), T(t + REV + 0.25), 0.45, pan=0.5)

def pitched(x, s):
    return varispeed(x, np.full(int(len(x) / s) + 2, s))


def cue_oppTag(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    flips = o.get('flips', [])
    if flips:
        put(SFX, squeak(), T(0.3), 0.5, pan=0.2)  # Pamuk dans ederken cıyaklar
    for i, f in enumerate(flips):
        t = f[0]
        put(SFX, stereo_move(whoosh(0.3, 600, 4000), -0.4, 0.4), T(t - 0.15), 0.5)
        put(SFX, ui_tap(0.5), T(t), 0.8)
        put(SFX, ding_ding() if i else stamp(), T(t + 0.02), 0.6 if i else 0.9)
        if len(f) > 3:
            put(SFX, slot_roll(0.5), T(t), 0.45)
        if i:
            put(SFX, boing(0.35, 0.3), T(t + 0.05), pan=0.3)
    cd = o.get('countdown')
    if cd:
        for k in range(3):
            put(SFX, woodblock(k == 2), T(cd[0] + k * cd[1]), 0.8, pan=0.3)
    for t, st in o.get('pamuk', []):
        if st == 'shock':
            put(SFX, pitched(squeak(), 1.35), T(t + 0.05), 0.55, pan=0.15)
        if st == 'dumb':
            put(SFX, pitched(squeak(), 0.75), T(t + 0.3), 0.4, pan=0.15)
        if st == 'think':
            for k in range(3):
                put(SFX, pitched(squeak(), 1.1 + 0.08 * k), T(t + 0.6 + k * 0.9), 0.25, pan=0.15)
        if st == 'hit':
            put(SFX, pitched(squeak(), 1.6), T(t + 0.08), 0.6, pan=0.15)
        if st == 'faint':
            put(SFX, sad_trombone()[: int(1.0 * SR)], T(t + 0.1), 0.45)
            put(SFX, kick(0.7), T(t + 0.5), 0.6)
        if st == 'shock':
            put(SFX, slam_hit(0.9), T(t), 0.5)


def cue_lesson(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    put(SFX, bloop(500, 900, 0.06, 0.3), T(o.get('a', 0.2)))
    x = o.get('strike', 1.4)
    put(SFX, paper_tear(), T(x), 0.6)
    put(SFX, buzzer(), T(x + 0.15), 0.4)
    b = o.get('b', 2.4)
    put(SFX, stamp(), T(b), 0.9)
    put(SFX, boom(), T(b), 0.35)
    put(SFX, popper(), T(b + 0.05), 0.5)
    put(SFX, ding_ding(), T(b + 0.2), 0.6)

def cue_menuBoard(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    put(SFX, notif_ding(), T(0.25), 0.4)
    if 'pick' in o:
        put(SFX, ding_ding(), T(o['pick']), 0.6); put(SFX, popper(), T(o['pick'] + 0.05), 0.4); put(SFX, meow(1.2, 0.4), T(o['pick'] + 0.2), 0.5, pan=0.3)
    if 'hide' in o:
        put(SFX, buzzer(), T(o['hide']), 0.4); put(SFX, stereo_move(whoosh(0.3, 800, 3000), 0, 0.6), T(o['hide']), 0.4)
    if 'gap' in o:
        put(SFX, slot_roll(0.4), T(o['gap']), 0.4); put(SFX, fm_bell(1318, 0.6, 0.2), T(o['gap'] + 0.35))
    if 'trap' in o:
        put(SFX, stereo_move(whoosh(0.3, 400, 3500), 0.6, 0), T(o['trap']), 0.4); put(SFX, stamp(), T(o['trap'] + 0.25), 0.9); put(SFX, slam_hit(0.9), T(o['trap'] + 0.25), 0.5)
    cd = o.get('countdown')
    if cd:
        for k in range(3):
            put(SFX, woodblock(k == 2), T(cd[0] + k * cd[1]), 0.8, pan=0.3)
    for t, st in o.get('fistik', []):
        if st == 'shock':
            put(SFX, pitched(meow(1.0, 0.4), 1.3), T(t + 0.05), 0.5, pan=0.3)


def cue_saleTag(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    put(SFX, pitched(squeak(), 1.2), T(0.3), 0.4, pan=0.1)
    if 'sale' in o:
        put(SFX, paper_tear(), T(o['sale']), 0.5); put(SFX, stamp(), T(o['sale'] + 0.05), 0.8); put(SFX, cash_register(), T(o['sale'] + 0.3), 0.5)
    if 'brag' in o:
        put(SFX, popper(), T(o['brag']), 0.5); put(SFX, pitched(squeak(), 1.5), T(o['brag'] + 0.15), 0.5)
    if 'wallet' in o:
        put(SFX, stereo_move(whoosh(0.35, 300, 3000), -0.4, 0.4), T(o['wallet'] - 0.3), 0.5); put(SFX, boing(0.4, 0.3), T(o['wallet'] + 0.05))
    if 'reveal' in o:
        put(SFX, slam_hit(0.8), T(o['reveal']), 0.7); put(SFX, sad_trombone()[: int(1.1 * SR)], T(o['reveal'] + 0.1), 0.45)
        for k in range(6):
            put(SFX, pling(2093 / (1.05 ** k), 0.15, 0.2), T(o['reveal'] + 0.1 + k * 0.1), pan=0.3 * np.sin(k))
    cd = o.get('countdown')
    if cd:
        for k in range(3):
            put(SFX, woodblock(k == 2), T(cd[0] + k * cd[1]), 0.8, pan=0.3)

def cue_cinema(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    if 'ticket' in o:
        put(SFX, crickets(2.6), T(0.05), 0.9, pan=0.4)
        put(SFX, stamp(), T(o['ticket']), 0.7); put(SFX, slam_hit(1.1), T(o['ticket']), 0.3)
    if 'yawn' in o:
        put(SFX, voice([380, 300, 200], [(780, 1250), (620, 1000)], 0.75, kind='tri', breath=0.45, v=0.28), T(o['yawn']), pan=0.05)
    if 'leave1' in o:
        for k in range(4):
            put(SFX, tick(k % 2 == 0, 0.2), T(o['leave1'] + 0.1 + k * 0.22), pan=0.2 + 0.15 * k)
    if 'pick' in o:
        put(SFX, ui_tap(0.8), T(o['pick'])); put(SFX, ding_ding(), T(o['pick'] + 0.08), 0.5)
        put(SFX, sniff(), T(o['pick'] + 0.3), 0.6, pan=0.1)
    if 'sleep' in o:
        sl, en = o['sleep'], o.get('end', o['sleep'] + 1.2)
        put(SFX, stereo_move(whoosh(0.5, 300, 2600), -0.5, 0.5), T(sl), 0.45)
        n = int((en - sl) / 0.11)
        for k in range(n):
            put(SFX, tick(k % 2 == 0, 0.26), T(sl + 0.05 + k * 0.11), pan=0.3)
        put(SFX, snore(0.7), T(sl + 0.15), 0.9); put(SFX, snore(0.7), T(sl + 1.2), 0.9)
        put(SFX, boing(0.4, 0.35), T(sl + 0.6)); put(SFX, crunch(), T(sl + 0.95), 0.6, pan=0.2); put(SFX, slam_hit(1.4), T(sl + 0.95), 0.35)
        for k in range(3):
            put(SFX, tick(True, 0.15), T(sl + 0.5 + k * 0.35), pan=0.8)
        put(SFX, fm_bell(392, 0.8, 0.25), T(en)); put(SFX, boom(0.6), T(en), 0.4)
    if 'cmp' in o:
        put(SFX, pitched(sniff(), 1.35), T(o['cmp']), 0.6); put(SFX, notif_ding(), T(o['cmp'] + 0.05), 0.4)
    if 'cmp1' in o:
        put(SFX, pling(1046, 0.25, 0.4), T(o['cmp1']), pan=-0.4); put(SFX, pling(1318, 0.25, 0.4), T(o['cmp1'] + 0.12), pan=0.4)
    if 'same' in o:
        put(SFX, paper_tear(), T(o['same']), 0.5); put(SFX, stamp(), T(o['same'] + 0.15), 0.9)
    if 'cmp2' in o:
        put(SFX, slam_hit(0.8), T(o['cmp2']), 0.7); put(SFX, sad_trombone()[: int(0.9 * SR)], T(o['cmp2'] + 0.08), 0.35)
    if 'cmp3' in o:
        put(SFX, ding_ding(), T(o['cmp3']), 0.5); put(SFX, pling(1568, 0.25, 0.5), T(o['cmp3'] + 0.1), pan=0.4)
    if 'sink' in o:
        sk = o['sink']
        put(SFX, stereo_move(whoosh(0.45, 600, 3000), -0.3, 0.2), T(sk + 0.1), 0.45)
        put(SFX, gulp(), T(sk + 0.6), 0.8)
        for k in range(6):
            put(SFX, bloop(260 + 40 * k, 700 + 90 * k, 0.07, 0.25), T(sk + 0.8 + k * 0.17), pan=0.3 * np.sin(k * 1.7))
    if 'rule' in o:
        put(SFX, stereo_move(whoosh(0.4, 2400, 400), 0.2, -0.2), T(o['rule']), 0.35)
        put(SFX, bloop(500, 1100, 0.08, 0.35), T(o['rule'] + 0.9))
    if 'choose2' in o:
        put(SFX, ui_tap(0.8), T(o['choose2'])); put(SFX, ding_ding(), T(o['choose2'] + 0.06), 0.55)
    if 'leave' in o:
        lv = o['leave']
        put(SFX, popper(), T(lv - 0.3), 0.45); put(SFX, boing(0.4, 0.35), T(lv - 0.3))
        for k in range(4):
            put(SFX, boing(0.18, 0.18), T(lv + k * 0.3), pan=0.2 + 0.2 * k)
        put(SFX, fanfare_short() if 'fanfare_short' in globals() else pling(1318, 0.3, 0.5), T(lv + 0.7), 0.5)

def cue_payPain(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    if 'pay' in o:
        put(SFX, woodblock(True), T(o['pay'] - 0.7), 0.55)  # tahmin anı: tik-tak-tik
        put(SFX, woodblock(False), T(o['pay'] - 0.45), 0.6); put(SFX, woodblock(True), T(o['pay'] - 0.2), 0.6)
        for i in range(3):
            tb = o['pay'] + i * 0.4
            put(SFX, flutter(0.35), T(tb), 0.5, pan=-0.5)
            put(SFX, pitched(chitter(), 0.8 + 0.1 * i), T(tb + 0.15), 0.55, pan=-0.4)
            put(SFX, boing(0.3, 0.25), T(tb + 0.15), pan=-0.4)
    if 'bip' in o:
        put(SFX, stereo_move(whoosh(0.25, 800, 2600), 0.2, 0.6), T(o['bip'] - 0.35), 0.3)
        put(SFX, pling(2637, 0.3, 0.09), T(o['bip']), pan=0.6); put(SFX, pling(2637, 0.3, 0.09), T(o['bip'] + 0.13), pan=0.6)
        put(SFX, pitched(chitter(), 1.3), T(o['bip'] + 0.3), 0.45, pan=0.4)
    if 'extras' in o:
        for i in range(3):
            put(SFX, bloop(420 + 120 * i, 1100 + 200 * i, 0.08, 0.4), T(o['extras'] + i * 0.35), pan=0.5)
            put(SFX, pling(2637, 0.2, 0.07), T(o['extras'] + i * 0.35 + 0.22), pan=0.6)  # her ürün: bir bip daha
        put(SFX, cash_register(), T(o['extras'] + 1.05), 0.45, pan=0.4)
    if 'ekS' in o:
        for i in range(3):  # ay boyu bip, bip, bip…
            put(SFX, pling(2637, 0.22, 0.07), T(o['ekS'] - 0.35 + i * 0.14), pan=0.6)
        put(SFX, stereo_move(whoosh(0.35, 3000, 500), 0.4, 0.4), T(o['ekS']), 0.45); put(SFX, paper_tear(), T(o['ekS'] + 0.3), 0.4)
    if 'ekR' in o:
        put(SFX, slam_hit(0.8), T(o['ekR']), 0.7); put(SFX, sad_trombone()[: int(1.0 * SR)], T(o['ekR'] + 0.08), 0.4)
    if 'name' in o:
        put(SFX, ding_ding(), T(o['name']), 0.5)
    if 'write' in o:
        put(SFX, bloop(500, 900, 0.06, 0.3), T(o['write'] + 0.3))
        for i in range(7):
            put(SFX, key_click(0.45), T(o['write'] + 0.6 + i * 0.12), pan=0.4)
    if 'check' in o:
        put(SFX, pling(1760, 0.2, 0.35), T(o['check']), pan=0.4); put(SFX, pling(2349, 0.25, 0.3), T(o['check'] + 0.08), pan=0.4)
    if 'feel' in o:
        put(SFX, pitched(chitter(), 1.0), T(o['feel']), 0.4, pan=0.4); put(SFX, pling(1318, 0.25, 0.4), T(o['feel'] + 0.1), pan=0.3)
    if 'cta' in o:
        put(SFX, popper(), T(o['cta']), 0.45)


def cue_harclik(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    if 'day1' in o:
        put(SFX, flutter(0.6), T(0.1), 0.45)
        for k in range(4):
            put(SFX, pling(1568 + 200 * k, 0.18, 0.35), T(0.25 + k * 0.35), pan=0.4 * np.sin(k))
        put(SFX, cash_register(), T(1.6), 0.45)
        for i, k in enumerate(['day1', 'day2', 'day3']):
            put(SFX, paper_tear(0.2), T(o[k] - 0.05), 0.35)
            put(SFX, stereo_move(whoosh(0.3, 600, 2800), 0, 0.7), T(o[k]), 0.4)
            put(SFX, pling(1046 / (1.12 ** i), 0.3, 0.3), T(o[k] + 0.15), pan=0.5)
    if 'zero' in o:
        put(SFX, slam_hit(0.85), T(o['zero']), 0.7); put(SFX, sad_trombone()[: int(1.0 * SR)], T(o['zero'] + 0.05), 0.4)
        put(SFX, pitched(woof(), 0.85), T(o['zero'] + 0.3), 0.45)
    if 'work' in o:
        w = o['work']
        put(SFX, bloop(400, 1000, 0.08, 0.35), T(w))
        for k in range(5):
            put(SFX, clink(), T(w + 0.4 + k * 0.5), 0.35, pan=0.3 * np.sin(k * 1.3))
        put(SFX, cash_register(), T(w + 1.0), 0.4)
    if 'labels' in o:
        put(SFX, bloop(500, 1200, 0.08, 0.35), T(o['labels'])); put(SFX, bloop(500, 1200, 0.08, 0.35), T(o['labels'] + 0.15))
    if 'same' in o:  # tahmin anı: tik-tak, sonra cevap
        for i in range(3):
            put(SFX, woodblock(i % 2 == 1), T(o['same'] - 0.62 + i * 0.22), 0.5)
        put(SFX, pling(1568, 0.3, 0.35), T(o['same']))
    if 'peel' in o:
        put(SFX, paper_tear(), T(o['peel']), 0.5, pan=-0.4); put(SFX, paper_tear(), T(o['peel'] + 0.12), 0.5, pan=0.4)
    if 'stamp' in o:
        put(SFX, stamp(), T(o['stamp']), 0.9); put(SFX, boom(0.6), T(o['stamp']), 0.35)
    if 'name' in o:
        put(SFX, ding_ding(), T(o['name']), 0.5)
    if 'think' in o:
        put(SFX, bloop(700, 500, 0.08, 0.3), T(o['think']))
    if 'clock' in o:
        put(SFX, stamp(), T(o['clock'] + 0.2), 0.45, pan=-0.4); put(SFX, pling(1318, 0.25, 0.3), T(o['clock'] + 0.3), pan=-0.4)
    if 'ask' in o:
        put(SFX, bloop(500, 1100, 0.1, 0.35), T(o['ask']), pan=0.4); put(SFX, bloop(900, 600, 0.08, 0.3), T(o['ask'] + 0.25), pan=0.4)
    if 'cta' in o:
        put(SFX, popper(), T(o['cta']), 0.45); put(SFX, woof(), T(o['cta'] + 0.3), 0.45)

def cue_anchor(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    if 'ask' in o:  # üstü çizilir, etiket sallanır; soru ve tahmin anı
        put(SFX, paper_tear(0.25), T(0.05), 0.4); put(SFX, pling(1568, 0.3, 0.3), T(0.35), pan=0.4)
        for i in range(3):
            put(SFX, woodblock(i % 2 == 1), T(o['reveal'] - 0.75 + i * 0.25), 0.55)
    if 'reveal' in o:  # kelepir! (kasa tahmin boşluğunda başlar, "Pamuk'a göre" açık kalsın)
        put(SFX, cash_register(), T(o['reveal'] - 0.15), 0.4); put(SFX, ding_ding(), T(o['reveal'] + 0.1), 0.2)
        for i in range(2):
            put(SFX, bloop(700 + 300 * i, 1400 + 300 * i, 0.06, 0.25), T(o['reveal'] + 0.5 + i * 0.44), pan=-0.3)
    if 'rewind' in o:  # VHS geri sarma
        put(SFX, stereo_move(whoosh(0.25, 4000, 300), 0.6, -0.6), T(o['rewind'] - 0.2), 0.55)  # satır boşluğunda biter
        for i in range(6):
            put(SFX, key_click(0.35), T(o['rewind'] + 0.45 + i * 0.16), pan=-0.5 + i * 0.12)  # yan dükkâna yürüyüş
    if 'pricey' in o:
        tb = sad_trombone()[: int(0.7 * SR)].copy(); tb[-int(0.06 * SR):] *= np.linspace(1, 0, int(0.06 * SR))  # kesilen son nota tıklamasın
        put(SFX, bloop(330, 160, 0.18, 0.45), T(o['pricey'])); put(SFX, tb, T(o['pricey'] + 0.1), 0.22)
    if 'back' in o:  # ileri sarma: şimdi
        put(SFX, stereo_move(whoosh(0.3, 300, 4000), -0.6, 0.6), T(o['back'] - 0.15), 0.5)
        put(SFX, bloop(500, 1100, 0.07, 0.35), T(o['back'] + 0.45), pan=-0.4); put(SFX, bloop(500, 1100, 0.07, 0.35), T(o['back'] + 0.7), pan=0.4)
        put(SFX, pling(1318, 0.3, 0.35), T(o['back'] + 0.55))
    if 'first' in o:
        put(SFX, pling(1760, 0.25, 0.35), T(o['first']), pan=-0.4)
    if 'name' in o:  # zincir şakırtısı, çapa yere çakılır
        for i in range(5):
            put(SFX, clink(), T(o['name'] + i * 0.06), 0.25, pan=-0.3)
        put(SFX, slam_hit(0.7), T(o['name'] + 0.33), 0.6); put(SFX, boom(0.5), T(o['name'] + 0.33), 0.35)
    if 'lesson' in o:  # defter gelir, çapa deftere taşınır
        put(SFX, stereo_move(whoosh(0.3, 800, 2400), 0.6, 0.2), T(o['lesson'] - 0.15), 0.4)
        for i in range(4):
            put(SFX, clink(), T(o['lesson'] + 0.5 + i * 0.08), 0.22, pan=0.3)
        put(SFX, slam_hit(0.5), T(o['lesson'] + 1.2), 0.45)
    if 'over' in o:
        put(SFX, stamp(), T(o['over']), 0.6); put(SFX, bloop(400, 220, 0.12, 0.35), T(o['over'] + 0.2))
    if 'cta' in o:  # konfeti çağrı satırından önce; zil yok (çağrının ilk sözcüğünü örtüyordu)
        put(SFX, popper(), T(o['cta']), 0.45)


def cue_ultimatum(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)

    def thump(v):  # kalp: alt vuruş + telefon hoparlöründe de duyulan üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)  # zilsiz alt vuruş: sesi örtmez

    def buzz(d):  # ampul / floresan vızıltısı
        t = tt(d)
        x = wave_(phase(np.full(len(t), 100.0)), 'saw') * 0.5 + bp(noise(d), 2000, 6000) * 0.3
        return bp(x, 150, 4000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 9 * t) > 0)) * np.sin(np.pi * t / d) * 0.5

    if 'rules' in o:
        R, RV = o['rules'], o.get('reveal', 1.42)
        DP, BACK = R + 0.8, R + 1.95
        # ışık altında 1.000 TL: alt vuruş, ampul titrer, desteden parıltı geçer
        put(SFX, sub(1.2), T(0.02), 0.55); put(SFX, buzz(0.26), T(0.12), 0.35, pan=0.1)
        put(SFX, pling(2093, 0.12, 0.4), T(0.45), pan=0.15); put(SFX, creak(0.5), T(0.5), 0.18, pan=0.2)
        # "Ama bir şartla": geniş plana açılış, ikisi irkilir; KABUL ve RET sırayla yanar
        put(SFX, whoosh(0.35, 3000, 300, 0.7), T(RV - 0.08), 0.3)
        put(SFX, sub(1.0), T(RV - 0.03), 0.5); put(SFX, slam_hit(0.6), T(RV - 0.03), 0.22)
        put(SFX, pling(1318, 0.12, 0.35), T(RV + 0.15), pan=0.3)
        put(SFX, bloop(330, 160, 0.18, 0.2), T(RV + 0.5), pan=0.5)
        # "Ceviz böler" / "Diken reddederse" yakın planları, "ikisi de sıfır"da geniş plan
        put(SFX, fm_bell(659, 0.9, 0.18), T(R))
        put(SFX, stereo_move(whoosh(0.22, 500, 2500, 0.6), -0.3, -0.1), T(R - 0.1), 0.18)
        put(SFX, stereo_move(whoosh(0.22, 500, 2500, 0.6), 0.1, 0.3), T(DP - 0.1), 0.18)
        put(SFX, bloop(330, 160, 0.18, 0.24), T(DP + 0.05), pan=0.5)
        put(SFX, stereo_move(whoosh(0.3, 2500, 400, 0.6), 0.2, -0.2), T(BACK - 0.1), 0.18)
        for k in range(2):  # deste etiketi iki kez kırmızı "0 TL" yanar
            put(SFX, buzzer(0.08), T(BACK + 0.55 + k * 0.26), 0.25)
    if 'offer' in o:  # Ceviz yakın plan
        put(SFX, stereo_move(whoosh(0.3, 2000, 400, 0.6), 0.3, -0.3), T(o['offer'] - 0.12), 0.25)
    if 'split' in o:  # 900 Ceviz'e kayar (sayının altında efekt az)
        S = o['split']
        put(SFX, flutter(0.3), T(S - 0.1), 0.2, pan=-0.3)
        for i in range(3):
            put(SFX, key_click(0.15), T(S + 0.3 + i * 0.14), pan=-0.5)
    if 'cut' in o:
        put(SFX, stereo_move(whoosh(0.25, 400, 2000, 0.6), -0.3, 0.3), T(o['cut'] - 0.1), 0.18)
    if 'slide' in o:  # 100 Diken'e itilir, üstüne "%10" yapışır
        S = o['slide']
        put(SFX, stereo_move(whoosh(0.2, 900, 2600, 0.7), -0.2, 0.5), T(S - 0.05), 0.16)
        put(SFX, key_click(0.3), T(S + 0.3), pan=0.4)
    if 'ask' in o:  # "Sen Diken olsan?": alt vuruş; kalp atışı hızlanır (value.js'teki nabızla aynı takvim)
        A, R = o['ask'], o['ret']
        put(SFX, sub(1.0), T(A - 0.03), 0.55)
        t, k = A + 0.2, 0
        while t < R - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniyede bip, aralarda saat tıkı, son anda nefes
        C, R = o['count'], o['ret']
        n = int(round(R - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(R - 0.32), 0.6)
    if 'ret' in o:  # RET: çarpma, büzer, para dağılır; defter yakın planında çizik ve damga ("İkisi"den önce)
        R = o['ret']
        put(SFX, slam_hit(0.8), T(R), 0.9); put(SFX, sub(1.2), T(R), 0.9)
        put(SFX, buzzer(0.22), T(R + 0.01), 0.45)
        put(SFX, flutter(0.5), T(R + 0.05), 0.3, pan=-0.2)
        put(SFX, creak(0.45), T(R + 0.3), 0.2, pan=0.2)
        put(SFX, stereo_move(whoosh(0.2, 600, 2400, 0.6), 0.2, -0.3), T(R + 1.12), 0.14)
        put(SFX, paper_tear(0.2), T(R + 1.25), 0.3, pan=-0.4)
        put(SFX, stamp(), T(R + 1.4), 0.45, pan=-0.3)
    if 'sci' in o:  # floresan titreyerek yanar; pano gelir; beşi RET, beşi KABUL
        S = o['sci']
        put(SFX, key_click(0.6), T(S - 0.02))
        for k, v in ((0.0, 0.3), (0.1, 0.22), (0.25, 0.3)):
            put(SFX, buzz(0.07), T(S + k), v)
        put(SFX, stereo_move(whoosh(0.4, 400, 3000, 0.6), -0.4, 0.4), T(S + 0.42), 0.22)
        for i in range(5):
            put(SFX, bloop(500 + 80 * i, 900 + 120 * i, 0.05, 0.1), T(S + 0.55 + i * 0.1), pan=-0.6 + 0.3 * i)
        for j in range(5):
            put(SFX, bloop(420, 220, 0.1, 0.13), T(S + 1.3 + j * 0.3), pan=-0.5 + 0.25 * j)
        put(SFX, pling(1175, 0.12, 0.4), T(S + 2.75))
    if 'name' in o:  # aydınlık masa: 1.000 TL geri gelir
        put(SFX, stereo_move(whoosh(0.35, 2400, 500, 0.6), 0.3, -0.3), T(o['name']), 0.2)
        put(SFX, flutter(0.3), T(o['name'] + 0.15), 0.18)
    if 'ult' in o:  # "ültimatom": tabela parlar, girişteki çan geri gelir
        put(SFX, stereo_move(whoosh(0.2, 500, 2500, 0.5), -0.1, 0.1), T(o['ult'] - 0.15), 0.14)
        put(SFX, fm_bell(659, 1.0, 0.2), T(o['ult'] - 0.05))
    if 'fair' in o:  # 500 / 500
        F = o['fair']
        put(SFX, flutter(0.35), T(F - 0.05), 0.18)
        put(SFX, bloop(600, 900, 0.07, 0.14), T(F + 0.3), pan=-0.4); put(SFX, bloop(600, 900, 0.07, 0.14), T(F + 0.35), pan=0.4)
    if 'yes' in o:  # KABUL: tek zil, TAMAM damgası (defter yakın planı)
        Y = o['yes']
        put(SFX, fm_bell(1568, 0.8, 0.2), T(Y + 0.05))
        put(SFX, stamp(), T(Y + 0.2), 0.35, pan=-0.3)
    if 'cta' in o:  # soru: para ortada toplanır, "?" belirir
        C = o['cta']
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.3), pan=0.1)
    if 'dim' in o:  # ışık söner (soru bittikten sonra); döngü karanlık odaya döner
        put(SFX, key_click(0.3), T(o['dim'])); put(SFX, creak(0.4), T(o['dim'] + 0.1), 0.15, pan=0.2)


def cue_sepet(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    Z = o.get('zero', 11.1)
    C = o.get('count', 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def vibe(d):  # komodindeki telefon titrer
        t = tt(d)
        x = np.sin(2 * np.pi * 150 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t)))
        return lp(x, 900) * np.sin(np.pi * t / d) ** 0.5 * 0.5

    def glitch(d=0.22):  # sayfa yenilenir: dijital cızırtı
        n = int(d * SR)
        steps = np.repeat(rng.uniform(-1, 1, n // 220 + 1), 220)[:n]
        return bp(noise(d) * 0.4 + steps * 0.6, 500, 6000) * expd(d, 6) * 0.5

    def lamp_buzz(d):  # lamba titreyerek yanar
        t = tt(d)
        x = wave_(phase(np.full(len(t), 100.0)), 'saw') * 0.5 + bp(noise(d), 2000, 6000) * 0.3
        return bp(x, 150, 4000) * np.sin(np.pi * t / d) * 0.5

    # açılış: sayacın yakın planı
    put(SFX, sub(1.2), T(0.02), 0.5)
    # sayaç her saniye tıklar (karar anına kadar hafif; karar anında bip olur)
    n = 1
    while Z - n >= 0:
        if Z - n < C - 0.01:
            put(SFX, tick(n % 2 == 0, 0.16), T(Z - n), pan=0.15)
        n += 1
    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi
    if 'room' in o:
        cut(o['room'])
    if 'prod' in o:  # ürün planı: eski fiyat çizilir, indirimli fiyat parlar, %70 rozeti patlar
        Pd = o['prod']
        cut(Pd, -0.2, 0.2)
        put(SFX, paper_tear(0.18), T(Pd + 0.1), 0.22, pan=-0.3)
        put(SFX, pling(1568, 0.1, 0.3), T(Pd + 0.35), pan=0.2)
        put(SFX, bloop(400, 1400, 0.08, 0.3), T(Pd + 0.55), pan=0.3)
    if 'price' in o:  # "Yüzde yetmiş indirim!": rozet bir kez daha büyür
        put(SFX, bloop(500, 1600, 0.08, 0.26), T(o['price'] + 0.05), pan=0.3)
    if 'push' in o:  # "süre bitiyor": sayaca yaklaş
        put(SFX, riser(0.45), T(o['push'] - 0.1), 0.25)
    if 'face' in o:  # Ceviz terler; kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        F = o['face']
        cut(F)
        t, k = F + 0.1, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'paw' in o:
        cut(o['paw'], 0.3, 0.1)
    if 'count' in o:  # gerçek 3 saniye: her saniye bip, aralarda saat tıkı, son anda nefes
        for j in range(3):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
        # 00:00 → SÜRE DOLDU: büzer, çarpma, alt vuruş
        put(SFX, buzzer(0.5), T(Z), 0.5); put(SFX, slam_hit(0.7), T(Z), 0.6); put(SFX, sub(1.0), T(Z), 0.7)
    if 'pull' in o:  # sayfayı aşağı çeker, bırakır; yükleniyor tıkırtısı
        Pl, R = o['pull'], o.get('reset', o['pull'] + 1.6)
        put(SFX, stereo_move(whoosh(0.8, 300, 900, 0.4), 0.3, 0.0), T(Pl), 0.12)
        put(SFX, ui_tap(0.5), T(Pl + 1.0))
        tk = Pl + 1.1
        while tk < R - 0.05:
            put(SFX, tick(True, 0.08), T(tk), pan=0.3)
            tk += 0.12
    if 'reset' in o:  # sayaç baştan başlar: cızırtı, sert vuruş, tiz tını; yeni sayaç tıklamaya devam eder
        R = o['reset']
        put(SFX, glitch(0.22), T(R - 0.05), 0.5)
        put(SFX, slam_hit(1.0), T(R), 0.8); put(SFX, sub(1.2), T(R), 0.8)
        put(SFX, pling(2637, 0.15, 0.6), T(R + 0.02), pan=0.2)
        for k in range(1, 3):
            put(SFX, tick(k % 2 == 0, 0.14), T(R + k), pan=0.15)
    if 'shock' in o:  # Ceviz: "?"
        S = o['shock']
        cut(S)
        put(SFX, boing(0.4, 0.22), T(S + 0.02))
    if 'sci' in o:  # lamba yanar; pano: sayaçlar döner, örnek kart gelir, BİTMEDİ damgası
        S = o['sci']
        put(SFX, key_click(0.6), T(S - 0.02))
        for k, v in ((0.0, 0.3), (0.1, 0.22), (0.25, 0.3)):
            put(SFX, lamp_buzz(0.07), T(S + k), v, pan=0.4)
        put(SFX, stereo_move(whoosh(0.4, 400, 3000, 0.6), -0.4, 0.4), T(S + 0.42), 0.22)
        put(SFX, slot_roll(0.9), T(S + 0.6), 0.18)
        put(SFX, slot_roll(0.6), T(S + 1.9), 0.18)
        put(SFX, bloop(500, 900, 0.08, 0.2), T(S + 3.2))  # aldatıcı sayaç satırı
        put(SFX, slot_roll(0.6), T(S + 3.3), 0.18)
        put(SFX, stamp(), T(S + 4.6), 0.45, pan=0.2)
    if 'app' in o:  # Cep Defteri açılır; kulaklık bütçeyi aşar
        A = o['app']
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(A - 0.05), 0.16)
        put(SFX, fm_bell(1318, 0.6, 0.15), T(A + 0.1))
        put(SFX, bloop(500, 300, 0.1, 0.18), T(A + 0.35), pan=0.2)
        put(SFX, buzzer(0.12), T(A + 0.8), 0.25)
    if 'down' in o:  # telefonu komodine bırakır, lambayı söndürür
        D = o['down']
        cut(D)
        put(SFX, flutter(0.4), T(D + 0.1), 0.12, pan=-0.3)
        put(SFX, woodblock(False), T(D + 0.55), 0.35, pan=-0.5)
        put(SFX, key_click(0.4), T(D + 0.5), pan=0.5)
    if 'buzz' in o:  # komodindeki telefon iki kez titrer
        for k in range(2):
            put(SFX, vibe(0.3), T(o['buzz'] + k * 0.42), 0.6, pan=-0.5)

def cue_ayna(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def vibe(d):  # tezgâhtaki telefon titrer
        t = tt(d)
        x = np.sin(2 * np.pi * 150 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t)))
        return lp(x, 900) * np.sin(np.pi * t / d) ** 0.5 * 0.5

    def glitch(d=0.22):  # aynada dijital cızırtı
        n = int(d * SR)
        steps = np.repeat(rng.uniform(-1, 1, n // 200 + 1), 200)[:n]
        return bp(noise(d) * 0.4 + steps * 0.6, 400, 6500) * expd(d, 6) * 0.5

    def lamp_buzz(d):  # lamba göz kırpar
        t = tt(d)
        x = wave_(phase(np.full(len(t), 100.0)), 'saw') * 0.5 + bp(noise(d), 2000, 6000) * 0.3
        return bp(x, 150, 4000) * np.sin(np.pi * t / d) * 0.5

    def sand(d):  # kum saatinden akan kum
        return bp(noise(d), 2500, 7000) * 0.06 * np.minimum(1, tt(d) / 0.1)

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi

    # kanca: karanlık banyo, aynada yaşlı yüz cızırdar (döngü kopyası da bununla başlar)
    put(SFX, sub(1.0), T(0.02), 0.45)
    for k, v in ((0.02, 0.35), (0.3, 0.22), (0.55, 0.28)):
        put(SFX, glitch(0.18), T(k), v, pan=0.2)
    if 'light' in o:  # düğme; floresan titreyerek yanar
        L = o['light']
        put(SFX, key_click(0.6), T(L - 0.03), pan=-0.3)
        for k, v in ((0.0, 0.25), (0.1, 0.18), (0.25, 0.25)):
            put(SFX, lamp_buzz(0.07), T(L + k), v, pan=0.3)
    if 'notif' in o:  # telefon titrer, bildirim
        N = o['notif']
        put(SFX, vibe(0.3), T(N - 0.12), 0.55, pan=0.3)
        put(SFX, vibe(0.25), T(N + 0.25), 0.45, pan=0.3)
        cut(N)
        put(SFX, notif_ding(), T(N + 0.06), 0.5)
    if 'amt' in o:  # "bin lira"
        put(SFX, cash_register(), T(o['amt'] + 0.02), 0.32)
    if 'dance' in o:  # sevinçle zıplar
        D = o['dance']
        cut(D)
        t = D + 0.42
        while t < o.get('flick', D + 1) + 0.45:
            put(SFX, woodblock(True), T(t), 0.25, pan=-0.2)
            t += 0.42
    if 'flick' in o:  # ayna titrer: lamba göz kırpar, cızırtı
        F = o['flick']
        for k in (0.04, 0.3, 0.62):
            put(SFX, lamp_buzz(0.08), T(F + k), 0.3, pan=0.3)
            put(SFX, glitch(0.12), T(F + k), 0.22)
    if 'age' in o:  # yaşlanma: hızlanan saat tıkırtısı (yıllar akar), yükseliş, cızırtılar
        A, Od = o['age'], o.get('old', o['age'] + 1.4)
        for k in (0.15, 0.55, 0.9, 1.2):
            put(SFX, lamp_buzz(0.08), T(A + k), 0.25, pan=0.3)
            put(SFX, glitch(0.15), T(A + k), 0.3)
        t, gap = A, 0.3
        while t < Od - 0.05:
            put(SFX, tick(True, 0.2), T(t), pan=0.1)
            t += gap
            gap = max(0.05, gap * 0.82)
        put(SFX, riser(Od - A), T(A), 0.22)
    if 'old' in o:  # yaşlı yüz: sert vuruş, derin çan; Ceviz sıçrar
        Od = o['old']
        put(SFX, slam_hit(0.6), T(Od), 0.6); put(SFX, sub(1.4), T(Od), 0.7)
        put(SFX, fm_bell(220, 2.2, 0.25, ratio=1.4), T(Od), 0.6)
        put(SFX, boing(0.35, 0.18), T(Od + 0.05), pan=-0.4)
    if 'ask' in o:  # "Bunun kaçı bana?"
        cut(o['ask'])
        put(SFX, sub(1.2), T(o['ask']), 0.4)
    if 'jars' in o:  # kavanozlar, para destesi; kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        J, Z = o['jars'], o.get('zero', 99)
        cut(J)
        put(SFX, clink(), T(J + 0.1), 0.3, pan=0.3)
        put(SFX, flutter(0.4), T(J + 0.3), 0.14, pan=0.2)
        t, k = J + 0.1, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniye bip, kum akar, son anda nefes; süre dolunca çan
        C, Z = o['count'], o.get('zero', o['count'] + 3)
        for j in range(3):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, sand(Z - C), T(C), 1.0, pan=-0.4)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
        put(SFX, fm_bell(988, 1.0, 0.3), T(Z)); put(SFX, sub(0.8), T(Z), 0.5)
    if 'sci' in o:  # aynada pano: yüzler belirir, paralar düşer, yaşlınınki daha çok dolar
        S = o['sci']
        put(SFX, glitch(0.22), T(S), 0.45)
        put(SFX, stereo_move(whoosh(0.4, 400, 3000, 0.6), -0.4, 0.4), T(S + 0.05), 0.2)
        put(SFX, bloop(400, 1100, 0.08, 0.25), T(S + 0.15), pan=-0.3)
        put(SFX, bloop(500, 1300, 0.08, 0.25), T(S + 0.45), pan=0.3)
        put(SFX, pling(1568, 0.12, 0.4), T(S + 1.05), pan=0.3)
        for k in (2.35, 2.67, 2.99):
            put(SFX, clink(), T(S + k + 0.35), 0.18, pan=-0.3)
        for k in (2.3, 2.55, 2.8, 3.05, 3.3):
            put(SFX, clink(), T(S + k + 0.35), 0.2, pan=0.3)
        put(SFX, bloop(500, 1600, 0.1, 0.28), T(S + 3.45), pan=0.3)
    if 'lesson' in o:  # pano kaybolur
        put(SFX, glitch(0.18), T(o['lesson'] - 0.12), 0.35)
    if 'wave' in o:  # aynı anda el sallarlar
        for k in range(3):
            put(SFX, woodblock(k % 2 == 0), T(o['wave'] + k * 0.36), 0.2)
    if 'drop' in o:  # 200 TL SONRA kavanozuna düşer
        Dr = o['drop']
        cut(Dr - 0.45)
        put(SFX, flutter(0.3), T(Dr), 0.15, pan=0.3)
        put(SFX, clink(), T(Dr + 0.3), 0.35, pan=0.3)
        put(SFX, pling(2093, 0.15, 0.5), T(Dr + 0.32), pan=0.3)
    if 'split' in o:  # "Sensin": yüzün yarısı genç, yarısı yaşlı
        Sp = o['split']
        cut(Sp)
        put(SFX, glitch(0.15), T(Sp), 0.3)
        put(SFX, fm_bell(1318.5, 1.2, 0.2, ratio=2.0), T(Sp + 0.02))
        put(SFX, fm_bell(659.3, 1.4, 0.18, ratio=2.0), T(Sp + 0.02))
    if 'app' in o:  # Cep Defteri: "+ Hedef", yeni hedef, çubuk dolar
        A = o['app']
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(A - 0.05), 0.16)
        put(SFX, ui_tap(0.6), T(A + 0.45))
        put(SFX, bloop(500, 1300, 0.08, 0.25), T(A + 0.55))
        put(SFX, slot_roll(0.6), T(A + 0.9), 0.15)
        put(SFX, fm_bell(1568, 0.7, 0.18), T(A + 1.5))
    if 'back' in o:
        cut(o['back'])
    if 'off' in o:  # ışık söner, yaşlı yüz döner (döngü)
        Of = o['off']
        put(SFX, key_click(0.6), T(Of - 0.02), pan=-0.3)
        put(SFX, lamp_buzz(0.06), T(Of + 0.05), 0.2, pan=0.3)
        put(SFX, glitch(0.2), T(Of + 0.12), 0.3)

def cue_katil(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def lamp_buzz(d):  # sokak lambası göz kırpar
        t = tt(d)
        x = wave_(phase(np.full(len(t), 100.0)), 'saw') * 0.5 + bp(noise(d), 2000, 6000) * 0.3
        return bp(x, 150, 4000) * np.sin(np.pi * t / d) * 0.5

    def step(v=0.5):  # ıslak zeminde adım
        x = lp(noise(0.09), 900) * expd(0.09, 30) * 1.4
        x[: int(0.05 * SR)] += bp(noise(0.05), 2000, 5000) * expd(0.05, 60) * 0.3
        return x * v

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi

    # sokak planlarında yağmur ve şimşek; lamba arada bir göz kırpar (value.js ile aynı takvim)
    L, C, end = g('lineup'), g('cta'), DUR - t0
    for a, b in ((0, min(L, end)), (C, end)):
        if b > a + 0.05:
            r = rain(b - a)
            r[: int(0.08 * SR)] *= np.linspace(0, 1, int(0.08 * SR))
            put(AMB, r * 0.9, T(a))
    for b in o.get('bolts', [0.3]):
        put(SFX, thunder(), T(b + 0.06), 0.5)
    for n in range(12):
        tb = (5 + 23 * n) / 7.3
        if tb < min(L, end) or C <= tb < end:
            put(SFX, lamp_buzz(0.14), T(tb), 0.18, pan=-0.5)
    if 'bilge' in o:  # dedektif gelir
        B = o['bilge']
        for k in range(4):
            put(SFX, step(0.45), T(B + k * 0.18), pan=0.5 - k * 0.1)
    if 'lineup' in o:  # sıra odası: ışıklar yanar; şüpheliler sırayla girer, tabelalar
        cut(L)
        put(SFX, key_click(0.6), T(L + 0.05))
        for i, ti in enumerate(o.get('in', [])):
            put(SFX, stereo_move(whoosh(0.25, 300, 1800, 0.5), 0.6, 0.0), T(ti), 0.2)
            put(SFX, key_click(0.35), T(ti), pan=-0.6 + 0.4 * i)
            put(SFX, woodblock(False), T(ti + 0.32), 0.3, pan=-0.6 + 0.4 * i)
    if 'wide' in o:  # sırayı tarayan yakın plandan geniş plana kesme
        cut(o['wide'])
    if 'bubble' in o:  # "Sadece 90 TL!" baloncukları
        for i in range(4):
            put(SFX, bloop(500 + 120 * i, 1200 + 150 * i, 0.07, 0.25), T(o['bubble'] + i * 0.22), pan=-0.6 + 0.4 * i)
    if 'ask' in o:  # "Sence katil kim?": kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        A, Z = o['ask'], g('zero')
        cut(A)
        t, k = A + 0.3, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniye bip, spot sırayla dolaşır, son anda nefes
        Cn, Z = o['count'], g('zero')
        cut(Cn)
        for j in range(3):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(Cn + j))
        for j in range(4):
            put(SFX, key_click(0.45), T(Cn + j * 0.75), pan=-0.6 + 0.4 * j)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'dark' in o:  # ışıklar söner
        put(SFX, key_click(0.8), T(o['dark'])); put(SFX, sub(0.9), T(o['dark']), 0.6)
    if 'reveal' in o:  # şimşek: sıranın sonunda kapüşonlu
        R = o['reveal']
        put(SFX, thunder(), T(R), 0.6)
        put(SFX, scare_sting(), T(R), 0.55)
        put(SFX, slam_hit(0.7), T(R), 0.5)
    if 'cards' in o:  # kartlarını açar
        for i in range(4):
            put(SFX, flutter(0.22), T(o['cards'] + i * 0.1), 0.14, pan=-0.4 + 0.27 * i)
    if 'sci' in o:  # dedektif panosu: iğneler, ipler, grafik
        S = o['sci']
        cut(S)
        put(SFX, tick(True, 0.4), T(S + 0.12))
        put(SFX, bloop(400, 900, 0.07, 0.2), T(S + 0.37), pan=0.4)
        put(SFX, stereo_move(whoosh(0.3, 900, 2600, 0.4), -0.3, 0.2), T(S + 0.45), 0.12)
        for i in range(4):
            put(SFX, tick(i % 2 == 0, 0.3), T(S + 0.6 + i * 0.1), pan=-0.4)
    if 'normal' in o:  # sıradan harcama: tahmin = gerçek
        N = o['normal']
        put(SFX, slot_roll(0.6), T(N), 0.15)
        put(SFX, pling(1568, 0.12, 0.4), T(N + 0.72), pan=-0.2)
    if 'exc' in o:  # bu seferlikler: gerçek tahminin çok üstünde; EKSİK! damgası
        X = o['exc']
        put(SFX, slot_roll(0.4), T(X), 0.15)
        put(SFX, riser(0.7), T(X + 0.45), 0.12)
        put(SFX, stamp(), T(X + 1.2), 0.45, pan=0.2)
    if 'app' in o:  # Cep Defteri: "+ Plan ekle" → Bu seferlikler · Her ay (pençe 'tap' anında basar, value.js ile aynı)
        Ap = o['app']
        Tp = o.get('tap', Ap + 0.45)
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(Ap - 0.05), 0.16)
        put(SFX, ui_tap(0.6), T(Tp))
        put(SFX, bloop(500, 1300, 0.08, 0.25), T(Tp + 0.1))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tp + 0.45))
    if 'cta' in o:  # sokağa dönüş: dedektif defterini iki koluyla tutar
        cut(C)
        put(SFX, flutter(0.22), T(C + 0.12), 0.16, pan=0.3)
    if 'lurk' in o:  # karanlık kapı aralığında gözler
        Lk = o['lurk']
        put(SFX, sub(1.0), T(Lk), 0.35)
        put(SFX, pling(392, 0.12, 0.9), T(Lk + 0.02), pan=0.6)

def cue_vampir(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def slurp(d=0.5):  # pipetle içme: hava ve sıvı hışırtısı, gurultu, sonda ince ıslık
        t = tt(d)
        gur = 0.5 + 0.5 * np.sin(2 * np.pi * (14 + 10 * t / d) * t) ** 2
        x = bp(noise(d), 900, 3600) * gur * np.sin(np.pi * t / d) ** 0.7
        x += np.sin(2 * np.pi * phase(glide(650, 1250, d))) * 0.07 * (t / d) ** 2
        return x * 0.55

    def vibe(d):  # telefon titrer
        t = tt(d)
        x = np.sin(2 * np.pi * 150 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 23 * t)))
        return lp(x, 900) * np.sin(np.pi * t / d) ** 0.5 * 0.5

    def glitch(d=0.22):  # ekran kendiliğinden yanar: dijital cızırtı
        n = int(d * SR)
        steps = np.repeat(rng.uniform(-1, 1, n // 220 + 1), 220)[:n]
        return bp(noise(d) * 0.4 + steps * 0.6, 500, 6000) * expd(d, 6) * 0.5

    def lamp_buzz(d):  # lamba titreyerek yanar / ay ışığı titrer
        t = tt(d)
        x = wave_(phase(np.full(len(t), 100.0)), 'saw') * 0.5 + bp(noise(d), 2000, 6000) * 0.3
        return bp(x, 150, 4000) * np.sin(np.pi * t / d) * 0.5

    def marker(d=0.4):  # keçeli kalem kâğıtta
        t = tt(d)
        x = bp(noise(d), 2500, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d) ** 0.5
        return (x * 0.6 + np.sin(2 * np.pi * phase(glide(1800, 2400, d))) * 0.04) * 0.5

    def sizzle(d=0.5):  # ışıkta cızırdayıp toza dönmek
        t = tt(d)
        cr = np.zeros(len(t))
        idx = rng.choice(len(cr), int(d * 900), replace=False)
        cr[idx] = rng.uniform(0.2, 1, len(idx))
        cr = np.convolve(cr, np.exp(-np.arange(40) / 6), 'same')
        return (hp(noise(d), 3000) * 0.5 + bp(cr, 1500, 9000) * 0.8) * np.exp(-t * 3) * 0.6

    def shriek(f0=2300):  # minik vampir çığlığı
        d = 0.32
        x = np.sin(2 * np.pi * phase(glide(f0, f0 * 0.42, d))) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 0.5
        return x * (0.7 + 0.3 * np.sin(2 * np.pi * 34 * tt(d))) * 0.2

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi

    # gece: cırcır böcekleri, duvar saati (ışık yanana kadar)
    Lg, end = g('light'), DUR - t0
    dark_end = min(Lg, end)
    if dark_end > 0.1:
        put(AMB, crickets(dark_end) * 0.5, T(0), pan=0.5)
        for n in range(int(dark_end)):
            put(SFX, tick(n % 2 == 0, 0.09), T(n + 0.02), pan=-0.4)
    # kanca: karanlıkta biri pipetle içiyor
    put(SFX, slurp(0.55), T(0.05), 0.7, pan=0.3)
    if 'wide' in o:
        cut(o['wide'])
        put(SFX, snore(0.6), T(1.48), 0.5, pan=-0.4)
    if 'pig' in o:
        cut(o['pig'], -0.2, 0.2)
    if 'drain' in o:  # "boşalıyor": uzun bir yudum, paralar iner
        D = o['drain']
        put(SFX, slurp(0.6), T(D - 0.05), 0.9, pan=0.3)
        put(SFX, clink(), T(D + 0.35), 0.35, pan=0.3)
    if 'phone' in o:  # telefon kendiliğinden yanar; siluet saklanır
        P = o['phone']
        cut(P)
        put(SFX, glitch(0.22), T(P), 0.5, pan=-0.2)
        put(SFX, vibe(0.3), T(P + 0.05), 0.5, pan=-0.2)
        put(SFX, fm_bell(988, 0.6, 0.12, ratio=3.1), T(P + 0.12), pan=-0.2)
    if 'screen' in o:
        cut(o['screen'])
    if 'wake' in o:  # simgelerin gözleri açılır
        W = o['wake']
        put(SFX, scare_sting(), T(W), 0.32)
        put(SFX, sub(0.8), T(W), 0.5)
    for i, tO in enumerate(o.get('out', [])):  # simgeden çıkıp uçar: tık, kanat, cıyak
        pan = -0.5 if i % 2 == 0 else 0.5
        put(SFX, bloop(400 + 90 * i, 1500 + 120 * i, 0.08, 0.3), T(tO), pan=pan)
        put(SFX, flutter(0.5), T(tO + 0.05), 0.35, pan=pan)
        put(SFX, shriek(2000 + 180 * i), T(tO + 0.1), 0.8, pan=pan)
    if 'sip' in o:  # dördü birden kumbarada: yudumlar ve yutkunmalar
        S, To = o['sip'], g('total')
        cut(S)
        tk, k = S + 0.1, 0
        while tk < To - 0.2:
            put(SFX, slurp(0.42), T(tk), 0.45, pan=-0.6 + 0.4 * (k % 4))
            if k % 3 == 2:
                put(SFX, gulp(), T(tk + 0.35), 0.25, pan=-0.6 + 0.4 * (k % 4))
            tk += 0.7; k += 1
    if 'tags' in o:  # etiketler: dört pop, kumbaranın etiketi döner
        Z = o['tags']
        for i in range(4):
            put(SFX, bloop(500 + 110 * i, 1200 + 140 * i, 0.07, 0.26), T(Z + 0.05 + i * 0.15), pan=-0.6 + 0.4 * i)
        put(SFX, slot_roll(0.4), T(Z + 0.75), 0.2)
    if 'sneak' in o:  # "En sinsisi": ay ışığı titrer, telefon titrer
        Sn = o['sneak']
        for k, v in ((0.0, 0.25), (0.16, 0.2), (0.33, 0.25)):
            put(SFX, lamp_buzz(0.08), T(Sn + k), v, pan=0.4)
        put(SFX, vibe(0.45), T(Sn + 0.05), 0.6, pan=-0.3)
        put(SFX, sub(1.0), T(Sn), 0.45)
    if 'notif' in o:  # eski bildirim
        N = o['notif']
        cut(N)
        put(SFX, notif_ding(), T(N), 0.35, pan=-0.1)
    if 'crawl' in o:  # solgun vampir bildirimin arkasından tırmanır
        Cr = o['crawl']
        put(SFX, creak(0.42), T(Cr - 0.2), 0.5)
        put(SFX, stereo_move(whoosh(0.8, 200, 900, 0.5), -0.2, 0.2), T(Cr), 0.25)
        put(SFX, scare_sting(), T(Cr + 0.85), 0.42)
        put(SFX, shriek(1500), T(Cr + 0.9), 0.6)
    if 'total' in o:  # beşi birden: yudumlar
        To, Sc = o['total'], g('sci')
        cut(To)
        tk, k = To + 0.15, 0
        while tk < Sc - 0.3:
            put(SFX, slurp(0.4), T(tk), 0.32, pan=-0.6 + 0.3 * (k % 5))
            tk += 0.5; k += 1
        put(SFX, bloop(420, 1100, 0.07, 0.24), T(To + 0.2), pan=-0.6)
    if 'hit' in o:  # "700": kasa ve sert vuruş
        H = o['hit']
        put(SFX, cash_register(), T(H - 0.02), 0.45, pan=0.3)
        put(SFX, slam_hit(0.8), T(H), 0.45)
    if 'sci' in o:  # defter sayfası: kalemle başlık
        S = o['sci']
        cut(S)
        put(SFX, flutter(0.3), T(S + 0.02), 0.2)
        put(SFX, marker(0.55), T(S + 0.12), 0.35, pan=-0.2)
    if 'pct' in o:  # ızgarada 42 kare kırmızıya döner: hızlı keçeli kalem tıkları, sonda tını
        Pc = o['pct']
        for j in range(14):
            put(SFX, tick(j % 2 == 0, 0.12), T(Pc + 0.9 * (1 - (1 - j / 14) ** 2)), pan=-0.4 + 0.06 * j)
        put(SFX, marker(0.5), T(Pc), 0.3)
        put(SFX, pling(1568, 0.12, 0.5), T(Pc + 0.92), pan=0.3)
    if 'miss' in o:
        put(SFX, stamp(), T(o['miss']), 0.45, pan=-0.2)
    if 'rouse' in o:  # Ceviz uyanır
        R = o['rouse']
        cut(R)
        put(SFX, boing(0.35, 0.2), T(R + 0.02))
        put(SFX, inhale(0.25), T(R), 0.4)
    if 'pull' in o:  # ipe sıçrar, kolunu kaldırıp boncuğu kavrar
        P = o['pull']
        put(SFX, stereo_move(whoosh(0.26, 500, 2400, 0.5), -0.3, 0.1), T(P), 0.12)
        put(SFX, bloop(620, 380, 0.07, 0.3), T(P + 0.22), pan=0.1)
    if 'light' in o:  # ipi çeker, lamba yanar; vampirler cızırdayıp toza döner
        Lt = o['light']
        put(SFX, key_click(0.7), T(Lt - 0.03), pan=-0.1)
        for k, v in ((0.02, 0.3), (0.12, 0.22), (0.27, 0.3)):
            put(SFX, lamp_buzz(0.07), T(Lt + k), v, pan=-0.1)
        put(SFX, stereo_move(whoosh(0.4, 400, 3000, 0.6), -0.3, 0.3), T(Lt), 0.2)
        for i in range(5):
            tb = Lt + 0.12 + i * 0.07
            put(SFX, shriek(2400 - 150 * i), T(tb - 0.04), 0.7, pan=0.2 + 0.15 * (i % 4))
            put(SFX, sizzle(0.5), T(tb), 0.45, pan=0.2 + 0.15 * (i % 4))
        put(SFX, bloop(900, 300, 0.12, 0.25), T(Lt + 0.5), pan=0.4)
    if 'app' in o:  # Cep Defteri: satırlar alt alta
        Ap = o['app']
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(Ap - 0.05), 0.16)
        put(SFX, fm_bell(1318, 0.5, 0.14), T(Ap + 0.1))
        for i, tr in enumerate(o.get('rows', [])):
            put(SFX, ui_tap(0.45), T(tr))
            put(SFX, bloop(500 + 80 * i, 1100 + 120 * i, 0.06, 0.18), T(tr + 0.04))
        if o.get('rows'):
            put(SFX, fm_bell(1568, 0.7, 0.16), T(o['rows'][-1] + 0.3))
    if 'cta' in o:
        cut(o['cta'])
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # pençe "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'lurk' in o:  # komodinin karanlık rafında gözler
        Lk = o['lurk']
        put(SFX, sub(1.0), T(Lk), 0.35)
        put(SFX, pling(392, 0.12, 0.9), T(Lk + 0.02), pan=0.6)
    if 'off' in o:  # lamba söner
        Of = o['off']
        put(SFX, key_click(0.8), T(Of)); put(SFX, sub(0.9), T(Of), 0.6)


def cue_inis(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def roar(d, rise=0.4):  # roket motoru: alçak uğultu ve hışırtı, yavaşça kabarır
        t = tt(d)
        x = lp(noise(d), 240) * 2.4 + bp(noise(d), 400, 1800) * 0.3 + np.sin(2 * np.pi * 41 * t) * 0.25
        env = np.clip(t / rise, 0, 1) * np.clip((d - t) / 0.25, 0, 1)
        return np.tanh(x * 1.2) * env * 0.55

    def beep(f, d=0.1, v=0.2):  # bilgisayar bip'i
        x = wave_(phase(np.full(int(d * SR), float(f))), 'square', 0.5)
        return lp(x, 3200) * adsr(len(x), 0.003, 0.03, 0.8, 0.02) * v

    def quindar(f):  # NASA telsiz bip'i: konuşmanın başında 2525 Hz, sonunda 2475 Hz, 250 ms
        d = 0.25
        return np.sin(2 * np.pi * f * tt(d)) * adsr(int(d * SR), 0.005, 0.02, 0.9, 0.01) * 0.14

    def static(d):  # telsiz cızırtısı
        t = tt(d)
        return bp(noise(d), 1200, 5000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6.5 * t))) * np.sin(np.pi * t / d) ** 0.4 * 0.22

    def alarm2(d, v=0.18):  # uzay alarmı: iki tonlu, yarım saniyelik döngü
        t = tt(d)
        f = np.where((t * 4) % 1 < 0.5, 880.0, 660.0)
        return lp(wave_(phase(f), 'square', 0.5), 3000) * adsr(len(t), 0.01, 0.05, 0.9, 0.05) * v

    def impact():  # meteor çarpması: patlama, ezilen sac, metal tını
        d = 1.0
        x = boom(0.7)[: int(d * SR)].copy()
        c = crunch()
        x[: len(c)] += c * 1.2
        b = fm_bell(196, 0.9, 0.22, ratio=2.41)
        x[: len(b)] += b[: len(x)]
        return x

    def sputter():  # motor öksürür ve susar
        out = np.zeros(int(1.3 * SR))
        for off, v in ((0, 0.9), (0.24, 0.7), (0.52, 0.5), (0.86, 0.32)):
            x = lp(noise(0.13), 700) * expd(0.13, 16) * v * 2.2
            i = int(off * SR)
            out[i : i + len(x)] += x
        out[: int(1.2 * SR)] += np.sin(2 * np.pi * phase(glide(180, 40, 1.2))) * expd(1.2, 2.5) * 0.25
        return out

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi

    # kanca (ve döngüde yeniden): yakıtı biten roket, düşük yakıt alarmı, telsiz cızırtısı
    hk = min(g('launch'), DUR - t0)
    if hk > 0.1:
        put(SFX, alarm2(hk, 0.14), T(0), pan=0.3)
        put(SFX, static(hk), T(0), 0.6, pan=-0.3)
        put(SFX, beep(1320, 0.08, 0.16), T(0.02), pan=0.4)
    if 'launch' in o:  # rampa: gece rüzgârı, uzaktan geri sayım bip'leri
        L = o['launch']
        cut(L)
        put(AMB, wind(g('mc') - L) * 0.5, T(L))
        for k in range(3):
            put(SFX, beep(988, 0.07, 0.12), T(L + 0.25 + k * 0.5), pan=-0.5)
    if 'kaptan' in o:  # Ceviz lomboza yaklaşan kameraya el sallar
        K = o['kaptan']
        put(SFX, stereo_move(whoosh(0.3, 500, 2200, 0.4), -0.3, 0.2), T(K - 0.3), 0.14)
        put(SFX, bloop(520, 1240, 0.07, 0.25), T(K + 0.05))
        put(SFX, chitter(), T(K + 0.12), 0.35)
    if 'moon' in o:  # Ay parlar
        M = o['moon']
        for k, f in enumerate((1568, 2093, 2637)):
            put(SFX, pling(f, 0.1, 0.6), T(M + k * 0.07), pan=0.5)
    if 'ign' in o:  # ateşleme: hışırtı, gürleme kabarır
        I, Lf = o['ign'], g('lift')
        put(SFX, riser(Lf - I + 0.05) * 0.5, T(I))
        put(SFX, roar(g('mc') - I + 0.3, 0.3), T(I), 0.7)
    if 'lift' in o:  # kalkış: patlama, roket gürler
        put(SFX, boom(1.0), T(o['lift']), 0.75)
        put(SFX, crash(0.4), T(o['lift']), pan=0.2)
    if 'mc' in o:  # görev kontrol: fan uğultusu, bilgisayar bip'leri
        Mc, Sp = o['mc'], g('space')
        cut(Mc)
        put(AMB, lp(noise(Sp - Mc), 300) * 0.06, T(Mc))
        tm, k = Mc + 0.2, 0
        while tm < g('count') - 0.1:
            put(SFX, beep([1760, 1318, 2093, 1568][k % 4], 0.05, 0.05), T(tm), pan=-0.6 + 0.4 * (k % 4))
            tm += 0.43 + 0.17 * (k % 3); k += 1
    if 'd14' in o:  # takvim 1'den 14'e akar
        D = o['d14']
        for k in range(13):
            put(SFX, tick(k % 2 == 0, 0.22), T(D + k * 0.04), pan=0.3)
        put(SFX, pling(1568, 0.12, 0.4), T(D + 0.55), pan=0.3)
    for k in ('fuel', 'plan'):  # göstergeler: sayaç ve bip
        if k in o:
            put(SFX, slot_roll(0.45), T(o[k] - 0.12), 0.16, pan=0.4)
            put(SFX, bloop(500, 1300, 0.08, 0.25), T(o[k] + 0.35), pan=0.4)
    if 'ask' in o:  # "Sence yakıt yeter mi?": kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        A, Z = o['ask'], g('zero')
        cut(A)
        t, k = A + 0.3, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniye bip, göstergeler sırayla parlar, son anda nefes
        Cn, Z = o['count'], g('zero')
        cut(Cn)
        for j in range(3):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(Cn + j))
        for j in range(8):
            put(SFX, key_click(0.3), T(Cn + j * 0.375), pan=0.4 if j % 2 else -0.4)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'space' in o:  # uzay: roket gürler, yıldızlar akar
        Sp, D2 = o['space'], g('d22')
        cut(Sp)
        put(SFX, roar(D2 - Sp + 0.1, 0.2), T(Sp), 0.45)
    if 'alert' in o:  # "meteorlar": alarm
        Al = o['alert']
        put(SFX, alarm2(1.6, 0.2), T(Al), pan=-0.2)
        put(SFX, sub(1.0), T(Al), 0.4)
    for i, m in enumerate(o.get('met', [])):  # meteor yaklaşır (vınlama), çarpar, yakıt düşer
        pan = -0.5 if i == 1 else 0.5
        put(SFX, stereo_move(whoosh(0.7, 3000, 300, 0.7), pan, 0.0), T(m - 0.7), 0.4)
        put(SFX, impact(), T(m), 0.75, pan=pan * 0.4)
        put(SFX, bloop(1100, 300, 0.25, 0.2), T(m + 0.3), pan=-0.5)
    if 'd22' in o:  # kokpit: alarm sürer, yakıt boş uyarısı
        D2, Sc = o['d22'], g('sci')
        cut(D2)
        put(SFX, alarm2(Sc - D2, 0.12), T(D2), pan=-0.4)
        put(SFX, buzzer(0.4), T(D2 + 0.05), 0.5)
    if 'houston' in o:  # telsiz: konuşmanın başında ve sonunda NASA bip'i, altında cızırtı
        H = o['houston']
        put(SFX, quindar(2525), T(H - 0.3))
        put(SFX, static(1.75), T(H - 0.05), 0.55)
        put(SFX, quindar(2475), T(H + 1.68))
    if 'dead' in o:  # motor öksürür, ışıklar titrer, kıvılcım
        Dd = o['dead']
        put(SFX, sputter(), T(Dd - 0.05), 0.7)
        put(SFX, crunch(), T(Dd), 0.5, pan=0.4)
        put(SFX, sub(1.0), T(Dd + 0.1), 0.5)
    if 'sci' in o:  # dev ekran araştırmaya geçer
        S = o['sci']
        cut(S)
        put(SFX, beep(1320, 0.06, 0.2), T(S + 0.05)); put(SFX, beep(1760, 0.06, 0.2), T(S + 0.13))
    if 'bars' in o:
        put(SFX, slot_roll(0.8), T(o['bars']), 0.14)
    if 'pct' in o:  # %27: sayaç ve tını
        Pc = o['pct']
        for j in range(10):
            put(SFX, tick(j % 2 == 0, 0.14), T(Pc + 0.5 * (1 - (1 - j / 10) ** 2)), pan=0.3)
        put(SFX, pling(1568, 0.12, 0.5), T(Pc + 0.52), pan=0.3)
    if 'miss' in o:
        put(SFX, stamp(), T(o['miss']), 0.45, pan=0.3)
    if 'app' in o:  # Cep Defteri: kart; yedek yakıt ve günlük yakıt vurgulanır
        Ap = o['app']
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(Ap - 0.05), 0.16)
        put(SFX, fm_bell(1318, 0.5, 0.14), T(Ap + 0.1))
        for k, f0 in (('res', 500), ('day', 620)):
            if k in o:
                put(SFX, ui_tap(0.5), T(o[k]))
                put(SFX, bloop(f0, f0 * 2.4, 0.08, 0.24), T(o[k] + 0.05))
        if 'day' in o:
            put(SFX, fm_bell(1568, 0.7, 0.16), T(o['day'] + 0.3))
    if 'cta' in o:  # Ay yüzeyi: az yerçekiminde yavaş zıplamalar, bayrak dikilir
        C = o['cta']
        cut(C)
        tm = C + 0.06
        while tm < g('off') - 0.3:
            put(SFX, boing(0.3, 0.07), T(tm + 1.08), pan=-0.2)
            tm += 1.1
        if 'flag' in o:
            Fl = o['flag']
            put(SFX, stereo_move(whoosh(0.2, 1800, 500, 0.4), 0.2, 0.0), T(Fl - 0.05), 0.14)
            put(SFX, kick(0.8), T(Fl + 0.18), 0.6); put(SFX, crunch(), T(Fl + 0.18), 0.3)
            put(SFX, flutter(0.4), T(Fl + 0.35), 0.16, pan=0.3)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'streak' in o:  # gökte küçük bir meteor kayar
        put(SFX, stereo_move(whoosh(0.6, 3000, 600, 0.4), 0.6, -0.4), T(o['streak']), 0.18)
    if 'tapf' in o:  # eldivenli pati "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)

def cue_oda(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def beep(f, d=0.1, v=0.2):  # dijital bip
        x = wave_(phase(np.full(int(d * SR), float(f))), 'square', 0.5)
        return lp(x, 3200) * adsr(len(x), 0.003, 0.03, 0.8, 0.02) * v

    def clank(v=0.6):  # asma kilit: kısa metal darbe ve inharmonik tını
        out = np.zeros(int(0.5 * SR))
        x = bp(noise(0.05), 1500, 7000) * expd(0.05, 70) * 0.8
        b = fm_bell(587, 0.5, 0.3, ratio=2.76)
        out[: len(x)] += x
        out[: len(b)] += b[: len(out)]
        return out * v

    def shutter(d=0.32):  # kepenk kalkar: metal sürtünme, tıkırtı, yükselen gıcırtı
        t = tt(d)
        x = bp(noise(d), 600, 3500) * (0.5 + 0.5 * (np.sin(2 * np.pi * 38 * t) > 0)) * 0.6
        x += wave_(phase(glide(180, 420, d)), 'saw') * 0.08
        return lp(x, 4000) * np.sin(np.pi * t / d) ** 0.6

    def slam():  # ağır kepenk iner: patlama, metal, sürgü
        x = boom(0.8)[: int(0.9 * SR)].copy()
        c = clank(0.9)
        x[: len(c)] += c
        k = key_click(0.7)
        i = int(0.16 * SR)
        x[i : i + len(k)] += k
        return x

    def neon(d=0.25):  # neon tabela titreyerek yanar
        t = tt(d)
        x = wave_(phase(np.full(len(t), 120.0)), 'saw') * 0.4 + bp(noise(d), 2000, 6000) * 0.25
        gate = (np.sin(2 * np.pi * 22 * t) > -0.2).astype(float)
        return bp(x, 100, 5000) * gate * np.sin(np.pi * t / d) * 0.6

    def step(v=0.4):  # beton zeminde adım
        return lp(noise(0.07), 700) * expd(0.07, 40) * 1.4 * v

    def ratchet(d=0.45):  # kasa çarkı döner: hızlanıp yavaşlayan tıkırtı
        out = np.zeros(int(d * SR) + int(0.05 * SR))
        tm, k = 0.0, 0
        while tm < d:
            c = tick(k % 2 == 0, 0.45)
            i = int(tm * SR)
            out[i : i + len(c)] += c
            tm += 0.03 + 0.05 * abs(tm / d - 0.5)
            k += 1
        return out

    def hiss(d=0.6):  # kasa kapısı açılır: hava tıslaması
        t = tt(d)
        return hp(noise(d), 3000) * np.sin(np.pi * t / d) ** 0.5 * 0.35

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi

    # kanca (ve döngüde yeniden): son oda; alarm nabzı, saat tikleri, oda uğultusu
    hk = min(g('lobby'), DUR - t0)
    if hk > 0.1:
        put(AMB, lp(noise(hk), 160) * 0.12, T(0))
        put(SFX, beep(880, 0.09, 0.12), T(0.03), pan=0.3)
        for k in range(int(hk / 0.25) + 1):
            put(SFX, tick(k % 2 == 0, 0.18), T(0.06 + k * 0.25), pan=-0.3)
    if 'lobby' in o:  # lobi: kapı zili, afiş
        L = o['lobby']
        cut(L)
        for k, f in enumerate((1318, 1760)):
            put(SFX, pling(f, 0.12, 0.6), T(L + 0.05 + k * 0.12), pan=-0.3)
    if 'ticket' in o:  # "bin lira": fiyat parlar
        Tk = o['ticket']
        put(SFX, bloop(700, 1500, 0.07, 0.22), T(Tk), pan=-0.4)
        put(SFX, pling(2093, 0.1, 0.5), T(Tk + 0.06), pan=-0.4)
    if 'cart' in o:  # sepete ekle: bilet afişten uçar, Karamel 1. odaya koşar
        C = o['cart']
        put(SFX, stereo_move(whoosh(0.35, 800, 2600, 0.5), -0.5, 0.1), T(C - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.08, 0.3), T(C + 0.3))
        put(SFX, fm_bell(1568, 0.5, 0.14), T(C + 0.34))
        for k in range(3):
            put(SFX, step(0.45), T(C + 0.5 + k * 0.2), pan=0.2 * k)
    if 'lock' in o:  # kapı arkasından iner, kilitlenir
        Lk = o['lock']
        put(SFX, slam(), T(Lk), 0.75)
        put(SFX, sub(1.2), T(Lk + 0.05), 0.5)
        put(SFX, buzzer(0.5), T(Lk + 0.12), 0.45)
    if 'warn' in o:  # sepet süresi başlar: iki bip
        W = o['warn']
        for k in range(2):
            put(SFX, beep(1320, 0.07, 0.14), T(W + k * 0.16), pan=0.4)
    for i, f in enumerate(o.get('fees', [])):  # ücret: neon yanar, kasa çalar, sayaç akar, kilit düşer, kepenk kalkar, adımlar
        pan = 0.15 * (i - 1.5)
        put(SFX, neon(0.25), T(f), 0.7, pan=pan)
        put(SFX, cash_register(), T(f + 0.06), 0.3, pan=pan)
        put(SFX, slot_roll(0.35), T(f + 0.04), 0.12, pan=-0.5)
        put(SFX, clank(0.5), T(f + 0.25), pan=0.5)
        put(SFX, shutter(0.32), T(f + 0.3), 0.6, pan=0.5)
        for k in range(2):
            put(SFX, step(0.4), T(f + 0.55 + k * 0.2), pan=0.3)
    if 'last' in o:  # son oda: arkasından kepenk iner, alarm nabzı başlar
        La, Z = o['last'], g('zero')
        cut(La)
        put(SFX, slam(), T(La + 0.25), 0.6)
        tm = La + 0.6
        while tm < min(Z, g('ask')) - 0.2:
            put(SFX, beep(660, 0.12, 0.07), T(tm), pan=0.5)
            tm += 1.0
    if 'ins' in o:  # bilet tepsiye: uçuş ve kâğıt
        I = o['ins']
        put(SFX, stereo_move(whoosh(0.3, 1200, 3000, 0.4), -0.2, 0.4), T(I), 0.14)
        put(SFX, paper_tear(0.12), T(I + 0.28), 0.25, pan=0.4)
        put(SFX, key_click(0.5), T(I + 0.32), pan=0.4)
    if 'total' in o:  # "bin üç yüz yirmi": ekran sayar ve vurur
        To = o['total']
        put(SFX, slot_roll(0.55), T(To - 0.55), 0.13, pan=0.4)
        put(SFX, stamp(), T(To), 0.5, pan=0.3)
        put(SFX, sub(1.0), T(To), 0.45)
        put(SFX, buzzer(0.3), T(To + 0.05), 0.3, pan=0.3)
    if 'ask' in o:  # soru: kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        A, Z = o['ask'], g('zero')
        t, k = A + 0.3, 0
        while t < Z - 0.1:
            put(SFX, thump(0.72), T(t)); put(SFX, thump(0.48), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniye bip, pati düğmeler arasında, son anda nefes
        Cn, Z = o['count'], g('zero')
        cut(Cn)
        for j in range(3):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(Cn + j))
        for j in range(8):
            put(SFX, key_click(0.3), T(Cn + j * 0.375), pan=0.4 if j % 2 else -0.4)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # ÖDE: düğme, kasa, onay; çark döner, kasa kapısı tıslayarak açılır, ışığa dalış
        Z, Ex = o['zero'], g('exit')
        put(SFX, ui_tap(0.8), T(Z))
        put(SFX, cash_register(), T(Z + 0.03), 0.55)
        put(SFX, fm_bell(1568, 0.8, 0.2), T(Z + 0.08))
        put(SFX, pling(2093, 0.12, 0.6), T(Z + 0.14), pan=0.3)
        put(SFX, ratchet(0.4), T(Z + 0.1), 0.6, pan=-0.2)
        put(SFX, creak(0.5), T(Z + 0.35), 0.45, pan=-0.3)
        put(SFX, hiss(0.6), T(Z + 0.35), 0.8, pan=-0.3)
        put(SFX, riser(Ex - Z - 0.45), T(Z + 0.45), 0.35)
    if 'exit' in o:  # sokak: rüzgâr, uzaktan şehir; sırayla çıkan adımlar
        Ex, S = o['exit'], g('sci')
        put(AMB, wind(g('app') - Ex) * 0.35, T(Ex))
        put(AMB, lp(noise(g('app') - Ex), 300) * 0.05, T(Ex))
        for i in range(4):
            for k in range(2):
                put(SFX, step(0.35), T(Ex + 0.1 + i * 0.36 + k * 0.17), pan=-0.4 + 0.25 * i)
    for i, b in enumerate(o.get('bub', [])):  # "Buraya kadar geldim zaten": balon ve konuşanın sesi
        who = ['karamel', 'ceviz', 'diken', 'pamuk'][i]
        put(SFX, bloop(620, 980, 0.05, 0.22), T(b))
        put(SFX, mascot_voice(who), T(b + 0.05), 0.5, pan=[-0.5, 0.5, -0.15, 0.2][i])
    if 'sci' in o:  # skor tablosu yanar
        S = o['sci']
        cut(S, -0.3, 0.3)
        put(SFX, beep(1320, 0.06, 0.18), T(S + 0.35)); put(SFX, beep(1760, 0.06, 0.18), T(S + 0.43))
    for b in o.get('bars', []):
        put(SFX, slot_roll(0.6), T(b), 0.13)
    if 'pct' in o:  # %21: sayaç ve tını
        Pc = o['pct']
        for j in range(10):
            put(SFX, tick(j % 2 == 0, 0.14), T(Pc + 0.45 * (1 - (1 - j / 10) ** 2)), pan=0.3)
        put(SFX, pling(1568, 0.12, 0.5), T(Pc + 0.48), pan=0.3)
    if 'app' in o:  # Cep Defteri: Plan ekle
        Ap = o['app']
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(Ap - 0.05), 0.16)
        put(SFX, fm_bell(1318, 0.5, 0.14), T(Ap + 0.1))
    if 'tapd' in o:
        put(SFX, ui_tap(0.6), T(o['tapd']))
    if 'strike' in o:  # eski tutarın üstü çizilir
        put(SFX, paper_tear(0.22), T(o['strike']), 0.3, pan=-0.2)
    if 'tag' in o:
        put(SFX, bloop(560, 1200, 0.07, 0.24), T(o['tag']))
    if 'fix' in o:  # 1.320 yazılır
        for k in range(5):
            put(SFX, key_click(0.45), T(o['fix'] + k * 0.07), pan=0.1 * (k - 2))
    if 'save' in o:
        Sv = o['save']
        put(SFX, fm_bell(1568, 0.7, 0.16), T(Sv))
        put(SFX, pling(2093, 0.1, 0.5), T(Sv + 0.06), pan=0.3)
    if 'cta' in o:  # konser: tezahürat, konfeti
        C = o['cta']
        cut(C)
        put(SFX, popper(), T(C + 0.1), 0.6)
        put(SFX, applause(2.4), T(C), 0.5)
        whistle(T(C + 0.3), SFX, [(0, 84, 0.12), (0.14, 88, 0.3)])
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # dokunuş "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)

def cue_bot(t0, skip=0, o=None):
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def beep(f, d=0.1, v=0.2):  # film geri sayımı biplemesi
        x = np.sin(2 * np.pi * f * tt(d))
        return x * adsr(len(x), 0.003, 0.03, 0.8, 0.02) * v

    def squelch(v=0.5):  # delik bottan su: ıslak şapırtı
        d = 0.16
        x = sweep_bp(noise(d), np.linspace(1500, 450, int(d * SR)), q=2.5) * 1.8
        b = np.sin(2 * np.pi * phase(glide(420, 150, 0.09))) * expd(0.09, 26) * 0.6
        x[: len(b)] += b
        return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 0.5 * v

    def plop(v=0.3):  # damla
        return np.sin(2 * np.pi * phase(glide(900, 1700, 0.05))) * expd(0.05, 50) * v

    def projector(d):  # film makinesi: saniyede 18 tık ve motor uğultusu
        n = int(d * SR)
        out = lp(noise(d), 240) * 0.3
        c = hp(noise(0.004), 2500) * np.exp(-np.arange(int(0.004 * SR)) / (0.0008 * SR))
        for k in range(int(d * 18)):
            i = int(k / 18 * SR)
            out[i : i + len(c)] += c[: n - i] * (0.45 if k % 2 else 0.3)
        return out

    def rustle(d=0.22):  # kumaş hışırtısı (cep)
        t = tt(d)
        return bp(noise(d), 1200, 5000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 23 * t) > 0)) * np.sin(np.pi * t / d) * 0.5

    def thud(v=0.6):  # kutu kaldırıma düşer
        x = lp(noise(0.12), 400) * expd(0.12, 22) * 2.2
        k = kick(0.8)
        x[: min(len(x), len(k))] += k[: len(x)] * 0.6
        return x * v

    def poof(v=0.5):  # duman bulutu: yumuşak hava
        x = bp(noise(0.35), 300, 2500) * expd(0.35, 7) * 1.4
        b = bloop(300, 900, 0.08, 0.3)
        x[: len(b)] += b
        return x * v

    def sneeze():  # "ha… hap-ŞU!" (patlama 0,36 sn'de)
        out = np.zeros(int(0.9 * SR))
        a = inhale(0.34)
        out[: len(a)] += a * 1.2
        b = voice([360, 520, 280], [(750, 1250), (700, 1300), (360, 900)], 0.3, kind='saw', breath=0.7, v=0.45)
        n = bp(noise(0.24), 1500, 7000) * expd(0.24, 9) * 0.9
        i = int(0.36 * SR)
        out[i : i + len(b)] += b
        out[i : i + len(n)] += n
        return out

    def shimmer(d=0.9):  # renk gelir: yükselen çan arpeji ve parıltı
        out = np.zeros(int((d + 1.0) * SR))
        for k, m in enumerate([72, 76, 79, 84, 88, 91, 96]):
            b = fm_bell(freq(m), 0.9, 0.12, ratio=2.0)
            i = int(k * d / 7 * SR)
            out[i : i + len(b)] += b[: len(out) - i]
        r = riser(d)
        out[: len(r)] += r * 0.4
        return out

    def splash_snd():  # su birikintisine zıplama
        x = bp(noise(0.45), 500, 6000) * expd(0.45, 8) * 1.6
        for k in range(5):
            p_ = plop(0.25)
            i = int((0.05 + k * 0.06) * SR)
            x[i : i + len(p_)] += p_
        return x

    cut = lambda t, a=0.2, b=-0.2: put(SFX, stereo_move(whoosh(0.28, 2400, 500, 0.5), a, b), T(t - 0.08), 0.16)  # plan kesmesi
    iris = lambda t: put(SFX, stereo_move(whoosh(0.4, 500, 1800, 0.45), -0.3, 0.3), T(t - 0.22), 0.18)  # iris kapanıp açılır

    # sepya bölümler: film makinesi tıkırtısı; yağmur (kanca, vitrin, ıslak ayaklar, ders) ve montajda rüzgâr
    film_end = min(g('color') + 0.4, DUR - t0)
    put(AMB, projector(film_end), T(0), 0.35)
    if g('off') < DUR - t0:
        put(AMB, projector(DUR - t0 - g('off')), T(g('off')), 0.35)
    for a, b in ((0, g('mont')), (g('last'), g('news')), (g('lesson'), g('app')), (g('off'), DUR - t0)):
        b = min(b, DUR - t0)
        if b - a > 0.1:
            put(AMB, rain(b - a) * 0.6, T(a))
    if g('mont') < 99:
        put(AMB, wind(g('last') - g('mont')) * 0.5, T(g('mont')))
    if g('cta') < 99:
        put(AMB, wind(g('off') - g('cta')) * 0.35, T(g('cta')))

    # kanca (ve döngüde yeniden): delik botun tabanı her açılışta şapırdar (konuşmanın altında kalsın: kısık)
    for a, b in ((0, min(g('shop'), DUR - t0)), (g('off'), DUR - t0)):
        tm = a + 0.31 - (a % 0.62)
        while tm < b - 0.05:
            put(SFX, squelch(0.3), T(tm), pan=-0.25)
            tm += 0.62
    # kanca: suçlayan el dürter (kumaş tıkı), "değil"de kadrajdan çekilir; kamera geri açılır, Diken gelir, kartlar açılır
    for j in o.get('jabs', []):
        put(SFX, lp(noise(0.05), 900) * expd(0.05, 50) * 0.5, T(j + 0.06), pan=0.3)
    if 'yank' in o:
        put(SFX, stereo_move(whoosh(0.3, 700, 2600, 0.5), 0.2, 0.9), T(o['yank']), 0.18)
    if 'pull' in o:
        put(SFX, whoosh(0.7, 1800, 400, 0.4), T(o['pull']), 0.1)
    if 'dkin' in o:
        for k in range(3):
            put(SFX, lp(noise(0.06), 700) * expd(0.06, 40) * 0.6, T(o['dkin'] + k * 0.2), pan=0.5)
    hc = o.get('hcards', [])
    if len(hc) >= 2:
        put(SFX, pling(1318, 0.14, 0.4), T(hc[0]), pan=0.4)
        put(SFX, woodblock(False), T(hc[1]), 0.7, pan=-0.2)
        put(SFX, pling(1760, 0.14, 0.45), T(hc[1] + 0.03), pan=-0.2)
    if 'shop' in o:  # 1. kış: iris, dükkân zili; eski bot hafifçe şapırdar
        Sh = o['shop']
        iris(Sh)
        for k, f in enumerate((1568, 2093)):
            put(SFX, fm_bell(f, 0.6, 0.12, ratio=3.1), T(Sh + 0.12 + k * 0.1), pan=0.4)
        tm = Sh + 0.35
        while tm < g('ask') - 0.1:
            put(SFX, squelch(0.18), T(tm), pan=-0.3)
            tm += 0.7
    tg = o.get('tags', [])
    for i, t in enumerate(tg):  # fiyat ve dayanma süresi söylendiği anda: kartlar
        if i == 1:
            put(SFX, woodblock(False), T(t), 0.8, pan=-0.2)
        elif i == 3:
            for k in range(2):
                put(SFX, fm_bell(2093, 0.5, 0.12), T(t + k * 0.11), pan=0.3)
        else:
            put(SFX, pling(1318 if i == 0 else 1760, 0.16, 0.5), T(t), pan=-0.2 if i == 0 else 0.3)
    if 'ask' in o:  # soru: kalp atışı başlar ve hızlanır (value.js ile aynı takvim)
        A, Z = o['ask'], g('zero')
        t, k = A + 0.3, 0
        while t < Z - 0.1:
            put(SFX, thump(0.72), T(t)); put(SFX, thump(0.48), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: film geri sayımı biplemeleri, spot iki bot arasında, son anda nefes
        Cn, Z = o['count'], g('zero')
        cut(Cn)
        for j in range(3):
            put(SFX, beep(1000 if j < 2 else 1320, 0.12, 0.22), T(Cn + j))
        for j in range(8):
            put(SFX, key_click(0.28), T(Cn + j * 0.375), pan=0.4 if j % 2 else -0.4)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'pocket' in o:  # cepler dışarı, güve uçar
        P = o['pocket']
        put(SFX, rustle(0.2), T(P), pan=-0.3); put(SFX, rustle(0.2), T(P + 0.08), pan=0.3)
        put(SFX, flutter(1.1), T(P + 0.12), 0.7, pan=-0.4)
    if 'din' in o:  # Diken gelir: adımlar ve ıslık
        D = o['din']
        for k in range(3):
            put(SFX, lp(noise(0.06), 700) * expd(0.06, 40) * 0.6, T(D + k * 0.18), pan=0.5)
        whistle(T(D + 0.1), SFX, [(0, 79, 0.1), (0.12, 84, 0.22)])
    if 'wallet' in o:  # cüzdan açılır: 1.200 TL
        W_ = o['wallet']
        put(SFX, rustle(0.12), T(W_ - 0.05))
        put(SFX, bloop(500, 300, 0.12, 0.3), T(W_ + 0.02))
    if 'no' in o:  # YETMEZ damgası
        put(SFX, stamp(), T(o['no']), 0.55, pan=0.3)
        put(SFX, buzzer(0.25), T(o['no'] + 0.05), 0.3, pan=0.3)
    for key, v, pan in (('dbuy', 0.5, 0.4), ('fbuy', 0.35, -0.2)):  # vitrinden ayaklara uçan bot, kasa, duman
        if key in o:
            B = o[key]
            put(SFX, stereo_move(whoosh(0.32, 900, 2600, 0.5), 0.4, pan), T(B - 0.32), 0.18)
            put(SFX, cash_register(), T(B), v, pan=pan)
            put(SFX, poof(0.45), T(B), pan=pan)
    if 'mont' in o:  # montaj: film hızlanır
        put(SFX, riser(0.35), T(o['mont'] - 0.1), 0.25)
    wins = o.get('winters', [])
    breaks = [w - 0.24 for w in wins] + ([g('last')] if 'last' in o else [])
    for b in breaks:  # bot patlar: yırtılma ve şapırtı
        put(SFX, paper_tear(0.12), T(b), 0.35, pan=-0.2)
        put(SFX, squelch(0.5), T(b + 0.06), pan=-0.2)
    for i, w in enumerate(wins):  # kutu düşer, kaldırıma çarpar, duman, kasa; eski çift yığına uçar; kış kartı
        put(SFX, stereo_move(whoosh(0.2, 2400, 600, 0.5), 0, -0.1), T(w - 0.2), 0.14)
        put(SFX, thud(0.55), T(w))
        put(SFX, poof(0.35), T(w + 0.02))
        put(SFX, cash_register(), T(w + 0.04), 0.22)
        put(SFX, stereo_move(whoosh(0.3, 700, 1800, 0.4), -0.1, -0.7), T(w + 0.05), 0.12)
        put(SFX, fm_bell(1318, 0.35, 0.08), T(w + 0.01), pan=-0.5)
        if i == 1:  # 3.000 = 3.000
            put(SFX, fm_bell(1568, 0.6, 0.14, ratio=2.0), T(w + 0.12)); put(SFX, fm_bell(1568, 0.6, 0.14, ratio=2.0), T(w + 0.12), pan=0.5)
        if i == 2:  # Fıstık geçer
            put(SFX, boing(0.4, 0.35), T(w + 0.1), pan=-0.3)
    if 'last' in o:
        put(SFX, woodblock(False), T(g('last') + 0.12), 0.6)
    s5 = o.get('sum', [])
    if len(s5) == 2:  # "5.000" kasa, "3.000" çan
        put(SFX, cash_register(), T(s5[0]), 0.3, pan=-0.3)
        put(SFX, fm_bell(1568, 0.5, 0.1), T(s5[1]), pan=0.4)
    if 'wet' in o:  # ıslak ayaklar: şapırtılar ve damlalar
        Wt, Sn = o['wet'], g('sneeze')
        tm = Wt + 0.31 - (Wt % 0.62)
        while tm < Sn - 0.4:
            put(SFX, squelch(0.5), T(tm), pan=-0.1)
            put(SFX, plop(0.18), T(tm + 0.12), pan=rng.uniform(-0.4, 0.4))
            tm += 0.62
    if 'sneeze' in o:
        put(SFX, sneeze(), T(o['sneeze'] - 0.36), 0.8)
    if 'paper' in o:  # rüzgârla gelen gazete yüzüne yapışır
        Pp = o['paper']
        put(SFX, flutter(0.45), T(Pp - 0.4), 0.6, pan=0.5)
        put(SFX, lp(noise(0.08), 2500) * expd(0.08, 30) * 1.4, T(Pp))
    if 'news' in o:  # gazete dönerek gelir
        Nw = o['news']
        put(SFX, stereo_move(whoosh(0.5, 300, 2200, 0.6), -0.6, 0.6), T(Nw), 0.3)
        for m in (57, 64, 69, 73, 76):
            put(SFX, piano(m, 0.9, 0.22), T(Nw + 0.48))
    for b in o.get('bars', []):
        put(SFX, slot_roll(0.5), T(b), 0.12)
    if 'rolls' in o:
        put(SFX, bloop(400, 900, 0.07, 0.25), T(o['rolls'])); put(SFX, bloop(500, 1100, 0.07, 0.25), T(o['rolls'] + 0.15))
    if 'pct' in o:  # +%6 damgası
        put(SFX, stamp(), T(o['pct']), 0.5, pan=0.3)
        put(SFX, pling(1568, 0.12, 0.5), T(o['pct'] + 0.08), pan=0.3)
    if 'cash' in o:
        put(SFX, piano(45, 1.0, 0.25), T(o['cash']))
    if 'lesson' in o:  # ders: iris, gazete düşer
        iris(o['lesson'])
        put(SFX, flutter(0.4), T(o['lesson'] + 0.05), 0.5, pan=-0.4)
    if 'head' in o:  # "akılda": düşünme
        put(SFX, woodblock(True), T(o['head'])); put(SFX, woodblock(True), T(o['head'] + 0.14))
    if 'phone' in o:  # "cepte": cepten telefon
        put(SFX, rustle(0.15), T(o['phone'] - 0.05))
        put(SFX, notif_ding(), T(o['phone'] + 0.12), 0.5)
    if 'color' in o:  # film renklenir
        put(SFX, shimmer(0.8), T(o['color'] - 0.25), 0.7)
    if 'app' in o:
        put(SFX, stereo_move(whoosh(0.3, 600, 2600, 0.5), 0.4, -0.2), T(o['app'] - 0.05), 0.16)
    for i, st in enumerate(o.get('steps', [])):  # azar azar: her 500 TL'de bir para
        put(SFX, pling(freq(84 + [0, 2, 4, 5, 7, 9][i % 6]), 0.13, 0.4), T(st), pan=-0.3 + 0.12 * i)
        put(SFX, clink(), T(st - 0.02), 0.5)
    if 'reach' in o:  # hedef tamam
        R = o['reach']
        for m in (79, 83, 86, 91):
            put(SFX, fm_bell(freq(m), 0.9, 0.1, ratio=2.0), T(R))
        put(SFX, popper(), T(R + 0.05), 0.4)
    if 'cta' in o:  # renkli 6. kış: iris, zıplama, sıçrama, miyav
        C = o['cta']
        iris(C)
        whistle(T(C + 0.15), SFX, [(0, 76, 0.1), (0.12, 79, 0.1), (0.24, 84, 0.25)])
    if 'splash' in o:
        Sp = o['splash']
        put(SFX, slide_whistle(400, 1200, 0.35), T(Sp - 0.42), 0.5)
        put(SFX, splash_snd(), T(Sp), 0.7)
        put(SFX, mascot_voice('fistik'), T(Sp + 0.15), 0.45, pan=-0.2)
        put(SFX, applause(1.4), T(Sp + 0.1), 0.35)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # dokunuş "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'off' in o:  # döngü: iris, yeniden kanca
        iris(o['off'])


def cue_cal(t0, skip=0, o=None):
    """Paylaş mı, çal mı? (yarışma stüdyosu): şalter, ekran tıkları, kalp atışı, 3 sn sayım, kart açılışları, ihanet. Takvim karar.js'teki SCENES.cal ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def thump(v):  # kalp: alt vuruş + telefon hoparlöründe de duyulan üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def gasp(d=0.7):  # seyirci: topluca nefes çeker, ardından uğultu
        t = tt(d)
        return sweep_bp(noise(d), 500 + 1800 * (t / d) ** 0.5, q=1.2) * np.sin(np.pi * (t / d) ** 0.6) * 0.5

    def flip(v=0.3):  # ekrandaki kart döner
        return whoosh(0.16, 700, 3200, 0.7) * v

    if 'rules' in o:
        R, RV = o['rules'], o.get('reveal', 1.3)
        # karanlık stüdyo, spot altında 1.000 TL: alt vuruş ve desteden geçen parıltı
        put(SFX, sub(1.2), T(0.02), 0.55)
        put(SFX, pling(2093, 0.12, 0.4), T(0.45), pan=0.15)
        # stüdyo ışıkları şalterle yanar; PAYLAŞ ve ÇAL düğmeleri sırayla parlar
        put(SFX, key_click(0.7), T(RV - 0.04)); put(SFX, slam_hit(0.6), T(RV - 0.02), 0.25); put(SFX, sub(1.0), T(RV - 0.02), 0.5)
        put(SFX, whoosh(0.35, 3000, 300, 0.7), T(RV - 0.08), 0.28)
        put(SFX, pling(1318, 0.12, 0.35), T(RV + 0.12), pan=-0.3)
        put(SFX, bloop(330, 160, 0.18, 0.2), T(RV + 0.7), pan=0.3)
        # kurallar ekrana sırayla düşer
        put(SFX, stereo_move(whoosh(0.25, 500, 2500, 0.6), -0.2, 0.2), T(R - 0.1), 0.18)
        put(SFX, fm_bell(1047, 0.7, 0.16), T(R + 0.05))
    if 'r2' in o:
        put(SFX, bloop(520, 1100, 0.07, 0.2), T(o['r2']), pan=-0.2); put(SFX, pling(1568, 0.1, 0.3), T(o['r2'] + 0.08), pan=-0.2)
    if 'r3' in o:  # "ikisi de sıfır": satır iki kez kırmızı yanar
        R3 = o['r3']
        put(SFX, bloop(330, 160, 0.16, 0.24), T(R3))
        for k in range(3):
            put(SFX, buzzer(0.07), T(o.get('zeroAt', R3 + 0.5) + k * 0.2), 0.22)
    if 'promise' in o:  # Ceviz yakın plan: balon pat diye açılır
        P = o['promise']
        put(SFX, stereo_move(whoosh(0.3, 2000, 400, 0.6), 0.3, -0.3), T(P - 0.12), 0.22)
        put(SFX, bloop(420, 980, 0.08, 0.3), T(o.get('say', P + 0.25)), pan=-0.2)
    if 'trust' in o:  # Pamuk inanır
        put(SFX, stereo_move(whoosh(0.22, 500, 2500, 0.6), -0.3, 0.3), T(o['trust'] - 0.1), 0.18)
        put(SFX, pling(1760, 0.1, 0.3), T(o['trust'] + 0.1), pan=0.3)
    if 'ask' in o:  # "Sen Pamuk olsan?": alt vuruş; kalp atışı hızlanır (karar.js'teki nabızla aynı takvim)
        A, Z = o['ask'], o['zero']
        put(SFX, sub(1.0), T(A - 0.03), 0.55)
        t, k = A + 0.2, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniyede bip, aralarda saat tıkı, son anda nefes
        C, Z = o['count'], o['zero']
        n = int(round(Z - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # iki düğmeye aynı anda basılır; kamera ekrana döner
        Z = o['zero']
        put(SFX, ui_tap(0.7), T(Z), pan=0.4); put(SFX, ui_tap(0.7), T(Z + 0.03), pan=-0.4)
        put(SFX, sub(0.8), T(Z), 0.6)
        put(SFX, stereo_move(whoosh(0.3, 400, 2600, 0.6), 0.3, 0.0), T(Z + 0.05), 0.2)
        put(SFX, drumroll(max(0.3, o.get('pf', Z + 0.5) - Z - 0.12)), T(Z + 0.1), 0.22)
    if 'pf' in o:  # Pamuk'un kartı: PAYLAŞ (zil)
        P = o['pf']
        put(SFX, flip(), T(P), pan=0.3)
        put(SFX, fm_bell(1568, 0.9, 0.24), T(P + 0.16), pan=0.3); put(SFX, pling(2093, 0.12, 0.5), T(P + 0.22), pan=0.3)
        if 'cf' in o:
            put(SFX, drumroll(max(0.3, o['cf'] - P - 0.5)), T(P + 0.45), 0.3)
    if 'cf' in o:  # Ceviz'in kartı: ÇAL! çarpma, büzer, seyirci nefesini tutar
        C = o['cf']
        put(SFX, flip(), T(C), pan=-0.3)
        put(SFX, slam_hit(0.8), T(C + 0.15), 0.9); put(SFX, sub(1.3), T(C + 0.15), 0.9)
        put(SFX, buzzer(0.3), T(C + 0.16), 0.5)
        put(SFX, gasp(0.8), T(C + 0.3), 0.5)
    if 'win' in o:  # para Ceviz'e kayar, kasa sesi; deftere yazılır
        W = o['win']
        put(SFX, stereo_move(whoosh(0.4, 2400, 500, 0.6), 0.1, -0.5), T(W - 0.05), 0.2)
        put(SFX, flutter(0.5), T(W + 0.05), 0.3, pan=-0.3)
        put(SFX, cash_register(), T(W + 0.42), 0.3, pan=-0.4)
        for i in range(4):
            put(SFX, key_click(0.15), T(W + 0.32 + i * 0.11), pan=0.0)
        put(SFX, slide_whistle(900, 300, 0.5), T(W + 0.55), 0.35, pan=0.4)  # Pamuk'un kalbi kırılır
        put(SFX, bloop(600, 240, 0.14, 0.22), T(W + 0.95), pan=0.4)
    if 'sad' in o:
        put(SFX, stereo_move(whoosh(0.22, 500, 2500, 0.6), -0.3, 0.3), T(o['sad'] - 0.1), 0.16)
    if 'sci' in o:  # ekranda gerçek yarışma: on kişi belirir
        S = o['sci']
        put(SFX, stereo_move(whoosh(0.35, 400, 3000, 0.6), 0.3, -0.1), T(S - 0.08), 0.2)
        for i in range(5):
            put(SFX, bloop(500 + 80 * i, 900 + 120 * i, 0.05, 0.1), T(S + 0.12 + i * 0.08), pan=-0.6 + 0.3 * i)
    if 'half' in o:  # beşi kırmızıya döner (ÇAL), beşi yeşile (PAYLAŞ)
        H = o['half']
        for j in range(5):
            put(SFX, bloop(420, 220, 0.09, 0.14), T(H + j * 0.1), pan=-0.5 + 0.25 * j)
        put(SFX, pling(1175, 0.12, 0.4), T(H + 0.65))
    if 'lesson' in o:  # Ceviz paraya sarılmış
        L = o['lesson']
        put(SFX, stereo_move(whoosh(0.3, 2000, 400, 0.6), 0.2, -0.3), T(L - 0.1), 0.2)
        put(SFX, cash_register(), T(L + 0.15), 0.2, pan=-0.3)
    if 'l2' in o:  # Pamuk'un spotu şalterle söner; ekranda oyunun adı; cırcır böcekleri
        L = o['l2']
        for k in range(3):
            put(SFX, bloop(700 - 60 * k, 900 - 60 * k, 0.05, 0.14), T(L - 0.45 + k * 0.2), pan=0.3 + 0.2 * k)
        put(SFX, key_click(0.7), T(L - 0.02), pan=0.4); put(SFX, sub(0.9), T(L), 0.5)
        put(SFX, fm_bell(659, 1.0, 0.2), T(L + 0.1))
        put(SFX, crickets(max(0.6, o.get('cta', L + 1.8) - L - 0.5)), T(L + 0.4), 1.2, pan=0.3)
    if 'cta' in o:  # soru: Pamuk döner, para ortada toplanır, kartlar kapanır
        C = o['cta']
        put(SFX, key_click(0.5), T(C - 0.02), pan=0.4)
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.3), pan=0.1)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # Pamuk'un patisi "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'dim' in o:  # stüdyo ışıkları söner; döngü karanlık stüdyoya döner
        put(SFX, key_click(0.4), T(o['dim'])); put(SFX, sub(0.8), T(o['dim'] + 0.02), 0.3)


def cue_mezat(t0, skip=0, o=None):
    """Mezat salonu: spot şalterleri, kürek savuruşu, LED pano tıkları, tokmak. Teklif takvimi value.js'teki SCENES.mezat ile aynı."""
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def clunk(v=0.5):  # spot yanar/söner: ağır şalter + metal tık
        x = np.sin(2 * np.pi * phase(glide(90, 45, 0.16))) * expd(0.16, 18) * 0.9
        c = bp(noise(0.03), 1800, 6000) * expd(0.03, 120) * 0.6
        x[: len(c)] += c
        return x * v

    def knock(v=0.7):  # tokmak takoza: tahta gövde + çıt
        d = 0.22
        x = np.sin(2 * np.pi * phase(glide(240, 150, d))) * expd(d, 22) * 0.9 + bp(noise(d), 700, 2600) * expd(d, 45) * 0.7
        x[: int(0.004 * SR)] += 0.6
        return np.tanh(x * 1.6) * v

    def led(v=0.16):  # panoda rakam döner
        return wave_(phase(np.full(int(0.03 * SR), 2400.0)), 'square') * expd(0.03, 90) * v

    def paddle(v=0.3):  # kürek havayı yarar
        return whoosh(0.14, 600, 2800, 0.6) * v

    def crackle(d=0.9):  # alev: hışırtı + çıtırtı
        n = int(d * SR)
        x = lp(noise(d), 2500)[:n] * 0.25 * np.sin(np.pi * np.linspace(0, 1, n))
        for _ in range(int(d * 40)):
            i = int(rng.integers(0, n - 400))
            x[i : i + 300] += bp(noise(0.01), 1500, 7000)[:300] * np.exp(-np.arange(300) / 40) * rng.uniform(0.2, 0.7)
        return x

    def marker(d=0.4):  # kartta yazı
        n = int(d * SR)
        x = bp(noise(d), 2000, 6000)[:n] * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)) * 0.25
        return x * np.sin(np.pi * np.linspace(0, 1, n))

    def bid(t, w, v, hot=0.0):  # teklif: kürek kalkar, sayı (tutarla tizleşen) ve pano tıkı
        pan = -0.5 if w == 0 else 0.5
        put(SFX, paddle(0.28 + 0.1 * hot), T(t - 0.06), pan=pan)
        f = 380 + 2.6 * v
        put(SFX, bloop(f, f * 1.5, 0.06, 0.2 + 0.06 * hot), T(t), pan=pan * 0.6)
        put(SFX, led(0.14), T(t + 0.02))

    # açılış: karanlıkta orta spot, fanusta parıltı
    put(SFX, clunk(0.55), T(0.02))
    put(SFX, np.sin(2 * np.pi * phase(glide(65, 32, 1.1))) * expd(1.1, 3) * 0.5, T(0.03))
    put(SFX, pling(2093, 0.12, 0.4), T(0.45), pan=0.1)
    if 'reveal' in o:  # yan spotlar yanar, salon açılır, pano yanar, kürekler kalkar
        R = o['reveal']
        put(SFX, clunk(0.5), T(R), pan=-0.5); put(SFX, clunk(0.5), T(R + 0.08), pan=0.5)
        put(SFX, whoosh(0.35, 3000, 300, 0.7), T(R - 0.05), 0.3)
        for k in range(3):
            put(SFX, led(0.12), T(R + 0.05 + 0.05 * k))
        put(SFX, paddle(0.3), T(R + 0.2), pan=-0.4); put(SFX, paddle(0.3), T(R + 0.27), pan=0.4)
        put(SFX, bloop(500, 900, 0.06, 0.16), T(R + 0.42), pan=-0.4); put(SFX, bloop(520, 940, 0.06, 0.16), T(R + 0.48), pan=0.4)
    if 'rules' in o:
        put(SFX, stereo_move(whoosh(0.22, 500, 2500, 0.6), 0.1, 0.4), T(o['rules'] - 0.05), 0.18)
    if 'alir' in o:  # Karamel: ALIR
        put(SFX, fm_bell(1047, 0.7, 0.2), T(o['alir']), pan=0.4)
        put(SFX, bloop(600, 1200, 0.06, 0.18), T(o['alir'] + 0.02), pan=0.4)
    if 'dp' in o:
        put(SFX, stereo_move(whoosh(0.25, 2400, 500, 0.6), 0.4, -0.4), T(o['dp'] - 0.05), 0.18)
    if 'oder' in o:  # Fıstık: ÖDER damgası
        put(SFX, stamp(), T(o['oder']), 0.4, pan=-0.4)
        put(SFX, buzzer(0.1), T(o['oder'] + 0.03), 0.18, pan=-0.4)
    if 'bos' in o:  # eli boş
        for k in range(2):
            put(SFX, buzzer(0.07), T(o['bos'] + 0.02 + 0.2 * k), 0.2, pan=-0.4)
    if 'bid' in o:  # teklif yağmuru: 10 → 100
        B = o['bid']
        for d, w, v in ((0, 1, 10), (0.15, 0, 20), (0.3, 1, 40), (0.45, 0, 60), (0.6, 1, 80), (0.75, 0, 90), (0.93, 1, 100)):
            bid(B + d, w, v)
    if 'fire' in o:  # Fıstık'ın 90'ı yanar
        Fi = o['fire']
        put(SFX, whoosh(0.4, 300, 1800, 0.8), T(Fi - 0.05), 0.4, pan=-0.3)
        put(SFX, crackle(1.0), T(Fi), 0.5, pan=-0.3)
    if 'ask' in o:  # "Sen Fıstık olsan?": alt vuruş, kalp atışı (sayımda hızlanır)
        A, D = o['ask'], g('dec')
        put(SFX, np.sin(2 * np.pi * phase(glide(65, 30, 1.0))) * expd(1.0, 3) * 0.5, T(A - 0.03))
        t, k = A + 0.2, 0
        while t < D - 0.1:
            put(SFX, thump(0.75), T(t)); put(SFX, thump(0.5), T(t + 0.16))
            t += max(0.42, 0.66 - 0.03 * k); k += 1
    if 'count' in o:  # SATIYORUM 3·2·1: tokmak kalkar; her saniye pano biplemesi, arada saat tıkı; sonda nefes
        C, D = o['count'], g('dec')
        put(SFX, whoosh(0.3, 400, 2000, 0.5), T(C - 0.35), 0.22, pan=0.2)
        for j in range(int(round(D - C))):
            put(SFX, pluck(81 if j < 2 else 86, 0.14, 'square', 0.5, cut=4000, v=0.28), T(C + j))
            put(SFX, led(0.14), T(C + j + 0.01))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(D - 0.32), 0.6)
    if 'dec' in o:  # ARTIR! ve tırmanma: teklifler sıklaşır, kalp hızlanır, yükselen gerilim
        D = o['dec']
        put(SFX, fm_bell(1568, 0.6, 0.22), T(D + 0.02), pan=-0.4)
        put(SFX, riser(2.2), T(D + 0.2), 0.45)
        for d, w, v in ((0, 0, 110), (0.4, 1, 120), (0.75, 0, 140), (1.05, 1, 160), (1.3, 0, 180), (1.53, 1, 190), (1.75, 0, 200)):
            bid(D + d, w, v, hot=d / 1.75)
        t = D + 0.1
        while t < g('sold') - 0.3:
            put(SFX, thump(0.8), T(t)); put(SFX, thump(0.55), T(t + 0.14))
            t += 0.36
    if 'drop' in o:  # Karamel pes eder: kürek iner
        Dr = o['drop']
        put(SFX, slide_whistle(900, 220, 0.45), T(Dr), 0.6, pan=0.5)
        put(SFX, paddle(0.25), T(Dr + 0.05), pan=0.5)
    if 'sold' in o:  # SATILDI: tokmak kalkar ve takoza iner; damga; salon alkışlar
        S = o['sold']
        put(SFX, whoosh(0.3, 500, 2200, 0.5), T(S - 0.38), 0.25, pan=0.2)
        put(SFX, knock(1.0), T(S), 0.9, pan=0.15)
        put(SFX, boom(0.7), T(S), 0.5)
        put(SFX, stamp(), T(S + 0.03), 0.45)
        put(SFX, applause(1.6), T(S + 0.12), 0.3)
    if 'total' in o:  # pano: TOPLAM ÖDENEN
        put(SFX, stereo_move(whoosh(0.25, 2400, 500, 0.6), -0.2, 0.2), T(o['total'] - 0.12), 0.16)
        for k in range(3):
            put(SFX, led(0.13), T(o['total'] + 0.04 * k))
    if 'kaching' in o:  # 390 TL: yazar kasa
        put(SFX, cash_register(), T(o['kaching']), 0.5)
    if 'sci' in o:  # salon ışıkları titreyerek yanar; pano deneye döner
        Sc = o['sci']
        put(SFX, clunk(0.45), T(Sc - 0.02))
        for k, v in ((0.1, 0.25), (0.25, 0.3)):
            put(SFX, clunk(v), T(Sc + k))
        for k in range(3):
            put(SFX, led(0.12), T(Sc + 0.45 + 0.05 * k))
    for key, f0 in (('n3', 620), ('n5', 760)):  # 3 $ ve 5 $
        if key in o:
            put(SFX, led(0.14), T(o[key] - 0.08))
            put(SFX, bloop(f0, f0 * 1.6, 0.07, 0.2), T(o[key] - 0.06))
    if 'n5' in o:
        put(SFX, pling(1568, 0.12, 0.5), T(o['n5']))
    if 'ult' in o:  # "dolar açık artırması": pano parlar
        U = o['ult']
        put(SFX, fm_bell(659, 1.0, 0.2), T(U - 0.3))
        for k in range(4):
            put(SFX, led(0.1), T(U - 0.35 + 0.06 * k))
    if 'lesson' in o:  # kürek iner, defter kartı çıkar
        Le = o['lesson']
        put(SFX, paddle(0.22), T(Le), pan=-0.4)
        put(SFX, flutter(0.3), T(Le + 0.2), 0.2, pan=-0.4)
    if 'write' in o:  # SINIRIM / 50 TL
        put(SFX, marker(0.4), T(o['write']), 0.5, pan=-0.3)
        put(SFX, marker(0.3), T(o['write'] + 0.45), 0.5, pan=-0.3)
    if 'ok' in o:  # TAMAM damgası
        put(SFX, stamp(), T(o['ok']), 0.4, pan=-0.3)
        put(SFX, fm_bell(1568, 0.6, 0.16), T(o['ok'] + 0.05), pan=-0.3)
    if 'cta' in o:  # soru: iki kürek "?" ile kalkar
        C = o['cta']
        put(SFX, paddle(0.25), T(C + 0.05), pan=-0.4); put(SFX, paddle(0.25), T(C + 0.15), pan=0.4)
        put(SFX, bloop(500, 1100, 0.1, 0.18), T(C + 0.3), pan=-0.3); put(SFX, bloop(520, 1150, 0.1, 0.18), T(C + 0.38), pan=0.3)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # tokmak "Takip et"e vurur: tak, zil
        Tf = o['tapf']
        put(SFX, whoosh(0.2, 500, 2200, 0.5), T(Tf - 0.16), 0.2, pan=0.3)
        put(SFX, knock(0.7), T(Tf), 0.6, pan=0.25)
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'dim' in o:  # ışıklar söner; döngü karanlık salona döner
        put(SFX, clunk(0.4), T(o['dim'])); put(SFX, clunk(0.35), T(o['dim'] + 0.3), pan=0.3)


def jingle(v=0.1, n=5):
    """kızak çanı sallanması: birkaç minik çan vuruşu üst üste (4–9 kHz kısmiler) + parlak hışırtı"""
    d = 0.2
    out = np.zeros(int(d * SR))
    for _ in range(n):
        j = int(rng.uniform(0, 0.035) * SR)
        tb = tt(0.13)
        f0 = rng.uniform(4200, 5600)
        b = sum(np.sin(2 * np.pi * f0 * r * tb + rng.uniform(0, 6.28)) for r in (1, 1.47, 2.09)) * np.exp(-tb * 36)
        out[j : j + len(b)] += b[: len(out) - j] * 0.3
    out += hp(noise(d), 6000)[: len(out)] * expd(d, 28) * 0.5
    return out * v


def chalk(d=0.35, v=0.3):
    """tebeşir: tanecikli sürtünme (bant geçiren gürültü, düzensiz darbelerle)"""
    n = int(d * SR)
    x = bp(noise(d), 1400, 5200)[:n]
    g = np.zeros(n)
    idx = rng.choice(n, int(d * 260), replace=False)
    g[idx] = rng.uniform(0.3, 1, len(idx))
    g = np.convolve(g, np.exp(-np.arange(90) / 18), 'same')
    return x * (0.25 + g) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.4 * v


def cue_noel(t0, skip=0, o=None):
    """Gizli Noel Baba: karlı kampüs gecesi (kahve kulübesi, kütüphane penceresinde Fıstık), gerçek 3 sn karar anı (yılbaşı süsünde
    3·2·1), ikiye bölünmüş ekran (kendine kahve / Fıstık'a gizli Noel Baba), akşam mutluluk göstergeleri, tebeşir tahtası, uygulama,
    kapanış ve takip kartı. Olay anları value.js'teki SCENES.noel ile aynı."""
    o = o or {}
    T = at(t0, skip)
    g = lambda k: o.get(k, 99)
    # mevsimsiz sürüm (season: 'kis'): kızak çanı yerine yumuşak tını
    jg = (lambda v=0.1, n=5: jingle(v, n)) if o.get('season') != 'kis' else (lambda v=0.1, n=5: pling(2637, v * 0.9, 0.35))

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def steam(d=0.6, v=0.25):  # kahve makinesi: buhar fısıltısı
        n = int(d * SR)
        x = bp(noise(d), 2500, 8000)[:n] * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
        return x * v

    def tiptoe(k, v=0.22):  # parmak ucu: pizzicato tını + tahta tıkırtı
        x = pluck([76, 79, 74, 77][k % 4], 0.09, 'tri', cut=2500, v=v)
        w = woodblock(k % 2 == 0) * 0.15
        x[: len(w)] += w
        return x

    def yawn(v=0.3):  # Fıstık esner: inen, açılıp kapanan ünlü
        return voice([520, 430, 300], [(750, 1250), (600, 1000), (420, 820)], 0.62, v=v)

    def cup_down(v=0.35):  # fincan masaya: tahta tok ses + porselen çınlaması
        x = np.sin(2 * np.pi * phase(glide(230, 160, 0.09))) * expd(0.09, 40) * 0.8
        c = clink()[: len(x)] * 0.5
        x[: len(c)] += c
        return x * v

    # ortam: dışarıda rüzgâr (kanca, seçenekler, karar; döngü)
    Z, OFF = g('zero'), g('off')
    if Z < 99:
        put(AMB, np.stack([wind(Z + 0.3)] * 2, 1) * 0.06, T(0))
    if OFF < 99:
        put(AMB, np.stack([wind(0.8)] * 2, 1) * 0.06, T(OFF - 0.1))
    # kanca: kar ve çan, 100 TL parıldar
    put(SFX, jg(0.08), T(0.05), pan=0.3)
    if 'yuz' in o:
        put(SFX, pling(2093, 0.12, 0.45), T(o['yuz'])); put(SFX, pling(2637, 0.08, 0.45), T(o['yuz'] + 0.07))
    if 'opt' in o:  # kamera kahve kulübesine
        put(SFX, stereo_move(whoosh(0.3, 2000, 500, 0.5), 0.3, -0.4), T(o['opt'] - 0.05), 0.14)
    if 'kahve' in o:  # makine buharı, fincan
        put(SFX, steam(0.7), T(o['kahve'] - 0.05), 0.5, pan=-0.4)
        put(SFX, clink(), T(o['kahve'] + 0.25), 0.5, pan=-0.4)
    if 'yoksa' in o:  # kamera kütüphane penceresine
        put(SFX, stereo_move(whoosh(0.4, 500, 2400, 0.5), -0.4, 0.4), T(o['yoksa'] - 0.05), 0.16)
    if 'lib' in o:  # sayfa çevrilir
        put(SFX, flutter(0.22), T(o['lib'] + 0.1), 0.25, pan=0.4)
    if 'yalniz' in o:  # Fıstık esner
        put(SFX, yawn(0.28), T(o['yalniz']), pan=0.4)
    if 'fis' in o:  # yalnızlık: yumuşak, inen iki çan
        put(SFX, fm_bell(659, 0.9, 0.1), T(o['fis'])); put(SFX, fm_bell(494, 1.0, 0.09), T(o['fis'] + 0.22))
    if 'ask' in o:  # "Sen olsan?": alt vuruş, kalp atışı (sayımda hızlanır)
        A, C = o['ask'], g('count')
        put(SFX, np.sin(2 * np.pi * phase(glide(65, 30, 1.0))) * expd(1.0, 3) * 0.45, T(A - 0.03))
        t, k = A + 0.45, 0
        while t < g('zero') - 0.1:
            vv = 0.75 if t < C else 0.85
            put(SFX, thump(vv), T(t)); put(SFX, thump(vv * 0.66), T(t + 0.16))
            t += max(0.42, 0.66 - 0.03 * k) if t < C else 0.42
            k += 1
    if 'kend' in o:  # zarflar parlar
        put(SFX, pling(1318, 0.1, 0.5), T(o['kend']), pan=-0.5)
    if 'bask' in o:
        put(SFX, pling(1568, 0.1, 0.5), T(o['bask']), pan=0.5)
    if 'count' in o:  # yılbaşı süsünde 3·2·1: her saniye çan, arada saat tıkı; sonda nefes
        C, Z = o['count'], g('zero')
        put(SFX, whoosh(0.3, 400, 2000, 0.5), T(C - 0.3), 0.18, pan=0.4)
        for j in range(int(round(Z - C))):
            put(SFX, fm_bell(1760 if j < 2 else 2093, 0.5, 0.2, ratio=2.0), T(C + j), pan=0.4)
            put(SFX, jg(0.05, 3), T(C + j + 0.01), pan=0.5)
            put(SFX, tick(j % 2 == 0, 0.2), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.55)
    if 'zero' in o:  # ekran ikiye bölünür: şerit iner, çanlar
        Z = o['zero']
        put(SFX, whoosh(0.35, 3000, 400, 0.8), T(Z - 0.05), 0.3)
        put(SFX, boom(0.5), T(Z), 0.3)
        put(SFX, jg(0.16, 8), T(Z + 0.02), pan=-0.3); put(SFX, jg(0.14, 8), T(Z + 0.08), pan=0.3)
        # sol: 100 TL tezgâha uçar (kasa), fincan kayar, Pamuk alır
        P = Z + 0.45
        put(SFX, flutter(0.25), T(P), 0.25, pan=-0.6)
        put(SFX, pling(2093, 0.12, 0.4), T(P + 0.35), pan=-0.6); put(SFX, pling(2637, 0.1, 0.4), T(P + 0.42), pan=-0.6)
        put(SFX, woof(), T(P + 0.45), 0.18, pan=-0.7)
        put(SFX, lp(noise(0.3), 1200) * np.sin(np.pi * np.linspace(0, 1, int(0.3 * SR))) * 0.12, T(Z + 0.95), pan=-0.5)
        put(SFX, clink(), T(Z + 1.3), 0.4, pan=-0.5)
        # sağ: Fıstık masada uyukluyor
        put(SFX, snore(0.7), T(Z + 0.7), 0.35, pan=0.5)
        put(SFX, snore(0.7), T(Z + 1.9), 0.3, pan=0.5)
    if 'biri' in o:  # sol Pamuk kahvesini yudumlar
        put(SFX, gulp(), T(o['biri'] + 0.2), 0.4, pan=-0.5)
        put(SFX, pling(1760, 0.08, 0.4), T(o['biri'] + 0.55), pan=-0.5)
    if 'oteki' in o:  # sağ Pamuk parmak ucunda gelir (adımlar masaya varana kadar)
        steps = max(5, int((g('gizli') - o['oteki']) / 0.15))
        for k in range(steps):
            put(SFX, tiptoe(k), T(o['oteki'] + 0.05 + 0.15 * k), pan=0.6 - 0.4 * k / steps)
    if 'gizli' in o:  # fincanı ve etiketi bırakır, ağacın arkasına saklanır
        G = o['gizli']
        put(SFX, cup_down(0.4), T(G), pan=0.3)
        put(SFX, flutter(0.2), T(G + 0.12), 0.2, pan=0.35)
        for k in range(3):
            put(SFX, tiptoe(k + 1, 0.18), T(G + 0.38 + 0.13 * k), pan=0.5)
        put(SFX, whoosh(0.2, 600, 2200, 0.5), T(G + 0.7), 0.12, pan=0.6)
    if 'oldu' in o:  # Fıstık uyanır, fincanı ve notu görür; Pamuk ağacın arkasından bakar
        W_ = o['oldu']
        put(SFX, mrrp(), T(W_), 0.5, pan=0.3)
        put(SFX, pling(1568, 0.1, 0.4), T(W_ + 0.05), pan=0.3)
        for k, f in enumerate((1318, 1568, 2093)):  # not açılır: küçük sihir çanı
            put(SFX, fm_bell(f, 0.6, 0.1, ratio=2.0), T(W_ + 0.25 + 0.07 * k), pan=0.4)
        put(SFX, meow(1.15, 0.4, 0.3), T(W_ + 0.6), pan=0.3)
    if 'aksam' in o:  # akşam: alçak çan ve rüzgâr çanı; göstergeler belirir
        A = o['aksam']
        put(SFX, fm_bell(392, 1.6, 0.12), T(A))
        for k in range(6):
            put(SFX, pling([2637, 3136, 2349, 2794, 3520, 2637][k], 0.04, 0.6), T(A + 0.1 + 0.07 * k), pan=0.5 - 0.2 * k)
        put(SFX, bloop(500, 1100, 0.07, 0.18), T(A + 0.15), pan=-0.4); put(SFX, bloop(520, 1150, 0.07, 0.18), T(A + 0.22), pan=0.4)
    if 'fill' in o:  # göstergeler dolar: sol %55'te durur, sağ %92'ye çıkar
        F, M = o['fill'], g('mutlu')
        for k in range(6):
            put(SFX, pluck(67 + [0, 2, 4, 5, 7, 9][k], 0.12, 'tri', cut=3000, v=0.12), T(F + 0.12 * k), pan=-0.4)
        steps = max(1, int((M - F) / 0.11))
        for k in range(steps):
            put(SFX, pluck(67 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][min(k, 11)], 0.12, 'tri', cut=3500, v=0.13), T(F + 0.11 * k), pan=0.4)
    if 'mutlu' in o:  # sağ gösterge doldu: parıltı
        M = o['mutlu']
        for k, f in enumerate((1568, 2093, 2637, 3136)):
            put(SFX, fm_bell(f, 0.8, 0.12, ratio=2.0), T(M + 0.06 * k), pan=0.5)
        put(SFX, jg(0.12), T(M + 0.05), pan=0.5)
    if 'sci' in o:  # tebeşir tahtası: başlık, iki zarf, kalpler
        S = o['sci']
        put(SFX, stereo_move(whoosh(0.3, 500, 2200, 0.5), -0.3, 0.3), T(S - 0.05), 0.16)
        put(SFX, chalk(0.45, 0.35), T(S + 0.12))
        put(SFX, chalk(0.35, 0.3), T(S + 0.62), pan=-0.4)
        put(SFX, chalk(0.35, 0.3), T(S + 0.98), pan=0.4)
        put(SFX, chalk(0.5, 0.22), T(S + 1.35))
    for key, f0, pan_ in (('bes', 520, -0.4), ('yirmi', 620, 0.4)):  # 5 $ ve 20 $
        if key in o:
            put(SFX, woodblock(True) * 0.3, T(o[key]), pan=pan_)
            put(SFX, bloop(f0, f0 * 1.6, 0.07, 0.18), T(o[key] + 0.02), pan=pan_)
    if 'eq' in o:  # "=": iki tebeşir çizgisi, çan
        E_ = o['eq']
        put(SFX, chalk(0.12, 0.4), T(E_)); put(SFX, chalk(0.12, 0.4), T(E_ + 0.14))
        put(SFX, fm_bell(1568, 0.7, 0.16), T(E_ + 0.2))
    if 'app' in o:  # telefon gelir
        put(SFX, whoosh(0.35, 400, 2400, 0.5), T(o['app'] - 0.05), 0.2)
    if 'tap' in o:  # "+ Limit" dokunuşu, satır açılır
        put(SFX, ui_tap(0.6), T(o['tap']))
        put(SFX, bloop(520, 1200, 0.07, 0.2), T(o['tap'] + 0.15))
    if 'kucuk' in o:  # çubuk 100 / 300'e dolar
        for k in range(5):
            put(SFX, tick(k % 2 == 0, 0.16), T(o['kucuk'] + 0.06 * k))
    if 'koy' in o:  # onay
        put(SFX, notif_ding(), T(o['koy']), 0.5)
    if 'cta' in o:  # kapanış: fincanlar tokuşur
        C = o['cta']
        put(SFX, clink(), T(C + 0.35), 0.5); put(SFX, clink(), T(C + 0.4), 0.35)
        put(SFX, jg(0.1), T(C + 0.45), pan=0.2)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # "Takip et" dokunuşu: tık, zil, çanlar; ikisi sevinir
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
        put(SFX, jg(0.14, 7), T(Tf + 0.1), pan=-0.2)
    if 'off' in o:  # döngü: karlı meydana dönüş
        put(SFX, whoosh(0.3, 2400, 500, 0.5), T(o['off'] - 0.3), 0.18)  # döngü sahnesinin dairesel geçişiyle aynı anda

def cue_bilet(t0, skip=0, o=None):
    """Kayıp bilet (gece, tiyatro girişi): rüzgâr ve savrulan bilet, gişe zili ve kasa, kalp atışı ve gerçek 3 sn sayım,
    DÖNDÜ damgası ve ayak sesleri, düşünce balonu, bölünme, sol panelde yağmur, uçan 200 TL, ALDI, kapı ve içeriden alkış,
    sayaçlar, Cep Defteri satırları, eşittir zili, takip kartı. Takvim bilet.js'teki SCENES.bilet ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def thump(v):  # kalp: alt vuruş + telefon hoparlöründe de duyulan üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    # kanca: gece rüzgârı, savrulan bilet (kâğıt çırpınması), "kayıp!"ta alt vuruş
    put(AMB, stereo_move(wind(2.8), -0.6, 0.7), T(0.0), 1.4)
    put(SFX, stereo_move(flutter(1.5), 0.1, 0.8), T(0.02), 0.5)
    put(SFX, whoosh(0.5, 400, 2600, 0.6), T(0.0), 0.3, pan=0.3)
    if 'lost' in o:
        L = o['lost']
        put(SFX, sub(1.0), T(L - 0.02), 0.5)
        put(SFX, bloop(760, 320, 0.12, 0.22), T(L), pan=0.25)
    if 'gise' in o:  # kamera gişeye döner, gişe zili
        G = o['gise']
        put(SFX, stereo_move(whoosh(0.4, 2400, 500, 0.6), 0.4, -0.4), T(G - 0.08), 0.2)
        put(SFX, fm_bell(1568, 0.6, 0.16), T(G + 0.22), pan=-0.4)
    if 'daha' in o:  # "200 lira daha!": kasa, cüzdan çıkar
        D = o['daha']
        put(SFX, cash_register(), T(D + 0.05), 0.26, pan=-0.3)
        put(SFX, bloop(400, 900, 0.08, 0.2), T(D + 0.25), pan=0.2)
    if 'ask' in o:  # soru: alt vuruş; kalp atışı başlar, sayımda hızlanır (bilet.js'teki takvimle aynı)
        A, Z = o['ask'], o['zero']
        put(SFX, sub(1.0), T(A - 0.03), 0.5)
        t, k = A + 0.2, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: her saniyede bip, aralarda saat tıkı, son anda nefes; balon açılır
        C, Z = o['count'], o['zero']
        n = int(round(Z - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, bloop(500, 1000, 0.08, 0.2), T(C + 0.06), pan=0.1)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # karar: DÖNDÜ damgası, cüzdan cebe girer
        Z = o['zero']
        put(SFX, stamp(), T(Z + 0.05), 0.7)
        put(SFX, sub(0.8), T(Z), 0.5)
        put(SFX, bloop(600, 250, 0.1, 0.18), T(Z + 0.25), pan=0.2)
    if 'don' in o:  # Fıstık döner ve gider: ayak sesleri (zıplama takvimi 0,42 sn)
        Dn = o['don']
        for i in range(5):
            put(SFX, woodblock(i % 2 == 0), T(Dn + 0.21 + i * 0.42), 0.32, pan=0.1 + 0.1 * i)
    if 'bana' in o:  # düşünce balonu açılır
        put(SFX, bloop(420, 980, 0.08, 0.25), T(o['bana']), pan=0.2)
    if 'dort' in o:  # "= 400": aşağı kayan düdük
        put(SFX, slide_whistle(1000, 320, 0.45), T(o['dort'] + 0.05), 0.5, pan=0.2)
    if 'split' in o:  # ekran ikiye bölünür; sol panelde (bilet evreni) ince yağmur
        S = o['split']
        put(SFX, stereo_move(whoosh(0.4, 300, 3000, 0.7), 0.6, -0.2), T(S - 0.08), 0.3)
        put(SFX, slam_hit(0.9), T(S), 0.32)
        put(AMB, rain(max(0.5, o.get('cta', S + 7) - S - 0.4)), T(S + 0.6), 0.8, pan=-0.6)
    if 'para' in o:  # sağ panel: 200 TL uçar, Fıstık omuz silker
        P = o['para']
        put(SFX, stereo_move(flutter(1.0), 0.3, 0.9), T(P), 0.45)
        put(SFX, whoosh(0.35, 500, 2600, 0.5), T(P), 0.2, pan=0.6)
        put(SFX, boing(0.3, 0.25), T(P + 0.5), pan=0.4)
    if 'aldi' in o:  # bilet patiye uçar, ALDI damgası, kasa; kapı gıcırdar, içeriden alkış
        A2 = o['aldi']
        put(SFX, stereo_move(whoosh(0.3, 800, 2400, 0.5), 0.0, 0.5), T(A2 - 0.05), 0.2)
        put(SFX, stamp(), T(A2 + 0.15), 0.55, pan=0.4)
        put(SFX, cash_register(), T(A2 + 0.32), 0.2, pan=0.5)
        put(SFX, creak(0.5), T(A2 + 1.1), 0.3, pan=0.5)
        put(SFX, applause(1.8), T(A2 + 1.3), 0.22, pan=0.5)
    if 'sci' in o:  # araştırma kartlarının gövdesi açılır
        put(SFX, stereo_move(whoosh(0.3, 400, 2600, 0.5), -0.3, 0.3), T(o['sci'] + 0.55), 0.18)
    for key, pn in (('s88', 0.5), ('s46', -0.5)):  # yüzde sayacı: tıklar, sonunda zil
        if key in o:
            S_ = o[key]
            for i in range(8):
                put(SFX, key_click(0.12), T(S_ + i * 0.07), pan=pn)
            put(SFX, pling(1568 if key == 's88' else 1175, 0.14, 0.5), T(S_ + 0.6), pan=pn)
    if 'kayip' in o:  # iki tarafta da Cep Defteri satırı yazılır
        K = o['kayip']
        for dt, pn in ((0.0, -0.5), (0.12, 0.5)):
            put(SFX, bloop(520, 1100, 0.07, 0.2), T(K + dt), pan=pn)
            for i in range(5):
                put(SFX, key_click(0.14), T(K + dt + 0.15 + i * 0.08), pan=pn)
    if 'ayni' in o:  # ortada "=": zil
        put(SFX, fm_bell(1047, 0.9, 0.22), T(o['ayni']))
        put(SFX, pling(2093, 0.1, 0.4), T(o['ayni'] + 0.06))
    if 'iki' in o:  # iki satır birlikte zıplar
        put(SFX, bloop(660, 330, 0.08, 0.16), T(o['iki']), pan=-0.3)
        put(SFX, bloop(660, 330, 0.08, 0.16), T(o['iki'] + 0.05), pan=0.3)
    if 'cta' in o:  # soru: iki Fıstık kameraya döner
        C = o['cta']
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.3), pan=0.1)
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # Fıstık'ın patisi "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'dim' in o:  # ışıklar söner; döngü kancaya döner
        put(SFX, key_click(0.4), T(o['dim'])); put(SFX, sub(0.8), T(o['dim'] + 0.02), 0.3)


def cue_sihir(t0, skip=0, o=None):
    """Bedava sihirbazı (sihir şovu): spot ve parıltı, etiket vuruşları, seçim zili, "abrakadabra" yükselişi ve duman patlaması,
    BEDAVA çanları, kalp atışı ve gerçek 3 sn sayım, Ceviz şekeri kapar (konfeti, seyirci), fark panosu, sayaçlar, BEDAVA!
    çıkartması, Cep Defteri satırı, takip kartı. Takvim sihir.js'teki SCENES.sihir ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def thump(v):  # kalp: alt vuruş + telefon hoparlöründe de duyulan üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    def puff(d=0.6):  # duman patlaması: boğuk gürültü + alçak gövde
        x = lp(noise(d), 1400, 2) * expd(d, 7) * 1.6
        b = np.sin(2 * np.pi * phase(glide(110, 45, d))) * expd(d, 9) * 0.9
        return np.tanh((x + b) * 1.2)

    # açılış: spot şalteri ve değnek ucundaki parıltı
    put(SFX, key_click(0.5), T(0.0), pan=-0.2)
    for i, f in enumerate((1568, 2093, 2637)):
        put(SFX, pling(f, 0.08, 0.4), T(0.05 + i * 0.07), pan=-0.3)
    if 'p15' in o:  # "on beş": trüf etiketi
        put(SFX, bloop(520, 1040, 0.07, 0.22), T(o['p15']), pan=-0.2); put(SFX, pling(1319, 0.1, 0.35), T(o['p15'] + 0.06), pan=-0.2)
    if 'p1' in o:  # "bir lira": şeker etiketi
        put(SFX, bloop(400, 800, 0.07, 0.2), T(o['p1']), pan=0.2); put(SFX, pling(988, 0.1, 0.35), T(o['p1'] + 0.06), pan=0.2)
    if 'pick' in o:  # Ceviz trüfü gösterir: onay zili
        P = o['pick']
        put(SFX, stereo_move(whoosh(0.25, 600, 2400, 0.5), 0.4, -0.2), T(P - 0.05), 0.16)
        put(SFX, fm_bell(1568, 0.6, 0.18), T(P + 0.27), pan=-0.2)
    if 'abra' in o:  # "abrakadabra": yükseliş ve basamak basamak parıltı
        A = o['abra']
        put(SFX, riser(max(0.3, o.get('poof', A + 1.0) - A)), T(A), 0.5)
        for i, f in enumerate((1047, 1319, 1568, 2093, 2637)):
            put(SFX, fm_bell(f, 0.5, 0.1), T(A + 0.1 + i * 0.16), pan=-0.4 + 0.2 * i)
    if 'poof' in o:  # duman patlaması, etiketler döner, BEDAVA çanları
        P = o['poof']
        put(SFX, puff(0.7), T(P), 0.7)
        put(SFX, crash(0.4, 1.2), T(P), 0.3)
        put(SFX, whoosh(0.2, 800, 3000, 0.5), T(P + 0.12), 0.2, pan=-0.3)
        put(SFX, whoosh(0.2, 800, 3000, 0.5), T(P + 0.17), 0.2, pan=0.3)
        put(SFX, ding_ding(), T(P + 0.5), 0.35, pan=0.25)
    if 'ask' in o:  # "Şimdi?": alt vuruş; kalp atışı (sihir.js'teki takvimle aynı)
        A, Z = o['ask'], o['zero']
        put(SFX, sub(1.0), T(A - 0.03), 0.5)
        t, k = A + 0.15, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: bip, saat tıkı, sonda nefes
        C, Z = o['count'], o['zero']
        n = int(round(Z - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # Ceviz şekeri kapar: atılma, konfeti, seyirci
        Z = o['zero']
        put(SFX, stereo_move(whoosh(0.25, 500, 2600, 0.6), 0.5, 0.1), T(Z - 0.05), 0.25)
        put(SFX, ui_tap(0.7), T(Z + 0.1), pan=0.3)
        put(SFX, popper(), T(Z + 0.15), 0.5, pan=0.3)
        put(SFX, pling(2093, 0.14, 0.5), T(Z + 0.2), pan=0.3)
        put(SFX, applause(1.4), T(Z + 0.35), 0.28)
    if 'fark' in o:  # fark panosu: satırlar yazılır
        F = o['fark']
        put(SFX, stereo_move(whoosh(0.3, 400, 2600, 0.5), -0.3, 0.3), T(F - 0.05), 0.18)
        for row in (0.1, 0.5):
            for i in range(5):
                put(SFX, key_click(0.12), T(F + row + i * 0.05))
    if 'f14' in o:  # iki "14 TL" parlar
        put(SFX, pling(1319, 0.12, 0.4), T(o['f14'])); put(SFX, pling(1319, 0.12, 0.4), T(o['f14'] + 0.12))
    if 'sci' in o:  # araştırma kartı
        S = o['sci']
        put(SFX, stereo_move(whoosh(0.35, 400, 3000, 0.6), 0.3, -0.1), T(S - 0.08), 0.2)
    for key, n_, f in (('s27', 5, 988), ('s69', 9, 1568)):  # sayaçlar: tıklar, sonunda zil
        if key in o:
            S_ = o[key]
            for i in range(n_):
                put(SFX, key_click(0.12), T(S_ + i * 0.06))
            put(SFX, pling(f, 0.14, 0.5), T(S_ + 0.6))
    if 'bedava' in o:  # BEDAVA! çıkartması panoya yapışır
        B = o['bedava']
        put(SFX, stamp(), T(B), 0.7)
        put(SFX, sub(0.8), T(B), 0.45)
    if 'cta' in o:  # soru; masada Cep Defteri satırı yazılır
        C = o['cta']
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.25), pan=0.1)
        for i in range(8):
            put(SFX, key_click(0.12), T(C + 0.42 + i * 0.07))
    if 'follow' in o:  # takip kartı açılır
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
    if 'tapf' in o:  # Ceviz'in patisi "Takip et"e basar
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)
    if 'dim' in o:  # ışıklar söner; döngü kancaya döner
        put(SFX, key_click(0.4), T(o['dim'])); put(SFX, sub(0.8), T(o['dim'] + 0.02), 0.3)



def takip_sfx(T, o):
    """Ortak takip kartı (indir.js: takipKarti): kart açılır, "Uygulama: link profilde" hapı belirir; pati "Takip et"e basar."""
    if 'follow' in o:
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
        put(SFX, bloop(700, 1500, 0.06, 0.14), T(F + 0.55), pan=0.1)
    if 'tapf' in o:
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        put(SFX, fm_bell(1568, 0.7, 0.18), T(Tf + 0.06))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.12), pan=0.3)


def indir_sfx(T, o):
    """Ortak İNDİR kartı (indir.js): kart açılır; pati "Yükle"ye basar, yükleme çubuğu dolar, "Aç" zili."""
    if 'follow' in o:
        F = o['follow']
        put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.5), -0.3, 0.2), T(F - 0.05), 0.18)
        put(SFX, bloop(520, 1300, 0.07, 0.28), T(F + 0.05))
        put(SFX, bloop(700, 1500, 0.06, 0.16), T(F + 0.55), pan=0.1)  # "Link profilde" hapı
    if 'tapf' in o:
        Tf = o['tapf']
        put(SFX, ui_tap(0.6), T(Tf))
        for i in range(6):  # yükleme: yükselen kısa tıklar
            put(SFX, bloop(500 + i * 120, 700 + i * 140, 0.04, 0.1), T(Tf + 0.1 + i * 0.1), pan=0.2)
        put(SFX, fm_bell(1568, 0.7, 0.2), T(Tf + 0.78))
        put(SFX, pling(2093, 0.1, 0.5), T(Tf + 0.84), pan=0.3)


def roar(d=1.25):
    """dev canavar kükremesi: kayan perdeli testere + hırıltılı gürültü, ağız formantı açılıp kapanır"""
    n = int(d * SR)
    t = np.arange(n) / SR
    f = glide(118, 58, d, 0.8) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))
    ph = phase(f)
    x = wave_(ph, 'saw') * 0.7 + wave_((ph * 2.01) % 1.0, 'saw') * 0.3 + wave_((ph * 0.5) % 1.0, 'saw') * 0.4
    g = noise(d) * (0.55 + 0.45 * np.sin(2 * np.pi * 31 * t))
    c = 380 + 1100 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7
    y = sweep_bp(x + 0.6 * g, c, q=0.9) * 2.2 + lp(x, 300) * 0.8
    y = np.tanh(y * 1.8) * adsr(n, 0.07, 0.3, 0.75, 0.4)
    k = kick(1.0) * 0.8
    y[: len(k)] += k
    return y * 0.8


def chomp():
    """ham: diş vuruşu + çatırtı"""
    x = np.zeros(int(0.35 * SR))
    for off, v in ((0.0, 1.0), (0.1, 0.7)):
        c = bp(noise(0.06), 900, 6000) * expd(0.06, 55) * v
        b = np.sin(2 * np.pi * phase(glide(180, 70, 0.08))) * expd(0.08, 40) * v * 0.9
        i = int(off * SR)
        x[i : i + len(c)] += c
        x[i : i + len(b)] += b
    return np.tanh(x * 1.4)


def neon_off():
    """neon söner: vızıltı, iki çıtırtı, sus"""
    d = 0.45
    t = tt(d)
    hum = wave_(phase(np.full(len(t), 100.0)), 'square') * 0.12 * (np.sin(2 * np.pi * 9 * t) > -0.2)
    hum = lp(hum, 2200) * np.clip(1 - t / d, 0, 1)
    for off in (0.12, 0.27):
        c = bp(noise(0.02), 2000, 9000) * expd(0.02, 120) * 0.6
        i = int(off * SR)
        hum[i : i + len(c)] += c
    return hum


def cardboard():
    """karton kapak açılır: kısa kağıt sürtmesi + boğuk tık"""
    x = bp(noise(0.12), 400, 3500) * expd(0.12, 22) * 0.7
    k = np.sin(2 * np.pi * phase(glide(240, 120, 0.06))) * expd(0.06, 50) * 0.6
    x[: len(k)] += k
    return x


def critter(f0=900, n=2, v=0.3):
    """minik canavar cıyaklaması (sevimli)"""
    out = np.zeros(int((0.12 * n + 0.1) * SR))
    for j in range(n):
        f = glide(f0 * (1 + 0.12 * j), f0 * 1.5 * (1 + 0.12 * j), 0.09)
        x = np.sin(2 * np.pi * phase(f) + 1.2 * np.sin(2 * np.pi * 38 * tt(0.09))) * np.sin(np.pi * np.linspace(0, 1, len(f))) * v
        i = int(j * 0.12 * SR)
        out[i : i + len(x)] += x
    return out


def cue_taksit(t0, skip=0, o=None):
    """Taksitzilla (gece şehri, çatı): gece ambiyansı, kutu kapakları, minik canavar cıyakları, pankart vuruşları, kalp atışı
    ve gerçek 3 sn sayım, birleşme (yükseliş + flaş + gümbürtü), devin yükselişi ve kükremesi, tabela yeme (kopma, ham, neon
    söner), araştırma kartı, uygulama satırları ve tutar sayacı, kapanış, takip kartı. Takvim taksit.js'teki SCENES.taksit ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def thump(v):
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    if 'p1250' in o:  # açılış: gece rüzgârı ve uzak şehir uğultusu; minik canavar cıyaklar, "1.250"de pankart zıplar
        D_ = o.get('dim', 23.0)
        put(AMB, wind(D_) * 0.22, T(0))
        put(AMB, lp(noise(D_), 140) * 0.35, T(0))
        put(SFX, critter(980, 2, 0.22), T(0.25), pan=-0.1)
        put(SFX, bloop(520, 1040, 0.07, 0.22), T(o['p1250'])); put(SFX, pling(1319, 0.1, 0.35), T(o['p1250'] + 0.06))
    for kk, pk, f0, pan in (('kul', 'p500', 760, -0.4), ('mont', 'p1000', 1150, 0.3)):  # kutu açılır, canavar fırlar, pankart
        if kk in o:
            K = o[kk]
            put(SFX, cardboard(), T(K - 0.2), 0.6, pan=pan)
            put(SFX, boing(0.4, 0.22), T(K - 0.05), pan=pan)
            put(SFX, critter(f0, 2, 0.24), T(K + 0.12), pan=pan)
            put(SFX, ui_tap(0.4), T(K + 0.5), pan=pan)
        if pk in o:
            put(SFX, bloop(460, 920, 0.07, 0.2), T(o[pk]), pan=pan); put(SFX, pling(1175 if pk == 'p500' else 1480, 0.1, 0.35), T(o[pk] + 0.06), pan=pan)
    if 'ask' in o:  # soru: alt vuruş; minikler sıraya sıçrar; kalp atışı
        A, Z = o['ask'], o['zero']
        put(SFX, sub(1.0), T(A - 0.03), 0.5)
        for j, pan in enumerate((-0.4, 0.0, 0.4)):
            put(SFX, critter(900 + j * 180, 1, 0.16), T(A + 0.08 + j * 0.05), pan=pan)
        t, k = A + 0.15, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:  # gerçek 3 saniye: bip, saat tıkı, sonda nefes
        C, Z = o['count'], o['zero']
        n = int(round(Z - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # birleşme: ortaya sıçrayış, flaş, gümbürtü; dev yükselir ve kükrer
        Z = o['zero']
        for j, pan in enumerate((-0.5, 0.0, 0.5)):
            put(SFX, stereo_move(whoosh(0.22, 500, 2200, 0.4), pan, 0.0), T(Z + 0.02 * j), 0.18)
        put(SFX, boom(1.0), T(Z + 0.22), 0.55)
        put(SFX, sub(1.4), T(Z + 0.22), 0.5)
        rum = lp(noise(1.2), 180) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR))) * 1.4  # yükselişte yer gürlemesi
        put(SFX, rum, T(Z + 0.3), 0.7)
        put(SFX, roar(0.8), T(Z + 0.42), 0.7)  # gümbürtüden sonra başlar, seslendirmeden önce biter
        for i, pan in enumerate((-0.3, 0.3, 0.0)):  # pankartlar uçar, dev etikete yapışır
            put(SFX, whoosh(0.25, 900, 3200, 0.4), T(Z + 0.3 + i * 0.05), 0.12, pan=pan)
        put(SFX, stamp(), T(Z + 0.66), 0.5)
    for ek in ('eat1', 'eat2'):  # tabela kopar, ağza uçar: ham; neon söner
        if ek in o:
            E_ = o[ek]
            put(SFX, neon_off(), T(E_ - 0.02), 0.7, pan=-0.3 if ek == 'eat1' else 0.0)
            put(SFX, whoosh(0.3, 600, 2600, 0.5), T(E_), 0.2)
            put(SFX, chomp(), T(E_ + 0.3), 0.8)
            put(SFX, sub(0.6), T(E_ + 0.3), 0.35)
    if 'sci' in o:  # araştırma kartı ve satırlar
        S = o['sci']
        put(SFX, stereo_move(whoosh(0.35, 400, 3000, 0.6), 0.3, -0.1), T(S - 0.08), 0.2)
        for rk, f in (('r1', 1319), ('r2', 988)):
            if rk in o:
                put(SFX, key_click(0.2), T(o[rk])); put(SFX, pling(f, 0.12, 0.4), T(o[rk] + 0.15))
    if 'app' in o:  # telefon yükselir; satırlar gelir; tutar düşer; kalan parlar
        A = o['app']
        put(SFX, stereo_move(whoosh(0.35, 300, 2400, 0.5), 0.0, 0.0), T(A - 0.05), 0.2)
        put(SFX, ui_tap(0.4), T(A + 0.3))
        if 'rows' in o:
            for i in range(3):
                put(SFX, bloop(600 + 90 * i, 1200 + 90 * i, 0.05, 0.16), T(o['rows'] + i * 0.14))
        if 'sum' in o:
            for i in range(3):
                for j in range(4):
                    put(SFX, key_click(0.12), T(o['sum'] + i * 0.15 + j * 0.04))
        if 'kalan' in o:
            put(SFX, fm_bell(1568, 0.6, 0.2), T(o['kalan']))
        if 'gun' in o:
            put(SFX, pling(2093, 0.1, 0.45), T(o['gun']))
    if 'cta' in o:  # soru kutusu
        C = o['cta']
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.25), pan=0.1)
    takip_sfx(T, o)
    if 'dim' in o:  # ışıklar söner; döngü kancaya döner
        put(SFX, key_click(0.4), T(o['dim'])); put(SFX, sub(0.8), T(o['dim'] + 0.02), 0.3)


def gavel(v=1.0):
    """tokmak: sert tahta vuruşu + boğuk gövde + kısa oda yankısı"""
    d = 0.5
    x = (np.sin(2 * np.pi * 420 * tt(0.08)) * 0.6 + np.sin(2 * np.pi * 1130 * tt(0.08)) * 0.3) * expd(0.08, 45)
    x = np.concatenate([x, np.zeros(int((d - 0.08) * SR))])
    c = bp(noise(0.03), 1500, 7000) * expd(0.03, 120) * 0.8
    x[: len(c)] += c
    b = np.sin(2 * np.pi * phase(glide(140, 60, 0.2))) * expd(0.2, 18) * 0.9
    x[: len(b)] += b
    tail = lp(noise(d), 1800) * expd(d, 9) * 0.12
    return np.tanh((x + tail) * 1.6) * v


def murmur(d):
    """salon uğultusu: alçak, dalgalanan konuşma gürültüsü"""
    t = tt(d)
    x = bp(noise(d), 250, 1400, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t) * np.sin(2 * np.pi * 1.9 * t + 1))
    return x * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.3, 0, 1) * 0.5


def sizzle(d=0.6):
    """ızgara cızırtısı"""
    x = hp(noise(d), 3500) * (0.5 + 0.5 * (rng.random(int(d * SR)) > 0.97)) * expd(d, 3) * 0.35
    return x


def cue_mahkeme(t0, skip=0, o=None):
    """Para Mahkemesi: salon uğultusu ve açılış tokmağı, çorba höpürtüsü, etiket vuruşları, ızgara cızırtısı, Diken'in balonu,
    kalp atışı ve gerçek 3 sn sayım, karar tokmağı, pano satırları, +400 damgası ve hüzünlü trombon, araştırma çubukları,
    uygulama (anahtar, yazı, kaydet, bildirim), kapanış, takip kartı. Takvim mahkeme.js'teki SCENES.mahkeme ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def thump(v):
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    sub = lambda d=1.0: np.tanh(np.sin(2 * np.pi * phase(glide(65, 30, d))) * expd(d, 3) * 1.4)

    if 'corba' in o:  # açılış: uğultu, tokmak salonu susturur
        put(AMB, murmur(0.9), T(0.0), 0.7)
        put(SFX, gavel(0.9), T(0.15))
        put(SFX, gavel(0.55), T(0.32))
    if 'corba' in o:  # Ceviz çorbayı höpürdetir
        put(SFX, gulp(), T(o['corba'] + 0.05), 0.5, pan=-0.4)
    if 'p200' in o:
        put(SFX, bloop(460, 920, 0.07, 0.22), T(o['p200']), pan=-0.3); put(SFX, pling(1175, 0.1, 0.35), T(o['p200'] + 0.06), pan=-0.3)
    if 'diken' in o:  # spot Diken'e döner
        put(SFX, key_click(0.4), T(o['diken'] - 0.08), pan=0.4)
        put(SFX, stereo_move(whoosh(0.25, 500, 2200, 0.4), -0.2, 0.4), T(o['diken'] - 0.1), 0.15)
    if 'biftek' in o:
        put(SFX, sizzle(0.7), T(o['biftek']), 0.8, pan=0.3)
    if 'tatli' in o:
        put(SFX, pling(1568, 0.12, 0.4), T(o['tatli'] + 0.1), pan=0.4); put(SFX, pling(2093, 0.08, 0.35), T(o['tatli'] + 0.18), pan=0.4)
    if 'p1000' in o:
        put(SFX, bloop(520, 1040, 0.07, 0.24), T(o['p1000']), pan=0.3)
        put(SFX, cash_register(), T(o['p1000'] + 0.05), 0.45, pan=0.3)
    if 'esit' in o:  # Diken'in balonu; salonda şaşkın uğultu
        E_ = o['esit']
        put(SFX, sniff(), T(E_ - 0.1), 0.5, pan=0.4)
        put(SFX, bloop(400, 1200, 0.1, 0.25), T(E_), pan=0.4)
        put(AMB, murmur(0.7), T(E_ + 0.15), 0.6)
    if 'ask' in o:  # "Sen?": alt vuruş ve kalp atışı
        A, Z = o['ask'], o['zero']
        put(SFX, sub(1.0), T(A - 0.03), 0.5)
        t, k = A + 0.15, 0
        while t < Z - 0.1:
            put(SFX, thump(0.9), T(t)); put(SFX, thump(0.6), T(t + 0.16))
            t += max(0.42, 0.62 - 0.03 * k); k += 1
    if 'count' in o:
        C, Z = o['count'], o['zero']
        n = int(round(Z - C))
        for j in range(n):
            put(SFX, pluck(81 if j < n - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
            put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
        put(SFX, inhale(0.3), T(Z - 0.32), 0.6)
    if 'zero' in o:  # karar: tokmak iner
        Z = o['zero']
        put(SFX, gavel(1.0), T(Z))
        put(SFX, boom(0.7), T(Z), 0.5)
        put(SFX, gavel(0.6), T(Z + 0.2))
    for bk in ('b1', 'b2'):
        if bk in o:
            for i in range(5):
                put(SFX, key_click(0.12), T(o[bk] + i * 0.05))
    if 'p400' in o:  # +400 TL damgası; Ceviz'e hüzünlü trombon
        P = o['p400']
        put(SFX, stamp(), T(P), 0.7)
        put(SFX, sub(0.8), T(P), 0.4)
        put(SFX, sad_trombone(), T(P + 0.45), 0.25, pan=-0.3)
    if 'sci' in o:
        S = o['sci']
        put(SFX, stereo_move(whoosh(0.35, 400, 3000, 0.6), 0.3, -0.1), T(S - 0.08), 0.2)
        for sk, f in (('s1', 988), ('s2', 1319)):
            if sk in o:
                for i in range(6):
                    put(SFX, key_click(0.1), T(o[sk] + i * 0.07))
                put(SFX, pling(f, 0.12, 0.4), T(o[sk] + 0.5))
        if 's2' in o:
            put(SFX, fm_bell(1568, 0.5, 0.16), T(o['s2'] + 0.45))
    if 'app' in o:  # telefon; anahtar; payı yazar; kaydet; bildirim
        A = o['app']
        put(SFX, stereo_move(whoosh(0.35, 300, 2400, 0.5), 0.0, 0.0), T(A - 0.05), 0.2)
        if 'tog' in o:
            put(SFX, ui_tap(0.5), T(o['tog'])); put(SFX, bloop(500, 1100, 0.06, 0.18), T(o['tog'] + 0.04))
            put(SFX, ui_tap(0.35), T(o['tog'] + 0.3))
        if 'pay' in o:
            for i in range(5):
                put(SFX, key_click(0.16), T(o['pay'] + i * 0.07))
        if 'kay' in o:
            put(SFX, ui_tap(0.6), T(o['kay']))
        if 'toast' in o:
            put(SFX, fm_bell(1568, 0.6, 0.2), T(o['toast'])); put(SFX, pling(2093, 0.1, 0.45), T(o['toast'] + 0.08))
    if 'cta' in o:
        C = o['cta']
        put(SFX, flutter(0.3), T(C), 0.18)
        put(SFX, bloop(500, 1100, 0.1, 0.2), T(C + 0.25), pan=0.1)
    takip_sfx(T, o)
    if 'dim' in o:
        put(SFX, key_click(0.4), T(o['dim'])); put(SFX, sub(0.8), T(o['dim'] + 0.02), 0.3)

def cue_lansman(t0, skip=0, o=None):
    """Lansman reklamı (ikinci sürüm): kanca kartı, "250"de kalem halkası ve ışıltı, Fıstık'ın telefona dönerek atlayışı
    (kaydıraklı ıslık, mırlama, YENİ ÇIKTI damgası), satır işaretleri ve uçan çiplerin yakalanması (Bilge hu-hu, Ceviz
    cıvıltı, Karamel hav), 3 dokunuşta kayıt (artı, tuşlar, kategori, Kaydet, bildirim), "HESAP YOK" / "REKLAM YOK"
    damgaları, göz simgesi ve casus riffi, duman ve ajan Fıstık, altı maskotun koşu geçidi, kapanışta konfeti ve maskot
    sesleri, takip kartı. Müzik kesintisiz (pop, 120 BPM). Takvim lansman.js'teki SCENES.lansman ile aynı."""
    o = o or {}
    T = at(t0, skip)
    swish = lambda v=0.18: stereo_move(whoosh(0.16, 1800, 5200, 0.5), -0.2, 0.3) * v
    puff = lambda: lp(noise(0.4), 900) * expd(0.4, 7) * 0.7
    if 'd250' in o:  # kanca: kart belirir; "250"de kırmızı kalem, Fıstık sıçrar, ışıltı
        D = o['d250']
        put(SFX, bloop(420, 980, 0.07, 0.18), T(0.03))
        put(SFX, chalk(0.42, 0.22), T(D - 0.05), pan=0.1)
        put(SFX, boing(0.4, 0.2), T(D + 0.25))
        put(SFX, popper(), T(D + 0.3), 0.32)
    if 'rev' in o:  # kart telefona iner, telefon yükselir
        put(SFX, stereo_move(whoosh(0.5, 300, 2600, 0.5), 0.2, -0.1), T(o['rev'] - 0.05), 0.3)
    if 'kedin' in o:  # Fıstık dönerek telefona atlar, maskotun yerine oturur; YENİ ÇIKTI
        K = o['kedin']
        put(SFX, slide_whistle(500, 1700, 0.36), T(K - 0.05), 0.22)
        put(SFX, mrrp(), T(K + 0.32), 0.75, pan=-0.2)
        put(SFX, pling(1760, 0.08, 0.3), T(K + 0.36), pan=-0.2)
        put(SFX, stamp(), T(K + 0.42), 0.22, pan=0.4)
    if 'exp' in o:  # kamera satırlara yaklaşır
        put(SFX, stereo_move(whoosh(0.4, 500, 2200, 0.5), -0.1, 0.1), T(o['exp'] - 0.05), 0.16)
    for key, voice_fn, n, pan in (('pay', hoot, 1, 0.5), ('sav', chitter, 2, -0.5), ('debt', woof, 1, 0.5)):
        if key in o:  # satır işaretlenir, tutar çip olup fırlar, kenardaki maskot yakalar
            K = o[key]
            for j in range(n):
                put(SFX, swish(), T(K + j * 0.15))
                put(SFX, bloop(760, 420, 0.08, 0.16), T(K + j * 0.15 + 0.02))
                put(SFX, stereo_move(whoosh(0.4, 900, 2600, 0.4), 0.0, pan), T(K + j * 0.15 + 0.03), 0.12)
            C = K + 0.42 + (n - 1) * 0.15
            put(SFX, voice_fn(), T(C), 0.35, pan=pan)
            put(SFX, pling(1568, 0.08, 0.3), T(C + 0.03), pan=pan)
    if 'dus' in o:  # kalan: yeşil işaret
        put(SFX, swish(0.15), T(o['dus']))
        put(SFX, fm_bell(1319, 0.6, 0.16), T(o['dus'] + 0.1))
    if 'gun' in o:  # "güne böler": günlük pay yeniden çizilir
        put(SFX, chalk(0.3, 0.2), T(o['gun'] + 0.05), pan=0.1)
        put(SFX, pling(1976, 0.09, 0.35), T(o['gun'] + 0.38), pan=0.1)
    if 'rec' in o:
        put(SFX, stereo_move(whoosh(0.35, 2200, 500, 0.4), 0.1, -0.1), T(o['rec'] - 0.1), 0.15)
    if 'fab' in o:  # artı → Yeni işlem sayfası kayar
        F = o['fab']
        put(SFX, ui_tap(0.6), T(F))
        put(SFX, stereo_move(whoosh(0.3, 400, 1800, 0.4), 0.0, 0.0), T(F + 0.05), 0.2)
    if 't1' in o:  # 1: tutar (8, 5)
        put(SFX, ui_tap(0.5), T(o['t1']))
        put(SFX, key_click(0.5), T(o['t1'] + 0.05)); put(SFX, key_click(0.45), T(o['t1'] + 0.17))
        put(SFX, bloop(520, 1100, 0.06, 0.16), T(o['t1'] + 0.05), pan=0.3)
    if 't2' in o:  # 2: kategori
        put(SFX, ui_tap(0.5), T(o['t2']))
        put(SFX, bloop(620, 1300, 0.06, 0.16), T(o['t2'] + 0.05), pan=-0.3)
    if 't3' in o:  # 3: Kaydet → sayfa iner, bildirim, uygulamadaki Fıstık sevinir, tutar düşer
        K = o['t3']
        put(SFX, ui_tap(0.6), T(K))
        put(SFX, bloop(720, 1500, 0.06, 0.16), T(K + 0.05), pan=0.3)
        put(SFX, stereo_move(whoosh(0.3, 1800, 400, 0.4), 0.0, 0.0), T(K + 0.12), 0.18)
        put(SFX, notif_ding(), T(K + 0.32), 0.5)
        put(SFX, mrrp(), T(K + 0.4), 0.45, pan=-0.3)
        put(SFX, tick(False, 0.2), T(K + 0.45)); put(SFX, tick(False, 0.16), T(K + 0.52))
    if 'priv' in o:
        put(SFX, stereo_move(whoosh(0.35, 500, 2000, 0.4), -0.1, 0.1), T(o['priv'] - 0.05), 0.14)
    for key, pan in (('st1', -0.15), ('st2', 0.15)):  # damgalar
        if key in o:
            put(SFX, stamp(), T(o[key]), 0.7, pan=pan)
            put(SFX, boom(0.35), T(o[key]), 0.3)
    if 'eye' in o:  # göz: bakiyeler gizlenir, gece olur, casus riffi
        E_ = o['eye']
        put(SFX, ui_tap(0.55), T(E_))
        put(SFX, stereo_move(whoosh(0.4, 2400, 300, 0.4), 0.3, -0.3), T(E_ - 0.06), 0.18)
        spy_riff(T(E_ + 0.1), SFX)
    if 'tel' in o:  # ajan Fıstık dumanlar içinde telefondan fırlar
        K = o['tel']
        put(SFX, puff(), T(K), 0.8)
        put(SFX, popper(), T(K + 0.02), 0.25)
        put(SFX, slide_whistle(1500, 600, 0.35), T(K + 0.04), 0.18)
        put(SFX, boing(0.35, 0.2), T(K + 0.4), pan=-0.4)
    if 'par' in o:  # geçit: altı maskot soldan sağa koşar, her biri bir nota
        P = o['par']
        for i in range(6):
            put(SFX, stereo_move(whoosh(0.5, 600, 2800, 0.5), -0.8, 0.8), T(P + i * 0.25 + 0.05), 0.1)
            put(SFX, pluck(72 + (0, 2, 4, 7, 9, 12)[i], 0.12, 'tri', 0.5, cut=3200, v=0.1), T(P + i * 0.25 + 0.27))
    if 'clo' in o:  # kapanış: konfeti, altı maskot sırayla çıkar (sesleri kısık; soru seslendirmesi üstte)
        C = o['clo']
        put(SFX, popper(), T(C + 0.05), 0.4)
        for i, vx in enumerate((mrrp(), hoot(), chitter(), sniff(), woof(), squeak())):
            put(SFX, bloop(360 + 60 * i, 900 + 110 * i, 0.06, 0.14), T(C + i * 0.07), pan=-0.5 + 0.5 * (i % 3))
            put(SFX, vx, T(C + 0.05 + i * 0.07), 0.14, pan=-0.5 + 0.5 * (i % 3))
    takip_sfx(T, o)


def cue_bildirim(t0, skip=0, o=None):
    """Sabah gelen o bildirim: kötü sabah (oda sesi, telefon titreşimi ve bildirim tınısı, Fıstık'ın horlaması, uyanış zıplaması,
    kalp atışı, yüzünü kapatınca şaplak, bayılma: kaydıraklı ıslık, gümbürtü, hüzünlü trombon, yıldız çınlamaları), VHS geri
    sarma (tuş, hızla dönen bant, tuş), iyi sabah (kuşlar, aynı bildirimler kısık, kartın satırlarına uçuş ve ✓ çınlamaları,
    kullanılabilir para kartı, "değişmedi", "250"de kalem, yudum), kapanış, takip kartı. Takvim bildirim.js'teki
    SCENES.bildirim ile aynı."""
    o = o or {}
    T = at(t0, skip)

    def vib(d=0.38, v=1.0):  # telefon titreşimi: komodinde tıkırdayan alçak vızıltı
        t = tt(d)
        x = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.5 + np.sin(2 * np.pi * 82 * t) * 0.6
        env = (np.sin(2 * np.pi * 11 * t) > -0.3).astype(float) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.03, 0, 1)
        return lp(x * env, 1100) * 0.5 * v

    def thump(v):
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def chirp(f=3200):  # kuş: iki hızlı yükselen cıvıltı
        out = np.zeros(int(0.32 * SR))
        for k, ff in enumerate((f, f * 1.18)):
            d = 0.07
            x = np.sin(2 * np.pi * phase(glide(ff, ff * 1.35, d))) * np.sin(np.pi * tt(d) / d) ** 2
            i = int(k * 0.11 * SR)
            out[i : i + len(x)] += x
        return out * 0.5

    if 'fat' in o:  # kötü sabah
        F = o['faint']
        put(AMB, lp(noise(F + 1.2), 260) * 0.25, T(0))  # oda sesi
        for t_ in (0.0, 0.55, o.get('tit', 1.92)):  # kanca: yalnız titreşim (bildirimin ne olduğu "Taksit"te görünür)
            put(SFX, vib(), T(t_), 0.55, pan=0.6)
        put(SFX, notif_ding(), T(0.04), 0.35, pan=0.5)
        put(SFX, snore(0.7), T(0.95), 0.3, pan=-0.05); put(SFX, snore(0.7), T(1.95), 0.3, pan=-0.05)
        for k in ('tak', 'fat', 'abo'):
            put(SFX, vib(), T(o[k]), 0.6, pan=0.6)
            put(SFX, notif_ding(), T(o[k] + 0.03), 0.4, pan=0.5)
        put(SFX, boing(0.4, 0.22), T(o['fat'] + 0.05))
        t_, k = o['abo'] + 0.12, 0
        while t_ < F - 0.05:  # kalp atışı hızlanır
            put(SFX, thump(0.8), T(t_)); put(SFX, thump(0.55), T(t_ + 0.15))
            t_ += max(0.36, 0.5 - 0.04 * k); k += 1
        put(SFX, clap(0.5), T(o['hep'] + 0.04), 0.5)
        put(SFX, slide_whistle(1500, 300, 0.4), T(F), 0.2)
        put(SFX, boom(0.5), T(F + 0.32), 0.45)
        put(SFX, sad_trombone(), T(F + 0.36), 0.35)
        for j in range(4):
            put(SFX, pling(2093 + 300 * (j % 2), 0.05, 0.25), T(F + 0.45 + j * 0.18), pan=-0.3 + 0.2 * j)
    if 'rw' in o:  # VHS geri sarma: tuş, hızla dönen bant, tuş
        R, RE = o['rw'], o['rwe']
        put(SFX, key_click(0.7), T(R))
        d = RE - R
        t = tt(d)
        whir = sweep_bp(noise(d), 900 + 2600 * (t / d) + 400 * np.sin(2 * np.pi * 23 * t), q=3) * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.05, 0, 1)
        whir += np.sin(2 * np.pi * phase(glide(180, 520, d))) * 0.25 * np.clip((d - t) / 0.05, 0, 1)
        put(SFX, whir * 0.8, T(R + 0.02), 0.5)
        put(SFX, key_click(0.7), T(RE))
    if 'w1' in o:  # iyi sabah: kuşlar; aynı bildirimler kısık; kartın satırlarına uçuş ve ✓
        RE = o.get('rwe', 7.75)
        for j, (t_, f) in enumerate(((RE + 0.15, 3300), (RE + 1.4, 2900), (RE + 2.9, 3500), (RE + 5.6, 3100), (RE + 8.2, 3400))):
            put(AMB, chirp(f), T(t_), 0.3, pan=-0.6 + 0.3 * (j % 3))
        for k in ('w1', 'w2', 'w3'):
            put(SFX, vib(0.3), T(o[k]), 0.3, pan=0.6)
            put(SFX, notif_ding(), T(o[k] + 0.03), 0.25, pan=0.5)
        L = o['list']
        put(SFX, bloop(420, 980, 0.07, 0.2), T(L - 0.45))  # kart telefondan büyür
        put(SFX, stereo_move(whoosh(0.3, 600, 2400, 0.4), 0.5, 0.0), T(L - 0.47), 0.15)
        for i in range(3):
            put(SFX, stereo_move(whoosh(0.25, 900, 2600, 0.4), -0.2, 0.2), T(L - 0.05 + i * 0.2), 0.1)
            put(SFX, pling(1319 * (1.122 ** (2 * i)), 0.1, 0.35), T(L + 0.25 + i * 0.2), pan=0.3)
    if 'hero' in o:  # kullanılabilir para kartı
        put(SFX, stereo_move(whoosh(0.35, 400, 2000, 0.4), 0.0, 0.0), T(o['hero'] - 0.08), 0.16)
        put(SFX, bloop(500, 1100, 0.07, 0.18), T(o['hero'] + 0.3))
    if 'deg' in o:
        put(SFX, fm_bell(1319, 0.6, 0.16), T(o['deg'] + 0.05))
    if 'd250' in o:
        put(SFX, chalk(0.38, 0.2), T(o['d250'] - 0.05), pan=0.1)
        put(SFX, pling(1976, 0.09, 0.35), T(o['d250'] + 0.35), pan=0.1)
    if 'sip' in o:  # yudum ve keyifli mırıltı
        put(SFX, gulp(), T(o['sip'] + 0.2), 0.45, pan=0.2)
        put(SFX, mrrp(), T(o['sip'] + 0.55), 0.4, pan=0.1)
    if 'cta' in o:
        put(SFX, bloop(460, 980, 0.07, 0.16), T(o['cta']))
    takip_sfx(T, o)


def cue_nar(t0, skip=0, o=None):
    """Yılbaşı "Nar" (taslak): klip 1 yer tutucusu (gece ortamı, uzak havai fişekler, ağır çekim düşüş uğultusu, taşa çarpma,
    kabuk çatlaması, tanelerin taşa saçılıp sekmesi), klip 2 (kameraya uçan tane: yükselen vınlama, kırmızıya dolunca boğuk
    "puf"), piksel geçişi (bloklar dağılırken yükselen 8 bit tıkırtılar), kapı önünde narın atılıp kırılması, "bereket gelsin"
    (bozuk paralar cüzdana), kapı açılır; merdiven (adımlar, "bu seferlik"ler başa zıplar ve para uçar, komşu Karamel kapıyı açıp
    havlar; 20 Ocak'ta nefes nefese, otomatik "tık" diye söner, cüzdan açılır, güve, hüzünlü trombon), "Narı kır, planı kur"
    (ışık yanar ve vızıldar, geri sarma, paralar döner), telefon, kart, "250"de kalem, hızlı tırmanış, kendi kapısı;
    kapanışta şehir üstünde havai fişekler, takip kartı. Takvim nar.js'teki SCENES.nar ile aynı."""
    o = o or {}
    T = at(t0, skip)
    if 'imp' not in o:  # döngü sahnesi: yalnız müzik ve geçiş sesi
        return

    def fw_pop(v=1.0):  # uzak havai fişek: boğuk gümleme ve seyrelen çıtırtı
        d = 1.3
        out = np.zeros(int(d * SR))
        thump = lp(np.sin(2 * np.pi * phase(glide(90, 45, 0.5))) * expd(0.5, 6), 400)
        out[: len(thump)] += thump * 0.8
        cr = np.zeros(len(out))
        idx = (np.sort(rng.uniform(0.08, 1.0, 90) ** 1.6) * (len(out) - 1)).astype(int)
        cr[idx] = rng.uniform(0.2, 1, 90)
        cr = np.convolve(cr, np.exp(-np.arange(90) / 10), 'same')
        out += bp(noise(d), 1800, 7000) * cr * 0.9
        return out * v

    def patter(n=36, d=1.6):  # taneler taşa düşer, seker: seyrelen minik tıkırtılar
        out = np.zeros(int(d * SR))
        for k in range(n):
            c = bp(noise(0.03), 2500, 8000) * expd(0.03, 120) * rng.uniform(0.3, 1.0)
            i = int((k / n) ** 1.7 * d * 0.95 * SR)
            out[i : i + len(c)] += c[: len(out) - i]
        return out

    IMP, C2, PX, SMASH, BER = o['imp'], o['c2'], o['px'], o['smash'], o['ber']
    IN, D1, TF1, TL2, TF2, D20, BOS = o['in'], o['d1'], o['f1'], o['l2'], o['f2'], o['d20'], o['bos']
    PLAN, TEL, HERO, D250, RUN, HOME, CITY = o['plan'], o['tel'], o['hero'], o['d250'], o['run'], o['home'], o['city']
    I1, I2, I3 = TF1 + 0.5 * (TL2 - TF1), TL2 + 0.1, TF2 + 0.5 * (D20 - TF2)  # "bu seferlik"ler (nar.js ile aynı)

    def step_snd(v=1.0):  # mozaik basamakta pati: kısa, kuru tık
        x = bp(noise(0.04), 900, 4500) * expd(0.04, 90) * 0.8
        n = int(0.02 * SR)
        x[:n] += np.sin(2 * np.pi * 180 * tt(0.02)) * expd(0.02, 120) * 0.5
        return x * v

    # klip 1: gece ortamı, uzak havai fişekler, ağır çekim düşüş, çarpma, kabuk, taneler
    put(AMB, lp(noise(C2 + 0.2), 300) * 0.18, T(0))
    for t_, pn in ((0.05, -0.4), (1.15, 0.5), (2.7, -0.1), (3.55, 0.4), (4.25, -0.5)):
        put(SFX, fw_pop(0.5), T(t_), 0.35, pan=pn)
    put(SFX, whoosh(IMP, 90, 420, 0.5), T(0.05), 0.35)
    put(SFX, lp(kick(1.0), 220), T(IMP), 0.9)
    put(SFX, crunch(), T(IMP + 0.01), 0.7)
    put(SFX, lp(bp(noise(0.35), 250, 2600) * expd(0.35, 9), 3000), T(IMP + 0.02), 0.5)
    put(SFX, patter(), T(IMP + 0.12), 0.35, pan=0.1)
    put(SFX, boom(0.35), T(IMP + 0.05), 0.25)
    # klip 2: tane kameraya uçar, ekran kırmızı
    put(SFX, whoosh(PX - C2, 200, 3200, 0.6), T(C2), 0.35)
    put(SFX, riser(PX - C2 - 0.1), T(C2 + 0.05), 0.18)
    put(SFX, lp(noise(0.18), 500) * expd(0.18, 14), T(PX - 0.12), 0.6)
    # piksel geçişi ve piksel havai fişekler
    for k in range(8):
        put(SFX, bloop(500 + 120 * k, 900 + 160 * k, 0.05, 0.12), T(PX + 0.04 + k * 0.07), pan=-0.5 + k * 0.14)
    for t_, pn in ((PX + 0.25, -0.4), (PX + 0.85, 0.5), (SMASH + 0.15, 0.0)):
        put(SFX, pew(), T(t_ - 0.12), 0.12, pan=pn)
        put(SFX, popper(), T(t_), 0.25, pan=pn)
    # Fıstık narı atar, taşta kırılır; "bereket gelsin": bozuk paralar cüzdana
    put(SFX, stereo_move(whoosh(0.25, 600, 2200, 0.5), 0.4, -0.3), T(SMASH - 0.25), 0.3)
    put(SFX, crunch(), T(SMASH), 0.8, pan=-0.3)
    put(SFX, slam_hit(1.4), T(SMASH), 0.35, pan=-0.3)
    put(SFX, popper(), T(SMASH + 0.03), 0.35, pan=-0.2)
    put(SFX, bloop(300, 700, 0.08, 0.25), T(BER - 0.1), pan=0.3)
    for i in range(6):
        put(SFX, clink(), T(BER + i * 0.07 + 0.4), 0.45, pan=0.2 + 0.05 * i)
    put(SFX, cash_register(), T(BER + 0.6), 0.25, pan=0.3)
    # kapı açılır, içeri: merdiven boşluğu
    put(SFX, creak(0.42), T(IN), 0.35, pan=-0.4)
    put(SFX, stereo_move(whoosh(0.3, 300, 2000, 0.5), -0.5, 0.2), T(D1 - 0.05), 0.25)
    # basamaklar: iki basamakta bir adım (16 basamaklık kollar)
    for a, b in ((TF1, TL2), (TF2, D20)):
        for k in range(8):
            put(SFX, step_snd(0.9 if k % 2 else 0.7), T(a + (b - a) * (k + 0.5) / 8), 0.5, pan=-0.2 if k % 2 else 0.2)
    # "bu seferlik"ler başa zıplar, cüzdandan para uçar
    for t_ in (I1, I2, I3):
        put(SFX, bloop(380, 1250, 0.08, 0.3), T(t_))
        put(SFX, clink(), T(t_ + 0.05), 0.35, pan=0.2)
        put(SFX, bloop(1300, 500, 0.12, 0.16), T(t_ + 0.08), pan=0.3)
    # komşu Karamel kapıyı açar, kargoyu uzatır
    put(SFX, creak(0.35), T(TL2 - 0.3), 0.25, pan=0.5)
    put(SFX, woof(), T(TL2 - 0.1), 0.35, pan=0.5)
    # 20 Ocak: nefes nefese; otomatik söner (tık), cüzdan açılır, güve, hüzünlü trombon (müzik de durur)
    put(SFX, inhale(0.3), T(D20 + 0.15), 0.4)
    put(SFX, inhale(0.3), T(D20 + 0.6), 0.3)
    put(SFX, key_click(0.8), T(BOS - 0.02), pan=-0.3)
    put(SFX, flutter(0.9), T(BOS + 0.08), 0.55, pan=0.3)
    put(SFX, sad_trombone(), T(BOS + 0.15), 0.3)
    # "Narı kır": ışık tık diye yanar (floresan vızıltısı), her şey geri sarılır, paralar cüzdana döner
    put(SFX, key_click(0.8), T(PLAN - 0.01), pan=-0.3)
    put(SFX, np.sin(2 * np.pi * 100 * tt(0.25)) * expd(0.25, 9) * 0.25, T(PLAN + 0.02), 0.5)
    d = 0.5
    t = tt(d)
    whir = sweep_bp(noise(d), 3500 - 2600 * (t / d), q=3) * np.clip(t / 0.04, 0, 1) * np.clip((d - t) / 0.05, 0, 1)
    put(SFX, whir, T(PLAN + 0.05), 0.35)
    for k in range(10):
        put(SFX, step_snd(0.6), T(PLAN + 0.08 + k * 0.045), 0.4, pan=0.2 - 0.04 * k)
    for t_ in (0.25, 0.32, 0.4):
        put(SFX, clink(), T(PLAN + t_), 0.3, pan=0.1)
    # telefon, kart telefondan büyür, "250"de kalem, Fıstık'ın keyifli mırıltısı
    put(SFX, pling(1568, 0.1, 0.45), T(TEL + 0.02))
    put(SFX, bloop(500, 1100, 0.07, 0.16), T(TEL + 0.1))
    put(SFX, stereo_move(whoosh(0.35, 400, 2000, 0.4), 0.0, 0.0), T(HERO - 0.08), 0.16)
    put(SFX, bloop(500, 1100, 0.07, 0.18), T(HERO + 0.3))
    put(SFX, chalk(0.38, 0.2), T(D250 - 0.05), pan=0.1)
    put(SFX, pling(1976, 0.09, 0.35), T(D250 + 0.35), pan=0.1)
    put(SFX, mrrp(), T(D250 + 0.25), 0.35, pan=0.05)
    # kart telefona döner; planla hızla yukarı; kendi kapısı açılır, içerisi sıcak
    put(SFX, bloop(1100, 500, 0.07, 0.14), T(RUN - 0.15))
    put(SFX, stereo_move(whoosh(HOME - RUN, 300, 2600, 0.6), 0.3, -0.3), T(RUN + 0.02), 0.25)
    for k in range(14):
        put(SFX, step_snd(0.6), T(RUN + 0.06 + k * (HOME - RUN - 0.12) / 14), 0.4, pan=-0.2 if k % 2 else 0.2)
    put(SFX, creak(0.42), T(HOME), 0.3, pan=-0.4)
    put(SFX, fm_bell(1046.5, 0.9, 0.12), T(HOME + 0.08))
    # klip 3: şehir üstünde havai fişekler (seslendirme altında kısık)
    put(SFX, stereo_move(whoosh(0.4, 250, 1800, 0.5), -0.2, 0.2), T(CITY - 0.05), 0.25)
    put(AMB, lp(noise(6.3), 380) * 0.15, T(CITY))
    for j, t_ in enumerate((0.1, 0.75, 1.45, 2.2, 2.95, 3.7, 4.45, 5.2, 5.9)):
        put(SFX, fw_pop(0.55), T(CITY + t_), 0.3 if t_ < 2.6 else 0.22, pan=(-0.4, 0.4, 0.0, -0.6, 0.6, -0.2, 0.3, -0.4, 0.4)[j])
    takip_sfx(T, o)


def cue_aile(t0, skip=0, o=None):
    """Aile boyu tuzağı, dinamik sürüm (aile.js'teki çekimlerle aynı takvim): market uğultusu ve floresan; Ceviz'in atlayışı
    (yükselen vınlama, kapışta çarpma ve parıltı, iniş gümlemesi, sincap cıvıltısı, "ucuzdur"da çan); VS ekranı (kamçı,
    fiyatlar çarparak, "VS"de gök gürültüsü); gerçek 3 sn karar (her saniye bip, aralarda tık, hızlanan kalp; müzik durur);
    kasa (okuyucu bip'leri, sayaç, "çın", kırmızı hata bip'i, "+3,10 TL" damgası); dram (yalnız "daaan", müzik susar); siren
    ve raf boyunca hızlı kayış, "4'te 1"; etikete dalış (hesap makinesine "bonk" ve çarpı, iki fosforlu kalem, kural);
    kapanışta cıvıltı; takip kartı."""
    o = o or {}
    T = at(t0, skip)
    if 'count' not in o:  # döngü sahnesi: yalnız müzik ve geçiş sesi
        return
    g = o.get
    GR, LD, PF, WH, TA, TB, VS = g('grab'), g('land'), g('puff'), g('whip'), g('taga'), g('tagb'), g('vs')
    C, Z, S1, SUM, SA, PA, PL, DR = g('count'), g('zero'), g('scan1'), g('sum'), g('scana'), g('pricea'), g('plus'), g('drama')
    SCI, SR_, Q, TIP, CX, DV, BR, LW, CTA, F = g('sci'), g('siren'), g('quart'), g('tip'), g('calcx'), g('dive'), g('birim'), g('law'), g('cta'), g('follow')

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def scan(f=2350):  # kasa okuyucusunun bip'i
        d = 0.11
        return np.sin(2 * np.pi * f * tt(d)) * adsr(int(d * SR), 0.003, 0.02, 0.8, 0.02) * 0.5

    def siren_snd(d):  # iki tonlu siren, alçak sesle
        t = tt(d)
        f = 760 + 220 * (np.sin(2 * np.pi * 1.6 * t) > 0)
        x = np.sin(2 * np.pi * phase(lp(f.astype(float), 30))) * 0.5 + 0.25 * np.sin(2 * np.pi * 2 * phase(lp(f.astype(float), 30)))
        return x * np.clip(t / 0.1, 0, 1) * np.clip((d - t) / 0.2, 0, 1) * 0.35

    # market ortamı: floresan vızıltısı, uğultu, uzak kasa bip'leri
    n = int((F + 0.3) * SR)
    put(AMB, np.sin(2 * np.pi * 100 * np.arange(n) / SR) * 0.012 + lp(rng.uniform(-1, 1, n), 380) * 0.05, T(0))
    put(AMB, murmur(F + 0.3) * 0.5, T(0))
    for t_, pn in ((1.3, 0.6), (13.0, 0.5), (15.6, -0.6), (19.9, 0.4)):
        put(SFX, scan(), T(t_), 0.1, pan=pn)
    # 1 · atlayış: vınlama, kapış (çarpma, parıltı), iniş, cıvıltı, "ucuzdur" çanı
    put(SFX, whoosh(0.4, 300, 2600, 0.6), T(0.0), 0.3)
    put(SFX, slam_hit(1.3), T(GR), 0.45)
    put(SFX, pling(1568, 0.14, 0.5), T(GR + 0.03), pan=-0.2)
    put(SFX, popper(), T(GR + 0.05), 0.25, pan=-0.2)
    put(SFX, lp(kick(1.0), 260), T(LD), 0.8)
    put(SFX, lp(noise(0.25), 1200) * expd(0.25, 14), T(LD + 0.01), 0.3)
    put(SFX, chitter(), T(LD + 0.25), 0.4, pan=-0.3)
    for k, f in enumerate((1047, 1319, 1568)):
        put(SFX, pling(f, 0.07, 0.4), T(LD + 0.4 + k * 0.07), pan=-0.2 + 0.1 * k)
    put(SFX, fm_bell(1568, 0.7, 0.14), T(PF + 0.05), pan=-0.2)
    # 2 · VS: kamçı, fiyatlar çarparak, "VS"de gök gürültüsü
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(WH - 0.03), 0.4)
    put(SFX, slam_hit(1.0), T(TA), 0.5, pan=-0.4)
    put(SFX, slam_hit(1.15), T(TB), 0.5, pan=0.4)
    put(SFX, boom(0.6), T(VS), 0.45)
    put(SFX, lp(crunch(), 5000), T(VS + 0.02), 0.3)
    # 3 · gerçek 3 saniye: kalp (aile.js ile aynı takvim), saniye bip'leri, tık, son anda nefes
    k, t_ = 0, C + 0.05
    while t_ < Z - 0.1:
        put(SFX, thump(0.55), T(t_)); put(SFX, thump(0.35), T(t_ + 0.15))
        t_ += max(0.42, 0.6 - 0.03 * k); k += 1
    m = int(round(Z - C))
    for j in range(m):
        put(SFX, pluck(81 if j < m - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
        put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
    put(SFX, inhale(0.3), T(Z - 0.32), 0.5)
    # 4 · kasa: Fıstık'ın iki okutması, sayaç ve "çın"; Ceviz'in okutması, hata bip'i, "+3,10 TL" damgası
    put(SFX, slam_hit(0.9), T(Z), 0.35)
    put(SFX, scan(), T(S1), 0.35, pan=0.45); put(SFX, scan(), T(S1 + 0.27), 0.35, pan=0.45)
    for k in range(5):
        put(SFX, tick(True, 0.12), T(SUM - 0.25 + k * 0.05), pan=0.45)
    put(SFX, cash_register(), T(SUM), 0.35, pan=0.4)
    put(SFX, scan(), T(SA), 0.35, pan=-0.45)
    put(SFX, buzzer(0.28), T(PA), 0.22, pan=-0.45)
    put(SFX, stamp(), T(PL), 0.75, pan=-0.3)
    put(SFX, slide_whistle(900, 260, 0.4), T(PL + 0.15), 0.22, pan=-0.3)
    # 5 · dram: yalnız "daaan" (müzik susar)
    st = sting()[int(0.44 * SR):]
    fade = np.clip((len(st) - np.arange(len(st))) / (0.35 * SR), 0, 1)
    put(SFX, st[: int((SCI - DR + 0.1) * SR)] * fade[: int((SCI - DR + 0.1) * SR)], T(DR), 0.5)
    put(SFX, boom(0.45), T(DR), 0.28)
    # 6 · araştırma: kamçı, siren, raf boyunca hızlı kayış, "4'te 1"
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(SCI - 0.03), 0.4)
    put(SFX, stereo_move(whoosh(TIP - SCI - 0.2, 150, 900, 0.5), 0.6, -0.6), T(SCI + 0.1), 0.18)
    put(SFX, siren_snd(TIP - SR_), T(SR_), 0.5)
    put(SFX, slam_hit(1.1), T(Q), 0.45)
    # 7 · etikete dalış: hesap makinesine çarpı, dalış, iki fosforlu kalem, kural
    put(SFX, stereo_move(whoosh(0.3, 3000, 400, 0.6), 0.0, 0.0), T(TIP - 0.05), 0.3)
    put(SFX, bloop(500, 1100, 0.07, 0.2), T(TIP + 0.15))
    put(SFX, boing(0.4, 0.3), T(CX), 0.4)
    put(SFX, buzzer(0.2), T(CX + 0.02), 0.15)
    put(SFX, whoosh(0.45, 2400, 300, 0.5), T(DV), 0.22)
    put(SFX, chalk(0.3, 0.22), T(BR), pan=-0.3); put(SFX, chalk(0.3, 0.22), T(BR + 0.22), pan=0.3)
    put(SFX, pling(1976, 0.1, 0.35), T(BR + 0.3), pan=0.3)
    put(SFX, slam_hit(1.2), T(LW), 0.25)
    # 8 · kapanış: dedektif Ceviz cıvıldar
    put(SFX, stereo_move(whoosh(0.3, 300, 1800, 0.4), -0.2, 0.2), T(CTA - 0.05), 0.2)
    put(SFX, chitter(), T(CTA + 0.6), 0.3, pan=-0.3)
    takip_sfx(T, o)



def cue_iade(t0, skip=0, o=None):
    """İade saati (iade.js'teki çekimlerle aynı takvim): oda tonu ve uzak kuşlar; kanca (montun "pof"u, "rezalet"te
    ürperme, "Saat"te saat çanı ve kırmızı nabızla tik-taklar); takvime dalış (vınlama); 14 gün tek tek dolar (yükselen
    tıklar), "14 GÜN" çanı, "SEBEP GEREKMEZ" damgası; kamera iner, mont kutuya uçar, kutu kapanır (karton, bant), "İADE"
    etiketi ve konfeti; VS (kamçı, tabelalar, etiket asılır, "kim"de soru tınısı); gerçek 3 sn karar (kalp, saniye
    bip'leri, tık; müzik susar); cevap (zafer tınısı, kargo arabası: motor, fren gıcırtısı, kutu atlar, araba gider; "SEN:
    0 TL"de yazar kasa); tuzak (esneme, yatağa zıplama, horlama, hızlandırılmış zaman: hızlı tik'ler ve sayfa hışırtısı,
    "15"te buzzer ve sessizlik, etiket düşer, mont fırlayıp üstüne çöker, kanatlı para: kanat çırpma, hüzünlü trombon);
    kapanış (dolap gıcırtısı, kutu çığı, kafaya "bonk", tepedeki kutu düşer); takip kartı."""
    o = o or {}
    T = at(t0, skip)
    if 'count' not in o:  # döngü sahnesi: yalnız müzik ve geçiş sesi
        return
    g = o.get
    PF, CR, TK, DV, DY, GN, ST = g('puff'), g('cringe'), g('tik'), g('dive'), g('days'), g('gun'), g('stamp')
    TL, PK, LB, WH, SN, SA, FE, KM = g('tilt'), g('pack'), g('label'), g('whip'), g('sen'), g('satici'), g('fee'), g('kim')
    C, Z, WN, VN, SP, PI_, AW, OD = g('count'), g('zero'), g('win'), g('van'), g('stop'), g('pick'), g('away'), g('ode')
    RM, TZ, FL, LT, LP, D15, PE, CO, FY = g('room'), g('tuzak'), g('flop'), g('later'), g('lapse'), g('d15'), g('peel'), g('coat'), g('fly')
    CTA, OP, SL, BK, TE, F = g('cta'), g('open'), g('spill'), g('bonk'), g('teeter'), g('follow')

    def thump(v):  # kalp: alt vuruş + üst katman
        x = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16)
        h = np.sin(2 * np.pi * phase(glide(170, 95, 0.1))) * expd(0.1, 30) * 0.45
        x[: len(h)] += h
        return x * v

    def engine(d):  # minibüs motoru: alçak, titreşen uğultu
        t = tt(d)
        f = 58 + 10 * np.sin(2 * np.pi * 6 * t)
        x = wave_(phase(f), 'saw') * 0.35 + lp(noise(d), 260) * 1.4
        return lp(x, 900) * np.clip(t / 0.08, 0, 1) * np.clip((d - t) / 0.12, 0, 1) * 0.6

    def screech(d):  # fren gıcırtısı
        t = tt(d)
        f = 2300 + 260 * np.sin(2 * np.pi * 21 * t)
        x = np.sin(2 * np.pi * phase(f)) * 0.4 + bp(noise(d), 1800, 4200) * 0.5
        return x * np.sin(np.pi * t / d) ** 0.6 * 0.5

    def yawn(d=0.55):  # esneme: inen, boğuk "haaah"
        t = tt(d)
        x = wave_(phase(glide(260, 140, d)), 'saw') * 0.3 + bp(noise(d), 300, 1400) * 0.5
        return lp(x, 1500) * np.sin(np.pi * t / d) ** 1.5 * 0.7

    # oda tonu: hafif uğultu, uzak kuş cıvıltıları (kanca ve tuzak odada)
    n = int((F + 0.3) * SR)
    put(AMB, lp(rng.uniform(-1, 1, n), 300) * 0.04, T(0))
    for t_, pn in ((0.9, -0.6), (2.2, 0.5), (14.6, 0.6), (15.3, -0.5)):
        put(SFX, critter(2600, 2, 0.12), T(t_), 0.25, pan=pn)
    # 1 · kanca: montun "pof"u, ürperme, "Saat"te çan ve tik-tak (kırmızı nabızla aynı yarım saniyeler)
    put(SFX, whoosh(0.3, 300, 2000, 0.5), T(0.0), 0.2)
    put(SFX, lp(noise(0.25), 900) * expd(0.25, 10), T(PF), 0.5)
    put(SFX, boing(0.3, 0.2), T(PF + 0.02), 0.5)
    put(SFX, slide_whistle(400, 1300, 0.3), T(CR - 0.02), 0.18)
    put(SFX, lp(crunch(), 2500), T(CR + 0.02), 0.25)
    put(SFX, fm_bell(880, 0.9, 0.3), T(TK), pan=0.4)
    for j in range(3):
        put(SFX, woodblock(j % 2 == 0), T(TK + 0.06 + j * 0.5), 0.9, pan=0.4)
    put(SFX, riser(0.3), T(DV - 0.05), 0.25)
    put(SFX, whoosh(0.32, 2600, 300, 0.6), T(DV + 0.05), 0.3)
    # 2 · takvim: 14 gün yükselen tıklarla dolar, "14 GÜN" çanı, damga; kamera iner, mont uçar, kutu kapanır, etiket
    for i in range(14):
        put(SFX, pluck(72 + i, 0.06, 'square', 0.5, cut=5000, v=0.12), T(DY + i * 0.05), pan=-0.4 + 0.06 * i)
    put(SFX, ding_ding(), T(GN), 0.3)
    put(SFX, stamp(), T(ST), 0.8)
    put(SFX, lp(crunch(), 4000), T(ST + 0.02), 0.2)
    put(SFX, stereo_move(whoosh(0.28, 1800, 300, 0.6), 0.0, 0.0), T(TL - 0.02), 0.3)
    put(SFX, stereo_move(whoosh(0.3, 400, 2400, 0.6), 0.4, -0.5), T(PK), 0.35)
    put(SFX, cardboard(), T(PK + 0.22), 0.6, pan=-0.4)
    put(SFX, lp(kick(0.6), 300), T(PK + 0.22), 0.35, pan=-0.4)
    put(SFX, paper_tear(0.22), T(LB - 0.08), 0.25, pan=-0.4)
    put(SFX, stamp(), T(LB), 0.45, pan=-0.4)
    put(SFX, popper(), T(LB + 0.02), 0.22, pan=-0.3)
    # 3 · VS: kamçı, tabelalar, etiket çarpar, "kim"de soru tınısı
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(WH - 0.03), 0.4)
    put(SFX, slam_hit(1.0), T(SN), 0.35, pan=-0.4)
    put(SFX, slam_hit(1.15), T(SA), 0.35, pan=0.4)
    put(SFX, slam_hit(0.9), T(FE), 0.5)
    put(SFX, lp(crunch(), 5000), T(FE + 0.02), 0.2)
    put(SFX, bloop(500, 900, 0.12, 0.3), T(KM), 0.6)
    put(SFX, bloop(700, 1300, 0.14, 0.3), T(KM + 0.13), 0.6)
    # 4 · gerçek 3 saniye: kalp (iade.js ile aynı takvim), saniye bip'leri, tık, son anda nefes
    k, t_ = 0, C + 0.05
    while t_ < Z - 0.1:
        put(SFX, thump(0.55), T(t_)); put(SFX, thump(0.35), T(t_ + 0.15))
        t_ += max(0.42, 0.6 - 0.03 * k); k += 1
    m = int(round(Z - C))
    for j in range(m):
        put(SFX, pluck(81 if j < m - 1 else 86, 0.14, 'square', 0.5, cut=4000, v=0.3), T(C + j))
        put(SFX, tick(j % 2 == 0, 0.22), T(C + j + 0.5), pan=0.2)
    put(SFX, inhale(0.3), T(Z - 0.32), 0.5)
    # 5 · cevap: zafer tınısı, Diken irkilir; kargo arabası gelir, frenler, kutu atlar, gider; "SEN: 0 TL"
    put(SFX, slam_hit(0.9), T(Z), 0.35)
    for k, f in enumerate((1047, 1319, 1568, 2093)):
        put(SFX, pling(f, 0.12, 0.45), T(WN + k * 0.06), pan=0.3)
    put(SFX, slide_whistle(1400, 500, 0.35), T(WN + 0.1), 0.18, pan=0.4)
    put(SFX, stereo_move(engine(AW + 0.45 - VN), -0.8, 0.8), T(VN), 0.5)
    put(SFX, screech(0.32), T(SP - 0.12), 0.35, pan=-0.3)
    put(SFX, lp(kick(0.5), 220), T(SP), 0.3, pan=-0.3)
    put(SFX, boing(0.3, 0.25), T(PI_), 0.6, pan=-0.3)
    put(SFX, cardboard(), T(PI_ + 0.3), 0.5, pan=-0.2)
    put(SFX, stereo_move(whoosh(0.45, 300, 1800, 0.6), -0.3, 0.9), T(AW), 0.35)
    put(SFX, cash_register(), T(OD), 0.35, pan=-0.3)
    put(SFX, popper(), T(OD + 0.04), 0.2, pan=-0.3)
    # 6 · tuzak: kamçı, kutuya yakınlaşmada "daan", esneme, yatağa zıplama, "sonra yaparım" bloop'u, horlama;
    #     hızlandırılmış zaman (hızlı tik'ler, sayfa hışırtısı); "15"te buzzer; etiket düşer; mont çöker; kanatlı para
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(RM - 0.03), 0.4)
    st = sting()[int(0.44 * SR):]
    put(SFX, st[: int(0.5 * SR)] * np.clip((int(0.5 * SR) - np.arange(int(0.5 * SR))) / (0.2 * SR), 0, 1), T(TZ), 0.35)
    put(SFX, yawn(), T(TZ - 0.05), 0.5)
    put(SFX, boing(0.4, 0.3), T(FL + 0.3), 0.6, pan=0.4)
    put(SFX, bloop(420, 900, 0.1, 0.3), T(LT), 0.7, pan=0.2)
    put(SFX, snore(0.3), T(FL + 0.42), 0.6, pan=0.4)
    for j in range(9):
        put(SFX, woodblock(j % 2 == 0), T(LP + j * 0.05), 0.5, pan=-0.1)
        put(SFX, paper_tear(0.05), T(LP + 0.02 + j * 0.05), 0.12, pan=0.1)
    put(SFX, buzzer(0.4), T(D15), 0.35)
    put(SFX, boom(0.5), T(D15), 0.35)
    put(SFX, boing(0.3, 0.3), T(D15 + 0.14), 0.35, pan=0.3)  # yataktan fırlayış
    put(SFX, paper_tear(0.3), T(PE), 0.25, pan=-0.5)
    put(SFX, slide_whistle(1500, 400, 0.45), T(PE + 0.05), 0.12, pan=-0.5)
    put(SFX, cardboard(), T(CO), 0.6, pan=-0.5)
    put(SFX, stereo_move(whoosh(0.3, 500, 2200, 0.5), -0.6, 0.3), T(CO + 0.02), 0.35)
    put(SFX, lp(kick(1.0), 260), T(CO + 0.26), 0.7)
    put(SFX, lp(noise(0.2), 900) * expd(0.2, 14), T(CO + 0.27), 0.35)
    put(SFX, stereo_move(flutter(0.6), 0.0, 0.8), T(FY), 0.5)
    put(SFX, sad_trombone(), T(FY + 0.15), 0.3)
    # 7 · kapanış: dolap gıcırtısı, kutu çığı, kafaya "bonk", tepedeki kutu düşer
    put(SFX, stereo_move(whoosh(0.3, 300, 1800, 0.4), -0.2, 0.2), T(CTA - 0.05), 0.25)
    put(SFX, creak(0.3), T(OP - 0.05), 0.4, pan=0.3)
    for k in range(7):
        put(SFX, cardboard(), T(SL + 0.3 + k * 0.07), 0.45, pan=-0.1 + 0.08 * k)
    put(SFX, lp(kick(0.9), 240), T(SL + 0.42), 0.4)
    put(SFX, boing(0.35, 0.35), T(BK), 0.7, pan=-0.5)
    put(SFX, woodblock(False), T(BK), 0.9, pan=-0.5)
    put(SFX, cardboard(), T(TE + 0.55), 0.45, pan=0.5)
    put(SFX, lp(kick(0.5), 260), T(TE + 0.55), 0.25, pan=0.5)
    takip_sfx(T, o)

def cue_aktuel(t0, skip=0, o=None):
    """Aktüel tuzağı (aktuel.js'teki çekimlerle aynı takvim): şafakta sokak (rüzgâr, uzak kuşlar, kuyrukta mırıltı); kepenk
    tıkırdar, "kuyruk"ta kamera kayışı; "tuzak"ta kepenk fırlar (metal sürtünme, tepeye çarpma), dram vuruşu ve kırmızı nabız;
    kapıya dalış (yükselen vınlama, flaşta çarpma); reyon (floresan uğultusu): tabela zincirle iner (çarpma, zincir şıkırtısı),
    Ceviz koşar (hızlı adımlar, önden geçen kalabalık, ayak kayması), liste (kâğıt), çarpılı airfryer (iki hata bip'i),
    "kaptın"da zıplama, kutu dönerek uçar ve patilere oturur (tınılar, konfeti); soru (kamera kayışı, levha iner, "?"de soru
    tınısı; bekleme ve geri sayım yok, müzik sürer); cevap (Fıstık zıplayıp konar, kaynak hapı, "40" damgası ve çan,
    "ZORUNLU" damgası, Ceviz'e "bonk"); kural (kamçı, üç işaret tınısı, kalem çizgisi ve çarpılar, yutkunma, airfryer sepetten
    fırlar, konfeti); kapanış (balkonda rüzgâr ve cırcır böcekleri, bot söner: tıslama ve inen düdük); takip kartı."""
    o = o or {}
    T = at(t0, skip)
    if 'grab' not in o:  # döngü sahnesi: yalnız müzik ve geçiş sesi
        return
    g = o.get
    RT, KQ, TZ, DV, IN = g('rattle'), g('kuyruk'), g('tuzak'), g('dive'), g('in')
    SG, RUN, LS, YK, GR = g('sign'), g('run'), g('list'), g('yok'), g('grab')
    Q, DR, QM, ANS, KAC, WR, ZR = g('q'), g('drop'), g('qmark'), g('ans'), g('kac'), g('write'), g('zor')
    RL, CK, LW, STK, BK = g('rule'), g('chk'), g('listw'), g('strike'), g('back')
    CTA, PFF, F = g('cta'), g('pff'), g('follow')

    def clank(v=0.6):  # metal darbe ve inharmonik tını (cue_oda'daki asma kilit)
        out = np.zeros(int(0.5 * SR))
        x = bp(noise(0.05), 1500, 7000) * expd(0.05, 70) * 0.8
        b = fm_bell(587, 0.5, 0.3, ratio=2.76)
        out[: len(x)] += x
        out[: len(b)] += b[: len(out)]
        return out * v

    def rattle(d=0.45):  # kepenk tıkırdar: aktuel.js'teki |sin(40 t)| salınımıyla aynı vuruşlar, sönerek
        t = tt(d)
        return bp(noise(d), 900, 5000) * np.abs(np.sin(40 * t)) ** 6 * (1 - t / d) * 0.9

    def shutter(d=0.26):  # kepenk kalkar: metal sürtünme, tıkırtı, yükselen gıcırtı (cue_oda)
        t = tt(d)
        x = bp(noise(d), 600, 3500) * (0.5 + 0.5 * (np.sin(2 * np.pi * 38 * t) > 0)) * 0.6
        x += wave_(phase(glide(180, 420, d)), 'saw') * 0.08
        return lp(x, 4000) * np.sin(np.pi * t / d) ** 0.6

    def chains(d=0.5):  # zincir şıkırtısı: düzensiz, sönen metal tıklar
        out = np.zeros(int((d + 0.1) * SR))
        tm = 0.0
        while tm < d:
            c = bp(noise(0.03), 2500, 8000) * expd(0.03, 120) * (1 - tm / d)
            i = int(tm * SR)
            out[i : i + len(c)] += c
            tm += rng.uniform(0.025, 0.07)
        return out * 0.8

    def step(v=0.4):  # zeminde adım (cue_oda)
        return lp(noise(0.07), 700) * expd(0.07, 40) * 1.4 * v

    def skid(d=0.22):  # ayak kayması: kısa lastik gıcırtısı
        t = tt(d)
        f = 1700 + 300 * np.sin(2 * np.pi * 30 * t)
        x = np.sin(2 * np.pi * phase(f)) * 0.3 + bp(noise(d), 1200, 3500) * 0.4
        return x * np.sin(np.pi * t / d) ** 0.7 * 0.5

    def hum(d):  # floresan uğultusu
        t = tt(d)
        x = np.sin(2 * np.pi * 100 * t) * 0.5 + np.sin(2 * np.pi * 200 * t) * 0.2 + lp(noise(d), 400) * 0.6
        return x * np.clip(t / 0.1, 0, 1) * np.clip((d - t) / 0.15, 0, 1)

    def marker(d=0.16):  # keçeli kalem çizgisi
        t = tt(d)
        return bp(noise(d), 1500, 6000) * (0.6 + 0.4 * np.sin(np.pi * t / d)) * np.clip((d - t) / 0.03, 0, 1) * 0.5

    def deflate(d=0.6):  # bot söner: tıslama ve titreyen lastik
        t = tt(d)
        x = hp(noise(d), 2500) * 0.35 + wave_(phase(glide(320, 90, d)), 'saw') * 0.12 * (0.6 + 0.4 * np.sin(2 * np.pi * 25 * t))
        return lp(x, 6000) * np.clip(t / 0.03, 0, 1) * (1 - t / d) ** 0.7

    # 1 · kanca: şafakta sokak; kuyrukta mırıltı; kepenk tıkırdar; "kuyruk"ta kamera kapıya kayar
    put(AMB, wind(IN + 0.2) * 0.25, T(0))
    put(AMB, murmur(IN + 0.2) * 0.35, T(0), pan=-0.2)
    for t_, pn in ((0.15, 0.6), (1.4, -0.5)):
        put(SFX, critter(2600, 2, 0.12), T(t_), 0.22, pan=pn)
    put(SFX, bloop(300, 620, 0.08, 0.25), T(0.02), 0.5, pan=0.4)  # Ceviz'in sabırsız zıplaması
    put(SFX, clank(0.5), T(RT), pan=-0.2)
    put(SFX, rattle(0.45), T(RT), 0.6, pan=-0.2)
    put(SFX, stereo_move(whoosh(0.6, 300, 1400, 0.4), 0.5, -0.4), T(KQ), 0.18)
    # "tuzak": kepenk fırlar, tepeye çarpar; dram vuruşu
    put(SFX, shutter(0.26), T(TZ - 0.02), 0.5, pan=-0.2)
    put(SFX, clank(0.4), T(TZ + 0.24), pan=-0.2)
    st = sting()[int(0.44 * SR):]
    put(SFX, st[: int(0.55 * SR)] * np.clip((int(0.55 * SR) - np.arange(int(0.55 * SR))) / (0.25 * SR), 0, 1), T(TZ), 0.35)
    put(SFX, boom(0.6), T(TZ), 0.3)
    # kapıya dalış: yükselen vınlama, flaşta çarpma
    put(SFX, riser(IN - DV + 0.02), T(DV), 0.3)
    put(SFX, whoosh(0.34, 400, 3000, 0.6), T(DV + 0.02), 0.3)
    put(SFX, slam_hit(1.1), T(IN), 0.35)
    # 2 · reyon: floresan; tabela zincirle iner, çarpar, zincirler şıkırdar
    put(AMB, hum(RL + 0.3 - IN) * 0.05, T(IN))
    put(AMB, murmur(RL + 0.3 - IN) * 0.18, T(IN), pan=0.3)
    put(SFX, whoosh(0.3, 2000, 400, 0.5), T(SG), 0.25)
    put(SFX, clank(0.5), T(SG + 0.3))
    put(SFX, lp(kick(0.7), 260), T(SG + 0.3), 0.35)
    put(SFX, chains(0.6), T(SG + 0.32), 0.3)
    # Ceviz koşar gelir (hızlı adımlar), önden kalabalık geçer, ayak kayması; hız çizgileri
    put(SFX, stereo_move(whoosh(0.5, 300, 2600, 0.6), -0.8, 0.0), T(RUN), 0.25)
    for j in range(6):
        put(SFX, step(0.5), T(RUN + 0.05 + j * 0.09), pan=-0.6 + 0.12 * j)
    for k, off in enumerate((0.12, 0.28)):
        put(SFX, stereo_move(whoosh(0.55, 250, 1800, 0.5), -0.9, 0.9), T(RUN + off + 0.1), 0.2)
        for j in range(5):
            put(SFX, step(0.35), T(RUN + off + 0.12 + j * 0.11), pan=-0.7 + 0.35 * j)
    put(SFX, skid(0.22), T(RUN + 0.58), 0.6, pan=-0.3)
    put(SFX, lp(noise(0.25), 1200) * expd(0.25, 12), T(RUN + 0.6), 0.35, pan=-0.3)  # toz
    # liste: kâğıt hışırtısı; çarpılı airfryer: iki hata bip'i
    put(SFX, paper_tear(0.14), T(LS), 0.3, pan=0.3)
    put(SFX, bloop(420, 900, 0.09, 0.3), T(LS + 0.02), 0.6, pan=0.3)
    put(SFX, bloop(500, 1100, 0.08, 0.3), T(YK), 0.5, pan=0.5)
    put(SFX, buzzer(0.12), T(YK + 0.14), 0.25, pan=0.5)
    put(SFX, buzzer(0.12), T(YK + 0.22), 0.22, pan=0.5)
    # "kaptın": liste uçar, Ceviz zıplar, kutu dönerek patilere oturur, konfeti; iniş
    put(SFX, stereo_move(whoosh(0.3, 600, 2800, 0.5), 0.2, 0.9), T(GR - 0.05), 0.3)
    put(SFX, boing(0.35, 0.35), T(GR), 0.45, pan=-0.3)
    put(SFX, stereo_move(whoosh(0.22, 500, 3200, 0.6), 0.2, -0.3), T(GR + 0.01), 0.3)
    for k, f in enumerate((1047, 1319, 1568, 2093)):
        put(SFX, pling(f, 0.12, 0.45), T(GR + 0.21 + k * 0.05), pan=-0.3)
    put(SFX, popper(), T(GR + 0.24), 0.3, pan=-0.3)
    put(SFX, lp(kick(0.6), 260), T(GR + 0.42), 0.3, pan=-0.3)
    # 3 · soru: kamera tabelaya çıkar, levha iner, "?"de soru tınısı (bekleme yok, müzik sürer)
    put(SFX, stereo_move(whoosh(0.32, 500, 2200, 0.45), 0.0, 0.0), T(Q - 0.03), 0.25)
    put(SFX, whoosh(0.25, 1800, 500, 0.4), T(DR), 0.2)
    put(SFX, clank(0.45), T(DR + 0.26))
    put(SFX, chains(0.35), T(DR + 0.28), 0.25)
    put(SFX, bloop(500, 900, 0.12, 0.3), T(QM), 0.6)
    put(SFX, bloop(700, 1300, 0.14, 0.3), T(QM + 0.13), 0.6)
    # 4 · cevap: Fıstık zıplayarak gelir, matkap kutularına konar; kaynak hapı; "40" damgası; "ZORUNLU" damgası, Ceviz'e bonk
    put(SFX, stereo_move(whoosh(0.42, 300, 2000, 0.5), 0.9, 0.4), T(ANS), 0.3)
    put(SFX, boing(0.4, 0.3), T(ANS + 0.02), 0.4, pan=0.6)
    put(SFX, bloop(600, 1200, 0.07, 0.2), T(ANS + 0.12), 0.4)  # kaynak hapı
    put(SFX, cardboard(), T(ANS + 0.42), 0.4, pan=0.5)
    put(SFX, lp(kick(0.5), 240), T(ANS + 0.42), 0.3, pan=0.5)
    put(SFX, bloop(560, 1000, 0.08, 0.25), T(KAC), 0.35)
    put(SFX, stamp(), T(WR), 0.6)
    put(SFX, ding_ding(), T(WR + 0.08), 0.28)
    put(SFX, pling(1568, 0.1, 0.5), T(WR + 0.1), pan=0.5)
    put(SFX, stamp(), T(ZR), 0.7, pan=-0.2)
    put(SFX, lp(crunch(), 4000), T(ZR + 0.02), 0.2, pan=-0.2)
    put(SFX, boing(0.3, 0.3), T(ZR + 0.05), 0.4, pan=-0.4)
    put(SFX, woodblock(False), T(ZR + 0.05), 0.6, pan=-0.4)
    # 5 · kural: kamçı; üç işaret tınısı; airfryer satırı gelir; kalem çizgisi ve çarpılar; yutkunma; airfryer fırlar, konfeti
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(RL - 0.03), 0.4)
    for i, m in enumerate((79, 83, 86)):
        put(SFX, pluck(m, 0.12, 'square', 0.5, cut=4500, v=0.22), T(CK + i * 0.25), pan=-0.2 + 0.1 * i)
        put(SFX, tick(True, 0.2), T(CK + i * 0.25), pan=-0.2 + 0.1 * i)
    put(SFX, stereo_move(whoosh(0.25, 800, 2400, 0.4), 0.6, 0.0), T(LW), 0.2)
    put(SFX, bloop(300, 520, 0.1, 0.3), T(LW + 0.08), 0.5)
    put(SFX, marker(0.16), T(STK), 0.45)
    put(SFX, slam_hit(0.9), T(STK + 0.05), 0.3)
    put(SFX, buzzer(0.2), T(STK + 0.08), 0.18)
    put(SFX, gulp(), T(STK + 0.25), 0.3, pan=-0.4)
    put(SFX, boing(0.4, 0.35), T(BK), 0.45, pan=-0.3)
    put(SFX, stereo_move(whoosh(0.5, 400, 2600, 0.5), -0.3, 0.9), T(BK + 0.02), 0.28)
    put(SFX, popper(), T(BK + 0.1), 0.25, pan=0.4)
    for k, f in enumerate((1319, 1568, 2093)):
        put(SFX, pling(f, 0.1, 0.45), T(BK + 0.12 + k * 0.06), pan=0.4)
    # 6 · kapanış: balkon; rüzgâr ve cırcır böcekleri (utanç sessizliği); bot söner; takip kartı
    put(SFX, stereo_move(whoosh(0.3, 400, 2800, 0.6), 0.7, -0.6), T(CTA - 0.03), 0.35)
    put(AMB, wind(F + 3.6 - CTA) * 0.3, T(CTA))
    put(SFX, crickets(PFF - CTA - 0.1), T(CTA + 0.15), 0.6, pan=0.3)
    put(SFX, deflate(0.6), T(PFF), 0.35, pan=-0.5)
    put(SFX, slide_whistle(1300, 280, 0.55), T(PFF + 0.04), 0.12, pan=-0.5)
    put(SFX, flutter(0.4), T(PFF + 0.1), 0.2, pan=-0.5)
    put(SFX, boing(0.3, 0.3), T(PFF + 0.05), 0.4, pan=0.4)  # Ceviz irkilir
    put(SFX, crickets(F - PFF - 0.7), T(PFF + 0.65), 0.45, pan=0.3)
    takip_sfx(T, o)

def cue_gofret(t0, skip=0, o=None):
    """Gofret tuzağı (gofret.js'teki çekimlerle aynı takvim): reyon (floresan uğultusu, mırıltı); alışverişçiler gofrete uzanır,
    "kızacak"ta dördü birden homurdanır, öfke işaretleri patlar; "ama"da kamera yıldıza itilir; "indirim"de tını; "değil"de
    kırmızı çarpı iki damgayla iner (çarpma, vızıltı, dram vuruşu); yıldıza dalış (yükselen vınlama, flaşta çarpma) · marketin
    önü (rüzgâr, uzak kalabalık): adımlar, düşünce balonu, otomatik kapının "ding-dong"u ve kanat kayışı · reyon: kamçı, yıldızın
    sözcükleri yükselen tınılarla, "gördün"de zıplama, ışıltı ve altı gofret uçar (kucağa konuşlar) · çıkış: kamçı, kapı, fırlama,
    fiş yazıcısı, plan balonu, "çıktın"da yazar kasa · oda (akşam, cırcır): kamçı, gofretler masaya düşer, takvime plan tınıları,
    "?"de soru tınısı (bekleme yok, müzik sürer); "evet"te onay, kaynak hapı, ayraç; hızlandırılmış zamanda hızlı saat tiktakı,
    çatırtılar ve buruşan ambalajlar; "2 GÜN"e kayan düdük ve damga; "biter"de yutkunma, tahta tık, alçak vuruş · kural:
    kamçı, adımlar, Fıstık zıplar; tek gofret yukarı uçar; "kampanya"da yıldız şıngırdar; "sana"da iki "hayır" tıkırtısı;
    "değil"de yıldız söner (tıslama, inen düdük), Ceviz zıplar, konfeti · kapanış: kamçı, VS damgası, iki taraf için iki tını;
    takip kartı."""
    o = o or {}
    T = at(t0, skip)
    if 'see' not in o:  # döngü sahnesi: yalnız müzik ve geçiş sesi
        return
    g = o.get
    ANGRY, PUSH, INDR, DEGIL, DIVE, IN = g('angry'), g('push'), g('indirim'), g('degil'), g('dive'), g('in')
    THINK, DOOR, SEE, TOK, GOR = g('think'), g('door'), g('see'), [g('uc'), g('al'), g('iki'), g('ode')], g('gor')
    OUTT, FIS, CIK = g('out'), g('fis'), g('cik')
    Q, PLAN, QM, ANS, EVET = g('q'), g('plan'), g('qmark'), g('ans'), g('evet')
    HAFTA, LAPSE, GUN, BITER = g('hafta'), g('lapse'), g('gun'), g('biter')
    RULE, ONE, KAMP, SANA, DEG2 = g('rule'), g('one'), g('kamp'), g('sana'), g('deg2')
    CTA, STOK, TEK = g('cta'), g('stok'), g('tek')

    def hum(d):  # floresan uğultusu
        t = tt(d)
        x = np.sin(2 * np.pi * 100 * t) * 0.5 + np.sin(2 * np.pi * 200 * t) * 0.2 + lp(noise(d), 400) * 0.6
        return x * np.clip(t / 0.1, 0, 1) * np.clip((d - t) / 0.15, 0, 1)

    def step(v=0.4):  # zeminde adım
        return lp(noise(0.07), 700) * expd(0.07, 40) * 1.4 * v

    def grumble(d=0.45, f=120):  # kızgın homurtu: titreyen testere, ağız formantı
        t = tt(d)
        x = wave_(phase(f * (1 + 0.06 * np.sin(2 * np.pi * 7 * t))), 'saw') * 0.5
        x = bp(x, 250, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t) ** 2)
        return x * np.sin(np.pi * t / d) ** 0.5 * 0.8

    def slide(d=0.3):  # otomatik kapı kanadı kayar
        t = tt(d)
        return bp(noise(d), 300, 1500) * np.sin(np.pi * t / d) ** 0.8 * 0.35

    def printer(d=0.32):  # fiş yazıcısı: motor vızıltısı ve hızlı tıkırtılar
        t = tt(d)
        x = lp(wave_(phase(glide(900, 1150, d)), 'square'), 2500) * 0.05
        x += bp(noise(d), 2500, 6000) * np.abs(np.sin(2 * np.pi * 16 * t)) ** 8 * 0.5
        return x * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.03, 0, 1)

    def deflate(d=0.55):  # yıldız söner: tıslama, titreyen inen ton
        t = tt(d)
        x = hp(noise(d), 2500) * 0.3 + wave_(phase(glide(420, 110, d)), 'saw') * 0.1 * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t))
        return lp(x, 6000) * np.clip(t / 0.03, 0, 1) * (1 - t / d) ** 0.7

    # 1 · kanca: reyon; alışverişçiler uzanır (hareket 0,5 sn içinde), "kızacak"ta dönüp homurdanır
    put(AMB, hum(IN + 0.1) * 0.05, T(0))
    put(AMB, murmur(IN + 0.1) * 0.3, T(0), pan=0.2)
    put(SFX, bloop(420, 900, 0.07, 0.25), T(0.05), 0.4, pan=-0.4)
    put(SFX, bloop(520, 1100, 0.07, 0.25), T(0.2), 0.35, pan=0.4)
    put(SFX, slam_hit(0.8), T(ANGRY), 0.22)
    for i, (f, pn) in enumerate(((150, -0.5), (175, 0.5), (110, -0.7), (128, 0.7))):
        put(SFX, grumble(0.45, f), T(ANGRY + i * 0.06), 0.35, pan=pn)
        put(SFX, bloop(700, 1500, 0.05, 0.2), T(ANGRY + i * 0.06 + 0.07), 0.35, pan=pn)  # öfke işareti
    put(SFX, whoosh(0.95, 200, 1300, 0.35), T(PUSH), 0.3)
    put(SFX, pling(1568, 0.12, 0.45), T(INDR), 0.8)
    for k in range(2):  # iki çarpı çubuğu
        put(SFX, stamp(), T(DEGIL + k * 0.07), 0.55)
    put(SFX, slam_hit(1.0), T(DEGIL), 0.3)
    put(SFX, buzzer(0.2), T(DEGIL + 0.1), 0.18)
    put(SFX, boom(0.6), T(DEGIL), 0.3)
    put(SFX, riser(IN - DIVE + 0.02), T(DIVE), 0.3)
    put(SFX, whoosh(0.32, 400, 3000, 0.6), T(DIVE + 0.02), 0.3)
    put(SFX, slam_hit(1.1), T(IN), 0.32)
    # 2 · marketin önü: rüzgâr, uzak kalabalık; adımlar; düşünce balonu; kapı açılır (ding-dong, kanat), Ceviz girer
    put(AMB, wind(SEE + 0.3 - IN) * 0.22, T(IN))
    put(AMB, murmur(SEE + 0.3 - IN) * 0.12, T(IN), pan=-0.3)
    for j, tm in enumerate(np.arange(IN + 0.1, DOOR + 0.3, 0.32)):
        put(SFX, step(0.45), T(tm), pan=-0.6 + 0.25 * j)
    put(SFX, bloop(380, 800, 0.1, 0.3), T(THINK), 0.5, pan=-0.2)
    put(SFX, pling(1319, 0.08, 0.4), T(THINK + 0.12), 0.6, pan=-0.2)
    put(SFX, fm_bell(659, 0.6, 0.16), T(DOOR - 0.32))
    put(SFX, fm_bell(523, 0.8, 0.16), T(DOOR - 0.14))
    put(SFX, slide(0.26), T(DOOR - 0.3), 0.8)
    put(SFX, whoosh(0.3, 1200, 400, 0.3), T(DOOR + 0.05), 0.2)
    put(SFX, slide(0.24), T(DOOR + 0.42), 0.6)
    # 3 · reyon: kamçı; yıldızın sözcükleri tek tek; "gördün"de zıplama, ışıltı, altı gofret uçar ve konar
    put(AMB, hum(OUTT + 0.3 - SEE) * 0.05, T(SEE))
    put(AMB, murmur(OUTT + 0.3 - SEE) * 0.22, T(SEE), pan=0.3)
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(SEE - 0.03), 0.38)
    for t_, f in zip(TOK, (1047, 1319, 1568, 2093)):
        put(SFX, pling(f, 0.12, 0.4), T(t_))
    put(SFX, boing(0.42, 0.35), T(GOR), 0.45, pan=-0.4)
    put(SFX, jingle(0.12, 7), T(GOR), 0.8, pan=-0.3)
    for i in range(6):
        put(SFX, stereo_move(whoosh(0.24, 600, 3000, 0.4), 0.1, -0.4), T(GOR - 0.05 + i * 0.04), 0.14)
        put(SFX, lp(noise(0.05), 1600) * expd(0.05, 50), T(GOR + 0.21 + i * 0.04), 0.35, pan=-0.4)  # kucağa konar
    # 4 · çıkış: kamçı; kapı; kucak dolusu fırlar; fiş yazıcısı; plan balonu; "çıktın"da yazar kasa
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(OUTT - 0.03), 0.38)
    put(AMB, wind(Q + 0.3 - OUTT) * 0.2, T(OUTT))
    put(SFX, fm_bell(659, 0.5, 0.12), T(OUTT + 0.02))
    put(SFX, boing(0.4, 0.3), T(OUTT + 0.04), 0.4)
    put(SFX, lp(kick(0.6), 260), T(OUTT + 0.44), 0.3)
    put(SFX, slide(0.24), T(OUTT + 0.5), 0.5)
    put(SFX, printer(0.32), T(FIS), 0.8, pan=0.5)
    put(SFX, bloop(380, 800, 0.1, 0.3), T(FIS + 0.16), 0.45, pan=-0.5)
    put(SFX, boing(0.35, 0.3), T(CIK), 0.35)
    put(SFX, cash_register(), T(CIK + 0.05), 0.4, pan=0.4)
    # 5 · oda (akşam): kamçı; kartlar uçup gider; gofretler masaya düşer; takvime plan; "?" (bekleme yok)
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(Q - 0.03), 0.38)
    put(AMB, lp(noise(RULE + 0.3 - Q), 600) * 0.05, T(Q))
    put(SFX, crickets(RULE - Q), T(Q + 0.2), 0.12, pan=-0.5)
    put(SFX, stereo_move(whoosh(0.3, 500, 2400, 0.4), 0.0, 0.8), T(Q + 0.24), 0.16)
    for ii in range(6):
        put(SFX, lp(kick(0.45), 300), T(Q + 0.04 + ii * 0.04 + 0.2), 0.22, pan=0.4)
        put(SFX, lp(noise(0.04), 2500) * expd(0.04, 60), T(Q + 0.04 + ii * 0.04 + 0.2), 0.1, pan=0.4)
    for i, m in enumerate((72, 74, 76, 77, 79, 81)):
        put(SFX, pluck(m, 0.1, 'square', 0.5, cut=4500, v=0.16), T(PLAN + i * 0.1), pan=-0.4 + 0.15 * i)
    put(SFX, bloop(500, 900, 0.12, 0.3), T(QM), 0.6, pan=0.4)
    put(SFX, bloop(700, 1300, 0.14, 0.3), T(QM + 0.13), 0.6, pan=0.4)
    # 6 · cevap: kaynak hapı, "evet"te onay; ayraç; hızlandırılmış zaman: hızlı tiktak, çatırtılar, ambalajlar; "2 GÜN"; "biter"
    put(SFX, bloop(600, 1200, 0.07, 0.2), T(ANS + 0.12), 0.4)
    put(SFX, ding_ding(), T(EVET), 0.25)
    put(SFX, pling(1568, 0.1, 0.5), T(EVET + 0.05), pan=0.4)
    put(SFX, bloop(420, 900, 0.09, 0.3), T(HAFTA), 0.45)
    for i in range(6):
        put(SFX, tick(True, 0.18), T(HAFTA + i * 0.07), pan=-0.4 + 0.15 * i)
    for k, tm in enumerate(np.arange(LAPSE, LAPSE + 0.78, 0.05)):
        put(SFX, tick(k % 2 == 0, 0.22), T(tm))
    put(SFX, whoosh(0.4, 300, 2200, 0.4), T(LAPSE), 0.16, pan=-0.6)
    put(SFX, whoosh(0.4, 300, 2200, 0.4), T(LAPSE + 0.39), 0.16, pan=-0.6)
    for i in range(6):
        put(SFX, chomp(), T(LAPSE + i * 0.12 + 0.13), 0.28, pan=-0.1)
        put(SFX, paper_tear(0.08), T(LAPSE + i * 0.12 + 0.14), 0.18, pan=0.6)
    put(SFX, slide_whistle(1700, 600, 0.26), T(GUN), 0.12)
    put(SFX, stamp(), T(GUN + 0.13), 0.5, pan=-0.3)
    put(SFX, gulp(), T(BITER), 0.3)
    put(SFX, woodblock(False), T(BITER + 0.05), 0.6)
    put(SFX, boom(0.4), T(BITER), 0.25)
    # 7 · kural: kamçı; adımlar; Fıstık zıplayarak gelir; tek gofret yukarı; yıldız ayartır; "hayır" tıkırtısı; yıldız söner
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(RULE - 0.03), 0.38)
    put(AMB, hum(CTA + 0.3 - RULE) * 0.05, T(RULE))
    put(AMB, murmur(CTA + 0.3 - RULE) * 0.22, T(RULE), pan=0.3)
    for j in range(2):
        put(SFX, step(0.45), T(RULE + 0.1 + j * 0.25), pan=-0.7 + 0.3 * j)
    put(SFX, stereo_move(whoosh(0.42, 300, 2000, 0.5), 0.9, 0.4), T(RULE + 0.25), 0.28)
    put(SFX, boing(0.4, 0.3), T(RULE + 0.27), 0.4, pan=0.6)
    put(SFX, lp(kick(0.5), 260), T(RULE + 0.67), 0.28, pan=0.5)
    put(SFX, whoosh(0.26, 600, 2600, 0.4), T(ONE), 0.25, pan=-0.2)
    put(SFX, pling(1568, 0.12, 0.45), T(ONE + 0.26), pan=-0.4)
    put(SFX, boing(0.4, 0.3), T(ONE + 0.27), 0.35, pan=-0.4)
    for k in range(4):
        put(SFX, jingle(0.08, 5), T(KAMP + k * 0.12), 0.8, pan=0.1)
    put(SFX, woodblock(True), T(SANA + 0.04), 0.55, pan=-0.3)
    put(SFX, woodblock(False), T(SANA + 0.16), 0.55, pan=-0.3)
    put(SFX, deflate(0.55), T(DEG2), 0.4)
    put(SFX, slide_whistle(1300, 300, 0.5), T(DEG2 + 0.03), 0.12)
    put(SFX, boing(0.42, 0.3), T(DEG2 + 0.1), 0.35, pan=-0.4)
    put(SFX, popper(), T(DEG2 + 0.1), 0.3, pan=0.5)
    for k, f in enumerate((1319, 1568, 2093)):
        put(SFX, pling(f, 0.1, 0.45), T(DEG2 + 0.14 + k * 0.06), pan=0.5)
    # 8 · kapanış: VS; iki taraf için iki tını; "Yoruma yaz" hapı; takip kartı
    put(SFX, stereo_move(whoosh(0.28, 400, 3200, 0.7), 0.7, -0.7), T(CTA - 0.03), 0.38)
    put(SFX, stamp(), T(CTA + 0.3), 0.6)
    put(SFX, slam_hit(1.0), T(CTA + 0.32), 0.25)
    put(SFX, boom(0.5), T(CTA + 0.32), 0.25)
    put(SFX, bloop(440, 900, 0.1, 0.3), T(STOK), 0.5, pan=-0.5)
    put(SFX, boing(0.42, 0.3), T(STOK + 0.02), 0.3, pan=-0.5)
    put(SFX, bloop(600, 1200, 0.07, 0.2), T(STOK + 0.1), 0.35)
    put(SFX, bloop(560, 1150, 0.1, 0.3), T(TEK), 0.5, pan=0.5)
    put(SFX, boing(0.42, 0.3), T(TEK + 0.02), 0.3, pan=0.5)
    takip_sfx(T, o)


CUES = {k[4:]: v for k, v in globals().items() if k.startswith('cue_')}

# ═════════ ANA MÜZİK ═════════
CHORDS = [(36, [60, 64, 67, 71]), (43, [59, 62, 67, 74]), (45, [60, 64, 69, 72]), (41, [60, 65, 69, 72])]
MEL_A = [
    [(0, 72, .5), (.5, 76, .5), (1, 79, .75), (2, 76, .5), (2.5, 79, .5), (3, 84, .5), (3.5, 83, .5)],
    [(0, 81, .5), (.5, 79, 1), (2, 74, .5), (2.5, 76, .5), (3, 79, 1)],
    [(0, 76, .5), (.5, 79, .5), (1, 81, .75), (2, 84, .5), (2.5, 83, .5), (3, 81, .5), (3.5, 79, .5)],
    [(0, 77, .5), (.5, 76, .5), (1, 77, .5), (1.5, 79, 1.5), (3.5, 72, .5)],
]
MEL_B = [  # sakin bölüm: seyrek
    [(0, 79, 1), (1.5, 76, .5), (2, 79, 1.5)],
    [(0, 78, 1), (1.5, 74, .5), (2, 79, 1.5)],
    [(0, 76, 1), (1.5, 72, .5), (2, 76, 1.5)],
    [(0, 77, 1), (1.5, 81, .5), (2, 79, 1.5)],
]
duck = np.ones(N)  # kick sidechain pompası


def music_bar(bi, t0, mel=None, drums=True, fill=False, length=4):
    root, ch = CHORDS[bi % 4]
    beats = length
    put(MUS, pad(ch, beats * BEAT), t0, 1.0)
    for k in range(beats * 2):
        oc = 12 if k % 4 == 3 else 0
        put(MUS, bass(root + oc, BEAT * 0.45), t0 + k * BEAT / 2, 0.9)
    for k in range(beats * 4):  # arpej (stereo)
        m = ch[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]] + 12
        put(MUS, pluck(m, 0.1, 'square', 0.25, cut=4500, v=0.035), t0 + k * BEAT / 4, pan=-0.45 if k % 2 else 0.45)
    if mel:  # melodi + yankı (3/16 gecikme, karşı kanal)
        for b, m, d in mel[bi % 4]:
            if b >= beats:
                continue
            n = pluck(m, d * BEAT * 0.95, 'square', 0.5, cut=5000, v=0.085, vib=0.006)
            put(MUS, n, t0 + b * BEAT)
            put(MUS, lp(n, 2500), t0 + b * BEAT + 0.375, 0.35, pan=0.6)
    if drums:
        for b in range(beats):
            tb = t0 + b * BEAT
            put(MUS, kick(0.95), tb)
            i = int(tb * SR)
            if 0 <= i < N:
                dl = min(int(0.22 * SR), N - i)
                duck[i : i + dl] = np.minimum(duck[i : i + dl], 1 - 0.55 * np.exp(-np.arange(dl) / SR * 14))
            if b % 2 == 1:
                put(MUS, snare(0.55), tb)
                put(MUS, clap(0.45), tb)
            put(MUS, hat(0.22), tb + 0.25, pan=0.3)
            put(MUS, hat(0.12), tb + 0.125, pan=-0.3)
            put(MUS, hat(0.12), tb + 0.375, pan=-0.3)
        if fill:  # son vuruşta trampet geçişi
            for k in range(6):
                put(MUS, snare(0.25 + 0.08 * k), t0 + (beats - 1) * BEAT + k * BEAT / 6, pan=(k - 3) * 0.15)


def music_main(start, end, fill_before=()):
    """start'tan bitişe ölçü ölçü; son vuruş (end − 1 sn) akor + zil ile kapanır."""
    hit = end - 1.0
    t, bi = start, 0
    while t < hit - 1e-6:
        beats = int(round(min(4, (hit - t) / BEAT)))
        if beats <= 0:
            break
        fill = any(abs((t + beats * BEAT) - f) < 1e-3 for f in fill_before)
        music_bar(bi, t, MEL_A if (bi // 2) % 2 == 0 else MEL_B, fill=fill, length=beats)
        t += beats * BEAT
        bi += 1
    for m in [48, 60, 64, 67, 72, 76]:
        put(MUS, pluck(m, 1.0, 'square', 0.4, cut=3500, v=0.06), hit)
    put(MUS, kick(1.0), hit)
    put(MUS, crash(0.5), hit, pan=0.2)


# ═════════ MÜZİK TÜRLERİ ═════════
# reels.json → "musicPlan": [[başla, bitir, tür], ...]. Türler: chip (varsayılan), lofi, horror, quiz, pop, space, thriller, ragtime.
def seg_bus(a, b):
    return np.zeros((int((b - a) * SR) + 2 * SR, 2))


def ep_note(m, d, v=0.12):
    """elektrik piyano (FM, tını + tremolo)"""
    t = tt(d)
    f = freq(m)
    idx = 1.6 * np.exp(-t * 3.5) + 0.3
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6)
    x *= np.exp(-t * 1.6) * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t))
    x *= adsr(len(x), 0.004, 0.1, 1.0, 0.12)
    return x * v


def lofi(a, b, last=True, **kw):
    BPM = 84
    bt = 60 / BPM
    sw = 0.62  # swing: 8'liklerin ikincisi geç
    bus = seg_bus(a, b)
    L = b - a
    chords = [(41, [57, 60, 64, 67]), (40, [55, 59, 62, 67]), (38, [57, 60, 62, 65]), (36, [55, 59, 64, 67])]  # Fmaj9 Em7 Dm9 Cmaj7
    mel = [[(1.5, 72), (2.5, 76)], [(0.5, 74), (2.0, 71)], [(1.0, 69), (2.5, 72)], [(0.5, 67), (3.0, 64)]]
    nbar = int(np.ceil(L / (4 * bt)))
    for bi in range(nbar):
        t0 = bi * 4 * bt
        root, ch = chords[bi % 4]
        for k, m in enumerate(ch):  # akor, hafif arpejli
            put(bus, ep_note(m, 4 * bt * 0.95, 0.09), t0 + k * 0.018, pan=(k - 1.5) * 0.25)
        for off, m in [(0, root), (2.5 * bt, root + 7), (3 * bt, root)]:
            x = np.sin(2 * np.pi * freq(m) * tt(bt * 0.9)) * adsr(int(bt * 0.9 * SR), 0.01, 0.2, 0.7, 0.08)
            put(bus, np.tanh(x * 1.5) * 0.4, t0 + off)
        for off, m in mel[bi % 4]:
            put(bus, ep_note(m + 12, bt * 1.2, 0.05), t0 + off * bt, pan=0.3)
            put(bus, lp(ep_note(m + 12, bt * 1.2, 0.05), 2000), t0 + off * bt + 0.75 * bt, 0.4, pan=-0.4)
        for beat in range(4):
            tb = t0 + beat * bt
            if beat in (0,) or (beat == 2 and bi % 2):
                put(bus, kick(0.55) * 0.9, tb)
            if beat == 2 and not bi % 2:
                put(bus, kick(0.45), tb + 0.5 * bt * (sw * 2 - 1) + bt * 0.5)
            if beat in (1, 3):
                sn = lp(snare(0.5), 3500)
                put(bus, sn, tb)
            for e8 in range(2):
                put(bus, hat(0.12 if e8 else 0.18), tb + (sw * bt if e8 else 0), pan=0.25)
    # plak cızırtısı ve bant hışırtısı
    n = len(bus)
    cr = np.zeros(n)
    idx = rng.choice(n, int(L * 18), replace=False)
    cr[idx] = rng.uniform(0.05, 0.25, len(idx))
    cr = hp(np.convolve(cr, np.exp(-np.arange(30) / 5), 'same'), 1500)
    hiss = lp(noise(n / SR), 5000)[:n] * 0.012
    bus += np.stack([cr + hiss, cr * 0.8 + hiss], 1)
    # bant titremesi (wow) + kısık tepe
    spd = 1 + 0.0035 * np.sin(2 * np.pi * 0.55 * np.arange(n) / SR)
    bus = np.stack([lp(varispeed(bus[:, c], spd), 6500) for c in range(2)], 1)
    put(MUS, bus[: int(L * SR)] * 1.25, a)


def horror(a, b, last=True, **kw):
    L = b - a
    t = tt(L + 0.5)
    n = len(t)
    k = t / L
    drone = sum(wave_(phase(np.full(n, f)), 'saw') for f in (55, 55.4, 58.3, 82.4 * 0.998))
    drone = sweep_lp(drone, 250 + 700 * k ** 2) * 0.22
    cluster = sum(np.sin(2 * np.pi * f * (1 + 0.004 * np.sin(2 * np.pi * (5 + i) * t)) * t) for i, f in enumerate((1760, 1864.7, 1975.5)))
    cluster *= 0.03 * k ** 1.5
    sub = np.sin(2 * np.pi * 36 * t) * 0.25 * (0.5 + 0.5 * k)
    bed = drone + cluster + sub
    bed[: int(0.15 * SR)] *= np.linspace(0, 1, int(0.15 * SR))
    put(MUS, np.stack([bed, np.roll(bed, 300)], 1)[: int(L * SR)], a)
    # kalp atışı, giderek hızlanır (beatsEnd: sahne kendi atışını devralırsa burada durur)
    tm = 0.05
    while tm < min(L, kw.get('beatsEnd', b) - a) - 0.15:
        gap = lerp_(0.85, 0.36, tm / L)
        for j, v in ((0, 0.9), (0.16, 0.6)):
            h = np.sin(2 * np.pi * phase(glide(70, 40, 0.18))) * expd(0.18, 16) * v
            put(MUS, h, a + tm + j)
        tm += gap


def lerp_(x, y, k):
    return x + (y - x) * min(1, max(0, k))


def brass(ms, d, v=0.1):
    t = tt(d)
    x = sum(wave_(phase(np.full(len(t), freq(m) * det)), 'saw') for m in ms for det in (0.997, 1.003))
    x = sweep_lp(x, 700 + 3800 * np.exp(-t * 9) + 300) * adsr(len(t), 0.012, 0.08, 0.7, 0.05)
    return x * v / len(ms)


def quiz(a, b, last=True, **kw):
    """yarışma programı: swing, bakır nefesli vuruşlar, yürüyen bas, ride"""
    BPM = 132
    bt = 60 / BPM
    sw = 0.66
    L = b - a
    bus = seg_bus(a, b)
    prog_ = [(46, [62, 65, 70]), (43, [62, 67, 70]), (48, [63, 67, 72]), (41, [60, 65, 69])]  # Bb Gm Cm F
    walk = [[0, 4, 7, 9], [0, 3, 7, 5], [0, 3, 7, 6], [0, 4, 7, -1]]
    end = L - (1.0 if last else 0)
    nbar = int(np.ceil(end / (4 * bt)))
    for bi in range(nbar):
        t0 = bi * 4 * bt
        root, ch = prog_[bi % 4]
        for beat in range(4):
            tb = t0 + beat * bt
            if tb >= end:
                break
            m = root + walk[bi % 4][beat]
            x = (wave_(phase(np.full(int(bt * SR), freq(m))), 'tri') * 0.6 + np.sin(2 * np.pi * freq(m) * tt(bt))) * expd(bt, 5)
            put(bus, lp(x, 900) * 0.42, tb)
            put(bus, hp(noise(0.25), 5000) * expd(0.25, 9) * 0.16 + np.sin(2 * np.pi * 5200 * tt(0.25)) * expd(0.25, 12) * 0.02, tb, pan=0.4)  # ride
            if beat % 2 == 1:
                put(bus, hp(noise(0.12), 5000) * expd(0.12, 30) * 0.12, tb + sw * bt, pan=0.4)
                put(bus, lp(snare(0.32), 4000), tb)
            if beat == 0:
                put(bus, kick(0.6), tb)
        for off in (1 + sw, 3 + sw):  # nefesli vuruşlar
            if t0 + off * bt < end:
                put(bus, brass([m + 12 for m in ch], bt * 0.45, 0.32), t0 + off * bt)
    if last:
        put(bus, brass([58, 62, 65, 70, 74], 1.2, 0.5), end)
        put(bus, crash(0.5), end, pan=0.2)
        put(bus, kick(1.0), end)
    put(MUS, bus[: int(L * SR)] * 1.1, a)


def chip(a, b, last=True, **kw):
    t, bi = a, 0
    hit = b - (1.0 if last else 0)
    while t < hit - 1e-6:
        beats = int(round(min(4, (hit - t) / BEAT)))
        if beats <= 0:
            break
        music_bar(bi, t, MEL_A if (bi // 2) % 2 == 0 else MEL_B, length=beats)
        t += beats * BEAT
        bi += 1
    if last:
        for m in [48, 60, 64, 67, 72, 76]:
            put(MUS, pluck(m, 1.0, 'square', 0.4, cut=3500, v=0.06), hit)
        put(MUS, kick(1.0), hit)
        put(MUS, crash(0.5), hit, pan=0.2)


def marimba(m, d=0.35, v=0.18):
    t = tt(d)
    f = freq(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)
    return x * v


def pop(a, b, last=True, **kw):
    """hafif tropik pop: 104 BPM, dörtlük kick, el çırpma, vuruş arası akorlar, marimba"""
    BPM = kw.get('bpm', 104)
    bt = 60 / BPM
    L = b - a
    bus = seg_bus(a, b)
    prog_ = [(45, [57, 60, 64]), (41, [57, 60, 65]), (36, [55, 60, 64]), (43, [55, 59, 62])]  # Am F C G
    arp = [0, 2, 1, 2, 0, 2, 1, 3]
    end = L - (1.0 if last else 0)
    nbar = int(np.ceil(end / (4 * bt)))
    for bi in range(nbar):
        t0 = bi * 4 * bt
        root, ch = prog_[bi % 4]
        for beat in range(4):
            tb = t0 + beat * bt
            if tb >= end:
                break
            put(bus, kick(0.75), tb)
            if beat % 2:
                put(bus, clap(0.6), tb)
            put(bus, hat(0.2, open_=True) * 0.5, tb + bt / 2, pan=0.3)
            for m in ch:  # vuruş arası akor (pluck)
                put(bus, pluck(m + 12, bt * 0.3, 'square', 0.3, cut=3000, v=0.035), tb + bt / 2, pan=-0.2)
            x = np.sin(2 * np.pi * freq(root) * tt(bt * 0.9)) * adsr(int(bt * 0.9 * SR), 0.01, 0.1, 0.8, 0.05)
            put(bus, np.tanh(x * 1.4) * 0.38, tb)
        for k in range(8):
            if t0 + k * bt / 2 < end:
                n = ch[arp[k] % 3] + (12 if arp[k] == 3 else 0) + 12
                put(bus, marimba(n), t0 + k * bt / 2, pan=0.35 if k % 2 else -0.35)
    if last:
        for m in (57, 60, 64, 69, 72):
            put(bus, marimba(m + 12, 1.2, 0.2), end)
        put(bus, crash(0.4), end)
    put(MUS, bus[: int(L * SR)] * 1.05, a)


def space(a, b, last=True, **kw):
    """uzay görevi: 112 BPM kare dalga arpej (filtresi yavaşça açılıp kapanır), yavaş pad, sekizlik bas, hafif davul; ilk yarım ölçü yalnız pad"""
    BPM = kw.get('bpm', 112)
    bt = 60 / BPM
    L = b - a
    bus = seg_bus(a, b)
    prog_ = [(45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [55, 59, 62, 67]), (40, [55, 59, 64, 67])]  # Am F G Em
    arp = [0, 1, 2, 3, 2, 1, 2, 3]
    end = L - (1.0 if last else 0)
    nbar = int(np.ceil(end / (4 * bt)))
    for bi in range(nbar):
        t0 = bi * 4 * bt
        root, ch = prog_[bi % 4]
        put(bus, pad(ch, 4 * bt, 0.07), t0)
        for k in range(16):
            tk = t0 + k * bt / 4
            if tk >= end:
                break
            if bi == 0 and k < 8:
                continue
            cut = 1400 + 1800 * (0.5 + 0.5 * np.sin(2 * np.pi * (bi * 16 + k) / 32))
            put(bus, pluck(ch[arp[k % 8]] + 12, bt * 0.24, 'square', 0.25, cut=cut, v=0.045), tk, pan=0.35 if k % 2 else -0.35)
        for beat in range(4):
            tb = t0 + beat * bt
            if tb >= end:
                break
            for e8 in range(2):
                put(bus, bass(root - 12, bt * 0.42, 0.26), tb + e8 * bt / 2)
            if bi > 0 and beat in (0, 2):
                put(bus, kick(0.5) * 0.8, tb)
            if bi > 0:
                put(bus, hat(0.07), tb + bt / 2, pan=0.3)
    if last:
        put(bus, pad(prog_[0][1], 1.2, 0.08), end)
    put(MUS, bus[: int(L * SR)] * 1.1, a)


def thriller(a, b, last=True, **kw):
    """kaçış odası gerilimi: 120 BPM, Dm–B♭–Gm–A; sekizlik nabız bası (filtresi giderek açılır), her vuruşta saat tiki,
    alçak yaylı pad, ölçü başında boğuk davul; ikinci yarıda yüksek, uyumsuz bir yaylı katman belirir"""
    BPM = kw.get('bpm', 120)
    bt = 60 / BPM
    L = b - a
    bus = seg_bus(a, b)
    prog_ = [(38, [50, 53, 57]), (34, [50, 53, 58]), (31, [50, 55, 58]), (33, [49, 52, 57])]  # Dm B♭ Gm A
    end = L - (1.0 if last else 0)
    nbar = int(np.ceil(end / (4 * bt)))
    for bi in range(nbar):
        t0 = bi * 4 * bt
        k = min(1.0, t0 / max(L, 1e-3))
        root, ch = prog_[bi % 4]
        put(bus, pad(ch, 4 * bt, 0.05 + 0.03 * k), t0)
        for e in range(8):
            te = t0 + e * bt / 2
            if te >= end:
                break
            put(bus, pluck(root, bt * 0.42, 'saw', cut=420 + 1100 * k, v=0.15 if e % 2 else 0.2), te)
        for beat in range(4):
            tb = t0 + beat * bt
            if tb >= end:
                break
            put(bus, tick(beat % 2 == 0, 0.2), tb, pan=0.35 if beat % 2 else -0.35)
            if beat == 0:
                put(bus, kick(0.55) * 0.8, tb)
            if beat == 2 and bi % 2:
                put(bus, lp(snare(0.4), 2500) * 0.6, tb)
        if k > 0.45:  # gerilim: yüksek, birbirine sürtünen iki yaylı
            t = tt(4 * bt)
            st = sum(np.sin(2 * np.pi * f * t) for f in (freq(ch[-1] + 12), freq(ch[-1] + 13) * 1.002)) * 0.02 * (k - 0.45) * adsr(len(t), 0.3, 0.2, 0.9, 0.3)
            put(bus, st, t0, pan=0.2)
    if last:
        put(bus, pad(prog_[0][1], 1.2, 0.08), end)
    put(MUS, bus[: int(L * SR)] * 1.05, a)


def piano(m, d, v=0.12, bright=1.0, tack=True):
    """sessiz film piyanosu: iki hafif akortsuz tel (honky-tonk), çabuk sönen üst harmonikler, raptiyeli çekiç tıkı"""
    t = tt(d)
    f = freq(m)
    x = np.zeros(len(t))
    for det in (0.9965, 1.0035):
        for k, a in ((1, 1.0), (2, 0.55 * bright), (3, 0.3 * bright), (4, 0.18 * bright), (6, 0.08 * bright)):
            x += a * np.sin(2 * np.pi * f * k * det * t) * np.exp(-t * (1.6 + 1.3 * k + f / 900))
    if tack:
        n = min(len(t), int(0.012 * SR))
        x[:n] += bp(noise(0.012), 1800, 7000)[:n] * np.exp(-np.arange(n) / (0.003 * SR)) * 0.8
    return x * adsr(len(t), 0.002, 0.05, 1.0, 0.05) * v * 0.45


def ragtime(a, b, last=True, **kw):
    """sessiz film (ragtime) piyanosu: sol el bas–akor (oom-pah), sağ el senkoplu ezgi; eski kayıt rengi.
    bpm, minor (Am–Dm–E7–Am; yoksa C–A7–D7–G7), soft (seyrek ezgi, kısık bas), gain (bölümün yüksekliği, 1 = olduğu gibi)."""
    BPM = kw.get('bpm', 104)
    bt = 60 / BPM
    L = b - a
    bus = seg_bus(a, b)
    soft = kw.get('soft', False)
    if kw.get('minor'):
        prog_ = [  # (kök, beşli, akor, ezgi [(vuruş, nota)])
            (33, 40, [57, 60, 64], [(0, 76), (0.5, 72), (1, 69), (1.5, 72), (2, 76), (2.75, 77), (3, 76), (3.5, 72)]),
            (38, 45, [57, 62, 65], [(0, 77), (0.5, 74), (1, 69), (1.5, 74), (2, 77), (2.75, 79), (3, 77), (3.5, 74)]),
            (28, 35, [56, 62, 64], [(0, 76), (0.5, 80), (1, 83), (1.5, 80), (2, 76), (2.5, 74), (3, 71), (3.5, 68)]),
            (33, 40, [57, 60, 64], [(0, 69), (0.5, 72), (1, 76), (2, 81), (3, 76)]),
        ]
    else:
        prog_ = [
            (36, 43, [55, 60, 64], [(0, 72), (0.5, 76), (0.75, 79), (1.25, 76), (1.5, 84), (2.5, 79), (3, 76), (3.5, 74)]),
            (33, 40, [55, 61, 64], [(0, 73), (0.5, 76), (0.75, 81), (1.25, 79), (1.5, 76), (2.5, 73), (3, 76), (3.5, 79)]),
            (38, 45, [54, 57, 60], [(0, 74), (0.5, 78), (0.75, 81), (1.25, 78), (1.5, 84), (2.5, 81), (3, 78), (3.5, 74)]),
            (31, 38, [53, 59, 62], [(0, 79), (0.5, 77), (0.75, 74), (1.25, 71), (1.5, 74), (2, 79), (3, 83), (3.5, 86)]),
        ]
    end = L - (0.6 if last else 0)
    nbar = int(np.ceil(end / (4 * bt)))
    vb, vc, vm = (0.16, 0.06, 0.1) if soft else (0.26, 0.1, 0.16)
    for bi in range(nbar):
        t0 = bi * 4 * bt
        root, fifth, ch, mel = prog_[bi % 4]
        for beat in range(4):
            tb = t0 + beat * bt
            if tb >= end:
                break
            if beat % 2 == 0:  # bas: kök ve beşli, oktavla
                m = root if beat == 0 else fifth
                put(bus, piano(m, bt * 0.9, vb, bright=0.6), tb)
                put(bus, piano(m + 12, bt * 0.9, vb * 0.45, bright=0.6), tb)
            else:  # akor
                for k, m in enumerate(ch):
                    put(bus, piano(m, bt * 0.6, vc, bright=0.9), tb + k * 0.004, pan=0.1)
        for off, m in mel:
            if soft and off % 1 not in (0, 0.5):
                continue
            tm = t0 + off * bt
            if tm >= end:
                break
            put(bus, piano(m, bt * 0.8, vm, bright=1.2), tm, pan=0.2)
    if last:
        for m in prog_[0][2] + [prog_[0][0]]:
            put(bus, piano(m, 1.2, 0.14), end)
    bus = np.stack([lp(hp(bus[:, c], 140), 5500) for c in range(2)], 1)  # eski kayıt: dar bant
    put(MUS, bus[: int(L * SR)] * 3.5 * kw.get('gain', 1.0), a)  # piyano tek başına kısık kalır: pop ve lofi ile aynı yüksekliğe (≈ −11,5 dB)


def melodrama(a, b, last=True, **kw):
    """sessiz film gerilimi: piyanoda alçak tremolo (Adim7, giderek yükselir); stab anında vurucu akor (Am, oktav bas).
    stab: bölüm başından saniye (yoksa akor yok). Akor ACC kanalına gider: konuşmanın kısmasına uğramaz, iki satırın
    arasına konur ve bölüm bitse de söner gibi çalar. gain: tremolonun yüksekliği; cresc: tremolonun kaç saniyede
    yükseldiği (döngünün sonundaki kısa bölümde baştakiyle aynı alçak yerden başlasın diye)."""
    L = b - a
    st = kw.get('stab')
    end = min(L, st) if st is not None else L
    cresc = kw.get('cresc', end)
    bus = seg_bus(a, b)
    pairs = [(45, 51), (48, 54)]  # A–E♭ ve C–G♭: ikişer nota sırayla, saniyede 12 vuruş
    t, k = 0.0, 0
    while t < end - 0.02:
        v = 0.05 + 0.07 * min(1.0, t / max(cresc, 0.1)) ** 1.5
        for m in pairs[k % 2]:
            put(bus, piano(m, 0.11, v, bright=0.5, tack=False), t)
        if k % 6 == 0:  # derinde kök
            put(bus, piano(33, 0.6, v * 0.8, bright=0.4, tack=False), t)
        t += 1 / 12
        k += 1
    bus = np.stack([lp(hp(bus[:, c], 60), 4000) for c in range(2)], 1)
    put(MUS, bus[: int(L * SR)] * 3.5 * kw.get('gain', 1.0), a)
    if st is not None:
        hit = np.zeros((int(1.0 * SR), 2))
        for m, v in ((33, 0.3), (45, 0.26), (57, 0.2), (60, 0.18), (64, 0.18), (69, 0.16)):
            put(hit, piano(m, 1.0, v, bright=1.1), 0.0)
        tl = np.arange(len(hit)) / SR  # kısa vuruş: 0,15 sn'den sonra hızla söner, sonraki satırın altında kalmaz
        hit *= np.where(tl < 0.15, 1.0, np.exp(-(tl - 0.15) / 0.09))[:, None]
        hit = np.stack([lp(hp(hit[:, c], 50), 6000) for c in range(2)], 1)
        put(ACC, hit * 3.5 * kw.get('stabGain', 1.0), a + st)


def celesta(m, d=0.6, v=0.12):
    """müzik kutusu / çelesta: sinüs + oktav üstü ve uyumsuz tını kısmisi, hızlı sönüm"""
    t = tt(d)
    f = freq(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5.5) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * 4.02 * f * t) * np.exp(-t * 16)
    return x * adsr(len(x), 0.002, 0.1, 1.0, 0.05) * v


def pizz(m, d=0.35, v=0.25):
    """pizzicato yaylı: kısa, yuvarlak"""
    t = tt(d)
    f = freq(m)
    x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)) * np.exp(-t * 9)
    return lp(x * adsr(len(x), 0.003, 0.05, 1.0, 0.03), 1800) * v


def masal(a, b, last=True, **kw):
    """yılbaşı masalı: 3/4 vals, müzik kutusu (çelesta) ezgisi, birinci vuruşta pizzicato bas, ikinci ve üçüncüde yumuşak akor,
    kızak çanları. mode: 'minor' (Em–C–Am–B, yalnız seyrek çelesta arpeji; ikilem), 'major' (G–Em–C–D7, sekiz ölçülük ezgi),
    'festive' (major + oktavlı ezgi, pad, sekizlik çanlar). Seçenekler: bpm (138), bells, gain."""
    BPM = kw.get('bpm', 138)
    bt = 60 / BPM
    L = b - a
    mode = kw.get('mode', 'major')
    bus = seg_bus(a, b)
    if mode == 'minor':
        prog_ = [(40, [64, 67, 71]), (36, [64, 67, 72]), (45, [64, 69, 72]), (47, [63, 66, 71])]  # Em C Am B
    else:
        prog_ = [(43, [62, 67, 71]), (40, [64, 67, 71]), (36, [64, 67, 72]), (38, [62, 66, 72])]  # G Em C D7
    # özgün vals ezgisi: (ölçü içi vuruş, nota, süre/vuruş), sekiz ölçü
    MEL = [[(0, 71, 2), (2, 74, 1)], [(0, 79, 1.5), (1.5, 78, 0.5), (2, 76, 1)], [(0, 76, 2), (2, 74, 1)], [(0, 72, 1), (1, 71, 1), (2, 69, 1)],
           [(0, 71, 1), (1, 74, 1), (2, 79, 1)], [(0, 83, 2), (2, 81, 1)], [(0, 79, 1), (1, 76, 1), (2, 72, 1)], [(0, 74, 3)]]
    end = L - (1.0 if last else 0)
    nbar = int(np.ceil(end / (3 * bt)))
    for bi in range(nbar):
        t0 = bi * 3 * bt
        root, ch = prog_[bi % 4]
        put(bus, pizz(root, bt * 1.2, 0.3), t0)
        for beat in (1, 2):
            tb = t0 + beat * bt
            if tb >= end:
                break
            for k, m in enumerate(ch):
                put(bus, pizz(m, bt * 0.8, 0.07), tb + k * 0.004, pan=(k - 1) * 0.3)
        if mode == 'minor':
            for k in range(0, 6, 2):  # dörtlüklerde akor notası, oktav üstte
                if t0 + k * bt / 2 < end:
                    put(bus, celesta(ch[(k // 2) % 3] + 12, 0.8, 0.08), t0 + k * bt / 2, pan=0.3 if k % 4 else -0.3)
        else:
            for beat, m, du in MEL[bi % 8]:
                tm = t0 + beat * bt
                if tm < end:
                    up = 12 if mode == 'festive' else 0
                    put(bus, celesta(m + up, du * bt * 1.6, 0.13), tm, pan=0.15)
                    if mode == 'festive':
                        put(bus, celesta(m, du * bt * 1.4, 0.06), tm, pan=-0.2)
        if kw.get('bells', True):  # kızak çanları: dörtlüklerde (festive'de sekizliklerde), ölçü başı daha güçlü
            steps = 6 if mode == 'festive' else 3
            for k in range(steps):
                tm = t0 + k * 3 * bt / steps
                if tm < end:
                    put(bus, jingle(0.11 if k == 0 else 0.06, 4), tm, pan=0.4)
        if mode == 'festive':
            put(bus, pad([m - 12 for m in ch], 3 * bt, 0.05), t0)
    if last:
        for k, m in enumerate((67, 71, 74, 79)):
            put(bus, celesta(m + 12, 1.6, 0.13), end + 0.04 * k)
        put(bus, jingle(0.14, 7), end)
    put(MUS, bus[: int(L * SR)] * 3.6 * kw.get('gain', 1.0), a)  # çelesta ve pizzicato tek başına kısık kalır: lofi ve pop ile aynı yüksekliğe

STYLES = {'lofi': lofi, 'horror': horror, 'quiz': quiz, 'chip': chip, 'pop': pop, 'space': space, 'thriller': thriller, 'ragtime': ragtime,
          'melodrama': melodrama, 'masal': masal}


# ═════════ REELS'İ KUR ═════════
scenes = REEL['scenes']
prev = None
music_start = None
outro_starts = []
for sc in scenes:
    typ, t0 = sc[0], sc[1]
    opts = sc[2] if len(sc) > 2 else {}
    skip = opts.get('skip', 0)
    if typ != 'hook' and music_start is None:
        music_start = t0
    if opts.get('flash'):
        if prev is not None and prev != 'hook':
            put(SFX, riser(0.5), t0 - 0.5, 0.5)  # kancanın kendi yükselişi var
        put(SFX, boom(1.0), t0, 0.95)
    elif prev is not None:
        put(SFX, stereo_move(whoosh(0.55, 200, 2500), -0.6, 0.6), t0 - 0.05, 0.6)  # sahne geçişi
    if typ == 'outro':
        outro_starts.append(t0)
    CUES[typ](t0, skip, opts)
    prev = typ
if REEL.get('babble'):
    babble(REEL.get('captions', []))
cue_boxes(REEL.get('boxes', []))
PLAN = REEL.get('musicPlan')
if PLAN:
    for i, seg in enumerate(PLAN):
        a, b, style = seg[:3]
        STYLES[style](a, b, last=(i == len(PLAN) - 1) and not REEL.get('loop'), **(seg[3] if len(seg) > 3 else {}))
    for c in range(2):  # chip türünün kick pompası
        MUS[:, c] *= duck
elif music_start is not None:
    # müzik ölçüleri her flaşlı sahnede yeniden hizalanır (vuruş tam patlamaya düşsün)
    flashes = [sc[1] for sc in scenes if len(sc) > 2 and sc[2].get('flash') and sc[1] > music_start]
    seg_starts = [music_start] + flashes
    seg_ends = flashes + [DUR]
    for i, (a, b) in enumerate(zip(seg_starts, seg_ends)):
        if i < len(seg_starts) - 1:
            # ara bölüm: bitişte kapanış vuruşu yok, sonraki bölüme trampet geçişiyle bağlanır
            t, bi = a, 0
            while t < b - 1e-6:
                beats = int(round(min(4, (b - t) / BEAT)))
                if beats <= 0:
                    break
                music_bar(bi, t, MEL_A if (bi // 2) % 2 == 0 else MEL_B, fill=abs(t + beats * BEAT - b) < 1e-3, length=beats)
                t += beats * BEAT
                bi += 1
        else:
            music_main(a, b)
    for c in range(2):
        MUS[:, c] *= np.where(np.arange(N) / SR >= music_start, duck, 1.0)

MFX = REEL.get('music', {})
for a, b in MFX.get('lowpass', []):  # boğuk (yan odadan geliyormuş gibi)
    i, j = int(a * SR), int(b * SR)
    seg = np.stack([lp(MUS[i:j, c], 600, 3) for c in range(2)], 1) * 1.3
    xf = min(int(0.08 * SR), (j - i) // 2)
    w = np.ones(j - i); w[:xf] = np.linspace(0, 1, xf); w[-xf:] = np.linspace(1, 0, xf)
    MUS[i:j] = MUS[i:j] * (1 - w[:, None]) + seg * w[:, None]
for a, b in MFX.get('gaps', []):  # müzik bant gibi durur, aradaki boşluk efektlere kalır
    i, j = int(a * SR), int(b * SR)
    stop = int(0.22 * SR)
    src = MUS[i : i + int(0.4 * SR)].copy()
    tail = np.stack([varispeed(src[:, c], np.linspace(1, 0.05, stop)) for c in range(2)], 1)
    tail *= np.linspace(1, 0, len(tail))[:, None]
    MUS[i:j] = 0
    MUS[i : i + len(tail)] = tail[: j - i]
    fi = min(int(0.05 * SR), N - j)
    if fi > 0:
        MUS[j : j + fi] *= np.linspace(0, 1, fi)[:, None]

# ═════════ MİKS ═════════
ir = reverb_ir()
wet = np.stack([fftconvolve(SFX[:, c], ir[:, c])[:N] for c in range(2)], 1)
sfx = SFX + wet * 0.18
env = np.abs(sfx).max(1)
env = lp(env, 8, 1).clip(0, None)
gain = 1 - 0.45 * np.clip(env / 0.35, 0, 1)  # efekt geldiğinde müzik kısılır
mus = MUS * gain[:, None] * REEL.get('musicGain', 1.0)
for _a, _b, _g in REEL.get('musicBoost', []):  # reels.json "musicBoost": [[başla, bitir, kat], ...]: seslendirmesiz bölümde müzik öne çıksın
    _env = np.ones(N)
    _i, _j, _r = int(_a * SR), min(int(_b * SR), N), int(0.12 * SR)
    _env[_i:_j] = _g
    _env[_i : _i + _r] = np.linspace(1, _g, len(_env[_i : _i + _r]))
    _env[max(_j - _r, 0) : _j] = np.linspace(_g, 1, len(_env[max(_j - _r, 0) : _j]))
    mus = mus * _env[:, None]
mus_wet = np.stack([fftconvolve(mus[:, c], ir[:, c] * 0.5)[:N] for c in range(2)], 1)


def limit(mix, ceil=0.72, att=0.004, rel=0.15):
    """Tepe sınırlayıcı: tepe önden görülür, kazanç 4 ms'de iner, 150 ms'de geri döner.
    Tek bir sert vuruş (ör. çarpma) bütün karışımı kısmasın diye."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    need = np.minimum(1.0, ceil / np.maximum(np.abs(mix).max(1), 1e-9))
    w = max(1, int(att * SR))
    g = uniform_filter1d(minimum_filter1d(need, size=2 * w + 1), size=w)
    k = np.exp(-1 / (rel * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, x in enumerate(g):
        cur = x if x < cur else x + (cur - x) * k
        out[i] = cur
    return mix * np.minimum(out, need)[:, None]


def master(mix, target_db=-15.5):
    """Ortalama yüksekliği hedefe getirir (Reels için ≈ −14 LUFS), sonra yumuşak sınırlar."""
    mix = np.stack([hp(mix[:, c], 28) for c in range(2)], 1)
    blk = int(0.4 * SR)
    e = np.array([np.sqrt((mix[i:i + blk] ** 2).mean()) for i in range(0, N - blk, blk)])
    loud = e[e > e.max() * 0.1]  # sessiz bölümler ortalamayı düşürmesin
    rms = np.sqrt((loud ** 2).mean()) if len(loud) else 1e-3
    mix = mix * (10 ** (target_db / 20) / rms)
    mix = np.tanh(mix * 1.1) / 1.1 * 0.97
    if REEL.get('limiter'):  # sert vuruşlu reels: tepeler yerel olarak sınırlanır
        mix = limit(mix)
    # örnekler arası tepe (true peak) ≤ −2,5 dBFS: AAC kodlaması ~1 dB taşırır, mp4'te ≤ −1,5 dBTP kalsın
    from scipy.signal import resample_poly
    tp = max(np.abs(resample_poly(mix[:, c], 4, 1)).max() for c in range(2))
    if tp > 0.75:
        mix *= 0.75 / tp
    fade = np.ones(N)
    fl = int((0.02 if REEL.get('loop') else 0.4) * SR)  # döngülü reels başa sessizce bağlanır
    fade[-fl:] = np.linspace(1, 0, fl)
    return mix * fade[:, None]


def write(mix, name):
    out = os.path.join(HERE, 'out', f'{name}.wav')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with wave.open(out, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype('<i2').tobytes())
    print('yazıldı', out)


VOICE_PATH = os.path.join(HERE, 'out', f'{REEL_NAME}-voice.wav')
VO = None
if os.path.exists(VOICE_PATH):  # voice.py make <reels> ile üretilmiş seslendirme
    with wave.open(VOICE_PATH) as w:
        raw = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()) / 32768.0
    VO = np.zeros((N, 2))
    VO[: min(N, len(raw))] = raw[:N, :2] if raw.shape[1] >= 2 else np.repeat(raw[:N], 2, 1)
    venv = np.abs(VO).max(1)
    venv = lp(np.convolve(venv, np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same'), 6, 1).clip(0, None)
    duck_v = 1 - np.clip(venv / 0.04, 0, 1)  # konuşurken 0, sessizken 1
    # reels düzeyinde "voiceDuck": {"music": taban, "release": sn, "amb": taban}: konuşma altında müzik daha derin kısılır,
    # kısma anında iner ama release süresiyle yavaşça kalkar (kelime aralarında müzik kabarmaz); amb: yağmur vb. ortam da kısılır
    DK = REEL.get('voiceDuck') or {}
    if DK.get('release'):
        step = SR // 1000  # 1 kHz zarf
        e, k = duck_v[::step], np.exp(-1 / (DK['release'] * 1000))
        out, cur = np.empty_like(e), 1.0
        for i, x in enumerate(e):
            cur = x if x < cur else x + (cur - x) * k
            out[i] = cur
        duck_v = np.interp(np.arange(N), np.arange(len(out)) * step, out)
    mf = DK.get('music', 0.30)
    mus = mus * (mf + (1 - mf) * duck_v)[:, None]       # müzik −10 dB civarı kısılır
    sfx = sfx * (0.40 + 0.60 * duck_v)[:, None]       # efektler konuşmayı bastırmasın
    mus_wet = mus_wet * (mf + (1 - mf) * duck_v)[:, None]
    if 'amb' in DK:
        AMB = AMB * (DK['amb'] + (1 - DK['amb']) * duck_v)[:, None]
    print('seslendirme karışıma eklendi:', VOICE_PATH)
VOMIX = VO * 1.5 if VO is not None else 0
acc = ACC * REEL.get('musicGain', 1.0)
write(master((mus + acc) * 0.55 + mus_wet * 0.05 + sfx * 0.9 + AMB + VOMIX), REEL_NAME)
if REEL.get('noMusicVariant'):
    # Instagram'da trend ses eklemek için: yalnız efektler ve konuşma
    write(master(sfx * 0.9 + AMB + VOMIX, -17.0), f'{REEL_NAME}-muziksiz')
