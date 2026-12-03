// /partners/ and the three partner pages, in the clean design (ruling C1: no eyebrows).
//
// Each partner page: a dark hero under the header (.hero-under) with one italic accent word, the
// lede, the call and the small print (the referral-fee disclosure beside the primary); beside it,
// top-aligned with the H1, a raised card: "<Partner> at a glance" (the facts line as rows, the
// domain as plain text) and the services where the partner comes up. Then "Why go through me"
// (three numbered points in the italic promise numerals), the partner's own sections (a
// two-column list of rows, numbered steps, a statement or short rows), the other two partners
// and the letter.
//
// Partner cards (hub and "Other partners"): rendered here, not with partnerCard(), so the hub
// can carry the facts. A dark head holds the name and the place; the card line, the remaining
// facts and the link sit below. No monogram, no logo.
// The bands alternate paper and cream; the "Other partners" band takes whichever the last
// section did not, and the letter follows it.
//
// Facts policy: partner facts come from the partners' own sites, read on 3 Dec 2026 (the lead's
// partner spec v2 and its v2.1 referral addendum). Add no other partner facts, numbers, savings,
// client names or logos. No outbound links to partner sites: every CTA goes to Will's booking
// flow with the partner topic, and the partner's domain is plain text in the facts line.
// Prices come from pricing.mjs ("On request").
import { html } from '../lib/html.mjs';
import { partners } from '../data/partners.mjs';
import { priceFor } from '../data/pricing.mjs';
import { accent, button, linkArrow, notes } from '../components/ui.mjs';
import { closingLetter, relatedServices } from '../components/sections.mjs';

const DISCLOSURE = "I'm paid a referral fee when you sign up through me.";

const descriptions = {
  'blue-finch': 'Card payments through BlueFinch: a 0% merchant processing rate on eligible card sales under dual pricing, a free terminal for approved accounts, offered by Will West.',
  'go-ai': 'Private AI through Go.AI: on-premises AI servers and software for banks, credit unions, insurers and hospitals, offered by Will West.',
  clearsquare: 'ClearSquare, a Domo consulting partner in Orem, Utah: dashboards, data pipelines, analysts on demand and fractional data leadership, offered through Will West.',
};

// "Why go through me": the same first two points on every page; the third names what Will adds.
const why = (third) => [
  { title: 'A straight answer first.', body: "I'll tell you whether it fits before anyone sends a contract." },
  { title: 'A warm introduction.', body: 'I hand over your details and the context, so you skip the cold sales call and the repeat questions.' },
  { title: 'I stay in the loop.', body: third },
];
const STAY_BUILD = "One contact from first call to go-live, and I can build the parts they don't.";

