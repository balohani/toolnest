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
from calc import usd,krw
# 1 얼마
fig=plt.figure(figsize=(W,6.2),dpi=DPI)
head(fig,'지금 1억 원을 넣으면 한 달 평균 21만 원','SCHD 2,149주를 샀을 때, 최근 1년 배당금 기준')
for i,(a,b,bg,c) in enumerate([('1년 배당금','303만 원',LIGHT,INK),('미국 세금 15%','−45만 원',LIGHT,GRAY),('실제로 받는 돈','258만 원','#fff0f1',RED),('한 달 평균','약 21만 원','#fff0f1',RED)]):
    y=0.625-i*0.155; rbox(fig,0.05,y,0.90,0.13,bg)
    fig.text(0.10,y+.065,a,fontsize=19,color=INK,va='center',fontweight='bold'); fig.text(0.90,y+.065,b,fontsize=24,color=c,va='center',ha='right',fontweight='bold')
src(fig,'2026년 12월 24일 종가 34.82달러, 환율 1,336원으로 계산')
fig.savefig('now.png',facecolor='white'); plt.close(fig)
def bars(name,xs,vs,labs,cols,t,s,sr,ymax,fs=15,h=6.2):
    fig=plt.figure(figsize=(W,h),dpi=DPI); ax=fig.add_axes([0.06,0.14,0.88,0.60])
    for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=14,length=0)
    ax.bar(range(len(vs)),vs,color=cols,width=.7)
    for i,v in enumerate(vs): ax.text(i,v+ymax*.015,labs[i],ha='center',fontsize=fs,fontweight='bold',color=cols[i] if cols[i]!='#c9cfd6' else GRAY)
    ax.set_xticks(range(len(vs))); ax.set_xticklabels(xs); ax.set_ylim(0,ymax)
    head(fig,t,s); src(fig,sr); fig.savefig(name,facecolor='white'); plt.close(fig)
# 2 언제
q=[62.7,61.6,65.1,68.3]
bars('quarter.png',['3월 30일','6월 29일','9월 28일','12월 14일'],q,[f'{v:.0f}만 원' for v in q],[BLUE]*4,'배당금은 석 달에 한 번, 60만 원대로 들어온다','1억 원어치(2,149주)를 가지고 있을 때 세금 뺀 금액','2026년 지급일 기준(미국 날짜), 환율은 모두 1,336원으로 계산',80,fs=19)
# 3 10년
ys=list(krw); v=[krw[y]/1e4 for y in ys]
bars('ten-years.png',[f"{y[2:]}년" for y in ys],v,[f'{x:.0f}' for x in v],['#c9cfd6']*9+[RED],'10년 전에 넣은 1억, 배당금이 3배로 늘었다','한 해 동안 받은 배당금, 세금 뺀 금액 (단위: 만 원)','2016년 12월 30일에 1억 원어치 사서 그대로 둔 경우. 그때그때 환율로 계산',820,fs=15)
# 4 증가율
u=dict(usd); u['2016']=.419333
g=[(u[str(y)]/u[str(y-1)]-1)*100 for y in range(2017,2027)]; print([round(x,1) for x in g],[round(x) for x in v])
bars('growth.png',[f"{y-2000}년" for y in range(2017,2027)],g,[f'{x:.0f}%' if x>=1 else f'{x:.1f}%' for x in g],['#c9cfd6']*9+[RED],'매년 늘긴 했지만 2026년에는 0.8%에 그쳤다','SCHD 한 주당 배당금(달러)이 앞해보다 늘어난 비율','야후 파이낸스·슈왑 자료로 계산',23,fs=15)
