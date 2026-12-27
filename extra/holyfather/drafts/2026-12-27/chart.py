import re
s=open('../2026-12-26/chart4.py').read(); exec(s[:s.index("raw=open")])
Q=[float(x) for x in re.search(r'^QQQ (.*)$',open('data.txt').read(),re.M).group(1).split(',')]
# 1 시간표
fig=plt.figure(figsize=(W,7.2),dpi=DPI)
head(fig,'미국주식 시간표, 이제 오전 11시부터 열린다','한국시간 · 괄호 안은 서머타임 때')
rows=[('낮 거래','새로 생김','오전 11시 ~ 오후 6시','(오전 10시 ~ 오후 5시)','#e8f3ff',BLUE),('프리마켓','','오후 6시 ~ 밤 11시 30분','(오후 5시 ~ 밤 10시 30분)',LIGHT,INK),('정규장','본장','밤 11시 30분 ~ 새벽 6시','(밤 10시 30분 ~ 새벽 5시)','#fff0f1',RED),('애프터마켓','','오전 6시 ~ 오전 10시','(오전 5시 ~ 오전 9시)',LIGHT,INK)]
for i,(a,t,b,c,bg,col) in enumerate(rows):
    y=0.69-i*0.165; rbox(fig,0.05,y-0.06,0.90,0.145,bg)
    fig.text(0.09,y+(0.032 if t else 0.012),a,fontsize=20,fontweight='bold',color=col,va='center')
    if t: fig.text(0.09,y-0.022,t,fontsize=13,color=col,va='center')
    fig.text(0.91,y+0.032,b,fontsize=17.5,fontweight='bold',color=INK,ha='right',va='center')
    fig.text(0.91,y-0.022,c,fontsize=13,color=GRAY,ha='right',va='center')
fig.text(0.06,0.075,'오전 10시~11시(서머타임 9시~10시)는 거래소가 쉽니다',fontsize=14,color=INK)
src(fig,'자료: 나스닥·NYSE 아르카 안내. 증권사마다 주문 시간은 조금씩 다름')
fig.savefig('timetable.png',facecolor='white'); plt.close(fig)
# 2 요일
fig=plt.figure(figsize=(W,6.6),dpi=DPI); ax=fig.add_axes([0.10,0.13,0.84,0.62])
head(fig,'월요일 오전 11시에 열고 토요일 오전 10시에 닫는다','색칠한 시간이 거래소가 열려 있는 때 (한국시간, 겨울)')
days='월화수목금토일'
for i,d in enumerate(days):
    y=6-i; ax.barh(y,24,color='#f2f4f6',height=.62)
    def b(s,e,c): ax.barh(y,e-s,left=s,color=c,height=.62)
    if 1<=i<=5: b(0,6,RED); b(6,10,'#a9cdfb')
    if i<=4: b(11,23.5,'#a9cdfb'); b(23.5,24,RED)
    ax.text(-0.7,y,d,ha='right',va='center',fontsize=16,fontweight='bold',color=INK if i<5 else SUB)
    if i==6: ax.text(12,y,'쉬는 날',ha='center',va='center',fontsize=14,color=SUB)
    if i==5: ax.text(17,y,'오전 10시에 끝',ha='center',va='center',fontsize=14,color=SUB)
    if i==0: ax.text(5.5,y,'11시에 시작',ha='center',va='center',fontsize=14,color=SUB)
ax.set_xlim(-1.5,24); ax.set_ylim(-0.6,7.3); ax.axis('off')
for h in (0,6,12,18,24): ax.text(h,6.75,f'{h}시',ha='center' if h<24 else 'right',fontsize=12.5,color=SUB)
rbox(fig,0.10,0.085,0.03,0.022,RED); fig.text(0.145,0.096,'정규장',fontsize=13.5,color=INK,va='center')
rbox(fig,0.28,0.085,0.03,0.022,'#a9cdfb'); fig.text(0.325,0.096,'낮 거래·프리마켓·애프터마켓',fontsize=13.5,color=INK,va='center')
src(fig,'미국 휴장일에는 열리지 않음. 서머타임 때는 모두 한 시간 빨라짐')
fig.savefig('week.png',facecolor='white'); plt.close(fig)
# 3 비중
v=[8.15,20.4,886,25.3]; p=[x/sum(v)*100 for x in v]; print([round(x,2) for x in p])
fig=plt.figure(figsize=(W,5.8),dpi=DPI); ax=fig.add_axes([0.25,0.12,0.66,0.62]); ax.axis('off')
head(fig,'거래의 94%는 여전히 정규장에서 이뤄졌다','23시간 거래 첫 주, 미국 주식 하루 거래대금 가운데 비중')
for i,(n,x,c) in enumerate(zip(['낮 거래','프리마켓','정규장','애프터마켓'],p,[BLUE,'#c9cfd6',RED,'#c9cfd6'])):
    y=3-i; ax.barh(y,x,color=c,height=.6); ax.text(-2,y,n,ha='right',va='center',fontsize=16,fontweight='bold' if i in(0,2) else 'normal',color=INK)
    if x>50: ax.text(x-2,y,f'{x:.0f}%',ha='right',va='center',fontsize=22,fontweight='bold',color='white')
    else: ax.text(x+1.5,y,f'{x:.1f}%',va='center',fontsize=18,fontweight='bold',color=c if i==0 else INK)
ax.set_xlim(0,100); ax.set_ylim(-.5,3.5)
src(fig,'시세 업체 Massive의 12월 7~11일 주 집계로 계산. 낮 거래는 오전 10시~오후 6시')
fig.savefig('share.png',facecolor='white'); plt.close(fig)
# 4 QQQ 30분
fig=plt.figure(figsize=(W,6.4),dpi=DPI); ax=fig.add_axes([0.06,0.13,0.88,0.60])
for s_ in ['top','right','left']: ax.spines[s_].set_visible(False)
ax.spines['bottom'].set_color('#d1d6db'); ax.set_yticks([]); ax.tick_params(colors=GRAY,labelsize=13,length=0)
ax.bar(range(13),Q,color=[RED]*2+['#c9cfd6']*10+[BLUE],width=.78)
for i in (0,1,12): ax.text(i,Q[i]+.4,f'{Q[i]:.0f}%',ha='center',fontsize=15,fontweight='bold',color=RED if i<2 else BLUE)
ax.text(1.75,17.6,f'첫 1시간에 {Q[0]+Q[1]:.0f}%',fontsize=17,fontweight='bold',color=RED)
ax.text(6.5,8.2,'새벽 1시~5시 반은 한산',fontsize=14,color=GRAY,ha='center')
ax.text(12.45,16.4,'끝나기 전 30분',fontsize=14,color=BLUE,ha='right',fontweight='bold')
ax.set_xticks([-.5,2.5,5.5,8.5,12.5]); ax.set_xticklabels(['밤 11:30','새벽 1시','2:30','4시','6시']); ax.set_ylim(0,22); ax.set_xlim(-.9,12.9)
head(fig,'정규장도 열리고 첫 1시간에 가장 붐볐다','나스닥100 ETF인 QQQ의 정규장 거래량, 30분마다 나눠 본 비중')
src(fig,'야후 파이낸스 30분 자료로 계산, 2026년 10월 1일~12월 23일 57일 평균. 겨울 시간으로 표시')
fig.savefig('hours.png',facecolor='white'); plt.close(fig)
