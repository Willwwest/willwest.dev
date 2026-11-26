// Page shell pieces: skip link, header (desktop nav, Book a call, menu toggle, optional Ops
// Health meter), mobile menu, bottom bar and footer. Pure functions of ctx; layout.mjs puts
// them together. Class names are the REDESIGN.md §5 shell contract; styles in styles/20-layout.css,
// behaviour in client/nav.js.

import { html, attrs } from '../lib/html.mjs';

const DEFAULT_NAV = [
  { label: 'Services', href: '/services/' },
  { label: 'Work', href: '/work/' },
  { label: 'Replace SaaS', href: '/replace/' },
  { label: 'Partners', href: '/partners/' },
  { label: 'Pricing', href: '/pricing/' },
];

// Pages that sit under a nav item without sharing its URL prefix.
const SECTION_ALIASES = { '/consulting/': '/services/', '/training/': '/services/' };

const navItems = (ctx) => (ctx.site.nav && ctx.site.nav.length ? ctx.site.nav : DEFAULT_NAV);
const services = (ctx) => ctx.data.services || [];
const partners = (ctx) => ctx.data.partners || [];
const partnerHref = (p) => `/partners/${p.slug}/`;
// The service a page is about (its own URL), so every Book link on it carries the topic the
// hero and the closing band already pass (?topic=websites); null elsewhere.
const pageService = (ctx) => services(ctx).find((s) => s.url === ctx.page.path) || null;
const pageBook = (ctx) => ctx.bookHref(pageService(ctx)?.slug);

// aria-current: "page" on the exact page, "true" on the section a page belongs to.
export function currentFor(href, ctx) {
  const here = ctx.page.path;
  if (href === here) return 'page';
  const section = ctx.page.section || SECTION_ALIASES[here] ||
    (services(ctx).some((s) => s.url === here) ? '/services/' : null);
  if (section && section === href) return 'true';
  if (href !== '/' && href.endsWith('/') && here.startsWith(href)) return 'true';
  return false;
}

const navLink = (item, ctx, cls) =>
  html`<a ${attrs({ class: cls, href: item.href, 'aria-current': currentFor(item.href, ctx) })}>${item.label}</a>`;

// Three linked nodes: the Control Room mark. Presentation attributes only (no style="").
export const mark = html`<svg class="wordmark__mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false"><path d="M7 20 14 8l7 12H7Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" opacity=".55"/><circle cx="14" cy="8" r="3.2" fill="#2EE6C5"/><circle cx="7" cy="20" r="3.2" fill="#8B7CFF"/><circle cx="21" cy="20" r="3.2" fill="#FFB547"/></svg>`;

export function wordmark(ctx, cls = 'wordmark') {
  const name = ctx.site.name || 'Will West';
  return html`<a ${attrs({ class: cls, href: '/', 'aria-current': ctx.page.path === '/' ? 'page' : false })}>${mark}<span class="wordmark__name">${name}</span></a>`;
}

export function skipLink() {
  return html`<a class="skip-link" href="#main">Skip to content</a>`;
}

// Home only. Decorative (aria-hidden): a thin bar along the header's bottom edge that nav.js
// fills from 42% to 98% with scroll progress, plus a small readout on wide screens.
export function opsMeter() {
  return html`<div class="ops-meter" data-ops-meter aria-hidden="true">
      <span class="ops-meter__label">Ops health</span>
      <span class="ops-meter__value" data-ops-value>42%</span>
      <span class="ops-meter__track"><span class="ops-meter__fill"></span></span>
    </div>`;
}

// The no-JS stand-in for the menu toggle (.nav-jump, shown below 64em until html.js) jumps to
// the footer's navigation, which lists every page the header and the menu do.
const FOOTER_NAV_ID = 'footer-nav';

export function header(ctx, { withOpsMeter = false } = {}) {
  const book = pageBook(ctx);
  return html`<header class="site-header" data-site-header>
  <div class="container site-header__inner">
    ${wordmark(ctx)}
    <nav class="site-nav" aria-label="Main">
      <ul class="site-nav__list">
        ${navItems(ctx).map((item) => html`<li>${navLink(item, ctx, 'site-nav__link')}</li>`)}
      </ul>
    </nav>
    ${withOpsMeter ? opsMeter() : ''}
    <a ${attrs({ class: 'btn btn--primary btn--sm site-header__cta', href: book, 'aria-current': currentFor(book, ctx) })}>Book a call</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu">
      <span class="nav-toggle__bars" aria-hidden="true"></span>
    </button>
    <a class="nav-jump" href="#${FOOTER_NAV_ID}" aria-label="Menu">
      <span class="nav-toggle__bars" aria-hidden="true"></span>
    </a>
  </div>
</header>`;
}

