// Service page template (REDESIGN.md §7): hero · who it's for · what you get · how it works ·
// [extra] · proof · what it costs · FAQ · related services + partner tie-in · closing CTA.
// Used by src/pages/services.mjs for the six /services/<slug>/ pages and /consulting/.
// Styles: tools/site/styles/51-services.css (prefix .svc-). Shared blocks come from
// sections.mjs (home builder) and ui.mjs (design system).
//
//   servicePage(ctx, service, {
//     eyebrow,            hero eyebrow (default service.name)
//     related: [slugs],   2–3 related services
//     partners: { slugs: [...], title, lede },   partner tie-in (facts policy: data sentences only)
//     extra: (ctx, service) => SafeHtml,          a whole extra <section> after "How it works"
//     faqExtra: [{ q, a }],                       page-level FAQ additions (after service.faq)
//     photos: [keys of proof.mjs photos],         real photos under the proof section
//   })
//
// Facts policy (REDESIGN.md §2): every fact on the page comes from src/data. Prices only via
// pricing.mjs rows; proof only from work.mjs (or the legacy stats and logos when a service has no
// case yet). Nothing here writes style="" or an inline handler.

import { html, raw, attrs, nobreak } from '../lib/html.mjs';
import { button, faq, sectionHeader, logoStrip, linkArrow } from './ui.mjs';
import { fromPrice, workCard, partnerCard, ctaBand, proofBand, priceCards, photoBand, relatedServices } from './sections.mjs';

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const pad = (n) => String(n).padStart(2, '0');

// The service's own price rows, in pricingKeys order (never another service's offer).
function rowsFor(ctx, service) {
  return service.pricingKeys.map((k) => ctx.data.pricing.find((p) => p.key === k)).filter(Boolean);
}

// --- hero --------------------------------------------------------------------------------------

// Readouts from the data, all about the first (entry) offer, which is named so its price and
// timeline are never read as the whole service's ('Production in 4 weeks' beside '1 week').
function heroFacts(ctx, service) {
  const first = rowsFor(ctx, service)[0];
  const quote = ctx.data.guaranteesFor(service.slug).find((g) => g.key === 'quote-24h');
  return [
    first ? { k: 'Start with', v: first.offer, key: 'offer' } : null,
    { k: 'Price', v: fromPrice(service, ctx.data.pricing), key: 'price' },
    first && first.timeline ? { k: 'Timeline', v: first.timeline, key: 'time' } : null,
    quote ? { k: 'Quote', v: 'Fixed, in 24 hours', key: 'quote' } : null,
  ].filter((f) => f && f.v);
}

// The home hero's company graph (controlroom scene, Concept A) as a still: the seven services
// on the scene's WIDE wheel (tools/fx/src/controlroom.js), the same links, straightened. This
// page's node is lit and labelled; the other six are dimmed. Static inline SVG, presentation
// attributes and classes only (no style=""), colours from [data-color] → --accent. Decorative:
// aria-hidden, the facts beside it carry the meaning.
const GRAPH_POS = {
  consulting: [-0.56, -1],
  websites: [0.6, -0.9],
  'ai-training': [-1, 0.02],
  'forward-deployed-engineering': [0, -0.1],
  'agentic-workflows': [1, -0.04],
  hackathons: [-0.5, 1],
  'saas-replacement': [0.58, 0.92],
};
const GRAPH_HUB = 'forward-deployed-engineering';
const GRAPH_LINKS = [
  [GRAPH_HUB, 'consulting'], [GRAPH_HUB, 'websites'], [GRAPH_HUB, 'agentic-workflows'],
  [GRAPH_HUB, 'saas-replacement'], [GRAPH_HUB, 'hackathons'],
  ['consulting', 'websites'], ['websites', 'agentic-workflows'], ['agentic-workflows', 'saas-replacement'],
  ['hackathons', 'ai-training'], ['ai-training', 'consulting'],
];
const SX = 96;
const SY = 58;
const r1 = (n) => Math.round(n * 10) / 10;

