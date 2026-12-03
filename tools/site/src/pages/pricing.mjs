// /pricing/ (clean design, Dec 2026; prototype v3/clean, copy to the COPY-V4 standard).
//
//   1 Hero            dark, under the transparent header: the h1 with its accent word, the offer
//                     line, the call and the estimate link; the three terms beside it
//   2 Rates #rates    paper: pill jump links to the groups (websites, AI workflows, apps, for your
//                     team, partners), then each group's h2 over one white price card per service
//   3 Estimate        cream: the estimator (#estimate, #quote) with the quote on a white card
//   4 Questions       paper: the h2 beside the FAQ
//   5 Letter          the shared closing letter
//
// Ruling C1: no eyebrow over the h1, the offer step ("Start here", "Next", "After launch") is a
// plain note under the offer name, table heads stay visually hidden. Prices and every fact come
// from src/data (facts policy); only wording is set here, in COPY and PLAIN below.
import { html } from '../lib/html.mjs';
import { priceFor } from '../data/pricing.mjs';
import { partners } from '../data/partners.mjs';
import { seatTiers } from '../figs/seats.mjs';
import {
  accent, button, faq, field, icon, linkArrow, notes, priceTable, radioCards,
  selectField, textareaField,
} from '../components/ui.mjs';
import { closingLetter, offerInclusions } from '../components/sections.mjs';
import { pillarsOf } from './services.mjs';

const mvp = priceFor('app-mvp');
const site = priceFor('basic-site');
const usd = (n) => '$' + n.toLocaleString('en-US');

const COPY = {
  h1: accent('Every price on one page.', 'page.'),
  lede: "Websites, AI workflows and apps, then training for your team. Each offer shows what's included, what it costs and how long it takes.",
  // The three guarantees in plain words (pricing.mjs keeps the formal titles). Numbered 1 to 3:
  // the superscript 1 on every build offer points at the first.
  terms: {
    'day-one': { title: 'Day one of every build is refundable.', body: "If the first day isn't what you want, stop there and get your first payment back." },
    'quote-24h': { title: 'A fixed quote in writing within 24 hours.', body: 'I read every message myself.' },
    'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
  },
  estimate: {
    title: accent('Estimate your project', 'project'),
    lede: 'Pick a service and an offer to see the price. For an App MVP, five quick questions set the length.',
  },
  questions: accent('Common questions', 'questions'),
};

