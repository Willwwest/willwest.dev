# Field Notes — art direction spec for willwest.dev

Prototype: `index.html` (home), `service.html` (Agentic workflow optimization), `styles.css`
(the whole system, 49 KB raw / 10.0 KB gzip), `script.js` (2.3 KB / 1.0 KB gzip), `fonts/`, `img/`,
`favicon.svg`. Screens in `shots/` at 1440, 820 and 390 wide. No inline styles, no inline scripts,
no third-party requests. Overflow checked at 320, 360, 390, 430, 768, 820, 1440: none.

---

## 1. The idea

willwest.dev becomes the printed field journal of an operator who builds AI inside other people's
companies. The ground is warm paper and deep ink, the display type is a confident book serif, and
the evidence (Will on the Domopalooza mainstage, the fix log shown to the room, the Logisteed team
in Tokyo) is set large, with honest figure captions, like a magazine feature. The Control Room
graph is still there, but it is drawn as fine ink linework on graph paper. A single vermilion
"live" line shows the handoff an agent is running right now. Vermilion is the only colour on the
site. It marks what is live and the next thing to do, as an editor's red pencil would. Sections
open with a running head and a hairline rule instead of an eyebrow, and the card grids become a
contents list, ledgers, rate cards and newspaper columns. The copy goes back to Will's own
first-person voice from the legacy site: specific, a little dry, written by the person who does
the work.

## 2. Why it does not read as AI-generated (against the diagnosis)

| Diagnosed tell | What Field Notes does instead |
| --- | --- |
| Deep navy, neon accents, glows, radial smudges, glassy cards with glowing top edges | Light warm paper `#F3EEE3`, ink `#1A1814`. No gradients, glows, shadows, blur or translucency anywhere. One dark band (Replace SaaS) on purpose, flat. |
| Seven-colour rainbow coding | One signal colour. Services are told apart by number (01–07) and name, never by colour. Red is used only for what is live and for the primary action. |
| Every section = eyebrow + headline + grey lede + grid of identical rounded cards | Every section uses a different composition (see 6.3): contents list beside a figure plate, a figures ledger with a ruler, newspaper columns with vertical rules, a dark ledger, a photo spread, a rate card, a centred letter. Openers are running heads on a 1px ink rule, set in mono in sentence case, with no dot and no tracking. |
| Circle-arrow buttons, check-mark lists, pill chips, "From $X" footers on every card | Square-cornered (2px) buttons with a mono arrow; text links underlined in red pencil; numbered lists with mono numerals or en-dash bullets; no pills; prices right-aligned in serif tabular figures inside an index or a table. |
| Space Grotesk + Inter | Newsreader (display, instanced at optical size 48) + Libre Franklin (UI/body, the newspaper grotesque) + IBM Plex Mono (annotations). |
| Abstract glowing constellation hero | The graph is an engineering drawing on graph paper: 1px ink lines, open circles, a dashed "planned" route, a scale bar ("one week"), Phoenix coordinates, one red live edge. It reads as a diagram somebody drew, and it no longer occupies the hero. |
| Will is invisible; photos small, in cards, below the fold | Will is in the first screen at every width (desktop: 4:5 portrait bleeding off the right edge; phone: 4:3 crop directly under the headline). Photos are big, unframed, captioned "Fig. N" in mono with honest, specific text. |
| Slogan fragments with periods, "X, not Y", triplets, rhetorical questions, pun headlines | Headlines are plain sentences in Will's voice ("What I build, and what it costs.", "Work you can check for yourself."). The final call to action reuses the legacy line verbatim: "If this is the shape of the problem you have, I'd like to hear about it." |
| Generic marketing voice replaced the legacy first person | First person singular throughout ("I build", "I run the room", "I read every message myself"), with legacy sentences reused where they are better than anything new. |

A detail an executive notices without being able to name it: things that would be invented in a
template are true here. The seat chart shows the actual training tiers (red 25, black to 75, rings
to 200). The ruler shows the real build timeline (5–10 min, an afternoon, 1–4 weeks). The tape under
the podcast is 39 minutes long. The colophon names the typefaces.

## 3. Colour

Light mode is the point: `color-scheme: light`. There is no automatic dark theme. The one dark band
is a design decision, not a mode.

