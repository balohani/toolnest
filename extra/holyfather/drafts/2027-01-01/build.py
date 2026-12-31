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
o.append('\n<div style="text-align:center;font-size:22px;line-height:1.5;font-weight:700;color:#191f28;margin:44px 0 36px">미국 구리 ETF<br>CPER와 COPX는 뭐가 다를까?</div>')
p('2026년 마지막 거래일에 미국 구리값이 하루 만에 10% 넘게 뛰었습니다. 미국이 수입 구리에 관세를 매기기로 했기 때문이죠.','미국 구리 ETF를 찾아보면 CPER와 COPX가 많이 나옵니다. 이름은 비슷해도 담은 것이 달라서 수익률도, 팔 때 떼는 세금도 다릅니다.')
o.append('\n'+H%'미국 구리 ETF 종류')
p(b('CPER는 구리값을 따라가고, COPX는 구리 캐는 회사들의 주식을 담습니다.'),'CPER는 미국 거래소의 구리 선물에 투자합니다. 선물은 나중에 사고팔 가격을 미리 정해 두는 거래입니다. 구리값이 오르면 CPER도 비슷하게 오르죠.','COPX는 캐나다, 호주, 영국 등에 상장된 광산 회사 41곳을 담았습니다. 그래서 구리값뿐 아니라 회사 실적에도 영향을 받습니다.')
img('CPER와 COPX 비교')
o.append(H%'구리 관세가 붙으면 뭐가 더 오를까?')
p(b('최근 두 번의 관세 발표 때는 CPER가 더 크게 움직였습니다.')+' 관세는 미국으로 들어오는 구리에 붙기 때문에 미국 구리값이 가장 크게 움직이고, CPER는 그 값을 따라갑니다.','2027년 1월 1일부터 정제 구리에 15% 관세가 붙습니다. 정제 구리는 전선이나 파이프를 만들기 전의 구리 덩어리입니다. 이 소식에 12월 31일 CPER는 10.1%, COPX는 7.3% 올랐습니다.','2025년 7월에는 반대였습니다. 정제 구리에도 관세가 붙을 거라는 기대로 미국 구리값이 미리 올라 있었는데, 막상 대상에서 빠지자 CPER가 하루에 19.3% 내렸습니다. COPX는 2.9% 내렸고요.')
img('관세 발표 직후 하루 등락률')
o.append(H%'구리 ETF 10년 수익률')
p(b('10년 동안 CPER는 119%, COPX는 280% 올랐습니다.')+' 2016년 말에 사서 2026년 말까지 들고 있었을 때입니다.','관세 발표 날에는 CPER가 더 움직였지만, 길게 보면 COPX가 더 출렁였습니다. 2018년 초부터 2020년 3월까지 COPX는 65%, CPER는 38% 빠졌죠.','같은 기간 S&amp;P 500 ETF인 SPY도 278% 올랐습니다. COPX를 산 사람은 더 크게 출렁이고도 결국 비슷하게 번 셈입니다.')
img('2016년 말에 샀다면')
o.append(H%'CPER 세금, 팔 때 10% 떼일까?')
p(b('지금은 면제 중이지만, 면제가 끊기면 판 금액의 10%를 떼입니다.')+' CPER는 미국 세법에서 PTP로 분류되는데, 외국인이 PTP를 팔면 원래 판 금액의 10%를 세금으로 뗍니다.','번 돈이 아니라 판 돈의 10%라서 손해를 봤어도 뗍니다. 900만 원어치를 팔면 90만 원이죠.','운용사가 면제 공지를 올리면 92일 동안은 떼지 않습니다. 마지막 공지가 2026년 10월 28일이라, 새 공지가 없으면 2027년 1월 말에 끝납니다.','2026년에는 석 달마다 새 공지가 올라왔습니다. 그래도 팔기 전에 증권사에서 면제 기간을 꼭 확인하세요.','증권사에 따라 PTP 종목은 새로 사지 못할 수도 있습니다. COPX는 증권사 PTP 목록에 없어서 이 10%를 걱정하지 않아도 됩니다.')
img('면제 기간이 아닐 때 CPER를 팔았다면')
o.append(H%'한 줄 정리')
p(b('구리값만 따라가려면 CPER, 구리 회사에 투자하려면 COPX입니다.')+' CPER는 팔 때 면제 기간을, COPX는 반토막 넘게 빠진 적이 있다는 점을 알고 고르세요.','함께 보면 좋은 글: '+A('https://holyfather.tistory.com/30','해외주식 양도소득세 절세, 7월에 산 S&amp;P 500은 원화로 15% 손실'))
o.append('<div style="font-size:14px;line-height:1.8;color:#6b7684;border-top:1px solid #e5e8eb;margin-top:48px;padding-top:20px">수익률은 야후 파이낸스의 배당 포함 종가(2016년 12월 30일~2026년 12월 31일)로 계산했고, 환율과 세금은 뺐습니다. PTP 목록은 유안타증권이 2026년 8월 31일에 올린 자료를 봤습니다. 투자 권유가 아닙니다.<br>참고: '+A('https://www.uscfinvestments.com/resources/cper','CPER 면제 공지(USCF)')+' · '+A('https://www.globalxetfs.com/funds/copx','COPX 안내(글로벌엑스)')+' · '+A('https://www.myasset.com/myasset/static/notice/260831_ptp.pdf','PTP 종목 목록(유안타증권)')+' · '+A('https://finance.yahoo.com/markets/commodities/article/copper-prices-jump-after-trump-imposes-new-tariff-163444170.html','구리 관세 기사(야후 파이낸스)')+'</div>')
h='\n'.join(o); open('post.html','w').write(h)
t=re.sub(r'\{\{.*?\}\}|&nbsp;','',re.sub('<[^>]+>','\n',h)).replace('&amp;','&'); t=re.sub(r'\n\s*\n+','\n',t).strip(); open('plain.txt','w').write(t)
body=t.split('수익률은 야후')[0]; print(len(body),len(re.sub(r'\s','',body)))
