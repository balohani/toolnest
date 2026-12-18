// Logic tests for ToolNest Excel Masking. Run: node tools/excel-masking/test.mjs
// Loads the widget and the vendored ExcelJS into a sandbox that looks enough like a browser.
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
vm.runInThisContext(fs.readFileSync(path.join(dir, "excel-masking.js"), "utf8"));
const ExcelJS = globalThis.ExcelJS, M = globalThis.ToolNestExcelMasking;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }
const m = (v, rule, opt) => M.maskValue(v, rule, opt);

// ---------------------------------------------------------------- names
eq(m("홍길동", "name"), "홍*동", "name 3");
eq(m("이순", "name"), "이*", "name 2");
eq(m("남궁민수", "name"), "남**수", "name 4");
eq(m("김", "name"), "김", "name 1 stays");
eq(m("김철수 님", "name"), "김*수 님", "honorific kept");
eq(m("John Smith", "name"), "J*** S****", "latin");
eq(m("Mary-Jane O'Neil", "name"), "M***-**** O'****", "latin hyphen/apostrophe");
eq(m("山田 太郎", "name"), "山* 太*", "japanese with space");
eq(m("山田太郎", "name"), "山**郎", "japanese no space");
eq(m("  홍길동 ", "name"), "  홍*동 ", "spaces kept");
eq(m("홍길동", "name", { ch: "○" }), "홍○동", "mask char");
eq(m("(홍길동)", "name"), "(홍*동)", "brackets kept");

// ---------------------------------------------------------------- phones
eq(m("010-1234-5678", "phone"), "010-****-5678", "kr mobile");
eq(m("01012345678", "phone"), "010****5678", "kr mobile no hyphen");
eq(m(1012345678, "phone"), "010****5678", "kr mobile typed as number (lost 0)");
eq(m("02-123-4567", "phone"), "02-***-4567", "kr landline");
eq(m("+82 10-1234-5678", "phone"), "+82 10-****-5678", "intl");
eq(m("(555) 123-4567", "phone"), "(555) ***-4567", "us");
eq(m("555.123.4567", "phone"), "555.***.4567", "us dots");
eq(m("090-1234-5678", "phone"), "090-****-5678", "jp mobile");
eq(m("03-1234-5678", "phone"), "03-****-5678", "jp landline");
eq(m("010-1234-5678 / 02-123-4567", "phone"), "010-****-5678 / 02-***-4567", "two numbers in a cell");
eq(m("1234", "phone"), "1234", "short stays");
eq(m("", "phone"), "", "empty stays");
eq(m(null, "phone"), null, "null stays");
eq(m("０９０-１２３４-５６７８", "phone"), "090-****-5678", "full-width digits");
eq(m("０９０－１２３４－５６７８", "phone"), "090-****-5678", "full-width digits and dashes");

// ---------------------------------------------------------------- emails
eq(m("hong@example.com", "email"), "ho**@example.com", "email 4");
eq(m("abcdefgh@gmail.com", "email"), "abc*****@gmail.com", "email long");
eq(m("ab@naver.com", "email"), "a*@naver.com", "email 2");
eq(m("a@x.jp", "email"), "*@x.jp", "email 1");
eq(m("김철수 <kim.cs@company.co.kr>", "email"), "김철수 <ki****@company.co.kr>", "email inside text");
eq(m("not an email", "email"), "no* ** *****", "fallback keeps 2");

// ---------------------------------------------------------------- id numbers
eq(m("900101-1234567", "id"), "900101-1******", "rrn");
eq(m("9001011234567", "id"), "9001011******", "rrn no hyphen");
eq(m("123-45-6789", "id"), "***-**-6789", "ssn");
eq(m("1234 5678 9012", "id"), "**** **** 9012", "my number");
eq(m("AB12", "id"), "****", "short id hidden");

// ---------------------------------------------------------------- cards / accounts
eq(m("1234-5678-9012-3456", "card"), "****-****-****-3456", "card");
eq(m("110-123-456789", "card"), "***-***-**6789", "account");
eq(m(12345678901234, "card"), "**********1234", "number cell");

