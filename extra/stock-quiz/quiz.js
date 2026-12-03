(function () {
  var Q = window.OKN_QUESTIONS, DAYS = window.OKN_DAYS, START = window.OKN_START, PX = window.OKN_PX || {};
  var root = document.getElementById('okn');
  if (!root || !Q) return;

  var RED = '#f04452', BLUE = '#3182f6', INK = '#191f28', SUB = '#8b95a1', LINE = '#f2f4f6';
  var css = '' +
    '#okn{--red:' + RED + ';--blue:' + BLUE + ';--ink:' + INK + ';--sub:' + SUB + ';--bg2:#f2f4f6;max-width:460px;margin:0 auto;font-family:Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:var(--ink);line-height:1.5;-webkit-text-size-adjust:100%;letter-spacing:-0.01em}' +
    '#okn *{box-sizing:border-box;margin:0;padding:0}' +
    '#okn button{font:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#okn .k-app{background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 2px 24px rgba(0,0,0,.06)}' +
    '#okn .k-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px 10px}' +
    '#okn .k-brand{font-size:15px;font-weight:700}' +
    '#okn .k-chip{font-size:13px;font-weight:600;color:var(--sub);background:var(--bg2);border-radius:99px;padding:5px 10px}' +
    '#okn .k-chip.hot{color:#ff6b00;background:#fff4e6}' +
    '#okn .k-prog{display:flex;gap:4px;padding:0 20px}' +
    '#okn .k-seg{flex:1;height:4px;border-radius:2px;background:var(--bg2);transition:background .3s}' +
    '#okn .k-seg.on{background:var(--ink)}#okn .k-seg.ok{background:#00c471}#okn .k-seg.ng{background:#d1d6db}' +
    '#okn .k-body{padding:22px 20px 0}' +
    '#okn .k-stock{display:flex;align-items:center;gap:12px}' +
    '#okn .k-ava{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;color:#fff;flex:none}' +
    '#okn .k-name{font-size:22px;font-weight:700;line-height:1.25}' +
    '#okn .k-when{font-size:14px;color:var(--sub)}' +
    '#okn .k-chart{position:relative;height:150px;margin:18px -4px 6px}' +
    '#okn .k-chart svg{width:100%;height:100%;display:block;overflow:visible}' +
    '#okn .k-axis{display:flex;justify-content:space-between;font-size:12px;color:#b0b8c1;margin-bottom:16px}' +
    '#okn .k-news{background:var(--bg2);border-radius:16px;padding:16px 18px}' +
    '#okn .k-news small{display:block;font-size:12px;font-weight:600;color:var(--sub);margin-bottom:6px}' +
    '#okn .k-news p{font-size:16px;font-weight:500;line-height:1.6}' +
    '#okn .k-ask{font-size:15px;color:var(--sub);text-align:center;margin:22px 0 12px}' +
    '#okn .k-ask b{color:var(--ink)}' +
    '#okn .k-act{position:sticky;bottom:0;background:linear-gradient(rgba(255,255,255,0),#fff 22%);padding:14px 20px 20px;display:flex;gap:8px}' +
    '#okn .k-b{flex:1;height:58px;border-radius:16px;font-size:17px;font-weight:700;color:#fff;transition:transform .12s,filter .12s}' +
    '#okn .k-b:active{transform:scale(.96);filter:brightness(.92)}' +
    '#okn .k-up{background:var(--red)}#okn .k-dn{background:var(--blue)}#okn .k-go{background:var(--blue)}' +
    '#okn .k-gray{background:var(--bg2);color:var(--ink)}' +
    '#okn .k-res{display:flex;align-items:baseline;gap:10px;margin-top:2px}' +
    '#okn .k-pct{font-size:34px;font-weight:800;letter-spacing:-0.02em}' +
    '#okn .k-verdict{display:inline-block;font-size:14px;font-weight:700;border-radius:8px;padding:4px 9px;margin-bottom:14px}' +
    '#okn .k-verdict.ok{background:#e5f9ef;color:#00a55f}#okn .k-verdict.ng{background:#fdecee;color:#e42939}' +
    '#okn .k-mkt{font-size:14px;color:var(--sub)}' +
    '#okn .k-exp{font-size:15px;line-height:1.7;color:#333d4b;margin-top:4px}' +
    '#okn .red{color:var(--red)}#okn .blue{color:var(--blue)}' +
    '#okn .k-end{padding:28px 20px 0;text-align:center}' +
    '#okn .k-end h3{font-size:15px;font-weight:600;color:var(--sub)}' +
    '#okn .k-score{font-size:56px;font-weight:800;letter-spacing:-0.03em;line-height:1.1;margin:6px 0 4px}' +
    '#okn .k-score span{font-size:28px;color:#b0b8c1}' +
    '#okn .k-msg{font-size:17px;font-weight:600}' +
    '#okn .k-tiles{display:flex;justify-content:center;gap:6px;margin:18px 0 22px}' +
    '#okn .k-tile{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#fff}' +
    '#okn .k-tile.ok{background:#00c471}#okn .k-tile.ng{background:#d1d6db}' +
    '#okn .k-stats{display:flex;background:var(--bg2);border-radius:16px;padding:14px 0}' +
    '#okn .k-stats div{flex:1}#okn .k-stats div+div{border-left:1px solid #e5e8eb}' +
    '#okn .k-stats b{display:block;font-size:20px;font-weight:700}#okn .k-stats span{font-size:12px;color:var(--sub)}' +
    '#okn .k-list{padding:8px 20px 0;text-align:left}' +
    '#okn .k-row{display:flex;align-items:center;gap:12px;padding:12px 0}' +
    '#okn .k-row .k-ava{width:36px;height:36px;font-size:15px}' +
    '#okn .k-row .n{flex:1;font-size:16px;font-weight:600}' +
    '#okn .k-row .c{font-size:16px;font-weight:700}' +
    '#okn .k-row .m{font-size:13px;color:var(--sub);width:30px;text-align:right}' +
    '#okn .k-sec{font-size:13px;font-weight:600;color:var(--sub);padding:22px 20px 0;text-align:left}' +
    '#okn .k-left{font-size:13px;color:var(--sub);text-align:center;margin-top:10px}' +
    '#okn .k-copy{width:100%;font:inherit;font-size:13px;padding:10px;border:1px solid #e5e8eb;border-radius:10px;margin:0 20px;width:calc(100% - 40px)}' +
    '#okn .k-foot{font-size:12px;color:#b0b8c1;text-align:center;padding:14px 0 4px}' +
    '#okn .k-test{font-size:12px;color:#b0b8c1;text-align:center;padding:4px 0 8px}' +
    '#okn .k-test a{color:#b0b8c1;margin:0 6px;cursor:pointer;text-decoration:underline}' +
    '#okn .fade{animation:oknIn .35s ease both}' +
    '@keyframes oknIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '#okn .draw{stroke-dasharray:var(--l);stroke-dashoffset:var(--l);animation:oknDraw .6s .1s ease-out forwards}' +
    '@keyframes oknDraw{to{stroke-dashoffset:0}}' +
    '#okn .pop{animation:oknPop .3s .6s ease-out both}' +
    '@keyframes oknPop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:scale(1)}}' +
    '@media (prefers-reduced-motion:reduce){#okn .fade,#okn .draw,#okn .pop{animation:none;stroke-dashoffset:0;opacity:1}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('okn_' + k)); localStorage.setItem('okn_' + k, JSON.stringify(v)); } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayStr(off) { var d = new Date(Date.now() + 9 * 3600000 + (off || 0) * 86400000); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function dayNo(ds) { return Math.round((Date.parse(ds) - Date.parse(START)) / 86400000); }
  function byId(id) { for (var i = 0; i < Q.length; i++) if (Q[i].id === id) return Q[i]; }
  function fmt(x) { return (x > 0 ? '+' : '') + x.toFixed(2) + '%'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var PAL = ['#3182f6', '#00b8a9', '#8b5cf6', '#ff8a3d', '#f04452', '#4e5968', '#00a6e0', '#e5a400'];
  function ava(q) { var c = PAL[q.id % PAL.length]; var t = q.name.replace('지수', '').trim().charAt(0); return '<div class="k-ava" style="background:' + c + '">' + esc(t) + '</div>'; }

  var testOffset = 0, date, no, set, state;
  function load() {
    date = todayStr(testOffset); no = dayNo(date);
    var idx = ((no % DAYS.length) + DAYS.length) % DAYS.length;
    set = DAYS[idx].map(byId);
    state = store('day_' + date) || { answers: [] };
  }
  function save() { store('day_' + date, state); }
  function stats() { return store('stats') || { played: 0, correct: 0, total: 0, streak: 0, best: 0, last: null }; }

  function head(n) {
    var s = stats(), segs = '';
    for (var i = 0; i < set.length; i++) {
      var c = i < state.answers.length ? (state.answers[i] ? 'ok' : 'ng') : (i === n ? 'on' : '');
      segs += '<div class="k-seg ' + c + '"></div>';
    }
    var streak = s.streak && (s.last === date || s.last === todayStr(testOffset - 1)) ? s.streak : 0;
    return '<div class="k-head"><span class="k-brand">오를까 내릴까 #' + (no + 1) + '</span>' +
      '<span class="k-chip' + (streak ? ' hot' : '') + '">' + (streak ? streak + '일 연속' : (Math.min(n, set.length - 1) + 1) + ' / ' + set.length) + '</span></div>' +
      '<div class="k-prog">' + segs + '</div>';
  }

  function chart(q, reveal) {
    if (!PX[q.id]) return '';
    return '<div class="k-chart" data-r="' + (reveal ? 1 : 0) + '"></div><div class="k-axis"><span>20거래일 전</span><span>뉴스 직전</span><span>' + (reveal ? '결과' : '?') + '</span></div>';
  }

  function drawChart(q) {
    var el = root.querySelector('.k-chart'); if (!el) return;
    var reveal = el.getAttribute('data-r') === '1', px = PX[q.id];
    var pts = reveal ? px : px.slice(0, px.length - 1);
    var n = px.length, W = Math.max(200, el.clientWidth), H = 150, padT = 14, padB = 14;
    var mn = Math.min.apply(null, pts), mx = Math.max.apply(null, pts), span = (mx - mn) || 1;
    mn -= span * 0.08; mx += span * 0.08; span = mx - mn;
    function X(i) { return 6 + i * (W - 28) / (n - 1); }
    function Y(v) { return padT + (H - padT - padB) * (1 - (v - mn) / span); }
    var base = px.slice(0, n - 1), d = '';
    for (var i = 0; i < base.length; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(base[i]).toFixed(1);
    var lx = X(n - 2), ly = Y(base[n - 2]), area = d + 'L' + lx.toFixed(1) + ' ' + (H - padB) + 'L' + X(0) + ' ' + (H - padB) + 'Z';
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" >' +
      '<defs><linearGradient id="okg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e5968" stop-opacity=".12"/><stop offset="1" stop-color="#4e5968" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#okg)"/>' +
      '<path d="' + d + '" fill="none" stroke="#4e5968" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    var fx = X(n - 1);
    if (!reveal) {
      svg += '<line x1="' + fx + '" y1="' + padT + '" x2="' + fx + '" y2="' + (H - padB) + '" stroke="#d1d6db" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
        '<circle cx="' + lx + '" cy="' + ly + '" r="4" fill="#4e5968"/>' +
        '<circle cx="' + fx + '" cy="' + (H / 2) + '" r="15" fill="#191f28"/><text x="' + fx + '" y="' + (H / 2 + 5.5) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">?</text>';
    } else {
      var up = q.chg > 0, col = up ? RED : BLUE, fy = Y(px[n - 1]);
      var len = Math.sqrt(Math.pow(fx - lx, 2) + Math.pow(fy - ly, 2)) * 3 + 40;
      svg += '<path class="draw" style="--l:' + len.toFixed(0) + '" d="M' + lx.toFixed(1) + ' ' + ly.toFixed(1) + 'L' + fx.toFixed(1) + ' ' + fy.toFixed(1) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/>' +
        '<circle class="pop" style="transform-origin:' + fx + 'px ' + fy + 'px" cx="' + fx + '" cy="' + fy + '" r="5" fill="' + col + '" stroke="#fff" stroke-width="2"/>';
    }
    svg += '</svg>';
    el.innerHTML = svg;
  }

  function render() {
    var n = state.answers.length;
    if (n >= set.length) return renderEnd();
    if (state.pending !== undefined) return renderAnswer(n);
    var q = set[n];
    root.innerHTML = '<div class="k-app">' + head(n) +
      '<div class="k-body fade">' +
      '<div class="k-stock">' + ava(q) + '<div><div class="k-name">' + esc(q.name) + '</div><div class="k-when">' + esc(q.when) + '</div></div></div>' +
      chart(q, false) +
      '<div class="k-news"><small>그날의 뉴스</small><p>' + esc(q.event) + '</p></div>' +
      '<p class="k-ask">뉴스 뒤 첫 거래일, <b>종가는?</b></p></div>' +
      '<div class="k-act"><button class="k-b k-up" data-a="up">올랐다</button><button class="k-b k-dn" data-a="down">내렸다</button></div>' +
      '</div>' + footer();
    drawChart(q);
    each('.k-b', function (b) { b.onclick = function () { pick(b.getAttribute('data-a')); }; });
    bindTest();
  }

  function pick(a) {
    var q = set[state.answers.length];
    state.pending = (a === (q.chg > 0 ? 'up' : 'down'));
    save(); render();
  }

  function countUp(el, to) {
    var t0 = null, dur = 700;
    try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return; } } catch (e) {}
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur); p = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * p); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  function renderAnswer(n) {
    var q = set[n], ok = state.pending, up = q.chg > 0;
    var mkt = q.mkt ? '같은 날 ' + esc(q.mkt) + ' <span class="' + (q.mktChg > 0 ? 'red' : 'blue') + '">' + fmt(q.mktChg) + '</span>' : '';
    root.innerHTML = '<div class="k-app">' + head(n) +
      '<div class="k-body fade">' +
      '<span class="k-verdict ' + (ok ? 'ok' : 'ng') + '">' + (ok ? '정답이에요' : (q.trick ? '낚였어요' : '틀렸어요')) + '</span>' +
      '<div class="k-stock">' + ava(q) + '<div><div class="k-name">' + esc(q.name) + '</div><div class="k-when">' + esc(q.when) + '</div></div></div>' +
      '<div class="k-res"><span class="k-pct ' + (up ? 'red' : 'blue') + '">' + fmt(0) + '</span><span class="k-mkt">' + mkt + '</span></div>' +
      chart(q, true) +
      '<div class="k-news"><small>왜 이렇게 움직였을까</small><p class="k-exp">' + esc(q.exp) + '</p></div></div>' +
      '<div class="k-act"><button class="k-b k-go">' + (n + 1 < set.length ? '다음 문제' : '결과 보기') + '</button></div>' +
      '</div>' + footer();
    drawChart(q);
    countUp(root.querySelector('.k-pct'), q.chg);
    root.querySelector('.k-go').onclick = function () {
      state.answers.push(state.pending); delete state.pending; save();
      if (state.answers.length >= set.length) finish();
      render();
      try { var r = root.getBoundingClientRect(); if (r.top < 0) root.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    };
    bindTest();
  }

  function finish() {
    if (testOffset !== 0) return;
    var s = stats();
    if (s.last === date) return;
    var score = state.answers.filter(Boolean).length;
    s.played++; s.correct += score; s.total += set.length;
    s.streak = (s.last === todayStr(-1)) ? s.streak + 1 : 1;
    s.best = Math.max(s.best, s.streak); s.last = date;
    store('stats', s);
  }

  function shareText() {
    var score = state.answers.filter(Boolean).length;
    var grid = state.answers.map(function (x) { return x ? '🟩' : '⬜'; }).join('');
    return '오를까 내릴까 #' + (no + 1) + '  ' + score + '/' + set.length + '\n' + grid + '\n' + location.href.split('#')[0];
  }

  function renderEnd() {
    var score = state.answers.filter(Boolean).length, s = stats();
    var rate = s.total ? Math.round(s.correct / s.total * 100) : 0;
    var msg = score === 5 ? '주식 촉이 남다르시네요' : score >= 4 ? '꽤 날카로운 촉이에요' : score >= 3 ? '동전 던지기보단 낫네요' : '시장은 원래 어렵습니다';
    var tiles = state.answers.map(function (x) { return '<div class="k-tile ' + (x ? 'ok' : 'ng') + '">' + (x ? 'O' : 'X') + '</div>'; }).join('');
    var rows = set.map(function (q, i) {
      return '<div class="k-row">' + ava(q) + '<span class="n">' + esc(q.name) + '</span><span class="c ' + (q.chg > 0 ? 'red' : 'blue') + '">' + fmt(q.chg) + '</span><span class="m">' + (state.answers[i] ? '맞음' : '틀림') + '</span></div>';
    }).join('');
    root.innerHTML = '<div class="k-app">' +
      '<div class="k-end fade"><h3>오를까 내릴까 #' + (no + 1) + ' · ' + date.slice(5).replace('-', '.') + '</h3>' +
      '<div class="k-score">' + score + '<span> / ' + set.length + '</span></div>' +
      '<p class="k-msg">' + msg + '</p>' +
      '<div class="k-tiles">' + tiles + '</div>' +
      '<div class="k-stats"><div><b>' + (s.streak || 0) + '일</b><span>연속 참여</span></div><div><b>' + rate + '%</b><span>누적 정답률</span></div><div><b>' + (s.best || 0) + '일</b><span>최고 연속</span></div></div></div>' +
      '<div class="k-act" style="position:static;padding-top:18px;flex-direction:column"><button class="k-b k-go k-share" style="flex:none;width:100%">결과 공유하기</button>' +
      '<p class="k-left">다음 문제까지 ' + untilMidnight() + '</p></div>' +
      '<div class="k-cw"></div>' +
      '<div class="k-sec">오늘의 문제</div><div class="k-list">' + rows + '</div><div style="height:16px"></div>' +
      '</div>' + footer();
    root.querySelector('.k-share').onclick = share;
    bindTest();
  }

  function untilMidnight() {
    var now = Date.now() + 9 * 3600000, ms = 86400000 - (now % 86400000);
    return Math.floor(ms / 3600000) + '시간 ' + Math.floor(ms % 3600000 / 60000) + '분';
  }
  function share() {
    var t = shareText();
    if (navigator.share) { navigator.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(t); }); return; }
    copy(t);
  }
  function copy(t) {
    var b = root.querySelector('.k-share');
    var manual = function () { var w = root.querySelector('.k-cw'); if (w) w.innerHTML = '<textarea class="k-copy" rows="3" readonly>' + esc(t) + '</textarea>'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { if (b) b.textContent = '복사했어요. 카톡에 붙여넣어 보세요'; }, manual); else manual();
  }
  function footer() {
    return '<p class="k-foot">실제 있었던 뉴스와 실제 주가로 만든 퀴즈예요. 투자 권유가 아닙니다.</p>' +
      (window.OKN_TEST ? '<div class="k-test">테스트: <a data-t="prev">이전 날</a><a data-t="next">다음 날</a><a data-t="reset">오늘 기록 지우기</a></div>' : '');
  }
  function bindTest() {
    each('.k-test a', function (a) {
      a.onclick = function () {
        var t = a.getAttribute('data-t');
        if (t === 'prev') testOffset--; else if (t === 'next') testOffset++;
        else { try { localStorage.removeItem('okn_day_' + date); if (testOffset === 0) localStorage.removeItem('okn_stats'); } catch (e) {} }
        load(); render();
      };
    });
  }
  function each(sel, f) { var l = root.querySelectorAll(sel); for (var i = 0; i < l.length; i++) f(l[i]); }

  load(); render();
})();
