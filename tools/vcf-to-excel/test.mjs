// Logic tests for ToolNest VCF to Excel. Run: node tools/vcf-to-excel/test.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const V = require("./vcf-to-excel.js");

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.log("FAIL:", msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), `${msg}\n   got: ${JSON.stringify(a)}\n  want: ${JSON.stringify(b)}`); }
const enc = (s) => new TextEncoder().encode(s);

// 1. empty and junk input
eq(V.parseVcf("", "ko"), [], "empty text gives no contacts");
eq(V.parseVcf("이름,전화\n홍길동,010\n", "ko"), [], "a CSV is not read as contacts");
eq(V.parseVcf("BEGIN:VCARD\r\nVERSION:3.0\r\nEND:VCARD\r\n", "ko"), [], "empty card is skipped");

// 2. vCard 2.1 from an old Android phone: QUOTED-PRINTABLE Korean, soft line breaks
const qp = [
  "BEGIN:VCARD", "VERSION:2.1",
  "N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=ED=99=8D;=EA=B8=B8=EB=8F=99;;;",
  "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=ED=99=8D=EA=B8=B8=EB=8F=99",
  "TEL;CELL:010-1234-5678", "TEL;HOME:0212345678",
  "NOTE;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=EB=A9=94=EB=AA=A8=",
  "=20=EC=9E=85=EB=8B=88=EB=8B=A4",
  "END:VCARD", ""].join("\r\n");
let c = V.parseVcf(qp, "ko");
eq(c.length, 1, "QP card read");
eq(c[0].name, "홍길동", "QP name decoded");
eq(c[0].note, "메모 입니다", "QP soft line break joined");
eq(c[0].phones.map((p) => p.kind), ["cell", "home"], "2.1 bare TEL types");

// 3. iPhone vCard 3.0: item labels, folded line, escapes, photo ignored
const iph = [
  "BEGIN:VCARD", "VERSION:3.0", "PRODID:-//Apple Inc.//iPhone OS 18.0//EN",
  "N:김;견본;;;", "FN:김견본", "ORG:견본전자;영업팀;", "TITLE:과장",
  "item1.TEL;type=pref:+82 10-2345-6789", "item1.X-ABLabel:_$!<Mobile>!$_",
  "item2.TEL:031-123-4567", "item2.X-ABLabel:사무실",
  "TEL;type=HOME;type=FAX:02-555-1234",
  "EMAIL;type=INTERNET;type=HOME;type=pref:kim@example.com",
  "item3.ADR;type=HOME:;;견본로 12\\, 3층;견본구;서울특별시;01234;대한민국",
  "NOTE:첫 줄\\n둘째 줄은 아주 길어서 접",
  " 혀 있습니다",
  "BDAY;value=date:1990-04-01",
  "PHOTO;ENCODING=b;TYPE=JPEG:/9j/4AAQSkZJRgABAQAAAQABAAD",
  " /2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8U",
  "END:VCARD", ""].join("\r\n");
c = V.parseVcf(iph, "ko")[0];
eq(c.name, "김견본", "iPhone FN");
eq(c.org, "견본전자 영업팀", "ORG with department");
eq(c.phones.map((p) => p.kind), ["cell", "work", "fax"], "Apple label, custom Korean label, fax");
eq(c.addr, "서울특별시 견본구 견본로 12, 3층", "Korean address order, country dropped, escaped comma");
eq(c.zip, "01234", "postal code kept with leading zero");
eq(c.note, "첫 줄\n둘째 줄은 아주 길어서 접혀 있습니다", "folded line and \\n");
eq(c.bday, "1990-04-01", "birthday");

// 4. vCard 4.0 + group-less, no FN, name from N
const v4 = "BEGIN:VCARD\nVERSION:4.0\nN:Doe;John;Q;;\nTEL;VALUE=uri;TYPE=\"cell,voice\":tel:+1-555-010-1234\nEMAIL:john@example.com\nBDAY:--0401\nEND:VCARD\n";
c = V.parseVcf(v4, "en")[0];
eq(c.name, "John Q Doe", "EN name from N when FN is missing");
eq(c.phones[0], { kind: "cell", value: "+1-555-010-1234" }, "4.0 tel: uri and quoted TYPE list");
eq(c.bday, "04-01", "birthday without year");
eq(V.parseVcf(v4, "ko")[0].name, "Doe John Q", "eastern order keeps family first with a space for Latin names");

