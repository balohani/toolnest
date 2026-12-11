# ToolNest CSV Encoding Converter

Fixes garbled CSV files (broken Korean, Japanese or accented characters) by converting the character encoding,
entirely in the browser.

- Input: one or more .csv / .tsv / .txt files. The current encoding is detected (UTF-8, UTF-8 BOM, UTF-16 LE/BE,
  CP949/EUC-KR, Shift_JIS/CP932, EUC-JP, Windows-1252) and shown with a preview; it can be changed per file
  (GB18030 and Big5 are also offered).
- Output: UTF-8 with BOM (opens cleanly in Excel), UTF-8 without BOM, CP949 or Shift_JIS (CP932).
  Optional line ending change (keep / CRLF / LF). File name gets a suffix, e.g. `list_utf8-bom.csv`.
- Characters the target cannot hold (emoji, Hangul in Shift_JIS, ...) become `?` and are listed with the line
  where they first appear. Look-alikes are swapped automatically (`〜` -> `～`, `−` -> `－`).
- Only the encoding and line endings change; delimiters, quotes and columns are not touched.
- The CP949 / Shift_JIS encoders are built from the browser's own decoders, so what it writes is exactly what
  Excel and the browser read back. CP949 matches Python's `cp949` byte for byte; Shift_JIS matches `cp932`
  except NEC/IBM duplicate characters, which use the IBM pair (as the WHATWG encoder does).

Embed: `<div id="toolnest-csv-encoding" data-lang="ko|en|ja"></div>` + `csv-encoding.js` (no dependencies).

Tests (both need Playwright's Chromium; the first also python3):
`node tools/csv-encoding/test.mjs` (logic, run inside Chromium) and `python tools/csv-encoding/test_browser.py` (UI, KO/EN/JA).
`python tools/csv-encoding/make_testdata.py` rebuilds `testdata/`.
