# ToolNest Excel Compare

Compare two Excel (.xlsx/.xlsm) or CSV/TSV files and find what changed, entirely in the browser.

- Key column mode: rows are matched by an ID column (employee no., order no., product code), so row order can differ.
  Reports changed cells, added rows and removed rows. Columns are matched by header name; columns that exist
  on only one side are listed.
- Position mode: cells at the same address are compared (A1 with A1).
- Options: ignore leading/trailing spaces (on by default), ignore upper/lower case.
- Result: .xlsx with three sheets: the new file with changed cells in yellow (old value in a note), added rows in green and
  removed rows in red; a list of every change; and a summary.
- Values are compared. Formulas are compared by their cached results. Formatting and comments are not compared.
- CSV encoding is detected (UTF-8, UTF-8 BOM, UTF-16, CP949/EUC-KR, Shift_JIS).

Embed: `<div id="toolnest-excel-compare" data-lang="ko|en|ja"></div>` + `excel-compare.js` (loads `vendor/exceljs.min.js` from the same folder).

Tests: `node tools/excel-compare/test.mjs` (logic) and `python tools/excel-compare/test_browser.py` (headless Chromium, KO/EN/JA).

ExcelJS is MIT licensed (see `vendor/EXCELJS-LICENSE`).
