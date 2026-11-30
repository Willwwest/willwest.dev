# willwest.dev Art Direction v2: "Field Notes"

Status: **binding** from Week 3 onward. Where this file or `COPY-V2.md` conflicts with
`tools/site/REDESIGN.md`, this file wins for design (REDESIGN sections 5, 7 and 8 and the CTA wording
in section 6) and `COPY-V2.md` wins for words (REDESIGN section 3). Everything else in REDESIGN (facts
policy, architecture, generator contract, CSP, data rules, QA bar) still holds and is restated in
section 15.

Why this exists: Will looked at the Week 2 build and said "This looks very AI created so far." Four art
directors built rival prototypes, four judges scored them, and this document turns the winner plus the
judges' fixes into one spec that builders who never saw the prototypes can follow.

Folder contents:

| Path (relative to `tools/site/art-direction/`) | What it is |
| --- | --- |
| `ART-DIRECTION.md` | This spec. Binding. |
| `COPY-V2.md` | Final copy deck, voice rules and fact flags. Binding for every word on the site. |
| `fonts/` | The four woff2 files and `LICENSES.md`. Copy them to `/assets/fonts/` (section 5). |
| `reference/index.html`, `service.html`, `styles.css`, `script.js` | The winning Field Notes prototype, unchanged except for asset paths. Open it through `node tools/qa/serve.mjs` at `/tools/site/art-direction/reference/`. It **predates** v2: see section 17 for every difference. |
| `reference/shots/` | The prototype's screenshots at 1440, 820 and 390 (home and the agentic service page). |
| `reference/field-notes-spec.md` | The art director's original spec. Background only. |
| `reference/v2/hero-sketch.html` + `.css` | A static v2 sketch of the folio, masthead, home hero (with the scope graph) and credits, in the v2 palette. It is the visual target for section 13.1 rows 0 to 2. |
| `reference/v2/scope-geometry.mjs` | Pure geometry for the hero graph, the starting point for `src/figs/scope.mjs` (section 12.1). |
| `reference/v2/build-sketch.mjs` | Regenerates `hero-sketch.html` from the geometry (`node build-sketch.mjs` in that folder). |
| `reference/README.md` | How to open the reference and what it does not show. |

Read order for a builder: sections 1, 3, 4 to 8, then your workstream in section 16, then the pages you
own in section 13.

---

## 0. Ten rules that override everything else

1. **Paper, ink and one red.** The page is light paper (`--bg-0` `#F4F4F1`) with cool near-black ink.
   The only colour is the signal red `#CC2E1A`, and it means "live" or "do this next". Photos and
   client logos are the only other colour on any page.
2. **Will is on the first screen** at every width, and every photo is real and captioned with a
   specific, true fact.
3. **The hero graph tells the truth.** It is a drawn instrument whose geometry comes from
   `pricing.mjs`: distance from the centre is how long each service's first offer takes.
4. **No section looks like its neighbour.** Each section uses a different composition and a different
   opener than the one before it (section 7).
5. **No cards, pills, glows, gradients, shadows, glass, rounded boxes, eyebrows or rainbow coding.**
   Radius is 2px on controls and 0 everywhere else.
6. **Numbers 01 to 07 belong to the seven services** and mean the same service everywhere: hero graph,
   services index, service-page breadcrumb, footer. Sections are never numbered.
7. **Will speaks in the first person**, in sentences, using his own legacy lines where they exist.
   No slogans (COPY-V2.md).
8. **Nothing invented moves.** Anything animated or "live" is real data (the Phoenix clock, prices,
   lead times) or the visitor's own input. Motion runs once and holds.
9. **The page is still.** No scroll-reveal fades. Content is at full opacity at first paint.
10. **Every rule has a test** (section 3). If a screenshot fails a test, it is not done.

---

## 1. The idea

willwest.dev is the **field notebook of an engineer who builds AI inside other people's companies**.
Each page reads like a well-set working document: a newspaper-grade serif for what Will says, a sober
grotesque for what you click, a typewriter mono for times, captions and units, hairline rules, graph
paper where something is measured, and an editor's red pencil for the one thing that is live or the one
thing to do next.

The Control Room concept survives as the notebook's main instrument. The home hero holds a drawn
**service scope**: your company is the square at the centre, and the seven services sit on their own
bearings at a distance equal to how long their first offer takes (half a day for training, six weeks
at most for a SaaS replacement). When the page loads, seven ink pulses leave the centre together and
arrive in lead-time order, so the visitor literally watches the business get served. Hover a service
and its route inks red. It is the only graph on the site that encodes something, and it is the reason
three.js is there.

The evidence is the hero material. Will on the Domopalooza 2026 mainstage is in the first screen at
1440 and 820, his face is in the first screen at 390 (the sign-off headshot, then the photo), and every
photo carries a specific caption ("Josh James watching from the right"). The fix log from the live
pipeline audit is reset as a real printed table with its real rows, typo included. Prices sit in ruled
indexes and rate cards next to the guarantees that make them safe to act on.

The fun is specific and dry: pulses that arrive in the order the work actually ships, 200 seats that
fill in tiers that match the price list, a misspelled `Prinicial residence` filter shown in red pencil,
the Phoenix time beside "Usually replies same day", a closing letter addressed "To whoever owns the
problem," and signed by the person who writes the code.

---

## 2. The decision and why

### 2.1 Ranking

Weighted totals (out of about 100) from four judges: three Claude lenses and Codex.

| Direction | Craft | Buyer | Build | Codex | **Mean** | Not-AI (mean of 10) | Judge wins |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Field Notes** (warm paper, serif, one vermilion) | 96 | 95.5 | 92 | 100 | **95.9** | **8.0** | **3** |
| Blueprint (drafting set, blue ink, red markup) | 95 | 93 | 87 | 99 | 93.5 | 7.6 | 0 |
| Mission Ops (graphite console, orange, mono) | 93 | 94.5 | 92 | 90 | 92.4 | 6.1 | 0 |
| Studio Bold (poster, orange fields, Bricolage) | 90 | 88.5 | 93 | 92 | 90.9 | 7.5 | 1 (build) |

**Decision: Field Notes**, with grafts. It won three of four judges, scored highest on not looking
AI-made, credibility and copy, and was the most robust build (10 KB CSS, 1 KB JS, no reveal
animation, no overflow). No judge found a blocker. Its two serious weaknesses were both fixable and
are fixed here:

1. **The Control Room left the hero** (concept fit 5 to 7). Fixed: the graph returns to the first
   screen as the service scope (section 12.1), with real meaning instead of decoration.
2. **It sat too close to the Anthropic/Claude house look** (cream `#F3EEE3`, book serif, terracotta
   accent). Fixed: the paper is cooler and whiter (`#F4F4F1`, Lab b* 1.5 instead of 5.9), the ink is a
   cool blue-black, and the accent is a truer, more saturated vermilion (`#CC2E1A`, chroma 78 instead
   of 68, hue 39° instead of 42°; the Claude terracotta is chroma 49, lightness 60). Graph paper,
   hairline rules and documentary photography carry the identity.

Mission Ops was rejected as the base because it is still a dark dev-tool site (not-AI 6.1), Studio
Bold because its orange fields and Bricolage read as a 2024 template and it kept the fake meter, and
Blueprint because the drafting costume runs across every page and it was the hardest to build. Their
best ideas are grafted below.

### 2.2 Grafts taken

| From | What | Where it lands |
| --- | --- | --- |
| Mission Ops | Scope geometry: distance from centre = lead time from `pricing.mjs`, fixed bearings, labels in fixed side columns, a numbered legend under 700px | Hero graph, 12.1 |
| Mission Ops | True ambient data in place of the Ops Health meter: Phoenix local time and "Usually replies same day" | Folio strip, 8.9 |
| Mission Ops | The Domo fix log rebuilt as a printed HTML table with the real rows | Home work, audit page, 8.13 |
| Mission Ops | "Keep the SaaS when" list beside the SaaS pitch | Home SaaS band, `/replace/`, SaaS page |
| Mission Ops + Blueprint | "Where the agent stops and a person decides" as a marked-up example workflow | Agentic service figure, 13.4 |
| Blueprint | One numbering system (01 to 07) threaded through graph, index, breadcrumb and footer | Rule 6, 8.4, 13.3 |
| Blueprint | Headshot plus "You talk to the person who writes the code" and the guarantees right under the hero CTA | Hero sign-off, 8.6 |
| Blueprint | A figure per service page drawn by pure functions (`figs.mjs`) that also feed the scene | 12, 13.4 |
| Blueprint + Mission Ops | Metric-matched fallback `@font-face` so the font swap does not reflow headlines | 5.3 |
| Studio Bold | One poster-scale numeral per page (the 67) | Home record, 13.1 |
| Studio Bold + Mission Ops | Client logos grouped by industry like film credits | Credits, 8.11 |
| Studio Bold | The phone bar yields while an in-page Book button is on screen (already the contract; keep it) | 8.10 |
| Studio Bold | "It's 9:41 am in Phoenix" by the closing CTA | Letter, 8.14 |
| Studio Bold + Mission Ops | Training tier prices beside the 200-seat chart | Home training, `/training/` |

### 2.3 Must-fixes, and where each is handled

| Must-fix (judge) | Resolution |
| --- | --- |
| Graph back in the first screen at 1440 and 820, right after the portrait at 390, with real meaning and enough line weight (craft, buyer, codex) | 13.1 row 1, 12.1. Spokes are 1px ink at 70%, the lead-time range is a 3px bar, nodes are 1.5px rings. |
| Hero type collision `busywork` / `itself` (craft) | New H1; hero leading 1.04 (checked clean in the v2 sketch at 1440); descender/ascender crop check at 360, 390, 430, 820, 1024, 1440 at every gate (3.3 step 3). |
| Replace the hero headline; no italic one-word emphasis (craft, buyer) | H1 "I build AI where your data already lives." Italic is banned in headlines (5.4). |
| Move off the Anthropic palette (craft, build) | Section 4. |
| Price table head inconsistency; 6–8px between "Start here"/"Next" and offer titles (craft) | 8.7, 8.8. |
| Fun and point of view: the graph run, the seat fill, a poster numeral (craft) | 11, 12.1, 12.3, 13.1 row 4. |
| Turn the 6-up record grid into a sourced ledger; tighten spacing and page length (craft) | 8.12, 7.5 (page length budgets). |
| Balance phone h2 breaks; check headings at 360/390/430 (craft) | `text-wrap: balance` on every display heading, plus the gate check. |
| No Ops Health meter; Phoenix time instead (craft, build, codex) | `.ops-meter` removed; folio strip 8.9. |
| Proof and risk reversal in the first screen; 200+ line readable (buyer) | Proof line in Franklin 17px with serif numerals; sign-off with guarantees under the CTA (13.1). |
| In-page CTA within the first 844px at 390; bar hidden while the hero CTA shows (buyer) | 13.1, 14.1. Measured in the v2 sketch: CTA top at about 486px. |
| Honest CTA: no "Book" while the route is email (buyer, codex) | "Set up a call" / "Set up a 20-minute call" while `site.bookingUrl` is null, everywhere (COPY-V2 B1). |
| "Who is Will" paragraph from legacy copy; logos by industry (buyer) | Home record section, credits. |
| Remove editorial tics: drop cap, hanging quote mark, Fig. numbers, coordinates, scale bar, colophon, italic "now" (buyer, codex) | Banned in section 3 (V17). |
| Fix the Claude Code caption; never show soft phone photos above native sharpness (buyer) | Captions come from `proof.mjs` verbatim; size caps in 9.2. |
| Service page on phones: breadcrumb wrap; price in the first screen (buyer, codex) | 13.3 hero order: breadcrumb, H1, deck, spec block, CTA, then figure. |
| Update REDESIGN for light theme; confirm prices (buyer) | Pointer paragraph in REDESIGN; tokens in section 4; prices in open questions (18). |
| Qualify "four weeks" by scope; attribute Domo next to the figures; one attributable outcome near the hero (codex) | Deck says "Most scopes"; proof line carries "Built at Domo and through independent consulting."; portrait caption names the keynote build. |
| Graph first frame = static SVG with real links and a text equivalent; defer three.js; reserve the canvas (codex) | 12.1. |
| Not every block is rule + mono label + serif headline + lede + right column (buyer, build) | Six opener types, rhythm rules, 7.3 and 7.4. |
| Generic step tracker (circles on a rule) (build) | Banned (V22). Steps are a numbered instruction list or the service figure (8.15). |
| Avoid other prototypes' defects: 1024×768 overflow, SVG text scaling up in fallbacks, content at opacity 0 behind animation (build) | Gate checks in 3.3; the desktop hero starts at 80em so the scope never renders its narrow SVG wide (12.1). |

---

## 3. The AI-tell checklist (use at every review gate)

Every item has a test a reviewer can apply to a screenshot or a line of copy. "V" items are visual,
"C" items are copy. A page passes only when every item passes at 1440, 820 and 390.
`node tools/site/scripts/tells.mjs` (new, WS1) automates the items marked **[lint]** against the
generated HTML and CSS; the rest are judged by eye on the QA screenshots.

### 3.1 Visual tells

| # | Banned pattern | Test (fail if…) |
| --- | --- | --- |
| V1 | Dark navy or near-black page grounds with neon accents | …any page ground is not `--bg-0` or `--bg-1`, or a page has more than one `--night` band. **[lint]** for colour values outside the token file. |
| V2 | Glow, gradient smudge, blur, glass, drop shadow | …the CSS contains `box-shadow`, `text-shadow`, `filter: blur`, `backdrop-filter`, `radial-gradient`, or any `linear-gradient` outside `.plate` graph paper. **[lint]** |
| V3 | Rounded cards with translucent 1px borders | …any `border-radius` above 2px except the headshot circle and the node disc, or any bordered box that holds heading + text + link and repeats three or more times in a row. **[lint]** for radius |
| V4 | Rainbow coding | …a screenshot shows any chromatic colour other than the signal red, excluding photos and logos. |
| V5 | Red overuse | …a viewport-sized screenshot shows more than three red marks (a button, a hovered/live mark, and link underlines count as one each), or red is used for a heading, a paragraph, a section number or decoration. |
| V6 | Eyebrows | …there is a small label above a headline set in uppercase, letter-spaced, or with a coloured dot; any `text-transform: uppercase` or positive `letter-spacing` on labels. **[lint]** |
| V7 | Same section skeleton twice | …two adjacent sections share an opener type or a composition (7.3, 7.4), or more than three sections on a page use opener A. |
| V8 | Grid of identical cards | …three or more same-size boxes each with heading + text + link appear in a row. Use index rows, tables, stories or nameplates. |
| V9 | Pills, circle-arrow buttons, check-mark lists | …any element is pill-shaped, any arrow sits in a circle, or any list uses ✓ icons. |
| V10 | "From $X" card footers | …a price sits at the bottom of a box. Prices live in a right-aligned column, a table or the cost block. |
| V11 | Generated-site fonts | …any rendered face is not Newsreader, Libre Franklin or IBM Plex Mono (metric fallbacks excepted). **[lint]** for `font-family` values |
| V12 | Constellation of glowing nodes | …a graph's positions or lines encode nothing, or any node glows, pulses forever or floats. |
| V13 | Fake telemetry | …anything shows a number or status that is not computed from `src/data` or the clock (Ops health, "7 services online", live dots on static content). **[lint]** for `ops-meter`, `eyebrow--live` |
| V14 | Scroll-reveal fades | …any content is at opacity 0 at load, `data-reveal` exists, or a full-page capture shows a blank band. **[lint]** |
| V15 | The person is missing | …on the home page, `/about/` or `/book/`, no photo of Will is in the first screen at 1440 or 820, or no image of his face (headshot or photo) is in the first screen at 390; or any page lacks his signed headshot in the closing letter. |
| V16 | Stock or decorative imagery | …an image is not a real photo from `/assets`, a client logo, a capture of real work, or a drawn figure that encodes data. |
| V17 | Editorial affectations | …the page has a drop cap, a hanging quotation mark, "Fig. N" numbering, map coordinates or a scale bar on a non-spatial figure, a colophon naming the fonts, an italic word for emphasis in a headline, tape, a sticker, or more than one rotated object. |
| V18 | Mono creep | …mono is used for a sentence over 20 words, a paragraph, a price, a heading or a button. Mono is for meta, captions, labels, times and units only. |
| V19 | Monotone rhythm | …three consecutive sections have the same ground, the same density and the same top padding, or the page exceeds its length budget (7.5). |
| V20 | Soft or upscaled photos | …an event photo renders wider in CSS px than its source width, or a phone-shot source (9.2) renders wider than 0.6 × its source width. |
| V21 | Logo marquee or ungrouped grey wall | …logos move, sit in one undifferentiated grid, or appear without "Built at Domo and through independent consulting." |
| V22 | Generic step tracker | …process steps are circles or numbered discs joined by a line. |
| V23 | Badges and ribbons | …anything reads "Popular", "Recommended", "New", "Best value", or a tag sits on a price. |
| V24 | Icon sets and emoji | …any icon appears other than the seven in section 10, or any emoji. |
| V25 | Centred hero, centred everything | …the hero text is centred, or more than one section per page is centred (the closing letter is the one centred block). |

### 3.2 Copy tells

The full rules, banned words and exceptions live in `COPY-V2.md` sections A4 to A7; this is the gate
version.

