"""Browser test for ToolNest VCF to Excel: loads index.html in headless Chromium (KO/EN/JA),
opens a fake .vcf file, checks the preview, saves the Excel file and reads it back with openpyxl.
Run: python tools/vcf-to-excel/test_browser.py   (needs playwright, Pillow, openpyxl)
Pass --shots to also save the post images to docs/ (step screenshots with red boxes, demo GIF,
before/after images)."""
import io
import pathlib
import sys
import tempfile

import openpyxl
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
DOCS = HERE / "docs"
P = ".tn-vcf-to-excel-"
SHOTS = "--shots" in sys.argv
SHOT_LANGS = ("ko", "ja", "en")
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
FONT_R = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
RED = (229, 57, 53)
W = 420
fails = []


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def qp(s):
    return "".join("=%02X" % b for b in s.encode("utf-8"))


# Fake contacts only (names are common placeholders, numbers in unused ranges / example.com).
PEOPLE = {
    "ko": [("홍", "길동", "01012345678", "0212345678", "hong@example.com", "견본상사", ""),
           ("김", "견본", "+82 10-2345-6789", "", "", "", "1990-04-01"),
           ("이", "영희", "010 3456 7890", "", "younghee@example.com", "견본전자", ""),
           ("박", "철수", "010-9876-5432", "", "", "", ""),
           ("최", "민수", "01055556666", "031-123-4567", "", "견본건설", ""),
           ("정", "수진", "010-7777-8888", "", "sujin@example.com", "", ""),
           ("강", "하늘", "01022223333", "", "", "", "1995-12-25"),
           ("윤", "서연", "010-4444-1234", "", "", "", "")],
    "ja": [("山田", "太郎", "09012345678", "0312345678", "taro@example.com", "見本商事", ""),
           ("佐藤", "花子", "+81 80-2345-6789", "", "", "", "1990-04-01"),
           ("鈴木", "一郎", "070 3456 7890", "", "ichiro@example.jp", "見本電機", ""),
           ("高橋", "次郎", "090-9876-5432", "", "", "", ""),
           ("田中", "美咲", "08055556666", "06-1234-5678", "", "見本建設", ""),
           ("伊藤", "健", "090-7777-8888", "", "ken@example.jp", "", ""),
           ("渡辺", "陽菜", "08022223333", "", "", "", "1995-12-25"),
           ("中村", "翔", "090-4444-1234", "", "", "", "")],
    "en": [("Doe", "John", "(555) 010-1234", "555-010-5678", "john@example.com", "Sample Co.", ""),
           ("Roe", "Jane", "+1 555 010 2222", "", "", "", "1990-04-01"),
           ("Smith", "Alex", "555-010-3333", "", "alex@example.com", "", "")],
}


def fake_vcf(lang):
    """Old-Android style vCard 2.1 (QUOTED-PRINTABLE) with one duplicate card, like a real phone export."""
    out = []
    people = PEOPLE[lang] + [PEOPLE[lang][-1]]
    for fam, giv, cell, home, mail, org, bday in people:
        full = fam + (" " if lang != "ko" else "") + giv if lang != "en" else giv + " " + fam
        out += ["BEGIN:VCARD", "VERSION:2.1",
                "N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:%s;%s;;;" % (qp(fam), qp(giv)),
                "FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:%s" % qp(full),
                "TEL;CELL:" + cell]
        if home:
            out.append(("TEL;HOME:" if lang != "ko" or home.startswith("02") else "TEL;WORK:") + home)
        if mail:
            out.append("EMAIL;HOME:" + mail)
        if org:
            out.append("ORG;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:" + qp(org))
        if bday:
            out.append("BDAY:" + bday)
        out.append("END:VCARD")
    return "\r\n".join(out) + "\r\n"


FILE_NAME = {"ko": "연락처.vcf", "ja": "連絡先.vcf", "en": "contacts.vcf"}
SAVE_PREFIX = {"ko": "연락처_", "ja": "連絡先_", "en": "contacts_"}


def font(size, bold=True):
    return ImageFont.truetype(FONT if bold else FONT_R, size, index=1 if bold else 1)


