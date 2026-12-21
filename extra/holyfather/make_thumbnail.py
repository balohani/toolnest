"""홀리파더 썸네일(대표이미지) 만들기. 1200x1200 PNG.
티스토리 목록·검색·카톡 공유에서 정사각형이나 가로로 잘릴 수 있어서 글자는 가운데 안전 영역(세로 630px)에 모은다.

사용: python3 make_thumbnail.py out.png --label 국제정세 --lines "달러 강세" "미국 주식 빠질까?" --stat "8번 중 6번 상승" --series 98.4,99.1,... [--color red|blue]
--lines 는 1~2줄(한 줄 9자 안팎), --stat 은 글의 결론 숫자, --series 는 그 글에서 실제로 쓴 데이터만 넣는다.
"""
import argparse, glob
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import FancyBboxPatch
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family'] = 'Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus'] = False
BG = {'국제정세': '#191f28', '미국주식 기초': '#0b3d91'}
ACC = {'red': '#ff5c6a', 'blue': '#64a8ff'}

def make(out, label, lines, stat='', series=None, color='red'):
    bg, acc = BG.get(label, '#191f28'), ACC[color]
    fig = plt.figure(figsize=(12, 12), dpi=100, facecolor=bg)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1200); ax.set_ylim(0, 1200); ax.axis('off')
    if series:
        lo, hi = min(series), max(series); n = len(series)
        xs = [i * 1200 / (n - 1) for i in range(n)]; ys = [60 + (v - lo) / (hi - lo) * 330 for v in series]
        ax.fill_between(xs, ys, 0, color=acc, alpha=.13, lw=0); ax.plot(xs, ys, color=acc, lw=7, alpha=.75, solid_capstyle='round')
    r = fig.canvas.get_renderer()
    def fit(x, y, s, size, **k):
        t = ax.text(x, y, s, fontsize=size, **k)
        while t.get_window_extent(r).width > 1040: size -= 2; t.set_fontsize(size)
        return t
    ax.text(80, 885, label, fontsize=32, fontweight='bold', color='#ffffff', alpha=.75, va='center')
    y = 770
    for s in lines: fit(80, y, s, 88, fontweight='black', color='#ffffff', va='center'); y -= 145
    if stat:
        t = fit(110, y - 5, stat, 54, fontweight='bold', color=bg, va='center')
        b = t.get_window_extent(r)
        ax.add_patch(FancyBboxPatch((b.x0 - 14, y - 5 - 48), b.width + 28, 96, boxstyle='round,pad=0,rounding_size=22', fc='#ffffff', ec='none')); t.set_zorder(5)
    ax.text(1120, 885, '홀리파더', fontsize=26, color='#ffffff', alpha=.6, ha='right', va='center')
    fig.savefig(out, facecolor=bg); plt.close(fig)

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('--label', required=True); p.add_argument('--lines', nargs='+', required=True)
    p.add_argument('--stat', default=''); p.add_argument('--series', default=''); p.add_argument('--color', default='red', choices=list(ACC))
    a = p.parse_args(); make(a.out, a.label, a.lines, a.stat, [float(x) for x in a.series.split(',')] if a.series else None, a.color)
