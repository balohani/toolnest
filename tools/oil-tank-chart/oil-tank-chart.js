/*!
 * ToolNest Oil Tank Chart v1.0.0 - MIT License
 * Turns a dipstick reading into litres/gallons and makes a printable chart for the tank.
 * Only the capacity and the inside height are needed; if the capacity is unknown it is worked
 * out from one delivery (height before, height after, amount delivered).
 * Runs entirely in the browser. Embed:
 *   <div id="toolnest-oil-tank-chart" data-lang="ko"></div><script src=".../oil-tank-chart.js"></script>
 */
(function () {
  "use strict";
  var EMAIL = "ballohani3@gmail.com";
  var T = {
    ko: { title: "기름탱크 눈금표 만들기", shape: "탱크 모양", lie: "옆으로 누운\n둥근 탱크", up: "세워진 탱크\n또는 네모 탱크", know: "탱크 용량을 아시나요?", yes: "압니다", no: "모릅니다",
      d: "탱크 안쪽 높이", d_s: "막대를 넣어 바닥에서 천장까지", cap: "용량", cap_s: "탱크 명판이나 서류에 적힌 숫자", once: "기름 넣는 날 한 번만 적어 두면 됩니다.", h1: "넣기 전 높이", h2: "넣은 뒤 높이", add: "넣은 양", add_s: "전표에 적힌 숫자",
      now: "오늘 잰 높이", pct: "가득 찼을 때의 {p}%", calc: "계산한 용량 약 {c}", sheet: "탱크 옆에 붙일 눈금표", name: "탱크 이름", name_v: "경유 1번 탱크", step: "간격", every: "{s}마다", info: "높이 {d}, 용량 {c}", about: "약 ",
      red: "빨간 글씨는 거의 가득 찬 높이입니다. 기름을 받을 때 넘치지 않게 조심하세요.", ad: "막대로 재기 번거로우신가요? 탱크 레벨게이지 문의", print: "눈금표 인쇄", save: "사진으로 저장", file: "탱크눈금표",
      note: "탱크가 기울었거나 양 끝이 볼록하면 실제 양과 다를 수 있으니 재고 확인용으로만 쓰세요. 뚜껑을 열고 잴 때는 불씨와 정전기를 조심하세요.",
      e_d: "탱크 안쪽 높이를 넣어 주세요.", e_c: "용량을 넣어 주세요.", e_f: "넣은 뒤 높이는 넣기 전보다 높고 탱크 높이보다 낮아야 합니다.", e_n: "오늘 잰 높이가 탱크 높이보다 큽니다.", site: "toolnest-kr.blogspot.com" },
    en: { title: "Fuel Tank Dipstick Chart Maker", shape: "Tank shape", lie: "Round tank\nlying on its side", up: "Upright round\nor square tank", oval: "Oval home\nheating oil tank", know: "Do you know the tank capacity?", yes: "Yes", no: "No",
      d: "Inside height", d_s: "Dipstick reading from floor to top", w: "Inside width", w_s: "Side to side", cap: "Capacity", cap_s: "On the tank plate or paperwork", once: "Write these down once, on a delivery day.", h1: "Height before", h2: "Height after", add: "Amount delivered", add_s: "From the delivery ticket",
      now: "Today's reading", pct: "{p}% of a full tank", calc: "capacity works out to about {c}", sheet: "Chart to post by the tank", name: "Tank name", name_v: "Diesel tank 1", step: "Every", every: "{s}", info: "Height {d}, capacity {c}", about: "about ",
      red: "Red means nearly full. Leave room when filling so the tank does not overflow.", ad: "Tired of the dipstick? Level gauges for farm and industrial tanks", print: "Print the chart", save: "Save as image", file: "tank-chart",
      note: "A tilted tank or domed ends will change the result, so use this for stock checks only. Keep flames and static away when you open the tank.",
      units: "Units", us: "Inches, gallons", me: "cm, litres", p1: "275 gal, tall", p2: "275 gal, flat", p3: "330 gal, tall", preset: "Common sizes",
      e_d: "Enter the inside height.", e_w: "Enter the inside width.", e_c: "Enter the capacity.", e_f: "The height after must be above the height before and within the tank height.", e_n: "Today's reading is higher than the tank.", site: "toolnest-en.blogspot.com" },
    ja: { title: "オイルタンク残量早見表メーカー", shape: "タンクの形", lie: "横置きの\n円筒タンク", up: "縦置き円筒\nまたは角型", know: "タンクの容量は分かりますか?", yes: "分かる", no: "分からない",
      d: "内側の高さ", d_s: "棒を入れて底から天井まで", cap: "容量", cap_s: "銘板や書類に書かれた数字", once: "給油の日に一度だけ記録すれば計算できます。", h1: "給油前の高さ", h2: "給油後の高さ", add: "給油した量", add_s: "伝票に書かれた数字",
      now: "今日測った高さ", pct: "満タンの{p}%", calc: "計算した容量は約{c}", sheet: "タンクの横に貼る早見表", name: "タンク名", name_v: "軽油1号タンク", step: "間隔", every: "{s}ごと", info: "高さ{d}、容量{c}", about: "約",
      red: "赤い字はほぼ満タンの高さです。給油のときはあふれないようご注意ください。", ad: "棒で測るのが面倒な方へ。工場・農場タンク用レベルゲージのお問い合わせ", print: "早見表を印刷", save: "画像で保存", file: "タンク早見表",
      note: "タンクが傾いている場合や、両端がふくらんだ形の場合は、実際の量と差が出ます。在庫確認の目安としてお使いください。ふたを開けて測るときは、火気と静電気にご注意ください。",
      e_d: "内側の高さを入力してください。", e_c: "容量を入力してください。", e_f: "給油後の高さは、給油前より高く、タンクの高さ以下にしてください。", e_n: "今日測った高さがタンクの高さを超えています。", site: "toolnest-jp.blogspot.com" }
  };

  // ---- maths: share of the tank that is full at liquid height h
  function seg(r, h) { h = Math.max(0, Math.min(2 * r, h)); var k = 1 - h / r; return r * r * (Math.acos(k) - k * Math.sqrt(Math.max(0, 1 - k * k))); }
  function frac(shape, h, H, W) {
    h = Math.max(0, Math.min(H, h));
    if (shape === "up") return h / H;
    if (shape === "lie") return seg(H / 2, h) / (Math.PI * H * H / 4);
    var r, s, c;
    if (H >= W) {
      r = W / 2; s = H - W; c = Math.PI * r * r;
      return (h <= r ? seg(r, h) : h <= r + s ? c / 2 + (h - r) * W : c + s * W - seg(r, H - h)) / (c + s * W);
    }
    r = H / 2; return (seg(r, h) + (W - H) * h) / (Math.PI * r * r + (W - H) * H);
  }
  function capacityFrom(shape, H, W, a, b, v) { return v / (frac(shape, b, H, W) - frac(shape, a, H, W)); }
  if (typeof module !== "undefined" && module.exports) { module.exports = { frac: frac, capacityFrom: capacityFrom }; return; }

  var root = document.getElementById("toolnest-oil-tank-chart");
  if (!root || root.getAttribute("data-ready")) return;
  root.setAttribute("data-ready", "1");
  var lang = (root.getAttribute("data-lang") || "en").slice(0, 2); if (!T[lang]) lang = "en";
  var t = T[lang], en = lang === "en", KEY = "toolnest-oil-tank-chart-" + lang;
  var LOC = { ko: "ko-KR", en: "en-US", ja: "ja-JP" }[lang], P = "tn-oil-tank-chart-";
  function br(s) { return s.replace("\n", "<br>"); }
  function seg2(name, items) {
    return '<div class="s">' + items.map(function (x) { return '<label><input type="radio" name="' + P + name + '" value="' + x[0] + '"' + (x[2] ? " checked" : "") + "><span>" + br(x[1]) + "</span></label>"; }).join("") + "</div>";
  }
  function field(id, a, b, unit, v) {
    return '<div class="f" data-f="' + id + '"><label for="' + P + id + '"><b>' + a + "</b>" + (b ? "<small>" + b + "</small>" : "") + '</label><span class="n"><input id="' + P + id + '" inputmode="decimal" autocomplete="off" value="' + v + '"><i data-u="' + unit + '"></i></span></div>';
  }
  var css = "#R{max-width:760px;margin:0 auto;color:#15130c;font:17px/1.55 system-ui,-apple-system,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Hiragino Sans','Noto Sans JP',sans-serif;text-align:left;word-break:" + (lang === "ko" ? "keep-all" : "normal") + "}" +
    "#R *{box-sizing:border-box;min-width:0}#R .y{background:#ffd21f;border-radius:14px;padding:14px}#R h3{font-size:24px;line-height:1.25;margin:2px 0 12px;font-weight:900;color:#15130c}" +
    "#R .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px}#R .b{background:#fff;border-radius:11px;padding:15px}#R .q{font-weight:800;margin:0 0 6px;font-size:16px}" +
    "#R .s{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:7px;margin:0 0 14px}#R .s label{position:relative;display:block;margin:0;cursor:pointer}#R .s input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}" +
    "#R .s span{display:flex;align-items:center;justify-content:center;text-align:center;min-height:50px;height:100%;padding:5px 6px;border:2px solid #d8d3c2;border-radius:9px;font-size:15px;font-weight:700;line-height:1.3}#R .s input:checked+span{background:#15130c;border-color:#15130c;color:#fff}" +
    "#R :focus-visible{outline:3px solid #1257c9;outline-offset:2px}#R .s input:focus-visible+span{outline:3px solid #1257c9;outline-offset:2px}" +
    "#R .f{display:grid;grid-template-columns:minmax(0,1fr) 136px;gap:10px;align-items:center;margin:0 0 10px}#R .f label{margin:0;display:block}#R .f b{font-size:16px}#R small{display:block;font-size:13px;line-height:1.35;color:#5b5545}" +
    "#R .n{display:flex;align-items:center;gap:5px}#R .n i{font-style:normal;font-weight:700;width:30px;flex:none}#R .n input{width:100%;font-family:inherit;font-size:20px;font-weight:800;line-height:1.1;padding:10px 8px;border:2px solid #15130c;border-radius:8px;text-align:right;background:#fff;color:#15130c;margin:0}" +
    "#R .r{text-align:center}#R .r .f{text-align:left}#R svg{display:block;width:100%;max-width:230px;height:auto;margin:2px auto}#R .v{font-size:46px;line-height:1.1;font-weight:900}#R .pc{font-weight:700;font-size:16px}#R .e{color:#c8201a;font-weight:800;margin:4px 0 0}" +
    "#R .k{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}#R .k button{font:700 14px/1.2 inherit;font-family:inherit;padding:11px 12px;min-height:44px;border:2px solid #d8d3c2;border-radius:9px;background:#fff;color:#15130c;cursor:pointer}" +
    "#R .o{display:flex;flex-wrap:wrap;gap:10px 16px;margin:0 0 12px;font-weight:700;font-size:16px}#R .o label{display:flex;align-items:center;gap:7px;margin:0}#R .o input,#R .o select{font-family:inherit;font-size:16px;font-weight:700;min-height:46px;padding:8px 10px;border:2px solid #15130c;border-radius:8px;background:#fff;color:#15130c;margin:0;width:auto}#R .o input{width:190px}" +
    "#R .w{padding:22px 0 0}#R .p{border:3px solid #15130c;padding:14px 14px 0}#R .h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 16px;border-bottom:3px solid #15130c;padding:0 0 8px;margin:0 0 10px}#R .h strong{font-size:23px;font-weight:900}" +
    "#R .c{columns:135px;column-gap:14px;font-size:15px}#R .sc{max-height:440px;overflow-y:auto}#R .c div{display:flex;justify-content:space-between;break-inside:avoid;border-bottom:1px solid #d8d3c2;padding:2px 4px;font-variant-numeric:tabular-nums}#R .c .t{background:#fff3b8}#R .c .x{color:#c8201a}" +
    "#R .m{font-size:14px;color:#5b5545;margin:10px 0 0}#R .a{background:#ffd21f;margin:12px -14px 0;padding:11px 14px;font-weight:800;font-size:15px}#R .a a{color:#15130c;text-decoration:underline;white-space:nowrap}" +
    "#R .z{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0 0}#R .z button{font-family:inherit;font-size:17px;font-weight:800;min-height:54px;border:2px solid #15130c;border-radius:10px;background:#fff;color:#15130c;cursor:pointer}#R .z button:first-child{background:#15130c;color:#fff}#R .hide{display:none!important}";
  var html = "<style>" + css.replace(/#R/g, "#toolnest-oil-tank-chart") + "</style>" +
    '<div class="y">' + (root.getAttribute("data-hide-title") ? "" : "<h3>" + t.title + "</h3>") + '<div class="g"><div class="b">' +
    (en ? '<p class="q">' + t.units + "</p>" + seg2("unit", [["us", t.us, 1], ["me", t.me]]) : "") +
    '<p class="q">' + t.shape + "</p>" + seg2("shape", [["lie", t.lie, 1], ["up", t.up]].concat(en ? [["oval", t.oval]] : [])) +
    (en ? '<div data-f="k"><p class="q">' + t.preset + '</p><div class="k"><button type="button" data-p="44,27,275">' + t.p1 + '</button><button type="button" data-p="27,44,275">' + t.p2 + '</button><button type="button" data-p="44,27,330">' + t.p3 + "</button></div></div>" : "") +
    '<p class="q">' + t.know + "</p>" + seg2("know", [["y", t.yes, 1], ["n", t.no]]) +
    field("d", t.d, t.d_s, "l", en ? 48 : 200) + (en ? field("w", t.w, t.w_s, "l", 27) : "") + field("cap", t.cap, t.cap_s, "v", en ? 1000 : 20000) +
    '<div data-f="un"><p class="m" style="margin:0 0 10px">' + t.once + "</p>" + field("h1", t.h1, "", "l", en ? 12 : 50) + field("h2", t.h2, "", "l", en ? 30 : 120) + field("add", t.add, t.add_s, "v", en ? 460 : 8600) + "</div>" +
    '</div><div class="b r">' + field("now", t.now, "", "l", en ? 20 : 85) +
    '<svg viewBox="0 0 270 210" aria-hidden="true"><defs><clipPath id="' + P + 'c"><path/></clipPath></defs><path data-s="bg" fill="#f1eee2"/><rect data-s="oil" width="270" height="210" fill="#d98a00" clip-path="url(#' + P + 'c)"/><path data-s="rim" fill="none" stroke="#15130c" stroke-width="7"/><path data-s="st" stroke="#c8201a" stroke-width="5"/></svg>' +
    '<div class="v" aria-live="polite"></div><div class="pc"></div><p class="e" role="status"></p></div></div></div>' +
    '<div class="w"><h3>' + t.sheet + '</h3><div class="o"><label>' + t.name + ' <input id="' + P + 'name" maxlength="24"></label><label>' + t.step + ' <select id="' + P + 'step"></select></label></div>' +
    '<div class="p"><div class="h"><strong></strong><span></span></div><div class="sc" tabindex="0"><div class="c"></div></div><p class="m">' + t.red + '</p><div class="a">' + t.ad + ' <a href="mailto:' + EMAIL + '">' + EMAIL + "</a></div></div>" +
    '<div class="z"><button type="button" data-a="print">' + t.print + '</button><button type="button" data-a="save">' + t.save + '</button></div><p class="m">' + t.note + "</p></div>";
  root.innerHTML = html;

  function $(i) { return document.getElementById(P + i); }
  function q(s) { return root.querySelector(s); }
  function radio(n, v) { var e = q('input[name="' + P + n + '"]' + (v ? '[value="' + v + '"]' : ":checked")); return e; }
  function num(i) { var s = String($(i).value).replace(/[０-９．]/g, function (c) { return c === "．" ? "." : String.fromCharCode(c.charCodeAt(0) - 65248); }).replace(/,/g, ""); return parseFloat(s); }
  function n0(x) { return Math.round(x).toLocaleString(LOC); }
  function show(k, on) { var e = q('[data-f="' + k + '"]'); if (e) e.classList.toggle("hide", !on); }
  $("name").value = t.name_v;
  var IDS = ["d", "w", "cap", "h1", "h2", "add", "now", "name"], RAD = ["unit", "shape", "know"];
  var us = function () { return en && radio("unit").value === "us"; };
  var Lu = function () { return us() ? "in" : "cm"; }, Vu = function () { return us() ? "gal" : "L"; };
  function steps(sel) {
    var s = us() ? [0.5, 1, 2] : [1, 2, 5], el = $("step"); el.textContent = "";
    s.forEach(function (x) { var o = document.createElement("option"); o.value = x; o.textContent = t.every.replace("{s}", x + Lu()); el.appendChild(o); });
    el.value = sel && s.indexOf(+sel) >= 0 ? sel : us() ? 1 : 2;
  }
  steps();
  try {
    var sv = JSON.parse(localStorage.getItem(KEY) || "null");
    if (sv) { RAD.forEach(function (n) { var e = sv[n] && radio(n, sv[n]); if (e) e.checked = true; }); IDS.forEach(function (i) { if (sv[i] != null && $(i)) $(i).value = sv[i]; }); steps(sv.step); }
  } catch (e) { /* storage is optional */ }

  var cur = null;
  function outline(shape, H, W) {
    if (shape === "lie") return "M135 12a93 93 0 1 1 0 186a93 93 0 1 1 0-186Z";
    if (shape === "up") return "M55 12H215V198H55Z";
    var h = 93, w = 186 / H * W / 2; if (w > 125) w = 125;
    var r = Math.min(h, w), x = 135 - w, y = 105 - h;
    return "M" + (x + r) + " " + y + "H" + (x + 2 * w - r) + "A" + r + " " + r + " 0 0 1 " + (x + 2 * w) + " " + (y + r) + "V" + (y + 2 * h - r) + "A" + r + " " + r + " 0 0 1 " + (x + 2 * w - r) + " " + (y + 2 * h) + "H" + (x + r) + "A" + r + " " + r + " 0 0 1 " + x + " " + (y + 2 * h - r) + "V" + (y + r) + "A" + r + " " + r + " 0 0 1 " + (x + r) + " " + y + "Z";
  }
  function draw() {
    var shape = radio("shape").value, know = radio("know").value === "y", H = num("d"), W = en ? num("w") : H, C = num("cap"), err = "";
    show("cap", know); show("un", !know); show("w", shape === "oval"); show("k", shape === "oval" && us());
    root.querySelectorAll("[data-u]").forEach(function (e) { e.textContent = e.getAttribute("data-u") === "l" ? Lu() : Vu(); });
    if (!(H > 0 && H <= 2000)) err = t.e_d;
    else if (shape === "oval" && !(W > 0)) err = t.e_w;
    else if (know) { if (!(C > 0)) err = t.e_c; }
    else { var a = num("h1"), b = num("h2"), v = num("add"); if (!(a >= 0 && b > a && b <= H && v > 0)) err = t.e_f; else C = capacityFrom(shape, H, W, a, b, v); }
    var h = num("now"), bad = !err && !(h >= 0 && h <= H), ok = !err && !bad, f = ok ? frac(shape, h, H, W) : 0, path = outline(shape, H || 1, W || 1), y = 198 - 186 * (ok ? h / H : 0);
    q("clipPath path").setAttribute("d", path); q('[data-s="bg"]').setAttribute("d", path); q('[data-s="rim"]').setAttribute("d", path);
    q('[data-s="oil"]').setAttribute("y", y); q('[data-s="st"]').setAttribute("d", "M135 198V" + y);
    q(".v").textContent = ok ? n0(C * f) + " " + Vu() : "-";
    q(".pc").textContent = ok ? t.pct.replace("{p}", Math.round(f * 100)) + (know ? "" : " (" + t.calc.replace("{c}", n0(C) + Vu()) + ")") : "";
    q(".e").textContent = err || (bad ? t.e_n : "");
    q(".h strong").textContent = $("name").value; var box = q(".c"); box.textContent = ""; cur = null;
    root.querySelectorAll("[data-a]").forEach(function (b) { b.disabled = !!err; b.style.opacity = err ? .4 : 1; });
    q(".h span").textContent = "";
    if (err) return;
    var info = t.info.replace("{d}", H + Lu()).replace("{c}", (know ? "" : t.about) + n0(C) + Vu());
    q(".h span").textContent = info;
    var st = +$("step").value; while (H / st > 240) st *= 2;
    var rows = [], big = us() ? 6 : 10;
    for (var i = 1; ; i++) { var x = Math.min(i * st, H), g = frac(shape, x, H, W); rows.push([+x.toFixed(2) + Lu(), n0(C * g) + Vu(), Math.abs(x / big - Math.round(x / big)) < 1e-9, g >= 0.9]); if (i * st >= H - 1e-9) break; }
    var df = document.createDocumentFragment();
    rows.forEach(function (r) { var d = document.createElement("div"), a = document.createElement("b"), b = document.createElement("span"); a.textContent = r[0]; b.textContent = r[1]; d.className = (r[2] ? "t " : "") + (r[3] ? "x" : ""); d.appendChild(a); d.appendChild(b); df.appendChild(d); });
    box.appendChild(df); cur = { name: $("name").value, info: info, rows: rows };
  }
  function save() { try { var s = { step: $("step").value }; RAD.forEach(function (n) { var e = radio(n); if (e) s[n] = e.value; }); IDS.forEach(function (i) { if ($(i)) s[i] = $(i).value; }); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* optional */ } }

  // ---- one A4 sheet, used for both printing and saving
  function sheet() {
    var W = 1240, H = 1754, m = 70, cv = document.createElement("canvas"), c = cv.getContext("2d"), F = "'Noto Sans KR','Noto Sans JP','Malgun Gothic','Apple SD Gothic Neo','Hiragino Sans',system-ui,sans-serif";
    cv.width = W; cv.height = H; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
    function tx(s, x, y, px, wt, col, al, max) { c.font = wt + " " + px + "px " + F; while (max && c.measureText(s).width > max && px > 14) { px -= 1; c.font = wt + " " + px + "px " + F; } c.fillStyle = col || "#15130c"; c.textAlign = al || "left"; c.fillText(s, x, y); }
    tx(cur.name, m, 128, 62, 900, 0, 0, W - 2 * m); tx(cur.info, m, 180, 32, 500, 0, 0, W - 2 * m);
    c.fillStyle = "#15130c"; c.fillRect(m, 204, W - 2 * m, 6);
    var n = cur.rows.length, cols = n <= 60 ? 3 : n <= 110 ? 4 : 5, per = Math.ceil(n / cols), top = 226, bot = 1530, rh = Math.min(46, (bot - top) / per), gap = 26, cw = (W - 2 * m - gap * (cols - 1)) / cols, px = Math.min(30, rh * .72);
    cur.rows.forEach(function (r, i) {
      var x = m + Math.floor(i / per) * (cw + gap), y = top + (i % per) * rh, col = r[3] ? "#c8201a" : "#15130c";
      if (r[2]) { c.fillStyle = "#fff3b8"; c.fillRect(x, y, cw, rh); }
      c.fillStyle = "#cfc9b6"; c.fillRect(x, y + rh - 1, cw, 1);
      tx(r[0], x + 6, y + rh * .74, px, 800, col); tx(r[1], x + cw - 6, y + rh * .74, px, 500, col, "right");
    });
    tx(t.red, m, 1580, 25, 500, "#5b5545", 0, W - 2 * m);
    c.fillStyle = "#ffd21f"; c.fillRect(m, 1604, W - 2 * m, 100); tx(t.ad, m + 20, 1645, 28, 800, 0, 0, W - 2 * m - 40); tx(EMAIL, m + 20, 1687, 32, 900); tx(t.site, W - m - 20, 1687, 22, 500, "#15130c", "right");
    return cv;
  }
  function doPrint() {
    var f = document.createElement("iframe"); f.style.cssText = "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0"; document.body.appendChild(f);
    var d = f.contentDocument; d.open(); d.write('<!DOCTYPE html><title>' + t.file + '</title><style>@page{size:A4;margin:0}body{margin:0}img{display:block;width:210mm;height:296mm}</style>'); d.close();
    var i = d.createElement("img"); i.onload = function () { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 60000); }; i.src = sheet().toDataURL("image/png"); d.body.appendChild(i);
  }
  function doSave() { sheet().toBlob(function (b) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = t.file + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000); }, "image/png"); }

  var last = us();
  root.addEventListener("input", function (e) {
    if (e.target.name === P + "unit" && us() !== last) {
      last = us(); var k = last ? 1 / 2.54 : 2.54, g = last ? 1 / 3.78541 : 3.78541;
      ["d", "w", "h1", "h2", "now"].forEach(function (i) { var v = num(i); if (!isNaN(v)) $(i).value = +(v * k).toFixed(1); }); ["cap", "add"].forEach(function (i) { var v = num(i); if (!isNaN(v)) $(i).value = Math.round(v * g); });
      steps();
    }
    draw(); save();
  });
  root.addEventListener("click", function (e) {
    var p = e.target.getAttribute && e.target.getAttribute("data-p"), a = e.target.getAttribute && e.target.getAttribute("data-a");
    if (p) { p = p.split(","); $("d").value = p[0]; $("w").value = p[1]; $("cap").value = p[2]; radio("know", "y").checked = true; if (num("now") > +p[0]) $("now").value = Math.round(p[0] / 2); draw(); save(); }
    if (a && cur) (a === "print" ? doPrint : doSave)();
  });
  root.__sheet = sheet;
  draw();
})();
