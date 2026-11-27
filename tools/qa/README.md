# tools/qa: layout, accessibility and security checks

Loads every page of willwest.dev in real browsers at the 11 viewports from
`tools/site/REDESIGN.md` section 9 and reports anything that breaks the quality bar: sideways
scrolling, clipped or overlapping text, small tap targets, content hidden under the bottom bar,
missing focus rings, CSP violations, console errors, broken links, axe-core WCAG 2.2 AA failures,
layout shift, a canvas as the LCP element and over-budget CSS/JS.

Browsers:

- **Chrome**: the installed Google Chrome (`/Applications/Google Chrome.app`), driven by
  `playwright-core`. Override the path with `QA_CHROME_PATH`.
- **WebKit**: Playwright's WebKit build, the engine inside iPhone and iPad Safari. It runs on the
  phone and tablet viewports. `playwright-core-webkit` (an alias of playwright-core 1.58.2) is
  pinned because it matches the build already cached at `~/Library/Caches/ms-playwright/webkit-2248`.
  If no compatible build is installed, WebKit is skipped and the summary says so.

## Run it

```sh
cd tools/qa && npm install           # once (playwright-core, axe-core; no browser download)

node tools/qa/run.mjs                # full run: every published page (stubs and noindex pages
                                     # included) + /404-probe-path, 11 viewports, Chrome + WebKit,
                                     # plus the scene fallbacks (~5-6 min for ~22 pages)
node tools/qa/run.mjs --pages / --viewports phones --quick     # fast loop while building
node tools/qa/run.mjs --pages /pricing/,/book/ --viewports tablets
node tools/qa/run.mjs --motion reduce                           # prefers-reduced-motion: reduce
node tools/qa/selftest.mjs [--webkit] [--out <dir>]             # proves every check still fires
node tools/qa/serve.mjs              # just the static server on http://127.0.0.1:4173/
node tools/qa/serve.mjs --allow-lan  # on your network, to try a real phone or iPad (site files only)
```

| option | meaning |
| --- | --- |
| `--pages /,/pricing/` | Paths to audit. Default: every published page, found the way `page_policy.py` and the generator find them (each `index.html` outside dot-folders, `node_modules` and `tools/`), so noindex pages and build stubs, which the sitemap leaves out, are audited too; plus `/404-probe-path` (must answer 404 with `/404.html`). |
| `--viewports` | `all` (default), `phones`, `tablets`, `desktop`, `touch`, or ids such as `390x844,1440x900`. |
| `--quick` | 0.5 s settle instead of 2 s, viewport-only screenshots, Chrome only, no width sweep, link, budget or fallback checks. |
| `--motion reduce` | Emulates `prefers-reduced-motion: reduce` (no scene loads; the static SVG figures are the design). |
| `--browsers chrome,webkit` | Default `chrome,webkit` (`chrome` with `--quick`). `--webkit` adds WebKit to a quick run. |
| `--gl auto\|gpu\|swiftshader` | WebGL for Chrome. `auto` (default) uses the Mac's GPU, and SwiftShader on CI or when no hardware renderer is found. `--swiftshader` forces software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader`). It renders the same pixels, needs about 12 times more CPU, and makes LCP times meaningless. |
| `--workers 6` | Chrome pages audited in parallel (default: half the cores, 2 to 6). WebKit uses up to 3. |
| `--skip axe,sweep,links,budget,shots,menu,tab,tap,fallback,webkit` | Turn parts off. |
| `--base-url https://willwest.dev` | Audit a running site instead of starting the local server. |
| `--root <dir>`, `--out <dir>` | Serve another folder and write results elsewhere (used by `selftest.mjs`). |
| `--headed` | Show the browser windows. |

Exit code: `0` when there are no error-level issues (warnings are allowed), `1` when any error
exists, and `2` when the runner could not run at all (Chrome missing, bad option, nothing to
audit). A single page audit that crashes or times out is reported as a `runner` error (exit 1),
so the other pages' findings are still written.

## Output (`tools/qa/out/`, git-ignored)

- `summary.md`: verdict, a table by check, then issues by page with the worst first. Identical
  findings at several viewports or browsers are folded into one line that lists where they occur.
  Then one row of page facts per page (LCP element and time, CLS, whether `html.fx` was set,
  canvases) and the gzip budgets.
- `report.json`: everything. `issues[]` has `{level, check, rule, target, page, viewport, browser,
  message, detail}`. `results[]` holds per-run facts (timings, LCP, CLS, tab stops, tap target
  counts, screenshot paths). `budgets[]` lists file-by-file gzip sizes.
- `shots/<viewport>/<page>.jpg`: full-page JPEG (quality 70, CSS pixels) for Chrome. Chrome cannot
  capture more than 16384px in one go, so a page taller than 12000px is saved in parts:
  `<page>.jpg` (the top 12000px), then `<page>--part2.jpg`, `<page>--part3.jpg` and so on.
  `shots/webkit-<viewport>/` holds the WebKit ones. `<page>--menu.jpg` shows the open mobile menu.
  The page slug is `home` for `/`, otherwise the path with `/` replaced by `-`.