// ---------------------------------------------------------------- addresses
eq(m("서울특별시 강남구 테헤란로 152 10층", "address"), "서울특별시 강남구 **** *** ***", "kr address");
eq(m("경기도 수원시 영통구 매탄동 123-4", "address"), "경기도 수원시 영통구 *** *****", "kr city with ward");
eq(m("(06236) 서울 강남구 테헤란로 152", "address"), "(06236) 서울 강남구 **** ***", "kr postal");
eq(m("東京都千代田区丸の内1-9-1", "address"), "東京都千代田区********", "jp address");
eq(m("〒530-0001 大阪府大阪市北区梅田3-1-1", "address"), "〒530-0001 大阪府大阪市北区*******", "jp ward");
eq(m("北海道札幌市中央区北1条西2丁目", "address"), "北海道札幌市中央区*******", "jp hokkaido");
eq(m("350 5th Ave, Suite 3000, New York, NY 10118", "address"), "*** *** ***, ***** ****, New York, NY 10118", "us address");
eq(m("1600 Amphitheatre Pkwy, Mountain View, CA 94043", "address"), "**** ************ ****, Mountain View, CA 94043", "us 3 parts");
eq(m("350 5th Ave, New York NY 10118", "address"), "*** *** ***, New York NY 10118", "us 2 parts");
eq(m("1600 Amphitheatre Pkwy Mountain View CA 94043", "address"), "**** ************ **** ******** **** CA 94043", "us no commas");
eq(m("221B Baker Street London", "address"), "**** ***** ****** ******", "latin unknown");
eq(m("서울", "address"), "서*", "one word: half hidden");

// ---------------------------------------------------------------- birth dates
eq(m("1990-01-15", "birth"), "1990-**-**", "birth iso");
eq(m("19900115", "birth"), "1990****", "birth 8");
eq(m("900115", "birth"), "90****", "birth 6");
eq(m("1990年1月15日", "birth"), "1990年*月**日", "birth jp");
eq(m(new Date(Date.UTC(1990, 0, 15)), "birth"), "1990-**-**", "birth Date");
eq(m(32888, "birth", { dateNumber: true }), "1990-**-**", "birth excel serial with date format");

// ---------------------------------------------------------------- all / custom / none
eq(m("서울시 메모 abc", "all"), "*** ** ***", "all");
eq(m("abc@x.com", "all"), "***@*.***", "all keeps separators");
eq(m("ABCDEFG", "custom", { first: 2, last: 1 }), "AB****G", "custom");
eq(m("AB", "custom", { first: 2, last: 2 }), "A*", "custom never shows everything");
eq(m("A B C D", "custom", { first: 1, last: 1 }), "A * * D", "custom keeps spaces");
eq(m("홍길동", "none"), "홍길동", "none");
eq(m(12345, "none"), 12345, "none keeps type");

// ---------------------------------------------------------------- big input
{
  const big = "가".repeat(20000);
  const t0 = Date.now();
  const out = m(big, "custom", { first: 1, last: 1 });
  ok(out.length === 20000 && out.startsWith("가*") && out.endsWith("*가"), "big custom");
  ok(Date.now() - t0 < 1000, "big custom fast");
}

// ---------------------------------------------------------------- guessing
eq(M.guessRule("이름", []), "name", "hdr 이름");
eq(M.guessRule("성명", []), "name", "hdr 성명");
eq(M.guessRule("고객명", []), "name", "hdr 고객명");
eq(M.guessRule("상품명", ["노트북"]), "none", "hdr 상품명");
eq(M.guessRule("회사명", []), "none", "hdr 회사명");
eq(M.guessRule("연락처", []), "phone", "hdr 연락처");
eq(M.guessRule("휴대폰 번호", []), "phone", "hdr 휴대폰");
eq(M.guessRule("이메일 주소", []), "email", "hdr 이메일 주소");
eq(M.guessRule("주소", []), "address", "hdr 주소");
eq(M.guessRule("주민등록번호", []), "id", "hdr 주민");
eq(M.guessRule("계좌번호", []), "card", "hdr 계좌");
eq(M.guessRule("생년월일", []), "birth", "hdr 생년월일");
eq(M.guessRule("Name", []), "name", "hdr Name");
eq(M.guessRule("Email Address", []), "email", "hdr Email Address");
eq(M.guessRule("Phone", []), "phone", "hdr Phone");
eq(M.guessRule("Date of Birth", []), "birth", "hdr DOB");
eq(M.guessRule("SSN", []), "id", "hdr SSN");
eq(M.guessRule("Product Name", []), "none", "hdr Product Name");
eq(M.guessRule("氏名", []), "name", "hdr 氏名");
eq(M.guessRule("電話番号", []), "phone", "hdr 電話");
eq(M.guessRule("メールアドレス", []), "email", "hdr メール");
eq(M.guessRule("住所", []), "address", "hdr 住所");
eq(M.guessRule("マイナンバー", []), "id", "hdr マイナンバー");
eq(M.guessRule("금액", [1000, 2000]), "none", "hdr 금액");
eq(M.guessRule("", ["a@b.com", "c@d.co.kr", "x@y.jp"]), "email", "content email");
eq(M.guessRule("", ["010-1111-2222", "010-3333-4444"]), "phone", "content phone");
eq(M.guessRule("", ["900101-1234567", "850505-2345678"]), "id", "content rrn");
eq(M.guessRule("", ["홍길동", "김철수", "이영희"]), "name", "content kr names");
eq(M.guessRule("", ["서울특별시 강남구 테헤란로 1", "부산 해운대구 우동 1"]), "address", "content address");
eq(M.guessRule("", ["사과", "배", "포도"]), "none", "content none");

