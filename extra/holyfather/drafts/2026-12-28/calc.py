import collections
A=[x.split(':') for l in open('data.txt') if l[0]=='2' for x in l.split()]
usd=collections.OrderedDict();krw=collections.OrderedDict()
n=int(1e8/(14.5233*1205.29))
for d,a,f in A:
    y=d[:4];usd[y]=usd.get(y,0)+float(a);krw[y]=krw.get(y,0)+int(n)*float(a)*float(f)*.85
if __name__=='__main__':
    p=34.82*1336.3;m=int(1e8/p);t=usd['2026']
    print('현재 주당원',p,'주수',m,'수익률',t/34.82,'세전',m*t*1336.3,'세후',m*t*1336.3*.85,'월',m*t*1336.3*.85/12)
    print('분기별 세후',[round(m*a*1336.3*.85) for a in(.2569,.2525,.2665,.2798)])
    print('10년전 주수',n);pv=None
    for y in usd: print(y,round(usd[y],4),f'{(usd[y]/pv-1)*100:+.1f}%' if pv else '',round(krw[y]));pv=usd[y]
    print('합계',sum(krw.values()),'평가',n*p,n*p/1e8)
    s=1e8/(223.53*1205.29);print('SPY',s*740.23*1336.3/1e8,'달러 SCHD',34.82/14.5233,'SPY',740.23/223.53)
    print('2017 수익률',.419333/14.5233,'2026 환율 고정시',n*t*1200*.85)
    print('CAGR17-23',(usd['2023']/usd['2017'])**(1/6)-1,'23-26',(usd['2026']/usd['2023'])**(1/3)-1,'17-26',(usd['2026']/usd['2017'])**(1/9)-1)
    print('2천만 넘는 원금',2e7/(t/34.82))
