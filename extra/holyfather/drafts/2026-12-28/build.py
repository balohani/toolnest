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
o.append('\n<div style="text-align:center;font-size:22px;line-height:1.5;font-weight:700;color:#191f28;margin:44px 0 36px">SCHD 1억 배당금<br>실제로 얼마 받을까?</div>')
p('배당금으로 용돈이라도 벌어 볼까 하면 꼭 나오는 이름이 SCHD죠. 미국에서 배당을 꾸준히 주는 회사 100곳 정도를 모아 놓은 ETF입니다.','여기에 1억 원을 넣으면 얼마를 받는지, 10년 전에 넣어 둔 사람은 지금 얼마를 받고 있는지 계산해 봤습니다.')
o.append('\n'+H%'SCHD 1억 배당금, 지금 넣으면 얼마?')
p(b('세금을 빼고 1년에 258만 원, 한 달 평균 21만 원 정도입니다.'),'지금 1억 원이면 SCHD를 2,149주 살 수 있습니다. 최근 1년 배당금으로 따지면 303만 원이고, 여기서 미국 세금 15%를 떼면 258만 원이 남죠.','한국에서 더 떼는 세금은 보통 없습니다. 다만 이자와 배당을 합쳐 1년에 2,000만 원이 넘으면 세금을 따로 신고해야 하는데, 1억 원어치 배당금만으로는 한참 못 미칩니다.')
img('1억 원을 넣었을 때 배당금')
o.append(H%'배당금은 언제 들어올까?')
p(b('매달이 아니라 석 달에 한 번, 3월·6월·9월·12월에 나옵니다.'),'그래서 통장에는 한 번에 60만 원대가 들어옵니다. 매달 21만 원씩 받는 것과는 다르죠.','금액도 매번 조금씩 다르고, 환율이 내리면 원화로 받는 돈도 줄어듭니다.')
img('2026년에 나온 배당금 네 번')
o.append(H%'10년 전에 1억을 넣었다면?')
p(b('10년 전에 산 사람은 2026년에 세금을 빼고 729만 원, 한 달 평균 61만 원을 받았습니다.'),'그때는 값이 싸서 같은 1억 원으로 지금의 2.7배쯤 되는 주식을 살 수 있었습니다.','첫해인 2017년에 받은 돈은 244만 원이었습니다. 한 주당 배당금이 2.4배로 늘고 환율까지 올라서 원화로는 3배가 됐죠.','넣어 둔 1억 원은 2억 6,600만 원이 됐습니다. 다만 같은 날 S&amp;P 500 ETF인 SPY를 샀다면 3억 6,700만 원입니다. 그동안 받은 배당금까지 더해도 SPY를 산 쪽이 더 벌었습니다.')
img('10년 전에 산 1억 원어치의 배당금')
o.append(H%'앞으로도 배당금이 계속 늘까?')
p(b('지난 10년 동안 줄어든 해는 없었지만, 요즘은 느는 속도가 많이 느려졌습니다.'),'한 주당 배당금은 2019년에 20% 늘었는데, 2026년에는 0.8%밖에 안 늘었습니다.','매년 10% 넘게 늘 거라고 보고 10년 뒤 배당금을 계산한 글도 있습니다. 요즘처럼 늘면 그만큼 받기는 어렵습니다.')
img('한 주당 배당금이 늘어난 비율')
o.append(H%'한 줄 정리')
p(b('SCHD에 1억 원을 넣으면 지금은 한 달 평균 21만 원입니다.')+' 10년 전에 산 사람은 61만 원을 받고 있지만, 지금 사도 10년 뒤에 그만큼 받을지는 알 수 없습니다.','함께 보면 좋은 글: '+A('https://holyfather.tistory.com/31','QQQ QQQM 차이, 6년 실제 수익률 0.8%p였다'))
o.append('<div style="font-size:14px;line-height:1.8;color:#6b7684;border-top:1px solid #e5e8eb;margin-top:48px;padding-top:20px">지금 배당금은 2026년 12월 24일 종가(34.82달러), 최근 1년 배당금(한 주 1.056달러), 환율 1,336원으로 구했습니다. 10년 전 계산은 2016년 12월 30일 종가에 1억 원어치를 사서 배당금을 다시 투자하지 않은 경우입니다. 해마다 받은 돈은 배당 기준일 무렵 환율을 적용하고 세금 15%를 뺐습니다. 주식을 팔 때 내는 세금과 수수료는 넣지 않았습니다. 투자 권유가 아닙니다.<br>참고: '+' · '.join([A('https://www.schwabassetmanagement.com/products/schd','슈왑 SCHD 안내'),A('https://stockanalysis.com/etf/schd/dividend/','SCHD 배당 기록'),A('https://www.pwc.com/kr/ko/insights/issue-brief/samilpwc_one-point-tax-11.pdf','삼일PwC 세금 안내')])+'</div>')
h='\n'.join(o); open('post.html','w').write(h)
t=re.sub(r'\{\{.*?\}\}|&nbsp;','',re.sub('<[^>]+>','\n',h)); t=re.sub(r'\n\s*\n+','\n',t).strip(); open('plain.txt','w').write(t)
body=t.split('지금 배당금은 2026')[0]; print(len(body),len(re.sub(r'\s','',body)))
