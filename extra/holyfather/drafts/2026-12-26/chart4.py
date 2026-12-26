import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; GRID='#eef0f3'; RED='#f04452'; BLUE='#3182f6'; GRAY='#4e5968'; LIGHT='#f2f4f6'
W=7.2; DPI=150
def head(fig,t,s,y=0.95):
    tt=fig.text(0.06,y,t,fontsize=21,fontweight='bold',color=INK,va='top'); r=fig.canvas.get_renderer(); fs=21
    while tt.get_window_extent(r).width>fig.bbox.width*0.88 and fs>16: fs-=0.5; tt.set_fontsize(fs)
    if s: fig.text(0.06,y-0.075*(5.4/fig.get_figheight()),s,fontsize=13,color=SUB,va='top')
def src(fig,t): fig.text(0.06,0.025,t,fontsize=10.5,color='#b0b8c1')
def rbox(fig,x,y,w,h,c):
    fig.patches.append(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0,rounding_size=0.02',fc=c,ec='none',transform=fig.transFigure,figure=fig))
def base(ax):
    for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=12,length=0); ax.grid(axis='y',color=GRID); ax.set_axisbelow(True)
raw=open('data.txt').read()
MS=[int(x) for x in raw.split('MS=')[1].split('\n')[0].split()]
YS=[float(x) for x in raw.split('YS=')[1].split('\n')[0].split()]
assert len(MS)==444 and len(YS)==247

# 1 구간 카드
fig=plt.figure(figsize=(W,7.4),dpi=DPI)
head(fig,'VIX지수, 숫자 구간으로 읽기','투자자들이 예상하는 S&P 500의 한 달 출렁임')
rows=[('15 아래','아주 조용한 장','#e8f3ff',BLUE),('15~20','보통 때','#f2f4f6',INK),('20~30','불안이 커지는 중','#fff6e5','#e08a00'),('30 넘음','겁이 많은 상태','#fff0f1',RED),('40 넘음','위기 때나 나오는 숫자','#ffe0e3',RED)]
for i,(a,b,bg,c) in enumerate(rows):
    y=0.72-i*0.135
    rbox(fig,0.05,y-0.05,0.90,0.115,bg)
    fig.text(0.09,y+0.007,a,fontsize=21,fontweight='bold',color=c,va='center')
    fig.text(0.91,y+0.007,b,fontsize=16,color=INK,ha='right',va='center')
fig.text(0.06,0.065,'지금(12월 24일) VIX 14.82 → 맨 위 칸',fontsize=15,fontweight='bold',color=BLUE)
src(fig,'구간 이름은 이 글에서 붙인 것. 1990년 이후 월말 기준 열에 여섯 번은 20 아래')
fig.savefig('v4-zones.png',facecolor='white'); plt.close(fig)

# 2 한 달 등락폭
fig=plt.figure(figsize=(W,6.6),dpi=DPI)
head(fig,'S&P 500이 한 달에 움직일 폭 = VIX ÷ 3.5','VIX는 1년 기준 숫자라 3.5로 나누면 한 달 기준이 됩니다')
data=[('지금 VIX 14.8','± 4.3%','S&P 500 7,431 기준 약 ±320포인트',BLUE),('VIX 30이면','± 8.7%','지금의 두 배',INK),('VIX 40이면','± 11.5%','',RED)]
for i,(a,b,c,col) in enumerate(data):
    y=0.64-i*0.19
    rbox(fig,0.05,y-0.075,0.90,0.16,LIGHT)
    fig.text(0.09,y+0.02 if c else y+0.005,a,fontsize=17,color=INK,va='center',fontweight='bold' if i==0 else 'normal')
    if c: fig.text(0.09,y-0.035,c,fontsize=12.5,color=SUB,va='center')
    fig.text(0.91,y+0.005,b,fontsize=25,fontweight='bold',color=col,ha='right',va='center')
fig.text(0.06,0.085,'세 번 중 두 번쯤은 한 달 동안 이 폭 안에서 움직인다는 어림셈',fontsize=13,color=GRAY)
src(fig,'계산: VIX ÷ √12(약 3.46). 실제 움직임은 이보다 클 수도 작을 수도 있음')
fig.savefig('v4-monthly.png',facecolor='white'); plt.close(fig)

