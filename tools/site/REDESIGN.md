# Control Room redesign — build bible

Every builder reads this first. It is the contract between workstreams. If you need to change a
contract (a class name, a file path, a data shape), change it here in the same edit and say so in
your report.

**Art direction v2 (from Week 3).** After Will's Week 2 verdict ("This looks very AI created so far"),
the design was redone as "Field Notes": light paper, cool ink, one signal red, Will's own first-person
voice, and the Control Room graph redrawn as a service scope whose geometry comes from `pricing.mjs`.
`tools/site/art-direction/ART-DIRECTION.md` (design, components, scenes, pages, migration plan) and
`tools/site/art-direction/COPY-V2.md` (every word, voice rules, fact flags) **supersede section 3 of
this file and the CTA wording in section 6**; sections 5, 7 and 8 now point to them. Everything else
here (facts policy, architecture, generator and CSP contracts, quality bar) still holds. Read those
two files before building anything visual.

- Branch: `redesign/control-room`. Never commit to `main`, never push, never merge.
- Rollback: tag `pre-redesign-2026-11-25` = what is live on main. Tag `legacy-source` = main plus the
  unpublished pricing estimator. Read old content with `git show legacy-source:<path>`.
- Repo root: the checkout's top folder (the folder holding this repo's `CNAME`). Its local path
  contains a space: always quote it. Machine-specific paths stay out of tracked files: everything
  outside `tools/`, `.github/` and `README.md` is published.
- Plan doc (concepts, copy voice, pricing table, sprint):
  https://claude.ai/artifact/6RaM31viKx8epntWtS6jx3 — the chosen concept is **A, "Control Room"**.
- Codex CLI (second-model reviews and builds):
  `"/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex" exec -s read-only --skip-git-repo-check -C "<repo root>" -o <out.md> "<prompt>" < /dev/null`
  Use `-s workspace-write` only when Codex is asked to edit files you own. Allow up to 10 minutes.

## 1. Who we sell to and what

Will West: applied AI and forward deployed engineering, based in Phoenix. Sells seven services and
three partner offerings to SMB owners, mid-market ops/IT leaders and enterprise execs.

| Service | slug | URL |
| --- | --- | --- |
| Website build & management | `websites` | `/services/websites/` |
| Forward deployed engineering (FDE) | `forward-deployed-engineering` | `/services/forward-deployed-engineering/` |
| Agentic workflow optimization | `agentic-workflows` | `/services/agentic-workflows/` |
| SaaS replacement | `saas-replacement` | `/services/saas-replacement/` |
| AI training (SMB & enterprise, up to 200 per session) | `ai-training` | `/services/ai-training/` |
| Hackathon hosting | `hackathons` | `/services/hackathons/` |
| Business consulting | `consulting` | `/consulting/` (existing URL kept for search) |

| Partner | What we say | URL |
| --- | --- | --- |
| BlueFinch | Card payments: dual pricing with a 0% processing rate on eligible card sales, a free terminal for approved accounts | `/partners/blue-finch/` |
| Go.AI | Private AI: on-premises AI servers and software (the Go1, Go.OS) for regulated businesses | `/partners/go-ai/` |
| ClearSquare | A Domo consulting partner in Orem, Utah: dashboards, data pipelines, analysts on demand, part-time data leadership | `/partners/clearsquare/` |

Partner facts now come from the partners' own sites, read 3 Dec 2026 (the lead's partner spec v2
and its v2.1 referral addendum); the full wording lives in `src/data/partners.mjs` and
`src/pages/partners.mjs`. Add no other partner facts, numbers, savings, ratings, client names or
logos. Will is paid a referral fee when a client signs up through him, so every partner CTA goes
to his booking flow with the partner topic, each partner page states the fee, and no page links
to a partner's site (the domain appears as plain text only). Prices stay "On request".

## 2. Facts policy (hard rule)

