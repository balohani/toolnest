// Logic tests for ToolNest Address Split. Run: node tools/address-split/test.mjs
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
vm.runInThisContext(fs.readFileSync(path.join(dir, "address-split.js"), "utf8"));
const ExcelJS = globalThis.ExcelJS, A = globalThis.ToolNestAddressSplit;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }
function sub(obj, keys) { const o = {}; keys.forEach((k) => { o[k] = obj[k]; }); return o; }
function check(country, text, want, status, style) {
  const r = A.parseOne(text, country, style || (country === "us" ? "short" : "full"));
  eq(sub(r.f, Object.keys(want)), want, `${country}: ${text}`);
  if (status) eq(r.status, status, `${country} status: ${text}`);
}

// ---------------------------------------------------------------- Korea
check("kr", "서울특별시 강남구 테헤란로 152, 강남파이낸스센터 10층",
  { region: "서울특별시", city: "강남구", town: "", road: "테헤란로", number: "152", detail: "강남파이낸스센터 10층" }, "ok");
check("kr", "경기 수원시 영통구 매탄동 123-4", { region: "경기도", city: "수원시 영통구", town: "매탄동", number: "123-4" }, "ok");
check("kr", "(06236) 서울 강남구 테헤란로 152 (역삼동)", { postal: "06236", region: "서울특별시", road: "테헤란로", number: "152", detail: "(역삼동)" }, "ok");
check("kr", "수원시 팔달구 효원로 241", { region: "경기도", city: "수원시 팔달구", road: "효원로", number: "241" }, "inf");
check("kr", "부산진구 중앙대로 644", { region: "부산광역시", city: "부산진구" }, "inf");
check("kr", "중구 세종대로 110", { region: "", city: "중구", road: "세종대로" }, "part");
check("kr", "세종특별자치시 한누리대로 2130", { region: "세종특별자치시", city: "", road: "한누리대로", number: "2130" }, "ok");
check("kr", "전라북도 전주시 완산구 효자동1가 123", { region: "전북특별자치도", city: "전주시 완산구", town: "효자동1가" }, "ok");
check("kr", "충남 홍성군 홍북읍 신경리 1004", { region: "충청남도", city: "홍성군", town: "홍북읍 신경리", number: "1004" }, "ok");
check("kr", "서울시강남구 역삼동 737", { region: "서울특별시", city: "강남구", town: "역삼동", number: "737" }, "ok");
check("kr", "강원도 고성군 토성면 봉포리 1", { region: "강원특별자치도", city: "고성군" }, "ok");
check("kr", "고성군 토성면 봉포리 1", { region: "", city: "고성군" }, "part"); // 고성군 exists in 강원 and 경남
check("kr", "광주시 동구 금남로 1", { region: "광주광역시", city: "동구", road: "금남로" }, "ok");
check("kr", "광주시 오포읍 문형리 1", { region: "경기도", city: "광주시", town: "오포읍 문형리" }, "inf");
check("kr", "서울 강남구 테헤란로152 5층", { road: "테헤란로", number: "152", detail: "5층" }, "ok");
check("kr", "경기도 화성시 동탄대로 100번길 5", { road: "동탄대로 100번길", number: "5" }, "ok");
check("kr", "충북 청주시 흥덕구 오송읍 오송생명로 187", { city: "청주시 흥덕구", town: "오송읍", road: "오송생명로", number: "187" }, "ok");
check("kr", "서울 노원구 동일로 1414 101동 1202호", { road: "동일로", number: "1414", detail: "101동 1202호" }, "ok");
check("kr", "대한민국 서울특별시 종로구 세종로 1", { region: "서울특별시", city: "종로구" }, "ok");
check("kr", "  서울   강남구\n테헤란로   152  ", { region: "서울특별시", city: "강남구", road: "테헤란로", number: "152" }, "ok");
check("kr", "주소없음 텍스트", { region: "", city: "" }, "fail");
check("kr", "서울 강남구 테헤란로 152", { region: "서울" }, "ok", "short");
check("kr", "서울시 강남구 테헤란로 152", { region: "서울시" }, "ok", "orig");
check("kr", "경상남도 창원시 마산합포구 3·15대로 1", { city: "창원시 마산합포구", road: "3·15대로", number: "1" }, "ok");

