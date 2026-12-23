import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
import glob, datetime as dt
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; GRID='#eef0f3'; RED='#f04452'; BLUE='#3182f6'
raw=open('core.txt').read().strip().split(';')
cc=[];cp=[];ds=[]
for i,r in enumerate(raw):
    a,b=(r.split(',')+[''])[:2]
    ds.append(2016+i/12); cc.append(float(a) if a else None); cp.append(float(b) if b else None)
def seg(v):
    xs=[];ys=[]
    for d,y in zip(ds,v):
        if y is None: xs.append(d); ys.append(float('nan'))
        else: xs.append(d); ys.append(y)
    return xs,ys
# 차트1
fig=plt.figure(figsize=(9,5.6),dpi=150); ax=fig.add_axes([0.07,0.13,0.86,0.6])
for s in ['top','right','left','bottom']: ax.spines[s].set_visible(False)
ax.tick_params(colors=SUB,labelsize=9.5,length=0); ax.grid(axis='y',color=GRID,lw=1); ax.set_axisbelow(True)
# PCE가 더 높은 구간 음영
for i in range(len(ds)):
    if cc[i] is not None and cp[i] is not None and cp[i]>cc[i]:
        ax.axvspan(ds[i]-1/24,ds[i]+1/24,color='#fde8ea',lw=0,zorder=0)
x,y=seg(cc); ax.plot(x,y,color=BLUE,lw=2.4,label='근원 CPI')
x,y=seg(cp); ax.plot(x,y,color=RED,lw=2.4,label='근원 PCE')
ax.plot([ds[-1]],[cc[-1]],'o',color=BLUE,ms=6); ax.plot([ds[-2]],[cp[-2]],'o',color=RED,ms=6)
ax.set_xlim(2016,2027.2); ax.set_xticks(range(2016,2027,2)); ax.set_xticklabels([f'{y}년' for y in range(2016,2027,2)])
ax.set_ylim(0,7); ax.set_yticks(range(0,8)); ax.set_yticklabels([f'{v}%' for v in range(0,8)])
ax.text(2026.93,2.85,'2.9%',color=BLUE,fontsize=10.5,fontweight='bold',va='top',ha='left')
ax.text(2026.7,3.26+0.15,'3.3%',color=RED,fontsize=10.5,fontweight='bold',va='bottom',ha='left')
ax.text(2016.3,6.6,'근원 CPI',color=BLUE,fontsize=11,fontweight='bold'); ax.text(2017.6,6.6,'근원 PCE',color=RED,fontsize=11,fontweight='bold')
ax.text(2018.9,6.6,'분홍 칸: PCE가 더 높았던 달',color=SUB,fontsize=10)
fig.text(0.05,0.95,'올해는 연준이 보는 물가가 더 높다',fontsize=16.5,fontweight='bold',color=INK,va='top')
fig.text(0.05,0.875,'음식·에너지를 뺀 근원 물가, 1년 전보다 오른 비율 (2016년 1월~2026년 11월, 근원 PCE는 10월까지)',fontsize=10.5,color=SUB,va='top')
fig.text(0.05,0.03,'자료: 미국 노동통계국·경제분석국 (세인트루이스 연준 FRED, 2026.12.23 조회). 2025년 10월 CPI가 셧다운으로 나오지 않아 두 해 10월 CPI 상승률은 빈칸',fontsize=8.8,color='#b0b8c1')
fig.savefig('core-cpi-pce.png',facecolor='white'); plt.close(fig)
# 차트2: 역전 구간 길이
runs=[("1960~61",16),("1971~72",14),("1973~74",14),("1977~78",9),("1982~83",15),("2003~04",18),("2005~06",11),("2010~11",18),("2025~26",11)]
fig=plt.figure(figsize=(9,5.6),dpi=150); ax=fig.add_axes([0.07,0.15,0.9,0.58])
for s in ['top','right','left','bottom']: ax.spines[s].set_visible(False)
ax.tick_params(colors=SUB,labelsize=9.5,length=0); ax.grid(axis='y',color=GRID,lw=1); ax.set_axisbelow(True)
for i,(n,v) in enumerate(runs):
    last=i==len(runs)-1
    ax.bar(i,v,width=.62,color=RED if last else '#c9cfd6')
    ax.text(i,v+0.4,f'{v}달'+('+' if last else ''),ha='center',va='bottom',fontsize=10.5,color=INK if last else SUB,fontweight='bold')
ax.axhline(18,color=INK,lw=1,ls=(0,(3,3))); ax.text(-0.45,18.6,'가장 길었던 때 18달',fontsize=10,color=INK)
ax.set_xticks(range(len(runs))); ax.set_xticklabels([r[0] for r in runs])
ax.set_ylim(0,22); ax.set_yticks([0,6,12,18]); ax.set_yticklabels(['0','6달','12달','18달'])
ax.text(8,13.6,'이번\n(진행 중)',ha='center',fontsize=10,color=RED,fontweight='bold')
fig.text(0.05,0.95,'PCE가 더 높았던 때는 길어야 1년 반이었다',fontsize=16.5,fontweight='bold',color=INK,va='top')
fig.text(0.05,0.875,'근원 PCE 상승률이 근원 CPI보다 높은 달이 6달 이상 이어진 9번 (1960년 이후)',fontsize=10.5,color=SUB,va='top')
fig.text(0.05,0.03,'자료: FRED 근원 CPI·PCE로 직접 계산. 이번 구간은 2025년 11월~2026년 9월(2026년 10월 CPI 미발표로 그 뒤는 미확인)',fontsize=8.8,color='#b0b8c1')
fig.savefig('reversal-runs.png',facecolor='white'); plt.close(fig)
