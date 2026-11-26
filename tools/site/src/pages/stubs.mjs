// Build stubs: one honest interim page for every route the shell already links to, so links,
// tools/qa and check_search.py stay green while later sprints build the real pages.
//
// Rules (build.mjs and check_search.py enforce them):
//   - every stub is noindex, carries <meta name="build-status" content="stub"> and stays out of
//     the sitemap;
//   - a real page module with the same path replaces its stub automatically: just add the page
//     module, no need to edit this file (delete the entry here when convenient);
//   - `check_search.py --release` (and --live, in the production workflow) fails while any stub
//     remains, so none can ship.
//
// Design (ART-DIRECTION.md v2): each stub is a short, finished-looking page in the system: a mono
// dateline with the page label and "Full page in progress", the page's H1 and lede from COPY-V2
// E8, one primary action and a text link, Will's sign-off (headshot), then a ruled list of the
// places that already answer the page's question (real pages and real links only). Styles in
// styles/70-stubs.css. Facts policy (REDESIGN.md §2): headings and ledes are COPY-V2 E8 verbatim;
// names, prices, links and photos come from src/data; prices only through fromPrice().

import { html, attrs } from '../lib/html.mjs';
import { button, linkArrow, icon } from '../components/ui.mjs';
import { signoff } from '../components/sections.mjs';
import { phoenixClock } from '../components/shell.mjs';
import { callLabel, fromPrice, partners } from '../data/index.mjs';

const STATUS = 'Full page in progress';

// --- pieces ----------------------------------------------------------------------------------

// A ruled row: optional service number (01-07 belong to services only, rule 6), the name in
// Newsreader, a mono meta line or a Franklin line, and a price or an arrow at the end.
function row({ href, name, meta = null, line = null, no = null, price = null, external = null }) {
  const ext = external ?? /^https?:\/\//.test(href);
  const end = price
    ? html`<span class="stub-list__price"><span class="stub-list__from">from</span> <span class="price">${price}</span></span>`
    : icon(ext ? 'arrow-out' : 'arrow', { className: 'stub-list__arrow' });
  return html`<li class="stub-list__item"><a ${attrs({ class: no ? 'stub-list__row stub-list__row--no' : 'stub-list__row', href, rel: ext ? 'noopener' : null })}>
    ${no ? html`<span class="stub-list__no">${no}</span>` : null}
    <span class="stub-list__main"><span class="stub-list__name">${name}</span>${meta ? html`<span class="stub-list__meta">${meta}</span>` : null}${line ? html`<span class="stub-list__line">${line}</span>` : null}</span>
    ${end}
  </a></li>`;
}

// A service row: number, name, the entry price (fromPrice: 'From $4,000' -> from + $4,000).
function serviceRow(ctx, slug, line) {
  const s = ctx.data.serviceBySlug(slug);
  if (!s) return null;
  const from = fromPrice(s);
  const price = from && /^From /.test(from) ? from.slice(5) : null;
  return row({ href: s.url, name: s.name, no: s.no, line, price });
}

// The list with its label (opener S: the h2 label and a mono note, a 2px rule over the rows only).
function list(title, rows, { note = null } = {}) {
  const items = rows.filter(Boolean);
  if (!items.length) return null;
  return html`<div class="page-stub__more">
    <div class="page-stub__more-head">
      <h2 class="page-stub__more-title" id="stub-more">${title}</h2>
      ${note ? html`<p class="page-stub__more-note">${note}</p>` : null}
    </div>
    <ol class="stub-list" role="list" aria-labelledby="stub-more">${items}</ol>
  </div>`;
}