// The page copy. Section kinds: list (rows in two columns), steps (numbered), text (a statement
// and its paragraphs), rows (a name and a line each, with an `also` note).
const COPY = {
  'blue-finch': {
    h1: ['Find out what your card fees really cost.', 'cost.'],
    lede: "Send me your last processing statement. I'll get it reviewed by BlueFinch and come back with your all-in rate and what dual pricing at a 0% processing rate would change.",
    more: 'BlueFinch runs a dual pricing program. You post a cash price and a card price, and eligible card sales carry a 0% merchant processing rate.',
    small: 'Monthly and account fees can still apply. The written proposal lists every one.',
    honest: 'Savings depend on your card volume and the approved terms. Nothing is guaranteed.',
    why: why('If I build your website, card payments go into it from day one.'),
    sections: [
      {
        kind: 'list', id: 'get', title: ['What you get', 'get'],
        items: [
          'A card terminal at no charge for approved dual-pricing accounts',
          'Online payments: payment links, website checkout and QuickBooks Online invoices',
          'QR code payments',
          'No long-term contract or cancellation fee in the published offer',
          'The BlueFinch Toolbox with processing: a website, review management, your Google Business Profile, bookkeeping and more (some tools need setup)',
          'A dedicated advisor',
        ],
      },
      {
        kind: 'steps', id: 'how', title: ['How it works', 'works'],
        items: [
          { title: 'Send a recent processing statement.', body: 'BlueFinch reads it and estimates what you pay today, every fee counted.' },
          { title: 'Get a written proposal.', body: 'An advisor confirms the details and lists every fee left to pay.' },
          { title: 'Plug in and take payments.', body: 'Once approved, connect the terminal to Wi-Fi and start.' },
        ],
      },
      {
        kind: 'text', id: 'fits', title: ['Who it fits', 'fits'],
        statement: 'Shops, restaurants, auto repair, dealerships, clinics, salons, home services and offices, in all 50 states.',
        paras: [
          "Best for businesses with steady card volume, especially if you're not sure what you pay now.",
          "Businesses with very little card volume won't see much difference.",
        ],
      },
    ],
  },
  'go-ai': {
    h1: ['Private AI that stays in your building.', 'building.'],
    lede: 'Go.AI builds on-premises AI for regulated businesses. The Go1 is a server you install on site.',
    more: 'It runs the AI model, search and agents locally, and by default your data never leaves your building. I help you work out whether you need it, which work it should take on first, and then introduce you to the Go.AI team.',
    why: why(STAY_BUILD),
    sections: [
      {
        kind: 'list', id: 'get', title: ['What you get', 'get'],
        items: [
          'The Go1: an AI server with NVIDIA Blackwell GPUs, from the Go1 mini (up to 200 users) to the Go1 MAX (up to 8,000)',
          'Go.OS, the software on it: a built-in model, search across your documents and systems, agents, and an audit trail of every action',
          'Ready-made apps for compliance, anti-money-laundering checks, lending and vendor management',
          "Fixed pricing with unlimited queries, so there's no per-use bill",
          'On-premises, private cloud or hybrid setups, with an air-gapped option',
        ],
      },
      {
        kind: 'rows', id: 'fits', title: ['Who it fits', 'fits'],
        rows: [
          { name: 'Banks', body: 'Know-your-customer and anti-money-laundering checks, regulatory reporting, document review.' },
          { name: 'Credit unions', body: 'Member questions, operational reviews, branch operations.' },
          { name: 'Healthcare', body: 'Medical coding, clinical documentation, protecting patient data.' },
        ],
        also: 'Also insurance and professional services.',
      },
    ],
  },
  clearsquare: {
    h1: ['A full data team when you need one, fast.', 'fast.'],
    lede: 'ClearSquare is a Domo consulting partner in Orem, Utah. They build dashboards, automated reports and data pipelines, and they can join your team for a project or lead your data work part-time.',
    more: 'I bring them in when a build needs more hands than mine. I scope the work, bring ClearSquare in, and stay your contact.',
    why: why(STAY_BUILD),
    sections: [
      {
        kind: 'list', id: 'do', title: ['What they do', 'do'],
        items: [
          'Dashboards and real-time reporting, including Domo builds, training and governance',
          'Data pipelines: cleaning, moving and modeling data, plus cloud migrations',
          'Analysts on demand, project by project',
          'A fractional chief data officer: part-time data leadership',
          'Custom software, ChatGPT integrations, and a white-labeled dashboard portal for reports you share with clients',
        ],
      },
      {
        kind: 'text', id: 'work', title: ['How they work', 'work'],
        statement: 'Time and materials, working as an extension of your team.',
        paras: [
          "Each person works with a handful of clients at a time, and they'd rather train someone inside your company to own the work than keep it forever.",
          'Clients range from local car dealerships to global drug makers.',
        ],
      },
    ],
  },
};

