// Home. REDESIGN.md §7: hero graph · logo strip · service router · proof numbers · featured work ·
// Replace SaaS teaser · training & hackathons band · partner bench · pricing preview · final CTA.
//
// The hero works in two modes:
//  - static (no WebGL, Save-Data, reduced motion, or before the scene loads): .hero-nodes is a
//    tidy grid of service-coloured chips inside the "control panel" (.hero__panel);
//  - live: the controlroom scene renders into .hero-fx, sets html.fx, and moves each
//    <a data-node> over its node with el.style.transform (styles/60-fx.css, fx builder).
// The <h1> is the LCP element in both modes.
//
// Below the hero every section is plain HTML (styles/50-home.css, shared blocks from
// components/sections.mjs + styles/55-sections.css). [data-reveal] blocks fade up once when
// client/home-reveal.js runs and motion is allowed; without it they are simply visible.
// Copy follows REDESIGN.md §3; every fact comes from src/data (facts policy §2).

import { html, attrs, nobreak } from '../lib/html.mjs';
import { sectionHeader, logoStrip, linkArrow, button } from '../components/ui.mjs';
import { fromPrice, workCard, partnerCard, ctaBand, proofBand, photoBand } from '../components/sections.mjs';

const HERO = {
  eyebrow: 'Applied AI & forward deployed engineering',
  headline: 'Your business, running itself.',
  subline: 'Agents, apps and training that cut cost in weeks, not quarters.',
  primary: 'Book a 20-min call',
  secondary: { label: 'See what it costs', href: '/pricing/' },
};

function hero(ctx) {
  const copy = { ...HERO, ...pick(ctx.site.hero) };
  const services = ctx.data.services || [];
  // The two legacy headline claims, in the first screen (text only, so LCP stays the <h1>).
  const claims = (ctx.data.headlineStats || []).map((st) => ({ value: st.value, label: String(st.label).split(',')[0] }));
  return html`<section class="hero" data-fx-scope aria-labelledby="hero-title">
  <div class="container hero__inner">
    <div class="hero__copy">
      <p class="eyebrow hero__eyebrow">${copy.eyebrow}</p>
      <h1 class="display hero__title" id="hero-title">${copy.headline}</h1>
      <p class="lede hero__lede">${copy.subline}</p>
      <div class="hero__ctas">
        <a class="btn btn--primary hero__cta" href="${ctx.bookHref()}" data-bottom-bar-yield>${copy.primary}</a>
        <a class="btn btn--ghost hero__cta" href="${copy.secondary.href}">${copy.secondary.label}</a>
      </div>
      ${claims.length ? html`<p class="hero__proof">${claims.map((c, i) => html`${i ? html`<span class="hero__proof-sep" aria-hidden="true"> · </span>` : null}<span class="hero__proof-item"><strong class="hero__proof-v">${c.value}</strong> ${c.label}</span>`)}</p>` : null}
    </div>
    <div class="hero__panel">
      <div class="fx-host hero-fx" data-fx="controlroom" aria-hidden="true"></div>
      <p class="eyebrow eyebrow--live hero__panel-label" aria-hidden="true">${services.length} services online</p>
      <nav class="hero-nodes" aria-label="Services">
        ${services.map((s) => html`<a ${attrs({ class: 'hero-node', href: s.url, 'data-node': s.slug, 'data-service': s.slug, 'data-color': s.color })}><span class="hero-node__dot" aria-hidden="true"></span><span class="hero-node__label">${s.short || s.name}</span></a>`)}
      </nav>
    </div>
  </div>
</section>`;
}

// site.hero (content data) may override the copy; its CTA hrefs are ignored on purpose:
// Book goes through ctx.bookHref() so site.bookingUrl is honoured everywhere.
function pick(h) {
  if (!h) return {};
  const out = {};
  if (h.headline) out.headline = h.headline;
  if (h.subline) out.subline = h.subline;
  if (h.primary && h.primary.label) out.primary = h.primary.label;
  if (h.secondary && h.secondary.label && h.secondary.href) out.secondary = { label: h.secondary.label, href: h.secondary.href };
  return out;
}

// --- shared bits -----------------------------------------------------------------------------

// Section head: eyebrow, h2 and lede on the left; an optional "See all" link that sits on the
// right from 1024px and under the lede below it.
function head({ id, eyebrow, title, lede = null, link = null, align = 'start' }) {
  return html`<div class="${align === 'center' ? 'home-head home-head--center' : 'home-head'}" data-reveal>
  ${sectionHeader({ eyebrow, title, lede, id, className: 'home-head__text', align })}
  ${link ? html`<p class="home-head__link">${linkArrow(link)}</p>` : null}
</div>`;
}

