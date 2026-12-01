// Logic tests for ToolNest Excel Split. Run: node tools/excel-split/test.mjs
// Loads the widget and the vendored ExcelJS into a sandbox that looks enough like a browser.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
// Run in this realm (not a separate vm context) so arrays and Dates are shared with ExcelJS.
globalThis.window = globalThis;
globalThis.self = globalThis;
globalThis.document = { readyState: "complete", querySelectorAll: () => [], currentScript: null };
if (!globalThis.navigator) globalThis.navigator = { language: "ko" };
vm.runInThisContext(fs.readFileSync(path.join(dir, "vendor/exceljs.min.js"), "utf8"));
vm.runInThisContext(fs.readFileSync(path.join(dir, "excel-split.js"), "utf8"));
const ctx = globalThis;
const ExcelJS = ctx.ExcelJS, S = ctx.ToolNestExcelSplit;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }

// minimal reader for our stored (uncompressed) ZIPs
function unzip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let e = u8.length - 22;
  while (dv.getUint32(e, true) !== 0x06054b50) e--;
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  const out = [];
  for (let i = 0; i < n; i++) {
    ok(dv.getUint32(p, true) === 0x02014b50, "central header signature");
    const flag = dv.getUint16(p + 8, true), crc = dv.getUint32(p + 16, true), size = dv.getUint32(p + 20, true);
    const nl = dv.getUint16(p + 28, true), off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    const lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true);
    const data = u8.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + size);
    ok(flag & 0x0800, "UTF-8 name flag set");
    ok(S.crc32(data) === crc, "crc matches for " + name);
    out.push({ name, data });
    p += 46 + nl + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
  }
  return out;
}
async function readXlsx(u8) { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(Buffer.from(u8)); return wb; }
function values(ws) {
  const rows = [];
  for (let r = 1; r <= ws.rowCount; r++) {
    const row = ws.getRow(r), arr = [];
    for (let c = 1; c <= ws.columnCount; c++) { const cell = row.getCell(c); arr.push(cell.master !== cell ? "" : S._textOf(cell.value)); }
    rows.push(arr);
  }
  return rows;
}

// ---------------------------------------------------------------- fixtures
async function sampleWorkbook() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("매출");
  ws.mergeCells("A1:D1");
  ws.getCell("A1").value = "2026년 11월 매출 보고";
  ws.getCell("A1").font = { bold: true, size: 14 };
  ws.addRow([]);
  ws.getRow(2).values = ["부서", "담당", "금액", "일자"];
  ws.getRow(2).font = { bold: true };
  ws.getColumn(1).width = 18; ws.getColumn(3).width = 12;
  const data = [
    ["영업1팀", "김철수", 1200, new Date(Date.UTC(2026, 10, 3))],
    ["영업2팀", "이영희", 800, new Date(Date.UTC(2026, 10, 4))],
    ["영업1팀", "박민수", 500, new Date(Date.UTC(2026, 10, 5))],
    [null, "미정", 100, null],
    ["営業部", "田中", 300, null],
    ["영업2팀", "최지은", { formula: "C4*2", result: 1600 }, null],
  ];
  data.forEach((d) => ws.addRow(d));
  ws.getCell("C3").numFmt = "#,##0";
  ws.getCell("C3").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF00" } };
  ws.views = [{ state: "frozen", ySplit: 2 }];
  const ws2 = wb.addWorksheet("요약");
  ws2.addRow(["합계", { formula: "SUM(매출!C3:C8)", result: 4500 }]);
  const ws3 = wb.addWorksheet("Q<3>|");
  ws3.addRow(["x"]);
  return wb;
}
async function reload(wb) { const b = await wb.xlsx.writeBuffer(); const w = new ExcelJS.Workbook(); await w.xlsx.load(b); return w; }

