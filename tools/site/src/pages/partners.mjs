// /partners/ and the three partner pages, in the clean design (ruling C1: no category eyebrows).
// Each page opens on a dark hero that runs under the header (.hero-under) with one italic accent
// word, then a cream band of partner cards, then the closing letter.
//
// Facts policy (REDESIGN.md section 1): each partner page says only the one sentence allowed for
// that partner, in plain words (COPY-V4). No logos, no partner URLs, no rates, no fit claims.
// Page titles, names, URLs and CTAs are unchanged; descriptions are reworded only.
import { html } from '../lib/html.mjs';
import { partners } from '../data/partners.mjs';
import { priceFor } from '../data/pricing.mjs';
import { accent, button, linkArrow } from '../components/ui.mjs';
import { closingLetter, partnerCard, relatedServices } from '../components/sections.mjs';

const descriptions = {
  'blue-finch': 'Credit card payment processing, offered by Will West through Blue Finch and quoted on request.',
  'go-ai': 'Run AI models privately, on infrastructure you control. Sold by Will West through Go.AI and quoted on request.',
  clearsquare: "ClearSquare is Will West's partner for reporting, dashboards and bigger builds that need a full team, fast.",
};

// The page copy (COPY-V4 standard): the headline names what it is in plain words, with the
// partner's name as the accent; the lede is the allowed sentence, reworded only.
const COPY = {
  'blue-finch': {
    h1: 'Card payments through Blue Finch',
    lede: 'Credit card payment processing, offered through Blue Finch.',
  },
  'go-ai': {
    h1: 'Private AI through Go.AI',
    lede: 'Run AI models privately, on infrastructure you control. Sold through Go.AI.',
  },
  clearsquare: {
    h1: 'Reporting and big builds with ClearSquare',
    lede: 'ClearSquare is my partner for reporting and dashboards, and for bigger builds that need a full team, fast.',
  },
};

const hub = {
  path: '/partners/',
  section: '/partners/',
  title: 'Partners',
  description: 'Card payments through Blue Finch, private AI through Go.AI, and reporting and bigger team builds with ClearSquare, offered by Will West.',
  render(ctx) {
    return html`<section class="section section--ground hero-under ptn-hero ptn-hero--hub" aria-labelledby="partners-title">
      <div class="container ptn-hero__grid">
        <h1 class="h1 ptn-hero__title" id="partners-title">${accent('Offered through partners', 'partners')}</h1>
        <p class="lede ptn-hero__lede">Three things I offer through partners. Each one is priced on request.</p>
      </div>
    </section>
    <section class="section section--cream ptn-bench ptn-bench--hub" aria-label="The partners">
      <div class="container">
        <ul class="nameplates" role="list">${partners.map((p) => html`<li class="nameplates__item" data-reveal>
          ${partnerCard(p, { cta: 'page', level: 2 })}
        </li>`)}</ul>
      </div>
    </section>${closingLetter(ctx)}`;
  },
};

// The services that refer to this partner, in a raised card beside the hero copy.
function comesUp(services, slug) {
  if (!services.length) return null;
  return html`<aside class="ptn-hero__card" aria-labelledby="${slug}-services-title">
    <h2 class="ptn-hero__card-title" id="${slug}-services-title">${accent('Comes up in these services', 'services')}</h2>
    ${relatedServices(services, { level: null, showPrices: false })}
  </aside>`;
}

// The other two partners, as cards on cream.
function otherPartners(slug) {
  const rest = partners.filter((p) => p.slug !== slug);
  return html`<section class="section section--cream ptn-bench ptn-bench--others" aria-labelledby="${slug}-others-title">
    <div class="container">
      <div class="ptn-bench__head">
        <h2 class="h2" id="${slug}-others-title">${accent('Other partners', 'partners')}</h2>
        ${linkArrow({ label: 'All partners', href: '/partners/' })}
      </div>
      <ul class="nameplates ptn-bench__pair" role="list">${rest.map((p) => html`<li class="nameplates__item" data-reveal>
        ${partnerCard(p, { cta: 'page', level: 3 })}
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
      return html`<section class="${`section section--ground hero-under ptn-hero${services.length ? '' : ' ptn-hero--solo'}`}" aria-labelledby="${p.slug}-title">
        <div class="container ptn-hero__grid">
          <div class="ptn-hero__entry">
            <h1 class="h1 ptn-hero__title" id="${p.slug}-title">${accent(copy.h1, p.name)}</h1>
            <p class="lede ptn-hero__lede">${copy.lede}</p>
            <p class="ptn-hero__price">${priceFor(p.pricingKey).priceLabel}.</p>
            <div class="ptn-hero__actions">
              ${button({ ...p.cta, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
            </div>
          </div>
          ${comesUp(services, p.slug)}
        </div>
      </section>${otherPartners(p.slug)}${closingLetter(ctx, p.cta)}`;
    },
  })),
];
