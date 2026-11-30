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

import { html } from '../lib/html.mjs';
import { button, sectionHead, linkArrow, logoStrip, notes, steps } from '../components/ui.mjs';
import { partnerCard, ctaBand, serviceIndex } from '../components/sections.mjs';
import { servicePage, serviceTerm, linkedText } from '../components/service-page.mjs';
import { figureScenes } from '../figs/service-figs.mjs';
import { services, serviceBySlug, priceFor, callLabel, guarantees } from '../data/index.mjs';

// --- page config ---------------------------------------------------------------------------------
// Titles get " — Will West" from the generator; COPY-V2 B4 keeps the Week 2 titles except AI
// training. Descriptions are B4 verbatim (≤ 155 characters, checked below).

function proseMinimum(key) {
  const { price } = priceFor(key);
  if (price.unit === 'quote') throw new Error(`Expected a numeric offer for ${key} in service metadata`);
  return `$${price.min.toLocaleString('en-US')}${price.unit === 'month' ? ' a month' : ''}`;
}

const PAGES = {
  websites: {
    title: 'Website build and management',
    description: `A custom website from ${proseMinimum('launch-site')}, live on your domain in two to three weeks, then hosted, updated and edited on a monthly plan from ${proseMinimum('managed-site')}.`,
    related: ['agentic-workflows', 'saas-replacement', 'consulting'],
  },
  'forward-deployed-engineering': {
    title: 'Forward deployed engineering',
    description: `Will West builds AI inside your systems and through your security review: a one-week Idea Sprint from ${proseMinimum('idea-sprint')}, production in one to four weeks.`,
    related: ['agentic-workflows', 'saas-replacement', 'ai-training'],
  },
  'agentic-workflows': {
    title: 'Agentic workflow optimization',
    description: `AI agents for the handoffs, approvals and copy-paste nobody documented: a workflow audit plus one agent in production, from ${proseMinimum('workflow-audit')} in two to three weeks.`,
    related: ['forward-deployed-engineering', 'ai-training', 'consulting'],
  },
  'saas-replacement': {
    title: 'SaaS replacement: custom apps you own',
    description: `Replace a per-seat SaaS tool with a custom app you own, from ${proseMinimum('saas-replacement-app')} in three to six weeks, or learn from your own numbers that it is worth keeping.`,
    related: ['forward-deployed-engineering', 'agentic-workflows', 'consulting'],
  },
  'ai-training': {
    title: 'AI training for teams of up to 200',
    description: `Hands-on AI training on your own tools for up to 200 people. Team sessions start at ${proseMinimum('training-team')} for a team of up to 25.`,
    related: ['hackathons', 'agentic-workflows', 'consulting'],
  },
  hackathons: {
    title: 'AI hackathon hosting',
    description: `AI hackathons where your teams build working prototypes on real data in one or two days, hosted by Will West, from ${proseMinimum('hackathon')} including prep.`,
    related: ['ai-training', 'forward-deployed-engineering', 'agentic-workflows'],
  },
  consulting: {
    title: 'AI consulting: a fixed-price plan in two weeks',
    description: `AI consulting from the person who writes the code: a two-week strategy sprint from ${proseMinimum('strategy-sprint')}, with ranked opportunities, costs and a written 90-day plan.`,
    related: ['forward-deployed-engineering', 'agentic-workflows', 'saas-replacement'],
  },
};

for (const [slug, p] of Object.entries(PAGES)) {
  if (!serviceBySlug(slug)) throw new Error(`services.mjs: unknown service "${slug}"`);
  if (p.description.length > 155) throw new Error(`services.mjs: ${slug} description is ${p.description.length} characters (max 155)`);
}

// --- /services/ hub (ART-DIRECTION.md 13.2, COPY-V2 D) -------------------------------------------

const HUB = {
  label: 'Services',
  title: 'Seven services, each with a published price',
  lede: 'Every service starts with a fixed offer you can read before calling.',
  terms: { title: 'Service terms' },
  start: {
    title: "Where to start if you're not sure",
    // D3 body, split at its two conditions; the named sprint links to its service page.
    paths: [
      { if: 'If the question is whether an idea works on your data,', then: 'start with a one-week Idea Sprint for a working prototype, the risks in writing and a fixed quote for the build.', label: 'one-week Idea Sprint', slug: 'forward-deployed-engineering' },
      { if: 'If the question is where AI fits at all,', then: 'start with the two-week strategy sprint.', label: 'two-week strategy sprint', slug: 'consulting' },
    ],
    steps: [
      { body: 'Tell me the workflow, where its data lives and who will own it.' },
      { body: "I'll say which service fits, or that none does yet." },
      { body: 'If one fits, I write down what the first piece of work covers.' },
    ],
  },
  credits: "Who I've built for",
  partners: { title: 'Offered through partners', lede: 'Card processing, private model inference and a team for BI and heavier builds.' },
  letter: {
    salutation: 'To whoever owns the problem,',
    title: 'Tell me about the workflow.',
    lede: 'Start with the handoff that takes the most time.',
  },
};

function hubOpening(ctx) {
  // One terms block in source order after the offers. The wide grid places it beside the title.
  const scoped = [...guarantees.filter((g) => !g.scope), ...guarantees.filter((g) => g.scope)]
    .map((g) => ({ ...serviceTerm(g), scope: g.scope || 'Every service' }));
  return html`<div class="container svc-hub__grid">
    <header class="svc-hub__text">
      <p class="meta svc-hub__dateline">${HUB.label}</p>
      <h1 class="h1 svc-hub__title" id="hub-title">${HUB.title}</h1>
      <p class="lede svc-hub__lede">${HUB.lede}</p>
      <div class="svc-hero__actions">
        ${button({ label: callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', className: 'svc-hero__prices' })}
      </div>
    </header>
    <section class="svc-hub__sheets" id="all" aria-labelledby="all-title">
      <h2 class="visually-hidden" id="all-title">All seven services</h2>
      ${serviceIndex(ctx, { variant: 'sheet', level: 3, className: 'svc-hub__idx' })}
    </section>
    <aside class="svc-hub__terms" aria-labelledby="terms-title">
      <h2 class="svc-hub__terms-title" id="terms-title">${HUB.terms.title}</h2>
      ${notes(scoped, { className: 'svc-hub__notes' })}
    </aside>
  </div>`;
}

// D3: two paths split by a hairline, the three steps under both, then the call.
function hubStart(ctx) {
  const consulting = serviceBySlug('consulting');
  return html`<section class="section svc-start" aria-labelledby="start-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: HUB.start.title, id: 'start-title', className: 'svc-start__head' })}
    <div class="svc-start__paths">
      ${HUB.start.paths.map((p) => html`<p class="svc-start__path"><strong class="svc-start__if">${p.if}</strong> ${linkedText(p.then, { label: p.label, href: serviceBySlug(p.slug).url }, { className: 'svc-start__link svc-link' })}</p>`)}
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
${hubOpening(ctx)}
${hubStart(ctx)}
${hubCredits(ctx)}
${hubPartners(ctx)}
${ctaBand({
    salutation: HUB.letter.salutation,
    title: HUB.letter.title,
    lede: HUB.letter.lede,
    primary: { label: callLabel('a 20-minute call'), href: ctx.bookHref() },
    id: 'letter-title',
    omit: guarantees.map((g) => g.key),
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
