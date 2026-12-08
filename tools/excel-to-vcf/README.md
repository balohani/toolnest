# ToolNest Excel to VCF

Turn a contact list in Excel (.xlsx/.xlsm), CSV/TSV or a pasted table into one vCard (.vcf) file, entirely in the browser.

- Columns are matched automatically from Korean, English and Japanese headers (name, last/first name, furigana,
  mobile/home/work phone, fax, email, company, department, job title, address, postal code, website, birthday, notes)
  and can be changed per column. With no header row, columns are guessed from their values.
- Restores leading zeros Excel removed from phone numbers (`1012345678` -> `01012345678`); on by default in KO/JA.
- Two numbers or emails in one cell (separated by `/`, `,` or `;`; emails also by spaces) become two entries.
- Japanese furigana columns become `X-PHONETIC-LAST-NAME` / `X-PHONETIC-FIRST-NAME`.
- Optional text before every name (e.g. `[Team]`).
- Output: one vCard 3.0 file, UTF-8, CRLF. Rows with no name, company, phone or email are skipped.
- CSV encoding is detected (UTF-8, UTF-8 BOM, UTF-16, CP949/EUC-KR, Shift_JIS). Old .xls is not supported.

Embed: `<div id="toolnest-excel-to-vcf" data-lang="ko|en|ja"></div>` + `excel-to-vcf.js`
(loads `vendor/exceljs.min.js` from the same folder only when an .xlsx is opened).

Tests: `node tools/excel-to-vcf/test.mjs` (logic) and `python tools/excel-to-vcf/test_browser.py` (headless Chromium, KO/EN/JA).

ExcelJS is MIT licensed (see `vendor/EXCELJS-LICENSE`).
