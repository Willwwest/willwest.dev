// Home (clean design, Dec 2026; ported from the approved prototype v3/clean, copy COPY-V4).
//
//   1 Cover #top           dark hero under the transparent header: H1 with its accent word, the
//                          offer, the three pillars (websites, AI workflows, apps, each with its
//                          starting price), the arch portrait + circle headshot, the proof line,
//                          and the service lead-time chart (src/figs/scope.mjs links + a scale)
//   - Marquee              client names in italic serif (decorative echo of the credits)
//   2 Credits              one centred logo wall on a cream card (ruling C1: no industry heads)
//   3 Services #services   terms beside the price menu (#prices)
//   4 Record #record       sales-era photos, the numeral 67, background, ledger + ruler
//   5 Work #work           a scroll-snap carousel of four cards (arrows from client/motion.js)
//   6 Replace SaaS #replace night band; the bricks drawing on a cream card
//   7 Training #training   arch + card photo pair, the hall photo with the tier pills
//   8 Partners #partners   three cards
//   9 Letter #start        the dark letter card with a photo (sections.mjs ctaBand)
//
// Ruling C1: no eyebrows, no category kickers, notes said once. Every fact and price comes from
// src/data (facts policy). Decorative additions carry data-deco + aria-hidden, so the page text
// and links are the same with or without them. Layout: styles/50-home.css.

import { html, attrs, raw } from '../lib/html.mjs';
import { sectionHead, logoStrip, linkArrow, button, meta, notes, ruler, accent } from '../components/ui.mjs';
import { workCard, partnerCard, ctaBand, proofBand, photoBand, printout, signoff, rateCard, caption, decoPhoto, LETTER_TITLE } from '../components/sections.mjs';
import { scopeFigure } from '../figs/scope.mjs';
import { bricksFigure } from '../figs/bricks.mjs';
import { seatsFigure } from '../figs/seats.mjs';
import { record, ledger, ruler as rulerData, printout as fixLog, career } from '../data/proof.mjs';
import { priceFor, fromLabel } from '../data/pricing.mjs';

// --- copy (COPY-V2 C) ------------------------------------------------------------------------

const COPY = {
  h1: accent('I build what your business runs on.', 'runs on.'),
  deck: 'Websites that bring in customers, AI that takes repeat work off your team, and apps for your staff or your customers. Fixed quotes, and you talk to the person who builds it.',
  // The three pillars under the offer: a service page and the pricing.mjs row whose starting
  // price it shows (Will, 3 Dec 2026). Names are the hook's words; the pages keep their names.
  pillars: [
    { name: 'Impactful websites', href: '/services/websites/', price: 'basic-site' },
    { name: 'Agentic workflow optimization', href: '/services/agentic-workflows/', price: 'workflow-audit' },
    { name: 'Internal and external apps', href: '/services/forward-deployed-engineering/', price: 'app-mvp' },
  ],
  scopeCaption: 'How long the first project takes, by service: half a day to six weeks. Brackets mark services often bought together.',
  credits: accent("Who I've built for", 'built'),
  services: {
    title: accent('Every service starts with a published price.', 'published'),
    lede: 'You talk to the person who writes the code.',
    // The three guarantees in plain words (pricing.mjs keeps the formal titles for the terms).
    terms: {
      'day-one': { title: 'Day one is refundable.', body: "If the first day isn't what you want, stop there and get your first payment back." },
      'quote-24h': { title: 'A fixed quote in writing within 24 hours.' },
      'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
    },
  },
  record: {
    label: 'people on the delivery team I built from scratch at Domo, within a year.',
    source: 'Domo.',
    body: "Discovery calls, executive meetings, a quota to hit. That's why I can help you decide what's worth building before anyone writes code.",
  },
  work: { title: accent('Recent work', 'work') },
  saas: {
    title: html`The <span class="nowrap">build-versus-buy</span> line <em>moved.</em>`,
    lede: 'Many of the software subscriptions you pay for every month can now be rebuilt to fit how your team works, and you own the result. Some are still worth keeping.',
    note: 'No made-up savings. The calculator uses your numbers.',
    caption: 'Six examples of tools to assess. The quote covers one replacement app.',
    keep: 'Keep the subscription when',
  },
  training: {
    title: accent("The job is finished when the team doesn't need you.", 'need you.'),
    deck: 'Hands-on training on the tools your team already uses. Hackathons where people build working prototypes on real data in a day or two.',
    line: "Sitting with a customer's team in Japan beats mailing them a manual.",
  },
  partners: { title: accent('Through partners', 'partners'), note: 'Priced on request' },
  letter: {
    salutation: 'To whoever owns the problem,',
    title: LETTER_TITLE,
    lede: "Twenty minutes on what you want to build and what's in the way.",
  },
};

