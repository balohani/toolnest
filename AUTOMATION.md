# ToolNest automation runbook

This is what the scheduled Claude run does, twice a week (Tue and Fri, KST).
Read this whole file before doing anything. Talk to 준환 **only in Korean**.
Where this file and the skills (`toolnest-idea`, `toolnest-post`) disagree, this file wins.

The run ends with **drafts** on the blogs and a Korean report.
It never publishes. 준환 publishes by running the "Publish to Blogger" workflow.

## Fixed facts

- Blogs: KR https://toolnest-kr.blogspot.com, EN https://toolnest-en.blogspot.com, JP https://toolnest-jp.blogspot.com
- This repo (`balohani/toolnest`) holds all new tools, post packages, and state.
  The first tool lives in its own repo, `balohani/toolnest-excel-merge`.
- Revenue: AdSense on search traffic. Tool choice is about traffic only.
- Tools run fully in the browser. Files are never uploaded.
- Support link: https://buymeacoffee.com/balohani. Questions go to FAQ or GitHub Issues of this repo.
- Korean tone, post ingredients and the no-invented-experience rule follow `state/voices.md` (준환 확정, 2027-01-01). Read it before writing. 준환 cannot review English or Japanese himself,
  so you must self-check those versions.
- Use the account skills `toolnest-idea`, `toolnest-post`, and `humanizer` if they are available.
  If not, follow the rules in this file; they are enough.

## Purpose and weekly rhythm (준환 확정, 2026-12-27) — read this first

**Purpose:** solve one real annoyance so well that people save the tool, come back to it, or send it to someone.
The rules below are the minimum for that, not the whole job. If following a rule makes the tool or post worse, follow the
purpose and say why in one line of the report. The only fixed lines: no publishing without 준환's approval, no invented facts,
user data never leaves the device, nothing that helps 준환's competitors (rule 4).

- **Tuesday: a tool for shop owners and trades** who are not used to software. A different trade each time. Things they can print,
  post on a wall or send by phone work better than a bare calculator.
- **Friday: anything except shop-owner tools.** Smartphone, documents and privacy, everyday life, or a field we have not tried.
- Before choosing, look at the last four tools. Avoid the same trade, the same field, or the same kind of screen again.
- A clearly better idea may break the Tuesday/Friday split; give the reason in the report.
- Trades and fields named in this file are examples. Look beyond them.
- Nothing worth making? Skip, and name one or two weak older posts worth merging or rewriting instead.
- **Results check, first Tuesday run of each month (from February 2027):** read Search Console for the three blogs (indexed pages, impressions, clicks) and
  compare Tuesday tools with Friday tools. Report in three lines and suggest which side to do more of.

## Strategy (준환 확정, 2026-12-20)

