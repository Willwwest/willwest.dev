// Every price on the site comes from this file (REDESIGN.md section 2).
//
// status:
//   'published' — prices Will has published: the Idea Sprint and Product Partner from
//                 legacy-source:pricing/index.html, and his current website and app prices
//                 (the laptop-lid wrap, 30 Nov 2026): Basic website, Website + SEO/AIO, App MVP.
//   'proposed'  — new rows from the plan doc, not yet confirmed by Will. They render normally;
//                 keep the flag so they are easy to find and confirm.
//   'referral'  — partner offerings. No partner rates exist, so these are quote-only.
//
// price.unit: 'one-time' | 'month' | 'year' | 'week' | 'quote'. Quote rows carry min/max null.
// price.max null on a priced row means an open-ended "from" price: '$100+/yr', '$500+/wk'.
// priceLabel uses an en dash and no spaces for a range: '$2,000–$3,000', '$6,000–$10,000/mo'.
// Units print as '/mo', '/yr', '/wk' (UNIT_SUFFIX); one-time rows print none.
//
// leadDays: [min, max] calendar days from start to delivery, read from `timeline` (a week is 7,
// half a day 0.5, prep not counted). null where the timeline is a billing note ('Billed monthly',
// 'Billed yearly') or the row is quote-only. A service's ENTRY row must have it (the lead-time
// scale plots it); validate.mjs checks that it agrees with `timeline`.

const usd = (n) => '$' + n.toLocaleString('en-US');

// COPY-V2 A2 uses words for durations in prose and digits in offer tables.
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export function timelineInWords(timeline) {
  return timeline.replace(/\b(\d+)(?:–(\d+))?\b/g, (_, first, last) => {
    const start = NUMBER_WORDS[Number(first)] ?? first;
    return last ? `${start} to ${NUMBER_WORDS[Number(last)] ?? last}` : start;
  });
}

export const UNIT_SUFFIX = { 'one-time': '', month: '/mo', year: '/yr', week: '/wk' };
// Spelled out for prose and meta descriptions ('$100 a year').
export const UNIT_WORDS = { 'one-time': '', month: ' a month', year: ' a year', week: ' a week' };

// '$2,000–$3,000', '$6,000–$10,000/mo', '$100+/yr' (open-ended), 'Quoted on request'.
export function formatPrice({ min, max, unit }) {
  if (unit === 'quote') return 'Quoted on request';
  const amount = max == null ? `${usd(min)}+` : `${usd(min)}–${usd(max)}`;
  return amount + UNIT_SUFFIX[unit];
}

// 'from $100/yr', 'from $2,000', 'from $500/wk': the starting price in running text.
export function fromLabel({ min, unit }) {
  return `from ${usd(min)}${UNIT_SUFFIX[unit] ?? ''}`;
}

function row(key, service, offer, min, max, unit, timeline, blurb, includes, status, leadDays = null) {
  const priceLabel = formatPrice({ min, max, unit });
  return { key, service, offer, price: { min, max, unit }, priceLabel, timeline, leadDays, blurb, includes, status };
}

