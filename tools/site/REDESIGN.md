# Control Room redesign — build bible

Every builder reads this first. It is the contract between workstreams. If you need to change a
contract (a class name, a file path, a data shape), change it here in the same edit and say so in
your report.

**Art direction v2 (from Week 3).** After Will's Week 2 verdict ("This looks very AI created so far"),
the design was redone as "Field Notes": light paper, cool ink, one signal red, Will's own first-person
voice, and the Control Room graph redrawn as a service scope whose geometry comes from `pricing.mjs`.
`tools/site/art-direction/ART-DIRECTION.md` (design, components, scenes, pages, migration plan) and
`tools/site/art-direction/COPY-V2.md` (every word, voice rules, fact flags) **supersede section 3 and
section 5 of this file, and the parts of sections 6 (CTA wording), 7 and 8 that conflict with them**;
everything else here (facts policy, architecture, generator and CSP contracts, quality bar) still
holds. Read those two files before building anything visual.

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

| Partner | What we can say (nothing more) | URL |
| --- | --- | --- |
| Blue Finch | Credit card transaction processing we offer through Blue Finch | `/partners/blue-finch/` |
| Go.AI | We sell local / private model inference through Go.AI | `/partners/go-ai/` |
| ClearSquare | Our partner for BI work and heavier builds that need a team on a shorter timeline | `/partners/clearsquare/` |

## 2. Facts policy (hard rule)

- Use only facts that are on the legacy site (`git show legacy-source:index.html`, `pricing/index.html`,
  `consulting/index.html`, `work/domo-ai-pipeline-audit/index.html`, `third-strand/preview.html`) or in
  this file. Never invent clients, results, testimonials, quotes, logos, stats, partner rates, partner
  website URLs or partner claims ("lower fees" is a claim — do not make it).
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
- Fonts self-hosted in `/assets/fonts/` (woff2, latin subset): Space Grotesk (display, 500–700) and
  Inter (body, 400–600). `font-display: swap`; preload the two primary files.

Generator contract (week 1, `build.mjs` header has the full text):