## What each check means

Levels: **error** fails the run. **warn** is worth a look but does not fail the run.

| check | when it fires |
| --- | --- |
| `http` | The page or any asset answers HTTP 400 or above, a request fails, or a request goes to another origin (the contract allows no third-party scripts, fonts or CDNs). The 404 probe must answer exactly 404. |
| `console` / `pageerror` | `console.error` output or an uncaught exception. "Failed to load resource" lines are reported under `http` instead, with their URL. |
| `csp` | A `securitypolicyviolation` event fired: the page tried an inline style or script, a `style=""` attribute, or an off-site resource that the CSP blocks. These events are collected by an init script that runs before any page script. The `<style>` that Playwright's own WebKit screenshotter injects is filtered out. |
| `overflow` | `documentElement.scrollWidth > clientWidth` at that viewport. Each **culprit** is listed: the outermost element whose right edge passes the viewport and that is not inside an `overflow-x` container that is scrolled, hidden or clipped. *warn* `cut-off`: content that pokes partly past the edge of a page that does not scroll because `html` or `body` clips it. |
| `sweep` | The same scroll test while resizing one desktop window through 320 to 1920 px in 40 px steps plus every breakpoint edge (767/768, 1023/1024, 1279/1280, 1439/1440). Failing widths are grouped into ranges. Chrome only. |
| `clipped-text` | Text that an `overflow: hidden/clip` box cuts through, either a line sliced partway or a paragraph whose first lines show and later lines are hidden. Text hidden entirely, such as a collapsed panel or a slide parked off-screen, is treated as deliberate. Ellipsis and line-clamp are *warn* `truncated`. |
| `overlap` | Glyph boxes of two different text blocks, or of icon-only controls, overlap by more than 2 px and 10% of the smaller box. The visible area is used, after every clipping ancestor. `aria-hidden` decoration and fixed layers are ignored. |
| `tap-target` | Touch viewports only. `a`, `button`, `input`, `select`, `textarea`, `summary`, `[role=tab]` or `[role=button]` smaller than 44×44 CSS px. Links inside running text are exempt under the WCAG 2.5.8 inline exception. A visually hidden radio or checkbox is measured by its label. An undersized control still passes if hit-testing a 44 px square around it keeps landing on it, for example through an `::after` hit area. The message says when it is also under the WCAG 24×24 minimum. |
| `fixed-cover` | Scrolled to the very end, a fixed bottom layer such as `.bottom-bar` covers content that can never be scrolled clear (the page needs bottom padding). Scrolled to the very top, a fixed header covers the start of the content. *warn* `scroll-padding`: a sticky or fixed header is taller than `scroll-padding-top`, so `#anchor` jumps land under it. |
| `focus` | Tab through the first 15 stops from the top of the document. WebKit uses Option+Tab, the Safari key for reaching links. Errors: a stop that is invisible or off-screen (for example a link inside a closed off-canvas menu), a stop with no outline or box-shadow change between focused and unfocused (checked on the element, its pseudo-elements and its children, with transitions paused), and a stop hidden completely under a fixed or sticky layer (WCAG 2.4.11). Warnings: focus shown only by a colour change, a stop partly hidden, and a missing `.skip-link` or one that is not the first stop. Scrolled start (`scrolled-start`, fine-pointer screens that show the folio email): scroll 800px, Tab from the document start through the skip link to `.folio__mail`; error if the link or its outline leaves the viewport, or the next stop is not the masthead wordmark. |
| `menu` | Wherever `.nav-toggle` is visible: it starts with `aria-expanded="false"` and its `aria-controls` points at `.mobile-menu`. After a tap, `aria-expanded="true"`, the menu is on screen, focus has moved into it, `.bottom-bar` is hidden, the menu is not cut off, and its items are at least 44×44. Tabbing around never leaves the menu (focus trap). Escape closes it and returns focus to the toggle. Below 1024 px, a page with `.site-header` but no visible toggle is an error. A legacy page without the new shell gets a warning. |
| `images` | `<img>` without an `alt` attribute (`alt=""` is fine for decoration), or a broken image (`naturalWidth` 0). |
| `cls` | Cumulative layout shift above 0.1, using the Core Web Vitals session-window definition. It is measured over load plus one scroll through the page, and the elements that moved are named. Chrome only, because WebKit has no layout-shift API. |
| `lcp` | The Largest Contentful Paint element is in a scene (`.fx-host`, `[data-fx]`, `canvas`). The contract says LCP must be HTML text. *warn*: no LCP entry at all, or LCP over 2.5 s with `--gl gpu`. |
| `scene` | A canvas renders above the contract pixel ratio (1.5, or 1.25 on phones), a canvas is not inside `aria-hidden="true"`, or `.fx-host` lacks `aria-hidden="true"`. |
| `axe` | axe-core 4.14 with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa`, impact moderate or higher. It is injected through the automation protocol, so the CSP neither blocks it nor reports it. |
| `html` | Runs once per page on the raw HTML. Checks for `<!doctype html>`, `lang="en"`, exactly one `<meta charset>`, a viewport meta that does not block zoom, `<title>`, a meta description, `canonical = https://willwest.dev<path>`, Open Graph tags (*warn*), a CSP meta with no `unsafe-*` or wildcard and with `font-src 'self'` when fonts are used, and no `style=""` attributes, inline `on*=` handlers, iframes, embeds or third-party `src`/`href`. Inline `<script>`/`<style>` blocks are counted as *info* (`page_policy.py` hash-pins each one; the contract prefers none). Titles and descriptions must be unique across indexable pages. *warn*: not exactly one `<h1>` or `<main>`, or duplicate ids. |
| `links` | Every same-site `<a href>` on the audited pages, including absolute `https://willwest.dev/...` links, must answer 200 (the server follows GitHub Pages rules), and every `#fragment` must exist on its target page. |
| `budget` | Measured at 1440×900. Site CSS and JS over 60 KB gzip (scenes excluded), or `/assets/fx/*` over 180 KB gzip. |
| `fallback` | Pages with a scene host (`[data-fx]`), at the touch viewports: every way a scene can fail must give back the space CSS reserves for it (REDESIGN.md §8, never a blank hole). Chrome runs six scenarios: no WebGL2 API, no context, three.js or the scene module blocked, the boot file blocked, a lost GPU context (the scene must come back) and a lost context that cannot be recreated. WebKit runs the two phones hit: no context and a lost context. *error* `not-released`: the static design is left in the reserved box (the message gives the empty band in px), `html.fx`/`.no-fx` are wrong, or a canvas still shows; `no-return`: after a lost context the scene neither came back nor released its space; `uncaught`: an exception in a failure path. *warn* `not-live`: the scene never went live, so a lost context could not be tested. Under `--motion reduce` no scene may load at all (the static SVG is the v2 design), so the context-lost scenario instead requires a static page: *error* `motion-scene` if a scene runs or keeps a canvas. |
| `runner` | The audit itself failed or timed out, an explicitly requested page has no file, or the page navigated itself to another URL during the audit. |

