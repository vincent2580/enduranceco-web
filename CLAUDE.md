# Notes for AI agents working on enduranceco.es

Full map and recipes: `.claude/skills/enduranceco-web/SKILL.md` — read it before any change.
**Publishing (preview or live) = follow `.claude/skills/enduranceco-publicar/SKILL.md` step by step; never say «publicado» before `tools/preview_wait.py` / `tools/live_wait.py` print OK.**
Mock-ups in `maquetas/` (fictional data; built pages + editable source): read `maquetas/README.md` first.

## What this is
The public website of Endurance & Co (Vincent Guacaran and Alejandro Mendoza): sales training, consulting, CRM a medida.
Plain static HTML/CSS/JS on **GitHub Pages from `main`** (folder root, domain `enduranceco.es` via `CNAME`).
**A push to `main` is LIVE in about 1 minute.** The repo is public and every file in it is served on the domain
(also this file): never put credentials, prices under discussion, personal data or private notes here.

## Three AIs edit this site (Smith, Vincent's Claude, Alejandro's Claude) — the rules
1. **Never push to `main`.** `main` = the live site. Only a human merges a pull request into `main`.
2. **One branch per task**, named `<who>/<topic>`: `claude/<topic>` (Vincent's or Alejandro's Claude),
   `smith/<topic>` (Smith). Branch from a fresh `main` (`git fetch origin && git switch -c claude/x origin/main`).
3. **Before you start:** look at open PRs and branches (`gh pr list`, `git branch -r`, or the GitHub page).
   Never edit a file that another open branch is changing; if you must, say so in your PR and wait or build on that branch.
4. **Show it on the preview:** merge your branch into `preview` and push it
   (`git fetch origin && git switch preview && git merge origin/preview && git merge --no-ff claude/x && git push origin preview`).
   https://preview.enduranceco.es shows `preview` within ~10 min (GitHub can lag; "Run workflow" in
   `vincent2580/enduranceco-preview` → Actions → preview makes it immediate). Never force-push `preview`: other AIs'
   changes may be on it. The preview is marked «VISTA PREVIA» and `noindex`; the live site is not touched.
5. **Publish:** open a PR **from your own branch to `main`** (not from `preview`, which can hold other people's unfinished work,
   unless everything on it is approved). The `web-check` CI must be green. The human merges = live in ~1 min.
6. **Undo:** `git revert <sha>` on a new branch → PR → merge (the old version is live again in ~1 min). Never rewrite `main`.
7. **After publishing, log the deliverable** in the Bitácora «Entregas»: with the Bitácora connector use `registrar_entrega`
   (kind `enlace`, url of the page, a short title, grupo, camino `marca-y-web`); Smith uses `tools/smith_log.py` in the
   Bitácora repo. If you have neither, tell the person so they can log it.
8. **Light testing** (Vincent's rule): run `python3 tools/web_check.py` and look at the page you changed on a phone width
   and a desktop width. No heavy test suites, no repeated review rounds.

## Must never break
- **No external requests:** no CDNs, Google Fonts, analytics, cookies, embeds, trackers, `localStorage`. Fonts and images are local.
  Plain `<a href>` links to other sites are fine.
- **Every page is `noindex,nofollow`** today (pre-launch decision). Do not remove it unless Vincent or Alejandro says so;
  keep `robots.txt` as is (`/shared/` and `/marca/` disallowed).
- `/marca/` and `/shared/index.html` are **staticrypt password pages**: never replace them with plain HTML, never commit the password.
- `404.html` also redirects old links (`/final/`, `/nueva/`, old proposals) to the root: keep its first `<script>`.
- `CNAME` stays `enduranceco.es`. Do not touch `.nojekyll`.
- Spanish of Spain on everything a visitor reads: tildes, «comillas latinas», «IA» (not «AI»), 24-h times, `1.000,50 €`.
- No claims we cannot back: no «patentado», no invented numbers, results or clients, no other companies' product names,
  slogans or wording. **This repo is public** (and every file is served on enduranceco.es): no internal notes, prices, open questions.
- **Never use the old slogan «Rumbo al cierre.»** (text, titles, `alt`, images, logos): it can read as «the business is closing».
  The slogan is pending decision; the footer logo is the lockup without slogan (`/shared/brand/proa-lockup-horizontal-light.svg`).

## Checks
`python3 tools/web_check.py` (stdlib, < 1 s): broken internal links/`src`, external requests in `<script src>`, `<link href>`,
`@import`, `url(`, `/Users/` or `/Volumes/` paths, obvious secrets, missing `lang="es"`. CI runs it on every PR and on pushes
to `preview` (`.github/workflows/web-check.yml`). Fix the page, not the checker, unless the checker is wrong.
