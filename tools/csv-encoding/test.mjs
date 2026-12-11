// Logic tests for ToolNest CSV Encoding Converter. Run: node tools/csv-encoding/test.mjs
// The tests run inside headless Chromium (Playwright), because the result depends on the browser's
// TextDecoder (Node's built-in "euc-kr" decoder lacks the CP949 extended Hangul that Chrome has).
// Sample files come from make_testdata.py. Python's cp949 / cp932 / euc_jp / cp1252 codecs are used as
// an independent reference.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const dir = path.dirname(fileURLToPath(import.meta.url));

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }
const td = (f) => [...fs.readFileSync(path.join(dir, "testdata", f))];
const hex = (arr) => Buffer.from(arr).toString("hex");
function py(text, codec) {
  return [...execFileSync("python3", ["-I", "-c", `import sys;sys.stdout.buffer.write(sys.stdin.buffer.read().decode("utf-8").encode("${codec}"))`], { input: text })];
}
function perCharPy(chars, codec) {
  const code = `import sys\nfor c in sys.stdin.buffer.read().decode("utf-8"):\n  try: sys.stdout.write(c.encode("${codec}").hex()+" ")\n  except UnicodeEncodeError: sys.stdout.write("- ")`;
  return execFileSync("python3", ["-I", "-c", code], { input: chars }).toString().trim().split(" ");
}

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent("<!doctype html><meta charset=utf-8><body></body>");
await page.addScriptTag({ content: fs.readFileSync(path.join(dir, "csv-encoding.js"), "utf8") });
// helpers inside the page: arrays in, arrays out
const detect = (bytes) => page.evaluate((b) => ToolNestCsvEncoding.detect(new Uint8Array(b)), bytes);
const decode = (bytes, enc) => page.evaluate(([b, e]) => ToolNestCsvEncoding.decode(new Uint8Array(b), e), [bytes, enc]);
const encode = (text, target, opts) => page.evaluate(([t, g, o]) => {
  const r = ToolNestCsvEncoding.encode(t, g, o); return { bytes: [...r.bytes], unmappable: r.unmappable, list: r.list, similar: r.similar };
}, [text, target, opts || {}]);
const decodeWith = (bytes, label) => page.evaluate(([b, l]) => new TextDecoder(l).decode(new Uint8Array(b)), [bytes, label]);

const KO = "이름,부서,금액,메모\r\n홍길동,영업팀,\"1,200,000\",연말정산 서류\r\n김똠햏,총무팀,35000,\"쉼표, 따옴표\"\"\"\r\n";
const JA = "氏名,フリガナ,住所,備考\r\n山田太郎,ﾔﾏﾀﾞﾀﾛｳ,東京都港区～1-2-3,①㈱テスト\r\n佐藤花子,サトウハナコ,大阪府,髙橋﨑\r\n";
const EN = "name,city,note\r\nJosé Álvarez,São Paulo,café “déjà vu” – 5€\r\nZoë Müller,Köln,naïve\r\n";

// 1. detection of the sample files
const cases = [
  ["ko_cp949.csv", "cp949", KO], ["ko_utf8.csv", "utf-8", KO], ["ko_utf8bom.csv", "utf-8", KO],
  ["ko_utf16le_bom.txt", "utf-16le", KO.replace(/,/g, "\t")], ["ko_utf16le_nobom.txt", "utf-16le", KO.replace(/,/g, "\t")],
  ["ja_sjis.csv", "shift_jis", JA], ["ja_utf8.csv", "utf-8", JA], ["ja_eucjp.csv", "euc-jp", null],
  ["en_cp1252.csv", "windows-1252", EN], ["ascii.csv", "utf-8", "id,name\r\n1,abc\r\n"], ["empty.csv", "utf-8", ""],
  ["short_ko_cp949.csv", "cp949", "가격\n"], ["short_ja_sjis.csv", "shift_jis", "テスト\n"],
];
for (const [f, enc, text] of cases) {
  const b = td(f), d = await detect(b);
  eq(d.enc, enc, `detect ${f}`);
  if (text !== null) {
    const r = await decode(b, d.enc);
    eq(r.text, text, `decode ${f}`);
    eq(r.bad, 0, `no bad bytes ${f}`);
  }
}
eq((await detect(td("ko_utf8bom.csv"))).bom, true, "BOM flagged");
eq((await detect(td("ascii.csv"))).ascii, true, "ascii flagged");
ok((await decode(td("ja_eucjp.csv"), "euc-jp")).text.includes("山田太郎"), "EUC-JP decode");
ok(!(await decode(td("ko_cp949.csv"), "shift_jis")).text.includes("홍길동"), "wrong encoding gives garbage");

// 2. detection of many short real-world strings
const koLines = ["서울특별시 강남구 테헤란로 123", "주식회사 툴네스트", "출금,입금,잔액", "김철수 대리", "2026년 12월 거래내역",
  "가", "엑셀", "박지민,010-1234-5678", "상품명,옵션,수량,결제금액", "배송 메모: 문 앞에 놓아 주세요", "연말정산 간소화 자료",
  "학년,반,번호,이름", "황보 은비", "똠방각하", "삼성전자 주가", "국민은행,신한은행,우리은행,하나은행"];
