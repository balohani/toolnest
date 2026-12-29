"""Browser test: main flow in three languages, PDF, print pages, limits. Also makes the post images in docs/."""
import pathlib, re
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).parent; DOCS = HERE / "docs"; URL = "file://" + str(HERE / "index.html")
L = {
 "ko": dict(font="Noto Sans CJK KR", h1="멀리서 볼수록 글자가 커야 합니다", rows=[("5m", "4cm", 4), ("10m", "8cm", 8), ("20m", "17cm", 17), ("30m", "25cm", 25)], ch="임", fr="{} 밖",
   h2="‘임대’와 전화번호를 뽑을 때", one="한 장에 한 글자씩", n1="15장", two="이 툴로 (10m용)", n2="2장", s="임대0100000000", dash="임대010-0000-0000",
   h3="종이보다 큰 글자는 이렇게 붙입니다", c1="점선을 자르고", c2="흰 테두리 위에 겹치면", c3="한 글자가 됩니다"),
 "en": dict(font="Noto Sans CJK JP", h1="The farther away, the bigger the letters", rows=[("15 ft", "1.5 in", 1.5*2.54), ("30 ft", "3 in", 3*2.54), ("60 ft", "6 in", 6*2.54), ("100 ft", "10 in", 25.4)], ch="A", fr="{} away",
   h2="Printing FOR LEASE and a phone number", one="One letter per sheet", n1="16 sheets", two="This tool (30 ft)", n2="3 sheets", dash="FORLEASE555-0100",
   h3="Joining a letter bigger than the paper", c1="Cut the dotted line", c2="Overlap the white edge", c3="One big letter"),
 "ja": dict(font="Noto Sans CJK JP", h1="遠くから読むほど、大きな文字が必要です", rows=[("5m", "4cm", 4), ("10m", "8cm", 8), ("20m", "17cm", 17), ("30m", "25cm", 25)], ch="休", fr="{}先",
   h2="「テナント募集」と電話番号を印刷すると", one="1枚に1文字ずつ", n1="18枚", two="このツール(10m用)", n2="2枚", dash="テナント募集00-0000-0000",
   h3="用紙より大きい文字の貼り方", c1="点線を切る", c2="白いふちに重ねる", c3="1つの文字になる"),
}
def svg(l, body, h=600): return f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="900" height="{h}" viewBox="0 0 900 {h}" font-family="{L[l]["font"]}" fill="#15130c"><rect width="900" height="{h}" fill="#f1eee2"/>{body}</svg>'
def tx(x, y, s, px, w=800, a="start", c="#15130c"): return f'<text x="{x}" y="{y}" font-size="{px}" font-weight="{w}" text-anchor="{a}" fill="{c}">{s}</text>'
def shot(pg, l, name, html, h=600):
    pg.set_viewport_size({"width": 900, "height": h}); pg.set_content(html); pg.screenshot(path=str(DOCS / f"{name}-{l}.jpg"), type="jpeg", quality=88)
