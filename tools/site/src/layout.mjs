// The document around every page (no page loads a three.js scene: the fx boot is never written):
// <head> per REDESIGN.md §4, then skip link, header (folio strip
// + masthead), mobile menu, <main>, footer and bottom bar. build.mjs calls
// layout(page, body, ctx, { generator }). page.opsMeter is ignored (the Ops Health meter is gone,
// ART-DIRECTION.md 8.9); pages drop the flag and build.mjs drops it from its contract at the gate.
//
// The CSP <meta> is not written here: .github/scripts/page_policy.py inserts it straight after
// the single <meta charset="utf-8">, which is why that tag must stay first and unique.

import { html, attrs } from './lib/html.mjs';
import { skipLink, header, mobileMenu, footer, bottomBar } from './components/shell.mjs';

// Clean design (Dec 2026): preload the Newsreader roman, the Franklin and the Newsreader italic
// (every headline carries one italic accent word, so the italic is above the fold on every page).
export const FONT_PRELOADS = [
  '/assets/fonts/newsreader-opsz48-latin-wght.woff2',
  '/assets/fonts/libre-franklin-latin-wght.woff2',
  '/assets/fonts/newsreader-opsz48-latin-italic-400.woff2',
];
// The evergreen header ground (--ground): the browser chrome matches the masthead on every page.
export const THEME_COLOR = '#13221D';

// Favicon: an italic brass "W" on a rounded evergreen square. An SVG data URL, so no extra
// request (img-src allows data:). Literal colours are allowed here only (tells.mjs V1 exempts
// <link rel="icon">); they are the --ground and --brass tokens.
const FAVICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='16' fill='#13221D'/><text x='32' y='44' text-anchor='middle' font-family='Georgia' font-style='italic' font-size='34' fill='#D7B47A'>W</text></svg>";
export const FAVICON = `data:image/svg+xml,${FAVICON_SVG.replace(/[<>#"']/g, encodeURIComponent)}`;

export function layout(page, body, ctx, { generator } = {}) {
  const canonical = page.path.endsWith('/') ? ctx.origin + page.path : null;
  const description = page.description ? String(page.description).trim() : '';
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
