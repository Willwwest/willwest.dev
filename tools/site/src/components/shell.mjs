// Page shell (ART-DIRECTION.md 8.9, 8.10; copy COPY-V2 B1, C0): skip link, the header (folio
// strip + masthead with the wordmark, nav, call button and menu toggle), the mobile menu, the
// phone bottom bar and the footer. Pure functions of ctx; layout.mjs puts them together.
// Styles: styles/20-layout.css. Behaviour: client/nav.js (menu, bar, stuck header) and
// client/folio.js (the Phoenix time). Class names are the REDESIGN.md §5 shell contract.

import { html, attrs, raw } from '../lib/html.mjs';
import { button, icon } from './ui.mjs';
import { callLabel } from '../data/site.mjs';

const DEFAULT_NAV = [
  { label: 'Services', href: '/services/' },
  { label: 'Work', href: '/work/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Partners', href: '/partners/' },
  { label: 'About', href: '/about/' },
];

// Pages that sit under a nav item without sharing its URL prefix.
const SECTION_ALIASES = { '/consulting/': '/services/', '/training/': '/services/' };

const navItems = (ctx) => (ctx.site.nav && ctx.site.nav.length ? ctx.site.nav : DEFAULT_NAV);
// The menu is the nav plus any extra item (site.menuExtra) the nav does not already list.
function menuItems(ctx) {
  const nav = navItems(ctx);
  const extra = (ctx.site.menuExtra || [{ label: 'About', href: '/about/' }]).filter((x) => !nav.some((n) => n.href === x.href));
  return [...nav, ...extra];
}
const services = (ctx) => ctx.data.services || [];
// The footer lists the services by the home hook's three pillars (websites, AI workflows, apps),
// then the team offers; a slug missing from the data is skipped, one not listed here goes last.
// Numbers follow this order.
const FOOTER_SERVICE_ORDER = ['websites', 'agentic-workflows', 'apps', 'forward-deployed-engineering', 'saas-replacement', 'consulting', 'ai-training', 'hackathons'];
function footerServices(ctx) {
  const all = services(ctx);
  const rank = (s) => { const i = FOOTER_SERVICE_ORDER.indexOf(s.slug); return i < 0 ? FOOTER_SERVICE_ORDER.length : i; };
  return all
    .map((s, i) => [s, i])
    .sort(([a, i], [b, j]) => rank(a) - rank(b) || i - j)
    .map(([s], i) => ({ ...s, no: String(i + 1).padStart(2, '0') }));
}
const replyNote = (ctx) => ctx.site.replyNote || 'Usually replies same day';
// The service a page is about (its own URL), so every call link on it carries the topic the
// hero and the closing letter already pass (?topic=websites); null elsewhere.
const pageService = (ctx) => services(ctx).find((s) => s.url === ctx.page.path) || null;
// On the booking page a same-document jump keeps the topic and any written answers.
function pageBook(ctx) {
  if (ctx.page.path === '/book/' && !ctx.site.bookingUrl) return '#project-note';
  const topic = pageService(ctx) || ctx.data.partners?.find((partner) => ctx.page.path === `/partners/${partner.slug}/`);
  return ctx.bookHref(topic?.slug);
}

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

// The wordmark: "Will West" set in Newsreader 500, no logo mark (5.4, 8.10).
export function wordmark(ctx, cls = 'wordmark') {
  const name = ctx.site.name || 'Will West';
  return html`<a ${attrs({ class: cls, href: '/', 'aria-current': ctx.page.path === '/' ? 'page' : false })}>${name}</a>`;
}

// A missing address can be arbitrarily deep. Even the no-script shell jumps
// use the generated page path there so they always resolve to real targets.
function fragment(ctx, id) {
  return ctx?.page.path === '/404.html' ? `/404.html#${id}` : `#${id}`;
}

export function skipLink(ctx) {
  return html`<a class="skip-link" href="${fragment(ctx, 'main')}">Skip to content</a>`;
}

// "Phoenix, Arizona · 9:41 am MST": the time is written by client/folio.js into every
// [data-phoenix-time] on load and when the tab comes back into view, never on a timer. Its
// wrapper [data-phoenix-clock] stays hidden until then, so without JS the line reads
// "Phoenix, Arizona · MST". The time zone travels as data-tz, so the script holds no facts.
export function phoenixClock(ctx, { cls = 'clock' } = {}) {
  const clock = ctx.site.clock || { timeZone: 'America/Phoenix', zone: 'MST' };
  return html`<span class="${cls}">${ctx.site.location || 'Phoenix, Arizona'} · <span class="clock__when"><span class="clock__time" data-phoenix-clock hidden><span ${attrs({ class: 'clock__value', 'data-phoenix-time': '', 'data-tz': clock.timeZone })}></span> </span>${clock.zone}</span></span>`;
}

