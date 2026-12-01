// /replace/ in the clean design: a dark hero with the "6 renewals -> Your app" card, the worksheet
// on cream, six playbooks as cards, the keep list on evergreen, then one priced build.
// Copy follows COPY-V4 (plain words). Facts, prices, names and links are unchanged; the plain
// wording lives here so the service data (and the SaaS service page) keep their own lines.
import { html, attrs } from '../lib/html.mjs';
import { button, field, linkArrow, notes, accent } from '../components/ui.mjs';
import { ctaBand, priceCards } from '../components/sections.mjs';
import { callLabel } from '../data/site.mjs';
import { bricksFigure } from '../figs/bricks.mjs';

const COPY = {
  title: html`The <span class="nowrap">build-versus-buy</span> line <em>moved.</em>`,
  lede: 'Many of the software subscriptions you pay for every month can now be rebuilt, and you own the result. Compare your yearly bill with the cost of replacing one tool.',
  note: 'No made-up savings. The calculator uses your numbers.',
  calc: {
    title: accent('Your subscription spend', 'spend'),
    intro: "Add up the monthly bills for the tools you'd like to replace.",
    readout: "Your yearly cost at today's prices",
    noscript: 'Multiply the total monthly bill by twelve to get your yearly cost. Turn on JavaScript to calculate it here and email it to me.',
  },
  playbooks: {
    title: accent("What I'd replace first", 'first'),
    lede: "I haven't published a replacement case study yet. These are the six kinds of tools I'd look at first, the sign to watch for, and what I'd build instead.",
    sign: 'The sign',
    build: "What I'd build",
  },
  keep: {
    title: accent('When to keep the subscription', 'subscription'),
    lede: 'Some tools are worth what you pay. If yours is, the audit will say so.',
  },
  cost: {
    title: accent('What it costs', 'costs'),
    lede: 'The price covers one replacement app.',
    terms: {
      'day-one': { title: 'Day one is refundable.', body: "At the end of the first day you see working software on your own data. If it isn't what you want, stop there and get your first payment back." },
      'quote-24h': { title: 'A fixed quote in writing within 24 hours.', body: 'Email me a line about the project. I read every message myself.' },
      'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
    },
  },
  letter: {
    title: accent("Start with the tool you'd cancel first.", 'first.'),
    lede: 'Tell me which features your team uses and when the subscription renews.',
  },
};

function opener(service) {
  return html`<header class="section section--ground hero-under rep-hero">
    <div class="container rep-hero__grid">
      <div class="rep-hero__copy">
        <h1 class="h1 rep-hero__title">${COPY.title}</h1>
        <p class="lede rep-hero__lede">${COPY.lede}</p>
        <div class="rep-hero__actions">
          ${button({ label: 'Run your numbers', href: '#calculator', variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
        </div>
        <p class="rep-hero__note">${COPY.note}</p>
      </div>
      <div class="rep-hero__figure">
        ${bricksFigure({ surface: 'night', scene: false, caption: service.fig.caption, className: 'rep-hero__bricks' })}
      </div>
    </div>
  </header>`;
}

function calculator(ctx, offer) {
  const { inputs } = ctx.data.saasEstimator;
  return html`<section id="calculator" class="section section--cream rep-calc" aria-labelledby="spend-title"
    ${attrs({ 'data-saas-calculator': true, 'data-email': ctx.site.email, 'data-price': offer.priceLabel, 'data-timeline': offer.timeline })}>
    <div class="container rep-calc__grid">
      <div class="rep-calc__head">
        <h2 class="h2" id="spend-title">${COPY.calc.title}</h2>
        <p class="lede rep-calc__intro">${COPY.calc.intro}</p>
      </div>
      <div class="rep-calc__sheet" data-reveal>
        <fieldset class="rep-calc__inputs" data-saas-fields hidden>
          <legend class="visually-hidden">Current subscriptions</legend>
          ${field({ ...inputs.tools, id: 'saas-tools', name: 'tools', type: 'number', inputmode: 'numeric', required: true })}
          ${field({ ...inputs.monthly, id: 'saas-monthly', name: 'monthly', type: 'number', inputmode: 'decimal', required: true })}
        </fieldset>
        <div class="rep-calc__readout">
          <label class="rep-calc__label" for="saas-annual">${COPY.calc.readout}</label>
          <output id="saas-annual" for="saas-tools saas-monthly" aria-live="off">
            <span class="price price--lg rep-calc__amount" data-saas-annual>Monthly total × 12</span>
            <span class="rep-calc__basis" data-saas-basis hidden></span>
          </output>
          <p class="visually-hidden" role="status" aria-atomic="true" data-saas-status></p>
          <noscript><p class="form-note">${COPY.calc.noscript}</p></noscript>
        </div>
        <div class="rep-calc__links">
          ${linkArrow({ label: 'Cost to replace one tool', href: '#cost' })}
          ${linkArrow({ label: 'Email me this estimate', href: `mailto:${ctx.site.email}`, className: 'rep-calc__email', attrs: { 'data-saas-email': true, hidden: true } })}
        </div>
      </div>
    </div>
  </section>`;
}

