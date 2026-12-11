/*!
 * ToolNest CSV Encoding Converter v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/csv-encoding
 *
 * Fixes garbled (mojibake) CSV/TSV/TXT files by converting their character encoding:
 *   - detects the input encoding (UTF-8, UTF-8 BOM, UTF-16, CP949/EUC-KR, Shift_JIS, EUC-JP, Windows-1252),
 *     shows a preview, and lets the user pick another one per file;
 *   - writes UTF-8 with BOM (opens cleanly in Excel), UTF-8 without BOM, CP949 or Shift_JIS (CP932);
 *   - optional line ending change (CRLF / LF); reports characters the target encoding cannot hold.
 * Several files can be converted at once. Runs entirely in the browser: files are never uploaded.
 *
 * Embed:
 *   <div id="toolnest-csv-encoding" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/csv-encoding/csv-encoding.js"></script>
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var PREVIEW_LINES = 6;
  var MAX_BAD_LIST = 12;

  // ------------------------------------------------------------------ encodings
  // input encodings: id -> [WHATWG label, display name]
  var IN = {
    "utf-8": ["utf-8", "UTF-8"],
    "cp949": ["euc-kr", "CP949 (EUC-KR)"],
    "shift_jis": ["shift_jis", "Shift_JIS (CP932)"],
    "euc-jp": ["euc-jp", "EUC-JP"],
    "utf-16le": ["utf-16le", "UTF-16 LE"],
    "utf-16be": ["utf-16be", "UTF-16 BE"],
    "windows-1252": ["windows-1252", "Windows-1252 (Latin-1)"],
    "gb18030": ["gb18030", "GB18030 (\u7B80\u4F53\u4E2D\u6587)"],
    "big5": ["big5", "Big5 (\u7E41\u9AD4\u4E2D\u6587)"]
  };
  var IN_ORDER = ["utf-8", "cp949", "shift_jis", "euc-jp", "utf-16le", "utf-16be", "windows-1252", "gb18030", "big5"];
  var OUT = ["utf8bom", "utf8", "cp949", "sjis"];
  var OUT_TAG = { utf8bom: "utf8-bom", utf8: "utf8", cp949: "cp949", sjis: "sjis" };
  var OUT_NAME = { utf8bom: "UTF-8 (BOM)", utf8: "UTF-8", cp949: "CP949", sjis: "Shift_JIS" };

  // Characters that look the same but have different code points; used when the target lacks one of them.
  var ALIAS_PAIRS = [
    ["\u301C", "\uFF5E"], ["\u2212", "\uFF0D"], ["\u2016", "\u2225"], ["\u00A2", "\uFFE0"],
    ["\u00A3", "\uFFE1"], ["\u00AC", "\uFFE2"], ["\u2014", "\u2015"], ["\u00A6", "\uFFE4"],
    ["\u00A0", " "], ["\u2011", "-"], ["\u2010", "-"], ["\u30FB", "\u00B7"], ["\u00A5", "\uFFE5"]
  ];
  var ALIAS = {};
  ALIAS_PAIRS.forEach(function (p) {
    if (!ALIAS[p[0]]) ALIAS[p[0]] = [];
    ALIAS[p[0]].push(p[1]);
    if (p[1] !== " " && p[1] !== "-") { if (!ALIAS[p[1]]) ALIAS[p[1]] = []; ALIAS[p[1]].push(p[0]); }
  });

  // Build a reverse table (char -> bytes) for a double-byte encoding by decoding every byte pair once.
  function buildTable(label, leads, trailLo, trailHi, singles) {
    var map = new Map(), dec = new TextDecoder(label);
    for (var b = 0; b < 0x80; b++) map.set(String.fromCharCode(b), [b]);
    if (singles) for (var s = singles[0]; s <= singles[1]; s++) {
      var c1 = dec.decode(new Uint8Array([s]));
      if (c1.length === 1 && c1 !== "\uFFFD" && !map.has(c1)) map.set(c1, [s]);
    }
    var pair = new Uint8Array(2);
    leads.forEach(function (lead) {
      pair[0] = lead;
      for (var tr = trailLo; tr <= trailHi; tr++) {
        pair[1] = tr;
        var ch = dec.decode(pair);
        if (ch.length === 1 && ch !== "\uFFFD" && !map.has(ch)) map.set(ch, [lead, tr]);
      }
    });
    return map;
  }
  var TABLES = {};
  function table(target) {
    if (TABLES[target]) return TABLES[target];
    var leads = [], b;
    if (target === "cp949") {
      for (b = 0x81; b <= 0xFE; b++) leads.push(b);
      TABLES.cp949 = buildTable("euc-kr", leads, 0x41, 0xFE, null);
    } else {
      // Shift_JIS: NEC-selected IBM extensions (lead 0xED-0xEE) last, as the WHATWG encoder does
      for (b = 0x81; b <= 0x9F; b++) leads.push(b);
      for (b = 0xE0; b <= 0xFC; b++) if (b !== 0xED && b !== 0xEE) leads.push(b);
      leads.push(0xED, 0xEE);
      TABLES.sjis = buildTable("shift_jis", leads, 0x40, 0xFC, [0xA1, 0xDF]);
    }
    return TABLES[target];
  }

  // ---------- detection
  var COMMON_HANGUL = null;
  function commonHangul() {
    if (COMMON_HANGUL) return COMMON_HANGUL;
    COMMON_HANGUL = new Set();
    var dec = new TextDecoder("euc-kr"), buf = new Uint8Array(2);
    for (var lead = 0xB0; lead <= 0xC8; lead++) {
      for (var trail = 0xA1; trail <= 0xFE; trail++) {
        buf[0] = lead; buf[1] = trail;
        var ch = dec.decode(buf);
        if (ch.length === 1) COMMON_HANGUL.add(ch);
      }
    }
    return COMMON_HANGUL;
  }
  // Frequent Hangul syllables (from Korean office text). Random byte pairs read as CP949 land on rarer ones.
  var FREQ_HANGUL = new Set("\uAC00\uAC01\uAC04\uAC08\uAC10\uAC11\uAC12\uAC14\uAC15\uAC19\uAC1C\uAC1D\uAC24\uAC31\uAC70\uAC71\uAC74\uAC78\uAC80\uAC81\uAC83\uAC8C\uAC90\uACA0\uACA8\uACA9\uACAC\uACB0\uACB9\uACBC\uACBD\uACC4\uACE0\uACE1\uACE7\uACE8\uACF1\uACF3\uACF5\uACFC\uACFD\uAD00\uAD11\uAD1C\uAD34\uAD50\uAD6C\uAD6D\uAD70\uAD81\uAD8C\uADDC\uADF8\uADFC\uAE00\uAE08\uAE09\uAE30\uAE34\uAE38\uAE40\uAE41\uAE4C\uAE4E\uAE54\uAE68\uAEBC\uAEBE\uAED8\uAF2D\uAF34\uAF64\uAFB8\uAFBC\uAFC9\uAFD4\uB00C\uB010\uB01D\uB04C\uB054\uB05D\uB07C\uB098\uB09C\uB0A0\uB0A8\uB0A9\uB0AB\uB0AC\uB0AE\uB0B4\uB0B8\uB0BC\uB0C5\uB0D0\uB0E5\uB108\uB110\uB118\uB123\uB124\uB137\uB144\uB178\uB179\uB17C\uB192\uB193\uB204\uB208\uB20C\uB215\uB220\uB258\uB274\uB290\uB294\uB298\uB2A5\uB2C8\uB2CC\uB2D8\uB2D9\uB2E4\uB2E5\uB2E8\uB2EC\uB2EE\uB2F4\uB2F5\uB2F9\uB300\uB313\uB354\uB358\uB35C\uB36E\uB370\uB378\uB3C4\uB3C5\uB3C8\uB3CC\uB3D9\uB3FC\uB410\uB418\uB41C\uB420\uB428\uB429\uB450\uB458\uB461\uB4A4\uB4DC\uB4E0\uB4E4\uB4ED\uB4F1\uB514\uB525\uB529\uB52A\uB530\uB54C\uB5A4\uB5A8\uB5BB\uB610\uB611\uB6AB\uB6F0\uB701\uB728\uB729\uB73B\uB744\uB77C\uB77D\uB780\uB78C\uB78D\uB790\uB798\uB7A0\uB7A8\uB7C9\uB7EC\uB7ED\uB7F0\uB7F4\uB7FC\uB800\uB807\uB80C\uB824\uB825\uB828\uB835\uB838\uB839\uB840\uB85C\uB85D\uB860\uB86C\uB8B0\uB8CC\uB8E8\uB8F8\uB8F9\uB958\uB960\uB974\uB978\uB97C\uB984\uB985\uB9AC\uB9B0\uB9B4\uB9BC\uB9BD\uB9C1\uB9C8\uB9C9\uB9CC\uB9CE\uB9D0\uB9DD\uB9DE\uB9E4\uB9E5\uB9E8\uB9F5\uB9F9\uBA38\uBA39\uBA3C\uBA40\uBA48\uBA54\uBA70\uBA74\uBA85\uBA87\uBAA8\uBAA9\uBAAB\uBABB\uBB34\uBB35\uBB36\uBB38\uBB3B\uBB3C\uBB50\uBBC0\uBBF8\uBBFC\uBBFF\uBC00\uBC0B\uBC0D\uBC0F\uBC14\uBC15\uBC16\uBC18\uBC1B\uBC1C\uBC1D\uBC24\uBC29\uBC30\uBC31\uBC84\uBC88\uBC8C\uBC94\uBC95\uBCA0\uBCA4\uBCA8\uBCC0\uBCC4\uBCD1\uBCF4\uBCF5\uBCF8\uBCFC\uBD04\uBD05\uBD09\uBD10\uBD24\uBD80\uBD81\uBD84\uBD88\uBD99\uBE0C\uBE14\uBE44\uBE48\uBE4C\uBE5B\uBE60\uBE68\uBE7C\uBE80\uBF51\uBFD0\uC05C\uC0AC\uC0AD\uC0B0\uC0B4\uC0BC\uC0BD\uC0C1\uC0C8\uC0C9\uC0DD\uC11C\uC11D\uC11E\uC120\uC124\uC131\uC138\uC13C\uC140\uC148\uC149\uC158\uC15C\uC167\uC178\uC18C\uC18D\uC190\uC194\uC1A1\uC1C4\uC1E0\uC1FC\uC218\uC219\uC21C\uC220\uC22B\uC26C\uC27C\uC27D\uC288\uC2A4\uC2A8\uC2B5\uC2B7\uC2B9\uC2DC\uC2DD\uC2E0\uC2E4\uC2EC\uC2ED\uC2F6\uC368\uC37C\uC3DF\uC4F0\uC4F4\uC4F8\uC501\uC529\uC52C\uC544\uC545\uC548\uC54A\uC54C\uC554\uC555\uC558\uC55E\uC560\uC561\uC564\uC571\uC57C\uC57D\uC591\uC5B4\uC5B5\uC5B8\uC5BC\uC5BD\uC5C4\uC5C5\uC5C6\uC5C8\uC5D0\uC5D1\uC5D4\uC5D8\uC5EC\uC5ED\uC5EE\uC5F0\uC5F4\uC5FC\uC600\uC601\uC608\uC61B\uC624\uC625\uC628\uC62C\uC62E\uC635\uC640\uC644\uC654\uC655\uC65C\uC678\uC67C\uC694\uC6A9\uC6B0\uC6B4\uC6B8\uC6C0\uC6C1\uC6C3\uC6CC\uC6D0\uC6D4\uC6E8\uC6F9\uC704\uC708\uC720\uC721\uC724\uC735\uC73C\uC740\uC744\uC74C\uC74D\uC751\uC758\uC774\uC775\uC778\uC77C\uC77D\uC784\uC785\uC787\uC788\uC790\uC791\uC794\uC798\uC7A0\uC7A1\uC7A5\uC7AC\uC7C1\uC800\uC801\uC804\uC810\uC811\uC815\uC81C\uC838\uC84C\uC870\uC874\uC885\uC88B\uC88C\uC8FC\uC900\uC904\uC90D\uC911\uC988\uC989\uC99D\uC9C0\uC9C1\uC9C4\uC9C8\uC9D0\uC9D1\uC9D3\uC9DA\uC9DC\uC9DD\uC9E7\uC9F8\uCABC\uCABD\uCAD3\uCBE4\uCC0D\uCC28\uCC38\uCC3D\uCC3E\uCC44\uCC45\uCC98\uCC99\uCC9C\uCCA0\uCCA8\uCCAB\uCCAD\uCCB4\uCCD0\uCCE4\uCD08\uCD1D\uCD5C\uCD94\uCD95\uCD9C\uCDA4\uCDA5\uCDA9\uCDB0\uCDE8\uCE35\uCE58\uCE59\uCE5C\uCE60\uCE68\uCE69\uCE74\uCE78\uCEE4\uCEF4\uCF00\uCF1C\uCF54\uCFE0\uD034\uD06C\uD070\uD074\uD07C\uD07D\uD0A4\uD0A8\uD0AC\uD0C0\uD0C1\uD0D5\uD0DC\uD0DD\uD0E0\uD0ED\uD130\uD134\uD138\uD14C\uD14D\uD1A0\uD1A1\uD1B5\uD22C\uD234\uD280\uD2B8\uD2B9\uD2BC\uD2C0\uD2C8\uD2F0\uD300\uD305\uD30C\uD30E\uD310\uD328\uD329\uD33D\uD37C\uD398\uD3B8\uD3EC\uD3ED\uD3F0\uD3F4\uD45C\uD478\uD47C\uD480\uD488\uD4E8\uD504\uD508\uD50C\uD53C\uD53D\uD540\uD544\uD551\uD558\uD559\uD55C\uD560\uD568\uD569\uD56D\uD574\uD575\uD588\uD589\uD5A5\uD5C8\uD5D8\uD5E4\uD600\uD601\uD604\uD611\uD614\uD615\uD61C\uD638\uD639\uD640\uD648\uD64D\uD654\uD655\uD658\uD669\uD68C\uD6C4\uD6C8\uD6E8\uD734\uD750\uD754\uD758\uD769\uD76C\uD788\uD78C\uD798".split(""));
  var DAKU_BASE = /[\uFF73\uFF76-\uFF84\uFF8A-\uFF8E]/;
  // how much a decoded text looks like real Korean / Japanese / Chinese
  function cjkScore(text) {
    var set = commonHangul(), score = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i), o = text.charCodeAt(i);
      if (o < 0x80) continue;
      if (o >= 0xAC00 && o <= 0xD7A3) score += FREQ_HANGUL.has(ch) ? 1 : set.has(ch) ? 0.1 : -0.5;
      else if (o >= 0x3040 && o <= 0x30FF) score += 1.5;
      else if (o >= 0x3131 && o <= 0x318E) score -= 1;
      else if (o === 0xFF9E || o === 0xFF9F) score += DAKU_BASE.test(text.charAt(i - 1)) ? 0.6 : -2;
      else if (o >= 0xFF66 && o <= 0xFF9D) score += 0.4;
      else if (o >= 0xFF61 && o <= 0xFF65) score -= 0.5;
      else if (o >= 0x4E00 && o <= 0x9FFF) score += 0.3;
      else if ((o >= 0x0391 && o <= 0x03C9) || (o >= 0x0410 && o <= 0x044F) || (o >= 0x2160 && o <= 0x217F)) score -= 0.5;
      else if (o === 0xFFFD || (o >= 0x80 && o <= 0x9F) || (o >= 0xE000 && o <= 0xF8FF)) score -= 3;
    }
    return score;
  }
  // Western text: accented letters sit alone between ASCII letters; long runs of high bytes are CJK.
  function latinScore(text) {
    var score = 0, run = "", i;
    function flush() {
      if (!run) return;
      var good = /^[\u00C0-\u00FF\u2018\u2019\u201C\u201D\u2013\u2014\u2026\u20AC\u00A0-\u00BF]+$/.test(run);
      if (run.length === 1) score += good ? 1 : -1;
      else if (run.length === 2) score += good ? 0.5 : -1;
      else score -= run.length;
      run = "";
    }
    for (i = 0; i < text.length; i++) {
      var o = text.charCodeAt(i);
      if (o < 0x80) flush(); else run += text.charAt(i);
    }
    flush();
    return score;
  }
  function stripBom(bytes) {
    if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) return { enc: "utf-8", bom: true, body: bytes.subarray(3) };
    if (bytes[0] === 0xFF && bytes[1] === 0xFE) return { enc: "utf-16le", bom: true, body: bytes.subarray(2) };
    if (bytes[0] === 0xFE && bytes[1] === 0xFF) return { enc: "utf-16be", bom: true, body: bytes.subarray(2) };
    return null;
  }
  function looksUtf16(bytes) {
    // no BOM: many zero bytes in even or odd positions
    var n = Math.min(bytes.length, 4000), ev = 0, od = 0;
    if (n < 4) return null;
    for (var i = 0; i + 1 < n; i += 2) { if (bytes[i] === 0) ev++; if (bytes[i + 1] === 0) od++; }
    var half = n / 2;
    if (od > half * 0.3 && ev < half * 0.05) return "utf-16le";
    if (ev > half * 0.3 && od < half * 0.05) return "utf-16be";
    return null;
  }
  // -> {enc, bom, ascii}
  function detect(bytes) {
    var b = stripBom(bytes);
    if (b) return { enc: b.enc, bom: true, ascii: false };
    var u16 = looksUtf16(bytes);
    if (u16) return { enc: u16, bom: false, ascii: false };
    var ascii = true;
    for (var i = 0; i < bytes.length; i++) if (bytes[i] >= 0x80) { ascii = false; break; }
    if (ascii) return { enc: "utf-8", bom: false, ascii: true };
    try { new TextDecoder("utf-8", { fatal: true }).decode(bytes); return { enc: "utf-8", bom: false, ascii: false }; } catch (e) { /* not utf-8 */ }
    // sample the start for speed on big files (cut on a newline so a pair is not split)
    var sample = bytes;
    if (bytes.length > 400000) {
      var cut = 400000;
      while (cut < bytes.length && bytes[cut] !== 0x0A) cut++;
      sample = bytes.subarray(0, cut);
    }
    var best = null;
    [["cp949", "euc-kr"], ["shift_jis", "shift_jis"], ["euc-jp", "euc-jp"]].forEach(function (p) {
      var txt;
      try { txt = new TextDecoder(p[1], { fatal: true }).decode(sample); } catch (e) { return; }
      var s = cjkScore(txt);
      if (!best || s > best.s) best = { s: s, enc: p[0] };
    });
    var lat = latinScore(new TextDecoder("windows-1252").decode(sample));
    if (!best || lat > best.s) best = { s: lat, enc: "windows-1252" };
    return { enc: best.enc, bom: false, ascii: false };
  }

  // decode with a chosen input encoding (BOM removed) -> {text, bad}
  function decode(bytes, enc) {
    var b = stripBom(bytes), body = bytes;
    if (b && (b.enc === enc || (enc === "utf-8" && b.enc === "utf-8"))) body = b.body;
    var text = new TextDecoder(IN[enc] ? IN[enc][0] : enc).decode(body);
    var bad = 0;
    for (var i = text.indexOf("\uFFFD"); i !== -1; i = text.indexOf("\uFFFD", i + 1)) bad++;
    return { text: text, bad: bad };
  }

  // ---------- encoding
  function utf8Bytes(text) { return new TextEncoder().encode(text); }
  // -> {bytes, unmappable: n, list: [{ch, line, count}], similar: n}
  function encode(text, target, opts) {
    opts = opts || {};
    if (opts.eol === "crlf") text = text.replace(/\r\n|\r|\n/g, "\r\n");
    else if (opts.eol === "lf") text = text.replace(/\r\n|\r/g, "\n");
    if (target === "utf8" || target === "utf8bom") {
      var u = utf8Bytes(text);
      if (target === "utf8") return { bytes: u, unmappable: 0, list: [], similar: 0 };
      var out = new Uint8Array(u.length + 3);
      out[0] = 0xEF; out[1] = 0xBB; out[2] = 0xBF; out.set(u, 3);
      return { bytes: out, unmappable: 0, list: [], similar: 0 };
    }
    var map = table(target), buf = new Uint8Array(text.length * 2 + 16), n = 0;
    var bad = 0, similar = 0, seen = new Map(), line = 1;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 0x80) { buf[n++] = c; if (c === 10) line++; continue; }
      var ch = text.charAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < text.length) { ch = text.substr(i, 2); i++; }
      var bs = map.get(ch);
      if (!bs && ALIAS[ch]) {
        for (var a = 0; a < ALIAS[ch].length && !bs; a++) bs = map.get(ALIAS[ch][a]);
        if (bs) similar++;
      }
      if (!bs) {
        bad++;
        var s = seen.get(ch);
        if (s) s.count++; else seen.set(ch, { ch: ch, line: line, count: 1 });
        bs = [0x3F];
      }
      buf[n++] = bs[0];
      if (bs.length > 1) buf[n++] = bs[1];
    }
    var list = [];
    seen.forEach(function (v) { list.push(v); });
    return { bytes: buf.slice(0, n), unmappable: bad, list: list, similar: similar };
  }

  function outName(name, target) {
    var m = /^(.*?)(\.[^.]*)?$/.exec(name || "file.csv");
    var base = m[1] || "file", ext = m[2] || ".csv";
    return base + "_" + OUT_TAG[target] + ext;
  }

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "CSV 인코딩 변환 (한글 깨짐 해결: UTF-8 ↔ CP949·EUC-KR)",
      src: "① CSV 파일 넣기 (여러 개 가능)",
      drop: "CSV·TSV·TXT 파일을 끌어다 놓거나",
      pick: "파일 선택",
      in_enc: "현재 인코딩",
      detected: "자동 감지",
      ascii: "영문·숫자만 있음 (어느 인코딩이든 같음)",
      bom: "BOM 있음",
      preview: "미리보기 (글자가 깨져 보이면 위 '현재 인코딩'을 바꿔 보세요)",
      fffd: "이 인코딩으로 읽을 수 없는 바이트가 {n}개 있습니다. 다른 인코딩을 골라 보세요.",
      remove: "빼기",
      out: "② 바꿀 인코딩",
      o_utf8bom: "UTF-8 (BOM 포함)",
      d_utf8bom: "엑셀에서 더블클릭으로 열 때 한글이 깨지지 않습니다. 대부분 이것을 고르면 됩니다.",
      o_utf8: "UTF-8 (BOM 없음)",
      d_utf8: "웹 서비스 업로드, 프로그래밍, 구글 시트용. 엑셀에서 바로 열면 한글이 깨질 수 있습니다.",
      o_cp949: "CP949 (EUC-KR·ANSI)",
      d_cp949: "옛 프로그램, 관공서·은행·쇼핑몰 관리자 업로드처럼 'EUC-KR'을 요구하는 곳용.",
      o_sjis: "Shift_JIS (CP932)",
      d_sjis: "일본어 윈도우 엑셀이나 일본 시스템에 올릴 때.",
      eol: "줄바꿈",
      eol_keep: "그대로",
      eol_crlf: "CRLF (윈도우)",
      eol_lf: "LF (맥·리눅스)",
      run: "인코딩 변환하기",
      dl_all: "모두 다운로드",
      done: "{n}개 파일을 {enc} 형식으로 바꿨습니다.",
      same: "원래 {enc} 형식이었습니다. 줄바꿈 설정만 적용했습니다.",
      unmap: "{enc}에 없는 문자 {n}개를 ?로 바꿨습니다: {list}",
      unmap_line: "{ch} ({line}행부터 {count}번)",
      unmap_tip: "이모지나 특수 문자를 지키려면 UTF-8로 저장하세요.",
      similar: "모양이 같은 다른 문자로 {n}개를 바꿨습니다 (예: 〜 → ～).",
      download: "다운로드",
      need_input: "먼저 CSV 파일을 넣어 주세요.",
      too_big: "파일이 너무 큽니다 (200MB까지): ",
      reading: "읽는 중…",
      note: "변환된 파일 이름 끝에 _utf8-bom, _cp949 처럼 인코딩이 붙습니다. 쉼표, 따옴표, 열 순서 등 내용은 바꾸지 않고 문자 인코딩과 줄바꿈만 바꿉니다.",
      privacy: "파일은 이 브라우저 안에서만 처리됩니다. 서버로 보내지 않습니다.",
      error: "오류가 발생했습니다: "
    },
    en: {
      title: "CSV Encoding Converter (fix garbled characters, convert to UTF-8)",
      src: "1. Add CSV files (several at once is fine)",
      drop: "Drop CSV, TSV or TXT files here, or",
      pick: "Choose files",
      in_enc: "Current encoding",
      detected: "detected",
      ascii: "Plain English letters and numbers only (same in every encoding)",
      bom: "has BOM",
      preview: "Preview (if the text looks garbled, change “Current encoding” above)",
      fffd: "{n} bytes could not be read with this encoding. Try another one.",
      remove: "Remove",
      out: "2. Convert to",
      o_utf8bom: "UTF-8 with BOM",
      d_utf8bom: "Best for opening in Excel: accents and non-English text display correctly on double-click.",
      o_utf8: "UTF-8 (no BOM)",
      d_utf8: "For uploads to web apps (Shopify, Mailchimp, CRMs), code and Google Sheets.",
      o_cp949: "CP949 (EUC-KR)",
      d_cp949: "Korean Windows / older Korean systems.",
      o_sjis: "Shift_JIS (CP932)",
      d_sjis: "Japanese Windows Excel and Japanese systems.",
      eol: "Line endings",
      eol_keep: "Keep",
      eol_crlf: "CRLF (Windows)",
      eol_lf: "LF (Mac/Linux)",
      run: "Convert encoding",
      dl_all: "Download all",
      done: "Converted {n} file(s) to {enc}.",
      same: "Already {enc}. Only the line ending setting was applied.",
      unmap: "{n} character(s) do not exist in {enc} and became ?: {list}",
      unmap_line: "{ch} (from line {line}, {count}×)",
      unmap_tip: "Save as UTF-8 to keep emoji and special symbols.",
      similar: "{n} character(s) were swapped for a look-alike (e.g. 〜 → ～).",
      download: "Download",
      need_input: "Add a CSV file first.",
      too_big: "File too large (200 MB max): ",
      reading: "Reading…",
      note: "The converted file gets the encoding added to its name, e.g. _utf8 or _utf8-bom. Commas, quotes and column order stay exactly as they were; only the character encoding and line endings change.",
      privacy: "Files are processed in this browser only. Nothing is uploaded.",
      error: "Something went wrong: "
    },
    ja: {
      title: "CSV文字コード変換(文字化け修正:UTF-8 ⇔ Shift_JIS)",
      src: "① CSVファイルを入れる(複数可)",
      drop: "CSV・TSV・TXTファイルをドラッグ&ドロップ、または",
      pick: "ファイルを選択",
      in_enc: "現在の文字コード",
      detected: "自動判定",
      ascii: "半角英数字のみ(どの文字コードでも同じ)",
      bom: "BOM付き",
      preview: "プレビュー(文字化けしている場合は上の「現在の文字コード」を変えてください)",
      fffd: "この文字コードで読めないバイトが{n}個あります。別の文字コードを選んでください。",
      remove: "外す",
      out: "② 変換後の文字コード",
      o_utf8bom: "UTF-8(BOM付き)",
      d_utf8bom: "Excelでダブルクリックして開いても文字化けしません。迷ったらこれを選んでください。",
      o_utf8: "UTF-8(BOMなし)",
      d_utf8: "Webサービスへのアップロード、プログラム、Googleスプレッドシート向け。",
      o_cp949: "CP949(EUC-KR)",
      d_cp949: "韓国語のWindowsやシステム向け。",
      o_sjis: "Shift_JIS(CP932)",
      d_sjis: "Excelの「CSV(コンマ区切り)」と同じ形式。会計ソフトや通販サイトの管理画面などShift_JIS指定のシステム向け。",
      eol: "改行コード",
      eol_keep: "そのまま",
      eol_crlf: "CRLF(Windows)",
      eol_lf: "LF(Mac・Linux)",
      run: "文字コードを変換",
      dl_all: "すべてダウンロード",
      done: "{n}個のファイルを{enc}に変換しました。",
      same: "もともと{enc}でした。改行コードの設定だけ反映しました。",
      unmap: "{enc}にない文字{n}個を?に置き換えました:{list}",
      unmap_line: "{ch}({line}行目から{count}回)",
      unmap_tip: "絵文字や特殊な記号を残すにはUTF-8で保存してください。",
      similar: "見た目が同じ別の文字に{n}個置き換えました(例:〜 → ～)。",
      download: "ダウンロード",
      need_input: "先にCSVファイルを入れてください。",
      too_big: "ファイルが大きすぎます(200MBまで):",
      reading: "読み込み中…",
      note: "変換後のファイル名の末尾に _utf8-bom や _sjis のように文字コードが付きます。カンマ、引用符、列の順番などの中身は変えず、文字コードと改行コードだけを変えます。",
      privacy: "ファイルはこのブラウザの中だけで処理されます。サーバーには送信しません。",
      error: "エラーが発生しました:"
    }
  };
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k] !== undefined ? o[k] : ""; }); }
  function sizeText(n) {
    if (n < 1024) return n + " B";
    if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
    return (n / 1048576).toFixed(1) + " MB";
  }

  // ------------------------------------------------------------------ UI
  var P = "tn-csv-encoding-";
  var CSS =
    "." + P + "box{max-width:760px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "h{font-weight:700;font-size:15px;margin:0 0 6px;color:#111827}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:10px;padding:16px 10px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 8px;color:#6b7280;font-size:14px}" +
    "." + P + "btn2{display:inline-block;margin:2px;padding:8px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "msg{margin:8px 0 0;font-size:13px;color:#b91c1c}" +
    "." + P + "list{display:flex;flex-direction:column;gap:10px;margin:10px 0 0}" +
    "." + P + "item{border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;background:#fcfcfd}" +
    "." + P + "top{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}" +
    "." + P + "name{flex:1 1 200px;min-width:0;font-weight:600;font-size:14px;word-break:break-all;color:#111827}" +
    "." + P + "name small{font-weight:400;color:#6b7280;margin-left:6px}" +
    "." + P + "rm{padding:4px 10px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;color:#6b7280;font-size:12px;cursor:pointer}" +
    "." + P + "enc{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:6px 0 0;font-size:13px;color:#4b5563}" +
    "." + P + "enc select{padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:#fff;color:#111827;max-width:100%}" +
    "." + P + "pvh{margin:8px 0 2px;font-size:12px;color:#6b7280}" +
    "." + P + "pv{margin:0;max-height:150px;overflow:auto;padding:8px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;font-family:ui-monospace,Menlo,Consolas,\"Malgun Gothic\",\"Meiryo\",monospace;font-size:12px;line-height:1.5;white-space:pre;color:#111827}" +
    "." + P + "warn{margin:6px 0 0;font-size:13px;color:#b45309}" +
    "." + P + "res{margin:8px 0 0;font-size:13px;color:#374151;white-space:pre-wrap}" +
    "." + P + "dl1{display:none;margin:8px 0 0;padding:8px 14px;border-radius:8px;background:#16a34a;color:#fff !important;font-size:14px;font-weight:700;text-decoration:none !important;text-align:center}" +
    "." + P + "sec{margin:18px 0 0}" +
    "." + P + "opt{display:flex;gap:8px;align-items:flex-start;margin:6px 0;padding:8px 10px;border:1px solid #e5e7eb;border-radius:10px;cursor:pointer}" +
    "." + P + "opt.on{border-color:#2563eb;background:#eff6ff}" +
    "." + P + "opt input{margin:4px 0 0}" +
    "." + P + "opt b{display:block;font-size:15px;color:#111827}" +
    "." + P + "opt span{display:block;font-size:13px;color:#6b7280}" +
    "." + P + "eol{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;margin:4px 0 0}" +
    "." + P + "eol label{cursor:pointer}" +
    "." + P + "eol input{margin-right:5px}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#b91c1c;white-space:pre-wrap}" +
    "." + P + "sum{display:none;margin:14px 0 0;padding:12px;border-radius:10px;background:#f1f5f9;font-size:14px;white-space:pre-wrap}" +
    "." + P + "dla{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-size:16px;font-weight:700;cursor:pointer}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls.split(" ").map(function (c) { return P + c; }).join(" ");
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function mount(root) {
    if (root.__tnCsvEnc) return;
    root.__tnCsvEnc = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], files = [], seq = 0;

    if (!document.getElementById(P + "style")) {
      var css = document.createElement("style");
      css.id = P + "style"; css.textContent = CSS;
      document.head.appendChild(css);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    // 1. files
    var s1 = el("div"); s1.appendChild(el("p", "h", t.src));
    var drop = el("div", "drop"); drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.multiple = true; inFile.accept = ".csv,.tsv,.txt,.tab,.prn,text/csv,text/plain"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var msg = el("div", "msg");
    drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(msg);
    s1.appendChild(drop);
    var list = el("div", "list"); s1.appendChild(list);
    box.appendChild(s1);

    // 2. target
    var s2 = el("div", "sec"); s2.appendChild(el("p", "h", t.out));
    var target = lang === "en" ? "utf8" : "utf8bom", optEls = {};
    var order = lang === "ja" ? ["utf8bom", "utf8", "sjis", "cp949"] : OUT;
    var gname = P + "tg" + Math.random().toString(36).slice(2, 8);
    order.forEach(function (k) {
      var lab = el("label", "opt" + (k === target ? " on" : "")), r = document.createElement("input");
      r.type = "radio"; r.name = gname; r.value = k; r.checked = k === target;
      var d = document.createElement("div");
      d.appendChild(el("b", null, t["o_" + k])); d.appendChild(el("span", null, t["d_" + k]));
      lab.appendChild(r); lab.appendChild(d); s2.appendChild(lab); optEls[k] = lab;
      r.addEventListener("change", function () {
        target = k;
        Object.keys(optEls).forEach(function (x) { optEls[x].classList.toggle(P + "on", x === k); });
        resetOut();
      });
    });
    var eolBox = el("div"); eolBox.style.marginTop = "12px";
    eolBox.appendChild(el("p", "h", t.eol));
    var eolRow = el("div", "eol"), eol = "keep", ename = gname + "e";
    ["keep", "crlf", "lf"].forEach(function (k) {
      var lab = document.createElement("label"), r = document.createElement("input");
      r.type = "radio"; r.name = ename; r.value = k; r.checked = k === "keep";
      r.addEventListener("change", function () { eol = k; resetOut(); });
      lab.appendChild(r); lab.appendChild(document.createTextNode(t["eol_" + k])); eolRow.appendChild(lab);
    });
    eolBox.appendChild(eolRow); s2.appendChild(eolBox);
    box.appendChild(s2);

    var run = el("button", "run", t.run); run.type = "button";
    var log = el("div", "log");
    var sum = el("div", "sum");
    var dlAll = el("button", "dla", t.dl_all); dlAll.type = "button";
    box.appendChild(run); box.appendChild(log); box.appendChild(sum); box.appendChild(dlAll);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function resetOut() {
      sum.style.display = "none"; dlAll.style.display = "none"; log.textContent = "";
      files.forEach(function (f) {
        if (f.url) { URL.revokeObjectURL(f.url); f.url = null; }
        f.dl.style.display = "none"; f.res.textContent = "";
      });
    }
    function showPreview(f) {
      var d = decode(f.bytes, f.enc);
      f.text = d.text;
      var lines = d.text.split(/\r\n|\r|\n/).slice(0, PREVIEW_LINES).map(function (l) { return l.length > 200 ? l.slice(0, 200) + "\u2026" : l; });
      f.pv.textContent = lines.join("\n");
      f.warn.textContent = d.bad ? fmt(t.fffd, { n: d.bad }) : "";
    }
    function addFile(file) {
      if (file.size > 200 * 1048576) { msg.textContent = t.too_big + file.name; return Promise.resolve(); }
      return file.arrayBuffer().then(function (buf) {
        var bytes = new Uint8Array(buf), det = detect(bytes);
        var f = { id: ++seq, name: file.name, bytes: bytes, enc: det.enc, det: det, url: null };
        var item = el("div", "item"), top = el("div", "top");
        var nm = el("div", "name", file.name); nm.appendChild(el("small", null, sizeText(file.size)));
        var rm = el("button", "rm", t.remove); rm.type = "button";
        top.appendChild(nm); top.appendChild(rm); item.appendChild(top);
        var encRow = el("div", "enc");
        encRow.appendChild(document.createTextNode(t.in_enc));
        var sel = document.createElement("select");
        IN_ORDER.forEach(function (k) {
          var o = document.createElement("option");
          o.value = k; o.textContent = IN[k][1] + (k === det.enc ? " \u00B7 " + t.detected + (det.bom ? ", " + t.bom : "") : "");
          sel.appendChild(o);
        });
        sel.value = det.enc;
        encRow.appendChild(sel);
        if (det.ascii) encRow.appendChild(el("span", null, t.ascii));
        item.appendChild(encRow);
        item.appendChild(el("div", "pvh", t.preview));
        f.pv = el("pre", "pv"); item.appendChild(f.pv);
        f.warn = el("div", "warn"); item.appendChild(f.warn);
        f.res = el("div", "res"); item.appendChild(f.res);
        f.dl = el("a", "dl1", t.download); item.appendChild(f.dl);
        sel.addEventListener("change", function () { f.enc = sel.value; resetOut(); showPreview(f); });
        rm.addEventListener("click", function () {
          resetOut();
          files = files.filter(function (x) { return x !== f; });
          list.removeChild(item);
        });
        showPreview(f);
        files.push(f); list.appendChild(item);
      });
    }
    function addFiles(fl) {
      resetOut(); msg.textContent = "";
      if (!fl || !fl.length) return;
      var arr = Array.prototype.slice.call(fl), p = Promise.resolve();
      msg.textContent = t.reading; msg.style.color = "#6b7280";
      arr.forEach(function (file) { p = p.then(function () { return addFile(file); }); });
      p.then(function () { if (msg.textContent === t.reading) msg.textContent = ""; msg.style.color = ""; })
        .catch(function (e) { msg.style.color = ""; msg.textContent = t.error + (e && e.message ? e.message : e); });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { addFiles(inFile.files); inFile.value = ""; };
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add(P + "on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove(P + "on"); }); });
    drop.addEventListener("drop", function (e) { addFiles(e.dataTransfer.files); });

    run.onclick = function () {
      resetOut();
      if (!files.length) { log.textContent = t.need_input; return; }
      var encName = OUT_NAME[target];
      try {
        files.forEach(function (f) {
          var r = encode(f.text, target, { eol: eol }), lines = [];
          var same = (target === "utf8" && f.enc === "utf-8" && !f.det.bom) || (target === "utf8bom" && f.enc === "utf-8" && f.det.bom) ||
            (target === "cp949" && f.enc === "cp949") || (target === "sjis" && f.enc === "shift_jis");
          if (same && !f.det.ascii) lines.push(fmt(t.same, { enc: encName }));
          if (r.unmappable) {
            var shown = r.list.slice(0, MAX_BAD_LIST).map(function (x) { return fmt(t.unmap_line, x); }).join(", ") + (r.list.length > MAX_BAD_LIST ? " \u2026" : "");
            lines.push(fmt(t.unmap, { enc: encName, n: r.unmappable, list: shown }));
            lines.push(t.unmap_tip);
          }
          if (r.similar) lines.push(fmt(t.similar, { n: r.similar }));
          f.res.textContent = lines.join("\n");
          var blob = new Blob([r.bytes], { type: "text/csv" });
          f.url = URL.createObjectURL(blob);
          f.dl.href = f.url; f.dl.download = outName(f.name, target);
          f.dl.textContent = t.download + ": " + f.dl.download;
          f.dl.style.display = "inline-block";
        });
      } catch (e) {
        log.textContent = t.error + (e && e.message ? e.message : e);
        return;
      }
      sum.textContent = fmt(t.done, { n: files.length, enc: encName });
      sum.style.display = "block";
      if (files.length > 1) dlAll.style.display = "block";
    };
    dlAll.onclick = function () {
      files.forEach(function (f, i) { if (f.url) setTimeout(function () { f.dl.click(); }, i * 400); });
    };
  }

  var api = {
    version: VERSION, detect: detect, decode: decode, encode: encode, outName: outName, mount: mount,
    _table: table, _cjkScore: cjkScore, _latinScore: latinScore, _T: T
  };
  window.ToolNestCsvEncoding = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-csv-encoding, .toolnest-csv-encoding");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
