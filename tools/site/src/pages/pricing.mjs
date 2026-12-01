// /pricing/ (clean design, Dec 2026; prototype v3/clean, copy to the COPY-V4 standard).
//
//   1 Hero            dark, under the transparent header: the h1 with its accent word, the offer
//                     line, the call and the estimate link; the three terms beside it
//   2 Rates #rates    paper: the services as pill tabs over one white price card per service
//   3 Estimate        cream: the estimator (#estimate, #quote) with the quote on a white card
//   4 Questions       paper: the h2 beside the FAQ
//   5 Letter          the shared closing letter
//
// Ruling C1: no eyebrow over the h1, the offer step ("Start here", "Next", "After launch") is a
// plain note under the offer name, table heads stay visually hidden. Prices and every fact come
// from src/data (facts policy); only wording is set here, in COPY and PLAIN below.
import { html } from '../lib/html.mjs';
import { priceFor } from '../data/pricing.mjs';
import { seatTiers } from '../figs/seats.mjs';
import {
  accent, button, faq, field, linkArrow, notes, priceTable, radioCards,
  selectField, tabs, textareaField,
} from '../components/ui.mjs';
import { closingLetter, offerInclusions } from '../components/sections.mjs';

const sprint = priceFor('idea-sprint');
const mvp = priceFor('mvp-build');
const usd = (n) => '$' + n.toLocaleString('en-US');

const COPY = {
  h1: accent('Every price on one page.', 'page.'),
  lede: "Pick a service to see what's included, what it costs and how long it takes.",
  // The three guarantees in plain words (pricing.mjs keeps the formal titles). Numbered 1 to 3:
  // the superscript 1 on every build offer points at the first.
  terms: {
    'day-one': { title: 'Day one of every build is refundable.', body: "If the first day isn't what you want, stop there and get your first payment back." },
    'quote-24h': { title: 'A fixed quote in writing within 24 hours.', body: 'I read every message myself.' },
    'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
  },
  estimate: {
    title: accent('Estimate your project', 'project'),
    lede: 'Pick a service and an offer to see the range. For an MVP build, five quick questions narrow it down.',
  },
  questions: accent('Common questions', 'questions'),
};

// Plain wording for the rate card and the estimator (the rows' facts and prices are unchanged).
// The service rows' plain wording now lives in pricing.mjs; only the partner rows (whose data
// sentences are the REDESIGN.md section 1 originals) are reworded here.
const PLAIN = {
  blurb: {
    'blue-finch': 'Card payment processing, through Blue Finch.',
    'go-ai': 'Run AI models privately, on infrastructure you control. Through Go.AI.',
    clearsquare: 'Reporting and dashboards, plus bigger builds that need a full team, fast.',
  },
};
const plainRow = (row) => ({
  ...row,
  blurb: PLAIN.blurb[row.key] ?? row.blurb,
});

function hero(ctx) {
  const terms = ctx.data.guarantees.map((g) => ({
    title: COPY.terms[g.key]?.title ?? `${g.title}.`,
    body: COPY.terms[g.key]?.body ?? g.shortBody ?? g.body,
  }));
  return html`<section class="prc-hero hero-under on-dark" aria-labelledby="pricing-title">
    <div class="container prc-hero__grid">
      <header class="prc-hero__intro">
        <h1 class="h1 prc-hero__title" id="pricing-title">${COPY.h1}</h1>
        <p class="lede prc-hero__lede">${COPY.lede}</p>
        <div class="prc-hero__links">
          ${button({ label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
          ${linkArrow({ label: 'Estimate your project', href: '#estimate', pill: true })}
        </div>
      </header>
      <div class="prc-hero__terms">
        <h2 class="visually-hidden">Build and quote terms</h2>
        ${notes(terms)}
      </div>
    </div>
  </section>`;
}

// Where an offer sits in the sequence: a plain note under its name (C1), never above it.
function stepNote(slug, row, i) {
  if (slug === 'ai-training') return null; // each tier already names its group size
  const label = ({ 'managed-site': 'After launch', 'product-partner': 'Ongoing after launch' })[row.key]
    || (i === 0 ? 'Start here' : 'Next');
  return html`<span class="${i === 0 ? 'offer__step offer__step--start' : 'offer__step'}">${label}</span>`;
}