export const pricing = [
  // Websites (published: Will's prices, 30 Nov 2026). Billed by the year, from the starting price.
  row('basic-site', 'websites', 'Basic website', 100, null, 'year', '2–3 weeks',
    'A clean, fast site for your business, hosted and kept up to date. About $8 a month.',
    ['Clean design', 'Tested on phone, tablet and desktop', 'Search basics: titles, sitemap, speed', 'Launch on your domain', 'Hosting, security updates and edits on request'],
    'published', [14, 21]),
  row('site-seo', 'websites', 'Website + SEO/AIO', 500, null, 'year', 'Billed yearly',
    'Your site, plus the work to get found on Google and in AI answers like ChatGPT.',
    ['Everything in the Basic website', 'Search optimization for Google', 'AI-answer optimization for tools like ChatGPT', 'Hosting, security updates and edits on request'],
    'published'),

  // Forward deployed engineering (published: Idea Sprint and Product Partner from
  // legacy-source:pricing/index.html; App MVP from Will's prices, 30 Nov 2026, billed by the week).
  // The apps page (/services/apps/) also sells App MVP and Product Partner as shared rows
  // (services.mjs `sharedKeys`); they stay owned here, so the /pricing/ estimator finds the
  // Idea Sprint and Product Partner in the same panel as the App MVP.
  row('idea-sprint', 'forward-deployed-engineering', 'Idea Sprint', 2000, 3000, 'one-time', '1 week',
    'A week to test whether the idea holds up on your real data.',
    ['A working prototype on your real data', 'The risks, in writing', 'A fixed quote for the build'],
    'published', [7, 7]),
  row('app-mvp', 'forward-deployed-engineering', 'App MVP', 500, null, 'week', '2–4 weeks',
    'A first version of your app that goes live, built where your data already lives. Billed by the week.',
    ['Built inside your environment', 'Through your security review', 'Handed to the team that will run it'],
    'published', [14, 28]),
  row('product-partner', 'forward-deployed-engineering', 'Product Partner', 6000, 10000, 'month', 'Billed monthly',
    'Ongoing building, and help for your team, after launch.',
    ['A fixed monthly price, agreed up front', 'Hands-on help for your team', 'You talk to the person who writes the code'],
    'published'),

  // Agentic workflows (proposed)
  row('workflow-audit', 'agentic-workflows', 'Workflow audit + 1 agent', 5000, 12000, 'one-time', '2–3 weeks',
    "Map one team's repeat work, then hand the best task to an AI agent.",
    ["A map of one team's repeat work", 'A ranked list of what to automate', 'One AI agent, live', 'A person signs off on judgment calls'],
    'proposed', [14, 21]),

  // SaaS replacement (proposed)
  row('saas-replacement-app', 'saas-replacement', 'Custom SaaS replacement app', 10000, 40000, 'one-time', '3–6 weeks',
    'One custom app that does the job you rent a tool for today.',
    ['Audit of the tool you replace', 'Custom app on your data', 'Data migrated from the old tool', 'Code and data you own'],
    'proposed', [21, 42]),

  // AI training (proposed). Capacity: up to 200 people per session.
  row('training-team', 'ai-training', 'Team training, up to 25', 3500, 6000, 'one-time', 'Half or full day',
    'Hands-on training for one team, built on the tools it uses.',
    ['Up to 25 people', 'Hands-on, on your tools', 'A prompt and workflow playbook'],
    'proposed', [0.5, 1]),
  row('training-department', 'ai-training', 'Department training, up to 75', 7500, 12000, 'one-time', 'Full day',
    'A full day of hands-on training for a whole department.',
    ['Up to 75 people', 'Exercises built on your workflows', 'A prompt and workflow playbook', 'A shortlist of ideas worth building'],
    'proposed', [1, 1]),
  row('training-all-hands', 'ai-training', 'All-hands training, up to 200', 12000, 25000, 'one-time', 'Full day',
    'A full day on site for up to 200 people, with a keynote and hands-on labs.',
    ['Up to 200 people', 'Keynote plus hands-on labs', 'A prompt and workflow playbook', 'A shortlist of ideas worth building'],
    'proposed', [1, 1]),

  // Hackathons (proposed)
  row('hackathon', 'hackathons', 'Hosted hackathon', 15000, 40000, 'one-time', '1–2 days plus prep',
    'Your teams build working prototypes on real data. I run the event.',
    ['Prep with your leads', 'Facilitation, judging and the demos', 'Working prototypes your teams keep', 'A ranked shortlist to fund next'],
    'proposed', [1, 2]),

  // Consulting (proposed)
  row('strategy-sprint', 'consulting', 'AI strategy sprint', 5000, 10000, 'one-time', '2 weeks',
    'Interviews with your leaders and a written 90-day plan for the first AI builds.',
    ['Interviews with leaders and the people doing the work', 'Ranked AI opportunities with costs', 'A written 90-day plan', 'Fixed quotes for the first builds'],
    'proposed', [14, 14]),

  // Partners (referral, quote only). Partner facts come from the partners' own sites (3 Dec 2026).
  row('blue-finch', 'partners', 'Card processing through BlueFinch', null, null, 'quote', 'On request',
    'Credit card transaction processing, offered through BlueFinch.',
    [],
    'referral'),
  row('go-ai', 'partners', 'Private inference through Go.AI', null, null, 'quote', 'On request',
    'Local or private model inference, sold through Go.AI.',
    [],
    'referral'),
  row('clearsquare', 'partners', 'BI and team builds with ClearSquare', null, null, 'quote', 'On request',
    'ClearSquare is my partner for BI work and heavier builds that need a team on a shorter timeline.',
    [],
    'referral'),
];

