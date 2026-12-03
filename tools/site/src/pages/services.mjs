// Services: the /services/ hub, the six /services/<slug>/ pages and /consulting/ (Business
// consulting keeps its legacy URL for search). One module, an array of page objects. The page
// template is src/components/service-page.mjs; styles in styles/51-services.css.
//
// /consulting/ replaces the hand-written legacy page at the same path: the generator writes every
// module path, so consulting/index.html is overwritten in place (it then carries the generator
// marker).
//
// Words: the clean design's plain-language pass (COPY-V4, 1 Dec 2026). The service data
// (src/data/services.mjs) still holds the earlier wording, which other pages read; the overlay
// below (COPY) re-words these pages only. It changes wording, never a fact, number, price, name,
// link or URL. Each headline names its one italic accent word (`accent`). Facts policy
// (REDESIGN.md section 2): every number and claim comes from src/data; prices only from pricing.mjs.

import { html } from '../lib/html.mjs';
import { button, linkArrow, logoStrip, notes, steps, accent } from '../components/ui.mjs';
import { partnerCard, closingLetter, serviceIndex } from '../components/sections.mjs';
import { servicePage, serviceTerm, linkedText } from '../components/service-page.mjs';
import { services, serviceBySlug, priceFor, callLabel, guarantees } from '../data/index.mjs';
import { UNIT_WORDS } from '../data/pricing.mjs';

// --- the three pillars ---------------------------------------------------------------------------
// The home hook sells three things (websites, AI workflows, apps); training and hackathons follow
// as the team offers. Every page that groups the services uses this list (the /services/ hub and
// /pricing/). A slug the data does not hold yet (the `apps` page, until it lands) is skipped, and a
// service in the data that no pillar names fails the build, so nothing drops off a page unseen.
// Titles are h2s with one accent word each.

export const PILLARS = [
  { key: 'websites', label: 'Websites', title: accent('Websites, hosted and kept current', 'current'), slugs: ['websites'] },
  { key: 'ai-workflows', label: 'AI workflows', title: accent('AI workflows and strategy', 'strategy'), slugs: ['agentic-workflows', 'consulting'] },
  { key: 'apps', label: 'Apps', title: accent('Apps for your staff and customers', 'customers'), slugs: ['apps', 'forward-deployed-engineering', 'saas-replacement'] },
  {
    key: 'team', label: 'For your team', title: accent('Training and hackathons for your team', 'team'), slugs: ['ai-training', 'hackathons'],
    // /training/ shows both offers on one page (its URL is printed and linked from outside).
    more: { text: 'Planning both?', label: 'See training and hackathons on one page', href: '/training/' },
  },
];

// The pillars with their services (data objects, in pillar order) for a list of services.
export function pillarsOf(list) {
  const placed = new Set(PILLARS.flatMap((p) => p.slugs));
  const stray = list.filter((s) => !placed.has(s.slug)).map((s) => s.slug);
  if (stray.length) throw new Error(`services.mjs PILLARS: no pillar for ${stray.join(', ')}`);
  return PILLARS.map((p) => ({ ...p, services: p.slugs.map((slug) => list.find((s) => s.slug === slug)).filter(Boolean) }));
}

// --- page config ---------------------------------------------------------------------------------
// Titles get " — Will West" from the generator. Descriptions stay at 155 characters or fewer.

function proseMinimum(key) {
  const { price } = priceFor(key);
  if (price.unit === 'quote') throw new Error(`Expected a numeric offer for ${key} in service metadata`);
  return `$${price.min.toLocaleString('en-US')}${UNIT_WORDS[price.unit] ?? ''}`;
}