// The marquee under the hero: client names from proof.mjs logos, in this order.
const MARQUEE = ['regions', 'usbank', 'cisco', 'ups', 'yum', 'sixflags', 'fidelity', 'omnicom', 'seattletimes', 'manulife', 'roberthalf', 'fogo', 'tamu', 'concentrix'];

// --- shared bits -----------------------------------------------------------------------------

const findPhoto = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key);

// --- 1. Cover --------------------------------------------------------------------------------

// The lead-time scale drawn behind the scope's seven links: the company square, five time ticks
// and three brackets joining the services sold together (decorative; the links carry the text).
const LEAD_TICKS = [['d1', '1 day'], ['w1', '1 week'], ['w2', '2 weeks'], ['w4', '4 weeks'], ['w6', '6 weeks']];
const leadScale = html`<div class="lead-scale" data-deco aria-hidden="true"><span class="lead-scale__origin"></span>${LEAD_TICKS.map(([k, t]) => html`<span class="lead-scale__tick" data-t="${k}">${t}</span>`)}<span class="lead-bundle lead-bundle--a"></span><span class="lead-bundle lead-bundle--b"></span><span class="lead-bundle lead-bundle--c"></span></div>`;

// String surgery on a figure renderer this page does not own: fail loudly if its markup moves.
function inject(markup, needle, replacement) {
  const s = String(markup);
  if (!s.includes(needle)) throw new Error(`home.mjs: "${needle}" not found in a figure's markup`);
  return html`${raw(s.replace(needle, String(replacement)))}`;
}

// Three links under the offer, each a serif name with its starting price ('from $100/yr').
// Prices come from pricing.mjs rows; nothing is typed here.
function pillars() {
  return html`<ul class="cover__pillars" role="list" aria-label="What I build">
        ${COPY.pillars.map((p) => {
          const [word, ...rest] = fromLabel(priceFor(p.price).price).split(' ');
          return html`<li><a class="pillar" href="${p.href}"><span class="pillar__name">${p.name}</span> <span class="pillar__price">${word} <span class="pillar__figure">${rest.join(' ')}</span></span></a></li>`;
        })}
      </ul>`;
}

function cover(ctx) {
  const d = ctx.data;
  const [a, b] = d.headlineStats || [];
  const portrait = d.portrait;
  const scope = inject(scopeFigure(ctx, { scene: false, caption: COPY.scopeCaption, className: 'cover__scope' }),
    '<nav class="scope__nodes"', html`${leadScale}\n    <nav class="scope__nodes"`);
  return html`<section class="cover hero-under" id="top" aria-labelledby="cover-title">
  <div class="container cover__grid">
    <h1 class="display cover__title" id="cover-title">${COPY.h1}</h1>
    <div class="cover__offer">
      <p class="lede cover__deck">${COPY.deck}</p>
      <div class="cover__actions">
        ${button({ label: d.callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', className: 'cover__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', attrs: { 'data-bottom-bar-yield': true } })}
      </div>
      ${pillars()}
      ${signoff(ctx, { lead: ctx.site.name, line: null, className: 'cover__signoff' })}
    </div>
    <figure class="cover__photo">
      <div class="arch" data-parallax="-0.06"><picture>
        <source ${attrs({ type: 'image/avif', srcset: `${portrait.srcAvifSmall} ${portrait.srcAvifSmallWidth}w, ${portrait.srcAvif} ${portrait.width}w`, sizes: '(min-width: 80em) 480px, (min-width: 48em) 46vw, 100vw' })}>
        <img ${attrs({ class: 'cover__img', src: portrait.src, alt: portrait.alt, width: portrait.width, height: portrait.height, fetchpriority: 'high' })}>
      </picture></div>
      <div class="cover__face" data-deco aria-hidden="true" data-parallax="0.05"><img ${attrs({ src: d.headshot.src, alt: '', width: d.headshot.width, height: d.headshot.height, decoding: 'async' })}></div>
      <figcaption class="caption cover__caption">${caption(portrait.caption)}</figcaption>
    </figure>
    ${a && b ? html`<div class="cover__proof">
      <p ${attrs({ 'aria-describedby': d.logos?.length ? 'credits-source' : null })}><span class="cover__num">${a.value}</span> AI apps live at <span class="cover__num">${b.value}</span> companies, from banks to universities.</p>
      ${d.logos?.length ? linkArrow({ label: 'Client credits', href: '#credits-source', quiet: true }) : null}
    </div>` : null}
    ${scope}
  </div>
</section>
${marquee(ctx)}`;
}

