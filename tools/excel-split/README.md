# ToolNest Excel Split

Split one Excel (.xlsx/.xlsm) or CSV/TSV file into several files, entirely in the browser.

- By sheet: one file per sheet
- By column value: one file per value (per department, customer, region...)
- By row count: one file per N rows, header repeated
- Output: ZIP of .xlsx or UTF-8 (BOM) .csv files, or one workbook with a sheet per group
- Keeps fonts, fills, borders, number formats, column widths, merged cells, freeze panes. Formulas become their calculated values. Charts, images and conditional formatting are not copied.

Embed: `<div id="toolnest-excel-split" data-lang="ko|en|ja"></div>` + `excel-split.js` (loads `vendor/exceljs.min.js` from the same folder).

Tests: `node tools/excel-split/test.mjs` (logic) and `python tools/excel-split/test_browser.py` (headless Chromium, KO/EN/JA).

ExcelJS is MIT licensed (see `vendor/EXCELJS-LICENSE`).