// A partner card: the name and place on a dark head, then the card line, the facts the place
// does not already say, and "About <name>". Facts are partners.mjs `facts`, said as written.
function card(p, level) {
  const h = `h${level}`;
  const rest = p.facts.filter((f) => !f.includes(p.place));
  return html`<article class="nameplate ptn-card" data-partner="${p.slug}">
    <div class="ptn-card__head">
      <${h} class="nameplate__name ptn-card__name">${p.name}</${h}>
      <p class="ptn-card__place">${p.facts.find((f) => f.includes(p.place)) || p.place}</p>
    </div>
    <div class="nameplate__text ptn-card__body">
      <p class="nameplate__line ptn-card__line">${p.line}</p>
      ${rest.length ? html`<ul class="ptn-card__facts" role="list">${rest.map((f) => html`<li>${f}</li>`)}</ul>` : null}
      <p class="nameplate__link">${linkArrow({ label: `About ${p.name}`, href: `/partners/${p.slug}/` })}</p>
    </div>
  </article>`;
}

const hub = {
  path: '/partners/',
  section: '/partners/',
  title: 'Partners',
  description: 'Card payments through BlueFinch, private AI servers through Go.AI, and dashboards and data teams with ClearSquare, offered by Will West.',
  render(ctx) {
    return html`<section class="section section--ground hero-under ptn-hero ptn-hero--hub" aria-labelledby="partners-title">
      <div class="container ptn-hero__grid">
        <h1 class="h1 ptn-hero__title" id="partners-title">${accent('Offered through partners', 'partners')}</h1>
        <div class="ptn-hero__side">
          <p class="lede ptn-hero__lede">Three partners I bring in for work outside my own builds: card payments, private AI servers and a full data team. Start with me and I'll introduce you.</p>
          <p class="ptn-hero__fine">Each is quoted on request. ${DISCLOSURE}</p>
        </div>
      </div>
    </section>
    <section class="section section--cream ptn-bench ptn-bench--hub" aria-label="The partners">
      <div class="container">
        <ul class="nameplates" role="list">${partners.map((p) => html`<li class="nameplates__item" data-reveal>
          ${card(p, 2)}
        </li>`)}</ul>
      </div>
    </section>${closingLetter(ctx)}`;
  },
};

// The raised card beside the hero copy: the partner's facts as rows (the domain is plain text,
// never a link: v2.1), then the services where the partner comes up.
function glance(p, services) {
  const facts = [...p.facts, p.domain];
  return html`<aside class="ptn-hero__card" aria-labelledby="${p.slug}-glance-title">
    <h2 class="ptn-hero__card-title" id="${p.slug}-glance-title">${accent(`${p.name} at a glance`, 'glance')}</h2>
    <div class="ptn-hero__card-grid">
      <ul class="ptn-glance" role="list">${facts.map((f) => html`<li class="${f === p.domain ? 'ptn-glance__item ptn-glance__item--domain' : 'ptn-glance__item'}">${f}</li>`)}</ul>
      ${services.length ? html`<div class="ptn-hero__card-services">
        <h3 class="ptn-hero__card-sub" id="${p.slug}-services-title">Comes up in these services</h3>
        ${relatedServices(services, { level: null, showPrices: false })}
      </div>` : null}
    </div>
  </aside>`;
}

function hero(ctx, p, copy, services) {
  const fine = [copy.honest, `${priceFor(p.pricingKey).priceLabel}.`, DISCLOSURE].filter(Boolean).join(' ');
  return html`<section class="section section--ground hero-under ptn-hero ptn-hero--partner" aria-labelledby="${p.slug}-title">
    <div class="container ptn-hero__grid">
      <div class="ptn-hero__entry">
        <h1 class="h1 ptn-hero__title" id="${p.slug}-title">${accent(...copy.h1)}</h1>
        <p class="lede ptn-hero__lede">${copy.lede}</p>
        ${copy.more ? html`<p class="ptn-hero__more">${copy.more}</p>` : null}
        ${copy.small ? html`<p class="ptn-hero__small">${copy.small}</p>` : null}
        <div class="ptn-hero__actions">
          ${button({ ...p.cta, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
        </div>
        <p class="ptn-hero__fine">${fine}</p>
      </div>
      ${glance(p, services)}
    </div>
  </section>`;
}