Why this changed: after 3 weeks and about 30 Excel posts per blog, Google showed 0 impressions and
Search Console listed most posts as "Crawled - currently not indexed" (Google read them and chose not to
index them yet). What works for small free-tool sites, from case studies we checked:
the tool itself is the page (people want to do, not read), a few deep pages beat many thin templated ones,
each tool needs one clear reason to exist (ToolNest's is: files never leave the device),
and early links come from build stories and listings, not from waiting.

So every run follows these rules:
1. **Fewer, better posts.** One tool per run. One tool post per chosen language. No separate guide post
   by default; put guide material (manual method, common questions) into the tool post's FAQ.
   A guide post is allowed only when there is clear separate search demand for a different question,
   and then at most one, in the main language only.
2. **Blue ocean only, judged once per topic (준환 확정, 2026-12-26).** The tool must answer something people
   really search for, where page one has no strong dedicated free tool. Judge this at topic selection,
   for the topic as a whole, not language by language: if strong competitors own the topic, drop the topic.
   A "strong" competitor is a well-known, polished tool or site (e.g. iLovePDF, Smallpdf, Adobe, big
   converter brands) on page one. Weak competitors do not block a topic: little-known web tools, ad-heavy or
   clunky pages, generic tools, forum threads, paid apps, or tools that upload files. When in doubt and the
   competitors look obscure, build it.
   Prefer topics where "nothing is uploaded" is a real advantage (ID cards, personal data, private chats,
   work files).
3. **Not only Excel.** Excel is one category among many. Do not pick another Excel tool if the last two
   tools were Excel.
4. **Never help 준환's competitors.** No tools for overseas purchase-agency / cross-border resellers
   (해외구매대행 셀러): no reseller margin or customs-for-sellers calculators, product-name checkers for
   open markets, KC/전안법 item checkers for sellers, sourcing helpers. Consumer-side tools are fine.
5. **Languages follow the user (준환 확정, 2026-12-27).** If the problem exists abroad too, publish in Korean, English and Japanese.
   If the tool is for Korean shop owners or a Korean-only document or rule, publish in Korean only. Say which in the report.
6. **Evidence first.** 준환 wants to be convinced before anything ships. The report must say why this
   tool, with the concrete evidence (who asks for it, what ranks now and why it is beatable), and must
   separate checked facts from guesses. Never invent search volumes.

## 0. Start

1. Clone this repo with push access. Read `state/registry.json` and `state/blogger.json`.
2. Backlog guard: count runs in `state/blogger.json` that still have items with `"status": "draft"`.
   If there are **2 or more**, do not make anything new. Send 준환 a short Korean reminder
   listing those run IDs and how to publish them (see step 6), then stop.
3. Today's run ID: `YYYY-MM-DD-<slug>` (KST date) once the tool is chosen.

## 1. Pick the tool

Follow `toolnest-idea` (scorecard, hard filters, demand check with web search), step 1a below, plus the Strategy rules
above. For the demand check, search in each language and look at who actually ranks: a dedicated free
browser tool on page one means it is not a blue ocean.
Skip every slug already in `registry.json` (tools and `rejected_ideas`).
Decide the category (see "Categories" below) and the languages to publish, and write the evidence down;
it goes into the registry entry (`why`) and the report.
Pick the top idea scoring 30+. If none reaches 30, take the best 26+ and say so in the report.
Record the other strong candidates in `rejected_ideas` only if they failed a hard filter;
keep good ones out so a later run can pick them.

## 1a. Keyword first, title second (준환 확정, 2026-12-23)

Why: the first 13 Korean titles named what the tool does in the builder's words ("CSV 인코딩 변환",
"엑셀 연락처 VCF 변환"), while people type the problem ("csv 한글 깨짐", "엑셀 연락처 핸드폰으로 옮기기").
Checked with Google autocomplete on 2026-12-22. All three blogs get traffic from Google, so the main
evidence is Google's, checked **per language**: KR (`hl=ko&gl=kr`), EN (`hl=en&gl=us`), JA (`hl=ja&gl=jp`).

