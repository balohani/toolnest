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
o.append('\n<div style="text-align:center;font-size:22px;line-height:1.5;font-weight:700;color:#191f28;margin:44px 0 36px">환율우대 50%와 95%<br>얼마나 차이 날까?</div>')
p('미국주식을 사려고 환전하다 보면 낮에는 95% 우대, 밤에는 50% 우대라고 나오는 증권사가 있죠.','그럼 밤에 그냥 바꿔도 되는지, 아침까지 기다리는 게 나은지 지난 1년 환율로 계산해 봤습니다. 급하지 않으면 아침에 바꾸는 게 나았습니다.')
o.append('\n'+H%'환율우대 50% 95% 뜻')
p(b('환율우대는 환전 수수료를 그만큼 깎아 준다는 뜻입니다.')+' 환율 자체를 95% 깎아 준다는 말은 아닙니다.','증권사의 기본 환전 수수료는 보통 1% 안팎입니다. 1%라면 100만 원을 바꿀 때 1만 원이죠. 50% 우대면 5,000원, 95% 우대면 500원만 냅니다.','100만 원을 바꾸면 4,500원, 1,000만 원을 바꾸면 4만 5,000원 차이가 납니다.')
img('100만 원을 환전할 때 내는 수수료')
o.append(H%'토스증권 환율우대 95% 시간은?')
p(b('토스증권은 평일 오전 9시부터 오후 3시 30분까지 95%이고, 나머지 시간은 50%입니다.'),'카카오페이증권은 평일 오전 9시부터 오후 4시까지 95%입니다. 두 곳 다 공휴일에는 95% 우대를 받지 못합니다.','토스증권은 3시 30분 직전에 바꾸면 50%로 처리될 수도 있다고 합니다. 몇 분 일찍 바꾸세요.')
img('95% 우대를 받을 수 있는 시간')
o.append(H%'밤에 환전할까, 아침까지 기다릴까?')
p('기다리는 사이에 환율이 오르면 더 손해일 것 같기도 하죠.',b('그런데 지난 1년 중 238일을 따져 보니, 210일은 아침에 바꾸는 게 더 쌌습니다.'),'밤 12시에 50% 우대로 바꾼 것과 아침 10시까지 기다려 95% 우대로 바꾼 것을 비교했습니다. 금요일 밤이면 월요일 아침까지 기다린 걸로 계산했습니다.','밤사이 환율이 오르내린 것까지 넣으면 100만 원에 평균 4,300원 정도 아꼈습니다. 나머지 28일은 밤에 바꾸는 게 나았고, 그중 하루는 기다렸다가 1만 원 넘게 손해였습니다.')
img('지난 1년, 밤과 아침 환전 비교')
o.append(H%'주식모으기는 몇 % 우대일까?')
p(b('토스증권 주식모으기는 계좌에 달러가 없으면 밤에 자동으로 환전되고, 이때는 50% 우대입니다.'),'매달 100만 원씩 모으면 1년 수수료가 6만 원입니다. 낮에 미리 달러로 바꿔 두면 6,000원으로 줄어들죠.')
img('매달 100만 원씩 모을 때 1년 환전 수수료')
o.append(H%'한 줄 정리')
p(b('미국주식을 살 돈은 낮에 미리 달러로 바꿔 두는 게 낫습니다.')+' 우대율과 시간은 증권사마다 다르고 바뀔 수도 있으니, 환전하기 전에 앱에서 한 번 확인하세요.','함께 보면 좋은 글: '+A('https://holyfather.tistory.com/33','미국주식 23시간 거래 한국시간, 낮에 열려도 거래 94%는 밤'))
o.append('<div style="font-size:14px;line-height:1.8;color:#6b7684;border-top:1px solid #e5e8eb;margin-top:48px;padding-top:20px">밤과 아침 비교는 야후 파이낸스의 시간별 원/달러 환율(2025년 12월 30일~2026년 12월 29일)에 기본 수수료 1%를 적용해 계산했습니다. 실제 증권사 환율과는 조금 다를 수 있습니다. 우대 시간은 2026년 12월 30일에 확인했습니다. 투자 권유가 아닙니다.<br>참고: '+' · '.join([A('https://support.toss.im/faq/3549','토스증권 환전 수수료 안내'),A('https://www.kakaopaysec.com/guide/feeGuide/dynamicPage.do','카카오페이증권 수수료 안내')])+'</div>')
h='\n'.join(o); open('post.html','w').write(h)
t=re.sub(r'\{\{.*?\}\}|&nbsp;','',re.sub('<[^>]+>','\n',h)); t=re.sub(r'\n\s*\n+','\n',t).strip(); open('plain.txt','w').write(t)
body=t.split('밤과 아침 비교는 야후')[0]; print(len(body),len(re.sub(r'\s','',body)))