function serviceGraph(ctx, service) {
  const all = (ctx.data.services || []).filter((s) => GRAPH_POS[s.slug]);
  const at = (slug) => [GRAPH_POS[slug][0] * SX, GRAPH_POS[slug][1] * SY];
  const links = GRAPH_LINKS.map(([a, b]) => {
    const [ax, ay] = at(a);
    const [bx, by] = at(b);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    // spokes all curve the same way; rim links bow away from the centre (as in the scene)
    const sign = a === GRAPH_HUB ? 1 : nx * mx + ny * my >= 0 ? 1 : -1;
    const off = len * (a === GRAPH_HUB ? 0.1 : 0.14) * sign;
    const lit = a === service.slug || b === service.slug;
    return `<path class="svc-graph__link${lit ? ' is-lit' : ''}" d="M${r1(ax)} ${r1(ay)}Q${r1(mx + nx * off)} ${r1(my + ny * off)} ${r1(bx)} ${r1(by)}"/>`;
  });
  const nodes = all.map((s) => {
    const [x, y] = at(s.slug).map(r1);
    const lit = s.slug === service.slug;
    return lit
      ? `<g class="svc-graph__node is-lit" data-color="${s.color}"><circle class="svc-graph__halo" cx="${x}" cy="${y}" r="17"/><circle class="svc-graph__ring" cx="${x}" cy="${y}" r="11.5"/><circle class="svc-graph__core" cx="${x}" cy="${y}" r="7"/><text class="svc-graph__label" x="${x}" y="${r1(y < 0 ? y - 22 : y + 30)}" text-anchor="middle">${String(s.short || s.name).replace(/[&<>"]/g, '')}</text></g>`
      : `<g class="svc-graph__node" data-color="${s.color}"><circle class="svc-graph__core" cx="${x}" cy="${y}" r="4.5"/></g>`;
  });
  return raw(`<svg class="svc-graph" viewBox="-122 -84 244 178" width="244" height="178" aria-hidden="true" focusable="false">${links.join('')}${nodes.join('')}</svg>`);
}

function hero(ctx, service, { eyebrow }) {
  const facts = heroFacts(ctx, service);
  return html`<section class="svc-hero" aria-labelledby="svc-title">
  <div class="container svc-hero__inner">
    <div class="svc-hero__copy">
      <p class="eyebrow svc-hero__eyebrow">${eyebrow || service.name}</p>
      <h1 class="display svc-hero__title" id="svc-title">${service.headline}</h1>
      <p class="lede svc-hero__lede">${nobreak(service.subline)}</p>
      <div class="svc-hero__ctas">
        ${button({ label: bookLabel(service), href: ctx.bookHref(service.slug), variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${button({ label: 'See pricing', href: '#cost', variant: 'ghost', className: 'svc-hero__cta' })}
      </div>
    </div>
    <div class="svc-panel">
      <p class="eyebrow eyebrow--live svc-panel__label">${service.short} at a glance</p>
      <div class="svc-panel__graph">${serviceGraph(ctx, service)}</div>
      <dl class="svc-panel__facts">
        ${facts.map((f) => html`<div class="svc-panel__fact" data-key="${f.key}"><dt>${f.k}</dt><dd>${f.v}</dd></div>`)}
      </dl>
    </div>
  </div>
</section>`;
}

// The hero's Book label: the service's own CTA wording when it books a call, else a plain one.
function bookLabel(service) {
  const href = service.cta && service.cta.href ? String(service.cta.href) : '';
  return href.startsWith('/book/') || href.startsWith('http') ? service.cta.label : 'Book a call';
}

// --- who it's for · what you get ---------------------------------------------------------------

