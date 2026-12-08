/*!
 * ToolNest Excel to VCF v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/excel-to-vcf
 *
 * Turns a contact list in Excel (.xlsx/.xlsm), CSV/TSV or a pasted table into one vCard (.vcf) file
 * that iPhone, Android (Google Contacts, Samsung Contacts), iCloud and Outlook can import.
 *   - columns are matched automatically (Korean / English / Japanese headers) and can be changed;
 *   - leading zeros that Excel dropped from phone numbers (1012345678 -> 01012345678) can be restored;
 *   - Japanese furigana columns become phonetic names, so contacts sort correctly on iPhone.
 * Runs entirely in the browser: the list is never uploaded.
 *
 * Embed:
 *   <div id="toolnest-excel-to-vcf" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/excel-to-vcf/excel-to-vcf.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) only when an .xlsx file is opened.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var PREVIEW_MAX = 30;

  var FIELDS = ["ignore", "name", "last", "first", "kana", "kana_last", "kana_first", "nickname",
    "mobile", "tel", "tel_home", "tel_work", "fax", "email", "email_work",
    "org", "dept", "title", "address", "zip", "url", "birthday", "note"];
  var SINGLE = { name: 1, last: 1, first: 1, kana: 1, kana_last: 1, kana_first: 1, nickname: 1, org: 1, dept: 1, title: 1, zip: 1, birthday: 1 };

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "엑셀 연락처 VCF 변환 (아이폰·갤럭시 연락처로 한 번에 저장)",
      src: "① 연락처 목록 넣기",
      drop: "엑셀 또는 CSV 파일을 끌어다 놓거나",
      pick: "파일 선택",
      or_paste: "또는 엑셀·구글 시트에서 표를 복사해 아래에 붙여넣기",
      paste_ph: "이름\t휴대폰\t이메일\n홍길동\t010-1234-5678\thong@example.com",
      paste_btn: "붙여넣은 표 사용",
      loading: "파일을 읽는 중…",
      loaded: "{name} · {rows}행",
      pasted: "붙여넣은 표 · {rows}행",
      encoding: "문자 인코딩: ",
      sheet: "시트",
      header_row: "머리글(제목 줄) 행 번호 (머리글이 없으면 0)",
      map: "② 열마다 어떤 정보인지 확인",
      map_help: "머리글을 보고 자동으로 골랐습니다. 틀린 곳만 바꿔 주세요.",
      sample: "예: ",
      opts: "③ 옵션",
      o_zero: "엑셀이 지운 전화번호 앞자리 0 되살리기 (1012345678 → 01012345678)",
      o_prefix: "이름 앞에 붙일 말 (선택, 예: [동창회])",
      run: "VCF 파일 만들기",
      running: "만드는 중…",
      download: "VCF 파일 다운로드",
      s_made: "연락처 {n}개를 VCF 파일 하나로 만들었습니다.",
      s_skipped: "이름·회사·전화·이메일이 모두 비어 있는 행 {n}개는 건너뛰었습니다.",
      s_zero: "앞자리 0을 되살린 전화번호: {n}개",
      s_big: "구글 주소록은 한 번에 3,000개까지 가져올 수 있습니다. 목록을 나눠서 변환해 주세요.",
      th_name: "이름",
      th_phone: "전화",
      th_email: "이메일",
      th_org: "회사",
      more: "… 외 {n}개",
      need_input: "먼저 파일을 넣거나 표를 붙여넣어 주세요.",
      no_cols: "이름·전화·이메일로 지정된 열이 없습니다. ②에서 열을 지정해 주세요.",
      none: "만들 연락처가 없습니다. 머리글 행 번호와 열 지정을 확인해 주세요.",
      xls: "옛날 .xls 파일은 엑셀에서 .xlsx나 CSV로 다시 저장한 뒤 넣어 주세요.",
      unsupported: "지원하지 않는 형식입니다: ",
      col: "열",
      f: {
        ignore: "사용 안 함", name: "이름 (전체)", last: "성", first: "이름 (성 제외)",
        kana: "이름 읽는 법 (후리가나)", kana_last: "성 읽는 법", kana_first: "이름 읽는 법 (성 제외)", nickname: "별명",
        mobile: "휴대폰", tel: "전화 (기타)", tel_home: "집 전화", tel_work: "회사 전화", fax: "팩스",
        email: "이메일", email_work: "회사 이메일", org: "회사·소속", dept: "부서", title: "직책",
        address: "주소", zip: "우편번호", url: "웹사이트", birthday: "생일", note: "메모"
      },
      note: "VCF(vCard 3.0, UTF-8) 파일 하나에 모든 연락처가 들어갑니다. 아이폰은 파일 앱이나 메일에서 열면 한꺼번에 추가할 수 있고, 갤럭시는 연락처 앱의 '연락처 가져오기'로 넣을 수 있습니다.",
      privacy: "연락처는 이 브라우저 안에서만 처리됩니다. 서버로 보내지 않습니다.",
      error: "오류가 발생했습니다: "
    },
    en: {
      title: "Excel to VCF Converter (import contacts to iPhone or Android)",
      src: "1. Add your contact list",
      drop: "Drop an Excel or CSV file here, or",
      pick: "Choose file",
      or_paste: "Or copy a table from Excel or Google Sheets and paste it below",
      paste_ph: "Name\tMobile\tEmail\nJane Doe\t+1 415 555 0100\tjane@example.com",
      paste_btn: "Use pasted table",
      loading: "Reading the file…",
      loaded: "{name} · {rows} row(s)",
      pasted: "Pasted table · {rows} row(s)",
      encoding: "Encoding: ",
      sheet: "Sheet",
      header_row: "Header row number (0 if there is no header)",
      map: "2. Check what each column holds",
      map_help: "Picked automatically from the headers. Change only what is wrong.",
      sample: "e.g. ",
      opts: "3. Options",
      o_zero: "Restore leading zeros Excel removed from phone numbers (for Korean/Japanese numbers)",
      o_prefix: "Text to add before each name (optional, e.g. [Team])",
      run: "Create VCF file",
      running: "Working…",
      download: "Download VCF file",
      s_made: "Created one VCF file with {n} contact(s).",
      s_skipped: "Skipped {n} row(s) with no name, company, phone or email.",
      s_zero: "Phone numbers with the leading 0 restored: {n}",
      s_big: "Google Contacts imports up to 3,000 contacts at a time. Split the list and convert each part.",
      th_name: "Name",
      th_phone: "Phone",
      th_email: "Email",
      th_org: "Company",
      more: "… and {n} more",
      need_input: "Add a file or paste a table first.",
      no_cols: "No column is set as a name, phone or email. Set the columns in step 2.",
      none: "No contacts to create. Check the header row number and the column settings.",
      xls: "Old .xls files are not supported. Save it as .xlsx or CSV in Excel first.",
      unsupported: "Unsupported file type: ",
      col: "Column",
      f: {
        ignore: "Don't use", name: "Full name", last: "Last name", first: "First name",
        kana: "Phonetic name", kana_last: "Phonetic last name", kana_first: "Phonetic first name", nickname: "Nickname",
        mobile: "Mobile phone", tel: "Phone (other)", tel_home: "Home phone", tel_work: "Work phone", fax: "Fax",
        email: "Email", email_work: "Work email", org: "Company", dept: "Department", title: "Job title",
        address: "Address", zip: "ZIP / postal code", url: "Website", birthday: "Birthday", note: "Notes"
      },
      note: "All contacts go into one VCF file (vCard 3.0, UTF-8). On iPhone, open it from the Files app or Mail to add them all at once. On Android, use Import in Google Contacts or Samsung Contacts.",
      privacy: "Your contacts are processed only in this browser. Nothing is sent to a server.",
      error: "Something went wrong: "
    },
    ja: {
      title: "Excel連絡先をVCFに変換(iPhone・Androidに一括登録)",
      src: "① 連絡先リストを入れる",
      drop: "ExcelまたはCSVファイルをドロップするか",
      pick: "ファイルを選択",
      or_paste: "またはExcel・Googleスプレッドシートの表をコピーして下に貼り付け",
      paste_ph: "氏名\tフリガナ\t携帯電話\n山田 太郎\tヤマダ タロウ\t090-1234-5678",
      paste_btn: "貼り付けた表を使う",
      loading: "ファイルを読み込み中…",
      loaded: "{name} · {rows} 行",
      pasted: "貼り付けた表 · {rows} 行",
      encoding: "文字コード: ",
      sheet: "シート",
      header_row: "見出し行の行番号(見出しがなければ 0)",
      map: "② 各列の内容を確認",
      map_help: "見出しから自動で選んでいます。違うところだけ変更してください。",
      sample: "例: ",
      opts: "③ オプション",
      o_zero: "Excelで消えた電話番号の先頭の0を戻す(9012345678 → 09012345678)",
      o_prefix: "名前の前に付ける文字(任意、例: [同窓会])",
      run: "VCFファイルを作成",
      running: "作成中…",
      download: "VCFファイルをダウンロード",
      s_made: "連絡先 {n} 件を1つのVCFファイルにまとめました。",
      s_skipped: "名前・会社名・電話・メールがすべて空の {n} 行は飛ばしました。",
      s_zero: "先頭の0を戻した電話番号: {n} 件",
      s_big: "Googleコンタクトは一度に3,000件までしか読み込めません。リストを分けて変換してください。",
      th_name: "名前",
      th_phone: "電話",
      th_email: "メール",
      th_org: "会社",
      more: "… ほか {n} 件",
      need_input: "先にファイルを入れるか、表を貼り付けてください。",
      no_cols: "名前・電話・メールに指定された列がありません。②で列を指定してください。",
      none: "作成できる連絡先がありません。見出し行の番号と列の指定を確認してください。",
      xls: "古い .xls はExcelで .xlsx かCSVに保存し直してから入れてください。",
      unsupported: "対応していない形式です: ",
      col: "列",
      f: {
        ignore: "使わない", name: "氏名(フルネーム)", last: "姓", first: "名",
        kana: "フリガナ(氏名)", kana_last: "フリガナ(姓)", kana_first: "フリガナ(名)", nickname: "ニックネーム",
        mobile: "携帯電話", tel: "電話(その他)", tel_home: "自宅電話", tel_work: "勤務先電話", fax: "FAX",
        email: "メール", email_work: "勤務先メール", org: "会社名", dept: "部署", title: "役職",
        address: "住所", zip: "郵便番号", url: "URL", birthday: "誕生日", note: "メモ"
      },
      note: "すべての連絡先が1つのVCFファイル(vCard 3.0、UTF-8)に入ります。iPhoneは「ファイル」アプリやメールから開くとまとめて追加でき、AndroidはGoogleコンタクトの「インポート」で読み込めます。",
      privacy: "連絡先はこのブラウザの中だけで処理され、サーバーには送信されません。",
      error: "エラーが発生しました: "
    }
  };

  // ------------------------------------------------------------------ helpers
  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }
  function fmt(s, o) {
    s = String(s).replace(/\{(\w+)\} ([A-Za-z ]+?)\(s\)/g, function (m, k, w) {
      return "{" + k + "} " + w + (String(o[k]) === "1" ? "" : "s");
    });
    return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; });
  }
  function colLetter(n) {
    var s = "";
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function fmtDate(d) {
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1, 2) + "-" + pad(d.getUTCDate(), 2);
  }
  // Plain text of an ExcelJS cell value.
  function textOf(v) {
    if (v === null || v === undefined) return "";
    if (v instanceof Date) return fmtDate(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(parseFloat(v.toPrecision(15)));
    if (typeof v === "object") {
      if (v.formula !== undefined || v.sharedFormula !== undefined || "result" in v) return textOf(v.result);
      if (v.richText) return v.richText.map(function (t) { return t.text; }).join("");
      if (v.hyperlink && v.text !== undefined) return textOf(v.text);
      if (v.text !== undefined) return textOf(v.text);
      if (v.error) return "";
      return "";
    }
    return String(v);
  }

  // ---------- CSV input (encoding detection for Korean CP949 / Japanese Shift_JIS / UTF-8)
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
  function plausibility(text) {
    var set = commonHangul(), score = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i), o = text.charCodeAt(i);
      if (o >= 0xAC00 && o <= 0xD7A3) score += set.has(ch) ? 1 : -2;
      else if (o >= 0x3040 && o <= 0x30FF) score += 1.5;
      else if (o >= 0xFF61 && o <= 0xFF9F) score -= 1;
      else if (o >= 0x4E00 && o <= 0x9FFF) score += 0.3;
      else if (o === 0xFFFD || (o >= 0x80 && o <= 0x9F)) score -= 3;
    }
    return score;
  }
  function decodeBytes(bytes) {
    if (bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF)
      return { text: new TextDecoder("utf-8").decode(bytes.subarray(3)), enc: "UTF-8 (BOM)" };
    if ((bytes[0] === 0xFF && bytes[1] === 0xFE) || (bytes[0] === 0xFE && bytes[1] === 0xFF))
      return { text: new TextDecoder(bytes[0] === 0xFF ? "utf-16le" : "utf-16be").decode(bytes.subarray(2)), enc: "UTF-16" };
    try { return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes), enc: "UTF-8" }; } catch (e) { /* not utf-8 */ }
    var best = null;
    [["euc-kr", "CP949"], ["shift_jis", "Shift_JIS"]].forEach(function (p) {
      var txt;
      try { txt = new TextDecoder(p[0], { fatal: true }).decode(bytes); } catch (e) { return; }
      var s = plausibility(txt);
      if (!best || s > best.s) best = { s: s, text: txt, enc: p[1] };
    });
    if (best) return { text: best.text, enc: best.enc };
    return { text: new TextDecoder("windows-1252").decode(bytes), enc: "Latin-1" };
  }
  function sniffDelimiter(text, fileName) {
    var first = text.split(/\r?\n/).slice(0, 5).join("\n"), best = ",", bestCount = 0;
    ["\t", ",", ";", "|"].forEach(function (d) {
      var c = first.split(d).length - 1;
      if (c > bestCount) { best = d; bestCount = c; }
    });
    if (bestCount === 0 && /\.tsv$/i.test(fileName || "")) return "\t";
    return best;
  }
  function parseCsv(text, delim) {
    var rows = [], row = [], field = "", inQ = false, i = 0, c;
    while (i < text.length) {
      c = text.charAt(i);
      if (inQ) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
          inQ = false; i++; continue;
        }
        field += c; i++; continue;
      }
      if (c === '"' && field === "") { inQ = true; i++; continue; }
      if (c === delim) { row.push(field); field = ""; i++; continue; }
      if (c === "\r") { i++; continue; }
      if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
      field += c; i++;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }
  function trimGrid(rows) {
    rows = rows.map(function (r) { return r.map(function (x) { return x === null || x === undefined ? "" : String(x); }); });
    while (rows.length && rows[rows.length - 1].every(function (x) { return x.trim() === ""; })) rows.pop();
    var w = 0;
    rows.forEach(function (r) { for (var i = r.length - 1; i >= 0; i--) if (r[i].trim() !== "") { if (i + 1 > w) w = i + 1; break; } });
    return rows.map(function (r) { var a = r.slice(0, w); while (a.length < w) a.push(""); return a; });
  }
  function gridFromText(text, fileName) {
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    return trimGrid(parseCsv(text, sniffDelimiter(text, fileName)));
  }
  function gridFromSheet(ws) {
    var nr = ws.rowCount || 0, nc = ws.columnCount || 0, rows = [];
    for (var r = 1; r <= nr; r++) {
      var row = ws.findRow(r), arr = [];
      for (var c = 1; c <= nc; c++) {
        if (!row) { arr.push(""); continue; }
        var cell = row.getCell(c);
        if (cell.master && cell.master !== cell) { arr.push(""); continue; }
        arr.push(textOf(cell.value));
      }
      rows.push(arr);
    }
    return trimGrid(rows);
  }

  // ------------------------------------------------------------------ column guessing
  var RE = {
    skip: /-(label|type)$|^(no\.?|#|순번|연번|번호|일련번호|番号|no)$/,
    kana: /(フリガナ|ふりがな|カナ|かな|よみ|読み|ヨミ|phonetic|yomi)/,
    kLast: /(姓|セイ|せい|last|family)/,
    kFirst: /(名$|メイ|めい|first|given)/,
    fax: /(fax|팩스|ファックス|ファクス)/,
    email: /(e-?mail|이메일|메일|メール|mail)/,
    phone: /(phone|tel|전화|연락처|핸드폰|휴대|폰|모바일|mobile|cell|携帯|ケータイ|スマホ|電話|번호)/,
    mobile: /(휴대|핸드폰|^폰|스마트폰|모바일|mobile|cell|携帯|ケータイ|スマホ)/,
    work: /(회사|직장|사무실|업무|work|office|business|会社|勤務先|職場)/,
    home: /(집|자택|home|自宅)/,
    zip: /(우편번호|郵便番号|〒|zip|postal|postcode)/,
    address: /(주소|住所|address|addr)/,
    birthday: /(생일|생년월일|誕生日|生年月日|birthday|birth|dob)/,
    url: /(^url$|website|homepage|홈페이지|웹사이트|ホームページ|^web)/,
    dept: /(부서|department|dept|部署)/,
    title: /(직책|직위|직급|job|title|役職|肩書|position)/,
    note: /(메모|비고|note|memo|備考|メモ|comment)/,
    nickname: /(별명|닉네임|nickname|ニックネーム|愛称)/,
    org: /(회사|직장|소속|학교|단체|company|organi[sz]ation|^org|会社|勤務先|所属|学校)/,
    last: /^(성|姓|苗字|名字)$|last ?name|surname|family ?name/,
    first: /^(名|下の名前)$|first ?name|given ?name/,
    other: /(middle|prefix|suffix|file ?as|group|그룹|グループ|labels?$)/,
    name: /(이름|성명|성함|氏名|名前|なまえ|name|fullname|display)/
  };
  function hdrKey(s) { return String(s || "").normalize("NFKC").toLowerCase().replace(/[\s_()（）【】\[\]:：]/g, ""); }
  function guessFromHeader(h) {
    var k = hdrKey(h);
    if (!k) return null;
    if (RE.skip.test(k)) return "ignore";
    if (k === "セイ" || k === "せい") return "kana_last";
    if (k === "メイ" || k === "めい") return "kana_first";
    if (RE.kana.test(k)) return /middle/.test(k) ? "ignore" : RE.kLast.test(k) ? "kana_last" : (RE.kFirst.test(k) ? "kana_first" : "kana");
    if (RE.fax.test(k)) return "fax";
    if (RE.email.test(k)) return RE.work.test(k) ? "email_work" : "email";
    if (RE.zip.test(k)) return "zip";
    if (RE.address.test(k)) return "address";
    if (RE.phone.test(k)) {
      if (RE.mobile.test(k)) return "mobile";
      if (RE.work.test(k)) return "tel_work";
      if (RE.home.test(k)) return "tel_home";
      return "tel";
    }
    if (RE.birthday.test(k)) return "birthday";
    if (RE.url.test(k)) return "url";
    if (RE.dept.test(k)) return "dept";
    if (RE.nickname.test(k)) return "nickname";
    if (RE.title.test(k)) return "title";
    if (RE.note.test(k)) return "note";
    if (RE.org.test(k)) return "org";
    if (RE.last.test(k)) return "last";
    if (RE.first.test(k)) return "first";
    if (RE.other.test(k)) return "ignore";
    if (RE.name.test(k)) return "name";
    return null;
  }
  var EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
  function digitsOf(s) { return String(s).normalize("NFKC").replace(/\D/g, ""); }
  function looksPhone(s) {
    var n = String(s).normalize("NFKC").trim();
    if (!/^[+\d][\d\s\-().]*$/.test(n)) return false;
    var d = n.replace(/\D/g, "").length;
    return d >= 8 && d <= 15;
  }
  function looksMobile(s) {
    var d = digitsOf(s);
    return /^(0?1[016789]\d{7,8}|0?[789]0\d{8}|8210\d{8}|81[789]0\d{8})$/.test(d);
  }
  function columnValues(grid, headerRow, c, max) {
    var out = [];
    for (var r = headerRow; r < grid.length && out.length < (max || 50); r++) {
      var v = (grid[r][c] || "").trim();
      if (v) out.push(v);
    }
    return out;
  }
  function ratio(vals, fn) {
    if (!vals.length) return 0;
    var n = 0; vals.forEach(function (v) { if (fn(v)) n++; });
    return n / vals.length;
  }
  // headerRow: 1-based row number of the header (0 = no header). Returns field per column.
  function guessMapping(grid, headerRow) {
    var ncol = grid.length ? grid[0].length : 0, out = [], used = {};
    for (var c = 0; c < ncol; c++) {
      var h = headerRow > 0 && grid[headerRow - 1] ? grid[headerRow - 1][c] : "";
      var f = guessFromHeader(h);
      var vals = columnValues(grid, headerRow, c, 50);
      if (f === null) {
        if (!vals.length) f = "ignore";
        else if (ratio(vals, function (v) { return EMAIL_RE.test(v); }) >= 0.6) f = "email";
        else if (ratio(vals, looksPhone) >= 0.6) f = ratio(vals, looksMobile) >= 0.6 ? "mobile" : "tel";
        else f = "ignore";
      }
      if (f === "tel" && vals.length && ratio(vals, looksMobile) >= 0.6) f = "mobile";
      if (/^(mobile|tel|tel_home|tel_work|fax)$/.test(f) && vals.length && ratio(vals, function (v) { return digitsOf(v).length <= 4; }) >= 0.8) f = "ignore";
      out.push(f);
    }
    // "이름"/"Name" next to a last-name column means the given name.
    if (out.indexOf("last") >= 0 && out.indexOf("first") < 0) {
      var i = out.indexOf("name");
      if (i >= 0) out[i] = "first";
    }
    // Google Contacts CSV: "Address 1 - Formatted" already holds street, city, region and country
    if (headerRow > 0) {
      var hdr = grid[headerRow - 1] || [], fmtCol = -1;
      for (var a = 0; a < out.length; a++) if (out[a] === "address" && /formatted/i.test(hdr[a] || "")) { fmtCol = a; break; }
      if (fmtCol >= 0) for (var b = 0; b < out.length; b++) if (b !== fmtCol && out[b] === "address") out[b] = "ignore";
    }
    // fields that can only appear once: keep the first
    out = out.map(function (f) {
      if (SINGLE[f]) { if (used[f]) return "ignore"; used[f] = true; }
      return f;
    });
    // no header and no name column: the first mostly-text column is probably the name
    if (out.indexOf("name") < 0 && out.indexOf("last") < 0 && out.indexOf("first") < 0) {
      for (var j = 0; j < ncol; j++) {
        if (out[j] !== "ignore") continue;
        var vs = columnValues(grid, headerRow, j, 50);
        if (vs.length && ratio(vs, function (v) { return !/\d/.test(v) && v.length <= 40; }) >= 0.8) { out[j] = "name"; break; }
      }
    }
    return out;
  }
  // 1-based header row, or 0 when the first row already holds data.
  function guessHeaderRow(grid) {
    var lim = Math.min(grid.length, 10), best = 0, bestHits = 0;
    for (var r = 0; r < lim; r++) {
      var row = grid[r], hits = 0, data = 0;
      for (var c = 0; c < row.length; c++) {
        var v = row[c].trim();
        if (!v) continue;
        if (EMAIL_RE.test(v) || looksPhone(v)) data++;
        else if (v.length <= 30 && guessFromHeader(v) !== null) hits++;
      }
      if (data >= 1 && data >= hits) { if (best) break; return r; } // data row reached (r = 0: no header)
      if (hits > bestHits) { best = r + 1; bestHits = hits; }
    }
    return best || 1;
  }

  // ------------------------------------------------------------------ vCard
  function esc(s) {
    return String(s).replace(/\r\n?/g, "\n").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }
  function clean(s) { return String(s || "").replace(/\u00a0/g, " ").trim(); }
  var HANGUL = /[\uAC00-\uD7A3]/, JA = /[\u3040-\u30FF\u3400-\u9FFF]/;
  function splitFull(name) {
    var n = name.replace(/[\s\u3000]+/g, " ").trim(), parts = n.split(" ");
    if (parts.length < 2) return { last: "", first: n };
    if (HANGUL.test(n) || JA.test(n)) return { last: parts[0], first: parts.slice(1).join(" ") };
    return { last: parts[parts.length - 1], first: parts.slice(0, -1).join(" ") };
  }
  function joinName(last, first) {
    if (!last) return first; if (!first) return last;
    if (HANGUL.test(last + first)) return last + first;
    if (JA.test(last + first)) return last + " " + first;
    return first + " " + last;
  }
  function splitMulti(s, re) {
    return String(s).split(re).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function fixPhone(s, restoreZero, stat) {
    var n = String(s).normalize("NFKC").replace(/\u00a0/g, " ").trim();
    if (restoreZero && /^[1-9]\d{8,9}$/.test(n)) { n = "0" + n; stat.zero++; }
    return n;
  }
  function parseBirthday(s) {
    var n = String(s).normalize("NFKC").trim(), m;
    m = n.match(/^(\d{4})[-./年년\s]+(\d{1,2})[-./月월\s]+(\d{1,2})[日일]?\.?$/) || n.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (!m) return "";
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1850 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return "";
    return y + "-" + pad(mo, 2) + "-" + pad(d, 2);
  }
  var TEL_TYPE = { mobile: "CELL", tel: "VOICE", tel_home: "HOME,VOICE", tel_work: "WORK,VOICE", fax: "WORK,FAX" };

  // opt: {headerRow, mapping, restoreZero, prefix}
  function convert(grid, opt) {
    var map = opt.mapping, start = opt.headerRow > 0 ? opt.headerRow : 0;
    var has = function (f) { return map.indexOf(f) >= 0; };
    if (!(has("name") || has("last") || has("first") || has("org") || has("mobile") || has("tel") || has("tel_home") || has("tel_work") || has("email") || has("email_work")))
      throw Object.assign(new Error("no_cols"), { code: "no_cols" });
    var stat = { zero: 0 }, contacts = [], lines = [], skipped = 0, prefix = clean(opt.prefix);
    if (prefix) prefix += " ";
    for (var r = start; r < grid.length; r++) {
      var row = grid[r], f = {}, tels = [], emails = [];
      for (var c = 0; c < map.length; c++) {
        var key = map[c], v = clean(row[c]);
        if (!v || key === "ignore") continue;
        if (TEL_TYPE[key]) splitMulti(v, /\s*[,;/\n]\s*|\s{2,}/).forEach(function (p) { tels.push({ t: TEL_TYPE[key], v: fixPhone(p, opt.restoreZero, stat) }); });
        else if (key === "email" || key === "email_work") splitMulti(v, /[\s,;/]+/).forEach(function (p) { emails.push({ work: key === "email_work", v: p }); });
        else if (f[key]) f[key] += (key === "address" || key === "note" ? " " : "") + v;
        else f[key] = v;
      }
      if (!f.name && !f.last && !f.first && !f.org && !tels.length && !emails.length) { skipped++; continue; }
      var last = f.last || "", first = f.first || "", fn;
      if (!last && !first && f.name) { var sp = splitFull(f.name); last = sp.last; first = sp.first; fn = f.name.replace(/[\s\u3000]+/g, " "); }
      else if (f.name && (!last || !first)) { fn = f.name; }
      else fn = joinName(last, first);
      var isCompany = false;
      if (!fn) {
        if (f.org) { fn = f.org; isCompany = true; }
        else fn = tels.length ? tels[0].v : emails[0].v;
      }
      if (prefix) {
        fn = prefix + fn;
        if (!isCompany) {
          if (last && (HANGUL.test(last + first) || JA.test(last + first) || !first)) last = prefix + last;
          else first = prefix + first;
        }
      }
      var kl = f.kana_last || "", kf = f.kana_first || "";
      if (!kl && !kf && f.kana) { var ks = splitFull(f.kana); kl = ks.last; kf = ks.first; if (!kl) { kl = kf; kf = ""; } }
      var L = ["BEGIN:VCARD", "VERSION:3.0"];
      L.push("N:" + (isCompany ? ";;;;" : esc(last) + ";" + esc(first) + ";;;"));
      L.push("FN:" + esc(fn));
      if (kl) L.push("X-PHONETIC-LAST-NAME:" + esc(kl));
      if (kf) L.push("X-PHONETIC-FIRST-NAME:" + esc(kf));
      if (f.nickname) L.push("NICKNAME:" + esc(f.nickname));
      if (f.org || f.dept) L.push("ORG:" + esc(f.org || "") + (f.dept ? ";" + esc(f.dept) : ""));
      if (f.title) L.push("TITLE:" + esc(f.title));
      tels.forEach(function (x) { L.push("TEL;TYPE=" + x.t + ":" + esc(x.v)); });
      emails.forEach(function (x) { L.push("EMAIL;TYPE=INTERNET" + (x.work ? ",WORK" : "") + ":" + esc(x.v)); });
      if (f.address || f.zip) {
        var adrType = f.org && !f.first && !f.last && !f.name ? "WORK" : "HOME";
        L.push("ADR;TYPE=" + adrType + ":;;" + esc(f.address || "") + ";;;" + esc(f.zip || "") + ";");
      }
      if (f.url) L.push("URL:" + esc(f.url));
      if (f.birthday) { var b = parseBirthday(f.birthday); if (b) L.push("BDAY:" + b); }
      if (f.note) L.push("NOTE:" + esc(f.note));
      if (isCompany) L.push("X-ABShowAs:COMPANY");
      L.push("END:VCARD");
      lines.push(L.join("\r\n"));
      contacts.push({ row: r + 1, name: fn, phones: tels.map(function (x) { return x.v; }), emails: emails.map(function (x) { return x.v; }), org: f.org || "" });
    }
    return { vcf: lines.length ? lines.join("\r\n") + "\r\n" : "", contacts: contacts, skipped: skipped, zeroFixed: stat.zero };
  }

  // ------------------------------------------------------------------ loader
  var scriptBase = (function () {
    var s = typeof document !== "undefined" && document.currentScript;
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
  // -> Promise<{sheets:[{name, grid}], encoding}>
  function openFile(name, buf) {
    if (/\.(xlsx|xlsm)$/i.test(name)) {
      return loadExcelJS().then(function (ExcelJS) {
        var wb = new ExcelJS.Workbook();
        return wb.xlsx.load(buf).then(function () {
          var sheets = wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; })
            .map(function (ws) { return { name: ws.name, grid: gridFromSheet(ws) }; });
          return { sheets: sheets, encoding: null };
        });
      });
    }
    var d = decodeBytes(new Uint8Array(buf));
    return Promise.resolve({ sheets: [{ name: name, grid: gridFromText(d.text, name) }], encoding: d.enc });
  }

  // ------------------------------------------------------------------ UI
  var P = "tn-excel-to-vcf-";
  var CSS =
    "." + P + "box{max-width:760px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "h{font-weight:700;font-size:15px;margin:0 0 6px;color:#111827}" +
    "." + P + "help{margin:0 0 8px;font-size:13px;color:#6b7280}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:10px;padding:16px 10px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 8px;color:#6b7280;font-size:14px}" +
    "." + P + "btn2{display:inline-block;margin:2px;padding:8px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "file{margin:8px 0 0;font-size:13px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "paste{width:100%;min-height:84px;margin:6px 0 4px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;font-family:inherit;resize:vertical}" +
    "." + P + "small{margin:12px 0 0;font-size:13px;color:#4b5563}" +
    "." + P + "sec{margin:18px 0 0}" +
    "." + P + "sec label{display:block;margin:6px 0;cursor:pointer}" +
    "." + P + "sec input[type=checkbox]{margin-right:8px;vertical-align:middle}" +
    "." + P + "field{display:block;margin:8px 0 0}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input{width:100%;max-width:420px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "map{display:flex;flex-direction:column;gap:8px}" +
    "." + P + "mrow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:8px 10px;border:1px solid #e5e7eb;border-radius:10px;background:#fcfcfd}" +
    "." + P + "mh{flex:1 1 180px;min-width:0;font-size:14px;word-break:break-all}" +
    "." + P + "mh b{color:#111827}" +
    "." + P + "mh i{display:block;font-style:normal;font-size:12px;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "." + P + "mrow select{flex:0 1 210px;min-width:150px;padding:7px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:#fff;color:#111827}" +
    "." + P + "mrow.off{opacity:.6}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "dl{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border-radius:10px;background:#16a34a;color:#fff !important;text-align:center;font-weight:700;text-decoration:none !important}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#b91c1c;white-space:pre-wrap}" +
    "." + P + "sum{margin:14px 0 0;padding:12px;border-radius:10px;background:#f1f5f9;font-size:14px;white-space:pre-wrap}" +
    "." + P + "wrap{margin:10px 0 0;max-height:340px;overflow:auto;border:1px solid #e5e7eb;border-radius:8px}" +
    "." + P + "tbl{border-collapse:collapse;width:100%;font-size:13px}" +
    "." + P + "tbl th,." + P + "tbl td{border-bottom:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:keep-all;overflow-wrap:anywhere}" +
    "." + P + "tbl th{position:sticky;top:0;background:#f8fafc;font-weight:700;white-space:nowrap}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls.split(" ").map(function (c) { return P + c; }).join(" ");
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function mount(root) {
    if (root.__tnVcf) return;
    root.__tnVcf = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], lastUrl = null;
    var st = { sheets: null, name: "", sheet: 0, grid: null, mapping: [] };

    if (!document.getElementById(P + "style")) {
      var css = document.createElement("style");
      css.id = P + "style"; css.textContent = CSS;
      document.head.appendChild(css);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    // 1. input
    var s1 = el("div"); s1.appendChild(el("p", "h", t.src));
    var drop = el("div", "drop"); drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = ".xlsx,.xlsm,.csv,.tsv,.txt,.xls"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var info = el("div", "file");
    drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(info);
    s1.appendChild(drop);
    s1.appendChild(el("p", "small", t.or_paste));
    var ta = el("textarea", "paste"); ta.placeholder = t.paste_ph; ta.spellcheck = false;
    var bPaste = el("button", "btn2", t.paste_btn); bPaste.type = "button";
    s1.appendChild(ta); s1.appendChild(bPaste);
    var opts1 = el("div"); opts1.style.display = "none";
    var selSheet = document.createElement("select");
    var inHeader = document.createElement("input"); inHeader.type = "number"; inHeader.min = "0"; inHeader.value = "1";
    function field(sec, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); sec.appendChild(f); return f;
    }
    var fSheet = field(opts1, t.sheet, selSheet);
    field(opts1, t.header_row, inHeader);
    s1.appendChild(opts1);
    box.appendChild(s1);

    // 2. mapping
    var s2 = el("div", "sec"); s2.style.display = "none";
    s2.appendChild(el("p", "h", t.map)); s2.appendChild(el("p", "help", t.map_help));
    var mapBox = el("div", "map"); s2.appendChild(mapBox);
    box.appendChild(s2);

    // 3. options
    var s3 = el("div", "sec"); s3.style.display = "none";
    s3.appendChild(el("p", "h", t.opts));
    var lz = document.createElement("label"), cZero = document.createElement("input");
    cZero.type = "checkbox"; cZero.checked = lang !== "en";
    lz.appendChild(cZero); lz.appendChild(document.createTextNode(t.o_zero)); s3.appendChild(lz);
    var inPrefix = document.createElement("input"); inPrefix.type = "text"; inPrefix.maxLength = 30;
    field(s3, t.o_prefix, inPrefix);
    box.appendChild(s3);

    var run = el("button", "run", t.run); run.type = "button";
    var log = el("div", "log");
    var sum = el("div", "sum"); sum.style.display = "none";
    var wrap = el("div", "wrap"); wrap.style.display = "none";
    var dl = el("a", "dl", t.download);
    box.appendChild(run); box.appendChild(log); box.appendChild(sum); box.appendChild(wrap); box.appendChild(dl);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function resetOut() {
      dl.style.display = "none"; sum.style.display = "none"; wrap.style.display = "none"; log.textContent = "";
      if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
    }
    function buildMap() {
      mapBox.innerHTML = "";
      var g = st.grid, hr = +inHeader.value || 0;
      if (!g || !g.length) { s2.style.display = "none"; s3.style.display = "none"; return; }
      st.mapping = guessMapping(g, hr);
      for (var c = 0; c < st.mapping.length; c++) {
        (function (c) {
          var row = el("div", "mrow"), h = el("div", "mh");
          var head = hr > 0 && g[hr - 1] ? g[hr - 1][c].trim() : "";
          var b = el("b", null, t.col + " " + colLetter(c + 1) + (head ? ": " + head : ""));
          h.appendChild(b);
          var vals = columnValues(g, hr, c, 3);
          h.appendChild(el("i", null, vals.length ? t.sample + vals.join(" · ") : "—"));
          var sel = document.createElement("select");
          FIELDS.forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = t.f[f]; sel.appendChild(o); });
          sel.value = st.mapping[c];
          if (sel.value === "ignore") row.classList.add(P + "off");
          sel.addEventListener("change", function () {
            st.mapping[c] = sel.value; row.classList.toggle(P + "off", sel.value === "ignore"); resetOut();
          });
          row.appendChild(h); row.appendChild(sel); mapBox.appendChild(row);
        })(c);
      }
      s2.style.display = "block"; s3.style.display = "block";
    }
    function useGrid() {
      st.grid = st.sheets ? st.sheets[st.sheet].grid : null;
      inHeader.value = st.grid && st.grid.length ? guessHeaderRow(st.grid) : 1;
      opts1.style.display = "block";
      fSheet.style.display = st.sheets && st.sheets.length > 1 ? "block" : "none";
      buildMap();
    }
    function load(f) {
      resetOut();
      if (!f) return;
      if (/\.xls$/i.test(f.name)) { info.textContent = t.xls; return; }
      if (!/\.(xlsx|xlsm|csv|tsv|txt)$/i.test(f.name)) { info.textContent = t.unsupported + f.name; return; }
      info.textContent = t.loading;
      f.arrayBuffer().then(function (buf) { return openFile(f.name, buf); }).then(function (o) {
        st.sheets = o.sheets; st.sheet = 0; st.name = f.name.replace(/\.[^.]+$/, "");
        selSheet.innerHTML = "";
        o.sheets.forEach(function (s, i) { var op = document.createElement("option"); op.value = i; op.textContent = s.name; selSheet.appendChild(op); });
        // pick the first sheet that has data
        for (var i = 0; i < o.sheets.length; i++) if (o.sheets[i].grid.length) { st.sheet = i; break; }
        selSheet.value = st.sheet;
        info.textContent = fmt(t.loaded, { name: f.name, rows: o.sheets[st.sheet] ? o.sheets[st.sheet].grid.length : 0 }) + (o.encoding ? " · " + t.encoding + o.encoding : "");
        useGrid();
      }).catch(function (e) { info.textContent = t.error + (e && e.message ? e.message : e); });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { load(inFile.files[0]); };
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add(P + "on"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove(P + "on"); }); });
    drop.addEventListener("drop", function (e) { var fs = e.dataTransfer.files; load(fs && fs[0]); });
    bPaste.onclick = function () {
      resetOut();
      var g = gridFromText(ta.value || "", "paste.tsv");
      if (!g.length) { log.textContent = t.need_input; return; }
      st.sheets = [{ name: "paste", grid: g }]; st.sheet = 0; st.name = "contacts";
      info.textContent = fmt(t.pasted, { rows: g.length });
      useGrid();
    };
    selSheet.addEventListener("change", function () { st.sheet = +selSheet.value || 0; resetOut(); useGrid(); });
    inHeader.addEventListener("change", function () { resetOut(); buildMap(); });
    [cZero, inPrefix].forEach(function (x) { x.addEventListener("change", resetOut); });

    function showPreview(res) {
      var tbl = el("table", "tbl"), thead = document.createElement("thead"), tr = document.createElement("tr");
      [t.th_name, t.th_phone, t.th_email, t.th_org].forEach(function (h) { tr.appendChild(el("th", null, h)); });
      thead.appendChild(tr); tbl.appendChild(thead);
      var tb = document.createElement("tbody");
      res.contacts.slice(0, PREVIEW_MAX).forEach(function (x) {
        var r = document.createElement("tr");
        [x.name, x.phones.join(", "), x.emails.join(", "), x.org].forEach(function (v) { r.appendChild(el("td", null, v)); });
        tb.appendChild(r);
      });
      if (res.contacts.length > PREVIEW_MAX) {
        var r2 = document.createElement("tr"), td = el("td", null, fmt(t.more, { n: res.contacts.length - PREVIEW_MAX }));
        td.colSpan = 4; r2.appendChild(td); tb.appendChild(r2);
      }
      tbl.appendChild(tb); wrap.innerHTML = ""; wrap.appendChild(tbl); wrap.style.display = "block";
    }

    run.onclick = function () {
      resetOut();
      if (!st.grid || !st.grid.length) { log.textContent = t.need_input; return; }
      var res;
      try {
        res = convert(st.grid, { headerRow: +inHeader.value || 0, mapping: st.mapping, restoreZero: cZero.checked, prefix: inPrefix.value });
      } catch (e) {
        log.textContent = e.code === "no_cols" ? t.no_cols : t.error + (e && e.message ? e.message : e);
        return;
      }
      if (!res.contacts.length) { log.textContent = t.none; return; }
      var lines = [fmt(t.s_made, { n: res.contacts.length })];
      if (res.skipped) lines.push(fmt(t.s_skipped, { n: res.skipped }));
      if (res.zeroFixed) lines.push(fmt(t.s_zero, { n: res.zeroFixed }));
      if (res.contacts.length > 3000) lines.push(t.s_big);
      sum.textContent = lines.join("\n"); sum.style.display = "block";
      showPreview(res);
      var blob = new Blob([res.vcf], { type: "text/vcard;charset=utf-8" });
      lastUrl = URL.createObjectURL(blob);
      dl.href = lastUrl; dl.download = (st.name || "contacts") + ".vcf";
      dl.style.display = "block";
    };
  }

  var api = {
    version: VERSION, convert: convert, guessMapping: guessMapping, guessHeaderRow: guessHeaderRow,
    gridFromText: gridFromText, gridFromSheet: gridFromSheet, openFile: openFile, mount: mount,
    _decodeBytes: decodeBytes, _guessFromHeader: guessFromHeader, _splitFull: splitFull, _parseBirthday: parseBirthday, _T: T, _FIELDS: FIELDS
  };
  window.ToolNestExcelToVcf = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-excel-to-vcf, .toolnest-excel-to-vcf");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
