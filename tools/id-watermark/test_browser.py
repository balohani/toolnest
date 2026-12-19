"""Browser test for ToolNest ID Copy Watermark: loads index.html in headless Chromium (KO/EN/JA),
opens a sample card image, fills in the fields, blacks out an area, saves, and checks the JPG.
Run: python tools/id-watermark/test_browser.py   (needs playwright and Pillow)
Pass --shots to also save screenshots to docs/."""
import pathlib
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
P = ".tn-id-watermark-"
SHOTS = "--shots" in sys.argv
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
fails = []

FIELDS = {
    "ko": ("○○은행", "계좌 개설", "사본_○○은행_"),
    "en": ("ACME Bank", "account opening", "copy_ACME-Bank_"),
    "ja": ("○○銀行", "口座開設", "コピー_○○銀行_"),
}


def check(cond, msg):
    if not cond:
        fails.append(msg)
        print("FAIL:", msg)


def sample_card(path):
    """A clearly fake sample card (not any real ID design), 1600x1000, with EXIF to check it is dropped."""
    im = Image.new("RGB", (1600, 1000), (236, 242, 248))
    d = ImageDraw.Draw(im)
    f_big = ImageFont.truetype(FONT, 70, index=1)
    f = ImageFont.truetype(FONT, 52, index=1)
    d.rounded_rectangle((40, 40, 1560, 960), 40, outline=(120, 140, 170), width=6)
    d.text((100, 90), "신분증 견본 (SAMPLE)", font=f_big, fill=(30, 41, 59))
    d.rectangle((100, 260, 460, 720), fill=(203, 213, 225))
    d.text((190, 460), "사진", font=f, fill=(100, 116, 139))
    d.text((540, 300), "이름  홍길동", font=f, fill=(15, 23, 42))
    d.text((540, 420), "번호  900101-1234567", font=f, fill=(15, 23, 42))
    d.text((540, 540), "주소  ○○시 ○○구 견본로 1", font=f, fill=(15, 23, 42))
    d.text((540, 800), "이 카드는 테스트용 가짜 견본입니다", font=ImageFont.truetype(FONT, 36, index=1), fill=(100, 116, 139))
    exif = Image.Exif()
    exif[0x010F] = "TestCam"          # Make
    exif[0x0132] = "2026:12:20 10:00:00"
    im.save(path, quality=92, exif=exif)


def run_lang(browser, lang, card, tmp):
    page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2 if SHOTS else 1, accept_downloads=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((HERE / "index.html").as_uri() + "?lang=" + lang)
    page.wait_for_selector(P + "box")
    check(page.locator(P + "run").is_disabled(), f"{lang}: save disabled before a photo")

    # sample button: loads a fake card without any file
    page.locator(P + "drop button").nth(1).click()
    page.wait_for_selector(P + "stage canvas", state="visible")
    w0, h0 = page.evaluate("() => { const c = document.querySelector('" + P + "cv'); return [c.width, c.height]; }")
    check((w0, h0) == (1600, 1000), f"{lang}: sample card size {(w0, h0)}")
    check(not page.locator(P + "run").is_disabled(), f"{lang}: save enabled with sample")
    if SHOTS and lang == "ko":
        page.locator(P + "stage").screenshot(path=str(HERE / "docs" / "sample-ko.png"))

    page.set_input_files(P + "box input[type=file]", str(card))
    page.wait_for_selector(P + "stage canvas", state="visible")
    where, purpose, prefix = FIELDS[lang]
    inputs = page.locator(P + "box input[type=text]")
    inputs.nth(0).fill(where)
    inputs.nth(1).fill(purpose)
    page.locator(P + "box input[type=date]").fill("2026-12-20")

    # black out the number area: canvas is 1600x1000 -> number line around y=420..500, x=540..1300
    page.locator(P + "tools button").nth(0).click()
    cv = page.locator(P + "cv")
    cv.scroll_into_view_if_needed()
    page.wait_for_timeout(200)
    box = cv.bounding_box()
    def at(fx, fy):
        return box["x"] + box["width"] * fx, box["y"] + box["height"] * fy
    x1, y1 = at(0.55, 0.41)
    x2, y2 = at(0.82, 0.51)
    page.mouse.move(x1, y1)
    page.mouse.down()
    page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, steps=4)
    page.mouse.move(x2, y2, steps=4)
    page.mouse.up()
    check(not page.locator(P + "tools button").nth(1).is_disabled(), f"{lang}: undo enabled after a mask")
    page.locator(P + "tools button").nth(0).click()   # stop drawing

    if SHOTS:
        page.screenshot(path=str(HERE / "docs" / f"screen-{lang}.png"), full_page=True)

    with page.expect_download() as dl:
        page.locator(P + "run").click()
    d = dl.value
    name = d.suggested_filename
    check(name == prefix + "20261220.jpg", f"{lang}: file name {name}")
    out = pathlib.Path(tmp) / f"out-{lang}.jpg"
    d.save_as(out)
    im = Image.open(out)
    check(im.format == "JPEG", f"{lang}: output is JPEG")
    check(im.size == (1600, 1000), f"{lang}: size kept {im.size}")
    check(len(im.getexif()) == 0, f"{lang}: EXIF removed")
    px = im.convert("RGB").getpixel((int(1600 * 0.70), int(1000 * 0.47)))
    check(max(px) < 110, f"{lang}: blacked-out area is dark {px}")
    # watermark changed the background somewhere (compare with original background color)
    orig = Image.open(card).convert("RGB")
    diff = sum(1 for x in range(0, 1600, 40) for y in range(0, 1000, 40)
               if sum(abs(a - b) for a, b in zip(orig.getpixel((x, y)), im.convert("RGB").getpixel((x, y)))) > 60)
    check(diff > 15, f"{lang}: watermark visible ({diff} sample points changed)")
    check(page.locator(P + "msg.ok").count() == 1, f"{lang}: saved message shown")

    # rotate clears masks and swaps size
    page.locator(P + "tools button").nth(3).click()
    w, h = page.evaluate("() => { const c = document.querySelector('" + P + "cv'); return [c.width, c.height]; }")
    check((w, h) == (1000, 1600), f"{lang}: rotate swaps size {(w, h)}")
    check(page.locator(P + "tools button").nth(1).is_disabled(), f"{lang}: rotate clears masks")

    check(not errors, f"{lang}: page errors {errors}")
    if SHOTS and lang == "ko":
        # result image for the post
        im.convert("RGB").resize((800, 500)).save(HERE / "docs" / "result-ko.jpg", quality=88)
    page.close()


def main():
    with tempfile.TemporaryDirectory() as tmp:
        card = pathlib.Path(tmp) / "card.jpg"
        sample_card(card)
        if SHOTS:
            Image.open(card).resize((800, 500)).save(HERE / "docs" / "before-ko.jpg", quality=88)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for lang in ("ko", "en", "ja"):
                run_lang(browser, lang, card, tmp)
            browser.close()
    print("browser tests:", "FAILED " + str(len(fails)) if fails else "all passed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
