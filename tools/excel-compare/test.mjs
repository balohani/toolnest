// Logic tests for ToolNest Excel Compare. Run: node tools/excel-compare/test.mjs
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = globalThis;
globalThis.self = globalThis;
globalThis.document = { readyState: "complete", querySelectorAll: () => [], currentScript: null };
if (!globalThis.navigator) globalThis.navigator = { language: "ko" };
vm.runInThisContext(fs.readFileSync(path.join(dir, "vendor/exceljs.min.js"), "utf8"));
vm.runInThisContext(fs.readFileSync(path.join(dir, "excel-compare.js"), "utf8"));
const ExcelJS = globalThis.ExcelJS, C = globalThis.ToolNestExcelCompare;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }

function wbFrom(rows, name = "Sheet1") {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(name);
  rows.forEach((r) => ws.addRow(r));
  return wb;
}
const side = (wb, headerRow = 1) => ({ wb, sheet: wb.worksheets[0].name, headerRow });
async function reload(u8) { const wb = new ExcelJS.Workbook(); await wb.xlsx.load(Buffer.from(u8)); return wb; }
const csv = (s, enc) => Buffer.from(s, enc);

// ---------------------------------------------------------------- 1. key mode basics (Korean, order differs)
{
  const A = wbFrom([["사번", "이름", "부서", "급여"],
    ["E01", "김철수", "영업", 3000], ["E02", "이영희", "총무", 3200], ["E03", "박민수", "개발", 4000], ["E04", "최지은", "개발", 4100]]);
  const B = wbFrom([["사번", "이름", "부서", "급여"],
    ["E03", "박민수", "개발", 4200], ["E01", "김철수", "마케팅", 3000], ["E02", "이영희", "총무", 3200], ["E05", "정하늘", "영업", 2900]]);
  const g = C._guessKey(C._readGrid(A.worksheets[0]), 1, C._readGrid(B.worksheets[0]), 1);
  eq(g && [g.name, g.unique], ["사번", true], "guessKey picks the unique ID column");
  const res = C.compare(side(A), side(B), { mode: "key", key: "사번", lang: "ko" });
  eq([res.counts.changed, res.counts.changedRows, res.counts.added, res.counts.removed, res.counts.same], [2, 2, 1, 1, 1], "counts");
  const ch = res.changes.filter((x) => x.type === "changed").map((x) => [x.where, x.col, x.oldv, x.newv]);
  eq(ch, [["E03", "급여", "4000", "4200"], ["E01", "부서", "영업", "마케팅"]], "changed cells");
  eq(res.changes.filter((x) => x.type === "added").map((x) => x.where), ["E05"], "added row");
  eq(res.changes.filter((x) => x.type === "removed").map((x) => x.where), ["E04"], "removed row");
  const lines = C.summaryLines(res, C._T.ko);
  ok(lines[0].includes("바뀐 셀 2개"), "Korean summary: " + lines[0]);

  const out = await reload(await C.buildResult(ExcelJS, res, { nameA: "a.xlsx", nameB: "b.xlsx", sheetA: "Sheet1", sheetB: "Sheet1" }, "ko"));
  eq(out.worksheets.map((w) => w.name), ["비교 결과", "변경 목록", "요약"], "result sheet names (ko)");
  const ws = out.worksheets[0];
  eq(ws.getRow(1).values.slice(1), ["상태", "사번", "이름", "부서", "급여"], "result header");
  eq(ws.getRow(2).values.slice(1), ["변경", "E03", "박민수", "개발", 4200], "first data row keeps new file order");
  eq(ws.getCell("E2").fill.fgColor.argb, "FFFFEB9C", "changed cell is yellow");
  ok(String(ws.getCell("E2").note && (ws.getCell("E2").note.texts ? ws.getCell("E2").note.texts.map((x) => x.text).join("") : ws.getCell("E2").note)).includes("4000"), "note holds the old value");
  eq(ws.getRow(5).values[1], "추가", "added row status");
  eq(ws.getCell("A5").fill.fgColor.argb, "FFC6EFCE", "added row is green");
  eq(ws.getRow(6).values.slice(1), ["삭제", "E04", "최지은", "개발", 4100], "removed row filled from the old file");
  eq(out.worksheets[1].rowCount, 5, "change list: header + 4 lines");
}

// ---------------------------------------------------------------- 2. identical files
{
  const rows = [["ID", "Name"], [1, "a"], [2, "b"]];
  const res = C.compare(side(wbFrom(rows)), side(wbFrom(rows)), { mode: "key", key: "ID", lang: "en" });
  eq(C.summaryLines(res, C._T.en), ["The two sheets are identical. No differences found."], "identical (key)");
  const res2 = C.compare(side(wbFrom(rows)), side(wbFrom(rows)), { mode: "position", lang: "en" });
  eq(res2.changes.length, 0, "identical (position)");
}

