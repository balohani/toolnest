/*!
 * ToolNest Excel Masking v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/excel-masking
 *
 * Masks personal data in an Excel/CSV file (or pasted cells) column by column:
 *   name (홍*동, J*** S****), phone (010-****-5678), email (ab****@gmail.com),
 *   ID number (900101-1******, ***-**-6789), card/account (****-****-****-3456),
 *   address (keeps the city/ward), date of birth (1990-**-**), hide all, or keep first N / last M characters.
 * The rule for each column is guessed from the header and the values, and can be changed.
 * Everything else in the file (other columns, formatting, other sheets) stays as it was.
 * Runs entirely in the browser: files are never uploaded.
 *
 * Embed:
 *   <div id="toolnest-excel-masking" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/excel-masking/excel-masking.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) when a file is opened or saved.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var PREVIEW_ROWS = 8;
  var RULES = ["none", "name", "phone", "email", "id", "card", "address", "birth", "all", "custom"];

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "개인정보 마스킹 (이름·전화번호·이메일 가리기)",
      tab_file: "엑셀·CSV 파일",
      tab_paste: "셀 붙여넣기",
      drop: "마스킹할 엑셀 또는 CSV 파일을 끌어다 놓거나",
      pick: "파일 선택",
      loading: "파일을 읽는 중…",
      loaded: "{name} · 시트 {sheets}개",
      encoding: "인코딩 ",
      sheet: "시트",
      header_row: "머리글(제목 줄) 행 번호 (없으면 0)",
      paste_ph: "엑셀에서 범위를 복사해 그대로 붙여 넣거나, 한 줄에 하나씩 입력하세요.\n예)\n이름\t전화번호\t이메일\n홍길동\t010-1234-5678\thong@example.com",
      paste_header: "첫 줄은 제목 줄",
      cols: "열마다 가리는 방식",
      cols_hint: "제목과 내용을 보고 미리 골라 두었습니다. 틀리면 바꿔 주세요.",
      col_empty: "(빈 열)",
      mask_char: "가림 문자",
      keep_first: "앞에서 남길 글자 수",
      keep_last: "뒤에서 남길 글자 수",
      out: "파일 형식",
      o_xlsx: "엑셀 (.xlsx, 서식·다른 시트 유지)",
      o_csv: "CSV (UTF-8, 엑셀에서 한글 안 깨짐)",
      run: "마스킹하기",
      running: "처리 중…",
      download: "결과 파일 다운로드",
      copy: "결과 복사 (엑셀에 붙여넣기용)",
      copied: "복사했습니다. 엑셀에서 Ctrl+V로 붙여 넣으세요.",
      save_xlsx: "엑셀 파일로 저장",
      summary: "데이터 {rows}행 · 마스킹한 열 {cols}개 · 바뀐 칸 {cells}개",
      preview: "미리보기 (처음 {n}행, 가린 열만)",
      none_chosen: "가릴 열을 하나 이상 골라 주세요.",
      need_file: "먼저 파일을 선택해 주세요.",
      need_text: "붙여 넣은 내용이 없습니다.",
      no_rows: "제목 줄 아래에 데이터가 없습니다.",
      xls: "옛 형식(.xls)은 읽지 못합니다. 엑셀에서 '다른 이름으로 저장' → .xlsx로 바꾼 뒤 올려 주세요.",
      unsupported: "지원하지 않는 파일입니다: ",
      error: "오류: ",
      suffix: "_마스킹",
      note: "원본 파일은 그대로 두고, 가린 결과를 새 파일로 받습니다. 가린 열에 수식이 있던 칸은 계산 결과를 가린 글자로 바뀝니다. 다른 칸의 수식이 가린 칸을 참조하면 저장된 계산 결과를 지우고, 엑셀에서 열 때 다시 계산되게 합니다.",
      privacy: "파일은 서버로 전송되지 않고 이 브라우저 안에서만 처리됩니다.",
      r: {
        none: "가리지 않음", name: "이름 (홍*동)", phone: "전화번호 (010-****-5678)", email: "이메일 (ab****@naver.com)",
        id: "주민등록번호 (900101-1******)", card: "카드·계좌번호 (뒤 4자리만)", address: "주소 (시·구까지만)",
        birth: "생년월일 (1990-**-**)", all: "전부 가리기", custom: "직접 지정 (앞·뒤 글자 수)"
      }
    },
    en: {
      title: "Mask Personal Data (names, phone numbers, emails)",
      tab_file: "Excel / CSV file",
      tab_paste: "Paste cells",
      drop: "Drop the Excel or CSV file you want to mask here, or",
      pick: "Choose file",
      loading: "Reading the file…",
      loaded: "{name} · {sheets} sheet(s)",
      encoding: "Encoding ",
      sheet: "Sheet",
      header_row: "Header row number (0 if none)",
      paste_ph: "Copy a range in Excel and paste it here, or type one value per line.\nExample:\nName\tPhone\tEmail\nJohn Smith\t(555) 123-4567\tjohn@example.com",
      paste_header: "First line is a header",
      cols: "How to mask each column",
      cols_hint: "Picked from each column's header and values. Change any that look wrong.",
      col_empty: "(empty column)",
      mask_char: "Mask character",
      keep_first: "Characters to keep at the start",
      keep_last: "Characters to keep at the end",
      out: "Output format",
      o_xlsx: "Excel (.xlsx, keeps formatting and other sheets)",
      o_csv: "CSV (UTF-8)",
      run: "Mask data",
      running: "Working…",
      download: "Download the masked file",
      copy: "Copy result (to paste into Excel)",
      copied: "Copied. Paste it into Excel with Ctrl+V.",
      save_xlsx: "Save as Excel file",
      summary: "{rows} data rows · {cols} column(s) masked · {cells} cells changed",
      preview: "Preview (first {n} rows, masked columns only)",
      none_chosen: "Choose a masking rule for at least one column.",
      need_file: "Choose a file first.",
      need_text: "Nothing has been pasted yet.",
      no_rows: "There is no data below the header row.",
      xls: "Old .xls files can't be read. Open it in Excel, use Save As -> .xlsx, then try again.",
      unsupported: "Unsupported file: ",
      error: "Error: ",
      suffix: "_masked",
      note: "Your original file is not changed; you download a masked copy. A formula cell in a masked column becomes the masked text of its result. Formulas elsewhere that refer to a masked cell lose their stored result, and Excel recalculates them when the file opens.",
      privacy: "Files are never uploaded. Everything happens inside this browser.",
      r: {
        none: "Don't mask", name: "Name (J*** S****)", phone: "Phone ((555) ***-4567)", email: "Email (jo****@gmail.com)",
        id: "SSN / ID number (***-**-6789)", card: "Card / account (last 4 only)", address: "Address (keep city, state, ZIP)",
        birth: "Date of birth (1990-**-**)", all: "Hide everything", custom: "Custom (keep first / last characters)"
      }
    },
    ja: {
      title: "個人情報マスキング(氏名・電話番号・メールを伏せ字に)",
      tab_file: "Excel・CSVファイル",
      tab_paste: "セルを貼り付け",
      drop: "マスキングしたいExcelまたはCSVファイルをここにドロップするか",
      pick: "ファイルを選択",
      loading: "ファイルを読み込み中…",
      loaded: "{name} · シート{sheets}枚",
      encoding: "文字コード ",
      sheet: "シート",
      header_row: "見出し行の番号(なければ0)",
      paste_ph: "Excelで範囲をコピーしてそのまま貼り付けるか、1行に1件ずつ入力してください。\n例)\n氏名\t電話番号\tメール\n山田 太郎\t090-1234-5678\tyamada@example.jp",
      paste_header: "1行目は見出し",
      cols: "列ごとの伏せ方",
      cols_hint: "見出しと中身から自動で選んでいます。違っていたら変更してください。",
      col_empty: "(空の列)",
      mask_char: "伏せ字に使う文字",
      keep_first: "先頭に残す文字数",
      keep_last: "末尾に残す文字数",
      out: "保存形式",
      o_xlsx: "Excel(.xlsx、書式・ほかのシートはそのまま)",
      o_csv: "CSV(UTF-8、BOM付き)",
      run: "マスキングする",
      running: "処理中…",
      download: "結果ファイルをダウンロード",
      copy: "結果をコピー(Excelに貼り付け用)",
      copied: "コピーしました。ExcelでCtrl+Vで貼り付けてください。",
      save_xlsx: "Excelファイルで保存",
      summary: "データ{rows}行 · 伏せた列{cols}列 · 変更したセル{cells}個",
      preview: "プレビュー(最初の{n}行、伏せた列のみ)",
      none_chosen: "伏せる列を1つ以上選んでください。",
      need_file: "先にファイルを選んでください。",
      need_text: "貼り付けた内容がありません。",
      no_rows: "見出し行の下にデータがありません。",
      xls: "古い形式(.xls)は読み込めません。Excelで「名前を付けて保存」→.xlsxにしてから選んでください。",
      unsupported: "対応していないファイルです: ",
      error: "エラー: ",
      suffix: "_マスキング",
      note: "元のファイルは変更せず、伏せ字にしたコピーをダウンロードします。伏せた列の数式セルは、計算結果を伏せ字にした文字に置き換わります。ほかのセルの数式が伏せたセルを参照している場合は、保存されている計算結果を消し、Excelで開いたときに再計算されるようにします。",
      privacy: "ファイルはサーバーに送信されず、このブラウザの中だけで処理されます。",
      r: {
        none: "伏せない", name: "氏名(山* 太*)", phone: "電話番号(090-****-5678)", email: "メール(ya****@gmail.com)",
        id: "マイナンバー・ID番号(末尾4桁のみ)", card: "カード・口座番号(末尾4桁のみ)", address: "住所(市区町村まで)",
        birth: "生年月日(1990-**-**)", all: "すべて伏せる", custom: "指定(先頭・末尾の文字数)"
      }
    }
  };

  // ------------------------------------------------------------------ helpers
  function isBlank(v) { return v === null || v === undefined || (typeof v === "string" && v.trim() === ""); }
  function userError(m) { var e = new Error(m); e.user = true; return e; }
  function colLetter(n) {
    var s = "";
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }
  function chars(s) { return Array.from(String(s)); }
  function repeat(ch, n) { var s = ""; for (var i = 0; i < n; i++) s += ch; return s; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  var RE_WS = /\s/;

  // ------------------------------------------------------------------ masking rules
  // Every rule takes the cell text and returns the masked text. Whitespace and separators are kept.

  var RE_LATIN = /[A-Za-z\u00C0-\u024F]/;
  function maskWord(w, ch) {
    var a = chars(w);
    // leading/trailing punctuation such as "(" or "," stays
    var s = 0, e = a.length;
    while (s < e && /[\s.,()\[\]"'“”‘’「」『』·]/.test(a[s])) s++;
    while (e > s && /[\s.,()\[\]"'“”‘’「」『』·]/.test(a[e - 1])) e--;
    var core = a.slice(s, e), n = core.length, out;
    if (n <= 1) return w;
    if (RE_LATIN.test(core[0])) {
      // Latin names: keep the first letter (John -> J***)
      out = [core[0]];
      for (var i = 1; i < n; i++) out.push(/[-']/.test(core[i]) ? core[i] : ch);
    } else if (n === 2) {
      out = [core[0], ch];
    } else {
      out = [core[0]];
      for (var j = 1; j < n - 1; j++) out.push(ch);
      out.push(core[n - 1]);
    }
    return a.slice(0, s).join("") + out.join("") + a.slice(e).join("");
  }
  function maskName(text, ch) {
    // 님, 様, さん etc. after a space are short and stay as they are (one-letter words are never masked)
    return String(text).split(/(\s+)/).map(function (w) { return RE_WS.test(w) || w === "" ? w : maskWord(w, ch); }).join("");
  }

  function maskDigitsExceptLast(s, keep, ch) {
    var total = (s.match(/\d/g) || []).length, seen = 0;
    return s.replace(/\d/g, function (d) { seen++; return seen > total - keep ? d : ch; });
  }
  function maskPhoneToken(tok, ch) {
    var groups = tok.match(/\d+/g) || [];
    var digits = groups.join("");
    if (digits.length < 5) return tok;
    if (groups.length >= 2) {
      // mask the second-to-last group: 010-****-5678, (555) ***-4567, +82 10-****-5678, ****-5678
      var target = groups.length - 2, gi = -1;
      return tok.replace(/\d+/g, function (g) { gi++; return gi === target ? repeat(ch, g.length) : g; });
    }
    // one block of digits: keep the first 3 and the last 4 when long enough
    var n = digits.length, head = n >= 10 ? 3 : 0, out = "";
    for (var i = 0; i < n; i++) out += i < head || i >= n - 4 ? digits.charAt(i) : ch;
    return tok.replace(/\d+/, out);
  }
  var RE_PHONE = /\+?\(?\d[\d\s\-().]{5,}\d/g;
  function maskPhone(text, ch) {
    var s = String(text), hit = false;
    var out = s.replace(RE_PHONE, function (m) { hit = true; return maskPhoneToken(m, ch); });
    if (hit) return out;
    return (s.match(/\d/g) || []).length >= 5 ? maskDigitsExceptLast(s, 4, ch) : s;
  }
  function phoneFix(v) {
    // Excel drops the leading 0 of Korean mobile numbers typed as numbers: 1012345678 -> 01012345678
    if (typeof v === "number" && v >= 1000000000 && v < 2000000000 && Math.floor(v) === v && /^1[016789]/.test(String(v))) return "0" + String(v);
    return null;
  }

  var RE_EMAIL = /([^\s@<>(),;:"']+)@([A-Za-z0-9.\-]+\.[A-Za-z]{2,})/g;
  function maskLocal(local, ch) {
    var a = chars(local), n = a.length, keep = n <= 2 ? 1 : n <= 4 ? 2 : Math.min(3, Math.ceil(n / 3));
    if (n <= 1) return ch;
    return a.slice(0, keep).join("") + repeat(ch, n - keep);
  }
  function maskEmail(text, ch) {
    var s = String(text), hit = false;
    var out = s.replace(RE_EMAIL, function (m, local, domain) { hit = true; return maskLocal(local, ch) + "@" + domain; });
    return hit ? out : maskCustom(s, ch, 2, 0);
  }

  var RE_RRN = /(\d{2}[01]\d[0-3]\d)(\s*[-‐−–]?\s*)([1-8])(\d{6})(?!\d)/g;
  function maskId(text, ch) {
    var s = String(text), hit = false;
    // Korean resident registration number: birth date and the gender digit stay (900101-1******)
    var out = s.replace(RE_RRN, function (m, a, sep, g, rest) { hit = true; return a + sep + g + repeat(ch, rest.length); });
    if (hit) return out;
    var n = (s.match(/\d/g) || []).length;
    if (n >= 5) return maskDigitsExceptLast(s, 4, ch);
    return maskCustom(s, ch, 0, 0);
  }
  function maskCard(text, ch) {
    var s = String(text);
    if ((s.match(/\d/g) || []).length >= 5) return maskDigitsExceptLast(s, 4, ch);
    return maskCustom(s, ch, 0, 0);
  }

  function maskAll(text, ch) {
    return chars(text).map(function (c) { return RE_WS.test(c) || /[-‐−–@.,:\/()]/.test(c) ? c : ch; }).join("");
  }
  function maskAllHard(text, ch) {
    return chars(text).map(function (c) { return RE_WS.test(c) ? c : ch; }).join("");
  }

  var RE_JP_HEAD = /^(〒?\s*\d{3}[-－]?\d{4}\s*)?(東京都|北海道|(?:京都|大阪)府|[^\s\d]{2,3}県)?([^\s\d]*?郡[^\s\d]*?[町村]|[^\s\d]*?市[^\s\d]+?区|[^\s\d]+?[市区町村])?/;
  function maskAddress(text, ch) {
    var s = String(text).trim();
    if (!s) return String(text);
    // Japanese style (no spaces): keep postal code, prefecture and municipality
    if (/[\u3040-\u30FF\u4E00-\u9FFF]/.test(s) && !/[가-힣]/.test(s)) {
      var m = s.match(RE_JP_HEAD);
      var head = m ? m[0] : "";
      if (head && head.length < s.length) return head + maskAllHard(s.slice(head.length), ch);
    }
    // US style: keep "City, ST ZIP" (the last two comma parts, or the last one when there are two), mask the street
    if (!/[가-힣\u3040-\u30FF\u4E00-\u9FFF]/.test(s)) {
      var parts = s.split(",");
      if (parts.length >= 2) {
        var k = parts.length >= 3 ? 2 : 1;
        return parts.slice(0, -k).map(function (p) { return maskAllHard(p, ch); }).join(",") + "," + parts.slice(-k).join(",");
      }
      var tail = s.match(/\s([A-Z]{2}\s+\d{5}(-\d{4})?)$/);
      if (tail) return maskAllHard(s.slice(0, tail.index), ch) + s.slice(tail.index);
      return maskAllHard(s, ch);
    }
    // Korean style: keep the first two words (서울특별시 강남구), plus the 3rd when the 2nd is a city with wards (수원시 영통구)
    var words = s.split(/(\s+)/), out = [], kept = 0, limit = 2;
    var postal = /^\(?\d{5}\)?$/.test(words[0]) ? 1 : 0;
    if (postal) limit++;
    var real = words.filter(function (w) { return w && !RE_WS.test(w); });
    if (/시$/.test(real[postal + 1] || "") && /구$/.test(real[postal + 2] || "")) limit++;
    if (real.length <= 1) return maskCustom(s, ch, Math.min(3, Math.floor(chars(s).length / 2)), 0);
    words.forEach(function (w) {
      if (!w || RE_WS.test(w)) { out.push(w); return; }
      if (kept < limit && kept < real.length - 1) { out.push(w); kept++; return; }
      out.push(maskAllHard(w, ch));
    });
    return out.join("");
  }

  function maskBirth(value, ch) {
    if (value instanceof Date) {
      return value.getUTCFullYear() + "-" + repeat(ch, 2) + "-" + repeat(ch, 2);
    }
    var s = String(value);
    var groups = s.match(/\d+/g) || [];
    if (!groups.length) return maskCustom(s, ch, 0, 0);
    if (groups.length === 1 && groups[0].length === 8) return s.replace(groups[0], groups[0].slice(0, 4) + repeat(ch, 4));
    if (groups.length === 1 && groups[0].length === 6) return s.replace(groups[0], groups[0].slice(0, 2) + repeat(ch, 4));
    var gi = -1;
    return s.replace(/\d+/g, function (g) { gi++; return gi === 0 ? g : repeat(ch, g.length); });
  }

  function maskCustom(text, ch, first, last) {
    var a = chars(text), idx = [];
    a.forEach(function (c, i) { if (!RE_WS.test(c)) idx.push(i); });
    var n = idx.length;
    if (!n) return String(text);
    first = Math.max(0, first | 0); last = Math.max(0, last | 0);
    // always hide at least one character
    var k1 = Math.min(first, n - 1), k2 = Math.min(last, n - 1 - k1);
    idx.forEach(function (pos, j) { if (j >= k1 && j < n - k2) a[pos] = ch; });
    return a.join("");
  }

  function excelDateToJs(n) { return new Date(Math.round((n - 25569) * 86400000)); }
  function maskValue(value, rule, opt) {
    opt = opt || {};
    var ch = opt.ch || "*";
    if (rule === "none" || value === null || value === undefined) return value;
    if (rule === "birth" && value instanceof Date) return maskBirth(value, ch);
    if (rule === "birth" && typeof value === "number" && opt.dateNumber) return maskBirth(excelDateToJs(value), ch);
    var text = value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
    if (rule === "phone") { var f = phoneFix(value); if (f) text = f; }
    if (text.trim() === "") return value;
    // full-width digits (０９０-１２３４) are read as normal digits so they get masked too
    if (/phone|id|card|birth/.test(rule)) text = text.replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0xFEE0); }).replace(/[－ー―]/g, function (c, i, str) { return /\d/.test(str.charAt(i - 1)) ? "-" : c; });
    switch (rule) {
      case "name": return maskName(text, ch);
      case "phone": return maskPhone(text, ch);
      case "email": return maskEmail(text, ch);
      case "id": return maskId(text, ch);
      case "card": return maskCard(text, ch);
      case "address": return maskAddress(text, ch);
      case "birth": return maskBirth(text, ch);
      case "all": return maskAll(text, ch);
      case "custom": return maskCustom(text, ch, opt.first === undefined ? 1 : opt.first, opt.last === undefined ? 1 : opt.last);
    }
    return value;
  }

  // ------------------------------------------------------------------ guessing the rule of a column
  var HEADER_RULES = [
    ["email", /e-?mail|메일|メール|mail\s*address/i],
    ["id", /주민|외국인등록|resident|ssn|social\s*security|national\s*id|id\s*(number|no)|passport|여권|マイナンバー|個人番号|免許証/i],
    ["card", /카드|계좌|card|account\s*(number|no)|acct|iban|口座|カード/i],
    ["phone", /전화|연락처|휴대|핸드폰|폰번호|phone|mobile|cell|tel\b|telephone|fax|電話|携帯|ＴＥＬ|TEL/i],
    ["birth", /생년월일|생일|birth|dob\b|生年月日|誕生日/i],
    ["address", /주소|address|addr\b|street|住所|所在地/i],
    ["name", /^(이름|성명|성함|고객명|회원명|신청자|신청자명|당첨자|당첨자명|수령인|수령자|받는\s?분|받는\s?사람|보내는\s?분|예금주|담당자|담당자명|학생명|학생\s?이름|참가자|참가자명|name|full\s*name|first\s*name|last\s*name|given\s*name|surname|family\s*name|customer(\s*name)?|contact(\s*name)?|recipient|winner|氏名|名前|お名前|フルネーム|姓|名|氏名（漢字）|ふりがな|フリガナ|カナ氏名|担当者|担当者名|受取人|当選者)$/i]
  ];
  var RE_C_EMAIL = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
  var RE_C_RRN = /^\d{6}\s*-?\s*[1-8]\d{6}$/;
  var RE_C_PHONE = /^(\+?\d{1,3}[\s-]?)?(\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{4}$/;
  var RE_C_CARD = /^\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{2,4}$/;
  var RE_C_KNAME = /^[가-힣]{2,4}$/;
  function looksLikeAddress(s) {
    if (!s || s.length < 6) return false;
    if (/^(\(?\d{5}\)?\s*)?(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충청|충북|충남|전라|전북|전남|경상|경북|경남|제주)\S*\s+\S+/.test(s)) return true;
    if (/^(〒?\s*\d{3}-?\d{4}\s*)?(東京都|北海道|(大阪|京都)府|.{2,3}県)/.test(s)) return true;
    if (/\b[A-Z]{2}\s+\d{5}(-\d{4})?\s*$/.test(s)) return true;
    return false;
  }
  function guessRule(header, samples) {
    var h = String(header || "").trim();
    if (h) {
      if (/파일|file|상품|제품|product|회사|company|업체|company|item|品名|商品|会社|ファイル|user\s*name|username|아이디|닉네임/i.test(h) && !/e-?mail|메일/i.test(h)) {
        // "회사명", "Product name", "File name" are not personal names
        if (!/주소|address|住所|전화|phone|電話/i.test(h)) return "none";
      }
      for (var i = 0; i < HEADER_RULES.length; i++) if (HEADER_RULES[i][1].test(h)) return HEADER_RULES[i][0];
      if (/(명|자)$/.test(h) && /고객|회원|주문자|구매자|입금자|예약자|신청|대표자|보호자|학부모/.test(h)) return "name";
    }
    var vals = (samples || []).map(function (x) { return x instanceof Date ? "" : String(x === null || x === undefined ? "" : x).trim(); }).filter(function (x) { return x; }).slice(0, 50);
    if (!vals.length) return "none";
    function share(re) { return vals.filter(function (v) { return typeof re === "function" ? re(v) : re.test(v); }).length / vals.length; }
    if (share(RE_C_EMAIL) >= 0.6) return "email";
    if (share(RE_C_RRN) >= 0.6) return "id";
    if (share(RE_C_CARD) >= 0.6) return "card";
    if (share(function (v) { return RE_C_PHONE.test(v) && (v.replace(/\D/g, "").length >= 9); }) >= 0.6) return "phone";
    if (share(looksLikeAddress) >= 0.6) return "address";
    if (share(RE_C_KNAME) >= 0.8 && vals.length >= 3) return "name";
    return "none";
  }

  // ------------------------------------------------------------------ files (ExcelJS)
  function plainValue(v) {
    if (v === null || v === undefined) return null;
    if (v instanceof Date) return v;
    if (typeof v === "object") {
      if (v.formula !== undefined || v.sharedFormula !== undefined || "result" in v) {
        var r = v.result;
        return r === undefined || r === null ? null : plainValue(r);
      }
      if (v.richText) return v.richText.map(function (x) { return x.text; }).join("");
      if (v.text !== undefined) return plainValue(v.text);
      if (v.error) return null;
      return null;
    }
    return v;
  }
  function textOf(v) {
    v = plainValue(v);
    if (v === null || v === undefined) return "";
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return String(v);
  }
  var COMMON_HANGUL = null;
  function commonHangul() {
    if (COMMON_HANGUL) return COMMON_HANGUL;
    COMMON_HANGUL = new Set();
    var dec = new TextDecoder("euc-kr"), buf = new Uint8Array(2);
    for (var lead = 0xB0; lead <= 0xC8; lead++) for (var tr = 0xA1; tr <= 0xFE; tr++) {
      buf[0] = lead; buf[1] = tr;
      var c = dec.decode(buf);
      if (c.length === 1) COMMON_HANGUL.add(c);
    }
    return COMMON_HANGUL;
  }
  function plausibility(text) {
    var set = commonHangul(), score = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i), o = text.charCodeAt(i);
      if (o >= 0xAC00 && o <= 0xD7A3) score += set.has(c) ? 1 : -2;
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
      var sc = plausibility(txt);
      if (!best || sc > best.s) best = { s: sc, text: txt, enc: p[1] };
    });
    if (best) return { text: best.text, enc: best.enc };
    return { text: new TextDecoder("windows-1252").decode(bytes), enc: "Latin-1" };
  }
  function sniffDelimiter(text, fileName) {
    var first = text.split(/\r?\n/).slice(0, 5).join("\n"), best = ",", bestCount = 0;
    [",", "\t", ";", "|"].forEach(function (d) {
      var c = first.split(d).length - 1;
      if (c > bestCount) { best = d; bestCount = c; }
    });
    if (bestCount === 0 && /\.tsv$/i.test(fileName)) return "\t";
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
  function parsePaste(text) {
    var s = String(text || "").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
    if (!s.trim()) return [];
    return parseCsv(s + "\n", "\t");
  }
  function safeSheetName(s) {
    s = String(s).replace(/[\\\/\?\*\[\]:]/g, "_").replace(/^'+|'+$/g, "").trim();
    return (s || "Sheet1").slice(0, 31);
  }
  function openFile(ExcelJS, name, buf) {
    var wb = new ExcelJS.Workbook();
    if (/\.(xlsx|xlsm)$/i.test(name)) {
      return wb.xlsx.load(buf).then(function () { return { wb: wb, encoding: null, csv: false }; });
    }
    if (/\.(csv|tsv|txt)$/i.test(name)) {
      var d = decodeBytes(new Uint8Array(buf));
      var rows = parseCsv(d.text, sniffDelimiter(d.text, name));
      var ws = wb.addWorksheet(safeSheetName(name.replace(/\.[^.]+$/, "")));
      // CSV cells stay text, so phone numbers keep their leading 0
      rows.forEach(function (r) { ws.addRow(r.map(function (v) { return v === "" ? null : v; })); });
      return Promise.resolve({ wb: wb, encoding: d.enc, csv: true });
    }
    return Promise.reject(new Error("unsupported"));
  }

  // A sheet as a plain grid: rows[r][c] (0-based) of plain values. Used for guessing and preview.
  function sheetGrid(ws, maxRows) {
    var out = [], n = Math.min(ws.rowCount || 0, maxRows || 1e9), cols = Math.max(ws.columnCount || 0, 1);
    for (var r = 1; r <= n; r++) {
      var row = ws.findRow(r), vals = [];
      for (var c = 1; c <= cols; c++) vals.push(row ? plainValue(row.getCell(c).value) : null);
      out.push(vals);
    }
    return out;
  }
  function gridWidth(grid) { var w = 0; grid.forEach(function (r) { if (r.length > w) w = r.length; }); return w; }
  function guessHeaderRow(grid) {
    // the first row whose cells are mostly short text and whose next row differs is the header
    var maxW = 0, i;
    var counts = grid.slice(0, 30).map(function (r) {
      var f = 0, txt = 0;
      r.forEach(function (v) { if (!isBlank(v)) { f++; if (typeof v === "string" && v.length <= 30 && !/\d{3,}|@/.test(v)) txt++; } });
      if (f > maxW) maxW = f;
      return [f, txt];
    });
    if (!maxW) return 1;
    for (i = 0; i < counts.length; i++) {
      var f = counts[i][0], tt = counts[i][1];
      if (f >= Math.max(1, Math.floor(maxW * 0.6))) {
        if (tt >= Math.max(1, Math.ceil(f * 0.7))) {
          var hdrRules = [], dataRules = [];
          grid[i].forEach(function (v, c) {
            if (isBlank(v)) return;
            hdrRules.push(guessRule(v, []));
            var vals = grid.slice(i, i + 30).map(function (r) { return r[c]; }).filter(function (x) { return !isBlank(x); });
            dataRules.push(guessRule("", vals));
          });
          // a row of names (홍길동, 김철수) is data, not a header, unless it carries header words
          if (hdrRules.some(function (x) { return x !== "none"; }) || !dataRules.some(function (x) { return x !== "none"; })) return i + 1;
        }
        return i; // first full row is data: no header (0) or the row above it
      }
    }
    return 1;
  }
  function columnInfo(grid, headerRow) {
    var w = gridWidth(grid), out = [];
    for (var c = 0; c < w; c++) {
      var name = headerRow > 0 && grid[headerRow - 1] ? textOf(grid[headerRow - 1][c]).trim() : "";
      var samples = [];
      for (var r = headerRow; r < grid.length && samples.length < 50; r++) {
        var v = grid[r] ? grid[r][c] : null;
        if (!isBlank(v)) samples.push(v);
      }
      var rule = guessRule(name, samples);
      if (rule === "birth" || (rule === "none" && samples.length && samples.every(function (x) { return x instanceof Date; }) && /생|birth|生/i.test(name))) rule = "birth";
      out.push({ col: c + 1, name: name, label: colLetter(c + 1) + (name ? ": " + name : ""), rule: rule, empty: !samples.length, sample: samples[0] });
    }
    return out;
  }

  function maskGrid(grid, headerRow, rules, opt) {
    // rules: {colNumber(1-based): rule}; returns a new grid and counts
    var cols = Object.keys(rules).filter(function (k) { return rules[k] && rules[k] !== "none"; });
    var cells = 0, rows = 0;
    var out = grid.map(function (r, ri) {
      if (ri < headerRow) return r.slice();
      var has = r.some(function (v) { return !isBlank(v); });
      if (has) rows++;
      var copy = r.slice();
      cols.forEach(function (k) {
        var c = parseInt(k, 10) - 1, v = copy[c];
        if (isBlank(v)) return;
        var m = maskValue(v, rules[k], opt);
        if (m !== v) { copy[c] = m; cells++; }
      });
      return copy;
    });
    return { grid: out, counts: { rows: rows, cols: cols.length, cells: cells } };
  }

  function maskWorksheet(ws, headerRow, rules, opt) {
    var cols = Object.keys(rules).filter(function (k) { return rules[k] && rules[k] !== "none"; });
    var cells = 0, rows = 0, n = ws.rowCount || 0;
    for (var r = headerRow + 1; r <= n; r++) {
      var row = ws.findRow(r);
      if (!row) continue;
      var has = false;
      row.eachCell(function (cell) { if (!isBlank(textOf(cell.value))) has = true; });
      if (has) rows++;
      cols.forEach(function (k) {
        var cell = row.getCell(parseInt(k, 10)), v = plainValue(cell.value);
        if (isBlank(v)) return;
        var isDateFmt = typeof v === "number" && cell.numFmt && /[yd]/i.test(String(cell.numFmt).replace(/"[^"]*"/g, ""));
        var m = maskValue(v, rules[k], { ch: opt.ch, first: opt.first, last: opt.last, dateNumber: isDateFmt });
        if (m === v) return;
        if (opt.originals) opt.originals.push(textOf(v));
        cell.value = m;
        // a masked value is text: drop number/date formats so Excel shows it as written
        if (cell.numFmt) cell.numFmt = "@";
        cells++;
      });
    }
    if (!rows) throw userError("NO_ROWS");
    return { rows: rows, cols: cols.length, cells: cells };
  }

  // Formulas elsewhere that point at a masked cell (=A2&"님") keep a cached result with the original value.
  // Drop those cached results; Excel recalculates them when the file is opened.
  function scrubFormulaResults(wb, originals) {
    var set = originals.filter(function (x) { return x && x.length >= 2; });
    if (!set.length) return 0;
    var n = 0;
    wb.worksheets.forEach(function (ws) {
      ws.eachRow({ includeEmpty: false }, function (row) {
        row.eachCell({ includeEmpty: false }, function (cell) {
          var v = cell.value;
          if (!v || typeof v !== "object" || (v.formula === undefined && v.sharedFormula === undefined)) return;
          var r = textOf(v.result);
          if (!r) return;
          for (var i = 0; i < set.length; i++) {
            if (r.indexOf(set[i]) >= 0) {
              var nv = {};
              if (v.formula !== undefined) nv.formula = v.formula; else nv.sharedFormula = v.sharedFormula;
              if (v.shareType) nv.shareType = v.shareType;
              if (v.ref) nv.ref = v.ref;
              cell.value = nv;
              n++;
              return;
            }
          }
        });
      });
    });
    if (n) { wb.calcProperties = wb.calcProperties || {}; wb.calcProperties.fullCalcOnLoad = true; }
    return n;
  }

  function csvField(v) {
    v = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
    return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function sheetToCsv(ws) {
    var n = ws.rowCount || 0, w = Math.max(ws.columnCount || 0, 1), lines = [];
    for (var r = 1; r <= n; r++) {
      var row = ws.findRow(r), vals = [];
      for (var c = 1; c <= w; c++) vals.push(csvField(row ? textOf(row.getCell(c).value) : ""));
      lines.push(vals.join(","));
    }
    return "\uFEFF" + lines.join("\r\n") + "\r\n";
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

  // ------------------------------------------------------------------ UI
  var P = "tn-excel-masking-";
  var CSS =
    "." + P + "box{max-width:720px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "tabs{display:flex;gap:6px;margin:0 0 12px}" +
    "." + P + "tab{flex:1;padding:10px 8px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;color:#374151;font-size:14px;font-weight:600;cursor:pointer}" +
    "." + P + "tab.on{background:#2563eb;border-color:#2563eb;color:#fff}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:12px;padding:22px 12px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 10px;color:#6b7280}" +
    "." + P + "btn2{display:inline-block;margin:4px;padding:9px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "file{margin:10px 0 0;font-size:14px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "ta{width:100%;min-height:150px;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;line-height:1.5;font-family:inherit;color:#111827;resize:vertical;tab-size:12}" +
    "." + P + "sec{margin:14px 0 0}" +
    "." + P + "h{font-weight:700;font-size:14px;margin:0 0 2px;color:#111827}" +
    "." + P + "hint{font-size:12px;color:#6b7280;margin:0 0 8px}" +
    "." + P + "field{display:block;margin:8px 0}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input{width:100%;max-width:420px;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "row{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;padding:8px 0;border-bottom:1px solid #f1f5f9}" +
    "." + P + "row .n{flex:1 1 180px;min-width:0;font-size:14px;font-weight:600;color:#111827;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "." + P + "row .n small{display:block;font-weight:400;color:#6b7280;font-size:12px;overflow:hidden;text-overflow:ellipsis}" +
    "." + P + "row select{flex:1 1 220px;max-width:100%;padding:8px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:#fff;color:#111827}" +
    "." + P + "row select.on{border-color:#2563eb;background:#eff6ff}" +
    "." + P + "inl{display:flex;flex-wrap:wrap;gap:0 14px}" +
    "." + P + "inl ." + P + "field{flex:1 1 150px}" +
    "." + P + "chk{display:inline-block;margin:6px 0 0;font-size:14px;cursor:pointer}" +
    "." + P + "chk input{margin-right:6px;vertical-align:middle}" +
    "." + P + "rad{display:block;margin:5px 0;cursor:pointer;font-size:14px}" +
    "." + P + "rad input{margin-right:8px;vertical-align:middle}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "dl{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border:0;border-radius:10px;background:#16a34a;color:#fff !important;text-align:center;font-weight:700;font-size:16px;text-decoration:none !important;cursor:pointer}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#374151;white-space:pre-wrap}" +
    "." + P + "pv{margin:10px 0 0;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #e5e7eb;border-radius:8px}" +
    "." + P + "pv table{border-collapse:collapse;font-size:12px;min-width:100%}" +
    "." + P + "pv th,." + P + "pv td{border-bottom:1px solid #e5e7eb;padding:5px 7px;text-align:left;white-space:nowrap;vertical-align:top}" +
    "." + P + "pv th{background:#f1f5f9;font-weight:700}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = P + cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function option(sel, value, label) { var o = document.createElement("option"); o.value = value; o.textContent = label; sel.appendChild(o); return o; }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function shown(v) { return v === null || v === undefined ? "" : v instanceof Date ? v.toISOString().slice(0, 10) : String(v); }

  var uid = 0;
  function mount(root) {
    if (root.__tnMask) return;
    root.__tnMask = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], id = "tnmk" + (++uid);
    var state = { mode: "file", wb: null, name: "", csv: false, grid: [], cols: [], lastUrl: null, pasteOut: null };

    if (!document.getElementById(P + "style")) {
      var st = document.createElement("style");
      st.id = P + "style"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    var tabs = el("div", "tabs");
    var tabFile = el("button", "tab on", t.tab_file), tabPaste = el("button", "tab", t.tab_paste);
    tabFile.type = tabPaste.type = "button";
    tabs.appendChild(tabFile); tabs.appendChild(tabPaste); box.appendChild(tabs);

    function field(parent, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); parent.appendChild(f); return f;
    }
    // file pane
    var paneFile = el("div");
    var drop = el("div", "drop");
    drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = ".xlsx,.xlsm,.csv,.tsv,.txt,.xls"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var fileInfo = el("div", "file");
    drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(fileInfo);
    paneFile.appendChild(drop);
    var fileSet = el("div", "sec"); fileSet.style.display = "none";
    var selSheet = document.createElement("select");
    var inHeader = document.createElement("input"); inHeader.type = "number"; inHeader.min = "0"; inHeader.value = "1";
    var fSheet = field(fileSet, t.sheet, selSheet);
    field(fileSet, t.header_row, inHeader);
    paneFile.appendChild(fileSet);
    box.appendChild(paneFile);

    // paste pane
    var panePaste = el("div"); panePaste.style.display = "none";
    var ta = el("textarea", "ta"); ta.placeholder = t.paste_ph; ta.setAttribute("aria-label", t.tab_paste);
    panePaste.appendChild(ta);
    var lHead = el("label", "chk"), cbHead = document.createElement("input");
    cbHead.type = "checkbox"; cbHead.checked = true;
    lHead.appendChild(cbHead); lHead.appendChild(document.createTextNode(t.paste_header));
    panePaste.appendChild(lHead);
    box.appendChild(panePaste);

    // columns
    var colBox = el("div", "sec"); colBox.style.display = "none";
    colBox.appendChild(el("p", "h", t.cols));
    colBox.appendChild(el("p", "hint", t.cols_hint));
    var colWrap = el("div"); colBox.appendChild(colWrap);
    box.appendChild(colBox);

    // options
    var opts = el("div", "sec");
    var inl = el("div", "inl");
    var selCh = document.createElement("select");
    ["*", "●", "○", "X", "#"].forEach(function (c) { option(selCh, c, c); });
    field(inl, t.mask_char, selCh);
    var inFirst = document.createElement("input"); inFirst.type = "number"; inFirst.min = "0"; inFirst.value = "1";
    var inLast = document.createElement("input"); inLast.type = "number"; inLast.min = "0"; inLast.value = "1";
    var fFirst = field(inl, t.keep_first, inFirst), fLast = field(inl, t.keep_last, inLast);
    opts.appendChild(inl);
    var outBox = el("div", "sec"); outBox.appendChild(el("p", "h", t.out));
    function radio(parent, name, value, label, checked) {
      var l = el("label", "rad"), r = document.createElement("input");
      r.type = "radio"; r.name = id + name; r.value = value; r.checked = !!checked;
      l.appendChild(r); l.appendChild(document.createTextNode(label)); parent.appendChild(l); return r;
    }
    var rX = radio(outBox, "o", "xlsx", t.o_xlsx, true);
    var rC = radio(outBox, "o", "csv", t.o_csv, false);
    opts.appendChild(outBox);
    box.appendChild(opts);

    var run = el("button", "run", t.run); run.type = "button";
    var dl = el("a", "dl", t.download);
    var bCopy = el("button", "dl", t.copy); bCopy.type = "button";
    var bSave = el("button", "dl", t.save_xlsx); bSave.type = "button"; bSave.style.background = "#0f766e";
    var log = el("div", "log");
    var pv = el("div", "pv"); pv.style.display = "none";
    box.appendChild(run); box.appendChild(dl); box.appendChild(bCopy); box.appendChild(bSave); box.appendChild(log); box.appendChild(pv);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    var colSel = {};
    function rules() {
      var o = {};
      Object.keys(colSel).forEach(function (k) { if (colSel[k].value !== "none") o[k] = colSel[k].value; });
      return o;
    }
    function maskOpt() {
      return { ch: selCh.value, first: Math.max(0, parseInt(inFirst.value, 10) || 0), last: Math.max(0, parseInt(inLast.value, 10) || 0) };
    }
    function updateCustomFields() {
      var any = Object.keys(colSel).some(function (k) { return colSel[k].value === "custom"; });
      fFirst.style.display = fLast.style.display = any ? "block" : "none";
    }
    function resetOut() {
      dl.style.display = "none"; bCopy.style.display = "none"; bSave.style.display = "none";
      log.textContent = ""; pv.style.display = "none";
    }
    function headerRow() {
      if (state.mode === "paste") return cbHead.checked ? 1 : 0;
      var n = parseInt(inHeader.value, 10); return isNaN(n) || n < 0 ? 0 : n;
    }
    function buildColumns() {
      var prev = {};
      Object.keys(colSel).forEach(function (k) { if (colSel[k].__touched) prev[k] = colSel[k].value; });
      colWrap.innerHTML = ""; colSel = {};
      state.cols = columnInfo(state.grid, headerRow());
      state.cols.forEach(function (c) {
        var row = el("div", "row"), n = el("div");
        n.className = "n";
        n.textContent = c.label;
        var sm = document.createElement("small");
        sm.textContent = c.empty ? t.col_empty : shown(c.sample).slice(0, 40);
        n.appendChild(sm);
        var sel = document.createElement("select");
        sel.setAttribute("data-col", c.col);
        RULES.forEach(function (r) { option(sel, r, t.r[r]); });
        sel.value = prev[c.col] || c.rule;
        if (prev[c.col]) sel.__touched = true;
        sel.className = sel.value !== "none" ? "on" : "";
        sel.addEventListener("change", function () {
          sel.__touched = true; sel.className = sel.value !== "none" ? "on" : "";
          updateCustomFields(); resetOut();
        });
        row.appendChild(n); row.appendChild(sel); colWrap.appendChild(row);
        colSel[c.col] = sel;
      });
      colBox.style.display = state.cols.length ? "block" : "none";
      updateCustomFields();
    }
    function setMode(m) {
      state.mode = m;
      tabFile.className = P + "tab" + (m === "file" ? " on" : "");
      tabPaste.className = P + "tab" + (m === "paste" ? " on" : "");
      paneFile.style.display = m === "file" ? "block" : "none";
      panePaste.style.display = m === "paste" ? "block" : "none";
      outBox.style.display = m === "file" ? "block" : "none";
      if (m === "paste") state.grid = parsePaste(ta.value);
      else state.grid = state.wb && curSheet() ? sheetGrid(curSheet(), 2000) : [];
      colSel = {};
      buildColumns(); resetOut();
    }
    tabFile.onclick = function () { setMode("file"); };
    tabPaste.onclick = function () { setMode("paste"); };
    [selCh, inFirst, inLast, rX, rC].forEach(function (x) { x.addEventListener("change", resetOut); });
    var taTimer = null;
    ta.addEventListener("input", function () {
      resetOut();
      clearTimeout(taTimer);
      taTimer = setTimeout(function () {
        var before = state.grid.length;
        state.grid = parsePaste(ta.value);
        if (!before && state.grid.length) cbHead.checked = guessHeaderRow(state.grid) === 1;
        buildColumns();
      }, 300);
    });
    cbHead.addEventListener("change", function () { buildColumns(); resetOut(); });

    function curSheet() { return state.wb && (state.wb.getWorksheet(selSheet.value) || state.wb.worksheets[0]); }
    function loadSheet() {
      state.grid = sheetGrid(curSheet(), 2000);
      inHeader.value = guessHeaderRow(state.grid);
      colSel = {};
      buildColumns();
    }
    selSheet.addEventListener("change", function () { loadSheet(); resetOut(); });
    inHeader.addEventListener("change", function () { buildColumns(); resetOut(); });

    function loadFile(f) {
      resetOut(); fileSet.style.display = "none"; state.wb = null; state.grid = []; colSel = {}; buildColumns();
      if (!f) return;
      if (/\.xls$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.xls; return; }
      if (!/\.(xlsx|xlsm|csv|tsv|txt)$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.unsupported + f.name; return; }
      fileInfo.textContent = t.loading;
      Promise.all([loadExcelJS(), f.arrayBuffer()]).then(function (r) {
        return openFile(r[0], f.name, r[1]);
      }).then(function (o) {
        state.wb = o.wb; state.name = f.name; state.csv = o.csv;
        var visible = o.wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; });
        fileInfo.textContent = fmt(t.loaded, { name: f.name, sheets: visible.length }) + (o.encoding ? " · " + t.encoding + o.encoding : "");
        selSheet.innerHTML = "";
        visible.forEach(function (ws) { option(selSheet, ws.name, ws.name); });
        fSheet.style.display = visible.length > 1 ? "block" : "none";
        if (o.csv) rC.checked = true; else rX.checked = true;
        fileSet.style.display = "block";
        loadSheet();
      }).catch(function (e) {
        fileInfo.textContent = "";
        log.textContent = t.error + (e && e.message ? e.message : e);
      });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { loadFile(inFile.files[0]); inFile.value = ""; };
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); });
    });
    drop.addEventListener("drop", function (e) { var fs = e.dataTransfer.files; loadFile(fs && fs[0]); });

    function showResult(counts, before, after, hr, rl) {
      log.textContent = fmt(t.summary, counts);
      var cols = Object.keys(rl).map(function (k) { return parseInt(k, 10); }).sort(function (a, b) { return a - b; });
      var tbl = document.createElement("table"), tr = document.createElement("tr");
      cols.forEach(function (c) {
        var info = state.cols[c - 1], th = document.createElement("th");
        th.textContent = info ? (info.name || colLetter(c)) : colLetter(c);
        tr.appendChild(th);
      });
      tbl.appendChild(tr);
      var n = 0;
      for (var r = hr; r < after.length && n < PREVIEW_ROWS; r++) {
        var row = after[r] || [];
        if (!row.some(function (v) { return !isBlank(v); })) continue;
        n++;
        tr = document.createElement("tr");
        cols.forEach(function (c) { var td = document.createElement("td"); td.textContent = shown(row[c - 1]); tr.appendChild(td); });
        tbl.appendChild(tr);
      }
      pv.innerHTML = "";
      var cap = el("div", null, fmt(t.preview, { n: n })); cap.style.cssText = "font-size:12px;color:#6b7280;padding:6px 7px 0";
      pv.appendChild(cap); pv.appendChild(tbl); pv.style.display = "block";
    }
    function baseName() { return (state.name || "data").replace(/\.[^.]+$/, ""); }
    function offer(data, name, mime) {
      if (state.lastUrl) URL.revokeObjectURL(state.lastUrl);
      state.lastUrl = URL.createObjectURL(new Blob([data], { type: mime }));
      dl.href = state.lastUrl; dl.download = name; dl.style.display = "block";
    }

    run.onclick = function () {
      resetOut();
      var rl = rules(), opt = maskOpt(), hr = headerRow();
      if (state.mode === "paste") {
        state.grid = parsePaste(ta.value);
        if (!state.grid.length) { log.textContent = t.need_text; return; }
        if (!Object.keys(rl).length) { log.textContent = t.none_chosen; return; }
        var res = maskGrid(state.grid, hr, rl, opt);
        if (!res.counts.rows) { log.textContent = t.no_rows; return; }
        state.pasteOut = res.grid;
        showResult(res.counts, state.grid, res.grid, hr, rl);
        bCopy.style.display = "block"; bSave.style.display = "block";
        return;
      }
      if (!state.wb) { log.textContent = t.need_file; return; }
      if (!Object.keys(rl).length) { log.textContent = t.none_chosen; return; }
      run.disabled = true; run.textContent = t.running;
      var sheetName = curSheet().name;
      // work on a fresh copy so the loaded file stays unmasked
      loadExcelJS().then(function (ExcelJS) {
        return state.wb.xlsx.writeBuffer().then(function (buf) {
          var wb2 = new ExcelJS.Workbook();
          return wb2.xlsx.load(buf).then(function () { return wb2; });
        });
      }).then(function (wb2) {
        var ws2 = wb2.getWorksheet(sheetName) || wb2.worksheets[0];
        var counts;
        var originals = [];
        try { counts = maskWorksheet(ws2, hr, rl, { ch: opt.ch, first: opt.first, last: opt.last, originals: originals }); } catch (e) { if (e.message === "NO_ROWS") throw userError(t.no_rows); throw e; }
        scrubFormulaResults(wb2, originals);
        showResult(counts, state.grid, sheetGrid(ws2, hr + PREVIEW_ROWS + 50), hr, rl);
        if (rC.checked) {
          offer(sheetToCsv(ws2), baseName() + t.suffix + ".csv", "text/csv;charset=utf-8");
          return null;
        }
        return wb2.xlsx.writeBuffer().then(function (out) {
          offer(out, baseName() + t.suffix + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        });
      }).catch(function (e) {
        log.textContent = (e && e.user ? "" : t.error) + (e && e.message ? e.message : e);
      }).then(function () { run.disabled = false; run.textContent = t.run; });
    };

    function tsvOf(grid) {
      return grid.map(function (r) { return r.map(function (v) { return shown(v).replace(/[\t\r\n]+/g, " "); }).join("\t"); }).join("\n");
    }
    function fallbackCopy(text) {
      var x = document.createElement("textarea"); x.value = text; x.style.position = "fixed"; x.style.opacity = "0";
      document.body.appendChild(x); x.select();
      try { document.execCommand("copy"); } catch (e) { /* ignore */ }
      document.body.removeChild(x);
    }
    bCopy.onclick = function () {
      if (!state.pasteOut) return;
      var tsv = tsvOf(state.pasteOut);
      var done = function () { log.textContent = log.textContent.split("\n" + t.copied)[0] + "\n" + t.copied; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).then(done, function () { fallbackCopy(tsv); done(); });
      else { fallbackCopy(tsv); done(); }
    };
    bSave.onclick = function () {
      if (!state.pasteOut) return;
      loadExcelJS().then(function (ExcelJS) {
        var wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Sheet1");
        state.pasteOut.forEach(function (r) { ws.addRow(r.map(function (v) { return v === "" ? null : v; })); });
        if (headerRow()) ws.getRow(1).font = { bold: true };
        ws.columns.forEach(function (c) { c.width = 18; });
        return wb.xlsx.writeBuffer();
      }).then(function (out) {
        state.name = "data";
        offer(out, "data" + t.suffix + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        dl.click();
      }).catch(function (e) { log.textContent = t.error + (e && e.message ? e.message : e); });
    };

    updateCustomFields(); resetOut();
  }

  var api = {
    version: VERSION, mount: mount, maskValue: maskValue, guessRule: guessRule, guessHeaderRow: guessHeaderRow,
    columnInfo: columnInfo, maskGrid: maskGrid, maskWorksheet: maskWorksheet, parsePaste: parsePaste,
    openFile: openFile, sheetGrid: sheetGrid, scrubFormulaResults: scrubFormulaResults, sheetToCsv: sheetToCsv, RULES: RULES,
    _decodeBytes: decodeBytes, _T: T
  };
  window.ToolNestExcelMasking = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-excel-masking, .toolnest-excel-masking");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
