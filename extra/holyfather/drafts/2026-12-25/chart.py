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
def src(fig,t):
    fig.text(0.06,0.025,t,fontsize=10.5,color='#b0b8c1')
def rbox(fig,x,y,w,h,c):
    fig.patches.append(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0,rounding_size=0.02',fc=c,ec='none',transform=fig.transFigure,figure=fig))

# 1 비교 카드
fig=plt.figure(figsize=(W,6.9),dpi=DPI)
head(fig,'QQQ와 QQQM, 다른 건 네 가지뿐','둘 다 나스닥100 지수를 따라가는 인베스코 ETF')
rows=[('','QQQ','QQQM'),('1년 보수','0.18%','0.15%'),('한 주 가격','677달러','279달러'),('운용 규모','4,775억 달러','1,137억 달러'),('하루 거래대금','323억 달러','13억 달러'),('같은 점','담은 종목 · 배당일 · 세금','')]
y0=0.83; h=0.125
for i,(a,b,c) in enumerate(rows):
    y=y0-i*h
    if i==0:
        fig.text(0.47,y-0.04,b,fontsize=19,fontweight='bold',color=GRAY,ha='center'); fig.text(0.80,y-0.04,c,fontsize=19,fontweight='bold',color=BLUE,ha='center'); continue
    rbox(fig,0.05,y-0.105,0.90,0.105,LIGHT if i<5 else '#e8f3ff')
    fig.text(0.08,y-0.0475,a,fontsize=15,color=SUB,va='center')
    if i<5:
        fig.text(0.47,y-0.0475,b,fontsize=18,fontweight='bold',color=INK,ha='center',va='center')
        fig.text(0.80,y-0.0475,c,fontsize=18,fontweight='bold',color=BLUE if i==1 else INK,ha='center',va='center')
    else:
        fig.text(0.635,y-0.0475,b,fontsize=16,fontweight='bold',color=INK,ha='center',va='center')
fig.text(0.06,0.06,'보수·운용 규모: 인베스코 공식 페이지(2026.12.23 기준). 가격: 12/23 종가',fontsize=10.5,color='#b0b8c1'); src(fig,'거래대금: 최근 60거래일 평균, 야후 금융 자료로 계산')
fig.savefig('compare-card.png',facecolor='white'); plt.close(fig)

# 2 누적 수익률
rows=[r.split(',') for r in open('data.txt').read().strip().split(';')]
q=[float(r[1]) for r in rows]; m=[float(r[2]) for r in rows]; lb=[r[0] for r in rows]
fig=plt.figure(figsize=(W,6.6),dpi=DPI); ax=fig.add_axes([0.10,0.12,0.80,0.60])
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=12,length=0); ax.grid(axis='y',color=GRID); ax.set_axisbelow(True)
x=range(len(q))
ax.plot(x,q,color='#b0b8c1',lw=11,alpha=.55,solid_capstyle='round',label=f'QQQ  +{q[-1]:.1f}%  (굵은 회색 선)')
ax.plot(x,m,color=BLUE,lw=2,label=f'QQQM  +{m[-1]:.1f}%  (가는 파란 선)')
i=lb.index('23-05'); ax.annotate('두 선이 처음부터 끝까지\n거의 그대로 겹칩니다',(i,q[i]),xytext=(i-3,q[i]+42),fontsize=13,color=INK,ha='right',arrowprops=dict(arrowstyle='-',color='#8b95a1'))
tk=[i for i,l in enumerate(lb) if l.endswith('-12')]; ax.set_xticks(tk); ax.set_xticklabels([f"'{lb[i][:2]}년 말" for i in tk])
yt=[0,50,100,150]; ax.set_yticks(yt); ax.set_yticklabels([f'+{v}%' if v else '0' for v in yt]); ax.set_ylim(-20,175)
ax.legend(frameon=False,fontsize=13.5,loc='upper left')
head(fig,'6년 2개월 동안 두 ETF는 거의 똑같이 움직였다',"2020년 10월 13일(QQQM 상장일)에 샀다면 (배당 재투자, 2026년 12월 23일까지)")
src(fig,'자료: 야후 파이낸스 수정종가(배당 반영)로 직접 계산, 월말 기준. 끝 시점 차이 0.8%p')
fig.savefig('six-years.png',facecolor='white'); plt.close(fig)

