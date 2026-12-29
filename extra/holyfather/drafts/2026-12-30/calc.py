# 한국시간 자정 환율(+0.5%, 우대 50%)과 다음 영업일 오전 10시 환율(+0.05%, 우대 95%)로 같은 달러를 살 때 비교
R=[x.split() for l in open('rates.txt') for x in l.strip().split(',')]
R=[(d,float(a),float(b)) for d,a,b in R]
g=[((a*1.005)-(b*1.0005))/(a*1.005)*1e6 for d,a,b in R]  # 100만 원어치당 아침이 싼 금액
if __name__=='__main__':
    n=len(g); w=sum(x>0 for x in g); print(n,w,w/n,sum(g)/n,sorted(g)[n//2],min(g),max(g),len(set(d for d,_,_ in R)))
    print('아침이 유리 평균',sum(x for x in g if x>0)/w,'불리 평균',sum(x for x in g if x<=0)/(n-w))
    print('불리한 날',sorted([(round(x),r) for x,r in zip(g,R) if x<=0])[:6])
    alt=[(a*1.005-b*1.005)>0 for d,a,b in R]; print('우대 같다면',sum(alt))
