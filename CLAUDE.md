# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Static Korean-language preview of the new FLARE DIVE homepage (Okinawa scuba guide 유병길), replacing flaredive.com. Plain HTML/CSS/JS, no framework, no package manager. The owner is non-technical: explain changes in simple Korean.

## Deploy

- Pushing to `main` publishes via `.github/workflows/` (GitHub Pages). The workflow copies only root `*.html *.css *.js *.json robots.txt` and `img/` into `_site/`. Anything else (including `tools/`, `README.md`, this file) is not published, so new public files must live at the repo root or in `img/`, or the `cp` line must be updated.
- `robots.txt` blocks all crawlers on purpose (preview only). Do not remove until the owner approves going live.
- No local build step is required to preview: open the HTML files or run `python3 -m http.server` in the repo root (needed for `fetch` of `avail-sample.json`).

## Generated vs hand-written files

Most pages are **generated** by `tools/build.py`, which `exec()`s `tools/columns.py`, `tools/tours.py`, `tools/policy.py` in the same namespace (they reuse `page()`, `kbtn()`, `avail()`, `AVJS`, `PRICES`, etc. defined in build.py). Edit the generator, not the output HTML, or the next build overwrites your change.

- build.py writes `style.css` (from `old.css` plus appended rules), `index.html`, `price.html`, `booking.html`, `about.html`, `faq.html`.
- columns.py → `column.html`, `column-kerama.html`; tours.py → `tour*.html`; policy.py → `refund.html`, `health.html`.
- `page()` in build.py holds the shared header/nav/footer/mobile bar; nav items are the `NAV` list.
- Paths are hardcoded: `S` and `OUT` point to `/mnt/project-files/homepage-design/` (the project's shared folder, which is the working copy; `old.css` is read from there). To rebuild: `python3 tools/build.py` (with those paths available), then copy the outputs from `/mnt/project-files/homepage-design/` into the repo root. If `/mnt/project-files` is absent, point `S`/`OUT` at `tools/` and the repo root respectively.

Hand-written (not produced by build.py): `avail.js`, `faq-data.js`, `waiver.html`, `waiver.js`, `waiver-docs.js`, `avail-sample.json`.

## Data-driven widgets

- **Availability calendar**: `avail()` emits `<div class="avail" data-src=… data-product="fun|course|free|team|all">`; `avail.js` fetches the JSON and renders it. `AVAIL_URL` in build.py is currently `avail-sample.json`; in production it becomes the Google Apps Script web-app URL. The Apps Script source (and `node test.js`) lives outside this repo in `/mnt/project-files/availability/`.
- **FAQ**: `faq-data.js` sets `window.FAQ`; both `index.html` (top questions) and `faq.html` render from it.
- **Online waiver**: `waiver.html` → `waiver-docs.js` (all wording + `judgeWaiver` medical rules) → `waiver.js` (step UI, signature canvas). `window.WAIVER_ENDPOINT = ''` in waiver.html means test mode (nothing saved). `waiver-docs.js` must stay byte-identical to `Docs.gs` in the Apps Script project (`/mnt/project-files/waiver/`, tests: `node test.js` there).
- JSON-LD (`LocalBusiness`, `Article`) is built in Python (`LD`, `ALD`) from the same price data as the visible tables; keep them in sync by editing `PRICES`.

## Content rules (from the owner)

- Copy: formal 합니다체, short, polite adult-male tone. No "~에요", no AI-style phrasing, no translationese.
- Design: white background, logo teal `#54C4D0` accent, navy headings, Noto Sans KR. KakaoTalk buttons use Kakao yellow `#FEE500`.
- Only Kerama is shown on the home/price front; other areas (만자, 나키진·모토부, 에몬즈, 헤도) are for 2+ day or returning guests (`FRONT` / `OTHERS` in build.py).
- Do not mention a physical shop, 온나손, COVID, trial diving, or whale snorkeling.