function fit(service) {
  // The summary explains the deliverables, so it leads them (the hero keeps to two sentences).
  return html`<section class="section svc-fit" aria-label="Who it's for and what you get">
  <div class="container svc-fit__grid">
    <div class="svc-fit__col" id="who">
      ${sectionHeader({ eyebrow: "Who it's for", title: 'Sound familiar?', id: 'who-title', className: 'svc-fit__header' })}
      <ul class="svc-who" role="list" aria-labelledby="who-title">
        ${service.forWho.map((line, i) => html`<li class="svc-who__item"><span class="svc-who__num" aria-hidden="true">${pad(i + 1)}</span><span class="svc-who__text">${line}</span></li>`)}
      </ul>
    </div>
    <div class="svc-fit__col" id="get">
      ${sectionHeader({ eyebrow: 'What you get', title: 'What you walk away with.', lede: service.summary, id: 'get-title', className: 'svc-fit__header' })}
      <ul class="svc-get" role="list" aria-labelledby="get-title">
        ${service.deliverables.map((line) => html`<li class="svc-get__item"><span class="svc-get__tick" aria-hidden="true"></span><span>${line}</span></li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- how it works ------------------------------------------------------------------------------

function how(service) {
  const n = service.steps.length;
  return html`<section class="section section--band svc-how" id="how" aria-labelledby="how-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'How it works', title: `${NUMBER_WORDS[n] || n} steps. No surprises.`, id: 'how-title' })}
    <ol class="svc-steps" role="list" data-count="${n}">
      ${service.steps.map((s, i) => html`<li class="svc-step">
        <span class="svc-step__num" aria-hidden="true">${pad(i + 1)}</span>
        <h3 class="h3 svc-step__title"><span class="visually-hidden">Step ${i + 1}: </span>${s.title}</h3>
        <p class="svc-step__body">${nobreak(s.body)}</p>
      </li>`)}
    </ol>
  </div>
</section>`;
}

// --- proof -------------------------------------------------------------------------------------

function proof(ctx, service, { photos = [] } = {}) {
  // A case whose link is this very page (the Third Strand site on Websites) is shown without
  // its link: a link would only reload the page.
  const items = ctx.data.proofForService(service.slug);
  const pics = photos.map((key) => ctx.data.photos.find((p) => p.key === key)).filter(Boolean);
  const band = pics.length ? html`<div class="svc-proof__photos">${photoBand(pics)}</div>` : null;
  if (items.length) {
    // workNote ('Built at Domo and through independent consulting.') travels with Domo-era work
    // only; a page whose proof is all client work (Websites) must not attribute it to Domo.
    const domo = items.some((w) => w.client === 'Domo');
    return html`<section class="section svc-proof" id="proof" aria-labelledby="proof-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Proof', title: domo ? 'Work that shipped.' : 'Real work, not mockups.', lede: domo ? ctx.data.workNote : null, id: 'proof-title' })}
    <div class="svc-proof__grid" data-count="${items.length}">
      ${items.map((item) => workCard(item, { level: 3, link: item.href !== service.url }))}
    </div>
    ${band}
    <p class="svc-proof__more">${linkArrow({ label: 'See all work', href: '/work/' })}</p>
  </div>
</section>`;
  }
  // No real case for this service yet: the legacy track record, never an invented result.
  return html`<section class="section svc-proof" id="proof" aria-labelledby="proof-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Track record', title: 'Numbers, not adjectives.', lede: 'No case study for this service yet. Here is the record behind it.', id: 'proof-title' })}
    ${proofBand(ctx.data.stats)}
    ${band}
    <div class="svc-proof__logos">${logoStrip(ctx.data.logos, { label: 'Built for', note: ctx.data.logosNote })}</div>
  </div>
</section>`;
}

// --- what it costs -----------------------------------------------------------------------------

function cost(ctx, service) {
  return html`<section class="section section--band svc-cost" id="cost" aria-labelledby="cost-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'What it costs', title: 'Priced before we start.', lede: 'Published ranges, then one fixed price for your scope.', id: 'cost-title' })}
    ${priceCards(rowsFor(ctx, service), { level: 3 })}
    <ul class="svc-guarantees" role="list" aria-label="Guarantees" data-count="${ctx.data.guaranteesFor(service.slug).length}">
      ${ctx.data.guaranteesFor(service.slug).map((g) => html`<li class="svc-guarantee">
        <span class="svc-guarantee__icon" aria-hidden="true"></span>
        <div class="svc-guarantee__copy"><p class="svc-guarantee__title">${g.title}</p><p class="svc-guarantee__body">${g.body}</p></div>
      </li>`)}
    </ul>
    <div class="cluster cluster--lg svc-cost__more">
      ${button({ label: bookLabel(service), href: ctx.bookHref(service.slug), variant: 'primary', className: 'svc-cost__cta', attrs: { 'data-bottom-bar-yield': true } })}
      ${linkArrow({ label: 'See every price', href: '/pricing/' })}
    </div>
  </div>
</section>`;
}

// --- FAQ ---------------------------------------------------------------------------------------

function questions(ctx, service, { faqExtra = [] } = {}) {
  return html`<section class="section svc-faq" id="faq" aria-labelledby="faq-title">
  <div class="container svc-faq__grid">
    <div class="svc-faq__head">
      ${sectionHeader({ eyebrow: 'FAQ', title: 'Questions, answered.', lede: 'Still unsure? Twenty minutes on a call settles most of it.', id: 'faq-title' })}
      <p>${linkArrow({ label: 'Ask on a call', href: ctx.bookHref(service.slug) })}</p>
    </div>
    ${faq([...service.faq, ...faqExtra], { name: `faq-${service.slug}`, className: 'svc-faq__list' })}
  </div>
</section>`;
}

// --- related services · partner tie-in ---------------------------------------------------------

function more(ctx, service, { related = [], partners = null } = {}) {
  const list = related.map((slug) => ctx.data.serviceBySlug(slug)).filter((s) => s && s.slug !== service.slug).slice(0, 3);
  const bench = partners && partners.slugs ? partners.slugs.map((slug) => ctx.data.partnerBySlug(slug)).filter(Boolean) : [];
  if (!list.length && !bench.length) return null;
  return html`<section class="section svc-more" aria-label="Related services and partners">
  <div class="container stack stack--2xl">
    ${list.length ? html`<div class="svc-related" id="related">
      ${sectionHeader({ eyebrow: 'Keep exploring', title: 'Often paired with.', id: 'related-title' })}
      ${relatedServices(list, { level: 3 })}
    </div>` : null}
    ${bench.length ? html`<div ${attrs({ class: 'svc-partners', id: 'partners', 'data-count': bench.length })}>
      <div class="svc-partners__copy">
        <p class="eyebrow svc-partners__eyebrow">Partner bench</p>
        <h2 class="h2" id="partners-title">${partners.title}</h2>
        ${partners.lede ? html`<p class="svc-partners__lede">${partners.lede}</p>` : null}
        <p>${linkArrow({ label: 'Meet the partner bench', href: '/partners/' })}</p>
      </div>
      <div class="svc-partners__cards">${bench.map((p) => partnerCard(p, { level: 3 }))}</div>
    </div>` : null}
  </div>
</section>`;
}

// --- page --------------------------------------------------------------------------------------

// Closing titles where the 24-hour quote is one of only two promises (training, hackathons,
// consulting): a quote title would repeat the tick under it, so the title names the outcome and
// both promises show. Build services keep the quote title and show the other two promises.
const CLOSING_TITLES = {
  'ai-training': 'Your team, fluent in a day.',
  hackathons: 'Working prototypes in two days.',
  consulting: 'Your AI plan, in two weeks.',
};

function closing(ctx, service) {
  const promises = ctx.data.guaranteesFor(service.slug);
  const quoteTitle = promises.length > 2 || !CLOSING_TITLES[service.slug];
  return ctaBand({
    title: quoteTitle ? 'Your fixed quote, in 24 hours.' : CLOSING_TITLES[service.slug],
    lede: 'Bring one problem to a 20-minute call. Leave with a clear next step.',
    primary: { label: bookLabel(service), href: ctx.bookHref(service.slug) },
    // One CTA per block (REDESIGN.md §3); SaaS replacement keeps its calculator as the warm path.
    secondary: service.slug === 'saas-replacement' ? { label: 'Run your numbers', href: '/replace/' } : null,
    id: 'cta-title',
    service: service.slug,
    omit: quoteTitle ? ['quote-24h'] : [],
  });
}

export function servicePage(ctx, service, opts = {}) {
  if (!service) throw new Error('servicePage(): unknown service');
  return html`<div class="svc" ${attrs({ 'data-service': service.slug })}>
${hero(ctx, service, opts)}
${fit(service)}
${how(service)}
${opts.extra ? opts.extra(ctx, service) : null}
${proof(ctx, service, opts)}
${cost(ctx, service)}
${questions(ctx, service, opts)}
${more(ctx, service, opts)}
${closing(ctx, service)}
</div>`;
}

// Rich hub card for /services/ (accent, headline, subline, three deliverables, entry price).
export function serviceTile(ctx, service, { level = 2, index = 0 } = {}) {
  const h = level === 3 ? html`h3` : html`h2`;
  const first = rowsFor(ctx, service)[0];
  const price = fromPrice(service, ctx.data.pricing);
  return html`<article ${attrs({ class: 'card card--service svc-tile', 'data-service': service.slug, id: `svc-${service.slug}` })}>
  <div class="svc-tile__head">
    <p class="eyebrow card__eyebrow svc-tile__eyebrow">${service.short}</p>
    <span class="svc-tile__num" aria-hidden="true">${pad(index + 1)}</span>
  </div>
  <${h} class="h3 card__title svc-tile__title"><span class="visually-hidden">${service.name}: </span>${service.headline}</${h}>
  <p class="card__text svc-tile__sub">${nobreak(service.subline)}</p>
  <ul class="svc-tile__list" role="list">
    ${service.deliverables.slice(0, 3).map((d) => html`<li><span class="svc-get__tick" aria-hidden="true"></span><span>${d}</span></li>`)}
  </ul>
  <div class="card__foot svc-tile__foot">
    ${price ? html`<p class="svc-tile__price"><span class="svc-tile__amount">${price}</span>${first && first.timeline ? html`<span class="svc-tile__time">${first.timeline}</span>` : null}</p>` : null}
    <a class="link-arrow card__link svc-tile__link" href="${service.url}">${service.name}</a>
  </div>
</article>`;
}