// 5. Japanese: phonetic names, Shift_JIS file, number guess
const ja = "BEGIN:VCARD\r\nVERSION:3.0\r\nN:山田;太郎;;;\r\nFN:山田 太郎\r\nX-PHONETIC-LAST-NAME:やまだ\r\nX-PHONETIC-FIRST-NAME:たろう\r\nTEL:09012345678\r\nTEL:03-1234-5678\r\nEND:VCARD\r\n";
c = V.parseVcf(ja, "ja")[0];
eq(c.phonetic, "やまだ たろう", "Japanese phonetic name");
eq(c.phones.map((p) => p.kind), ["cell", "other"], "untyped JP mobile guessed as cell");
const sjisBytes = new Uint8Array(Buffer.from([0x42,0x45,0x47,0x49,0x4e,0x3a,0x56,0x43,0x41,0x52,0x44,0x0a,0x46,0x4e,0x3a,0x8e,0x52,0x93,0x63,0x0a,0x45,0x4e,0x44,0x3a,0x56,0x43,0x41,0x52,0x44,0x0a])); // FN:山田 in Shift_JIS
eq(V.parseVcf(V.decodeBytes(sjisBytes, "ja"), "ja")[0].name, "山田", "Shift_JIS file decoded");
const eucBytes = new Uint8Array(Buffer.concat([Buffer.from("BEGIN:VCARD\nFN:"), Buffer.from([0xc8, 0xab, 0xb1, 0xe6, 0xb5, 0xbf]), Buffer.from("\nEND:VCARD\n")]));
eq(V.parseVcf(V.decodeBytes(eucBytes, "ko"), "ko")[0].name, "홍길동", "EUC-KR file decoded");
eq(V.decodeBytes(new Uint8Array([0xef, 0xbb, 0xbf, ...enc("BEGIN")]), "ko"), "BEGIN", "UTF-8 BOM stripped");

// 6. phone formatting
const f = (s, l) => V.fmtPhone(s, l);
eq(f("01012345678", "ko"), "010-1234-5678", "KR mobile");
eq(f("+82 10-2345-6789", "ko"), "010-2345-6789", "KR +82");
eq(f("0212345678", "ko"), "02-1234-5678", "Seoul 10 digits");
eq(f("021234567", "ko"), "02-123-4567", "Seoul 9 digits");
eq(f("0311234567", "ko"), "031-123-4567", "area code 3 digits");
eq(f("15881234", "ko"), "1588-1234", "8-digit business number");
eq(f("+1 555 010 1234", "ko"), "+1 555 010 1234", "foreign number untouched in KO");
eq(f("010-1234-5678,,123", "ko"), "010-1234-5678,,123", "pause digits untouched");
eq(f("+81 80-2345-6789", "ja"), "080-2345-6789", "JP +81 mobile");
eq(f("0120123456", "ja"), "0120-123-456", "JP free dial");
eq(f("0612345678", "ja"), "06-1234-5678", "Osaka");
eq(f("0471234567", "ja"), "0471234567", "other JP area codes left as written");

// 7. table: columns only when used, multiple phones, dedupe
const sample = V.parseVcf(V.sampleVcf("ko"), "ko");
eq(sample.length, 6, "KO sample has 6 cards");
const d = V.dedupe(sample);
eq(d.removed, 1, "one exact duplicate in the sample");
let tb = V.toTable(d.list, "ko", { format: true });
eq(tb.header, ["이름", "휴대폰", "집 전화", "회사 전화", "이메일", "회사", "직책", "주소", "우편번호", "생일", "메모"], "KO header");
eq(tb.rows[0].slice(0, 4), ["홍길동", "010-1234-5678", "02-1234-5678", ""], "first row formatted");
eq(tb.rows[1][1], "010-2345-6789", "+82 converted");
ok(tb.phoneCols[1] && !tb.phoneCols[0], "phone columns flagged as text");
tb = V.toTable(d.list, "ko", { format: false });
eq(tb.rows[0][1], "01012345678", "format off keeps original");
const two = V.parseVcf("BEGIN:VCARD\nFN:A\nTEL;TYPE=CELL:010-1111-1111\nTEL;TYPE=CELL:010-2222-2222\nTEL;TYPE=CELL:01011111111\nEMAIL:a@x.com\nEMAIL:b@x.com\nEND:VCARD\nBEGIN:VCARD\nFN:B\nEND:VCARD\nBEGIN:VCARD\nORG:Only Company\nEND:VCARD\n", "ko");
eq(two.length, 3, "name-only card and company-only card are kept");
tb = V.toTable(two, "ko", {});
eq(tb.header, ["이름", "휴대폰", "휴대폰 2", "이메일", "이메일 2", "회사"], "second mobile and second email columns, same number in one card kept once");

// 8. other languages' samples parse, JA header
const jt = V.toTable(V.dedupe(V.parseVcf(V.sampleVcf("ja"), "ja")).list, "ja", { format: true });
eq(jt.header.slice(0, 3), ["名前", "ふりがな", "携帯"], "JA header");
eq(jt.rows[2][0], "鈴木 一郎", "JA QP sample name");
eq(V.parseVcf(V.sampleVcf("en"), "en").length, 5, "EN sample");

// 9. large input
let big = "";
for (let i = 0; i < 20000; i++) big += `BEGIN:VCARD\r\nVERSION:3.0\r\nFN:사람${i}\r\nTEL;TYPE=CELL:010${String(i).padStart(8, "0")}\r\nEND:VCARD\r\n`;
const t0 = Date.now();
const bigList = V.parseVcf(big, "ko");
const bigTable = V.toTable(V.dedupe(bigList).list, "ko", { format: true });
eq(bigTable.rows.length, 20000, "20,000 contacts");
ok(Date.now() - t0 < 5000, "20,000 contacts in under 5 s (" + (Date.now() - t0) + " ms)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