const PAGES = {
  websites: {
    title: 'Website build and management',
    description: `A website from ${proseMinimum('basic-site')}, hosted and kept up to date, live in two to three weeks. Get found on Google and in AI answers from ${proseMinimum('site-seo')}.`,
    related: ['agentic-workflows', 'saas-replacement', 'consulting'],
  },
  'forward-deployed-engineering': {
    title: 'Forward deployed engineering',
    description: `Will West builds AI inside your systems and through your security review: a one-week Idea Sprint from ${proseMinimum('idea-sprint')}, live in one to four weeks.`,
    related: ['agentic-workflows', 'saas-replacement', 'ai-training'],
  },
  'agentic-workflows': {
    title: 'Agentic workflow optimization',
    description: `AI agents for the handoffs, approvals and copy-paste nobody wrote down: a workflow audit plus one agent live, from ${proseMinimum('workflow-audit')} in two to three weeks.`,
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

// --- plain-language copy (COPY-V4 standard) --------------------------------------------------------
// Laid over the service data by withCopy(): objects merge, arrays merge item by item (an object
// item merges into the data's item, so titles and links stay; a string replaces; null keeps).
// `accent` names the italic word in each headline: headline, who, get, how, proof, inside, closing.

const COPY = {
  websites: {
    subline: 'A clean, fast site for your business, live on your domain in two to three weeks. Hosting, updates and edits come in one yearly bill.',
    get: { intro: 'I design it, write it and build it. After launch, I keep it current.' },
    deliverables: [null, null, 'Search basics: page titles, a sitemap, fast pages'],
    proofBlock: {
      caption: 'I built the Third Strand Coffee Co. preview for a Glendale coffee shop. From November 20 to January 6, holiday bulbs replace the warm globe lights.',
    },
    cost: { line: 'Start with the basic site, or add the work to get found on Google and in AI answers.' },
    faq: [null, null, { a: 'Hosting, security updates and content edits whenever you ask. One person handles all of it.' }],
    accent: { headline: 'running.', who: 'sites', get: 'launch', how: 'built', proof: 'build', closing: 'line.' },
  },
  'forward-deployed-engineering': {
    subline: 'You see it working on your real data in the first week. Most projects go live in one to four weeks, and your team runs it from there.',
    line: 'I build AI inside your systems, through your security review, and hand it to your team.',
    highlights: [null, 'The data connections and permissions underneath'],
    forWho: ["Your AI pilot looked good in the demo, then couldn't go live"],
    get: { intro: "When a bank's security team has to sign off, most of the work is everything around the AI model. That's the part I build." },
    deliverables: [
      null,
      'AI agents connected to your data, custom apps, and the pipelines and permissions underneath',
      null,
      null,
      'Reusable patterns, guides and checklists for the next build',
    ],
    how: { lede: 'People get specific about what they want once they see their own data moving.' },
    steps: [
      { body: 'The first sessions are with your data and security people: who can see what, where the data sits and what stalled earlier attempts.' },
      { body: 'I can connect an AI agent to your real data in five to ten minutes. A prototype your team can click through takes an afternoon.' },
      { body: 'The build happens in your systems. Most projects go live in one to four weeks.' },
      { body: 'Your team runs it and keeps the patterns and checklists, so the next build starts ahead.' },
    ],
    ruler: {
      caption: 'Scale runs from minutes to weeks.',
      marks: [{ label: 'a working AI agent on your real data' }, { label: 'a prototype your team can click through' }, { label: 'live, for most projects' }],
    },
    proofBlock: {
      title: 'Built on real company data',
      caption: "At Domopalooza 2026, I connected five AI agents to real company data with Claude Code, live and unrehearsed in Domo's CEO keynote. In the same keynote, a pipeline audit logged 25 fixes across 5 pipelines, with zero errors applying the changes.",
      headlines: { 'domo-delivery-practice': 'A 67-person delivery team, built from scratch at Domo within a year' },
    },
    faq: [
      { a: 'Yes. I build in your systems, so your reviewers judge working software in your own environment. I tackle the connections, sign-in, pipelines and access rules early, not at the end.' },
      null,
      { a: 'Early on, we name who on your team will own the workflow, and the handoff is built around what they need to run it. Product Partner covers ongoing help.' },
    ],
    closing: { lede: 'An analyst checking reports for errors, for example, or an ops team routing records.' },
    fig: { caption: 'Most of a deployment is everything around the AI model, inside your environment.' },
    accent: { headline: 'review.', who: 'in', get: 'delivers', how: 'runs', proof: 'data', closing: 'owns.' },
  },
  'agentic-workflows': {
    headline: 'I put AI agents on the work nobody wrote down.',
    subline: "I map one team's handoffs, approvals and copy-paste between systems, then hand the best candidate to an AI agent.",
    line: "I map one team's repeat work and hand the best task to an AI agent.",
    highlights: [null, null, 'One agent live, with a person signing off'],
    get: { intro: 'For each task, I estimate the hours at stake and the risk. You choose which one I build first.' },
    deliverables: [
      null,
      'A ranked list of tasks to automate, with the hours at stake',
      'One AI agent live on your systems',
      'A person signs off wherever a decision is needed',
      'Control over who sees what, on your own data',
    ],
    how: { lede: 'Two to three weeks from the first sit-down to one agent live.' },
    steps: [
      null,
      { body: 'Each task gets an hours-at-stake estimate and a risk call. You pick the first one.' },
      { body: 'I build the agent for the task you chose and put it live on your systems.' },
      { body: 'What I build for the first agent carries over to the next one.' },
    ],
    proofBlock: {
      caption: 'At Domopalooza 2026, I built five AI agents live in the CEO keynote. In a 39-minute podcast episode with Domo CMO Mark Boothe, I built an HR app live.',
    },
    faq: [
      { a: "Sorting, pulling details out of documents, routing and looking things up make up most of the volume. None of it needs the most powerful AI models, which is why smaller models you can run yourself keep taking on more of it." },
      { a: 'No. Agents take the mechanical parts, and a person signs off wherever a decision is needed.' },
      { a: 'As the reusable parts improve, a task can use less AI processing or run on a smaller model.' },
    ],
    partner: { title: 'Private AI models through Go.AI' },
    accent: { headline: 'down.', who: 'helps', get: 'audit', how: 'first', proof: 'public', closing: 'week.' },
  },
  'saas-replacement': {
    subline: 'I look at the tool you want to replace and which features your team really uses. Sometimes the subscription is worth keeping.',
    get: { intro: 'One custom app that does the job you rent a tool for today. You own the code and the data.' },
    deliverables: ['An audit of one tool, with a keep-or-replace recommendation'],
    steps: [
      { body: 'Bring the seat count and renewal date. I check which features your team uses.' },
      { body: 'Run your own numbers in the calculator. Keep the subscription wherever it still does the job better.' },
    ],
    proofBlock: {
      caption: "No replacement case study is published yet. Below are six kinds of tools I'd look at first, the signs to watch for, and when a tool is worth keeping.",
      keepTitle: 'Keep the subscription when',
    },
    faq: [
      null,
      { q: 'When should we keep the subscription?', a: "When it's cheap per seat and does the job, when lots of your other tools depend on it, or when it carries compliance you'd have to rebuild." },
    ],
    accent: { headline: 'own.', who: 'sense', get: 'includes', how: 'runs', proof: 'first', closing: 'first.' },
  },
  'ai-training': {
    subline: 'Hands-on training on the tools your team already uses, for up to 200 people at a time. Everyone keeps a playbook of prompts and workflows.',
    get: { intro: "If a tool only works while the trainer is in the room, your team still depends on one person. So the exercises use your real work." },
    steps: [null, null, { body: 'On the Department day, builders and their colleagues work in separate tracks. On the All-hands day, hands-on labs follow the keynote.' }],
    proofBlock: {
      caption: 'At Domo I built a 67-person delivery team from scratch, and several hundred more people came through the training under it, across departments and inside customer teams.',
    },
    cost: { line: 'Group size sets the tier.' },
    accent: { headline: 'need me.', who: 'training', get: 'session', how: 'together', proof: 'run', closing: 'tools' },
  },
  hackathons: {
    headline: 'Hackathons work better than a manual.',
    get: { intro: 'The know-how stays with the people closest to the problem, and so do the prototypes.' },
    proofBlock: {
      caption: 'No hackathon case study is published yet. The record behind it: a 67-person delivery team built from scratch at Domo, and hundreds trained across departments and customer teams.',
    },
    accent: { headline: 'manual.', who: 'suits', get: 'event', how: 'runs', proof: 'record', closing: 'building.' },
  },
  consulting: {
    subline: 'A two-week AI strategy sprint. I interview your leaders and the people doing the work, rank the opportunities with costs, and write a 90-day plan.',
    deliverables: [null, null, 'Whether to build or buy, for each'],
    inside: {
      blocks: [
        { body: 'Start with a workflow someone on your team owns: an analyst checking reports for errors, or an operations team sorting and routing records.' },
        null,
        { body: 'Building within those limits gives your reviewers working software to check in your own environment.' },
        { body: 'Early on, we name who will own the workflow after launch. The build and handoff are built around what those people need to run it.' },
      ],
    },
    proofBlock: {
      caption: "Two mortgage pipelines ran without a single error and still gave wrong numbers. I found why, live, with Claude Code and the Domo API: 25 fixes across 5 pipelines, with zero errors applying the changes. In another pipeline, I'd look first for repeated conditions, filters that match nothing and missing fallback values.",
    },
    faq: [{ a: 'A workflow someone on your team owns, such as an analyst checking reports for errors or an ops team sorting and routing records.' }],
    accent: { headline: 'code.', who: 'sprint', get: 'produce', how: 'run', proof: 'live', inside: 'handoff', closing: 'blocked' },
  },
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Function);

function overlay(base, over) {
  if (over === null || over === undefined) return base;
  if (Array.isArray(over)) {
    if (!Array.isArray(base)) return over;
    if (over.length > base.length) throw new Error('services.mjs COPY: an overlay list is longer than the data list');
    return base.map((item, i) => (i < over.length ? overlay(item, over[i]) : item));
  }
  if (isObj(over) && isObj(base)) {
    const out = { ...base };
    for (const [k, v] of Object.entries(over)) out[k] = overlay(base[k], v);
    return out;
  }
  return over;
}

function withCopy(service) {
  if (!service) return service;
  const out = overlay(service, COPY[service.slug] || {});
  // Every linked phrase must survive the re-wording (linkedText() throws otherwise, but say where).
  for (const s of out.steps || []) if (s.link && !s.body.includes(s.link.label)) throw new Error(`services.mjs COPY: ${service.slug} step lost its link "${s.link.label}"`);
  for (const q of out.faq || []) if (q.link && !q.a.includes(q.link.label)) throw new Error(`services.mjs COPY: ${service.slug} answer lost its link "${q.link.label}"`);
  return out;
}

const copiedServices = services.map(withCopy);

// --- /services/ hub ------------------------------------------------------------------------------

const HUB = {
  title: accent('Websites, AI workflows and apps, each with a published price.', 'price.'),
  lede: 'Every service starts with a fixed first project and a price you can read before we talk.',
  terms: { title: html`Service <em>terms</em>` },
  start: {
    title: accent("Where to start if you're not sure", 'start'),
    // Each condition, then the sprint it points to; the named sprint links to its service page.
    paths: [
      { if: 'Not sure an idea works on your data?', then: 'Start with a one-week Idea Sprint: a working prototype, the risks in writing and a fixed quote for the build.', label: 'one-week Idea Sprint', slug: 'forward-deployed-engineering' },
      { if: 'Not sure where AI fits at all?', then: 'Start with the two-week strategy sprint.', label: 'two-week strategy sprint', slug: 'consulting' },
    ],
    steps: [
      { body: 'Tell me the job, where its data lives and who will own it.' },
      { body: "I'll say which service fits, or that none does yet." },
      { body: 'If one fits, I put the first project in writing.' },
    ],
  },
  credits: accent("Who I've built for", 'built'),
  partners: { title: accent('Through partners', 'partners'), lede: 'Card payments, private AI models, and a full team for reporting and bigger builds.', note: 'Priced on request.' },
};

// The hub reads the plain-language lines too (the index sheet takes services from ctx.data).
const hubCtx = (ctx) => ({ ...ctx, data: { ...ctx.data, services: copiedServices } });

function hubOpening(ctx) {
  // One terms card beside the title: the terms that hold for every service, then the scoped one.
  const scoped = [...guarantees.filter((g) => !g.scope), ...guarantees.filter((g) => g.scope)]
    .map((g) => ({ ...serviceTerm(g), scope: g.scope || 'Every service' }));
  return html`<section class="section section--ground hero-under svc-hub-hero" aria-labelledby="hub-title">
  <div class="container svc-hub__grid">
    <header class="svc-hub__text">
      <h1 class="h1 svc-hub__title" id="hub-title">${HUB.title}</h1>
      <p class="lede svc-hub__lede">${HUB.lede}</p>
      <div class="svc-hero__actions">
        ${button({ label: callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', pill: true, className: 'svc-hero__prices' })}
      </div>
    </header>
    <aside class="svc-hub__terms" aria-labelledby="terms-title">
      <h2 class="svc-hub__terms-title" id="terms-title">${HUB.terms.title}</h2>
      ${notes(scoped, { className: 'svc-hub__notes' })}
    </aside>
  </div>
</section>`;
}

// The services by pillar (websites, AI workflows, apps, then the team offers): each group an h2
// over one rounded sheet, like the home page's price menu. The services' own numbers stay off this
// page, since the grouping puts them out of order. Group ids are group-<pillar> (each service row
// keeps id=<slug> from serviceIndex()).
function hubSheets(ctx) {
  const groups = pillarsOf(copiedServices).filter((p) => p.services.length);
  return html`<section class="section section--paper svc-hub__sheets" id="all" aria-label="Services by kind">
  <div class="container svc-hub__groups">
    ${groups.map((p) => html`<section class="svc-hub__group" id="group-${p.key}" aria-labelledby="group-${p.key}-title">
      <h2 class="h2 svc-hub__group-title" id="group-${p.key}-title" data-reveal>${p.title}</h2>
      <div class="svc-hub__card" data-reveal>${serviceIndex(hubCtx(ctx), { variant: 'sheet', level: 3, slugs: p.services.map((x) => x.slug), className: 'svc-hub__idx' })}</div>
      ${p.more ? html`<p class="svc-hub__more">${p.more.text} <a class="svc-link" href="${p.more.href}">${p.more.label}</a>.</p>` : null}
    </section>`)}
  </div>
</section>`;
}

// Two paths as cards, the three steps under both, then the call.
function hubStart(ctx) {
  const consulting = serviceBySlug('consulting');
  return html`<section class="section section--cream svc-start" aria-labelledby="start-title">
  <div class="container">
    <h2 class="h2 svc-start__title" id="start-title" data-reveal>${HUB.start.title}</h2>
    <div class="svc-start__paths">
      ${HUB.start.paths.map((p) => html`<p class="svc-start__path" data-reveal><strong class="svc-start__if">${p.if}</strong> ${linkedText(p.then, { label: p.label, href: serviceBySlug(p.slug).url }, { className: 'svc-start__link svc-link' })}</p>`)}
    </div>
    <div class="svc-start__then" data-reveal>
      ${steps(HUB.start.steps, { className: 'svc-start__steps' })}
      <div class="svc-start__actions">
        ${button({ label: callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'Read about consulting', href: consulting.url, pill: true })}
      </div>
    </div>
  </div>
</section>`;
}

// The proof line, then the credits (one centred logo wall).
function hubCredits(ctx) {
  // The headline stats in COPY-V4 words ("200+ AI apps live at 100+ companies, from banks to
  // universities."; never "I built 200+").
  const [apps, firms] = ctx.data.headlineStats;
  return html`<section class="section section--paper svc-credits" aria-labelledby="credits-title">
  <div class="container">
    <p class="svc-credits__proof" data-reveal><span class="svc-credits__num">${apps.value}</span> AI apps live at <span class="svc-credits__num">${firms.value}</span> companies, from banks to universities.</p>
    ${logoStrip(ctx.data.logos, { industries: ctx.data.industries, label: HUB.credits, note: ctx.data.logosNote, id: 'credits-title', className: 'svc-credits__strip' })}
  </div>
</section>`;
}

// The partner bench as cards on the evergreen ground.
function hubPartners(ctx) {
  return html`<section class="section section--ground svc-bench" aria-labelledby="bench-title">
  <div class="container">
    <div class="svc-bench__head" data-reveal>
      <h2 class="h2 svc-bench__title" id="bench-title">${HUB.partners.title}</h2>
      <p class="lede svc-bench__lede">${HUB.partners.lede} ${HUB.partners.note}</p>
    </div>
    <ul class="nameplates svc-bench__plates" role="list">${ctx.data.partners.map((p) => html`<li class="nameplates__item">${partnerCard(p, { level: 3, cta: 'page' })}</li>`)}</ul>
  </div>
</section>`;
}

function hub(ctx) {
  return html`${hubOpening(ctx)}
${hubSheets(ctx)}
${hubStart(ctx)}
${hubCredits(ctx)}
${hubPartners(ctx)}
${closingLetter(ctx)}`;
}

// --- pages ---------------------------------------------------------------------------------------

const hubPage = {
  path: '/services/',
  title: 'Services: agents, apps, websites and AI training',
  description: 'Websites, AI workflows and apps from Will West, plus AI training and hackathons for your team. Every service has a published price.',
  section: '/services/',
  bodyClass: 'page-services',
  render: hub,
};

const servicePages = services.map((service) => {
  // A service can carry its own page config in the data (`page`: the apps service does).
  const config = PAGES[service.slug] || service.page;
  if (!config) throw new Error(`services.mjs: no page config for "${service.slug}"`);
  return {
    path: service.url,
    title: config.title,
    description: config.description,
    section: '/services/',
    bodyClass: `page-service svc svc--${service.slug}`,
    render: (ctx) => servicePage(ctx, withCopy(ctx.data.serviceBySlug(service.slug)), config),
  };
});

if (hubPage.description.length > 155) throw new Error(`services.mjs: hub description is ${hubPage.description.length} characters (max 155)`);

export default [hubPage, ...servicePages];
