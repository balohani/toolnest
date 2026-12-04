/*!
 * ToolNest Excel Compare v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/excel-compare
 *
 * Compares two Excel (.xlsx/.xlsm) or CSV/TSV files and finds what changed:
 *   - by key column: rows are matched by an ID column (order may differ),
 *     reporting changed cells, added rows and removed rows;
 *   - by position: cells at the same address are compared one by one.
 * The result is an .xlsx with changed cells highlighted (old value in a note),
 * a list of every change, and a summary sheet.
 * Runs entirely in the browser: files are never uploaded.
 *
 * Embed:
 *   <div id="toolnest-excel-compare" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/excel-compare/excel-compare.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) on first use.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var PREVIEW_MAX = 100;
  var NOTE_MAX = 5000;

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "엑셀 두 파일 비교 (바뀐 셀 · 추가된 행 · 삭제된 행 찾기)",
      fileA: "① 이전 파일 (원본)",
      fileB: "② 새 파일 (수정본)",
      drop: "엑셀 또는 CSV 파일을 끌어다 놓거나",
      pick: "파일 선택",
      loading: "파일을 읽는 중…",
      loaded: "{name} · 시트 {sheets}개",
      encoding: "문자 인코딩: ",
      sheet: "비교할 시트",
      header_row: "머리글(제목 줄) 행 번호",
      mode: "비교 방법",
      m_key: "기준 열로 행을 맞춰 비교 (행 순서가 달라도 됩니다)",
      m_pos: "같은 위치의 셀끼리 비교 (A1은 A1과, B2는 B2와)",
      key: "기준 열 (사번·주문번호처럼 행마다 다른 값이 있는 열)",
      opts: "비교 옵션",
      o_trim: "앞뒤 공백 차이는 무시",
      o_case: "영문 대소문자 차이는 무시",
      run: "비교하기",
      running: "비교하는 중…",
      download: "결과 엑셀 다운로드",
      identical: "두 시트의 내용이 같습니다. 다른 곳이 없습니다.",
      s_changed: "바뀐 셀 {n}개",
      s_added: "추가된 행 {n}개",
      s_removed: "삭제된 행 {n}개",
      s_same: "그대로인 행 {n}개",
      s_rows: "행 {n}개에서 바뀐 셀 {c}개",
      s_in_rows: "행 {n}개",
      s_cols_a: "이전 파일에만 있는 열: ",
      s_cols_b: "새 파일에만 있는 열: ",
      s_dup: "기준 열 값이 겹치는 행이 {n}개 있어 위에서부터 순서대로 짝지었습니다.",
      s_blankkey: "기준 열이 빈 행 {n}개는 위에서부터 순서대로 짝지었습니다.",
      legend: "결과 파일: 노란색 = 바뀐 셀(메모에 이전 값), 초록색 = 추가된 행, 빨간색 = 삭제된 행",
      th_type: "구분",
      th_where_key: "기준 값",
      th_where_pos: "셀",
      th_col: "열",
      th_old: "이전 값",
      th_new: "새 값",
      th_row_a: "이전 파일 행",
      th_row_b: "새 파일 행",
      st_changed: "변경",
      st_added: "추가",
      st_removed: "삭제",
      st_same: "동일",
      more: "… 나머지 {n}건은 결과 엑셀의 '변경 목록' 시트에서 볼 수 있습니다.",
      need_files: "이전 파일과 새 파일을 모두 넣어 주세요. (.xlsx .xlsm .csv .tsv)",
      xls: "옛날 .xls 파일은 엑셀에서 .xlsx로 다시 저장한 뒤 넣어 주세요.",
      unsupported: "지원하지 않는 형식입니다: ",
      no_common: "두 파일의 머리글에 이름이 같은 열이 없습니다. 머리글 행 번호를 확인하거나 '같은 위치의 셀끼리 비교'를 골라 주세요.",
      no_key: "새 파일에 기준 열 '{name}'이 없습니다.",
      sh_result: "비교 결과",
      sh_list: "변경 목록",
      sh_summary: "요약",
      status: "상태",
      old_note: "이전 값: ",
      blank: "(빈칸)",
      sum_a: "이전 파일",
      sum_b: "새 파일",
      sum_mode: "비교 방법",
      sum_key: "기준 열",
      sum_item: "항목",
      sum_value: "값",
      note: "값을 비교합니다. 수식은 계산된 결과 값으로 비교하고, 글꼴·색 같은 서식과 메모는 비교하지 않습니다.",
      privacy: "파일은 이 브라우저 안에서만 처리됩니다. 서버로 업로드하지 않습니다.",
      error: "오류가 났습니다: "
    },
    en: {
      title: "Compare two Excel files (find changed cells, added and removed rows)",
      fileA: "① Old file (original)",
      fileB: "② New file (edited)",
      drop: "Drop an Excel or CSV file here, or",
      pick: "Choose file",
      loading: "Reading the file…",
      loaded: "{name} · {sheets} sheet(s)",
      encoding: "Encoding: ",
      sheet: "Sheet to compare",
      header_row: "Header row number",
      mode: "How to compare",
      m_key: "Match rows by a key column (row order can differ)",
      m_pos: "Compare cells at the same position (A1 with A1, B2 with B2)",
      key: "Key column (a unique ID such as employee no. or order no.)",
      opts: "Options",
      o_trim: "Ignore leading/trailing spaces",
      o_case: "Ignore upper/lower case",
      run: "Compare",
      running: "Comparing…",
      download: "Download result (.xlsx)",
      identical: "The two sheets are identical. No differences found.",
      s_changed: "{n} changed cell(s)",
      s_added: "{n} added row(s)",
      s_removed: "{n} removed row(s)",
      s_same: "{n} unchanged row(s)",
      s_rows: "{c} changed cell(s) in {n} row(s)",
      s_in_rows: "in {n} row(s)",
      s_cols_a: "Columns only in the old file: ",
      s_cols_b: "Columns only in the new file: ",
      s_dup: "{n} row(s) share a key value with another row; they were paired top to bottom.",
      s_blankkey: "{n} row(s) with a blank key were paired top to bottom.",
      legend: "Result file: yellow = changed cell (old value in a note), green = added row, red = removed row",
      th_type: "Type",
      th_where_key: "Key",
      th_where_pos: "Cell",
      th_col: "Column",
      th_old: "Old value",
      th_new: "New value",
      th_row_a: "Old row",
      th_row_b: "New row",
      st_changed: "Changed",
      st_added: "Added",
      st_removed: "Removed",
      st_same: "Same",
      more: "… {n} more in the \"Changes\" sheet of the result file.",
      need_files: "Please add both the old file and the new file. (.xlsx .xlsm .csv .tsv)",
      xls: "Old .xls files: please re-save as .xlsx in Excel first.",
      unsupported: "Unsupported file type: ",
      no_common: "The two files have no column headers in common. Check the header row number, or choose \"Compare cells at the same position\".",
      no_key: "The new file has no key column named \"{name}\".",
      sh_result: "Comparison",
      sh_list: "Changes",
      sh_summary: "Summary",
      status: "Status",
      old_note: "Old value: ",
      blank: "(blank)",
      sum_a: "Old file",
      sum_b: "New file",
      sum_mode: "Method",
      sum_key: "Key column",
      sum_item: "Item",
      sum_value: "Value",
      note: "Values are compared. Formulas are compared by their calculated results; formatting (fonts, colors) and comments are not compared.",
      privacy: "Your files are processed in this browser only. Nothing is uploaded.",
      error: "Something went wrong: "
    },
    ja: {
      title: "Excelの2つのファイルを比較(変更セル・追加行・削除行を抽出)",
      fileA: "① 比較元(変更前のファイル)",
      fileB: "② 比較先(変更後のファイル)",
      drop: "ExcelまたはCSVファイルをドラッグ&ドロップ、または",
      pick: "ファイルを選択",
      loading: "ファイルを読み込み中…",
      loaded: "{name} · シート {sheets} 枚",
      encoding: "文字コード: ",
      sheet: "比較するシート",
      header_row: "見出し行の行番号",
      mode: "比較のしかた",
      m_key: "キー列で行を対応づけて比較(行の順番が違っても大丈夫)",
      m_pos: "同じ位置のセル同士を比較(A1とA1、B2とB2)",
      key: "キー列(社員番号・注文番号など行ごとに異なる値の列)",
      opts: "オプション",
      o_trim: "前後の空白の違いは無視する",
      o_case: "英字の大文字・小文字の違いは無視する",
      run: "比較する",
      running: "比較中…",
      download: "結果をダウンロード(.xlsx)",
      identical: "2つのシートの内容は同じです。違いはありません。",
      s_changed: "変更セル {n} 個",
      s_added: "追加行 {n} 行",
      s_removed: "削除行 {n} 行",
      s_same: "変更なしの行 {n} 行",
      s_rows: "{n} 行で変更セル {c} 個",
      s_in_rows: "{n} 行",
      s_cols_a: "比較元にだけある列: ",
      s_cols_b: "比較先にだけある列: ",
      s_dup: "キーの値が重複している行が {n} 行あり、上から順に対応づけました。",
      s_blankkey: "キーが空白の行 {n} 行は上から順に対応づけました。",
      legend: "結果ファイル:黄色=変更セル(メモに変更前の値)、緑=追加行、赤=削除行",
      th_type: "区分",
      th_where_key: "キー",
      th_where_pos: "セル",
      th_col: "列",
      th_old: "変更前",
      th_new: "変更後",
      th_row_a: "比較元の行",
      th_row_b: "比較先の行",
      st_changed: "変更",
      st_added: "追加",
      st_removed: "削除",
      st_same: "同じ",
      more: "… 残り {n} 件は結果ファイルの「変更一覧」シートで確認できます。",
      need_files: "比較元と比較先の両方のファイルを入れてください。(.xlsx .xlsm .csv .tsv)",
      xls: "古い .xls はExcelで .xlsx に保存し直してから入れてください。",
      unsupported: "対応していない形式です: ",
      no_common: "2つのファイルの見出しに同じ名前の列がありません。見出し行の行番号を確認するか、「同じ位置のセル同士を比較」を選んでください。",
      no_key: "比較先のファイルにキー列「{name}」がありません。",
      sh_result: "比較結果",
      sh_list: "変更一覧",
      sh_summary: "概要",
      status: "状態",
      old_note: "変更前: ",
      blank: "(空白)",
      sum_a: "比較元",
      sum_b: "比較先",
      sum_mode: "比較のしかた",
      sum_key: "キー列",
      sum_item: "項目",
      sum_value: "値",
      note: "値を比較します。数式は計算結果の値で比較し、フォントや色などの書式とメモ・コメントは比較しません。",
      privacy: "ファイルはこのブラウザ内だけで処理されます。サーバーには送信しません。",
      error: "エラーが発生しました: "
    }
  };

  // ------------------------------------------------------------------ helpers
  function isBlank(v) { return v === null || v === undefined || (typeof v === "string" && v.trim() === ""); }
  function userError(m) { var e = new Error(m); e.user = true; return e; }
  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }

  function colLetter(n) {
    var s = "";
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  // Value written to the new file: formulas become their cached results.
  function plainValue(v) {
    if (v === null || v === undefined) return null;
    if (v instanceof Date) return v;
    if (typeof v === "object") {
      if (v.formula !== undefined || v.sharedFormula !== undefined || "result" in v) {
        var r = v.result;
        if (r === undefined || r === null) return null;
        return plainValue(r);
      }
      return v; // richText, hyperlink, error objects are kept as-is
    }
    return v;
  }

  function fmtDate(d) {
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
    var s = y + "-" + pad(m, 2) + "-" + pad(day, 2);
    var hh = d.getUTCHours(), mm = d.getUTCMinutes(), ss = d.getUTCSeconds();
    if (hh || mm || ss) s += " " + pad(hh, 2) + ":" + pad(mm, 2) + (ss ? ":" + pad(ss, 2) : "");
    return s;
  }

  // Plain text of a cell value (for grouping keys, labels and CSV output).
  function textOf(v) {
    v = plainValue(v);
    if (v === null || v === undefined) return "";
    if (v instanceof Date) return fmtDate(v);
    if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
    if (typeof v === "number") return String(Math.round(v * 1e10) / 1e10);
    if (typeof v === "object") {
      if (v.richText) return v.richText.map(function (t) { return t.text; }).join("");
      if (v.text !== undefined) return textOf(v.text);
      if (v.error) return String(v.error);
      return "";
    }
    return String(v);
  }

  // Merged cells: ExcelJS returns the master's value for every cell in the range.
  function isMergeSlave(cell) { return !!(cell && cell.master && cell.master !== cell); }
  function cellText(cell) { return isMergeSlave(cell) ? "" : textOf(cell.value); }

  function groupKey(v) { return textOf(v).normalize("NFC").trim(); }

  var RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
  function safeFileName(s) {
    s = String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim();
    if (s.length > 80) s = s.slice(0, 80);
    s = s.replace(/[. ]+$/, "");
    if (!s) s = "_";
    if (RESERVED.test(s)) s = "_" + s;
    return s;
  }
  function safeSheetName(s) {
    s = String(s).replace(/[\[\]:*?\/\\\u0000-\u001f]/g, "_").trim().replace(/^'+|'+$/g, "");
    if (s.length > 31) s = s.slice(0, 31);
    if (!s) s = "Sheet";
    return s;
  }
  // Make names unique (case-insensitive), keeping within maxLen.
  function uniqueNamer(maxLen) {
    var used = new Set();
    return function (name) {
      var n = name, i = 2;
      while (used.has(n.toLowerCase())) {
        var suf = " (" + i + ")";
        n = (maxLen ? name.slice(0, maxLen - suf.length) : name) + suf;
        i++;
      }
      used.add(n.toLowerCase());
      return n;
    };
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
      if (c === '"') { inQ = true; i++; continue; }
      if (c === delim) { row.push(field); field = ""; i++; continue; }
      if (c === "\r") { i++; continue; }
      if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
      field += c; i++;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    return rows;
  }
  var NUM_RE = /^[+-]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;
  function coerceCsvValue(s) {
    if (s === null || s === undefined || s.trim() === "") return null;
    var n = s.trim().normalize("NFKC");
    if (!NUM_RE.test(n)) return s;
    var digits = n.replace(/^[+-]/, "").split(".")[0].replace(/,/g, "");
    if (digits.length > 1 && digits.charAt(0) === "0") return s; // keep codes like 00123 as text
    if (digits.length > 15) return s;
    var num = parseFloat(n.replace(/,/g, ""));
    return isNaN(num) ? s : num;
  }

  // ---------- open a file as an ExcelJS workbook
  function openFile(ExcelJS, name, buf) {
    var wb = new ExcelJS.Workbook();
    if (/\.(xlsx|xlsm)$/i.test(name)) {
      return wb.xlsx.load(buf).then(function () { return { wb: wb, encoding: null }; });
    }
    if (/\.(csv|tsv|txt)$/i.test(name)) {
      var d = decodeBytes(new Uint8Array(buf));
      var rows = parseCsv(d.text, sniffDelimiter(d.text, name));
      var ws = wb.addWorksheet(safeSheetName(name.replace(/\.[^.]+$/, "")));
      rows.forEach(function (r) { ws.addRow(r.map(coerceCsvValue)); });
      return Promise.resolve({ wb: wb, encoding: d.enc });
    }
    return Promise.reject(new Error("unsupported"));
  }

  // ---------- sheet inspection
  function rowIsBlank(ws, r, ncol) {
    var row = ws.findRow(r);
    if (!row) return true;
    for (var c = 1; c <= ncol; c++) if (!isBlank(textOf(row.getCell(c).value))) return false;
    return true;
  }
  function sheetSize(ws) {
    return { rows: ws.rowCount || 0, cols: Math.max(ws.columnCount || 0, 1) };
  }
  // First row that looks like a header (most cells filled, mostly text) within the first 20 rows.
  function guessHeaderRow(ws) {
    var sz = sheetSize(ws), widths = [], maxW = 0, r, c;
    var last = Math.min(sz.rows, 200);
    for (r = 1; r <= last; r++) {
      var w = 0, txt = 0, row = ws.findRow(r);
      if (row) for (c = 1; c <= sz.cols; c++) {
        var cell = row.getCell(c);
        if (isMergeSlave(cell)) continue;
        var v = plainValue(cell.value);
        if (!isBlank(textOf(v))) { w++; if (typeof v === "string" || (v && v.richText)) txt++; }
      }
      widths.push([w, txt]);
      if (w > maxW) maxW = w;
    }
    if (!maxW) return 1;
    for (r = 0; r < Math.min(widths.length, 20); r++) {
      var f = widths[r][0], t = widths[r][1];
      if (f >= Math.max(maxW >= 2 ? 2 : 1, Math.floor(maxW * 0.6)) && t >= Math.max(1, Math.floor(f * 0.7))) return r + 1;
    }
    for (r = 0; r < widths.length; r++) if (widths[r][0]) return r + 1;
    return 1;
  }
  function headerLabels(ws, headerRow) {
    var sz = sheetSize(ws), out = [];
    var row = ws.findRow(headerRow);
    for (var c = 1; c <= sz.cols; c++) {
      var name = row ? cellText(row.getCell(c)).trim() : "";
      out.push({ col: c, label: colLetter(c) + (name ? ": " + name : "") });
    }
    return out;
  }


  // ------------------------------------------------------------------ compare core
  function fmt(s, o) {
    // English plurals in the template: "{n} row(s)" -> "1 row" / "2 rows"
    s = String(s).replace(/\{(\w+)\} ([A-Za-z ]+?)\(s\)/g, function (m, k, w) {
      return "{" + k + "} " + w + (String(o[k]) === "1" ? "" : "s");
    }).replace(/\(s\)/g, "s");
    return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; });
  }

  // Cell values of a sheet as a grid: g.cells[r-1][c-1] = {v: value to write back, s: text}
  function readGrid(ws) {
    var nr = ws.rowCount || 0, nc = ws.columnCount || 0, cells = [];
    for (var r = 1; r <= nr; r++) {
      var row = ws.findRow(r), arr = [];
      for (var c = 1; c <= nc; c++) {
        if (!row) { arr.push(null); continue; }
        var cell = row.getCell(c);
        if (isMergeSlave(cell)) { arr.push(null); continue; }
        var v = plainValue(cell.value), s = textOf(v);
        if (s === "") { arr.push(null); continue; }
        if (!(v instanceof Date) && typeof v === "object") v = s; // richText, hyperlink, error -> text
        arr.push({ v: v, s: s });
      }
      cells.push(arr);
    }
    // trim trailing empty rows / columns
    while (cells.length && cells[cells.length - 1].every(function (x) { return !x; })) cells.pop();
    var maxC = 0;
    cells.forEach(function (a) { for (var i = a.length - 1; i >= 0; i--) if (a[i]) { if (i + 1 > maxC) maxC = i + 1; break; } });
    return { cells: cells, rows: cells.length, cols: maxC };
  }
  function gText(g, r, c) { var row = g.cells[r - 1]; var x = row && row[c - 1]; return x ? x.s : ""; }
  function gVal(g, r, c) { var row = g.cells[r - 1]; var x = row && row[c - 1]; return x ? x.v : null; }
  function rowBlank(g, r) { var row = g.cells[r - 1]; return !row || row.every(function (x) { return !x; }); }

  function normalizer(opt) {
    return function (s) {
      s = String(s || "").normalize("NFC");
      if (opt.trim !== false) s = s.trim();
      if (opt.ignoreCase) s = s.toLowerCase();
      return s;
    };
  }
  function nameKey(s) { return String(s || "").normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase(); }

  // Header names of a grid: [{col, name, key}] for columns whose header cell is not blank.
  function headerCols(g, headerRow) {
    var out = [], seen = {};
    for (var c = 1; c <= g.cols; c++) {
      var name = gText(g, headerRow, c).trim();
      if (!name) continue;
      var k = nameKey(name), n = 2, k2 = k, name2 = name;
      while (seen[k2]) { name2 = name + " (" + n + ")"; k2 = k + " (" + n + ")"; n++; }
      seen[k2] = true;
      out.push({ col: c, name: name2, key: k2 });
    }
    return out;
  }
  function commonCols(gA, hA, gB, hB) {
    var colsB = headerCols(gB, hB), mapB = {};
    colsB.forEach(function (x) { mapB[x.key] = x; });
    return headerCols(gA, hA).filter(function (x) { return mapB[x.key]; }).map(function (x) {
      return { name: x.name, key: x.key, a: x.col, b: mapB[x.key].col };
    });
  }

  // Pick a key column: the leftmost common column whose values are filled and unique in both files.
  function guessKey(gA, hA, gB, hB) {
    var common = commonCols(gA, hA, gB, hB);
    function unique(g, h, c) {
      var seen = new Set(), n = 0;
      for (var r = h + 1; r <= g.rows; r++) {
        if (rowBlank(g, r)) continue;
        var s = nameKey(gText(g, r, c));
        if (!s || seen.has(s)) return false;
        seen.add(s); n++;
      }
      return n > 0;
    }
    for (var i = 0; i < common.length; i++) {
      if (unique(gA, hA, common[i].a) && unique(gB, hB, common[i].b)) return { name: common[i].name, key: common[i].key, unique: true };
    }
    return common.length ? { name: common[0].name, key: common[0].key, unique: false } : null;
  }

  function compareByPosition(gA, gB, opt) {
    var norm = normalizer(opt), nr = Math.max(gA.rows, gB.rows), nc = Math.max(gA.cols, gB.cols);
    var changes = [], rowsChanged = 0;
    for (var r = 1; r <= nr; r++) {
      var any = false;
      for (var c = 1; c <= nc; c++) {
        var a = gText(gA, r, c), b = gText(gB, r, c);
        if (norm(a) !== norm(b)) {
          any = true;
          changes.push({ type: "changed", where: colLetter(c) + r, col: colLetter(c), oldv: a, newv: b, rowA: r <= gA.rows ? r : null, rowB: r <= gB.rows ? r : null, r: r, c: c });
        }
      }
      if (any) rowsChanged++;
    }
    return {
      mode: "position", changes: changes,
      counts: { changed: changes.length, changedRows: rowsChanged, added: 0, removed: 0, rowsA: gA.rows, rowsB: gB.rows },
      gB: gB, nr: nr, nc: nc
    };
  }

  function compareByKey(gA, hA, gB, hB, keyName, opt, t) {
    var norm = normalizer(opt);
    var common = commonCols(gA, hA, gB, hB);
    if (!common.length) throw userError(t.no_common);
    var kk = nameKey(keyName), key = null;
    common.forEach(function (x) { if (x.key === kk) key = x; });
    if (!key) throw userError(fmt(t.no_key, { name: keyName }));
    var colsA = headerCols(gA, hA), colsB = headerCols(gB, hB);
    var commonKeys = {}; common.forEach(function (x) { commonKeys[x.key] = x; });
    var onlyA = colsA.filter(function (x) { return !commonKeys[x.key]; });
    var onlyB = colsB.filter(function (x) { return !commonKeys[x.key]; });
    var others = common.filter(function (x) { return x !== key; });
    function keyOf(g, r, c) { var s = String(gText(g, r, c)).normalize("NFC").trim(); return opt.ignoreCase ? s.toLowerCase() : s; }

    var queue = new Map(), countA = new Map(), countB = new Map(), dup = 0, blankKey = 0;
    for (var r = hA + 1; r <= gA.rows; r++) {
      if (rowBlank(gA, r)) continue;
      var k = keyOf(gA, r, key.a);
      if (!queue.has(k)) queue.set(k, []);
      queue.get(k).push(r);
      countA.set(k, (countA.get(k) || 0) + 1);
    }
    var records = [], changes = [], cnt = { changed: 0, changedRows: 0, added: 0, removed: 0, same: 0 };
    for (r = hB + 1; r <= gB.rows; r++) {
      if (rowBlank(gB, r)) continue;
      k = keyOf(gB, r, key.b);
      countB.set(k, (countB.get(k) || 0) + 1);
      var keyText = gText(gB, r, key.b);
      var list = queue.get(k);
      if (list && list.length) {
        var ra = list.shift(), changed = {};
        var nChanged = 0;
        others.forEach(function (x) {
          var a = gText(gA, ra, x.a), b = gText(gB, r, x.b);
          if (norm(a) !== norm(b)) {
            changed[x.b] = a; nChanged++;
            changes.push({ type: "changed", where: keyText, col: x.name, oldv: a, newv: b, rowA: ra, rowB: r });
          }
        });
        if (nChanged) { cnt.changed += nChanged; cnt.changedRows++; } else cnt.same++;
        records.push({ status: nChanged ? "changed" : "same", rowA: ra, rowB: r, changed: changed });
      } else {
        cnt.added++;
        records.push({ status: "added", rowA: null, rowB: r, changed: {} });
        changes.push({ type: "added", where: keyText, col: "", oldv: "", newv: "", rowA: null, rowB: r });
      }
    }
    queue.forEach(function (rows) {
      rows.forEach(function (ra) {
        cnt.removed++;
        records.push({ status: "removed", rowA: ra, rowB: null, changed: {} });
        changes.push({ type: "removed", where: gText(gA, ra, key.a), col: "", oldv: "", newv: "", rowA: ra, rowB: null });
      });
    });
    // rows whose key is shared with another row / rows with a blank key (the larger of the two files)
    function stats(m) { var d = 0, b = 0; m.forEach(function (n, kv) { if (kv === "") b += n; else if (n > 1) d += n; }); return [d, b]; }
    var sA = stats(countA), sB = stats(countB);
    dup = Math.max(sA[0], sB[0]); blankKey = Math.max(sA[1], sB[1]);
    return {
      mode: "key", key: key, common: common, colsA: colsA, colsB: colsB, onlyA: onlyA, onlyB: onlyB,
      records: records, changes: changes,
      counts: { changed: cnt.changed, changedRows: cnt.changedRows, added: cnt.added, removed: cnt.removed, same: cnt.same, dup: dup, blankKey: blankKey },
      gA: gA, gB: gB, hA: hA, hB: hB
    };
  }

  // a, b: {wb, sheet, headerRow}; opt: {mode:"key"|"position", key, trim, ignoreCase, lang}
  function compare(a, b, opt) {
    var t = T[opt.lang] || T.en;
    var wsA = a.wb.getWorksheet(a.sheet) || a.wb.worksheets[0];
    var wsB = b.wb.getWorksheet(b.sheet) || b.wb.worksheets[0];
    var gA = a.grid || readGrid(wsA), gB = b.grid || readGrid(wsB);
    if (opt.mode === "position") return compareByPosition(gA, gB, opt);
    var hA = Math.max(1, parseInt(a.headerRow, 10) || 1), hB = Math.max(1, parseInt(b.headerRow, 10) || 1);
    var keyName = opt.key;
    if (!keyName) { var gk = guessKey(gA, hA, gB, hB); if (!gk) throw userError(t.no_common); keyName = gk.name; }
    return compareByKey(gA, hA, gB, hB, keyName, opt, t);
  }

  function summaryLines(res, t) {
    var c = res.counts, out = [];
    if (res.mode === "position") {
      if (!c.changed) return [t.identical];
      out.push(fmt(t.s_rows, { n: c.changedRows, c: c.changed }));
      return out;
    }
    if (!c.changed && !c.added && !c.removed && !res.onlyA.length && !res.onlyB.length) return [t.identical];
    out.push(fmt(t.s_changed, { n: c.changed }) + (c.changed ? " (" + fmt(t.s_in_rows, { n: c.changedRows }) + ")" : ""));
    out.push(fmt(t.s_added, { n: c.added }));
    out.push(fmt(t.s_removed, { n: c.removed }));
    out.push(fmt(t.s_same, { n: c.same }));
    if (res.onlyA.length) out.push(t.s_cols_a + res.onlyA.map(function (x) { return x.name; }).join(", "));
    if (res.onlyB.length) out.push(t.s_cols_b + res.onlyB.map(function (x) { return x.name; }).join(", "));
    if (c.dup) out.push(fmt(t.s_dup, { n: c.dup }));
    if (c.blankKey) out.push(fmt(t.s_blankkey, { n: c.blankKey }));
    return out;
  }

  // ------------------------------------------------------------------ result workbook
  var FILL = {
    changed: { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFEB9C" } },
    added: { type: "pattern", pattern: "solid", fgColor: { argb: "FFC6EFCE" } },
    removed: { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFC7CE" } },
    head: { type: "pattern", pattern: "solid", fgColor: { argb: "FFE7EEF8" } }
  };
  function writable(v) {
    if (v === null || v === undefined) return null;
    if (v instanceof Date || typeof v === "number" || typeof v === "boolean" || typeof v === "string") return v;
    return textOf(v);
  }
  function stLabel(t, s) { return t["st_" + s] || s; }

  // info: {nameA, nameB, sheetA, sheetB}
  function buildResult(ExcelJS, res, info, lang) {
    var t = T[lang] || T.en, wb = new ExcelJS.Workbook(), notes = 0;
    var ws = wb.addWorksheet(t.sh_result);
    function addNote(cell, oldv) {
      if (notes >= NOTE_MAX) return;
      cell.note = t.old_note + (oldv === "" ? t.blank : oldv); notes++;
    }
    if (res.mode === "position") {
      var gB = res.gB, changedAt = {};
      res.changes.forEach(function (x) { changedAt[x.r + ":" + x.c] = x; });
      for (var r = 1; r <= res.nr; r++) {
        var row = ws.getRow(r);
        for (var c = 1; c <= res.nc; c++) {
          var v = writable(gVal(gB, r, c)), cell = row.getCell(c), ch = changedAt[r + ":" + c];
          if (v !== null) cell.value = v;
          if (ch) { cell.fill = FILL.changed; addNote(cell, ch.oldv); }
        }
      }
      for (var cc = 1; cc <= res.nc; cc++) ws.getColumn(cc).width = 14;
    } else {
      var gA2 = res.gA, gB2 = res.gB, colsB = res.colsB, onlyA = res.onlyA;
      var byKey = {}; res.common.forEach(function (x) { byKey[x.b] = x; });
      var head = [t.status].concat(colsB.map(function (x) { return x.name; })).concat(onlyA.map(function (x) { return x.name + " (" + t.sum_a + ")"; }));
      ws.addRow(head);
      ws.getRow(1).eachCell(function (cl) { cl.font = { bold: true }; cl.fill = FILL.head; });
      ws.views = [{ state: "frozen", ySplit: 1 }];
      res.records.forEach(function (rec) {
        var vals = [stLabel(t, rec.status)];
        colsB.forEach(function (x) {
          if (rec.rowB) vals.push(writable(gVal(gB2, rec.rowB, x.col)));
          else { var m = byKey[x.col]; vals.push(m ? writable(gVal(gA2, rec.rowA, m.a)) : null); }
        });
        onlyA.forEach(function (x) { vals.push(rec.rowA ? writable(gVal(gA2, rec.rowA, x.col)) : null); });
        var row = ws.addRow(vals);
        if (rec.status === "added" || rec.status === "removed") {
          for (var i = 1; i <= vals.length; i++) row.getCell(i).fill = FILL[rec.status];
          if (rec.status === "removed") row.font = { strike: true, color: { argb: "FF9C0006" } };
        } else if (rec.status === "changed") {
          row.getCell(1).fill = FILL.changed;
          colsB.forEach(function (x, idx) {
            if (Object.prototype.hasOwnProperty.call(rec.changed, x.col)) {
              var cl = row.getCell(idx + 2); cl.fill = FILL.changed; addNote(cl, rec.changed[x.col]);
            }
          });
        }
      });
      ws.getColumn(1).width = 10;
      for (var k = 2; k <= head.length; k++) ws.getColumn(k).width = 16;
      ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: head.length } };
    }

    // list of changes
    var wl = wb.addWorksheet(t.sh_list);
    var lh = res.mode === "position" ? [t.th_type, t.th_where_pos, t.th_old, t.th_new]
      : [t.th_type, t.th_where_key, t.th_col, t.th_old, t.th_new, t.th_row_a, t.th_row_b];
    wl.addRow(lh);
    wl.getRow(1).eachCell(function (cl) { cl.font = { bold: true }; cl.fill = FILL.head; });
    wl.views = [{ state: "frozen", ySplit: 1 }];
    res.changes.forEach(function (x) {
      var row = res.mode === "position" ? [stLabel(t, x.type), x.where, x.oldv, x.newv]
        : [stLabel(t, x.type), x.where, x.col, x.oldv, x.newv, x.rowA, x.rowB];
      wl.addRow(row).getCell(1).fill = FILL[x.type];
    });
    lh.forEach(function (h, i) { wl.getColumn(i + 1).width = i === 0 ? 10 : (i >= 5 ? 12 : 22); });

    // summary
    var wsum = wb.addWorksheet(t.sh_summary);
    wsum.addRow([t.sum_item, t.sum_value]);
    wsum.getRow(1).eachCell(function (cl) { cl.font = { bold: true }; cl.fill = FILL.head; });
    wsum.addRow([t.sum_a, info.nameA + " / " + info.sheetA]);
    wsum.addRow([t.sum_b, info.nameB + " / " + info.sheetB]);
    wsum.addRow([t.sum_mode, res.mode === "position" ? t.m_pos : t.m_key]);
    if (res.mode === "key") wsum.addRow([t.sum_key, res.key.name]);
    summaryLines(res, t).forEach(function (l) { wsum.addRow(["", l]); });
    wsum.addRow(["", t.legend]);
    wsum.getColumn(1).width = 16; wsum.getColumn(2).width = 80;

    return wb.xlsx.writeBuffer().then(function (buf) { return new Uint8Array(buf); });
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
  var P = "tn-excel-compare-";
  var CSS =
    "." + P + "box{max-width:760px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "two{display:flex;flex-wrap:wrap;gap:12px}" +
    "." + P + "side{flex:1 1 300px;min-width:0;border:1px solid #e5e7eb;border-radius:12px;padding:12px;background:#fcfcfd}" +
    "." + P + "h{font-weight:700;font-size:14px;margin:0 0 6px;color:#111827}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:10px;padding:16px 10px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 8px;color:#6b7280;font-size:14px}" +
    "." + P + "btn2{display:inline-block;margin:2px;padding:8px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "file{margin:8px 0 0;font-size:13px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "sec{margin:16px 0 0}" +
    "." + P + "sec label{display:block;margin:6px 0;cursor:pointer}" +
    "." + P + "sec input[type=radio],." + P + "sec input[type=checkbox]{margin-right:8px;vertical-align:middle}" +
    "." + P + "field{display:block;margin:8px 0 0}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input{width:100%;max-width:420px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "dl{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border-radius:10px;background:#16a34a;color:#fff !important;text-align:center;font-weight:700;text-decoration:none !important}" +
    "." + P + "log{margin:12px 0 0;font-size:14px;color:#374151;white-space:pre-wrap}" +
    "." + P + "sum{margin:14px 0 0;padding:12px;border-radius:10px;background:#f1f5f9;font-size:14px;white-space:pre-wrap}" +
    "." + P + "wrap{margin:10px 0 0;max-height:360px;overflow:auto;border:1px solid #e5e7eb;border-radius:8px}" +
    "." + P + "tbl{border-collapse:collapse;width:100%;font-size:13px}" +
    "." + P + "tbl th,." + P + "tbl td{border-bottom:1px solid #e5e7eb;padding:6px 8px;text-align:left;vertical-align:top;word-break:break-all}" +
    "." + P + "tbl th{position:sticky;top:0;background:#f8fafc;font-weight:700;white-space:nowrap}" +
    "." + P + "changed{background:#fff7d6}." + P + "added{background:#e8f6ec}." + P + "removed{background:#fde8ea}" +
    "." + P + "old{color:#9c0006;text-decoration:line-through}." + P + "new{color:#006100;font-weight:600}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls.split(" ").map(function (c) { return P + c; }).join(" ");
    if (text !== undefined) e.textContent = text;
    return e;
  }

  var uid = 0;
  function mount(root) {
    if (root.__tnCompare) return;
    root.__tnCompare = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], id = "tnxc" + (++uid);
    var lastUrl = null;

    if (!document.getElementById(P + "style")) {
      var st = document.createElement("style");
      st.id = P + "style"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));
    var two = el("div", "two"); box.appendChild(two);

    var settings = el("div"); settings.style.display = "none";
    var sMode = el("div", "sec"); sMode.appendChild(el("p", "h", t.mode)); settings.appendChild(sMode);
    function radio(sec, name, value, label, checked) {
      var l = document.createElement("label"), r = document.createElement("input");
      r.type = "radio"; r.name = id + name; r.value = value; r.checked = !!checked;
      l.appendChild(r); l.appendChild(document.createTextNode(label)); sec.appendChild(l); return r;
    }
    function check(sec, label, checked) {
      var l = document.createElement("label"), r = document.createElement("input");
      r.type = "checkbox"; r.checked = !!checked;
      l.appendChild(r); l.appendChild(document.createTextNode(label)); sec.appendChild(l); return r;
    }
    function field(sec, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); sec.appendChild(f); return f;
    }
    var rKey = radio(sMode, "m", "key", t.m_key, true);
    var rPos = radio(sMode, "m", "position", t.m_pos, false);
    var selKey = document.createElement("select");
    var fKey = field(sMode, t.key, selKey);
    var sOpt = el("div", "sec"); sOpt.appendChild(el("p", "h", t.opts)); settings.appendChild(sOpt);
    var cTrim = check(sOpt, t.o_trim, true);
    var cCase = check(sOpt, t.o_case, false);

    function side(title) {
      var s = el("div", "side"), st = { wb: null, name: "", grid: null, gridSheet: null };
      s.appendChild(el("p", "h", title));
      var drop = el("div", "drop");
      drop.appendChild(el("p", null, t.drop));
      var inFile = document.createElement("input");
      inFile.type = "file"; inFile.accept = ".xlsx,.xlsm,.csv,.tsv,.txt,.xls"; inFile.style.display = "none";
      var bPick = el("button", "btn2", t.pick); bPick.type = "button";
      var info = el("div", "file");
      drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(info);
      s.appendChild(drop);
      var opts = el("div"); opts.style.display = "none";
      var selSheet = document.createElement("select");
      var inHeader = document.createElement("input"); inHeader.type = "number"; inHeader.min = "1"; inHeader.value = "1";
      var fSheet = field(opts, t.sheet, selSheet), fHeader = field(opts, t.header_row, inHeader);
      s.appendChild(opts);
      two.appendChild(s);
      st.selSheet = selSheet; st.inHeader = inHeader; st.fSheet = fSheet; st.fHeader = fHeader; st.inFile = inFile;
      st.ws = function () { return st.wb && (st.wb.getWorksheet(selSheet.value) || st.wb.worksheets[0]); };
      st.getGrid = function () {
        var ws = st.ws();
        if (!ws) return null;
        if (st.gridSheet !== ws) { st.grid = readGrid(ws); st.gridSheet = ws; }
        return st.grid;
      };
      function load(f) {
        resetOut(); st.wb = null; st.grid = null; st.gridSheet = null; opts.style.display = "none";
        if (!f) return;
        if (/\.xls$/i.test(f.name)) { info.textContent = t.xls; changed(); return; }
        if (!/\.(xlsx|xlsm|csv|tsv|txt)$/i.test(f.name)) { info.textContent = t.unsupported + f.name; changed(); return; }
        info.textContent = t.loading;
        Promise.all([loadExcelJS(), f.arrayBuffer()]).then(function (r) {
          return openFile(r[0], f.name, r[1]);
        }).then(function (o) {
          st.wb = o.wb; st.name = f.name;
          var visible = o.wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; });
          info.textContent = fmt(t.loaded, { name: f.name, sheets: visible.length }) + (o.encoding ? " · " + t.encoding + o.encoding : "");
          selSheet.innerHTML = "";
          visible.forEach(function (ws) {
            var op = document.createElement("option"); op.value = ws.name; op.textContent = ws.name; selSheet.appendChild(op);
          });
          inHeader.value = guessHeaderRow(st.ws());
          opts.style.display = "block";
          changed();
        }).catch(function (e) {
          info.textContent = t.error + (e && e.message ? e.message : e);
          changed();
        });
      }
      bPick.onclick = function () { inFile.click(); };
      inFile.onchange = function () { load(inFile.files[0]); };
      ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); }); });
      ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); }); });
      drop.addEventListener("drop", function (e) { var fs = e.dataTransfer.files; load(fs && fs[0]); });
      selSheet.addEventListener("change", function () { var ws = st.ws(); if (ws) inHeader.value = guessHeaderRow(ws); resetOut(); changed(); });
      inHeader.addEventListener("change", function () { resetOut(); changed(); });
      return st;
    }
    var A = side(t.fileA), B = side(t.fileB);
    box.appendChild(settings);

    var run = el("button", "run", t.run); run.type = "button";
    var sum = el("div", "sum"); sum.style.display = "none";
    var wrap = el("div", "wrap"); wrap.style.display = "none";
    var more = el("p", "note"); more.style.display = "none";
    var dl = el("a", "dl", t.download);
    var log = el("div", "log");
    box.appendChild(run); box.appendChild(log); box.appendChild(sum); box.appendChild(wrap); box.appendChild(more); box.appendChild(dl);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function resetOut() { dl.style.display = "none"; sum.style.display = "none"; wrap.style.display = "none"; more.style.display = "none"; log.textContent = ""; }
    function isKey() { return rKey.checked; }
    function refreshMode() {
      var k = isKey();
      fKey.style.display = k ? "block" : "none";
      A.fHeader.style.display = k ? "block" : "none";
      B.fHeader.style.display = k ? "block" : "none";
      resetOut();
    }
    function fillKeys() {
      var prev = selKey.value;
      selKey.innerHTML = "";
      var gA = A.getGrid(), gB = B.getGrid();
      if (!gA || !gB) return;
      var hA = parseInt(A.inHeader.value, 10) || 1, hB = parseInt(B.inHeader.value, 10) || 1;
      var common = commonCols(gA, hA, gB, hB), guess = guessKey(gA, hA, gB, hB);
      common.forEach(function (x) {
        var o = document.createElement("option"); o.value = x.name; o.textContent = colLetter(x.a) + ": " + x.name; selKey.appendChild(o);
      });
      if (prev && common.some(function (x) { return x.name === prev; })) selKey.value = prev;
      else if (guess) selKey.value = guess.name;
      return { common: common, guess: guess };
    }
    var autoMode = true;
    function changed() {
      if (!A.wb || !B.wb) { settings.style.display = "none"; return; }
      var r = fillKeys();
      if (autoMode && r) {
        if (r.guess && r.guess.unique) rKey.checked = true; else rPos.checked = true;
      }
      settings.style.display = "block";
      refreshMode();
    }
    [rKey, rPos].forEach(function (r) { r.addEventListener("change", function () { autoMode = false; refreshMode(); }); });
    [cTrim, cCase, selKey].forEach(function (x) { x.addEventListener("change", resetOut); });

    function td(tr, text, cls) { var c = el("td", cls, text === "" ? "" : String(text)); tr.appendChild(c); return c; }
    function showPreview(res) {
      var tbl = el("table", "tbl"), thead = document.createElement("thead"), tr = document.createElement("tr");
      var heads = res.mode === "position" ? [t.th_type, t.th_where_pos, t.th_old, t.th_new] : [t.th_type, t.th_where_key, t.th_col, t.th_old, t.th_new];
      heads.forEach(function (h) { tr.appendChild(el("th", null, h)); });
      thead.appendChild(tr); tbl.appendChild(thead);
      var tb = document.createElement("tbody");
      res.changes.slice(0, PREVIEW_MAX).forEach(function (x) {
        var r = el("tr", x.type);
        td(r, t["st_" + x.type]); td(r, x.where);
        if (res.mode !== "position") td(r, x.col);
        td(r, x.oldv, "old"); td(r, x.newv, "new");
        tb.appendChild(r);
      });
      tbl.appendChild(tb);
      wrap.innerHTML = ""; wrap.appendChild(tbl);
      wrap.style.display = res.changes.length ? "block" : "none";
      if (res.changes.length > PREVIEW_MAX) { more.textContent = fmt(t.more, { n: res.changes.length - PREVIEW_MAX }); more.style.display = "block"; }
    }

    run.onclick = function () {
      if (!A.wb || !B.wb) { log.textContent = t.need_files; return; }
      run.disabled = true; run.textContent = t.running; resetOut();
      var opt = { lang: lang, mode: isKey() ? "key" : "position", key: selKey.value, trim: cTrim.checked, ignoreCase: cCase.checked };
      var res;
      setTimeout(function () {
        Promise.resolve().then(function () {
          res = compare({ wb: A.wb, sheet: A.selSheet.value, headerRow: A.inHeader.value, grid: A.getGrid() },
                        { wb: B.wb, sheet: B.selSheet.value, headerRow: B.inHeader.value, grid: B.getGrid() }, opt);
          sum.textContent = summaryLines(res, t).join("\n") + (res.changes.length ? "\n" + t.legend : "");
          sum.style.display = "block";
          showPreview(res);
          return loadExcelJS();
        }).then(function (ExcelJS) {
          return buildResult(ExcelJS, res, { nameA: A.name, nameB: B.name, sheetA: A.selSheet.value, sheetB: B.selSheet.value }, lang);
        }).then(function (data) {
          if (lastUrl) URL.revokeObjectURL(lastUrl);
          lastUrl = URL.createObjectURL(new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
          dl.href = lastUrl;
          dl.download = safeFileName(B.name.replace(/\.[^.]+$/, "")) + "_" + t.sh_result + ".xlsx";
          dl.style.display = "block";
        }).catch(function (e) {
          log.textContent = (e && e.user ? "" : t.error) + (e && e.message ? e.message : e);
        }).then(function () { run.disabled = false; run.textContent = t.run; });
      }, 20);
    };
  }

  var api = {
    version: VERSION, compare: compare, buildResult: buildResult, openFile: openFile, mount: mount,
    summaryLines: summaryLines, _readGrid: readGrid, _guessKey: guessKey, _commonCols: commonCols,
    _guessHeaderRow: guessHeaderRow, _decodeBytes: decodeBytes, _textOf: textOf, _T: T
  };
  window.ToolNestExcelCompare = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-excel-compare, .toolnest-excel-compare");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