const jaLines = ["東京都千代田区丸の内", "株式会社ツールネスト", "ありがとうございます", "ｶﾌﾞｼｷｶﾞｲｼｬ", "ﾔﾏﾀﾞ ﾀﾛｳ", "ｻﾄｳ ﾊﾅｺ,ﾐﾂﾋﾞｼﾕｰｴﾌｼﾞｪｲ",
  "売上,数量,単価", "年末調整", "テ", "振込先,口座番号,金額", "髙橋様", "①②③", "大阪府大阪市北区梅田", "商品コード,商品名,在庫数"];
const latin = ["Café,Crème brûlée", "Straße,München", "Español,niño,año", "naïve résumé", "“Quoted” – dash", "Ångström,Øre", "São João"];
for (const s of koLines) {
  eq((await detect(py(s + "\n", "cp949"))).enc, "cp949", `cp949 detect ${s}`);
  eq((await detect(py(s + "\n", "utf-8"))).enc, "utf-8", `utf8 detect ${s}`);
}
for (const s of jaLines) eq((await detect(py(s + "\n", "cp932"))).enc, "shift_jis", `sjis detect ${s}`);
for (const s of ["東京都千代田区丸の内", "ありがとうございます", "年末調整のお知らせ", "株式会社ツールネスト,売上"]) eq((await detect(py(s + "\n", "euc_jp"))).enc, "euc-jp", `eucjp detect ${s}`);
for (const s of latin) eq((await detect(py(s + "\n", "cp1252"))).enc, "windows-1252", `cp1252 detect ${s}`);

// 3. encoder tables against Python (CP949 must match exactly; for Shift_JIS the NEC/IBM duplicate
//    characters may pick another byte pair than Python, as long as Chrome decodes it back to the same char)
for (const [target, codec, label] of [["cp949", "cp949", "euc-kr"], ["sjis", "cp932", "shift_jis"]]) {
  const entries = await page.evaluate((t) => [...ToolNestCsvEncoding._table(t).entries()].filter(([c]) => c.charCodeAt(0) >= 0x80), target);
  const chars = entries.map((e) => e[0]).join("");
  const ref = perCharPy(chars, codec);
  let diff = [], dupes = 0, onlyOurs = 0;
  entries.forEach(([c, b], i) => {
    const mine = hex(b);
    if (ref[i] === "-") onlyOurs++;
    else if (ref[i] !== mine) { if (target === "sjis") dupes++; else diff.push(`${c} ours ${mine} py ${ref[i]}`); }
  });
  eq(diff, [], `${target}: table matches Python ${codec}`);
  const back = await decodeWith((await encode(chars, target)).bytes, label);
  ok(back === chars, `${target}: every table char round-trips in Chrome`);
  console.log(`${target}: ${entries.length} non-ASCII chars, ${onlyOurs} not in Python ${codec}, ${dupes} NEC/IBM duplicates on another byte pair`);
}
let allHangul = ""; for (let c = 0xAC00; c <= 0xD7A3; c++) allHangul += String.fromCharCode(c);
eq((await encode(allHangul, "cp949")).unmappable, 0, "all 11,172 hangul syllables in CP949");
eq(hex((await encode(allHangul, "cp949")).bytes), hex(py(allHangul, "cp949")), "all hangul bytes equal Python cp949");
eq(hex((await encode(KO, "cp949")).bytes), hex(td("ko_cp949.csv")), "KO -> cp949 equals Python");
eq(await decodeWith((await encode(JA, "sjis")).bytes, "shift_jis"), JA, "JA -> sjis round trip");
const jaNoDup = "氏名,フリガナ\r\n山田太郎,ﾔﾏﾀﾞﾀﾛｳ,東京都港区～1-2-3,①㈱テスト ≒∵\r\n";
eq(hex((await encode(jaNoDup, "sjis")).bytes), hex(py(jaNoDup, "cp932")), "JA (no IBM ext) -> sjis equals Python");