// Plain wording for the rate card and the estimator (the rows' facts and prices are unchanged).
// The service rows' plain wording now lives in pricing.mjs; the partner rows use each partner's
// card line (partners.mjs, from the partners' own sites, 3 Dec 2026).
const PLAIN = {
  blurb: Object.fromEntries(partners.map((p) => [p.slug, p.line])),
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

// The rate groups: the three pillars of the home hook (services.mjs PILLARS), then the team
// offers, then the partners. One white card per service, every price on one scroll; the chips
// above are plain jump links to the groups (no tabs). Each pricing.mjs row prints exactly once.
// The App MVP sits in the Apps group: on the `apps` service's card once the data has one (its
// shared pricingKeys, or the app-mvp row placed there explicitly), else on the engineering card,
// which leads that group. Ids: the groups #websites, #ai-workflows, #apps, #team, #partners; a
// card #rates-<service slug>; an offer #price-<pricing key>.
const MVP_KEY = 'app-mvp';

function rateGroups({ data }) {
  const claimed = new Set();
  const take = (keys) => keys.filter((k) => !claimed.has(k) && claimed.add(k));
  const rowsOf = (keys) => keys.map((k) => data.pricing.find((r) => r.key === k));
  const card = (service) => {
    const own = data.pricing.filter((r) => r.service === service.slug).map((r) => r.key);
    let keys = [...new Set([...(service.pricingKeys || []), ...own])];
    if (service.slug === 'apps' && !keys.includes(MVP_KEY)) keys = [MVP_KEY, ...keys];
    return { slug: service.slug, title: service.name, href: service.url, rows: rowsOf(take(keys)) };
  };
  const groups = pillarsOf(data.services).map((p) => ({
    id: p.key, label: p.label, title: p.title, more: p.more, cards: p.services.map(card).filter((c) => c.rows.length),
  }));
  groups.push({
    id: 'partners', label: 'Partners', title: accent('Through partners', 'partners'),
    cards: [{ slug: 'partners', title: null, rows: rowsOf(take(data.pricing.filter((r) => r.service === 'partners').map((r) => r.key))) }],
  });
  const missing = data.pricing.filter((r) => !claimed.has(r.key)).map((r) => r.key);
  if (missing.length) throw new Error(`pricing.mjs: rows on no card: ${missing.join(', ')}`);
  // Cards keep the pillar order. One-offer cards sit two to a row; an odd one out moves to the
  // end of its group and runs full width.
  for (const g of groups) {
    const singles = g.cards.filter((c) => c.rows.length === 1);
    const lone = singles.length % 2 ? singles[singles.length - 1] : null;
    g.cards = [...g.cards.filter((c) => c !== lone), ...(lone ? [lone] : [])];
    for (const c of g.cards) c.wide = c.rows.length > 1 || c === lone;
  }
  return groups.filter((g) => g.cards.length);
}

// Where an offer sits in the sequence: a plain note under its name (C1), never above it. Only on
// a card with more than one offer.
function stepNote(card, row, i) {
  if (card.rows.length < 2 || card.slug === 'ai-training') return null; // each tier names its group size
  const label = ({ 'site-seo': 'To get found', 'product-partner': 'Ongoing after launch' })[row.key]
    || (i === 0 ? 'Start here' : 'Next');
  return html`<span class="${i === 0 ? 'offer__step offer__step--start' : 'offer__step'}">${label}</span>`;
}

// The card title's last word and its arrow never part across a line.
function lastWordWith(text, mark) {
  const i = text.lastIndexOf(' ');
  return html`${text.slice(0, i + 1)}<span class="nowrap">${text.slice(i + 1)}${mark}</span>`;
}

// The same accessible table rows form the offer columns of one white card per service.
function priceCard(ctx, card) {
  const { data } = ctx;
  const referrals = card.slug === 'partners';
  const offers = card.rows.map((source, i) => {
    const row = plainRow(source);
    const anchor = `price-${row.key}`;
    if (referrals) {
      const partner = data.partnerBySlug(row.key);
      return { ...row, offer: html`<a id="${anchor}" href="/partners/${partner.slug}/">${partner.name}</a>` };
    }
    // The step note comes first in the source but sits under the name (CSS order), so the
    // superscript build mark that priceTable() appends stays beside the name.
    return { ...row, includes: offerInclusions(row), offer: html`${stepNote(card, row, i)}<span class="prc-offers__name" id="${anchor}">${row.offer}</span>` };
  });
  const titleId = `rates-${card.slug}-title`;
  return html`<article class="${card.wide ? 'prc-card prc-card--wide' : 'prc-card'}" id="rates-${card.slug}" ${card.title ? html`aria-labelledby="${titleId}"` : html`aria-label="Partner services"`} data-rows="${card.rows.length}">
    ${card.title ? html`<h3 class="prc-card__title" id="${titleId}"><a href="${card.href}">${lastWordWith(card.title, icon('arrow'))}</a></h3>` : null}
    ${referrals ? html`<p class="prc-referral-term">${card.rows[0].priceLabel}</p>` : null}
    ${priceTable(offers, {
      caption: `${card.title || 'Partner'} prices and scope`, markBuilds: true,
      columns: referrals ? ['offer', 'what'] : ['offer', 'price', 'time', 'what', 'includes'],
      labels: referrals ? { offer: 'Partner', what: 'Service' } : {},
      className: 'prc-offers',
    })}
  </article>`;
}

function rateCard(ctx, groups) {
  return html`<section class="section section--paper prc-rates" id="rates" aria-label="Published rates">
    <div class="container prc-rates__inner">
      <nav class="prc-jump" aria-label="Jump to prices">
        <ul class="prc-jump__list" role="list">
          ${groups.map((g) => html`<li><a class="prc-jump__chip" href="#${g.id}">${g.label}</a></li>`)}
        </ul>
      </nav>
      ${groups.map((g) => html`<section class="prc-group" id="${g.id}" aria-labelledby="${g.id}-title">
        <h2 class="h2 prc-group__title" id="${g.id}-title" data-reveal>${g.title}</h2>
        <div class="prc-group__cards">${g.cards.map((c) => priceCard(ctx, c))}</div>
        ${g.more ? html`<p class="prc-group__more">${g.more.text} <a class="prc-group__link" href="${g.more.href}">${g.more.label}</a>.</p>` : null}
      </section>`)}
    </div>
  </section>`;
}

// The ruler marks the App MVP's published length, in weeks (2 to 4). Its two ends move as the
// buyer answers. All the same information is in the adjacent text readout.
function priceRuler(model) {
  return html`<figure class="prc-ruler" data-prc-ruler>
    <svg aria-hidden="true" width="100%" height="17" focusable="false" shape-rendering="crispEdges">
      <line class="prc-ruler__base" x1="0" x2="100%" y1="9" y2="9"/>
      ${Array.from({ length: 11 }, (_, i) => html`<line class="prc-ruler__tick" x1="${i * 10}%" x2="${i * 10}%" y1="9" y2="${i % 5 ? 13 : 16}"/>`)}
      <line data-prc-span class="prc-ruler__span" x1="0%" x2="100%" y1="7" y2="7"/>
      <circle data-prc-point class="prc-ruler__point" cx="100%" cy="7" r="4" visibility="hidden"/>
    </svg>
    <div class="range-field__scale"><span>${model.minWeeks} weeks</span><span>${model.maxWeeks} weeks</span></div>
    <figcaption class="caption">The scale is the published App MVP length. The bar is your estimate.</figcaption>
  </figure>`;
}

function estimator(ctx, groups) {
  const { estimator: source, tiers } = ctx.data;
  // The estimator's services follow the cards, in page order: each card's slug and the rows it prints.
  const pricingPanels = groups.flatMap((g) => g.cards).map(({ slug, title, rows }) => ({ slug, label: title || 'Partners', rows }));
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
  description: `Published prices for every Will West service: websites from ${usd(site.price.min)} a year, app builds from ${usd(mvp.price.min)} a week, and a fixed quote within 24 hours.`,
  render(ctx) {
    const groups = rateGroups(ctx);
    return html`${hero(ctx)}${rateCard(ctx, groups)}${estimator(ctx, groups)}${questions()}${closingLetter(ctx)}`;
  },
};