# 3 구간별 석 달 안 급락 비율
lab=['15 아래','15~20','20~30','30~40','40 넘음']; val=[4.2,14.4,20.5,15.7,49.0]
fig=plt.figure(figsize=(W,6.6),dpi=DPI); ax=fig.add_axes([0.08,0.12,0.86,0.56])
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=13,length=0); ax.set_yticks([])
ax.bar(range(5),val,color=[BLUE]+['#c9cfd6']*4,width=.6)
for i,v in enumerate(val): ax.text(i,v+1.2,f'{v:.0f}%',ha='center',fontsize=17,fontweight='bold',color=BLUE if i==0 else INK)
ax.axhline(13.8,color=RED,lw=1.2,ls='--'); ax.text(-0.32,13.8+1.3,'모든 날 평균 14%',color=RED,fontsize=12,ha='left')
ax.annotate('이미 위기 한가운데',(4,49),xytext=(2.9,52),fontsize=12,color=GRAY,ha='right',va='center',arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
ax.set_xticks(range(5)); ax.set_xticklabels(['VIX\n'+l for l in lab]); ax.set_ylim(0,58)
head(fig,'VIX가 낮을 때 S&P 500이 석 달 안에 급락한 건 4%뿐','그날 VIX에 따라, 석 달 안에 S&P 500이 10% 넘게 빠진 적이 있는 비율')
src(fig,'1990~2026년 거래일마다 직접 셈(야후 파이낸스 종가). 붙어 있는 날이 겹쳐 세어짐')
fig.savefig('v4-lowvix.png',facecolor='white'); plt.close(fig)

# 4 올해 10월 예외
fig=plt.figure(figsize=(W,6.2),dpi=DPI)
head(fig,'올해 10월, VIX가 낮을 때 S&P 500이 고점을 찍었다','드물지만 VIX가 낮을 때 급락이 온 적도 있었습니다')
rbox(fig,0.05,0.50,0.90,0.24,'#e8f3ff')
fig.text(0.09,0.68,'10월 6일',fontsize=15,color=SUB,va='center')
fig.text(0.09,0.585,'VIX 15.0',fontsize=24,fontweight='bold',color=BLUE,va='center')
fig.text(0.91,0.585,'S&P 500 7,819',fontsize=20,fontweight='bold',color=INK,ha='right',va='center')
fig.text(0.5,0.44,'↓',fontsize=26,color=SUB,ha='center',va='center')
rbox(fig,0.05,0.14,0.90,0.24,'#f2f4f6')
fig.text(0.09,0.32,'12월 15일',fontsize=15,color=SUB,va='center')
fig.text(0.09,0.225,'VIX 25.4',fontsize=24,fontweight='bold',color=INK,va='center')
fig.text(0.91,0.225,'6,893  (−11.8%)',fontsize=20,fontweight='bold',color='#3182f6',ha='right',va='center')
src(fig,'자료: 야후 파이낸스 ^VIX·^GSPC 종가. 11월 20일 VIX는 35.9까지 올랐음')
fig.savefig('v4-oct.png',facecolor='white'); plt.close(fig)

# 5 30 vs 40 처음 넘은 날
fig=plt.figure(figsize=(W,6.8),dpi=DPI)
head(fig,'VIX가 30을 넘었다고 S&P 500 바닥은 아니었다','VIX가 처음 그 숫자를 넘은 날 S&P 500을 샀다면, 1년 뒤')
cards=[('VIX 30을 처음 넘은 날','21번 중 14번 올랐다','보통 +15% · 가장 나빴을 때 −38%(2007년 11월)',GRAY,'#f2f4f6'),('VIX 40을 처음 넘은 날','10번 중 8번 올랐다','보통 +25% · 가장 나빴을 때 −16%(2001년 9월)',RED,'#fff0f1')]
for i,(a,b,c,col,bg) in enumerate(cards):
    y=0.58-i*0.28
    rbox(fig,0.05,y-0.11,0.90,0.235,bg)
    fig.text(0.09,y+0.07,a,fontsize=15,color=SUB,va='center')
    fig.text(0.09,y-0.005,b,fontsize=25,fontweight='bold',color=col,va='center')
    fig.text(0.09,y-0.075,c,fontsize=12.5,color=INK,va='center')
fig.text(0.06,0.075,'비교: 1990년 이후 아무 날이나 샀다면 1년 뒤 81%가 올랐습니다',fontsize=13.5,color=INK,fontweight='bold')
src(fig,'"처음 넘은 날": 석 달 동안 그 숫자 아래였다가 넘은 날. 1990~2025년, 배당 제외')
fig.savefig('v4-first.png',facecolor='white'); plt.close(fig)
print('ok')