// ---------------------------------------------------------------- tests
async function main() {
  // helpers
  eq(S._safeFileName('a/b:c*?"<>|.'), "a_b_c______", "safeFileName strips forbidden chars and trailing dot");
  eq(S._safeFileName("CON"), "_CON", "reserved Windows name");
  eq(S._safeFileName(""), "_", "empty file name");
  eq(S._safeSheetName("[매출]:2026/11?"), "_매출__2026_11_", "safeSheetName");
  eq(S._safeSheetName("x".repeat(40)).length, 31, "sheet name max 31");
  eq(S._textOf({ formula: "A1", result: 3 }), "3", "formula -> result");
  eq(S._textOf(new Date(Date.UTC(2026, 0, 2))), "2026-01-02", "date text");
  eq(S._textOf({ richText: [{ text: "가" }, { text: "나" }] }), "가나", "rich text");
  eq(S.crc32(new TextEncoder().encode("123456789")), 0xCBF43926, "crc32 check value");

  // encoding detection
  const sjis = new Uint8Array([0x93, 0xFA, 0x96, 0x7B, 0x8C, 0xEA]); // 日本語 in Shift_JIS
  eq(S._decodeBytes(sjis).text, "日本語", "Shift_JIS detected");
  const cp949 = new Uint8Array([0xC7, 0xD1, 0xB1, 0xDB]); // 한글 in CP949
  eq(S._decodeBytes(cp949).text, "한글", "CP949 detected");

  const wb = await reload(await sampleWorkbook());
  const ws = wb.getWorksheet("매출");
  eq(S._guessHeaderRow(ws), 2, "header row guessed below the merged title");
  eq(S._headerLabels(ws, 2).map((h) => h.label), ["A: 부서", "B: 담당", "C: 금액", "D: 일자"], "header labels");

  // by column value -> zip of xlsx
  let r = await S.split(ExcelJS, wb, "11월 매출.xlsx", { lang: "ko", mode: "column", sheet: "매출", headerRow: 2, column: 1, output: "zip", format: "xlsx" });
  let files = unzip(r.data);
  eq(files.map((f) => f.name), ["11월 매출_영업1팀.xlsx", "11월 매출_영업2팀.xlsx", "11월 매출_(빈칸).xlsx", "11월 매출_営業部.xlsx"], "column split file names in first-seen order");
  eq(r.totalRows, 6, "column split keeps every data row");
  eq(r.fileName, "11월 매출_부분.zip", "zip name");
  let w1 = await readXlsx(files[0].data), s1 = w1.worksheets[0];
  eq(values(s1), [["2026년 11월 매출 보고", "", "", ""], ["부서", "담당", "금액", "일자"], ["영업1팀", "김철수", "1200", "2026-11-03"], ["영업1팀", "박민수", "500", "2026-11-05"]], "영업1팀 file content");
  ok(s1.model.merges.includes("A1:D1"), "title merge kept");
  eq(s1.getColumn(1).width, 18, "column width kept");
  ok(s1.getCell("A2").font && s1.getCell("A2").font.bold, "header bold kept");
  eq(s1.getCell("C3").fill && s1.getCell("C3").fill.fgColor.argb, "FFFFFF00", "cell fill kept");
  eq(s1.getCell("C3").numFmt, "#,##0", "number format kept");
  ok(s1.getCell("D3").value instanceof Date, "date stays a date");
  eq(s1.views[0] && s1.views[0].ySplit, 2, "freeze pane kept");
  let w2 = await readXlsx(files[1].data);
  eq(w2.worksheets[0].getCell("C4").value, 1600, "formula saved as its value");

  // by column -> one workbook, sheet per value
  r = await S.split(ExcelJS, wb, "sales.xlsx", { lang: "en", mode: "column", sheet: "매출", headerRow: 2, column: 1, output: "sheets", format: "xlsx" });
  let wbS = await readXlsx(r.data);
  eq(wbS.worksheets.map((s) => s.name), ["영업1팀", "영업2팀", "(blank)", "営業部"], "sheet per value");
  eq(r.fileName, "sales_part.xlsx", "single workbook name");

  // by row count, csv
  r = await S.split(ExcelJS, wb, "sales.xlsx", { lang: "en", mode: "rows", sheet: "매출", headerRow: 2, rowsPer: 4, output: "zip", format: "csv" });
  files = unzip(r.data);
  eq(files.map((f) => f.name), ["sales_part01.csv", "sales_part02.csv"], "row split names");
  const csv1 = new TextDecoder("utf-8", { ignoreBOM: true }).decode(files[0].data);
  ok(csv1.charCodeAt(0) === 0xFEFF, "CSV has BOM");
  eq(csv1.slice(1).split("\r\n")[2], "영업1팀,김철수,1200,2026-11-03", "CSV row text");
  eq(csv1.slice(1).split("\r\n").filter(Boolean).length, 2 + 4, "CSV part 1 has title + header + 4 rows");
  ok(r.parts[1].rows === 2, "last part has the remainder");
  // csv format forces zip even if sheets asked
  r = await S.split(ExcelJS, wb, "sales.xlsx", { lang: "en", mode: "rows", sheet: "매출", headerRow: 2, rowsPer: 100, output: "sheets", format: "csv" });
  eq(r.mime, "application/zip", "csv output is always a zip");

  // by sheet
  r = await S.split(ExcelJS, wb, "book.xlsx", { lang: "ja", mode: "sheet", output: "zip", format: "xlsx" });
  files = unzip(r.data);
  eq(files.map((f) => f.name), ["book_매출.xlsx", "book_요약.xlsx", "book_Q_3__.xlsx"], "sheet split names (unsafe chars replaced)");
  let wSum = await readXlsx(files[1].data);
  eq(wSum.worksheets[0].getCell("B1").value, 4500, "cross-sheet formula saved as value");
  let wSales = await readXlsx(files[0].data);
  eq(values(wSales.worksheets[0]).length, 8, "whole sheet copied");
  ok(wSales.worksheets[0].model.merges.includes("A1:D1"), "merge kept in sheet split");

  // header row 0 = no header
  r = await S.split(ExcelJS, wb, "x.xlsx", { lang: "ko", mode: "rows", sheet: "매출", headerRow: 0, rowsPer: 3, format: "xlsx" });
  eq(r.parts.length, 3, "headerRow 0 splits every non-blank row");

  // errors
  const one = new ExcelJS.Workbook(); one.addWorksheet("A").addRow(["h"]);
  await S.split(ExcelJS, one, "a.xlsx", { lang: "ko", mode: "sheet" }).then(() => ok(false, "one sheet should fail"), (e) => ok(e.user && /시트가 1개/.test(e.message), "one-sheet error is a user message"));
  await S.split(ExcelJS, one, "a.xlsx", { lang: "en", mode: "column", headerRow: 1, column: 1 }).then(() => ok(false, "no data should fail"), (e) => ok(e.user && /No data rows/.test(e.message), "empty data error"));
  await S.split(ExcelJS, wb, "a.xlsx", { lang: "ja", mode: "rows", sheet: "매출", headerRow: 2, rowsPer: 0 }).then(() => ok(false, "rowsPer 0 should fail"), (e) => ok(e.user, "bad row count error"));

  // CSV input in Shift_JIS, with leading zero codes
  const sjisCsv = Buffer.concat([Buffer.from([0x95, 0x94, 0x8F, 0x90]), Buffer.from(",code\r\n"), Buffer.from([0x93, 0x8C]), Buffer.from(",00123\r\n"), Buffer.from([0x90, 0xBC]), Buffer.from(",7\r\n"), Buffer.from([0x93, 0x8C]), Buffer.from(",8\r\n")]);
  // 部署 / 東 / 西 in Shift_JIS
  const opened = await S.openFile(ExcelJS, "支店.csv", new Uint8Array(sjisCsv).buffer);
  eq(opened.encoding, "Shift_JIS", "CSV Shift_JIS detected");
  r = await S.split(ExcelJS, opened.wb, "支店.csv", { lang: "ja", mode: "column", headerRow: 1, column: 1, format: "csv" });
  files = unzip(r.data);
  eq(files.map((f) => f.name), ["支店_東.csv", "支店_西.csv"], "CSV split by Japanese value");
  eq(new TextDecoder("utf-8", { ignoreBOM: true }).decode(files[0].data), "\uFEFF部署,code\r\n東,00123\r\n東,8\r\n", "leading zero kept, UTF-8 BOM out");

  // CSV quoting
  const q = new ExcelJS.Workbook(); const qs = q.addWorksheet("q");
  qs.addRow(["name", "memo"]); qs.addRow(["a", 'say "hi", ok']); qs.addRow(["a", "line1\nline2"]);
  r = await S.split(ExcelJS, q, "q.csv", { lang: "en", mode: "column", headerRow: 1, column: 1, format: "csv" });
  eq(new TextDecoder("utf-8", { ignoreBOM: true }).decode(unzip(r.data)[0].data), '\uFEFFname,memo\r\na,"say ""hi"", ok"\r\na,"line1\nline2"\r\n', "CSV escaping");

  // duplicate names after sanitising -> unique
  const d = new ExcelJS.Workbook(); const ds = d.addWorksheet("d");
  ds.addRow(["k"]); ["a/b", "a:b", "A/B"].forEach((v) => ds.addRow([v]));
  r = await S.split(ExcelJS, d, "d.xlsx", { lang: "en", mode: "column", headerRow: 1, column: 1, format: "xlsx" });
  eq(unzip(r.data).map((f) => f.name), ["d_a_b.xlsx", "d_a_b (2).xlsx", "d_A_B (3).xlsx"], "unique file names");

  // too many groups
  const big = new ExcelJS.Workbook(); const bs = big.addWorksheet("b"); bs.addRow(["id"]);
  for (let i = 0; i < 1100; i++) bs.addRow([i]);
  await S.split(ExcelJS, big, "b.xlsx", { lang: "ko", mode: "column", headerRow: 1, column: 1 }).then(() => ok(false, "too many should fail"), (e) => ok(e.user && /너무 많습니다/.test(e.message), "too many groups error"));

  // large input: 30,000 rows by row count
  const L = new ExcelJS.Workbook(); const ls = L.addWorksheet("L"); ls.addRow(["id", "name", "value"]);
  for (let i = 0; i < 30000; i++) ls.addRow([i, "이름" + (i % 50), i * 1.5]);
  const t0 = Date.now();
  r = await S.split(ExcelJS, L, "large.xlsx", { lang: "ko", mode: "rows", headerRow: 1, rowsPer: 10000, format: "xlsx" });
  eq(r.parts.map((p) => p.rows), [10000, 10000, 10000], "30k rows in 3 parts");
  const big3 = await readXlsx(unzip(r.data)[2].data);
  eq(big3.worksheets[0].getCell("A10001").value, 29999, "last row in last part");
  console.log(`large split: ${Date.now() - t0} ms`);
  r = await S.split(ExcelJS, L, "large.xlsx", { lang: "ko", mode: "column", headerRow: 1, column: 2, output: "sheets", format: "xlsx" });
  eq(r.parts.length, 50, "30k rows by 50 names");

  console.log(`${pass} passed, ${fail} failed`);
  if (fail) process.exit(1);
}
main().catch((e) => { console.error(e); process.exit(1); });