export function mobileMenu(ctx) {
  const book = pageBook(ctx);
  const email = ctx.site.email;
  return html`<div class="mobile-menu" id="mobile-menu" hidden>
  <nav class="container mobile-menu__inner" aria-label="Menu">
    <ul class="mobile-menu__list">
      ${navItems(ctx).map((item) => html`<li>${navLink(item, ctx, 'mobile-menu__link')}</li>`)}
    </ul>
    ${services(ctx).length
      ? html`<p class="mobile-menu__label">Services</p>
    <ul class="mobile-menu__services">
      ${services(ctx).map((s) => html`<li><a ${attrs({ class: 'mobile-menu__service', href: s.url, 'data-color': s.color, 'aria-current': currentFor(s.url, ctx) === 'page' ? 'page' : false })}><span class="mobile-menu__dot" aria-hidden="true"></span>${s.short || s.name}</a></li>`)}
    </ul>`
      : ''}
    <div class="mobile-menu__actions">
      <a class="btn btn--primary" href="${book}">Book a call</a>
      ${email ? html`<a class="mobile-menu__email" href="mailto:${email}">${email}</a>` : ''}
    </div>
  </nav>
</div>`;
}

// Fixed under 768px. Hidden while the menu is open or a text field has focus (nav.js). On a
// service page the prices are on the page itself (#cost), so the secondary stays on it.
export function bottomBar(ctx) {
  const service = pageService(ctx);
  const pricing = service ? { href: '#cost', label: 'See pricing' } : { href: '/pricing/', label: 'Pricing' };
  return html`<nav class="bottom-bar" aria-label="Quick actions">
  <a class="btn btn--primary bottom-bar__btn" href="${pageBook(ctx)}">Book a call</a>
  <a ${attrs({ class: 'btn btn--ghost bottom-bar__btn', href: pricing.href, 'aria-current': service ? false : currentFor(pricing.href, ctx) })}>${pricing.label}</a>
</nav>`;
}

// site.social.youtube and .spotify are the keynote video and the podcast episode, not a channel
// or a show of Will's (src/data/site.mjs), so they are labelled by what they are.
const SOCIAL = [
  ['linkedin', 'LinkedIn'],
  ['github', 'GitHub'],
  ['youtube', 'Keynote video'],
  ['spotify', 'Podcast'],
];

export function footer(ctx) {
  const site = ctx.site;
  const book = pageBook(ctx);
  const year = new Date().getFullYear();
  const company = [
    { label: 'Work', href: '/work/' },
    { label: 'Replace SaaS', href: '/replace/' },
    { label: 'Training & hackathons', href: '/training/' },
    { label: 'Pricing', href: '/pricing/' },
    { label: 'About', href: '/about/' },
  ];
  const column = (title, id, links) => html`<div class="site-footer__col">
        <h2 class="site-footer__title" id="${id}">${title}</h2>
        <ul class="site-footer__list" aria-labelledby="${id}">
          ${links.map((l) => html`<li><a ${attrs({ href: l.href, 'aria-current': currentFor(l.href, ctx) === 'page' ? 'page' : false })}>${l.label}</a></li>`)}
        </ul>
      </div>`;
  const social = SOCIAL.filter(([key]) => site.social && site.social[key]);
  return html`<footer class="site-footer">
  <div class="container site-footer__inner">
    <div class="site-footer__brand">
      ${wordmark(ctx, 'wordmark site-footer__wordmark')}
      ${site.footerTagline ? html`<p class="site-footer__tagline">${site.footerTagline}</p>` : ''}
      <div class="site-footer__contact">
        <a class="btn btn--primary btn--sm" href="${book}" data-bottom-bar-yield>Book a call</a>
        ${site.email ? html`<a class="site-footer__email" href="mailto:${site.email}">${site.email}</a>` : ''}
      </div>
    </div>
    <nav class="site-footer__nav" id="${FOOTER_NAV_ID}" aria-label="Footer">
      ${column('Services', 'footer-services', [{ label: 'All services', href: '/services/' }, ...services(ctx).map((s) => ({ label: s.name, href: s.url }))])}
      ${column('Partners', 'footer-partners', [{ label: 'Partner bench', href: '/partners/' }, ...partners(ctx).map((p) => ({ label: p.name, href: partnerHref(p) }))])}
      ${column('Company', 'footer-company', company)}
    </nav>
  </div>
  <div class="container">
    <div class="site-footer__base">
    <p class="site-footer__legal">© ${year} ${site.name || 'Will West'}${site.location ? html` · ${site.location}` : ''}</p>
    ${social.length
      ? html`<ul class="site-footer__social" aria-label="Elsewhere">
      ${social.map(([key, label]) => html`<li><a href="${site.social[key]}" rel="me noopener">${label}</a></li>`)}
    </ul>`
      : ''}
    </div>
  </div>
</footer>`;
}
