// /training/ keeps its URL (printed and linked from outside) as the one page with both team offers;
// /services/ai-training/ and /services/hackathons/ are the pages for each, linked from the rates.
// /training/ in the clean design: a dark hero beside the Domopalooza hall with the three tier pills,
// the rates on paper, what a session includes on cream, the hackathon offer, then the session
// photos (Tokyo arch + Claude Code card) on evergreen. Copy follows COPY-V4 (plain words). Facts,
// prices, names and links are unchanged; the plain wording lives here so the shared data keeps its own.
import { html, nobreak, raw } from '../lib/html.mjs';
import { accent, button, linkArrow, notes, priceTable, steps } from '../components/ui.mjs';
import { ctaBand, decoPhoto, photoBand, priceCards } from '../components/sections.mjs';
import { seatsFigure, seatSwatch } from '../figs/seats.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';

const COPY = {
  title: html`Hands-on AI training for up&nbsp;to 200&nbsp;<em>people</em>`,
  lede: 'I teach your team on the tools they already use. Pick a Team session, a full day on site for a bigger group, or a hackathon on your real data.',
  hall: 'Domopalooza mainstage, filling before a session.',
  rates: {
    title: accent('Training rates', 'rates'),
    lede: 'The group size sets the tier.',
    termsTitle: 'For training and hosted hackathons',
    terms: {
      'quote-24h': { title: 'A fixed quote in writing within 24 hours.', body: 'Email me your headcount.' },
      'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
    },
  },
  includes: {
    title: accent('What each session includes', 'includes'),
    lines: [
      "I build the exercises around your team's real work. Everyone leaves with a prompt and workflow playbook to keep.",
      'On the Department day, builders and everyone else work in separate tracks. Department and All-hands sessions also leave your leads with a shortlist of ideas worth building.',
    ],
  },
  hackathons: {
    title: accent('Hackathons work better than a manual.', 'manual.'),
    lede: 'Your teams spend a day or two building working prototypes on real data. I run the event, and your teams keep what they build.',
    caseNote: "I haven't published a hackathon case study yet.",
  },
  sessions: {
    title: accent("Sessions I've run", 'run'),
    proof: 'Several hundred people have been through the training behind my Domo practice, across departments and inside customer companies.',
    line: "Sitting with a customer's team in Japan beats mailing them a manual.",
  },
};

const findPhoto = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key);

// The room as a photo: the hall sits where the seat drawing was (as on the home page), with the
// three tier pills over its foot. Each pill jumps to the rates on this page.
function room(ctx) {
  const fig = String(seatsFigure({ tiers: ctx.data.tiers }, { scene: false, href: '#rates', caption: COPY.hall, className: 'trn-room' }));
  const hall = findPhoto(ctx, 'mainstage');
  const needle = '<div class="seats__art">';
  if (!hall) return raw(fig);
  if (!fig.includes(needle)) throw new Error('training.mjs: the seats figure has no .seats__art');
  const photo = decoPhoto(hall, { className: 'seats__photo trn-room__photo', sizes: '(min-width: 64em) 600px, 100vw', eager: true });
  return raw(fig.replace(needle, `${photo}\n      ${needle}`));
}

function opening(ctx) {
  return html`<header class="section section--ground hero-under trn-hero">
    <div class="container trn-hero__grid">
      <div class="trn-hero__text">
        <h1 class="h1 trn-hero__title">${COPY.title}</h1>
        <p class="lede trn-hero__lede">${COPY.lede}</p>
        <div class="trn-hero__links">
          ${button({ label: ctx.data.callLabel('a training call'), href: ctx.bookHref('ai-training'), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}
          ${linkArrow({ label: 'Training rates', href: '#rates', pill: true })}
        </div>
      </div>
      <div class="trn-hero__room">${room(ctx)}</div>
    </div>
  </header>`;
}

