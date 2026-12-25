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
    fig.text(0.06,y,t,fontsize=21,fontweight='bold',color=INK,va='top')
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
head(fig,'VIX지수, 숫자 구간으로 읽기','S&P 500이 앞으로 한 달 얼마나 출렁일지 시장이 매긴 값')
rows=[('15 아래','아주 조용한 장','#e8f3ff',BLUE),('15~20','보통 때','#f2f4f6',INK),('20~30','불안이 커지는 중','#fff6e5','#e08a00'),('30 넘음','겁이 많은 상태','#fff0f1',RED),('40 넘음','위기 때나 나오는 숫자','#ffe0e3',RED)]
for i,(a,b,bg,c) in enumerate(rows):
    y=0.72-i*0.135
    rbox(fig,0.05,y-0.05,0.90,0.115,bg)
    fig.text(0.09,y+0.007,a,fontsize=21,fontweight='bold',color=c,va='center')
    fig.text(0.91,y+0.007,b,fontsize=16,color=INK,ha='right',va='center')
fig.text(0.06,0.065,'12월 24일 VIX 14.82 → 맨 위 칸',fontsize=15,fontweight='bold',color=BLUE)
src(fig,'구간 이름은 이 글에서 붙인 것. 1990년 이후 월말 VIX의 60%가 20 아래')
fig.savefig('zones.png',facecolor='white'); plt.close(fig)

# 2 한 달 등락폭 계산
fig=plt.figure(figsize=(W,6.6),dpi=DPI)
head(fig,'VIX를 3.5로 나누면 한 달 출렁임','VIX는 1년 기준 숫자라 한 달로 바꾸면 약 3.5분의 1')
data=[('VIX 14.8 (12월 24일)','± 4.3%','S&P 500 7,431 기준 약 ±320포인트',BLUE),('VIX 30','± 8.7%','',INK),('VIX 40','± 11.5%','',RED)]
for i,(a,b,c,col) in enumerate(data):
    y=0.64-i*0.19
    rbox(fig,0.05,y-0.075,0.90,0.16,LIGHT)
    fig.text(0.09,y+0.02 if c else y+0.005,a,fontsize=16,color=INK,va='center')
    if c: fig.text(0.09,y-0.035,c,fontsize=12.5,color=SUB,va='center')
    fig.text(0.91,y+0.005,b,fontsize=25,fontweight='bold',color=col,ha='right',va='center')
fig.text(0.06,0.085,'대략 세 번 중 두 번은 한 달 동안 이 폭 안에서 움직인다는 뜻',fontsize=13,color=GRAY)
src(fig,'계산: VIX ÷ √12(약 3.46). 정규분포를 가정한 어림셈이라 실제와 다를 수 있음')
fig.savefig('monthly-move.png',facecolor='white'); plt.close(fig)

# 3 1990년 이후 VIX
fig=plt.figure(figsize=(W,6.4),dpi=DPI); ax=fig.add_axes([0.08,0.12,0.86,0.60]); base(ax)
x=range(len(MS)); ax.plot(x,MS,color=GRAY,lw=1.6)
for lv,c in [(20,'#b0b8c1'),(30,'#ffb3ba'),(40,RED)]:
    ax.axhline(lv,color=c,lw=1.2,ls='--'); ax.text(len(MS)+2,lv,str(lv),color=c,fontsize=12,va='center')
for lbl,ym in [('2008\n금융위기',(2008-1990)*12+10),('2020\n코로나',(2020-1990)*12+2)]:
    ax.annotate(lbl,(ym,MS[ym]),xytext=(ym-60,MS[ym]-6),fontsize=12,color=INK,ha='center',arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
ax.scatter([len(MS)-1],[MS[-1]],color=BLUE,s=40,zorder=3); ax.annotate('지금 14.8',(len(MS)-1,MS[-1]),xytext=(len(MS)-60,6),fontsize=12.5,color=BLUE,fontweight='bold',arrowprops=dict(arrowstyle='-',color=BLUE))
tk=[(y-1990)*12 for y in [1990,2000,2010,2020]]; ax.set_xticks(tk); ax.set_xticklabels(['1990','2000','2010','2020']); ax.set_ylim(0,65); ax.set_yticks([0,20,40,60])
head(fig,'VIX는 대개 20 아래, 40은 위기 때만','VIX 월말 종가 (1990년 1월~2026년 12월 24일)')
src(fig,'자료: 야후 파이낸스 ^VIX (Cboe 발표). 월말 값이라 한 달 중 가장 높았던 날은 안 보임')
fig.savefig('history.png',facecolor='white'); plt.close(fig)

# 4 구간별 3달 안 10% 급락 비율
lab=['15 아래','15~20','20~30','30~40','40 넘음']; val=[4.2,14.4,20.5,15.7,49.0]
fig=plt.figure(figsize=(W,6.4),dpi=DPI); ax=fig.add_axes([0.08,0.13,0.86,0.58])
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=13,length=0); ax.set_yticks([])
cols=[BLUE]+['#c9cfd6']*4
ax.bar(range(5),val,color=cols,width=.6)
for i,v in enumerate(val): ax.text(i,v+1.2,f'{v:.0f}%',ha='center',fontsize=17,fontweight='bold',color=BLUE if i==0 else INK)
ax.axhline(13.8,color=RED,lw=1.2,ls='--'); ax.text(-0.32,13.8+1.3,'모든 날 평균 14%',color=RED,fontsize=12,ha='left')
ax.set_xticks(range(5)); ax.set_xticklabels(lab); ax.set_ylim(0,58)
head(fig,'VIX 15 아래일 때, 석 달 안 급락은 4%','그날 VIX별로, 63거래일 안에 S&P 500이 그날보다 10% 넘게 빠진 날의 비율')
src(fig,'1990.1~2026.9 거래일 9,251일, 야후 파이낸스 종가로 직접 계산. 붙어 있는 날이 많아 독립 사례는 더 적음')
fig.savefig('low-vix-risk.png',facecolor='white'); plt.close(fig)