// ---------------------------------------------------------------- paste
{
  const rows = M.parsePaste("이름\t전화번호\t메모\n홍길동\t010-1234-5678\t\"따옴표\"\n김철수\t01098765432\t\n");
  eq(rows.length, 3, "paste rows");
  eq(M.guessHeaderRow(rows), 1, "paste header guessed");
  const info = M.columnInfo(rows, 1);
  eq(info.map((c) => c.rule), ["name", "phone", "none"], "paste rules");
  const res = M.maskGrid(rows, 1, { 1: "name", 2: "phone" }, { ch: "*" });
  eq(res.grid[1], ["홍*동", "010-****-5678", "따옴표"], "paste row 1");
  eq(res.grid[2][1], "010****5432", "paste row 2");
  eq(res.counts, { rows: 2, cols: 2, cells: 4 }, "paste counts");
  eq(res.grid[0], ["이름", "전화번호", "메모"], "header not masked");
  const noHead = M.parsePaste("홍길동\n김철수\n이영희");
  eq(M.guessHeaderRow(noHead), 0, "names only -> no header");
  eq(M.parsePaste("   \n"), [], "empty paste");
}

// ---------------------------------------------------------------- xlsx round trip
{
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("고객");
  ws.addRow(["이름", "휴대폰", "이메일", "금액", "생년월일"]);
  ws.addRow(["홍길동", "010-1234-5678", "hong@example.com", 1000, new Date(Date.UTC(1990, 0, 15))]);
  ws.addRow(["김철수", 1098765432, "kim@test.co.kr", 2000, new Date(Date.UTC(1985, 5, 1))]);
  ws.getCell("D4").value = { formula: "SUM(D2:D3)", result: 3000 };
  ws.getCell("A2").font = { bold: true, color: { argb: "FFFF0000" } };
  wb.addWorksheet("다른시트").addRow(["홍길동", "그대로"]);
  const buf = await wb.xlsx.writeBuffer();

  const o = await M.openFile(ExcelJS, "고객.xlsx", buf);
  const grid = M.sheetGrid(o.wb.worksheets[0]);
  eq(M.guessHeaderRow(grid), 1, "xlsx header");
  const info = M.columnInfo(grid, 1);
  eq(info.map((c) => c.rule), ["name", "phone", "email", "none", "birth"], "xlsx rules");
  const rules = {};
  info.forEach((c) => { if (c.rule !== "none") rules[c.col] = c.rule; });
  const counts = M.maskWorksheet(o.wb.worksheets[0], 1, rules, { ch: "*" });
  eq(counts, { rows: 3, cols: 4, cells: 8 }, "xlsx counts");
  const out = await o.wb.xlsx.writeBuffer();
  const wb2 = new ExcelJS.Workbook(); await wb2.xlsx.load(out);
  const s = wb2.getWorksheet("고객");
  eq([s.getCell("A2").value, s.getCell("B2").value, s.getCell("C2").value, s.getCell("D2").value, s.getCell("E2").value],
    ["홍*동", "010-****-5678", "ho**@example.com", 1000, "1990-**-**"], "xlsx row 2");
  eq(s.getCell("B3").value, "010****5432", "xlsx numeric phone");
  eq(s.getCell("D4").formula, "SUM(D2:D3)", "formula in other column kept");
  ok(s.getCell("A2").font && s.getCell("A2").font.bold === true, "font kept");
  eq(wb2.getWorksheet("다른시트").getCell("A1").value, "홍길동", "other sheet untouched");
  eq(s.getCell("A1").value, "이름", "header kept");
}

