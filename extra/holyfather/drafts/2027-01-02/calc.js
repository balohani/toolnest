// 크롬의 query1.finance.yahoo.com 탭에서 실행. A = [{t:날짜(ms, UTC 0시), c:수정종가}]
function weekly(A, from, to){            // from: 첫 월요일(ms), to: 마지막 날(ms)
  const end=A.at(-1).c, day=864e5, out=[];
  for(let w=0;w<5;w++){ let sh=0,n=0;
    for(let t=from;t+4*day<=to;t+=7*day){ const x=A.find(y=>y.t>=t+w*day); if(x){sh+=1/x.c;n++} }
    out.push((sh*end/n-1)*100); }
  return out; }
