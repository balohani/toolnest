import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
import glob
for f in glob.glob('/usr/share/fonts/opentype/noto/NotoSansCJK-*.ttc'): fm.fontManager.addfont(f)
plt.rcParams['font.family']='Noto Sans CJK KR'; plt.rcParams['axes.unicode_minus']=False
INK='#191f28'; SUB='#8b95a1'; GRID='#eef0f3'; RED='#f04452'; BLUE='#3182f6'; GRAY='#4e5968'
def base(ax):
    for s in ['top','right','left']: ax.spines[s].set_visible(False)
    ax.spines['bottom'].set_color('#d1d6db'); ax.tick_params(colors=SUB,labelsize=11,length=0)
    ax.grid(axis='y',color=GRID,lw=1); ax.set_axisbelow(True)
def title(fig,t,s):
    fig.text(0.06,0.94,t,fontsize=17,fontweight='bold',color=INK,va='top')
    fig.text(0.06,0.865,s,fontsize=11.5,color=SUB,va='top')
def src(fig,t='자료: 야후 파이낸스 일별 종가로 직접 작성'):
    fig.text(0.06,0.03,t,fontsize=9.5,color='#b0b8c1')
def lab(d): return f"{int(d[:2])}/{int(d[2:])}"

# 1 WTI
V=[90.22,91.01,91.3,91.48,93.03,96.05,102.48,100.05,101.39,105.83,102.43,101.91,100.3,95.78,94.59,92.16,94.61,92.41,92.6,89.38,90.42,92.87,91.11,89.43,89.44,88.28,91.49,91.85,93.74,94.14,95.09,97.97,101.41,103.66,101.79,97.15,99.47,103.27,101.76,99.9,102.78,102,104.12,96.46,96.09,88.12,90.52,90.83,86.85,86.04,86.53,88.74,88.56,85.72,86.01,83.26,83.21,83.98,80.17,82.05,83.68,83.08,82.4,86.41,86.99]
D="0901,0902,0903,0904,0908,0909,0910,0911,0914,0915,0916,0917,0918,0921,0922,0923,0924,0925,0928,0929,0930,1001,1002,1005,1006,1007,1008,1009,1012,1013,1014,1015,1016,1019,1020,1021,1022,1023,1026,1027,1028,1029,1030,1102,1103,1104,1105,1106,1109,1110,1111,1112,1113,1116,1117,1118,1119,1120,1123,1124,1125,1127,1130,1201,1202".split(',')
fig=plt.figure(figsize=(9,5.4),dpi=150); ax=fig.add_axes([0.08,0.13,0.88,0.62]); base(ax)
x=range(len(V)); ax.plot(x,V,color=GRAY,lw=2.2); ax.fill_between(x,V,75,color=GRAY,alpha=.06)
i=D.index('1030'); ax.scatter([i],[V[i]],color=RED,s=40,zorder=3); ax.annotate('10/30  104.12달러\n(같은 날 브렌트 117.64달러)',(i,V[i]),xytext=(i-22,V[i]+1.5),fontsize=10.5,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
j=D.index('1130'); ax.scatter([j],[V[j]],color=BLUE,s=40,zorder=3); ax.annotate('11/30  82.40달러\n11월 한 달 −21%',(j,V[j]),xytext=(j-20,V[j]-6),fontsize=10.5,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
k=len(V)-1; ax.scatter([k],[V[k]],color=RED,s=55,zorder=4); ax.annotate('12/2  86.99달러\n유조선 피격에 반등',(k,V[k]),xytext=(k-14,V[k]+9),fontsize=10.5,color=RED,fontweight='bold',arrowprops=dict(arrowstyle='-',color=RED))
tk=[D.index(t) for t in ['0901','1001','1102','1201']]; ax.set_xticks(tk); ax.set_xticklabels([lab(D[t]) for t in tk]); ax.set_ylim(75,112); ax.set_xlim(-1,len(V)+1)
title(fig,'WTI 유가: 10월 말 104달러 → 11월 −21% → 12월 반등','미국 서부텍사스산원유 근월물, 배럴당 달러 (2026년 9월~12월 2일)'); src(fig)
fig.savefig('img/wti-2026q4.png',facecolor='white'); plt.close(fig)

# 2 US: XOM vs DAL vs S&P500
DU="0901,0902,0903,0904,0908,0909,0910,0911,0914,0915,0916,0917,0918,0921,0922,0923,0924,0925,0928,0929,0930,1001,1002,1005,1006,1007,1008,1009,1012,1013,1014,1015,1016,1019,1020,1021,1022,1023,1026,1027,1028,1029,1030,1102,1103,1104,1105,1106,1109,1110,1111,1112,1113,1116,1117,1118,1119,1120,1123,1124,1125,1127,1130,1201,1202".split(',')
XOM=[164.55,164.15,162.21,159.47,160.66,164.23,165.23,165.99,165.08,169.32,163.32,163.27,163.54,158.3,158.71,161.23,162.14,160.59,162.52,161.35,162.75,163.82,164.01,164,164.48,164.05,168.5,168.94,172.15,174.08,177.01,174.68,178.98,178.28,177.86,178.09,178.23,183.21,184.54,179.91,182.02,183.29,187.25,179.67,177.46,169.27,165.3,165.87,164.73,164.47,166.71,169.78,170.59,166.87,167.21,160.58,158.93,159.99,156.9,158.23,158.08,160.18,161.5,162.11,163.06]
DAL=[76.38,78.14,78.75,80.17,78.96,78.75,78.24,79.91,79.8,78.89,77.87,79.43,79.62,82.5,83.92,81.75,82.76,84.94,84.03,84.87,83.46,84.13,84.09,83.08,83.66,82.97,82.14,82.17,80.11,79.57,76.65,78.08,75.37,74.63,76.66,77.67,79.26,76.78,79.16,81.45,80.35,81.64,80.15,83.42,83.28,89.24,85.36,87.2,91.8,92.2,91.32,86.55,86.25,86.6,84.3,84.88,83.17,80.01,84.34,84.5,82.95,84.82,83.83,83.23,82.71]
SPX=[7631,7667,7748,7719,7674,7636,7592,7657,7620,7586,7552,7638,7651,7765,7765,7706,7704,7743,7684,7671,7652,7666,7723,7774,7819,7802,7765,7812,7807,7805,7719,7744,7659,7691,7713,7757,7663,7624,7677,7723,7744,7720,7580,7541,7569,7689,7354,7377,7550,7521,7619,7592,7562,7417,7341,7324,7176,6910,7237,7201,7183,7297,7345,7404,7401]
assert len(XOM)==len(DAL)==len(SPX)==len(DU)==65
ixu=lambda a:[v/a[0]*100 for v in a]
fig=plt.figure(figsize=(9,5.4),dpi=150); ax=fig.add_axes([0.08,0.13,0.78,0.62]); base(ax)
x=range(len(DU))
for arr,c,n,lw in [(ixu(SPX),'#b0b8c1','S&P 500',2),(ixu(XOM),'#ff8a3d','엑슨모빌',2.4),(ixu(DAL),BLUE,'델타항공',2.4)]:
    ax.plot(x,arr,color=c,lw=lw); ax.text(len(DU)-0.2,arr[-1],f' {n} {arr[-1]-100:+.0f}%',color=c if c!='#b0b8c1' else SUB,fontsize=11,fontweight='bold',va='center')
ax.axhline(100,color='#d1d6db',lw=1,ls='--')
i=DU.index('1030'); ax.annotate('10/30 유가 고점\n엑슨모빌도 고점',(i,ixu(XOM)[i]),xytext=(i-21,ixu(XOM)[i]+1),fontsize=10,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
j=DU.index('1110'); ax.annotate('11/10 델타 고점',(j,ixu(DAL)[j]),xytext=(j+2,ixu(DAL)[j]+3),fontsize=10,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
tk=[DU.index(t) for t in ['0901','1001','1102','1201']]; ax.set_xticks(tk); ax.set_xticklabels([lab(DU[t]) for t in tk]); ax.set_xlim(-1,len(DU)+1)
title(fig,'엑슨모빌은 유가를 따라갔고, 델타항공은 반대로 움직였다','9월 1일 종가를 100으로 놓은 상대 흐름 (2026년 9월 1일~12월 2일, 미국 시간)'); src(fig)
fig.savefig('img/us-xom-dal-spx.png',facecolor='white'); plt.close(fig)

# 3 2019 Abqaiq Brent
B=[60.95,61.54,62.59,62.38,60.81,60.38,60.22,69.02,64.55,63.6,64.4,64.28,64.77,63.1,62.39,62.74,61.91,60.78,58.89,57.69,57.71,58.37]
BD="0905,0906,0909,0910,0911,0912,0913,0916,0917,0918,0919,0920,0923,0924,0925,0926,0927,0930,1001,1002,1003,1004".split(',')
fig=plt.figure(figsize=(9,5.4),dpi=150); ax=fig.add_axes([0.08,0.13,0.88,0.62]); base(ax)
x=range(len(B)); ax.plot(x,B,color=GRAY,lw=2.2,marker='o',ms=3.5)
i=BD.index('0916'); ax.scatter([i],[B[i]],color=RED,s=60,zorder=3); ax.annotate('9/16  69.02달러\n하루 +14.6%',(i,B[i]),xytext=(i+1.5,B[i]-0.6),fontsize=11,color=RED,fontweight='bold')
j=BD.index('0930'); ax.annotate('2주 뒤 9/30  60.78달러\n공격 전 수준으로 복귀',(j,B[j]),xytext=(j-9,B[j]-2.6),fontsize=10.5,color=INK,arrowprops=dict(arrowstyle='-',color='#b0b8c1'))
ax.axvline(i-0.5,color='#d1d6db',ls='--',lw=1); ax.text(i-0.6,69.5,'9/14 사우디 아브카이크\n석유시설 드론 공격',ha='right',fontsize=10,color=SUB)
tk=[BD.index(t) for t in ['0905','0916','0930','1004']]; ax.set_xticks(tk); ax.set_xticklabels([lab(BD[t]) for t in tk]); ax.set_ylim(55,71.5)
title(fig,'2019년 사우디 석유시설 공격 때 브렌트유','브렌트유 근월물, 배럴당 달러 (2019년 9월 5일~10월 4일)'); src(fig)
fig.savefig('img/brent-2019-abqaiq.png',facecolor='white'); plt.close(fig)
print('ok')
