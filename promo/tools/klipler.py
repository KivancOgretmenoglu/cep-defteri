#!/usr/bin/env python3
"""Higgsfield kliplerini (assets/klip/<reels>/*.mp4) tarayıcıda kare kare oynatılabilir WebM'e çevirir: out/klip/<reels>/*.webm.
- 1080×1920'ye büyütür (lanczos); kaynak düşük çözünürlüklüyse (ör. WhatsApp'tan gelen 480×854 kopya) önce sıkıştırma
  kumlanmasını hafifçe temizler, büyüttükten sonra hafif keskinleştirir.
- Her kare anahtar kare (-g 1): render.mjs her karede videoyu tam o kareye sarar (nar.js → window.WAITS), atlama kayması olmaz.
- Playwright'ın Chromium'u H.264 oynatmayabilir; VP9/WebM her yerde çalışır.
Kullanım: python3 promo/tools/klipler.py nar   (out/klip/ git'e girmez; kaynak mp4'ler assets/klip/'te)"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name = sys.argv[1] if len(sys.argv) > 1 else 'nar'
src = os.path.join(HERE, 'assets', 'klip', name)
dst = os.path.join(HERE, 'out', 'klip', name)
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.endswith('.mp4'):
        continue
    i, o = os.path.join(src, f), os.path.join(dst, f[:-4] + '.webm')
    if os.path.exists(o) and os.path.getmtime(o) > os.path.getmtime(i):
        print('güncel:', o)
        continue
    info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                                      '-of', 'json', i], capture_output=True, text=True).stdout)['streams'][0]
    low = info['height'] < 1200
    vf = ('hqdn3d=1.5:1.5:4:4,' if low else '') + 'scale=1080:1920:flags=lanczos' + (',unsharp=5:5:0.45' if low else '')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', i, '-vf', vf, '-an', '-c:v', 'libvpx-vp9', '-g', '1', '-keyint_min', '1',
                    '-crf', '28', '-b:v', '0', '-deadline', 'good', '-cpu-used', '4', '-row-mt', '1', o], check=True)
    print(f'yazıldı: {o}  ({info["width"]}×{info["height"]} → 1080×1920{", temizlenip büyütüldü" if low else ""})')
