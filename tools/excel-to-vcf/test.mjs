// Logic tests for ToolNest Excel to VCF. Run: node tools/excel-to-vcf/test.mjs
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
vm.runInThisContext(fs.readFileSync(path.join(dir, "excel-to-vcf.js"), "utf8"));
const ExcelJS = globalThis.ExcelJS, V = globalThis.ToolNestExcelToVcf;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }
const cards = (vcf) => vcf.split("END:VCARD\r\n").filter(Boolean).map((c) => c.split("\r\n").filter(Boolean));
const prop = (card, name) => card.filter((l) => l.startsWith(name + ":") || l.startsWith(name + ";"));
function run(grid, extra = {}) {
  const headerRow = extra.headerRow ?? V.guessHeaderRow(grid);
  const mapping = extra.mapping ?? V.guessMapping(grid, headerRow);
  return { headerRow, mapping, res: V.convert(grid, { headerRow, mapping, restoreZero: extra.restoreZero ?? true, prefix: extra.prefix ?? "" }) };
}

// 1. Korean list with a title row, numbers that lost their leading 0, multi phones
{
  const grid = [
    ["2026 동창회 연락처", "", "", "", ""],
    ["번호", "이름", "휴대폰", "이메일", "직장"],
    ["1", "홍길동", "1012345678", "hong@example.com", "툴네스트"],
    ["2", "김 영희", "010-2222-3333 / 02-123-4567", "", ""],
    ["3", "", "", "", ""],
    ["4", "이철수", "01099998888", "lee@a.com, lee@b.com", ""],
  ];
  const { headerRow, mapping, res } = run(grid);
  eq(headerRow, 2, "KR header row guessed below the title row");
  eq(mapping, ["ignore", "name", "mobile", "email", "org"], "KR mapping");
  eq(res.contacts.length, 3, "KR 3 contacts");
  eq(res.skipped, 1, "KR blank-name row skipped (only a sequence number)");
  eq(res.zeroFixed, 1, "KR one leading zero restored");
  const c = cards(res.vcf);
  eq(c[0].slice(0, 4), ["BEGIN:VCARD", "VERSION:3.0", "N:;홍길동;;;", "FN:홍길동"], "KR card 1 header");
  eq(prop(c[0], "TEL"), ["TEL;TYPE=CELL:01012345678"], "KR restored mobile");
  eq(prop(c[0], "ORG"), ["ORG:툴네스트"], "KR org");
  eq(prop(c[1], "N"), ["N:김;영희;;;"], "KR spaced name split family-first");
  eq(prop(c[1], "FN"), ["FN:김 영희"], "KR FN kept as typed");
  eq(prop(c[1], "TEL"), ["TEL;TYPE=CELL:010-2222-3333", "TEL;TYPE=CELL:02-123-4567"], "KR two numbers in one cell");
  eq(prop(c[2], "EMAIL"), ["EMAIL;TYPE=INTERNET:lee@a.com", "EMAIL;TYPE=INTERNET:lee@b.com"], "KR two emails");
  eq(V.convert([["이메일"], ["a@x.com/b@y.com"]], { headerRow: 1, mapping: ["email"] }).contacts[0].emails, ["a@x.com", "b@y.com"], "emails split on slash");
  ok(res.vcf.endsWith("END:VCARD\r\n") && !res.vcf.includes("\n\n"), "CRLF line endings");
}