// ---------------------------------------------------------------- formulas that copy a masked value
{
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("s");
  ws.addRow(["이름", "인사말", "합계"]);
  ws.addRow(["홍길동", { formula: 'A2&" 님"', result: "홍길동 님" }, { formula: "1+1", result: 2 }]);
  wb.addWorksheet("t").addRow([{ formula: "s!A2", result: "홍길동" }]);
  const buf = await wb.xlsx.writeBuffer();
  const o = await M.openFile(ExcelJS, "f.xlsx", buf);
  const originals = [];
  M.maskWorksheet(o.wb.worksheets[0], 1, { 1: "name" }, { ch: "*", originals });
  eq(originals, ["홍길동"], "originals collected");
  eq(M.scrubFormulaResults(o.wb, originals), 2, "two cached results dropped");
  const out = await o.wb.xlsx.writeBuffer();
  const wb2 = new ExcelJS.Workbook(); await wb2.xlsx.load(out);
  const s = wb2.getWorksheet("s");
  eq(s.getCell("B2").formula, 'A2&" 님"', "formula kept");
  ok(s.getCell("B2").result === undefined, "cached result removed");
  eq(s.getCell("C2").result, 2, "unrelated result kept");
  ok(wb2.getWorksheet("t").getCell("A1").result === undefined, "cross-sheet cached result removed");
  ok(o.wb.calcProperties.fullCalcOnLoad === true, "full calc on load set");
  fs.writeFileSync(path.join(process.env.TMPDIR || "/tmp", "tn-mask-scrub.xlsx"), Buffer.from(out));
}

// ---------------------------------------------------------------- csv (cp949, shift_jis, utf-8 bom)
{
  const iconvKo = new TextEncoder(); // utf-8 only in node; build cp949 bytes by hand via known mapping is heavy, so use a decoded sample
  const csvUtf8 = "\uFEFF이름,전화\r\n홍길동,010-1234-5678\r\n";
  const o = await M.openFile(ExcelJS, "list.csv", iconvKo.encode(csvUtf8).buffer);
  eq(o.encoding, "UTF-8 (BOM)", "csv encoding bom");
  const ws = o.wb.worksheets[0];
  M.maskWorksheet(ws, 1, { 1: "name", 2: "phone" }, { ch: "*" });
  const out = M.sheetToCsv(ws);
  eq(out, "\uFEFF이름,전화\r\n홍*동,010-****-5678\r\n", "csv out");
  // CP949 bytes for "이름,전화\n홍길동,010\n"
  const cp949 = new Uint8Array([0xC0, 0xCC, 0xB8, 0xA7, 0x2C, 0xC0, 0xFC, 0xC8, 0xAD, 0x0A, 0xC8, 0xAB, 0xB1, 0xE6, 0xB5, 0xBF, 0x2C, 0x30, 0x31, 0x30, 0x0A]);
  const d = M._decodeBytes(cp949);
  eq([d.enc, d.text.split("\n")[1]], ["CP949", "홍길동,010"], "cp949 decode");
  // Shift_JIS bytes for "氏名\n山田\n"
  const sj = new Uint8Array([0x8E, 0x81, 0x96, 0xBC, 0x0A, 0x8E, 0x52, 0x93, 0x63, 0x0A]);
  const j = M._decodeBytes(sj);
  eq([j.enc, j.text], ["Shift_JIS", "氏名\n山田\n"], "shift_jis decode");
  const empty = await M.openFile(ExcelJS, "empty.csv", new Uint8Array([]).buffer);
  let threw = false;
  try { M.maskWorksheet(empty.wb.worksheets[0], 1, { 1: "name" }, {}); } catch (e) { threw = e.message === "NO_ROWS"; }
  ok(threw, "empty csv -> NO_ROWS");
}

// ---------------------------------------------------------------- large sheet
{
  const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("big");
  ws.addRow(["이름", "전화"]);
  for (let i = 0; i < 20000; i++) ws.addRow(["홍길동" + (i % 10), "010-" + String(1000 + (i % 9000)) + "-5678"]);
  const t0 = Date.now();
  const c = M.maskWorksheet(ws, 1, { 1: "name", 2: "phone" }, { ch: "*" });
  eq(c.cells, 40000, "big sheet cells");
  eq(ws.getCell("B20001").value.slice(0, 9), "010-****-", "big sheet last row");
  ok(Date.now() - t0 < 5000, "big sheet under 5s (" + (Date.now() - t0) + "ms)");
}

// all three languages have the same keys
{
  const keys = (o) => Object.keys(o).sort().join(",");
  eq(keys(M._T.en), keys(M._T.ko), "en keys");
  eq(keys(M._T.ja), keys(M._T.ko), "ja keys");
  M.RULES.forEach((r) => ok(M._T.ko.r[r] && M._T.en.r[r] && M._T.ja.r[r], "rule label " + r));
}

console.log(`logic test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