# 3 해마다 차이
yrs=['2021','2022','2023','2024','2025','2026*']; gap=[0.03,0.06,0.15,0.10,0.08,0.04]
fig=plt.figure(figsize=(W,6.0),dpi=DPI); ax=fig.add_axes([0.08,0.13,0.86,0.60])
for s in ['top','right','left']: ax.spines[s].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=13,length=0); ax.set_yticks([])
cols=['#c9cfd6']*5+[BLUE]
ax.bar(range(6),gap,color=cols,width=.6)
for i,g in enumerate(gap): ax.text(i,g+0.004,f'{g:.2f}%p',ha='center',fontsize=14,fontweight='bold',color=BLUE if i==5 else INK)
ax.set_xticks(range(6)); ax.set_xticklabels(yrs); ax.set_ylim(0,0.19)
head(fig,'QQQ 보수를 내린 올해, 차이는 0.04%p','해마다 QQQM 수익률에서 QQQ 수익률을 뺀 값')
src(fig,'*2026년은 12월 23일까지. 야후 금융 수정종가로 계산. 배당 지급일 차이로 해마다 조금씩 들쭉날쭉함')
fig.savefig('yearly-gap.png',facecolor='white'); plt.close(fig)

# 4 적립식 계산
fig=plt.figure(figsize=(W,6.2),dpi=DPI)
head(fig,'매달 50만 원씩 모으면 차이는?','연 8% 오른다고 가정하고 보수만 다르게 계산')
data=[('10년','넣은 돈 6,000만 원','약 14만 원'),('20년','넣은 돈 1억 2,000만 원','약 97만 원')]
for i,(a,b,c) in enumerate(data):
    y=0.62-i*0.27
    rbox(fig,0.05,y-0.10,0.90,0.22,LIGHT)
    fig.text(0.09,y+0.05,a,fontsize=22,fontweight='bold',color=INK,va='center')
    fig.text(0.09,y-0.035,b,fontsize=14,color=SUB,va='center')
    fig.text(0.91,y+0.01,'QQQM이 '+c+' 더',fontsize=20,fontweight='bold',color=BLUE,ha='right',va='center')
src(fig,'보수 QQQ 0.18%, QQQM 0.15%. 환율·세금·거래 수수료는 넣지 않음. 직접 계산')
fig.savefig('monthly-calc.png',facecolor='white'); plt.close(fig)

# 5 갈아타기
fig=plt.figure(figsize=(W,6.6),dpi=DPI)
head(fig,'수익 난 QQQ를 팔고 갈아타면','1,000만 원에 산 QQQ가 1,500만 원이 된 경우 (그해 다른 매도는 없다고 가정)')
rbox(fig,0.05,0.47,0.90,0.26,'#fff0f1')
fig.text(0.09,0.66,'팔 때 내는 양도소득세',fontsize=15,color=SUB,va='center')
fig.text(0.09,0.575,'(500만 − 250만) × 22%',fontsize=15,color=INK,va='center')
fig.text(0.91,0.575,'55만 원',fontsize=26,fontweight='bold',color=RED,ha='right',va='center')
rbox(fig,0.05,0.16,0.90,0.26,'#e8f3ff')
fig.text(0.09,0.35,'QQQM으로 바꿔 1년에 아끼는 보수',fontsize=15,color=SUB,va='center')
fig.text(0.09,0.265,'1,500만 × 0.03%',fontsize=15,color=INK,va='center')
fig.text(0.91,0.265,'4,500원',fontsize=26,fontweight='bold',color=BLUE,ha='right',va='center')
fig.text(0.5,0.085,'세금을 보수로 되찾으려면 약 120년',fontsize=17,fontweight='bold',color=INK,ha='center')
src(fig,'세율·공제: 국세청 해외주식 양도소득세 기준. 환전 비용은 넣지 않음')
fig.savefig('switch-cost.png',facecolor='white'); plt.close(fig)

# 6 고르는 순서
fig=plt.figure(figsize=(W,7.0),dpi=DPI)
head(fig,'어느 쪽을 살까, 세 가지만 보면 됩니다','')
items=[('이미 QQQ를 수익 난 채로 들고 있다','그대로 두기',GRAY),('지금부터 매달 조금씩 모은다','QQQM',BLUE),('하루에도 여러 번 사고판다','QQQ',GRAY)]
for i,(a,b,c) in enumerate(items):
    y=0.70-i*0.215
    rbox(fig,0.05,y-0.08,0.90,0.165,LIGHT)
    fig.text(0.09,y+0.003,a,fontsize=15.5,color=INK,va='center')
    fig.text(0.91,y+0.003,b,fontsize=19,fontweight='bold',color=c,ha='right',va='center')
fig.text(0.06,0.06,'소수점 거래가 되는 증권사라면 한 주 가격 차이는 크게 상관없습니다',fontsize=12.5,color=SUB)
fig.savefig('which-one.png',facecolor='white'); plt.close(fig)
print('ok')
