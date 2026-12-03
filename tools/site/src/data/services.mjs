// The eight services: the seven of REDESIGN.md section 1, in that order, then apps (Dec 2026). Every word follows COPY-V2.md (binding from
// Week 3): section D2 for `line` and `highlights`, E1–E7 for the page copy. Lengths (COPY-V2 A3):
// H1 <= 10 words, ledes <= 2 sentences and 32 words, index lines <= 16 words, list items <= 12 words.
// Each service names its own offers. The template reads their rates from pricing.mjs.
// proof lists work.mjs slugs; empty means no real case exists yet (the page says so plainly).
//
// Fields servicePage() reads (src/components/service-page.mjs, ART-DIRECTION.md 13.3):
//   no          '01'…'08', the service's number everywhere (hero scope, index, breadcrumb, footer; rule 6)
//   figure      which hero figure to draw (13.4): 'page-markup' | 'stack' | 'workflow' | 'bricks' |
//               'seats' | 'judging-sheet' | 'two-weeks' | 'photo' (fig.photo: a proof.mjs photo key,
//               drawn in an arch); its words are in `fig`
//   label       the breadcrumb and hero label (E0: the full name; consulting differs)
//   headline    hero H1 · subline: hero deck · line: the index line (D2) · highlights: three D2 items
//   startWith   the spec block's "Start with" when it differs from the entry offer's name (E4)
//   specThen    a recurring pricing key shown as "then $…/mo" under the timeline (none set today)
//   sharedKeys  pricingKeys this service sells but another service owns (apps: the App MVP)
//   forWho      three lines; a line may be { text, link } where a phrase links to another page
//   page        { title, description, related } for a page src/pages/services.mjs has no config for
//   who / forWho · get / deliverables · how / steps · proofBlock · cost · faq · partner · closing
//   partner     { title, slugs, pitch: { slug: line } }: the related section's partner cards; a
//               pitch is that card's one cross-sell line (v2.1 referral addendum)
//   proofBlock  title, caption (the band's text), photo / pair / printout (the band's figure),
//               stories: false (the caption already tells the one case), headlines: { workSlug:
//               headline } (a page's own headline for a story, COPY-V2 E2 "Third item")
//   cta         the hero and cost-block primary (label through callLabel() where it names a call)
// summary: kept for the page stubs and older readers; it is the "What you get" intro.
import { tiers } from './training.mjs';
import { bookHref, callLabel } from './site.mjs';
import { priceFor, timelineInWords, UNIT_WORDS } from './pricing.mjs';

const EMAIL = { label: 'Email quotes@willwest.dev', href: 'mailto:quotes@willwest.dev' };
const PROBLEM = 'To whoever owns the problem,';

// The App MVP's length and starting rate in prose ('two to four weeks', '$500 a week'), read from
// its pricing row so the apps page can never drift from pricing.mjs.
const mvpRow = priceFor('app-mvp');
const mvpWeeks = timelineInWords(mvpRow.timeline);
const mvpRate = `$${mvpRow.price.min.toLocaleString('en-US')}${UNIT_WORDS[mvpRow.price.unit]}`;