// Risk reversal, shown near every price. Canonical wording: COPY-V2.md B2 (legacy-source:pricing/index.html,
// legacy-source:index.html "If it fits, I scope it in writing before either of us commits.").
//
// appliesTo: the services a guarantee covers (omitted = every service). The legacy page scopes the
// Day-1 checkpoint to builds ("Every build starts with a Day-1 checkpoint"), so it is never shown
// on training, hackathons or the consulting sprint until Will extends it. `scope` is the short
// label a page shows where all three are listed together (the /services/ hub); a guarantee without
// one holds for every service (site-wide blocks append " on <scope>" only when it is set).
// variants: per-service wording. `body` on a scoped guarantee is what holds for its whole scope,
// so site-wide blocks (home, the /services/ hub, /book/) can show it beside every build offer.
// The Day-1 checkpoint's shared body is the refund condition only: what a buyer sees at the end of
// day one differs by build, so that deliverable lives in the per-service variants. The legacy
// deliverable ("working software on your own data") fits engineering, agents and SaaS
// replacement; the websites wording is the REDESIGN.md section 6 proposal and is PENDING Will
// (COPY-V2 F-3), because the legacy deliverable does not describe a website.
// Read them through guaranteesFor(slug), never by index.
export const BUILD_SERVICES = ['websites', 'forward-deployed-engineering', 'agentic-workflows', 'saas-replacement', 'apps'];

const personalReply = 'I read every message myself.';

const dayOneRefund = "If it isn't the direction you want, you stop there and the first payment is refunded.";
const dayOneSoftware = `At the end of the first day you see working software on your own data. ${dayOneRefund}`;

export const guarantees = [
  {
    key: 'day-one',
    title: 'Day-1 refundable checkpoint',
    body: "If the first day isn't the direction you want, you stop there and the first payment is refunded.",
    appliesTo: BUILD_SERVICES,
    scope: 'Every build',
    variants: {
      websites: {
        body: `After day one you see real pages with your own copy. ${dayOneRefund}`,
        pending: 'F-3',
      },
      'forward-deployed-engineering': { body: dayOneSoftware },
      'agentic-workflows': { body: dayOneSoftware },
      'saas-replacement': { body: dayOneSoftware },
      // The App MVP had the checkpoint as an FDE build ("MVP build, Day-1 refundable checkpoint").
      apps: { body: dayOneSoftware },
    },
  },
  {
    key: 'quote-24h',
    title: 'A written, fixed quote within 24 hours',
    body: `Send a line about the project and you get a written, fixed quote within 24 hours. ${personalReply}`,
    shortBody: personalReply, // Beside the title, which already states the full quote policy.
  },
  {
    key: 'fixed-price',
    title: 'Price fixed before work starts',
    body: 'Scope and price are agreed in writing before either of us commits.',
  },
];

// The guarantees that hold for one service (slug), in display order, in that service's wording.
// Without a slug: only the ones that hold for every service, for site-wide blocks that are not
// about one service.
export function guaranteesFor(slug = null) {
  return guarantees
    .filter((g) => !g.appliesTo || (slug != null && g.appliesTo.includes(slug)))
    .map((g) => {
      const v = slug != null && g.variants && g.variants[slug];
      const { variants, ...rest } = g;
      return v ? { ...rest, ...v } : rest;
    });
}

// Bundles group existing rows. No bundle discount is offered or implied.
export const bundles = [
  {
    key: 'launch-pack',
    name: 'Launch Pack',
    includes: ['basic-site', 'workflow-audit'],
    pitch: 'A new site, kept running, plus your first agent. One plan, one point of contact.',
  },
  {
    key: 'ai-ready-team',
    name: 'AI-Ready Team',
    includes: ['training-department', 'hackathon', 'app-mvp'],
    pitch: 'Train the team, run the hackathon, then ship the winning idea as an MVP.',
  },
];

