// Services: the /services/ hub, the six /services/<slug>/ pages and /consulting/ (Business
// consulting keeps its legacy URL for search). One module, an array of page objects. The page
// template is src/components/service-page.mjs; styles in styles/51-services.css.
//
// /consulting/ replaces the hand-written legacy page at the same path: the generator writes every
// module path, so consulting/index.html is overwritten in place (it then carries the generator
// marker). Its still-true facts (what to bring, data access and security review, what the team
// takes over, what it costs to start) are folded into the "Inside your environment" section and
// the FAQ below.
//
// Facts policy (REDESIGN.md §2): every number and claim comes from src/data. Partner lines restate
// only the sentence REDESIGN.md §1 allows for each partner.

import { html, attrs } from '../lib/html.mjs';
import { button, sectionHeader, linkArrow, logoStrip } from '../components/ui.mjs';
import { fromPrice, partnerCard, ctaBand, proofBand } from '../components/sections.mjs';
import { servicePage, serviceTile } from '../components/service-page.mjs';
import { services, serviceBySlug, priceFor } from '../data/index.mjs';

// --- partner tie-ins (data sentences only) -----------------------------------------------------

const TIE_INS = {
  payments: {
    slugs: ['blue-finch'],
    title: 'Take card payments too.',
    lede: 'Selling on the new site? We offer card processing through Blue Finch.',
  },
  inference: {
    slugs: ['go-ai'],
    title: 'Need inference kept private?',
    lede: 'For models that must run locally or privately.',
  },
  team: {
    slugs: ['clearsquare'],
    title: 'Need a bigger team?',
    lede: 'For BI work, or a heavier build on a shorter timeline.',
  },
  engineering: {
    slugs: ['go-ai', 'clearsquare'],
    title: 'Bring in the bench.',
    lede: 'Run AI models privately, or add a team for heavier builds on a shorter timeline.',
  },
};

// --- per-page extras ---------------------------------------------------------------------------