- Use only facts that are on the legacy site (`git show legacy-source:index.html`, `pricing/index.html`,
  `consulting/index.html`, `work/domo-ai-pipeline-audit/index.html`, `third-strand/preview.html`) or in
  this file, or, for partners, the partners' own sites as read on 3 Dec 2026 (section 1). Never
  invent clients, results, testimonials, quotes, logos, stats, partner rates, partner website links
  or partner claims beyond those ("lower fees" is a claim — do not make it).
- No partner logos (we have none). Partner names are set as styled text.
- `third-strand/preview.html` is a private client preview (its own header: "not linked from
  willwest.dev, not in the sitemap"; noindex). Facts from it may be used, but no page links to it
  and nothing calls it shipped. The work card shows a capture of it
  (`assets/third-strand-1024.*`) and links to `/services/websites/`.
- Prices come only from `tools/site/src/data/pricing.mjs`. Rows with `status: 'proposed'` are not yet
  confirmed by Will; they render normally but the data keeps the flag. The flag is internal: it is
  never written into the public HTML. All proposed rows must be confirmed before launch.
- SaaS replacement: we have no shipped case studies with numbers. Show replacement *playbooks* by
  category and a calculator driven by the visitor's own numbers. Never show a fabricated savings figure.

## 3. Copy voice (executive)

Headlines ≤ 6 words, outcome first. Body ≤ 2 sentences per block, ~15 words per sentence. Numbers beat
adjectives. One CTA per block; verbs: Book, Price, See, Replace, Start. Confident, a little cheeky,
never cute at the expense of clarity. No jargon without a payoff. Sentence case. No emoji.

Service lines (use as written unless you have a better one that obeys the rules):

| Service | Headline | Subline |
| --- | --- | --- |
| Websites | A site that sells while you sleep. | Built, hosted and managed. One monthly fee. |
| FDE | An engineer inside your walls. | We build where your data lives. Production in 4 weeks. |
| Agentic workflows | Fire the busywork. | Agents take the repeat tasks. Your people take the wins. |
| SaaS replacement | Stop renting your software. | One custom app. No per-seat tax. |
| AI training | 200 people. One day. Fluent. | Hands-on training for teams of 10 to 200. |
| Hackathons | Ideas in. Prototypes out. | We run the room. You keep the builds. |
| Consulting | Know your next move. | A clear AI plan in two weeks, priced up front. |

Home hero: **Your business, running itself.** / Agents, apps and training that cut cost in weeks, not
quarters. / [Book a 20-min call] [See what it costs]

## 4. Architecture

Static site on GitHub Pages, no server. Generated HTML is committed.

```
tools/site/
  REDESIGN.md          this file
  build.mjs            zero-dependency generator (Node 26, ESM). `node tools/site/build.mjs`
  src/
    layout.mjs         page shell: head, header, mobile menu, bottom bar, footer
    components/*.mjs   pure functions returning HTML strings
    pages/*.mjs        one module per page; default export { path, title, description, render(ctx) }
    data/*.mjs         site, services, pricing, work, partners, proof, training — content lives here
  styles/*.css         concatenated in filename order into /assets/site/site.<hash>.css
  client/*.js          bundled (esbuild from tools/fx/node_modules) into /assets/site/site.<hash>.js
tools/fx/              three.js scenes → /assets/fx (writes assets/fx/manifest.json {"boot": "..."})
tools/qa/              Playwright (playwright-core + installed Google Chrome) visual + layout checks
tools/build.sh         fx build → site build → page_policy.py → check_search.py
```

- Generator writes `<path>/index.html` for each page module (and `/404.html`), a `sitemap.xml` from
  every indexable page, and leaves untouched: `third-strand/`, `CNAME`, `robots.txt` (unless it must
  change), `google70c9a464aa6987f3.html`, `.github/`, legacy `assets/*` images.
- `html()` helper escapes every interpolated value by default; raw HTML only via an explicit `raw()`.
- Every page: `<!doctype html><html lang="en">`, exactly one `<meta charset="utf-8">`, viewport meta,
  unique `<title>` and description, canonical `https://willwest.dev<path>`, Open Graph basics,
  `<link rel="stylesheet" href="/assets/site/site.<hash>.css">`, preloaded fonts,
  `<script type="module" src="/assets/site/site.<hash>.js">` and, on pages with a scene, the fx boot.
- Content Security Policy stays strict and is inserted by `.github/scripts/page_policy.py` (add
  `font-src 'self'`). It parses each page (HTML parser, not patterns) and hash-pins every inline
  `<script>`/`<style>` the browser would run or apply, whatever its attributes; `'self'` only when a
  `<script src>` exists. Consequences: **no `style="..."` attributes in HTML, no inline event handlers, no
  `setAttribute('style', …)`, no third-party scripts, fonts, CDNs, iframes or embeds.** Setting
  `el.style.foo = …` from JS (CSSOM) is fine. Prefer zero inline `<style>`/`<script>` blocks.
- Forms: `form-action 'none'`, no backend. Contact and quote flows build a `mailto:` (as the legacy
  estimator does) to `quotes@willwest.dev`. `site.mjs` has `bookingUrl: null`; when null, every
  "Book a call" goes to `/book/`.
- Fonts self-hosted in `/assets/fonts/` (woff2, latin subset): Newsreader (roman and italic, optical
  size 48), Libre Franklin and IBM Plex Mono, per ART-DIRECTION.md 5.1; licences in
  `assets/fonts/LICENSES.md`. `font-display: swap`; preload the Newsreader roman and Franklin files.

Generator contract (week 1, `build.mjs` header has the full text):

- Page module fields: `path` (only `'/dir/'` or `'/404.html'`), `title` (the generator appends
  " — Will West" unless the title already contains `site.name`), `description`, `render(ctx)` →
  `html```, optional `scenes`, `noindex`, `bodyClass`, `section` (the nav item
  to light, e.g. `'/services/'`; `/consulting/`, `/training/` and every service URL already map to
  Services), `stub`.
- `ctx = { page, site, data, origin, url(), bookHref(topic), pages, exists(path), assets {css, js, fx} }`;
  `data` is every export of `src/data/index.mjs`. Always link "Book" through `ctx.bookHref()`.
- Generated pages carry `<meta name="generator" content="willwest.dev/tools/site">`; deleting a page
  module deletes its page. Pages without it are legacy and left alone (only their fx boot path is
  updated). The build is all-or-nothing: one failing page writes nothing.
- **Build stubs** (`src/pages/stubs.mjs`): every route the shell links to exists from week 1 as a
  noindex placeholder with `<meta name="build-status" content="stub">`, out of the sitemap. A real page
  module with the same path replaces its stub automatically (no need to touch stubs.mjs).
  `check_search.py --release` and `--live` fail while any stub remains: all must be gone by launch.
- `check_search.py`: noindex pages are allowed only if listed in `UNLISTED` (today `/styleguide/`) or
  if they are build stubs. Any other noindex page fails, so no page drops out of search by accident.
- `tools/build.sh` order is fixed: fx build → site build → `page_policy.py` → `check_search.py`.
- The generator's lints read tags with a real tokenizer (`src/lib/tags.mjs`: any quoting, entities,
  comments and script bodies skipped). A non-same-origin script, stylesheet, preload, image, media
  or SVG `href` fails the build (`data:` only for images). Writes are preflighted (symlinks, files
  in the way, permissions) for every target before any is written; each file is written to a
  temporary name and renamed into place; old bundles and removed pages are deleted only after every
  write succeeded.
