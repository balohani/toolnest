"""Browser test for ToolNest Excel Split: loads index.html in headless Chromium in KO/EN/JA,
splits a sample workbook three ways and checks the downloaded files.
Run: python tools/excel-split/test_browser.py  (needs playwright + openpyxl)"""
import io
import pathlib
import sys
import tempfile
import zipfile

import openpyxl
from openpyxl.styles import Font, PatternFill
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
fails = []


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def make_sample(path):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "주문"
    ws["A1"] = "주문 목록"
    ws.merge_cells("A1:D1")
    ws["A1"].font = Font(bold=True, size=14)
    ws.append(["지역", "고객", "수량", "금액"])
    for c in ws[2]:
        c.font = Font(bold=True)
        c.fill = PatternFill("solid", fgColor="FFDDEEFF")
    rows = [("서울", "가나상사", 3, 30000), ("부산", "다라무역", 1, 12000), ("서울", "마바유통", 2, 21000),
            ("大阪", "山田商店", 5, 50000), ("부산", "사아물산", 4, 41000)]
    for r in rows:
        ws.append(r)
    # openpyxl cannot calculate formulas, so a formula here would have no cached value.
    # Files saved by Excel always carry cached values; the Node test covers that case.
    for i in range(3, 8):
        ws[f"E{i}"] = ws[f"C{i}"].value * 2
    ws.column_dimensions["B"].width = 20
    ws.freeze_panes = "A3"
    s2 = wb.create_sheet("메모")
    s2["A1"] = "참고"
    wb.save(path)


def do_split(page):
    page.click(".tn-excel-split-run")
    page.wait_for_selector(".tn-excel-split-dl", state="visible", timeout=30000)
    with page.expect_download() as d:
        page.click(".tn-excel-split-dl")
    return d.value


def run_lang(p, lang, sample, out_dir):
    page = p.new_page(viewport={"width": 390, "height": 844}, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((HERE / "index.html").as_uri() + f"?lang={lang}")
    page.set_input_files(f"#toolnest-excel-split input[type=file]", str(sample))
    page.wait_for_selector(".tn-excel-split-sec", state="visible", timeout=20000)
    info = page.inner_text(".tn-excel-split-file")
    check("2" in info, f"{lang}: file info shows 2 sheets ({info})")
    check(page.input_value("input[type=number]") == "2", f"{lang}: header row guessed as 2")
    labels = page.eval_on_selector_all("#toolnest-excel-split select >> nth=1 >> option", "o => o.map(x => x.textContent)")
    check(labels[:2] == ["A: 지역", "B: 고객"], f"{lang}: column labels {labels}")

    # 1) by sheet (default when 2+ sheets)
    d = do_split(page)
    z = zipfile.ZipFile(io.BytesIO(pathlib.Path(d.path()).read_bytes()))
    check(sorted(z.namelist()) == sorted(["sample_주문.xlsx", "sample_메모.xlsx"]), f"{lang}: sheet split names {z.namelist()}")

    # 2) by column value (A = 지역), zip of xlsx
    page.check("input[value=column]")
    d = do_split(page)
    z = zipfile.ZipFile(io.BytesIO(pathlib.Path(d.path()).read_bytes()))
    names = z.namelist()
    check(names == ["sample_서울.xlsx", "sample_부산.xlsx", "sample_大阪.xlsx"], f"{lang}: column split names {names}")
    wb = openpyxl.load_workbook(io.BytesIO(z.read("sample_서울.xlsx")))
    ws = wb.active
    check([c.value for c in ws[3]][:5] == ["서울", "가나상사", 3, 30000, 6], f"{lang}: 서울 row 1 {[c.value for c in ws[3]]}")
    check([c.value for c in ws[4]][:2] == ["서울", "마바유통"], f"{lang}: 서울 row 2")
    check(ws.max_row == 4, f"{lang}: 서울 has title+header+2 rows ({ws.max_row})")
    check("A1:D1" in [str(m) for m in ws.merged_cells.ranges], f"{lang}: title merge kept")
    check(ws["A2"].font.bold and ws["A2"].fill.fgColor.rgb == "FFDDEEFF", f"{lang}: header style kept")
    check(abs((ws.column_dimensions["B"].width or 0) - 20) < 1, f"{lang}: column width kept")
    check(ws.freeze_panes == "A3", f"{lang}: freeze pane kept ({ws.freeze_panes})")
    z.extractall(out_dir / lang)

    # 3) by row count, CSV
    page.check("input[value=rows]")
    page.fill("input[type=number] >> nth=1", "2")
    page.check("input[value=csv]")
    d = do_split(page)
    z = zipfile.ZipFile(io.BytesIO(pathlib.Path(d.path()).read_bytes()))
    check(len(z.namelist()) == 3, f"{lang}: 5 rows / 2 = 3 csv files ({z.namelist()})")
    first = z.read(z.namelist()[0]).decode("utf-8")
    check(first.startswith("﻿") and "서울,가나상사,3,30000,6" in first, f"{lang}: csv content {first!r}")

    log = page.inner_text(".tn-excel-split-log")
    check(len(log) > 0, f"{lang}: result log shown")
    page.check("input[value=column]")
    page.check("input[value=xlsx]")
    page.screenshot(path=str(out_dir / f"screen-{lang}.png"), full_page=True)
    check(not errors, f"{lang}: page errors {errors}")
    page.close()
    return log


def main():
    tmp = pathlib.Path(tempfile.mkdtemp())
    sample = tmp / "sample.xlsx"
    make_sample(sample)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for lang in ("ko", "en", "ja"):
            print(lang, run_lang(browser, lang, sample, tmp).splitlines()[0])
        browser.close()
    print("output in", tmp)
    print("browser test:", "FAILED" if fails else "all passed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
