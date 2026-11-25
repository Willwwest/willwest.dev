// The seven services, in REDESIGN.md section 1 order. Copy follows section 3: headlines <= 6 words,
// body <= 2 sentences, ~15 words a sentence, numbers over adjectives.
// Prices are never typed here: FAQ answers read them from pricing.mjs via price().
// proof lists work.mjs slugs; empty means no real case exists yet (render the section empty-safe).
import { priceFor } from './pricing.mjs';
import { bookHref } from './site.mjs';

const price = (key) => priceFor(key).priceLabel;

export const services = [
  {
    slug: 'websites',
    name: 'Website build & management',
    short: 'Websites',
    url: '/services/websites/',
    color: 'sky',
    // The bible's line ("A site that sells while you sleep.") is 7 words; trimmed to 6.
    headline: 'Your site sells while you sleep.',
    subline: 'Live in 3 weeks. Managed for one monthly fee.',
    summary:
      'We design, write and build a fast site that turns visitors into booked calls. Then we host it and keep it current.',
    forWho: [
      'Owners whose site no longer matches the business',
      'Teams that want leads, not a brochure',
      'Anyone tired of chasing a developer for edits',
    ],
    deliverables: [
      'Custom design and copy, written to convert',
      'Tested at 11 screen sizes, phone to desktop',
      'Search basics: titles, sitemap and speed',
      'Booking, quote or order-ahead flows',
      'Hosting, updates and monitoring every month',
    ],
    steps: [
      { title: 'Call', body: 'Twenty minutes on what the site must sell. A fixed quote follows within 24 hours.' },
      { title: 'Design', body: 'Real pages with real copy in week one. No placeholder text.' },
      { title: 'Launch', body: 'We build, test and launch on your domain in 2–3 weeks.' },
      { title: 'Manage', body: 'We host it, update it and watch it. One monthly fee covers it.' },
    ],
    proof: ['third-strand-coffee'],
    pricingKeys: ['launch-site', 'managed-site'],
    faq: [
      { q: 'What does a site cost?', a: `A launch site is ${price('launch-site')}. Management is ${price('managed-site')}.` },
      { q: 'How fast can it launch?', a: 'Two to three weeks for a launch site. You see real pages in week one.' },
      { q: 'Do I own the site?', a: 'Yes. The domain, the content and the code stay yours if you leave.' },
      { q: 'Can you rebuild my current site?', a: 'Yes. We keep what works, move the content and redirect old links so search traffic carries over.' },
      { q: 'What does management cover?', a: 'Hosting, security updates, content edits and uptime monitoring. Send a change and we ship it.' },
    ],
    cta: { label: 'Start your site', href: bookHref('websites') },
  },
  {
    slug: 'forward-deployed-engineering',
    name: 'Forward deployed engineering',
    short: 'Engineering',
    url: '/services/forward-deployed-engineering/',
    color: 'teal',
    headline: 'An engineer inside your walls.',
    subline: 'We build where your data lives. Production in 4 weeks.',
    summary:
      'An engineer builds AI inside your systems, not a sandbox. A prototype in an afternoon, production in one to four weeks.',
    forWho: [
      'Ops and IT leaders with a stalled AI pilot',
      'Regulated teams facing a real security review',
      'Execs who want production, not another demo',
    ],
    deliverables: [
      'A working prototype on your real data',
      'Agents wired to governed data, with role-level security',
      'The connectors, pipelines and permissions underneath',
      'A build that goes through your security review',
      'Handoff to the team that will run it',
      'Patterns and playbooks that make the next build cheaper',
    ],
    steps: [
      { title: 'Discover', body: 'First sessions are with your data and security people. We map permissions, data and past blockers.' },
      { title: 'Prototype', body: 'An agent on your live data in five to ten minutes. A usable prototype in an afternoon.' },
      { title: 'Ship', body: 'Production in one to four weeks, inside your systems. Auth, pipelines and RBAC get handled early.' },
      { title: 'Hand off', body: 'Your team runs it. You keep the patterns, playbooks and checklists for the next build.' },
    ],
    proof: ['domopalooza-keynote-build', 'domo-ai-pipeline-audit', 'domo-delivery-practice'],
    pricingKeys: ['idea-sprint', 'mvp-build', 'product-partner'],
    faq: [
      { q: 'What does it cost?', a: `An Idea Sprint is ${price('idea-sprint')} for one week. An MVP build is ${price('mvp-build')} over 2–4 weeks.` },
      { q: 'Do you work inside our environment?', a: 'Yes. The build happens in your systems, so your reviewers judge real software, not a demo.' },
      { q: 'How fast is fast?', a: 'An agent reaches your live data in five to ten minutes. Production takes one to four weeks.' },
      { q: 'What if day one misses the mark?', a: 'You stop, and the first payment is refunded. That is the Day-1 checkpoint.' },
      { q: 'Who runs it after launch?', a: `Your team, named during discovery. Or keep us on as a Product Partner at ${price('product-partner')}.` },
      { q: 'Which industries?', a: 'Twelve so far, from banking to higher education. That includes banks, insurers and universities.' },
    ],
    cta: { label: 'Book a scoping call', href: bookHref('forward-deployed-engineering') },
  },
  {
    slug: 'agentic-workflows',
    name: 'Agentic workflow optimization',
    short: 'Agents',
    url: '/services/agentic-workflows/',
    color: 'violet',
    headline: 'Fire the busywork.',
    subline: 'Agents take the repeat tasks. Your people take the wins.',
    summary:
      'The wins hide in work nobody documented: handoffs, approvals, copy-paste between systems. Agents take the mechanical parts; people keep the judgment calls.',
    forWho: [
      'Ops leaders buried in handoffs and approvals',
      'Teams copy-pasting between systems every week',
      'Owners who want hours back, not more headcount',
    ],
    deliverables: [
      "A map of one team's repeat work",
      'Ranked automation targets, with the hours at stake',
      'One agent in production on your systems',
      'Human-in-the-loop checkpoints where judgment matters',
      'A log of what each agent did, and why',
    ],
    steps: [
      { title: 'Shadow', body: 'We sit with the team and log every repeat task, from handoffs to copy-paste.' },
      { title: 'Rank', body: 'Each task gets an hours-saved estimate and a risk call. You pick the first target.' },
      { title: 'Build', body: 'One agent ships in 2–3 weeks, with human checkpoints on the judgment calls.' },
      { title: 'Scale', body: "Each new agent reuses the last one's patterns. The second costs less than the first." },
    ],
    proof: ['domopalooza-keynote-build', 'governed-agents-podcast', 'domo-ai-pipeline-audit'],
    pricingKeys: ['workflow-audit', 'mvp-build'],
    faq: [
      { q: 'Which workflows suit agents?', a: 'Classification, extraction, routing and retrieval. They are most of the volume and rarely need a frontier model.' },
      { q: 'Will agents replace my team?', a: 'Agents take the mechanical work. People keep the judgment calls and approve what matters.' },
      { q: 'Is our data safe?', a: 'Agents run on governed data with role-level security. They see only what their user may see.' },
      { q: 'What does it cost?', a: `A workflow audit plus one agent is ${price('workflow-audit')}, delivered in 2–3 weeks.` },
      { q: 'Do running costs keep growing?', a: 'They fall over time. Tighter patterns cut token use and move tasks to cheaper models.' },
    ],
    cta: { label: 'Book a workflow audit', href: bookHref('agentic-workflows') },
  },
  {
    slug: 'saas-replacement',
    name: 'SaaS replacement',
    short: 'Replace SaaS',
    url: '/services/saas-replacement/',
    color: 'coral',
    headline: 'Stop renting your software.',
    subline: 'One custom app. No per-seat tax.',
    summary:
      'Most core SaaS functions can now be rebuilt in-house and owned outright. We tell you which tools to replace and which to keep.',
    forWho: [
      'Teams paying per seat for features they never use',
      'Ops leaders stitching three tools into one process',
      'Finance leads facing another renewal increase',
    ],
    deliverables: [
      'An audit of the tools you pay for',
      'A keep-or-replace call for each, using your numbers',
      'One custom app that does the job you actually use',
      'Your data migrated from the old tool',
      'Code and data you own outright',
    ],
    steps: [
      { title: 'Audit', body: 'List the tools, seats and renewal dates. We flag what your team actually uses.' },
      { title: 'Decide', body: 'Run your own numbers in the calculator. Keep the SaaS wherever it still wins.' },
      { title: 'Build', body: 'One custom app in 3–6 weeks, fitted to how your team works.' },
      { title: 'Switch', body: 'We migrate the data and run both side by side. Cancel when you trust it.' },
    ],
    proof: [],
    pricingKeys: ['saas-replacement-app', 'product-partner'],
    faq: [
      { q: 'Can a custom app replace SaaS?', a: 'For many core functions, yes. The build-versus-buy line moved, and most companies have not caught up.' },
      { q: 'When should we keep the SaaS?', a: 'Keep it when it is cheap, deeply wired in or carries compliance you need. The audit says so plainly.' },
      { q: 'How much will we save?', a: 'That depends on your seats and renewals. The calculator uses your numbers, never ours.' },
      { q: 'What does a replacement cost?', a: `A custom replacement app is ${price('saas-replacement-app')}, built in 3–6 weeks.` },
      { q: 'Who maintains the app?', a: `Your team, or us as a Product Partner at ${price('product-partner')}.` },
    ],
    cta: { label: 'Replace a tool', href: '/replace/' },
  },
  {
    slug: 'ai-training',
    name: 'AI training',
    short: 'Training',
    url: '/services/ai-training/',
    color: 'lime',
    headline: '200 people. One day. Fluent.',
    subline: 'Hands-on training for teams of 10 to 200.',
    summary:
      'Hands-on sessions on the tools your teams already use, up to 200 people at a time. Hundreds trained so far, across departments and customer teams.',
    forWho: [
      'Leaders rolling out AI tools company-wide',
      'Teams that tried AI once and stalled',
      'Departments that need playbooks, not a pep talk',
    ],
    deliverables: [
      'Live, hands-on sessions for up to 200 people',
      'Exercises built on your tools and workflows',
      'Separate tracks for builders and everyone else',
      'A prompt and workflow playbook to keep',
      'A shortlist of ideas your people want built',
    ],
    steps: [
      { title: 'Scope', body: 'A call with your leads on tools, roles and goals. A fixed quote within 24 hours.' },
      { title: 'Tailor', body: 'We build exercises on your workflows, so the practice carries over on Monday.' },
      { title: 'Train', body: 'Half or full day, hands-on, up to 200 people per session.' },
      { title: 'Follow through', body: 'Everyone leaves with a playbook. You get a list of ideas worth building.' },
    ],
    proof: ['claude-code-enablement', 'logisteed-tokyo', 'domo-delivery-practice'],
    pricingKeys: ['training-team', 'training-department', 'training-all-hands'],
    faq: [
      { q: 'How many people per session?', a: 'Up to 200. Groups of 25 or 75 get more one-on-one time.' },
      { q: 'Is it hands-on?', a: 'Yes. People build on their own laptops with your tools instead of watching slides.' },
      { q: 'Which tools do you teach?', a: 'The ones your teams use, plus Claude Code for builders. Exercises are tailored to your stack.' },
      { q: 'On site or remote?', a: 'Both. Customer sessions have run on site as far from Phoenix as Tokyo.' },
      { q: 'What does it cost?', a: `From ${price('training-team')} for up to 25 people to ${price('training-all-hands')} for up to 200.` },
    ],
    cta: { label: 'Book a training day', href: bookHref('ai-training') },
  },
  {
    slug: 'hackathons',
    name: 'Hackathon hosting',
    short: 'Hackathons',
    url: '/services/hackathons/',
    color: 'amber',
    headline: 'Ideas in. Prototypes out.',
    subline: 'We run the room. You keep the builds.',
    summary:
      'One or two days where your teams build working prototypes on real data. We run the room, the judging and the demos.',
    forWho: [
      'Companies that want AI ideas from the front line',
      'Leaders who need proof before funding a build',
      'Teams that learn faster by building than reading',
    ],
    deliverables: [
      'Prep with your leads: themes, data and teams',
      'Facilitators in the room for the whole event',
      'Judging criteria and a demo hour',
      'Working prototypes your teams keep',
      'A ranked shortlist to fund next',
    ],
    steps: [
      { title: 'Frame', body: 'We pick themes with your leaders and set up safe access to real data.' },
      { title: 'Build', body: 'Mixed teams build for one or two days. We unblock, coach and keep time.' },
      { title: 'Demo', body: 'Every team demos to the room. Judges score impact and feasibility.' },
      { title: 'Ship', body: 'The winning idea can become an MVP build with a fixed quote.' },
    ],
    proof: [],
    pricingKeys: ['hackathon'],
    faq: [
      { q: 'Why a hackathon, not a document?', a: 'Hackathons work better than documentation. People learn by building on their own data.' },
      { q: 'Do people need to code?', a: 'No. Mixed teams pair builders with the people closest to the problem.' },
      { q: 'Who owns what gets built?', a: 'You do. Every prototype and its code stays with your company.' },
      { q: 'How big can it be?', a: 'Tell us your headcount and we size the teams, rooms and judging to fit.' },
      { q: 'What does it cost?', a: `A hosted hackathon is ${price('hackathon')}, for 1–2 days plus prep.` },
    ],
    cta: { label: 'Book a hackathon', href: bookHref('hackathons') },
  },
  {
    slug: 'consulting',
    name: 'Business consulting',
    short: 'Consulting',
    url: '/consulting/',
    color: 'orchid',
    headline: 'Know your next move.',
    subline: 'A clear AI plan in two weeks, priced up front.',
    summary:
      'Two weeks to find where AI pays back in your business. You leave with a ranked plan and fixed quotes for the first builds.',
    forWho: [
      'Execs asked for an AI plan with a deadline',
      'Owners unsure where AI fits in their business',
      'Leaders choosing between build, buy and wait',
    ],
    deliverables: [
      'Interviews with leaders and the people doing the work',
      'A ranked list of AI opportunities, with costs',
      'A build-versus-buy call for each candidate',
      'A written 90-day plan your team can run',
      'Fixed quotes for the first builds',
    ],
    steps: [
      { title: 'Listen', body: 'Short interviews with leaders, data owners and the people doing the work.' },
      { title: 'Map', body: 'We trace where the data sits, who owns each workflow and what blocked past attempts.' },
      { title: 'Rank', body: 'Every opportunity gets a cost, a payback estimate and a risk call.' },
      { title: 'Plan', body: 'You get a written plan and fixed quotes. Build with us or without us.' },
    ],
    proof: ['domo-ai-pipeline-audit', 'domo-delivery-practice'],
    pricingKeys: ['strategy-sprint', 'idea-sprint'],
    faq: [
      { q: 'What does it cost?', a: `A two-week strategy sprint is ${price('strategy-sprint')}, quoted in writing before work starts.` },
      { q: 'What should we bring?', a: 'A workflow someone on your team owns. Think an analyst checking dataflows, or ops routing records.' },
      { q: 'Who joins the first session?', a: 'The workflow owner plus your data and security people. They know what blocked earlier attempts.' },
      { q: 'Do we have to build with you?', a: `No, the plan is yours. If you build with us, an Idea Sprint at ${price('idea-sprint')} is the natural first step.` },
      { q: 'How is this different from a big firm?', a: 'You talk to the person who builds. Every recommendation comes with a fixed price attached.' },
    ],
    cta: { label: 'Start a strategy sprint', href: bookHref('consulting') },
  },
];

