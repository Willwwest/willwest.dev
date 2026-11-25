// The document around every page: <head> per REDESIGN.md §4, then skip link, header, mobile
// menu, <main>, footer and bottom bar. build.mjs calls layout(page, body, ctx, { generator }).
//
// The CSP <meta> is not written here: .github/scripts/page_policy.py inserts it straight after
// the single <meta charset="utf-8">, which is why that tag must stay first and unique.

import { html, attrs } from './lib/html.mjs';
import { skipLink, header, mobileMenu, footer, bottomBar } from './components/shell.mjs';

export const FONT_PRELOADS = ['/assets/fonts/space-grotesk-latin-var.woff2', '/assets/fonts/inter-latin-var.woff2'];
export const THEME_COLOR = '#070B16';

// The Control Room mark on navy, as an SVG data URL (img-src allows data:).
const FAVICON_SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#070B16'/><path d='M17 45 32 19l15 26H17Z' fill='none' stroke='#8D96B8' stroke-width='3' stroke-linejoin='round'/><circle cx='32' cy='19' r='7' fill='#2EE6C5'/><circle cx='17' cy='45' r='7' fill='#8B7CFF'/><circle cx='47' cy='45' r='7' fill='#FFB547'/></svg>";
const FAVICON = `data:image/svg+xml,${FAVICON_SVG.replace(/[<>#"]/g, encodeURIComponent)}`;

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
    html`<meta property="og:type" content="website">`,
    html`<meta property="og:site_name" content="${siteName}">`,
    html`<meta property="og:title" content="${page.title}">`,
    description && html`<meta property="og:description" content="${description}">`,
    canonical && html`<meta property="og:url" content="${canonical}">`,
    html`<meta property="og:locale" content="en_US">`,
    html`<meta name="twitter:card" content="summary">`,
    html`<meta name="theme-color" content="${THEME_COLOR}">`,
    html`<meta name="color-scheme" content="dark">`,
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
${skipLink()}
${header(ctx, { withOpsMeter: Boolean(page.opsMeter) })}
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
