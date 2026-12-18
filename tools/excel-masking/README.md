# ToolNest Excel Masking

Masks personal data in an Excel/CSV file (or cells pasted from Excel) column by column, entirely in the browser.

| rule | example |
|---|---|
| name | 홍길동 -> 홍*동, 이순 -> 이*, John Smith -> J*** S****, 山田 太郎 -> 山* 太* |
| phone | 010-1234-5678 -> 010-****-5678, 01012345678 -> 010****5678, (555) 123-4567 -> (555) ***-4567 |
| email | hong@example.com -> ho**@example.com (domain kept) |
| id | 900101-1234567 -> 900101-1****** (Korean RRN), others keep the last 4 digits: 123-45-6789 -> ***-**-6789 |
| card | 1234-5678-9012-3456 -> ****-****-****-3456 (last 4 digits) |
| address | 서울특별시 강남구 테헤란로 152 -> 서울특별시 강남구 **** ***; 東京都千代田区丸の内1-9-1 -> 東京都千代田区********; US: keeps "City, ST ZIP" |
| birth | 1990-01-15 -> 1990-**-** (Excel dates too) |
| all | every character except spaces and separators |
| custom | keep the first N and last M characters (at least one character is always hidden) |

- The rule of each column is guessed from the header (이름, 연락처, Email, 氏名, 電話番号, ...) and the values; the user can change it.
- Mask character: `*`, `●`, `○`, `X`, `#`.
- The header row and other columns, formatting, formulas in other columns and other sheets are kept. A masked cell
  becomes text (a formula there is replaced by the masked text of its result).
- Korean mobile numbers that Excel stored as numbers (leading 0 lost, `1012345678`) are restored to `010****5678`.
- Full-width digits (０９０-１２３４-５６７８) are converted to normal digits before masking.
- Input: .xlsx/.xlsm, CSV/TSV (UTF-8, CP949, Shift_JIS auto-detected) or pasted cells. Output: .xlsx or CSV (UTF-8 with BOM);
  pasted cells: copy as TSV or save as .xlsx.

Embed: `<div id="toolnest-excel-masking" data-lang="ko|en|ja"></div>` + `excel-masking.js`
(ExcelJS is loaded from `vendor/` when a file is used).

Tests: `node tools/excel-masking/test.mjs` (logic and files) and `python tools/excel-masking/test_browser.py` (UI, KO/EN/JA).
