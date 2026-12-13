---
name: enduranceco-web
description: Map, brand rules and the safe editing flow of the Endurance & Co public website (vincent2580/enduranceco-web, enduranceco.es, GitHub Pages) for the three AIs that edit it (Smith, Vincent's Claude, Alejandro's Claude). Use it before ANY change to the site - "edit the website", "change the homepage", "new section", "fix a typo on the site", "add a page", "change an image", "publish the website", "preview", "undo the last web change" / "cambia la web", "edita la web", "nueva sección", "añade una página", "cambia el texto de la portada", "cambia una imagen", "publicar la web", "vista previa", "deshacer el cambio de la web".
---

# enduranceco.es - website skill

Static site (HTML + `assets/site.css` + `assets/site.js`, no framework, no build step) on GitHub Pages from `main`.
**Push to `main` = live in ~1 min.** Repo is public; every file is served on the domain. Read `CLAUDE.md` first (the rules).

## Map
| Path | What |
|---|---|
| `index.html` | Home. Sections in order (ids): `#inicio` hero (headline = the slogan, still to be decided: the two inner `<span>` of `h1#hero-t`; rotating word = `data-cy-word`) · `#para-quien` 01 ¿Quién eres? (3 cards (hover = reveal) director/comercial/rrhh + panels `qe-p-*`) · `#servicios` 02 Qué hacemos (tabs Productos / Servicios (default) / Infraestructura with the illustrative CRM tour) · `#como-funciona` 03 nautical chart route · `#metodo` 04 El método (pinned, ship canvas; anchor `#metodo-objeciones`) · `#quienes` 05 Quiénes somos + `#pensamos` quotes · `#hablamos` CTA band. |
| top «ruler» | `nav[data-ruler]` 0/100 sales stages; each `<li>` links a section id via `data-target`. Rename an id → update the ruler too. |
| `talleres/` | Formación: `#tipos` (mala racha, buena racha, personalizado), `#dos-voces`, `#dinamicas`, `#se-lleva`, `#consultoria`, `#oficina` (also `#charla`). |
| `crm-a-medida/` | `#versiones`, `#consigue`, `#perfiles`, `#cambia`, `#demo` |
| `ia-y-automatizacion/` | `#como`, `#en-el-crm`, `#real`, `#hablamos` |
| `contacto/` | `#hablamos`, `#antes`, `#proximamente` (Ebook, Curso: «Próximamente») |
| `aviso-legal/`, `privacidad/` | Legal pages (Spanish law wording: change only on Vincent's/Alejandro's request). |
| `404.html` | Not-found page; its first `<script>` redirects old paths (`/final/`, `/nueva/`, `/p01…`, `/r2-…`, `/propuestas/`…) to the root. |
| `assets/site.css` | All styles; tokens in `:root` at the top. Home-only rules are scoped by `body.p-index.r3`. |
| `assets/site.js` | All behaviour (`FLIP_MODE` at the top: `'reveal'` (default: image moves up, services show below) / `'self'` / `'others'` flips). `?still=1` or reduced motion = static page. |
| `assets/fonts/` | The fonts the site uses (Outfit, Inter, Geist Mono) + `fonts.css`. |
| `shared/img/` | Photos/illustrations as webp `-640`/`-1024` + `*-line.png` sources. `shared/brand/` logos (Proa mark, lockups, favicons, `og-proa.png`, `tokens.css`). `shared/icons/` line icons (+ `-badge`). `shared/logos/`, `shared/fonts/` (font library, not all used), `shared/data/` (old proposal data). |
| `marca/`, `shared/index.html` | **staticrypt password pages** (brand sheet, asset index). `noindex`, disallowed in robots. Do not edit by hand. |
| `CNAME`, `.nojekyll`, `robots.txt` | Domain, no Jekyll, robots (`Disallow: /shared/`, `/marca/`). Leave alone. |
| `tools/web_check.py`, `.github/workflows/web-check.yml` | Light CI check (see below). |

Every interior page repeats the same header (`.topbar`, nav: Formación, CRM, IA y automatización, Quiénes somos, Contacto)
and footer (`.foot`). A nav/footer change = the same edit in all 8 pages (`index.html`, 404 and the 6 interior pages).

## Brand
- Colours (`:root` in `assets/site.css`): Midnight `--mid #0B1220` (dark sections, cards), `--mid2/3` shades, Cyan `--cyan #3FD0FF`
  **only on Midnight** (and as the primary button fill), dark cyan `--data #0072A3` for text/links/accents on light, Mist
  `--mist #F2F5F9` light sections, ink `--ink #0B1220`, muted `--muted #566275`, strong blue `--blue-strong #244D9E`,
  violet `--ai #6B4FD8` only as a tint for «IA» elements (never buttons). Use the variables, not new hex values.
- Fonts: Outfit 800 (titles, `--display`), Outfit 500 (sub-slogan), Inter 400/600 (text, `--body`), Geist Mono 500 (eyebrows,
  labels, `--mono`). Local files only.
- Buttons: `.btn-primary` (cyan) - one main button per zone; `.btn-line` secondary; `.btn-strong` blue.
- Section pattern: `<section class="sec [mist|dark]" id="…">` + `.wrap` + eyebrow `<p class="eyebrow"><span class="num">0N</span>· Name</p>` + `h2.h2`.
- Illustrations: hand-drawn **line art**. Cards/scenes: thin white lines with a touch of cyan on dark navy (Midnight), nautical
  theme (helm, ship, sea, route). Founders' portraits: black line art on white (shown with `mix-blend-mode: multiply`).
  Export webp at 640 and 1024 wide; use `srcset`, `width`/`height`, `loading="lazy"` below the fold, Spanish `alt`.
