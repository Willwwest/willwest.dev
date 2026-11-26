// Services: the /services/ hub, the six /services/<slug>/ pages and /consulting/ (Business
// consulting keeps its legacy URL for search). One module, an array of page objects. The page
// template is src/components/service-page.mjs; styles in styles/51-services.css.
//
// /consulting/ replaces the hand-written legacy page at the same path: the generator writes every
// module path, so consulting/index.html is overwritten in place (it then carries the generator
// marker). Its still-true answers live in services.mjs (consulting.inside, COPY-V2 E7).
//
// Words: COPY-V2.md D (hub) and E (service pages), B4 (meta descriptions). Layout: ART-DIRECTION.md
// 13.2 (hub) and 13.3 (template). Facts policy (REDESIGN.md section 2): every number and claim comes
// from src/data; prices only from pricing.mjs.

import { html, nobreak } from '../lib/html.mjs';
import { button, sectionHead, linkArrow, logoStrip, notes, steps } from '../components/ui.mjs';
import { partnerCard, ctaBand, serviceIndex } from '../components/sections.mjs';
import { servicePage } from '../components/service-page.mjs';
import { figureScenes } from '../figs/service-figs.mjs';
import { services, serviceBySlug, priceFor, callLabel, guarantees } from '../data/index.mjs';

// --- page config ---------------------------------------------------------------------------------
// Titles get " — Will West" from the generator; COPY-V2 B4 keeps the Week 2 titles except AI
// training. Descriptions are B4 verbatim (≤ 155 characters, checked below).

const PAGES = {
  websites: {
    title: 'Website build and management',
    description: 'A custom website from $4,000, live on your domain in two to three weeks, then hosted, updated and edited on a monthly plan from $300 a month.',
    related: ['agentic-workflows', 'saas-replacement', 'consulting'],
  },
  'forward-deployed-engineering': {
    title: 'Forward deployed engineering',
    description: 'Will West builds AI inside your systems and through your security review: a one-week Idea Sprint from $2,000, production in one to four weeks.',
    related: ['agentic-workflows', 'saas-replacement', 'ai-training'],
  },
  'agentic-workflows': {
    title: 'Agentic workflow optimization',
    description: 'AI agents for the handoffs, approvals and copy-paste nobody documented: a workflow audit plus one agent in production, from $5,000 in two to three weeks.',
    related: ['forward-deployed-engineering', 'ai-training', 'consulting'],
  },
  'saas-replacement': {
    title: 'SaaS replacement: custom apps you own',
    description: 'Replace a per-seat SaaS tool with a custom app you own, from $10,000 in three to six weeks, or learn from your own numbers that it is worth keeping.',
    related: ['forward-deployed-engineering', 'agentic-workflows', 'consulting'],
  },
  'ai-training': {
    title: 'AI training for teams of up to 200',
    description: 'Hands-on AI training on your own tools for up to 200 people per session, half or full day, on site or remote, from $3,500 for a team of up to 25.',
    related: ['hackathons', 'agentic-workflows', 'consulting'],
  },
  hackathons: {
    title: 'AI hackathon hosting',
    description: 'AI hackathons where your teams build working prototypes on real data in one or two days, hosted by Will West, from $15,000 including prep.',
    related: ['ai-training', 'forward-deployed-engineering', 'agentic-workflows'],
  },
  consulting: {
    title: 'AI consulting: a fixed-price plan in two weeks',
    description: 'AI consulting from the person who writes the code: a two-week strategy sprint from $5,000, with ranked opportunities, costs and a written 90-day plan.',
    related: ['forward-deployed-engineering', 'agentic-workflows', 'saas-replacement'],
  },
};