- Page module fields: `path` (only `'/dir/'` or `'/404.html'`), `title` (the generator appends
  " — Will West" unless the title already contains `site.name`), `description`, `render(ctx)` →
  `html```, optional `scenes`, `noindex`, `bodyClass`, `opsMeter` (home only), `section` (the nav item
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

## 5. Design system — "Control Room"

Dark only (`color-scheme: dark`). Deep navy base, electric teal = live data, warm amber = action.

```
--bg-0 #070B16   page            --ink-1 #F4F6FF  headings
--bg-1 #0B1020   base sections   --ink-2 #B8C0DA  body
--bg-2 #121A33   cards           --ink-3 #8D96B8  meta (must pass 4.5:1 on --bg-2)
--bg-3 #1B2547   raised/hover    --line  rgba(148,163,255,.14)   --line-2 rgba(148,163,255,.24)
--teal  #2EE6C5  live, links, focus ring
--amber #FFB547  primary CTA fill (text on it #1A1200)
--violet #8B7CFF  --sky #5CC8FF  --coral #FF6B6B  --lime #7EE787  --orchid #C792EA
added in week 1 (design system):
--bg-4 #222D55   hover on a raised control (.btn)
--amber-hi #FFC870  primary CTA hover fill        --on-amber #1A1200  text on amber
--line-field #6872A0  form-control boundary (3:1 on every surface; --line/--line-2 are decorative)
```

`--logo-keyline` (week 1: a 1px outline drawn with four chained drop-shadows round dark-ink client
logos) was removed in week 2: zoomed, it read as hollow, double-stroked text. Dark-ink marks
(`data-keyline`) are now inverted to solid light-grey ink, `filter: grayscale(1) invert(1)
brightness(.9)` (every logo PNG has alpha), and keep grayscale on hover (an inverted brand colour
would be wrong); the light marks still turn to brand colour on hover.

No contract colour changed: all 100 text/background and UI pairs the CSS uses pass WCAG AA (tightest:
violet text on `--bg-3`, 4.58:1). `node tools/site/scripts/contrast.mjs` re-checks them from
`styles/00-tokens.css`; run it after any colour edit.

Token families in `styles/00-tokens.css` (use these, not literals): `--font-display/-body/-mono`;
`--text-xs/sm/base/lg/xl/2xl/3xl/display/stat` (fluid 360→1280px); `--space-1…32` (4px steps);
`--gutter`, `--section-y(-tight)`, `--grid-gap`, `--card-pad`, `--max`, `--max-narrow`, `--measure`,
`--header-h`, `--tap` (44px); `--radius-1/2/3/pill`; `--shadow-1/2/3`, `--inset-hi`, `--glow-teal(-sm)`,
`--glow-amber`, `--glow-accent`; `--z-below/base/raised/sticky/meter/header/bottom-bar/overlay/modal/toast/skip`;
`--dur-1…4`, `--ease-out/in-out/spring`. Breakpoints (comment only): 640 / 768 / 1024 / 1280, mobile-first.
A token that reads `--accent` must be re-declared on `[data-service], [data-color]` (see `--glow-accent`).

Service colours (used for the node, chip, card accent and its scene colour): websites sky, FDE teal,
agentic-workflows violet, saas-replacement coral, ai-training lime, hackathons amber, consulting orchid.

Type: display Space Grotesk 600–700, tight tracking (-0.02em), fluid `clamp()`; body Inter 16–18px,
line-height 1.6; small caps labels Space Grotesk 12–13px, uppercase, +0.12em. Radius 12 / 18 / 28.
Spacing on a 4px grid. Max content width 1200px; gutter `clamp(16px, 4vw, 40px)`.

Shared class contract (header/footer by the platform builder; everything else by the design system):

- Layout: `.container`, `.section`, `.section--tight`, `.grid`, `.grid--2/3/4`, `.stack`, `.cluster`
- Type: `.eyebrow`, `.display`, `.h1`, `.h2`, `.h3`, `.lede`, `.muted`, `.mono`
- Actions: `.btn`, `.btn--primary` (amber), `.btn--ghost`, `.btn--sm`, `.link-arrow`
- Surfaces: `.card`, `.card--service` (+ `data-service="<slug>"` sets `--accent`), `.chip`, `.stat`,
  `.logo-strip`, `.price-table`, `.tabs` / `.tab` / `.tab-panel`, `.faq` (native `<details>`)
- Forms: `.field`, `.input`, `.select`, `.range`, `.radio-card`, `.form-note`, `.form-error`
- Shell: `.site-header`, `.site-nav`, `.nav-toggle`, `.mobile-menu`, `.bottom-bar`, `.site-footer`,
  `.skip-link`, `.ops-meter`
- Scenes: `.fx-host` (+ `data-fx="<scene>"`, `aria-hidden="true"`); `html.fx` while a scene runs or is
  on its way, `html.no-fx` when a page has a scene host but no scene will run (any more), and
  `.is-static` on a `[data-fx-scope]` whose scene will not run (failed, or lost its GPU context for
  good). Set by `tools/fx/src/boot.js`; `client/fxguard.js` sets `no-fx`/`.is-static` if the boot
  file itself never ran by `load`.
- Design-system extras (week 1): `.section--band`, `.section-header(--center)`, `.eyebrow--live`,
  `.prose`, `.btn--lg`, `.btn--block`, `.btn__icon`, `.card__eyebrow/__title/__text/__meta/__link/__foot`
  (`.card__link` stretches over its card), `.chip` on `a`/`button`/`label` (44px, selected via
  `aria-pressed`/`aria-current`/`:checked`), `.stat__value/__label`, `.logo-strip--marquee` (+ CSS-only
  pause toggle), `.price-table__table`, `.tabs__list/__panels`, `.tab-panel__title`, `.faq__item/__q/__a`,
  `.field__label/__req/__optional`, `.field--wide` (spans every column of a form grid: for selects
  with long options), `.range-field`, `.radio-group(__options--2/3)`, `.radio-card__*`.
  Utilities: `.visually-hidden(-focusable)`, `.container--narrow/--wide`, `.stack--xs/sm/lg/xl/2xl`,
  `.cluster--xs/lg/center/end/between`, `.text-*`, `.hide-below-{sm,md,lg,xl}`, `.hide-{sm,md,lg,xl}-up`.
  `.is-hover` / `.is-focus` are for `/styleguide/` only. Element margins are reset to 0: space with
  `.stack`, `.grid`, `.cluster` or `.prose`.
- Markup helpers: `src/components/ui.mjs` (`button`, `linkArrow`, `serviceCard`, `chip`, `stat`,
  `sectionHeader`, `tabs`, `faq`, `priceTable`, `logoStrip`, `field`, `selectField`, `textareaField`,
  `rangeField`, `radioCards`, `icon`). Use them rather than hand-writing component markup.
- Motion (WCAG 2.2.2): anything that moves on its own stops within 5 s or has a pause control.
  `.eyebrow--live` pulses twice (4.8 s) and holds; the logo marquee has its Pause toggle; the
  service hero is a still graph. Never add an `infinite` animation without a pause control.
- Colour restraint: section eyebrows on the home page (`.home-head`) and the hub's section headers
  are `--ink-3`. Teal stays for what is live (`.eyebrow--live`, panel labels, the Ops meter),
  links and focus; amber only for actions (no amber glows, step numbers or dashed amber borders).
- `nobreak(text)` (`src/lib/html.mjs`) escapes text and keeps short hyphenated compounds
  ('20-minute', 'per-seat', ≤ 12 characters) and n–n ranges with their unit ('2–3 weeks') on one
  line (`<span class="nowrap">`). Use it for ledes, sublines and step bodies; not inside narrow
  cells (panel facts), where a nowrap range can overflow at 200% text.
- Shared page sections (week 2, `src/components/sections.mjs` + `styles/55-sections.css`; use them on
  every page rather than re-styling a card): `fromPrice(service, pricing)` → `'From $2,000'` /
  `'From $300/mo'` / `'Quoted'` / `null` (a plain string, first pricingKey only; the rule lives in
  `data/index.mjs` `fromPrice()`, also `ctx.data.fromPrice(slug)`, so every page shows one entry price);
  `workCard(item, { level, eager, sizes, link })` (`.work-card`, `--readout` when the item has no
  photo: a leading figure in `result` ('67 people now run the work') is set at stat size in
  `.work-card__readout-num` and the panel takes the row's spare height; the heading holds the title
  only and the visible cue `#work-cue-<slug>` describes the link through `aria-describedby`;
  `link: false` or no `href` renders `.work-card--static`, with no link and no cue, for a card on
  the page its link points to);
  `partnerCard(partner, { level, detail, cta })` (`.partner-card`: category, styled name, one line (the
  headline, which never repeats the name; `detail: true` adds the §1 subline), CTA: the partner's
  Book link, or with `cta: 'page'` "About <name>" → `/partners/<slug>/`, used on home and the hub so
  they do not add three Book links). Lists of partner cards marked `.partner-rows` lay each card
  out as a row (name | line + CTA) from 480 to 1023px;
  `ctaBand({ title, lede, primary, secondary, eyebrow, id, service, omit })` (`.cta-band`, a whole
  section, its primary carries `data-bottom-bar-yield`; the promises under it are the first two of
  `guaranteesFor(service)` minus the keys in `omit`, e.g. `['quote-24h']` when the title says it;
  after a plain `.section` it drops its own top padding so the two paddings never stack);
  `proofBand(stats)` (`.proof-band`); `priceCards(rows, { level })` (`.price-cards`/`.price-card`,
  `.price-tag`; a row's `status` is never rendered); `photoBand(items, { sizes })` (`.photo-band`,
  `data-count`, `data-shape="landscape"`); `relatedServices(list, { level })` (`.related-services`).
  Small parts: `.chip--sm` (non-interactive chip), `.tick` (check mark).
- Service template (week 2, `src/components/service-page.mjs` + `styles/51-services.css`, prefix
  `.svc-`): `servicePage(ctx, service, { eyebrow, related, partners, extra, faqExtra, photos })` and
  the hub card `serviceTile(ctx, service, { level, index })`. Page anchors: `#who`, `#get`, `#how`,
  `#proof`, `#cost` (the hero's "See pricing" target), `#faq`, `#related`, `#partners`.
  Hero: eyebrow, h1 (the LCP element), subline, CTAs; `service.summary` leads "What you walk away
  with." instead. The panel is `.svc-graph`, a still of the controlroom graph (WIDE layout, same
  links) with this service's node lit and labelled (label ≥1024px), and facts that name the entry
  offer ("Start with: Idea Sprint", price, timeline, quote) so they never read as the whole
  service. Proof: "Work that shipped." + `workNote` only when a Domo item is shown; a case linking to
  the page itself renders without its link. Cost: the amber Book button sits under the guarantees.
  Closing band: build services "Your fixed quote, in 24 hours." (omit the 24-hour tick); training,
  hackathons and consulting name their outcome and show both promises; one CTA (SaaS replacement
  keeps "Run your numbers"). Hub tiles and home router cards carry the service name in their
  heading (visually hidden before the slogan).
- Fade-in contract (week 2, `client/home-reveal.js`, rules in `styles/50-home.css`): mark a block
  `data-reveal` (fades as one), `data-reveal="stagger"` (its children fade in turn) or
  `data-reveal="stagger-list"` (the children of its one child, for a component that renders its own
  `<ul>`). Nothing is hidden unless the script set `html.reveal-ready`, which it does only when motion
  is allowed; it adds `.is-revealed` on entry and `.is-instant` when keyboard focus lands inside.
  Opacity and transform only (CLS 0). Today only the home page uses it.
- Tabs behaviour contract (client JS): `tabs()` renders `[data-tabs]` with `role=tablist/tab/tabpanel`;
  tabs are anchors to `#<panel id>` and work with no JS. The script sets `data-tabs-ready` on the root,
  `hidden` on inactive panels, `aria-selected` and a roving `tabindex`, handles ←/→/Home/End, and
  selects the panel named by `location.hash` on load. Until then CSS shows the `[data-tab-default]`
  panel and switches by `:target`.
- Range contract (client JS): keep `<output id="<id>-value">`, `aria-valuetext` and the CSS property
  `--range-pct` (0%–100%, via `el.style.setProperty`) in step with each `.range` input.
- Both are implemented (week 1 integration): `client/tabs.js` and `client/range.js`. The range readout
  keeps the server's wording ("120 seats" → "125 seats"); set `data-range-text="{value} seats"` on the
  input to choose it, or listen for `input` and write your own readout (a currency total, say).
- Shell state classes (platform, `client/nav.js`): `html.js` once the bundle runs (until then, or
  if it never runs, `.nav-jump` stands in for the menu toggle below 64em: the same icon, a plain link
  to the footer navigation `#footer-nav`, which lists every page), `html.is-menu-open` while the mobile menu is open (page inert, scroll locked on
  `html` only), `html.is-typing` while a text field has focus (bottom bar steps aside),
  `html.is-cta-visible` while an element marked `data-bottom-bar-yield` (a page's own primary CTAs,
  e.g. the home hero buttons) is on screen: the bottom bar stays hidden so a phone never shows two
  "Book a call" buttons at once. Rule: every amber Book button inside `<main>` carries the
  attribute, and so does the footer's Book button. On a service page every shell Book link (header,
  menu, bottom bar, footer) carries the page's topic (`?topic=<slug>`), and the bottom bar's
  secondary is "See pricing" → `#cost`,
  `.site-header.is-stuck` after scrolling. nav.js also nudges keyboard focus clear of the sticky header
  and the bottom bar. `.ops-meter` lives inside `.site-header` (track on the header's bottom edge,
  readout from 1280px). Footer social links: LinkedIn, GitHub, "Keynote video" and "Podcast"
  (`site.social.youtube`/`.spotify` are the keynote and the podcast episode, not channels).