// 4. UTF-8 output and full pipelines
eq(hex((await encode(KO, "utf8")).bytes), hex(td("ko_utf8.csv")), "utf8 no bom");
eq(hex((await encode(KO, "utf8bom")).bytes), hex(td("ko_utf8bom.csv")), "utf8 with bom");
eq(hex((await encode("", "utf8bom")).bytes), "efbbbf", "empty -> bom only");
eq((await encode("", "cp949")).bytes.length, 0, "empty cp949");
{
  const b = td("ko_cp949.csv"), d = await detect(b);
  eq(hex((await encode((await decode(b, d.enc)).text, "utf8bom")).bytes), hex(td("ko_utf8bom.csv")), "cp949 file -> utf8 bom file");
  const b2 = td("ja_utf8.csv");
  eq(await decodeWith((await encode((await decode(b2, (await detect(b2)).enc)).text, "sjis")).bytes, "shift_jis"), JA, "utf8 ja file -> sjis");
  const b3 = td("ko_utf8bom.csv");
  eq(hex((await encode((await decode(b3, "utf-8")).text, "utf8")).bytes), hex(td("ko_utf8.csv")), "BOM removed when writing utf8");
  const b4 = td("ja_sjis.csv");
  eq(hex((await encode((await decode(b4, "shift_jis")).text, "utf8")).bytes), hex(td("ja_utf8.csv")), "sjis file -> utf8");
  const b5 = td("en_cp1252.csv");
  eq(hex((await encode((await decode(b5, "windows-1252")).text, "utf8")).bytes), hex(py(EN, "utf-8")), "cp1252 file -> utf8");
  const b6 = td("ko_utf16le_bom.txt");
  eq((await decode(b6, "utf-16le")).text.startsWith("이름\t"), true, "utf16 BOM stripped");
}

// 5. unmappable characters and look-alikes
{
  const text = (await decode(td("emoji_utf8.csv"), "utf-8")).text;
  const r = await encode(text, "cp949");
  eq(r.unmappable, 2, "two emoji unmappable");
  eq(r.list.map((x) => [x.ch, x.line, x.count]), [["🎂", 2, 1], ["👍", 3, 1]], "emoji list with lines");
  ok((await decodeWith(r.bytes, "euc-kr")).includes("생일 ? 축하"), "emoji -> ?");
  const j = await encode("한국어 ハングル 中文 😀", "sjis");
  eq(j.unmappable, 4, "hangul (3) + emoji unmappable in sjis");
  const k = await encode("〜 − ¥", "sjis");
  eq(k.unmappable, 0, "look-alikes found");
  ok(k.similar >= 2, "look-alikes counted");
  eq(await decodeWith(k.bytes, "shift_jis"), "～ － ￥", "look-alikes decoded");
  eq((await encode("a\uD83Db", "cp949")).unmappable, 1, "lone surrogate is one bad char");
  const many = await encode("😀".repeat(5) + "\n" + "🎉", "cp949");
  eq(many.list.map((x) => x.count), [5, 1], "counts per char");
}

// 6. line endings
eq(await decodeWith((await encode("a\nb\r\nc\rd", "utf8", { eol: "crlf" })).bytes, "utf-8"), "a\r\nb\r\nc\r\nd", "to CRLF");
eq(await decodeWith((await encode("a\nb\r\nc\rd", "utf8", { eol: "lf" })).bytes, "utf-8"), "a\nb\nc\nd", "to LF");
eq(await decodeWith((await encode("a\nb\r\n", "utf8", { eol: "keep" })).bytes, "utf-8"), "a\nb\r\n", "keep");
eq((await encode("가\n나\n🎂", "cp949", { eol: "crlf" })).list[0].line, 3, "line number with CRLF");

// 7. file names
eq(await page.evaluate(() => [ToolNestCsvEncoding.outName("주소록.csv", "utf8bom"), ToolNestCsvEncoding.outName("data.v2.TSV", "sjis"), ToolNestCsvEncoding.outName("noext", "cp949")]),
  ["주소록_utf8-bom.csv", "data.v2_sjis.TSV", "noext_cp949.csv"], "output names");

// 8. big file (about 12 MB), timed inside the browser
{
  const r = await page.evaluate(() => {
    const C = ToolNestCsvEncoding, row = "홍길동,서울특별시 강남구,010-1234-5678,메모 똠햏,12345\r\n", big = row.repeat(200000);
    let t0 = performance.now(); const cp = C.encode(big, "cp949"); const tEnc = performance.now() - t0;
    t0 = performance.now(); const d = C.detect(cp.bytes); const dec = C.decode(cp.bytes, d.enc); const tDec = performance.now() - t0;
    t0 = performance.now(); const u = C.encode(dec.text, "utf8bom"); const tU = performance.now() - t0;
    return { enc: d.enc, same: dec.text === big, mb: u.bytes.length / 1048576, tEnc, tDec, tU };
  });
  eq(r.enc, "cp949", "big file detected");
  ok(r.same, "big file round trip");
  ok(r.tEnc < 8000 && r.tDec < 8000, "big file speed");
  console.log(`big file: ${r.mb.toFixed(1)} MB, cp949 encode ${r.tEnc | 0} ms, detect+decode ${r.tDec | 0} ms, utf8 encode ${r.tU | 0} ms`);
}

// 9. i18n keys
const missing = await page.evaluate(() => {
  const T = ToolNestCsvEncoding._T, keys = Object.keys(T.ko), out = [];
  ["en", "ja"].forEach((l) => { keys.forEach((k) => { if (!(k in T[l])) out.push(l + ":" + k); }); Object.keys(T[l]).forEach((k) => { if (!(k in T.ko)) out.push("ko:" + k); }); });
  return out;
});
eq(missing, [], "i18n keys");

await browser.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