// --- 1. Logo strip ---------------------------------------------------------------------------
// Honest label: organisations Will has built for (legacy "Who I've built for"), and the legacy
// note travels with the logos.
function logos(ctx) {
  const { logos: list = [], logosNote } = ctx.data;
  if (!list.length) return null;
  return html`<section class="section--tight home-logos" aria-label="Organisations Will has built for">
  <div class="container">
    ${logoStrip(list, { label: 'Built for teams at', note: logosNote, marquee: true, className: 'home-logos__strip' })}
  </div>
</section>`;
}

// --- 2. Service router -----------------------------------------------------------------------
// Seven services in their accent colours. Forward deployed engineering leads (featured): it is
// the practice the rest of the site is built around. The featured card also carries the legacy
// "How I work" numbers (proof.mjs `process`).
const FEATURED_SERVICE = 'forward-deployed-engineering';

// Card: name, outcome headline, subline (from 640px), then a foot with the entry price and a
// round "go" control. The control is the card's one link (named by the full service name) and
// stretches over the whole card.
function routerCard(s, ctx, featured) {
  const price = fromPrice(s, ctx.data.pricing);
  const process = featured ? ctx.data.process || [] : [];
  return html`<li ${attrs({ class: featured ? 'router__item router__item--featured' : 'router__item' })}>
  <article ${attrs({ class: featured ? 'card card--service router-card router-card--featured' : 'card card--service router-card', 'data-service': s.slug })}>
    <div class="router-card__main">
      <p class="eyebrow card__eyebrow router-card__name">${featured ? s.name : s.short || s.name}</p>
      <h3 class="h3 card__title router-card__title"><span class="visually-hidden">${s.name}: </span>${s.headline}</h3>
      <p class="card__text router-card__text">${nobreak(s.subline)}</p>
    </div>
    ${process.length ? html`<ul class="router-card__process" role="list" aria-label="How fast it moves">${process.map((p) => html`<li><span class="router-card__process-v">${nobreak(p.value)}</span> <span class="router-card__process-l">${p.label}</span></li>`)}</ul>` : null}
    <div class="card__foot router-card__foot">
      ${price ? html`<p class="router-card__price">${price}</p>` : null}
      <a class="card__link router-card__link" href="${s.url}"><span class="visually-hidden">${s.name}</span><svg class="router-card__go" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </div>
  </article>
</li>`;
}

function router(ctx) {
  const services = ctx.data.services || [];
  const featured = services.find((s) => s.slug === FEATURED_SERVICE);
  const ordered = featured ? [featured, ...services.filter((s) => s !== featured)] : services;
  return html`<section class="section home-router" aria-labelledby="router-title">
  <div class="container">
    ${head({
      id: 'router-title',
      eyebrow: 'Services',
      title: 'What do you need?',
      lede: 'Pick the outcome. Every quote is fixed, in writing, within 24 hours.',
      link: { label: 'All services', href: '/services/' },
    })}
    <ul class="router" role="list" data-reveal="stagger">
      ${ordered.map((s) => routerCard(s, ctx, s === featured))}
    </ul>
  </div>
</section>`;
}

// --- 3. Proof numbers ------------------------------------------------------------------------
// The strongest numbers lead (the legacy hero claims: 200+ apps, 100+ enterprises), then the
// industries and the time to production. 67 and 100s stay in the lede, on the work cards and /about/.
function proof(ctx) {
  const stats = ctx.data.stats || [];
  const row = [...(ctx.data.headlineStats || []), stats[2], stats[3]].filter(Boolean);
  return html`<section class="section section--band home-proof" aria-labelledby="proof-title">
  <div class="container">
    ${head({ id: 'proof-title', eyebrow: 'Proof', title: 'Numbers, not adjectives.', lede: 'A delivery practice of 67, built from zero. Hundreds trained across departments and customer teams.' })}
    <div data-reveal="stagger-list">${proofBand(row)}</div>
  </div>
</section>`;
}