export function serviceBySlug(slug) {
  return services.find((s) => s.slug === slug);
}

// Extras for /replace/: replacement playbooks by category, and when to keep the SaaS.
// Process only. No savings figures (REDESIGN.md section 2): the calculator uses visitor numbers.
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
    signs: 'Three boards, one process, and status meetings to stitch them together.',
    build: 'One tracker shaped to your workflow, with agents posting the updates.',
  },
  {
    key: 'forms',
    category: 'Forms, surveys and intake',
    signs: 'Forms feed a spreadsheet that someone retypes into another system.',
    build: 'Intake that validates, routes and files each submission where it belongs.',
  },
  {
    key: 'reporting',
    category: 'Dashboards and reporting',
    signs: 'Viewer seats cost more than the questions they answer.',
    build: 'Focused dashboards on your warehouse, plus an agent that answers in plain English.',
  },
  {
    key: 'helpdesk',
    category: 'Help desk and ticketing',
    signs: 'Most tickets are the same ten questions, answered by hand.',
    build: 'A ticket queue with an agent that drafts answers and routes the rest.',
  },
  {
    key: 'scheduling',
    category: 'Scheduling and booking',
    signs: 'You pay per staff seat to share a calendar link.',
    build: 'Booking built into your own site, synced to the calendars you already use.',
  },
];

export const keepSaasWhen = [
  'It is cheap per seat and does the job',
  'It is a system of record many other tools depend on',
  'It carries compliance or certification you would have to rebuild',
  'Your team relies on features you would not want to maintain',
];