// ---------------------------------------------------------------- 3. position mode
{
  const A = wbFrom([["a", "b", "c"], [1, 2, 3], [4, 5, 6]]);
  const B = wbFrom([["a", "B", "c"], [1, 2, 3], [4, 5, null], [7]]);
  const res = C.compare(side(A), side(B), { mode: "position", lang: "ja" });
  eq(res.changes.map((x) => [x.where, x.oldv, x.newv]), [["B1", "b", "B"], ["C3", "6", ""], ["A4", "", "7"]], "position diffs");
  const res2 = C.compare(side(A), side(B), { mode: "position", ignoreCase: true, lang: "ja" });
  eq(res2.changes.length, 2, "ignoreCase drops the b/B change");
  const out = await reload(await C.buildResult(ExcelJS, res, { nameA: "a", nameB: "b", sheetA: "s", sheetB: "s" }, "ja"));
  eq(out.worksheets.map((w) => w.name), ["比較結果", "変更一覧", "概要"], "result sheet names (ja)");
  eq(out.worksheets[0].getCell("C3").fill.fgColor.argb, "FFFFEB9C", "cell emptied in new file is highlighted");
  eq(out.worksheets[0].getCell("A4").value, 7, "position result keeps addresses");
}

// ---------------------------------------------------------------- 4. whitespace / case / NFD options
{
  const A = wbFrom([["code", "name"], ["X1", "Tokyo "], ["x2", "가"]]);
  const B = wbFrom([["code", "name"], ["X1", "Tokyo"], ["X2", "가"]]); // NFD 가
  let res = C.compare(side(A), side(B), { mode: "key", key: "code", trim: true, lang: "en" });
  eq([res.counts.changed, res.counts.added, res.counts.removed], [0, 1, 1], "case-sensitive keys: x2 != X2");
  res = C.compare(side(A), side(B), { mode: "key", key: "code", trim: true, ignoreCase: true, lang: "en" });
  eq([res.counts.changed, res.counts.added, res.counts.removed], [0, 0, 0], "ignoreCase matches keys; NFD Hangul equals NFC");
  res = C.compare(side(A), side(B), { mode: "key", key: "code", trim: false, ignoreCase: true, lang: "en" });
  eq(res.counts.changed, 1, "trailing space counts when trim is off");
}

// ---------------------------------------------------------------- 5. header row below a title, columns in different order, extra columns
{
  const A = wbFrom([["11월 명단"], [], ["사원번호", "이름", "전화"], [101, "가", "010-1"], [102, "나", "010-2"]]);
  const B = wbFrom([["12월 명단"], ["이름", "사원번호", "이메일"], ["가", 101, "a@x"], ["나나", 102, "b@x"]]);
  const hA = C._guessHeaderRow(A.worksheets[0]), hB = C._guessHeaderRow(B.worksheets[0]);
  eq([hA, hB], [3, 2], "header rows guessed");
  const res = C.compare(side(A, hA), side(B, hB), { mode: "key", key: "사원번호", lang: "ko" });
  eq(res.changes.filter((x) => x.type === "changed").map((x) => [x.where, x.col, x.oldv, x.newv]), [["102", "이름", "나", "나나"]], "columns matched by name");
  eq([res.onlyA.map((x) => x.name), res.onlyB.map((x) => x.name)], [["전화"], ["이메일"]], "columns only on one side");
  const out = await reload(await C.buildResult(ExcelJS, res, { nameA: "a", nameB: "b", sheetA: "s", sheetB: "s" }, "ko"));
  eq(out.worksheets[0].getRow(1).values.slice(1), ["상태", "이름", "사원번호", "이메일", "전화 (이전 파일)"], "old-only column appended");
}

// ---------------------------------------------------------------- 6. duplicate and blank keys
{
  const A = wbFrom([["k", "v"], ["a", 1], ["a", 1], ["", 3]]);
  const B = wbFrom([["k", "v"], ["a", 1], ["a", 9], ["", 3]]);
  const res = C.compare(side(A), side(B), { mode: "key", key: "k", lang: "en" });
  eq([res.counts.changed, res.counts.dup, res.counts.blankKey], [1, 2, 1], "duplicates paired in order");
  const g = C._guessKey(C._readGrid(A.worksheets[0]), 1, C._readGrid(B.worksheets[0]), 1);
  eq(g.unique, false, "no unique key column -> unique=false");
}

