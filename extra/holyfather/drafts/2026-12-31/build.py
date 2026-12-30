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
o.append('\n<div style="text-align:center;font-size:22px;line-height:1.5;font-weight:700;color:#191f28;margin:44px 0 36px">TQQQ 장기투자<br>실제 결과는 어땠을까?</div>')
p('나스닥이 길게 보면 오른다니, 3배로 오르는 TQQQ를 오래 들고 있으면 더 좋을 것 같죠.','실제로 큰돈을 번 사람도 있지만, 2021년 11월에 산 1억 원은 1년 뒤 1,800만 원까지 줄었습니다. 왜 이렇게 다른지 직접 계산해 봤습니다.')
o.append('\n'+H%'TQQQ 뜻, 하루 움직임의 3배')
p(b('TQQQ는 나스닥100 지수가 하루에 1% 오르면 3% 오르고, 1% 내리면 3% 내리도록 만든 ETF입니다.')+' 1년에 10% 올랐다고 30%를 버는 건 아닙니다.','같은 지수를 1배로 따라가는 QQQ와 100만 원어치씩 샀다고 해 보죠. QQQ가 첫날 10% 빠지면 90만 원이고, 다음 날 11% 오르면 다시 100만 원입니다.','TQQQ는 첫날 30% 빠져서 70만 원이 됩니다. 다음 날 11%의 3배인 33%가 올라도 93만 원입니다.')
img('QQQ가 본전으로 돌아왔을 때 TQQQ')
o.append(H%'TQQQ는 주가가 오르내리면 손해일까?')
p('크게 오르내리는 날이 많으면 이런 손해가 쌓입니다. 올해가 그랬죠.',b('올해 QQQ는 9.6% 올랐는데 TQQQ는 0.8% 빠졌습니다.')+' 12월 30일까지의 결과입니다.','TQQQ는 6월 초에 66%까지 올랐지만, 그 뒤로 주가가 크게 오르내리면서 번 것을 다 잃었습니다.')
img('2026년 QQQ와 TQQQ 수익률')
o.append(H%'TQQQ 장기투자 결과')
p('일찍 산 사람은 많이 벌었습니다. TQQQ가 처음 나온 2010년 2월에 사서 지금까지 들고 있었다면 약 250배가 됐습니다. QQQ는 약 18배입니다. 큰 폭락 없이 꾸준히 오른 해에는 3배보다 더 벌기도 했습니다.',b('그런데 2021년 11월 고점에 1억 원을 넣었다면 1년 뒤 1,800만 원까지 줄었습니다.')+' 산 날부터 3년이 지나서야 본전이 됐죠.','5년이 지난 지금은 1억 2,300만 원입니다. 같은 날 QQQ를 샀다면 1억 7,100만 원입니다.')
img('2021년 11월에 1억 원씩 샀다면')
o.append(H%'TQQQ 장기투자 하면 안 되는 이유?')
p('이런 말이 나오는 건 2000년 닷컴버블 같은 폭락 때문입니다. TQQQ는 그 뒤에 나와서 아직 그런 폭락을 겪은 적이 없습니다.',b('그때 TQQQ가 있었다고 치고 가장 비쌀 때 1억 원을 넣었다면, 2009년에 남은 돈은 2만 원 정도입니다.'),'나스닥100은 그 뒤 회복해서 지금은 2000년 꼭대기의 6배 가까이 됩니다. 그런데 TQQQ에 넣은 1억 원은 26년이 지난 지금도 2,400만 원 정도입니다.')
img('2000년 꼭대기에 1억 원을 넣었다면')
o.append(H%'한 줄 정리')
p(b('TQQQ는 오래 들고 있다고 3배를 벌지는 않습니다. 언제 샀는지, 그사이 얼마나 출렁였는지에 따라 결과가 크게 달라집니다.'),'오래 가져갈 생각이라면 1억이 1,800만 원이 됐을 때도 버틸 수 있을지 먼저 생각해 보세요.','함께 보면 좋은 글: '+A('https://holyfather.tistory.com/31','QQQ QQQM 차이, 6년 실제 수익률 0.8%p였다'))
o.append('<div style="font-size:14px;line-height:1.8;color:#6b7684;border-top:1px solid #e5e8eb;margin-top:48px;padding-top:20px">QQQ와 TQQQ는 야후 파이낸스의 배당 포함 종가(2010년 2월 11일~2026년 12월 30일)로 계산했고, 환율과 세금은 뺐습니다. 닷컴버블 계산은 나스닥100이 하루 움직인 폭에 3을 곱하고 돈 빌리는 비용을 뺀 뒤, 2010년 이후 결과가 실제 TQQQ와 비슷하게 나오도록 맞춘 것입니다. 투자 권유가 아닙니다.<br>참고: '+A('https://www.proshares.com/our-etfs/leveraged-and-inverse/tqqq','프로셰어즈 TQQQ 안내')+'</div>')
h='\n'.join(o); open('post.html','w').write(h)
t=re.sub(r'\{\{.*?\}\}|&nbsp;','',re.sub('<[^>]+>','\n',h)); t=re.sub(r'\n\s*\n+','\n',t).strip(); open('plain.txt','w').write(t)
body=t.split('QQQ와 TQQQ는 야후')[0]; print(len(body),len(re.sub(r'\s','',body)))