// The App MVP estimator on /pricing/. The App MVP is billed by the week from its starting rate
// (price.min, open-ended), so the estimate is a length in weeks times that rate: "from $1,500,
// about 3 weeks". The legacy scope questions (legacy-source:pricing/index.html, `var P`) pick the
// length: each answer adds scope points (the legacy add-on amounts divided by 500), and the point
// total maps to a week count inside the row's published timeline (leadDays, 2–4 weeks). Nothing
// here is a price: the only price is the row's rate; change prices in the rows above.
const mvp = pricing.find((p) => p.key === 'app-mvp');
export const estimator = {
  pricingKey: 'app-mvp',
  // After the service picker, the legacy MVP scope questions, in order.
  // Only systems/security/users affect the length. "unsure" is an unknown
  // factor, not a zero-scope choice. The old savings/payback step is excluded.
  inputs: [
    { name: 'goal', label: 'What do you want AI to do?', options: {
      docs: 'Answer questions from our documents and data', ops: 'Take over a workflow people repeat every week',
      bi: 'Give a team an AI agent on our reports and data', product: 'Ship an AI feature to our customers', unsure: 'Not sure yet',
    } },
    { name: 'systems', label: 'How many systems does it read from or write to?', options: {
      one: 'One system', few: 'Two or three systems', many: 'Four or more systems', unsure: 'Not sure',
    } },
    { name: 'security', label: 'What review will it have to pass?', options: {
      light: 'Light review', standard: 'Standard IT and security review', regulated: 'Regulated review', unsure: 'Not sure',
    } },
    { name: 'users', label: 'Who will use it?', options: {
      team: 'One team', company: 'People across the company', customers: 'Our customers',
    } },
    { name: 'after', label: 'After launch, who runs it?', options: {
      self: 'Our team takes it over', partner: "We'd like ongoing help building on it", unsure: 'Decide later',
    } },
  ],
  rate: mvp.price.min,
  unit: mvp.price.unit,
  minWeeks: mvp.leadDays[0] / 7,
  maxWeeks: mvp.leadDays[1] / 7,
  systems: { one: 0, few: 8, many: 16 },
  security: { light: 0, standard: 5, regulated: 12 },
  users: { team: 0, company: 4, customers: 10 },
  // Weeks from the point total: <= 6 → 2 weeks, <= 16 → 3 weeks, otherwise 4.
  weeks: [
    { maxPoints: 6, weeks: 2 },
    { maxPoints: 16, weeks: 3 },
    { maxPoints: Infinity, weeks: 4 },
  ],
  // Past this many points the build is best split into phases (the legacy range's ceiling).
  phasePoints: 30,
  sprintKey: 'idea-sprint',
  partnerKey: 'product-partner',
};

export function priceFor(key) {
  const p = pricing.find((r) => r.key === key);
  if (!p) throw new Error(`pricing: unknown key "${key}"`);
  return p;
}

// Extras for /replace/ and the SaaS page: replacement playbooks by category, and when to keep the
// SaaS. Process only. No savings figures (REDESIGN.md section 2): the calculator uses visitor numbers.
// COPY-V2 E4 touch-ups: reporting and help desk signs (F-20: "the same ten questions" was unsourced).
export const saasPlaybooks = [
  {
    key: 'crm',
    category: 'CRM and pipeline',
    signs: 'You use contacts, deals and a few reports, and pay for every seat.',
    build: 'A lean pipeline app on your data, with the views your team opens daily.',
  },
  {
    key: 'projects',
    category: 'Project and task tracking',
    signs: 'Three boards, one process and status meetings to stitch them together.',
    build: 'One tracker shaped to how your team works, with AI posting the status updates.',
  },
  {
    key: 'forms',
    category: 'Forms, surveys and intake',
    signs: 'Forms feed a spreadsheet that someone retypes into another system.',
    build: 'A form that checks each answer and files it in the right place, so nobody retypes it.',
  },
  {
    key: 'reporting',
    category: 'Dashboards and reporting',
    signs: 'You pay for viewer seats to read a few reports.',
    build: 'Focused dashboards on your own data, plus an AI assistant that answers questions in plain English.',
  },
  {
    key: 'helpdesk',
    category: 'Help desk and ticketing',
    signs: 'Many tickets ask the same questions, answered by hand.',
    build: 'A ticket queue where AI drafts the answers and routes the rest.',
  },
  {
    key: 'scheduling',
    category: 'Scheduling and booking',
    signs: 'You pay per staff seat to share a calendar link.',
    build: 'Booking built into your own site, synced to the calendars you already use.',
  },
];

export const keepSaasWhen = [
  "It's cheap per seat and does the job",
  'Lots of your other tools depend on it',
  "It carries compliance or certification you'd have to rebuild",
  "Your team relies on features you don't want to maintain",
];

// /replace/ measures existing subscriptions. Both inputs come from the visitor.
// The App MVP estimator above belongs exclusively to /pricing/.
export const saasEstimator = {
  pricingKey: 'saas-replacement-app',
  inputs: {
    tools: { label: 'Number of tools', min: 1, step: 1 },
    monthly: { label: 'Total monthly spend (USD)', min: 0, step: 0.01 },
  },
};