function playbooks(data) {
  const c = COPY.playbooks;
  return html`<section class="section section--paper rep-playbooks" aria-labelledby="playbooks-title">
    <div class="container">
      <div class="rep-playbooks__head">
        <h2 class="h2" id="playbooks-title">${c.title}</h2>
        <p class="lede">${c.lede}</p>
      </div>
      <ul class="rep-plays" role="list">${data.saasPlaybooks.map((row) => html`<li class="rep-play" data-reveal>
        <h3 class="rep-play__name">${row.category}</h3>
        <p class="rep-play__sign"><span class="rep-play__lead">${c.sign}:</span> ${row.signs}</p>
        <p class="rep-play__build"><span class="rep-play__lead">${c.build}:</span> ${row.build}</p>
      </li>`)}</ul>
    </div>
  </section>`;
}

function keep(data) {
  return html`<section class="section section--night rep-keep" aria-labelledby="keep-title">
    <div class="container rep-keep__grid">
      <div class="rep-keep__head">
        <h2 class="h2" id="keep-title">${COPY.keep.title}</h2>
        <p class="lede">${COPY.keep.lede}</p>
      </div>
      <ul class="rep-keep__list" role="list">${data.keepSaasWhen.map((line) => html`<li class="rep-keep__item" data-reveal>${line}</li>`)}</ul>
    </div>
  </section>`;
}

function cost(offer, guarantees) {
  // Same three terms as the SaaS service's cost block, in the plain words of the home page.
  const c = COPY.cost;
  const terms = guarantees.map((g) => ({ title: c.terms[g.key]?.title ?? g.title, body: c.terms[g.key]?.body ?? g.body }));
  return html`<section class="section section--cream rep-cost" id="cost" aria-labelledby="cost-title">
    <div class="container rep-cost__grid">
      <div class="rep-cost__head">
        <h2 class="h2" id="cost-title">${c.title}</h2>
        <p class="lede">${c.lede}</p>
        ${notes(terms, { className: 'rep-cost__terms' })}
      </div>
      <div class="rep-cost__offer" data-reveal>
        ${priceCards([offer], { showKickers: false, className: 'rep-cost__card' })}
      </div>
    </div>
  </section>`;
}

export default {
  path: '/replace/',
  section: '/replace/',
  title: 'Replace SaaS',
  bodyClass: 'page-replace',
  description: 'Which SaaS tools to replace with an app you own and which to keep: six replacement playbooks and a calculator that runs on your own numbers.',
  render(ctx) {
    const data = ctx.data;
    const offer = data.priceFor(data.saasEstimator.pricingKey);
    const service = data.serviceBySlug(offer.service);
    const guarantees = data.guaranteesFor(offer.service);
    return html`${opener(service)}${calculator(ctx, offer)}${playbooks(data)}${keep(data)}${cost(offer, guarantees)}${ctaBand({
      salutation: service.closing.salutation,
      title: COPY.letter.title,
      lede: COPY.letter.lede,
      service: service.slug,
      omit: guarantees.map((g) => g.key),
      primary: { label: callLabel('a 20-minute call'), href: ctx.bookHref(service.slug) },
    })}`;
  },
};