// Read delivery eligibility from the same tier formats as the training rate table.
const trainingVenues = [
  { format: 'On site or remote', text: 'sessions can run on site or remotely.' },
  { format: 'On site', text: 'sessions run on site.' },
].map(({ format, text }) => {
  const names = tiers.filter((tier) => tier.formats.includes(format)).map((tier) => tier.name);
  return names.length ? `${names.join(' and ')} ${text}` : '';
}).filter(Boolean).join(' ');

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
      'A clean, fast site for your business, live on your domain in two to three weeks. Hosting, updates and edits are billed by the year.',
    line: 'A site live in two to three weeks, hosted and kept up to date.',
    highlights: ['Tested on phone, tablet and desktop', 'Hosting, updates and edits included', 'Get found on Google and in AI answers'],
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
      'Hosting, security updates and edits on request, billed yearly',
    ],
    how: { title: 'How a site gets built', lede: 'Two to three weeks from the quote to launch.' },
    steps: [
      { title: 'Scope', body: 'Tell me about the business and what the site has to do.' },
      { title: 'Draft', body: 'You review real pages with your own copy on them, early.' },
      { title: 'Launch', body: 'I build it, test it on phone, tablet and desktop, then launch it on your domain.' },
      { title: 'Run', body: 'After launch I host it, keep it updated and make your edits, billed by the year.' },
    ],
    proof: ['third-strand-coffee'],
    proofBlock: {
      // The caption tells the one case (and the capture is the hero figure), so no story repeats it.
      stories: false,
      title: 'A recent build',
      caption:
        'I built the Third Strand Coffee Co. preview for a Glendale coffee shop. From November 20 through January 6, holiday bulbs replace the warm globe lights.',
    },
    pricingKeys: ['basic-site', 'site-seo'],
    cost: {
      line: 'Start with the basic site, or add the work to get found on Google and in AI answers.',
    },
    faq: [
      { q: 'How is the site billed?', a: 'By the year. The Basic website starts at $100 a year, and Website + SEO/AIO starts at $500 a year.' },
      { q: 'Can you rebuild the site I already have?', a: 'Yes. I keep what works, move the content over and redirect old links so search engines can follow the move.' },
      { q: 'What does the yearly price cover?', a: 'Hosting, security updates and content edits when you ask for them. One person handles all of it.' },
    ],
    partner: { title: 'Card payments', slugs: ['blue-finch'], pitch: { 'blue-finch': 'Taking card payments? 0% processing rate on eligible card sales through BlueFinch.' } },
    closing: {
      salutation: 'To whoever owns the website,',
      title: 'Describe the business in one line.',
      lede: 'What should a visitor be able to do on your site?',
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
      'Agents wired to your data, custom applications and the pipelines and permissions underneath',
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
        "At Domopalooza 2026 I wired five agents to governed enterprise data with Claude Code, live and unrehearsed inside Domo's CEO keynote. The same keynote's pipeline audit logged 25 fixes across 5 pipelines, with zero errors applying the changes.",
      // COPY-V2 E2 "Third item" ("A 67-person delivery practice, built from zero at Domo inside a
      // year."), set as that story's headline (headlines take no full stop, 8.22).
      headlines: { 'domo-delivery-practice': 'A 67-person delivery practice, built from zero at Domo inside a year' },
      photo: 'keynote',
    },
    pricingKeys: ['idea-sprint', 'app-mvp', 'product-partner'],
    cost: {
      line: 'The Idea Sprint tests the idea on your data before you commit to a build.',
    },
    faq: [
      { q: 'Do you work inside our environment?', a: 'Yes, the build happens in your systems, so your reviewers judge working software in your own environment. I hit the connectors, sign-in, pipelines and access rules early instead of at the end.' },
      { q: 'Can we test an idea first?', a: 'Yes. The one-week Idea Sprint gives you a prototype on your data and the risks in writing before you decide whether to build.' },
      { q: 'Who runs it after launch?', a: 'During discovery we name who on your team will own the workflow, and the handoff centers on what they need to operate it. Product Partner covers ongoing help.' },
    ],
    partner: { title: 'Partners for bigger builds', slugs: ['clearsquare', 'go-ai'], pitch: { 'go-ai': "Data can't leave the building? Private AI servers through Go.AI." } },
    closing: {
      salutation: PROBLEM,
      title: 'Bring one workflow someone on your team owns.',
      lede: 'An analyst checking reports for errors, for example, or an ops team routing records.',
      secondary: EMAIL,
    },
    // Figure 13.4 (02): where the work sits, bands listed top to bottom as drawn.
    fig: {
      bands: ['The app your team uses', 'Model', 'Pipelines', 'Sign-in and access rules by role', 'Connectors', 'Your data: databases, CRM, files'],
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
    highlights: ["A map of one team's repeat work", 'Ranked targets, with the hours at stake', 'One agent live, with human checkpoints'],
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
      'One agent live on your systems',
      'Human checkpoints wherever a person has to decide',
      'Access rules by role, on your own data',
    ],
    how: { title: 'How we pick the first workflow', lede: 'Two to three weeks from the first sit-down to one agent live.' },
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
    pricingKeys: ['workflow-audit'],
    cost: {
      line: 'Larger workflows are scoped as an App MVP.',
      link: { label: 'App MVP', href: '/services/apps/#price-app-mvp' },
    },
    faq: [
      { q: 'Which work suits an agent?', a: 'Classification, extraction, routing and retrieval make up most of the volume. They run below frontier capability, which is why local models keep taking more of them.' },
      { q: 'Does the agent make the judgment calls?', a: 'No. Agents take the mechanical parts, and human checkpoints sit wherever a person has to decide.' },
      { q: 'Do running costs keep growing?', a: 'As the reusable parts improve, a task can use fewer tokens or run on a smaller model.' },
    ],
    partner: { title: 'Private AI', slugs: ['go-ai'], pitch: { 'go-ai': "Data can't leave the building? Private AI servers through Go.AI." } },
    closing: {
      salutation: PROBLEM,
      title: 'Name the task your team repeats every week.',
      lede: 'Which part can an agent handle, and where does a person need to decide?',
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
      'I audit the tool you want to replace and check which features your team uses. Sometimes the subscription is worth keeping.',
    line: "Rebuild a per-seat tool as an app you own, or find out it's worth keeping.",
    highlights: ['A keep-or-replace decision on one tool', 'One custom app on your data', 'Your data migrated from the old tool'],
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
      'An audit of one tool, with a recommendation to keep or replace it',
      'One custom app on your data, fitted to how the team works',
      'Your data migrated from the old tool',
      'Code and data you own',
      'Old and new running side by side until you cancel',
    ],
    how: { title: 'How a replacement runs', lede: 'Three to six weeks from audit to switch-over.' },
    steps: [
      { title: 'Audit', body: 'Bring the seat count and renewal date for the tool. I check which features your team uses.' },
      { title: 'Decide', body: 'Run your own numbers in the calculator. Keep the SaaS wherever it still does the job better.', link: { label: 'calculator', href: '/replace/#calculator' } },
      { title: 'Build', body: 'One custom app, fitted to how your team works.' },
      { title: 'Switch', body: 'I migrate the data and run both side by side. Cancel the subscription when you trust the new app.' },
    ],
    proof: [],
    // No replacement case study exists: the night band shows the playbooks and the keep list.
    proofBlock: {
      title: "What I'd replace first",
      caption:
        "No replacement case study is published yet. Below are the six categories I'd look at first, the signs to look for and the cases where a tool is worth keeping.",
      keepTitle: 'When to keep the SaaS',
      keepLede: 'The audit says so plainly. Run your own numbers before you decide.',
      keepLink: { label: 'Run your numbers', href: '/replace/' },
    },
    pricingKeys: ['saas-replacement-app'],
    cost: {
      line: 'The build price covers one replacement app. Product Partner covers ongoing work after launch.',
      link: { label: 'Product Partner', href: '/services/forward-deployed-engineering/#price-product-partner' },
    },
    faq: [
      { q: 'How much will we save?', a: "It depends on your seats, prices and renewal dates, so I don't quote a savings figure. The calculator on the Replace SaaS page runs on your numbers.", link: { label: 'calculator on the Replace SaaS page', href: '/replace/#calculator' } },
      { q: 'When should we keep the SaaS?', a: "When it's cheap per seat and does the job, when other systems depend on it, or when it carries compliance you'd have to rebuild." },
      { q: 'Who maintains the app?', a: 'Your team owns the code and data. You can run the app yourselves or keep me on for maintenance.' },
    ],
    partner: { title: 'A bigger team', slugs: ['clearsquare'], pitch: { clearsquare: 'Need more hands? A full data team through ClearSquare.' } },
    closing: {
      salutation: PROBLEM,
      title: "Start with the tool you'd cancel first.",
      lede: 'Which features does your team use often enough to keep paying for?',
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
    highlights: ['Exercises built on your workflows', 'Tracks by role on the Department day', 'A prompt and workflow playbook to keep'],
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
      'A session scoped to your headcount and roles',
      'Live instruction on the tools your team uses',
      'Hands-on exercises built around your workflows',
      'A prompt and workflow playbook to keep',
    ],
    how: { title: 'How a session comes together', lede: 'Team sessions take a half or full day. Department and All-hands sessions take a full day.' },
    steps: [
      { title: 'Scope', body: 'Tell me who will be there and which tools they use.' },
      { title: 'Build the exercises', body: "I build them on your workflows, so people practice on work they'll do next week." },
      { title: 'Teach', body: 'On the Department day, builders and their colleagues work in separate tracks. On the All-hands day, labs follow the keynote.' },
      { title: 'Follow through', body: 'Everyone keeps the playbook. Department and All-hands leads also get a shortlist of ideas worth building.' },
    ],
    // claude-code-enablement links to this very page; the photos carry the sessions instead.
    proof: [],
    proofBlock: {
      title: "Sessions I've run",
      caption:
        'At Domo I built a 67-person delivery practice from zero, and several hundred more people have come through the training beneath it, across departments and inside customer organizations.',
      pair: ['workshop', 'training'],
    },
    pricingKeys: tiers.map((tier) => tier.pricingKey),
    cost: { line: 'The group size determines the tier.' },
    faq: [
      { q: 'How many people per session?', a: 'Up to 200. Team sessions take up to 25 people and department sessions up to 75.' },
      { q: 'Is it hands-on?', a: 'Yes. The exercises are built on your own tools and workflows, and the all-hands day pairs a keynote with hands-on labs.' },
      { q: 'On site or remote?', a: trainingVenues },
    ],
    partner: null,
    closing: {
      salutation: PROBLEM,
      title: 'Send your headcount and the tools you use.',
      lede: 'Which workflow would you like people to practice?',
      secondary: EMAIL,
    },
    // Figure 13.4 (05): the 200 seats with the three tier rows (src/figs/seats.mjs, WS5).
    fig: { caption: 'Domopalooza mainstage, filling before a session.' },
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
      { title: 'Fund', body: 'The winning idea can become an App MVP, quoted in writing like any other.' },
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
      { q: 'What happens to the winning idea?', a: 'It can become an App MVP over two to four weeks. I scope that work in writing.', link: { label: 'App MVP', href: '/services/apps/#price-app-mvp' } },
    ],
    partner: null,
    closing: {
      salutation: PROBLEM,
      title: 'Pick the problems worth a day of building.',
      lede: 'Send the headcount and the themes.',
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
          body: 'Start with a workflow someone on your team owns: an analyst checking reports for errors, or an operations team classifying and routing records.',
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
        "Two mortgage pipelines ran without an error and still produced wrong numbers. I found why, live, with Claude Code and the Domo API: 25 fixes across 5 pipelines, with zero errors applying the changes. In another pipeline I'd look first for repeated conditions, filters that match no records and missing fallback values.",
      // The printout carries the case (its tally and rows); #inside links to the write-up.
      stories: false,
      photo: 'keynote',
      printout: true,
    },
    pricingKeys: ['strategy-sprint'],
    cost: {
      line: 'If you want to test an idea from the plan, the one-week Idea Sprint is the smallest first build.',
      link: { label: 'Idea Sprint', href: '/services/forward-deployed-engineering/#price-idea-sprint' },
    },
    faq: [
      { q: 'What should we bring?', a: 'A workflow someone on your team owns, such as an analyst checking reports for errors or an ops team classifying and routing records.' },
      { q: 'Who joins the first session?', a: 'The workflow owner and the people responsible for your data and security. They know what blocked earlier attempts.' },
      { q: 'Do we have to build with you?', a: 'No, the plan is yours. If you do build with me, the first builds in it come with fixed quotes.' },
      { q: 'How long does an App MVP take?', a: 'An App MVP takes two to four weeks, with the scope agreed in writing before work starts.', link: { label: 'App MVP', href: '/services/apps/#price-app-mvp' } },
    ],
    partner: { title: 'A bigger team', slugs: ['clearsquare'], pitch: { clearsquare: 'Need more hands? A full data team through ClearSquare.' } },
    closing: {
      salutation: PROBLEM,
      title: 'Tell me what has blocked AI so far.',
      lede: 'Bring one workflow and the name of the person who owns it.',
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
  {
    // The home hero's third pillar ("Internal and external apps"). It sells the App MVP and,
    // after launch, Product Partner: both rows stay owned by forward-deployed-engineering in
    // pricing.mjs (the /pricing/ estimator reads them from that panel), so they are listed here
    // as shared rows (`sharedKeys`). Every fact below is already on the site: the App MVP row,
    // the Day-1 checkpoint, the /pricing/ answers, work.mjs and the Domo career entry.
    slug: 'apps',
    no: '08',
    figure: 'photo',
    name: 'Internal and external apps',
    short: 'Apps',
    label: 'Internal and external apps',
    url: '/services/apps/',
    headline: 'I build the apps your staff and customers use.',
    subline:
      `Internal tools for your team and apps your customers use. The first version goes live in ${mvpWeeks}, billed by the week.`,
    line: `Tools for your staff and apps for your customers, live in ${mvpWeeks}.`,
    highlights: ['Internal tools that replace spreadsheets and retyping', 'Customer apps for ordering or booking', 'Billed by the week, handed to your team'],
    summary: 'A first version of your app that goes live, built where your data already lives.',
    who: { title: 'Who I build apps for' },
    forWho: [
      'Staff who retype the same data between spreadsheets and systems',
      'Customers who should be able to order or book without calling',
      { text: 'Teams paying per seat for a tool they could own instead', link: { label: 'paying per seat', href: '/services/saas-replacement/' } },
    ],
    get: { title: 'What the first version includes', intro: 'A first version of your app that goes live, built where your data already lives.' },
    deliverables: [
      'A first version your staff or customers can use',
      'Built inside your own systems, on your own data',
      'Through your security review, if you have one',
      'Handed to the people who will run it',
    ],
    how: { title: 'How an app gets built', lede: `The first version goes live in ${mvpWeeks}.` },
    steps: [
      { title: 'Scope', body: 'Tell me the job, where its data lives and who will use the app. The quote comes back in writing.' },
      { title: 'Prototype', body: 'A prototype your team can click through takes an afternoon, on your real data.' },
      { title: 'Build', body: 'I build it week by week until the first version is live.' },
      { title: 'Hand over', body: 'I hand the build to the people who will run it.' },
    ],
    proof: ['governed-agents-podcast', 'domopalooza-keynote-build'],
    proofBlock: {
      title: "Apps I've built",
      caption:
        'In a 39-minute podcast episode with Domo CMO Mark Boothe, I built an HR app live. At Domo I built custom applications and API connectors for enterprise accounts on fixed-timeline contracts.',
    },
    pricingKeys: ['app-mvp', 'product-partner'],
    sharedKeys: ['app-mvp', 'product-partner'],
    cost: {
      line: 'Billed by the week from the starting rate. Product Partner covers ongoing work after launch.',
    },
    faq: [
      { q: 'How is an app billed?', a: `By the week, from ${mvpRate}. A first version takes ${mvpWeeks}, with the scope agreed in writing before work starts.` },
      { q: 'Not sure the idea will work?', a: 'Start with the one-week Idea Sprint: a working prototype on your data, the risks in writing and a fixed quote for the build.', link: { label: 'Idea Sprint', href: '/services/forward-deployed-engineering/#price-idea-sprint' } },
      { q: 'Can my team take over after launch?', a: 'Yes. If you want ongoing help after that, Product Partner is the monthly option.' },
      { q: 'Who will I work with?', a: "Me, one person based in Phoenix. You talk to the person who writes the code." },
    ],
    partner: { title: 'Card payments', slugs: ['blue-finch'], pitch: { 'blue-finch': 'Taking card payments? 0% processing rate on eligible card sales through BlueFinch.' } },
    closing: {
      salutation: PROBLEM,
      title: 'Describe the app in one line.',
      lede: 'Who will use it, and what should they be able to do?',
      secondary: EMAIL,
    },
    // The hero photo (proof.mjs `transit`) in an arch, with its own caption.
    fig: { photo: 'transit', caption: 'Between meetings, Tokyo. Building from the back seat between customer meetings.' },
    accent: { headline: 'use.', who: 'apps', get: 'includes', how: 'built', proof: 'built', closing: 'line.' },
    cta: { label: 'Start your app', href: bookHref('apps') },
    // The page's title, meta description and related services (src/pages/services.mjs reads
    // PAGES[slug] first, then this). Title gets " — Will West" from the generator.
    page: {
      title: 'Apps for your team and customers',
      description: `Internal tools for your staff and apps for your customers, built by Will West. A first version live in ${mvpWeeks}, from ${mvpRate}.`,
      related: ['forward-deployed-engineering', 'saas-replacement', 'agentic-workflows'],
    },
  },
];

export function serviceBySlug(slug) {
  return services.find((s) => s.slug === slug);
}

// Older page imports also reach these offers through services.mjs.
export { saasPlaybooks, keepSaasWhen } from './pricing.mjs';