# 5 30 vs 40 처음 넘은 날
fig=plt.figure(figsize=(W,6.8),dpi=DPI)
head(fig,'VIX 30을 넘었다고 바닥은 아니었다','석 달 동안 아래 있다가 처음 넘은 날 산 S&P 500, 1년 뒤')
cards=[('VIX 30 처음 넘은 날','21번 중 14번 상승','중간값 +15% · 가장 나빴던 때 −38%(2007년 11월)',GRAY,'#f2f4f6'),('VIX 40 처음 넘은 날','10번 중 8번 상승','중간값 +25% · 가장 나빴던 때 −16%(2001년 9월)',RED,'#fff0f1')]
for i,(a,b,c,col,bg) in enumerate(cards):
    y=0.58-i*0.28
    rbox(fig,0.05,y-0.11,0.90,0.235,bg)
    fig.text(0.09,y+0.07,a,fontsize=15,color=SUB,va='center')
    fig.text(0.09,y-0.005,b,fontsize=25,fontweight='bold',color=col,va='center')
    fig.text(0.09,y-0.075,c,fontsize=12.5,color=INK,va='center')
fig.text(0.06,0.075,'참고: 1990년 이후 아무 날이나 샀을 때 1년 뒤 오른 비율은 81%',fontsize=13,color=GRAY)
src(fig,'1990~2025년, 야후 파이낸스 ^VIX·^GSPC 종가로 직접 계산(배당 제외). 1년 뒤 자료가 있는 경우만')
fig.savefig('first-cross.png',facecolor='white'); plt.close(fig)

# 6 올해 VIX
fig=plt.figure(figsize=(W,6.4),dpi=DPI); ax=fig.add_axes([0.08,0.12,0.86,0.60]); base(ax)
x=range(len(YS)); ax.plot(x,YS,color=GRAY,lw=2); ax.axhline(30,color='#ffb3ba',lw=1.2,ls='--'); ax.axhline(15,color='#9cc6ff',lw=1.2,ls='--')
ax.text(len(YS)+1,30,'30',color=RED,fontsize=12,va='center'); ax.text(len(YS)+1,15,'15',color=BLUE,fontsize=12,va='center')
i=YS.index(31.0); ax.annotate('3월 27일 31.0',(i,31),xytext=(i-45,33.5),fontsize=12,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
j=YS.index(35.9); ax.annotate('11월 20일 35.9',(j,35.9),xytext=(j-75,35),fontsize=12,color=RED,fontweight='bold',arrowprops=dict(arrowstyle='-',color=RED))
ax.annotate('10월 초 15 안팎에서\nS&P 500 최고점',(190,15.0),xytext=(130,7.5),fontsize=12,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
k=len(YS)-1; ax.scatter([k],[YS[k]],color=BLUE,s=40,zorder=3); ax.annotate('12월 24일\n14.8',(k,YS[k]),xytext=(k-28,6),fontsize=12.5,color=BLUE,fontweight='bold',ha='center',arrowprops=dict(arrowstyle='-',color=BLUE))
tk=[0,42,83,125,167,208]; ax.set_xticks(tk); ax.set_xticklabels(['1월','3월','5월','7월','9월','11월']); ax.set_ylim(4,40)
head(fig,'올해 VIX, 30을 두 번 넘고 다시 14.8','2026년 VIX 일별 종가 (1월 2일~12월 24일)')
src(fig,'자료: 야후 파이낸스 ^VIX. 12월 23일 15.68은 FRED(미국 세인트루이스 연은)와 같음')
fig.savefig('vix-2026.png',facecolor='white'); plt.close(fig)
print('ok')