| Token | Hex | Role |
| --- | --- | --- |
| `--paper` | `#F3EEE3` | Page ground |
| `--paper-2` | `#E9E2D3` | Footer and inset bands |
| `--plate` | `#F8F4EC` | Figure plates (graph paper), text on red buttons, secondary bar button |
| `--ink` | `#1A1814` | Headings, rules, logos, focus ring |
| `--ink-2` | `#3D3832` | Body text |
| `--ink-3` | `#655D52` | Meta, captions, running-head notes, mono labels |
| `--signal` | `#B8361A` | Vermilion: the live node/edge/pulses, primary button fill, link underline, guarantee numerals, live label, end mark |
| `--signal-deep` | `#9E2C12` | Primary button hover |
| `--night` | `#1C1A17` | The one dark band (Replace SaaS) |
| `--on-night` | `#F3EEE3` | Headings and strong text on night |
| `--on-night-2` | `#D2CABB` | Body on night |
| `--night-3` | `#ABA294` | Meta and captions on night |
| `--signal-night` | `#FF7F5E` | Vermilion on night: button fill, owned-block outline, ledger arrows |
| `#FF9C82` | (literal) | Night button hover |
| `--rule` | `#1A1814` | 1px section rules, table heads |
| `--rule-soft` | `rgba(26,24,20,.17)` | Row dividers, vertical column rules (decorative) |
| `--field` | `#6F6759` | Form control boundary (UI, needs 3:1) |
| graph-paper lines | `rgba(26,24,20,.085)` major 80px, `.04` minor 16px | Plate background only |

Contrast of every text/background pair used (WCAG 2.2; body needs 4.5, large text and UI 3.0):

| Pair | Ratio | Use |
| --- | --- | --- |
| ink on paper | 15.32 | headings, strong |
| ink on paper-2 | 13.75 | footer headings and links |
| ink on plate | 16.16 | graph labels, bar secondary |
| ink-2 on paper | 10.03 | body |
| ink-2 on paper-2 | 9.00 | footer tagline |
| ink-2 on plate | 10.58 | — |
| ink-3 on paper | 5.60 | captions, meta, mono |
| ink-3 on paper-2 | 5.02 | footer column heads, base line |
| ink-3 on plate | 5.91 | graph notes, label numbers |
| signal on paper | 5.07 | live label, hover link text, guarantee numerals, "Start here" |
| signal on paper-2 | 4.55 | (allowed, tightest pair; avoid small red text on paper-2) |
| signal on plate | 5.35 | live node label in the plate |
| plate on signal | 5.35 | primary button text |
| plate on signal-deep | 6.78 | primary button hover |
| on-night on night | 15.01 | night headings, ledger row heads |
| on-night-2 on night | 10.67 | night body |
| night-3 on night | 6.88 | night captions, table heads |
| signal-night on night | 6.99 | ledger arrows, owned-block outline |
| night on signal-night | 6.99 | night button text |
| night on #FF9C82 | 8.54 | night button hover |
| field on paper / paper-2 | 4.83 / 4.33 | input underline (UI ≥ 3:1) |

Logos are logotypes (exempt), but they are normalised to ink for consistency: `filter: grayscale(1)
brightness(.6) contrast(1.35); mix-blend-mode: multiply; opacity: .86`. CTI Foods and Fort Wayne Metals
are white marks: `.lg--knock { filter: brightness(0); opacity: .8 }`. Check any new logo's mean
luminance; anything above ~200 needs `--knock`.

Colour rules:
- Red appears at most three times per screen (normally: the primary button, one live mark, link
  underlines). Red is never used for headings, paragraphs or section numbers, and never as decoration.
- Focus is ink, not red, so red keeps its meaning.
- No gradients, shadows, glows, blur or transparency on surfaces. The only alpha is in hairlines
  and the graph paper.

## 4. Typography

| Family | Role | File | Size | Source | Licence |
| --- | --- | --- | --- | --- | --- |
| Newsreader (Production Type) | Display, decks, figures, prices, pull quotes | `fonts/newsreader-display-roman.woff2` (variable wght 300–600, **opsz pinned at 48**) | 53.5 KB | npm `@fontsource-variable/newsreader@5.3.0`, file `newsreader-latin-opsz-normal.woff2`, instanced with fontTools `varLib.instancer` (`opsz=48, wght=300:600`) | SIL OFL 1.1 |
| Newsreader Italic | One-word emphasis, pull-quote headline, salutation, signature, podcast title | `fonts/newsreader-display-italic.woff2` (static 400, opsz 48) | 24.6 KB | same package, `newsreader-latin-opsz-italic.woff2`, instanced `opsz=48, wght=400` | SIL OFL 1.1 |
| Libre Franklin | UI, nav, buttons, body, lists | `fonts/libre-franklin.woff2` (variable 100–900, roman only) | 29.3 KB | npm `@fontsource-variable/libre-franklin@5.3.0`, `libre-franklin-latin-wght-normal.woff2` | SIL OFL 1.1 |
| IBM Plex Mono | Running heads, captions, timestamps, units, numbers in lists | `fonts/plex-mono-400.woff2` | 14.7 KB | npm `@fontsource/ibm-plex-mono@5.3.0`, `ibm-plex-mono-latin-400-normal.woff2` | SIL OFL 1.1 |