// A band of client names between the hero and the credits. Decorative (the logo wall below names
// the same clients): aria-hidden, and it overflows on purpose while it slides.
function marquee(ctx) {
  const names = MARQUEE.map((key) => (ctx.data.logos || []).find((l) => l.key === key)?.name).filter(Boolean);
  if (!names.length) return null;
  const run = html`<div class="marquee__run">${names.map((n) => html`<span>${n}</span>`)}</div>`;
  // data-qa-ignore: the track is twice the band's width and slides by design (REDESIGN.md §9).
  return html`<div class="marquee" data-deco aria-hidden="true" data-qa-ignore="overflow clip"><div class="marquee__track">${run}${run}</div></div>`;
}

// --- 2. Credits ------------------------------------------------------------------------------

function credits(ctx) {
  const { logos = [], industries = [], logosNote } = ctx.data;
  if (!logos.length) return null;
  return html`<section class="home-credits" aria-labelledby="credits-title">
  <div class="container">
    ${logoStrip(logos, { industries, label: COPY.credits, note: html`<span id="credits-source">${logosNote}</span>`, id: 'credits-title', className: 'home-credits__strip' })}
  </div>
</section>`;
}

// --- 3. Services -----------------------------------------------------------------------------

function services(ctx) {
  const c = COPY.services;
  const terms = ctx.data.guarantees.map((g) => ({
    title: c.terms[g.key]?.title ?? (g.scope ? `${g.title} on ${g.scope.toLowerCase()}.` : `${g.title}.`),
    body: c.terms[g.key]?.body ?? g.shortBody ?? g.body,
  }));
  return html`<section class="section home-services" id="services" aria-labelledby="services-title">
  <div class="container home-side">
    <div class="home-side__head">
      <h2 class="h2 home-side__title" id="services-title">${c.title}</h2>
      <p class="lede home-side__lede">${c.lede}</p>
      ${notes(terms, { className: 'home-services__notes' })}
      <p class="home-side__link">${linkArrow({ label: 'All services', href: '/services/' })}</p>
    </div>
    <div class="home-side__main">
      ${rateCard(ctx, { id: 'prices', caption: "Every service's starting offer, with time and price" })}
      <p>${linkArrow({ label: 'See all prices', href: '/pricing/' })}</p>
    </div>
  </div>
</section>`;
}

// --- 4. The record ---------------------------------------------------------------------------

// Opener C: the numeral stands on a 1px rule with its label and source under it, the h2 and
// Will's background beside it. Row 2: the sourced ledger (8.12), then the ruler (8.16, ui.mjs) set
// as its last row.
function theRecord() {
  // The sales years, as photos: the Milwaukee Tool demo day and the Turo trophy (career data).
  const [milwaukee, turo] = ['Milwaukee', 'Turo'].map((who) => career.find((r) => r.era.includes(who))?.photo);
  const full = (ph) => ph && { ...ph, src: ph.fullSrc || ph.src, width: ph.fullWidth || ph.width, height: ph.fullHeight || ph.height, srcAvifSmall: null };
  // C4 puts applications and enterprises in the cover, and the two keynote figures in Recent work.
  const [, industries, training] = ledger;
  const rows = [{ ...industries, source: 'Domo and independent consulting' }, training];
  const short = COPY.record;
  return html`<section class="section section--tight home-record" id="record" aria-labelledby="record-title">
  <div class="container">
    <div class="record">
      ${milwaukee && turo ? html`<div class="record__photos" data-deco aria-hidden="true">${decoPhoto(full(milwaukee), { className: 'record__main', sizes: '600px', parallax: -0.04 })}${decoPhoto(turo, { className: 'record__trophy', sizes: '240px', parallax: 0.05 })}</div>` : null}
      <div class="record__poster">
        <p class="record__figure"><span class="poster record__numeral">${record.numeral}</span> <span class="record__label">${short.label}</span></p>
        ${meta(short.source, { className: 'record__source' })}
      </div>
      <div class="record__text">
        <h2 class="h2 record__title" id="record-title">${accent(record.title, 'sales.')}</h2>
        <p class="record__body">${short.body}</p>
        <p class="record__link">${linkArrow(record.link)}</p>
      </div>
    </div>
    <div class="record__ledger">
      ${proofBand(rows, { caption: 'The record, with sources' })}
      ${ruler(rulerData.marks, { label: rulerData.label, caption: rulerData.caption, className: 'record__ruler' })}
    </div>
  </div>
</section>`;
}

