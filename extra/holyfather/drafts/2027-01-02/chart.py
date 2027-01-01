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

def bars(ax,names,vals,labs,cols,lo,hi,fs=17):
    for i,(n,v,l,c) in enumerate(zip(names,vals,labs,cols)):
        box(ax,0,-i,10,.62,'#f2f4f6'); box(ax,0,-i,10*(v-lo)/(hi-lo),.62,c)
# 1 요일 (막대는 0부터)
V=[10859,10846,10839,10841,10834]; D=['월','화','수','목','금']
f=fig_(5.6); ax=f.add_axes([.06,.16,.88,.6]); clean(ax)
for i,v in enumerate(V):
    c=RED if i==0 else BLUE if i==4 else '#c4ccd4'; ax.bar(i,v,color=c,width=.68)
    ax.text(i,v+250,f'1억\n{v-10000}만',ha='center',va='bottom',fontsize=16,fontweight='bold',color=INK if i in(1,2,3) else c,linespacing=1.15)
ax.set_xticks(range(5)); ax.set_xticklabels([d+'요일' for d in D],fontsize=15); ax.set_ylim(0,13600)
head(f,'무슨 요일에 사도 결과는 거의 같았다','SPY를 매주 10만 원씩 10년, 넣은 돈 5,210만 원'); end(f,'야후 파이낸스 배당 포함 종가로 계산 (2017~2026년)','weekday.png')
# 2 해마다 1등
B='월금월월월금수월화금'; K={'월':RED,'화':'#e8731a','수':'#00a882','목':GRAY,'금':BLUE}
f=fig_(5.2); ax=f.add_axes([.06,.1,.88,.66]); ax.axis('off'); ax.set_xlim(0,10); ax.set_ylim(0,6)
for i,d in enumerate(B):
    x=(i%5)*2.02; y=3.1-(i//5)*3.0; box(ax,x,y,1.86,2.7,K[d]); ax.text(x+.93,y+2.2,str(2017+i),ha='center',va='center',fontsize=14,color='white'); ax.text(x+.93,y+1.05,d,ha='center',va='center',fontsize=34,fontweight='bold',color='white')
head(f,'가장 나은 요일은 해마다 바뀌었다','그해 매주 샀을 때 연말 수익률이 가장 높았던 요일'); end(f,'SPY, 야후 파이낸스 배당 포함 종가로 계산','yearly.png')
# 3 월초 월말
R=[('월초 첫 거래일',109.17),('매일 나눠서',108.03),('매주 화요일',107.90),('월말 마지막 거래일',107.16)]
f=fig_(5.4); ax=f.add_axes([.06,.1,.88,.67]); ax.axis('off'); ax.set_xlim(0,10); ax.set_ylim(0,10)
for i,(n,r) in enumerate(R):
    v=6000*(1+r/100); y=7.7-i*2.55; box(ax,0,y,10,2.2,'#fff0f1' if i==0 else '#eef5ff' if i==3 else '#f2f4f6'); ax.text(.4,y+1.1,n,fontsize=17,color=GRAY,va='center'); ax.text(9.6,y+1.1,f'1억 {v-10000:,.0f}만 원',fontsize=21,fontweight='bold',color=RED if i==0 else BLUE if i==3 else INK,va='center',ha='right'); print(n,v)
head(f,'월초에 산 쪽이 121만 원 더 많았다','SPY를 매달 50만 원씩 10년, 넣은 돈 6,000만 원'); end(f,'야후 파이낸스 배당 포함 종가로 계산 (2017~2026년)','month.png')
# 4 환전
f=fig_(5.2); ax=f.add_axes([.06,.17,.88,.58]); clean(ax)
for i,(v,c) in enumerate([(25,'#c4ccd4'),(49,RED)]):
    ax.bar(i,v,color=c,width=.55); ax.text(i,v+1.5,f'{v}만 원',ha='center',va='bottom',fontsize=26,fontweight='bold',color=GRAY if i==0 else RED)
ax.set_xticks([0,1]); ax.set_xticklabels(['요일\n(월요일과 금요일)','환율우대\n(95%와 50%)'],fontsize=15); ax.set_ylim(0,62); ax.set_xlim(-.6,1.6)
head(f,'요일보다 환전에서 두 배 차이 났다','매주 10만 원씩 10년 모았을 때 평가액 차이'); end(f,'기본 환전 수수료 1%로 계산, 환율 변화는 뺌','fx.png')