Total 122 KB. Preload the Newsreader roman and the Franklin files. All `font-display: swap`. The full
opsz-variable Newsreader is 132 KB per style, which is why the opsz axis is pinned. To regenerate:

```
npm pack @fontsource-variable/newsreader   # in a temp folder; untar
python3 -m venv v && v/bin/pip install fonttools brotli
v/bin/python -c "from fontTools.ttLib import TTFont; from fontTools.varLib import instancer as I
t=I.instantiateVariableFont(TTFont('newsreader-latin-opsz-normal.woff2'),{'opsz':48,'wght':(300,600)}); t.flavor='woff2'; t.save('newsreader-display-roman.woff2')
t=I.instantiateVariableFont(TTFont('newsreader-latin-opsz-italic.woff2'),{'opsz':48,'wght':400}); t.flavor='woff2'; t.save('newsreader-display-italic.woff2')"
```

Never set the opsz-48 serif below 19 px. Body copy is Franklin, not the serif. Franklin has no
`tnum`, so figures that must align (prices, stats) are set in Newsreader with
`font-variant-numeric: tabular-nums`, or in Plex Mono.

Scale (fluid `clamp()`, values at 390 / 820 / 1440 px):

| Token / class | Family, weight | Size 390 / 820 / 1440 | Line height | Tracking |
| --- | --- | --- | --- | --- |
| `--fs-hero` `.cover__h` | Newsreader 400 (+ italic word) | 48 / 74 / 112 (max 112) | .97 | −0.03em |
| `.svc-hero__h` (service H1) | Newsreader 400 | 42 / 63 / 94 | .98 | −0.03em |
| `--fs-h2` `.h2` | Newsreader 400 | 36 / 48 / 66 | 1.02 | −0.022em, max 15ch, `text-wrap: balance` |
| `.train__h` (pull-quote heading) | Newsreader italic 400 | 38 / 52 / 74 | 1.02 | −0.02em |
| `.letter__h` | Newsreader 400 | 36 / 49 / 70 | 1.04 | −0.024em |
| `.figs__v` (stats) | Newsreader 300 | 52 / 68 / 95 | .9 | −0.035em |
| `.story__h` | Newsreader 400 | 28 / 35 / 44 | 1.06 | −0.02em |
| `.h3`, `.story__h--sm`, step titles | Newsreader 400 | 24–28 / 28 / 30–40 | 1.1 | −0.012em |
| `.idx__name` (service index) | Newsreader 400 | 23 | 1.15 | −0.01em |
| prices (`.idx__price`, `.rates__p`, `.spec__price`) | Newsreader 500, tabular | 18–22 | 1.2 | 0 |
| `--fs-deck` `.deck`, ledes, `.rec__p` | Newsreader 400 | 20 / 22 / 26 | 1.38–1.42 | 0, max 32–36ch, `text-wrap: pretty` |
| Body | Franklin 400 | 17 | 1.6 | 0, max 54ch |
| Small body (lists, index lines, notes) | Franklin 400 | 15 | 1.5 | 0 |
| Nav, buttons, text links | Franklin 500 | 15–17 | 1–1.2 | +0.005em on buttons |
| Mono meta (running heads, captions, kicker, labels) | Plex Mono 400 | 13 (12 for units and times, 11 inside drawings) | 1.4–1.6 | 0. **Never uppercase, never tracked.** |

Below 64em the nav collapses; type sizes are fluid, not stepped, so there are no per-breakpoint
font-size overrides except `.node` (14 → 15 px at 40em) and the logo heights.

## 5. Grid, spacing, rhythm

- 12 columns from 48em (768 px), single column below. Max content 1320 px. Gutter
  `clamp(20px, 5vw, 64px)`, column gap `clamp(16px, 2.2vw, 32px)`.
