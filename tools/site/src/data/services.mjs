// The seven services, in REDESIGN.md section 1 order. Every word follows COPY-V2.md (binding from
// Week 3): section C3 for `line`, D2 for `highlights`, E1–E7 for the page copy. Lengths (COPY-V2 A3):
// H1 <= 10 words, ledes <= 2 sentences and 32 words, index lines <= 16 words, list items <= 12 words.
// Prices are never typed here: copy reads them from pricing.mjs via price() / range().
// proof lists work.mjs slugs; empty means no real case exists yet (the page says so plainly).
//
// Fields servicePage() reads (src/components/service-page.mjs, ART-DIRECTION.md 13.3):
//   no          '01'…'07', the service's number everywhere (hero scope, index, breadcrumb, footer; rule 6)
//   figure      which hero figure to draw (13.4): 'page-markup' | 'stack' | 'workflow' | 'bricks' |
//               'seats' | 'judging-sheet' | 'two-weeks'; its words are in `fig`
//   label       the breadcrumb and hero label (E0: the full name; consulting differs)
//   headline    hero H1 · subline: hero deck · line: the index line (C3) · highlights: three D2 items
//   startWith   the spec block's "Start with" when it differs from the entry offer's name (E4)
//   specThen    a monthly pricing key shown as "then $…/mo" under the timeline (E0, websites only)
//   who / forWho · get / deliverables · how / steps · proofBlock · cost · faq · partner · closing
//   proofBlock  title, caption (the band's text), photo / pair / printout (the band's figure),
//               stories: false (the caption already tells the one case), headlines: { workSlug:
//               headline } (a page's own headline for a story, COPY-V2 E2 "Third item")
//   cta         the hero and cost-block primary (label through callLabel() where it names a call)
// summary: kept for the page stubs and older readers; it is the "What you get" intro.
import { priceFor } from './pricing.mjs';
import { bookHref, callLabel } from './site.mjs';

const price = (key) => priceFor(key).priceLabel;
// The bare range for running text: '$300–$900' (then "a month" in words, COPY-V2 A2 rule 12).
const range = (key) => price(key).replace(/\/mo$/, '');

const EMAIL = { label: 'Email quotes@willwest.dev', href: 'mailto:quotes@willwest.dev' };
const PROBLEM = 'To whoever owns the problem,';

