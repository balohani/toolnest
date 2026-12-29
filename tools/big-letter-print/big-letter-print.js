/*!
 * ToolNest Big Letter Print v1.0.0 - MIT License
 * Turns a short shop notice into big letters on ordinary paper. The viewing distance sets the
 * letter height, letters are packed so as few sheets as possible are used, and letters larger
 * than one sheet are split with cut lines. Prints directly or saves a PDF.
 * Runs entirely in the browser. Embed:
 *   <div id="toolnest-big-letter-print" data-lang="ko"></div><script src=".../big-letter-print.js"></script>
 */
(function () {
  "use strict";
  var M = 10, MAXP = 60; // printer margin in mm, most sheets in one job
  var SIZES = { A4: [210, 297], A3: [297, 420], Letter: [215.9, 279.4] };

  // ---- layout (all in mm). A glyph: {ch, a: advance, l: ink left of origin, r: ink right of origin}
  function trim(g) { var a = 0, b = g.length; while (a < b && g[a].ch === " ") a++; while (b > a && g[b - 1].ch === " ") b--; return g.slice(a, b); }
  function inkW(g) { if (!g.length) return 0; var x = 0, lo = 1e9, hi = -1e9; g.forEach(function (c) { if (c.ch !== " ") { lo = Math.min(lo, x - c.l); hi = Math.max(hi, x + c.r); } x += c.a; }); return hi - lo; }
  function greedy(g, W) {
    var out = [], cur = [];
    for (var i = 0; i < g.length; i++) {
      if (cur.length && inkW(trim(cur.concat(g[i]))) > W + 1e-6) { if (trim(cur).length) out.push(trim(cur)); cur = []; }
      cur.push(g[i]);
    }
    if (trim(cur).length) out.push(trim(cur));
    return out;
  }
  // share the letters over n sheets (fewest possible if n is not given); prefer breaks at spaces and hyphens
  function pack(g, W, n) {
    n = n || greedy(g, W).length;
    var L = g.length, INF = 1e18, cost = [[0]], from = [[0]], i, j, k, total = inkW(g) / n;
    for (k = 1; k <= n; k++) {
      cost[k] = []; from[k] = [];
      for (j = 1; j <= L; j++) {
        cost[k][j] = INF;
        for (i = k - 1; i < j; i++) {
          if (!(cost[k - 1][i] < INF)) continue;
          var part = trim(g.slice(i, j)); if (!part.length) continue;
          var w = inkW(part); if (w > W + 1e-6) continue;
          var c = Math.pow((w - total) / W, 2), p = g[i].ch, q = i ? g[i - 1].ch : " ";
          if (i) c += p === "-" ? 2 : p === " " || q === " " || q === "-" ? 0 : .6;
          if (cost[k - 1][i] + c < cost[k][j]) { cost[k][j] = cost[k - 1][i] + c; from[k][j] = i; }
        }
      }
    }
    if (!(cost[n][L] < INF)) return null;
    var out = []; for (k = n, j = L; k > 0; k--) { i = from[k][j]; var o = trim(g.slice(i, j)); o.sp = i > 0 && (g[i].ch === " " || g[i - 1].ch === " "); out.unshift(o); j = i; }
    return out;
  }
  // first sheet leans right and the last one left, so letters stay close across the joins
  function lean(q, i, n, S) { var w = inkW(q); return n < 2 || (i > 0 && i < n - 1) ? (S[0] - w) / 2 : i ? M : S[0] - M - w; }
  function put(g, x, y, k) { var lo = 1e9, p = 0, r = []; g.forEach(function (c) { if (c.ch !== " ") lo = Math.min(lo, p - c.l); p += c.a; }); p = x - lo; g.forEach(function (c) { if (c.ch !== " ") r.push({ ch: c.ch, x: p, y: y, k: k }); p += c.a; }); return r; }
  /* lines: [{g, asc, desc, k}] already scaled to the wanted height. Returns {pages, w, h}. */
  function plan(lines, paper) {
    var P = SIZES[paper], O = [[P[0], P[1]], [P[1], P[0]]], pages = [], top = 0, wide = 0;
    lines = lines.filter(function (l) { return trim(l.g).length; });
    if (!lines.length) return { pages: [], w: 0, h: 0 };
    // everything on a single sheet?
    var totalH = 0, maxW = 0; lines.forEach(function (l, i) { totalH += l.asc + l.desc + (i ? lines[0].asc * .35 : 0); maxW = Math.max(maxW, inkW(trim(l.g))); });
    for (var o = 0; o < 2; o++) if (maxW <= O[o][0] - 2 * M && totalH <= O[o][1] - 2 * M) {
      var y = (O[o][1] - totalH) / 2, it = [];
      lines.forEach(function (l, i) { var g = trim(l.g); if (i) y += lines[0].asc * .35; it = it.concat(put(g, (O[o][0] - inkW(g)) / 2, y + l.asc, l.k)); y += l.asc + l.desc; });
      return { pages: [{ W: O[o][0], H: O[o][1], items: it, line: 0, n: 1, of: 1, px: 0, py: 0 }], w: O[o][0], h: O[o][1], split: false };
    }
    // two lines that fit one above the other on a single row of sheets
    var both = null;
    if (lines.length > 1) O.forEach(function (S) {
      if (totalH > S[1] - 2 * M) return;
      var W = S[0] - 2 * M, n = 0, ok = lines.every(function (l) { return trim(l.g).every(function (c) { return c.ch === " " || c.l + c.r <= W; }); }); if (!ok) return;
      lines.forEach(function (l) { n = Math.max(n, greedy(trim(l.g), W).length); });
      var ps = lines.map(function (l) { return pack(trim(l.g), W, n); }); if (ps.every(Boolean) && (!both || n < both.n)) both = { S: S, n: n, ps: ps };
    });
    var split = false, sep = null;
    function rows() { lines.forEach(function (l, li) {
      var g = trim(l.g), h = l.asc + l.desc, best = null, row = [], x = 0, rowH;
      O.forEach(function (S) {
        var W = S[0] - 2 * M, H = S[1] - 2 * M, w1 = 0; g.forEach(function (c) { if (c.ch !== " ") w1 = Math.max(w1, c.l + c.r); });
        if (h <= H + 1e-6 && w1 <= W + 1e-6) { var p = pack(g, W); if (!best || best.tile || p.length < best.n) best = { S: S, p: p, n: p.length }; }
        else if (!best || best.tile) {
          var rows = Math.ceil(h / H - 1e-6), n = 0; g.forEach(function (c) { if (c.ch !== " ") n += rows * Math.ceil((c.l + c.r) / W - 1e-6); });
          if (!best || n < best.n) best = { S: S, tile: 1, rows: rows, n: n };
        }
      });
      var S = best.S, W = S[0] - 2 * M, H = S[1] - 2 * M, n = 0;
      if (!best.tile) {
        best.p.forEach(function (q, i) { if (q.sp && h > 100) x += h * .25; row.push({ W: S[0], H: S[1], items: put(q, lean(q, i, best.n, S), (S[1] - h) / 2 + l.asc, l.k), line: li, n: ++n, of: best.n, px: x, py: top }); x += S[0]; });
        rowH = S[1];
      } else {
        split = true;
        g.forEach(function (c) {
          if (c.ch === " ") { x += c.a; return; }
          var w = c.l + c.r, cols = Math.ceil(w / W - 1e-6), ox = (cols * W - w) / 2, oy = (best.rows * H - h) / 2;
          for (var r = 0; r < best.rows; r++) for (var q = 0; q < cols; q++)
            row.push({ W: S[0], H: S[1], tile: 1, cutR: q < cols - 1, cutB: r < best.rows - 1, items: [{ ch: c.ch, x: M + ox + c.l - q * W, y: M + oy + l.asc - r * H, k: l.k }], line: li, n: ++n, of: best.n, px: x + q * W, py: top + r * H });
          x += cols * W;
        });
        rowH = best.rows * H;
      }
      row.rowW = x; wide = Math.max(wide, x); top += rowH; pages.push(row);
    }); }
    rows(); sep = pages.reduce(function (a, r) { return a + r.length; }, 0);
    if (both && both.n <= sep) {
      var A = both.S, y0 = (A[1] - totalH) / 2, one = [];
      for (var i = 0; i < both.n; i++) {
        var yy = y0, its = [];
        lines.forEach(function (l, li) { if (li) yy += lines[0].asc * .35; its = its.concat(put(both.ps[li][i], lean(both.ps[li][i], i, both.n, A), yy + l.asc, l.k)); yy += l.asc + l.desc; });
        one.push({ W: A[0], H: A[1], items: its, line: 0, joined: 1, n: i + 1, of: both.n, px: i * A[0], py: 0 });
      }
      return { pages: one, w: both.n * A[0], h: A[1], split: false };
    }
    var flat = []; pages.forEach(function (row) { row.forEach(function (p) { p.px += (wide - row.rowW) / 2; flat.push(p); }); });
    return { pages: flat, w: wide, h: top, split: split };
  }
  // minimal PDF: one JPEG per page. jpgs: [{bytes, w, h, W, H}] (pixels, then mm)
  function pdf(jpgs) {
    var parts = [], len = 0, off = [], enc = function (s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
    function w(s) { var a = typeof s === "string" ? enc(s) : s; parts.push(a); len += a.length; }
    function obj(n, s) { off[n] = len; w(n + " 0 obj\n" + s); }
    var pt = function (mm) { return (mm * 72 / 25.4).toFixed(2); }, N = jpgs.length;
    w("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
    obj(1, "<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>\nendobj\n");
    obj(2, "<</Type/Pages/Count " + N + "/Kids[" + jpgs.map(function (_, i) { return (3 + i * 3) + " 0 R"; }).join(" ") + "]>>\nendobj\n");
    jpgs.forEach(function (j, i) {
      var a = 3 + i * 3, c = "q " + pt(j.W) + " 0 0 " + pt(j.H) + " 0 0 cm /I Do Q";
      obj(a, "<</Type/Page/Parent 2 0 R/MediaBox[0 0 " + pt(j.W) + " " + pt(j.H) + "]/Resources<</XObject<</I " + (a + 2) + " 0 R>>>>/Contents " + (a + 1) + " 0 R>>\nendobj\n");
      obj(a + 1, "<</Length " + c.length + ">>\nstream\n" + c + "\nendstream\nendobj\n");
      obj(a + 2, "<</Type/XObject/Subtype/Image/Width " + j.w + "/Height " + j.h + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + j.bytes.length + ">>\nstream\n"); w(j.bytes); w("\nendstream\nendobj\n");
    });
    var x = len, tot = 3 + N * 3, s = "xref\n0 " + tot + "\n0000000000 65535 f \n";
    for (var i = 1; i < tot; i++) s += ("0000000000" + off[i]).slice(-10) + " 00000 n \n";
    w(s + "trailer\n<</Size " + tot + "/Root 1 0 R>>\nstartxref\n" + x + "\n%%EOF\n");
    return parts;
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { plan: plan, pack: pack, inkW: inkW, pdf: pdf, M: M, SIZES: SIZES }; return; }

  var T = {
    ko: { title: "큰 글씨 인쇄하기", l1: "크게 쓸 말", l2: "아래 작은 줄", l2s: "전화번호나 날짜, 없으면 비워 두세요", v1: "임대", v2: "010-0000-0000",
      ph: ["임대", "주차금지", "임시휴무", "점포정리", "화장실 →"], far: "어디에서 읽나요?", fars: [[4, "가게 앞\n5m"], [8, "길 건너\n10m"], [17, "큰길 건너\n20m"], [25, "멀리서\n30m"]],
      hh: "글자 높이", hs: "직접 바꿔도 됩니다", paper: "용지", papers: ["A4", "A3"], col: "글자 색", cols: ["검정", "빨강", "파랑"], out: "속 빈 글자로 잉크 아끼기",
      res: "{p} {n}장", sub: "약 {d}m 밖까지 읽힙니다.\n붙이면 가로 {w}cm, 세로 {h}cm입니다.", cap: "이 순서로 붙이세요",
      cut: "글자가 종이보다 커서 나눠 찍습니다. 점선을 자르고 옆 장의 흰 테두리 위에 겹쳐 붙이세요.", print: "바로 인쇄", save: "PDF로 저장", file: "큰글씨", busy: "만드는 중...",
      note: "인쇄 창에서 배율을 ‘실제 크기’나 100%로 두세요. 읽히는 거리는 굵은 글씨를 밝은 곳에서 볼 때의 어림값입니다.", rows: ["윗줄", "아랫줄"], cutl: "자르는 선",
      e0: "크게 쓸 말을 넣어 주세요.", eh: "글자 높이는 {a}~{b}{u} 사이로 넣어 주세요.", en: "{n}장이 필요합니다. " + MAXP + "장까지 만들 수 있으니 글자를 줄이거나 높이를 낮춰 주세요." },
    en: { title: "Big Letter Sign Printer", l1: "Main words", l2: "Smaller line below", l2s: "Phone number or date, or leave it empty", v1: "FOR LEASE", v2: "555-0100",
      ph: ["FOR LEASE", "NO PARKING", "CLOSED TODAY", "SALE", "RESTROOM →"], far: "Where will people read it from?", fars: [[4, "At the door\n5 m"], [8, "Across a street\n10 m"], [17, "Across a road\n20 m"], [25, "Far away\n30 m"]],
      farsIn: [[1.5, "At the door\n15 ft"], [3, "Across a street\n30 ft"], [6, "Across a road\n60 ft"], [10, "Far away\n100 ft"]],
      hh: "Letter height", hs: "You can type your own", paper: "Paper", papers: ["Letter", "A4"], col: "Color", cols: ["Black", "Red", "Blue"], out: "Outline only, to save ink",
      res: "{n} {p} sheet{s}", sub: "Readable from about {d} {du} away.\nThe finished sign is {w} × {h} {u}.", cap: "Put them up in this order",
      cut: "The letters are bigger than the paper, so each one is split. Cut along the dotted line and stick it over the white edge of the next sheet.", print: "Print now", save: "Save as PDF", file: "big-letters", busy: "Working...",
      note: "In the print window, set the scale to 100% or Actual size. The reading distance is an estimate for bold letters in good light.", rows: ["Top", "Bottom"], cutl: "cut here",
      e0: "Type the main words.", eh: "Letter height must be between {a} and {b} {u}.", en: "That needs {n} sheets. The limit is " + MAXP + ", so shorten the text or lower the letter height." },
    ja: { title: "大きな文字を印刷", l1: "大きく書く言葉", l2: "下の小さな行", l2s: "電話番号や日付。なければ空欄に", v1: "テナント募集", v2: "00-0000-0000",
      ph: ["テナント募集", "駐車禁止", "臨時休業", "閉店セール", "トイレ →"], far: "どこから読みますか?", fars: [[4, "店の前\n5m"], [8, "向かい側\n10m"], [17, "大通り\n20m"], [25, "遠くから\n30m"]],
      hh: "文字の高さ", hs: "数字を直接変えられます", paper: "用紙", papers: ["A4", "A3"], col: "文字の色", cols: ["黒", "赤", "青"], out: "白抜き文字でインクを節約",
      res: "{p} {n}枚", sub: "約{d}m先まで読めます。\n貼り合わせると横{w}cm、縦{h}cmです。", cap: "この順番で貼ってください",
      cut: "文字が用紙より大きいので、分けて印刷します。点線を切り、隣の紙の白いふちに重ねて貼ってください。", print: "すぐに印刷", save: "PDFで保存", file: "大きな文字", busy: "作成中...",
      note: "印刷画面の倍率は「実際のサイズ」か100%にしてください。読める距離は、太い文字を明るい場所で見たときの目安です。", rows: ["上の行", "下の行"], cutl: "切り取り線",
      e0: "大きく書く言葉を入力してください。", eh: "文字の高さは{a}~{b}{u}で入力してください。", en: "{n}枚必要です。" + MAXP + "枚までなので、文字を減らすか高さを下げてください。" }
  };
  var ID = "toolnest-big-letter-print", root = document.getElementById(ID);
  if (!root || root.getAttribute("data-ready")) return;
  root.setAttribute("data-ready", "1");
  var lang = (root.getAttribute("data-lang") || "en").slice(0, 2); if (!T[lang]) lang = "en";
  var t = T[lang], P = "tn-big-letter-print-", KEY = ID + "-" + lang, COL = ["#111111", "#d3140c", "#0b45b5"];
  var F = { ko: "'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic'", ja: "'Noto Sans JP','Noto Sans CJK JP','Hiragino Sans','Yu Gothic','Meiryo'", en: "'Arial Black',Arial,Helvetica,'Noto Sans CJK JP'" }[lang] + ",system-ui,sans-serif";
  var esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }, br = function (s) { return s.replace("\n", "<br>"); };
  function radios(n, a, on) { return '<div class="s" data-r="' + n + '">' + a.map(function (x, i) { return '<label><input type="radio" name="' + P + n + '" value="' + x[0] + '"' + (i === on ? " checked" : "") + "><span>" + br(x[1]) + "</span></label>"; }).join("") + "</div>"; }
  var css = "#R{max-width:760px;margin:0 auto;color:#15130c;font:17px/1.55 system-ui,-apple-system,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Hiragino Sans','Noto Sans JP',sans-serif;text-align:left;word-break:" + (lang === "ko" ? "keep-all" : "normal") + "}" +
    "#R *{box-sizing:border-box;min-width:0}#R .y{background:#ffd21f;border-radius:14px;padding:14px}#R h3{font-size:24px;line-height:1.25;margin:2px 0 12px;font-weight:900;color:#15130c}" +
    "#R .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}#R .b{background:#fff;border-radius:11px;padding:15px}#R .q{font-weight:800;margin:0 0 6px;font-size:16px;display:block}#R small{display:block;font-size:13px;line-height:1.35;color:#5b5545;font-weight:400}" +
    "#R .s{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin:0 0 14px}#R .s label{position:relative;display:block;margin:0;cursor:pointer}#R .s input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}" +
    "#R .s span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:46px;height:100%;padding:5px 3px;border:2px solid #d8d3c2;border-radius:9px;font-size:14px;font-weight:700;line-height:1.3}#R .s input:checked+span{background:#15130c;border-color:#15130c;color:#fff}" +
    "#R :focus-visible{outline:3px solid #1257c9;outline-offset:2px}#R .s input:focus-visible+span{outline:3px solid #1257c9;outline-offset:2px}" +
    "#R .t{display:block;width:100%;font-family:inherit;font-size:20px;font-weight:800;line-height:1.2;padding:10px;border:2px solid #15130c;border-radius:8px;background:#fff;color:#15130c;margin:0 0 8px}#R .t.m{margin-bottom:14px}" +
    "#R .k{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}#R .k button{font-family:inherit;font-size:14px;font-weight:700;padding:8px 10px;min-height:42px;border:2px solid #d8d3c2;border-radius:9px;background:#fff;color:#15130c;cursor:pointer}" +
    "#R .f{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:10px;align-items:center;margin:0 0 14px}#R .f label{margin:0;font-weight:800;font-size:16px}#R .n{display:flex;align-items:center;gap:5px}#R .n i{font-style:normal;font-weight:700;width:30px;flex:none}#R .n input{margin:0;text-align:right}" +
    "#R .d{display:grid;grid-template-columns:2fr 3fr;gap:10px}#R .d .s{margin-bottom:10px}#R .c{display:flex;gap:8px;align-items:center;font-weight:700;font-size:15px;margin:0;min-height:40px;cursor:pointer}#R .c input{width:20px;height:20px;margin:0;flex:none}" +
    "#R .r{text-align:center}#R .v{font-size:40px;line-height:1.15;font-weight:900}#R .u{white-space:pre-line;font-size:15px;font-weight:700;margin:4px 0 12px}#R canvas{display:block;width:100%;height:auto;border-radius:8px;background:#b9c7cf}#R .p{font-size:13px;color:#5b5545;margin:6px 0 0}#R .x{text-align:left;font-size:14px;font-weight:700;color:#8a4b00;margin:10px 0 0}#R .e{color:#c8201a;font-weight:800;margin:6px 0 0}" +
    "#R .z{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 0}#R .z button{font-family:inherit;font-size:17px;font-weight:800;min-height:54px;border:2px solid #15130c;border-radius:10px;background:#fff;color:#15130c;cursor:pointer}#R .z button:first-child{background:#15130c;color:#fff}#R .z button:disabled{opacity:.4}#R .m2{font-size:14px;color:#3d382b;margin:10px 0 0}#R .hide{display:none!important}";
  root.innerHTML = "<style>" + css.replace(/#R/g, "#" + ID) + '</style><div class="y">' + (root.getAttribute("data-hide-title") ? "" : "<h3>" + t.title + "</h3>") + '<div class="g"><div class="b">' +
    '<label class="q" for="' + P + 'l1">' + t.l1 + '</label><input class="t" id="' + P + 'l1" maxlength="30" autocomplete="off"><div class="k">' + t.ph.map(function (s) { return '<button type="button" data-p="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div>" +
    '<label class="q" for="' + P + 'l2">' + t.l2 + "<small>" + t.l2s + '</small></label><input class="t m" id="' + P + 'l2" maxlength="40" autocomplete="off">' +
    '<p class="q">' + t.far + '</p><div data-far></div>' +
    '<div class="f"><label for="' + P + 'h">' + t.hh + "<small>" + t.hs + '</small></label><span class="n"><input class="t" id="' + P + 'h" inputmode="decimal" autocomplete="off"><i></i></span></div>' +
    '<div class="d"><div><p class="q">' + t.paper + "</p>" + radios("paper", t.papers.map(function (x) { return [x, x]; }), 0) + '</div><div><p class="q">' + t.col + "</p>" + radios("col", t.cols.map(function (x, i) { return [i, x]; }), 0) + "</div></div>" +
    '<label class="c"><input type="checkbox" id="' + P + 'out">' + t.out + "</label></div>" +
    '<div class="b r"><div class="v" aria-live="polite"></div><div class="u"></div><p class="e" role="status"></p><canvas role="img"></canvas><p class="p">' + t.cap + '</p><p class="x">' + t.cut + '</p></div></div><div class="z"><button type="button" data-a="print">' + t.print + '</button><button type="button" data-a="save">' + t.save + '</button></div><p class="m2">' + t.note + "</p></div>";

  function $(i) { return document.getElementById(P + i); }
  function q(s) { return root.querySelector(s); }
  function radio(n) { var e = q('input[name="' + P + n + '"]:checked'); return e ? e.value : null; }
  function setR(n, v) { root.querySelectorAll('input[name="' + P + n + '"]').forEach(function (e) { e.checked = e.value === String(v); }); }
  function inch() { return radio("paper") === "Letter"; }
  function num() { var s = $("h").value.replace(/[０-９．]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(",", "."); return /^\s*\d*\.?\d+\s*$|^\s*\d+\.\s*$/.test(s) ? parseFloat(s) : NaN; }
  function fars(v) { var a = inch() ? t.farsIn : t.fars; q("[data-far]").innerHTML = radios("far", a, -1); if (v != null) setR("far", v); }
  $("l1").value = t.v1; $("l2").value = t.v2; $("h").value = inch() ? 3 : 8;
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || "null");
    if (sv) { ["l1", "l2", "h"].forEach(function (i) { if (typeof sv[i] === "string") $(i).value = sv[i]; }); if (t.papers.indexOf(sv.paper) >= 0) setR("paper", sv.paper); if (COL[sv.col]) setR("col", sv.col); $("out").checked = !!sv.out; }
  } catch (e) { /* storage is optional */ }
  fars($("h").value);

  var mc = document.createElement("canvas").getContext("2d"), UP = 200;
  function measure(text, mm) {
    mc.font = "900 " + UP + "px " + F;
    var asc = -1e9, desc = -1e9, g = Array.from(text.replace(/\s+/g, " ")).map(function (ch) { var m = mc.measureText(ch); if (ch !== " ") { asc = Math.max(asc, m.actualBoundingBoxAscent); desc = Math.max(desc, m.actualBoundingBoxDescent); } return { ch: ch, a: m.width, l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight }; });
    var k = mm / Math.max(1, asc + desc);
    return { g: g.map(function (c) { return { ch: c.ch, a: c.a * k, l: c.l * k, r: c.r * k }; }), asc: asc * k, desc: desc * k, k: k };
  }
  var cur = null;
  function letters(c, p, s) { // s: px per mm, origin at the sheet's top left
    p.items.forEach(function (i) {
      c.font = "900 " + (UP * i.k * s) + "px " + F; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = c.strokeStyle = COL[+radio("col") || 0];
      if ($("out").checked) { c.lineWidth = Math.max(.8, UP * i.k * .014) * s; c.lineJoin = "round"; c.strokeText(i.ch, i.x * s, i.y * s); c.save(); c.fillStyle = "#fff"; c.fillText(i.ch, i.x * s, i.y * s); c.restore(); } else c.fillText(i.ch, i.x * s, i.y * s);
    });
  }
  function pageCanvas(p) {
    var s = 150 / 25.4, cv = document.createElement("canvas"), c = cv.getContext("2d"); cv.width = Math.round(p.W * s); cv.height = Math.round(p.H * s);
    c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height);
    c.save(); if (p.tile) { c.beginPath(); c.rect(M * s, M * s, (p.W - 2 * M) * s, (p.H - 2 * M) * s); c.clip(); } letters(c, p, s); c.restore();
    c.strokeStyle = "#777"; c.lineWidth = 2; c.setLineDash([12, 10]);
    if (p.cutR) { c.beginPath(); c.moveTo((p.W - M) * s, 0); c.lineTo((p.W - M) * s, cv.height); c.stroke(); }
    if (p.cutB) { c.beginPath(); c.moveTo(0, (p.H - M) * s); c.lineTo(cv.width, (p.H - M) * s); c.stroke(); }
    if (p.of > 1 || cur.pages.length > 1) { c.font = "500 " + 3.2 * s + "px " + F; c.fillStyle = "#777"; c.textAlign = "left"; c.fillText((cur.two && !p.joined ? t.rows[p.line] + " " : "") + p.n + "/" + p.of, (M + 2) * s, (M - 2.5) * s); }
    return cv;
  }
  function preview() {
    var cv = q("canvas"), c = cv.getContext("2d"), pad = 26, W = 900, s = Math.min((W - 2 * pad) / cur.w, 700 / cur.h), ox = (W - cur.w * s) / 2;
    cv.width = W; cv.height = Math.round(cur.h * s + 2 * pad); c.fillStyle = "#b9c7cf"; c.fillRect(0, 0, W, cv.height);
    cv.setAttribute("aria-label", $("l1").value + " " + $("l2").value);
    var box = function (p) { return p.tile ? [p.px, p.py, p.W - 2 * M, p.H - 2 * M, M] : [p.px, p.py, p.W, p.H, 0]; };
    cur.pages.forEach(function (p) { var b = box(p); c.save(); c.translate(ox + b[0] * s, pad + b[1] * s); c.beginPath(); c.rect(0, 0, b[2] * s, b[3] * s); c.clip(); c.fillStyle = "#fff"; c.fillRect(0, 0, b[2] * s, b[3] * s); c.translate(-b[4] * s, -b[4] * s); letters(c, p, s); c.restore(); });
    if (cur.pages.length < 2) return;
    var r = Math.max(9, Math.min(20, cur.pages[0].W * s * .11));
    cur.pages.forEach(function (p, i) { var b = box(p), x = ox + b[0] * s, y = pad + b[1] * s; c.strokeStyle = "#7d8f99"; c.lineWidth = 2; c.strokeRect(x, y, b[2] * s, b[3] * s); c.fillStyle = "#1257c9"; c.beginPath(); c.arc(x + r + 3, y + r + 3, r, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "800 " + r * 1.15 + "px " + F; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(i + 1, x + r + 3, y + r + 4); });
  }
  function draw() {
    var I = inch(), h = num(), mm = h * (I ? 25.4 : 10), a = $("l1").value.trim(), b = $("l2").value.trim(), lo = I ? .5 : 1, hi = I ? 40 : 100, err = "", u = I ? "in" : "cm";
    q(".n i").textContent = u; cur = null;
    if (!a && !b) err = t.e0; else if (!(h >= lo && h <= hi)) err = t.eh.replace("{a}", lo).replace("{b}", hi).replace("{u}", u);
    else {
      cur = plan([a && measure(a, mm), b && measure(b, a ? mm / 2 : mm)].filter(Boolean), radio("paper")); cur.two = !!(a && b);
      if (cur.pages.length > MAXP) { err = t.en.replace("{n}", cur.pages.length); cur = null; }
    }
    q(".e").textContent = err; root.querySelectorAll("[data-a]").forEach(function (x) { x.disabled = !cur; });
    ["canvas", ".p"].forEach(function (x) { q(x).classList.toggle("hide", !cur || (x === ".p" && cur.pages.length < 2)); }); q(".x").classList.toggle("hide", !cur || !cur.split);
    var n = cur ? cur.pages.length : 0, sz = function (v) { return Math.round(v / (I ? 25.4 : 10)); };
    q(".v").textContent = cur ? t.res.replace("{p}", radio("paper")).replace("{n}", n).replace("{s}", n > 1 ? "s" : "") : "";
    q(".u").textContent = cur ? t.sub.replace("{d}", I ? Math.max(1, Math.round(h * 10)) : Math.max(1, Math.round(h * 1.2))).replace("{du}", I ? "ft" : "m").replace("{w}", sz(cur.w)).replace("{h}", sz(cur.h)).replace("{u}", u) : "";
    if (cur) preview();
  }
  function store() { try { localStorage.setItem(KEY, JSON.stringify({ l1: $("l1").value, l2: $("l2").value, h: $("h").value, paper: radio("paper"), col: radio("col"), out: $("out").checked })); } catch (e) { /* optional */ } }
  function bytes(cv) { var s = atob(cv.toDataURL("image/jpeg", .9).split(",")[1]), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function makePdf() { return new Blob(pdf(cur.pages.map(function (p) { var cv = pageCanvas(p), r = { bytes: bytes(cv), w: cv.width, h: cv.height, W: p.W, H: p.H }; cv.width = cv.height = 0; return r; })), { type: "application/pdf" }); }
  function doSave() { var u = URL.createObjectURL(makePdf()), a = document.createElement("a"); a.href = u; a.download = t.file + ".pdf"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  function doPrint() {
    var S = SIZES[radio("paper")], f = document.createElement("iframe"), left = cur.pages.length; f.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0"; document.body.appendChild(f);
    var d = f.contentDocument; d.open(); d.write("<!DOCTYPE html><title>" + t.file + "</title><style>@page{size:" + S[0] + "mm " + S[1] + "mm;margin:0}html,body{margin:0}img{display:block;width:" + S[0] + "mm;height:" + (S[1] - .5) + "mm;break-after:page}img:last-child{break-after:auto}</style>"); d.close();
    cur.pages.forEach(function (p) {
      var cv = pageCanvas(p), i = d.createElement("img");
      if (p.W > p.H) { var r = document.createElement("canvas"), c = r.getContext("2d"); r.width = cv.height; r.height = cv.width; c.translate(r.width, 0); c.rotate(Math.PI / 2); c.drawImage(cv, 0, 0); cv = r; } // sideways sheets are turned so every sheet feeds the same way
      i.onload = function () { if (!--left) { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 120000); } };
      i.src = cv.toDataURL("image/png"); d.body.appendChild(i);
    });
  }
  var wasInch = inch();
  root.addEventListener("input", function (e) {
    var n = e.target.name || "";
    if (n === P + "far") $("h").value = e.target.value;
    if (n === P + "paper" && inch() !== wasInch) {
      wasInch = inch(); var fi = Array.prototype.findIndex.call(root.querySelectorAll('input[name="' + P + 'far"]'), function (x) { return x.checked; }), v = num();
      if (fi >= 0) $("h").value = (wasInch ? t.farsIn : t.fars)[fi][0]; else if (!isNaN(v)) $("h").value = +(wasInch ? v / 2.54 : v * 2.54).toFixed(1);
      fars($("h").value);
    }
    if (e.target.id === P + "h") setR("far", $("h").value.trim());
    draw(); store();
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
    if (b.hasAttribute("data-p")) { $("l1").value = b.getAttribute("data-p"); draw(); store(); }
    var a = b.getAttribute("data-a"); if (!a || !cur) return;
    var old = b.textContent; b.textContent = t.busy; b.disabled = true;
    setTimeout(function () { try { (a === "print" ? doPrint : doSave)(); } finally { b.textContent = old; b.disabled = !cur; } }, 30);
  });
  root.__pages = function () { return cur; };
  draw();
})();