- Section top padding `--sec-y: clamp(72px, 9vw, 136px)`. The letter gets 1.1×, the night band
  has its own (`clamp(48px, 6vw, 88px)` above, `clamp(64px, 8vw, 120px)` below).
- **Running head** opens every section: `border-top: 1px solid ink`, 12 px down, mono 13 px,
  "NN  Name" on the left, a factual note on the right (it carries the required
  "Built at Domo and through independent consulting." wherever Domo work appears). 36–72 px below
  it, the content starts.
- **Rhythm rule: no two neighbouring sections share a composition.** The palette of compositions:
  1. *Sidebar*: heading block in columns 1–4, content in 5–12 (record, partners, prices, FAQ).
  2. *Plate + index*: heading and figure plate in 1–7, contents list in 8–12 (services).
  3. *Newspaper*: lead story in 1–8, side story in 9–12 behind a vertical hairline, second row of
     two stories (work).
  4. *Dark band*: full-bleed night, text 1–5, drawing 7–12, full-width ledger (Replace SaaS).
  5. *Spread*: pull-quote heading in 1–8 with a small figure in 9–12, wide photo in 1–8 and tall
     photo in 9–12, text columns under them (training).
  6. *Triptych*: heading over three columns split by vertical hairlines (service "Who").
  7. *Letter*: one centred 880 px column opened by a double rule (closing CTA).
  8. *Band*: one full-width photo with a caption (service pages after the hero).
- Where a right column spans two rows, give the grid `grid-template-rows: auto auto 1fr` so the
  left heading and its figure stay together (`.sys, .proof, .cost, .prices`; `.cover` on tablet
  and desktop).
- Spacing steps used: 4, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72 px. Asymmetry
  is intentional: wide outer margins, the hero photo hangs into the right margin, and the
  pull-quote mark hangs into the left margin.

## 6. Components

**Primary button `.btn`**: `--signal` fill, `--plate` text, Franklin 500 16 px, 52 px tall (44 px
`--sm` in the masthead, 60 px `--lg` in the letter), padding 0 24 px, radius 2 px, mono "→" that
moves 3 px on hover, hover fill `--signal-deep`. On night: `.btn--night` (`--signal-night` fill,
night text). One per block. No outline/ghost buttons except the phone bar's "Pricing".

**Text link `.tlink`**: Franklin 500 16 px ink, underline 1.5 px `--signal`, offset 6 px, mono "→"
after (internal) or "↗" (external), 44 px tall hit area. `--quiet` variant: underline `--rule-soft`
until hover. Inline body links: ink with a red underline.

**Contents list `.idx`** (replaces the service card grid): ruled rows (ink rule on top, soft
dividers), mono number, serif name 23 px, one Franklin line, and on the right "from $X" in serif
tabular figures with the timeline in mono under it. Hover/focus: the name gets a red underline,
the number turns red, and the matching graph node lights up (`data-node` → `[data-plate][data-hot]`).
On phones the price and time sit inline under the line.

**Figure plate `.plate`**: the only framed object. 1px `rgba(ink,.22)` border, `--plate` ground with
graph paper, caption under it ("Fig. N", mono).

**Figures ledger `.figs`**: 3×2 on tablet and desktop, 2×3 on phones, vertical and horizontal
soft hairlines, numeral first, then a sentence label. Units such as "wks" are set in serif italic
at 0.36em.

**Ruler `.ruler`**: a 1px ink baseline with 2.5 % ticks and three marks at log-ish positions (17/27/56
fr); stacks vertically on phones.

**Story `.story`**: mono meta → serif headline → Franklin paragraph → links. A lead story carries
a 3:2 photo; a document image (the fix log) is the "clipping": 1px ink border, rotated −1.2°. Use
**at most one** tilted object per page.

**Ledger table `.ledger`** (night) and **rate card `.rates`** (paper): real `<table>`s, mono column
heads in sentence case, 1px rule under the head, soft row rules, serif row heads, prices
right-aligned and never wrapping. Below 48em each row becomes a stacked block (name + price on
one line, then description, then time).

**Price display**: always a range with an en dash and no spaces (`$5,000–$12,000`), `/mo` in mono
12 px; "from $X" (lowercase "from") only in the contents list; Newsreader 500, tabular. Guarantees
sit next to the prices as numbered margin notes (red mono numerals 1–3, bold Franklin title, one
sentence), and the rows they apply to carry a red superscript `1`. The Day-1 checkpoint is
labelled "on every build" on site-wide blocks.