// ---------------------------------------------------------------- Japan
check("jp", "〒100-0005 東京都千代田区丸の内1-9-1 グラントウキョウノースタワー5F",
  { postal: "100-0005", region: "東京都", city: "千代田区", town: "丸の内", number: "1-9-1", building: "グラントウキョウノースタワー5F" }, "ok");
check("jp", "大阪市北区梅田3丁目1番1号", { region: "大阪府", city: "大阪市北区", town: "梅田", number: "3丁目1番1号" }, "inf");
check("jp", "東京都港区六本木6丁目10番1号 六本木ヒルズ森タワー", { town: "六本木", number: "6丁目10番1号", building: "六本木ヒルズ森タワー" }, "ok");
check("jp", "東京都港区六本木六丁目10番1号", { town: "六本木", number: "六丁目10番1号" }, "ok");
check("jp", "北海道札幌市中央区北1条西2丁目", { city: "札幌市中央区", town: "北1条西", number: "2丁目" }, "ok");
check("jp", "北海道上川郡美瑛町本町1-1-1", { city: "上川郡美瑛町", town: "本町" }, "ok");
check("jp", "北海道美瑛町本町1-1-1", { region: "北海道", city: "美瑛町" }, "ok");
check("jp", "三重県四日市市諏訪町1-5", { city: "四日市市", town: "諏訪町" }, "ok");
check("jp", "東京都東村山市本町1-2-3", { city: "東村山市" }, "ok");
check("jp", "奈良県大和郡山市北郡山町248-4", { city: "大和郡山市", town: "北郡山町" }, "ok");
check("jp", "福島県郡山市朝日1-23-7", { city: "郡山市" }, "ok");
check("jp", "群馬県佐波郡玉村町下新田201", { city: "佐波郡玉村町", town: "下新田", number: "201" }, "ok");
check("jp", "東京都千代田区一番町5-3", { town: "一番町", number: "5-3" }, "ok");
check("jp", "京都市中京区烏丸通御池上ル二条殿町538", { region: "京都府", city: "京都市中京区", town: "烏丸通御池上ル二条殿町", number: "538" }, "inf");
check("jp", "東京 渋谷区道玄坂1-2-3 渋谷マークシティ", { region: "東京都", city: "渋谷区", building: "渋谷マークシティ" }, "ok");
check("jp", "１５０－０００２　東京都　渋谷区　渋谷２－２１－１", { postal: "150-0002", region: "東京都", city: "渋谷区", town: "渋谷", number: "２－２１－１" }, "ok");
check("jp", "静岡県浜松市中央区元城町103-2", { city: "浜松市中央区" }, "ok");
check("jp", "府中市宮西町2-24", { region: "", city: "府中市" }, "part"); // 東京都 and 広島県 both have 府中市
check("jp", "岩手県岩手郡雫石町長山第10地割1-1", { city: "岩手郡雫石町", town: "長山第10地割", number: "1-1" }, "ok");
check("jp", "東京都渋谷区道玄坂1-2-3", { region: "東京" }, "ok", "short");
check("jp", "住所不明", { region: "", city: "" }, "fail");

