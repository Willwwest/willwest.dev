// /training/ · ART-DIRECTION 13.10 and COPY-V2 B3, E5, E6 and E8.
import { html, nobreak } from '../lib/html.mjs';
import { button, linkArrow, meta, notes, priceTable, sectionHead, steps } from '../components/ui.mjs';
import { ctaBand, photoBand, photoDetailNote, priceCards } from '../components/sections.mjs';
import { seatsFigure, seatSwatch } from '../figs/seats.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';

function opening(ctx) {
  const { trainingIntro } = ctx.data;
  return html`<header class="section trn-hero">
    <div class="container grid--12 trn-hero__grid">
      <div class="trn-hero__text">
        ${meta('Training and hackathons')}
        <h1 class="h1">${nobreak(trainingIntro.headline.replace('up to', 'up\u00a0to'))}</h1>
        <p class="lede">${trainingIntro.subline}</p>
        <div class="cluster cluster--stack-xs trn-hero__links">
          ${button({ label: ctx.data.callLabel('a training call'), href: ctx.bookHref('ai-training'), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
          ${linkArrow({ label: 'Training rates', href: '#rates', quiet: true })}
          ${linkArrow({ label: 'Hackathons', href: '#hackathons', quiet: true })}
        </div>
      </div>
      ${seatsFigure({ tiers: ctx.data.tiers }, { controls: true, className: 'trn-hero__seats' })}
    </div>
  </header>`;
}

function rates(ctx) {
  const rows = ctx.data.tiers.map((tier) => ({
    key: tier.pricingKey,
    offer: html`<span class="trn-rate__tier">${seatSwatch(tier.swatch)} ${nobreak(tier.name)}</span>`,
    timeline: tier.size,
    blurb: tier.formats.map((format, i) => i ? format.toLowerCase() : format).join(', '),
    priceLabel: ctx.data.priceFor(tier.pricingKey).priceLabel,
  }));
  const terms = ctx.data.guaranteesFor().map((term) =>
    term.key === 'quote-24h' ? "Email me your headcount and I’ll send a fixed quote in writing within 24 hours." : term.title);
  return html`<section class="container grid--12 trn-rates" id="rates" aria-labelledby="rates-title">
    <div class="trn-rates__table">
      <h2 class="h3" id="rates-title">Training rates</h2>
      ${priceTable(rows, {
        caption: 'Training rates by group size and session format',
        columns: ['offer', 'time', 'what', 'price'],
        labels: { offer: 'Tier', time: 'Size', what: 'Format', price: 'Price' },
        className: 'trn-rate',
      })}
    </div>
    <div class="trn-rates__terms">
      <h3 class="meta">For training and hosted hackathons</h3>
      ${notes(terms, { variant: 'mono' })}
    </div>
  </section>`;
}

function sessionIncludes(service, intro) {
  return html`<section class="section trn-includes" aria-labelledby="includes-title">
    <div class="container grid--12 trn-includes__grid">
      <div class="trn-includes__intro">
        <h2 class="h2" id="includes-title">${service.get.title}</h2>
      </div>
      <div class="trn-includes__copy">
        ${intro.takeaways.map((line) => html`<p>${nobreak(line)}</p>`)}
      </div>
    </div>
  </section>`;
}

function sessions(ctx, service) {
  const proof = service.proofBlock;
  const photo = (key) => ctx.data.photos.find((p) => p.key === key);
  return html`<section class="section section--tight section--band trn-sessions" aria-labelledby="sessions-title">
    <div class="container grid--12 trn-sessions__grid">
      <div class="trn-sessions__intro">
        <h2 class="h2" id="sessions-title">${proof.title}</h2>
        <p>${nobreak(ctx.data.trainingIntro.proof)}</p>
      </div>
      ${photoBand(proof.pair.map(photo), {
        className: 'trn-sessions__pair',
        captionNotes: photoDetailNote(proof.detail, ctx.data.photos),
        sizes: '(min-width: 1440px) 416px, (min-width: 1024px) 29vw, (min-width: 768px) 44vw, 100vw',
      })}
    </div>
  </section>`;
}

function hackathons(ctx) {
  const service = ctx.data.serviceBySlug('hackathons');
  const event = ctx.data.hackathon;
  const offer = ctx.data.priceFor(event.pricingKey);
  const stage = ctx.data.photos.find((p) => p.key === service.proofBlock.photo);
  return html`<section class="section trn-event" id="hackathons" aria-labelledby="hackathons-title">
    <div class="container">
      ${sectionHead({ type: 'titled', title: service.short, lede: event.subline, id: 'hackathons-title' })}
      <div class="grid--12 trn-event__grid">
        <div class="trn-event__offer">
          ${priceCards([{ ...offer, includes: event.youGet }], { showKickers: false })}
        </div>
        ${serviceFigure(ctx, service)}
        <div class="trn-event__run">
          <h3 class="h3">${service.how.title}</h3>
          ${steps(event.steps)}
        </div>
        ${photoBand([stage], {
          className: 'trn-event__stage',
          captionNotes: { [stage.key]: html`<span class="trn-event__case-note">${event.caseNote}</span>` },
          sizes: '(min-width: 1440px) 528px, (min-width: 1024px) 38vw, (min-width: 768px) 44vw, (min-width: 640px) 640px, 100vw',
        })}
      </div>
    </div>
  </section>`;
}

export default {
  path: '/training/',
  section: '/services/',
  scenes: ['room'],
  title: 'AI training and hackathons',
  description: 'Hands-on AI training for teams of up to 25, 75 or 200 people, plus hosted hackathons, with published prices and exercises built on your own tools.',
  render(ctx) {
    const service = ctx.data.serviceBySlug('ai-training');
    return html`${opening(ctx)}
      ${rates(ctx)}
      ${sessionIncludes(service, ctx.data.trainingIntro)}
      ${hackathons(ctx)}
      ${sessions(ctx, service)}
      ${ctaBand({
        ...service.closing,
        lede: null,
        primary: { label: ctx.data.callLabel('a training call'), href: ctx.bookHref(service.slug) },
        service: service.slug,
        omit: ['quote-24h', 'fixed-price'],
      })}`;
  },
};
