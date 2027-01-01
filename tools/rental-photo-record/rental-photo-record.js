/*!
 * ToolNest Rental Photo Record v1.0.0 - MIT License
 * Turns move-in / move-out photos into one PDF: place, note, red circles on the damage and the
 * date each photo was taken (read from the photo file). Everything stays in this browser.
 * Embed:
 *   <div id="toolnest-rental-photo-record" data-lang="ko"></div><script src=".../rental-photo-record.js"></script>
 */
(function () {
  "use strict";
  var MAXN = 60, PER = 4, PAPER = { ko: [210, 297], ja: [210, 297], en: [215.9, 279.4] };

  // ---- date taken, from the Exif block of a JPEG, HEIC or WebP file. Returns "YYYY-MM-DD HH:MM" or ""
  function taken(b) {
    for (var i = 0; i + 14 < b.length; i++) {
      // a TIFF header: II*\0 or MM\0*, right after "Exif\0\0" (JPEG, HEIC) or an "EXIF" chunk (WebP)
      if (b[i] !== 0x45 || b[i + 1] !== 0x78 && b[i + 1] !== 0x58) continue;
      var tag = String.fromCharCode(b[i], b[i + 1], b[i + 2], b[i + 3]), at = -1;
      if (tag === "Exif" && !b[i + 4] && !b[i + 5]) at = i + 6; else if (tag === "EXIF") at = i + 8;
      if (at < 0) continue;
      var r = tiff(b, at); if (r) return r;
    }
    return "";
  }
  function tiff(b, o) {
    var le = b[o] === 0x49 && b[o + 1] === 0x49 && b[o + 2] === 42, be = b[o] === 0x4d && b[o + 1] === 0x4d && b[o + 3] === 42;
    if (!le && !be) return "";
    function u(p, n) { var v = 0; if (p < 0 || p + n > b.length) return 0; for (var k = 0; k < n; k++) v = v * 256 + b[le ? p + n - 1 - k : p + k]; return v; }
    function find(dir, id) { var n = u(dir, 2); for (var k = 0; k < n && k < 500; k++) { var e = dir + 2 + k * 12; if (u(e, 2) === id) return e; } return 0; }
    var e = find(o + u(o + 4, 4), 0x8769); if (!e) return "";
    var sub = o + u(e + 8, 4), d = find(sub, 0x9003) || find(sub, 0x9004); if (!d) return "";
    var p = o + u(d + 8, 4), s = ""; for (var k = 0; k < 19 && p + k < b.length; k++) s += String.fromCharCode(b[p + k]);
    var m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(s);
    return m && +m[1] > 1980 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? m[1] + "-" + m[2] + "-" + m[3] + " " + m[4] + ":" + m[5] : "";
  }
  function showDate(s, lang) {
    if (!s) return "";
    if (lang === "ko") return s.replace(/-/g, "."); if (lang === "ja") return s.replace(/-/g, "/");
    var h = +s.slice(11, 13), day = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[+s.slice(5, 7) - 1] + " " + +s.slice(8, 10) + ", " + s.slice(0, 4);
    return s.length < 16 ? day : day + " " + (h % 12 || 12) + s.slice(13, 16) + (h < 12 ? " AM" : " PM");
  }
  // picking a place also fills the photos below it that were not set by hand
  function setPlace(list, i, v) { list[i].place = v; list[i].own = 1; for (var k = i + 1; k < list.length && !list[k].own; k++) list[k].place = v; }
  // a tap near an existing circle removes it, any other tap adds one. Coordinates are 0..1
  function toggle(marks, x, y, ratio, r) {
    for (var i = 0; i < marks.length; i++) { var dx = marks[i][0] - x, dy = (marks[i][1] - y) / ratio; if (dx * dx + dy * dy < r * r) { marks.splice(i, 1); return marks; } }
    marks.push([x, y]); return marks;
  }
  function wrap(s, max, W, width) {
    var out = [""], a = s.match(/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]|[^\s\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]+|\s+/g) || [];
    if (/[\uac00-\ud7af]/.test(s)) a = s.match(/\S+|\s+/g); // Korean breaks at spaces
    function add(w) { var k = out.length - 1; if (!out[k] && !w.trim()) return; if (width(out[k] + w) <= W) { out[k] += w; return; } if (out[k].trim()) { out.push(""); return add(w); } Array.from(w).forEach(function (c) { var j = out.length - 1; if (out[j] && width(out[j] + c) > W) out.push(c); else out[j] += c; }); }
    a.forEach(add); out = out.map(function (x) { return x.trim(); }).filter(Boolean);
    if (out.length > max) { out = out.slice(0, max); var l = out[max - 1]; while (l && width(l + "…") > W) l = l.slice(0, -1); out[max - 1] = l + "…"; }
    return out;
  }
  // one page = up to four cells, all in mm
  function layout(n, size, sign) {
    var pages = [], M = 12, G = 6, N = Math.max(1, Math.ceil(n / PER));
    for (var p = 0; p < N; p++) {
      var top = p ? 20 : 42, bottom = size[1] - 14 - (sign && p === N - 1 ? 24 : 0), w = (size[0] - 2 * M - G) / 2, h = (bottom - top - G) / 2, cells = [];
      for (var k = 0; k < PER && p * PER + k < n; k++) cells.push({ i: p * PER + k, x: M + (k % 2) * (w + G), y: top + (k > 1 ? h + G : 0), w: w, h: h });
      pages.push({ n: p + 1, of: N, cells: cells, sign: sign && p === N - 1 ? bottom : 0 });
    }
    return pages;
  }
  // minimal PDF: one JPEG per page. jpgs: [{bytes, w, h, W, H}] (pixels, then mm)
  function pdf(jpgs) {
    var parts = [], len = 0, off = [], enc = function (s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
    function w(s) { var a = typeof s === "string" ? enc(s) : s; parts.push(a); len += a.length; }
    function obj(n, s) { off[n] = len; w(n + " 0 obj\n" + s); }
    var pt = function (mm) { return (mm * 72 / 25.4).toFixed(2); }, N = jpgs.length;
    w("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
    obj(1, "<</Type/Catalog/Pages 2 0 R>>\nendobj\n");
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
  if (typeof module !== "undefined" && module.exports) { module.exports = { taken: taken, showDate: showDate, setPlace: setPlace, toggle: toggle, wrap: wrap, layout: layout, pdf: pdf, PAPER: PAPER }; return; }

  var T = {
    ko: { title: "입주 사진 정리하기", when: ["들어갈 때", "나갈 때"], home: "어느 집인가요?", homeS: "비워 두어도 됩니다", homeP: "예: 햇살빌라 302호",
      pick: "사진 고르기", more: "사진 더 넣기", priv: "사진은 이 기기 밖으로 나가지 않습니다.", empty: "집 사진을 한꺼번에 고르세요. 찍은 순서대로 정리됩니다.",
      places: ["장소 고르기", "현관", "거실", "방", "주방", "욕실", "창문", "베란다", "보일러", "계량기", "기타"], tip: "장소를 고르면 아래 사진에도 같이 들어갑니다.",
      memo: "메모 (예: 문 아래쪽 긁힘)", chips: ["긁힘", "찍힘", "얼룩", "곰팡이", "깨짐", "작동 안 됨"], mark: "눌러서 표시", hint: "하자가 있는 곳을 누르면 빨간 동그라미가 생깁니다. 동그라미를 누르면 지워집니다.",
      close: "다 했어요", del: "사진 빼기", shot: "찍은 날짜", none: "날짜 정보 없음", photo: "사진", sign: "맨 끝에 서명 칸 넣기", sum: "사진 {n}장 · 표시 {m}곳 · PDF {p}쪽",
      make: "PDF 만들기", busy: "만드는 중...", ready: "PDF가 만들어졌습니다", share: "PDF 보내기", save: "PDF 저장", msgL: "같이 보낼 말", copy: "문구 복사", copied: "복사했습니다",
      head: ["입주할 때 집 상태 사진", "집을 비울 때 상태 사진"], made: "정리한 날", dn: "찍은 날짜는 사진 파일에 들어 있는 값입니다.", sg: ["임대인 확인", "임차인 확인", "날짜"],
      msg: ["안녕하세요. {h} 세입자입니다. 입주하면서 찍은 집 상태 사진 {n}장을 정리해 보내드립니다. 확인 부탁드립니다.", "안녕하세요. {h} 세입자입니다. 집을 비우면서 찍은 사진 {n}장을 정리해 보내드립니다. 확인 부탁드립니다."], file: ["입주사진", "퇴거사진"],
      bad: "열 수 없는 파일이 있습니다: ", full: "사진은 " + MAXN + "장까지 넣을 수 있습니다.", dup: "이미 넣은 사진은 건너뛰었습니다.", fail: "PDF를 만들지 못했습니다. 사진 수를 줄여서 다시 해 보세요.",
      keep: "만들던 내용은 이 브라우저에 남아 있어 나중에 이어서 할 수 있습니다. 원본 사진은 지우지 마세요.", nokeep: "이 브라우저에서는 내용이 저장되지 않습니다. 창을 닫기 전에 PDF를 만드세요.", clear: "모두 지우기", sure: "정말 지우려면 한 번 더 누르세요" },
    en: { title: "Rental Photo Record", when: ["Moving in", "Moving out"], home: "Which home is it?", homeS: "You can leave this empty", homeP: "e.g. 12 Oak St, Apt 3B",
      pick: "Choose photos", more: "Add more photos", priv: "Your photos never leave this device.", empty: "Pick all your photos at once. They’re sorted by the time they were taken.",
      places: ["Choose a room", "Entrance", "Living room", "Bedroom", "Kitchen", "Bathroom", "Windows", "Balcony", "Heating / AC", "Meters", "Other"], tip: "Choosing a room also fills in the photos below it.",
      memo: "Note (e.g. scratch near the bottom)", chips: ["Scratch", "Dent", "Stain", "Mold", "Cracked", "Not working"], mark: "Tap to mark", hint: "Tap the damage to add a red circle. Tap a circle to remove it.",
      close: "Done", del: "Remove photo", shot: "Taken", none: "No date in the file", photo: "Photo", sign: "Add signature lines at the end", sum: "{n} photos · {m} marked · {p}-page PDF",
      make: "Make the PDF", busy: "Working...", ready: "Your PDF is ready", share: "Send the PDF", save: "Save the PDF", msgL: "Message to send with it", copy: "Copy message", copied: "Copied",
      head: ["Move-in condition photos", "Move-out condition photos"], made: "Prepared", dn: "Dates come from the photo files.", sg: ["Landlord", "Tenant", "Date"],
      msg: ["Hi, this is the tenant{h}. Attached are {n} photos showing the condition of the home when I moved in. Please confirm you received them.", "Hi, this is the tenant{h}. Attached are {n} photos showing the condition of the home as I moved out. Please confirm you received them."], file: ["move-in-photos", "move-out-photos"],
      bad: "Couldn’t open: ", full: "You can add up to " + MAXN + " photos.", dup: "Skipped photos you already added.", fail: "The PDF couldn’t be made. Try again with fewer photos.",
      keep: "Your work is kept in this browser so you can finish later. Don’t delete the original photos.", nokeep: "This browser can’t keep your work. Make the PDF before you close the page.", clear: "Clear everything", sure: "Tap again to clear" },
    ja: { title: "入居時の写真まとめ", when: ["入居のとき", "退去のとき"], home: "どの部屋ですか?", homeS: "空欄でもかまいません", homeP: "例: ひまわり荘 203号室",
      pick: "写真を選ぶ", more: "写真を追加", priv: "写真がこの端末の外に送られることはありません。", empty: "部屋の写真をまとめて選んでください。撮った順に並びます。",
      places: ["場所を選ぶ", "玄関", "リビング", "洋室・和室", "キッチン", "浴室", "洗面所・トイレ", "窓", "ベランダ", "エアコン・設備", "その他"], tip: "場所を選ぶと、下の写真にも同じ場所が入ります。",
      memo: "メモ(例: ドアの下に傷)", chips: ["すり傷", "へこみ", "汚れ", "カビ", "ひび割れ", "動かない"], mark: "押して印をつける", hint: "傷や汚れのある所を押すと赤い丸がつきます。丸を押すと消えます。",
      close: "完了", del: "写真を外す", shot: "撮影日", none: "日付の情報なし", photo: "写真", sign: "最後に署名欄を入れる", sum: "写真{n}枚・印{m}か所・PDF {p}ページ",
      make: "PDFを作る", busy: "作成中...", ready: "PDFができました", share: "PDFを送る", save: "PDFを保存", msgL: "一緒に送る文", copy: "文をコピー", copied: "コピーしました",
      head: ["入居時の部屋の写真", "退去時の部屋の写真"], made: "作成日", dn: "撮影日は写真ファイルに記録された日時です。", sg: ["貸主・管理会社", "借主", "日付"],
      msg: ["お世話になっております。{h}入居時に撮影した部屋の写真{n}枚をまとめてお送りします。ご確認をお願いいたします。", "お世話になっております。{h}退去時に撮影した部屋の写真{n}枚をまとめてお送りします。ご確認をお願いいたします。"], file: ["入居時写真", "退去時写真"],
      bad: "開けないファイルがあります: ", full: "写真は" + MAXN + "枚まで入れられます。", dup: "すでに入れた写真は飛ばしました。", fail: "PDFを作れませんでした。写真を減らしてもう一度お試しください。",
      keep: "途中の内容はこのブラウザに残るので、あとで続きができます。元の写真は消さないでください。", nokeep: "このブラウザでは内容が保存されません。閉じる前にPDFを作ってください。", clear: "すべて消す", sure: "消すにはもう一度押してください" }
  };
  var ID = "toolnest-rental-photo-record", root = document.getElementById(ID);
  if (!root || root.getAttribute("data-ready")) return;
  root.setAttribute("data-ready", "1");
  var lang = (root.getAttribute("data-lang") || "en").slice(0, 2); if (!T[lang]) lang = "en";
  var t = T[lang], P = "tn-rental-photo-record-", SIZE = PAPER[lang], RAD = .09, RED = "#e02419";
  var F = { ko: "'Noto Sans KR','Noto Sans CJK KR','Apple SD Gothic Neo','Malgun Gothic'", ja: "'Noto Sans JP','Noto Sans CJK JP','Hiragino Sans','Yu Gothic','Meiryo'", en: "Arial,Helvetica,'Noto Sans CJK JP'" }[lang] + ",system-ui,sans-serif";
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var css = "#R{max-width:760px;margin:0 auto;color:#15130c;font:17px/1.55 system-ui,-apple-system,'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic','Hiragino Sans','Noto Sans JP',sans-serif;text-align:left;word-break:" + (lang === "ko" ? "keep-all" : "normal") + "}" +
    "#R *{box-sizing:border-box;min-width:0}#R .y{background:#ffd21f;border-radius:14px;padding:14px}#R h3{font-size:24px;line-height:1.25;margin:2px 0 12px;font-weight:900;color:#15130c}#R .b{background:#fff;border-radius:11px;padding:15px}#R p{margin:0}" +
    "#R .q{font-weight:800;margin:0 0 6px;font-size:16px;display:block}#R small{font-size:13px;color:#5b5545;font-weight:400;margin-left:6px}" +
    "#R .s{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 14px}#R .s label{position:relative;display:block;margin:0;cursor:pointer}#R .s input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}#R .s span{display:flex;align-items:center;justify-content:center;min-height:46px;border:2px solid #d8d3c2;border-radius:9px;font-size:16px;font-weight:700}#R .s input:checked+span{background:#15130c;border-color:#15130c;color:#fff}" +
    "#R :focus-visible,#R .s input:focus-visible+span,#R .pk input:focus-visible+span{outline:3px solid #1257c9;outline-offset:2px}" +
    "#R .t{display:block;width:100%;font-family:inherit;font-size:16px;font-weight:600;line-height:1.3;height:46px;padding:8px 10px;border:2px solid #8b8573;border-radius:8px;background:#fff;color:#15130c;margin:0}#R select.t{font-weight:700}" +
    "#R button{font-family:inherit;font-weight:800;color:#15130c;cursor:pointer}#R button:disabled{opacity:.5}#R .pk{position:relative;display:block;margin:14px 0 8px;cursor:pointer}#R .pk input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}#R .pk span,#R .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;border:2px solid #15130c;border-radius:10px;background:#15130c;color:#fff;font-size:19px;font-weight:800}#R .pk.more span{background:#fff;color:#15130c;font-size:17px}" +
    "#R .c1{text-align:center;font-size:14px;color:#3d382b}#R .e{color:#c8201a;font-weight:700;font-size:15px;margin:8px 0 0;overflow-wrap:anywhere}#R .e:empty{display:none}#R .tip{font-size:14px;color:#5b5545;margin:0 0 8px}" +
    "#R .i{display:grid;grid-template-columns:112px 1fr;gap:10px;border-top:1px solid #e3decd;padding:12px 0}#R .th{position:relative;width:112px;height:112px;padding:0;border:0;border-radius:8px;background:#e9e5d8;overflow:hidden}#R .th canvas{width:112px;height:112px;display:block}#R .th b{position:absolute;left:0;right:0;bottom:0;background:rgba(21,19,12,.78);color:#fff;font-size:12.5px;line-height:1.3;padding:4px 2px;font-weight:700}#R .th i{position:absolute;left:5px;top:5px;min-width:26px;height:26px;padding:0 5px;border-radius:13px;background:#15130c;color:#fff;font:800 14px/26px system-ui,sans-serif}" +
    "#R .fl{display:grid;gap:6px;align-content:start}#R .dt{font-size:13px;color:#5b5545}#R .dt.no{color:#8a4b00;font-weight:700}#R .big{grid-column:1/-1}#R .big canvas{display:block;width:100%;height:auto;border-radius:8px;cursor:crosshair;touch-action:manipulation}#R .big p{font-size:15px;font-weight:700;margin:0 0 8px}" +
    "#R .k{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#R .k button{font-size:15px;min-height:42px;padding:6px 11px;border:2px solid #d8d3c2;border-radius:9px;background:#fff}#R .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#R .two button{min-height:50px;font-size:16px;border:2px solid #15130c;border-radius:9px;background:#fff}#R .two .d{background:#15130c;color:#fff}#R .two .x{border-color:#c8201a;color:#c8201a}" +
    "#R .c{display:flex;gap:8px;align-items:center;font-weight:700;font-size:16px;margin:0 0 10px;min-height:44px;cursor:pointer}#R .c input{width:22px;height:22px;margin:0;flex:none}#R .sum{font-weight:800;text-align:center;margin:0 0 10px}#R .done{margin-top:12px}#R .done .pv{display:block;width:100%;max-width:340px;margin:10px auto 14px;border:1px solid #b9b39f}#R .done .ttl{font-size:20px;font-weight:900;text-align:center}#R .msg{width:100%;font:500 16px/1.5 inherit;font-family:inherit;border:2px solid #8b8573;border-radius:8px;padding:10px;margin:0 0 8px;color:#15130c;background:#fff;resize:vertical}#R .ln{width:100%;min-height:48px;border:2px solid #15130c;border-radius:9px;background:#fff;font-size:16px}" +
    "#R .n2{font-size:14px;color:#3d382b;margin:10px 0 0}#R .clr{background:none;border:0;text-decoration:underline;font-size:14px;padding:10px 0;min-height:44px}#R .hide{display:none!important}";
  root.innerHTML = "<style>" + css.replace(/#R/g, "#" + ID) + '</style><div class="y">' + (root.getAttribute("data-hide-title") ? "" : "<h3>" + t.title + "</h3>") + '<div class="b">' +
    '<div class="s">' + t.when.map(function (x, i) { return '<label><input type="radio" name="' + P + 'w" value="' + i + '"' + (i ? "" : " checked") + "><span>" + x + "</span></label>"; }).join("") + "</div>" +
    '<label class="q" for="' + P + 'h">' + t.home + "<small>" + t.homeS + '</small></label><input class="t" id="' + P + 'h" maxlength="40" autocomplete="off" placeholder="' + esc(t.homeP) + '">' +
    '<label class="pk"><input type="file" accept="image/*" multiple aria-label="' + t.pick + '"><span>' + t.pick + '</span></label><p class="c1">' + t.priv + '</p><p class="c1 em">' + t.empty + '</p><p class="e" role="status"></p></div>' +
    '<div class="b work hide" style="margin-top:12px"><p class="tip">' + t.tip + '</p><div class="list"></div><label class="c"><input type="checkbox" id="' + P + 's">' + t.sign + '</label><p class="sum" aria-live="polite"></p><button type="button" class="go" data-a="make">' + t.make + "</button></div>" +
    '<div class="b done hide"><p class="ttl" tabindex="-1">' + t.ready + '</p><canvas class="pv"></canvas><div class="two"><button type="button" class="d" data-a="share">' + t.share + '</button><button type="button" data-a="save">' + t.save + '</button></div><label class="q" style="margin-top:16px" for="' + P + 'm">' + t.msgL + '</label><textarea class="msg" rows="4" id="' + P + 'm"></textarea><button type="button" class="ln" data-a="copy">' + t.copy + "</button></div>" +
    '<p class="n2 kp hide"></p><button type="button" class="clr hide" data-a="clear">' + t.clear + "</button></div>";

  function q(s) { return root.querySelector(s); }
  var items = [], open = -1, result = null, seq = 1, db = null, keepOk = true;
  function when() { return +q(".s input:checked").value; }
  function home() { return q("#" + P + "h").value.trim(); }
  function err(s) { q(".e").textContent = s || ""; }

  // ---- keep unfinished work in this browser only
  function idb(cb) { try { var r = indexedDB.open(ID, 1); r.onupgradeneeded = function () { r.result.createObjectStore("p", { keyPath: "id" }); }; r.onsuccess = function () { db = r.result; cb(); }; r.onerror = r.onblocked = function () { keepOk = false; cb(); }; } catch (e) { keepOk = false; cb(); } }
  function tx(f) { if (!db) return; try { var x = db.transaction("p", "readwrite"); x.onerror = x.onabort = function () { keepOk = false; foot(); }; f(x.objectStore("p")); if (x.commit) x.commit(); } catch (e) { keepOk = false; } }
  function rec(p) { return { id: p.id, buf: p.buf, w: p.w, h: p.h, key: p.key, taken: p.taken, place: p.place, own: p.own, memo: p.memo, marks: p.marks }; }
  function put(a) { tx(function (s) { a.forEach(function (p) { s.put(rec(p)); }); }); }
  function opts() { try { localStorage.setItem(ID, JSON.stringify({ w: when(), h: q("#" + P + "h").value, s: q("#" + P + "s").checked })); } catch (e) { /* optional */ } }

  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function toBuf(cv, ql) { return new Promise(function (ok, no) { cv.toBlob(function (b) { if (!b) return no(new Error("blob")); var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsArrayBuffer(b); }, "image/jpeg", ql); }); }
  function readFile(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(new Uint8Array(r.result)); }; r.onerror = no; r.readAsArrayBuffer(f); }); }
  function attach(p) { p.url = URL.createObjectURL(new Blob([p.buf], { type: "image/jpeg" })); return load(p.url).then(function (i) { p.img = i; return p; }); }
  async function addFiles(files) {
    var bad = [], add = [], msg = "", have = {}, lab = q(".pk span"), old = lab.textContent; items.forEach(function (p) { have[p.key] = 1; });
    err(""); q(".pk input").disabled = true;
    for (var n = 0; n < files.length; n++) {
      var f = files[n], key = f.name + "|" + f.size + "|" + f.lastModified; lab.textContent = (n + 1) + " / " + files.length;
      if (have[key]) { msg = t.dup; continue; }
      if (items.length + add.length >= MAXN) { msg = t.full; break; }
      var u = URL.createObjectURL(f);
      try {
        var b = await readFile(f), im = await load(u), k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement("canvas"), c = cv.getContext("2d");
        cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k)); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(im, 0, 0, cv.width, cv.height);
        var p = { id: 0, buf: await toBuf(cv, .86), w: cv.width, h: cv.height, key: key, taken: taken(b), place: 0, own: 0, memo: "", marks: [] }; cv.width = cv.height = 0;
        add.push(await attach(p)); have[key] = 1;
      } catch (e) { bad.push(f.name); }
      URL.revokeObjectURL(u);
    }
    add.map(function (p, i) { return [p, i]; }).sort(function (a, b) { return a[0].taken && b[0].taken && a[0].taken !== b[0].taken ? (a[0].taken < b[0].taken ? -1 : 1) : a[1] - b[1]; }).forEach(function (x) { x[0].id = seq++; items.push(x[0]); });
    lab.textContent = old; q(".pk input").disabled = false; q(".pk input").value = "";
    err([bad.length ? t.bad + bad.join(", ") : "", msg].filter(Boolean).join(" ")); put(add); stale(); list();
  }

  function circles(c, p, x, y, w, h) { var r = Math.max(w, h) * RAD; p.marks.forEach(function (m) { c.beginPath(); c.arc(x + m[0] * w, y + m[1] * h, r, 0, 7); c.strokeStyle = "#fff"; c.lineWidth = r * .3; c.stroke(); c.strokeStyle = RED; c.lineWidth = r * .17; c.stroke(); }); }
  function thumb(i) { var p = items[i], cv = q('[data-i="' + i + '"] .th canvas'), c = cv.getContext("2d"), s = 224, k = Math.max(s / p.w, s / p.h), w = p.w * k, h = p.h * k; cv.width = cv.height = s; c.drawImage(p.img, (s - w) / 2, (s - h) / 2, w, h); circles(c, p, (s - w) / 2, (s - h) / 2, w, h); q('[data-i="' + i + '"] .th b').classList.toggle("hide", !!p.marks.length); }
  function bigDraw() { var p = items[open], cv = q(".big canvas"), c = cv.getContext("2d"); cv.width = p.w; cv.height = p.h; c.drawImage(p.img, 0, 0); circles(c, p, 0, 0, p.w, p.h); }
  function list() {
    q(".list").innerHTML = items.map(function (p, i) {
      return '<div class="i" data-i="' + i + '">' + (i === open ? '<div class="big"><p>' + t.hint + '</p><canvas role="img" aria-label="' + t.photo + " " + (i + 1) + '"></canvas><div class="k">' + t.chips.map(function (x) { return '<button type="button" data-chip="' + x + '">' + x + "</button>"; }).join("") + '</div><div class="two"><button type="button" class="d" data-a="close">' + t.close + '</button><button type="button" class="x" data-a="del">' + t.del + "</button></div></div>" : "") +
        '<button type="button" class="th" data-a="open" aria-label="' + t.photo + " " + (i + 1) + ", " + t.mark + '"><canvas></canvas><i>' + (i + 1) + "</i><b>" + t.mark + '</b></button><div class="fl"><p class="dt' + (p.taken ? "" : " no") + '">' + (p.taken ? showDate(p.taken, lang) : t.none) + '</p><select class="t" aria-label="' + t.places[0] + '">' + t.places.map(function (x, k) { return '<option value="' + k + '"' + (k === p.place ? " selected" : "") + ">" + x + "</option>"; }).join("") + '</select><input class="t me" maxlength="60" autocomplete="off" aria-label="' + esc(t.memo) + '" placeholder="' + esc(t.memo) + '" value="' + esc(p.memo) + '"></div></div>';
    }).join("");
    items.forEach(function (_, i) { thumb(i); }); if (open >= 0) bigDraw(); foot();
  }
  function foot() {
    var n = items.length, m = items.reduce(function (a, p) { return a + p.marks.length; }, 0);
    q(".work").classList.toggle("hide", !n); q(".em").classList.toggle("hide", !!n); q(".pk").classList.toggle("more", !!n); q(".pk span").textContent = n ? t.more : t.pick; q(".clr").classList.toggle("hide", !n && !home());
    q(".kp").classList.toggle("hide", !n); q(".kp").textContent = keepOk ? t.keep : t.nokeep;
    q(".sum").textContent = t.sum.replace("{n}", n).replace("{m}", m).replace("{p}", Math.ceil(n / PER)).replace("1 photos", n === 1 ? "1 photo" : "1 photos");
  }
  function stale() { result = null; q(".done").classList.add("hide"); }

  function today() { var d = new Date(), z = function (n) { return ("0" + n).slice(-2); }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  function page(pg) {
    var s = 1400 / SIZE[0], cv = document.createElement("canvas"), c = cv.getContext("2d"), L = 12, R = SIZE[0] - 12; cv.width = 1400; cv.height = Math.round(SIZE[1] * s);
    function font(mm, w) { c.font = w + " " + mm * s + "px " + F; }
    function text(x, y, v, mm, w, col, al) { font(mm, w); c.fillStyle = col || "#15130c"; c.textAlign = al || "left"; c.fillText(v, x * s, y * s); }
    function width(v) { return c.measureText(v).width; }
    c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); c.textBaseline = "alphabetic";
    var ttl = t.head[when()], m = items.reduce(function (a, p) { return a + p.marks.length; }, 0);
    if (pg.n === 1) {
      text(L, 20, ttl, 7.6, 800); if (home()) { font(5, 700); text(L, 28.5, wrap(home(), 1, (R - L) * s, width)[0], 5, 700); }
      text(L, 35.5, t.sum.replace("{n}", items.length).replace("{m}", m).replace("{p}", pg.of).replace("1 photos", items.length === 1 ? "1 photo" : "1 photos") + "  |  " + t.made + " " + showDate(today(), lang), 3.5, 500, "#444");
    } else text(L, 15, ttl + (home() ? " · " + home() : ""), 3.8, 700, "#444");
    c.fillStyle = "#15130c"; c.fillRect(L * s, (pg.n === 1 ? 38.5 : 17) * s, (R - L) * s, .4 * s);
    pg.cells.forEach(function (b) {
      var p = items[b.i], ph = b.h - 21, k = Math.min(b.w / p.w, ph / p.h), w = p.w * k, h = p.h * k, x = b.x + (b.w - w) / 2, y = b.y + (ph - h) / 2;
      c.fillStyle = "#f1efe8"; c.fillRect(b.x * s, b.y * s, b.w * s, ph * s);
      c.save(); c.beginPath(); c.rect(x * s, y * s, w * s, h * s); c.clip(); c.drawImage(p.img, x * s, y * s, w * s, h * s); circles(c, p, x * s, y * s, w * s, h * s); c.restore();
      text(b.x, b.y + ph + 5.4, (b.i + 1) + (p.place ? ". " + t.places[p.place] : "."), 4.4, 800);
      text(b.x + b.w, b.y + ph + 5.2, p.taken ? t.shot + " " + showDate(p.taken, lang) : t.none, 3, 500, p.taken ? "#444" : "#8a4b00", "right");
      font(3.9, 500); wrap(p.memo, 2, b.w * s, width).forEach(function (l, j) { text(b.x, b.y + ph + 11.2 + j * 5.2, l, 3.9, 500); });
    });
    if (pg.sign) { var u = (R - L - 12) / 3; t.sg.forEach(function (x, j) { var a = L + j * (u + 6); text(a, pg.sign + 8, x, 3.6, 700); c.fillRect(a * s, (pg.sign + 20) * s, u * s, .3 * s); }); }
    text(L, SIZE[1] - 7, t.dn, 2.9, 500, "#666"); text(R, SIZE[1] - 7, pg.n + " / " + pg.of, 3.2, 600, "#444", "right");
    return cv;
  }
  function msgText() { var h = home(), n = items.length, w = when(), H = lang === "ko" ? h || (w ? "이번에 집을 비우는" : "이번에 입주한") : lang === "ja" ? (h ? h + "の件です。" : "") : (h ? " at " + h : ""); var s = t.msg[w].replace("{h}", function () { return H; }).replace("{n}", n); return n === 1 && lang === "en" ? s.replace("Attached are 1 photos", "Attached is 1 photo").replace("received them", "received it") : s; }
  async function make(btn) {
    btn.disabled = true; btn.textContent = t.busy; err("");
    await new Promise(function (r) { setTimeout(r, 30); });
    try {
      var pg = layout(items.length, SIZE, q("#" + P + "s").checked), out = [], pv = q(".pv");
      for (var i = 0; i < pg.length; i++) {
        var cv = page(pg[i]); if (!i) { pv.width = 680; pv.height = Math.round(680 * cv.height / cv.width); pv.getContext("2d").drawImage(cv, 0, 0, pv.width, pv.height); }
        out.push({ bytes: new Uint8Array(await toBuf(cv, .85)), w: cv.width, h: cv.height, W: SIZE[0], H: SIZE[1] }); cv.width = cv.height = 0;
      }
      result = new File(pdf(out), t.file[when()] + "_" + today() + ".pdf", { type: "application/pdf" });
      var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [result] })); } catch (e) { /* no sharing */ }
      q('[data-a="share"]').classList.toggle("hide", !can); q(".done .two").style.gridTemplateColumns = can ? "" : "1fr"; q('[data-a="save"]').className = can ? "" : "d";
      q("#" + P + "m").value = msgText(); q(".done").classList.remove("hide"); q(".ttl").focus({ preventScroll: true }); q(".done").scrollIntoView({ block: "start", behavior: "smooth" });
    } catch (e) { err(t.fail); q(".e").scrollIntoView({ block: "center" }); }
    btn.disabled = false; btn.textContent = t.make;
  }
  function save() { var u = URL.createObjectURL(result), a = document.createElement("a"); a.href = u; a.download = result.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }

  root.addEventListener("change", function (e) {
    var x = e.target; if (x.type === "file") { if (x.files.length) addFiles(Array.from(x.files)); return; }
    if (x.tagName === "SELECT") { setPlace(items, +x.closest(".i").getAttribute("data-i"), +x.value); root.querySelectorAll(".list select").forEach(function (s, i) { s.value = items[i].place; }); put(items); stale(); return; }
    if (x.classList.contains("me")) { put([items[+x.closest(".i").getAttribute("data-i")]]); return; }
    if (x.type === "radio" || x.type === "checkbox") { opts(); stale(); }
  });
  root.addEventListener("input", function (e) { var x = e.target; if (x.classList.contains("me")) { items[+x.closest(".i").getAttribute("data-i")].memo = x.value; stale(); } if (x.id === P + "h") { opts(); stale(); foot(); } });
  var armed = 0;
  root.addEventListener("click", function (e) {
    if (e.target.tagName === "CANVAS" && e.target.closest(".big")) { var r = e.target.getBoundingClientRect(), p = items[open], ra = RAD * Math.max(p.w, p.h) / p.w; toggle(p.marks, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, p.w / p.h, ra); bigDraw(); thumb(open); put([p]); stale(); foot(); return; }
    var b = e.target.closest ? e.target.closest("button") : null; if (!b) return;
    var a = b.getAttribute("data-a"), row = b.closest(".i"), i = row ? +row.getAttribute("data-i") : -1;
    if (b.hasAttribute("data-chip")) { var v = b.getAttribute("data-chip"), m = items[i].memo; items[i].memo = (m ? m + (lang === "ja" ? "、" : ", ") + v : v).slice(0, 60); row.querySelector(".me").value = items[i].memo; put([items[i]]); stale(); return; }
    if (a === "open" || a === "close") { open = a === "open" && open !== i ? i : -1; list(); var z = q('[data-i="' + i + '"]'); z.scrollIntoView({ block: "start" }); z.querySelector(".th").focus({ preventScroll: true }); }
    if (a === "del") { var g = items.splice(i, 1)[0]; URL.revokeObjectURL(g.url); tx(function (s) { s.delete(g.id); }); open = -1; stale(); list(); }
    if (a === "make") make(b);
    if (a === "save" && result) save();
    if (a === "share" && result) navigator.share({ files: [result] }).catch(function (x) { if (x && x.name !== "AbortError") save(); });
    if (a === "copy") { var ta = q("#" + P + "m"), ok = function () { b.textContent = t.copied; setTimeout(function () { b.textContent = t.copy; }, 1800); }, old = function () { ta.select(); try { if (document.execCommand("copy")) ok(); } catch (x) { /* text stays selected */ } }; if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(ok, old); else old(); }
    if (a === "clear") {
      if (!armed) { armed = setTimeout(function () { armed = 0; b.textContent = t.clear; }, 4000); b.textContent = t.sure; return; }
      clearTimeout(armed); armed = 0; b.textContent = t.clear; items.forEach(function (p) { URL.revokeObjectURL(p.url); }); items = []; open = -1; q("#" + P + "h").value = ""; tx(function (s) { s.clear(); }); try { localStorage.removeItem(ID); } catch (x) { /* optional */ } err(""); stale(); list();
    }
  });
  try { var o = JSON.parse(localStorage.getItem(ID) || "null"); if (o) { q("#" + P + "h").value = o.h || ""; q("#" + P + "s").checked = !!o.s; if (o.w) root.querySelectorAll(".s input")[1].checked = true; } } catch (e) { /* optional */ }
  foot(); q(".pk input").disabled = true;
  function go() { q(".pk input").disabled = false; }
  idb(function () {
    if (!db) return go();
    try { var g = db.transaction("p").objectStore("p").getAll(); g.onerror = go; g.onsuccess = function () { Promise.all(g.result.map(function (p) { return attach(p).catch(function () { return null; }); })).then(function (a) { items = a.filter(Boolean); items.forEach(function (p) { seq = Math.max(seq, p.id + 1); }); go(); list(); }); }; } catch (e) { go(); }
  });
})();