def mark(png_bytes, boxes, path):
    """Red box (3 px) + red circled number next to each box. boxes: [(n, (x, y, w, h))] in CSS px (scale 1)."""
    im = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    d = ImageDraw.Draw(im)
    f = font(20)
    for n, (x, y, w, h) in boxes:
        x0, y0, x1, y1 = x - 4, y - 4, x + w + 4, y + h + 4
        d.rectangle((x0, y0, x1, y1), outline=RED, width=3)
        r = 15
        cx = max(r + 2, x0 - r - 4) if x0 - 2 * r - 6 > 0 else min(im.width - r - 2, x1 + r + 4)
        cy = max(r + 2, y0 + r)
        if x0 - 2 * r - 6 <= 0 and x1 + 2 * r + 6 >= im.width:
            cx, cy = x0 + r + 2, max(r + 2, y0 - r - 4)
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=RED)
        d.text((cx, cy), str(n), font=f, fill=(255, 255, 255), anchor="mm")
    im.save(path, "JPEG", quality=85, optimize=True)


def box_of(page, sel):
    b = page.locator(sel).first.bounding_box()
    return (b["x"], b["y"], b["width"], b["height"])


def run_lang(browser, lang, tmp):
    page = browser.new_page(viewport={"width": W, "height": 860}, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
    page.wait_for_selector(P + "box")
    check(not page.locator(P + "run").is_visible(), f"{lang}: save button hidden before a file")
    shot = SHOTS and lang in SHOT_LANGS
    frames = []

    def frame(n=1):
        if shot:
            png = page.screenshot()
            for _ in range(n):
                frames.append(png)

    if shot:
        mark(page.screenshot(), [(1, box_of(page, P + "pick"))], DOCS / f"step-1-{lang}.jpg")
    frame(4)

    # wrong file type
    bad = tmp / "list.csv"
    bad.write_text("name,phone\nA,010\n", encoding="utf-8")
    page.set_input_files(P + "drop input", str(bad))
    page.wait_for_timeout(200)
    check(page.locator(P + "log").inner_text().strip() != "", f"{lang}: CSV rejected with a message")

    # real flow with a fake phone export
    vcf = tmp / FILE_NAME[lang]
    vcf.write_text(fake_vcf(lang), encoding="utf-8")
    page.set_input_files(P + "drop input", str(vcf))
    page.wait_for_selector(P + "run", state="visible")
    n = len(PEOPLE[lang])
    sum_text = page.locator(P + "sum").inner_text()
    check(str(n) in sum_text, f"{lang}: summary shows {n} contacts: {sum_text!r}")
    check(page.locator(P + "log").inner_text().strip() == "", f"{lang}: error cleared after a good file")
    head = page.locator(P + "tbl th").all_inner_texts()
    check(len(head) >= 4, f"{lang}: preview header {head}")
    first = page.locator(P + "tbl tr").nth(1).locator("td").all_inner_texts()
    want_name = {"ko": "홍길동", "ja": "山田 太郎", "en": "John Doe"}[lang]
    check(first and first[0] == want_name, f"{lang}: first name decoded from QP: {first}")
    if lang == "ko":
        check("010-1234-5678" in first, f"ko: number formatted in preview {first}")
    if lang == "ja":
        check("090-1234-5678" in first, f"ja: number formatted in preview {first}")
    frame(3)
    if shot:
        page.evaluate("window.scrollTo(0, 0)")
        b = box_of(page, P + "sum")
        mark(page.screenshot(), [(2, b)], DOCS / f"step-2-{lang}.jpg")

    # option: formatting off shows the original
    page.locator(P + "opts input").nth(0).uncheck()
    first_raw = page.locator(P + "tbl tr").nth(1).locator("td").all_inner_texts()
    if lang != "en":
        check(first_raw != first, f"{lang}: unformatted preview differs")
    frame(2)
    page.locator(P + "opts input").nth(0).check()
    frame(2)
    # option: duplicates kept -> one more row in the count
    page.locator(P + "opts input").nth(1).uncheck()
    check(str(n + 1) in page.locator(P + "sum").inner_text(), f"{lang}: duplicate kept when option off")
    page.locator(P + "opts input").nth(1).check()
    if shot:
        page.locator(P + "opts").scroll_into_view_if_needed()
        page.evaluate("window.scrollBy(0, -120)")
        mark(page.screenshot(), [(3, box_of(page, P + "opts"))], DOCS / f"step-3-{lang}.jpg")

    # save
    page.locator(P + "run").scroll_into_view_if_needed()
    frame(2)
    with page.expect_download() as dl_info:
        page.locator(P + "run").click()
    dl = dl_info.value
    out = tmp / dl.suggested_filename
    dl.save_as(out)
    check(dl.suggested_filename.startswith(SAVE_PREFIX[lang]) and dl.suggested_filename.endswith(".xlsx"), f"{lang}: file name {dl.suggested_filename}")
    page.wait_for_selector(P + "ok", state="visible")
    frame(6)
    if shot:
        page.evaluate("window.scrollBy(0, 160)")
        b1 = box_of(page, P + "run")
        b2 = box_of(page, P + "ok")
        mark(page.screenshot(), [(4, (b1[0], b1[1], b1[2], b2[1] + b2[3] - b1[1]))], DOCS / f"step-4-{lang}.jpg")

    wb = openpyxl.load_workbook(out)
    ws = wb.active
    rows = [[c.value for c in r] for r in ws.iter_rows()]
    check(len(rows) == n + 1, f"{lang}: xlsx has header + {n} rows, got {len(rows)}")
    check(rows[1][0] == want_name, f"{lang}: xlsx first name {rows[1][0]}")
    phone_cells = [c for c in rows[1] if isinstance(c, str) and c.startswith("0")]
    if lang != "en":
        check(phone_cells, f"{lang}: phone kept as text with leading 0: {rows[1]}")
    check(ws.freeze_panes == "A2", f"{lang}: header row frozen")
    check(not errors, f"{lang}: page errors {errors}")

    if shot:
        # demo GIF
        imgs = [Image.open(io.BytesIO(p)).convert("RGB") for p in frames]
        imgs = [im.resize((W, int(im.height * W / im.width))) for im in imgs]
        pal = [im.convert("P", palette=Image.ADAPTIVE, colors=128) for im in imgs]
        pal[0].save(DOCS / f"demo-{lang}.gif", save_all=True, append_images=pal[1:], duration=280, loop=0, optimize=True)
        render_before(browser, lang, vcf.read_text(encoding="utf-8"))
        render_after(browser, lang, rows)
        render_export(browser, lang)
    page.close()


EXPORT = {
    "en": ("Make a VCF file on your phone", [
        ("iPhone", ["Contacts app", "Lists", "Touch and hold All Contacts", "Export"]),
        ("Android", ["Contacts app", "Menu", "Export", "Choose where to save"])],
        "Menu names can differ a little by phone model and version."),
    "ko": ("휴대폰에서 VCF 파일 만들기", [
        ("갤럭시", ["연락처 앱", "︙ 옵션 더보기", "설정", "연락처 내보내기", "내보내기"]),
        ("아이폰", ["연락처 앱", "목록", "모든 연락처 길게 누르기", "내보내기"])],
        "메뉴 이름은 기종과 버전에 따라 조금 다를 수 있습니다."),
    "ja": ("スマホでVCFファイルを作る", [
        ("iPhone", ["連絡先アプリ", "リスト", "すべての連絡先を長押し", "書き出す"]),
        ("Android", ["連絡先アプリ", "メニュー", "エクスポート", "保存先を選ぶ"])],
        "メニュー名は機種やバージョンによって少し違うことがあります。"),
}


def render_export(browser, lang):
    if lang not in EXPORT:
        return
    title, flows, note = EXPORT[lang]
    blocks = ""
    for phone, steps in flows:
        chips = "<span style='color:#9ca3af;margin:0 4px'>→</span>".join(
            f"<span style='display:inline-block;margin:4px 0;padding:6px 10px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a'>{x}</span>" for x in steps)
        blocks += f"<div style='margin:0 0 14px'><div style='font-weight:700;margin:0 0 6px;color:#111827'>{phone}</div><div style='line-height:2.1'>{chips}</div></div>"
    html = ("<html><body style='margin:0;background:#fff;font-family:Noto Sans CJK KR,Noto Sans CJK JP,sans-serif;font-size:15px'>"
            f"<div id='g' style='width:400px;padding:16px;border:1px solid #e5e7eb;border-radius:12px'>"
            f"<div style='font-size:17px;font-weight:700;margin:0 0 12px'>{title}</div>{blocks}"
            f"<div style='font-size:12px;color:#6b7280'>{note}</div></div></body></html>")
    pg = browser.new_page(viewport={"width": 440, "height": 600}, device_scale_factor=2)
    pg.set_content(html)
    pg.locator("#g").screenshot(path=str(DOCS / f"export-{lang}.png"))
    Image.open(DOCS / f"export-{lang}.png").convert("RGB").save(DOCS / f"export-{lang}.jpg", "JPEG", quality=85)
    (DOCS / f"export-{lang}.png").unlink()
    pg.close()


def render_before(browser, lang, text):
    """What the .vcf looks like opened in a plain text editor (the problem)."""
    cap = {"ko": "연락처.vcf - 메모장으로 연 모습", "ja": "連絡先.vcf をメモ帳で開いたところ", "en": "contacts.vcf in a text editor"}[lang]
    lines = text.splitlines()[:16]
    html = ("<html><body style='margin:0;background:#fff;font-family:Noto Sans CJK KR,sans-serif'>"
            "<div style='width:640px;border:1px solid #cbd5e1'>"
            f"<div style='background:#f1f5f9;padding:8px 12px;font-size:15px;color:#334155'>{cap}</div>"
            "<pre style='margin:0;padding:12px;font:14px/1.5 monospace;color:#111827;white-space:pre-wrap;word-break:break-all'>"
            + "\n".join(lines) + "\n...</pre></div></body></html>")
    pg = browser.new_page(viewport={"width": 642, "height": 400})
    pg.set_content(html)
    pg.locator("div").first.screenshot(path=str(DOCS / f"before-{lang}.png"))
    Image.open(DOCS / f"before-{lang}.png").convert("RGB").save(DOCS / f"before-{lang}.jpg", "JPEG", quality=85)
    (DOCS / f"before-{lang}.png").unlink()
    pg.close()


def render_after(browser, lang, rows):
    """The saved sheet drawn as a spreadsheet grid (A, B, C... and row numbers)."""
    cols = len(rows[0])
    letters = [chr(65 + i) for i in range(cols)]
    cell = "border:1px solid #d1d5db;padding:5px 8px;white-space:nowrap;font-size:14px"
    h = "<tr><th style='%s;background:#f3f4f6'></th>" % cell + "".join(f"<th style='{cell};background:#f3f4f6;color:#6b7280;font-weight:400'>{x}</th>" for x in letters) + "</tr>"
    body = ""
    for i, r in enumerate(rows[:9]):
        style = cell + (";background:#eff6ff;font-weight:700" if i == 0 else "")
        body += f"<tr><td style='{cell};background:#f3f4f6;color:#6b7280;text-align:center'>{i + 1}</td>" + "".join(f"<td style='{style}'>{'' if v is None else v}</td>" for v in r) + "</tr>"
    name = {"ko": "연락처_20261225.xlsx", "ja": "連絡先_20261225.xlsx", "en": "contacts_20261225.xlsx"}[lang]
    html = ("<html><body style='margin:0;background:#fff;font-family:Noto Sans CJK KR,Noto Sans CJK JP,sans-serif'>"
            f"<div id='g' style='display:inline-block;border:1px solid #cbd5e1'><div style='background:#166534;color:#fff;padding:7px 12px;font-size:15px'>{name}</div>"
            f"<table style='border-collapse:collapse'>{h}{body}</table></div></body></html>")
    pg = browser.new_page(viewport={"width": 1400, "height": 600})
    pg.set_content(html)
    pg.locator("#g").screenshot(path=str(DOCS / f"after-{lang}.png"))
    im = Image.open(DOCS / f"after-{lang}.png").convert("RGB")
    # keep it readable on a phone: crop to the first 6 columns' width if very wide
    if im.width > 900:
        im = im.crop((0, 0, 900, im.height))
    im.save(DOCS / f"after-{lang}.jpg", "JPEG", quality=88)
    (DOCS / f"after-{lang}.png").unlink()
    pg.close()


def main():
    DOCS.mkdir(exist_ok=True)
    with sync_playwright() as p, tempfile.TemporaryDirectory() as td:
        browser = p.chromium.launch()
        for lang in ("ko", "en", "ja"):
            sub = pathlib.Path(td) / lang
            sub.mkdir()
            run_lang(browser, lang, sub)
        browser.close()
    print("browser test:", "FAILED" if fails else "passed", f"({len(fails)} failures)")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