// ---------------------------------------------------------------- US
check("us", "350 5th Ave, Suite 3000, New York, NY 10118", { street: "350 5th Ave", line2: "Suite 3000", city: "New York", region: "NY", postal: "10118" }, "ok");
check("us", "1600 Amphitheatre Pkwy Mountain View CA 94043", { street: "1600 Amphitheatre Pkwy", city: "Mountain View", region: "CA", postal: "94043" }, "ok");
check("us", "1600 Pennsylvania Ave NW, Washington, DC 20500", { street: "1600 Pennsylvania Ave NW", city: "Washington", region: "DC" }, "ok");
check("us", "123 Main St Apt 4B, Springfield, IL 62704-1234, USA", { street: "123 Main St", line2: "Apt 4B", city: "Springfield", region: "IL", postal: "62704-1234" }, "ok");
check("us", "500 S Buena Vista St, Burbank, California 91521", { city: "Burbank", region: "CA" }, "ok");
check("us", "500 S Buena Vista St, Burbank, CA 91521", { region: "California" }, "ok", "full");
check("us", "1 Infinite Loop, Cupertino, CA", { city: "Cupertino", region: "CA", postal: "" }, "ok");
check("us", "10 Elm St #12, Austin, TX 78701", { street: "10 Elm St", line2: "#12" }, "ok");
check("us", "742 Evergreen Terrace Springfield", { city: "" }, "fail");

// ---------------------------------------------------------------- detection and batches
eq(A.detectCountry(["서울 강남구", "x"]), "kr", "detect kr");
eq(A.detectCountry(["東京都港区"]), "jp", "detect jp");
eq(A.detectCountry(["1 Main St, Boston, MA 02108"]), "us", "detect us");
let res = A.splitMany([], { country: "auto" });
eq(res.counts.n, 0, "empty input");
res = A.splitMany(["", "  ", null], { country: "auto" });
eq(res.counts.n, 0, "blank input");
res = A.splitMany(["서울 강남구 테헤란로 152", "", "수원시 팔달구 효원로 241", "엉뚱한 글"], { country: "auto" });
eq([res.country, res.counts.ok, res.counts.inf, res.counts.fail, res.rows[1]], ["kr", 1, 1, 1, null], "batch counts");
ok(res.cols.indexOf("postal") < 0, "no postal column when no row has one");
eq(res.regions, { "서울특별시": 1, "경기도": 1 }, "region counts");
res = A.splitMany(["(06236) 서울 강남구 테헤란로 152"], { country: "kr", columns: ["region", "city"] });
eq(res.cols, ["region", "city", "check"], "column choice keeps check column");

// large input
const big = [];
for (let i = 0; i < 30000; i++) big.push(i % 3 === 0 ? `서울특별시 강남구 테헤란로 ${i}` : i % 3 === 1 ? `경기도 성남시 분당구 판교역로 ${i}` : `부산 해운대구 우동 ${i}`);
let t0 = Date.now();
res = A.splitMany(big, { country: "kr" });
const ms = Date.now() - t0;
eq([res.counts.n, res.counts.ok], [30000, 30000], "30,000 rows all split");
ok(ms < 5000, "30,000 rows in under 5s (took " + ms + "ms)");
const bigJ = [];
for (let i = 0; i < 10000; i++) bigJ.push(`東京都千代田区丸の内${i % 9 + 1}-1-1`);
t0 = Date.now(); res = A.splitMany(bigJ, { country: "jp" });
eq(res.counts.ok, 10000, "10,000 Japanese rows");
ok(Date.now() - t0 < 8000, "10,000 Japanese rows in under 8s (took " + (Date.now() - t0) + "ms)");