| # | Banned pattern | Test (fail if…) |
| --- | --- | --- |
| C1 | Verbless slogan with a full stop ("Fire the busywork.", "Published prices.") | …a heading ends with "." and has no finite verb. Labels have no full stop. |
| C2 | "X, not Y" / "X. No Y." contrasts | …deleting the negative half loses nothing. Only the three legacy lines in COPY-V2 A6 are exempt, one per page. |
| C3 | Rhetorical-question headings | …a heading outside an FAQ ends with "?". |
| C4 | Triplets and mirrored two-beats for rhythm | …three parallel items or two mirrored clauses are not the real, complete list. |
| C5 | Puns or slogans as card or row headings | …a service row, nameplate or offer heading is anything but the service, partner or offer name. |
| C6 | Corporate "we" for Will's own work | …"we" appears without the client or a named partner in the same sentence. |
| C7 | Unsourced transformation promises | …a line promises an outcome (savings, "running itself", "fluent", "cut cost") that has no source in the data or legacy files. |
| C8 | UI explaining itself | …a caption or label instructs the visitor how to use the interface ("Every label is a link", "Click to explore", "Select a number"). |
| C9 | Template headings repeated across service pages | …two service pages share a heading other than the shared labels "What it costs", "Questions", "Related services". |
| C10 | CTAs promising a missing step | …a label says "Book" while `site.bookingUrl` is null, or a line implies a call produces a price. |
| C11 | Banned words | …any word in COPY-V2 A5 appears in rendered text. **[lint]** |
| C12 | Mechanics | …copy contains an em dash, an exclamation mark, an emoji, Title Case headings or an Oxford comma. **[lint]** for the first three |
| C13 | "Label: tagline" headings | …a heading has a colon followed by a slogan. |
| C14 | Mind-reading | …a heading presumes the visitor's feelings ("Sound familiar?", "Still unsure?", "the workflow everyone complains about"). |
| C15 | Unattributed big numbers | …a figure appears without what it counts, or a Domo-era figure appears without the Domo attribution in the same block. |
| C16 | Generic claims a competitor could paste | …the line survives unchanged on another consultancy's site (COPY-V2 A7 test 1). |
| C17 | False precision | …a number, coordinate, count or date is not in the data or legacy files ("same ten questions", "tested at 11 screen sizes"). |
| C18 | Length | …an H1 exceeds 10 words, an H2 exceeds 8 (verbatim legacy lines excepted), a lede exceeds 2 sentences or 32 words, a button exceeds 5 words. |

### 3.3 Gate procedure

At every review gate (end of each workstream, then integration):

1. Build, then run `node tools/qa/run.mjs`, `node tools/qa/run.mjs --motion reduce` and
   `node tools/qa/selftest.mjs --webkit` (REDESIGN section 9; unchanged).