// The portrait for /about/ (proof.mjs; caption per COPY-V2 B3, first phrase in ink).
function portraitFigure(ctx) {
  const p = ctx.data.portrait;
  if (!p) return null;
  const text = String(p.caption || '').trim();
  const m = /^(.+?\.)\s+(.+)$/.exec(text);
  return html`<figure class="page-stub__photo">
    <picture>
      ${p.srcAvif ? html`<source type="image/avif" ${attrs({ srcset: p.srcAvifSmall ? `${p.srcAvifSmall} ${p.srcAvifSmallWidth}w, ${p.srcAvif} ${p.width}w` : p.srcAvif, sizes: '(min-width: 64em) 30vw, 100vw' })}>` : null}
      <img ${attrs({ src: p.src, alt: p.alt, width: p.width, height: p.height, decoding: 'async', fetchpriority: 'low' })}>
    </picture>
    ${text ? html`<figcaption>${m ? html`<b>${m[1]}</b> ${m[2]}` : text}</figcaption>` : null}
  </figure>`;
}

// The page: dateline, H1, lede, actions and sign-off; beside them from 64em (from 48em for the
// /about/ portrait, as the home hero) the aside (portrait, notes) or, on pages without one, the
// ruled list. With both, the list follows the head. signoffLine replaces the sign-off's default
// line where its Day-1 checkpoint does not apply (COPY-V2 B2).
function stubPage(ctx, { label, status = STATUS, salutation = null, headline, lede, primary, secondary = null, aside = null, more = null, variant = null, signoffLine = null }) {
  return html`<section ${attrs({ class: variant ? `section page-stub page-stub--${variant}` : 'section page-stub', 'aria-labelledby': 'stub-title' })}>
  <div class="container">
    <div class="page-stub__head">
      <div class="page-stub__intro">
        ${salutation
          ? html`<p class="page-stub__salutation">${salutation}</p>`
          : html`<p class="page-stub__dateline">${label}${status ? html` · <span class="page-stub__status">${status}</span>` : null}</p>`}
        <h1 class="h1 page-stub__title" id="stub-title">${headline}</h1>
        ${lede ? html`<p class="lede page-stub__lede">${lede}</p>` : null}
        <div class="page-stub__actions">
          ${button({ variant: 'primary', ...primary, attrs: { 'data-bottom-bar-yield': true } })}
          ${secondary ? linkArrow(secondary) : null}
        </div>
        ${signoff(ctx, signoffLine ? { line: signoffLine, className: 'page-stub__signoff' } : { className: 'page-stub__signoff' })}
      </div>
      ${aside || more ? html`<div class="page-stub__aside">${aside || more}</div>` : null}
    </div>
    ${aside && more ? html`<div class="page-stub__below">${more}</div>` : null}
  </div>
</section>`;
}

const stub = (path, title, description, render) => ({ path, title, description, noindex: true, stub: true, render });

// The sign-off's default line names the Day-1 checkpoint "on every build" (COPY-V2 C1), which
// suits site-wide pages. Training never shows the checkpoint (B2), so /training/ says only what
// holds for it, built from guaranteesFor(); partner offerings are quoted on request, so their
// pages promise no quote time and say when Will replies instead.
function guaranteeLine(ctx, slug) {
  const held = new Map(ctx.data.guaranteesFor(slug).map((g) => [g.key, g.title]));
  const quote = held.get('quote-24h');
  const fixed = held.get('fixed-price');
  if (!quote || !fixed) return null;
  return `${quote}, and the ${fixed.charAt(0).toLowerCase()}${fixed.slice(1)}.`;
}
const replyLine = (ctx) => `${ctx.site.replyNote}.`;
const seePrices = { label: 'See prices', href: '/pricing/' };
const call20 = (ctx) => ({ label: callLabel('a 20-minute call'), href: ctx.bookHref() });

// COPY-V2 E8: label, H1, lede per partner page, keyed by slug.
const PARTNER_COPY = {
  'blue-finch': {
    label: 'Payments',
    lede: 'Credit card transaction processing, offered through Blue Finch. Quoted on request.',
    line: 'Credit card transaction processing, offered through Blue Finch.',
    call: 'a payments call',
    description: 'Credit card transaction processing, offered by Will West through Blue Finch and quoted on request.',
  },
  'go-ai': {
    label: 'Private inference',
    lede: 'Local or private model inference, sold through Go.AI. Quoted on request.',
    line: 'Local or private model inference, sold through Go.AI.',
    call: 'an inference call',
    description: 'Local or private model inference, sold by Will West through Go.AI and quoted on request.',
  },
  clearsquare: {
    label: 'BI and team builds',
    lede: 'ClearSquare is my partner for BI work and heavier builds that need a team on a shorter timeline. Quoted on request.',
    line: 'My partner for BI work and heavier builds that need a team on a shorter timeline.',
    call: 'a scoping call',
    description: "ClearSquare is Will West's partner for BI work and heavier builds that need a team on a shorter timeline.",
  },
};