// --- 5. Recent work --------------------------------------------------------------------------

// The episode as a strip of tape (13.1 row 5): a 1px mono ruler from 00:00 to its length, a tick
// every five minutes. Decorative: the meta line already says "39 min".
function tape(minutes) {
  const ticks = Array.from({ length: Math.floor(minutes / 5) + 1 }, (_, i) => Math.round(((i * 5) / minutes) * 1000) / 10);
  const end = `${String(minutes).padStart(2, '0')}:00`;
  return html`<div class="tape" aria-hidden="true">
    <svg class="tape__svg" width="100%" height="34" focusable="false">
      <line class="tape__base" x1="0" x2="100%" y1="8" y2="8"/>
      ${ticks.map((t) => html`<line class="tape__tick" x1="${t}%" x2="${t}%" y1="2" y2="8"/>`)}
      <line class="tape__tick" x1="100%" x2="100%" y1="0" y2="8"/>
      <text class="tape__time" x="0" y="28">00:00</text>
      <text class="tape__time" x="100%" y="28" text-anchor="end">${end}</text>
    </svg>
  </div>`;
}

function work(ctx) {
  const items = ctx.data.work || [];
  const get = (slug) => items.find((w) => w.slug === slug);
  const lead = get('domopalooza-keynote-build');
  const side = get('domo-ai-pipeline-audit');
  const shop = get('third-strand-coffee');
  const pod = get('governed-agents-podcast');
  if (!lead || !side) return null;
  return html`<section class="section home-work" id="work" aria-labelledby="work-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: COPY.work.title, id: 'work-title', className: 'home-work__head' })}
    <div class="paper">
      ${workCard(lead, { variant: 'lead', image: findPhoto(ctx, 'podium-wide'), sizes: '(min-width: 64em) 62vw, 100vw', className: 'paper__lead' })}
      ${workCard(side, {
        // 'plain', not 'readout' (integration gate, 7.5 rule 6): the printout head right under the
        // story already reads "25 fixes · 5 ETLs · 0 errors" (8.13), so the large readout said it twice.
        variant: 'plain',
        className: 'paper__side',
        // The log is the card's picture: a screen cropped to the card's 16:10 frame, its caption
        // over a fade at the foot. Cropped and overlaid on purpose (REDESIGN.md §9 opt-out); the
        // whole log is in the markup and on the audit page.
        extra: printout(fixLog.rows, { ...fixLog, className: 'paper__printout', qaIgnore: 'overlap clip' }),
      })}
      ${shop ? workCard(shop, { variant: 'capture', sizes: '(min-width: 64em) 480px, 100vw', className: 'paper__shop' }) : null}
      ${pod ? workCard(pod, { variant: 'plain', extra: tape(pod.minutes || 39), className: 'paper__pod' }) : null}
    </div>
    <p class="home-work__all">${linkArrow({ label: 'See all work', href: '/work/' })}</p>
  </div>
</section>`;
}

// --- 6. Replace SaaS (night band) ------------------------------------------------------------

// Opener D: the ground changes and the h2 leads (the mono note follows it in reading order and
// sits top right from 64em). The bricks figure (src/figs/bricks.mjs, WS5) carries its caption.
// The drawing's empty top band is cropped so the six bricks read larger on the card.
const bricksTight = (fig) => inject(inject(fig, 'viewBox="0 0 640 300"', 'viewBox="0 46 640 226"'), 'viewBox="0 0 340 460"', 'viewBox="0 12 340 450"');