- `check_search.py` also checks `#fragment` links (also through `/dir/index.html` and `/404.html`): the
  target page must have that id. `--root <dir>` checks another tree, such as the Pages artifact.
- Deploy (`.github/workflows/site.yml`): every push and pull request to `main` runs
  `check_search.py --release` on the archive that would be published (the gate: no stub can merge
  once it is a required check, and no page can need a file the archive leaves out). The deploy
  job publishes a `git archive` of the commit, which drops everything `export-ignore`d in
  `.gitattributes` (`tools/`, `.github/`, `README.md`), so sources, notes and QA fixtures never reach
  the production domain. It is off until Will switches Pages to "GitHub Actions" and sets the
  repository variable `PAGES_DEPLOY=actions`; until then Pages serves the branch as is, `tools/`
  included.

## 5. Design system

The design system is `tools/site/art-direction/ART-DIRECTION.md`: tokens (section 4, landed verbatim
in `styles/00-tokens.css`), type (5), space (6), layout and section rhythm (7), components and the
class contract (8), photography (9), icons (10) and motion (11), with the AI-tell checklist (3) as the
review gate. Markup helpers and their signatures are contracts C2 to C4 in its section 16.2
(`src/components/ui.mjs`, `src/components/sections.mjs`, `src/figs/*.mjs`); the helper files' header
comments list what each one exports today. Run `node tools/site/scripts/contrast.mjs` after any colour
edit and `node tools/site/scripts/tells.mjs` before any gate; both must exit 0.

