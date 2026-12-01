# ToolNest automation runbook

This is what the scheduled Claude run does, twice a week (Tue and Fri, KST).
Read this whole file before doing anything. Talk to 준환 **only in Korean**.

The run ends with **drafts** on the three blogs and a Korean report.
It never publishes. 준환 publishes by running the "Publish to Blogger" workflow.

## Fixed facts

- Blogs: KR https://toolnest-kr.blogspot.com, EN https://toolnest-en.blogspot.com, JP https://toolnest-jp.blogspot.com
- This repo (`balohani/toolnest`) holds all new tools, post packages, and state.
  The first tool lives in its own repo, `balohani/toolnest-excel-merge`.
- Revenue: AdSense on search traffic. Tool choice is about traffic only.
- Tools run fully in the browser. Files are never uploaded.
- Support link: https://buymeacoffee.com/balohani. Questions go to FAQ or GitHub Issues of this repo.
- Korean posts use **합니다체**, never 해요체. 준환 cannot review English or Japanese himself,
  so you must self-check those versions.
- Use the account skills `toolnest-idea`, `toolnest-post`, and `humanizer` if they are available.
  If not, follow the rules in this file; they are enough.

## 0. Start

1. Clone this repo with push access. Read `state/registry.json` and `state/blogger.json`.
2. Backlog guard: count runs in `state/blogger.json` that still have items with `"status": "draft"`.
   If there are **2 or more**, do not make anything new. Send 준환 a short Korean reminder
   listing those run IDs and how to publish them (see step 6), then stop.
3. Today's run ID: `YYYY-MM-DD-<slug>` (KST date) once the tool is chosen.

## 1. Pick the tool

Follow `toolnest-idea` (scorecard, hard filters, demand check with web search).
Skip every slug already in `registry.json` (tools and `rejected_ideas`).
Pick the top idea scoring 30+. If none reaches 30, take the best 26+ and say so in the report.
Record the other strong candidates in `rejected_ideas` only if they failed a hard filter;
keep good ones out so a later run can pick them.

## 2. Build the tool

Folder `tools/<slug>/`:
- `<slug>.js`: one self-contained widget. It mounts into `<div id="toolnest-<slug>" data-lang="ko|en|ja">`,
  builds its own UI with inline styles (class names prefixed `tn-<slug>-`), and shows all text
  in the language from `data-lang`. Mobile first. No network calls except loading a pinned
  CDN library version if truly needed. Never send user data anywhere.
- `index.html`: a demo page with KO / EN / JA switch, like `toolnest-excel-merge/web/index.html`.
- `test.mjs` or `test.py`: automated tests of the core logic (inputs -> expected outputs),
  including edge cases (empty input, very large input, Korean/Japanese text, odd encodings where relevant).

Test it for real: run the logic tests, then load `index.html` in headless Chromium
(Playwright: `pip install playwright` then `python -m playwright install chromium`) in all three
languages and exercise the main flow. If headless Chromium cannot run here, say so in the report.
If the tool cannot be made to work in two attempts, drop it, add it to `rejected_ideas` with the
reason, and take the next idea (at most one swap).

Commit and push the tool first. Then use the commit SHA for the embed:
`<div id="toolnest-<slug>" data-lang="ko"></div><script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/<slug>/<slug>.js"></script>`

## 3. Write the posts

Six posts per run, in `posts/<run_id>/`:

| key | what | files |
|---|---|---|
| `tool` | the tool post, ToolNest template (`toolnest-post`) with the embed | `ko-tool.html`, `en-tool.html`, `ja-tool.html` |
| `guide` | one guide post answering a real search question around the tool's task, linking to the tool post | `ko-guide.html`, `en-guide.html`, `ja-guide.html` |

Rules:
- Pick the guide topic from real search evidence (questions people ask), not a reworded tool post.
- Localize, do not translate. Native search phrase per language.
- Apply `humanizer` to every file. Korean in 합니다체.
- Body HTML only (no `<html>`, `<head>`), inline styles, mobile friendly.
- Include the `WebApplication` JSON-LD in tool posts. No fake ratings.
- Links between new posts use placeholders, filled in at publish time:
  `{{post:tool-ko}}`, `{{post:tool-en}}`, `{{post:tool-ja}}`, `{{post:guide-ko}}`, ...
  Each post links to its other two language versions, and each guide links to its tool post.
  Links to older posts use their real URLs from `registry.json`.
- Slugs: short English, lowercase, hyphens, under 40 characters, no stop words
  ("a", "the", "of", "to"), because Blogger builds the URL from them.

`meta.json`:
```json
{"run_id": "2026-12-04-word-counter",
 "items": [
  {"key": "tool",  "lang": "ko", "file": "ko-tool.html",  "slug": "word-counter", "title": "...", "labels": ["..."]},
  {"key": "guide", "lang": "ko", "file": "ko-guide.html", "slug": "instagram-caption-length", "title": "...", "labels": ["..."]}
 ]}
```
Tool and guide use different slugs. The same slug is used across the three languages.

## 4. Self-check before pushing

- Every fact in the posts matches what the tool actually does (features, limits, file types).
- EN and JA read as native, with UI labels matching the tool's real screen text.
- No placeholder text left except `{{post:...}}`.
- Fix problems; list anything still doubtful in the report.

## 5. Push and record

1. Add the tool to `registry.json` with `"status": "drafted"`, its embed, and the run ID.
2. Commit `posts/<run_id>/`, `registry.json`, and `REPORT.md` inside the run folder, then push.
   The push starts the "Upload drafts to Blogger" workflow.
3. The Actions API is not reachable from Claude sessions. Instead, wait about 3 minutes, then
   `git pull` and confirm `state/blogger.json` has six drafts for this run (the workflow commits it).
   Retry the check up to 5 times, 2 minutes apart. If the drafts never appear, say in the report that
   the upload workflow probably failed and 준환 should open Actions -> "Upload drafts to Blogger" to see the error.

## 6. Report to 준환 (Korean only, short)

준환 does not want to read everything. Keep the report to this shape and nothing more:

```
[툴네스트] <툴 이름> 임시저장 완료 (실행 ID: <run_id>)

툴: <무엇을 하는 툴인지 1~2줄>
툴 글: <글 내용 요약 1줄>
가이드 글: <가이드 주제와 내용 요약 1줄>
테스트: 통과 / 문제 있음(<한 줄>)
확인 필요: <영어·일본어 등 애매한 점이 있으면 한 줄, 없으면 "없음">

임시저장 글
- 툴 글: 한국어 <edit_url> / 영어 <edit_url> / 일본어 <edit_url>
- 가이드 글: 한국어 <edit_url> / 영어 <edit_url> / 일본어 <edit_url>

발행하려면 "발행해"라고만 답해 주세요.
```

Take the `edit_url` values from `state/blogger.json`.

## 7. When 준환 says "발행해"

In whatever session he says it (the run's own session or any later one):
1. Clone `balohani/toolnest` with push access and `git pull`.
2. Find the runs that still have drafts in `state/blogger.json` (normally the latest one).
3. For each, create the empty file `approve/<run_id>`, commit, push. That starts the
   "Publish to Blogger" workflow, which publishes with English permalinks and fills in the cross links.
4. After about 3 minutes `git pull` and confirm the items are `"published"` with URLs.
   Reply in Korean with the six live URLs. If they are not published after 5 checks 2 minutes apart,
   say the publish workflow probably failed and he can see the error under Actions -> "Publish to Blogger".
