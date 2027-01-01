import { createRequire } from "module"; import assert from "assert";
const { taken, showDate, setPlace, toggle, wrap, layout, pdf, PAPER } = createRequire(import.meta.url)("./rental-photo-record.js");
// Exif block with DateTimeOriginal, little or big endian
function exif(date, le, tag = 0x9003) {
  const b = Buffer.alloc(80); const w16 = (v, o) => le ? b.writeUInt16LE(v, o) : b.writeUInt16BE(v, o), w32 = (v, o) => le ? b.writeUInt32LE(v, o) : b.writeUInt32BE(v, o);
  b.write(le ? "II" : "MM", 0, "latin1"); w16(42, 2); w32(8, 4); w16(1, 8); w16(0x8769, 10); w16(4, 12); w32(1, 14); w32(26, 18); w32(0, 22);
  w16(1, 26); w16(tag, 28); w16(2, 30); w32(20, 32); w32(44, 36); w32(0, 40); b.write(date + "\0", 44, "latin1"); return b;
}
const jpg = x => new Uint8Array(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0, 88]), Buffer.from("Exif\0\0"), x, Buffer.alloc(40)]));
for (const le of [true, false]) for (const tag of [0x9003, 0x9004]) assert.equal(taken(jpg(exif("2027:01:01 14:20:33", le, tag))), "2027-01-01 14:20");
assert.equal(taken(new Uint8Array(Buffer.concat([Buffer.from("RIFF....WEBPEXIF\x50\0\0\0", "latin1"), exif("2026:12:31 09:05:00", true), Buffer.alloc(20)]))), "2026-12-31 09:05");
assert.equal(taken(new Uint8Array(Buffer.concat([Buffer.from("....ftypheic....Exif....", "latin1"), Buffer.from("Exif\0\0"), exif("2026:02:03 04:05:06", false), Buffer.alloc(20)]))), "2026-02-03 04:05");
assert.equal(taken(jpg(exif("2027:01:01 14:20:33", true, 0x0132))), ""); // an edit date is not a date taken
for (const d of ["0000:00:00 00:00:00", "    :  :     :  :  ", "2027:13:01 00:00:00"]) assert.equal(taken(jpg(exif(d, true))), "");
assert.equal(taken(new Uint8Array(0)), ""); assert.equal(taken(new Uint8Array(Buffer.from("Exif\0\0II*\0\xff\xff\xff\xff12345678901", "latin1"))), "");
for (let c = 0; c < jpg(exif("2027:01:01 14:20:33", true)).length; c++) taken(jpg(exif("2027:01:01 14:20:33", true)).slice(0, c)); // cut-off files never throw
assert.equal(showDate("2027-01-01 14:20", "ko"), "2027.01.01 14:20"); assert.equal(showDate("2027-01-01 00:05", "en"), "Jan 1, 2027 12:05 AM"); assert.equal(showDate("2027-01-01 12:05", "en"), "Jan 1, 2027 12:05 PM"); assert.equal(showDate("2027-01-01", "en"), "Jan 1, 2027"); assert.equal(showDate("", "ja"), "");
const L = [0, 0, 0, 0, 0].map(() => ({ place: 0, own: 0 })); setPlace(L, 0, 1); setPlace(L, 3, 5); setPlace(L, 1, 2);
assert.deepEqual(L.map(x => x.place), [1, 2, 2, 5, 5]);
const m = []; toggle(m, .2, .2, .75, .1); toggle(m, .8, .8, .75, .1); assert.equal(m.length, 2); toggle(m, .22, .21, .75, .1); assert.deepEqual(m, [[.8, .8]]);
const len = s => Array.from(s).length;
assert.deepEqual(wrap("", 2, 10, len), []); assert.deepEqual(wrap("문 아래쪽 긁힘", 2, 6, len), ["문 아래쪽", "긁힘"]);
for (const s of ["가".repeat(60), "a".repeat(60), "ドアの下に長い傷があります。左側の壁にも汚れがあります", "one two three four five six seven"]) { const r = wrap(s, 2, 12, len); assert(r.length <= 2 && r.every(x => len(x) <= 12), s + JSON.stringify(r)); }
for (const size of Object.values(PAPER)) for (const sign of [false, true]) for (let n = 1; n <= 60; n++) {
  const p = layout(n, size, sign); assert.equal(p.length, Math.ceil(n / 4)); assert.deepEqual(p.flatMap(x => x.cells.map(c => c.i)), [...Array(n).keys()]);
  for (const g of p) for (const c of g.cells) assert(c.x >= 12 - 1e-9 && c.x + c.w <= size[0] - 12 + 1e-9 && c.h > 70 && c.y + c.h <= (g.sign || size[1] - 14) + 1e-9);
}
const s = Buffer.concat(pdf([1, 2].map(() => ({ bytes: new Uint8Array([1, 2, 3]), w: 1, h: 1, W: 210, H: 297 }))).map(x => Buffer.from(x))).toString("latin1");
assert.equal(+s.match(/startxref\n(\d+)/)[1], s.indexOf("xref\n0 ")); console.log("ok");
