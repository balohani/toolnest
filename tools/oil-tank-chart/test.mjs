import { createRequire } from "module"; import assert from "assert";
const { frac, capacityFrom } = createRequire(import.meta.url)("./oil-tank-chart.js");
const near = (a, b, e) => assert(Math.abs(a - b) <= e, `${a} vs ${b}`);
// numeric integration as an independent check of each shape
function num(shape, h, H, W) { const w = y => shape === "lie" ? 2 * Math.sqrt(Math.max(0, H * H / 4 - (y - H / 2) ** 2)) : shape === "up" ? 1 : H >= W ? (y < W / 2 ? 2 * Math.sqrt(Math.max(0, W * W / 4 - (W / 2 - y) ** 2)) : y > H - W / 2 ? 2 * Math.sqrt(Math.max(0, W * W / 4 - (y - H + W / 2) ** 2)) : W) : W - H + 2 * Math.sqrt(Math.max(0, H * H / 4 - (y - H / 2) ** 2)); let a = 0, t = 0, n = 200000; for (let i = 0; i < n; i++) { const y = (i + .5) * H / n; t += w(y); if (y < h) a += w(y); } return a / t; }
for (const [s, H, W] of [["lie", 200, 200], ["up", 150, 150], ["oval", 44, 27], ["oval", 27, 44], ["oval", 30, 30]]) for (const p of [0, .05, .3, .5, .77, .95, 1]) near(frac(s, H * p, H, W), num(s, H * p, H, W), 1e-4);
near(275 * frac("oval", 10, 44, 27), 51, 3);           // published 275 gal vertical chart: 10in = 51 gal
near(capacityFrom("lie", 200, 200, 50, 120, 20000 * (frac("lie", 120, 200) - frac("lie", 50, 200))), 20000, 1e-6);
assert.equal(frac("lie", 999, 200), 1); assert.equal(frac("lie", -5, 200), 0);
console.log("ok");