with sync_playwright() as p:
    b = p.chromium.launch()
    for l, d in L.items():
        ctx = b.new_context(viewport={"width": 420, "height": 900}, device_scale_factor=2, accept_downloads=True); g = ctx.new_page(); errs = []
        g.on("pageerror", lambda e: errs.append(str(e))); reqs = []; g.on("request", lambda r: reqs.append(r.url) if r.url.startswith("http") else None)
        g.goto(URL + "?lang=" + l); g.wait_for_timeout(200)
        pages = lambda: g.evaluate("document.querySelector('#toolnest-big-letter-print').__pages()?.pages.length ?? 0")
        assert pages() == int(re.search(r"\d+", d["n2"])[0]), pages()
        for i in range(4):  # every distance: the PDF has as many pages as promised
            g.locator("[data-r=far] label").nth(i).click(); n = pages()
            with g.expect_download() as dl: g.click("[data-a=save]")
            data = pathlib.Path(dl.value.path()).read_bytes(); assert data.count(b"/Type/Page/") == n and data[:5] == b"%PDF-"
        # print: stop the real dialog, then count the sheets handed to the printer
        g.evaluate("""()=>{window.__n=0;const o=document.createElement.bind(document);document.createElement=t=>{const e=o(t);if(t==='iframe')setTimeout(()=>{e.contentWindow.print=()=>{window.__n=e.contentDocument.images.length;window.__html=e.contentDocument.documentElement.outerHTML}},0);return e}}""")
        n = pages(); g.click("[data-a=print]"); g.wait_for_function("window.__n>0"); assert g.evaluate("window.__n") == n
        q = ctx.new_page(); q.set_content(g.evaluate("window.__html")); out = q.pdf(prefer_css_page_size=True); assert len(re.findall(rb"/Type\s*/Page\b(?!s)", out)) == n; q.close()
        g.reload(); assert pages() == n  # remembered
        h = g.locator("input[inputmode=decimal]")
        for bad in ["", "0", "abc", "9999", "-3"]: h.fill(bad); assert pages() == 0 and g.inner_text(".e") and g.locator("[data-a=save]").is_disabled()
        h.fill("40" if l == "en" else "100"); assert pages() == 0 and "60" in g.inner_text(".e")
        h.fill("８" if l != "en" else "3"); assert pages() > 0
        t = g.locator("input.t"); t.nth(0).fill('<img src=x onerror=alert(1)>'); t.nth(1).fill(""); assert g.locator("#toolnest-big-letter-print img").count() == 0
        t.nth(0).fill("  "); assert pages() == 0
        # the screen to fill in, with step numbers
        g.evaluate("localStorage.clear();scrollTo(0,0);history.scrollRestoration='manual'"); g.reload(); g.wait_for_timeout(200); g.evaluate("scrollTo(0,0);document.querySelector('.lang').style.visibility='hidden'")
        box = {k: g.locator(s).first.bounding_box() for k, s in {"1": "input.t", "2": "[data-r=far]", "3": ".z"}.items()}
        g.evaluate("""b=>{for(const k in b){const r=b[k],e=document.createElement('div');e.style.cssText=`position:absolute;left:${r.x-4}px;top:${r.y+scrollY-4}px;width:${r.width+8}px;height:${r.height+8}px;border:3px solid #e53935;border-radius:10px;box-sizing:border-box`;e.innerHTML=`<b style="position:absolute;right:-8px;top:-15px;width:28px;height:28px;border-radius:50%;background:#e53935;color:#fff;font:800 17px/28px sans-serif;text-align:center">${k}</b>`;document.body.appendChild(e)}}""", box)
        y = g.locator(".y").bounding_box(); g.screenshot(path=str(DOCS / f"screen-{l}.jpg"), type="jpeg", quality=85, full_page=True, clip={"x": 0, "y": y["y"] - 8, "width": 420, "height": y["height"] + 16})
        assert not errs and not reqs, (errs, reqs)
        # drawings
        d2 = ctx.browser.new_context(device_scale_factor=1).new_page(); s = tx(450, 74, d["h1"], 40, 900, "middle"); k = 9.2
        pw, ph = (21.59, 27.94) if l == "en" else (21, 29.7); base = 470; x = 40; f = {"ko": .92, "ja": .92, "en": .73}[l]
        for i, (far, hgt, cm) in enumerate(d["rows"]):
            w = [150, 180, 220, 270][i]; cx = x + w / 2
            s += tx(cx, base - (cm * k * .1 if l != "en" else 0), d["ch"], cm * k / f, 900, "middle", "#d3140c" if i == 1 else "#15130c") + tx(cx, base + 52, hgt, 32, 900, "middle") + tx(cx, base + 92, d["fr"].format(far), 26, 500, "middle", "#5b5545"); x += w
        s += f'<path d="M40 {base+8}H860" stroke="#15130c" stroke-width="4"/>'
        shot(d2, l, "distance", svg(l, s))
        def sheet(x, y, w, h, extra=""): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" stroke="#15130c" stroke-width="2"/>' + extra
        s = tx(450, 70, d["h2"], 36, 900, "middle") + tx(40, 140, d["one"], 28) + tx(860, 140, d["n1"], 38, 900, "end", "#c8201a"); c = list(d["dash"]); per = 9
        for i, ch in enumerate(c): r, q2 = divmod(i, per); s += sheet(40 + q2 * 91.5, 160 + r * 104, 66 if 0 else 70, 96, tx(75 + q2 * 91.5, 160 + r * 104 + 66, ch, 50, 900, "middle"))
        assert len(c) == int(re.search(r"\d+", d["n1"])[0])
        s += tx(40, 432, d["two"], 28) + tx(860, 432, d["n2"], 38, 900, "end", "#1257c9")
        g.locator("canvas").evaluate("e=>e.scrollIntoView()"); url = g.evaluate("document.querySelector('canvas').toDataURL()"); ar = g.evaluate("(()=>{const c=document.querySelector('canvas');return c.width/c.height})()"); iw = min(820, 225 * ar)
        s += f'<image href="{url}" x="{450-iw/2}" y="452" width="{iw}" height="{iw/ar}"/>'
        shot(d2, l, "sheets", svg(l, s, 720), 720)
        ch = d["ch"]; fs = 250 if l != "en" else 290; by = 408; s = tx(450, 74, d["h3"], 38, 900, "middle")
        def half(id, x, y, side, W=130, H=250, m=14):
            cx = x + W - m if side == "L" else x + m; r = (x + m if side == "L" else x + m, W - 2 * m)
            return f'<clipPath id="{id}"><rect x="{r[0]}" y="{y+m}" width="{r[1]}" height="{H-2*m}"/></clipPath>' + sheet(x, y, W, H) + f'<g clip-path="url(#{id})">' + tx(cx, by, ch, fs * .82, 900, "middle") + "</g>" + (f'<path d="M{x+W-m} {y}V{y+H}" stroke="#c8201a" stroke-width="4" stroke-dasharray="9 7"/>' if side == "L" else "")
        s += half("a", 26, 210, "L") + half("b", 172, 210, "R") + f'<g>{half("d", 474, 210, "R")}<clipPath id="k"><rect x="346" y="200" width="128" height="280"/></clipPath></g>'
        s += '<g transform="translate(0 0)">' + f'<clipPath id="cc"><rect x="356" y="210" width="116" height="250"/></clipPath><g clip-path="url(#cc)" transform="translate(-6 -14) rotate(-3 414 335)">{half("e", 356, 210, "L").replace("#c8201a", "none")}</g></g>'
        s += f'<rect x="644" y="210" width="230" height="250" fill="#fff" stroke="#15130c" stroke-width="2"/><path d="M759 210V460" stroke="#c9c3b0" stroke-width="2"/>' + tx(759, by, ch, fs * .82, 900, "middle")
        for cx, k2 in ((164, "c1"), (478, "c2"), (759, "c3")): s += tx(cx, 520, d[k2], 25, 700, "middle")
        for ax in (314, 616): s += f'<path d="M{ax} 335h18m-9-9l9 9l-9 9" fill="none" stroke="#15130c" stroke-width="5"/>'
        shot(d2, l, "join", svg(l, s)); print(l, "ok"); ctx.close()
    b.close()