// The same accessible table rows form the offer columns of one white card per service.
function rateCard({ data }) {
  const items = data.pricingPanels.map(({ slug, label, rows }) => {
    const referrals = slug === 'partners';
    const offers = rows.map((source, i) => {
      const row = plainRow(source);
      if (referrals) {
        const partner = data.partnerBySlug(row.key);
        return { ...row, offer: html`<a href="/partners/${partner.slug}/">${partner.name}</a>` };
      }
      const step = stepNote(slug, row, i);
      // The step note comes first in the source but sits under the name (CSS order), so the
      // superscript build mark that priceTable() appends stays beside the name.
      return { ...row, includes: offerInclusions(row), offer: html`${step}<span class="prc-offers__name">${row.offer}</span>` };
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
  return html`<section class="section section--paper prc-rates" aria-label="Published rates">
    <div class="container prc-rates__inner">
      ${tabs({ id: 'rates', label: 'Prices by service', items, panelLevel: 2 })}
    </div>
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
    <figcaption class="caption">The scale is the published MVP range. The bar is your estimate.</figcaption>
  </figure>`;
}

function estimator(ctx) {
  const { pricingPanels, estimator: source, tiers } = ctx.data;
  const model = {
    ...source,
    inputs: source.inputs.map((input) => ({
      ...input,
      options: input.options,
    })),
  };
  const rooms = seatTiers({ tiers }).map(({ key, seats }) => ({
    key: tiers.find((tier) => tier.key === key).pricingKey, seats,
  }));
  const maxSeats = rooms[rooms.length - 1].seats;
  // Only public rate fields cross into the client. JSON encodes the last unbounded
  // week threshold as null. The client treats it as the final catch-all.
  const panels = pricingPanels.map(({ slug, rows }) => ({
    slug, rows: rows.map(plainRow).map(({ key, offer, timeline, priceLabel, blurb }) => ({
      key, offer: slug === 'partners' ? ctx.data.partnerBySlug(key).name : offer, timeline, priceLabel, blurb,
    })),
  }));
  return html`<section class="section section--cream prc-est" id="estimate" aria-labelledby="estimate-title">
    <div class="container" id="quote">
      <div class="prc-est__head" data-reveal>
        <h2 class="h2" id="estimate-title">${COPY.estimate.title}</h2>
        <p class="lede">${COPY.estimate.lede}</p>
      </div>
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
          <div class="prc-est__questions" data-prc-questions>
            <p class="prc-est__step" data-prc-step></p>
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
          <div class="prc-est__result" role="status" aria-atomic="true" data-prc-result>
            <p class="prc-est__name" data-prc-name></p>
            <p class="price price--lg prc-est__price" data-prc-price></p>
            <p class="prc-est__time" data-prc-time></p>
            ${priceRuler(model)}
            <dl class="prc-est__factors" aria-label="Build price factors" data-prc-factors hidden></dl>
            <p class="prc-est__advice" data-prc-advice></p>
            <p class="prc-est__advice" data-prc-after hidden></p>
            <p class="form-note prc-est__deadline" data-prc-deadline>Fixed in writing within 24 hours</p>
          </div>

          <div class="prc-est__contact">
            ${textareaField({ id: 'prc-note', label: 'Project notes', name: 'note', rows: 2, optional: true, maxlength: 800, placeholder: "A deadline, the systems involved, or what's in the way" })}
            ${field({ id: 'prc-email', label: 'Your email, for the written quote', name: 'email', type: 'email', autocomplete: 'email', required: true, maxlength: 254 })}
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
  return html`<section class="section section--paper prc-faq" aria-labelledby="pricing-questions">
    <div class="container prc-faq__grid">
      <h2 class="h2 prc-faq__title" id="pricing-questions" data-reveal>${COPY.questions}</h2>
      ${faq([
        { q: 'What do you need from me to quote a build?', a: 'Which task you want to change, where its data lives, what access your team can give, and who will own the finished app.' },
        { q: 'When should I start with an Idea Sprint?', a: 'When the big question is whether the idea works on your data. The one-week Idea Sprint gets you a prototype before you commit to a build.' },
        { q: 'Who will I work with?', a: "Me. I'm one person, based in Phoenix. You talk to the person who writes the code." },
        { q: 'Can my team take over after launch?', a: 'Yes. I hand the build to the people who will run it. If you want ongoing help, Product Partner is the monthly option.' },
      ], { name: 'pricing-questions', className: 'prc-faq__list' })}
    </div>
  </section>`;
}

export default {
  path: '/pricing/',
  title: 'Pricing',
  description: `Published prices for every Will West service, from a ${usd(sprint.price.min)} Idea Sprint to a ${usd(mvp.price.min)} to ${usd(mvp.price.max)} MVP build, with a written, fixed quote within 24 hours.`,
  render(ctx) {
    return html`${hero(ctx)}${rateCard(ctx)}${estimator(ctx)}${questions()}${closingLetter(ctx)}`;
  },
};
