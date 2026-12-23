import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; GRID='#eef0f3'; RED='#f04452'; BLUE='#3182f6'
rows=[r.split(',') for r in open('data.txt').read().replace('\n',';').split(';') if r]
rows=[(d,float(s),float(k)) for d,s,k in rows]
end=rows[-1]; firsts=[]; seen=set()
for d,s,k in rows[2:]:
    if d=='1231': firsts.append(('작년 말',s,k)); continue
    m=d[:2]
    if m in seen: continue
    seen.add(m); firsts.append((f'{int(m)}월 초',s,k))
usd=[(end[1]/s-1)*100 for _,s,k in firsts]; krw=[(end[1]*end[2]/(s*k)-1)*100 for _,s,k in firsts]
rate=[k for _,s,k in firsts]
fig=plt.figure(figsize=(9,6.2),dpi=150); ax=fig.add_axes([0.07,0.13,0.9,0.68])
for sp in ['top','right','left','bottom']: ax.spines[sp].set_visible(False)
ax.tick_params(colors=SUB,labelsize=9.5,length=0); ax.grid(axis='y',color=GRID,lw=1); ax.set_axisbelow(True)
x=range(len(firsts)); w=.38
for i in x:
    ax.bar(i-w/2,usd[i],w,color='#c9cfd6')
    ax.bar(i+w/2,krw[i],w,color=RED if krw[i]>=0 else BLUE)
    v=krw[i]; ax.text(i+w/2,v+(0.5 if v>=0 else -0.5),f'{v:+.1f}'.replace('-','−'),ha='center',va='bottom' if v>=0 else 'top',fontsize=8.4,color=INK,fontweight='bold')
ax.axhline(0,color=INK,lw=1)
ax.set_xticks(list(x)); ax.set_xticklabels([f'{n}\n{r:,.0f}원' for (n,_,_),r in zip(firsts,rate)],fontsize=8.6)
ax.set_ylim(-18,15); ax.set_yticks([-15,-10,-5,0,5,10]); ax.set_yticklabels([f'{v:+d}%'.replace('-','−') if v else '0' for v in [-15,-10,-5,0,5,10]])
ax.bar(0,0,color='#c9cfd6',label='달러 기준'); ax.bar(0,0,color=BLUE,label='원화 기준')
ax.legend(loc='upper right',frameon=False,fontsize=10,ncol=2)
fig.text(0.05,0.955,'6~7월에 샀다면 달러로 −1~3%, 원화로는 −14~15%',fontsize=16,fontweight='bold',color=INK,va='top')
fig.text(0.05,0.885,'S&P 500을 각 달 첫 거래일에 사서 12월 23일까지 들고 있었을 때 수익률 (아래 숫자는 산 날 원/달러)',fontsize=10.2,color=SUB,va='top')
fig.text(0.05,0.025,'자료: 야후 금융 S&P 500 종가·원/달러 환율로 직접 계산. 배당·수수료 빼고, 세금 계산에 쓰는 결제일 기준환율과는 조금 다를 수 있음',fontsize=8.6,color='#b0b8c1')
fig.savefig('buy-month-usd-krw.png',facecolor='white'); plt.close(fig)
