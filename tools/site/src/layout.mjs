// The document around every page: <head> per REDESIGN.md §4, then skip link, header (folio strip
// + masthead), mobile menu, <main>, footer and bottom bar. build.mjs calls
// layout(page, body, ctx, { generator }). page.opsMeter is ignored (the Ops Health meter is gone,
// ART-DIRECTION.md 8.9); pages drop the flag and build.mjs drops it from its contract at the gate.
//
// The CSP <meta> is not written here: .github/scripts/page_policy.py inserts it straight after
// the single <meta charset="utf-8">, which is why that tag must stay first and unique.

import { html, attrs } from './lib/html.mjs';
import { skipLink, header, mobileMenu, footer, bottomBar } from './components/shell.mjs';

// Art Direction v2 (ART-DIRECTION.md 5.1): preload the Newsreader roman and the Franklin files only.
export const FONT_PRELOADS = ['/assets/fonts/newsreader-opsz48-latin-wght.woff2', '/assets/fonts/libre-franklin-latin-wght.woff2'];
// The paper ground (--bg-0): the browser chrome matches the page (ART-DIRECTION.md 4.1, 8.10).
export const THEME_COLOR = '#F4F4F1';

// The live node as the favicon (ART-DIRECTION.md section 10): a --bg-0 square, a 1.5px ink circle
// r 22 and the red disc r 7 sitting on the circle at 45 degrees (top right). An SVG data URL, so
// no extra request (img-src allows data:). Literal colours are allowed here only (tells.mjs V1
// exempts <link rel="icon">); they are the --bg-0, --ink-1 and --signal tokens.
const FAVICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#F4F4F1'/><circle cx='32' cy='32' r='22' fill='none' stroke='#14161A' stroke-width='1.5'/><circle cx='47.56' cy='16.44' r='7' fill='#CC2E1A'/></svg>";
export const FAVICON = `data:image/svg+xml,${FAVICON_SVG.replace(/[<>#"]/g, encodeURIComponent)}`;

export function layout(page, body, ctx, { generator } = {}) {
  const canonical = page.path.endsWith('/') ? ctx.origin + page.path : null;
  const description = page.description ? String(page.description).trim() : '';
  const fx = page.scenes && page.scenes.length && ctx.assets.fx;
  const siteName = (ctx.site && ctx.site.name) || 'Will West';

  const head = [
    html`<meta charset="utf-8">`,
    html`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`,
    html`<title>${page.title}</title>`,
    description && html`<meta name="description" content="${description}">`,
    page.noindex && html`<meta name="robots" content="noindex">`,
    page.stub && html`<meta name="build-status" content="stub">`,
    canonical && html`<link rel="canonical" href="${canonical}">`,
    html`<meta property="og:type" content="${page.ogType || 'website'}">`,
    html`<meta property="og:site_name" content="${siteName}">`,
    html`<meta property="og:title" content="${page.title}">`,
    description && html`<meta property="og:description" content="${description}">`,
    canonical && html`<meta property="og:url" content="${canonical}">`,
    html`<meta property="og:locale" content="en_US">`,
    html`<meta name="twitter:card" content="summary">`,
    html`<meta name="theme-color" content="${THEME_COLOR}">`,
    html`<meta name="color-scheme" content="light">`,
    generator && html`<meta name="generator" content="${generator}">`,
    html`<link rel="icon" href="${FAVICON}">`,
    ...FONT_PRELOADS.map((href) => html`<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`),
    html`<link rel="stylesheet" href="${ctx.assets.css}">`,
    html`<script type="module" src="${ctx.assets.js}"></script>`,
    fx && html`<script type="module" src="${fx}"></script>`,
  ].filter(Boolean);

  return html`<!doctype html>
<html lang="en">
<head>
${head.map((line) => html`${line}\n`)}</head>
<body ${attrs({ class: page.bodyClass || false })}>
${skipLink(ctx)}
${header(ctx)}
${mobileMenu(ctx)}
<main id="main" tabindex="-1">
${body}
</main>
${footer(ctx)}
${bottomBar(ctx)}
</body>
</html>
`.toString();
}