### Opting out on purpose

Add `data-qa-ignore="overflow clip overlap tap cover"` to an element or an ancestor to skip those
checks for that subtree, for example a marquee that clips its text on purpose. A bare
`data-qa-ignore` skips all of them. Use it rarely, and say why in a comment next to it.

## Files

- `run.mjs` is the CLI and orchestrator: the task pool, per-page flow and report.
- `serve.mjs` is a zero-dependency static server with GitHub Pages rules. `/dir` redirects to
  `/dir/`, `/page` serves `page.html`, an unknown path serves `/404.html` with status 404, and
  dotfiles are never served. `serve({root, port})` returns `{url, close}`. It listens on
  loopback only: it serves the whole checkout. `--allow-lan` (listening on `0.0.0.0` unless
  `--host` says otherwise) is for testing on a real phone or tablet; then it refuses `tools/`,
  `node_modules` and `README.md` (what the Pages deploy leaves out) and prints a warning.
- `checks/viewports.mjs` defines the 11 viewports (phones at device scale 3, tablets at 2, all
  touch with `isMobile`).
- `checks/browsers.mjs` launches Chrome and WebKit and warms up the GPU.
- `checks/inpage.mjs` holds the code that runs inside the page: the init script for CSP, CLS and
  LCP, plus the layout, tap-target, fixed-layer, focus and menu probes.
- `checks/network.mjs`, `axe.mjs`, `interaction.mjs`, `html.mjs`, `links.mjs`, `sweep.mjs`,
  `fallback.mjs` and `report.mjs` each hold one area of checks.
- `fixtures/broken/` is a page with one planted defect per check, and `fixtures/fxstuck/` a hero
  whose failed scene keeps its reserved space. `selftest.mjs` fails if any check stops catching
  its defect.

## Known limits

- Headless Chrome uses overlay scrollbars, so a `100vw` element that only overflows with the
  classic scrollbars of Windows is not caught.
- A fixed layer with `pointer-events: none` is not hit-testable, so the cover and obscured-focus
  probes cannot see it.
- Tap targets are measured by their border box, plus the hit-test probe when the box is too small.
  A control that an `overflow: hidden` ancestor partly clips is not reduced to its visible part.
- When a phone page overflows sideways, mobile Chrome zooms out to fit, as a real phone does.
  Fix the overflow first, because other findings at that viewport can shift.
- In a full-page screenshot, fixed elements such as the bottom bar are drawn once, where they sit
  in the first viewport. That is how the capture works, not a layout bug. The `fixed-cover`
  check is the real test.