// ---------------------------------------------------------------- 7. errors
{
  const A = wbFrom([["a", "b"], [1, 2]]), B = wbFrom([["x", "y"], [1, 2]]);
  let msg = "";
  try { C.compare(side(A), side(B), { mode: "key", key: "a", lang: "ko" }); } catch (e) { msg = e.message; ok(e.user, "user error flag"); }
  ok(msg.includes("이름이 같은 열이 없습니다"), "no common columns error: " + msg);
  const B2 = wbFrom([["a", "c"], [1, 2]]);
  try { C.compare(side(A), side(B2), { mode: "key", key: "b", lang: "en" }); msg = ""; } catch (e) { msg = e.message; }
  ok(msg.includes("no key column"), "missing key error: " + msg);
  const empty = new ExcelJS.Workbook(); empty.addWorksheet("e");
  const res = C.compare(side(empty), side(empty), { mode: "position", lang: "en" });
  eq(res.changes.length, 0, "two empty sheets");
}

// ---------------------------------------------------------------- 8. CSV inputs in CP949 / Shift_JIS / UTF-8 BOM, vs xlsx
{
  const kr = fs.readFileSync(path.join(dir, "testdata/kr-cp949.csv"));
  const jp = fs.readFileSync(path.join(dir, "testdata/jp-sjis.csv"));
  const okr = await C.openFile(ExcelJS, "kr.csv", kr.buffer.slice(kr.byteOffset, kr.byteOffset + kr.length));
  eq(okr.encoding, "CP949", "CP949 detected");
  const ojp = await C.openFile(ExcelJS, "jp.csv", jp.buffer.slice(jp.byteOffset, jp.byteOffset + jp.length));
  eq(ojp.encoding, "Shift_JIS", "Shift_JIS detected");
  const u = csv("﻿사번,이름,부서\nE01,김철수,영업\nE02,이영희,인사\n", "utf8");
  const ou = await C.openFile(ExcelJS, "u.csv", u.buffer.slice(u.byteOffset, u.byteOffset + u.length));
  const res = C.compare(side(okr.wb), side(ou.wb), { mode: "key", key: "사번", lang: "ko" });
  eq(res.changes.map((x) => [x.where, x.col, x.oldv, x.newv]), [["E02", "부서", "총무", "인사"]], "CP949 CSV vs UTF-8 CSV");
  const resj = C.compare(side(ojp.wb), side(ojp.wb), { mode: "key", key: "社員番号", lang: "ja" });
  eq(resj.counts.same, 2, "Shift_JIS CSV with Japanese headers");
  // numbers: "1,000" in CSV equals 1000 in xlsx
  const n1 = csv("id,amt\n1,\"1,000\"\n", "utf8");
  const on = await C.openFile(ExcelJS, "n.csv", n1.buffer.slice(n1.byteOffset, n1.byteOffset + n1.length));
  const rn = C.compare(side(on.wb), side(wbFrom([["id", "amt"], [1, 1000]])), { mode: "key", key: "id", lang: "en" });
  eq(rn.counts.changed, 0, "1,000 (csv) equals 1000 (xlsx)");
}

// ---------------------------------------------------------------- 9. formulas and dates
{
  const A = new ExcelJS.Workbook(), wa = A.addWorksheet("s");
  wa.addRow(["id", "total", "date"]);
  wa.addRow([1, { formula: "1+1", result: 2 }, new Date(Date.UTC(2026, 11, 4))]);
  const B = wbFrom([["id", "total", "date"], [1, 2, new Date(Date.UTC(2026, 11, 5))]]);
  const res = C.compare(side(A), side(B), { mode: "key", key: "id", lang: "en" });
  eq(res.changes.map((x) => [x.col, x.oldv, x.newv]), [["date", "2026-12-04", "2026-12-05"]], "formula result compared, dates compared");
}

// ---------------------------------------------------------------- 10. large input
{
  const ra = [["id", "v"]], rb = [["id", "v"]];
  for (let i = 0; i < 30000; i++) { ra.push(["K" + i, i]); rb.push(["K" + (29999 - i), (29999 - i) % 1000 === 0 ? -1 : 29999 - i]); }
  const t0 = Date.now();
  const res = C.compare(side(wbFrom(ra)), side(wbFrom(rb)), { mode: "key", key: "id", lang: "en" });
  const ms = Date.now() - t0;
  eq([res.counts.changed, res.counts.added, res.counts.removed], [30, 0, 0], "30,000 rows in reverse order: 30 changed");
  const buf = await C.buildResult(ExcelJS, res, { nameA: "a", nameB: "b", sheetA: "s", sheetB: "s" }, "en");
  ok(buf.length > 1000, "large result written");
  console.log(`   (30k rows compared in ${ms} ms, result ${buf.length} bytes)`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