Behaviour contracts that the restyle kept (ART-DIRECTION.md section 15), stated here because the
spec does not repeat their detail:

- Tabs (`client/tabs.js`): `tabs()` renders `[data-tabs]` holding a `<nav aria-label>` of plain links
  to `#<panel id>` and one headed `<section>` per panel, with no tab roles, so without JS every panel
  shows, stacked, and the links are an honest contents list. The script installs
  `role=tablist/tab/tabpanel`, `aria-controls`, `aria-selected`, a roving `tabindex` and
  `data-tabs-ready` together, sets `hidden` on inactive panels, and handles ←/→/Home/End, Enter and
  Space (a tab also activates on focus and click; modified clicks stay native). Activation writes the
  panel's fragment with `location.hash` (a native entry: WebKit restores form text across it, not
  across a pushState entry) without moving the page; Back/Forward and a deep link select the panel the
  fragment names, and a fragment that names no panel restores the selection remembered in
  `history.state.tabPanels`. A `.tabs__next` button shows only while the single-row phone rail clips
  a label. Until the script runs, CSS shows the `[data-tab-default]` panel and switches by `:target`.
- Range (`client/range.js`): keep `<output id="<id>-value">`, `aria-valuetext` and the CSS property
  `--range-pct` (0%–100%, via `el.style.setProperty`) in step with each `.range` input. The readout
  keeps the server's wording; `data-range-text="{value} seats"` on the input chooses it.
- Shell state classes (`client/nav.js`): `html.js` once the bundle runs (until then `.nav-jump`, a
  plain link to `#footer-nav`, stands in for the menu toggle below 64em); `html.is-menu-open` (page
  inert, scroll locked on `html` only); `html.is-typing` (the bottom bar steps aside);
  `html.is-cta-visible` while any `data-bottom-bar-yield` element is on screen, so a phone never shows
  two call buttons at once (every in-page primary carries the attribute); `.site-header.is-stuck`.
  nav.js nudges keyboard focus clear of the sticky header and the bottom bar. On a service page every
  shell call link carries `?topic=<slug>` and the bottom bar's secondary is "See prices" → `#cost`.
- Phoenix time (`client/folio.js`): fills every `[data-phoenix-time]` and unhides its
  `[data-phoenix-clock]` on load, on `visibilitychange` and on a back/forward-cache restore, never on
  a timer (ART-DIRECTION.md 8.9, 8.14).