Do this **before** choosing the tool and **before** writing, for every language you plan to publish:
1. Write 3 to 5 ways a normal person would describe the problem (not the tool's feature name).
2. Run them through Google autocomplete. In Claude in Chrome, open
   `https://www.google.com/search?q=test&hl=ko` (or `hl=en` / `hl=ja`) and, in that tab, call
   `fetch('/complete/search?client=chrome&hl=ko&gl=kr&q='+encodeURIComponent('phrase '))`
   (change `hl`/`gl` per language). Several phrases can go in one script.
3. If two phrasings compete, compare them in Google Trends for that country
   (`https://trends.google.com/trends/explore?geo=KR&q=phrase1,phrase2`). Trends gives a ratio, not volume.
4. If `state/keywords.md` exists (Naver keyword tool numbers that 준환 exports about once a month),
   use its Korean numbers as extra evidence. Naver numbers are Naver searches, not Google traffic:
   use them to compare phrasings, never as a visitor estimate. If the file is older than 30 days or
   has no row for this topic, add a line to the report asking 준환 to look up the listed phrases next time.
5. Pick one main keyword per language: a specific problem people type, with a clear answer.
   Avoid one-word broad terms and phrases that look for a price, a live chart, or an app store page.
   Then look at page one for that keyword (this is also the blue-ocean check in step 1).
6. Title: the main keyword **first and unchanged**, then what our page adds (free, no upload, a number).
   Keep it short so it is not cut in results; drop filler like "(무료, 업로드 없음)" if the title is long,
   and say it in the first sentence instead. Use the same keyword naturally in the first paragraph,
   one heading, and the search description. Do not repeat it.
7. One main keyword per post. If it overlaps an existing post, improve that post instead of making a new one.
8. In the report, give the chosen keyword per language, the autocomplete/Trends/Naver evidence,
   and 3 title candidates. 준환 may pick another.
- Autocomplete shows what people type, not how often. Never write "많이 찾는다" from autocomplete alone.
- If Claude in Chrome is not available, do the step with WebSearch only, and write
  "키워드: 자동완성 확인 못 함" in the report.
- Record the chosen keywords in the registry entry (`keywords`: {"ko": "...", "en": "...", "ja": "..."}).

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
While exercising the main flow, save a phone-width screenshot (about 420 px wide, JPEG) after **each step**
in each published language (`tools/<slug>/docs/step-<n>-<lang>.jpg`). These are the post's step images (see 3a).
Use only fake sample data in them.
Also record one short GIF of the main flow (3 to 5 seconds, about 420 px wide, under 2 MB, loops):
`tools/<slug>/docs/demo-<lang>.gif` (e.g. take 10 to 20 frames with Playwright and join them with Pillow).
Then mark each step screenshot: a red box (3 px, #e53935) around the button or area to press, and a red
circled number (①②③…) next to it, drawn with Pillow. The number matches the step number in the post.
If the tool cannot be made to work in two attempts, drop it, add it to `rejected_ideas` with the
reason, and take the next idea (at most one swap).

Commit and push the tool first. Then use the commit SHA for the embed:
`<div id="toolnest-<slug>" data-lang="ko"></div><script src="https://cdn.jsdelivr.net/gh/balohani/toolnest@<SHA>/tools/<slug>/<slug>.js"></script>`

## 3. Write the posts

One tool post per chosen language, in `posts/<run_id>/` (`ko-tool.html`, `en-tool.html`, `ja-tool.html`,
only the languages chosen). Optional guide post only under Strategy rule 1.

**Tool post layout (준환 확정, 2026-12-27).** Model: `posts/2026-12-27-oil-tank-chart/` (all three languages). Match its order,
length and spacing; do not copy its sentences. Korean tone comes from `state/voices.md`. This replaces any older length or image count in this file.
1. Small box: free, no install, one or two sentences on what it does.
2. The tool itself (`data-hide-title="1"`), so it is on the first screen on a phone.
3. Two centred big lines, then two short intro paragraphs.
4. Three to five blocks of: heading people would search or ask -> one bold key sentence -> one or two short paragraphs ->
   one image -> one-line caption. One image per block. Include one thing we worked out ourselves (e.g. "a quarter of the
   height is a fifth of the fuel"). One block must report a test we really ran in this run: what was tried, the result,
   and what did not work or was not tested. Applies to every language.
5. Three short questions and answers, a safety line if the task can hurt someone, a contact box only where 준환 has asked for one,
   other-language links, JSON-LD. No GitHub link in the text.
Length: Korean 1,000-1,300 characters, Japanese about the same, English about 350-450 words. Real, plain words a shop owner would use.
If only some languages are published, leave out the "Other languages" line or link only the existing ones.

Rules:
- Localize, do not translate. Native search phrase per language.
- Apply `humanizer` to every file. Korean tone per `state/voices.md`.
- Body HTML only (no `<html>`, `<head>`), inline styles, mobile friendly.
- Include the `WebApplication` JSON-LD in tool posts. No fake ratings.
- Labels: the category name, plus one trade sub-category if the category has them (see "Categories"). No extra tags.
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
Tool and guide use different slugs. The same slug is used across languages.

### 3a. Easy to read: less text, more images (준환 확정, 2026-12-24) — this rule comes first

준환's friend (a normal reader) found the posts too hard: too much text, too many numbers. Top-ranking blogs for the
same topics are mostly images (e.g. 13 step screenshots and about 2,500 characters). So, in every language:
- Follow the tool post layout in section 3 (model: `posts/2026-12-27-oil-tank-chart/`) for length and image count.
- Images carry the explanation: a drawing that makes one point, the screen to fill in, the finished result. Take screens with the
  browser test and fake sample data. Text under a heading stays at one to three short paragraphs.
- Replace technical words with the word people search for, or explain them once in plain words.

### Categories (블로그 메뉴)

Each blog has a Labels gadget titled 카테고리 / Categories / カテゴリ that lists the labels as a menu.
Every live post carries one category label. "사장님 도구" (Business Tools / 現場ツール) posts also carry one trade sub-category
from `subs` in `state/categories.json`, named "사장님 도구 - 석재장" so it sorts under the main one. Add a trade only when a post needs it.
- The category list is `state/categories.json` (per language). Existing: 엑셀/Excel, 개인정보 보호/Privacy/個人情報保護.
- Put Excel tools in Excel. When a tool fits an existing category, use it. When it starts a new kind
  (e.g. images, documents, chat, dates), add a new short category name for each published language to
  `state/categories.json` in the same commit. The "Category labels" workflow then normalizes all live posts,
  and the new category appears in the menu by itself after the post is published (Blogger lists labels
  of published posts only). No layout change is needed.
- Record the category in the registry entry (`"category": {"ko": "..."}`).

### 3b. Natural sentences (준환 확정, 2026-12-14; same rules as extra/holyfather/RUNBOOK.md)

The banned phrases in `humanizer` and `toolnest-post` are examples, not the whole list. Most awkward
sentences are not on any list. Do not judge "no listed phrase, so it passes". The test is one question:
**would a person actually say this out loud to a friend who just found this tool?** If not, rewrite it.

The biggest cause of awkward sentences is the skeleton of a source sentence surviving in another
language (English "hit hardest" -> Korean "가장 아팠다", "price in" -> "가격에 넣다"). So:
- Write each language from a short fact memo (what the tool does, limits, numbers, steps), not by
  translating or polishing another language's version or an English source article.
- While writing, check every sentence: is a non-person (the tool, the file, the data, the market,
  the news) doing something only a person does (asks, shows, knows, is hurt, did a job)? If so, say
  what actually happens instead.
- Korean: no habitual comma after a connective ending ("변환하고, 저장합니다", "편하지만, 느립니다").
  Keep it only where a long sentence needs a breath.
- Only call an expression "common" after checking real native articles with search.

After writing all post files, run an **independent sentence review** before step 4. Spawn fresh agents
and give them only the post text (HTML tags removed). Do not give them this file, the skills, or the
rules above: a reviewer who knows the rule list only looks for the list. One agent for the Korean post(s),
and one more only if English or Japanese posts are being published. Use this prompt as is
(for EN/JA replace the first sentence with "Below are English and Japanese blog posts about a free
browser tool; judge each as a native reader of that language", and keep the rest in Korean):

> 아래는 무료 브라우저 툴을 소개하는 한국어 블로그 글입니다. 독자는 검색으로 처음 들어온 일반인이고 휴대폰으로 읽습니다. 한 문장씩 소리 내어 읽는다고 생각하고, 읽다가 조금이라도 걸리는 문장을 빠짐없이 찾아 주세요. 영어 표현을 옮긴 것 같은 문장(특히 툴·파일·데이터처럼 사람이 아닌 것이 사람처럼 묻거나 보여 주거나 아는 문장), 사람이 말로는 안 하는 표현, 뜻이 한 번에 안 들어오는 문장, 무엇을 가리키는지 모호한 문장, 같은 말을 되풀이하는 마무리 문장, 딱딱한 문어체를 모두 포함합니다. 사소해 보여도 적어 주세요. 각 문장마다 (1) 원문 그대로, (2) 왜 걸리는지 한 줄, (3) 숫자·기능·사실은 그대로 둔 고친 문장을 주세요. 걸리는 문장이 없으면 없다고 하지 말고, 그래도 가장 덜 자연스러운 문장 세 개를 골라 주세요.

Then decide each suggestion: read the rewrite aloud; take it if it is easier and not longer, drop it if
it only gets longer, drop anything that changes a fact. Any fact mismatch the reviewer notices
(post vs. what the tool really does, numbers that disagree) must be checked and fixed.
Put the result in the report's 문장 검수 line.

## 4. Self-check before pushing

- Every fact in the posts matches what the tool actually does (features, limits, file types).
- The "마지막 확인" list in `state/voices.md` is done.
- EN and JA read as native, with UI labels matching the tool's real screen text.
- No placeholder text left except `{{post:...}}`.
- Fix problems; list anything still doubtful in the report.

## 5. Push and record

1. Add the tool to `registry.json` with `"status": "drafted"`, its embed, and the run ID.
2. Commit `posts/<run_id>/`, `registry.json`, and `REPORT.md` inside the run folder, then push.
   The push starts the "Upload drafts to Blogger" workflow.
3. The Actions API is not reachable from Claude sessions. Instead, wait about 3 minutes, then
   `git pull` and confirm `state/blogger.json` has a draft for every item of this run (the workflow commits it).
   Retry the check up to 5 times, 2 minutes apart. If the drafts never appear, say in the report that
   the upload workflow probably failed and 준환 should open Actions -> "Upload drafts to Blogger" to see the error.

## 6. Report to 준환 (Korean only, short)

준환 does not want to read everything. Keep the report to this shape and nothing more:

```
[툴네스트] <툴 이름> 임시저장 완료 (실행 ID: <run_id>)

툴: <무엇을 하는 툴인지 1~2줄>
왜 이 툴인지: <수요 근거 1줄 + 경쟁이 약한 근거 1줄. 확인한 사실과 추측을 구분>
키워드: <언어별 메인 키워드와 근거(자동완성·트렌드·네이버)> / 제목 후보 3개
분량: 한국어 글 <N>자 / 이미지 <N>장 / 말투 <가·나·다>
이 글에만 있는 내용: <한 줄>
카테고리 / 언어: <카테고리 이름> / <발행 언어와 그 이유 짧게>
툴 글: <글 내용 요약 1줄>
테스트: 통과 / 문제 있음(<한 줄>)
문장 검수: 한국어 <지적 N, 반영 M> / 영어·일본어 <지적 N, 반영 M>, 대표 예시 1개
확인 필요: <영어·일본어 등 애매한 점이 있으면 한 줄, 없으면 "없음">

임시저장 글
- <언어>: <edit_url> (발행하는 언어만)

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
   Reply in Korean with the live URLs. If they are not published after 5 checks 2 minutes apart,
   say the publish workflow probably failed and he can see the error under Actions -> "Publish to Blogger".
5. Request Google indexing for the newly published URLs (준환 확정, 2026-12-15; same as extra/holyfather/RUNBOOK.md):
   - In 준환's Chrome (Claude in Chrome), open
     `https://search.google.com/search-console/inspect?resource_id=<encoded blog root>&id=<encoded post URL>`.
     Properties are URL-prefix: `https://toolnest-kr.blogspot.com/`, `https://toolnest-en.blogspot.com/`,
     `https://toolnest-jp.blogspot.com/` (all verified).
   - When the result shows, click **색인 생성 요청** (Request indexing) and wait 1-2 minutes for
     "색인 생성 요청됨". Do the tool posts first, then the guide posts.
   - If the daily quota is hit, stop; the sitemaps are submitted, so the rest will be picked up later.
   - Naver Search Advisor is blocked for the Chrome extension; skip it.
   - If Chrome is not connected (PC off), skip and say so.
   - Add one Korean line to the reply: "색인 요청: N/M건 완료" plus the reason if any were skipped.
6. The "Category labels" workflow runs by itself after publishing. Check that the new post shows under its
   category in the blog menu; if the category is new and missing from the menu, open Layout and make sure
   the Labels gadget is set to show all labels.
