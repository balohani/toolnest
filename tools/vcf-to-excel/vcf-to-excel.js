/*!
 * ToolNest VCF to Excel v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/vcf-to-excel
 *
 * Turns a contacts file exported from a phone (.vcf / vCard 2.1, 3.0, 4.0) into an Excel sheet:
 * one row per contact, with name, mobile / home / work numbers, email, company, address, birthday and memo
 * in separate columns. Handles the Korean/Japanese text that old Android exports store as
 * QUOTED-PRINTABLE, iPhone custom labels (item1.X-ABLabel) and folded lines.
 * Runs entirely in the browser: the file is never uploaded.
 *
 * Embed:
 *   <div id="toolnest-vcf-to-excel" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/vcf-to-excel/vcf-to-excel.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) only when the Excel file is saved.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var P = "tn-vcf-to-excel-";
  var PREVIEW_ROWS = 5;

  var T = {
    ko: {
      title: "휴대폰 연락처 엑셀로 옮기기 (VCF → 엑셀)",
      drop: "휴대폰에서 내보낸 .vcf 파일을 끌어다 놓거나",
      pick: "VCF 파일 선택",
      sample: "견본으로 먼저 해보기",
      sample_file: "견본_연락처.vcf",
      read: "연락처 {n}개를 읽었습니다.",
      files: "파일: {names}",
      dups: "똑같은 연락처 {n}개는 하나만 남겼습니다.",
      opt_fmt: "전화번호를 010-1234-5678 모양으로 맞추기",
      opt_dup: "똑같은 연락처는 하나만 남기기",
      preview: "미리보기 (앞의 {n}명)",
      save: "엑셀 파일로 저장",
      saved: "저장했습니다: {name} ({n}명)",
      again: "다시 받기",
      none: "연락처를 찾지 못했습니다. 휴대폰 연락처 앱에서 내보낸 .vcf 파일인지 확인해 주세요.",
      not_vcf: "이 도구는 .vcf 파일만 읽습니다. 엑셀 연락처를 휴대폰용 VCF로 바꾸려면 툴네스트의 '엑셀 연락처 VCF 변환'을 써 주세요.",
      load_err: "파일을 열지 못했습니다: ",
      privacy: "파일은 서버로 전송되지 않고 이 브라우저 안에서만 처리됩니다.",
      sheet: "연락처",
      file_base: "연락처",
      cols: { name: "이름", phonetic: "발음", nick: "별명", cell: "휴대폰", home: "집 전화", work: "회사 전화", fax: "팩스", other: "기타 전화",
        email: "이메일", org: "회사", title: "직책", addr: "주소", zip: "우편번호", bday: "생일", url: "웹사이트", group: "그룹", note: "메모" }
    },
    en: {
      title: "Phone Contacts to Excel (VCF → Excel)",
      drop: "Drop the .vcf file exported from your phone here, or",
      pick: "Choose VCF file",
      sample: "Try it with a sample first",
      sample_file: "sample_contacts.vcf",
      read: "Read {n} contacts.",
      files: "File: {names}",
      dups: "{n} identical contacts were kept only once.",
      opt_fmt: "Tidy phone numbers (spaces and dashes)",
      opt_dup: "Keep identical contacts only once",
      preview: "Preview (first {n})",
      save: "Save as Excel file",
      saved: "Saved: {name} ({n} contacts)",
      again: "Download again",
      none: "No contacts found. Make sure this is a .vcf file exported from your phone's Contacts app.",
      not_vcf: "This tool reads .vcf files only.",
      load_err: "Could not open the file: ",
      privacy: "Your file is not uploaded. Everything happens in this browser.",
      sheet: "Contacts",
      file_base: "contacts",
      cols: { name: "Name", phonetic: "Phonetic name", nick: "Nickname", cell: "Mobile", home: "Home phone", work: "Work phone", fax: "Fax", other: "Other phone",
        email: "Email", org: "Company", title: "Job title", addr: "Address", zip: "ZIP", bday: "Birthday", url: "Website", group: "Group", note: "Notes" }
    },
    ja: {
      title: "スマホの連絡先をエクセルに変換(VCF → Excel)",
      drop: "スマホから書き出した .vcf ファイルをここにドロップ、または",
      pick: "VCFファイルを選ぶ",
      sample: "見本で試してみる",
      sample_file: "見本_連絡先.vcf",
      read: "連絡先を{n}件読み込みました。",
      files: "ファイル: {names}",
      dups: "まったく同じ連絡先{n}件は1件にまとめました。",
      opt_fmt: "電話番号を 090-1234-5678 の形にそろえる",
      opt_dup: "まったく同じ連絡先は1件にまとめる",
      preview: "プレビュー(先頭{n}件)",
      save: "エクセルファイルで保存",
      saved: "保存しました: {name}({n}件)",
      again: "もう一度ダウンロード",
      none: "連絡先が見つかりませんでした。スマホの連絡先アプリから書き出した .vcf ファイルか確認してください。",
      not_vcf: "このツールが読めるのは .vcf ファイルだけです。",
      load_err: "ファイルを開けませんでした: ",
      privacy: "ファイルはサーバーに送信されず、このブラウザの中だけで処理されます。",
      sheet: "連絡先",
      file_base: "連絡先",
      cols: { name: "名前", phonetic: "ふりがな", nick: "ニックネーム", cell: "携帯", home: "自宅", work: "勤務先", fax: "FAX", other: "その他の電話",
        email: "メール", org: "会社", title: "役職", addr: "住所", zip: "郵便番号", bday: "誕生日", url: "Webサイト", group: "グループ", note: "メモ" }
    }
  };

  // ------------------------------------------------------------------ text decoding
  function decodeBytes(bytes, lang) {
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) bytes = bytes.subarray(3);
    try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (e) { /* not UTF-8 */ }
    var order = lang === "ja" ? ["shift_jis", "euc-kr"] : ["euc-kr", "shift_jis"];
    for (var i = 0; i < order.length; i++) {
      try { return new TextDecoder(order[i], { fatal: true }).decode(bytes); } catch (e) { /* next */ }
    }
    return new TextDecoder("utf-8").decode(bytes);
  }
  function decodeQP(str, charset) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (c === "=" && /^[0-9A-Fa-f]{2}$/.test(str.substr(i + 1, 2))) { bytes.push(parseInt(str.substr(i + 1, 2), 16)); i += 2; }
      else if (c === "=" && i === str.length - 1) { /* soft break left over */ }
      else {
        var code = c.charCodeAt(0);
        if (code < 128) bytes.push(code);
        else { var enc = new TextEncoder().encode(c); for (var k = 0; k < enc.length; k++) bytes.push(enc[k]); }
      }
    }
    var cs = (charset || "utf-8").toLowerCase();
    try { return new TextDecoder(cs).decode(new Uint8Array(bytes)); }
    catch (e) { return new TextDecoder("utf-8").decode(new Uint8Array(bytes)); }
  }

  // ------------------------------------------------------------------ vCard parsing
  function unfold(text) {
    var raw = text.split(/\r\n|\r|\n/), out = [], qpOpen = false;
    for (var i = 0; i < raw.length; i++) {
      var line = raw[i];
      if (qpOpen && out.length) {
        out[out.length - 1] = out[out.length - 1].slice(0, -1) + line.replace(/^[ \t]+/, "");
      } else if (/^[ \t]/.test(line) && out.length) {
        out[out.length - 1] += line.slice(1);
      } else {
        out.push(line);
      }
      var last = out[out.length - 1] || "";
      var head = last.split(":")[0] || "";
      qpOpen = /QUOTED-PRINTABLE/i.test(head) && /=$/.test(last) && last.indexOf(":") >= 0;
    }
    return out;
  }
  function splitNameValue(line) {
    var q = false;
    for (var i = 0; i < line.length; i++) {
      var c = line[i];
      if (c === '"') q = !q;
      else if (c === ":" && !q) return [line.slice(0, i), line.slice(i + 1)];
    }
    return null;
  }
  function parseLine(line) {
    var nv = splitNameValue(line);
    if (!nv) return null;
    var parts = nv[0].split(";");
    var name = parts[0], group = "";
    var dot = name.lastIndexOf(".");
    if (dot >= 0) { group = name.slice(0, dot).toLowerCase(); name = name.slice(dot + 1); }
    var params = { types: [] };
    for (var i = 1; i < parts.length; i++) {
      var p = parts[i], eq = p.indexOf("=");
      if (eq < 0) { params.types.push(p.toLowerCase()); continue; }
      var k = p.slice(0, eq).toUpperCase(), v = p.slice(eq + 1).replace(/^"|"$/g, "");
      if (k === "TYPE") v.split(",").forEach(function (x) { if (x) params.types.push(x.toLowerCase()); });
      else params[k] = v;
    }
    if (params.types.indexOf("quoted-printable") >= 0) params.ENCODING = "QUOTED-PRINTABLE";
    var value = nv[1];
    if (/^quoted-printable$/i.test(params.ENCODING || "")) value = decodeQP(value, params.CHARSET);
    return { name: name.toUpperCase(), group: group, params: params, value: value };
  }
  function splitEsc(v, sep) {
    var out = [], cur = "";
    for (var i = 0; i < v.length; i++) {
      var c = v[i];
      if (c === "\\" && i + 1 < v.length) { cur += c + v[i + 1]; i++; }
      else if (c === sep) { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  function unesc(v) {
    return v.replace(/\\(.)/g, function (_, c) { return c === "n" || c === "N" ? "\n" : c; }).trim();
  }

  var APPLE = { mobile: "cell", iphone: "cell", home: "home", work: "work", main: "work", homefax: "fax", workfax: "fax", otherfax: "fax", pager: "other", other: "other" };
  var LABEL_WORDS = [
    [/휴대|핸드폰|携帯|mobile|cell/i, "cell"], [/팩스|fax|ファックス/i, "fax"],
    [/회사|직장|사무실|勤務|会社|work|office/i, "work"], [/집|자택|自宅|home/i, "home"]
  ];
  function phoneKind(types, label, number, lang) {
    var t = types.join(",");
    if (/fax/.test(t)) return "fax";
    if (/cell|mobile|iphone/.test(t)) return "cell";
    if (/work/.test(t)) return "work";
    if (/home/.test(t)) return "home";
    if (label) {
      var m = /_\$!<(.+)>!\$_/.exec(label);
      if (m && APPLE[m[1].toLowerCase()]) return APPLE[m[1].toLowerCase()];
      for (var i = 0; i < LABEL_WORDS.length; i++) if (LABEL_WORDS[i][0].test(label)) return LABEL_WORDS[i][1];
    }
    var d = digits(number);
    if (/^(8210|010|01[16789])/.test(d) && lang !== "ja") return "cell";
    if (/^(81[789]0|0[789]0)/.test(d) && lang === "ja") return "cell";
    return "other";
  }
  function digits(s) { return String(s || "").replace(/[^0-9]/g, ""); }

  function fmtPhone(raw, lang) {
    var s = String(raw || "").trim();
    if (!s) return s;
    if (/[a-z;,]/i.test(s.replace(/^tel:/i, "")) || /[pw#*]/i.test(s)) return s.replace(/^tel:/i, "");
    s = s.replace(/^tel:/i, "");
    var plus = /^\s*\+/.test(s), d = digits(s);
    if (lang === "ko") {
      if (plus && d.indexOf("82") === 0) d = "0" + d.slice(2);
      else if (plus) return s;
      if (/^02\d{7,8}$/.test(d)) return d.length === 9 ? d.replace(/^(02)(\d{3})(\d{4})$/, "$1-$2-$3") : d.replace(/^(02)(\d{4})(\d{4})$/, "$1-$2-$3");
      if (/^01\d{8,9}$/.test(d) || /^0[3-6]\d\d{7,8}$/.test(d) || /^070\d{7,8}$/.test(d)) return d.length === 10 ? d.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3") : d.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3");
      if (/^050\d{9}$/.test(d)) return d.replace(/^(\d{4})(\d{4})(\d{4})$/, "$1-$2-$3");
      if (/^1[5-9]\d{6}$/.test(d)) return d.replace(/^(\d{4})(\d{4})$/, "$1-$2");
      return s;
    }
    if (lang === "ja") {
      if (plus && d.indexOf("81") === 0) d = "0" + d.slice(2);
      else if (plus) return s;
      if (/^0[5789]0\d{8}$/.test(d)) return d.replace(/^(\d{3})(\d{4})(\d{4})$/, "$1-$2-$3");
      if (/^0120\d{6}$/.test(d)) return d.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1-$2-$3");
      if (/^0[36]\d{8}$/.test(d)) return d.replace(/^(\d{2})(\d{4})(\d{4})$/, "$1-$2-$3");
      return s;
    }
    return s.replace(/\s+/g, " ");
  }
  function fmtDate(v) {
    v = String(v || "").trim();
    var m;
    if ((m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(v))) return m[1] + "-" + m[2] + "-" + m[3];
    if ((m = /^--(\d{2})-?(\d{2})/.exec(v))) return m[1] + "-" + m[2];
    return v;
  }

  // -> [{name, phonetic, nick, phones:[{kind, value}], emails:[], org, title, addr, zip, bday, url, group, note}]
  function parseVcf(text, lang) {
    lang = lang || "ko";
    var lines = unfold(text), cards = [], cur = null, depth = 0;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (!line.trim()) continue;
      if (/^BEGIN:VCARD\s*$/i.test(line)) { depth++; if (depth === 1) cur = { props: [], labels: {} }; continue; }
      if (/^END:VCARD\s*$/i.test(line)) { depth = Math.max(0, depth - 1); if (depth === 0 && cur) { cards.push(cur); cur = null; } continue; }
      if (!cur || depth !== 1) continue;
      var p = parseLine(line);
      if (!p) continue;
      if (p.name === "X-ABLABEL" && p.group) cur.labels[p.group] = p.value;
      cur.props.push(p);
    }
    return cards.map(function (c) { return toContact(c, lang); }).filter(function (c) {
      return c.name || c.phones.length || c.emails.length || c.org;
    });
  }
  function toContact(card, lang) {
    var c = { name: "", phonetic: "", nick: "", phones: [], emails: [], org: "", title: "", addr: "", zip: "", bday: "", url: "", group: "", note: "" };
    var fn = "", n = null, ph = { first: "", last: "", sort: "" };
    var eastern = lang !== "en";
    card.props.forEach(function (p) {
      var v = p.value;
      switch (p.name) {
        case "FN": if (!fn) fn = unesc(v); break;
        case "N": if (!n) n = splitEsc(v, ";").map(unesc); break;
        case "NICKNAME": if (!c.nick) c.nick = unesc(v); break;
        case "X-PHONETIC-FIRST-NAME": ph.first = unesc(v); break;
        case "X-PHONETIC-LAST-NAME": ph.last = unesc(v); break;
        case "SORT-STRING": ph.sort = unesc(v); break;
        case "TEL": {
          var num = unesc(v).replace(/^tel:/i, "");
          if (!num) break;
          c.phones.push({ kind: phoneKind(p.params.types, card.labels[p.group], num, lang), value: num });
          break;
        }
        case "EMAIL": { var e = unesc(v).replace(/^mailto:/i, ""); if (e && c.emails.indexOf(e) < 0) c.emails.push(e); break; }
        case "ORG": if (!c.org) c.org = splitEsc(v, ";").map(unesc).filter(Boolean).join(" "); break;
        case "TITLE": if (!c.title) c.title = unesc(v); break;
        case "ADR": {
          if (c.addr) break;
          var a = splitEsc(v, ";").map(unesc); // pobox, ext, street, locality, region, postal, country
          while (a.length < 7) a.push("");
          var parts = eastern ? [a[6] && !/^(대한민국|한국|korea|south korea|日本|japan)$/i.test(a[6]) ? a[6] : "", a[4], a[3], a[2], a[1], a[0]]
                              : [a[0], a[1], a[2], a[3], a[4], a[6]];
          c.addr = parts.filter(Boolean).join(eastern ? " " : ", ").replace(/\s*\n\s*/g, " ");
          c.zip = a[5];
          break;
        }
        case "BDAY": if (!c.bday) c.bday = fmtDate(v); break;
        case "URL": if (!c.url) c.url = unesc(v); break;
        case "CATEGORIES": if (!c.group) c.group = splitEsc(v, ",").map(unesc).filter(function (x) { return x && !/^(mycontacts|starred in android|my contacts)$/i.test(x); }).join(", "); break;
        case "NOTE": if (!c.note) c.note = unesc(v); break;
      }
    });
    var fromN = "";
    if (n) {
      var fam = n[0] || "", giv = n[1] || "", mid = n[2] || "";
      fromN = eastern ? (fam + (/[a-z]/i.test(fam + giv) && fam && giv ? " " : "") + giv + (mid ? " " + mid : "")) : [giv, mid, fam].filter(Boolean).join(" ");
    }
    c.name = (fn || fromN.trim() || "").trim();
    c.phonetic = ph.last || ph.first ? (eastern ? [ph.last, ph.first] : [ph.first, ph.last]).filter(Boolean).join(" ") : ph.sort;
    // same number written twice in one card: keep it once
    var seen = {};
    c.phones = c.phones.filter(function (x) { var k = digits(x.value) || x.value; if (seen[k]) return false; seen[k] = 1; return true; });
    return c;
  }

  function dedupe(list) {
    var seen = {}, out = [];
    list.forEach(function (c) {
      var k = [c.name, c.phones.map(function (p) { return digits(p.value); }).sort().join(","), c.emails.slice().sort().join(","), c.org, c.note].join("|");
      if (seen[k]) return;
      seen[k] = 1; out.push(c);
    });
    return { list: out, removed: list.length - out.length };
  }

  var KIND_ORDER = ["cell", "home", "work", "fax", "other"];
  // -> {header:[...], rows:[[...]]}; columns only for fields that at least one contact has
  function toTable(list, lang, opt) {
    opt = opt || {};
    var t = T[lang] || T.en, C = t.cols;
    var counts = { cell: 0, home: 0, work: 0, fax: 0, other: 0 }, maxEmail = 0;
    var has = {};
    list.forEach(function (c) {
      var k = { cell: 0, home: 0, work: 0, fax: 0, other: 0 };
      c.phones.forEach(function (p) { k[p.kind]++; });
      KIND_ORDER.forEach(function (x) { if (k[x] > counts[x]) counts[x] = k[x]; });
      if (c.emails.length > maxEmail) maxEmail = c.emails.length;
      ["phonetic", "nick", "org", "title", "addr", "zip", "bday", "url", "group", "note"].forEach(function (f) { if (c[f]) has[f] = true; });
    });
    var cols = [{ h: C.name, get: function (c) { return c.name; } }];
    if (has.phonetic) cols.push({ h: C.phonetic, get: function (c) { return c.phonetic; } });
    if (has.nick) cols.push({ h: C.nick, get: function (c) { return c.nick; } });
    KIND_ORDER.forEach(function (kind) {
      for (var i = 0; i < counts[kind]; i++) {
        (function (kind, i) {
          cols.push({ h: C[kind] + (i ? " " + (i + 1) : ""), phone: true, get: function (c) {
            var ps = c.phones.filter(function (p) { return p.kind === kind; });
            return ps[i] ? (opt.format ? fmtPhone(ps[i].value, lang) : ps[i].value) : "";
          } });
        })(kind, i);
      }
    });
    for (var e = 0; e < maxEmail; e++) (function (e) { cols.push({ h: C.email + (e ? " " + (e + 1) : ""), get: function (c) { return c.emails[e] || ""; } }); })(e);
    ["org", "title", "addr", "zip", "bday", "url", "group", "note"].forEach(function (f) {
      if (has[f]) cols.push({ h: C[f], get: function (c) { return c[f]; } });
    });
    return {
      header: cols.map(function (x) { return x.h; }),
      phoneCols: cols.map(function (x) { return !!x.phone; }),
      rows: list.map(function (c) { return cols.map(function (x) { return x.get(c) || ""; }); })
    };
  }

  function sampleVcf(lang) {
    if (lang === "ja") {
      return [
        "BEGIN:VCARD", "VERSION:3.0", "N:山田;太郎;;;", "FN:山田 太郎", "X-PHONETIC-LAST-NAME:やまだ", "X-PHONETIC-FIRST-NAME:たろう",
        "TEL;TYPE=CELL:090 1234 5678", "TEL;TYPE=HOME:03-1234-5678", "EMAIL;TYPE=INTERNET:taro@example.com", "ORG:見本商事;営業部", "TITLE:課長", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "N:佐藤;花子;;;", "FN:佐藤 花子", "X-PHONETIC-LAST-NAME:さとう", "X-PHONETIC-FIRST-NAME:はなこ",
        "item1.TEL:+81 80-2345-6789", "item1.X-ABLabel:_$!<Mobile>!$_", "BDAY:1990-04-01", "END:VCARD",
        "BEGIN:VCARD", "VERSION:2.1", "N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E9=88=B4=E6=9C=A8;=E4=B8=80=E9=83=8E;;;",
        "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=E9=88=B4=E6=9C=A8=20=E4=B8=80=E9=83=8E", "TEL;CELL:07012345678", "TEL;WORK:0120-123-456", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "FN:見本クリニック", "ORG:見本クリニック", "TEL;TYPE=WORK:06-1234-5678",
        "ADR;TYPE=WORK:;;見本町1-2-3;大阪市;大阪府;530-0001;日本", "NOTE:土日休み", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "N:田中;次郎;;;", "FN:田中 次郎", "TEL;TYPE=CELL:090-9876-5432", "EMAIL:jiro@example.jp", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "N:田中;次郎;;;", "FN:田中 次郎", "TEL;TYPE=CELL:090-9876-5432", "EMAIL:jiro@example.jp", "END:VCARD"
      ].join("\r\n") + "\r\n";
    }
    if (lang === "en") {
      return [
        "BEGIN:VCARD", "VERSION:3.0", "N:Doe;John;;;", "FN:John Doe", "TEL;TYPE=CELL:(555) 010-1234", "TEL;TYPE=HOME:555-010-5678",
        "EMAIL;TYPE=INTERNET:john@example.com", "ORG:Sample Co.", "TITLE:Manager", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "N:Roe;Jane;;;", "FN:Jane Roe", "item1.TEL:+1 555 010 2222", "item1.X-ABLabel:_$!<Mobile>!$_", "BDAY:1990-04-01", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "FN:Sample Dental", "ORG:Sample Dental", "TEL;TYPE=WORK:555-010-9999",
        "ADR;TYPE=WORK:;;1 Sample St;Springfield;IL;62701;USA", "NOTE:Closed on Sundays", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "FN:Max Mustermann", "TEL;TYPE=CELL:555-010-3333", "END:VCARD",
        "BEGIN:VCARD", "VERSION:3.0", "FN:Max Mustermann", "TEL;TYPE=CELL:555-010-3333", "END:VCARD"
      ].join("\r\n") + "\r\n";
    }
    return [
      "BEGIN:VCARD", "VERSION:2.1", "N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=ED=99=8D;=EA=B8=B8=EB=8F=99;;;",
      "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=ED=99=8D=EA=B8=B8=EB=8F=99", "TEL;CELL:01012345678", "TEL;HOME:0212345678",
      "EMAIL;HOME:hong@example.com", "ORG;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=EA=B2=AC=EB=B3=B8=EC=83=81=EC=82=AC", "END:VCARD",
      "BEGIN:VCARD", "VERSION:3.0", "N:김;견본;;;", "FN:김견본", "item1.TEL:+82 10-2345-6789", "item1.X-ABLabel:_$!<Mobile>!$_",
      "TEL;TYPE=WORK:031-123-4567", "BDAY:1990-04-01", "END:VCARD",
      "BEGIN:VCARD", "VERSION:3.0", "N:이;영희;;;", "FN:이영희", "TEL;TYPE=CELL:010 3456 7890", "EMAIL;TYPE=INTERNET:younghee@example.com",
      "ORG:견본전자;영업팀", "TITLE:과장", "END:VCARD",
      "BEGIN:VCARD", "VERSION:3.0", "FN:견본치과", "ORG:견본치과", "TEL;TYPE=WORK:02-123-4567",
      "ADR;TYPE=WORK:;;견본로 12, 3층;견본구;서울특별시;01234;대한민국", "NOTE:일요일 휴진", "END:VCARD",
      "BEGIN:VCARD", "VERSION:3.0", "N:박;철수;;;", "FN:박철수", "TEL;TYPE=CELL:010-9876-5432", "END:VCARD",
      "BEGIN:VCARD", "VERSION:3.0", "N:박;철수;;;", "FN:박철수", "TEL;TYPE=CELL:010-9876-5432", "END:VCARD"
    ].join("\r\n") + "\r\n";
  }

  var core = { decodeBytes: decodeBytes, decodeQP: decodeQP, unfold: unfold, parseVcf: parseVcf, dedupe: dedupe, toTable: toTable, fmtPhone: fmtPhone, sampleVcf: sampleVcf, T: T, VERSION: VERSION };
  if (typeof module !== "undefined" && module.exports) { module.exports = core; }
  if (typeof window !== "undefined") window.ToolNestVcfToExcel = core;
  if (typeof document === "undefined") return;

  // ------------------------------------------------------------------ loader
  var scriptBase = (function () {
    var s = document.currentScript;
    return s && s.src ? s.src.replace(/[^/]*$/, "") : "";
  })();
  var excelPromise = null;
  function loadExcelJS() {
    if (window.ExcelJS) return Promise.resolve(window.ExcelJS);
    if (excelPromise) return excelPromise;
    excelPromise = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = scriptBase + "vendor/exceljs.min.js";
      s.onload = function () { resolve(window.ExcelJS); };
      s.onerror = function () { excelPromise = null; reject(new Error("ExcelJS load failed")); };
      document.head.appendChild(s);
    });
    return excelPromise;
  }

  // ------------------------------------------------------------------ UI
  var CSS =
    "." + P + "box{max-width:760px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:10px;padding:18px 10px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 10px;color:#6b7280;font-size:14px}" +
    "." + P + "pick{display:inline-block;margin:2px;padding:10px 18px;border:0;border-radius:8px;background:#2563eb;color:#fff;font-size:15px;font-weight:700;cursor:pointer}" +
    "." + P + "btn2{display:inline-block;margin:2px;padding:9px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "sum{margin:14px 0 0;padding:12px;border-radius:10px;background:#f1f5f9;font-size:14px;white-space:pre-wrap}" +
    "." + P + "sum b{font-size:16px;color:#111827}" +
    "." + P + "opts{margin:12px 0 0}" +
    "." + P + "opts label{display:block;margin:6px 0;cursor:pointer;font-size:14px}" +
    "." + P + "opts input{margin-right:8px;vertical-align:middle;width:18px;height:18px}" +
    "." + P + "ph{margin:14px 0 4px;font-size:13px;font-weight:700;color:#4b5563}" +
    "." + P + "wrap{max-height:300px;overflow:auto;border:1px solid #e5e7eb;border-radius:8px}" +
    "." + P + "tbl{border-collapse:collapse;width:100%;font-size:13px}" +
    "." + P + "tbl th,." + P + "tbl td{border-bottom:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;white-space:nowrap}" +
    "." + P + "tbl th{position:sticky;top:0;background:#f8fafc;font-weight:700}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#86efac;cursor:default}" +
    "." + P + "ok{margin:12px 0 0;font-size:14px;color:#166534;text-align:center}" +
    "." + P + "ok a{color:#2563eb;margin-left:6px}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#b91c1c;white-space:pre-wrap}" +
    "." + P + "priv{margin:12px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls.split(" ").map(function (c) { return P + c; }).join(" ");
    if (text != null) e.textContent = text;
    return e;
  }
  function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k] != null ? o[k] : ""; }); }
  function today() { var d = new Date(); return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); }

  function mount(root) {
    if (root.getAttribute("data-tn-mounted")) return;
    root.setAttribute("data-tn-mounted", "1");
    var lang = (root.getAttribute("data-lang") || "ko").slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang];
    if (!document.getElementById(P + "style")) {
      var css = document.createElement("style"); css.id = P + "style"; css.textContent = CSS; document.head.appendChild(css);
    }
    var state = { all: [], names: [], url: null };

    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));
    var drop = el("div", "drop");
    drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = ".vcf,.vcard,text/vcard,text/x-vcard"; inFile.multiple = true; inFile.style.display = "none";
    var bPick = el("button", "pick", t.pick); bPick.type = "button";
    var bSample = el("button", "btn2", t.sample); bSample.type = "button";
    drop.appendChild(bPick); drop.appendChild(document.createElement("br")); drop.appendChild(bSample); drop.appendChild(inFile);
    box.appendChild(drop);

    var sum = el("div", "sum"); sum.style.display = "none";
    var opts = el("div", "opts"); opts.style.display = "none";
    function check(label, on) {
      var l = document.createElement("label"), c = document.createElement("input");
      c.type = "checkbox"; c.checked = on; l.appendChild(c); l.appendChild(document.createTextNode(label)); opts.appendChild(l); return c;
    }
    var cFmt = check(t.opt_fmt, true);
    var cDup = check(t.opt_dup, true);
    var ph = el("p", "ph"); ph.style.display = "none";
    var wrap = el("div", "wrap"); wrap.style.display = "none";
    var run = el("button", "run", t.save); run.type = "button"; run.style.display = "none";
    var ok = el("div", "ok"); ok.style.display = "none";
    var log = el("div", "log");
    box.appendChild(sum); box.appendChild(opts); box.appendChild(ph); box.appendChild(wrap); box.appendChild(run); box.appendChild(ok); box.appendChild(log);
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function current() {
      var list = state.all, removed = 0;
      if (cDup.checked) { var d = dedupe(list); list = d.list; removed = d.removed; }
      return { list: list, removed: removed, table: toTable(list, lang, { format: cFmt.checked }) };
    }
    function render() {
      ok.style.display = "none";
      var cur = current();
      var lines = [];
      sum.innerHTML = "";
      var b = el("b", null, fill(t.read, { n: cur.list.length })); sum.appendChild(b);
      lines.push(fill(t.files, { names: state.names.join(", ") }));
      if (cur.removed) lines.push(fill(t.dups, { n: cur.removed }));
      sum.appendChild(document.createTextNode("\n" + lines.join("\n")));
      sum.style.display = "block"; opts.style.display = "block";
      ph.textContent = fill(t.preview, { n: Math.min(PREVIEW_ROWS, cur.list.length) }); ph.style.display = "block";
      var tbl = el("table", "tbl"), tr = document.createElement("tr");
      cur.table.header.forEach(function (h) { tr.appendChild(el("th", null, h)); });
      tbl.appendChild(tr);
      cur.table.rows.slice(0, PREVIEW_ROWS).forEach(function (r) {
        var row = document.createElement("tr");
        r.forEach(function (v) { row.appendChild(el("td", null, String(v).replace(/\n/g, " "))); });
        tbl.appendChild(row);
      });
      wrap.innerHTML = ""; wrap.appendChild(tbl); wrap.style.display = "block";
      run.style.display = "block"; run.disabled = false;
    }
    cFmt.onchange = render; cDup.onchange = render;

    function reset() { log.textContent = ""; ok.style.display = "none"; }
    function useTexts(items) {
      var all = [];
      items.forEach(function (it) { all = all.concat(parseVcf(it.text, lang)); });
      state.names = items.map(function (it) { return it.name; });
      if (!all.length) {
        state.all = [];
        sum.style.display = opts.style.display = ph.style.display = wrap.style.display = run.style.display = "none";
        log.textContent = t.none; return;
      }
      state.all = all; render();
    }
    function load(files) {
      reset();
      files = Array.prototype.slice.call(files || []);
      if (!files.length) return;
      var bad = files.filter(function (f) { return !/\.(vcf|vcard)$/i.test(f.name) && !/vcard/i.test(f.type); });
      if (bad.length === files.length) { log.textContent = t.not_vcf; return; }
      files = files.filter(function (f) { return bad.indexOf(f) < 0; });
      Promise.all(files.map(function (f) {
        return f.arrayBuffer().then(function (buf) { return { name: f.name, text: decodeBytes(new Uint8Array(buf), lang) }; });
      })).then(useTexts).catch(function (e) { log.textContent = t.load_err + (e && e.message ? e.message : e); });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { load(inFile.files); inFile.value = ""; };
    bSample.onclick = function () { reset(); useTexts([{ name: t.sample_file, text: sampleVcf(lang) }]); };
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add(P + "on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove(P + "on"); }); });
    drop.addEventListener("drop", function (e) { if (e.dataTransfer) load(e.dataTransfer.files); });

    function download(url, name) {
      var a = document.createElement("a"); a.href = url; a.download = name; a.style.display = "none";
      document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 0);
    }
    run.onclick = function () {
      reset();
      var cur = current();
      if (!cur.list.length) { log.textContent = t.none; return; }
      run.disabled = true;
      loadExcelJS().then(function (ExcelJS) {
        var wb = new ExcelJS.Workbook();
        var ws = wb.addWorksheet(t.sheet, { views: [{ state: "frozen", ySplit: 1 }] });
        ws.addRow(cur.table.header);
        cur.table.rows.forEach(function (r) { ws.addRow(r.map(function (v) { return v === "" ? null : String(v); })); });
        ws.getRow(1).font = { bold: true };
        ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEFF6FF" } };
        cur.table.header.forEach(function (h, i) {
          var col = ws.getColumn(i + 1), w = String(h).length * 2 + 2;
          cur.table.rows.forEach(function (r) {
            var s = String(r[i] || ""), len = 0;
            for (var k = 0; k < s.length && k < 60; k++) len += s.charCodeAt(k) > 255 ? 2 : 1;
            if (len + 2 > w) w = len + 2;
          });
          col.width = Math.min(w, 48);
          if (cur.table.phoneCols[i]) col.numFmt = "@";
        });
        return wb.xlsx.writeBuffer();
      }).then(function (buf) {
        if (state.url) URL.revokeObjectURL(state.url);
        state.url = URL.createObjectURL(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
        var name = t.file_base + "_" + today() + ".xlsx";
        download(state.url, name);
        ok.innerHTML = "";
        ok.appendChild(document.createTextNode(fill(t.saved, { name: name, n: cur.list.length })));
        var again = el("a", null, t.again); again.href = state.url; again.download = name; ok.appendChild(again);
        ok.style.display = "block";
      }).catch(function (e) {
        log.textContent = t.load_err + (e && e.message ? e.message : e);
      }).then(function () { run.disabled = false; });
    };
  }

  function init() {
    var nodes = document.querySelectorAll("#toolnest-vcf-to-excel, [data-toolnest='vcf-to-excel']");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