2. Run `node tools/site/scripts/contrast.mjs` and `node tools/site/scripts/tells.mjs`. Both exit 0.
3. Open the QA screenshots at 1440, 820 and 390 for every changed page and apply V1 to V25. Crop and
   zoom every display heading at 360, 390, 430, 820, 1024 and 1440 for collisions (descenders touching
   the next line's ascenders or i-dots), orphans and ragged breaks.
4. Read every changed string against C1 to C18 and the fact flags in COPY-V2 section F.
5. Check the 1024×768 viewport by eye: the build judge caught two prototypes failing only there.
6. Record pass/fail per item in the gate report. A single fail blocks the merge to the redesign branch.

---

## 4. Tokens: the replacement `styles/00-tokens.css`

`color-scheme: light`. There is no dark mode: the one dark band per page is a design decision, not a
theme. The existing token **names** are kept wherever the role survives (`--bg-0…4`, `--ink-1…3`,
`--line`, `--line-2`, `--line-field`, `--font-*`, `--text-*`, `--space-*`, `--radius-*`, `--z-*`,
`--dur-*`), so components keep compiling while they are restyled. Service colours, glows and shadows
are removed. A short block of **deprecated aliases** keeps old references rendering during the
migration; the integration gate deletes it and `tells.mjs` fails on any remaining use.

### 4.1 The file (copy verbatim, then run `node tools/site/scripts/contrast.mjs`)

```css
/* ==========================================================================
   00-tokens.css: Art Direction v2 "Field Notes" (tools/site/art-direction/ART-DIRECTION.md, section 4)
   Light paper, cool ink, one signal red. Change a value only together with ART-DIRECTION.md section 4,
   then run `node tools/site/scripts/contrast.mjs` (it reads this file).

   Breakpoints (em, so they follow the visitor's text size; write mobile-first):
     40em  (640px)   large phones: two-column legends, logo credits 2-up
     48em  (768px)   tablet: 12-column grid, folio strip on, bottom bar off
     64em  (1024px)  full header nav (nav.js matches this), most two-column compositions
     80em  (1280px)  desktop hero arrangement (photo + scope side by side)
   ========================================================================== */

:root {
  color-scheme: light;

  /* Surfaces ------------------------------------------------------------- */
  --bg-0: #F4F4F1;              /* paper: the page ground */
  --bg-1: #E8E9E4;              /* paper-2: footer, inset bands (.section--band) */
  --bg-2: #FBFBF9;              /* plate: figure plates, printout paper, text on signal */
  --bg-3: #EEEFEA;              /* tint: hovered index row, pressed filter, selected option */
  --bg-4: #E2E3DE;              /* tint-2: hover on a tinted control (ink text only) */
  --night: #17191C;             /* the one dark band per page (.section--night) */

  /* Ink ------------------------------------------------------------------ */
  --ink-1: #14161A;             /* headings, strong text, rules, focus ring */
  --ink-2: #383C43;             /* body copy, decks */
  --ink-3: #5A5F67;             /* captions, meta, mono labels (5.27:1 even on --bg-1) */
  --on-night-1: #F4F4F1;        /* headings on night */
  --on-night-2: #C6C9CE;        /* body on night */
  --on-night-3: #9A9FA6;        /* captions, table heads on night */

  /* Lines. --line is decorative only; --line-field is the boundary of form controls and must
     clear 3:1 on every surface (WCAG 1.4.11). */
  --line: rgba(20, 22, 26, .16);        /* hairlines: row dividers, column rules */
  --line-2: #14161A;                    /* rules: section rules, table heads, masthead edge */
  --line-field: #6B7078;                /* input underline, outline button border */
  --line-night: rgba(244, 244, 241, .2);/* hairlines on night */
  /* Opaque paper tones keep crossing strokes as light as the darkest single line. */
  --grid-major: #EEEEEC; /* graph paper, every 80px (plates only) */
  --grid-minor: #F3F3F1; /* graph paper, every 16px (plates only) */
  --plate-edge: rgba(20, 22, 26, .22);  /* the 1px frame of a figure plate */

  /* Signal: the only colour. Live, or do this next. ---------------------- */
  --signal: #CC2E1A;            /* primary button fill, live mark, link underline, red text */
  --signal-hi: #A8240F;         /* primary button hover / active */
  --on-signal: #FBFBF9;         /* text on a red fill */
  --signal-night: #FF6B57;      /* red on the night band: button fill, owned-block outline */
  --signal-night-hi: #FF8E7D;   /* its hover */
  --on-signal-night: #17191C;   /* text on --signal-night */

  /* Semantic aliases ------------------------------------------------------ */
  --link: var(--ink-1);
  --link-underline: var(--signal);
  --focus: var(--ink-1);
  --danger: var(--signal);
  --success: var(--ink-1);
  --accent: var(--ink-1);       /* kept so old [data-service] rules resolve; never a hue */

  /* Type ----------------------------------------------------------------- */
  --font-display: 'Newsreader', 'Newsreader Fallback', Georgia, 'Times New Roman', serif;
  --font-body: 'Libre Franklin', 'Libre Franklin Fallback', Arial, Helvetica, sans-serif;
  --font-mono: 'IBM Plex Mono', 'Plex Mono Fallback', ui-monospace, Menlo, Consolas, monospace;

  /* Fluid scale, linear from a 360px to a 1440px viewport. */
  --text-xs: .75rem;                                            /* 12      units, times, legends */
  --text-drawing: .6875rem;                                     /* 11      labels inside drawings only */
  --text-mono: .8125rem;                                        /* 13      running heads, captions, meta */
  --text-sm: clamp(.875rem, .8542rem + .0926vw, .9375rem);      /* 14→15   small body, list rows */
  --text-base: 1.0625rem;                                       /* 17      body */
  --text-lg: clamp(1.125rem, 1.0833rem + .1852vw, 1.25rem);     /* 18→20   long-form body (.prose) */
  --text-deck: clamp(1.25rem, 1.1667rem + .3704vw, 1.5rem);     /* 20→24   decks and ledes (serif) */
  --text-price: clamp(1.125rem, 1.0417rem + .3704vw, 1.375rem); /* 18→22   prices in rows and tables */
  --text-xl: clamp(1.5rem, 1.375rem + .5556vw, 1.875rem);       /* 24→30   h3, FAQ questions */
  --text-2xl: clamp(1.75rem, 1.5rem + 1.1111vw, 2.5rem);        /* 28→40   story headlines, nameplates */
  --text-price-lg: clamp(2rem, 1.75rem + 1.1111vw, 2.75rem);    /* 32→44   the cost block */
  --text-stat: clamp(2.5rem, 2rem + 2.2222vw, 4rem);            /* 40→64   ledger figures */
  --text-3xl: clamp(2.125rem, 1.5rem + 2.7778vw, 4rem);         /* 34→64   h2 */
  --text-display: clamp(2.5rem, 1.6667rem + 3.7037vw, 5rem);    /* 40→80   service H1 */
  --text-hero: clamp(2.75rem, 1.6667rem + 4.8148vw, 6rem);      /* 44→96   home H1 */
  --text-poster: clamp(10rem, 6.6667rem + 14.8148vw, 20rem);    /* 160→320 one poster numeral per page */

  --leading-display: 1.04;      /* hero and service H1 (never below 1.02: descender collisions) */
  --leading-heading: 1.06;      /* h2 */
  --leading-snug: 1.25;         /* h3, story headlines, prices */
  --leading-deck: 1.4;          /* serif decks */
  --leading-body: 1.6;
  --tracking-display: -0.03em;  /* hero and service H1 */
  --tracking-heading: -0.022em; /* h2, poster numeral uses -0.04em locally */
  --tracking-label: 0;          /* labels are never letter-spaced */

  /* Spacing: 4px grid ----------------------------------------------------- */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px; --space-5: 20px;
  --space-6: 24px; --space-8: 32px; --space-10: 40px; --space-12: 48px; --space-16: 64px;
  --space-20: 80px; --space-24: 96px; --space-32: 128px;

  --gutter: clamp(20px, 5vw, 64px);
  --section-y: clamp(64px, 8vw, 120px);
  --section-y-tight: clamp(40px, 5vw, 72px);
  --grid-gap: clamp(16px, 2.2vw, 32px);
  --card-pad: clamp(16px, 2vw, 24px);   /* name kept: plate, printout and table cell padding */

  /* Widths --------------------------------------------------------------- */
  --max: 1312px;                /* content width; container = --max + 2 x --gutter */
  --max-narrow: 880px;          /* the closing letter, long-form articles */
  --max-wide: 1440px;
  --measure: 62ch;              /* Franklin body */
  --measure-deck: 36ch;         /* serif decks */
  --header-h: 64px;             /* masthead; 76px from 64em */
  --folio-h: 0px;               /* folio strip; 28px from 48em */
  --tap: 44px;                  /* minimum touch target */

  /* Radii: controls 2px, everything else square ------------------------- */
  --radius-1: 2px;              /* buttons, inputs, focus outline */
  --radius-2: 0;                /* was cards: plates, tables, printout */
  --radius-3: 0;
  --radius-pill: 50%;           /* the round headshot and the live node disc ONLY */

  /* Z-index scale (unchanged except --z-meter, removed) ------------------ */
  --z-below: -1; --z-base: 0; --z-raised: 1; --z-sticky: 100; --z-header: 200;
  --z-bottom-bar: 300; --z-overlay: 400; --z-modal: 500; --z-toast: 600; --z-skip: 1000;

  /* Motion --------------------------------------------------------------- */
  --dur-1: 120ms;               /* colour changes */
  --dur-2: 180ms;               /* underline growth, arrow nudge */
  --dur-3: 280ms;               /* disclosure (FAQ), menu */
  --dur-ink: 1200ms;            /* scene inking, for CSS that must wait on it */
  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --ease-in-out: cubic-bezier(.65, 0, .35, 1);

  /* DEPRECATED aliases: migration only. Deleted at the integration gate (section 16.3). ----- */
  --teal: var(--ink-1);
  --amber: var(--signal);
  --amber-hi: var(--signal-hi);
  --on-amber: var(--on-signal);
  --violet: var(--ink-1); --sky: var(--ink-1); --coral: var(--ink-1);
  --lime: var(--ink-1); --orchid: var(--ink-1);
  --shadow-1: none; --shadow-2: none; --shadow-3: none; --inset-hi: none;
  --glow-teal: none; --glow-teal-sm: none; --glow-amber: none; --glow-accent: none;
}

@media (min-width: 48em) { :root { --folio-h: 28px; } }
@media (min-width: 64em) { :root { --header-h: 76px; } }
```

Removed outright (no alias): the `[data-service] { --accent: … }` and `[data-color] { … }` rule
blocks, `--ease-spring`, `--dur-4`, `--z-meter`. `services.mjs` loses its `color` field (16.2, C5).

### 4.2 Contrast of every pair the CSS may use (WCAG 2.2)

Computed with the repo's `scripts/contrast.mjs` maths. Body text needs 4.5:1; large text, UI
boundaries and focus need 3:1. "plate-grid" is the 80px crossing: both major and both minor
strokes drawn over `--bg-2` in CSS paint order (four layers), the worst case for a label drawn over
graph paper. The grid tokens are opaque paper tones (`#EEEEEC`, `#F3F3F1`), so a crossing is never
darker than the major line itself; with the earlier translucent values the four-stroke crossing
dropped `ink-3` to 4.02:1. `contrast.mjs` also checks the three- and two-stroke crossings.

| Pair | Ratio | Needs | Use |
| --- | --- | --- | --- |
| `ink-1` on `bg-0` | 16.44 | 4.5 | headings, strong, nav, table text |
| `ink-1` on `bg-1` | 14.84 | 4.5 | footer headings and links |
| `ink-1` on `bg-2` | 17.48 | 4.5 | scope labels, printout |
| `ink-1` on `bg-3` | 15.67 | 4.5 | hovered row |
| `ink-1` on plate-grid | 15.59 | 4.5 | labels over graph paper |
| `ink-2` on `bg-0` | 10.05 | 4.5 | body, decks |
| `ink-2` on `bg-1` | 9.08 | 4.5 | footer tagline, band body |
| `ink-2` on `bg-2` | 10.69 | 4.5 | body in plates and printout |
| `ink-2` on `bg-3` | 9.59 | 4.5 | hovered row body |
| `ink-3` on `bg-0` | 5.83 | 4.5 | captions, mono meta |
| `ink-3` on `bg-1` | 5.27 | 4.5 | footer column heads |
| `ink-3` on `bg-2` | 6.20 | 4.5 | drawing annotations |
| `ink-3` on `bg-3` | 5.56 | 4.5 | meta in a hovered row |
| `ink-3` on plate-grid | 5.53 | 4.5 | ring labels over graph paper |
| `signal` on plate-grid | 4.55 | 4.5 | hovered or focused scope label over graph paper |
| `signal` on `bg-0` | 4.80 | 4.5 | red text: hot label, "Start here", guarantee numerals, form errors |
| `signal` on `bg-2` | 5.10 | 4.5 | hot label inside a plate |
| `signal` on `bg-3` | 4.57 | 4.5 | red number on a hovered row |
| `signal` on `bg-1` | 4.33 | 3 | red marks on paper-2 (**no red text on `bg-1`**) |
| `on-signal` on `signal` | 5.10 | 4.5 | primary button text |
| `on-signal` on `signal-hi` | 6.93 | 4.5 | primary button hover |
| `line-field` on `bg-0` / `bg-1` / `bg-2` | 4.52 / 4.08 / 4.81 | 3 | input underline, outline button |
| `ink-1` on `bg-0` | 16.44 | 3 | focus ring |
| `on-night-1` on `night` | 15.98 | 4.5 | night headings |
| `on-night-2` on `night` | 10.61 | 4.5 | night body |
| `on-night-3` on `night` | 6.61 | 4.5 | night captions, table heads |
| `signal-night` on `night` | 6.28 | 4.5 | red text and outlines on night |
| `on-signal-night` on `signal-night` | 6.28 | 4.5 | night button text |
| `on-signal-night` on `signal-night-hi` | 7.90 | 4.5 | night button hover |
| `on-night-1` on `night` | 15.98 | 3 | focus ring on night |

`contrast.mjs` changes (WS1): `SURFACES = ['bg-0','bg-1','bg-2','bg-3']`; delete `SERVICE_COLORS`
and its loop; replace `TEXTURE_PEAK` (the navy body glow is gone) with the plate-grid layer
`layer('grid-major', 'grid-major', 'grid-minor', 'grid-minor', 'bg-2')` (the 80px crossing); add every pair in the table above, including the night pairs and the
`signal` on `bg-1` pair at 3:1. The styleguide's swatches read the same list.

### 4.3 Colour rules

- **Red budget:** at most three red marks per viewport-sized screen: normally the primary button, one
  live or hovered mark, and link underlines. Red is never a heading, paragraph, section number, border
  around a box, background band or decoration.
- **Focus is ink**, never red (`outline: 2px solid var(--focus); outline-offset: 3px`). On night it is
  `--on-night-1`.
- **No red text on `--bg-1`** (4.33:1). Red on `--bg-3` is allowed only at 13px+ (4.57:1).
- **One night band per page at most**, flat `--night`, never adjacent to the footer, never at the top.
- **The only alpha is hairlines and graph paper.** Surfaces are opaque. The sticky masthead is solid
  `--bg-0`, never translucent.
- **Logos** are normalised to ink: `filter: grayscale(1) brightness(.55) contrast(1.4);
  mix-blend-mode: multiply; opacity: .88`. White marks (CTI Foods, Fort Wayne Metals) take
  `filter: brightness(0); opacity: .8` (`data-knock` in `proof.mjs`). Logos never turn to brand colour
  on hover. Test a new logo's mean luminance: above about 200 it needs the knock.

---

## 5. Typography

### 5.1 Families and files

Total payload 122 KB (budget 150 KB). All SIL OFL 1.1; details and copyright lines in
`fonts/LICENSES.md`. The four files move from `art-direction/fonts/` to `/assets/fonts/` with the same
names; Inter and Space Grotesk are deleted at the integration gate and `/assets/fonts/LICENSE.md` is
replaced by `fonts/LICENSES.md`.

| File | Family, axes | Role | KB | Preload |
| --- | --- | --- | --- | --- |
| `newsreader-opsz48-latin-wght.woff2` | Newsreader roman, `wght` 300–600, optical size pinned at 48 | H1, h2, h3, decks, ledes, story headlines, prices, ledger figures, the poster numeral, FAQ questions, nameplates, the wordmark | 53.5 | yes |
| `newsreader-opsz48-latin-italic-400.woff2` | Newsreader italic 400, optical size 48 | Titles of works (podcast episode, keynote title), the credits label "Who I've built for", the letter's salutation, the signature. Nothing else. | 24.6 | no |
| `libre-franklin-latin-wght.woff2` | Libre Franklin roman, `wght` 100–900 | Body, nav, buttons, links, lists, table cells, form text | 29.3 | yes |
| `ibm-plex-mono-latin-400.woff2` | IBM Plex Mono 400 | Running-head labels and notes, captions, dateline, folio, units, times, lead times, index numbers, table column heads, drawing annotations | 14.7 | no |

The Newsreader files are instances (optical size fixed at 48) cut with fontTools from
`@fontsource-variable/newsreader@5.3.0`; the stock opsz-18 cut looks clumsy at display sizes and the
full variable file is 132 KB per style. Regeneration commands are in `fonts/LICENSES.md`.

**Glyph gap:** none of the four latin subsets contains `→` (U+2192), `↗` (U+2197) or `▾`. Never type
those characters; draw them with `icon()` (section 10). Libre Franklin has no tabular figures: any
number that must align (prices, ledger figures, lead times) is set in Newsreader with
`font-variant-numeric: tabular-nums` or in Plex Mono.

### 5.2 `@font-face` (in `10-base.css`)

```css
@font-face { font-family: 'Newsreader'; src: url('/assets/fonts/newsreader-opsz48-latin-wght.woff2') format('woff2');
  font-weight: 300 600; font-style: normal; font-display: swap; }
@font-face { font-family: 'Newsreader'; src: url('/assets/fonts/newsreader-opsz48-latin-italic-400.woff2') format('woff2');
  font-weight: 400; font-style: italic; font-display: swap; }
@font-face { font-family: 'Libre Franklin'; src: url('/assets/fonts/libre-franklin-latin-wght.woff2') format('woff2');
  font-weight: 100 900; font-style: normal; font-display: swap; }
@font-face { font-family: 'IBM Plex Mono'; src: url('/assets/fonts/ibm-plex-mono-latin-400.woff2') format('woff2');
  font-weight: 400; font-style: normal; font-display: swap; }
```

`layout.mjs` `FONT_PRELOADS` = the Newsreader roman and the Franklin files; `build.mjs` `FONTS`
fallback list the same.

### 5.3 Metric-matched fallbacks (so the swap does not reflow the hero)

Computed from the woff2 metrics against the local faces (average advance over the hero copy):

```css
@font-face { font-family: 'Newsreader Fallback'; src: local('Georgia');
  size-adjust: 97.4%; ascent-override: 75.5%; descent-override: 27.2%; line-gap-override: 0%; }
@font-face { font-family: 'Libre Franklin Fallback'; src: local('Arial'), local('ArialMT'), local('Liberation Sans');
  size-adjust: 104.9%; ascent-override: 92.1%; descent-override: 23.4%; line-gap-override: 0%; }
@font-face { font-family: 'Plex Mono Fallback'; src: local('Courier New'), local('CourierNewPSMT');
  size-adjust: 100%; ascent-override: 102.5%; descent-override: 27.5%; line-gap-override: 0%; }
```

QA once with fonts blocked at 1440 and 390: the hero H1 must keep its line count.

### 5.4 Scale and styles

Sizes are fluid tokens (section 4.1); the table gives rendered px at 390 / 820 / 1440.

| Style (class) | Family, weight | Size 390 / 820 / 1440 | Line height | Tracking | Other |
| --- | --- | --- | --- | --- | --- |
| Home H1 `.display` | Newsreader 400 | 45 / 66 / 96 (≥80em: `min(var(--text-hero), 6.75vw)`) | 1.04 | −0.03em | `text-wrap: balance`, max 16ch |
| Service H1 `.h1` | Newsreader 400 | 41 / 57 / 80 | 1.04 | −0.03em | balance, max 15ch |
| h2 `.h2` | Newsreader 400 | 35 / 47 / 64 | 1.06 | −0.022em | balance, max 18ch; sentence ends with "." , label has none |
| Poster numeral `.poster` | Newsreader 300, tabular | 164 / 228 / 320 | 0.8 | −0.04em | one per page at most |
| Ledger figure `.stat__value` | Newsreader 300, tabular | 41 / 51 / 64 | 0.95 | −0.03em | units in Newsreader 400 at 0.4em, roman (never italic) |
| Story headline / nameplate | Newsreader 400 | 28 / 32 / 40 | 1.1 | −0.015em | |
| h3, FAQ question `.h3` | Newsreader 400 | 24 / 26 / 30 | 1.15 | −0.01em | |
| Index name `.idx__name` | Newsreader 400 | 22 / 23 / 24 | 1.15 | −0.01em | |
| Deck / lede `.lede` | Newsreader 400 | 20 / 22 / 24 | 1.4 | 0 | `--ink-2`, max 36ch, `text-wrap: pretty` |
| Price `.price` | Newsreader 500, tabular | 18 / 20 / 22 | 1.25 | 0 | `white-space: nowrap`; `/mo` in mono 12 |
| Large price `.price--lg` | Newsreader 400, tabular | 32 / 37 / 44 | 1.05 | −0.01em | cost block only |
| Body | Franklin 400 | 17 | 1.6 | 0 | `--ink-2`, max 62ch |
| Long-form body `.prose` | Franklin 400 | 18 / 19 / 20 | 1.65 | 0 | case study, About |
| Small body, list rows | Franklin 400 | 14 / 15 / 15 | 1.5 | 0 | |
| Nav, buttons, text links | Franklin 500 | 15–16 | 1.2 | +0.005em on buttons | |
| Strong in body | Franklin 600 | inherit | | | `--ink-1` |
| Mono meta `.meta`, captions, running heads | Plex Mono 400 | 13 (12 on phones for the dateline) | 1.5 | **0, never uppercase** | `--ink-3`; first phrase may be `--ink-1` |
| Units, times, lead times | Plex Mono 400 | 12 | 1.4 | 0 | |
| Drawing annotations | Plex Mono 400 | 11 (never below 11 on screen) | 1.3 | 0 | SVG text must not scale above 13px rendered; see 12.1 |
| Wordmark | Newsreader 500 | 22 / 24 / 24 | 1 | −0.02em | "Will West", no logo mark |

Rules:

- Never set the opsz-48 Newsreader below 19px; body copy is always Franklin.
- **Italic is for titles of works, the salutation, the signature and the credits label.** Never for
  emphasis in a headline (V17). Emphasis in body is Franklin 600.
- Headings are sentence case. Display headings use `text-wrap: balance`; decks use `pretty`.
- Use `nobreak()` (`src/lib/html.mjs`) for short compounds and ranges in decks, never a non-breaking
  space between two long words in display type (it caused a 6px overflow at 390 in the prototype).
- Hanging punctuation, drop caps, small caps and decorative quotation marks are banned (V17).

---

## 6. Space, radius, shadow and motion tokens in practice

- Spacing stays on the 4px grid. The section padding is `--section-y` (64→120px); the closing letter
  takes 1.1× and the night band its own (`clamp(56px, 7vw, 104px)` top and bottom).
- Inside a section: 12px from a rule to its label; 28–48px from an opener to content; 24px between a
  heading and its deck; 32px between deck and actions.
- Radius: `--radius-1` (2px) on buttons, inputs and the focus outline only. Plates, tables, the
  printout, photos and the mobile menu are square. `--radius-pill` exists for the headshot circle and
  the live node disc only.
- Shadows: none, anywhere. Depth comes from rules, ground changes and photography.
- Motion tokens: see section 11. `--ease-spring` is gone: nothing bounces.

---

## 7. Layout system and section rhythm

### 7.1 Grid

- `.container`: `max-width: calc(var(--max) + 2 * var(--gutter)); padding-inline: var(--gutter)`.
  Gutter 20px at 390, 41px at 820, 64px at 1440.
- Single column below 48em. From 48em a 12-column grid (`.grid--12`, gap `--grid-gap`). Pages place
  children with `grid-column` in their own stylesheet; there are no span utility classes and never an
  inline style.
- Column maths at 1440: content 1312px, column 80px, gap 32px. Cols 1–8 = 864px, 9–12 = 416px,
  1–4 = 416px, 5–12 = 864px.
- Asymmetry is intentional: the hero portrait bleeds into the left gutter on desktop and the right
  gutter on tablet; the closing letter is the only centred block.
- Where a right column spans two rows next to a heading and a figure, give the grid
  `grid-template-rows: auto auto 1fr` so the left pieces stay together.

### 7.2 Grounds

`--bg-0` everywhere by default. `.section--band` (`--bg-1`) for at most two inset bands per page,
never adjacent. `.section--night` (`--night`) for the one dark band. The footer is `--bg-1`.

### 7.3 Section openers (vary these; never the same twice in a row)

Six types plus the sidebar head S:

| Type | Name | Anatomy | Use when |
| --- | --- | --- | --- |
| A | Running head | 1px `--line-2` rule; 12px below, a mono label on the left ("Services") and an optional factual mono note on the right ("Prices fixed in writing before work starts"); 36–56px below, an h2 **sentence** | The h2 is a sentence and the section needs a scan label. Max three per page. |
| B | Headline on the rule | 1px rule; the h2 **label** sits right under it (no mono label), with the mono note right-aligned on the h2's first baseline | The h2 is itself a label ("Recent work"). |
| C | Poster | A poster numeral or a figure comes first, sitting on a 1px rule; the h2 sits beside it | One per page at most. |
| D | Band | The ground changes (night or band); no rule; the h2 sits 0–8px from the band's top padding | The night band, inset bands. |
| E | Letter | A double rule (1px + 3px gap + 1px, 880px wide, centred), an italic salutation, then the h2 | The closing letter only. |
| F | Credits | 1px rule; an italic serif label left ("Who I've built for"), the attribution note right in mono | Logo credits only. |
| S | Sidebar head | No full-width rule. The h2 label sits at the top of the left column (cols 1–4) with its deck under it; a 2px `--line-2` rule sits only above the right column's content | `sidebar` compositions whose h2 is a label (service pages: what you get, cost, related). |

The mono label in A never repeats the heading. Section labels are never numbered (rule 6).

### 7.4 Compositions (the catalogue)

| Key | Composition | Anatomy at ≥64em | Phone |
| --- | --- | --- | --- |
| `front` | Front page | From 80em: headline across cols 1–8, offer rail 9–12; second row photo 1–4 (bleeds left) + figure plate 5–12. 48–80em: see 13.1 | Stack: dateline, H1, offer, photo 3:2 full-bleed, proof, figure |
| `credits` | Credits columns | Five columns, a mono industry head on a hairline over each, logos stacked | Two columns |
| `sidebar` | Sidebar | Heading block cols 1–4 (sticky from 64em, `top: calc(var(--header-h) + 24px)`), content cols 5–12 | Stack |
| `poster` | Poster + ledger | Poster numeral cols 1–5 with its label, h2 + body cols 6–12, then a full-width ledger table | Numeral, label, text, ledger rows stacked |
| `newspaper` | Newspaper | Lead story cols 1–8 with a 3:2 photo; side story cols 9–12 behind a vertical hairline; a second row of two stories split 7/5 | Stories stacked, photos full-bleed |
| `band` | Dark or inset band | Full-bleed ground; text cols 1–5, figure cols 7–12; a list or table full width under | Stack; figure in its tall variant |
| `spread` | Spread | h2 + deck cols 1–6, figure cols 7–12; second row two photos cols 1–4 and 5–8, a text column 9–12 | Stack; second photo at 78% width, right-aligned |
| `nameplates` | Nameplate rows | Full-width ruled rows: category (mono) cols 1–2, name (Newsreader `--text-2xl`) cols 3–7, line + link cols 8–12 | Rows stack: category, name, line, link |
| `triptych` | Triptych | Heading over three columns split by vertical hairlines | Stack with hairlines between |
| `split` | Split hero | Text cols 1–6, figure plate cols 7–12 | Text, spec block, CTA, then figure |
| `letter` | Letter | One 880px centred column | Same, left-aligned text |
| `article` | Article | 62ch Franklin column, figures break out to 880px | Same |
| `index` | Contents index | Ruled full-width rows (8.4); the `sheet` variant adds deliverables and the offer | Rows stack |
| `instructions` | Instruction sheet | Numbered list (8.15) cols 1–7, a mono duration note cols 9–12 | List only, note above it |
| `list` | Full-width list | FAQ rows under a B opener | Same |
| `photo` | Photo band | One full-width photo (sources ≥ 1400px only) with its caption | 16:9 full-bleed |

### 7.5 Rhythm rules and page budgets

1. No two adjacent sections share a composition **or** an opener type.
2. At most three opener-A sections per page. At most two `sidebar` compositions on the home page and three on a service page, never adjacent.
3. Ground changes: at most one night band and two inset bands per page; never two non-paper grounds
   adjacent.
4. Every page except `/404.html` has exactly one `letter` (the closing CTA); no page has more than one `poster`.
5. Section top padding alternates between `--section-y` and `--section-y-tight` where a section
   continues the previous one's subject (e.g. record after services).
6. Page length budgets (full-page height): home ≤ 9,500px at 1440 and ≤ 15,000px at 390; service
   pages ≤ 7,500px at 1440 and ≤ 12,500px at 390. Over budget means cut copy or rows, never shrink
   the type.

---

## 8. Components

The REDESIGN section 5 class contract, item by item. "Kept" means the class name survives with the
new look; "Removed" classes must not appear in generated HTML after the integration gate
(`tells.mjs` checks). Markup helpers stay in `src/components/ui.mjs` (WS1) and
`src/components/sections.mjs` (WS3); their exported **function names are kept** so page modules keep
working, and their output changes.

### 8.1 Layout and type classes

| Class | v2 |
| --- | --- |
| `.container`, `.container--narrow` (880), `.container--wide` (1440) | Kept. |
| `.section`, `.section--tight` | Kept: padding `--section-y` / `--section-y-tight`. |
| `.section--band` | Kept: `--bg-1` ground. |
| `.section--night` | **New**: `--night` ground, `--on-night-*` text, `--line-night` rules, red becomes `--signal-night`. |
| `.grid`, `.grid--2/3/4` | Kept for forms, logo columns and offer pairs only. Never for repeated identical boxes (V8). |
| `.grid--12` | **New**: 12 columns from 48em. |
| `.stack*`, `.cluster*`, utilities in `40-utilities.css` | Kept unchanged. |
| `.eyebrow`, `.eyebrow--live` | **Removed.** Use `.meta` inside an opener (7.3) or a caption. |
| `.meta` | **New**: Plex Mono 13/1.5, `--ink-3`, sentence case, no tracking. |
| `.display` | Home H1 (5.4). |
| `.h1`, `.h2`, `.h3` | 5.4. |
| `.lede` | Serif deck (5.4). |
| `.muted` | `--ink-3`. |
| `.mono` | Plex Mono 13. |
| `.prose` | Franklin `--text-lg`/1.65, 62ch; h2/h3 in Newsreader; links ink with red underline; figures break out to 880px. |
| `.section-header`, `.section-header--center` | **Removed.** `sectionHeader()` is replaced by `sectionHead({ type: 'running'|'titled'|'credits', label, note, title, lede, level, id })` which renders `.shead.shead--<type>` per 7.3. Types C, D and E are page compositions, not this helper. |

### 8.2 Buttons and links

- **`.btn.btn--primary`** (the one primary per block): `--signal` fill, `--on-signal` text, Franklin
  500 16px, `min-height: 52px`, padding 0 24px, radius 2px, the `arrow` icon 12px after the label with
  a 12px gap; hover `--signal-hi` and the arrow moves 3px right over `--dur-2`. `--sm` 44px (masthead),
  `--lg` 60px (letter), `--block` full width (bottom bar, phone hero). On night: `.btn--night`
  (`--signal-night` fill, `--on-signal-night` text, hover `--signal-night-hi`).
- **`.btn`** without a modifier: the outline secondary, used only in the bottom bar ("Pricing") and as
  the estimator's secondary step. `--bg-0` ground, 1.5px `--line-field` border, `--ink-1` text, hover
  border `--ink-1`. `.btn--ghost` is **removed**: use a text link.
- **`.link-arrow`** (kept name; the text link): Franklin 500 16px `--ink-1`,
  `text-decoration: underline 1.5px var(--link-underline); text-underline-offset: 6px`, the `arrow`
  icon (internal) or `arrow-out` icon (external, with `rel="noopener"`), `min-height: 44px`,
  `display: inline-flex; align-items: center`. Hover: underline thickens to 2px and the arrow nudges.
  `.link-arrow--quiet`: underline `--line` until hover.
- **Inline links in body**: `--ink-1` with a 1px red underline at 4px offset; visited unchanged.
- One primary button per block. A block's secondary action is always a text link, never a second
  button.

### 8.3 Opener helper `.shead`

`.shead--running`: rule `border-top: 1px solid var(--line-2)`, `padding-top: 12px`, flex row with the
label (`.meta`, `--ink-1`) and the note (`.meta`, `--ink-3`, right-aligned, wraps under the label below
40em). The h2 follows after 40px (48em+: 56px). `.shead--titled`: rule, 16px, then a row with the h2
(label) and the note aligned to the h2's first baseline (`align-items: baseline`). `.shead--credits`:
rule, 12px, italic Newsreader 22px label + mono note.

### 8.4 Services contents index `.idx` (replaces `.card--service` grids and the router)

A `<ol>` of seven ruled rows (2px `--line-2` rule on top of the list, `--line` between rows). Each row
is one link (`a.idx__row` covering the row, `min-height: 88px`, padding 20px 0):

- `.idx__no`: mono 13px `--ink-3`, "01" to "07" (column 48px).
- `.idx__name`: Newsreader 24px `--ink-1` (the service name, never a slogan).
- `.idx__line`: Franklin 15px `--ink-2`, one sentence from COPY-V2 (max 16 words).
- `.idx__price` right-aligned: mono 12px "from" + Newsreader 500 tabular `--text-price` "$4,000";
  under it `.idx__time` mono 12px `--ink-3` ("2–3 weeks").
- Hover and focus-visible: `--bg-3` ground, the number turns `--signal`, the name gets a 1.5px red
  underline; on the home page the matching hero node is **not** cross-highlighted (it is off-screen).
- Phones: number, name, line; price and time inline on one mono/serif line under the line.
- Compact variant `.idx--compact`: 64px link rows. Service and partner referrals use the name and an arrow. Other indexes can include the entry price.

### 8.5 Figure plate `.plate` (the only framed object)

`--bg-2` ground with graph paper (`background-image` of four `linear-gradient`s: `--grid-major`
every 80px, `--grid-minor` every 16px), 1px `--plate-edge` border, square. Holds drawings and the
scope only; never text blocks. Caption below (8.17). Aspect ratio is fixed per figure so nothing
shifts (CLS 0).

### 8.6 Hero sign-off `.signoff` (home hero; reused at the top of `/about/` and `/book/`)

A 1px `--line` rule, 18px, then a two-column grid: the round headshot (48px, `headshot-384`,
`alt=""` because the name is in the text) and two lines of Franklin 15px: **"You talk to the person
who writes the code."** (600, `--ink-1`) and the guarantee line from COPY-V2 C1 (`--ink-2`).

### 8.7 Tables: rate card `.price-table` (kept name), ledger `.ledger`, printout

- Real `<table>`s with `<caption class="visually-hidden">`. Head row: **every** `th` is Plex Mono
  13px `--ink-3`, weight 400, sentence case, left-aligned except numeric columns, 1px `--line-2` rule
  under it (the prototype's larger "What it is" head was a bug).
- Body rows: 1px `--line` rules, row heads (`th scope="row"`) in Newsreader 22px `--ink-1`,
  descriptions Franklin 15px, time in mono 12px, prices Newsreader 500 tabular right-aligned,
  `white-space: nowrap`.
- A row the Day-1 checkpoint covers carries a red superscript `1` that matches the margin note. In the combined home rate card, the three term numerals and four build superscripts use ink. Hovering or focusing a build link turns its superscript signal red.
- Below 48em every row becomes a stacked block: name + price on one line, description, then time.
  `.price-table__table` keeps its name.

### 8.8 Offer columns (service cost block; `priceCards()` keeps its name)

Two columns split by a `--line` vertical rule (stacked below 48em with a rule between). Each: a red
mono kicker "Start here" on the entry offer, "Next" (ink-3) on the follow-on (Week 3 verifier: the
kicker names the real relationship where "Next" would mislead: "After launch" for the managed site,
"Ongoing after launch" for Product Partner, "For larger builds" for the MVP build beside the workflow
audit, "If you build" for an Idea Sprint after the strategy sprint; "Next" stays for the FDE
sprint-to-build sequence; training tier headings already carry the group sizes); **8px** below it the
offer name in Newsreader 24px; then the range in `.price--lg` on one line wherever it fits, wrapping at
the en dash when the column is too narrow (Week 4: at a 32px default font the published range needs 496px
in a 350px phone column, so both endpoints stay visible at the reader's text size); the timeline in mono 12px;
then an en-dash list of what is included (Franklin 15px, `--ink-2`). No box, no footer price.

### 8.9 Folio strip `.folio` (new; replaces `.ops-meter`)

From 48em, above the masthead (not sticky): 28px tall, 1px `--line` under it, Plex Mono 12px
`--ink-3`. Left: "Phoenix, Arizona · **9:41 am** MST · Usually replies same day" (the time in
`--ink-1`). Right: `quotes@willwest.dev` as a mailto link. `client/folio.js` writes the time with
`Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' })`
on load and on `visibilitychange`, never on a ticking timer (WCAG 2.2.2). Without JS the strip reads
"Phoenix, Arizona · MST · Usually replies same day". Hidden below 48em; on phones the time appears in
the closing letter instead. `.ops-meter`, the `opsMeter` page flag and its scroll script are removed.

### 8.10 Shell: masthead, nav, mobile menu, bottom bar, footer, skip link

- **Masthead `.site-header`** (kept): sticky, solid `--bg-0`, 1px `--line-2` bottom rule; 64px tall,
  76px from 64em. Left: the wordmark "Will West" (Newsreader 500 24px, no mark, links home). From 80em
  a mono `--ink-3` "Applied AI · Phoenix" after a 1px `--line` vertical rule. `.site-header.is-stuck`
  changes nothing visually (no shadow).
- **Nav `.site-nav`** (from 64em): Services · Work · Replace SaaS · Partners · Pricing in Franklin 500
  15px `--ink-1`, 28px apart; hover and `aria-current` get a 1.5px red underline at 8px offset that
  grows from the left over `--dur-2`. Then the primary `.btn--sm` "Set up a call" (COPY-V2 B1).
  On home, the service and work pages, the training hub and the replacement calculator, the desktop call link uses the ink-outline button
  while a marked in-page action is visible. It returns to the primary fill when those actions leave
  view. Its static HTML uses the outline. The masthead call link appears with full navigation from
  64em. Below 64em the Contents menu carries it. (This keeps the service first screen inside the
  three-mark budget of 4.3: hero primary, figure markup, link underlines.)
- **Toggle `.nav-toggle`** (below 64em) and `.nav-jump` (no-JS stand-in): the mono word "Menu" plus
  two 1.5px ink hairlines 28px wide and 7px apart, 44×44 hit area. Open state reads "Close" with the
  `close` icon. At effective widths of 12em or less, show the full Menu or Close label alone to
  preserve its hit area and clearance from the wordmark at enlarged text sizes.
- **Mobile menu `.mobile-menu`**: full-screen `--bg-0` sheet under the masthead, titled "Contents" in
  mono. Ruled rows: mono number-free links in Newsreader 34px (Services, Work, Replace SaaS, Partners,
  Pricing, then About), each ≥56px; then the `.btn--primary.btn--block` "Set up a call", then
  `quotes@willwest.dev` and the reply note in mono. Keep the nav.js contract (focus trap, Esc, inert
  page, scroll lock on `html`).
- **Bottom bar `.bottom-bar`** (below 48em): `--bg-0` ground, 1px `--line-2` top rule,
  `padding-bottom: env(safe-area-inset-bottom)`; grid 1.5fr/1fr with 12px gap and 12px padding:
  `.btn--primary.btn--block` "Set up a call" and `.btn.btn--block` "Pricing" (service pages: "See
  prices" → `/pricing/`), both 48px. The existing yield (`html.is-cta-visible`), typing and menu rules stay.
  The footer carries the bottom padding so no paper band shows under the bar.
- **Footer `.site-footer`**: `--bg-1` ground, 1px `--line-2` top rule. Row 1: the wordmark + the
  tagline (Franklin 15px `--ink-2`, COPY-V2 B1) in cols 1–5; three columns from col 7: "Services" (the
  seven, each prefixed with its mono number), "Company" (Work, Replace SaaS, Partners, About, Pricing),
  "Start" (Set up a call, quotes@willwest.dev, the reply note). Column heads mono 13px `--ink-3` on a
  `--line` rule. Every link ≥40px tall. Base row on a `--line-2` rule: "© 2026 Will West · Phoenix,
  Arizona" (mono) left, social links (LinkedIn · GitHub · Keynote video · Podcast episode) right. No
  colophon.
- **Skip link `.skip-link`**: ink ground, `--bg-0` text, Franklin 500 15px, appears top-left on focus.

### 8.11 Credits `.logo-strip` (kept name; replaces the marquee)

Opener F. Five industry columns from `proof.mjs` `industries` in data order (Financial services,
Global enterprise, Consumer & hospitality, Healthcare & industrial, Media & education), each with a
mono `--ink-3` head on a `--line` rule and its logos stacked with 16px gaps. Logo sizes are optically
balanced at build time: for a logo with aspect `a = width / height`, display height
`h = clamp(18, round(46 / sqrt(a)), 34)` px, written as the `<img>` `width`/`height` attributes
(`width = round(h × a)`), CSS `max-width: 100%; height: auto`. `alt` = the company name; `loading="lazy"`.
Two columns below 64em, five from 64em. `.logo-strip--marquee` and the Pause control are removed.

### 8.12 Record ledger `.ledger` (replaces `.stat` grids and `proofBand()` output)

A table of sourced figures. Columns: figure (Newsreader 300 `--text-stat`, tabular, `--ink-1`), what
it counts (Franklin 17px `--ink-2`), source (mono 12px `--ink-3`, or a text link to the video or
write-up). 1px `--line` rows, 2px `--line-2` top rule. Below 48em each row stacks: figure, label,
source. `stat()` and `proofBand()` keep their names and render rows of this table.

### 8.13 Printout `.printout` (the fix log, rebuilt)

A `<figure>` on `--bg-2` with a 1px `--line-2` border, square, set straight (not rotated), padding
`--card-pad`. Head row in mono 13px: "Fix log, as shown on stage" left, "25 fixes · 5 ETLs · 0 errors"
right; a mono prompt line in `--ink-2` reproducing the on-stage prompt verbatim (COPY-V2 C5, flag F-21);
then a real `<table>` (Dataflow, ID, Fixes applied) in Plex Mono 12px/1.45 with `--line` rules,
transcribed verbatim from `evidence-532` (rows in COPY-V2 C5, including the `"Princial"` typo as it
appeared). Width: max 560px. Under it a caption (8.17). The original screenshot stays on the case study
page only.

### 8.14 Closing letter `.letter` (`ctaBand()` keeps its name and renders this)

Opener E. In an 880px column: italic salutation (Newsreader italic 22px `--ink-3`); h2 (Newsreader
400 `--text-3xl`, may be a verbatim legacy line up to 16 words); deck (Newsreader 22px `--ink-2`, max
40ch) ending in a 10px red square end mark kept on the last word with `nowrap`; 32px; the
`.btn--primary.btn--lg` with `data-bottom-bar-yield` and a mono "or write to
[quotes@willwest.dev]"; 40px; the signature: 56px round headshot, "Will West" in Newsreader italic
24px, mono 12px `--ink-3` "Phoenix, Arizona · Usually replies same day · It's 9:41 am here." (the last
sentence only when `client/folio.js` has run). Promises under it come from `guaranteesFor(service)` as
two mono lines with red numerals, not ticks. In the work index and audit letters, use ink numerals so the action, end mark and navigation underline stay within 4.3.

### 8.15 Steps (replaces the step tracker; V22)

An `<ol class="steps">` set as an instruction sheet: each item is a Newsreader 40px numeral (`--ink-3`,
tabular) hanging in a 64px left column, a run-in bold title (Franklin 600 `--ink-1`, one plain verb
from COPY-V2, followed by a full stop) and the body on the same line (Franklin 17px `--ink-2`).
Max 62ch. Items separated by 24px, no rules, no circles, no connecting line. Where steps have real
durations (FDE), the ruler (8.16) replaces the list.

### 8.16 Ruler `.ruler`

A 1px ink baseline with minor ticks every 2.5% and labelled marks at log-scaled positions for "5–10
min / an agent on your live data", "an afternoon / a usable prototype", "1–4 weeks / production, for
most scopes" (values Newsreader 24px, labels mono 12px). Stacks vertically below 48em (rule on the
left). Caption: "Drawn to a log scale, minutes to weeks." Reused on home (record) and the FDE page.

### 8.17 Captions

`<figcaption>`: mono 13px/1.55 `--ink-3`, max 62ch, 10px under the image. The first phrase (place and
date) is `--ink-1` and ends with a full stop: "**Domopalooza 2026.** Five agents built live and
unrehearsed, inside Domo's CEO keynote." No "Fig. N" numbering (V17). Captions come from
`proof.mjs`/`work.mjs` `caption` and COPY-V2 B3, never improvised.

### 8.18 FAQ `.faq` (kept)

Native `<details>` rows on `--line` rules (2px `--line-2` above the first). `summary`: Newsreader
`--text-xl` `--ink-1`, min 56px, the `plus` icon right (turns to `minus` in `--signal` when open).
Answer: Franklin 17px `--ink-2`, max 62ch, 8px top, 24px bottom. No chevrons, no boxes.

### 8.19 Tabs `.tabs` (kept: `/pricing/`)

Tab labels in Newsreader 20px `--ink-3` over a 1px `--line-2` baseline; active `--ink-1` with a 2px ink
underline sitting on the baseline; 44px min height; horizontal scroll with `scroll-snap` on phones,
no wrap and no scrollbar (it would lift the selected underline off the rule); a 44×44 next-tab button
with the `arrow` icon, behind a hairline, shows while the rail clips a label. From 48em to 64em a rail
of five or more tabs becomes a ruled index of four columns (each row on its own rule, labels at their
own width, the selected underline on its row's rule), so all eight pricing tabs show on tablets.
Without JS the tabs are a `<nav>` of jump links and wrap on phones (REDESIGN.md section 5).

### 8.20 Filters `.chip` (kept name: `/work/` filters)

Not pills. A row of mono 13px text buttons separated by " / " (the slash is `aria-hidden` text),
each ≥44×44 with `aria-pressed`. Pressed: `--ink-1` with a 1.5px red underline; others `--ink-3`.
Counts as mono superscripts. Hide categories with no items (`activeWorkCategories()`). `.chip--sm`
and `.tick` are **removed**.

### 8.21 Forms (`/book/`, `/pricing/` estimator, `/replace/` calculator)

- `.field__label`: mono 13px `--ink-3` above the control; `__req` is the word "required" in mono,
  not an asterisk.
- `.input`, `.select`, textarea: Franklin 18px `--ink-1` on a transparent ground, no box, only a
  bottom border 1.5px `--line-field` (2px `--ink-1` on focus) plus the focus ring; `min-height: 48px`.
  Select draws the `chevron` icon right.
- `.radio-card` (kept name): a ruled option row (not a card): an 18px ink ring marker (selected = red
  fill with a 2px `--bg-0` inner ring), title Franklin 500, detail Franklin 15px `--ink-2`; hover
  `--bg-3`. `.radio-group__options--2/3` lay rows in columns from 48em with vertical hairlines.
- `.range`: the ruler track (1px ink with ticks), a 16px `--signal` square thumb inside a 44px hit
  area; the `--range-pct` contract stays.
- `.form-error`: `--signal` Franklin 15px with a mono "Fix:" prefix; `.form-note` mono 13px `--ink-3`.
  On `--bg-1` (`.section--band`, where red text fails 4.5:1) the error text is `--ink-1` and a 2px
  `--signal` left rule carries the red (Phase 0 ruling).
- Form action stays mailto (CSP `form-action 'none'`).

### 8.22 Other shared parts (`sections.mjs`, names kept)

| Helper | v2 output |
| --- | --- |
| `fromPrice(service, pricing)` | Unchanged string ("From $4,000"); the index splits it into the mono "from" and the serif figure. |
| `workCard(item, …)` | `.story`: mono meta line (`context · date`), Newsreader headline (`--text-2xl`, no full stop), Franklin paragraph, one or two `.link-arrow`s. `lead` variant adds a 3:2 photo above; `--readout` variant (no photo) sets the leading figure in Newsreader 300 `--text-stat` with its unit in mono. |
| `partnerCard(partner, …)` | `.nameplate` row (7.4 `nameplates`): category mono, name in Newsreader `--text-2xl`, the one allowed line, "About <name>" link. Never a logo. |
| `ctaBand({…})` | The closing letter (8.14); `title`, `lede`, `primary`, `secondary`, `service`, `omit` keep their meaning; new optional `salutation`. |
| `proofBand(stats)` | Ledger rows (8.12). |
| `priceCards(rows)` | Offer columns (8.8). |
| `photoBand(items)` | `.photo-pair`: two photos side by side (4:5), captions under each; phones stack with the second at 78% width right-aligned. |
| `relatedServices(list)` | `.idx--compact`. |
| `printout(rows)` | **New**: 8.13. |
| `credits(logos, industries, note)` | **New** (or `logoStrip()` in ui.mjs rewritten): 8.11. |

---

## 9. Photography

### 9.1 Treatment

- Natural colour. No duotone, tint, overlay, gradient scrim, rounded corners, frames, shadows or
  rotation. Photos meet the page on a straight edge.
- Screen captures (Third Strand) get a 1px `--line` border; the fix log is rebuilt as HTML (8.13).
- Every photo has a caption (8.17) built from `proof.mjs` / `work.mjs` captions and COPY-V2 B3.
  Captions say where, when and what; they never interpret ("energised room", "the team loved it").
- `alt` text comes from the data; decorative duplicates (the sign-off headshot next to the name) take
  `alt=""`.
- Crops keep Will's face in the upper third and never cut through his head. The DOMO podium may be
  cropped but the "Built at Domo and through independent consulting." line must be in the same block
  whenever Domo-era work is shown.
- `<picture>` with the AVIF `srcset` first and the JPEG fallback; `width`/`height` attributes always;
  `loading="lazy"` except the hero portrait (`eager`, `fetchpriority="high"`).

### 9.2 Sharpness caps (V20)

| Source class | Files | Max rendered CSS width |
| --- | --- | --- |
| Event photography (sharp) | `portrait-1137`, `podium-1400`, `podium-720`, `keynote-1000`, `field-mainstage-1000`, `milwaukee-1400`, `turo-ae-1280`, `turo-analyst-1200`, `headshot-384` | its source width (1:1 at 1×) |
| Phone shots (soft) | `domo-stc-720/1200`, `field-training-880`, `field-workshop-880`, `field-transit-880`, `field-logisteed-880`, `turo-880` | 0.6 × source width (e.g. 528px for an 880 file, 720px for `domo-stc-1200`) |
| Document captures | `third-strand-1024`, `evidence-532` | source width; `evidence-532` never above 532px |

Ask Will for originals of the phone shots (open question 9); when they arrive, the cap lifts.

### 9.3 Where every photo goes

| Page | Photo | Crop and size | Caption (COPY-V2 B3) |
| --- | --- | --- | --- |
| Home hero | `portrait-1137` (+ `portrait-640.avif`) | ≥80em: 4:5, cols 1–4, bleeds into the left gutter, `object-position: 46% 0`. 48–80em: 4:5, cols 8–12, bleeds right. Phones: 3:2 full-bleed, `50% 18%`. | "Domopalooza 2026. Five agents built live and unrehearsed, inside Domo's CEO keynote." (F-6) |
| Home hero sign-off, every letter signature | `headshot-384` | 48px / 56px circle | none (`alt=""`) |
| Home work, lead story | `podium-1400` | 3:2, cols 1–8 | "Domopalooza 2026, the CEO keynote. Josh James watching from the right." |
| Home work, row 2 | `third-strand-1024` | capture, max 480px, 1px border | "Third Strand Coffee Co. · Glendale, Arizona" |
| Home training spread | `field-workshop-880`, `field-training-880` | 4:5 each, cols 1–4 and 5–8 (≤ 416px) | "Customer session · Tokyo" / "Claude Code, taught live" |
| `/services/` hub | none (typographic page); headshot in the letter | | |
| Websites | `third-strand-1024` inside the hero figure (13.4) | max 640px | as above |
| FDE | `field-transit-880` (4:5, ≤ 440px, in the "What the build delivers" sidebar); `keynote-1000` (16:9, ≤ 800px, proof) | | "Between meetings · Tokyo. Building from the back seat between customer meetings in Tokyo." / "Domopalooza 2026 · CEO keynote" |
| Agentic workflows | `podium-1400` band after the hero: 21:9 from 48em (`object-position: 50% 35%`), 16:9 on phones, full content width | | "Domopalooza 2026, the CEO keynote. Josh James watching from the right." |
| SaaS replacement | none (no case study exists); headshot in the letter | | |
| AI training | `field-workshop-880` and `field-training-880` as the photo pair beside the band text. A detail credit may appear as plain caption text (R12). | | "Customer session · Tokyo" / "Claude Code, taught live" |
| Hackathons | `field-mainstage-1000` (4:3, ≤ 640px) | | "Domopalooza mainstage. A mainstage hall filling before a session." Never captioned as a hackathon. |
| Consulting | `keynote-1000` (16:9, ≤ 800px) in the proof section beside the printout | | "Domopalooza 2026 · CEO keynote" |
| `/work/` | `podium-1400` (lead), `third-strand-1024`, `domo-stc-720` (Claude Code item, ≤ 432px) | | from `work.mjs` |
| `/work/domo-ai-pipeline-audit/` | `evidence-532` at 1:1, `keynote-1000` | | "The fix log shown on stage after the five dataflows were saved." (legacy) |
| `/replace/`, `/partners/` + partner pages, `/pricing/`, `/book/`, `/404.html` | no photos (headshot in letters and the `/book/` sign-off) | | |
| `/training/` | `field-workshop-880` and `field-training-880` as the session pair (both stay visible after the hackathon part); `field-mainstage-1000` with the hackathon offer | as above | as above. The live-session detail may carry a plain-text Domo credit (R12). The mainstage caption adds the E6 note that no hackathon case study is published. |
| `/about/` | `portrait-1137` (4:5 hero), career ledger thumbnails at ≤ 360px: `milwaukee-720`, `turo-ae-720`, `turo-880`, `turo-analyst-720`, `domo-stc-720`, `podium-720` | | `proof.mjs` `career[].photo.caption` |
| `/about/`, career-ledger field photo | `field-logisteed-880` | ≤ 360px, neutral standalone thumbnail | "Logisteed · Tokyo" (F-8) |

No page links to a bare image file. Keep the workshop and Claude Code captions separate. Only the workshop has a verified Tokyo customer-session caption (F-8, F-9).

---

## 10. Iconography

There is no icon set. Seven 12×12 line glyphs, drawn by `icon(name)` in `ui.mjs` as inline SVG
(`stroke: currentColor; stroke-width: 1.5; fill: none; stroke-linecap: square`), sized `0.75em`,
`aria-hidden="true"`:

| Name | Shape | Use |
| --- | --- | --- |
| `arrow` | → | internal links, buttons |
| `arrow-out` | ↗ | external links (with `rel="noopener"`, and "(opens …)" only if it opens a new tab, which it should not) |
| `plus` / `minus` | + / − | FAQ |
| `menu` | two hairlines 28×7 | nav toggle |
| `close` | × | menu open state |
| `chevron` | small ▾ | select fields |

Plus one mark, the **live node**: a filled `--signal` disc inside a dashed `--signal` ring. It is the
favicon (64×64: `--bg-0` square, a 1.5px ink circle r 22, the red disc r 7 sitting on the circle at
45°) and the hot node in the scope. Nothing else uses it.

Banned: check marks, emoji, icon fonts, decorative pictograms in service rows, social-network logos
(footer social links are words).

---

## 11. Motion

- **Default: still.** Nothing fades, rises or slides in on scroll. `client/home-reveal.js` is deleted
  and every `data-reveal` attribute removed (it also caused the blank full-page captures in Week 2).
- **Interface feedback only:** underline growth and the 3px arrow nudge on hover/focus (`--dur-2`,
  `--ease-out`), colour changes (`--dur-1`), the mobile menu appearing with a 120ms opacity change.
  FAQ uses native `<details>` without animated height.
- **Scenes** (section 12) are the designed moments. Each runs **once**, when its plate is at least
  half visible, finishes within 3 seconds, then holds. Responses to hover or focus finish within
  1.2 seconds. Nothing loops, rotates, floats, parallaxes or counts up.
- **Reduced motion, Save-Data, no WebGL2:** the static SVG, identical to the scene's first frame, with
  CSS hover states. No arrow nudge.
- **Banned:** infinite animations, marquees, typing effects, number counters, parallax, scroll-linked
  transforms (the reading meter is removed), spring easing, scroll-jacking, cursor followers.

---

## 12. three.js scenes

### 12.0 Shared rules (all scenes)

- Orthographic camera: these are drawings, not spaces. One world unit = one SVG viewBox unit of the
  matching static figure, so the static SVG and the first frame line up exactly.
- Transparent canvas over the plate's CSS graph paper; `antialias: true`; DPR cap from `lib.js`
  (1.5, or 1.25 on coarse pointers); no lights, fog, bloom, post-processing or custom glow shaders.
  Materials: `MeshBasicMaterial`, `LineBasicMaterial`, `LineDashedMaterial` only. Strokes thicker than
  one device pixel are thin triangle-strip ribbons built in `lib.js` (`ribbon(points, width)`); no
  `Line2` dependency.
- Colours are read from CSS custom properties at mount (`cssColor(host, '--ink-1')`), so the token
  file stays the single source.
- Geometry comes from pure modules in `tools/site/src/figs/` that also render the static SVG. The fx
  build imports them by relative path (`../../site/src/figs/scope.mjs`); they must not import
  anything from the DOM, three.js or `src/data` at module top level (pass data in).
- Lifecycle unchanged (REDESIGN section 8 contract): `mount(host, kind, { settled, onDown })`
  returns `{ destroy }`; boot.js loads after first paint, pauses off-screen, keeps one scene moving at
  a time, retries a lost context, and adds `is-live` / `no-fx` / `is-static` as today. `settled`
  starts (bfcache restore, retries) skip the one-time run.
- Labels are real HTML links, positioned by CSS, never by per-frame transforms (except the bricks'
  labels during their 900ms merge). Every interactive target has its HTML twin.
- The canvas is never the LCP element. On home the LCP is the H1, the deck or the eagerly loaded
  cover portrait (`fetchpriority="high"`). On the websites service page the heading, deck or eager website capture may be LCP. Each canvas sits in a plate with a fixed aspect ratio (CLS 0).
- Budget: three.js plus every scene ≤ 180 KB gzip (`tools/fx/build.mjs` enforces it).
- Without WebGL2, with Save-Data or reduced motion: the static SVG, which is complete and is the
  final design, not a placeholder.

### 12.1 `controlroom`: the service scope (home hero)

**What it shows.** The seven services plotted around "your company" (a 10px ink square at the
centre). Each service sits on a fixed bearing at a distance equal to how long its **entry offer**
takes (the first `pricingKeys` row, the same rule as `fromPrice()`), on a square-root scale so half a
day and six weeks both read. Five rings mark 1 day, 1 week, 2 weeks, 4 weeks and 6 weeks. A 3px bar
on each spoke shows the offer's range (e.g. 2–3 weeks). Dashed arcs join services sold together
(`pricing.mjs` `bundles`: websites–agents; training–hackathons–engineering).

**Geometry** (`src/figs/scope.mjs`, start from `reference/v2/scope-geometry.mjs`):

| | Wide (plate container ≥ 42.5rem, 680px at the default 16px root; Week 3 gate ruling, was 700) | Narrow (< 42.5rem) |
| --- | --- | --- |
| viewBox | 960 × 540 | 400 × 412 |
| centre, outer radius R | (480, 270), 220 | (200, 206), 180 |
| radius of a node | `R × sqrt(min(days, 42) / 42)`, at the midpoint of `leadDays` | same |
| bearings (clockwise from north) | 01 Websites 38°, 02 Engineering 78°, 03 Agents 118°, 04 Replace SaaS 158°, 05 Training 218°, 06 Hackathons 268°, 07 Consulting 318° | same |
| labels | HTML, in two side columns: right x 736–960 (01–04), left x 0–224 (07, 06, 05 top to bottom), inside a 12-row grid between y 56 and 484 (right items span 3 rows, left items span 4). Leaders: 0.75px polylines from the node to the column edge ∓ 18 at the row centre, then to the edge ∓ 4. | Mono numbers ("01") 9px outside each node in the SVG; the numbers, names and entry lead times are a two-column HTML legend under the plate, in service order |
| ring labels | mono 11px `--ink-3`, 4px right of the north axis, 4px above each ring; SVG text is counter-scaled per container (`--sc-u` in `60-fx.css`) so it renders at 11px (numbers 12px) at every plate width (Phase 0 ruling) | same |

Lead times (`pricing.mjs` new field `leadDays: [min, max]`): websites 14–21, engineering 7–7,
agents 14–21, SaaS 21–42, training 0.5–1, hackathons 1–2 (prep not counted), consulting 14–14. Never
hand-place a node: change the data and the geometry follows.

**DOM contract** (home.mjs ↔ 50-home.css ↔ 60-fx.css ↔ controlroom.js; replaces the `.hero-nodes`
contract in REDESIGN section 8):

```html
<figure class="scope" data-fx-scope>
  <div class="scope__frame">
    <div class="scope__plate plate">
      <svg class="scope__svg scope__svg--wide" viewBox="0 0 960 540" aria-hidden="true" focusable="false">
        <g class="sc-static">rings, ring labels, bundles, leaders, centre square</g>
        <g class="sc-live">per service: <g class="sc-svc" data-node="websites"> spoke, range, node </g> ×7</g>
      </svg>
      <svg class="scope__svg scope__svg--narrow" viewBox="0 0 400 412" aria-hidden="true" focusable="false">…same groups, numbers instead of leaders…</svg>
      <div class="fx-host scope__fx" data-fx="controlroom" aria-hidden="true"></div>
    </div>
    <nav class="scope__nodes" aria-label="Services by time to deliver the first offer">
      <a class="scope-node" href="/services/websites/" data-node="websites">
        <span class="scope-node__no">01</span><span class="scope-node__name">Websites</span>
        <span class="scope-node__meta">2–3 wk</span>
      </a>
      <!-- 02 to 07, in service order -->
    </nav>
  </div>
  <figcaption>…COPY-V2 C1…</figcaption>
</figure>
```

- `.scope` is a size container (`container: scope / inline-size`). `@container scope (min-width:
  42.5rem)` (680px at the default 16px root; larger reader type needs a wider plate) shows the wide SVG and lays the nav absolutely over the frame (columns 21.8% / 1fr / 21.8%,
  `inset: 10.37% 1.5%`, 12 rows); below it the narrow SVG shows and the nav is a two-column legend
  under the plate (one column below a 300px container), each link ≥ 48px with a `--line` top rule.
  Each link shows its number, service name and entry lead time at both widths (R9).
- `.scope__svg--narrow { max-width: 440px; margin-inline: auto }` so a browser without container
  queries never scales the narrow drawing's text up (the Mission Ops 1024 bug).
- Plate `aspect-ratio`: 960/540 wide, 400/412 narrow (set on `.scope__plate` in the same container
  query).
- Static hot state, no JS: seven rules in `60-fx.css` of the form
  `.scope:has(.scope-node[data-node="websites"]:is(:hover, :focus-visible)) .sc-svc[data-node="websites"]`
  that turn spoke and range `--signal` (1.75px / 3px) and fill the node red; the label itself gets
  `color: var(--signal)` and a 1.5px underline. This is also the reduced-motion behaviour.
- While live (`.scope.is-live`): `.sc-live` is hidden (`visibility: hidden`), the canvas draws those
  parts, `.sc-static` stays visible so every word stays crisp HTML/SVG text.

**Drawing** (wide, in viewBox units): rings 1 device px `--ink-1` at 28% opacity; bundles 1px dashed
(2 on, 5 off) at 50%; spokes 1 device px `--ink-1` at 70%; range bars 3px `--ink-1`; nodes r 5.5,
1.5px `--ink-1` ring over a `--bg-2` disc; centre square 10px `--ink-1`; leaders 0.75px at 45%.
Hot: spoke 1.75px and range 3px in `--signal`, node filled `--signal`. Pulses: 3.5px-radius `--ink-1`
discs; the hover pulse is `--signal`.

**Motion.**

1. First frame = the static SVG, complete (nothing starts empty).
2. **The run** (once, when the plate is ≥ 50% visible, motion allowed, not `settled`): spokes drop to
   15% opacity; seven ink pulses leave the centre together, each travelling its spoke in
   `0.35 s + 2.2 s × r / R` (training arrives first at about 0.6 s, SaaS last at about 2.3 s); each
   spoke re-inks behind its pulse; on arrival the node fills ink for 240ms and opens again. Then hold.
   Total under 3 s. This is the "company being served" moment: the order of arrival is the real order
   of delivery.
3. **On demand:** pointer enter or focus on a `.scope-node` makes that service hot: spoke and range
   turn red over 120ms, one red pulse runs centre to node in its lead-time duration, the label goes red
   and underlined. Leave or blur: back to ink after 400ms. One hot service at a time. On touch the
   first tap simply follows the link.
4. No idle loop, no rotation, no camera move, no parallax, no pointer repulsion.

**Changes in `tools/fx/src`:** `controlroom.js` is rewritten (the glow shaders, satellites, status
arcs, tangle-to-straight links, label projection, `SERVICES` colour map, `WIDE`/`TALL` layouts and the
chip-grid fallback all go); `lib.js` gains `orthoStage(host, viewBox)`, `ribbon()`, `cssColor()`,
`onceVisible(el, fn)` and loses the additive `material()` and `INK`; `boot.js` keeps its lifecycle
and registers `controlroom`, `bricks`, `room`, `lost`; `60-fx.css` replaces the `.hero-*` rules.
`tools/fx/test/controlroom.html` is rebuilt around the new DOM.

### 12.2 `bricks` (home SaaS band, `/replace/`, SaaS service page)

On the night band. Static SVG from `src/figs/bricks.mjs`:

- Six outline rectangles (1px `--on-night-1`, square) labelled in mono 12px (CRM, Tasks, Forms,
  Dashboards, Help desk, Booking), as a loose pile: each offset and rotated between −3° and +3° from a
  seeded random (the pile is the page's one tilted object).
- A 1px `--on-night-2` arrow to one "Your app" block: 1.8px `--signal-night` outline, label in
  Newsreader 24px `--on-night-1`, three mono lines `--on-night-3`: "your data", "your workflow",
  "your code" (F-4: `pricing.mjs` says "Code and data you own", proposed).
- Under the pile, mono `--on-night-3`: "6 renewals · per seat"; under the block "1 build · owned".
- Caption (COPY-V2 C6, Week 3 verifier): "Six examples of tools to assess. The quote covers one
  replacement app." The quoted row (`saas-replacement-app`) covers one tool, so the six outlines are
  examples, never six tools for one price. Keep the one-tool scope legible beside the figure after the merge.
- Wide layout viewBox 640×300 (pile left, arrow, block right); below a 560px container the tall
  layout 340×460 (pile above, arrow down, block below).

The paper hero on `/replace/` uses `bricksFigure({ surface: 'paper', scene: false })`.
The calculator, home and SaaS service figures use the night version. Its plate contains the wide
and tall static SVGs followed by `.fx-host.bricks__fx[data-fx="bricks"][aria-hidden]`.
The nearest `figure.bricks` has `data-fx-scope`. Match the active SVG for the first live frame.

Motion starts once in view. The pile straightens and merges over 900ms (`--ease-in-out`), then holds
the owned-block end frame: the 2.4px owned block stays at its original position, and the arrow and the
six straightened, labelled source outlines stay visible in muted ink beside it, so both the source and
the destination remain readable in the original plate. On phones (tall layout) the ownership note sits
above the one-app caption. Use the SVG labels for first paint and fallback. Live
moving labels are HTML, positioned through CSSOM during the merge. Keep the explanatory caption
visible. The six tools are examples to assess. The price covers replacing one tool. Keep the example
names in the text equivalent when the animation is at rest. Use `EdgesGeometry` and
`LineBasicMaterial` for the bricks and a ribbon for the owned block.

In the night band only, `client/saas.js` dispatches a bubbling `saas:update` on the enclosing
`[data-saas-calculator]`. Its detail is `{ tools, monthly }`, a positive integer tool count and
the visitor's combined monthly spend in USD. On each valid edit, set `data-tools` and `data-monthly`
on that enclosure before dispatch. On mount or restore, read the last valid values. An empty
input supplies no spend. The scene listens on its own enclosure, uses the six C6 short labels
then “Tool 7”, “Tool 8”… and redraws up to `MAX_BRICKS` (12). Preserve the full entered count
in the estimate and identify any drawing cap in the caption. Use the current count in the caption
when it changes.

On `/replace/` the bricks drawing is reserved for the worksheet (Week 4 fix ruling): the paper opener
carries no drawing, only the headline with the deck and the "Run your numbers" action, stacked below
64em. The night band shows the six examples initially. A valid entry switches the drawing to the
entered count, capped at 12 illustrated categories; this also works with reduced motion or without
WebGL (the static SVG is redrawn). An incomplete edit clears the estimate and the email action and
labels the retained illustration "Last valid entry." `saas:update` still fires only for valid values.

### 12.3 `room`: 200 seats (home training spread, `/training/`, AI training service hero)

Static SVG from `src/figs/seats.mjs`: a 25 × 8 grid of 6px seats at a 16px pitch (viewBox 400 × 160),
a 1px ink "stage" rule above row 1 with the mono label "Front". The tiers are rows, so the drawing
is exact: **row 1 = a team of 25** (filled `--signal`, the entry tier, "start here"), **rows 2–3 =
the rest of a department of 75** (filled `--ink-1`), **rows 4–8 = the rest of an all-hands of 200**
(1px `--ink-1` rings). Beside it, three ruled tier rows (links) with a matching swatch: "Team · up to
25", "Department · up to 75", "All-hands · up to 200" (R9). Hover or focus a tier row: seats outside that tier dim to 20% (CSS
`:has()` on the static SVG; the scene mirrors it).

Motion: once in view, 200 ink dots start as a loose crowd below the grid (seeded) and file into their
seats row by row from the front (row stagger 120ms, 600ms each, `--ease-out`), taking their tier
colour on arrival; about 1.6 s; then hold. On `/training/` use `seatsFigure(ctx, { controls: true })`.
The buttons maintain a single `aria-pressed` selection, initially all-hands. On activation
`client/room-tiers.js` sets `data-selected-tier` on the containing figure and dispatches a bubbling
`room:tier` there with `{ tier }` (team, department or all-hands). Both the static SVG and scene
show the cumulative bands through that tier at full contrast, dim the rest to 20% and keep the
seats in place. On `/training/` each seat button shows the tier name and capacity only; the full
price ranges belong to the rate table immediately below, and the page passes the shared figure the tier
data alone. Home and the AI-training service keep the tier links with their name and capacity. Other pages keep the existing hover/focus links. Materials: two `InstancedMesh`es (filled discs, rings) with instance colours.

### 12.4 `lost` (404)

A field map on a plate (`src/figs/lostmap.mjs`, viewBox 640×400): a few 1px ink roads, four places
as HTML links at fixed positions (Home, Services, Pricing, Set up a call), a dashed ink route that
leaves Home and wanders off the plate's right edge, and the live node mark ("you are here", red) just
outside the map. Copy in COPY-V2 (H1 "This page isn't on the map."). Motion: hover or focus a place
and the dashed route redraws from the red mark to it (1.2 s), then holds. The current particle "404"
in Space Grotesk is removed.

The generated `/404.html` declares `scenes: ['lost']`. `lostmapFigure(ctx)` in
`src/figs/lostmap.mjs` prints the complete SVG and HTML map on the first frame. Its
`figure.lost[data-fx-scope]` contains `.lost__plate.plate`, the SVG, four real
`a.lost-place[data-place]` links, the location label and `.fx-host[data-fx="lost"]`.
Boot finds the host by its attribute at every request depth. The page's ruled list uses
the same keys, labels and destinations from `lostPlaces(ctx)`. The static plate serves
reduced motion, disabled scripting and WebGL fallback (R18).

---

## 13. Pages

Every page in REDESIGN section 7. Copy for each block is in COPY-V2.md (section letters given);
this section fixes composition, opener, figure, photo and behaviour. Section order on each page is
binding unless a row says otherwise.

### 13.1 Home `/`

Visual target for rows 0–2: `reference/v2/hero-sketch.html`.

| # | Section (anchor) | Composition | Opener | Content and notes | Copy |
| --- | --- | --- | --- | --- | --- |
| 0 | Folio + masthead | shell | n/a | 8.9, 8.10. | B1 |
| 1 | Cover `#top` (`.cover`) | `front` | dateline (mono `--ink-3`: "Will West · Applied AI and forward deployed engineering · Phoenix"; below 40em only "Will West · Phoenix") | **≥80em:** row 1 = dateline + H1 + proof line in cols 1–8, the offer rail (deck, actions, sign-off) in cols 9–12, bottom-aligned with the proof line; row 2 = portrait cols 1–4 (bleeds left) + scope cols 5–12, 16px below row 1's gap. **48–80em:** dateline and H1 full width; offer cols 1–7 beside the portrait cols 8–12 (bleeds right); the proof line under the offer in cols 1–7, beside the portrait (Week 3 gate ruling: full width it left a 150–250px void under the sign-off and pushed the scope out of the first screen at 820); scope full width. **Phones:** dateline, H1, deck, primary button (`--block`), "See prices" link, sign-off, portrait 3:2 full-bleed, proof line, scope (narrow), caption. The home LCP is the heading, deck or eagerly loaded cover photograph. A scene is never the LCP element (12.0, R3). "See prices" goes to `/pricing/` (R13). The proof line: Franklin 17px `--ink-2` with "200+" and "100+" in Newsreader 500 tabular at 1.25em `--ink-1`, a `--line` rule above. Share one attribution with the adjacent credits (R10). Primary button and the "See prices" link carry `data-bottom-bar-yield`. | C1 |
| 2 | Credits | `credits` | F | 8.11. Starts right after the hero (about 1,050px down at 1440: the first logo row is below the fold by design, the trade for the graph; see open question 11). | C2 |
| 3 | Services and prices `#services` | `sidebar` | A, C3 | All prices shown on home appear here. One introduction with the three scoped B2 notes directly underneath and the “All services” link. The other column is the C9 rate card with `id="prices"`. Keep service order, numbers 01–07 and the scope’s `data-node` slugs on the linked rows. Link each service to the amount its row prints on the service page (`#price-<pricing key>`, R9) and mark the four build offers. Use ink for the term numerals and build superscripts, with signal red on the hovered or focused build link’s superscript (8.7). Stack below 56em. From 56em use the 5/7 split, with the introduction sticky from 64em. | C3, C9 |
| 4 | The record `#record` | `poster` | C: the numeral "67" (Newsreader 300 `--text-poster`, `--ink-1`) on a 1px rule | Row 1: the numeral cols 1–5 with its label under it (Franklin 17px, max 28ch) and the source in mono; cols 6–12 the h2 "I came to engineering through sales." and the short background with “Read my background” (C4, R15). Row 2 (full width): the two remaining C4 ledger rows (12 industries and 100s trained, R10), then the ruler (8.16) as its last row "How fast a build moves". Section padding `--section-y-tight` on top (it continues the services argument). | C4 |
| 5 | Work `#work` | `newspaper` | B: h2 "Recent work", note "Built at Domo and through independent consulting." | Lead story cols 1–8: `podium-1400` 3:2 + caption, mono meta, headline, paragraph, links (Watch the keynote, Source on GitHub). Side story cols 9–12 behind a 1px `--line` vertical rule: meta, headline, paragraph, the printout (8.13, full column width), "Read the audit". (Week 3 gate ruling under 7.5 rule 6: the large "25 fixes · 5 ETLs · 0 errors" readout is dropped on home because the printout head under it says the same; the newspaper composition starts at 80em, and from 64em to 80em the lead photo sits beside its text 7/5 and the side story runs two-up, text cols 1–5 and printout cols 7–12, because cols 9–12 crushed the printout to 292px at 1024.) Row 2 on a `--line-2` rule: Third Strand story (capture ≤ 480px left of its text, cols 1–7) and the podcast story (cols 8–12: italic episode title, paragraph, a 1px mono "tape" ruler 00:00 to 39:00 with ticks every 5 minutes, "Listen to the episode"). | C5 |
| 6 | Replace SaaS `#replace` | `band` (night) | D | Text cols 1–5: h2, lede, `.btn--night` "Run your numbers" → `/replace/`. Figure cols 7–12: the bricks plate (12.2, wide; tall below 560px). Under both, full width on a `--line-night` rule: "Keep the SaaS when" as four ruled rows in two columns (`keepSaasWhen`). Mono note top right: "No savings figures here. The calculator uses your numbers." Caption: "Six examples of tools to assess. The quote covers one replacement app." | C6 |
| 7 | Training and hackathons `#training` | `spread` | A: label "Training and hackathons", note "Up to 200 people a session" | Row 1: h2 (legacy) + deck cols 1–6; seats plate (12.3) + the three tier rows (name and capacity only) cols 7–12. Row 2: `field-workshop-880` cols 1–4, `field-training-880` cols 5–8. Put the customer-team sentence once in the workshop caption. The second caption is “Claude Code, taught live” with no location. Link to `/training/`. | C7 |
| 8 | Partners `#partners` | `nameplates` | B: h2 "Offered through partners", note "Each quoted on request" | Three rows (Blue Finch, Go.AI, ClearSquare), each: category mono cols 1–2, name Newsreader `--text-2xl` cols 3–7, the one allowed line Franklin 15px + "About <name>" link cols 8–12. Rows ≥ 96px, `--line` rules, 2px `--line-2` top. | C8 |
| 9 | Letter `#start` | `letter` | E | 8.14 with salutation "To whoever owns the problem," | C10 |
| 10 | Footer | shell | | 8.10 | B1 |

`home.mjs`: `scenes: ['controlroom', 'bricks', 'room']`; drop `opsMeter`. Every `data-reveal`
goes. R2 places the scoped terms in row 3 and the body contact route in the letter. Deduplicate the cover sign-off and letter promises accordingly. Page length budget: ≤ 9,500px at 1440, ≤ 15,000px at 390.

### 13.2 Services hub `/services/`

| # | Section | Composition | Opener | Notes | Copy |
| --- | --- | --- | --- | --- | --- |
| 1 | Hero | `split` | mono label "Services" as a dateline | Left cols 1–7: H1, lede, primary + "See prices" (→ `/pricing/`). Right cols 8–12: "Service terms" and its lede, then the guarantees as numbered notes with their scope labels: the two universal terms ("Every service") first, then the build-only Day-1 checkpoint ("Every build"). On phones, put the seven services before the terms (R2). The hub is typographic. | D1, D5 |
| 2 | Service sheets `#all` | index, sheet variant | none (a 2px `--line-2` rule continues the hero) | `.idx--sheet`: seven full-width rows, each: number (mono) cols 1; name (Newsreader 30px) and line cols 2–6; three deliverables as an en-dash list cols 7–9; entry offer, price (`.price`) and timeline cols 10–12, right-aligned; the whole row links to the service page (`id` per slug for deep links). Phones stack the row. | D2 |
| 3 | Where to start | `split` (two paths) | B: "Where to start if you're not sure" | Two columns split by a `--line` vertical rule: "If the question is whether an idea works on your data" → Idea Sprint; "If the question is where AI fits at all" → strategy sprint; under both, the three-step instruction list (8.15). Link "Read about consulting". | D3 |
| 4 | Credits | `credits` | F | 8.11 with the proof line above the columns. | D4 |
| 5 | Partners | `nameplates` | B: "Offered through partners" | as home row 8 | D6 |
| 6 | Letter | `letter` | E | salutation "To whoever owns the problem," | D7 |

### 13.3 Service template (six `/services/<slug>/` pages and `/consulting/`)

`servicePage(ctx, service, opts)` in `service-page.mjs` (WS4). Anchors unchanged: `#who`, `#get`,
`#how`, `#proof`, `#cost`, `#faq`, `#related`, `#partners`. Order and rhythm (binding):

| # | Section | Composition | Opener | Notes |
| --- | --- | --- | --- | --- |
| 1 | Hero | `split` | breadcrumb (mono): "Services / 03" then the full name; one line from 48em, two lines by design below it (never an orphaned "Services /") | **Order at every width:** breadcrumb, H1, deck, **spec block**, actions, then the figure. Spec block: three ruled cells (stacked rows on phones): Start with · Price (full range, `.price`) · Timeline. The quote term is stated once, under "What it costs" (R2, Week 4 fix ruling). Actions: primary (`data-bottom-bar-yield`) + "See prices" → `/pricing/`. From 64em the text is cols 1–6 and the figure plate cols 7–12 (top-aligned with the H1); below 64em the figure follows the actions at full width. The price is in the first screen at 390, 820 and 1440. |
| 1b | Photo band (agentic page only) | full-width photo | none | `podium-1400`, 21:9 / 16:9, caption. |
| 2 | Who `#who` | `triptych` | B: h2 label (per service, COPY-V2 E) + mono note | Three statements in Newsreader 24px split by vertical hairlines, a 2px rule above. **No numbers** (numbers belong to services). Phones: stacked with `--line` rules. |
| 3 | What you get `#get` | `sidebar` | S (sidebar head, 7.3) | Left: h2 label + intro deck; right: deliverables as ruled rows (Franklin 17px, mono en-dash markers). FDE adds `field-transit-880` under the left column. |
| 4 | How `#how` | instruction sheet | B | The numbered list (8.15) in cols 1–7; cols 9–12 hold a short mono note with the real duration ("Two to three weeks from the first sit-down to one agent in production"). FDE replaces the list's durations with the ruler (8.16). |
| 5 | Proof `#proof` | `band` (inset `--bg-1`) | D | Stories (8.22 `workCard`) for the page's `proof` items; Domo items carry the attribution note in the band's mono note. Pages with no case study (SaaS, hackathons) say so plainly and show what exists instead (COPY-V2 E4, E6). SaaS uses the **night** band here: the playbook ledger (category · the sign · what I'd build) and "When to keep the SaaS". |
| 6 | Cost `#cost` | `sidebar` | S | h2 "What it costs" and the service cost line, then the service’s own offer columns (8.8). Show inclusions for every offer and print only the ranges that did not appear in the hero (R9). Place the scoped guarantees from `guaranteesFor(slug)` beside them as numbered notes (each term once per page: one quote note whose title names the written trigger and whose body is the short personal-reply line; the Day-1 checkpoint only on the four build services), then the primary button. The FAQ carries no contact copy and the letter no promises; the direct address appears once, in the signed letter (R2). |
| 7 | Questions `#faq` | full-width list | B: h2 "Questions" (no note: the frequency claim had no source) | 8.18, max 4 items. |
| 8 | Related `#related` + `#partners` | compact index + nameplate | S | Left: h2 "Related services"; right: `.idx--compact` (2–3 services) and, if the page names a partner, one nameplate row. |
| 9 | Letter | `letter` | E | salutation and h2 per service (COPY-V2 E closing). |

Rhythm check (no two adjacent sections share composition or opener): split/— → triptych/B →
sidebar/S → instructions/B → band/D → sidebar/S → list/B → compact/S → letter/E. Three sidebar
compositions, never adjacent: allowed on service pages only. Between 64em and 80em each sidebar
heading takes cols 1–5 and its body cols 6–12 (so "Related services" stays on one line at 1024).

Removed from the template: the `.svc-graph` mini network, the drop cap, the hanging pull quote, the
"Four steps" tracker, eyebrows on every section, the per-service accent colour.

### 13.4 The seven service figures (`src/figs/service-figs.mjs`, WS4)

Each is a pure function returning a static SVG (plus HTML labels where text must be selectable) in a
`.plate`, drawn in the same ink language as the scope: 1px ink boxes on `--bg-2`, Franklin 14px labels
(never below 13px rendered), mono 11px annotations, **one** red markup per figure. Each has a wide
layout and a tall phone layout, and a caption from COPY-V2 E. No three.js except where noted.

| Service | Figure | Wide / tall | Red markup |
| --- | --- | --- | --- |
| 01 Websites | **A page, marked up**: the `third-strand-1024` capture inside the plate (max 640px) with four ink callouts (1px leaders, mono labels) on what the capture really shows: A "Menu link", B "Order ahead", C "Directions", D "String lights" (the seasonal lights; the caption names the order-ahead button beside the menu link). The image and its callouts share one frame capped at 640px. | Phones: capture full width, callout letters A–D on the image, the key as a list below. | Callout B "Order ahead" is the red one: the part that turns a visit into an order. |
| 02 Forward deployed engineering | **Where the work sits**: a cross-section of the client's environment as six stacked ruled bands, bottom to top: "Your data: warehouse, CRM, files" · "Connectors" · "Sign-in and access rules by role" · "Pipelines" · "Model" · "The app your team uses". An ink tag on the bottom band: "Built in your systems". | Phones: same bands at full width; the bracket becomes a left rule. | A red bracket spanning Connectors to Pipelines: "I hit these early" (legacy line). |
| 03 Agentic workflows | **An example workflow, marked up** (graft from Blueprint and Mission Ops): 1 "Request arrives by email" → 2 "Retyped into the CRM" → 3 "Checked against the policy sheet" → 4 a diamond "Approve?" → 5 "Filed, customer notified", on the branch labelled "If approved" (`fig.approvedLabel`). Square ink boxes, 1px arrows. The diamond has a 1.5px double ink outline and the ink label "A person decides". | Tall: the five steps stacked, labels to the right. | One red dashed bracket over steps 1–3 and 5, labelled "Agent takes these" (no revision clouds). |
| 04 SaaS replacement | **The bricks** (12.2), scene enabled (`scenes: ['bricks']`), on a night plate. | 12.2 layouts | The owned block's `--signal-night` outline. |
| 05 AI training | **The 200 seats** (12.3) with the three tier rows, scene enabled (`scenes: ['room']`). | 12.3 | Row 1, the team tier. |
| 06 Hackathons | **An example judging sheet**: a printed score sheet (printout styling, 8.13) with columns "Team", "Impact", "Feasibility", "Fund next" and four empty team rows; the header names the event "Hosted hackathon · 1–2 days". | Phones: two columns visible, the table scrolls inside its plate (`data-qa-ignore="overflow"` on the inner wrapper, with a comment) or stacks rows. | One red ring around the "Fund next" column head. |
| 07 Consulting | **Two weeks, drawn as a plan**: a two-row calendar strip of ten weekday cells (Mon–Fri ×2, mono day initials, the two rows equal in height) with the four phase bars in order (Listen, Map, Rank, Plan) in their own track above the calendar, so no phase is pinned to particular days; the last cell holds "Written 90-day plan" and "Fixed quotes for the first builds". Caption says the order is fixed and the split depends on how many people are interviewed. | Phones: the strip becomes a vertical list of the ten days with the bars as left rules. | The final cell's outline. |

`services.mjs` gains `figure: 'page-markup' | 'stack' | 'workflow' | 'bricks' | 'seats' |
'judging-sheet' | 'two-weeks'` so `servicePage()` can call the right function.

### 13.5 Work `/work/` (Week 4)

Composition `newspaper` then a ledger. Hero: mono label "Work" dateline, H1 and lede (COPY-V2 E8).
Filters (8.20) under a B opener ("All work" + count). From 80em the keynote photograph spans
columns 1–7 with its caption underneath. The dateline, headline, text and links start at the top
of columns 9–12. Keep the existing layout below 80em (R11). After the lead, render
every other item as a **work ledger row**: mono meta (context · date) cols 1–3, headline + summary
cols 4–9, result (figure in Newsreader 300 `--text-2xl` with mono unit) and link cols 10–12, a
thumbnail ≤ 240px for items with a photo. Use a known year or omit an unknown date. For the Claude Code session, identify the hundreds as the wider Domo training total (F-11). The audit item shows the printout instead of
`evidence-532`. Hide the SaaS filter until a SaaS item exists. Letter at the end.

Week 4 fix rulings: the audit transcript and the Third Strand capture serve as those rows' results, so
the ledger prints the primary numeric readout only for the three remaining non-lead rows. At 768–1023px
the result and link share columns 9–12. The index opener and the case header both carry `workNote`
(the Domo attribution, 9.1) and it stays visible under every filter. On a category filter the opener's
count note reads "N of 6 entries" and is a polite live region; All restores "6 entries".

### 13.6 Case study `/work/domo-ai-pipeline-audit/` (Week 4)

Composition `article`, content kept from the legacy page. Header: mono dateline "Will West ·
Domopalooza keynote · 31 March 2026", H1 (legacy), standfirst (legacy first paragraph) in the deck
style. Body `.prose`. Figures, breaking out to 880px: (1) **the filter, marked up**: a printout-style
code line `WHERE residence = 'Prinicial residence'` with the misspelling struck through in red pencil
and `Principal residence` written above it in ink. The surrounding SQL is illustrative and the text
equivalent says so; the two residence values are sourced. Visible caption: "Illustrative SQL. The struck
word appeared in the rule. The correction matches the value in the data."; (2) `evidence-532` at 1:1 with
the legacy caption; (3) beside it, as one exhibit, the HTML printout titled "Transcript of the on-stage
fix log".
Links: Watch the keynote, Explore the keynote project on GitHub. Letter.

### 13.7 Replace SaaS `/replace/` (Week 4)

Opener on paper: the headline with the deck and the "Run your numbers" action (side by side from 64em,
stacked below), and no drawing; the bricks drawing is reserved for the worksheet (12.2). Then the
**night band** = the calculator ("Your subscription spend"): inputs in night form styles (8.21 on night: `--on-night-1` text,
`--on-night-3` underline (6.61:1; `--line-night` is 1.83:1, below the 3:1 boundary minimum; Phase 0
ruling), 2px `--on-night-1` on focus), results line in Newsreader `--text-price-lg`, the
bricks scene reacting to `saas:update`, and the mailto action "Email Will this estimate" (a draft
addressed to Will). Then the
playbook ledger (category · the sign · what I'd build, `saasPlaybooks`), then "When to keep the SaaS"
(sidebar), the price line with the guarantees, and the letter. Set the three guarantee numerals in ink to keep the sticky-header view within 4.3. No savings figure anywhere.

### 13.8 Partners `/partners/` and `/partners/<slug>/` ×3 (Week 5)

Typographic only: no photos, no logos, no partner URLs. Hub: H1 label "Offered through partners",
lede, the three nameplates, the letter. Partner page: hero nameplate (category mono, the name in
Newsreader `--text-display`, the one allowed sentence as the deck, mono "Quoted on request"), primary
"Set up a payments call" (and the matching label per partner, COPY-V2 B1), then "Where it comes up"
as a compact index from `servicesForPartner(slug)`, then the letter with the partner-topic action. The page must not
add any sentence about the partner beyond REDESIGN section 1.

### 13.9 Pricing `/pricing/` (Week 5)

Generate this page at the existing URL (R13). Every “See prices” link opens `/pricing/`.
The home rate card retains its `#prices` anchor. Hero `split`: H1 and E8 lede on the left,
the three scoped B2 guarantees once as numbered notes on the right. Then eight serif tabs (8.19):
one per service, then Partners. Each panel has a heading, offer columns (8.8) and the full
rate rows belonging to that panel. With scripting off, all eight panels stack under their headings.

The estimator in an inset band opens with a service picker. Port the legacy MVP range,
uncertainty, time and recommendation logic using `pricing.mjs`. Exclude savings and payback.
Use “Fixed in writing within 24 hours” once at the result. Client JS builds the quote email
to `quotes@willwest.dev`; keep the rate rows and a plain email link available without JS.
Finish with FAQ (B opener) and the closing letter. Keep terms out of the panels and letter.

### 13.10 Training `/training/` (Week 4)

Hero `split`: H1 + deck left, the seats plate (scene `room`) with tier buttons right. The buttons show
tier name and capacity; the desktop seat key sits beside the chart and narrower figures stack the
controls. Tiers as a rate table (Team / Department / All-hands: size, format, price) with the seat
swatch in the first column; each full price range appears once, here, with the two quote terms beside
it covering training and hosted hackathons. "What each session includes" uses content height, including at 80em and wider (R12). Hackathons as a
second part with a B opener: the judging-sheet figure, `field-mainstage-1000`, the hackathon offer
columns. Photo pair (`field-workshop-880` and `field-training-880`, each with its own B3 caption; the
optional live-session detail credit is plain text, 9.3). Letter.

### 13.11 About `/about/` (Week 5)

Hero `front` variant: `portrait-1137` 4:5 cols 1–5 (bleeds left), H1 "I came to engineering
through sales." and the legacy background paragraph cols 7–12, the sign-off. Then the poster numeral
"67" with the Domo practice paragraph (legacy). Then the **career ledger**: one ruled row per
`career` entry: era (mono), title (Newsreader 24px), body (Franklin 15px), a ≤ 360px thumbnail with its
caption. Then keynote and podcast as two stories, skills as plain mono lists, the credits, the letter.
Include the Logisteed field thumbnail in the career ledger with its neutral B3 caption “Logisteed · Tokyo”.
Keep it separate from any named project or employer (F-8/F-9). Use dated roles pending F-7.
Home carries the short background, the 67 and “Read my background”. This page carries the full
story. Use this heading and poster pairing on those two pages only (R15).

### 13.12 Book `/book/` (Week 5)

Composition `letter` from the top: salutation "To whoever owns the problem,", H1 (COPY-V2 E8), the
sign-off. The mailto form (8.21): name, email, company, topic (select prefilled only for an exact service or partner slug in `bookingTopics`), "What
are you trying to build?", "What has blocked it so far?"; primary "Email this to Will" builds a
`mailto:quotes@willwest.dev` with the fields. With `site.bookingUrl === null` this is the primary action.
Ignore unrecognized topics. The form never submits over the network (`form-action 'none'`).
Encode the subject and body fields with `encodeURIComponent`, normalize body line endings to CRLF
(%0D%0A), keep user input out of headers and keep the final URL under about 1,800 characters.
A plain mailto works without JS. Put the E8 written-quote deadline once beside the email action. Use Will's name and headshot for the sign-off. Beside it (cols 9–12), in "What
happens next", show two notes in order: price fixed before work starts, then the Day-1 refundable
checkpoint on builds. Follow them with the Phoenix time and reply note (R2: the quote deadline is not
repeated in the sidebar). When `site.bookingUrl` is set, the primary
becomes "Pick a time" to the calendar and the form becomes the secondary route.

### 13.13 404 `/404.html` (Week 5)

The lost map plate (12.4) cols 1–8, H1 "This page isn't on the map." and one line cols 9–12, then the
four place links as a ruled list (the HTML twins of the map labels). No letter.
Generate `/404.html` with a B4 description and `noindex: true`. Keep it out of the sitemap.
Use root-absolute same-site URLs for assets and links. Test the served document at a nested
missing path such as `/a/b/c/`, with the complete static plate as the fallback (R18).

### 13.14 Styleguide `/styleguide/` (internal, noindex; WS1)

Sections: colour tokens with swatches and the 4.2 ratios (read live from `contrast.mjs`); type
specimens for every 5.4 style at 390/820/1440 sizes; the six openers A–F and S rendered; every
component in 8 with `.is-hover`/`.is-focus` states; the seven icons and the live node; the static
figures (scope wide and narrow, seats, bricks, lost map, one service figure); the AI-tell checklist
(section 3) with a "do" and a "don't" thumbnail for V3, V5, V6, V8, V17 and V22.

---

## 14. Phone and tablet specifics

### 14.1 Phones (below 48em; check 320, 360, 390, 430)

- Single column. Gutter 20px. Masthead 64px with the wordmark and "Menu"; no folio strip.
- Bottom bar on (8.10). It yields while any `data-bottom-bar-yield` element is on screen (the hero
  button, every in-page primary, the letter button), steps aside while typing, hides while the menu
  is open. Never two "Set up a call" buttons visible at once.
- Hero order (home): dateline (short), H1 (3 lines, balanced), deck, full-width primary button,
  "See prices", sign-off, portrait 3:2 full-bleed, proof line, scope (narrow) with the legend, caption.
  The primary button's top edge is within the first 560px at 390×844 (about 486px in the sketch).
- Service hero order: breadcrumb (two lines), H1, deck, spec block (four rows, label left in mono,
  value right), primary, "See prices", then the figure. The price is above 844px.
- Photos run full-bleed (`margin-inline: calc(-1 * var(--gutter))`), captions stay inside the gutter.
  A second photo in a pair sits at 78% width, right-aligned.
- Tables become stacked rows; the printout becomes stacked rows below 40em (Dataflow + ID on one line,
  the fixes under it).
- Ledger rows stack: figure, label, source. The ruler turns vertical.
- The contents index puts price and time on one line under the description.
- Nameplates stack. Credits run in two columns.
- Every interactive target ≥ 44×44 (scope legend links 48px tall; FAQ summaries 56px; footer links
  40px with 4px gaps counted by QA as the row height).
- Sticky sidebar headings are off below 64em.

### 14.2 Tablet (48em to 64em; check 768, 820, and 1024 portrait at 64em+)

- 12-column grid, gutter about 41px at 820, folio strip on, hamburger menu, no bottom bar.
- Home hero: H1 full width (two lines at 820), offer cols 1–7 beside the 4:5 portrait cols 8–12
  bleeding right, proof full width, the scope full width in its **wide** layout (container ≥ 42.5rem, 680px at the default root, so a
  768px tablet's 691px plate qualifies). Each label carries the service number, name and entry lead time.
- Sidebar compositions keep two columns from 48em only where the right column is ≥ 420px; otherwise
  they stack (services index, rate card stack below 56em).
- Newspaper: lead story full width, side story and row 2 two-up.
- Triptych keeps three columns from 48em.

### 14.3 1024 to 1279 (laptops, 1024×768, 1180×820, 1280×800)

- Full nav from 64em. Compositions are desktop **except the home hero**, which keeps the tablet
  arrangement until 80em so the scope plate stays ≥ 42.5rem (680px) and in its wide layout (at 1024 the desktop
  arrangement would give the plate 600px and force the narrow drawing).
- 1024×768 is the viewport two prototypes failed (overflow, scaled-up SVG text): check it by eye at
  every gate.

### 14.4 Desktop (80em and up; 1280, 1440, 1920)

- Content max 1312px; at 1920 the page centres with wide outer margins (no full-bleed stretch except
  the night band ground, photos that bleed by design and the footer ground).
- The hero H1 is `min(var(--text-hero), 6.75vw)` so "I build AI where your" fits cols 1–8 at 1280.

---

## 15. What stays from the current build

Unchanged, and not to be touched by the restyle:

- The generator (`tools/site/build.mjs`) and its contract: page module fields, `ctx`, `html()` /
  `raw()` / `nobreak()`, stubs, all-or-nothing writes, tag lints, sitemap, `check_search.py`,
  `tools/build.sh` order (fx → site → page_policy → check_search). Only the `FONTS` fallback constant
  in `build.mjs` changes.
- Strict CSP: no `style=""`, no inline scripts or handlers, no third-party anything; CSSOM writes are
  fine. Forms are mailto. Fonts self-hosted.
- The facts policy (REDESIGN section 2) and every data rule: prices only from `pricing.mjs`,
  `guaranteesFor()`, `fromPrice()`, the internal `status` flag never rendered, Third Strand never
  linked or called shipped, no partner logos, URLs or claims.
- URLs, anchors, the nav items and their order, `bookHref()` and the `?topic=` rule.
- Shell state classes and behaviour in `client/nav.js`: `html.js`, `.nav-jump`, `html.is-menu-open`,
  `html.is-typing`, `html.is-cta-visible` with `data-bottom-bar-yield`, `.site-header.is-stuck`, focus
  nudging, the 64em nav breakpoint.
- Tabs and range behaviour contracts (`client/tabs.js`, `client/range.js`).
- The fx lifecycle: `boot.js`, `[data-fx-scope]`, `.fx-host[data-fx]`, `html.fx` / `html.no-fx` /
  `.is-static` / `.is-live`, `client/fxguard.js`, retries, bfcache restarts, one scene moving at a
  time, pause off-screen.
- The quality bar (REDESIGN section 9): the 11 viewports, 320–1920 without horizontal scroll, 44px
  targets, WCAG 2.2 AA, no console errors, and the LCP rule from 12.0. The home heading, deck or eager cover photograph can be LCP, as can the websites service capture. A scene is never the LCP element. Budgets are ≤ 60 KB gzip CSS+JS per page (excluding
  three), ≤ 180 KB gzip for three.js and all scenes, the QA harness in both engines and under reduced
  motion and broken WebGL.
- `/styleguide/` stays internal and noindex.

---

## 16. Migration plan

Five builders work in parallel on disjoint files. A lead (the integrator) owns `REDESIGN.md`,
`tools/qa/*` and the gate. Nobody edits a file owned by another workstream; a needed change is
requested through the contract owner.

### 16.1 Workstreams and file ownership

For Week 5, the pricing, about, home, book and scenes assignments in the Week 5
`PHASE0.md` handoff supersede the original workstreams below. Book owns the R19-only
change to `tools/qa/run.mjs`. Shared route and data interfaces are ready before these builders start.

| Workstream | Owns (create, edit, delete) | Delivers |
| --- | --- | --- |
| **WS1 System** (tokens, base, type, components, styleguide) | `tools/site/styles/00-tokens.css`, `10-base.css`, `30-components.css`, `40-utilities.css`; `tools/site/src/components/ui.mjs`; `tools/site/src/pages/styleguide.mjs`; `tools/site/src/lib/html.mjs`; `tools/site/client/tabs.js`, `client/range.js`; `tools/site/scripts/contrast.mjs`; **new** `tools/site/scripts/tells.mjs`; `assets/fonts/*` (add the four files and `LICENSES.md`, delete Inter and Space Grotesk at the gate); `tools/site/build.mjs` (only the `FONTS` constant) | Sections 4, 5, 6, 8.1–8.3, 8.5, 8.7, 8.11, 8.15–8.21, 10, 13.14; the tells lint (section 3 **[lint]** items: colour literals outside tokens, shadows, gradients, radius > 2px, uppercase/letter-spaced labels, banned fonts, `ops-meter`, `eyebrow`, `data-reveal`, `infinite`, COPY-V2 A5 words, em dashes, `!`) |
| **WS2 Shell** (header, nav, folio, menu, footer, bottom bar, layout) | `tools/site/src/layout.mjs`; `tools/site/src/components/shell.mjs`; `tools/site/styles/20-layout.css`, `70-stubs.css`; `tools/site/src/pages/stubs.mjs`; `tools/site/client/nav.js`, `client/main.js`, `client/fxguard.js`; **delete** `client/home-reveal.js`; **new** `client/folio.js`; `tools/site/src/data/site.mjs` | 8.9, 8.10, favicon and `THEME_COLOR` (`#F4F4F1`), `<meta name="color-scheme" content="light">`, `FONT_PRELOADS`, CTA label helper (16.2 C6), the removal of `.ops-meter` and `opsMeter`; Week 5: `/book/`, `/404.html` page modules |
| **WS3 Home + shared sections** | `tools/site/src/pages/home.mjs`; `tools/site/styles/50-home.css`; `tools/site/src/components/sections.mjs`; `tools/site/styles/55-sections.css`; `tools/site/src/data/proof.mjs`, `work.mjs`, `partners.mjs` | 13.1, 8.4, 8.6, 8.8, 8.12–8.14, 8.22; copy C1–C10 and B3 into the data; Week 4: `/work/`, the case study; Week 5: `/partners/` + 3, `/about/` |
| **WS4 Services** (hub, template, consulting, figures, offer data) | `tools/site/src/pages/services.mjs`; `tools/site/src/components/service-page.mjs`; `tools/site/styles/51-services.css`; `tools/site/src/data/services.mjs`, `pricing.mjs`, `training.mjs`, `index.mjs`, `validate.mjs`; **new** `tools/site/src/figs/service-figs.mjs` | 13.2, 13.3, 13.4; copy D and E into the data; `leadDays`, `no`, `figure` fields; Week 4: `/replace/`, `/training/`; Week 5: `/pricing/` |
| **WS5 Scenes** (three.js restyle and the figure geometry) | `tools/fx/src/boot.js`, `controlroom.js`, `lib.js`, `lost.js`; **new** `tools/fx/src/bricks.js`, `room.js`; `tools/fx/test/*.html`; `tools/fx/build.mjs` (budget line only, if needed); `tools/site/styles/60-fx.css`; **new** `tools/site/src/figs/scope.mjs`, `seats.mjs`, `bricks.mjs`, `lostmap.mjs` | Section 12; static SVG renderers and HTML for the scope, seats, bricks and lost map; the 7 `:has()` hot-state rules |
| **Lead** | `tools/site/REDESIGN.md`; `tools/qa/*`; the gate reports | Phase 0 sign-off, integration, REDESIGN sections 4 (font line), 5, 7, 8 rewritten to point here, screenshots for Will |

`tools/site/build-locked.mjs`, `src/lib/tags.mjs` and `.github/*` are not touched.

### 16.2 Contracts between workstreams

- **C1 Tokens (WS1 → all).** Section 4.1 lands verbatim in Phase 0, deprecated aliases included.
  Nobody writes a colour, font, radius or shadow literal outside `00-tokens.css` (the lint enforces it;
  SVG figure files read tokens through CSS classes, never hex).
- **C2 `ui.mjs` (WS1 → WS2, WS3, WS4).** Phase 0 publishes these signatures (stubs allowed):
  `button({ label, href, variant: 'primary'|'outline'|'night', size: 'sm'|'md'|'lg', block, icon:
  'arrow'|'arrow-out'|null, attrs })`; `linkArrow({ label, href, external, quiet, attrs })`;
  `sectionHead({ type: 'running'|'titled'|'credits', label, note, title, lede, level, id })`;
  `meta(text)`; `icon(name)` with the seven names in section 10; `stat({ value, unit, label, source,
  href })`; `faq(items, opts)`; `priceTable(rows, { caption, markBuilds })`; `logoStrip(logos, {
  industries, note })` (credits); `tabs()`, `chip()`, `field()`, `selectField()`, `textareaField()`,
  `rangeField()`, `radioCards()` keep their current signatures. `serviceCard()` and `sectionHeader()`
  are removed at the gate.
- **C3 `sections.mjs` (WS3 → WS4).** Phase 0 publishes: `fromPrice`, `workCard`, `partnerCard`,
  `ctaBand({ …, salutation })`, `proofBand`, `priceCards`, `photoBand`, `relatedServices` (names and
  arguments unchanged, output per 8.22) plus new `serviceIndex(ctx, { variant: 'home'|'sheet'|
  'compact', slugs })`, `printout(rows, { prompt })`, `signoff(ctx, { line })`.
- **C4 Figures (WS5 → WS3, WS4).** `scopeFigure(ctx)` returns the complete `<figure class="scope">`
  of 12.1; `seatsFigure(ctx, { tiers: true })`; `bricksFigure({ surface: 'night'|'paper' })`;
  `lostmapFigure(ctx, opts)` (alias of `lostMap`), `lostPlaces(ctx)`. Pure geometry exports for the scenes: `scopeLayout(kind, services)`,
  `seatLayout()`, `brickLayout(kind, count)`, `lostLayout()`. WS5 ships `scope.mjs` in Phase 0 (start
  from `reference/v2/scope-geometry.mjs`) so WS3 can lay out the hero on day one.
- **C5 Data (WS4 → WS3, WS5; WS3 → WS4).** WS4 adds in Phase 0: `pricing[].leadDays: [min, max]`
  (values in 12.1; `null` for monthly and quote rows), `services[].no` ('01'…'07'),
  `services[].figure` (13.4). `services[].color` stays until WS3 and WS5 have removed every use, then
  WS4 deletes it and its validation at the gate. Copy fields change per COPY-V2 in Phase 1. WS3 owns
  `proof.mjs` (captions, `printout` rows and `prompt`, `data-knock` flags on two logos) and
  `work.mjs`.
- **C6 Shell (WS2 → all).** `site.mjs` exports `callLabel(noun = 'a call')` returning
  "Set up a call" / "Book a call" (and "Set up a 20-minute call", "Set up a workflow call"…) from
  `site.bookingUrl`; every CTA label in every workstream goes through it. `layout()` keeps its
  signature; `page.opsMeter` is ignored from Phase 1 and removed at the gate. The folio and the
  bottom-bar yield need nothing from pages beyond `data-bottom-bar-yield` on in-page primaries.

### 16.3 Order

1. **Phase 0 (half a day, sequential).** WS1: fonts into `/assets/fonts/`, the token file, `ui.mjs`
   signature stubs. WS4: data shape (`leadDays`, `no`, `figure`). WS5: `src/figs/scope.mjs`. WS3:
   `sections.mjs` stubs. WS2: `callLabel()`. The lead builds once and confirms the site still renders
   (old components on new tokens look rough; that is expected).
2. **Phase 1 (parallel).** Each workstream builds to this spec and runs its own gate (3.3) on the
   pages it touches. WS5 works in `tools/fx/test/` pages against the C4 markup until WS3 wires the
   home hero.
3. **Phase 2 (integration gate, lead).** Merge order WS1 → WS2 → WS5 → WS3 → WS4. Then: delete the
   deprecated aliases and `services[].color`; delete Inter, Space Grotesk and the old font licence;
   delete `home-reveal.js` and every `data-reveal`; remove `serviceCard()`, `sectionHeader()`,
   `.ops-meter`, `opsMeter`; run `tells.mjs`, `contrast.mjs`, the full QA (both engines, reduced
   motion, fallback), the 1024×768 eye check, page-length budgets and payload budgets; update REDESIGN
   sections 4, 5, 7 and 8 to point here; take 1440/820/390 screenshots of home, the hub, two service
   pages and `/consulting/` for Will.
4. **Week 4:** WS3 `/work/` and the case study; WS4 `/replace/` and `/training/` (with WS5's bricks
   and room scenes). **Week 5:** WS4 `/pricing/`; WS3 `/partners/` + 3 and `/about/`; WS2 `/book/`
   and `/404.html` (with WS5's lost scene). Same gate each week.

### 16.4 Binding rulings

#### Week 3 integration gate

Week 4 rulings below supersede the earlier entries wherever the same decision changed.

| Ruling | Where |
| --- | --- |
| Scope node meta on one line from a 60rem (960px) container (not 900) | 12.1 |
| Wide scope from a 42.5rem (680px) container (not 700), so 768px tablets get it (14.2) | 12.1, 14.2 |
| Scope SVG text counter-scaled per container, renders 11px (numbers 12px) | 12.1 |
| `.form-error` on `--bg-1`: ink text, red 2px left rule | 8.21 |
| Night form underline `--on-night-3`, 2px `--on-night-1` on focus | 13.7 |
| Home cover 48–80em: proof line in cols 1–7 beside the portrait | 13.1 row 1 |
| Home services sidebar from 56em: head cols 1–5, index cols 6–12 | 13.1 row 3 |
| Home ledger shows 3 rows; the side story has no large readout (7.5 rule 6) | 13.1 rows 4, 5 |
| Home newspaper from 80em; 64–80em lead photo beside its text, side story two-up | 13.1 row 5 |
| Grid tokens are opaque paper tones; the contrast worst case is the four-stroke 80px crossing (verifier) | 4.1, 4.2 |
| Service masthead call link is the outline while a page action shows; toggle label alone at 12em or less (verifier) | 8.10 |
| Offer kickers name the real relationship ("After launch", "For larger builds"…) (verifier) | 8.8 |
| LCP is the H1, deck or eager hero photo, never the canvas (verifier) | 12.0, 13.1, 15, REDESIGN 9 |
| Interim destinations while `/pricing/` and `/replace/` are stubs; one-tool bricks caption (verifier) | 12.2, 13.1 rows 1, 6, 9 |
| Hub terms order and `#all` price jump; no FAQ frequency note; 64–80em sidebar 5/7 split (verifier) | 13.2, 13.3 |
| Website callouts A "Menu link", D "String lights"; workflow "If approved"; consulting phase track (verifier) | 13.4 |

#### Week 4 Phase 0

| Ruling | Applies to |
| --- | --- |
| R1. Combine services and prices. Retain `#services`, `#prices`, the seven service numbers and their `data-node` keys. Put the three scoped guarantees once under the introduction. Home must measure ≤9,500px at 1440 and ≤15,000px at 390. | Work builder, 13.1, C3/C9 |
| R2. Place the written fixed quote within 24 hours, the applicable Day-1 checkpoint and the contact route once each in page content where the buyer needs them. On phones the seven services precede service terms. Deduplicate terms across hero, cost and letter. Keep the standard shell navigation. | Four Week 4 routes now. Work owns home. Services fixer covers the hub and service pages at review. |
| R3. The home LCP is the heading, deck or eagerly loaded cover photograph. The websites service image is also eligible. A scene is never the LCP element. | 12.0, 13.1, 15, REDESIGN 9 |
| R4. Use the workshop and “Claude Code, taught live” photos, captioned separately, on home and the training pages. Logisteed goes to the Week 5 biography with its neutral caption. Keep F-8/F-9 open. | 9.3, 13.1, 13.10, C7 |
| R5. Say “0 errors applying fixes”, or “zero errors applying the changes” in the case study. Preserve the stage prompt, spelling, row text and tally verbatim. | Audit mentions, B4/C5/E8, case study |
| R6. Link work, replacement and training routes directly. “Run your numbers” goes to `/replace/`. Site-wide “See prices” uses the home `#prices` rate card until Week 5. Service cost and hub offer jumps still work. | 13.1, 13.5–7, 13.10, B1/C6 |
| R7. Each figure explains one buyer decision at reading size. Its caption identifies the measure. Use visitor-entered spend for the calculator and limit the quoted replacement offer to one app for one tool. No savings or guaranteed reduction claim. | 12, 13.7, C6/E4 |
| R8. Keep the C5 credits and the episode tape with its five-minute ticks and endpoints. | 13.1 row 5, C5 |

For the WS5 questions, use the 12.2 first frame, HTML labels during motion and the held owned-block
end frame. Keep the one-tool caption visible throughout. Retain the 12.0 DPR cap, the 12.1 scope
dash pattern, accessible legend and 42.5rem/60rem (680/960px at a 16px root) thresholds. The Week 5 lost-map page uses
12.4 and 13.13. The styleguide figures remain static.

#### Week 4 review and fix

| Ruling | Where |
| --- | --- |
| Bricks held frame: the 2.4px owned block holds its original position; the arrow and six straightened, labelled outlines stay in muted ink; on phones the ownership note sits above the one-app caption | 12.2 |
| Scope thresholds are 42.5rem (wide) and 60rem (one-line meta), 680/960px at a 16px root | 12.1, 14.2 |
| `/replace/` opener has no drawing; the worksheet owns the bricks; invalid edits clear the estimate and label "Last valid entry." | 12.2, 13.7 |
| `.price--lg` ranges stay on one line where they fit and wrap at the en dash otherwise | 8.8 |
| `/training/` seat buttons show name and capacity; full ranges in the rate table once; `domo-stc-720` linked as a detail of the live-session photo | 9.3, 12.3, 13.10 |
| Work ledger: numeric readout only on the three non-lead rows without their own result; `workNote` on index and case header; filtered count "N of 6 entries" as a polite status | 13.5 |
| Case filter figure captioned as illustrative SQL; HTML log titled "Transcript of the on-stage fix log" beside the legacy capture | 13.6 |
| Booking: one written-quote deadline with the email action; "What happens next" has two notes | 13.12 |
| `/services/ai-training/` proof band shows the workshop and live-session pair once each; `domo-stc-720` is linked from the live-session caption as "Detail from the Domo session" (the `/training/` treatment), never shown as a third photo (residual fix) | 9.3, 13.3 row 5 |
| Site-wide guarantee notes (home rate card, hub, `/book/`) carry the shared Day-1 body, the refund condition only; each build's day-one deliverable appears only on its own service page through `guaranteesFor(slug)`, the websites wording still pending (F-3) (residual fix) | 13.1 row 3, 13.2, 13.12, B2 |

#### Week 5 Phase 0

These rulings supersede conflicting earlier entries. The Week 5 PHASE0.md lists the
disjoint builder assignments and the concrete data and scene interfaces.

| Ruling | Where |
| --- | --- |
| R9. Home prices appear only in Services and prices. Scope labels show number, name and entry time. Seat rows show name and capacity. Pricing owns all rates, each service page gives its own rates once, and the hub shows one entry price per service. | 12.1, 12.3, 13.1, 13.9, C1/C3/C6/C7 |
| R10. Home states 200+, 100+, 12, 100s and 67 once each. The record omits figures already given. One Domo/consulting attribution covers a group. Never stack it on consecutive rows or sections. | 13.1, C1–C5 |
| R11. At ≥80em the work lead has its photo and caption in columns 1–7 and top-aligned text and links in 9–12. Keep the smaller layout. | 13.5 |
| R12. No page links to a bare image. The detail caption may be plain text or omitted. The training session-includes section follows its content height from 80em. | 9.3, 13.10, E5 |
| R13. Replace the backed-up legacy pricing page at the same URL, and route all “See prices” and interim home price links there. Keep the home rate card. Render eight headed panels with offers and all rate rows, stacked without JS. Scope the numbered guarantees to the pricing hero. Start the legacy MVP estimator with a service picker, price it from pricing.mjs, exclude savings, and say “Fixed in writing within 24 hours” once at the result. Build the quote mailto in JS and keep the plain mailto fallback. | 13.9, B1/C3/C9/E8 |
| R14. Replace all six remaining stubs. The seven new indexable directory pages have B4 descriptions and sitemap entries. Empty the registry, retire the stub CSS and pass the release search gate. R18 governs 404. | 13.8–13.13, B4, REDESIGN 9 |
| R15. Logisteed is a neutral career-ledger thumbnail (F-8/F-9). Use dated career wording pending F-7. Home has the short version and “Read my background”. About has the full 67 and sales background. Keep this pairing on these two pages. | 9.3, 13.1, 13.11, C4/E8 |
| R16. Typographic partner nameplates, the one allowed sentence, “Quoted on request” and the B1 call. Only service pages that actually mention the partner appear under “Where it comes up”. No partner URLs, logos or further claims. | 13.8, C8/E8, REDESIGN 1 |
| R17. Email is the primary booking route while bookingUrl is null. Accept only service/partner slug topics. Encode the mailto fields with CRLF body lines, a fixed recipient, single-line subject and a URL under about 1,800 characters. Keep a plain mailto and the one quote deadline by the action. The form has no network submission. | 13.12, B1/E8 |
| R18. Generate /404.html with a description, noindex and no sitemap entry. Use root-absolute site URLs at any request depth. Four HTML list links duplicate the map destinations. Keep the static plate with reduced motion or no WebGL. | 12.4, 13.13, B4/E8 |
| R19. Bound page teardown and context.close() after audit timeout so a hung WebKit context releases its worker. Keep the checks, viewport matrix and report format identical. | REDESIGN 9, book builder |

---

## 17. Delta from the reference prototype

The reference (`reference/`) is the Field Notes prototype as judged. Build v2, not the reference,
wherever they differ:

| Reference | v2 (binding) |
| --- | --- |
| Cream paper `#F3EEE3`, warm ink `#1A1814`, vermilion `#B8361A` | `#F4F4F1`, `#14161A`, `#CC2E1A` (section 4) |
| Hero H1 "The busywork can run itself *now*." with an italic word | "I build AI where your data already lives." No italic. |
| Graph as "Fig. 2" inside Services, decorative routes, coordinates, scale bar, "the red line is the one running now" | The scope in the hero, geometry from lead times, no coordinates or scale bar, no claim of live work (12.1) |
| Proof line in 13px grey mono | Franklin 17px with serif numerals and the Domo attribution |
| No headshot or guarantees near the hero CTA | The sign-off (8.6) |
| "Book a 20-minute call" | "Set up a 20-minute call" while `bookingUrl` is null |
| Numbered sections (01 Services, 02 The record…) | Section labels unnumbered; numbers belong to services |
| Every section opens with the same running head | Six opener types plus S, rhythm rules (7.3–7.5) |
| 6-up stat grid "The record so far." | Poster numeral + sourced ledger + ruler |
| Fix log screenshot, tilted | HTML printout, straight (8.13); screenshot only on the case study |
| Partners in three equal columns | Nameplate rows |
| Hanging-quote italic pull-quote heading; wide soft Claude Code photo | Roman h2; sharp photo pair; tier prices beside the seats |
| Reading meter under the masthead; colophon in the footer | Folio strip with Phoenix time; no colophon |
| Service hero: graph plate with the spec under it; drop cap; step tracker; template headings | Spec block before the CTA, a figure per service, numbered instruction list, headings per COPY-V2 |
| Price table heads in mixed styles; cramped "Start here" kicker | One `th` style; 8px under the kicker |
| Arrows typed as `→` (missing from the font subsets) | `icon('arrow')` SVG |
| Logos in an ungrouped 9×2 grid | Credits grouped by industry |

---

## 18. Open questions for Will (none block the build; each has a default)

1. **Proposed prices.** Websites, agents, SaaS, training, hackathons and consulting rows are still
   `proposed`. Default: render them as published (facts policy) and confirm before launch.
2. **Hero line.** "I build AI where your data already lives." Default: use it.
3. **Portrait caption** names Domopalooza 2026 and the keynote build (F-6). Default: use it.
4. **Booking.** Is there a calendar link? Default: "Set up a call" labels and the mailto `/book/`.
5. **Websites Day-1 checkpoint wording** (F-3). Default: the proposed websites wording, marked pending.
6. **Who staffs 200-person days and hackathons** (F-5). Default: "I run the event".
7. **Current employment** for `/about/` (F-7). Default: no statement either way.
8. **The on-stage prompt in the printout** ("how many of these can you fix for me right now my job
   deends on it", verbatim from `evidence-532`, F-21). Default: include it; it is the best fun detail on
   the site.
9. **Original files** for the phone-shot photos. Default: size caps in 9.2.
10. **Light only.** No dark mode. Default: accepted.
11. **Logos below the fold at 1440** (the trade for the scope in the hero). Default: accepted.
12. **Bundles in the hero graph** (dashed lines from `pricing.mjs` bundles, also proposed). Default:
    draw them; drop them if Will drops the bundles.