// 2. Japanese: 姓/名/フリガナ, 9-digit landline, 年月日 birthday, address + zip
{
  const grid = [
    ["姓", "名", "セイ", "メイ", "携帯電話", "自宅電話", "郵便番号", "住所", "誕生日", "会社名", "部署", "役職"],
    ["山田", "太郎", "ヤマダ", "タロウ", "9012345678", "312345678", "100-0001", "東京都千代田区千代田1-1", "1990年1月2日", "トゥールネスト株式会社", "開発部", "課長"],
  ];
  const { mapping, res } = run(grid);
  eq(mapping, ["last", "first", "kana_last", "kana_first", "mobile", "tel_home", "zip", "address", "birthday", "org", "dept", "title"], "JP mapping");
  const c = cards(res.vcf)[0];
  eq(prop(c, "N"), ["N:山田;太郎;;;"], "JP N");
  eq(prop(c, "FN"), ["FN:山田 太郎"], "JP FN with space");
  eq(prop(c, "X-PHONETIC-LAST-NAME"), ["X-PHONETIC-LAST-NAME:ヤマダ"], "JP phonetic last");
  eq(prop(c, "X-PHONETIC-FIRST-NAME"), ["X-PHONETIC-FIRST-NAME:タロウ"], "JP phonetic first");
  eq(prop(c, "TEL"), ["TEL;TYPE=CELL:09012345678", "TEL;TYPE=HOME,VOICE:0312345678"], "JP phones with 0 restored");
  eq(prop(c, "ADR"), ["ADR;TYPE=HOME:;;東京都千代田区千代田1-1;;;100-0001;"], "JP address");
  eq(prop(c, "BDAY"), ["BDAY:1990-01-02"], "JP birthday");
  eq(prop(c, "ORG"), ["ORG:トゥールネスト株式会社;開発部"], "JP org;dept");
  eq(prop(c, "TITLE"), ["TITLE:課長"], "JP title");
}

// 3. Japanese full name + single フリガナ column
{
  const { mapping, res } = run([["氏名", "フリガナ", "携帯番号"], ["佐藤 花子", "サトウ ハナコ", "080-1111-2222"]]);
  eq(mapping, ["name", "kana", "mobile"], "JP name+kana mapping");
  const c = cards(res.vcf)[0];
  eq([prop(c, "N")[0], prop(c, "X-PHONETIC-LAST-NAME")[0], prop(c, "X-PHONETIC-FIRST-NAME")[0]],
    ["N:佐藤;花子;;;", "X-PHONETIC-LAST-NAME:サトウ", "X-PHONETIC-FIRST-NAME:ハナコ"], "JP kana split");
}

// 4. English / Google Contacts CSV headers, escaping, restoreZero off keeps US numbers
{
  const csv = 'First Name,Last Name,Phone 1 - Label,Phone 1 - Value,E-mail 1 - Value,Organization Name,Organization Title,Notes\r\n' +
    'Jane,Doe,Mobile,4155550100,jane@example.com,"Acme, Inc.",CTO,"line1\nline2; with \\ backslash"\r\n';
  const grid = V.gridFromText(csv, "contacts.csv");
  const { mapping, res } = run(grid, { restoreZero: false });
  eq(mapping, ["first", "last", "ignore", "tel", "email", "org", "title", "note"], "EN Google CSV mapping");
  const c = cards(res.vcf)[0];
  eq(prop(c, "N"), ["N:Doe;Jane;;;"], "EN N");
  eq(prop(c, "FN"), ["FN:Jane Doe"], "EN FN first-last");
  eq(prop(c, "TEL"), ["TEL;TYPE=VOICE:4155550100"], "EN phone untouched when restore is off");
  eq(prop(c, "ORG"), ["ORG:Acme\\, Inc."], "comma escaped");
  eq(prop(c, "NOTE"), ["NOTE:line1\\nline2\\; with \\\\ backslash"], "note escaped");
  const { res: r2 } = run([["Full Name", "Mobile"], ["Mary Ann Smith", "+1 212 555 0199"]], { restoreZero: true });
  eq(prop(cards(r2.vcf)[0], "N"), ["N:Smith;Mary Ann;;;"], "EN full name split last word as family");
  eq(prop(cards(r2.vcf)[0], "TEL"), ["TEL;TYPE=CELL:+1 212 555 0199"], "number with + is never changed");
}

