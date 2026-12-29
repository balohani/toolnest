import { createRequire } from "module"; import assert from "assert";
const { plan, pack, inkW, pdf, M, SIZES } = createRequire(import.meta.url)("./big-letter-print.js");
// fake font: every letter is a square of side h with 5% side bearing; digits are half as wide
const mk = (s, h) => ({ g: Array.from(s).map(ch => { const w = ch === " " ? .3 : /[0-9-]/.test(ch) ? .5 : 1; return { ch, a: h * w, l: -h * .05 * w, r: h * w * .95 }; }), asc: h * .85, desc: h * .15, k: h });
const text = p => p.pages.map(x => x.items.map(i => i.ch).join("")).join("");
assert.equal(plan([mk("", 80)], "A4").pages.length, 0); assert.equal(plan([mk("   ", 80)], "A4").pages.length, 0);
let n = 0;
for (const paper of Object.keys(SIZES)) for (const h of [10, 40, 80, 170, 189, 250, 500, 1000]) for (const s of [["임대"], ["임대 문의", "010-0000-0000"], ["駐車禁止"], ["A"], ["가".repeat(30), "1"]]) {
  const p = plan(s.map((x, i) => mk(x, i ? h / 2 : h)), paper);
  const want = s.join("").replace(/ /g, "");
  if (!p.split) { const got = text(p); assert.equal([...got].sort().join(""), [...want].sort().join("")); }
  if (!p.split && !p.pages.some(g => g.joined)) assert.equal(text(p), want, `${paper} ${h} ${s}`); // every letter once, in order
  for (const g of p.pages) {
    assert.equal([g.W, g.H].sort().join(), [...SIZES[paper]].sort().join());
    if (!g.tile) for (const i of g.items) { // whole letters stay inside the printable area
      const w = i.k * (/[0-9-]/.test(i.ch) ? .5 : 1);
      assert(i.x + w * .05 >= M - 1e-6 && i.x + w * .95 <= g.W - M + 1e-6 && i.y - i.k * .85 >= M - 1e-6 && i.y + i.k * .15 <= g.H - M + 1e-6);
    }
  }
  // split letters: neighbouring sheets join without a gap and cover the whole letter
  const tiles = p.pages.filter(g => g.tile); for (const g of tiles) { const i = g.items[0]; const right = tiles.find(o => o !== g && o.line === g.line && Math.abs(o.py - g.py) < 1e-6 && Math.abs(o.px - g.px - (g.W - 2 * M)) < 1e-6); if (g.cutR) assert(right && Math.abs(i.x - right.items[0].x - (g.W - 2 * M)) < 1e-6); }
  n++;
}
assert.deepEqual(pack(mk("가나다라마", 80).g, 190).map(x => x.length).sort(), [1, 2, 2]);
assert.deepEqual(pack(mk("010-0000-0000", 80).g, 277, 2).map(x => x.map(c => c.ch).join("")).map(x => x[0] === "-"), [false, false]);
assert.deepEqual(pack(mk("FOR LEASE", 80).g, 420, 2).map(x => x.map(c => c.ch).join("")), ["FOR", "LEASE"]);
assert(inkW(mk("가나", 80).g) <= 190);
assert.equal(plan([mk("임", 170)], "A4").pages.length, 1); assert.equal(plan([mk("임", 250)], "A4").split, true);
const out = Buffer.concat(pdf([{ bytes: new Uint8Array([1, 2, 3]), w: 1, h: 1, W: 210, H: 297 }]).map(x => Buffer.from(x))), str = out.toString("latin1");
assert.equal(+str.match(/startxref\n(\d+)/)[1], str.indexOf("xref\n0 "));
console.log("ok", n);