// Every dollar figure in a description must be a service's entry price (pricing.mjs).
const FROM = (slug) => {
  const s = serviceBySlug(slug);
  return '$' + priceFor(s.pricingKeys[0]).price.min.toLocaleString('en-US');
};
for (const [slug, p] of Object.entries(PAGES)) {
  if (!serviceBySlug(slug)) throw new Error(`services.mjs: unknown service "${slug}"`);
  if (p.description.length > 155) throw new Error(`services.mjs: ${slug} description is ${p.description.length} characters (max 155)`);
  const figures = p.description.match(/\$\d{1,3}(?:,\d{3})*/g) || [];
  const allowed = new Set([FROM(slug), ...serviceBySlug(slug).pricingKeys.map((k) => '$' + priceFor(k).price.min.toLocaleString('en-US'))]);
  for (const f of figures) if (!allowed.has(f)) throw new Error(`services.mjs: ${slug} description names ${f}, not one of its pricing.mjs prices`);
}

// --- /services/ hub (ART-DIRECTION.md 13.2, COPY-V2 D) -------------------------------------------

const HUB = {
  label: 'Services',
  title: 'Seven services, each with a published price',
  lede: 'Every service starts with a fixed offer you can read before calling. Send a line about the project and you get a written, fixed quote within 24 hours; I read every message myself.',
  terms: { title: 'Terms on every service', lede: 'Two terms cover everything. The Day-1 checkpoint covers builds.' },
  start: {
    title: "Where to start if you're not sure",
    steps: [
      { body: 'Tell me the workflow, where its data lives and who will own it.' },
      { body: "I'll say which service fits, or that none does yet." },
      { body: 'If one fits, you get a written, fixed quote within 24 hours.' },
    ],
  },
  credits: "Who I've built for",
  partners: { title: 'Offered through partners', lede: 'Card processing, private model inference, and a team for BI and heavier builds.' },
  letter: {
    salutation: 'To whoever owns the problem,',
    title: 'Start with a 20-minute call.',
    lede: 'Or send one line about the project to quotes@willwest.dev and get a written, fixed quote within 24 hours.',
  },
};

function hubHero(ctx) {
  // Right column: D5 "Terms on every service", the three B2 guarantees as numbered notes with
  // their scope labels (Every build · Every service · Every service).
  const scoped = guarantees.map((g) => ({ title: g.title, body: g.body, scope: g.scope || 'Every service' }));
  return html`<section class="svc-hero svc-hero--hub" aria-labelledby="hub-title">
  <div class="container svc-hub__grid">
    <p class="meta svc-hub__dateline">${HUB.label}</p>
    <div class="svc-hub__text">
      <h1 class="h1 svc-hub__title" id="hub-title">${HUB.title}</h1>
      <p class="lede svc-hub__lede">${HUB.lede}</p>
      <div class="svc-hero__actions">
        ${button({ label: callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', className: 'svc-hero__prices' })}
      </div>
    </div>
    <aside class="svc-hub__terms" aria-labelledby="terms-title">
      <h2 class="svc-hub__terms-title" id="terms-title">${HUB.terms.title}</h2>
      <p class="svc-hub__terms-lede">${HUB.terms.lede}</p>
      ${notes(scoped, { className: 'svc-hub__notes' })}
    </aside>
  </div>
</section>`;
}

// D2: the seven sheets, one ruled row per service (serviceIndex sheet variant, WS3). The rows
// continue the hero on a 2px rule, so the section has no opener; a hidden h2 keeps the outline.
function hubSheets(ctx) {
  return html`<section class="svc-hub__sheets" id="all" aria-labelledby="all-title">
  <div class="container">
    <h2 class="visually-hidden" id="all-title">All seven services</h2>
    ${serviceIndex(ctx, { variant: 'sheet', level: 3, className: 'svc-hub__idx' })}
  </div>
</section>`;
}

