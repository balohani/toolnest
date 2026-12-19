/*!
 * ToolNest ID Copy Watermark v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/id-watermark
 *
 * Puts a "for this purpose only" watermark over a photo of an ID card (or any document),
 * lets the user black out parts of it (e.g. the back half of the resident registration number),
 * and saves a new JPG. The photo is redrawn on a canvas, so location and camera data (EXIF)
 * are not carried into the saved file.
 * Runs entirely in the browser: the image is never uploaded.
 *
 * Embed:
 *   <div id="toolnest-id-watermark" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/id-watermark/id-watermark.js"></script>
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var MAX_SIDE = 2400;          // longest side of the saved image, in pixels
  var P = "tn-id-watermark-";

  var T = {
    ko: {
      title: "신분증 사본 워터마크 넣기 (제출용 표시·가리기)",
      drop: "신분증이나 서류 사진을 끌어다 놓거나",
      pick: "사진 선택",
      sample: "견본으로 먼저 해보기",
      sample_name: "연습용 가짜 신분증",
      card: ["신분증 견본 (SAMPLE)", "사진", "이름  홍길동", "번호  900101-1234567", "주소  ○○시 ○○구 견본로 1", "연습용 가짜 견본입니다"],
      where: "제출처",
      where_ph: "예) ○○은행, ○○회사 인사팀",
      purpose: "용도",
      purpose_ph: "예) 계좌 개설, 입사 서류",
      date: "날짜",
      no_other: "'타 용도 사용 불가' 넣기",
      color: "글자 색",
      c_gray: "회색", c_red: "빨강", c_blue: "파랑",
      size: "글자 크기",
      s_small: "작게", s_mid: "보통", s_large: "크게",
      opacity: "진하기",
      mask: "가릴 부분 칠하기",
      mask_on: "칠하는 중 (사진 위를 드래그)",
      undo: "되돌리기",
      clear: "칠한 부분 모두 지우기",
      rotate: "90° 돌리기",
      mask_hint: "주민등록번호 뒷자리처럼 보여 주면 안 되는 곳을 드래그해서 검게 칠하세요.",
      save: "워터마크 넣은 사진 저장",
      saved: "저장했습니다: {name}",
      need_img: "먼저 사진을 선택해 주세요.",
      not_img: "사진 파일(JPG, PNG, WEBP 등)만 넣을 수 있습니다.",
      heic: "아이폰 HEIC 사진은 브라우저에서 열리지 않을 수 있습니다. 사진 앱에서 공유 → JPG로 저장하거나, 화면을 캡처해서 넣어 주세요.",
      load_err: "사진을 열지 못했습니다. 다른 형식으로 저장한 뒤 다시 넣어 주세요.",
      privacy: "사진은 서버로 전송되지 않고 이 브라우저 안에서만 처리됩니다. 저장한 사진에는 촬영 위치 같은 정보가 남지 않습니다.",
      suffix: "제출용",
      file_base: "사본",
      default_line: "제출용",
      no_other_text: "타 용도 사용 불가"
    },
    en: {
      title: "Watermark an ID Copy (\"for this use only\" + redact)",
      drop: "Drop a photo of your ID or document here, or",
      pick: "Choose photo",
      sample: "Try it with a sample first",
      sample_name: "fake practice ID",
      card: ["SAMPLE ID CARD", "Photo", "Name  John Doe", "No.  123-45-6789", "Address  1 Sample St, Springfield", "Fake card for practice"],
      where: "Given to",
      where_ph: "e.g. ACME Bank, HR team at ACME",
      purpose: "Purpose",
      purpose_ph: "e.g. account opening, onboarding",
      date: "Date",
      no_other: "Add \"Not valid for any other use\"",
      color: "Text color",
      c_gray: "Gray", c_red: "Red", c_blue: "Blue",
      size: "Text size",
      s_small: "Small", s_mid: "Medium", s_large: "Large",
      opacity: "Strength",
      mask: "Black out an area",
      mask_on: "Drawing (drag on the photo)",
      undo: "Undo",
      clear: "Remove all blacked-out areas",
      rotate: "Rotate 90°",
      mask_hint: "Drag over anything the recipient should not see, such as an ID number or address.",
      save: "Save watermarked photo",
      saved: "Saved: {name}",
      need_img: "Choose a photo first.",
      not_img: "Only image files (JPG, PNG, WEBP, etc.) are supported.",
      heic: "iPhone HEIC photos may not open in a browser. Share the photo as JPG first, or take a screenshot of it.",
      load_err: "Could not open the photo. Save it in another format and try again.",
      privacy: "Your photo is not uploaded. Everything happens in this browser, and the saved photo carries no location or camera data.",
      suffix: "watermarked",
      file_base: "copy",
      default_line: "Copy for submission only",
      no_other_text: "Not valid for any other use"
    },
    ja: {
      title: "身分証コピーに透かしを入れる(提出用表示・黒塗り)",
      drop: "身分証や書類の写真をドラッグするか",
      pick: "写真を選択",
      sample: "見本で試してみる",
      sample_name: "練習用の偽の身分証",
      card: ["身分証 見本 (SAMPLE)", "写真", "氏名  山田 太郎", "番号  1234 5678 9012", "住所  ○○県○○市見本町1-1", "練習用の偽の見本です"],
      where: "提出先",
      where_ph: "例)○○銀行、○○株式会社 人事部",
      purpose: "用途",
      purpose_ph: "例)口座開設、入社書類",
      date: "日付",
      no_other: "「他の用途には使用不可」を入れる",
      color: "文字の色",
      c_gray: "グレー", c_red: "赤", c_blue: "青",
      size: "文字の大きさ",
      s_small: "小", s_mid: "中", s_large: "大",
      opacity: "濃さ",
      mask: "黒塗りする",
      mask_on: "黒塗り中(写真の上をドラッグ)",
      undo: "元に戻す",
      clear: "黒塗りをすべて消す",
      rotate: "90°回転",
      mask_hint: "マイナンバーや本籍など、見せる必要のない部分をドラッグして黒く塗ってください。",
      save: "透かし入りの写真を保存",
      saved: "保存しました:{name}",
      need_img: "先に写真を選んでください。",
      not_img: "画像ファイル(JPG、PNG、WEBPなど)のみ対応しています。",
      heic: "iPhoneのHEIC写真はブラウザで開けないことがあります。写真アプリからJPGで保存するか、スクリーンショットを撮って入れてください。",
      load_err: "写真を開けませんでした。別の形式で保存してから入れ直してください。",
      privacy: "写真はサーバーに送られず、このブラウザの中だけで処理されます。保存した写真に撮影場所などの情報は残りません。",
      suffix: "提出用",
      file_base: "コピー",
      default_line: "提出用",
      no_other_text: "他の用途には使用不可"
    }
  };

  var COLORS = { gray: [90, 90, 90], red: [220, 38, 38], blue: [37, 99, 235] };
  var SIZES = { small: 0.045, mid: 0.06, large: 0.08 };

  // ------------------------------------------------------------------ core (pure, tested)
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /** "2026-12-20" -> language-specific display date. Bad input -> "". */
  function formatDate(iso, lang) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) return "";
    if (lang === "ko") return m[1] + "." + m[2] + "." + m[3];
    if (lang === "ja") return m[1] + "年" + Number(m[2]) + "月" + Number(m[3]) + "日";
    return m[1] + "-" + m[2] + "-" + m[3];
  }

  function todayIso(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

  /** The one line of watermark text, e.g. "○○은행 계좌 개설 제출용 · 2026.12.20 · 타 용도 사용 불가". */
  function watermarkText(o, lang) {
    if (!T[lang]) lang = "en";
    var t = T[lang];
    var where = clean(o.where), purpose = clean(o.purpose), head;
    if (lang === "en") {
      var who = [where, purpose].filter(Boolean).join(" – ");
      head = who ? "Only for " + who : t.default_line;
    } else {
      head = [where, purpose].filter(Boolean).join(" ");
      head = head ? head + " " + t.suffix : t.default_line;
    }
    var parts = [head];
    var d = formatDate(o.date, lang);
    if (d) parts.push(d);
    if (o.noOther) parts.push(t.no_other_text);
    return parts.join(" · ");
  }

  /** Safe download name: "사본_○○은행_20261220.jpg". */
  function fileName(o, lang) {
    var t = T[lang] || T.en;
    var where = clean(o.where).replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 30);
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(o.date || ""));
    var parts = [t.file_base];
    if (where) parts.push(where);
    if (d) parts.push(d[1] + d[2] + d[3]);
    return parts.join("_") + ".jpg";
  }

  /** Output size: keep aspect, longest side at most MAX_SIDE. */
  function fitSize(w, h, max) {
    max = max || MAX_SIDE;
    if (!(w > 0 && h > 0)) return { w: 0, h: 0 };
    var s = Math.min(1, max / Math.max(w, h));
    return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
  }

  /** Normalized rectangle from two points (any drag direction), clamped to 0..1. */
  function normRect(x1, y1, x2, y2) {
    function c(v) { return Math.max(0, Math.min(1, v)); }
    var a = c(Math.min(x1, x2)), b = c(Math.min(y1, y2)), r = c(Math.max(x1, x2)), d = c(Math.max(y1, y2));
    return { x: a, y: b, w: r - a, h: d - b };
  }

  /** Draw everything onto ctx (canvas already sized w x h). */
  function render(ctx, img, w, h, o, lang) {
    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    if (img) ctx.drawImage(img, 0, 0, w, h);
    ctx.fillStyle = "#111";
    (o.masks || []).forEach(function (m) {
      ctx.fillRect(Math.round(m.x * w), Math.round(m.y * h), Math.max(1, Math.round(m.w * w)), Math.max(1, Math.round(m.h * h)));
    });
    var text = watermarkText(o, lang);
    var px = Math.max(12, Math.round(Math.min(w, h) * (SIZES[o.size] || SIZES.mid)));
    var col = COLORS[o.color] || COLORS.gray;
    var alpha = Math.max(0.1, Math.min(0.9, (o.opacity || 35) / 100));
    ctx.font = "700 " + px + "px system-ui,-apple-system,'Malgun Gothic','Apple SD Gothic Neo','Hiragino Sans','Noto Sans CJK KR',sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(" + col.join(",") + "," + alpha + ")";
    var tw = ctx.measureText(text).width + px * 2;
    var diag = Math.sqrt(w * w + h * h);
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 6);
    var row = 0;
    for (var y = -diag / 2; y <= diag / 2; y += px * 3, row++) {
      var shift = (row % 2) * tw / 2;
      for (var x = -diag / 2 - tw + shift; x <= diag / 2; x += tw) ctx.fillText(text, x, y);
    }
    ctx.restore();
    return { text: text, fontPx: px };
  }

  /** A clearly fake practice card (1600x1000), drawn in the browser. */
  function sampleCard(lang) {
    var t = T[lang] || T.en, c = document.createElement("canvas");
    c.width = 1600; c.height = 1000;
    var x = c.getContext("2d"), f = "system-ui,-apple-system,'Malgun Gothic','Apple SD Gothic Neo','Hiragino Sans',sans-serif";
    x.fillStyle = "#ecf2f8"; x.fillRect(0, 0, 1600, 1000);
    x.strokeStyle = "#788caa"; x.lineWidth = 6;
    x.beginPath(); x.moveTo(80, 40); x.arcTo(1560, 40, 1560, 960, 40); x.arcTo(1560, 960, 40, 960, 40);
    x.arcTo(40, 960, 40, 40, 40); x.arcTo(40, 40, 1560, 40, 40); x.closePath(); x.stroke();
    x.fillStyle = "#1e293b"; x.font = "700 70px " + f; x.textBaseline = "top";
    x.fillText(t.card[0], 100, 90);
    x.fillStyle = "#cbd5e1"; x.fillRect(100, 260, 360, 460);
    x.fillStyle = "#64748b"; x.font = "700 52px " + f; x.textAlign = "center"; x.fillText(t.card[1], 280, 460);
    x.textAlign = "left"; x.fillStyle = "#0f172a";
    x.fillText(t.card[2], 540, 300); x.fillText(t.card[3], 540, 420); x.fillText(t.card[4], 540, 540);
    x.fillStyle = "#64748b"; x.font = "700 36px " + f; x.fillText(t.card[5], 540, 800);
    return c;
  }

  // ------------------------------------------------------------------ UI
  var CSS =
    "." + P + "box{max-width:720px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:12px;padding:22px 12px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 10px;color:#6b7280}" +
    "." + P + "btn2{display:inline-block;margin:4px;padding:9px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "btn2.on{background:#111827;border-color:#111827;color:#fff}" +
    "." + P + "btn2:disabled{opacity:.45;cursor:default}" +
    "." + P + "file{margin:10px 0 0;font-size:14px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "sec{margin:14px 0 0}" +
    "." + P + "grid{display:flex;flex-wrap:wrap;gap:0 14px}" +
    "." + P + "field{display:block;margin:8px 0;flex:1 1 200px}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input[type=text],." + P + "field input[type=date]{width:100%;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "field input[type=range]{width:100%}" +
    "." + P + "chk{display:block;margin:6px 0;font-size:14px;cursor:pointer}" +
    "." + P + "chk input{margin-right:6px;vertical-align:middle}" +
    "." + P + "stage{margin:14px 0 0;text-align:center;background:#f1f5f9;border-radius:10px;padding:8px}" +
    "." + P + "cv{display:block;max-width:100%;height:auto;margin:0 auto;border-radius:6px;touch-action:auto}" +
    "." + P + "cv." + P + "draw{cursor:crosshair;touch-action:none;outline:3px solid #111827}" +
    "." + P + "tools{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;margin:8px 0 0}" +
    "." + P + "hint{font-size:12px;color:#6b7280;margin:6px 0 0;text-align:center}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "msg{margin:10px 0 0;font-size:14px;text-align:center;min-height:1em}" +
    "." + P + "msg.err{color:#b91c1c}" +
    "." + P + "msg.ok{color:#166534}" +
    "." + P + "priv{margin:14px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls.split(" ").map(function (c) { return c === "on" ? c : P + c; }).join(" ");
    if (text != null) e.textContent = text;
    return e;
  }

  var uid = 0;
  function mount(root) {
    if (root.__tnIdwm) return;
    root.__tnIdwm = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang];
    uid++;
    if (!document.getElementById(P + "style")) {
      var st = document.createElement("style");
      st.id = P + "style"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var o = { where: "", purpose: "", date: todayIso(), noOther: true, color: "gray", size: "mid", opacity: 35, masks: [] };
    var img = null, rot = 0, src = null, drawing = false, dragStart = null, live = null;

    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    var drop = el("div", "drop");
    drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = "image/*"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var bSample = el("button", "btn2", t.sample); bSample.type = "button";
    var fileInfo = el("div", "file");
    drop.appendChild(bPick); drop.appendChild(bSample); drop.appendChild(inFile); drop.appendChild(fileInfo);
    box.appendChild(drop);
    var stageSlot = document.createElement("div");
    box.appendChild(stageSlot);

    function field(parent, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); parent.appendChild(f); return input;
    }
    function text(ph) { var i = document.createElement("input"); i.type = "text"; i.placeholder = ph; i.maxLength = 40; return i; }
    function select(opts) {
      var s = document.createElement("select");
      opts.forEach(function (p) { var op = document.createElement("option"); op.value = p[0]; op.textContent = p[1]; s.appendChild(op); });
      return s;
    }
    var sec = el("div", "sec");
    var g1 = el("div", "grid");
    var inWhere = field(g1, t.where, text(t.where_ph));
    var inPurpose = field(g1, t.purpose, text(t.purpose_ph));
    sec.appendChild(g1);
    var g2 = el("div", "grid");
    var inDate = document.createElement("input"); inDate.type = "date"; inDate.value = o.date;
    field(g2, t.date, inDate);
    var selColor = field(g2, t.color, select([["gray", t.c_gray], ["red", t.c_red], ["blue", t.c_blue]]));
    sec.appendChild(g2);
    var g3 = el("div", "grid");
    var selSize = field(g3, t.size, select([["small", t.s_small], ["mid", t.s_mid], ["large", t.s_large]]));
    selSize.value = "mid";
    var inOp = document.createElement("input"); inOp.type = "range"; inOp.min = "15"; inOp.max = "70"; inOp.value = "35";
    field(g3, t.opacity, inOp);
    sec.appendChild(g3);
    var chk = el("label", "chk");
    var inNo = document.createElement("input"); inNo.type = "checkbox"; inNo.checked = true;
    chk.appendChild(inNo); chk.appendChild(document.createTextNode(t.no_other));
    sec.appendChild(chk);
    box.appendChild(sec);

    var stage = el("div", "stage"); stage.style.display = "none";
    var cv = el("canvas", "cv");
    stage.appendChild(cv);
    var tools = el("div", "tools");
    var bMask = el("button", "btn2", t.mask), bUndo = el("button", "btn2", t.undo),
        bClear = el("button", "btn2", t.clear), bRot = el("button", "btn2", t.rotate);
    [bMask, bUndo, bClear, bRot].forEach(function (b) { b.type = "button"; tools.appendChild(b); });
    stage.appendChild(tools);
    stage.appendChild(el("p", "hint", t.mask_hint));
    stageSlot.appendChild(stage);

    var bSave = el("button", "run", t.save); bSave.type = "button"; bSave.disabled = true;
    box.appendChild(bSave);
    var msg = el("div", "msg");
    box.appendChild(msg);
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function say(s, kind) { msg.textContent = s || ""; msg.className = P + "msg" + (kind ? " " + kind : ""); }

    function sync() {
      o.where = inWhere.value; o.purpose = inPurpose.value; o.date = inDate.value; o.noOther = inNo.checked;
      o.color = selColor.value; o.size = selSize.value; o.opacity = Number(inOp.value);
      bUndo.disabled = bClear.disabled = !o.masks.length;
      redraw();
    }

    function buildSource() {
      // Rotated copy of the original photo, scaled down to MAX_SIDE.
      var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
      var turned = rot % 180 !== 0;
      var size = fitSize(turned ? sh : sw, turned ? sw : sh);
      var c = document.createElement("canvas");
      c.width = size.w; c.height = size.h;
      var x = c.getContext("2d");
      x.translate(size.w / 2, size.h / 2);
      x.rotate(rot * Math.PI / 180);
      var dw = turned ? size.h : size.w, dh = turned ? size.w : size.h;
      x.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      src = c;
      cv.width = size.w; cv.height = size.h;
    }

    function redraw() {
      if (!src) return;
      var ctx = cv.getContext("2d");
      var masks = o.masks.slice();
      if (live) masks.push(live);
      render(ctx, src, cv.width, cv.height, { where: o.where, purpose: o.purpose, date: o.date, noOther: o.noOther,
        color: o.color, size: o.size, opacity: o.opacity, masks: masks }, lang);
    }

    function load(file) {
      say("");
      if (!file) return;
      var isHeic = /\.(heic|heif)$/i.test(file.name || "") || /hei[cf]/i.test(file.type || "");
      if (!isHeic && file.type && !/^image\//.test(file.type)) { say(t.not_img, "err"); return; }
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        img = im; rot = 0; o.masks = []; buildSource();
        fileInfo.textContent = (file.name || "") + " · " + (im.naturalWidth) + "×" + (im.naturalHeight);
        stage.style.display = ""; bSave.disabled = false;
        sync();
        URL.revokeObjectURL(url);
      };
      im.onerror = function () { say(isHeic ? t.heic : t.load_err, "err"); URL.revokeObjectURL(url); };
      im.src = url;
    }

    bPick.addEventListener("click", function () { inFile.click(); });
    bSample.addEventListener("click", function () {
      say("");
      img = sampleCard(lang); rot = 0; o.masks = []; buildSource();
      fileInfo.textContent = t.sample_name + " · 1600×1000";
      stage.style.display = ""; bSave.disabled = false;
      sync();
    });
    inFile.addEventListener("change", function () { load(inFile.files && inFile.files[0]); inFile.value = ""; });
    drop.addEventListener("dragover", function (e) { e.preventDefault(); drop.classList.add("on"); });
    drop.addEventListener("dragleave", function () { drop.classList.remove("on"); });
    drop.addEventListener("drop", function (e) {
      e.preventDefault(); drop.classList.remove("on");
      load(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
    });
    [inWhere, inPurpose, inDate, inOp].forEach(function (i) { i.addEventListener("input", sync); });
    [selColor, selSize, inNo, inDate].forEach(function (i) { i.addEventListener("change", sync); });

    function setDrawing(on) {
      drawing = on;
      bMask.textContent = on ? t.mask_on : t.mask;
      bMask.classList.toggle("on", on);
      cv.classList.toggle(P + "draw", on);
    }
    bMask.addEventListener("click", function () { setDrawing(!drawing); });
    bUndo.addEventListener("click", function () { o.masks.pop(); sync(); });
    bClear.addEventListener("click", function () { o.masks = []; sync(); });
    bRot.addEventListener("click", function () {
      if (!img) return;
      rot = (rot + 90) % 360; o.masks = []; buildSource(); sync();
    });

    function pt(e) {
      var r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    }
    cv.addEventListener("pointerdown", function (e) {
      if (!drawing) return;
      e.preventDefault();
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
      dragStart = pt(e); live = normRect(dragStart.x, dragStart.y, dragStart.x, dragStart.y);
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drawing || !dragStart) return;
      var p = pt(e); live = normRect(dragStart.x, dragStart.y, p.x, p.y); redraw();
    });
    function end(e) {
      if (!dragStart) return;
      var p = pt(e), r = normRect(dragStart.x, dragStart.y, p.x, p.y);
      dragStart = null; live = null;
      if (r.w > 0.005 && r.h > 0.005) o.masks.push(r);
      sync();
    }
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", function () { dragStart = null; live = null; redraw(); });

    bSave.addEventListener("click", function () {
      if (!src) { say(t.need_img, "err"); return; }
      live = null; redraw();
      var name = fileName(o, lang);
      cv.toBlob(function (blob) {
        if (!blob) { say(t.load_err, "err"); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        say(t.saved.replace("{name}", name), "ok");
      }, "image/jpeg", 0.92);
    });
  }

  function mountAll() {
    var nodes = document.querySelectorAll("#toolnest-id-watermark, [data-toolnest='id-watermark']");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }

  var api = { version: VERSION, watermarkText: watermarkText, fileName: fileName, formatDate: formatDate,
    fitSize: fitSize, normRect: normRect, render: render, sampleCard: sampleCard, todayIso: todayIso, mount: mount, MAX_SIDE: MAX_SIDE };
  if (typeof window !== "undefined") {
    window.ToolNestIdWatermark = api;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountAll);
    else mountAll();
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