function rates(ctx) {
  const c = COPY.rates;
  const rows = ctx.data.tiers.map((tier) => ({
    key: tier.pricingKey,
    offer: html`<span class="trn-rate__tier">${seatSwatch(tier.swatch)} ${nobreak(tier.name)}</span>`,
    timeline: tier.size,
    blurb: tier.formats.map((format, i) => i ? format.toLowerCase() : format).join(', '),
    priceLabel: ctx.data.priceFor(tier.pricingKey).priceLabel,
  }));
  const terms = ctx.data.guaranteesFor().map((g) => ({ title: c.terms[g.key]?.title ?? g.title, body: c.terms[g.key]?.body ?? null }));
  return html`<section class="section section--paper trn-rates" id="rates" aria-labelledby="rates-title">
    <div class="container trn-rates__grid">
      <div class="trn-rates__head">
        <h2 class="h2" id="rates-title">${c.title}</h2>
        <p class="lede">${c.lede}</p>
        <p class="trn-rates__more">Each has its own page: <a href="${ctx.data.serviceBySlug('ai-training').url}">AI training</a> and <a href="${ctx.data.serviceBySlug('hackathons').url}">hackathon hosting</a>.</p>
        <div class="trn-rates__terms">
          <h3 class="trn-rates__terms-title">${c.termsTitle}</h3>
          ${notes(terms)}
        </div>
      </div>
      <div class="trn-rates__table" data-reveal>
        ${priceTable(rows, {
          caption: 'Training rates by group size and session format',
          columns: ['offer', 'time', 'what', 'price'],
          labels: { offer: 'Tier', time: 'Size', what: 'Format', price: 'Price' },
          className: 'trn-rate',
        })}
      </div>
    </div>
  </section>`;
}

function sessionIncludes() {
  const c = COPY.includes;
  return html`<section class="section section--tight section--cream trn-includes" aria-labelledby="includes-title">
    <div class="container trn-includes__grid">
      <h2 class="h2 trn-includes__title" id="includes-title">${c.title}</h2>
      <div class="trn-includes__copy">
        ${c.lines.map((line) => html`<p>${nobreak(line)}</p>`)}
      </div>
    </div>
  </section>`;
}

function hackathons(ctx) {
  const c = COPY.hackathons;
  const service = ctx.data.serviceBySlug('hackathons');
  const event = ctx.data.hackathon;
  const offer = ctx.data.priceFor(event.pricingKey);
  return html`<section class="section section--paper trn-event" id="hackathons" aria-labelledby="hackathons-title">
    <div class="container">
      <div class="trn-event__head">
        <h2 class="h2" id="hackathons-title">${c.title}</h2>
        <p class="lede">${c.lede}</p>
      </div>
      <div class="trn-event__grid">
        <div class="trn-event__offer" data-reveal>
          ${priceCards([{ ...offer, includes: event.youGet }], { showKickers: false })}
        </div>
        <div class="trn-event__sheet" data-reveal>${serviceFigure(ctx, service)}</div>
        <div class="trn-event__run">
          <h3 class="h3 trn-event__run-title">${service.how.title}</h3>
          <p class="trn-event__note">${c.caseNote}</p>
        </div>
        ${steps(event.steps, { className: 'trn-event__steps' })}
      </div>
    </div>
  </section>`;
}

function sessions(ctx) {
  const c = COPY.sessions;
  const service = ctx.data.serviceBySlug('ai-training');
  const pair = service.proofBlock.pair.map((key) => findPhoto(ctx, key)).filter(Boolean);
  return html`<section class="section section--ground trn-sessions" aria-labelledby="sessions-title">
    <div class="container trn-sessions__grid">
      <div class="trn-sessions__intro">
        <h2 class="h2" id="sessions-title">${c.title}</h2>
        <p class="lede">${nobreak(c.proof)}</p>
      </div>
      ${photoBand(pair, {
        className: 'trn-sessions__pair',
        captionNotes: { workshop: html`<span class="trn-sessions__line">${c.line}</span>` },
        sizes: '(min-width: 64em) 380px, (min-width: 40em) 46vw, 100vw',
      })}
    </div>
  </section>`;
}

export default {
  path: '/training/',
  section: '/services/',
  title: 'AI training and hackathons',
  bodyClass: 'page-training',
  description: 'Hands-on AI training for teams of up to 25, 75 or 200 people, plus hosted hackathons, with published prices and exercises built on your own tools.',
  render(ctx) {
    const service = ctx.data.serviceBySlug('ai-training');
    return html`${opening(ctx)}
      ${rates(ctx)}
      ${sessionIncludes()}
      ${hackathons(ctx)}
      ${sessions(ctx)}
      ${ctaBand({
        ...service.closing,
        title: accent(service.closing.title, 'headcount'),
        lede: null,
        primary: { label: ctx.data.callLabel('a training call'), href: ctx.bookHref(service.slug) },
        service: service.slug,
        omit: ['quote-24h', 'fixed-price'],
      })}`;
  },
};
