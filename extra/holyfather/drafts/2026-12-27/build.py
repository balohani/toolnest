import re
P='<div style="font-size:17px;line-height:1.8;color:#333d4b;margin:0 0 22px">%s</div>'
H='<h2 style="font-size:22px;line-height:1.4;font-weight:700;color:#191f28;margin:56px 0 22px;padding-left:14px;border-left:4px solid #3182f6">%s</h2>'
C='<div style="font-size:14px;color:#6b7684;text-align:center;margin:8px 0 56px">%s</div>'
A=lambda u,t:f'<a style="color:#1b64da" href="{u}">{t}</a>'
b=lambda t:f'<b style="color:#191f28">{t}</b>'
o=[]; n=[1]
def p(*t): o.extend(P%x for x in t)
def img(c=None):
    o.append('<p data-ke-size="size16">&nbsp;</p>\n<p data-ke-size="size16">{{IMG%d}}</p>'%n[0]); n[0]+=1
    if c: o.append(C%c+'\n')
img()
o.append('\n<div style="text-align:center;font-size:22px;line-height:1.5;font-weight:700;color:#191f28;margin:44px 0 36px">미국주식 23시간 거래<br>한국시간으로 쉽게 정리</div>')
p('12월 7일부터 미국 거래소가 한국시간 낮에도 문을 열고 있습니다.','그럼 이제 밤늦게까지 안 기다려도 될까요? 낮에도 살 수는 있지만, 아직은 거래가 거의 밤에 몰려 있습니다. 바뀐 시간표부터 보겠습니다.')
o.append('\n'+H%'미국주식 거래시간, 한국시간으로')
p(b('오전 11시에 열어서 다음 날 오전 10시에 닫습니다. 하루 23시간이죠.'),'이번에 새로 생긴 시간은 오전 11시부터 오후 6시까지입니다. 흔히 본장이라고 하는 정규장은 그대로 밤 11시 30분부터 새벽 6시까지고, 그 앞뒤로 프리마켓과 애프터마켓이 열립니다.','2027년 3월 15일부터는 서머타임이라 한 시간씩 당겨집니다. 낮 거래는 오전 10시, 정규장은 밤 10시 30분에 시작합니다.')
img('시간대별 한국시간')
o.append(H%'월요일 몇 시부터, 토요일 몇 시까지?')
p(b('월요일 오전 11시에 시작해서 토요일 오전 10시에 끝납니다.'),'금요일 밤에 열린 정규장이 토요일 새벽 6시에 끝나고, 그 뒤 네 시간을 더 거래하는 거죠. 토요일 오전 10시부터 월요일 오전까지는 쉽니다.','다만 증권사 앱은 시간이 조금 다를 수 있습니다. 토스증권과 삼성증권은 오전 10시부터 살 수 있는데, 거래소가 쉬는 10시~11시에는 대체거래소라는 다른 시장에서 거래합니다. 쓰는 증권사의 공지를 한 번 확인해 보세요.')
img('요일별 거래 시간')
o.append(H%'낮에 사도 괜찮을까?')
p(b('살 수는 있지만, 낮에는 거래하는 사람이 아주 적습니다.'),'첫 주에 낮에 거래된 금액은 하루 전체의 0.9%뿐이었습니다. 94%는 정규장에서 거래됐죠.','거래하는 사람이 적으면 사겠다는 값과 팔겠다는 값이 많이 벌어집니다. 예를 들어 100달러에 사겠다는 사람과 102달러에 팔겠다는 사람만 있으면, 지금 바로 사려면 102달러를 내야 합니다.','실제로 첫 주에 AMD는 낮에 이 차이가 정규장 때보다 8배쯤 컸습니다.','낮에 주문한다면 원하는 가격을 직접 적는 지정가로 넣는 편이 안전합니다.')
img('시간대별 거래대금 비중')
o.append(H%'정규장에서는 언제 거래가 많을까?')
p(b('문을 열고 첫 1시간에 가장 많습니다.'),'나스닥100 ETF인 QQQ의 최근 57일치를 계산해 보니, 정규장 거래량의 29%가 첫 1시간에 몰렸습니다. 지금은 밤 11시 30분부터 12시 30분까지죠.','엔비디아와 테슬라는 더 몰려서 3분의 1이 넘었습니다.','대신 이때는 가격도 가장 크게 움직입니다. 거래가 많은 시간이라고 꼭 싸게 살 수 있는 건 아닙니다.')
img('QQQ 거래량을 30분마다 나눠 계산')
o.append(H%'한 줄 정리')
p(b('낮에도 살 수 있게 됐지만, 거래는 아직 거의 다 밤 정규장에서 이뤄집니다.')+' 급하지 않다면 낮 가격은 참고만 하고, 밤에 정규장 가격과 비교해 보고 정해도 됩니다.','함께 보면 좋은 글: '+A('https://holyfather.tistory.com/28','미국증시 휴장일 2027년 열흘 정리'))
o.append('<div style="font-size:14px;line-height:1.8;color:#6b7684;border-top:1px solid #e5e8eb;margin-top:48px;padding-top:20px">시간대별 비중은 시세 업체 Massive가 집계한 첫 주(12월 7~11일) 하루 평균 거래대금으로 계산했고, 낮 거래는 오전 10시~오후 6시 기준입니다. QQQ·엔비디아·테슬라는 야후 파이낸스 30분 자료(2026.10.1~12.23, 57거래일)로 날마다 비중을 구해 평균 냈습니다. 투자 권유가 아닙니다.<br>참고: '+' · '.join([A('https://www.nasdaq.com/market-activity/stock-market-holiday-schedule','나스닥 거래시간'),A('https://massive.com/blog/inside-the-first-week-of-23-5-overnight-trading','Massive 첫 주 집계'),A('https://corp.tossinvest.com/ko/post?category=52&amp;id=26488&amp;type=notice','토스증권 공지')])+'</div>')
h='\n'.join(o); open('post.html','w').write(h)
t=re.sub(r'\{\{.*?\}\}|&nbsp;','',re.sub('<[^>]+>','\n',h)); t=re.sub(r'\n\s*\n+','\n',t).strip(); open('plain.txt','w').write(t)
body=t.split('시간대별 비중은')[0]; print(len(body),len(re.sub(r'\s','',body)))
