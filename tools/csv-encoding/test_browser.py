"""Browser test for ToolNest CSV Encoding Converter: loads index.html in headless Chromium in KO/EN/JA,
adds sample files, converts them and checks the downloaded bytes.
Run: python tools/csv-encoding/test_browser.py  (needs playwright; run make_testdata.py first if testdata/ is missing)
Pass --shots to also save screenshots to docs/."""
import pathlib
import sys
import tempfile

from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
TD = HERE / "testdata"
P = ".tn-csv-encoding-"
SHOTS = "--shots" in sys.argv
fails = []

KO = "이름,부서,금액,메모\r\n홍길동,영업팀,\"1,200,000\",연말정산 서류\r\n김똠햏,총무팀,35000,\"쉼표, 따옴표\"\"\"\r\n"
JA = "氏名,フリガナ,住所,備考\r\n山田太郎,ﾔﾏﾀﾞﾀﾛｳ,東京都港区～1-2-3,①㈱テスト\r\n佐藤花子,サトウハナコ,大阪府,髙橋﨑\r\n"


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def grab(page, item, d):
    link = page.locator(P + "item").nth(item).locator(P + "dl1")
    link.wait_for(state="visible", timeout=10000)
    with page.expect_download(timeout=10000) as info:
        link.click()
    dl = info.value
    out = pathlib.Path(d) / dl.suggested_filename
    dl.save_as(out)
    return dl.suggested_filename, out.read_bytes()


def pick_target(page, value):
    page.locator(f"{P}opt input[value={value}]").check()


with sync_playwright() as pw, tempfile.TemporaryDirectory() as d:
    browser = pw.chromium.launch()
    for lang in ["ko", "en", "ja"]:
        ctx = browser.new_context(viewport={"width": 390, "height": 1400}, accept_downloads=True,
                                  device_scale_factor=2 if SHOTS else 1)
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
        title = page.locator(P + "t").inner_text()
        check({"ko": "CSV 인코딩", "en": "CSV Encoding", "ja": "CSV文字コード"}[lang] in title, f"{lang}: title {title}")
        run = page.locator(P + "run")

        # no file -> message
        run.click()
        check(page.locator(P + "log").inner_text().strip() != "", f"{lang}: empty input message")

        # 1. Korean CP949 + Japanese Shift_JIS together
        page.locator("input[type=file]").set_input_files([str(TD / "ko_cp949.csv"), str(TD / "ja_sjis.csv")])
        page.wait_for_function(f"document.querySelectorAll('{P}item').length === 2")
        sels = page.locator(P + "enc select")
        check(sels.nth(0).input_value() == "cp949", f"{lang}: ko detected cp949 ({sels.nth(0).input_value()})")
        check(sels.nth(1).input_value() == "shift_jis", f"{lang}: ja detected sjis ({sels.nth(1).input_value()})")
        pv0 = page.locator(P + "pv").nth(0).inner_text()
        check("홍길동" in pv0, f"{lang}: ko preview readable")
        check("山田太郎" in page.locator(P + "pv").nth(1).inner_text(), f"{lang}: ja preview readable")

        # wrong encoding chosen by hand -> garbled preview, back to cp949
        sels.nth(0).select_option("shift_jis")
        check("홍길동" not in page.locator(P + "pv").nth(0).inner_text(), f"{lang}: manual change re-decodes")
        sels.nth(0).select_option("cp949")

        pick_target(page, "utf8bom")
        run.click()
        name0, b0 = grab(page, 0, d)
        name1, b1 = grab(page, 1, d)
        check(name0 == "ko_cp949_utf8-bom.csv", f"{lang}: name {name0}")
        check(b0 == b"\xef\xbb\xbf" + KO.encode("utf-8"), f"{lang}: ko -> utf8 bom bytes")
        check(b1 == b"\xef\xbb\xbf" + JA.encode("utf-8"), f"{lang}: ja -> utf8 bom bytes")
        check(page.locator(P + "dla").is_visible(), f"{lang}: download all shown for 2 files")
        check(page.locator(P + "sum").is_visible(), f"{lang}: summary shown")
        if SHOTS and lang in ("ko", "ja", "en"):
            (HERE / "docs").mkdir(exist_ok=True)
            page.locator(P + "box").screenshot(path=str(HERE / "docs" / f"screen-{lang}.png"))

        # 2. remove the Japanese file, convert Korean to Shift_JIS -> Hangul unmappable warning
        page.locator(P + "rm").nth(1).click()
        check(page.locator(P + "item").count() == 1, f"{lang}: remove works")
        pick_target(page, "sjis")
        check(not page.locator(P + "dl1").first.is_visible(), f"{lang}: changing target hides old download")
        run.click()
        _, b2 = grab(page, 0, d)
        res = page.locator(P + "res").first.inner_text()
        check("?" in res and "홍" in res, f"{lang}: unmappable hangul reported ({res[:80]})")
        check(b2.count(b"?") > 10, f"{lang}: hangul became ?")

        # 3. back to cp949 from utf-8 file, CRLF -> LF
        page.locator(P + "rm").first.click()
        page.locator("input[type=file]").set_input_files([str(TD / "ko_utf8bom.csv")])
        page.wait_for_function(f"document.querySelectorAll('{P}item').length === 1")
        pick_target(page, "cp949")
        page.locator(f"{P}eol input[value=lf]").check()
        run.click()
        name3, b3 = grab(page, 0, d)
        check(b3 == KO.replace("\r\n", "\n").encode("cp949"), f"{lang}: utf8 bom -> cp949 LF bytes")
        check(name3.endswith("_cp949.csv"), f"{lang}: cp949 name {name3}")

        # 4. same encoding -> "already" note
        pick_target(page, "utf8bom")
        page.locator(f"{P}eol input[value=keep]").check()
        run.click()
        _, b4 = grab(page, 0, d)
        check(b4 == (TD / "ko_utf8bom.csv").read_bytes(), f"{lang}: utf8 bom -> utf8 bom unchanged")
        check(page.locator(P + "res").first.inner_text().strip() != "", f"{lang}: already-note shown")

        # 5. emoji to cp949, en cp1252 to utf8, empty file
        page.locator(P + "rm").first.click()
        page.locator("input[type=file]").set_input_files([str(TD / "emoji_utf8.csv"), str(TD / "en_cp1252.csv"), str(TD / "empty.csv")])
        page.wait_for_function(f"document.querySelectorAll('{P}item').length === 3")
        check(page.locator(P + "enc select").nth(1).input_value() == "windows-1252", f"{lang}: cp1252 detected")
        pick_target(page, "cp949")
        run.click()
        res5 = page.locator(P + "res").first.inner_text()
        check("🎂" in res5 and "👍" in res5, f"{lang}: emoji listed")
        _, b5 = grab(page, 2, d)
        check(b5 == b"", f"{lang}: empty file stays empty")
        pick_target(page, "utf8")
        run.click()
        _, b6 = grab(page, 1, d)
        check(b6.decode("utf-8").startswith("name,city,note\r\nJosé Álvarez"), f"{lang}: cp1252 -> utf8")

        # layout: no horizontal overflow on a phone
        sw = page.evaluate("document.documentElement.scrollWidth")
        check(sw <= 390, f"{lang}: no horizontal scroll ({sw})")
        check(not errors, f"{lang}: page errors {errors}")
        print(f"{lang}: done")
        ctx.close()
    browser.close()

print("PASS" if not fails else f"{len(fails)} failures")
sys.exit(1 if fails else 0)