- Scene state classes: `.fx-host[data-fx="<scene>"][aria-hidden="true"]` inside a `[data-fx-scope]`;
  `html.fx` while a scene runs or is on its way, `html.no-fx` when a page has a host but no scene will
  run, `.is-live` on a scope while its canvas draws, `.is-static` on a scope whose scene will not run.
  Set by `tools/fx/src/boot.js`; `client/fxguard.js` sets `no-fx`/`.is-static` if the boot file never
  ran by `load`.
- `nobreak(text)` (`src/lib/html.mjs`) keeps short compounds ('20-minute') and n–n ranges with their
  unit ('2–3 weeks') on one line. Use it in decks and step bodies, never between two long words in
  display type.
- `.is-hover` / `.is-focus` mirror real states for `/styleguide/` specimens only.

Removed at the Week 3 integration gate (they must not come back; `tells.mjs` flags several): the
dark "Control Room" palette, service colours (`services[].color`, `[data-service]`/`[data-color]`
accents) and the deprecated token aliases; Inter and Space Grotesk; `serviceCard()`,
`sectionHeader()`, the `ghost`/`default` button variants, the `external` icon alias, `stat()`'s block
readout, the logo marquee; `.ops-meter` and the `opsMeter` page field; `client/home-reveal.js` and
every `data-reveal`; the `.svc-graph` wheel and the radar figure.

## 6. Navigation and conversion

Header: wordmark (left) · Services · Work · Replace SaaS · Partners · Pricing · [Book a call] (amber).
The nav breakpoint is `64em` (1024px at the default text size): em in a
media query follows the visitor's text size, so at 200% text the one-row header only shows where it
fits and the hamburger serves every narrower width. `nav.js` matches the same `64em`.
Below 64em: hamburger (`.nav-toggle`, `aria-expanded`, focus trap, Esc closes) opens `.mobile-menu`;
below 768px a fixed `.bottom-bar` with "Book a call" + "Pricing" (respects `env(safe-area-inset-bottom)`,
hidden while the menu is open, page gets bottom padding so nothing is covered).

Three ways in: hot (Book a call → `/book/`), warm (estimator on `/pricing/`, SaaS calculator on
`/replace/` → mailto quote), cool (none at launch beyond footer email). Risk reversal near every price:
Day-1 refundable checkpoint and a written fixed quote within 24 hours (both from the legacy pricing page).
The legacy page scopes the checkpoint to builds ("Every build starts with a Day-1 checkpoint"), so
`pricing.mjs` gives it `appliesTo` (websites, FDE, agentic workflows, SaaS replacement) and pages read
guarantees through `guaranteesFor(slug)`: training, hackathons and consulting show the 24-hour quote
and the fixed price only, and site-wide blocks with no service (home and hub closing bands) name the
scope ("Day-1 refundable checkpoint on every build") with the shared body, which states only the
refund condition; each build's day-one deliverable is in its `variants` wording and appears only on
that service's page (COPY-V2 B2). Extending it to more services is Will's call.
Pending Will (week 2 review): the checkpoint's body says "working software on your own data", which
does not describe a website build. Proposed per-service wording for websites, not applied: "After
day one you see real pages with your copy. If it is not the direction you want, stop and the first
payment is refunded." Also pending: whether the site, content and code stay the client's
(the Websites FAQ answer was removed until confirmed). `/book/` must read `?topic=` to prefill.

## 7. Pages

URLs, anchors and nav order are fixed (section 1, ART-DIRECTION.md section 15). Composition, openers,
figures, copy and phone/tablet behaviour for every page are in ART-DIRECTION.md section 13 (and 14);
copy in COPY-V2.md.