// ---------------------------------------------------------------- files
const T = A._T.ko;
async function roundTrip() {
  // xlsx: header on row 2, a title row above, a formula, and an untouched second sheet
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("고객");
  ws.addRow(["고객 명단"]);
  ws.addRow(["이름", "주소", "금액"]);
  ws.addRow(["홍길동", "서울특별시 강남구 테헤란로 152", 1000]);
  ws.addRow(["김철수", "경기 수원시 영통구 매탄동 123-4", 2000]);
  ws.addRow(["이영희", null, 3000]);
  ws.addRow(["박민수", "제주 서귀포시 중앙로 105", { formula: "C3+C4", result: 3000 }]);
  ws.getCell("A2").font = { bold: true, color: { argb: "FFFF0000" } };
  wb.addWorksheet("메모").addRow(["건드리지 않음"]);
  const buf = await wb.xlsx.writeBuffer();

  const o = await A.openFile(ExcelJS, "고객.xlsx", buf);
  const s1 = o.wb.getWorksheet("고객");
  eq(A.guessHeaderRow(s1), 2, "header row guessed");
  eq(A.guessAddressColumn(s1, 2), 2, "address column guessed from header");
  const r = A.processSheet(s1, 2, 2, { country: "auto", style: "full", lang: "ko" }, T);
  eq(r.counts.n, 3, "3 addresses processed (blank skipped)");
  const out = await o.wb.xlsx.writeBuffer();
  const wb2 = new ExcelJS.Workbook(); await wb2.xlsx.load(out);
  const w2 = wb2.getWorksheet("고객");
  const hdr = w2.getRow(2).values.slice(1);
  eq(hdr, ["이름", "주소", "금액", "시도", "시군구", "읍면동", "도로명", "번지·건물번호", "상세주소", "확인"], "headers added at the right end");
  eq(w2.getRow(3).values.slice(4, 10), ["서울특별시", "강남구", undefined, "테헤란로", "152"], "row 3 split");
  eq(w2.getRow(4).getCell(5).value, "수원시 영통구", "row 4 city");
  eq(w2.getRow(5).getCell(4).value, null, "blank address row stays blank");
  eq(w2.getCell("C6").formula, "C3+C4", "formula kept");
  eq(w2.getCell("A2").font.bold, true, "formatting kept");
  eq(w2.getCell("A1").value, "고객 명단", "title row untouched");
  eq(wb2.getWorksheet("메모").getCell("A1").value, "건드리지 않음", "other sheet kept");

  // CSV in CP949 without header
  const iconvText = "서울 강남구 테헤란로 152,1\r\n부산 해운대구 우동 1408,2\r\n";
  const cp949 = await cp949Bytes(iconvText);
  const c = await A.openFile(ExcelJS, "list.csv", cp949);
  eq(c.encoding, "CP949", "CP949 CSV detected");
  const cs = c.wb.worksheets[0];
  eq(A.guessHeaderRow(cs), 0, "no header row when the first row is an address");
  const rc = A.processSheet(cs, 0, 1, { country: "auto", lang: "ko" }, T);
  eq(rc.counts.ok, 2, "CSV rows split");
  const csv = A.sheetToCsv(cs, rc.lastCol);
  ok(csv.charCodeAt(0) === 0xFEFF, "CSV output has BOM");
  ok(csv.indexOf("\r\n부산 해운대구 우동 1408,2,부산광역시,해운대구,우동,,1408,,\r\n") > 0, "CSV row content: " + csv);

  // Shift_JIS CSV with Japanese header
  const sj = await sjisBytes("氏名,住所\r\n山田,〒100-0005 東京都千代田区丸の内1-9-1\r\n");
  const j = await A.openFile(ExcelJS, "jp.csv", sj);
  eq(j.encoding, "Shift_JIS", "Shift_JIS CSV detected");
  const js = j.wb.worksheets[0];
  eq(A.guessHeaderRow(js), 1, "Japanese header row");
  eq(A.guessAddressColumn(js, 1), 2, "住所 column");
  const rj = A.processSheet(js, 1, 2, { country: "auto", lang: "ja" }, A._T.ja);
  eq(rj.country, "jp", "Japanese detected");
  eq(js.getRow(1).values.slice(3), ["郵便番号", "都道府県", "市区町村", "町域", "番地", "建物名", "確認"], "Japanese headers incl. postal");
  eq(js.getRow(2).values.slice(3, 8), ["100-0005", "東京都", "千代田区", "丸の内", "1-9-1"], "Japanese row");
}
import { execFileSync } from "node:child_process";
function enc(text, codec) {
  return new Uint8Array(execFileSync("python3", ["-I", "-c", `import sys;sys.stdout.buffer.write(sys.stdin.buffer.read().decode("utf-8").encode("${codec}"))`], { input: text })).buffer;
}
async function cp949Bytes(t) { return enc(t, "cp949"); }
async function sjisBytes(t) { return enc(t, "cp932"); }

await roundTrip();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
