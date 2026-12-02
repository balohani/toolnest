/*!
 * ToolNest Excel Split v1.0.0 - MIT License
 * https://github.com/balohani/toolnest/tree/main/tools/excel-split
 *
 * Splits one Excel (.xlsx/.xlsm) or CSV/TSV file into several files:
 *   - one file per sheet,
 *   - one file per value of a column (e.g. per department or per customer),
 *   - or one file per N rows (header repeated).
 * Results come as a ZIP of .xlsx/.csv files, or as one workbook with a sheet per group.
 * Runs entirely in the browser: files are never uploaded.
 *
 * Embed:
 *   <div id="toolnest-excel-split" data-lang="ko"></div>   (data-hide-title="1" hides the built-in title)
 *   <script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/excel-split/excel-split.js"></script>
 * ExcelJS is loaded from the same folder (vendor/exceljs.min.js) on first use.
 */
(function () {
  "use strict";
  var VERSION = "1.0.0";
  var MAX_GROUPS = 1000;

  // ------------------------------------------------------------------ i18n
  var T = {
    ko: {
      title: "엑셀 파일 나누기 (시트별 · 열 값별 · 행 개수별)",
      drop: "나눌 엑셀 또는 CSV 파일 1개를 끌어다 놓거나",
      pick: "파일 선택",
      loading: "파일을 읽는 중…",
      loaded: "{name} · 시트 {sheets}개",
      mode: "나누는 방법",
      m_sheet: "시트별로 나누기 (시트 하나 = 파일 하나)",
      m_col: "열 값으로 나누기 (예: 부서별, 거래처별, 지역별)",
      m_rows: "행 개수로 나누기 (예: 1,000행씩)",
      sheet: "나눌 시트",
      header_row: "머리글(제목 줄) 행 번호",
      column: "기준 열",
      rows_per: "파일 하나에 넣을 행 수",
      output: "결과 받는 방식",
      o_zip: "파일 여러 개 (ZIP으로 묶어서)",
      o_sheets: "엑셀 파일 1개 안에 시트로",
      format: "파일 형식",
      f_xlsx: "엑셀 (.xlsx)",
      f_csv: "CSV (UTF-8, 엑셀에서 한글 안 깨짐)",
      run: "나누기",
      running: "나누는 중…",
      download: "결과 다운로드",
      done: "완료: {n}개로 나눴습니다. (총 {rows}행)",
      item: "· {name}  ({rows}행)",
      blank: "(빈칸)",
      part: "부분",
      need_file: "먼저 파일을 선택해 주세요. (.xlsx .xlsm .csv .tsv)",
      xls: "옛날 .xls 파일은 엑셀에서 .xlsx로 다시 저장한 뒤 넣어 주세요.",
      unsupported: "지원하지 않는 형식입니다: ",
      one_sheet: "시트가 1개뿐이라 시트별로 나눌 것이 없습니다. 다른 방법을 골라 주세요.",
      no_data: "머리글 아래에 데이터 행이 없습니다. 머리글 행 번호를 확인해 주세요.",
      too_many: "기준 열의 값 종류가 {n}개로 너무 많습니다(최대 " + MAX_GROUPS + "개). 다른 열을 골라 주세요.",
      bad_n: "행 수는 1 이상의 숫자로 입력해 주세요.",
      note: "수식은 계산된 값으로 저장됩니다. 글꼴·색·테두리·열 너비·셀 병합은 그대로 옮기고, 차트·그림·조건부 서식은 옮기지 않습니다.",
      privacy: "파일은 이 브라우저 안에서만 처리됩니다. 서버로 업로드하지 않습니다.",
      error: "오류가 났습니다: ",
      encoding: "문자 인코딩: "
    },
    en: {
      title: "Split Excel files (by sheet, column value, or row count)",
      drop: "Drop one Excel or CSV file here, or",
      pick: "Choose file",
      loading: "Reading the file…",
      loaded: "{name} · {sheets} sheet(s)",
      mode: "How to split",
      m_sheet: "By sheet (one sheet = one file)",
      m_col: "By column value (e.g. per department, customer, region)",
      m_rows: "By row count (e.g. every 1,000 rows)",
      sheet: "Sheet to split",
      header_row: "Header row number",
      column: "Split by column",
      rows_per: "Rows per file",
      output: "Output",
      o_zip: "Separate files (in a ZIP)",
      o_sheets: "One Excel file, one sheet per group",
      format: "File type",
      f_xlsx: "Excel (.xlsx)",
      f_csv: "CSV (UTF-8)",
      run: "Split",
      running: "Splitting…",
      download: "Download result",
      done: "Done: split into {n} parts ({rows} rows in total).",
      item: "· {name}  ({rows} rows)",
      item1: "· {name}  (1 row)",
      blank: "(blank)",
      part: "part",
      need_file: "Please choose a file first. (.xlsx .xlsm .csv .tsv)",
      xls: "Old .xls files: please re-save as .xlsx in Excel first.",
      unsupported: "Unsupported file type: ",
      one_sheet: "This file has only one sheet, so there is nothing to split by sheet. Pick another method.",
      no_data: "No data rows below the header. Check the header row number.",
      too_many: "That column has {n} different values, which is too many (max " + MAX_GROUPS + "). Pick another column.",
      bad_n: "Rows per file must be a number of 1 or more.",
      note: "Formulas are saved as their calculated values. Fonts, colors, borders, column widths and merged cells are kept; charts, images and conditional formatting are not.",
      privacy: "Your file is processed in this browser only. Nothing is uploaded.",
      error: "Something went wrong: ",
      encoding: "Encoding: "
    },
    ja: {
      title: "Excelファイルを分割(シートごと・列の値ごと・行数ごと)",
      drop: "分割したいExcelまたはCSVファイルを1つドラッグ&ドロップ、または",
      pick: "ファイルを選択",
      loading: "ファイルを読み込み中…",
      loaded: "{name} · シート {sheets} 枚",
      mode: "分割の方法",
      m_sheet: "シートごとに分割(1シート=1ファイル)",
      m_col: "列の値ごとに分割(例:部署別、取引先別、地域別)",
      m_rows: "行数ごとに分割(例:1,000行ずつ)",
      sheet: "分割するシート",
      header_row: "見出し行の行番号",
      column: "基準にする列",
      rows_per: "1ファイルあたりの行数",
      output: "出力のしかた",
      o_zip: "別々のファイル(ZIPにまとめる)",
      o_sheets: "1つのExcelファイルにシートとして",
      format: "ファイル形式",
      f_xlsx: "Excel(.xlsx)",
      f_csv: "CSV(UTF-8・BOM付きでExcelでも文字化けしにくい)",
      run: "分割する",
      running: "分割中…",
      download: "結果をダウンロード",
      done: "完了:{n} 個に分割しました。(合計 {rows} 行)",
      item: "・{name}({rows} 行)",
      blank: "(空白)",
      part: "分割",
      need_file: "先にファイルを選んでください。(.xlsx .xlsm .csv .tsv)",
      xls: "古い .xls はExcelで .xlsx に保存し直してから入れてください。",
      unsupported: "対応していない形式です: ",
      one_sheet: "シートが1枚しかないため、シートごとには分割できません。別の方法を選んでください。",
      no_data: "見出し行の下にデータ行がありません。見出し行の行番号を確認してください。",
      too_many: "基準の列の値が {n} 種類あり、多すぎます(最大 " + MAX_GROUPS + ")。別の列を選んでください。",
      bad_n: "行数は1以上の数字で入力してください。",
      note: "数式は計算結果の値として保存されます。フォント・色・罫線・列幅・セル結合はそのまま引き継ぎ、グラフ・画像・条件付き書式は引き継ぎません。",
      privacy: "ファイルはこのブラウザ内だけで処理されます。サーバーには送信しません。",
      error: "エラーが発生しました: ",
      encoding: "文字コード: "
    }
  };
  T.ko.f_csv = "CSV (UTF-8, BOM 포함이라 엑셀에서 한글이 안 깨짐)";
  T.en.f_csv = "CSV (UTF-8 with BOM, opens cleanly in Excel)";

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
      if (f >= Math.max(1, Math.floor(maxW * 0.6)) && t >= Math.max(1, Math.floor(f * 0.7))) return r + 1;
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

  // ---------- copying rows with their formatting
  function cloneObj(o) { return o ? JSON.parse(JSON.stringify(o)) : o; }

  function prepareTarget(src, dst, ncol) {
    for (var c = 1; c <= ncol; c++) {
      var sc = src.getColumn(c), dc = dst.getColumn(c);
      if (sc.width) dc.width = sc.width;
      if (sc.hidden) dc.hidden = true;
    }
    try {
      var ps = cloneObj(src.pageSetup || {});
      delete ps.printArea; delete ps.printTitlesRow; delete ps.printTitlesColumn;
      Object.keys(ps).forEach(function (k) { dst.pageSetup[k] = ps[k]; });
    } catch (e) { /* page setup is optional */ }
  }

  function copyRow(src, dst, srcR, dstR, ncol) {
    var sr = src.findRow(srcR), dr = dst.getRow(dstR);
    if (!sr) return;
    if (sr.height) dr.height = sr.height;
    if (sr.hidden) dr.hidden = true;
    for (var c = 1; c <= ncol; c++) {
      var sc = sr.getCell(c), dc = dr.getCell(c);
      var v = isMergeSlave(sc) && srcR === sc.master.row ? null : plainValue(sc.value);
      if (v !== null) dc.value = v;
      if (sc.style && Object.keys(sc.style).length) dc.style = sc.style; // styles are read-only here, sharing is safe
    }
  }

  function parseRange(a1) {
    var m = /^\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/.exec(a1);
    if (!m) return null;
    function n(l) { var x = 0; for (var i = 0; i < l.length; i++) x = x * 26 + l.charCodeAt(i) - 64; return x; }
    return { c1: n(m[1]), r1: +m[2], c2: n(m[3]), r2: +m[4] };
  }
  function mergesOf(ws) {
    var list = (ws.model && ws.model.merges) || [];
    return list.map(parseRange).filter(Boolean);
  }

  // Build one sheet: rows 1..headerRow copied as-is, then the given data rows.
  function fillSheet(src, dst, headerRow, dataRows, ncol, merges, whole) {
    prepareTarget(src, dst, ncol);
    var map = {}, r, out = 1;
    for (r = 1; r <= headerRow; r++) { copyRow(src, dst, r, out, ncol); map[r] = out; out++; }
    dataRows.forEach(function (sr) { copyRow(src, dst, sr, out, ncol); map[sr] = out; out++; });
    merges.forEach(function (m) {
      // keep merges that stay inside one copied block (header area, or a single data row)
      if (m.r2 <= headerRow || (m.r1 === m.r2 && map[m.r1] && m.r1 > headerRow)) {
        try { dst.mergeCells(map[m.r1], m.c1, map[m.r2], m.c2); } catch (e) { /* overlapping merge, skip */ }
      }
    });
    var v = src.views && src.views[0];
    if (v && v.state === "frozen" && (v.ySplit || 0) <= headerRow) {
      dst.views = [{ state: "frozen", xSplit: v.xSplit || 0, ySplit: v.ySplit || 0 }];
    }
    if (src.autoFilter && whole) {
      dst.autoFilter = cloneObj(src.autoFilter);
    } else if (src.autoFilter && headerRow >= 1) {
      dst.autoFilter = { from: { row: headerRow, column: 1 }, to: { row: headerRow, column: ncol } };
    }
    return out - 1 - headerRow;
  }

  function dataRowNumbers(ws, headerRow) {
    var sz = sheetSize(ws), list = [];
    for (var r = headerRow + 1; r <= sz.rows; r++) if (!rowIsBlank(ws, r, sz.cols)) list.push(r);
    return list;
  }

  // ---------- planning: returns [{label, sheetName, rows:[rowNumbers], src, headerRow}]
  function plan(wb, opt, t) {
    var groups = [];
    if (opt.mode === "sheet") {
      var sheets = wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; });
      if (sheets.length < 2) throw userError(t.one_sheet);
      sheets.forEach(function (ws) {
        var sz = sheetSize(ws), rows = [];
        for (var r = 1; r <= sz.rows; r++) rows.push(r);
        while (rows.length && rowIsBlank(ws, rows[rows.length - 1], sz.cols)) rows.pop();
        groups.push({ label: ws.name, src: ws, headerRow: 0, rows: rows, whole: true });
      });
      return groups;
    }
    var ws = wb.getWorksheet(opt.sheet) || wb.worksheets[0];
    var h = Math.max(0, parseInt(opt.headerRow, 10) || 0);
    var data = dataRowNumbers(ws, h);
    if (!data.length) throw userError(t.no_data);
    if (opt.mode === "column") {
      var col = parseInt(opt.column, 10) || 1, byKey = new Map();
      data.forEach(function (r) {
        var row = ws.findRow(r);
        var k = groupKey(row ? row.getCell(col).value : null);
        if (!byKey.has(k)) {
          if (byKey.size >= MAX_GROUPS) throw userError(t.too_many.replace("{n}", MAX_GROUPS + "+"));
          byKey.set(k, []);
        }
        byKey.get(k).push(r);
      });
      byKey.forEach(function (rows, k) {
        groups.push({ label: k === "" ? t.blank : k, src: ws, headerRow: h, rows: rows });
      });
      return groups;
    }
    if (opt.mode === "rows") {
      var n = parseInt(opt.rowsPer, 10);
      if (!(n >= 1)) throw userError(t.bad_n);
      var parts = Math.ceil(data.length / n), w = Math.max(2, String(parts).length);
      for (var i = 0; i < parts; i++) {
        groups.push({ label: t.part + pad(i + 1, w), src: ws, headerRow: h, rows: data.slice(i * n, (i + 1) * n) });
      }
      return groups;
    }
    throw new Error("unknown mode");
  }

  // ---------- CSV writer
  function sheetToCsv(ws, ncol) {
    var lines = [], sz = sheetSize(ws), last = ncol || sz.cols;
    for (var r = 1; r <= sz.rows; r++) {
      var row = ws.findRow(r), cells = [];
      for (var c = 1; c <= last; c++) {
        var s = row ? cellText(row.getCell(c)) : "";
        if (/[",\r\n]/.test(s) || /^\s|\s$/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
        cells.push(s);
      }
      lines.push(cells.join(","));
    }
    return "﻿" + lines.join("\r\n") + (lines.length ? "\r\n" : "");
  }

  // ---------- ZIP writer (stored, UTF-8 names; xlsx files are already compressed)
  var CRC_TABLE = null;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        CRC_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function makeZip(files, now) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    now = now || new Date();
    var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    var dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = f.data, crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true);
      ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (s, p) { return s + p.length; }, 0);
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    var all = parts.concat(central, [new Uint8Array(end.buffer)]);
    var total = all.reduce(function (s, p) { return s + p.length; }, 0), out = new Uint8Array(total), pos = 0;
    all.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  // ---------- main entry
  // opt: {mode:"sheet"|"column"|"rows", sheet, headerRow, column, rowsPer, output:"zip"|"sheets", format:"xlsx"|"csv", lang}
  // returns {data: Uint8Array, fileName, mime, parts:[{name, rows}], totalRows}
  function split(ExcelJS, wb, baseName, opt) {
    return Promise.resolve().then(function () { return splitNow(ExcelJS, wb, baseName, opt); });
  }
  function splitNow(ExcelJS, wb, baseName, opt) {
    var t = T[opt.lang] || T.en;
    var groups = plan(wb, opt, t);
    var base = safeFileName(baseName.replace(/\.[^.]+$/, ""));
    var format = opt.format === "csv" ? "csv" : "xlsx";
    var output = opt.output === "sheets" && format === "xlsx" && opt.mode !== "sheet" ? "sheets" : "zip";
    var total = 0;

    function build(g, dstWb, sheetName) {
      var ws = dstWb.addWorksheet(sheetName);
      var ncol = sheetSize(g.src).cols, merges = mergesOf(g.src);
      if (g.whole) {
        fillSheet(g.src, ws, g.rows.length, [], ncol, merges, true);
        if (g.src.views && g.src.views[0] && g.src.views[0].state === "frozen") {
          var v = g.src.views[0];
          ws.views = [{ state: "frozen", xSplit: v.xSplit || 0, ySplit: v.ySplit || 0 }];
        }
        if (g.src.state === "hidden") ws.state = "visible";
        return Math.max(0, g.rows.length - 1);
      }
      return fillSheet(g.src, ws, g.headerRow, g.rows, ncol, merges);
    }

    if (output === "sheets") {
      var out = new ExcelJS.Workbook(), uniq = uniqueNamer(31), parts = [];
      groups.forEach(function (g) {
        var name = uniq(safeSheetName(g.label));
        var n = build(g, out, name);
        total += n; parts.push({ name: name, rows: n });
      });
      return out.xlsx.writeBuffer().then(function (buf) {
        return { data: new Uint8Array(buf), fileName: base + "_" + t.part + ".xlsx", parts: parts, totalRows: total,
          mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
      });
    }

    var uniqF = uniqueNamer(0), files = [], partsZ = [];
    var chain = Promise.resolve();
    groups.forEach(function (g) {
      chain = chain.then(function () {
        var one = new ExcelJS.Workbook(), sname = safeSheetName(g.whole ? g.label : g.src.name);
        var n = build(g, one, sname);
        total += n;
        var fname = uniqF(safeFileName(base + "_" + g.label)) + "." + format;
        partsZ.push({ name: fname, rows: n });
        if (format === "csv") {
          files.push({ name: fname, data: new TextEncoder().encode(sheetToCsv(one.worksheets[0], sheetSize(g.src).cols)) });
          return;
        }
        return one.xlsx.writeBuffer().then(function (buf) { files.push({ name: fname, data: new Uint8Array(buf) }); });
      });
    });
    return chain.then(function () {
      return { data: makeZip(files), fileName: base + "_" + t.part + ".zip", mime: "application/zip", parts: partsZ, totalRows: total };
    });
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
  var P = "tn-excel-split-";
  var CSS =
    "." + P + "box{max-width:720px;margin:0 auto;border:1px solid #e5e7eb;border-radius:14px;padding:18px;background:#fff;font-size:15px;line-height:1.6;color:#1f2937;box-sizing:border-box;text-align:left}" +
    "." + P + "box *{box-sizing:border-box}" +
    "." + P + "t{font-weight:700;font-size:18px;margin:0 0 12px}" +
    "." + P + "drop{border:2px dashed #cbd5e1;border-radius:12px;padding:22px 12px;text-align:center;background:#f8fafc}" +
    "." + P + "drop.on{background:#eef2ff;border-color:#2563eb}" +
    "." + P + "drop p{margin:0 0 10px;color:#6b7280}" +
    "." + P + "btn2{display:inline-block;margin:4px;padding:9px 14px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#1f2937;font-size:14px;cursor:pointer}" +
    "." + P + "file{margin:10px 0 0;font-size:14px;color:#111827;font-weight:600;word-break:break-all}" +
    "." + P + "sec{margin:16px 0 0}" +
    "." + P + "h{font-weight:700;font-size:14px;margin:0 0 6px;color:#111827}" +
    "." + P + "sec label{display:block;margin:6px 0;cursor:pointer}" +
    "." + P + "sec input[type=radio]{margin-right:8px;vertical-align:middle}" +
    "." + P + "field{display:block;margin:8px 0}" +
    "." + P + "field span{display:block;font-size:13px;color:#4b5563;margin-bottom:3px}" +
    "." + P + "field select,." + P + "field input{width:100%;max-width:420px;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px;background:#fff;color:#111827}" +
    "." + P + "run{display:block;width:100%;max-width:340px;margin:18px auto 0;padding:14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-size:17px;font-weight:700;cursor:pointer}" +
    "." + P + "run:disabled{background:#93c5fd;cursor:default}" +
    "." + P + "dl{display:none;width:100%;max-width:340px;margin:12px auto 0;padding:13px;border-radius:10px;background:#16a34a;color:#fff !important;text-align:center;font-weight:700;text-decoration:none !important}" +
    "." + P + "log{margin:12px 0 0;font-size:13px;color:#374151;white-space:pre-wrap;max-height:220px;overflow:auto}" +
    "." + P + "note{margin:12px 0 0;font-size:12px;color:#6b7280}" +
    "." + P + "priv{margin:8px 0 0;font-size:12px;color:#6b7280;text-align:center}";

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = P + cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  var uid = 0;
  function mount(root) {
    if (root.__tnSplit) return;
    root.__tnSplit = true;
    var lang = (root.getAttribute("data-lang") || (navigator.language || "en")).slice(0, 2);
    if (!T[lang]) lang = "en";
    var t = T[lang], id = "tnxs" + (++uid);
    var state = { wb: null, name: "", lastUrl: null };

    if (!document.getElementById(P + "style")) {
      var st = document.createElement("style");
      st.id = P + "style"; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var box = el("div", "box");
    if (root.getAttribute("data-hide-title") !== "1") box.appendChild(el("p", "t", t.title));

    var drop = el("div", "drop");
    drop.appendChild(el("p", null, t.drop));
    var inFile = document.createElement("input");
    inFile.type = "file"; inFile.accept = ".xlsx,.xlsm,.csv,.tsv,.xls"; inFile.style.display = "none";
    var bPick = el("button", "btn2", t.pick); bPick.type = "button";
    var fileInfo = el("div", "file");
    drop.appendChild(bPick); drop.appendChild(inFile); drop.appendChild(fileInfo);
    box.appendChild(drop);

    var settings = el("div"); settings.style.display = "none";
    function section(title) { var s = el("div", "sec"); s.appendChild(el("p", "h", title)); settings.appendChild(s); return s; }
    function radio(sec, name, value, label, checked) {
      var l = document.createElement("label"), r = document.createElement("input");
      r.type = "radio"; r.name = id + name; r.value = value; r.checked = !!checked;
      l.appendChild(r); l.appendChild(document.createTextNode(label)); sec.appendChild(l); return r;
    }
    function field(sec, label, input) {
      var f = el("label", "field"); f.appendChild(el("span", null, label)); f.appendChild(input); sec.appendChild(f); return f;
    }
    var sMode = section(t.mode);
    var rSheet = radio(sMode, "m", "sheet", t.m_sheet, false);
    var rCol = radio(sMode, "m", "column", t.m_col, true);
    var rRows = radio(sMode, "m", "rows", t.m_rows, false);

    var sOpts = el("div", "sec"); settings.appendChild(sOpts);
    var selSheet = document.createElement("select");
    var inHeader = document.createElement("input"); inHeader.type = "number"; inHeader.min = "0"; inHeader.value = "1";
    var selCol = document.createElement("select");
    var inN = document.createElement("input"); inN.type = "number"; inN.min = "1"; inN.value = "1000";
    var fSheet = field(sOpts, t.sheet, selSheet), fHeader = field(sOpts, t.header_row, inHeader);
    var fCol = field(sOpts, t.column, selCol), fN = field(sOpts, t.rows_per, inN);

    var sOut = section(t.output);
    var rZip = radio(sOut, "o", "zip", t.o_zip, true);
    var rSheets = radio(sOut, "o", "sheets", t.o_sheets, false);
    var sFmt = section(t.format);
    var rX = radio(sFmt, "f", "xlsx", t.f_xlsx, true);
    var rC = radio(sFmt, "f", "csv", t.f_csv, false);
    box.appendChild(settings);

    var run = el("button", "run", t.run); run.type = "button";
    var dl = el("a", "dl", t.download);
    var log = el("div", "log");
    box.appendChild(run); box.appendChild(dl); box.appendChild(log);
    box.appendChild(el("p", "note", t.note));
    box.appendChild(el("p", "priv", t.privacy));
    root.appendChild(box);

    function mode() { return rSheet.checked ? "sheet" : rRows.checked ? "rows" : "column"; }
    function curSheet() { return state.wb && (state.wb.getWorksheet(selSheet.value) || state.wb.worksheets[0]); }
    function fillColumns() {
      var ws = curSheet();
      selCol.innerHTML = "";
      if (!ws) return;
      headerLabels(ws, parseInt(inHeader.value, 10) || 1).forEach(function (h) {
        var o = document.createElement("option"); o.value = h.col; o.textContent = h.label; selCol.appendChild(o);
      });
    }
    function refresh() {
      var m = mode();
      fSheet.style.display = m === "sheet" ? "none" : "block";
      fHeader.style.display = m === "sheet" ? "none" : "block";
      fCol.style.display = m === "column" ? "block" : "none";
      fN.style.display = m === "rows" ? "block" : "none";
      sOut.style.display = m === "sheet" ? "none" : "block";
      rSheets.disabled = rC.checked;
      if (rC.checked && rSheets.checked) rZip.checked = true;
      dl.style.display = "none"; log.textContent = "";
    }
    [rSheet, rCol, rRows, rZip, rSheets, rX, rC].forEach(function (r) { r.addEventListener("change", refresh); });
    selSheet.addEventListener("change", function () {
      var ws = curSheet(); if (ws) inHeader.value = guessHeaderRow(ws);
      fillColumns(); dl.style.display = "none";
    });
    inHeader.addEventListener("change", function () { fillColumns(); dl.style.display = "none"; });

    function loadFile(f) {
      log.textContent = ""; dl.style.display = "none"; settings.style.display = "none";
      state.wb = null;
      if (!f) return;
      if (/\.xls$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.xls; return; }
      if (!/\.(xlsx|xlsm|csv|tsv|txt)$/i.test(f.name)) { fileInfo.textContent = ""; log.textContent = t.unsupported + f.name; return; }
      fileInfo.textContent = t.loading;
      Promise.all([loadExcelJS(), f.arrayBuffer()]).then(function (r) {
        return openFile(r[0], f.name, r[1]);
      }).then(function (o) {
        state.wb = o.wb; state.name = f.name;
        var visible = o.wb.worksheets.filter(function (ws) { return ws.state !== "veryHidden"; });
        fileInfo.textContent = t.loaded.replace("{name}", f.name).replace("{sheets}", visible.length) +
          (o.encoding ? " · " + t.encoding + o.encoding : "");
        selSheet.innerHTML = "";
        visible.forEach(function (ws) {
          var op = document.createElement("option"); op.value = ws.name; op.textContent = ws.name; selSheet.appendChild(op);
        });
        rSheet.disabled = visible.length < 2;
        if (visible.length >= 2 && !rRows.checked) rSheet.checked = true;
        if (visible.length < 2 && rSheet.checked) rCol.checked = true;
        inHeader.value = guessHeaderRow(curSheet());
        fillColumns(); refresh();
        settings.style.display = "block";
      }).catch(function (e) {
        fileInfo.textContent = "";
        log.textContent = t.error + (e && e.message ? e.message : e);
      });
    }
    bPick.onclick = function () { inFile.click(); };
    inFile.onchange = function () { loadFile(inFile.files[0]); };
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); });
    });
    drop.addEventListener("drop", function (e) { var fs = e.dataTransfer.files; loadFile(fs && fs[0]); });

    run.onclick = function () {
      if (!state.wb) { log.textContent = t.need_file; return; }
      run.disabled = true; run.textContent = t.running; log.textContent = ""; dl.style.display = "none";
      var opt = {
        lang: lang, mode: mode(), sheet: selSheet.value, headerRow: inHeader.value, column: selCol.value,
        rowsPer: inN.value, output: rSheets.checked ? "sheets" : "zip", format: rC.checked ? "csv" : "xlsx"
      };
      loadExcelJS().then(function (ExcelJS) {
        return split(ExcelJS, state.wb, state.name, opt);
      }).then(function (r) {
        if (state.lastUrl) URL.revokeObjectURL(state.lastUrl);
        state.lastUrl = URL.createObjectURL(new Blob([r.data], { type: r.mime }));
        dl.href = state.lastUrl; dl.download = r.fileName; dl.style.display = "block";
        var lines = [t.done.replace("{n}", r.parts.length).replace("{rows}", r.totalRows)];
        r.parts.forEach(function (p) { lines.push((p.rows === 1 && t.item1 ? t.item1 : t.item).replace("{name}", p.name).replace("{rows}", p.rows)); });
        log.textContent = lines.join("\n");
      }).catch(function (e) {
        log.textContent = (e && e.user ? "" : t.error) + (e && e.message ? e.message : e);
      }).then(function () { run.disabled = false; run.textContent = t.run; });
    };
  }

  var api = {
    version: VERSION, split: split, openFile: openFile, mount: mount, makeZip: makeZip, crc32: crc32,
    _guessHeaderRow: guessHeaderRow, _headerLabels: headerLabels, _safeFileName: safeFileName,
    _safeSheetName: safeSheetName, _sheetToCsv: sheetToCsv, _decodeBytes: decodeBytes, _textOf: textOf, _T: T
  };
  window.ToolNestExcelSplit = api;
  function init() {
    var nodes = document.querySelectorAll("#toolnest-excel-split, .toolnest-excel-split");
    for (var i = 0; i < nodes.length; i++) mount(nodes[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