function saas(ctx) {
  const c = COPY.saas;
  const keep = ctx.data.keepSaasWhen || [];
  return html`<section class="section section--night home-saas" id="replace" aria-labelledby="saas-title">
  <div class="container home-saas__grid">
    <h2 class="h2 home-saas__title" id="saas-title">${c.title}</h2>
    <div class="home-saas__text">
      <p class="lede home-saas__lede">${c.lede}</p>
      <p class="home-saas__cta">${button({ label: 'Run your numbers', href: '/replace/', variant: 'night', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
    ${meta(c.note, { className: 'home-saas__note' })}
    <div class="home-saas__figure">${bricksTight(bricksFigure({ surface: 'night', scene: false, caption: c.caption }))}</div>
    ${keep.length ? html`<div class="home-saas__keep">
      <h3 class="home-saas__keep-title">${c.keep}</h3>
      <ul class="home-saas__keep-list" role="list">${keep.map((k) => html`<li>${k}</li>`)}</ul>
    </div>` : null}
  </div>
</section>`;
}

// --- 7. Training and hackathons --------------------------------------------------------------

// Spread: h2 + deck beside the seats plate and its tier rows (src/figs/seats.mjs, WS5: the tier
// rows link to the AI training cost block); then the photo pair beside Will's line.
// The room, as a photo: the Domopalooza hall sits where the seat drawing was (the drawing stays in
// the markup for its tier links and is hidden by CSS on this page).
function seatsRoom(ctx, fig) {
  const hall = findPhoto(ctx, 'mainstage');
  return hall ? inject(fig, '<div class="seats__art">', html`${decoPhoto(hall, { className: 'seats__photo', sizes: '(min-width: 80em) 1240px, 100vw' })}\n      <div class="seats__art">`) : fig;
}

function training(ctx) {
  const c = COPY.training;
  const photos = ['workshop', 'training'].map((k) => findPhoto(ctx, k)).filter(Boolean);
  return html`<section class="section home-train" id="training" aria-labelledby="training-title">
  <div class="container home-train__grid">
    <div class="home-train__head">
      <h2 class="h2 home-train__title" id="training-title">${c.title}</h2>
      <p class="lede home-train__deck">${c.deck}</p>
      <p class="home-train__link">${linkArrow({ label: 'See training and hackathons', href: '/training/' })}</p>
    </div>
    <div class="home-train__figure">${seatsRoom(ctx, seatsFigure({ tiers: ctx.data.tiers }, { scene: false, caption: null }))}</div>
    ${photoBand(photos, {
      className: 'home-train__photos',
      sizes: '(min-width: 64em) 416px, (min-width: 48em) 46vw, 100vw',
      captionNotes: { workshop: html`<span class="home-train__line">${c.line}</span>` },
    })}
  </div>
</section>`;
}

// --- 8. Partners -----------------------------------------------------------------------------

const BENCH = ['blue-finch', 'go-ai', 'clearsquare'];

function partners(ctx) {
  const list = BENCH.map((slug) => (ctx.data.partners || []).find((p) => p.slug === slug)).filter(Boolean);
  if (!list.length) return null;
  const c = COPY.partners;
  return html`<section class="section section--band home-partners" id="partners" aria-labelledby="partners-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: c.title, note: c.note, id: 'partners-title' })}
    <ul class="nameplates home-partners__list" role="list">
      ${list.map((p) => html`<li class="nameplates__item">${partnerCard(p, { level: 3, cta: 'page' })}</li>`)}
    </ul>
  </div>
</section>`;
}

// --- 9. Letter --------------------------------------------------------------------------------

function letter(ctx) {
  const c = COPY.letter;
  return ctaBand({
    id: 'start',
    salutation: c.salutation,
    title: c.title,
    lede: c.lede,
    primary: { label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref() },
    omit: ctx.data.guarantees.map((g) => g.key),
  });
}

export default {
  path: '/',
  title: 'Will West — Websites, AI workflows and apps',
  description:
    'Websites, AI workflows and apps for your staff or your customers, from Will West, with fixed quotes. 200+ AI apps live at 100+ enterprises.',
  bodyClass: 'page-home',
  render(ctx) {
    return html`${cover(ctx)}
${credits(ctx)}
${services(ctx)}
${theRecord(ctx)}
${work(ctx)}
${saas(ctx)}
${training(ctx)}
${partners(ctx)}
${letter(ctx)}`;
  },
};