// Folio strip (8.9): from 48em, above the masthead, scrolls away with the page. The email is a
// mailto link for mouse and keyboard; on touch screens (pointer: coarse) the same address is
// shown as text, because a 28px strip cannot hold a 44px target. The menu and the footer carry
// it as a full-size link.
export function folio(ctx) {
  const email = ctx.site.email;
  return html`<div class="folio">
    <div class="container folio__inner">
      <p class="folio__text">${phoenixClock(ctx, { cls: 'folio__where' })}<span class="folio__reply"> · ${replyNote(ctx)}</span></p>
      ${email
        ? html`<p class="folio__contact"><a class="folio__mail" href="mailto:${email}">${email}</a><span class="folio__mail-text">${email}</span></p>`
        : null}
    </div>
  </div>`;
}

// The no-JS stand-in for the menu toggle (.nav-jump, shown below 64em until html.js) jumps to
// the footer's navigation.
const FOOTER_NAV_ID = 'footer-nav';

// The toggle reads "Menu" with two hairlines, and "Close" with the close glyph while open (CSS
// swaps the two on aria-expanded). Only the visible word is in the accessible name.
const toggleFace = html`<span class="nav-toggle__face nav-toggle__face--closed"><span class="nav-toggle__label">Menu</span>${icon('menu', { className: 'nav-toggle__icon' })}</span><span class="nav-toggle__face nav-toggle__face--open"><span class="nav-toggle__label">Close</span>${icon('close', { className: 'nav-toggle__icon nav-toggle__icon--close' })}</span>`;

export function header(ctx) {
  const book = pageBook(ctx);
  const note = ctx.site.mastNote;
  const yieldPrimary = ['/', '/pricing/', '/about/', '/book/'].includes(ctx.page.path)
    || ['/services/', '/work/', '/replace/', '/partners/'].includes(ctx.page.section);
  return html`<header class="site-header" data-site-header>
  ${folio(ctx)}
  <div class="container site-header__inner">
    <div class="site-header__brand">
      ${wordmark(ctx)}
      ${note ? html`<span class="site-header__note">${note}</span>` : null}
    </div>
    <nav class="site-nav" aria-label="Main">
      <ul class="site-nav__list">
        ${navItems(ctx).map((item) => html`<li>${navLink(item, ctx, 'site-nav__link')}</li>`)}
      </ul>
    </nav>
    ${button({
      label: callLabel(), href: book, variant: yieldPrimary ? 'outline' : 'primary',
      size: 'sm', icon: null, className: 'site-header__cta',
      attrs: { 'aria-current': currentFor(book, ctx), 'data-yield-primary': yieldPrimary },
    })}
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu">${toggleFace}</button>
    <a class="nav-jump" href="${fragment(ctx, FOOTER_NAV_ID)}"><span class="nav-toggle__face"><span class="nav-toggle__label">Menu</span>${icon('menu', { className: 'nav-toggle__icon' })}</span></a>
  </div>
</header>`;
}

// Mobile menu: a full-screen evergreen sheet under the masthead titled "Contents": the nav
// items (About among them) as ruled serif rows, then the call button, the email and the folio line.
export function mobileMenu(ctx) {
  const book = pageBook(ctx);
  const email = ctx.site.email;
  return html`<div class="mobile-menu" id="mobile-menu" hidden>
  <nav class="container mobile-menu__inner" aria-labelledby="mobile-menu-title">
    <p class="mobile-menu__title visually-hidden" id="mobile-menu-title">Contents</p>
    <ul class="mobile-menu__list">
      ${menuItems(ctx).map((item) => html`<li>${navLink(item, ctx, 'mobile-menu__link')}</li>`)}
    </ul>
    <div class="mobile-menu__foot">
      ${button({ label: callLabel(), href: book, variant: 'primary', block: true, className: 'mobile-menu__cta' })}
      ${email ? html`<a class="mobile-menu__email" href="mailto:${email}">${email}</a>` : null}
      <p class="mobile-menu__note">${phoenixClock(ctx, { cls: 'mobile-menu__where' })}<br>${replyNote(ctx)}</p>
    </div>
  </nav>
</div>`;
}

// Phone action bar (below 699px, where the header CTA hides): a floating pill with the call button (wider), the price link
// and the email, each over a small line icon. Hidden while the menu is open, while a text field
// has focus and while an in-page [data-bottom-bar-yield] action is on screen (nav.js). Every
// price link in the bar opens the full rate card (R13).
const BAR_ICON = {
  call: raw('<svg class="bar-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><rect x="3" y="4.5" width="14" height="12.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 8.5h14M7 2.75v3.5M13 2.75v3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'),
  price: raw('<svg class="bar-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M10.6 2.8H17v6.4l-7.6 7.6a1.4 1.4 0 0 1-2 0l-4.4-4.4a1.4 1.4 0 0 1 0-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="13.6" cy="6.2" r="1.3" fill="currentColor"/></svg>'),
  mail: raw('<svg class="bar-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><rect x="2.5" y="4.5" width="15" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m3.5 6 6.5 5 6.5-5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>'),
};