// 4b. Full Google Contacts CSV header row
{
  const h = "First Name,Middle Name,Last Name,Phonetic First Name,Phonetic Middle Name,Phonetic Last Name,Name Prefix,Name Suffix,Nickname,File As,Organization Name,Organization Title,Organization Department,Birthday,Notes,Photo,Labels,E-mail 1 - Label,E-mail 1 - Value,Phone 1 - Label,Phone 1 - Value,Address 1 - Label,Address 1 - Formatted,Address 1 - Street,Address 1 - City,Address 1 - PO Box,Address 1 - Region,Address 1 - Postal Code,Address 1 - Country,Address 1 - Extended Address,Website 1 - Label,Website 1 - Value";
  const row = 'Taro,,Yamada,タロウ,,ヤマダ,,,,,,,,1990-01-02,,,,* Home,t@example.jp,Mobile,+81 90-1234-5678,Home,"1-1 Chiyoda, Tokyo",1-1 Chiyoda,Tokyo,,,100-0001,Japan,,,';
  const grid = V.gridFromText(h + "\n" + row, "contacts.csv");
  const { mapping, res } = run(grid);
  eq(mapping.filter((f) => f === "address").length, 1, "Google CSV: only the Formatted address column is used");
  ok(!mapping.includes("kana"), "Google CSV: phonetic middle name ignored");
  const c = cards(res.vcf)[0];
  eq(prop(c, "ADR"), ["ADR;TYPE=HOME:;;1-1 Chiyoda\\, Tokyo;;;100-0001;"], "Google CSV address");
  eq(prop(c, "TEL"), ["TEL;TYPE=CELL:+81 90-1234-5678"], "Google CSV phone as mobile");
  eq(prop(c, "X-PHONETIC-LAST-NAME"), ["X-PHONETIC-LAST-NAME:ヤマダ"], "Google CSV phonetic");
}

// 5. No header row: guessed from values
{
  const grid = [["홍길동", "010-1111-2222", "a@b.com"], ["김철수", "010-3333-4444", "c@d.com"]];
  const { headerRow, mapping, res } = run(grid);
  eq(headerRow, 0, "no header detected");
  eq(mapping, ["name", "mobile", "email"], "mapping from values");
  eq(res.contacts.length, 2, "both rows used");
}

// 6. Company-only row, prefix, phone-only row
{
  const grid = [["이름", "회사", "전화"], ["", "툴네스트 고객센터", "1588-0000"], ["", "", "02-555-1234"], ["박민수", "", ""]];
  const { res } = run(grid, { prefix: "[거래처]" });
  const c = cards(res.vcf);
  eq(prop(c[0], "FN"), ["FN:[거래처] 툴네스트 고객센터"], "company FN with prefix");
  ok(c[0].includes("X-ABShowAs:COMPANY") && prop(c[0], "N")[0] === "N:;;;;", "company card flagged");
  eq(prop(c[1], "FN"), ["FN:[거래처] 02-555-1234"], "phone-only row uses the number as name");
  eq(prop(c[2], "N"), ["N:;[거래처] 박민수;;;"], "prefix goes into N too");
  eq(prop(c[0], "TEL"), ["TEL;TYPE=VOICE:1588-0000"], "8-digit service number kept");
}

// 7. Korean 성 + 이름 columns -> 이름 becomes first name
{
  const { mapping, res } = run([["성", "이름", "핸드폰"], ["홍", "길동", "010-1234-5678"]]);
  eq(mapping, ["last", "first", "mobile"], "성/이름 mapping");
  eq(prop(cards(res.vcf)[0], "FN"), ["FN:홍길동"], "Korean FN without space");
}