function whyBlock(p, copy) {
  return html`<section class="section section--paper ptn-sec ptn-why" aria-labelledby="${p.slug}-why-title">
    <div class="container ptn-sec__grid">
      <div class="ptn-sec__head" data-reveal>
        <h2 class="h2 ptn-sec__title" id="${p.slug}-why-title">${accent('Why go through me', 'me')}</h2>
      </div>
      <div class="ptn-sec__body" data-reveal>${notes(copy.why, { className: 'ptn-notes' })}</div>
    </div>
  </section>`;
}

function sectionBody(s) {
  if (s.kind === 'list') {
    return html`<ul class="ptn-rows" role="list">${s.items.map((item) => html`<li class="ptn-rows__item">${item}</li>`)}</ul>`;
  }
  if (s.kind === 'steps') return notes(s.items, { className: 'ptn-notes ptn-notes--steps' });
  if (s.kind === 'text') {
    return html`<p class="ptn-statement">${s.statement}</p>${s.paras.map((t) => html`<p class="ptn-para">${t}</p>`)}`;
  }
  if (s.kind === 'rows') {
    return html`<dl class="ptn-fits">${s.rows.map((r) => html`<div class="ptn-fits__row"><dt class="ptn-fits__name">${r.name}</dt><dd class="ptn-fits__text">${r.body}</dd></div>`)}</dl>
    ${s.also ? html`<p class="ptn-para ptn-fits__also">${s.also}</p>` : null}`;
  }
  throw new Error(`partners.mjs: unknown section kind ${s.kind}`);
}

function sectionBlock(p, s, tone) {
  const tid = `${p.slug}-${s.id}-title`;
  return html`<section class="${`section section--${tone} ptn-sec ptn-sec--${s.kind}`}" aria-labelledby="${tid}">
    <div class="container ptn-sec__grid">
      <div class="ptn-sec__head" data-reveal>
        <h2 class="h2 ptn-sec__title" id="${tid}">${accent(...s.title)}</h2>
      </div>
      <div class="ptn-sec__body" data-reveal>${sectionBody(s)}</div>
    </div>
  </section>`;
}

// The other two partners, as cards, on the tone the last section did not use.
function otherPartners(slug, tone) {
  const rest = partners.filter((p) => p.slug !== slug);
  return html`<section class="${`section section--${tone} ptn-bench ptn-bench--others ptn-bench--${tone}`}" aria-labelledby="${slug}-others-title">
    <div class="container">
      <div class="ptn-bench__head">
        <h2 class="h2" id="${slug}-others-title">${accent('Other partners', 'partners')}</h2>
        ${linkArrow({ label: 'All partners', href: '/partners/' })}
      </div>
      <ul class="nameplates ptn-bench__pair" role="list">${rest.map((p) => html`<li class="nameplates__item" data-reveal>
        ${card(p, 3)}
      </li>`)}</ul>
    </div>
  </section>`;
}

export default [
  hub,
  ...partners.map((p) => ({
    path: `/partners/${p.slug}/`,
    section: '/partners/',
    title: `${p.name} partnership`,
    description: descriptions[p.slug],
    render(ctx) {
      const copy = COPY[p.slug];
      const services = ctx.data.servicesForPartner(p.slug);
      // "Why go through me" is paper; the partner's sections alternate cream, paper, ...
      const tones = copy.sections.map((_, i) => (i % 2 ? 'paper' : 'cream'));
      const lastTone = tones[tones.length - 1];
      return html`${hero(ctx, p, copy, services)}${whyBlock(p, copy)}${copy.sections.map((s, i) => sectionBlock(p, s, tones[i]))}${otherPartners(p.slug, lastTone === 'cream' ? 'paper' : 'cream')}${closingLetter(ctx, p.cta)}`;
    },
  })),
];