const partnerRow = (p) => {
  const copy = PARTNER_COPY[p.slug] || {};
  return row({ href: `/partners/${p.slug}/`, name: p.name, meta: copy.label || p.category, line: copy.line || null });
};

// Work links (COPY-V2 B1 labels) with the item's own context line from work.mjs.
function workRows(ctx) {
  const items = ctx.data.work || [];
  const keynote = items.find((w) => w.slug === 'domopalooza-keynote-build');
  const audit = items.find((w) => w.slug === 'domo-ai-pipeline-audit');
  const source = keynote && (keynote.links || []).find((l) => /github\.com/.test(l.href));
  const social = ctx.site.social || {};
  return [
    social.youtube && row({ href: social.youtube, name: 'Watch the keynote', meta: keynote ? keynote.context : null }),
    audit && row({ href: audit.href, name: 'Read the audit', meta: audit.context }),
    source && row({ href: source.href, name: 'Source on GitHub', meta: keynote.context }),
    social.spotify && row({ href: social.spotify, name: 'Listen to the episode', meta: 'Podcast episode' }),
  ];
}

const partnerStubs = (partners) =>
  partners.map((p) => {
    const copy = PARTNER_COPY[p.slug] || {};
    return stub(`/partners/${p.slug}/`, `${p.name} partnership`, copy.description || p.subline, (ctx) =>
      stubPage(ctx, {
        label: copy.label || p.category,
        headline: p.name,
        lede: copy.lede || p.subline,
        primary: { label: callLabel(copy.call || 'a call'), href: ctx.bookHref(p.slug) },
        signoffLine: replyLine(ctx),
        more: list('Other partners', [
          ...ctx.data.partners.filter((o) => o.slug !== p.slug).map(partnerRow),
          row({ href: '/partners/', name: 'All partners', meta: 'Each quoted on request' }),
        ]),
      }),
    );
  });

// /book/: every call link on the site lands here. The letter opening (13.12) with the mailto
// route that works today; the form arrives with the full page (Week 5).
function bookPage(ctx) {
  const email = ctx.site.email;
  const byKey = new Map((ctx.data.guarantees || []).map((g) => [g.key, g]));
  const notes = ['quote-24h', 'fixed-price', 'day-one'].map((k) => byKey.get(k)).filter(Boolean);
  const aside = html`<div class="page-stub__notes">
    <h2 class="page-stub__notes-title">What happens next</h2>
    <ol class="stub-notes" role="list">
      ${notes.map((g, i) => html`<li class="stub-notes__item"><span class="stub-notes__n">${i + 1}</span><p class="stub-notes__body"><strong>${g.title}</strong>${g.scope ? html` <span class="stub-notes__scope">${g.scope}</span>` : null} ${g.body}</p></li>`)}
    </ol>
    <p class="page-stub__clock">${phoenixClock(ctx, { cls: 'page-stub__where' })}<br>${ctx.site.replyNote}</p>
  </div>`;
  return stubPage(ctx, {
    variant: 'letter',
    salutation: 'To whoever owns the problem,',
    headline: "Tell me what you're trying to build.",
    lede: 'Send a line about the project and what has blocked it so far. A written, fixed quote comes back within 24 hours, and I read every message myself.',
    primary: { label: `Email ${email}`, href: `mailto:${email}` },
    secondary: seePrices,
    aside,
  });
}

