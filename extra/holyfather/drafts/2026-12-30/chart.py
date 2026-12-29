import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from matplotlib import font_manager as fm
import glob
from calc import g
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
bars('fee.png',['우대 없음','50% 우대','95% 우대'],[10000,5000,500],['1만 원','5,000원','500원'],['#c9cfd6',RED,BLUE],
     '95% 우대 수수료는 50% 우대의 10분의 1','100만 원을 달러로 바꿀 때 내는 환전 수수료','기본 수수료가 1%인 증권사 기준',11500)
# 시간표
fig=plt.figure(figsize=(W,5.2),dpi=DPI); ax=fig.add_axes([0.06,0.16,0.88,0.56]); ax.axis('off'); ax.set_xlim(0,24); ax.set_ylim(0,10)
for y,n,a,b_,l in [(6.0,'토스증권',9,15.5,'95% 우대'),(1.6,'카카오페이증권',9,16,'95% 우대')]:
    ax.text(0,y+2.5,n,fontsize=17,fontweight='bold',color=INK,va='center')
    ax.text(24,y+2.5,'오전 9시~오후 3시 30분' if b_==15.5 else '오전 9시~오후 4시',fontsize=15,color=BLUE,fontweight='bold',va='center',ha='right')
    ax.barh(y+.7,24,height=1.7,left=0,color=LIGHT); ax.barh(y+.7,b_-a,height=1.7,left=a,color=BLUE)
    ax.text((a+b_)/2,y+.7,l,ha='center',va='center',fontsize=15,fontweight='bold',color='white')
    if n=='토스증권':
        for x in (4.5,19.75): ax.text(x,y+.7,'50% 우대',ha='center',va='center',fontsize=14,color=GRAY)
for x,l in [(0,'0시'),(6,'6시'),(12,'12시'),(18,'18시'),(24,'24시')]: ax.text(x,0.6,l,ha='left' if x==0 else 'right' if x==24 else 'center',fontsize=13,color=SUB,va='center')
head(fig,'95% 우대는 평일 낮에만 적용된다','한국시간, 쉬는 날에는 95% 우대가 없음'); src(fig,'자료: 토스증권·카카오페이증권 안내 (2026년 12월 30일 확인)')
fig.savefig('hours.png',facecolor='white'); plt.close(fig)
# 238일 점
n=len(g); w=sum(x>0 for x in g); assert (n,w)==(238,210)
fig=plt.figure(figsize=(W,6.6),dpi=DPI); ax=fig.add_axes([0.06,0.09,0.88,0.60]); ax.axis('off'); per=20
for i in range(n): ax.scatter(i%per,-(i//per),s=230,color=BLUE if i<w else RED,lw=0)
ax.set_xlim(-.6,per-.4); ax.set_ylim(-(n//per)-.7,.7)
fig.text(0.06,0.745,f'● 아침이 싼 날 {w}일',fontsize=18,fontweight='bold',color=BLUE); fig.text(0.94,0.745,f'● 밤이 싼 날 {n-w}일',fontsize=18,fontweight='bold',color=RED,ha='right')
head(fig,'열 번 중 아홉 번은 아침에 바꾸는 게 쌌다','밤 12시(50% 우대)와 다음 영업일 오전 10시(95% 우대) 비교'); src(fig,'야후 파이낸스 시간별 환율로 계산 (2025년 12월 30일~2026년 12월 29일)')
fig.savefig('night.png',facecolor='white'); plt.close(fig)
bars('monthly.png',['밤에 자동으로 환전','낮에 미리 환전'],[60000,6000],['6만 원','6,000원'],[RED,BLUE],
     '매달 100만 원씩 모으면 1년에 5만 4천 원 차이','1년 동안 내는 환전 수수료','토스증권 기준. 밤 자동 환전 50% 우대, 낮 95% 우대',69000)
