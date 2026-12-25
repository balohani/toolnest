# ToolNest VCF to Excel (휴대폰 연락처 엑셀로 옮기기)

Turns a contacts file exported from a phone (`.vcf`, vCard 2.1 / 3.0 / 4.0) into an Excel sheet,
one row per contact: name, mobile / home / work / fax numbers, email, company, job title, address,
birthday, notes. Columns appear only when at least one contact has that field.

- Reads old Android exports with Korean/Japanese names stored as QUOTED-PRINTABLE, iPhone custom labels
  (`item1.X-ABLabel`), folded lines, UTF-8 / EUC-KR / Shift_JIS files, several files at once.
- Options: tidy phone numbers (`+82 10…` → `010-…`, `+81 90…` → `090-…`), keep identical contacts only once.
- Phone numbers are saved as text, so the leading 0 stays.
- Runs entirely in the browser. The file is never uploaded. ExcelJS (MIT, `vendor/`) is loaded only when saving.

Embed:
```html
<div id="toolnest-vcf-to-excel" data-lang="ko"></div>
<script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/vcf-to-excel/vcf-to-excel.js"></script>
```

Tests: `node test.mjs` (logic), `python test_browser.py [--shots]` (headless Chromium, KO/EN/JA).