// SaaS replacement has no shipped case study: show the replacement playbooks by category and
// when to keep the SaaS (services.mjs), and send numbers to the /replace/ calculator.
function saasPlaybooks(ctx) {
  return html`<section class="section svc-playbooks" id="playbooks" aria-labelledby="playbooks-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Replacement playbooks', title: 'What we replace first.', lede: 'Six categories, each with the signs to look for and what we build instead.', id: 'playbooks-title' })}
    <ul class="svc-playbooks__grid" role="list">
      ${ctx.data.saasPlaybooks.map((p) => html`<li class="card svc-playbook">
        <h3 class="h3 svc-playbook__title">${p.category}</h3>
        <dl class="svc-playbook__rows">
          <div class="svc-playbook__row"><dt>Signs</dt><dd>${p.signs}</dd></div>
          <div class="svc-playbook__row"><dt>We build</dt><dd>${p.build}</dd></div>
        </dl>
      </li>`)}
    </ul>
    <div class="svc-keep">
      <div class="svc-keep__copy">
        <h3 class="h3">Keep the SaaS when…</h3>
        <p class="svc-keep__lede">The audit says so plainly. Run your own numbers before you decide.</p>
        <p>${linkArrow({ label: 'Run your numbers', href: '/replace/' })}</p>
      </div>
      <ul class="svc-keep__list" role="list">
        ${ctx.data.keepSaasWhen.map((line) => html`<li><span class="svc-keep__mark" aria-hidden="true"></span><span>${line}</span></li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// /consulting/: the legacy page's still-true answers (legacy-source:consulting/index.html),
// rewritten to the copy voice. Facts unchanged.
function consultingInside() {
  const blocks = [
    {
      title: 'Bring one workflow.',
      body: 'Start with a workflow someone on your team owns, like an analyst checking dataflows or ops routing records. We work on the app and the connections, pipelines and permissions it needs.',
      link: { label: 'See the live pipeline audit', href: '/work/domo-ai-pipeline-audit/' },
    },
    {
      title: 'Security review, day one.',
      body: 'Your data and security owners join the first working session. We trace where records sit, which permissions apply and what blocked earlier attempts.',
    },
    {
      title: 'Reviewers see real software.',
      body: 'We build against those constraints from the start. Your reviewers judge working software in your own environment.',
    },
    {
      title: 'Your team takes it over.',
      body: 'During discovery we name who owns the workflow after launch. The build and handoff center on what those people need to run it.',
    },
  ];
  return html`<section class="section svc-inside" id="inside" aria-labelledby="inside-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Inside your environment', title: 'Built where your data lives.', lede: 'Advice from the person who builds, shaped by your data, permissions and reviewers.', id: 'inside-title' })}
    <ol class="svc-inside__grid" role="list">
      ${blocks.map((b, i) => html`<li class="svc-inside__item">
        <span class="svc-inside__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="h3 svc-inside__title">${b.title}</h3>
        <p class="svc-inside__body">${b.body}</p>
        ${b.link ? html`<p>${linkArrow(b.link)}</p>` : null}
      </li>`)}
    </ol>
  </div>
</section>`;
}

const idea = priceFor('idea-sprint');
const mvp = priceFor('mvp-build');
const CONSULTING_FAQ = [
  {
    q: 'What does it cost to start a build?',
    a: `A one-week Idea Sprint is ${idea.priceLabel}. An MVP build is ${mvp.priceLabel} over ${mvp.timeline}, scoped in writing before work starts.`,
  },
  {
    q: 'What does our team take over?',
    a: 'The application, running in your own systems. The build and handoff center on what its new owners need to operate it.',
  },
];

// --- page config -------------------------------------------------------------------------------
// Titles get " — Will West" from the generator. Descriptions stay ≤ 155 characters (checked below).

const PAGES = {
  websites: {
    title: 'Website build and management',
    description: 'A custom website for a one-time launch price, then hosted and managed for one monthly fee. Live in 2–3 weeks, with a fixed quote within 24 hours.',
    related: ['agentic-workflows', 'saas-replacement', 'consulting'],
    partners: TIE_INS.payments,
  },
  'forward-deployed-engineering': {
    title: 'Forward deployed engineering',
    description: 'An engineer builds AI inside your systems: a prototype on your real data in an afternoon, production in 1–4 weeks, through your security review.',
    related: ['agentic-workflows', 'saas-replacement', 'ai-training'],
    partners: TIE_INS.engineering,
  },
  'agentic-workflows': {
    title: 'Agentic workflow optimization',
    description: 'AI agents take the repeat work: handoffs, approvals and copy-paste between systems. A workflow audit plus one agent in production in 2–3 weeks.',
    related: ['forward-deployed-engineering', 'ai-training', 'consulting'],
    partners: TIE_INS.inference,
  },
  'saas-replacement': {
    title: 'SaaS replacement: custom apps you own',
    description: 'Replace per-seat SaaS with one custom app you own. A keep-or-replace call on your own numbers, a build in 3–6 weeks and your data migrated.',
    related: ['forward-deployed-engineering', 'agentic-workflows', 'consulting'],
    extra: saasPlaybooks,
  },
  'ai-training': {
    title: 'AI training for teams of 10 to 200',
    description: 'Hands-on AI training on the tools your teams already use, up to 200 people per session. Half or full day, on site or remote, with a playbook to keep.',
    related: ['hackathons', 'agentic-workflows', 'consulting'],
    photos: ['training', 'workshop', 'mainstage'],
  },
  hackathons: {
    title: 'AI hackathon hosting',
    description: 'Your teams build working AI prototypes on real data in one or two days. We run the room, and you keep every build.',
    related: ['ai-training', 'forward-deployed-engineering', 'agentic-workflows'],
  },
  consulting: {
    title: 'AI consulting: a fixed-price plan in two weeks',
    description: 'AI consulting from Will West: a ranked AI plan in two weeks, priced up front, with data access, security review and team handoff planned from day one.',
    eyebrow: 'AI & business consulting',
    related: ['forward-deployed-engineering', 'agentic-workflows', 'saas-replacement'],
    partners: TIE_INS.team,
    extra: consultingInside,
    faqExtra: CONSULTING_FAQ,
  },
};

for (const [slug, p] of Object.entries(PAGES)) {
  if (!serviceBySlug(slug)) throw new Error(`services.mjs: unknown service "${slug}"`);
  if (p.description.length > 155) throw new Error(`services.mjs: ${slug} description is ${p.description.length} characters (max 155)`);
}

// --- /services/ hub ----------------------------------------------------------------------------

function hub(ctx) {
  const list = ctx.data.services;
  const quote = ctx.data.guarantees;
  return html`<div class="svc-hub">
<section class="svc-hero svc-hero--hub" aria-labelledby="hub-title">
  <div class="container svc-hero__inner svc-hub__inner">
    <div class="svc-hero__copy">
      <p class="eyebrow svc-hero__eyebrow">Services</p>
      <h1 class="display svc-hero__title svc-hub__title" id="hub-title">Pick the outcome. We build it.</h1>
      <p class="lede svc-hero__lede">Seven services, each priced up front. A written, fixed quote within 24 hours.</p>
      <div class="svc-hero__ctas">
        ${button({ label: 'Book a 20-min call', href: ctx.bookHref(), variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${button({ label: 'See pricing', href: '/pricing/', variant: 'ghost', className: 'svc-hero__cta' })}
      </div>
    </div>
    <nav class="svc-board" aria-label="Jump to a service">
      <p class="eyebrow eyebrow--live svc-board__label">${list.length} services online</p>
      <ul class="svc-board__list" role="list">
        ${list.map((s) => html`<li><a ${attrs({ class: 'svc-board__row', href: `#svc-${s.slug}`, 'data-service': s.slug })}><span class="svc-board__dot" aria-hidden="true"></span><span class="svc-board__name">${s.short}</span><span class="svc-board__price">${fromPrice(s, ctx.data.pricing)}</span></a></li>`)}
      </ul>
    </nav>
  </div>
</section>

<section class="section section--tight svc-hub__services" aria-label="All services">
  <div class="container">
    <ul class="svc-hub__grid" role="list">
      ${list.map((s, i) => html`<li class="svc-hub__cell">${serviceTile(ctx, s, { level: 2, index: i })}</li>`)}
      <li class="svc-hub__cell svc-hub__cell--ask">
        <article class="card svc-ask" aria-labelledby="ask-title">
          <div class="svc-ask__copy">
            <p class="eyebrow eyebrow--live svc-ask__eyebrow">20-minute call</p>
            <h2 class="h2 svc-ask__title" id="ask-title">Not sure where to start?</h2>
            <p class="svc-ask__text">Describe the problem on a call. Leave with a clear next step.</p>
            <div class="svc-ask__actions">
              ${button({ label: 'Book a 20-min call', href: ctx.bookHref('consulting'), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
              ${linkArrow({ label: 'Or start with consulting', href: '/consulting/' })}
            </div>
          </div>
          <ol class="svc-ask__steps" role="list" aria-label="How the call works">
            <li><span class="svc-ask__num" aria-hidden="true">01</span><span>You describe the problem, in your words.</span></li>
            <li><span class="svc-ask__num" aria-hidden="true">02</span><span>We name the service that fits, or none yet.</span></li>
            <li><span class="svc-ask__num" aria-hidden="true">03</span><span>A written, fixed quote within 24 hours.</span></li>
          </ol>
        </article>
      </li>
    </ul>
  </div>
</section>

<section class="section--tight svc-hub__proof" aria-label="Organisations Will has built for">
  <div class="container">
    ${proofBand(ctx.data.headlineStats, { className: 'svc-hub__stats' })}
    ${logoStrip(ctx.data.logos, { label: 'Built for teams at', note: ctx.data.logosNote, className: 'svc-hub__logos' })}
  </div>
</section>

<section class="section section--band svc-hub__rules" aria-labelledby="rules-title">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Every service', title: 'Same rules, every time.', lede: 'Fixed prices and written quotes on every service. Every build adds an exit after day one.', id: 'rules-title' })}
    <ul class="svc-guarantees svc-guarantees--hub" role="list" data-count="${quote.length}">
      ${quote.map((g) => html`<li class="svc-guarantee">
        <span class="svc-guarantee__icon" aria-hidden="true"></span>
        <div class="svc-guarantee__copy"><h3 class="svc-guarantee__title">${g.title}</h3><p class="svc-guarantee__body">${g.scope ? html`<span class="svc-guarantee__scope">${g.scope}:</span> ` : null}${g.body}</p></div>
      </li>`)}
    </ul>
  </div>
</section>

<section class="section svc-hub__bench" aria-labelledby="bench-title">
  <div class="container">
    <div class="svc-hub__bench-head">
      ${sectionHeader({ eyebrow: 'Partner bench', title: 'Payments, private AI and BI.', lede: 'Card processing, AI models run privately, and a team for BI and heavier builds.', id: 'bench-title' })}
      <p class="svc-hub__bench-link">${linkArrow({ label: 'All partners', href: '/partners/' })}</p>
    </div>
    <ul class="grid grid--3 svc-hub__partners partner-rows" role="list">
      ${ctx.data.partners.map((p) => html`<li class="svc-hub__partner">${partnerCard(p, { level: 3, cta: 'page' })}</li>`)}
    </ul>
  </div>
</section>

${ctaBand({
    title: 'Your fixed quote, in 24 hours.',
    lede: 'Bring one problem to a 20-minute call. Leave knowing which service fits.',
    primary: { label: 'Book a 20-min call', href: ctx.bookHref() },
    secondary: { label: 'See pricing', href: '/pricing/' },
    id: 'cta-title',
    omit: ['quote-24h'],
  })}
</div>`;
}

// --- pages -------------------------------------------------------------------------------------

const hubPage = {
  path: '/services/',
  title: 'Services: agents, apps, websites and AI training',
  description: 'Websites, forward deployed engineering, AI agents, SaaS replacement, AI training, hackathons and consulting. Each priced up front, quoted within 24 hours.',
  section: '/services/',
  bodyClass: 'page-services',
  render: hub,
};

const servicePages = services.map((service) => {
  const config = PAGES[service.slug];
  if (!config) throw new Error(`services.mjs: no page config for "${service.slug}"`);
  return {
    path: service.url,
    title: config.title,
    description: config.description,
    section: '/services/',
    bodyClass: 'page-service',
    render: (ctx) => servicePage(ctx, ctx.data.serviceBySlug(service.slug), config),
  };
});

if (hubPage.description.length > 155) throw new Error(`services.mjs: hub description is ${hubPage.description.length} characters (max 155)`);

export default [hubPage, ...servicePages];
