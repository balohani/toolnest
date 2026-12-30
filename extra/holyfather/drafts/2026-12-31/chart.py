import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; RED='#f04452'; BLUE='#3182f6'; GRAY='#4e5968'; LIGHT='#e5e8eb'
W=7.2; DPI=150
def head(fig,t,s,y=0.95):
    tt=fig.text(0.06,y,t,fontsize=21,fontweight='bold',color=INK,va='top'); r=fig.canvas.get_renderer(); fs=21
    while tt.get_window_extent(r).width>fig.bbox.width*0.88 and fs>16: fs-=0.5; tt.set_fontsize(fs)
    fig.text(0.06,y-0.075*(5.4/fig.get_figheight()),s,fontsize=13,color=SUB,va='top')
def src(fig,t): fig.text(0.06,0.025,t,fontsize=10.5,color='#b0b8c1')
def bars(name,xs,vs,labs,cols,t,s,sr,ymax,h=5.8):
    fig=plt.figure(figsize=(W,h),dpi=DPI); ax=fig.add_axes([0.06,0.15,0.88,0.60])
    for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=16,length=0)
    ax.bar(range(len(vs)),vs,color=cols,width=.62)
    for i,v in enumerate(vs): ax.text(i,v+ymax*.02,labs[i],ha='center',fontsize=20,fontweight='bold',color=GRAY if cols[i]=='#c9cfd6' else cols[i])
    ax.set_xticks(range(len(vs))); ax.set_xticklabels(xs); ax.set_ylim(0,ymax); ax.set_xlim(-.55,len(vs)-.45)
    head(fig,t,s); src(fig,sr); fig.savefig(name,facecolor='white'); plt.close(fig)
from datetime import datetime
ORG='#ff8a00'
S=[[(datetime.strptime(a,'%y%m%d'),float(b),float(c)) for a,b,c in (x.split(',') for x in l.strip().split(';'))] for l in open('data.txt')]
def lines(name,d,t,s,sr,yl,qlab,tlab,ticks,tl,note=None,off=(0,0)):
    fig=plt.figure(figsize=(W,6.2),dpi=DPI); ax=fig.add_axes([0.06,0.14,0.70,0.62])
    for k in ['top','right','left']: ax.spines[k].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=13,length=0)
    x=[a[0] for a in d]; ax.axhline(d[0][1],color='#d1d6db',lw=1.2,ls='--')
    ax.plot(x,[a[2] for a in d],color=RED,lw=2.8); ax.plot(x,[a[1] for a in d],color=BLUE,lw=3.2)
    ax.set_ylim(*yl); ax.set_xlim(x[0],x[-1]); ax.set_xticks(ticks); ax.set_xticklabels(tl)
    for v,l,c,dy in [(d[-1][1],qlab,BLUE,off[0]),(d[-1][2],tlab,RED,off[1])]:
        ax.plot([x[-1]],[v],'o',color=c,ms=9,clip_on=False)
        ax.annotate(l,(x[-1],v),xytext=(12,dy),textcoords='offset points',fontsize=16,fontweight='bold',color=c,va='center',annotation_clip=False,linespacing=1.3)
    if note: note(ax)
    head(fig,t,s); src(fig,sr); fig.savefig(name,facecolor='white'); plt.close(fig)
# 1. 이틀 예시
bars('twodays.png',['처음','10% 빠진 날','다시 오른 날'],[100,70,93.3],['100만 원','70만 원','93만 원'],['#c9cfd6',RED,RED],
  'QQQ는 본전인데 TQQQ는 7만 원 손해','QQQ가 100만 원 → 90만 원 → 100만 원일 때 TQQQ','수수료는 빼고 계산한 예시',115)
dt=datetime
def n26(ax): ax.annotate('6월 2일 +66%',(dt(2026,6,2),65.7),xytext=(0,9),textcoords='offset points',ha='center',fontsize=14,color=RED,fontweight='bold')
lines('year2026.png',S[0],'2026년 QQQ는 올랐고 TQQQ는 제자리','2025년 말에 샀다면 (배당 포함)','야후 파이낸스 수정종가로 계산 (2026년 12월 30일까지)',(-34,78),'QQQ\n+9.6%','TQQQ\n−0.8%',[dt(2026,m,1) for m in (1,4,7,10)],['1월','4월','7월','10월'],n26,off=(16,-16))
def n21(ax): ax.annotate('2022년 12월\n1,800만 원',(dt(2022,12,28),18.3),xytext=(0,-10),textcoords='offset points',ha='center',va='top',fontsize=14,color=RED,fontweight='bold')
lines('since2021.png',S[1],'1억이 1,800만 원까지 줄었다가 회복한 TQQQ','2021년 11월 19일에 1억 원씩 샀다면 (배당 포함, 달러 기준)','야후 파이낸스 수정종가로 계산 (2026년 12월 30일까지)',(-22,215),'QQQ\n1억 7,100만','TQQQ\n1억 2,300만',[dt(y,1,1) for y in range(2022,2027)],['2022','2023','2024','2025','2026'],n21)
# 4. 닷컴
fig=plt.figure(figsize=(W,6.0),dpi=DPI); ax=fig.add_axes([0.06,0.1,0.88,0.66]); ax.axis('off'); ax.set_xlim(0,10); ax.set_ylim(0,10)
ax.text(5.0,9.3,'나스닥100',ha='center',fontsize=17,fontweight='bold',color=BLUE); ax.text(8.5,9.3,'TQQQ(가정)',ha='center',fontsize=17,fontweight='bold',color=RED)
for i,(a,b_,c) in enumerate([('2000년 3월','1억 원','1억 원'),('2009년 3월','2,200만 원','약 2만 원'),('2026년 12월','5억 8,600만 원','약 2,400만 원')]):
    y=6.1-i*2.9; ax.add_patch(FancyBboxPatch((0,y),10,2.4,boxstyle='round,pad=0,rounding_size=.3',fc='#f2f4f6',ec='none'))
    ax.text(.4,y+1.2,a,fontsize=15,color=GRAY,va='center'); ax.text(5.0,y+1.2,b_,ha='center',fontsize=18,fontweight='bold',color=INK,va='center'); ax.text(8.5,y+1.2,c,ha='center',fontsize=18,fontweight='bold',color=RED if i else INK,va='center')
head(fig,'닷컴버블 때 TQQQ가 있었다면','2000년 3월 27일에 1억 원을 넣었다고 가정'); src(fig,'나스닥100 일별 종가로 계산한 가상의 결과. TQQQ는 2010년에 나왔음')
fig.savefig('dotcom.png',facecolor='white'); plt.close(fig)
