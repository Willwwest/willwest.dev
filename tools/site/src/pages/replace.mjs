// COPY-V2 E4/E8. The worksheet pairs entered spend with a single-tool offer.
import { html, attrs } from '../lib/html.mjs';
import { button, field, linkArrow, meta, notes, priceText, sectionHead } from '../components/ui.mjs';
import { ctaBand } from '../components/sections.mjs';
import { serviceTerm } from '../components/service-page.mjs';
import { timelineInWords } from '../data/pricing.mjs';
import { callLabel } from '../data/site.mjs';
import { bricksFigure } from '../figs/bricks.mjs';

function opener() {
  return html`<header class="rep-hero section">
    <div class="container grid--12 rep-hero__grid">
      <div class="rep-hero__title">
        ${meta('Replace SaaS')}
        <h1 class="h1">The <span class="rep-hero__compound">build-versus-buy</span> line moved.</h1>
      </div>
      <div class="rep-hero__copy">
        <p class="lede">Most core SaaS functions a company pays for every month can now be rebuilt and owned outright. Compare your annual subscription bill with the cost of replacing one tool.</p>
        ${button({ label: 'Run your numbers', href: '#calculator', variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
      </div>
    </div>
  </header>`;
}

function calculator(ctx, offer) {
  const { inputs } = ctx.data.saasEstimator;
  return html`<section id="calculator" class="rep-calc section section--night" aria-labelledby="spend-title"
    ${attrs({ 'data-saas-calculator': true, 'data-email': ctx.site.email, 'data-price': offer.priceLabel, 'data-timeline': offer.timeline })}>
    <div class="container grid--12 rep-calc__grid">
      <div class="rep-calc__sheet">
        <h2 class="h2" id="spend-title">Your subscription spend</h2>
        <p class="rep-calc__intro">Add up the monthly bills for the tools you're considering replacing.</p>
        <fieldset class="rep-calc__inputs" data-saas-fields hidden>
          <legend class="visually-hidden">Current subscriptions</legend>
          ${field({ ...inputs.tools, id: 'saas-tools', name: 'tools', type: 'number', inputmode: 'numeric', required: true })}
          ${field({ ...inputs.monthly, id: 'saas-monthly', name: 'monthly', type: 'number', inputmode: 'decimal', required: true })}
        </fieldset>
        <div class="rep-calc__readout">
          <label class="meta" for="saas-annual">Annual cost at your current rate</label>
          <output id="saas-annual" for="saas-tools saas-monthly" aria-live="off">
            <span class="price price--lg rep-calc__amount" data-saas-annual>Monthly total × 12</span>
            <span class="rep-calc__basis" data-saas-basis hidden></span>
          </output>
          <p class="visually-hidden" role="status" aria-atomic="true" data-saas-status></p>
          <noscript><p class="form-note">Multiply the total monthly bill by twelve to get your annual cost. Enable JavaScript to calculate and email your estimate.</p></noscript>
          <p class="rep-calc__reference">Replacing one tool costs <span class="nowrap">${offer.priceLabel}</span> and takes ${timelineInWords(offer.timeline)}.</p>
          ${linkArrow({ label: 'Email Will this estimate', href: `mailto:${ctx.site.email}`, className: 'rep-calc__email', attrs: { 'data-saas-email': true, hidden: true } })}
        </div>
      </div>
      <div class="rep-calc__illustration" data-saas-illustration>
        ${bricksFigure({ surface: 'night', className: 'rep-calc__figure' })}
      </div>
    </div>
  </section>`;
}

function playbooks(data, proof) {
  return html`<section class="section rep-playbooks" aria-labelledby="playbooks-title">
    <div class="container">
      ${sectionHead({ type: 'titled', title: proof.title, note: 'Replacement playbooks', lede: proof.caption, id: 'playbooks-title' })}
      <table class="svc-ledger__table rep-playbooks__table" aria-labelledby="playbooks-title">
        <thead><tr><th scope="col">Category</th><th scope="col">The sign</th><th scope="col">What I'd build</th></tr></thead>
        <tbody>${data.saasPlaybooks.map((row) => html`<tr>
          <th scope="row">${row.category}</th>
          <td class="svc-ledger__sign">${row.signs}</td>
          <td class="svc-ledger__build"><span class="meta rep-playbooks__key" aria-hidden="true">What I'd build</span>${row.build}</td>
        </tr>`)}</tbody>
      </table>
    </div>
  </section>
  <section class="section section--tight section--band rep-keep" aria-labelledby="keep-title">
    <div class="container grid--12 rep-keep__grid">
      <div class="rep-keep__head">
        <h2 class="h2" id="keep-title">${proof.keepTitle}</h2>
      </div>
      <ul class="svc-keep__list rep-keep__list" role="list">${data.keepSaasWhen.map((line) => html`<li class="svc-keep__item">${line}</li>`)}</ul>
    </div>
  </section>`;
}

function cost(offer, guarantees) {
  // Same terms as the SaaS service's cost block: the quote note names its written trigger (A2 rule 9).
  // The letter closes without repeating terms.
  const terms = guarantees.map(serviceTerm);
  return html`<section class="section rep-cost" id="cost" aria-labelledby="cost-title">
    <div class="container">
      ${sectionHead({ type: 'titled', title: 'What it costs', id: 'cost-title' })}
      <div class="rep-cost__row" data-pricing-key="${offer.key}">
        <h3 class="h3">${offer.offer}</h3>
        <div class="rep-cost__price">
          ${priceText(offer.priceLabel, { lg: true })}
          ${meta(`One tool · ${offer.timeline}`)}
        </div>
        <ul class="offer__list" role="list" aria-label="Included in the build">${offer.includes.map((item) => html`<li>${item}</li>`)}</ul>
      </div>
      ${notes(terms, { className: 'rep-cost__terms' })}
    </div>
  </section>`;
}

export default {
  path: '/replace/',
  section: '/replace/',
  scenes: ['bricks'],
  title: 'Replace SaaS',
  description: 'Which SaaS tools to replace with an app you own and which to keep: six replacement playbooks and a calculator that runs on your own numbers.',
  render(ctx) {
    const data = ctx.data;
    const offer = data.priceFor(data.saasEstimator.pricingKey);
    const service = data.serviceBySlug(offer.service);
    const guarantees = data.guaranteesFor(offer.service);
    return html`${opener()}${calculator(ctx, offer)}${playbooks(data, service.proofBlock)}${cost(offer, guarantees)}${ctaBand({
      salutation: service.closing.salutation,
      title: service.closing.title,
      lede: 'Tell me which features your team uses and when the subscription renews.',
      service: service.slug,
      omit: guarantees.map((g) => g.key),
      primary: { label: callLabel('a 20-minute call'), href: ctx.bookHref(service.slug) },
    })}`;
  },
};
