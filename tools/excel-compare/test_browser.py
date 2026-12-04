"""Browser test for ToolNest Excel Compare: loads index.html in headless Chromium in KO/EN/JA,
compares two sample workbooks (key mode and position mode) and checks the downloaded result.
Run: python tools/excel-compare/test_browser.py  (needs playwright + openpyxl)
Pass --shots to also save screenshots to docs/."""
import pathlib
import sys
import tempfile

import openpyxl
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
fails = []
SHOTS = "--shots" in sys.argv


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def make_samples(d):
    a = openpyxl.Workbook()
    ws = a.active
    ws.title = "명단"
    ws.append(["직원 명단 (11월)"])
    ws.append(["사번", "이름", "부서", "급여"])
    for r in [("E01", "김철수", "영업", 3000), ("E02", "이영희", "총무", 3200),
              ("E03", "박민수", "개발", 4000), ("E04", "山田太郎", "개발", 4100)]:
        ws.append(r)
    a.save(d / "old.xlsx")
    b = openpyxl.Workbook()
    ws = b.active
    ws.title = "명단"
    ws.append(["직원 명단 (12월)"])
    ws.append(["사번", "이름", "부서", "급여"])
    for r in [("E03", "박민수", "개발", 4200), ("E01", "김철수", "마케팅", 3000),
              ("E02", "이영희", "총무", 3200), ("E05", "Jane Doe", "영업", 2900)]:
        ws.append(r)
    b.save(d / "new.xlsx")


def run_lang(page, lang, d):
    page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
    inputs = page.locator(".tn-excel-compare-side input[type=file]")
    check(inputs.count() == 2, f"[{lang}] two file inputs")
    inputs.nth(0).set_input_files(str(d / "old.xlsx"))
    inputs.nth(1).set_input_files(str(d / "new.xlsx"))
    page.wait_for_function("document.querySelector('.tn-excel-compare-sec select') && document.querySelector('.tn-excel-compare-sec select').options.length > 0", timeout=20000)
    headers = page.locator(".tn-excel-compare-side input[type=number]")
    check(headers.nth(0).input_value() == "2" and headers.nth(1).input_value() == "2", f"[{lang}] header row guessed as 2")
    key_checked = page.locator("input[type=radio][value=key]").is_checked()
    check(key_checked, f"[{lang}] key mode chosen automatically")
    check(page.locator(".tn-excel-compare-sec select").input_value() == "사번", f"[{lang}] key column guessed")
    with page.expect_download(timeout=30000) as dl_info:
        page.locator(".tn-excel-compare-run").click()
        page.wait_for_selector(".tn-excel-compare-dl[href]", state="visible", timeout=30000)
        page.locator(".tn-excel-compare-dl").click()
    path = d / f"result-{lang}.xlsx"
    dl_info.value.save_as(str(path))
    check(dl_info.value.suggested_filename.endswith(".xlsx"), f"[{lang}] download name {dl_info.value.suggested_filename}")
    summary = page.locator(".tn-excel-compare-sum").inner_text()
    rows = page.locator(".tn-excel-compare-tbl tbody tr").count()
    check(rows == 4, f"[{lang}] preview has 4 rows, got {rows}")
    wb = openpyxl.load_workbook(path)
    check(len(wb.sheetnames) == 3, f"[{lang}] 3 sheets in result: {wb.sheetnames}")
    ws = wb.worksheets[0]
    vals = [[c.value for c in r] for r in ws.iter_rows()]
    check(vals[1][1:] == ["E03", "박민수", "개발", 4200], f"[{lang}] first result row {vals[1]}")
    check(ws["E2"].fill.fgColor.rgb == "FFFFEB9C", f"[{lang}] changed cell highlighted")
    check(ws["E2"].comment is not None and "4000" in ws["E2"].comment.text, f"[{lang}] note with old value")
    check(vals[-1][1] == "E04" and vals[-1][2] == "山田太郎", f"[{lang}] removed row last: {vals[-1]}")
    if SHOTS:
        page.set_viewport_size({"width": 820, "height": 1400})
        page.screenshot(path=str(HERE / "docs" / f"screen-{lang}.png"), full_page=True)

    # position mode on the same files
    page.locator("input[type=radio][value=position]").check()
    with page.expect_download(timeout=30000) as dl2:
        page.locator(".tn-excel-compare-run").click()
        page.wait_for_selector(".tn-excel-compare-dl[href]", state="visible", timeout=30000)
        page.locator(".tn-excel-compare-dl").click()
    p2 = d / f"result-pos-{lang}.xlsx"
    dl2.value.save_as(str(p2))
    wb2 = openpyxl.load_workbook(p2)
    ws2 = wb2.worksheets[0]
    check(ws2["A1"].value == "직원 명단 (12월)" and ws2["A1"].fill.fgColor.rgb == "FFFFEB9C", f"[{lang}] position: A1 changed")
    check(ws2["A6"].value == "E05", f"[{lang}] position keeps addresses")
    return summary


def main():
    with tempfile.TemporaryDirectory() as td:
        d = pathlib.Path(td)
        make_samples(d)
        if SHOTS:
            (HERE / "docs").mkdir(exist_ok=True)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(accept_downloads=True, viewport={"width": 390, "height": 900})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            for lang, word in [("ko", "바뀐 셀 2개"), ("en", "2 changed cells (in 2 rows)"), ("ja", "変更セル 2 個")]:
                s = run_lang(page, lang, d)
                check(word in s, f"[{lang}] summary text: {s!r}")
                print(f"[{lang}] {s.splitlines()[0]}")
            check(not errors, f"page errors: {errors}")
            browser.close()
    print("browser test:", "FAILED" if fails else "passed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