- Brand voice: nautical metaphor (rumbo, ruta, escalas, puerto, Proa), direct, «tú». Quotes in «» and italics.
- Slogan: **pending decision** (the home hero headline and nothing else; titles are «Endurance & Co — Formación comercial» with no slogan). Never «Rumbo al cierre.» (see Never).
- Placeholder text that still needs Alejandro's wording: `<span class="pend">…</span>` (amber, dashed).

## Language
Spanish of Spain for everything a visitor reads: tildes and ñ, «comillas latinas», ¿¡ at the start, «IA» not «AI»,
`1.000,50 €`, 24-h times, «Madrid». HTML comments and code may be in English or Spanish. `lang="es"` on every page.

## Never
- External requests of any kind (CDN, Google Fonts, analytics, maps/video embeds, pixels), cookies, `localStorage`.
- Removing `noindex,nofollow` from pages (pre-launch decision; only on Vincent's/Alejandro's word).
- «patentado» or other legal/marketing claims we cannot prove; invented numbers, clients, testimonials or results;
  other companies' product names, slogans or wording.
- Linking the private CRM or the Bitácora app beyond the existing footer link «Acceso equipo».
- `/Users/…` or `/Volumes/…` paths, tokens or passwords in any file.
- The old slogan «Rumbo al cierre.» anywhere (text, `<title>`/`og:title`, `alt`, images, logos): it can read as «the business is closing». Dropped by Vincent on 13 Dec 2026; the new slogan is still to be decided. The `proa-lockup-slogan-*.svg` files still carry it: do not use them (footer = `proa-lockup-horizontal-light.svg`).

## Recipes
- **Change text:** edit the HTML in place; keep tags/classes. Check accents and «» after editing.
- **Change CSS/JS:** edit `assets/site.css` / `assets/site.js`, then bump the cache-buster on the home
  (`site.css?v=YYYYMMDD`, `site.js?v=YYYYMMDD` in `index.html`; interior pages load them without `?v=`: add the same `?v=` there
  if they must see the change at once). Test with `?still=1` too (reduced motion must still show everything).
- **New home section:** copy an existing `<section>` block, give it a unique `id`, renumber the eyebrows (`0N`), add it to the
  ruler only if it is a real stage. Keep the order logic: who → what → how → method → who we are → CTA.
- **New page:** folder `<slug>/index.html` copied from `talleres/index.html` (head with `noindex`, canonical
  `https://enduranceco.es/<slug>/`, og tags, same header/footer); link it from the nav/footer if it is a main page.
- **New image:** webp 640 + 1024 in `shared/img/`, refer to it with `/shared/img/…` (root-absolute paths, the site and the
  preview both live at a domain root).
- **Local look:** `python3 -m http.server 8000` in the repo root → http://localhost:8000/ (root-absolute paths need a server).

## Flow (three AIs) - details in CLAUDE.md
**To publish, follow the skill `enduranceco-publicar` (numbered steps, `tools/preview_wait.py` / `tools/live_wait.py`: never say «listo» before their OK).**
1. `git fetch origin`; `gh pr list` / `git branch -r`: someone already on these files? Then do not touch them.
2. `git switch -c claude/<topic> origin/main` (Smith: `smith/<topic>`). Small commits, Spanish or English messages.
3. `python3 tools/web_check.py` → must print `web_check: OK`.
4. Preview: merge into `preview` and push (never force). https://preview.enduranceco.es updates within ~10 min
   (or Actions → preview → Run workflow in `vincent2580/enduranceco-preview`; Smith: `gh workflow run preview.yml -R vincent2580/enduranceco-preview`).
   There is no automatic trigger from this repo on purpose: that would need a personal token stored as a secret here.
5. Show the person the preview link; on their OK open a PR `claude/<topic>` → `main`; `web-check` green; the **human merges**.
6. After merge: check https://enduranceco.es/ (answers 200, change visible; hard reload) → log the entrega
   (`registrar_entrega` via the Bitácora connector, or Smith's `smith_log.py`; grupo e.g. «Web · <tema> · <fecha>», camino `marca-y-web`).
7. Afterwards bring `preview` up to date if it fell behind: `git switch preview && git merge origin/main && git push origin preview`.
- **Undo:** `git revert <sha>` on a branch → PR → merge. Never `reset`/force-push `main`.
- `main` may be protected by a ruleset ("Require a pull request before merging"): a direct push to `main` is then refused - that is intended.

## Checks (`tools/web_check.py`, stdlib, < 1 s; CI: every PR + every push to `preview`)
Fails on: internal `href`/`src`/`url()`/`srcset` to files that do not exist (own-domain absolute URLs included; `#fragments`
are not checked), external hosts in `<script src>`, request-making `<link href>`, `<img|iframe|source|video|audio src>`,
`@import`, `url(`; `/Users/` or `/Volumes/` in site files; AWS keys, `ghp_`/`github_pat_`, `sk-…`, private keys; missing
`lang="es"` (staticrypt pages exempt). It does not check text, layout or JS behaviour - look at the page yourself.

## Open content questions
They are tracked in the private Bitácora (Entregas, group «Web ronda 3 · 12 dic»), not here: this repo and every file in it are public.
Before changing the talleres length, the «1 to 100» name, the RR. HH. panel text or the Ebook/Curso «Próximamente» labels, ask
Vincent or Alejandro. Never write internal notes, prices, client names or open questions into this repo.
