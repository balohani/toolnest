import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib import font_manager as fm
from datetime import datetime as dt
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; RED='#f04452'; BLUE='#3182f6'; GRAY='#4e5968'; ORG='#e8731a'; W=7.2
def fig_(h): return plt.figure(figsize=(W,h),dpi=150)
def head(fig,t,s):
    h=fig.get_figheight(); tt=fig.text(.06,1-.27/h,t,fontsize=21,fontweight='bold',color=INK,va='top'); r=fig.canvas.get_renderer(); fs=21
    while tt.get_window_extent(r).width>fig.bbox.width*.88: fs-=.5; tt.set_fontsize(fs)
    fig.text(.06,1-.70/h,s,fontsize=13,color=SUB,va='top')
def end(fig,s,n): fig.text(.06,.025,s,fontsize=10.5,color='#9aa4ae'); fig.savefig(n,facecolor='white'); plt.close(fig)
def clean(ax):
    for k in ['top','right','left']: ax.spines[k].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=15,length=0)
def box(ax,x,y,w,h,c): ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0,rounding_size=.25',fc=c,ec='none'))
# 1 종류
f=fig_(5.6); ax=f.add_axes([.06,.1,.88,.68]); ax.axis('off'); ax.set_xlim(0,10); ax.set_ylim(0,10)
for x,c,bg,n,rows in [(0,ORG,'#fff4ec','CPER',['미국 구리 선물','구리 가격','없음']),(5.15,BLUE,'#eef5ff','COPX',['구리 광산 회사 41곳','구리값 + 회사 실적','1년에 두 번'])]:
    box(ax,x,0,4.85,10,bg); ax.text(x+.4,8.8,n,fontsize=25,fontweight='bold',color=c,va='center')
    for i,(a,b) in enumerate(zip(['담은 것','가격을 움직이는 것','배당'],rows)):
        ax.text(x+.4,7.1-i*2.5,a,fontsize=12.5,color=SUB,va='center'); ax.text(x+.4,6.1-i*2.5,b,fontsize=17,fontweight='bold',color=INK,va='center')
head(f,'CPER는 구리값, COPX는 구리 회사','미국에 상장된 구리 ETF 두 종류'); end(f,'자료: USCF, 글로벌엑스 (2026년 12월 30일 기준)','types.png')
# 2 관세
f=fig_(5.8); ax=f.add_axes([.06,.17,.88,.58]); clean(ax); ax.spines['bottom'].set_visible(False); ax.axhline(0,color='#b0b8c1',lw=1.2)
for g,(a,b) in enumerate([(-19.3,-2.9),(10.1,7.3)]):
    for k,(v,c,n) in enumerate([(a,ORG,'CPER'),(b,BLUE,'COPX')]):
        x=g*2.6+k; ax.bar(x,v,color=c,width=.8); s=1 if v>0 else -1
        ax.text(x,v+s*.7,f'{v:+.1f}%'.replace('-','−'),ha='center',va='bottom' if s>0 else 'top',fontsize=19,fontweight='bold',color=c)
        ax.text(x,-s*.7,n,ha='center',va='top' if s>0 else 'bottom',fontsize=14,color=GRAY,fontweight='bold')
ax.set_ylim(-24,15); ax.set_xlim(-.6,4.2); ax.set_xticks([.5,3.1]); ax.set_xticklabels(['2025년 7월 30일\n정제 구리는 관세에서 빠짐','2026년 12월 31일\n정제 구리에 15% 관세 발표'],fontsize=13.5)
head(f,'관세 소식에 CPER가 더 크게 움직였다','발표 직후 하루 등락률'); end(f,'야후 파이낸스 종가로 계산','tariff.png')
# 3 10년
S=[x.split(',') for x in open('data.txt').read().strip().split(';')]; X=[dt.strptime(a[0],'%y%m%d') for a in S]; A=[float(a[1]) for a in S]; B=[float(a[2]) for a in S]
f=fig_(6.2); ax=f.add_axes([.06,.13,.72,.64]); clean(ax); ax.plot(X,B,color=BLUE,lw=3); ax.plot(X,A,color=ORG,lw=3)
ax.set_xlim(X[0],X[-1]); ax.set_ylim(20,620); ax.axhline(100,color='#d1d6db',ls='--',lw=1.2)
ax.set_xticks([dt(y,1,1) for y in (2018,2020,2022,2024,2026)]); ax.set_xticklabels(['2018','2020','2022','2024','2026'],fontsize=13)
for v,l,c in [(B[-1],'COPX\n+280%',BLUE),(A[-1],'CPER\n+119%',ORG)]:
    ax.plot([X[-1]],[v],'o',color=c,ms=9,clip_on=False); ax.annotate(l,(X[-1],v),xytext=(12,0),textcoords='offset points',fontsize=17,fontweight='bold',color=c,va='center',annotation_clip=False)
ax.annotate('2020년 3월\n처음의 절반까지 하락',(dt(2020,3,31),62),xytext=(dt(2019,9,1),300),ha='center',fontsize=13,color=BLUE,fontweight='bold',arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
head(f,'10년 동안 COPX가 더 올랐지만 더 출렁였다','2016년 12월 30일에 샀다면 (배당 포함, 달러 기준)'); end(f,'야후 파이낸스 수정종가로 계산, 월말 기준 (2026년 12월 31일까지)','ten-years.png')
# 4 세금
f=fig_(5.4); ax=f.add_axes([.06,.1,.88,.67]); ax.axis('off'); ax.set_xlim(0,10); ax.set_ylim(0,10)
for i,(a,b,c,bg) in enumerate([('산 금액','1,000만 원',INK,'#f2f4f6'),('판 금액 (100만 원 손해)','900만 원',INK,'#f2f4f6'),('미국에서 떼는 돈 10%','−90만 원',RED,'#fff0f1'),('받는 돈','810만 원',INK,'#e5e8eb')]):
    y=7.7-i*2.55; box(ax,0,y,10,2.2,bg); ax.text(.4,y+1.1,a,fontsize=16,color=GRAY,va='center'); ax.text(9.6,y+1.1,b,fontsize=21,fontweight='bold',color=c,va='center',ha='right')
head(f,'면제가 끊기면 손해를 봐도 10%를 뗀다','CPER를 면제 기간이 아닐 때 팔았다면'); end(f,'매매 수수료와 환율은 뺀 예시','tax.png')
