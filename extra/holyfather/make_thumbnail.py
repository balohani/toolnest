"""홀리파더 썸네일(대표이미지) 만들기. 1200x1200. 사진 배경은 반드시 .jpg로 저장한다(2MB 가까운 PNG는 티스토리 목록에서 "이미지를 불러올 수 없습니다"로 나온 적이 있음). 바탕은 검은색으로 통일하고 아래 그림을 글마다 바꾼다.
블로그 목록은 가운데 76%만 보여 준다(양옆·위아래 약 145px씩 잘림). 글자와 막대는 모두 L~R(165~1035) 안에 둔다.

사용: python3 make_thumbnail.py out.png --style line --label 국제정세 --lines "달러 강세," "미국 주식 빠질까?" --stat "반년 뒤 8번 중 6번 상승" --data 98.4,99.1,... --color red
--style  line : 가격 흐름 (--data 값들)
         bars : 사례별 등락 막대, 오르면 빨강 내리면 파랑 (--data 등락률들)
         dots : N번 중 M번 (--data M,N)
         versus : 두 가지 비교 막대, 음수가 있으면 오름 빨강·내림 파랑 (--data 값1,값2 --names "이름1" "이름2" [--unit %])
         photo : 사진 배경 (--photo 파일 [--focus 0.5,0.6 사진에서 가운데 둘 위치]) --data 는 쓰지 않는다
--data 에는 그 글에서 실제로 쓴 숫자만 넣는다.
"""
import argparse, glob
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch, Circle
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus'] = False
L, R = 165, 1035
BG = '#191f28'; RED = '#ff5c6a'; BLUE = '#64a8ff'
ACC = {'red': RED, 'blue': BLUE, 'yellow': '#ffc94d', 'green': '#4fd1a5'}

def box(ax, x, y, w, h, c, r=14, **k):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle=f'round,pad=0,rounding_size={min(r, abs(w)/2, abs(h)/2)}', fc=c, ec='none', **k))

def draw(ax, style, d, acc, names, unit):
    if style == 'line':
        lo, hi, n = min(d), max(d), len(d)
        xs = [i * 1200 / (n - 1) for i in range(n)]; ys = [150 + (v - lo) / (hi - lo) * 240 for v in d]
        ax.fill_between(xs, ys, 0, color=acc, alpha=.13, lw=0); ax.plot(xs, ys, color=acc, lw=7, alpha=.8, solid_capstyle='round')
    elif style == 'bars':
        n = len(d); w = (R - L) / n; up = max(max(d), 0); dn = max(-min(d), 0); k = 230 / (up + dn); z = 155 + dn * k
        for i, v in enumerate(d):
            h = max(abs(v) * k, 6); box(ax, L + i * w + w * .14, z if v >= 0 else z - h, w * .72, h, RED if v >= 0 else BLUE, 10)
        ax.plot([L, R], [z, z], color='#fff', lw=2, alpha=.35)
    elif style == 'dots':
        m, n = int(d[0]), int(d[1]); per = n if n <= 10 else (n + 1) // 2 if n <= 20 else (n + 2) // 3; rows = -(-n // per)
        s = min((R - L) / per, 250 / rows); q = s * .36
        for i in range(n):
            ax.add_patch(Circle((L + s / 2 + (i % per) * s, 385 - s / 2 - (i // per) * s), q, fc=acc if i < m else '#4e5968', ec='none'))
    elif style == 'versus':
        big = max(abs(v) for v in d); signed = min(d) < 0
        for i, (v, nm) in enumerate(zip(d, names)):
            y = 295 - i * 130; w = max(abs(v) / big * 430, 14); box(ax, 390, y, w, 90, (RED if v >= 0 else BLUE) if signed else (acc if i == 0 else '#6b7684'), 18)
            ax.text(L, y + 45, nm, fontsize=34, fontweight='bold', color='#fff', va='center')
            ax.text(408 + w, y + 45, (f'{v:+g}{unit}' if signed else f'{v:g}{unit}').replace('-', '−'), fontsize=42, fontweight='black', color='#fff', va='center')

def photo_bg(ax, path, focus):
    import numpy as np
    from PIL import Image
    im = Image.open(path).convert('RGB'); w, h = im.size; n = min(w, h)
    x = min(max(int(w * focus[0] - n / 2), 0), w - n); y = min(max(int(h * focus[1] - n / 2), 0), h - n)
    a = np.asarray(im.crop((x, y, x + n, y + n)).resize((1200, 1200), Image.LANCZOS)).astype(float)
    t = np.linspace(0, 1, 1200); d = np.interp(t, [0, .2, .6, 1], [.5, .68, .62, .25])[:, None, None]  # 글자 뒤만 더 어둡게
    a = a * (1 - d) + np.array([15, 20, 28]) * d
    ax.imshow(a.astype('uint8'), extent=(0, 1200, 0, 1200), zorder=0, aspect='auto')

def make(out, style, label, lines, stat, data, color='red', names=(), unit='', photo=None, focus=(.5, .5)):
    acc = ACC[color]; fig = plt.figure(figsize=(12, 12), dpi=100, facecolor=BG)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1200); ax.set_ylim(0, 1200); ax.axis('off')
    if style == 'photo': photo_bg(ax, photo, focus); ax.set_xlim(0, 1200); ax.set_ylim(0, 1200)
    elif data: draw(ax, style, data, acc, names, unit)
    rr = fig.canvas.get_renderer()
    def fit(x, y, s, size, pad=0, **k):
        t = ax.text(x, y, s, fontsize=size, va='center', **k)
        while t.get_window_extent(rr).width > R - L - pad: size -= 2; t.set_fontsize(size)
        return t
    fit(L, 885, label, 32, fontweight='bold', color=BLUE if label == '미국주식 기초' else '#ffffff', alpha=.85)
    ax.text(R, 885, '홀리파더', fontsize=26, color='#ffffff', alpha=.6, ha='right', va='center')
    y = 770
    for s in lines: fit(L, y, s, 88, fontweight='black', color='#ffffff'); y -= 145
    if stat:
        t = fit(L + 20, y - 5, stat, 54, pad=40, fontweight='bold', color=BG); b = t.get_window_extent(rr)
        box(ax, b.x0 - 18, y - 53, b.width + 36, 96, '#ffffff', 22); t.set_zorder(5)
    fig.savefig(out, facecolor=BG, **({'pil_kwargs': {'quality': 88, 'optimize': True}} if out.lower().endswith(('.jpg', '.jpeg')) else {})); plt.close(fig)

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('--style', default='line', choices=['line', 'bars', 'dots', 'versus', 'photo'])
    p.add_argument('--label', required=True); p.add_argument('--lines', nargs='+', required=True); p.add_argument('--stat', default='')
    p.add_argument('--data', default=''); p.add_argument('--color', default='red', choices=list(ACC)); p.add_argument('--names', nargs='*', default=[]); p.add_argument('--unit', default='')
    p.add_argument('--photo'); p.add_argument('--focus', default='0.5,0.5')
    a = p.parse_args(); make(a.out, a.style, a.label, a.lines, a.stat, [float(x) for x in a.data.split(',')] if a.data else None, a.color, a.names, a.unit, a.photo, tuple(float(x) for x in a.focus.split(',')))
