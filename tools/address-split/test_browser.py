"""Browser test for ToolNest Address Split: loads index.html in headless Chromium in KO/EN/JA,
splits pasted addresses and an uploaded .xlsx / .csv, and checks the downloaded files.
Run: python tools/address-split/test_browser.py   (needs playwright and openpyxl)
Pass --shots to also save screenshots to docs/."""
import io
import pathlib
import sys
import tempfile

import openpyxl
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
P = ".tn-address-split-"
SHOTS = "--shots" in sys.argv
fails = []

PASTE = {
    "ko": ["서울특별시 강남구 테헤란로 152, 강남파이낸스센터 10층", "경기 수원시 영통구 매탄동 123-4", "수원시 팔달구 효원로 241", "엉뚱한 글"],
    "ja": ["〒100-0005 東京都千代田区丸の内1-9-1 グラントウキョウノースタワー5F", "大阪市北区梅田3丁目1番1号", "北海道札幌市中央区北1条西2丁目"],
    "en": ["350 5th Ave, Suite 3000, New York, NY 10118", "1600 Amphitheatre Pkwy Mountain View CA 94043", "500 S Buena Vista St, Burbank, California 91521"],
}
EXPECT_SUMMARY = {"ko": "전체 4건", "ja": "全3件", "en": "3 addresses"}


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def make_xlsx(path):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Customers"
    ws.append(["Name", "Address", "Amount"])
    ws.append(["Kim", "서울특별시 강남구 테헤란로 152", 1000])
    ws.append(["Lee", "부산 해운대구 우동 1408", 2000])
    ws.append(["Park", "경기도 성남시 분당구 판교역로 166 카카오판교아지트", 3000])
    ws["C5"] = "=SUM(C2:C4)"
    wb.save(path)


def run_lang(browser, lang, tmp):
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2 if SHOTS else 1, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
    page.wait_for_selector(P + "box")
    if SHOTS:
        page.screenshot(path=str(HERE / "docs" / f"screen-{lang}.png"), full_page=True)

    # ---- paste mode
    page.locator(P + "tab").nth(1).click()
    page.locator(P + "ta").fill("\n".join(PASTE[lang]))
    page.wait_for_timeout(600)
    page.locator(P + "run").click()
    page.wait_for_selector(P + "pv table")
    log = page.locator(P + "log").inner_text()
    check(EXPECT_SUMMARY[lang] in log, f"{lang}: paste summary ({log!r})")
    rows = page.locator(P + "pv tr").count()
    check(rows == len(PASTE[lang]) + 1, f"{lang}: preview rows {rows}")
    text = page.locator(P + "pv").inner_text()
    if lang == "ko":
        check("테헤란로" in text and "경기도" in text and "시도 추정" in text and "인식 못함" in text, f"ko: preview content {text!r}")
    if lang == "ja":
        check("千代田区" in text and "大阪府" in text and "北1条西" in text and "100-0005" in text, f"ja: preview content {text!r}")
    if lang == "en":
        check("Suite 3000" in text and "Mountain View" in text and "CA" in text, f"en: preview content {text!r}")
    if SHOTS:
        page.screenshot(path=str(HERE / "docs" / f"paste-{lang}.png"), full_page=True)
    # save the pasted result as .xlsx
    with page.expect_download(timeout=15000) as info:
        page.locator(P + "dl").nth(2).click()  # "save as Excel" button
    out = pathlib.Path(tmp) / f"paste-{lang}.xlsx"
    info.value.save_as(out)
    ws = openpyxl.load_workbook(out).active
    check(ws.max_row == len(PASTE[lang]) + 1, f"{lang}: pasted xlsx rows {ws.max_row}")
    check(ws.cell(2, 1).value == PASTE[lang][0], f"{lang}: pasted xlsx first address")

    # ---- file mode
    page.locator(P + "tab").nth(0).click()
    xlsx = pathlib.Path(tmp) / "customers.xlsx"
    make_xlsx(xlsx)
    page.locator(P + "box input[type=file]").set_input_files(str(xlsx))
    page.wait_for_selector(P + "file >> text=customers.xlsx")
    page.wait_for_function("document.querySelector('.tn-address-split-field select') !== null")
    col = page.locator(P + "box select").nth(1).input_value()  # sheet select hidden (one sheet) -> column select
    check(col == "2", f"{lang}: address column guessed ({col})")
    # uncheck the 'detail' column to test column choice
    page.locator(f"{P}chk input[value=detail]").uncheck()
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    out = pathlib.Path(tmp) / f"file-{lang}.xlsx"
    info.value.save_as(out)
    check("customers" in info.value.suggested_filename, f"{lang}: file name {info.value.suggested_filename}")
    wb = openpyxl.load_workbook(out)
    ws = wb.active
    hdr = [c.value for c in ws[1]]
    check(hdr[:3] == ["Name", "Address", "Amount"] and len(hdr) == 9, f"{lang}: headers {hdr}")
    check(ws["C5"].value == "=SUM(C2:C4)", f"{lang}: formula kept ({ws['C5'].value})")
    check(ws.cell(2, 4).value in ("서울특별시",), f"{lang}: region {ws.cell(2, 4).value}")
    check(ws.cell(3, 5).value == "해운대구" and ws.cell(3, 6).value == "우동", f"{lang}: row 3 {[c.value for c in ws[3]]}")
    check(ws.cell(4, 5).value == "성남시 분당구", f"{lang}: row 4 city {ws.cell(4, 5).value}")
    # running twice must not add the columns twice
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    out2 = pathlib.Path(tmp) / f"file2-{lang}.xlsx"
    info.value.save_as(out2)
    check(openpyxl.load_workbook(out2).active.max_column == 9, f"{lang}: second run adds columns once")
    if SHOTS and lang == "ko":
        page.screenshot(path=str(HERE / "docs" / "file-ko.png"), full_page=True)

    # ---- CSV in, CSV out
    csvp = pathlib.Path(tmp) / "list.csv"
    csvp.write_bytes("주소,메모\r\n서울 강남구 테헤란로 152,a\r\n".encode("cp949"))
    page.locator(P + "box input[type=file]").set_input_files(str(csvp))
    page.wait_for_selector(P + "file >> text=CP949")
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    data = pathlib.Path(info.value.path()).read_bytes()
    check(data.startswith(b"\xef\xbb\xbf"), f"{lang}: csv output has BOM")
    body = data.decode("utf-8-sig")
    check("서울 강남구 테헤란로 152,a,서울특별시,강남구,,테헤란로,152" in body, f"{lang}: csv body {body!r}")
    check(info.value.suggested_filename.endswith(".csv"), f"{lang}: csv name {info.value.suggested_filename}")

    check(not errors, f"{lang}: page errors {errors}")
    page.close()


with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
    if SHOTS:
        (HERE / "docs").mkdir(exist_ok=True)
    browser = p.chromium.launch()
    for lang in ("ko", "en", "ja"):
        run_lang(browser, lang, tmp)
    browser.close()

print("browser test:", "FAILED" if fails else "passed", f"({len(fails)} failures)")
sys.exit(1 if fails else 0)