// 8. Encodings: CP949 and Shift_JIS CSV
{
  const kr = fs.readFileSync(path.join(dir, "testdata/kr-cp949.csv"));
  const d1 = V._decodeBytes(new Uint8Array(kr));
  eq(d1.enc, "CP949", "CP949 detected");
  const g1 = V.gridFromText(d1.text, "kr.csv");
  const r1 = run(g1).res;
  eq(r1.contacts[0].name, "홍길동", "CP949 name decoded");
  const jp = fs.readFileSync(path.join(dir, "testdata/jp-sjis.csv"));
  const d2 = V._decodeBytes(new Uint8Array(jp));
  eq(d2.enc, "Shift_JIS", "Shift_JIS detected");
  const r2 = run(V.gridFromText(d2.text, "jp.csv")).res;
  eq(r2.contacts[0].name, "山田 太郎", "Shift_JIS name decoded");
}

// 9. Empty input and errors
{
  eq(V.gridFromText("", "x.csv"), [], "empty text -> empty grid");
  let code = null;
  try { V.convert([["메모"], ["안녕"]], { headerRow: 1, mapping: ["note"], restoreZero: true }); } catch (e) { code = e.code; }
  eq(code, "no_cols", "no usable column -> no_cols error");
  const r = V.convert([["이름"]], { headerRow: 1, mapping: ["name"] });
  eq([r.contacts.length, r.vcf], [0, ""], "header only -> no contacts");
}

// 10. Birthday formats
eq(["1990-1-2", "1990.01.02", "19900102", "1990년 1월 2일", "1990/13/01", "abc"].map(V._parseBirthday),
  ["1990-01-02", "1990-01-02", "1990-01-02", "1990-01-02", "", ""], "birthday parsing");

// 11. Real .xlsx through ExcelJS: numeric phone cell and Date birthday
{
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("주소록");
  ws.addRow(["이름", "휴대폰", "생일"]);
  ws.addRow(["홍길동", 1012345678, new Date(Date.UTC(1988, 4, 17))]);
  ws.addRow(["山田 太郎", 9012345677, null]);
  ws.addRow(["김영희", 1000000037, 3.14]);
  const buf = await wb.xlsx.writeBuffer();
  const o = await V.openFile("list.xlsx", buf);
  const res = run(o.sheets[0].grid).res;
  const c = cards(res.vcf)[0];
  eq(prop(c, "TEL"), ["TEL;TYPE=CELL:01012345678"], "xlsx numeric phone restored");
  eq(prop(c, "BDAY"), ["BDAY:1988-05-17"], "xlsx date birthday");
  const all = cards(res.vcf);
  eq(prop(all[1], "TEL"), ["TEL;TYPE=CELL:09012345677"], "xlsx 10-digit number read exactly");
  eq(prop(all[2], "TEL"), ["TEL;TYPE=CELL:01000000037"], "xlsx number that float rounding used to break");
  // every 10-digit integer must come back as itself
  let bad = 0;
  for (let i = 0; i < 20000; i++) { const n = 1000000000 + i * 449977; const g = V.gridFromSheet({ rowCount: 1, columnCount: 1, findRow: () => ({ getCell: () => ({ value: n }) }) }); if (g[0][0] !== String(n)) bad++; }
  eq(bad, 0, "20,000 ten-digit integers read exactly");
}

// 12. Large input: 20,000 rows
{
  const grid = [["이름", "휴대폰", "이메일"]];
  for (let i = 0; i < 20000; i++) grid.push(["사람" + i, "010" + String(10000000 + i), "p" + i + "@ex.com"]);
  const t0 = Date.now();
  const { res } = run(grid);
  const ms = Date.now() - t0;
  eq(res.contacts.length, 20000, "20,000 contacts");
  ok(ms < 3000, "20,000 rows in under 3 s (" + ms + " ms)");
  eq((res.vcf.match(/BEGIN:VCARD/g) || []).length, 20000, "20,000 cards in file");
}

// 13. Every language has every key
{
  const keys = Object.keys(V._T.ko);
  for (const l of ["en", "ja"]) {
    keys.forEach((k) => ok(V._T[l][k] !== undefined, `${l} has ${k}`));
    V._FIELDS.forEach((f) => ok(V._T[l].f[f], `${l} has field ${f}`));
  }
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