**Offers `.offer`** (service price): two columns split by a soft vertical rule, red mono "Start here"
on the entry offer, price in serif up to 44 px with `nowrap`, en-dash bullet list.

**Steps `.steps`**: an ink timeline. Horizontal from 48em (rule on top, 11 px nodes on the rule),
vertical on phones (rule on the left). The step that produces something live gets the red node.

**FAQ `.faq`**: native `<details>`; serif question 22–28 px; mono "+"/"−" on the right ("−" in red when
open); soft rules.

**Chips/filters (work page, to build)**: no pills. A row of mono text buttons separated by
" / ", each at least 44 × 44 px, `aria-pressed`. Active = ink text with a 1.5 px red underline;
counts as mono superscripts. Hide empty categories (no "SaaS" chip until real work exists).

**Tabs (pricing page)**: serif 20 px labels over a 1px ink baseline; active tab has a 2 px ink
underline; same keyboard contract as today.

**Forms (book page, estimator)**: labels in mono 13 px `--ink-3` above the field; inputs are Franklin
18 px on a transparent ground with only a bottom border of 1.5 px `--field` (2 px ink on focus) plus
the standard focus ring; radio "cards" become ruled option rows with an ink ring marker (selected =
red fill); selects are underlined with a mono "▾"; range = the ruler track with a 16 px red thumb in a
44 px hit area; errors in `--signal` with a mono "Fix:" prefix. Form action stays mailto.

**Masthead `.mast`**: sticky, solid paper (never translucent), 1px ink rule under it. Left: "Will West"
in Newsreader 500 24 px, plus "Applied AI · Phoenix" in mono after a soft vertical rule from
80em. Nav in Franklin 500 15 px with a red underline that grows on hover and stays for
`aria-current`. The red "Book a call" button sits on the right. Height 76 px from 64em, 64 px
below. The **reading meter** (it replaces the Ops Health meter) is a 2 px red line on the
masthead's bottom edge, scaled with scroll through CSSOM `transform`, and has no readout. The fake
"Ops Health 42%" metric is dropped because it is invented data.

**Mobile menu**: below 64em a "Menu" mono label plus a two-hairline icon (44 px). It opens a full
paper "Contents" page: big serif links (34 px) with mono numbers on ruled rows, the Book button and
the email. Esc closes it, focus moves into it, and the page is inert while it is open (keep the
existing nav.js contract).

**Footer `.foot`** (colophon): `--paper-2` ground, 1px ink rule on top; brand plus the legacy tagline;
Services, Company and Start columns with mono heads on soft rules; a base line with ©, social links
and the colophon ("Set in Newsreader, Libre Franklin and IBM Plex Mono."). Every footer link is
40 px tall or more.

**Phone bottom bar `.bar`** (< 48em): paper ground, 1px ink rule, `env(safe-area-inset-bottom)`.
Grid 1.5 fr / 1 fr: red "Book a call" and an outlined "Pricing" (service pages: "See pricing" →
`#cost`), both 48 px. The footer, not the body, carries the bottom padding, so no paper band shows
under it. It keeps the existing yield, typing and menu rules.

**Letter `.letter`** (closing CTA): a double ink rule, a serif italic salutation ("To whoever owns the
problem,"), a serif headline, one deck sentence ending in a red square end mark (kept on the last
word with `nowrap`), the button, "or write to quotes@willwest.dev", and a signature (56 px round
headshot, italic name, mono "Phoenix, Arizona · Usually replies same day").

**Focus**: `:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px }`; on night the
outline is `--on-night`. Never removed and never red.

## 7. Photography

Natural colour, no duotone, no rounded corners, no shadows, no frames (screen captures get a 1px soft
border; the fix log gets the ink-bordered clipping). Every photo has a mono "Fig. N" caption that
says where and what, using legacy facts only.