## 6. Navigation and conversion

Header: wordmark (left) · Services · Work · Replace SaaS · Partners · Pricing · [Book a call] (amber).
The nav breakpoint is `64em` (1024px at the default text size; the Ops meter readout `80em`): em in a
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
scope ("Day-1 refundable checkpoint on every build"). Extending it to more services is Will's call.
Pending Will (week 2 review): the checkpoint's body says "working software on your own data", which
does not describe a website build. Proposed per-service wording for websites, not applied: "After
day one you see real pages with your copy. If it is not the direction you want, stop and the first
payment is refunded." Also pending: whether the site, content and code stay the client's
(the Websites FAQ answer was removed until confirmed). `/book/` must read `?topic=` to prefill.

## 7. Pages

| Path | Page |
| --- | --- |
| `/` | Home: hero graph · logo strip · service router · proof numbers · featured work · Replace SaaS teaser · training & hackathons band · partner bench · pricing preview · final CTA |
| `/services/` | Services hub |
| `/services/<slug>/` ×6 and `/consulting/` | Service template: outcome headline · who it's for · what you get · how it works · proof · price range · FAQ · CTA |
| `/work/` | Gallery, filter chips (Websites · Agents · Apps · Training · Hackathons · SaaS) |
| `/work/domo-ai-pipeline-audit/` | Existing case study, restyled, content kept |
| `/replace/` | SaaS replacement playbooks + calculator + "when to keep the SaaS" |
| `/partners/` + 3 partner pages | Partner bench |
| `/pricing/` | All services, tabbed; estimator (legacy logic) with a service picker first |
| `/training/` | Training tiers (≤25, ≤75, ≤200) + hackathons |
| `/about/` | Will, keynote, logos, point of view |
| `/book/` | Booking / contact (mailto form, booking link when configured) |
| `/404.html` | Lost scene restyled |
| `/styleguide/` | Internal QA page, `noindex`, not in sitemap |

