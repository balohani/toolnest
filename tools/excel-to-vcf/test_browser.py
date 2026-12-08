"""Browser test for ToolNest Excel to VCF: loads index.html in headless Chromium in KO/EN/JA,
converts a sample .xlsx and a pasted table, and checks the downloaded .vcf.
Run: python tools/excel-to-vcf/test_browser.py  (needs playwright + openpyxl)
Pass --shots to also save screenshots to docs/."""
import pathlib
import sys
import tempfile

import openpyxl
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
P = ".tn-excel-to-vcf-"
fails = []
SHOTS = "--shots" in sys.argv


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def make_sample(d):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "주소록"
    ws.append(["동창회 연락처 (2026)"])
    ws.append(["번호", "이름", "휴대폰", "이메일", "직장"])
    ws.append([1, "홍길동", 1012345678, "hong@example.com", "툴네스트"])
    ws.append([2, "山田 太郎", "090-1234-5678", None, None])
    ws.append([3, "Jane Doe", "010-5555-6666", "jane@example.com", None])
    wb.save(d / "list.xlsx")


def download(page, d, name):
    with page.expect_download(timeout=30000) as dl_info:
        page.locator(P + "run").click()
        page.wait_for_selector(P + "dl[href]", state="visible", timeout=30000)
        page.locator(P + "dl").click()
    path = d / name
    dl_info.value.save_as(str(path))
    return dl_info.value.suggested_filename, path.read_bytes().decode("utf-8")


def run_lang(page, lang, d):
    page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
    page.locator(P + "box input[type=file]").set_input_files(str(d / "list.xlsx"))
    page.wait_for_selector(P + "mrow", timeout=20000)
    check(page.locator(P + "box input[type=number]").input_value() == "2", f"[{lang}] header row guessed as 2")
    sels = page.locator(P + "mrow select")
    vals = [sels.nth(i).input_value() for i in range(sels.count())]
    check(vals == ["ignore", "name", "mobile", "email", "org"], f"[{lang}] mapping {vals}")
    if lang == "en":  # restore-zero is off by default in English; turn it on for the same expectations
        page.locator(P + "box input[type=checkbox]").check()
    page.locator(P + "box input[type=text]").fill("[동창]")
    fname, vcf = download(page, d, f"out-{lang}.vcf")
    check(fname == "list.vcf", f"[{lang}] download name {fname}")
    check(vcf.count("BEGIN:VCARD") == 3, f"[{lang}] 3 cards")
    check("TEL;TYPE=CELL:01012345678" in vcf, f"[{lang}] leading zero restored")
    check("N:山田;[동창] 太郎;;;" not in vcf and "N:[동창] 山田;太郎;;;" in vcf, f"[{lang}] JP name with prefix")
    check("FN:[동창] Jane Doe" in vcf and "N:Doe;[동창] Jane;;;" in vcf, f"[{lang}] EN name with prefix")
    check("ORG:툴네스트" in vcf, f"[{lang}] org")
    rows = page.locator(P + "tbl tbody tr").count()
    check(rows == 3, f"[{lang}] preview rows {rows}")
    summary = page.locator(P + "sum").inner_text()
    if SHOTS:
        page.set_viewport_size({"width": 820, "height": 1500})
        page.screenshot(path=str(HERE / "docs" / f"screen-{lang}.png"), full_page=True)
        page.set_viewport_size({"width": 390, "height": 900})

    # change a column by hand: email -> ignore
    page.locator(P + "mrow select").nth(3).select_option("ignore")
    check(not page.locator(P + "dl").is_visible(), f"[{lang}] old download hidden after change")
    _, vcf2 = download(page, d, f"out2-{lang}.vcf")
    check("EMAIL" not in vcf2, f"[{lang}] email ignored after manual change")

    # pasted table without header
    page.locator(P + "paste").fill("김철수\t010-1111-2222\n이영희\t010-3333-4444")
    page.locator(P + "btn2", has_text={"ko": "붙여넣은", "en": "pasted", "ja": "貼り付けた"}[lang]).click()
    page.wait_for_function(f"document.querySelector('{P}box input[type=number]').value === '0'", timeout=5000)
    _, vcf3 = download(page, d, f"out3-{lang}.vcf")
    check(vcf3.count("BEGIN:VCARD") == 2 and "FN:[동창] 김철수" in vcf3, f"[{lang}] pasted table converted")
    return summary


def main():
    with tempfile.TemporaryDirectory() as td:
        d = pathlib.Path(td)
        make_sample(d)
        if SHOTS:
            (HERE / "docs").mkdir(exist_ok=True)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(accept_downloads=True, viewport={"width": 390, "height": 900})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            for lang, word in [("ko", "연락처 3개를"), ("en", "with 3 contacts"), ("ja", "連絡先 3 件")]:
                s = run_lang(page, lang, d)
                check(word in s, f"[{lang}] summary text: {s!r}")
                print(f"[{lang}] {s.splitlines()[0]}")
            check(not errors, f"page errors: {errors}")
            browser.close()
    print("browser test:", "FAILED" if fails else "passed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
