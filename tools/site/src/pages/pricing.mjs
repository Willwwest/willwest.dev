// /pricing/ · ART-DIRECTION 13.9, COPY-V2 B2/E8 and R13.
import { html } from '../lib/html.mjs';
import { priceFor } from '../data/pricing.mjs';
import { seatTiers } from '../figs/seats.mjs';
import {
  button, faq, field, linkArrow, meta, notes, priceTable, radioCards,
  sectionHead, selectField, tabs, textareaField,
} from '../components/ui.mjs';
import { closingLetter, offerInclusions } from '../components/sections.mjs';

const sprint = priceFor('idea-sprint');
const mvp = priceFor('mvp-build');
const usd = (n) => '$' + n.toLocaleString('en-US');

function hero(ctx) {
  const scoped = ctx.data.guarantees.filter((term) => term.scope).map((term) => ({
    body: term.body, title: `${term.title} on ${term.scope.toLowerCase()}`,
  }));
  const terms = [...scoped, ...ctx.data.guaranteesFor()];
  return html`<div class="prc-hero">
    <div class="container grid--12 prc-hero__grid">
      <header class="prc-hero__intro">
        ${meta('Pricing')}
        <h1 class="h1">Every price on one page</h1>
        <p class="lede">Choose a service to see what the price covers and how long the work takes.</p>
        <div class="cluster cluster--stack-xs prc-hero__links">
          ${button({ label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
          ${linkArrow({ label: 'Estimate your project', href: '#estimate', quiet: true })}
        </div>
      </header>
      ${rateCard(ctx)}
      <details class="prc-hero__terms" open>
        <summary>Build and quote terms</summary>
        ${notes(terms)}
      </details>
    </div>
  </div>`;
}

// The same accessible table rows form the offer columns on a wide screen.
function rateCard({ data }) {
  const items = data.pricingPanels.map(({ slug, label, rows }) => {
    const referrals = slug === 'partners';
    const offers = rows.map((row, i) => {
      if (referrals) {
        const partner = data.partnerBySlug(row.key);
        return { ...row, offer: html`<a href="/partners/${partner.slug}/">${partner.name}</a>` };
      }
      let kicker;
      if (slug !== 'ai-training') {
        kicker = ({ 'managed-site': 'After launch', 'product-partner': 'Ongoing after launch' })[row.key]
          || (i === 0 ? 'Start here' : 'Next');
      }
      return { ...row, includes: offerInclusions(row), offer: html`${kicker ? meta(kicker, {
        as: 'span', className: i === 0 ? 'offer__kicker offer__kicker--start' : 'offer__kicker',
      }) : null}${row.offer}` };
    });
    return {
      id: slug, service: slug, label,
      panel: html`${referrals ? html`<p class="prc-referral-term">${rows[0].priceLabel}</p>` : null}
        ${priceTable(offers, {
          caption: `${label} prices and scope`, markBuilds: true,
          columns: referrals ? ['offer', 'what'] : ['offer', 'price', 'time', 'what', 'includes'],
          labels: referrals ? { offer: 'Partner', what: 'Service' } : {},
          className: 'prc-offers',
        })}`,
    };
  });
  return html`<section class="prc-rates" aria-label="Published rates">
    ${tabs({ id: 'rates', label: 'Prices by service', items, panelLevel: 2 })}
  </section>`;
}

// The ruler marks equal dollar intervals across the published MVP range. Its two ends
// move as the buyer answers. All the same information is in the adjacent text readout.
function priceRuler(model) {
  return html`<figure class="prc-ruler" data-prc-ruler>
    <svg aria-hidden="true" width="100%" height="17" focusable="false" shape-rendering="crispEdges">
      <line class="prc-ruler__base" x1="0" x2="100%" y1="9" y2="9"/>
      ${Array.from({ length: 11 }, (_, i) => html`<line class="prc-ruler__tick" x1="${i * 10}%" x2="${i * 10}%" y1="9" y2="${i % 5 ? 13 : 16}"/>`)}
      <line data-prc-span class="prc-ruler__span" x1="0%" x2="100%" y1="7" y2="7"/>
      <circle data-prc-point class="prc-ruler__point" cx="100%" cy="7" r="4" visibility="hidden"/>
    </svg>
    <div class="range-field__scale"><span>${usd(model.base)}</span><span>${usd(model.cap)}</span></div>
    <figcaption class="caption">The scale shows the published MVP range. The mark shows your estimate.</figcaption>
  </figure>`;
}