export default [
  // /services/, the six /services/<slug>/ pages and /consulting/ are real pages: src/pages/services.mjs.
  stub('/replace/', 'Replace SaaS', 'Which SaaS tools to replace with an app you own and which to keep: six replacement playbooks and a calculator that runs on your own numbers.', (ctx) =>
    stubPage(ctx, {
      label: 'Replace SaaS',
      headline: 'The build-versus-buy line moved.',
      // E8's second sentence points at the calculator, which arrives with the full page.
      lede: 'Most core SaaS functions a company pays for every month can now be rebuilt and owned outright.',
      primary: call20(ctx),
      secondary: seePrices,
      more: list('Related services', [
        serviceRow(ctx, 'saas-replacement', "Rebuild a per-seat tool as an app you own, or find out it's worth keeping."),
        serviceRow(ctx, 'agentic-workflows', "I map one team's repeat work and put the best target on an agent."),
      ]),
    }),
  ),
  stub('/work/', 'Work', 'Work by Will West: five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit, and a website for a Glendale coffee shop.', (ctx) =>
    stubPage(ctx, {
      label: 'Work',
      headline: 'Recent work',
      lede: 'Five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a coffee shop in Glendale. Each piece links to the video, the source code or the write-up.',
      primary: call20(ctx),
      secondary: { label: 'All services', href: '/services/' },
      more: list('Links to the work', workRows(ctx), { note: ctx.data.workNote || 'Built at Domo and through independent consulting.' }),
    }),
  ),
  stub('/partners/', 'Partners', 'Card processing through Blue Finch, local or private model inference through Go.AI, and BI and team builds with ClearSquare, offered by Will West.', (ctx) =>
    stubPage(ctx, {
      label: 'Partners',
      headline: 'Offered through partners',
      lede: 'Three offerings that come through partners, each quoted on request.',
      primary: call20(ctx),
      secondary: { label: 'All services', href: '/services/' },
      more: list('Partner pages', ctx.data.partners.map(partnerRow)),
    }),
  ),
  ...partnerStubs(partners),
  stub('/training/', 'AI training for teams of up to 200', 'Hands-on AI training for teams of up to 25, 75 or 200 people, plus hosted hackathons, with published prices and exercises built on your own tools.', (ctx) =>
    stubPage(ctx, {
      label: 'Training and hackathons',
      headline: 'Hands-on AI training for up to 200 people.',
      lede: 'Sessions on the tools your teams already use, half or full day, on site or remote. Hackathons where mixed teams build working prototypes on real data.',
      primary: { label: callLabel('a training call'), href: ctx.bookHref('ai-training') },
      secondary: seePrices,
      signoffLine: guaranteeLine(ctx, 'ai-training'),
      more: list('Related services', [
        serviceRow(ctx, 'ai-training', 'Hands-on sessions on your own tools, for teams of up to 25, 75 or 200.'),
        serviceRow(ctx, 'hackathons', 'Mixed teams build working prototypes on real data in one or two days.'),
      ]),
    }),
  ),
  stub('/about/', 'About', 'Will West came to engineering through sales, at Milwaukee Tool and Turo, then built a 67-person AI delivery practice from zero at Domo.', (ctx) =>
    stubPage(ctx, {
      variant: 'about',
      label: 'About',
      headline: 'I came to engineering through sales.',
      lede: "Discovery, executive rooms and carrying a number are where I started, and why I'm useful in the room before anyone opens an editor.",
      primary: call20(ctx),
      secondary: { label: 'All services', href: '/services/' },
      aside: portraitFigure(ctx),
      more: list('Elsewhere', [
        ctx.site.social.linkedin && row({ href: ctx.site.social.linkedin, name: 'LinkedIn', meta: 'Profile' }),
        ctx.site.social.youtube && row({ href: ctx.site.social.youtube, name: 'Watch the keynote', meta: 'Domopalooza 2026 · CEO keynote' }),
        ctx.site.social.spotify && row({ href: ctx.site.social.spotify, name: 'Listen to the episode', meta: 'Podcast episode' }),
        ctx.site.social.github && row({ href: ctx.site.social.github, name: 'GitHub', meta: 'Profile' }),
      ]),
    }),
  ),
  stub('/book/', callLabel(), 'Set up a 20-minute call with Will West, or email quotes@willwest.dev for a written, fixed quote within 24 hours.', bookPage),
];

