// The document around every page (no page loads a three.js scene: the fx boot is never written):
// <head> per REDESIGN.md §4, then skip link, header (folio strip
// + masthead), mobile menu, <main>, footer and bottom bar. build.mjs calls
// layout(page, body, ctx, { generator }). page.opsMeter is ignored (the Ops Health meter is gone,
// ART-DIRECTION.md 8.9); pages drop the flag and build.mjs drops it from its contract at the gate.
//
// The CSP <meta> is not written here: .github/scripts/page_policy.py inserts it straight after
// the single <meta charset="utf-8">, which is why that tag must stay first and unique.

import { html, attrs, raw } from './lib/html.mjs';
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

// Icons: an italic brass Newsreader "W" (an outlined path, so it never falls back to a system
// font) on an evergreen square. favicon.svg for browsers that take SVG, a 32px PNG for the rest,
// and a full-bleed 180px apple-touch-icon (iOS rounds the corners itself). Files: assets/icons/.
export const ICONS = {
  svg: '/assets/icons/favicon.svg',
  png32: '/assets/icons/favicon-32.png',
  apple: '/assets/icons/apple-touch-icon.png',
};

// The link-preview card (1200x630 JPEG, assets/og/): Will at the Domopalooza podium in an arch,
// "Will West" and the site line. A page may pass its own { src, alt } as page.ogImage.
export const OG_IMAGE = {
  src: '/assets/og/willwest.jpg',
  width: 1200,
  height: 630,
  alt: 'Will West presenting at the Domopalooza 2026 keynote, beside the line "Websites, AI workflows and apps."',
};

// JSON-LD (home page only): a Person and the ProfessionalService he runs, from facts already on
// the site (site.mjs: name, role, origin, email, Phoenix, the LinkedIn and GitHub profiles the
// footer links as rel="me"). A data block, so no script-src applies; '<' is escaped so the JSON
// can never close the <script> element.
export function structuredData(ctx) {
  const site = ctx.site || {};
  const origin = ctx.origin;
  const sameAs = ['linkedin', 'github'].map((k) => site.social && site.social[k]).filter(Boolean);
  const address = { '@type': 'PostalAddress', addressLocality: 'Phoenix', addressRegion: 'AZ', addressCountry: 'US' };
  const person = {
    '@type': 'Person',
    '@id': `${origin}/#will`,
    name: site.name || 'Will West',
    jobTitle: 'Builder of websites, AI workflows and apps',
    url: `${origin}/`,
    image: origin + OG_IMAGE.src,
    email: site.email ? `mailto:${site.email}` : undefined,
    address,
    sameAs,
  };
  const service = {
    '@type': 'ProfessionalService',
    '@id': `${origin}/#service`,
    name: site.name || 'Will West',
    description: site.role ? `${site.role}.` : undefined,
    url: `${origin}/`,
    image: origin + OG_IMAGE.src,
    email: site.email,
    address,
    founder: { '@id': person['@id'] },
    sameAs,
  };
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [person, service] })
    .replace(/</g, '\\u003c');
  return html`<script type="application/ld+json">${raw(json)}</script>`;
}

export function layout(page, body, ctx, { generator } = {}) {
  const canonical = page.path.endsWith('/') ? ctx.origin + page.path : null;
  const description = page.description ? String(page.description).trim() : '';
  const siteName = (ctx.site && ctx.site.name) || 'Will West';
  const og = { ...OG_IMAGE, ...(page.ogImage || {}) };
  const ogSrc = /^https?:/.test(og.src) ? og.src : ctx.origin + og.src;
  const jsonLd = page.jsonLd ?? page.path === '/';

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
    html`<meta property="og:image" content="${ogSrc}">`,
    og.width && html`<meta property="og:image:width" content="${og.width}">`,
    og.height && html`<meta property="og:image:height" content="${og.height}">`,
    og.alt && html`<meta property="og:image:alt" content="${og.alt}">`,
    html`<meta name="twitter:card" content="summary_large_image">`,
    html`<meta name="twitter:image" content="${ogSrc}">`,
    og.alt && html`<meta name="twitter:image:alt" content="${og.alt}">`,
    html`<meta name="theme-color" content="${THEME_COLOR}">`,
    html`<meta name="color-scheme" content="light">`,
    generator && html`<meta name="generator" content="${generator}">`,
    html`<link rel="icon" href="${ICONS.svg}" type="image/svg+xml">`,
    html`<link rel="icon" href="${ICONS.png32}" type="image/png" sizes="32x32">`,
    html`<link rel="apple-touch-icon" href="${ICONS.apple}">`,
    ...FONT_PRELOADS.map((href) => html`<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`),
    html`<link rel="stylesheet" href="${ctx.assets.css}">`,
    html`<script type="module" src="${ctx.assets.js}"></script>`,
    jsonLd && structuredData(ctx),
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
