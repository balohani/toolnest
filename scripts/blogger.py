#!/usr/bin/env python3
"""ToolNest <-> Blogger API v3 helper. Standard library only.

Commands
  drafts  [--run RUN_ID]   Upload every not-yet-uploaded item of a post package as a DRAFT.
  publish --run RUN_ID     Publish the drafts of one package with an English permalink.
  check                    Verify credentials and print the three blog IDs.
  labels                   Give every live post one category label, plus its sub-category if any (see state/categories.json).

Credentials come from environment variables (GitHub Actions secrets):
  BLOGGER_CLIENT_ID, BLOGGER_CLIENT_SECRET, BLOGGER_REFRESH_TOKEN

Post package layout (written by the scheduled Claude run):
  posts/<run_id>/meta.json
  posts/<run_id>/<file>.html   (one per item)

meta.json
  {"run_id": "...", "items": [
     {"key": "tool", "lang": "ko", "file": "ko-tool.html", "slug": "word-counter",
      "title": "...", "labels": ["..."]}, ...]}

Upload state is kept in state/blogger.json so nothing is uploaded or published twice.
"""
import argparse
import json
import os
import pathlib
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
STATE = ROOT / "state" / "blogger.json"
BLOGS = {
    "ko": "https://toolnest-kr.blogspot.com/",
    "en": "https://toolnest-en.blogspot.com/",
    "ja": "https://toolnest-jp.blogspot.com/",
}
API = "https://www.googleapis.com/blogger/v3"


def token():
    need = ["BLOGGER_CLIENT_ID", "BLOGGER_CLIENT_SECRET", "BLOGGER_REFRESH_TOKEN"]
    missing = [k for k in need if not os.environ.get(k)]
    if missing:
        sys.exit("missing secrets: " + ", ".join(missing))
    body = urllib.parse.urlencode({
        "client_id": os.environ["BLOGGER_CLIENT_ID"],
        "client_secret": os.environ["BLOGGER_CLIENT_SECRET"],
        "refresh_token": os.environ["BLOGGER_REFRESH_TOKEN"],
        "grant_type": "refresh_token",
    }).encode()
    with urllib.request.urlopen("https://oauth2.googleapis.com/token", body) as r:
        return json.load(r)["access_token"]


def call(tok, method, path, data=None, query=None):
    url = API + path
    if query:
        url += "?" + urllib.parse.urlencode(query)
    req = urllib.request.Request(url, method=method)
    req.add_header("Authorization", "Bearer " + tok)
    payload = None
    if data is not None:
        payload = json.dumps(data).encode()
        req.add_header("Content-Type", "application/json")
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, payload) as r:
                raw = r.read()
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")
            if e.code in (429, 500, 503) and attempt < 2:
                time.sleep(5 * (attempt + 1))
                continue
            sys.exit(f"Blogger API {method} {path} -> {e.code}: {msg}")


def blog_ids(tok):
    return {lang: call(tok, "GET", "/blogs/byurl", query={"url": url})["id"]
            for lang, url in BLOGS.items()}


def load_state():
    return json.loads(STATE.read_text("utf-8")) if STATE.exists() else {}


def save_state(state):
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", "utf-8")


def packages(run=None):
    base = ROOT / "posts"
    dirs = [base / run] if run else sorted(p for p in base.iterdir() if (p / "meta.json").exists())
    for d in dirs:
        meta = json.loads((d / "meta.json").read_text("utf-8"))
        yield d, meta


def cmd_check(_):
    tok = token()
    for lang, bid in blog_ids(tok).items():
        print(f"{lang}: {BLOGS[lang]} -> blog id {bid}")


def cmd_drafts(args):
    tok = token()
    ids = blog_ids(tok)
    state = load_state()
    for d, meta in packages(args.run):
        run = state.setdefault(meta["run_id"], {})
        for it in meta["items"]:
            k = f'{it["key"]}-{it["lang"]}'
            if k in run:
                continue
            html = (d / it["file"]).read_text("utf-8")
            post = call(tok, "POST", f'/blogs/{ids[it["lang"]]}/posts',
                        {"title": it["title"], "content": html, "labels": it.get("labels", [])},
                        {"isDraft": "true"})
            run[k] = {"blog_id": ids[it["lang"]], "post_id": post["id"], "status": "draft",
                      "slug": it["slug"], "title": it["title"],
                      "edit_url": f'https://www.blogger.com/blog/post/edit/{ids[it["lang"]]}/{post["id"]}'}
            save_state(state)
            print(f'draft {meta["run_id"]} {k}: post {post["id"]}')