## 8. three.js — Concept A scenes

Scene module contract (`tools/fx/src/boot.js` owns the lifecycle): `mount(host, kind, { settled,
onDown })` returns `{ destroy }`. A scene that stops on its own restores its static design and calls
`onDown('lost' | 'error' | 'no-fit')`; boot.js restarts it (lost context) or releases its space.
`destroy()` (pagehide) is silent; boot.js restarts scenes, settled, after a back/forward-cache restore.

Rule: one scene moving at a time; every scene teaches or navigates. Budget: three.js + all scenes
≤ 180 KB gzip, loaded after first paint by `boot.js`. Pause off-screen. Pixel ratio ≤ 1.5 (≤ 1.25 on
phones). Particle counts scale down on touch / small screens. Without WebGL2, with Save-Data, or with
reduced motion: a still frame or the static HTML design — never a blank hole. Canvas `aria-hidden`.
Every interactive 3D target has a real HTML twin (link/button).

1. `controlroom` (home hero): a living company graph. Seven service nodes, each in its service colour,
   linked by flowing data pulses; tangled links straighten into clean paths as the scene settles. The
   node labels are real `<a data-node="<slug>">` links in the hero; the scene projects each node and
   moves its label with `el.style.transform`. Hover/focus/tap a label → that node lights up ("an agent
   takes it"). Without WebGL the labels render as a tidy chip grid.
   DOM contract (home.mjs ↔ 50-home.css ↔ 60-fx.css ↔ controlroom.js):
   `.hero[data-fx-scope]` > `.hero__panel` > `.fx-host.hero-fx[data-fx="controlroom"][aria-hidden="true"]`
   + `nav.hero-nodes` > `a.hero-node[data-node][data-service][data-color]` with `span.hero-node__dot` +
   `span.hero-node__label`. The scene lays nodes out inside `.hero-nodes` and adds `is-live` to the scope
   on its first frame; only `.is-live` rules turn the chips into absolutely positioned pills, and each
   pill glides from its chip's place to its node (instantly under reduced motion), visible and
   clickable throughout. CSS reserves the graph's height on `.hero-nodes` from first paint whenever
   scripting is on (`@media (scripting: enabled)`), so going live never shifts the page (CLS 0, reduced
   motion included); `html.no-fx` or `.is-static` on the scope release it whenever the scene will not
   run: no WebGL2, Save-Data, no context, a module or the boot file failing to load, an error, or a
   lost GPU context that cannot be recreated (boot.js retries a lost context twice, settled, once the
   tab is visible, keeping the space while it does). `--fx-nodes-h` on `.hero` overrides that height;
   `.is-hot` marks the label whose node has the pointer; `--node` is the label's service colour.
2. `bricks` (`/replace/` + home teaser): floating SaaS bricks collapse into one custom block as the
   calculator total updates (listens for a `saas:update` CustomEvent with `{tools, monthly}`).
   Home slot (week 2): `.home-saas` > `.saas-teaser__visual[data-scene-slot="bricks"][data-reveal]`
   (positioned, `isolation: isolate`) holds the CSS stand-in `.bricks` (`aria-hidden`), which is the
   static design the scene must fall back to. Week 3 adds `'bricks'` to home.mjs `scenes`, a
   `.fx-host[data-fx="bricks"]` inside the slot and a `[data-fx-scope]` on it, and may drop its
   `data-reveal`.
3. `room` (`/training/` + home band): 200 particles assemble into a room-sized grid of seats.
   The home band has no slot yet (week 3 picks the host; `.home-training__photos` holds real photos
   that must stay readable, so the scene belongs behind the copy column or in a new element).
4. `lost` (404): existing scene, recoloured.
5. Ops Health meter (`.ops-meter`, home only, HTML/CSS, not WebGL): climbs 42% → 98% with scroll
   progress; static at 98% under reduced motion; never covers content or the bottom bar.

## 9. Quality bar

- Viewports that must be flawless: 360×740, 390×844, 430×932, 768×1024, 820×1180, 1024×1366,
  1024×768, 1180×820, 1280×800, 1440×900, 1920×1080.
- No horizontal scroll at any width 320–1920. No clipped or overlapping text. Touch targets ≥ 44×44 on
  touch layouts. Hover-only affordances have tap/focus equivalents. Tabs, menus, FAQ and filters are
  keyboard operable with visible focus. WCAG 2.2 AA contrast.
- No console errors, no CSP violations, no 404s for assets, valid internal links.
- LCP element is HTML text, never the canvas. Each page's CSS+JS (excluding three) ≤ 60 KB gzip.
- `python3 .github/scripts/check_search.py` passes. `tools/qa` report is clean.
- QA harness (`tools/qa`, see its README): `node tools/qa/run.mjs` audits every published page
  (stubs and noindex pages included, not just the sitemap) in Chrome and WebKit (the iPhone/iPad
  engine) at all 11 viewports, and breaks WebGL six ways on every page with a scene (`fallback`); `--motion reduce` repeats it under reduced motion. Run both, plus
  `node tools/qa/selftest.mjs --webkit`, at every review gate. Shots of pages taller than 12000px are
  saved in parts (`<page>--part2.jpg`, …).
- Deliberate effects that clip or overflow on purpose (a marquee) may opt out of named QA checks with
  `data-qa-ignore="overflow clip overlap tap cover"` on the element, with a comment saying why.
