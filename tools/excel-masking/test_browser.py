"""Browser test for ToolNest Excel Masking: loads index.html in headless Chromium in KO/EN/JA,
masks pasted cells and an uploaded .xlsx / .csv, and checks the downloaded files.
Run: python tools/excel-masking/test_browser.py   (needs playwright and openpyxl)
Pass --shots to also save screenshots to docs/."""
import pathlib
import sys
import tempfile

import openpyxl
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
P = ".tn-excel-masking-"
SHOTS = "--shots" in sys.argv
fails = []

PASTE = {
    "ko": ("이름\t연락처\t이메일\t메모\n홍길동\t010-1234-5678\thong@example.com\t첫 구매\n남궁민수\t01098765432\tnamgung@naver.com\t",
           ["홍*동", "010-****-5678", "ho**@example.com", "첫 구매", "남**수", "010****5432"]),
    "en": ("Name\tPhone\tEmail\tNote\nJohn Smith\t(555) 123-4567\tjohn.smith@example.com\tVIP\nAmy Lee\t555-987-6543\tamy@test.org\t",
           ["J*** S****", "(555) ***-4567", "joh*******@example.com", "VIP", "A** L**", "555-***-6543"]),
    "ja": ("氏名\t電話番号\tメールアドレス\t備考\n山田 太郎\t090-1234-5678\tyamada@example.jp\t会員\n佐藤花子\t03-1234-5678\tsato@test.co.jp\t",
           ["山* 太*", "090-****-5678", "ya****@example.jp", "会員", "佐**子", "03-****-5678"]),
}
EXPECT_SUMMARY = {"ko": "데이터 2행", "en": "2 data rows", "ja": "データ2行"}


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def make_xlsx(path):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Members"
    ws.append(["회원명", "휴대폰", "주소", "금액", "주민등록번호"])
    ws.append(["홍길동", "010-1234-5678", "서울특별시 강남구 테헤란로 152", 1000, "900101-1234567"])
    ws.append(["김철수", 1098765432, "부산광역시 해운대구 우동 1408", 2000, "850505-2345678"])
    ws["D4"] = "=SUM(D2:D3)"
    ws2 = wb.create_sheet("Other")
    ws2["A1"] = "홍길동"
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
    text, want = PASTE[lang]
    page.locator(P + "ta").fill(text)
    page.wait_for_selector(P + "row select")
    page.wait_for_timeout(300)
    rules = [page.locator(P + "row select").nth(i).input_value() for i in range(4)]
    check(rules == ["name", "phone", "email", "none"], f"{lang}: paste rules guessed {rules}")
    page.locator(P + "run").click()
    page.wait_for_selector(P + "pv table")
    log = page.locator(P + "log").inner_text()
    check(EXPECT_SUMMARY[lang] in log, f"{lang}: paste summary ({log!r})")
    pv = page.locator(P + "pv").inner_text()
    for w in [want[0], want[1], want[2], want[4], want[5]]:
        check(w in pv, f"{lang}: preview has {w!r} ({pv!r})")
    if SHOTS:
        page.screenshot(path=str(HERE / "docs" / f"paste-{lang}.png"), full_page=True)
    with page.expect_download(timeout=15000) as info:
        page.locator(P + "dl").nth(2).click()  # save as Excel
    out = pathlib.Path(tmp) / f"paste-{lang}.xlsx"
    info.value.save_as(out)
    ws = openpyxl.load_workbook(out).active
    got = [ws.cell(2, 1).value, ws.cell(2, 2).value, ws.cell(2, 3).value, ws.cell(2, 4).value, ws.cell(3, 1).value, ws.cell(3, 2).value]
    check(got == want, f"{lang}: pasted xlsx {got}")

    # custom rule shows the N/M fields
    sel = page.locator(P + "row select").nth(3)
    sel.select_option("custom")
    check(page.locator(P + "inl " + P + "field").nth(1).is_visible(), f"{lang}: custom fields visible")
    sel.select_option("none")

    # ---- file mode
    page.locator(P + "tab").nth(0).click()
    xlsx = pathlib.Path(tmp) / "members.xlsx"
    make_xlsx(xlsx)
    page.locator(P + "box input[type=file]").set_input_files(str(xlsx))
    page.wait_for_selector(P + "file >> text=members.xlsx")
    page.wait_for_selector(P + "row select")
    rules = [page.locator(P + "row select").nth(i).input_value() for i in range(5)]
    check(rules == ["name", "phone", "address", "none", "id"], f"{lang}: file rules guessed {rules}")
    page.locator(P + "box select").nth(0).wait_for(state="attached")
    # mask character ○
    page.locator(P + "inl select").select_option("○")
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    out = pathlib.Path(tmp) / f"file-{lang}.xlsx"
    info.value.save_as(out)
    check("members" in info.value.suggested_filename, f"{lang}: file name {info.value.suggested_filename}")
    wb = openpyxl.load_workbook(out)
    ws = wb["Members"]
    row2 = [c.value for c in ws[2]]
    check(row2 == ["홍○동", "010-○○○○-5678", "서울특별시 강남구 ○○○○ ○○○", 1000, "900101-1○○○○○○"], f"{lang}: row 2 {row2}")
    check(ws["B3"].value == "010○○○○5432", f"{lang}: numeric phone {ws['B3'].value}")
    check(ws["D4"].value == "=SUM(D2:D3)", f"{lang}: formula kept ({ws['D4'].value})")
    check(ws["A1"].value == "회원명", f"{lang}: header kept")
    check(wb["Other"]["A1"].value == "홍길동", f"{lang}: other sheet untouched")
    # running twice works on the original, not on already masked data
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    out2 = pathlib.Path(tmp) / f"file2-{lang}.xlsx"
    info.value.save_as(out2)
    check(openpyxl.load_workbook(out2)["Members"]["A2"].value == "홍○동", f"{lang}: second run same result")
    if SHOTS and lang == "ko":
        page.screenshot(path=str(HERE / "docs" / "file-ko.png"), full_page=True)

    # ---- CSV in (CP949), CSV out
    csvp = pathlib.Path(tmp) / "list.csv"
    csvp.write_bytes("성명,전화번호,비고\r\n홍길동,010-1234-5678,a\r\n이영희,02-123-4567,b\r\n".encode("cp949"))
    page.locator(P + "box input[type=file]").set_input_files(str(csvp))
    page.wait_for_selector(P + "file >> text=CP949")
    page.wait_for_selector(P + "row select")
    page.locator(P + "run").click()
    with page.expect_download(timeout=20000) as info:
        page.locator(P + "dl").first.wait_for(state="visible", timeout=20000)
        page.locator(P + "dl").first.click()
    data = pathlib.Path(info.value.path()).read_bytes()
    check(data.startswith(b"\xef\xbb\xbf"), f"{lang}: csv output has BOM")
    body = data.decode("utf-8-sig")
    check("홍○동,010-○○○○-5678,a" in body and "이○희,02-○○○-4567,b" in body, f"{lang}: csv body {body!r}")
    check(info.value.suggested_filename.endswith(".csv"), f"{lang}: csv name {info.value.suggested_filename}")

    # .xls is refused with a message
    xls = pathlib.Path(tmp) / "old.xls"
    xls.write_bytes(b"\xd0\xcf\x11\xe0")
    page.locator(P + "box input[type=file]").set_input_files(str(xls))
    page.wait_for_timeout(300)
    check(".xlsx" in page.locator(P + "log").inner_text(), f"{lang}: xls message")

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
