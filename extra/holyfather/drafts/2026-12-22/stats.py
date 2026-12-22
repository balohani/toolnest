import statistics as st
R=[["90",-0.56,0.91,35,22.7],["91",0.63,0.61,87,16.6],["92",0.17,0.43,44,11.5],["96",0.55,0.52,37,19.5],["97",-0.68,1.03,46,29.9],["98",-0.18,1.06,33,20.2],["01",-0.02,0.88,33,22.5],["02",-0.55,1.44,30,26.2],["03",-0.18,0.57,38,16.5],["07",0.81,0.96,35,18.5],["08",0.58,3.53,24,45],["09",0.53,0.82,27,19.7],["12",-0.24,0.58,36,17.8],["13",0.29,0.53,40,13],["14",-0.01,0.66,37,14.8],["15",-0.16,0.77,36,15.6],["18",-2.71,1.02,64,30.1],["19",-0.02,0.47,36,12.6],["20",0.35,0.82,41,23.3],["24",1.1,0.55,43,16.8],["25",0.32,0.62,34,14]]
print(len(R),'up',sum(r[1]>0 for r in R))
print('median abs',st.median(abs(r[1]) for r in R),'median normal',st.median(r[2] for r in R))
print('ratio abs/normal median',st.median(abs(r[1])/r[2] for r in R))
print('vol median',st.median(r[3] for r in R))
print('under 0.6 abs', sum(abs(r[1])<0.6 for r in R))
for thr in (20,22,25):
  hi=[r for r in R if r[4]>=thr]; lo=[r for r in R if r[4]<thr]
  print(thr,'hi',len(hi),[ (r[0],r[1]) for r in hi],'medabs',st.median(abs(r[1]) for r in hi),'lo',len(lo),'medabs',st.median(abs(r[1]) for r in lo),'max lo',max(abs(r[1]) for r in lo), 'over1 lo',sum(abs(r[1])>=1 for r in lo))
lo=[r for r in R if r[4]<20]; print('vix<20 up',sum(r[1]>0 for r in lo),len(lo))
