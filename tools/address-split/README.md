# ToolNest Address Split

Splits addresses in one Excel/CSV column (or pasted text, one address per line) into separate columns,
entirely in the browser.

- Korea: 시도 / 시군구 (일반구 included, e.g. `수원시 영통구`) / 읍면동 / 도로명 / 번지·건물번호 / 상세주소, plus 우편번호
  when the addresses start with one. Short or old names (`서울`, `경기`, `강원도`, `전라북도`) are recognized; the
  si-do can be written as the official name, short, or as written.
- Japan: 都道府県 / 市区町村 (政令市の区, 郡 included) / 町域 / 番地 / 建物名, plus 郵便番号. Municipality names come
  from 国土数値情報（行政区域データ, 国土交通省）, so names like 四日市市, 大和郡山市, 東村山市 split correctly.
- US: Street / Line 2 (Apt, Suite, #) / City / State / ZIP, with or without commas; state names or codes.
- A missing 시도 / 都道府県 is filled in when the city or ward name exists in only one of them (marked "추정" in the
  check column). Rows the rules could not split are marked too.
- The new columns are appended to the right end of the chosen sheet; other cells, formulas, formatting and sheets
  are kept. Output: .xlsx, or CSV (UTF-8 with BOM). Pasted text: copy as TSV or save as .xlsx.
- Address format is detected automatically (Hangul -> Korea, kana/kanji -> Japan, else US) or chosen by hand.

Embed: `<div id="toolnest-address-split" data-lang="ko|en|ja"></div>` + `address-split.js`
(ExcelJS is loaded from `vendor/` when a file is used).

Source: edit `src/address-split.src.js`, then `python3 src/build.py` (inserts `src/jp_data.txt`).
Tests: `node tools/address-split/test.mjs` (logic and files) and `python tools/address-split/test_browser.py` (UI, KO/EN/JA).