function estimator(ctx) {
  const { pricingPanels, estimator: model, tiers } = ctx.data;
  const rooms = seatTiers({ tiers }).map(({ key, seats }) => ({
    key: tiers.find((tier) => tier.key === key).pricingKey, seats,
  }));
  const maxSeats = rooms[rooms.length - 1].seats;
  // Only public rate fields cross into the client. JSON encodes the last unbounded
  // week threshold as null. The client treats it as the final catch-all.
  const panels = pricingPanels.map(({ slug, rows }) => ({
    slug, rows: rows.map(({ key, offer, timeline, priceLabel, blurb }) => ({
      key, offer: slug === 'partners' ? ctx.data.partnerBySlug(key).name : offer, timeline, priceLabel, blurb,
    })),
  }));
  return html`<section class="section section--tight section--band prc-est" id="estimate" aria-labelledby="estimate-title">
    <div class="container" id="quote">
      <h2 class="h2" id="estimate-title">Estimate your project</h2>
      <p class="prc-est__fallback" data-prc-fallback>For a project estimate, write to <a href="mailto:${ctx.site.email}">${ctx.site.email}</a>.</p>
      <form id="prc-estimator" method="dialog" novalidate hidden class="prc-est__form" data-prc-model="${JSON.stringify({ model, panels, rooms })}" data-prc-mailbox="${ctx.site.email}">
        <div class="prc-est__scope">
          <div class="prc-est__picks">
            ${selectField({
              id: 'prc-service', label: 'Service', name: 'service',
              options: pricingPanels.map(({ slug, label }) => ({
                value: slug, label: ctx.data.serviceBySlug(slug)?.name || label, selected: slug === pricingPanels[0].slug,
              })),
            })}
            ${selectField({ id: 'prc-offer', name: 'offer', label: 'Offer', options: [] })}
          </div>
          ${button({ label: 'Estimate this service', className: 'prc-est__switch', attrs: { 'data-prc-switch': true, hidden: true } })}
          <div data-prc-questions>
            <p class="meta prc-est__step" data-prc-step></p>
            ${model.inputs.map(({ name, label, options }) => radioCards({
              id: `prc-${name}`, name, legend: label,
              options: Object.entries(options).map(([value, title]) => ({ value, title })),
            }))}
            <div class="prc-est__nav">
              ${button({ label: 'Back', attrs: { 'data-prc-back': true } })}
              ${button({ label: 'Next question', icon: 'arrow', attrs: { 'data-prc-next': true } })}
            </div>
          </div>
          <div data-prc-room hidden class="prc-est__room">
            ${field({ id: 'prc-people', label: 'People in the session', type: 'number', inputmode: 'numeric', min: 1, max: maxSeats, step: 1, value: rooms[0].seats })}
          </div>
          <p class="form-error" id="prc-scope-issue" data-prc-scope-error role="status"></p>
        </div>
        <div class="prc-est__quote">
          <div role="status" aria-atomic="true" data-prc-result>
            <p class="meta" data-prc-name></p>
            <p class="price price--lg prc-est__price" data-prc-price></p>
            <p class="meta" data-prc-time></p>
            ${priceRuler(model)}
            <dl class="prc-est__factors" aria-label="Build price factors" data-prc-factors hidden></dl>
            <p class="prc-est__advice" data-prc-advice></p>
            <p class="prc-est__advice" data-prc-after hidden></p>
            <p class="form-note prc-est__deadline" data-prc-deadline>Fixed in writing within 24 hours</p>
          </div>

          <div class="prc-est__contact">
            ${textareaField({ id: 'prc-note', label: 'Project notes', name: 'note', rows: 2, optional: true, maxlength: 800, placeholder: 'A deadline, system names or what has blocked the work' })}
            ${field({ id: 'prc-email', label: 'Email for the written quote', name: 'email', type: 'email', autocomplete: 'email', required: true, maxlength: 254 })}
            <p class="form-error" id="prc-issue" data-prc-error role="status"></p>
            <div class="prc-est__send">
              ${button({ href: `mailto:${ctx.site.email}`, label: 'Email Will this estimate', variant: 'primary', attrs: { 'data-prc-send': true, 'data-bottom-bar-yield': true } })}
              <a data-prc-plain hidden href="mailto:${ctx.site.email}">${ctx.site.email}</a>
            </div>
          </div>
        </div>
      </form>
    </div>
  </section>`;
}

function questions() {
  return html`<section class="section prc-faq" aria-labelledby="pricing-questions">
    <div class="container">
      ${sectionHead({ type: 'titled', title: 'Questions', id: 'pricing-questions' })}
      ${faq([
        { q: 'What do you need to scope a build?', a: 'Tell me which workflow you want to change, where its data lives, what access your team can grant and who will own the application.' },
        { q: 'When should I start with an Idea Sprint?', a: 'If the main question is whether the idea works on your data, the one-week Idea Sprint gives you a prototype before you commit to a build.' },
        { q: 'Who will I work with?', a: "I'm one person, based in Phoenix. You talk to the person who writes the code." },
        { q: 'Can my team take over after launch?', a: 'I hand the build to the people who will run it. Product Partner is the monthly option for ongoing work.' },
      ], { name: 'pricing-questions' })}
    </div>
  </section>`;
}

export default {
  path: '/pricing/',
  title: 'Pricing',
  description: `Published prices for every Will West service, from a ${usd(sprint.price.min)} Idea Sprint to a ${usd(mvp.price.min)} to ${usd(mvp.price.max)} MVP build, with a written, fixed quote within 24 hours.`,
  render(ctx) {
    return html`${hero(ctx)}${estimator(ctx)}${questions()}${closingLetter(ctx)}`;
  },
};
