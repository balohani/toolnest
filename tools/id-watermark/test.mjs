// Logic tests for ToolNest ID Copy Watermark. Run: node tools/id-watermark/test.mjs
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const W = require("./id-watermark.js");

let fails = 0;
function eq(got, want, name) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { fails++; console.log("FAIL", name, "\n  got ", got, "\n  want", want); }
}

// watermark text
eq(W.watermarkText({ where: "○○은행", purpose: "계좌 개설", date: "2026-12-20", noOther: true }, "ko"),
  "○○은행 계좌 개설 제출용 · 2026.12.20 · 타 용도 사용 불가", "ko full");
eq(W.watermarkText({ where: "", purpose: "", date: "2026-12-20", noOther: false }, "ko"), "제출용 · 2026.12.20", "ko empty");
eq(W.watermarkText({ where: "  ○○회사   인사팀 ", purpose: "", date: "", noOther: true }, "ko"),
  "○○회사 인사팀 제출용 · 타 용도 사용 불가", "ko spaces, no date");
eq(W.watermarkText({ where: "ACME Bank", purpose: "account opening", date: "2026-12-20", noOther: true }, "en"),
  "Only for ACME Bank – account opening · 2026-12-20 · Not valid for any other use", "en full");
eq(W.watermarkText({ where: "", purpose: "", date: "", noOther: false }, "en"), "Copy for submission only", "en empty");
eq(W.watermarkText({ where: "○○銀行", purpose: "口座開設", date: "2026-01-05", noOther: true }, "ja"),
  "○○銀行 口座開設 提出用 · 2026年1月5日 · 他の用途には使用不可", "ja full");
eq(W.watermarkText({ where: "x", date: "2026-13-99x", noOther: false }, "fr"), "Only for x", "unknown lang, bad date");

// dates
eq(W.formatDate("2026-12-20", "ko"), "2026.12.20", "date ko");
eq(W.formatDate("bad", "ko"), "", "date bad");
eq(W.todayIso(new Date(2026, 0, 5)), "2026-01-05", "todayIso pads");

// file names
eq(W.fileName({ where: "○○은행", date: "2026-12-20" }, "ko"), "신분증사본_○○은행_20261220.jpg", "file ko");
eq(W.fileName({ where: 'A/B:C*D?"E<F>G|H 은행', date: "" }, "ko"), "신분증사본_ABCDEFGH-은행.jpg", "file strips bad chars");
eq(W.fileName({ where: "", date: "2026-12-20" }, "en"), "ID-copy_20261220.jpg", "file en");
eq(W.fileName({ where: "あ".repeat(50), date: "" }, "ja"), "身分証コピー_" + "あ".repeat(30) + ".jpg", "file long name cut");

// sizes
eq(W.fitSize(4000, 3000), { w: 2400, h: 1800 }, "fit landscape");
eq(W.fitSize(3000, 4000), { w: 1800, h: 2400 }, "fit portrait");
eq(W.fitSize(800, 500), { w: 800, h: 500 }, "fit small untouched");
eq(W.fitSize(0, 500), { w: 0, h: 0 }, "fit zero");
eq(W.fitSize(10000, 10), { w: 2400, h: 2 }, "fit extreme");

// rectangles
eq(W.normRect(0.8, 0.6, 0.2, 0.1), { x: 0.2, y: 0.1, w: 0.6000000000000001, h: 0.5 }, "rect reversed drag");
eq(W.normRect(-0.5, 0.5, 1.5, 0.7), { x: 0, y: 0.5, w: 1, h: 0.19999999999999996 }, "rect clamped");

console.log(fails ? `${fails} test(s) failed` : "all logic tests passed");
process.exit(fails ? 1 : 0);