| Path | Spec | Built |
| --- | --- | --- |
| `/` | 13.1 | Week 3 |
| `/services/` | 13.2 | Week 3 |
| `/services/<slug>/` ×6 and `/consulting/` | 13.3, figures 13.4 | Week 3 |
| `/work/` | 13.5 | Week 4, generated |
| `/work/domo-ai-pipeline-audit/` | 13.6 | Week 4, generated |
| `/replace/` | 13.7 | Week 4, generated |
| `/training/` | 13.10 | Week 4, generated |
| `/pricing/` | 13.9 | Week 5, generated |
| `/partners/` + 3 partner pages | 13.8 | Week 5, generated |
| `/about/` | 13.11 | Week 5, generated |
| `/book/` | 13.12 | Week 5, generated |
| `/404.html` | 13.13 | Week 5, generated, `noindex` |
| `/styleguide/` | 13.14 | Week 3; internal, `noindex`, not in the sitemap |

## 8. three.js scenes

The four scenes (`controlroom`, `bricks`, `room`, `lost`), their static SVG figures, DOM contracts,
geometry and motion are specified in ART-DIRECTION.md section 12; the figure renderers are pure
modules in `tools/site/src/figs/` shared by the page and the scene.

The lifecycle contract is unchanged (ART-DIRECTION.md 12.0 and 15). `tools/fx/src/boot.js` owns it:
`mount(host, kind, { settled, onDown })` returns `{ destroy }`. A scene that stops on its own restores
its static design and calls `onDown('lost' | 'error' | 'no-fit')`; boot.js restarts it (a lost
context, twice, settled, once the tab is visible) or releases it. `destroy()` (pagehide) is silent;
boot.js restarts scenes, settled, after a back/forward-cache restore. One scene moves at a time;
scenes pause off-screen; canvas pixel ratio ≤ 1.5 (≤ 1.25 on coarse pointers); canvases sit in
`aria-hidden` hosts and every interactive target has an HTML twin. Budget: three.js plus every scene
≤ 180 KB gzip, loaded after first paint. Without WebGL2, with Save-Data or under reduced motion no
scene loads and the static SVG is the design: never a blank hole. Each plate's `aspect-ratio` is fixed
in CSS, so a scene going live or failing never shifts the page (CLS 0).

Build note: every scene module must import from `src/figs/` (and so `src/lib/html.mjs`), or none may;
if only some do, esbuild emits an empty shared chunk that `check_search.py` rejects.

## 9. Quality bar

- Viewports that must be flawless: 360×740, 390×844, 430×932, 768×1024, 820×1180, 1024×1366,
  1024×768, 1180×820, 1280×800, 1440×900, 1920×1080.
- No horizontal scroll at any width 320–1920. No clipped or overlapping text. Touch targets ≥ 44×44 on
  touch layouts. Hover-only affordances have tap/focus equivalents. Tabs, menus, FAQ and filters are
  keyboard operable with visible focus. WCAG 2.2 AA contrast.
- No console errors, no CSP violations, no 404s for assets, valid internal links.
- The home LCP is the heading, deck or eagerly loaded cover photograph. The websites service
  capture is also eligible. The QA check is “a scene is never the LCP element” (ART-DIRECTION 12.0, R3).
  Each page's CSS+JS (excluding three) ≤ 60 KB gzip.
- `python3 .github/scripts/check_search.py --release` passes with zero stubs. Check the noindex 404 at a nested missing address and verify all four map destinations. `tools/qa` report is clean.
- QA harness (`tools/qa`, see its README): `node tools/qa/run.mjs` audits every published page
  (stubs and noindex pages included, not just the sitemap) in Chrome and WebKit (the iPhone/iPad
  engine) at all 11 viewports, and breaks WebGL six ways on every page with a scene (`fallback`); `--motion reduce` repeats it under reduced motion. Run both, plus
  `node tools/qa/selftest.mjs --webkit`, at every review gate. Shots of pages taller than 12000px are
  saved in parts (`<page>--part2.jpg`, …). R19 bounds page teardown and `context.close()` after an audit
  timeout so a stalled WebKit context releases its worker. Keep the checks, viewports and report format.
- Deliberate effects that clip or overflow on purpose (a marquee) may opt out of named QA checks with
  `data-qa-ignore="overflow clip overlap tap cover"` on the element, with a comment saying why.
