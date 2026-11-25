# willwest.dev

Services site for Will West, served at https://willwest.dev via GitHub Pages. It is a static site:
the generated HTML is committed. Today Pages serves the repository as is (`.nojekyll`), so every
committed file is public; see [Deploy](#deploy) for the switch to publishing the site files only.

The redesign contract (pages, data shapes, class names, facts policy, quality bar) is
[`tools/site/REDESIGN.md`](tools/site/REDESIGN.md). Read it before changing anything under `tools/site`.

## Build

```sh
tools/build.sh            # everything, from any directory
tools/build.sh --no-fx    # skip the three.js build and reuse assets/fx as it is
tools/build.sh --strict   # also fail when a page links to a page that does not exist yet
```

Requirements: Node 26 and Python 3. The first run installs `tools/fx` dependencies with `npm ci`.
The esbuild in that folder also bundles the site's client JavaScript.

`tools/build.sh` runs four steps and stops at the first failure:

1. **Scenes.** `cd tools/fx && npm run build` builds the three.js scenes into `assets/fx` and writes
   `assets/fx/manifest.json` (`{"boot": "boot.<hash>.js"}`).
2. **Site.** `node tools/site/build.mjs` renders every page module, bundles CSS and JS into
   `assets/site/site.<hash>.css|js` (stale bundles are deleted) and writes `sitemap.xml`.
3. **Content Security Policy.** `python3 .github/scripts/page_policy.py` inserts the CSP into every page.
4. **Search check.** `python3 .github/scripts/check_search.py` checks the result (see below).

### Where things live

| Path | What |
| --- | --- |
| `tools/site/src/pages/*.mjs` | One module per page (or an array of pages). Files starting with `_` are skipped. |
| `tools/site/src/data/*.mjs` | All content and prices. Pages import from `src/data/index.mjs`. |
| `tools/site/src/layout.mjs`, `src/components/` | Page shell (head, header, mobile menu, bottom bar, footer) and shared components. |
| `tools/site/src/lib/html.mjs` | The `html` template tag, `raw()` and `attrs()`. Every interpolated value is escaped unless wrapped in `raw()`. |
| `tools/site/styles/*.css` | Concatenated in filename order, comments stripped and whitespace collapsed. |
| `tools/site/client/main.js` | Client entry. One import per feature module. Each module only runs if its markup is on the page. |
| `tools/fx/` | three.js scene sources. |
| `tools/site/src/pages/stubs.mjs` | Noindex placeholders for routes not built yet (see Build stubs). |
| `tools/qa/` | Playwright checks (installed Google Chrome and WebKit): `node tools/qa/run.mjs`. Output goes to `tools/qa/out/`. |

### Adding a page

```js
// tools/site/src/pages/example.mjs
import { html } from '../lib/html.mjs';

export default {
  path: '/example/',                 // or '/404.html'
  title: 'Example',                  // " — Will West" is appended unless the title already names Will West
  description: 'One or two sentences for search results.',
  scenes: [],                        // e.g. ['controlroom']: adds the fx boot script
  noindex: false,                    // true keeps the page out of sitemap.xml (also list it in check_search.py UNLISTED)
  render(ctx) {                      // returns the <main> content
    return html`<section class="section"><div class="container"><h1 class="h1">Example</h1></div></section>`;
  },
};
```

`ctx` has `site`, `data` (every export of `src/data/index.mjs`), `bookHref(topic)` (honours
`site.bookingUrl`), `pages`, `exists(path)`, `url(path)` and `assets`. The generator renders every page
before it writes anything. It refuses to write if a page has a `style=""` attribute, an inline
event handler, an inline `<script>`, an embed, a third-party resource (in any quoting: tags are
read with a real tokenizer), duplicate ids, or an indexable page without exactly one `<h1>`. It
warns, and fails under `--strict`, about links to pages that do not exist yet. Before writing it
checks every target (no symlinks, nothing in the way, writable); files are renamed into place, and
old bundles and removed pages are deleted only after every write has succeeded, so a failed build
never leaves a page pointing at a deleted stylesheet.

### Build stubs

Every route the header, footer and hero link to exists from the first sprint. Routes that a later
sprint builds are served by noindex placeholders from `tools/site/src/pages/stubs.mjs`: each one shows
the page's headline and a real next step, carries `<meta name="build-status" content="stub">`, and stays
out of the sitemap. To build a real page, add its page module; it replaces the stub with the same path
automatically. `check_search.py --release` (and `--live`) fails while any stub remains, and the build
lists the remaining stubs on every run.

Generated pages carry `<meta name="generator" content="willwest.dev/tools/site">`. When a page module is
deleted, its page is removed on the next build. Hand-written legacy pages (no marker) are left as they
are, stay in the sitemap, and have their `/assets/fx/boot.*.js` reference updated to the current boot
file. The generator never writes to `third-strand/`, `assets/`, `tools/`, `.github/`, `CNAME`,
`robots.txt` or the Google verification file.

## Content Security Policy

`page_policy.py` places a CSP `<meta>` straight after the single `<meta charset="utf-8">` on every
published page (each `index.html` outside dot-directories, `node_modules` and `tools/`, plus `404.html`):

```
default-src 'none'; script-src 'self' [+ inline hashes]; style-src 'self' [+ inline hashes];
img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'
```

Pages without a script file keep `script-src 'none'`. In practice: no `style="..."` attributes, no
inline event handlers, no third-party scripts, fonts, CDNs, iframes or embeds. Setting styles from
JavaScript through the CSSOM (`el.style.transform = …`) is fine. Run the script after every build;
`tools/build.sh` already does.

## Search checks

Run `python3 .github/scripts/check_search.py` before publishing. Once GitHub Pages has deployed the
change, run `python3 .github/scripts/check_search.py --live` to check the production HTTPS responses
(the `Production search check` workflow does this after every Pages deployment). Both commands compare
the sitemap with the site's HTML pages and check canonicals, crawler rules, metadata, the content
security policy, internal links and their `#fragment` targets, and every referenced asset: images, stylesheets, scripts and the
chunks they import, preloaded fonts, and the fonts and images a stylesheet loads. Pages in `UNLISTED`
(`/styleguide/`) and build stubs must be `noindex`. They stay out of the sitemap and need no link from
home. `--release` also fails while any build stub remains, and `--root <dir>` checks another tree (the
Pages artifact) instead of the checkout; the `Site release gate and deploy`
workflow runs it on every push and pull request to `main`, before anything deploys.
A failed check exits with a nonzero status.

## Deploy

`.github/workflows/site.yml` has two jobs:

1. **gate** (every push and pull request to `main`): `check_search.py --release --root _site` on the
   exact tree that would be published, so a page needing a file the archive leaves out fails here.
2. **deploy** (pushes to `main`, after the gate): publishes a `git archive` of the commit as the Pages
   artifact. `git archive` drops everything marked `export-ignore` in `.gitattributes` (`tools/`,
   `.github/`, `README.md`), so generator sources, build notes and QA fixtures stay off
   https://willwest.dev.

The deploy job is off until the repository is switched over, which only an admin can do (do it with
the launch, not before, so the old site keeps deploying from the branch meanwhile):

- Settings → Pages → Build and deployment → Source: **GitHub Actions** (the custom domain stays).
- Settings → Secrets and variables → Actions → Variables: `PAGES_DEPLOY` = `actions`.
- Settings → Branches (or Rules): require the **gate** check on `main`.

Until then GitHub Pages serves the branch as committed, `tools/` included.

## Visual and layout QA

`node tools/qa/run.mjs` loads every published page (build stubs and noindex pages included) in Chrome
and WebKit at the 11 viewports from REDESIGN.md §9 and checks layout, tap targets, focus, the mobile
menu, accessibility (axe), CSP, links, budgets and the three.js fallbacks. See
[`tools/qa/README.md`](tools/qa/README.md). Run it at every review gate, together with
`node tools/qa/selftest.mjs --webkit`, which proves each check still fires.

## Three.js scenes

Scenes are built from `tools/fx/src` into `assets/fx`. A page opts in with `scenes: [...]` and a
`<div class="fx-host" data-fx="<scene>" aria-hidden="true">` host. The generator then adds
`assets/fx/boot.<hash>.js` (named in `assets/fx/manifest.json`). The boot loader pulls in three.js and
the scene modules on demand. It skips them without WebGL2, with Save-Data on, or when no WebGL2
context can be created, and the page shows its static HTML design instead, at its natural size. A
scene that fails later, or loses its GPU context for good, hands back the same way (`html.no-fx`,
`.is-static` on its scope); a lost context is first retried once the tab is visible again. If the
boot file itself fails to load, the site bundle releases the space at `load`. If the manifest is
missing, the site still builds without the scene script and prints a warning.

## Rollback

Tag `pre-redesign-2026-11-25` is what was live before the redesign. Tag `legacy-source` is that plus
the unpublished pricing estimator.