export const services = [
  {
    slug: 'websites',
    no: '01',
    figure: 'page-markup',
    name: 'Website build & management',
    short: 'Websites',
    label: 'Website build & management',
    url: '/services/websites/',
    headline: 'I build your website and keep it running.',
    subline:
      'A custom site, written to turn visitors into booked calls and live on your domain in two to three weeks. After launch, hosting, updates and edits are billed monthly.',
    line: 'A custom site in two to three weeks, then hosted and edited on a monthly plan.',
    highlights: ['Custom design and copy', 'Tested on phone, tablet and desktop', 'Hosting, updates and edits after launch'],
    specThen: 'managed-site',
    summary: 'I design it, write it and build it, then keep it current after launch.',
    who: { title: 'Who I build sites for' },
    forWho: [
      'Owners whose site no longer matches the business',
      'Shops and practices that need booking, quotes or order-ahead',
      'Anyone who has to chase a developer to change a phone number',
    ],
    get: { title: 'What the launch includes', intro: 'I design it, write it and build it, then keep it current after launch.' },
    deliverables: [
      'Custom design, and copy written for your customers',
      'Tested on phone, tablet and desktop',
      'Search basics: titles, sitemap, speed',
      'Booking, quote or order-ahead flows',
      'Launch on your domain',
      'Monthly plan: hosting, security updates, monitoring and edits on request',
    ],
    how: { title: 'How a site gets built', lede: 'Two to three weeks from the quote to launch.' },
    steps: [
      { title: 'Scope', body: 'Send a line about the business and what the site has to do. A written, fixed quote comes back within 24 hours.' },
      { title: 'Draft', body: 'You review real pages with your own copy on them, early.' },
      { title: 'Launch', body: 'I build it, test it on phone, tablet and desktop, then launch it on your domain.' },
      { title: 'Run', body: 'After launch I host it, keep it updated and make your edits, on the monthly plan.' },
    ],
    proof: ['third-strand-coffee'],
    proofBlock: {
      // The caption tells the one case (and the capture is the hero figure), so no story repeats it.
      stories: false,
      title: 'A recent build',
      caption:
        'I built the Third Strand Coffee Co. preview for a Glendale coffee shop. From November 20 through January 6, holiday bulbs replace the warm globe lights.',
    },
    pricingKeys: ['launch-site', 'managed-site'],
    cost: {
      line: 'Your written quote states the launch price and monthly management separately.',
      guarantees: ['day-one', 'fixed-price'],
    },
    faq: [
      { q: 'What does a website cost?', a: `A launch site is ${price('launch-site')}, paid once. Hosting, updates and edits after launch are ${range('managed-site')} a month, and your written quote states both.` },
      { q: 'Can you rebuild the site I already have?', a: 'Yes. I keep what works, move the content over and redirect old links so search engines can follow the move.' },
      { q: 'What does the monthly plan cover?', a: 'Hosting, security updates, uptime monitoring and content edits when you ask for them. One person handles all of it.' },
    ],
    partner: { title: 'Card payments through Blue Finch', slugs: ['blue-finch'] },
    closing: {
      salutation: 'To whoever owns the website,',
      title: 'Describe the business in one line.',
      lede: 'A written, fixed quote comes back within 24 hours.',
      secondary: EMAIL,
    },
    // Figure 13.4 (01): the Third Strand capture, marked up. B is the red callout.
    fig: {
      work: 'third-strand-coffee',
      callouts: [
        { key: 'A', label: 'Menu link' },
        { key: 'B', label: 'Order ahead', red: true },
        { key: 'C', label: 'Directions' },
        { key: 'D', label: 'String lights' },
      ],
      caption: { lead: 'Third Strand Coffee Co.', text: 'Glendale, Arizona. The order-ahead button sits beside the menu link.' },
    },
    cta: { label: 'Start your site', href: bookHref('websites') },
  },
  {
    slug: 'forward-deployed-engineering',
    no: '02',
    figure: 'stack',
    name: 'Forward deployed engineering',
    short: 'Engineering',
    label: 'Forward deployed engineering',
    url: '/services/forward-deployed-engineering/',
    headline: 'I build inside your systems, through your security review.',
    subline:
      'You see something running against your real data in the first week. Most scopes reach production in one to four weeks, and your team runs it from there.',
    line: 'I build AI inside your systems, through your security review, and hand it to your team.',
    highlights: ['A working prototype on your real data', 'Connectors, pipelines and permissions underneath', 'Handoff to the team that will run it'],
    summary: "When a deployment has to clear a bank's security review, the work is everything around the model. That's the part I build.",
    who: { title: 'When to bring me in' },
    forWho: [
      "Your AI pilot demoed well and then couldn't be deployed",
      "You're in banking, insurance, health or education, with a security review ahead",
      "Someone on your team owns a workflow that's ready to change",
    ],
    get: {
      title: 'What the build delivers',
      intro: "When a deployment has to clear a bank's security review, the work is everything around the model. That's the part I build.",
      photo: 'transit',
    },
    deliverables: [
      'A working prototype on your real data, with the risks in writing',
      'Agents wired to your data, custom applications, and the pipelines and permissions underneath',
      'A build that goes through your security review',
      'Handoff to the team that will run it',
      'Pattern libraries, playbooks and readiness checklists for the next build',
    ],
    how: { title: 'How a build runs', lede: 'People get specific about what they want once they can see their own data moving.' },
    steps: [
      { title: 'Discover', body: 'The first sessions are with your data and security people: the permissions model, where the data sits and what stalled any earlier attempt.' },
      { title: 'Prototype', body: 'I can connect an agent to your live data in five to ten minutes. A usable prototype takes an afternoon.' },
      { title: 'Build', body: 'The build happens in your systems. Most scopes reach production in one to four weeks.' },
      { title: 'Hand over', body: 'Your team runs it and keeps the patterns and checklists, so the next build starts from them.' },
    ],
    // ART-DIRECTION.md 8.16 ruler (legacy-source:index.html How I work: "five minutes, sometimes ten",
    // "a usable prototype takes an afternoon", "production in one to four weeks for most scopes").
    // minutes: [low, high] on the log scale the ruler draws; "an afternoon" is one approximate tick.
    ruler: {
      caption: 'Drawn to a log scale, minutes to weeks.',
      marks: [
        { value: '5–10 min', label: 'an agent on your live data', minutes: [5, 10] },
        { value: 'an afternoon', label: 'a usable prototype' },
        { value: '1–4 weeks', label: 'production, for most scopes', minutes: [10080, 40320] },
      ],
    },
    proof: ['domopalooza-keynote-build', 'domo-ai-pipeline-audit', 'domo-delivery-practice'],
    proofBlock: {
      title: 'Work on governed enterprise data',
      caption:
        "At Domopalooza 2026 I wired five agents to governed enterprise data with Claude Code, live and unrehearsed inside Domo's CEO keynote. The same keynote's pipeline audit logged 25 fixes across 5 ETLs, with zero errors applying the changes.",
      // COPY-V2 E2 "Third item" ("A 67-person delivery practice, built from zero at Domo inside a
      // year."), set as that story's headline (headlines take no full stop, 8.22).
      headlines: { 'domo-delivery-practice': 'A 67-person delivery practice, built from zero at Domo inside a year' },
      photo: 'keynote',
    },
    pricingKeys: ['idea-sprint', 'mvp-build', 'product-partner'],
    cost: {
      line: 'The Idea Sprint tests the idea on your data before you commit to a build.',
    },
    faq: [
      { q: 'Do you work inside our environment?', a: 'Yes, the build happens in your systems, so your reviewers judge working software in your own environment. I hit the connectors, sign-in, pipelines and access rules early instead of at the end.' },
      { q: "What if the first day isn't the direction we want?", a: "You stop, and the first payment is refunded. At the end of day one you see working software on your own data, so you're judging something real." },
      { q: 'Who runs it after launch?', a: `Your team. During discovery we name who will own the workflow, and the handoff centers on what they need to operate it. For ongoing help, Product Partner is ${range('product-partner')} a month.` },
    ],
    partner: { title: 'Partners for bigger builds', slugs: ['clearsquare', 'go-ai'] },
    closing: {
      salutation: PROBLEM,
      title: 'Bring one workflow someone on your team owns.',
      lede: 'An analyst checking dataflows for errors, or an ops team routing records. Send a line about it and get a written, fixed quote within 24 hours.',
      secondary: EMAIL,
    },
    // Figure 13.4 (02): where the work sits, bands listed top to bottom as drawn.
    fig: {
      bands: ['The app your team uses', 'Model', 'Pipelines', 'Sign-in and access rules by role', 'Connectors', 'Your data: warehouse, CRM, files'],
      bracket: { from: 'Pipelines', to: 'Connectors', label: 'I hit these early' },
      tag: 'Built in your systems',
      caption: 'Most of a deployment is everything around the model, inside your environment.',
    },
    cta: { label: callLabel('a scoping call'), href: bookHref('forward-deployed-engineering') },
  },
  {
    slug: 'agentic-workflows',
    no: '03',
    figure: 'workflow',
    name: 'Agentic workflow optimization',
    short: 'Agents',
    label: 'Agentic workflow optimization',
    url: '/services/agentic-workflows/',
    headline: 'I put agents on the work nobody documented.',
    subline:
      "I map one team's handoffs, approvals and copy-paste between systems, then put the best target on an agent.",
    line: "I map one team's repeat work and put the best target on an agent.",
    highlights: ["A map of one team's repeat work", 'Ranked targets, with the hours at stake', 'One agent in production, with human checkpoints'],
    summary: 'I estimate the hours at stake and the risk for each task. You choose which one I build first.',
    who: { title: 'Where an agent helps' },
    forWho: [
      'A team retypes records from one system into another',
      'People classify, route or check the same kind of record every week',
      'A manager signs off the same request type every day',
    ],
    get: { title: 'What the workflow audit delivers', intro: 'I estimate the hours at stake and the risk for each task. You choose which one I build first.' },
    deliverables: [
      "A map of one team's repeat work",
      'Ranked automation targets, with the hours at stake',
      'One agent in production on your systems',
      'Human checkpoints wherever a person has to decide',
      'Access rules by role, on your own data',
    ],
    how: { title: 'How we pick the first workflow', lede: 'Two to three weeks from the first sit-down to one agent in production.' },
    steps: [
      { title: 'Sit in', body: 'I sit with the team and log the repeat work: handoffs, approvals, copy-paste between systems.' },
      { title: 'Rank', body: 'Each task gets an hours-at-stake estimate and a risk call. You pick the first target.' },
      { title: 'Build', body: 'I build the agent for the workflow you chose and put it into production on your systems.' },
      { title: 'Reuse', body: 'The patterns and checklists from the first agent carry over to the next one.' },
    ],
    proof: ['domopalooza-keynote-build', 'governed-agents-podcast', 'domo-ai-pipeline-audit'],
    proofBlock: {
      title: 'Agents built in public',
      caption:
        "At Domopalooza 2026 I built five agents live in the CEO keynote. In a 39-minute podcast episode with Domo CMO Mark Boothe, I built a human-resources app live.",
    },
    // ART-DIRECTION.md 13.3 row 1b and 9.3: the podium-1400 photo band under the hero (this page
    // only). Caption and alt: COPY-V2 B3 (legacy alt, verbatim).
    band: {
      file: 'podium-1400',
      alt: 'Will West presenting at the Domopalooza 2026 keynote, Josh James watching',
      caption: { lead: 'Domopalooza 2026, the CEO keynote.', text: 'Josh James watching from the right.' },
    },
    pricingKeys: ['workflow-audit', 'mvp-build'],
    cost: {
      line: 'Larger workflows are scoped as an MVP build.',
    },
    faq: [
      { q: 'Which work suits an agent?', a: 'Classification, extraction, routing and retrieval make up most of the volume. They run below frontier capability, which is why local models keep taking more of them.' },
      { q: 'Does the agent make the judgment calls?', a: 'No. Agents take the mechanical parts, and human checkpoints sit wherever a person has to decide.' },
      { q: 'Do running costs keep growing?', a: 'As the reusable parts improve, a task can use fewer tokens or run on a smaller model.' },
    ],
    partner: { title: 'Private inference through Go.AI', slugs: ['go-ai'] },
    closing: {
      salutation: PROBLEM,
      title: 'Name the task your team repeats every week.',
      lede: 'Send a line about it. A written, fixed quote comes back within 24 hours.',
      secondary: EMAIL,
    },
    // Figure 13.4 (03): an example workflow; `decide` is the step a person keeps.
    fig: {
      steps: ['Request arrives by email', 'Retyped into the CRM', 'Checked against the policy sheet', 'Approve?', 'Filed, customer notified'],
      decide: 4,
      decideLabel: 'A person decides',
      approvedLabel: 'If approved',
      agentLabel: 'Agent takes these',
      caption: 'An example, not a client workflow. The agent takes the repeat steps; a person keeps the approval.',
    },
    cta: { label: callLabel('a workflow call'), href: bookHref('agentic-workflows') },
  },
  {
    slug: 'saas-replacement',
    no: '04',
    figure: 'bricks',
    name: 'SaaS replacement',
    short: 'Replace SaaS',
    label: 'SaaS replacement',
    url: '/services/saas-replacement/',
    headline: 'I replace rented software with an app you own.',
    subline:
      'Most core SaaS functions can now be rebuilt in-house, fitted to how your team works. The audit also tells you which tools to keep.',
    line: "Rebuild a per-seat tool as an app you own, or find out it's worth keeping.",
    highlights: ['A keep-or-replace call on each tool', 'One custom app on your data', 'Your data migrated from the old tool'],
    startWith: 'Custom replacement app',
    summary: 'One custom app that does the job you rent a tool for today, with the code and data in your hands.',
    who: { title: 'When replacing makes sense' },
    forWho: [
      'You pay per seat for the few features your team uses',
      'Your team stitches three tools together to run one process',
      'A renewal date is coming and nobody has checked usage',
    ],
    get: { title: 'What the replacement includes', intro: 'One custom app that does the job you rent a tool for today, with the code and data in your hands.' },
    deliverables: [
      'An audit of the tools you pay for, with a keep-or-replace call on each',
      'One custom app on your data, fitted to how the team works',
      'Your data migrated from the old tool',
      'Code and data you own',
      'Old and new running side by side until you cancel',
    ],
    how: { title: 'How a replacement runs', lede: 'Three to six weeks from audit to switch-over.' },
    steps: [
      { title: 'Audit', body: 'List the tools, seats and renewal dates. I flag what your team actually uses.' },
      { title: 'Decide', body: 'Run your own numbers in the calculator. Keep the SaaS wherever it still does the job better.' },
      { title: 'Build', body: 'One custom app, fitted to how your team works.' },
      { title: 'Switch', body: 'I migrate the data and run both side by side. Cancel the subscription when you trust the new app.' },
    ],
    proof: [],
    // No replacement case study exists: the night band shows the playbooks and the keep list.
    proofBlock: {
      title: "What I'd replace first",
      caption:
        "No replacement case study is published yet. Below are the six categories I'd look at first, the signs to look for, and the cases where a tool is worth keeping.",
      keepTitle: 'When to keep the SaaS',
      keepLede: 'The audit says so plainly. Run your own numbers before you decide.',
      keepLink: { label: 'Run your numbers', href: '/replace/' },
    },
    pricingKeys: ['saas-replacement-app', 'product-partner'],
    cost: {
      line: 'What you save depends on your seats and renewals, so the calculator runs on your numbers.',
    },
    faq: [
      { q: 'How much will we save?', a: "It depends on your seats, prices and renewal dates, so I don't quote a savings figure. The calculator on the Replace SaaS page runs on your numbers." },
      { q: 'When should we keep the SaaS?', a: "When it's cheap per seat and does the job, when other systems depend on it, or when it carries compliance you'd have to rebuild." },
      { q: 'Who maintains the app?', a: `Your team, with the code and data in your hands. Or keep me on as a Product Partner at ${range('product-partner')} a month.` },
    ],
    partner: null,
    closing: {
      salutation: PROBLEM,
      title: "Start with the tool you'd cancel first.",
      lede: 'Run your own numbers first, or send a line about it for a written, fixed quote within 24 hours.',
      secondary: { label: callLabel('a 20-minute call'), href: bookHref('saas-replacement') },
    },
    // Figure 13.4 (04): the bricks (src/figs/bricks.mjs, WS5) on a night plate; caption COPY-V2 C6.
    fig: { caption: 'Six examples of tools to assess. The quote covers one replacement app.' },
    cta: { label: 'Run your numbers', href: '/replace/' },
  },
  {
    slug: 'ai-training',
    no: '05',
    figure: 'seats',
    name: 'AI training',
    short: 'Training',
    label: 'AI training',
    url: '/services/ai-training/',
    headline: "The job is finished when your team doesn't need me.",
    subline:
      'Hands-on sessions on the tools your teams already use, for up to 200 people at a time. Each session comes with a prompt and workflow playbook to keep.',
    line: 'Hands-on sessions on your own tools, for teams of up to 25, 75 or 200.',
    highlights: ['Exercises built on your workflows', 'Separate tracks for builders and everyone else', 'A prompt and workflow playbook to keep'],
    summary:
      'If a tool only works while its trainer is in the room, the team still depends on one person. So the exercises run on your work.',
    who: { title: 'Who the training is for' },
    forWho: [
      'Leaders rolling out an AI tool to the whole company',
      'Teams that tried AI once and went back to the old way',
      'Engineers and analysts who want a hands-on Claude Code track',
    ],
    get: {
      title: 'What each session includes',
      intro: 'If a tool only works while its trainer is in the room, the team still depends on one person. So the exercises run on your work.',
    },
    deliverables: [
      'Live, hands-on sessions for up to 200 people',
      'Exercises built on your tools and workflows',
      'Separate tracks for builders and everyone else',
      'A prompt and workflow playbook to keep',
      'A shortlist of ideas worth building (department and all-hands days)',
    ],
    how: { title: 'How a session comes together', lede: 'From the quote to a half or full day in the room.' },
    steps: [
      { title: 'Scope', body: 'Send the headcount, the tools and the roles. A written, fixed quote comes back within 24 hours.' },
      { title: 'Build the exercises', body: "I build them on your workflows, so people practice on work they'll do next week." },
      { title: 'Teach', body: 'Half or full day, hands-on, up to 200 people per session, on site or remote.' },
      { title: 'Follow through', body: 'Everyone keeps the playbook. Your leads get the shortlist of ideas worth building.' },
    ],
    // claude-code-enablement links to this very page; the photos carry the sessions instead.
    proof: [],
    proofBlock: {
      title: "Sessions I've run",
      caption:
        'At Domo I built a 67-person delivery practice from zero, and several hundred more people have come through the training beneath it, across departments and inside customer organizations.',
      // ART-DIRECTION.md 9.3: domo-stc-720 (<= 432px) and a photo pair (workshop, Logisteed).
      photo: 'domo-enablement',
      pair: ['workshop', 'logisteed'],
    },
    pricingKeys: ['training-team', 'training-department', 'training-all-hands'],
    cost: { line: 'I can run the session on site or remotely.' },
    faq: [
      { q: 'How many people per session?', a: 'Up to 200. Team sessions take up to 25 people and department sessions up to 75.' },
      { q: 'Is it hands-on?', a: 'Yes. The exercises are built on your own tools and workflows, and the all-hands day pairs a keynote with hands-on labs.' },
      { q: 'On site or remote?', a: 'Either. I work from Phoenix and travel when the work earns the trip, and customer sessions have taken me as far as Tokyo.' },
    ],
    partner: null,
    closing: {
      salutation: PROBLEM,
      title: 'Send your headcount and the tools you use.',
      lede: 'A written, fixed quote comes back within 24 hours.',
      secondary: EMAIL,
    },
    // Figure 13.4 (05): the 200 seats with the three tier rows (src/figs/seats.mjs, WS5).
    fig: { caption: 'One session seats up to 200. Row one is a team of 25; rows one to three, a department of 75.' },
    cta: { label: callLabel('a training call'), href: bookHref('ai-training') },
  },
  {
    slug: 'hackathons',
    no: '06',
    figure: 'judging-sheet',
    name: 'Hackathon hosting',
    short: 'Hackathons',
    label: 'Hackathon hosting',
    url: '/services/hackathons/',
    headline: 'Hackathons work better than documentation.',
    subline:
      'Your teams spend one or two days building working prototypes on real data. I run the event, and your teams keep what they build.',
    line: 'Mixed teams build working prototypes on real data in one or two days.',
    highlights: ['Prep with your leads: themes, data, teams', 'Judging and a demo hour', 'Prototypes your teams keep'],
    summary: 'The capability stays with the people closest to the problem, and so do the prototypes.',
    who: { title: 'Who a hackathon suits' },
    forWho: [
      'Leaders who want AI ideas from the people closest to the work',
      'Companies that want proof on real data before funding a build',
      "Teams that have read the AI memo and haven't built anything yet",
    ],
    get: { title: 'What the event includes', intro: 'The capability stays with the people closest to the problem, and so do the prototypes.' },
    // F-5: who staffs the event is unconfirmed, so the facilitation line names no one.
    deliverables: [
      'Prep with your leads: themes, data access and team mix',
      'Facilitation for the whole event',
      'Judging criteria and a demo hour',
      'Working prototypes your teams keep',
      'A ranked shortlist of what to fund next',
    ],
    how: { title: 'How the event runs', lede: 'Prep with your leads, then one or two days of building.' },
    steps: [
      { title: 'Frame', body: 'I pick themes with your leaders and set up safe access to real data.' },
      { title: 'Build', body: 'Mixed teams build for one or two days. I unblock, coach and keep time.' },
      { title: 'Demo', body: 'Every team demos to the room, and judges score impact and feasibility.' },
      { title: 'Fund', body: 'The winning idea can become an MVP build, quoted in writing like any other.' },
    ],
    proof: [],
    proofBlock: {
      title: 'The record behind it',
      caption:
        'No hackathon case study is published yet. The record behind it: a 67-person delivery practice built from zero at Domo, and hundreds trained across departments and customer teams.',
      // ART-DIRECTION.md 9.3: never captioned as a hackathon.
      photo: 'mainstage',
    },
    pricingKeys: ['hackathon'],
    cost: { line: 'Prep with your leads is included in the event price.' },
    faq: [
      { q: 'Do people need to code?', a: 'No. Mixed teams pair builders with the people closest to the problem.' },
      { q: 'What do we keep?', a: 'The working prototypes your teams build, and a ranked shortlist of what to fund next.' },
      { q: 'What happens to the winning idea?', a: `It can become an MVP build, quoted in writing like any other: ${price('mvp-build')} over two to four weeks.` },
    ],
    partner: null,
    closing: {
      salutation: PROBLEM,
      title: 'Pick the problems worth a day of building.',
      lede: 'Send the headcount and the themes. A written, fixed quote comes back within 24 hours.',
      secondary: EMAIL,
    },
    // Figure 13.4 (06): an example judging sheet; `ring` is the red-ringed column.
    fig: {
      columns: ['Team', 'Impact', 'Feasibility', 'Fund next'],
      teams: ['Team 1', 'Team 2', 'Team 3', 'Team 4'],
      ring: 'Fund next',
      caption: 'An example judging sheet. Judges score impact and feasibility, and the shortlist ranks what to fund next.',
    },
    cta: { label: callLabel('a hackathon call'), href: bookHref('hackathons') },
  },
  {
    slug: 'consulting',
    no: '07',
    figure: 'two-weeks',
    name: 'Business consulting',
    short: 'Consulting',
    label: 'AI and business consulting',
    url: '/consulting/',
    headline: 'You talk to the person who writes the code.',
    subline:
      'A two-week AI strategy sprint: interviews with your leaders and the people doing the work, ranked opportunities with costs and a written 90-day plan.',
    line: 'Two weeks to find where AI pays back, ending in a written 90-day plan.',
    highlights: ['Interviews with leaders and the people doing the work', 'Ranked opportunities, with costs', 'Fixed quotes for the first builds'],
    summary: 'Two weeks to find where AI pays back in your business. Build with me or without me.',
    who: { title: 'Who the sprint is for' },
    forWho: [
      'Executives asked for an AI plan with a deadline',
      "Owners who can't yet say where AI fits in the business",
      'Leaders deciding whether to build, buy or wait',
    ],
    get: { title: 'What the two weeks produce', intro: 'Two weeks to find where AI pays back in your business. Build with me or without me.' },
    deliverables: [
      'Interviews with leaders and the people doing the work',
      'Ranked AI opportunities, each with a cost',
      'A build-versus-buy call for each',
      'A written 90-day plan your team can run',
      'Fixed quotes for the first builds',
    ],
    how: { title: 'How the two weeks run', lede: null },
    steps: [
      { title: 'Listen', body: 'Short interviews with leaders, data owners and the people doing the work.' },
      { title: 'Map', body: 'We trace where the data sits, who owns each workflow and what blocked earlier attempts.' },
      { title: 'Rank', body: 'Each opportunity gets a cost and a risk call.' },
      { title: 'Plan', body: 'You get the written plan and fixed quotes for the first builds.' },
    ],
    // E7 #inside: the legacy consulting answers (legacy-source:consulting/index.html), nearly verbatim.
    inside: {
      title: 'Data access, security review and handoff',
      blocks: [
        {
          title: 'Bring one workflow.',
          body: 'Start with a workflow someone on your team owns: an analyst checking dataflows for errors, or an operations team classifying and routing records.',
          link: { label: 'Read the pipeline audit', href: '/work/domo-ai-pipeline-audit/' },
        },
        {
          title: 'Data and security people in the first session',
          body: 'We trace where the records sit, which permissions the workflow needs and what blocked earlier attempts.',
        },
        {
          title: 'Reviewers see working software.',
          body: 'Building against those constraints gives your reviewers working software to evaluate in your own environment.',
        },
        {
          title: 'Your team takes it over.',
          body: 'During discovery we identify who will own the workflow after launch. The build and handoff center on what those people need to run it.',
        },
      ],
    },
    proof: ['domo-ai-pipeline-audit'],
    proofBlock: {
      title: 'A pipeline audit, live',
      caption:
        "Two mortgage dataflows ran without an error and still produced wrong numbers. I found why, live, with Claude Code and the Domo API: 25 fixes across 5 ETLs, with zero errors applying the changes. In another pipeline I'd look first for repeated conditions, filters that match no records and missing fallback values.",
      // The printout carries the case (its tally and rows); #inside links to the write-up.
      stories: false,
      photo: 'keynote',
      printout: true,
    },
    pricingKeys: ['strategy-sprint', 'idea-sprint'],
    cost: {
      line: 'If you want to test an idea from the plan, the one-week Idea Sprint is the smallest first build.',
    },
    faq: [
      { q: 'What should we bring?', a: 'A workflow someone on your team owns, such as an analyst checking dataflows for errors or an ops team classifying and routing records.' },
      { q: 'Who joins the first session?', a: 'The workflow owner and the people responsible for your data and security. They know what blocked earlier attempts.' },
      { q: 'Do we have to build with you?', a: 'No, the plan is yours. If you do build with me, the first builds in it come with fixed quotes.' },
      { q: 'What does it cost to start a build?', a: `A one-week Idea Sprint is ${price('idea-sprint')}. An MVP build is ${price('mvp-build')} over two to four weeks, scoped in writing before work starts.` },
    ],
    partner: { title: 'A team through ClearSquare', slugs: ['clearsquare'] },
    closing: {
      salutation: PROBLEM,
      title: 'Tell me what has blocked AI so far.',
      lede: 'Start with a short call. If it fits, I scope the sprint in writing before either of us commits.',
      secondary: EMAIL,
    },
    // Figure 13.4 (07): two weeks drawn as a plan; phases at equal widths, order fixed.
    fig: {
      phases: ['Listen', 'Map', 'Rank', 'Plan'],
      out: ['Written 90-day plan', 'Fixed quotes for the first builds'],
      caption: 'The order of the two weeks is fixed; how long each phase takes depends on how many people we interview.',
    },
    cta: { label: 'Start a strategy sprint', href: bookHref('consulting') },
  },
];

