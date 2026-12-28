import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, glob, sys
sys.argv=['x']
exec(open('../2026-12-28/chart.py').read().split('from calc')[0])
# 1 날짜
fig=plt.figure(figsize=(W,6.6),dpi=DPI)
head(fig,'2027년 미국 선물옵션 만기일','한국은 다음 날 새벽에 장이 끝난다')
for i,(a,b,c) in enumerate([('3월 19일 금요일','한국 20일 새벽 5시',0),('6월 17일 목요일','한국 18일 새벽 5시',1),('9월 17일 금요일','한국 18일 새벽 5시',0),('12월 17일 금요일','한국 18일 새벽 6시',0)]):
    y=0.635-i*0.16; rbox(fig,0.05,y,0.90,0.135,'#fff0f1' if c else LIGHT)
    fig.text(0.09,y+.0675,a,fontsize=20,color=RED if c else INK,va='center',fontweight='bold'); fig.text(0.91,y+.0675,b,fontsize=15.5,color=RED if c else GRAY,va='center',ha='right')
src(fig,'날짜는 미국 기준, 한국 시간은 정규장이 끝나는 시각')
fig.savefig('dates.png',facecolor='white'); plt.close(fig)
# 2 6월 달력
fig=plt.figure(figsize=(W,6.2),dpi=DPI)
head(fig,'2027년 6월은 셋째 금요일이 쉬는 날','그래서 만기일이 하루 앞인 17일 목요일로 온다')
import calendar
for j,d in enumerate('일월화수목금토'): fig.text(.115+j*.128,.735,d,ha='center',va='center',fontsize=15,color=SUB)
for r,wk in enumerate(calendar.Calendar(6).monthdayscalendar(2027,6)):
    for j,d in enumerate(wk):
        if not d: continue
        x=.115+j*.128; y=.645-r*.125
        if d==17: rbox(fig,x-.06,y-.055,.12,.11,RED)
        if d==18: rbox(fig,x-.06,y-.055,.12,.11,'#d1d6db')
        big=d in(17,18)
        fig.text(x,y+(.018 if big else 0),str(d),ha='center',va='center',fontsize=18,fontweight='bold' if big else 'normal',color='white' if d==17 else INK if d==18 else GRAY if j not in(0,6) else '#b0b8c1')
        if big: fig.text(x,y-.03,'만기일' if d==17 else '휴장',ha='center',va='center',fontsize=11.5,fontweight='bold',color='white' if d==17 else INK)
src(fig,'6월 19일 준틴스가 토요일이라 18일 금요일에 대신 쉰다 (Cboe 휴장 일정)')
fig.savefig('june.png',facecolor='white'); plt.close(fig)
# 3 거래량
v=[int(x) for x in open('vol2026.txt').read().split(',')]; assert len(v)==248
q=[53,115,178,242]; ms=[0,20,39,61,82,102,123,145,166,187,209,229]
fig=plt.figure(figsize=(W,6.0),dpi=DPI); ax=fig.add_axes([0.09,0.14,0.86,0.60]); base(ax)
ax.bar(range(248),v,color=[RED if i in q else '#c9cfd6' for i in range(248)],width=[2.6 if i in q else .9 for i in range(248)],zorder=2)
for i,n in zip(q,['3/20','6/18','9/18','12/18']): ax.text(i-(5 if i==242 else 0),v[i]+1.5,n,ha='center',fontsize=15,fontweight='bold',color=RED)
ax.set_xticks([ms[k] for k in (0,2,5,8,11)]); ax.set_xticklabels(['1월','3월','6월','9월','12월']); ax.set_yticks([0,25,50,75,100]); ax.set_yticklabels(['0','25억','50억','75억','100억']); ax.set_ylim(0,112); ax.set_xlim(-2,250)
head(fig,'올해 만기일 네 번, 거래량이 껑충 뛰었다','2026년 S&P 500 하루 거래량 (단위: 주, 빨간색이 만기일)'); src(fig,'야후 파이낸스, 12월 28일까지')
fig.savefig('volume.png',facecolor='white'); plt.close(fig)
# 4 다음 주
fig=plt.figure(figsize=(W,6.2),dpi=DPI); ax=fig.add_axes([0.06,0.15,0.88,0.59])
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=14,length=0)
p=[14/40*100,12/40*100,16/40*100,16/28*100]; c=[BLUE]*3+[RED]
ax.bar(range(4),p,color=c,width=.62)
for i,(x,l) in enumerate(zip(p,['40번 중 14번','40번 중 12번','40번 중 16번','28번 중 16번'])):
    ax.text(i,x+3.6 if i<3 else x+5.2,f'{x:.0f}%',ha='center',fontsize=22,fontweight='bold',color=c[i]); ax.text(i,2,l,ha='center',fontsize=12,color='white',fontweight='bold')
ax.axhline(58,color=INK,lw=1.6,ls='--'); ax.text(-.4,59.5,'다른 날은 58%',fontsize=14,color=INK,fontweight='bold')
ax.set_xticks(range(4)); ax.set_xticklabels(['1990년대','2000년대','2010년대','2020년대']); ax.set_ylim(0,72); ax.set_xlim(-.45,3.45)
head(fig,'만기일 다음 주 약세, 2020년대엔 사라졌다','만기일부터 5거래일 뒤 S&P 500이 올라 있던 비율'); src(fig,'야후 파이낸스 일별 종가로 계산 (1990년 3월~2026년 12월, 148번)')
fig.savefig('next-week.png',facecolor='white'); plt.close(fig)