// D3: two paths split by a hairline, the three steps under both, then the call.
function hubStart(ctx) {
  const idea = priceFor('idea-sprint');
  const sprint = priceFor('strategy-sprint');
  const fde = serviceBySlug('forward-deployed-engineering');
  const consulting = serviceBySlug('consulting');
  return html`<section class="section svc-start" aria-labelledby="start-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: HUB.start.title, id: 'start-title', className: 'svc-start__head' })}
    <div class="svc-start__paths">
      <p class="svc-start__path"><strong class="svc-start__if">If the question is whether an idea works on your data,</strong> start with a <a class="svc-start__link" href="${fde.url}">one-week Idea Sprint</a> (${nobreak(idea.priceLabel)}): a working prototype, the risks in writing and a fixed quote for the build.</p>
      <p class="svc-start__path"><strong class="svc-start__if">If the question is where AI fits at all,</strong> start with the <a class="svc-start__link" href="${consulting.url}">two-week strategy sprint</a> (${nobreak(sprint.priceLabel)}).</p>
    </div>
    <div class="svc-start__then">
      ${steps(HUB.start.steps, { className: 'svc-start__steps' })}
      <div class="svc-start__actions">
        ${button({ label: callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'Read about consulting', href: consulting.url })}
      </div>
    </div>
  </div>
</section>`;
}

// D4: the proof line, then the credits (8.11, logoStrip credits mode from WS1).
function hubCredits(ctx) {
  // "200+ AI applications in production across 100+ enterprises, from banks and insurers to
  // universities." (legacy hero claim, proof.mjs headlineStats; F-10: never "I built 200+")
  const [apps, firms] = ctx.data.headlineStats;
  return html`<section class="section svc-credits" aria-labelledby="credits-title">
  <div class="container">
    <p class="svc-credits__proof"><span class="svc-credits__num">${apps.value}</span> ${apps.label} across <span class="svc-credits__num">${firms.value}</span> ${firms.label}.</p>
    ${logoStrip(ctx.data.logos, { industries: ctx.data.industries, label: HUB.credits, note: ctx.data.logosNote, id: 'credits-title', className: 'svc-credits__strip' })}
  </div>
</section>`;
}

// D6: the partner bench as nameplate rows (partnerCard, WS3).
function hubPartners(ctx) {
  return html`<section class="section svc-bench" aria-labelledby="bench-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: HUB.partners.title, lede: HUB.partners.lede, note: 'Each quoted on request', id: 'bench-title', className: 'svc-bench__head' })}
    <ul class="nameplates svc-bench__plates" role="list">${ctx.data.partners.map((p) => html`<li class="nameplates__item">${partnerCard(p, { level: 3, cta: 'page' })}</li>`)}</ul>
  </div>
</section>`;
}

function hub(ctx) {
  return html`<div class="svc-hub">
${hubHero(ctx)}
${hubSheets(ctx)}
${hubStart(ctx)}
${hubCredits(ctx)}
${hubPartners(ctx)}
${ctaBand({
    salutation: HUB.letter.salutation,
    title: HUB.letter.title,
    lede: HUB.letter.lede,
    primary: { label: callLabel('a 20-minute call'), href: ctx.bookHref() },
    secondary: { label: 'See prices', href: '/pricing/' },
    id: 'letter-title',
    // promises: Day-1 refundable checkpoint on every build · Price fixed before work starts (D7)
    omit: ['quote-24h'],
  })}
</div>`;
}

// --- pages ---------------------------------------------------------------------------------------

const hubPage = {
  path: '/services/',
  title: 'Services: agents, apps, websites and AI training',
  description: 'Websites, forward deployed engineering, AI agents, SaaS replacement, AI training, hackathons and consulting from Will West, each with a published price.',
  section: '/services/',
  bodyClass: 'page-services',
  render: hub,
};

const servicePages = services.map((service) => {
  const config = PAGES[service.slug];
  if (!config) throw new Error(`services.mjs: no page config for "${service.slug}"`);
  const scenes = figureScenes(service);
  return {
    path: service.url,
    title: config.title,
    description: config.description,
    section: '/services/',
    bodyClass: 'page-service',
    ...(scenes.length ? { scenes } : {}),
    render: (ctx) => servicePage(ctx, ctx.data.serviceBySlug(service.slug), config),
  };
});

if (hubPage.description.length > 155) throw new Error(`services.mjs: hub description is ${hubPage.description.length} characters (max 155)`);

export default [hubPage, ...servicePages];
