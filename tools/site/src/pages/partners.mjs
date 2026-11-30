// The hub uses C8's short nameplate lines. Each detail page carries the
// approved E8 sentence and the service pages which actually refer to it.
import { html } from '../lib/html.mjs';
import { partners } from '../data/partners.mjs';
import { priceFor } from '../data/pricing.mjs';
import { button, meta } from '../components/ui.mjs';
import { closingLetter, partnerCard, relatedServices } from '../components/sections.mjs';

const descriptions = {
  'blue-finch': 'Credit card transaction processing, offered by Will West through Blue Finch and quoted on request.',
  'go-ai': 'Local or private model inference, sold by Will West through Go.AI and quoted on request.',
  clearsquare: "ClearSquare is Will West's partner for BI work and heavier builds that need a team on a shorter timeline.",
};

const hub = {
  path: '/partners/',
  section: '/partners/',
  title: 'Partners',
  description: 'Card processing through Blue Finch, local or private model inference through Go.AI, and BI and team builds with ClearSquare, offered by Will West.',
  render(ctx) {
    return html`<section class="container ptn-hub" aria-labelledby="partners-title">
      <header class="grid--12 ptn-hub__intro">
        <div>${meta('Partners')}<h1 class="h1" id="partners-title">Offered through partners</h1></div>
        <p class="lede">Three offerings that come through partners, each quoted on request.</p>
      </header>
      <ul class="nameplates" role="list">${partners.map(p => html`<li class="nameplates__item">
        ${partnerCard(p, { cta: 'page', level: 2 })}
      </li>`)}</ul>
    </section>${closingLetter(ctx)}`;
  },
};

function referringServices(services) {
  return html`<section class="section section--tight section--band ptn-referrals" aria-labelledby="referrals-title">
    <div class="container grid--12">
      <h2 class="h2" id="referrals-title">Where it comes up</h2>
      ${relatedServices(services, { level: null, showPrices: false })}
    </div>
  </section>`;
}

export default [
  hub,
  ...partners.map(p => ({
    path: `/partners/${p.slug}/`,
    section: '/partners/',
    title: `${p.name} partnership`,
    description: descriptions[p.slug],
    render(ctx) {
      return html`<header class="container grid--12 ptn-detail">
        <div class="ptn-detail__entry">
          ${meta(p.category)}
          <h1 class="h1">${p.name}</h1>
          <p class="lede">${p.subline}</p>
        </div>
        <div class="ptn-detail__contact">
          ${meta(priceFor(p.pricingKey).priceLabel + '.')}
          ${button({ ...p.cta, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
        </div>
      </header>${referringServices(ctx.data.servicesForPartner(p.slug))}${closingLetter(ctx, p.cta)}`;
    },
  })),
];