// --- 4. Featured work ------------------------------------------------------------------------
function featuredWork(ctx) {
  const items = (ctx.data.work || []).filter((w) => w.featured).slice(0, 3);
  if (!items.length) return null;
  return html`<section class="section home-work" aria-labelledby="work-title">
  <div class="container">
    ${head({
      id: 'work-title',
      eyebrow: 'Featured work',
      title: 'Work you can check.',
      lede: `A keynote build, a live audit and a small-business site. ${ctx.data.workNote}`,
      link: { label: 'See all work', href: '/work/' },
    })}
    <ul class="home-work__grid" role="list" data-reveal="stagger">
      ${items.map((w) => html`<li class="home-work__item">${workCard(w, { level: 3 })}</li>`)}
    </ul>
  </div>
</section>`;
}

// --- 5. Replace SaaS teaser ------------------------------------------------------------------
// CSS-only stand-in for the Week 3 `bricks` scene: rented tools (the /replace/ playbook
// categories) settle into one owned block. Decorative: the copy carries the meaning.
const BRICK_LABELS = { crm: 'CRM', projects: 'Tasks', forms: 'Forms', reporting: 'Dashboards', helpdesk: 'Help desk', scheduling: 'Booking' };

function saasTeaser(ctx) {
  const s = (ctx.data.services || []).find((x) => x.slug === 'saas-replacement');
  const bricks = (ctx.data.saasPlaybooks || []).map((p) => BRICK_LABELS[p.key] || p.category).slice(0, 6);
  return html`<section class="section home-saas" data-service="saas-replacement" aria-labelledby="saas-title">
  <div class="container">
    <div class="saas-teaser">
      <div class="saas-teaser__copy" data-reveal>
        <p class="eyebrow">Replace SaaS</p>
        <h2 class="h1 saas-teaser__title" id="saas-title">${s ? s.headline : 'Stop renting your software.'}</h2>
        <p class="lede saas-teaser__line">${nobreak(s ? s.subline : 'One custom app. No per-seat tax.')}</p>
        <div class="saas-teaser__cta">${button({ label: 'Replace a tool', href: '/replace/', icon: 'arrow' })}</div>
      </div>
      <div class="saas-teaser__visual" data-scene-slot="bricks" data-reveal>
        <div class="bricks" aria-hidden="true">
          <p class="bricks__label"><span>Today</span><span class="bricks__label-meta">rented, per seat</span></p>
          <ul class="bricks__stack" role="list">
            ${bricks.map((b, i) => html`<li class="brick" data-brick="${i + 1}"><span class="brick__name">${b}</span><span class="brick__tag">/seat</span></li>`)}
          </ul>
          <div class="bricks__merge"><span class="bricks__pulse"></span></div>
          <div class="bricks__block">
            <p class="bricks__block-name">One app you own</p>
            <ul class="bricks__block-meta" role="list">${['Your code', 'Your data', 'No per-seat tax'].map((t) => html`<li><span class="bricks__tick"></span>${t}</li>`)}</ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

// --- 6. Training & hackathons ----------------------------------------------------------------
// Real field photos with their legacy captions. Capacity "up to 200 people per session" is
// Will's stated capacity (REDESIGN.md §1); "Hundreds trained" is the legacy proof line.
const TRAINING_PHOTOS = ['training', 'workshop', 'logisteed', 'mainstage'];

function training(ctx) {
  const intro = ctx.data.trainingIntro || {};
  const photos = TRAINING_PHOTOS.map((k) => (ctx.data.photos || []).find((p) => p.key === k)).filter(Boolean);
  // Values from training.mjs / pricing.mjs (capacity, the training and hackathon timelines).
  const facts = [
    { value: `Up to ${intro.capacity || 200}`, label: 'people per session, hands-on' },
    { value: 'Half or full day', label: 'on site or remote, built on your tools' },
    { value: '1–2 days', label: 'from idea to working prototype at a hackathon' },
  ];
  // Phones and tablets: copy, facts, photos, CTA. From 1024px: copy, facts and CTA on the left,
  // the photos as a 2×2 wall on the right.
  return html`<section class="section section--band home-training" data-service="ai-training" aria-labelledby="training-title">
  <div class="container home-training__layout">
    <div class="home-training__copy">
      ${head({
        id: 'training-title',
        eyebrow: 'Training & hackathons',
        title: intro.headline || '200 people. One day. Fluent.',
        lede: `${intro.subline || 'Hands-on training for teams of 10 to 200.'} Hackathons where your teams build working prototypes.`,
      })}
      <div data-reveal="stagger-list"><ul class="home-training__facts" role="list">
        ${facts.map((f) => html`<li class="home-training__fact"><span class="home-training__fact-v">${f.value}</span> <span class="home-training__fact-l">${f.label}</span></li>`)}
      </ul></div>
    </div>
    <div class="home-training__photos" data-reveal>${photoBand(photos, { sizes: '(min-width: 1024px) 280px, (min-width: 768px) 25vw, 50vw' })}</div>
    <div class="home-training__cta" data-reveal>
      ${button({ label: 'See training and hackathons', href: '/training/', icon: 'arrow' })}
    </div>
  </div>
</section>`;
}

// --- 7. Partner bench ------------------------------------------------------------------------
const BENCH = ['blue-finch', 'go-ai', 'clearsquare'];

function partnersBench(ctx) {
  const list = BENCH.map((slug) => (ctx.data.partners || []).find((p) => p.slug === slug)).filter(Boolean);
  if (!list.length) return null;
  return html`<section class="section home-partners" aria-labelledby="partners-title">
  <div class="container">
    ${head({
      id: 'partners-title',
      eyebrow: 'Partner bench',
      title: 'Beyond the build: three partners.',
      lede: 'Card payments, AI models run privately, and BI work, offered through partners.',
      link: { label: 'Meet the partners', href: '/partners/' },
    })}
    <ul class="home-partners__grid partner-rows" role="list" data-reveal="stagger">
      ${list.map((p) => html`<li class="home-partners__item">${partnerCard(p, { level: 3, cta: 'page' })}</li>`)}
    </ul>
  </div>
</section>`;
}

// --- 8. Pricing preview ----------------------------------------------------------------------
// Every service's entry offer as one price board: offer, range and timeline (the router above
// shows only "From"), each row a link to that service's prices. Promises: the Day-1 checkpoint
// with its scope named (it holds for builds only) and the 24-hour quote.
function pricingPreview(ctx) {
  const services = ctx.data.services || [];
  const rows = services
    .map((s) => ({ s, row: (ctx.data.pricing || []).find((p) => p.key === s.pricingKeys[0]) }))
    .filter((x) => x.row);
  const promises = (ctx.data.guarantees || []).filter((g) => g.key === 'day-one' || g.key === 'quote-24h');
  return html`<section class="section section--band home-pricing" aria-labelledby="pricing-title">
  <div class="container">
    ${head({
      id: 'pricing-title',
      eyebrow: 'Pricing',
      title: 'Prices on the page.',
      lede: 'Every service, priced up front. Scope and price fixed in writing before work starts.',
      link: { label: 'See all pricing', href: '/pricing/' },
    })}
    <ul class="price-board" role="list" data-reveal="stagger">
      ${rows.map(({ s, row }) => html`<li class="price-board__item"><a class="price-board__row" href="${s.url}#cost" data-service="${s.slug}">
        <span class="price-board__service"><span class="price-board__dot" aria-hidden="true"></span>${s.short || s.name}</span>
        <span class="price-board__offer">${row.offer}</span>
        <span class="price-board__price">${nobreak(row.priceLabel)}</span>
        <span class="price-board__time">${nobreak(row.timeline)}</span>
      </a></li>`)}
    </ul>
    <ul class="home-pricing__promises" role="list" data-reveal="stagger">
      ${promises.map((g) => html`<li class="home-promise"><svg class="home-promise__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="home-promise__text"><h3 class="home-promise__title">${g.scope ? `${g.title} on ${g.scope.toLowerCase()}` : g.title}</h3><p class="home-promise__body">${g.body}</p></div></li>`)}
    </ul>
  </div>
</section>`;
}

// --- 9. Final CTA ----------------------------------------------------------------------------
function finalCta(ctx) {
  return ctaBand({
    id: 'cta-title',
    eyebrow: ctx.site.replyNote || null,
    title: 'Your fixed quote, in 24 hours.',
    lede: 'Bring one problem to a 20-minute call. Leave with a clear next step.',
    primary: { label: 'Book a 20-min call', href: ctx.bookHref() },
    omit: ['quote-24h'],
  });
}

export default {
  path: '/',
  title: 'Will West — Applied AI & forward deployed engineering',
  description:
    'Agents, apps and training that cut cost in weeks, not quarters. Forward deployed engineering from Phoenix, with fixed quotes within 24 hours.',
  scenes: ['controlroom'],
  opsMeter: true,
  bodyClass: 'page-home',
  render(ctx) {
    return html`${hero(ctx)}
${logos(ctx)}
${router(ctx)}
${proof(ctx)}
${featuredWork(ctx)}
${saasTeaser(ctx)}
${training(ctx)}
${partnersBench(ctx)}
${pricingPreview(ctx)}
${finalCta(ctx)}`;
  },
};