| Where | File | Crop |
| --- | --- | --- |
| Home hero | `portrait-1137` (+ `portrait-640.avif`) | Desktop: 4:5, columns 9–12, bleeds into the right gutter, `object-position: 46% 0`. Tablet: 4:5 beside the deck. Phone: 4:3 full-bleed directly under the H1, `50% 16%` (Will's face is in the first screen). Eager, `fetchpriority="high"`. LCP stays the H1 text on desktop. |
| Home work lead | `podium-1400` | 3:2, columns 1–8, caption names Josh James. |
| Home work side | `evidence-532` | Clipping, −1.2°, max 532 px (never upscale). |
| Home work | `third-strand-1024` | Screen capture, 1px soft border; links to /services/websites/ only. |
| Home training spread | `domo-stc-1200` (wide, 3:2, `70% 40%`) + `field-logisteed-880` (4:5) | Wide in columns 1–8, tall in 9–12. |
| Agentic service | `podium-1400` band, 21:9 at ≥ 48em and 16:9 on phones | Full content width. |
| FDE service | `field-transit-880` (inset 4:5, "Building from the back seat between customer meetings in Tokyo") + `field-workshop-880` | Portrait sources never go into a 21:9 band. |
| Websites service | `third-strand-1024` inset | — |
| Training service | `domo-stc-1200`, `field-logisteed-880`, `field-workshop-880` | — |
| Hackathons service | `field-mainstage-1000` inset 4:3, caption "The Domopalooza mainstage hall, filling before a session." | Do not caption it as a hackathon. |
| Consulting | `keynote-1000` inset 16:9 (columns 1–7) | — |
| About | `portrait-1137`, `headshot-384`, career photos (`milwaukee`, `turo-*`) with the legacy "I came to engineering through sales." | — |

Bands use only sources 1400 px wide or more. Ask Will for originals of the phone shots
(`field-training`, `domo-stc`), since they are soft on 2× screens.

## 8. Iconography

There is no icon set. The typographic glyphs are: "→" (internal), "↗" (external), "+"/"−" (FAQ),
mono numerals, en-dash bullets and "/" separators. The one mark is the **live node**: a filled
vermilion disc inside a dashed vermilion ring, used for the live graph node, the favicon
(`favicon.svg`) and nothing else. The menu icon is two 1.5px ink hairlines. Check marks, emoji and
icon fonts are banned.

## 9. Motion

- Default: still. The page is a printed journal, so nothing floats in, nothing fades up on scroll,
  and there are no reveal-on-scroll classes. This also removes the blank-page screenshot failure
  of Week 2.
- Hover: link underlines grow, arrows move 3 px, and colours change over .15–.2 s. That is all.
- The graph's live edge animates as a dash flowing along the path for four 1.2 s passes (≈5 s),
  then holds, which meets WCAG 2.2.2. Disabled under `prefers-reduced-motion`.
- The reading meter follows scroll (user-driven).
- Scenes: see section 10. Each one draws itself once, then holds. It moves again only in response to
  the visitor.

## 10. three.js scenes, restyled

The prototype's SVGs are the static designs the scenes fall back to, and the first frame of each
scene must match them exactly, so going live is invisible. All scenes use an **orthographic camera**
(a drawing, not a 3D space), a transparent canvas over the CSS graph paper, `antialias: true`, pixel
ratio ≤ 1.5 (≤ 1.25 on phones), no fog, no bloom, no lights (`MeshBasicMaterial` /
`LineBasicMaterial` / `LineDashedMaterial` only), and they pause off-screen. The budget falls well
under 180 KB because no post-processing, loaders or physics are needed.

**`controlroom` (home, section 01 plate; DOM moves from `.hero` to `#services`)**
- Mapping: `.sys[data-fx-scope]` > `.plate__paper` (the panel) > `.fx-host[data-fx="controlroom"]`
  plus `nav.nodes` > `a.node[data-node]` (rename the `hero-*` classes or alias them). Keep the CLS
  reservation: the plate has a fixed `aspect-ratio` (640/500 wide, 360/460 tall below 40em), so
  nothing shifts.
- Geometry: the seven nodes at the prototype's coordinates (two layouts). Edges are cubic curves
  sampled to 48 points.
- Materials: edges `LineBasicMaterial` ink `#1A1814`, opacity .58 (1 device pixel). Planned edges use
  `LineDashedMaterial` (dash 2, gap 5, opacity .42). The live edge is a 1.7 px ribbon mesh in
  `#B8361A`. Nodes are `RingGeometry` 5→6.3 px ink over a `#F8F4EC` disc, the hub a 9 px ring with
  a 2.5 px ink core, and the live node a solid red disc with a dashed red ring (r 15).
- Motion: (1) **Inking**: each edge draws on from 0 to 100 % of its length (`setDrawRange`), staggered
  60 ms in service order, 1.2 s total. Edges start as wobbly pencil versions (control points offset
  ±10 px) and straighten as they ink ("tangled links straighten"). (2) **Live run**: three red
  pulses (r 3.5 px) travel the live edge, 1.2 s per pass, then everything holds, about 5 s in all.
  (3) **On demand**: hover or focus on a node label or a contents row makes the hub→that-node edge
  the live one (it turns red, two pulses run, the label goes red and underlined), then holds. No
  idle loop, no rotation, no parallax.
- Labels: the real HTML links, projected each frame through `el.style.transform`. Franklin 500
  14–15 px ink on a `--plate` chip (no border), mono number in `--ink-3`, a 44 px hit area via
  `::after`. The live label is red.
- Annotations stay HTML/SVG: "handoff → agent" (red mono 11 px), the "one week" scale bar and the
  coordinates "33.45° N 112.07° W".

**`bricks` (home Replace SaaS band and /replace/)**
- On night: six outline-only rectangles (`EdgesGeometry` + `LineBasicMaterial` `#F3EEE3`, 1 px) with
  HTML mono labels (CRM, Tasks, Forms, Dashboards, Help desk, Booking), each rotated ±2–4° like a
  messy pile. One "Your app" block with a 1.8 px `#FF7F5E` outline and a serif label.
- Motion: on `saas:update` the pile straightens and slides into the owned block (900 ms ease-in-out,
  bricks un-rotate as they merge), the same gesture as the hero's straightening. No idle motion.
  Phones use the tall layout (pile above, arrow down, block below), as in the prototype.

**`room` (home training spread slot `.seats`, and /training/)**
- 200 ink particles (4 px discs) start as a loose crowd and file into a 20×10 seat grid row by row
  (1.6 s). The tiers then colour: the first 25 red, the next 50 solid ink, and the rest stay as
  1 px ink rings. On /training/, three tier buttons ("25", "75", "200") recolour the seats.
- Reduced motion, Save-Data or no WebGL2: the prototype's SVG pattern (identical end state).

**`lost` (404)**
- A field map on graph paper: a dashed ink route that wanders off the plate's edge, a red
  "you are here" live mark just outside the map, and four HTML links (Home, Services, Pricing,
  Book a call) as map labels. The route redraws once (1.2 s) toward the hovered label. Copy:
  "This page isn't on the map."

## 11. Copy voice

Rules:
1. First person singular. Will builds, so it's "I build", "I run the room", "I read every
   message myself". Use "we" only when a partner or the client's team is literally included.
2. Headlines are complete sentences a person would say, up to about 9 words, ending in a full
   stop. No fragments chained with full stops ("Ideas in. Prototypes out." is banned).
3. No "X, not Y". No rhetorical questions as headings (FAQ questions excepted). No puns. No
   triplets unless the list really has three items.
4. Prefer legacy sentences. They are specific and credible. Numbers come from the data modules
   only, and every claim must survive the facts policy.
5. Body: at most two sentences per block, about 15 words each. Captions say where and what.
6. Dry humour lives in the details (the salutation, the scale bar, the colophon, "Fair questions."),
   never in the headline of a price or a promise.

Home headlines (as built):
- Kicker (dateline): "Phoenix, Arizona — applied AI and forward deployed engineering"
- Hero: **"The busywork can run itself *now*."** Deck: "I build AI inside your company, where the
  data already lives, and hand it to the team that will run it. First conversation to production
  in four weeks." CTAs: "Book a 20-minute call", "See what it costs".
- Credits: "Built for teams at" plus "Built at Domo and through independent consulting."
- 01 Services: "What I build, and what it costs."
- 02 The record: "The record so far."
- 03 From the field: "Work you can check for yourself."
- 04 Replace SaaS: "Most software you rent, you could own."
- 05 Training and hackathons: "The job is finished when the team doesn't need you." (legacy)
- 06 Partner bench: "When a job needs more than me."
- 07 Prices: "Published prices."
- Letter: "If this is the shape of the problem you have, I'd like to hear about it." (legacy)

Service headlines (H1, then a one-line deck):
| Service | H1 | Deck |
| --- | --- | --- |
| Websites | A website that earns its keep. | Written to turn visitors into booked calls, live in 2–3 weeks, then hosted and kept current. |
| Forward deployed engineering | I build where your data already lives. | Inside your systems and through your security review. A prototype in an afternoon, production in one to four weeks. |
| Agentic workflow optimization | Agents for the work nobody documented. | Handoffs, approvals and copy-paste between systems. Agents take the mechanical parts, and your people keep the judgment calls. |
| SaaS replacement | Stop renting software you could own. | I tell you which tools to replace and which to keep, using your numbers. |
| AI training | Training that still works on Monday. | Hands-on sessions on your own tools, for 10 to 200 people at a time. |
| Hackathon hosting | Hackathons work better than documentation. | Mixed teams build working prototypes on real data in one or two days. I run the room. |
| Business consulting | A plan you can price, in two weeks. | Where AI pays back in your business, ranked, with fixed quotes for the first builds. |

Service section headings (template): "Who calls me about this." / "What you walk away with." /
"From [first step] to [outcome]." / "[Service] work, done in public." (or "Work you can check.") /
"What it costs." / "Fair questions." / a letter whose headline names the specific thing to send
(Agentic: "Send me the workflow everyone complains about."; Websites: "Send me the site you're
embarrassed by."; Training: "Tell me which team needs it first.").

## 12. Banned patterns (this direction)

Dark-navy grounds; gradients, glows, shadows, glass, blur; rounded cards; pills; circle-arrow
buttons; check-mark lists; coloured dots before labels; uppercase letter-spaced eyebrows;
more than one accent colour; red headings or paragraphs; icon sets and emoji; scroll-reveal fades;
infinite animations; perspective 3D or rotating scenes; "From $X" card footers; stock "AI" imagery;
centred hero text; identical sections in a row; fragment slogans, "X, not Y", rhetorical-question
headings; non-breaking spaces that bind two long words in display type (it caused a 6 px overflow at
390 in testing); more than one tilted object per page; upscaled photos.

## 13. Phone and tablet

- **Phone (< 48em)**: single column. Hero order: dateline, H1, 4:3 photo full-bleed (Will in the first
  screen at 390×844), deck, button, link, proof line. Graph plate switches to the tall 360×460
  layout and its labels re-position (per-node CSS classes, no inline styles). Contents rows put
  price and time inline. Figures go 2×3. The ruler stacks. Story photos go full-bleed. Tables become
  stacked rows. Bricks use the tall drawing. The training wide photo goes full-bleed and the tall
  photo sits at 78 % width, right-aligned. Partners and steps stack. The bottom bar is on and the
  masthead is 64 px with "Menu". Every interactive target is at least 44 px, including graph
  labels through `::after`.
- **Tablet (48em–64em, e.g. 768/820)**: 12-column grid, hamburger menu, no bottom bar. The hero
  H1 spans the full width, with the deck and actions in columns 1–7 and the 4:5 photo in 8–12
  (rows `auto … 1fr` so the actions sit right under the deck). The contents list goes under the
  plate, at full width. Story rows go two-up. The ledger and rate card become real tables. Notes
  are three-up. Partners and steps are three- or four-up with vertical rules.
- **Desktop (≥ 64em)**: everything as described above. The masthead shows the full nav at 64em and
  the mono subtitle at 80em.

## 14. Known risks

1. **The graph leaves the first screen.** This is a deliberate departure from the Control Room
   contract, because the diagnosis says Will is invisible and the graph is the stock AI visual.
   It is the first section after the logos, carries the prices, and is still the only
   three.js scene on the home page. If Will insists on the graph in the hero, swap the plate into
   columns 9–12 of the cover and move the portrait to the first row of "The record". That
   fallback is weaker.
2. **Phone-quality photos** (`domo-stc`, `field-training`, `field-workshop`) look soft at large sizes
   on 2× screens. Get originals, or keep them at 1:1 or below.
3. **One red for two meanings** (live and act). This holds only while red stays rare. Audit each new
   page for more than three red marks per screen.
4. **The opsz-48 Newsreader instance** is a custom file. Rebuilding it needs fontTools (commands in
   section 4). Using the stock opsz-18 file at display sizes looks clumsy.
5. **"I" voice vs. a bench of partners and 200-person events.** Partner copy must say "through
   [partner]" and must never claim the partner's capacity as Will's own.
6. **Light-only** sites can glare for night readers in dark mode. Accepted: the paper ground is
   warm (L≈94), not white.
7. **Editorial minimalism can drift into a "serif + mono template" look** if mono creeps into
   paragraphs or every section gets the same sidebar. Keep the rhythm rule (section 5) and keep
   mono to meta.
8. Facts to confirm with Will before launch: the proposed price rows (rendered as published), and
   whether the Claude Code photo captions should name Tokyo or Domo (the prototype says "a Domo
   enablement session", which follows the legacy caption).
