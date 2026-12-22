import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; GRID='#eef0f3'; RED='#f04452'; BLUE='#3182f6'
R=[["90",-0.56,22.7],["91",0.63,16.6],["92",0.17,11.5],["96",0.55,19.5],["97",-0.68,29.9],["98",-0.18,20.2],["01",-0.02,22.5],["02",-0.55,26.2],["03",-0.18,16.5],["07",0.81,18.5],["08",0.58,45],["09",0.53,19.7],["12",-0.24,17.8],["13",0.29,13],["14",-0.01,14.8],["15",-0.16,15.6],["18",-2.71,30.1],["19",-0.02,12.6],["20",0.35,23.3],["24",1.1,16.8],["25",0.32,14]]
lo=[r for r in R if r[2]<20]; hi=[r for r in R if r[2]>=20]
fig=plt.figure(figsize=(9,5.6),dpi=150); ax=fig.add_axes([0.08,0.14,0.89,0.6])
for s in ['top','right','left']: ax.spines[s].set_visible(False)
ax.spines['bottom'].set_visible(False); ax.tick_params(colors=SUB,labelsize=9.5,length=0)
ax.grid(axis='y',color=GRID,lw=1); ax.set_axisbelow(True); ax.axhline(0,color='#d1d6db',lw=1)
xs=[];labels=[];x=0
for grp in (lo,hi):
    for r in grp:
        ax.bar(x,r[1],width=.7,color=RED if r[1]>0 else BLUE)
        if abs(r[1])>=1: ax.text(x,r[1]+(0.08 if r[1]>0 else -0.08),f"{r[1]:+.1f}%".replace('-','−'),ha='center',va='bottom' if r[1]>0 else 'top',fontsize=9.5,color=INK,fontweight='bold')
        xs.append(x); labels.append("'"+r[0]); x+=1
    x+=1.2
ax.set_xticks(xs); ax.set_xticklabels(labels)
ax.set_ylim(-3.1,1.75); ax.set_yticks([-3,-2,-1,0,1]); ax.set_yticklabels(['−3%','−2%','−1%','0%','+1%'])
ax.text(6,1.7,'직전 VIX 20 아래 (13번)\n13번 중 8번 상승, 움직임 중간값 0.3%',ha='center',va='top',fontsize=10.5,color=INK)
ax.text(len(lo)+1.2+3.5,1.7,'직전 VIX 20 이상 (8번)\n8번 중 6번 하락',ha='center',va='top',fontsize=10.5,color=INK)
ax.axvline(len(lo)+0.1,color='#d1d6db',lw=1,ls=(0,(3,3)))
fig.text(0.06,0.95,'크리스마스이브 장, 공포지수가 낮으면 조용했다',fontsize=16.5,fontweight='bold',color=INK,va='top')
fig.text(0.06,0.875,'12월 24일에 장이 열린 21번의 S&P 500 하루 등락률 (1990~2025년), 전날 VIX 기준으로 나눔',fontsize=11,color=SUB,va='top')
fig.text(0.06,0.03,'자료: 야후 파이낸스 S&P 500·VIX 일별 종가로 직접 계산',fontsize=9.5,color='#b0b8c1')
fig.savefig('xmas-eve-sp500.png',facecolor='white'); plt.close(fig)