// SaaS replacement until /replace/ is a public page (Week 4): the page promises no calculator
// (C10). service-page.mjs swaps these in while the generator lists /replace/ as a noindex stub, and
// the calculator lines above return on their own once it is published. Same rule as home C6.
{
  const saas = services.find((s) => s.slug === 'saas-replacement');
  saas.untilCalculator = {
    cta: { label: callLabel('a 20-minute call'), href: bookHref('saas-replacement') },
    steps: saas.steps.map((st) => (st.title === 'Decide' ? { ...st, body: 'Keep the SaaS wherever it still does the job better. The audit says which tools those are.' } : st)),
    proofBlock: { ...saas.proofBlock, keepLede: 'The audit says so plainly.', keepLink: null },
    cost: { ...saas.cost, line: "What you save depends on your seats and renewals, so I don't quote a savings figure." },
    faq: saas.faq.map((f, i) => (i === 0 ? { ...f, a: "It depends on your seats, prices and renewal dates, so I don't quote a savings figure." } : f)),
    closing: { ...saas.closing, lede: 'Send a line about it. A written, fixed quote comes back within 24 hours.', secondary: null },
  };
}

export function serviceBySlug(slug) {
  return services.find((s) => s.slug === slug);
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
    signs: 'You pay for viewer seats to read a few reports.',
    build: 'Focused dashboards on your warehouse, plus an agent that answers in plain English.',
  },
  {
    key: 'helpdesk',
    category: 'Help desk and ticketing',
    signs: 'Many tickets ask the same questions, answered by hand.',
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