def cmd_publish(args):
    """Blogger builds the URL from the title at first publish and keeps it afterwards.
    So: set the title to the English slug, publish, then restore the real title."""
    tok = token()
    state = load_state()
    run = state.get(args.run)
    if not run:
        sys.exit(f"no drafts recorded for {args.run}")
    problems = []
    for k, p in run.items():
        if p["status"] != "draft":
            continue
        base = f'/blogs/{p["blog_id"]}/posts/{p["post_id"]}'
        slug_title = p["slug"].replace("-", " ")
        call(tok, "PATCH", base, {"title": slug_title})
        pub = call(tok, "POST", base + "/publish")
        call(tok, "PATCH", base, {"title": p["title"]})
        p.update(status="published", url=pub.get("url", ""))
        save_state(state)
        ok = p["url"].endswith("/" + p["slug"] + ".html")
        print(f'published {k}: {p["url"]}' + ("" if ok else "  <-- URL differs from slug"))
        if not ok:
            problems.append(k)
    # Links between the new posts can only be known after publishing.
    # Post files use {{post:KEY-LANG}} (e.g. {{post:tool-en}}); fill them in now.
    urls = {k: p.get("url", "") for k, p in run.items()}
    d = ROOT / "posts" / args.run
    meta = json.loads((d / "meta.json").read_text("utf-8"))
    for it in meta["items"]:
        k = f'{it["key"]}-{it["lang"]}'
        html = (d / it["file"]).read_text("utf-8")
        if "{{post:" not in html or k not in run:
            continue
        for key, url in urls.items():
            html = html.replace("{{post:" + key + "}}", url)
        p = run[k]
        call(tok, "PATCH", f'/blogs/{p["blog_id"]}/posts/{p["post_id"]}', {"content": html})
        print(f"links filled: {k}")
    if problems:
        print("URL mismatch (post is live, check manually): " + ", ".join(problems))


CATS = ROOT / "state" / "categories.json"


def cmd_labels(_):
    """One category label per live post, so the blog's Labels gadget works as a category menu.
    A post that already carries a known category keeps only that one (extra tags are dropped),
    plus any sub-category listed for it under "subs" (e.g. "사장님 도구" + "사장님 도구 - 기름탱크").
    A post with no known category gets the default category of its blog (Excel)."""
    cats = json.loads(CATS.read_text("utf-8"))
    tok = token()
    for lang, bid in blog_ids(tok).items():
        known = cats["categories"][lang]
        default = cats["default"][lang]
        subs = cats.get("subs", {}).get(lang, {})
        page = None
        while True:
            q = {"status": "live", "fetchBodies": "false", "maxResults": "100"}
            if page:
                q["pageToken"] = page
            res = call(tok, "GET", f"/blogs/{bid}/posts", query=q)
            for post in res.get("items", []):
                have = post.get("labels", [])
                mine = [l for l in have if l in known]
                main_cat = mine[0] if mine else default
                want = [main_cat] + [l for l in have if l in subs.get(main_cat, [])]
                if set(have) == set(want):
                    continue
                call(tok, "PATCH", f'/blogs/{bid}/posts/{post["id"]}', {"labels": want})
                print(f'{lang} {post.get("url", post["id"])}: {have} -> {want}')
            page = res.get("nextPageToken")
            if not page:
                break


def cmd_titles(_):
    """Rename live posts listed in state/titles.json ({lang: [{old, new}]}), matched by current title.
    Titles are compared after NFKC normalization, so half/full-width variants still match."""
    import unicodedata
    norm = lambda t: unicodedata.normalize("NFKC", t or "").strip()
    spec = json.loads((ROOT / "state" / "titles.json").read_text("utf-8"))
    tok = token()
    missing = []
    for lang, bid in blog_ids(tok).items():
        todo = {norm(x["old"]): x["new"] for x in spec.get(lang, [])}
        done = {norm(x["new"]) for x in spec.get(lang, [])}
        page = None
        while True:
            q = {"status": "live", "fetchBodies": "false", "maxResults": "100"}
            if page:
                q["pageToken"] = page
            res = call(tok, "GET", f"/blogs/{bid}/posts", query=q)
            for post in res.get("items", []):
                cur = norm(post.get("title"))
                if cur in todo:
                    call(tok, "PATCH", f'/blogs/{bid}/posts/{post["id"]}', {"title": todo.pop(cur)})
                    print(f'{lang} renamed: {post.get("url")}')
                elif cur in done:
                    for k, v in list(todo.items()):
                        if norm(v) == cur:
                            todo.pop(k)
                    print(f'{lang} already: {post.get("url")}')
            page = res.get("nextPageToken")
            if not page:
                break
        missing += [f"{lang}: {t}" for t in todo]
    if missing:
        print("NOT FOUND:\n" + "\n".join(missing))
        sys.exit(1)


def cmd_publish_approved(_):
    """Publish every run that has an approval file approve/<run_id> and still has drafts.
    준환 approves by saying "발행해" to Claude, which commits that file."""
    state = load_state()
    approve = ROOT / "approve"
    runs = sorted(p.name for p in approve.iterdir() if p.is_file() and p.name != ".gitkeep") if approve.exists() else []
    todo = [r for r in runs if any(v["status"] == "draft" for v in state.get(r, {}).values())]
    if not todo:
        print("nothing to publish")
        return
    for r in todo:
        print(f"== publishing {r}")
        cmd_publish(argparse.Namespace(run=r))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check")
    sub.add_parser("publish-approved")
    sub.add_parser("labels")
    sub.add_parser("titles")
    d = sub.add_parser("drafts")
    d.add_argument("--run")
    p = sub.add_parser("publish")
    p.add_argument("--run", required=True)
    args = ap.parse_args()
    {"check": cmd_check, "drafts": cmd_drafts, "publish": cmd_publish,
     "publish-approved": cmd_publish_approved, "labels": cmd_labels, "titles": cmd_titles}[args.cmd](args)


if __name__ == "__main__":
    main()