export function bottomBar(ctx) {
  // A page that is itself the call page (/book/) sets bottomBar: false: no bar offering a call there.
  if (ctx.page.bottomBar === false) return '';
  const service = pageService(ctx);
  const prices = { href: ctx.page.path === '/pricing/' ? '#rates' : '/pricing/', label: service ? 'See prices' : 'Pricing' };
  const email = ctx.site.email;
  return html`<nav class="bottom-bar" aria-label="Quick actions">
  <a ${attrs({ href: pageBook(ctx), class: 'btn btn--primary btn--block bottom-bar__btn bottom-bar__btn--call' })}>${BAR_ICON.call}<span class="btn__label">${callLabel()}</span>${icon('arrow')}</a>
  <a ${attrs({ href: prices.href, class: 'btn btn--block bottom-bar__btn', 'aria-current': service ? false : currentFor(prices.href, ctx) })}>${BAR_ICON.price}<span class="btn__label">${prices.label}</span></a>
  ${email ? html`<a href="mailto:${email}" class="btn btn--block bottom-bar__btn">${BAR_ICON.mail}<span class="btn__label">Email</span></a>` : null}
</nav>`;
}

// site.social.youtube and .spotify are the keynote video and the podcast episode, not a channel
// or a show of Will's (src/data/site.mjs), so they are labelled by what they are. Only the two
// profiles are rel="me".
const SOCIAL = [
  ['linkedin', 'LinkedIn', 'me noopener'],
  ['github', 'GitHub', 'me noopener'],
  ['youtube', 'Keynote video', 'noopener'],
  ['spotify', 'Podcast episode', 'noopener'],
];

// The tagline is two sentences (a role, then where Will works); each starts its own line.
const sentences = (text) => String(text).split(/(?<=\.)\s+(?=[A-Z])/);

const COMPANY = [
  { label: 'Work', href: '/work/' },
  { label: 'Replace SaaS', href: '/replace/' },
  { label: 'Partners', href: '/partners/' },
  { label: 'About', href: '/about/' },
  { label: 'Pricing', href: '/pricing/' },
];

// Footer (8.10): wordmark and tagline; Services (by pillar, numbered 01 on in that order), Company and Start
// columns; the base row with the legal line and the social links. No colophon.
export function footer(ctx) {
  const site = ctx.site;
  const year = new Date().getFullYear();
  const current = (href) => (currentFor(href, ctx) === 'page' ? 'page' : false);
  const link = (l) => html`<li><a ${attrs({ class: 'site-footer__link', href: l.href, 'aria-current': current(l.href), 'data-bottom-bar-yield': l.yield || false })}>${l.no ? html`<span class="site-footer__no">${l.no}</span>` : null}<span class="site-footer__label">${l.label}</span></a></li>`;
  const column = (title, id, items, cls = null) => html`<div ${attrs({ class: cls ? `site-footer__col ${cls}` : 'site-footer__col' })}>
        <h2 class="site-footer__title" id="${id}">${title}</h2>
        <ul class="site-footer__list" aria-labelledby="${id}">
          ${items}
        </ul>
      </div>`;
  const serviceLinks = footerServices(ctx).map((s) => link({ label: s.name, href: s.url, no: s.no }));
  const start = [
    // The footer's own call link: while it is on screen the phone bar steps aside (one call action at a time).
    link({ label: callLabel(), href: pageBook(ctx), yield: true }),
    site.email ? link({ label: site.email, href: `mailto:${site.email}` }) : null,
    html`<li class="site-footer__reply">${replyNote(ctx)}</li>`,
  ];
  const social = SOCIAL.filter(([key]) => site.social && site.social[key]);
  return html`<footer class="site-footer">
  <div class="container site-footer__inner">
    <div class="site-footer__brand">
      ${wordmark(ctx, 'wordmark site-footer__wordmark')}
      ${site.footerTagline ? html`<p class="site-footer__tagline">${sentences(site.footerTagline).map((t) => html`<span>${t}</span> `)}</p>` : null}
    </div>
    <nav class="site-footer__nav" id="${FOOTER_NAV_ID}" aria-label="Footer">
      ${column('Services', 'footer-services', serviceLinks, 'site-footer__col--services')}
      ${column('Company', 'footer-company', COMPANY.map(link))}
      ${column('Start', 'footer-start', start)}
    </nav>
    <div class="site-footer__base">
      <p class="site-footer__legal">© ${year} ${site.name || 'Will West'}${site.location ? html` · ${site.location}` : null}</p>
      ${social.length
        ? html`<ul class="site-footer__social" aria-label="Elsewhere">
        ${social.map(([key, label, rel]) => html`<li><a class="site-footer__ext" href="${site.social[key]}" rel="${rel}"><span>${label}</span>${icon('arrow-out')}</a></li>`)}
      </ul>`
        : null}
    </div>
  </div>
</footer>`;
}
