// Home (Art Direction v2 "Field Notes": ART-DIRECTION.md 13.1, copy COPY-V2 section C).
//
//   1 Cover #top           front       dateline, H1, offer (deck, actions, sign-off), portrait,
//                                      proof line, the service scope (src/figs/scope.mjs, WS5)
//   2 Credits              credits     opener F, logos by industry (ui.mjs logoStrip)
//   3 Services #services   sidebar     opener A; the contents index (sections.mjs serviceIndex)
//   4 Record #record       poster      opener C: the numeral 67, background, ledger + ruler
//   5 Work #work           newspaper   opener B: lead story, side story with the printout, row 2
//   6 Replace SaaS #replace band       opener D on the night band; bricks plate (src/figs, WS5)
//   7 Training #training   spread      opener A; seats plate (src/figs, WS5), photo pair, Will's line
//   8 Partners #partners   nameplates  opener B on an inset band
//   9 Prices #prices       sidebar     opener A; margin notes and the rate card
//  10 Letter #start        letter      opener E (sections.mjs ctaBand)
//
// The page is still: nothing fades or reveals on scroll (rule 9). Every fact and price comes from
// src/data (facts policy); page copy is COPY-V2 verbatim. CTA labels go through callLabel().
// Layout: styles/50-home.css; shared parts: styles/55-sections.css.

import { html, attrs, nobreak } from '../lib/html.mjs';
import { sectionHead, logoStrip, linkArrow, button, meta } from '../components/ui.mjs';
import { workCard, partnerCard, ctaBand, proofBand, photoBand, serviceIndex, printout, signoff, rateCard, caption } from '../components/sections.mjs';
import { scopeFigure } from '../figs/scope.mjs';
import { bricksFigure } from '../figs/bricks.mjs';
import { seatsFigure } from '../figs/seats.mjs';
import { record, ledger, ruler, printout as fixLog } from '../data/proof.mjs';

// --- copy (COPY-V2 C) ------------------------------------------------------------------------

const COPY = {
  dateline: { short: ['Will West', 'Phoenix'], long: 'Applied AI and forward deployed engineering' },
  h1: 'I build AI where your data already lives.',
  deck: 'Agents and custom apps, built inside your systems and through your security review, then handed to the team that will run them. Most scopes reach production in one to four weeks.',
  services: {
    label: 'Services',
    note: 'Prices fixed in writing before work starts',
    title: 'Every service starts with a published price.',
    lede: 'Send a line about your project and a written, fixed quote comes back within 24 hours. I read every message myself.',
  },
  work: { title: 'Recent work' },
  saas: {
    title: 'The build-versus-buy line moved.',
    lede: 'Most core SaaS functions a company pays for every month can now be rebuilt, fitted to how your team works, and owned outright. Some tools are still worth keeping, and the calculator uses your numbers to show which.',
    note: 'No savings figures here. The calculator uses your numbers.',
    caption: 'Six rented tools and one app you own.',
    keep: 'Keep the SaaS when',
  },
  training: {
    label: 'Training and hackathons',
    note: 'Up to 200 people a session',
    title: "The job is finished when the team doesn't need you.",
    deck: 'Hands-on sessions on your own tools, up to 200 people at a time. Hackathons where mixed teams build working prototypes on real data in one or two days.',
    seatsCaption: 'One session seats up to 200. Row one is a team of 25; rows one to three, a department of 75.',
    line: "Sitting with a customer's team in Japan beats shipping them a runbook.",
  },
  partners: { title: 'Offered through partners', note: 'Each quoted on request' },
  prices: {
    label: 'Pricing',
    note: 'Published, in US dollars',
    title: 'The ranges are public.',
    lede: 'Your scope gets one fixed price, in writing, within 24 hours of your note. You talk to the person who writes the code.',
  },
  letter: {
    salutation: 'To whoever owns the problem,',
    title: "If this is the shape of the problem you have, I'd like to hear about it.",
    lede: 'A short call about what you are trying to build and what has blocked it so far. If it fits, I scope it in writing before either of us commits.',
  },
};

// --- shared bits -----------------------------------------------------------------------------

// Opener A's bar on its own (the rule, the mono label and the note), with the classes of
// ui.mjs sectionHead({ type: 'running' }), for the sidebar and spread compositions whose h2 sits
// in a column under a full-width rule (7.3, 7.4).
function runningBar(label, note) {
  return html`<div class="shead shead--running home-bar"><div class="shead__bar">${meta(label, { className: 'shead__label' })}${note ? meta(note, { className: 'shead__note' }) : null}</div></div>`;
}

// Durations in running sentences are words (COPY-V2 A2 rule 12): '3–6 weeks' -> 'three to six weeks'.
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function inWords(timeline) {
  return String(timeline).replace(/\b(\d+)(?:–(\d+))?\b/g, (m, a, b) => {
    const w = (n) => WORDS[Number(n)] ?? n;
    return b ? `${w(a)} to ${w(b)}` : w(a);
  });
}

const findPhoto = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key);

// --- 1. Cover --------------------------------------------------------------------------------

function cover(ctx) {
  const d = ctx.data;
  const [a, b] = d.headlineStats || [];
  const portrait = d.portrait;
  return html`<section class="cover" id="top" aria-labelledby="cover-title">
  <div class="container cover__grid">
    <p class="meta cover__dateline">${COPY.dateline.short[0]}<span class="cover__long"> · ${COPY.dateline.long}</span> · ${COPY.dateline.short[1]}</p>
    <h1 class="display cover__title" id="cover-title">${COPY.h1}</h1>
    <div class="cover__offer">
      <p class="lede cover__deck">${COPY.deck}</p>
      <div class="cover__actions">
        ${button({ label: d.callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', className: 'cover__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', attrs: { 'data-bottom-bar-yield': true } })}
      </div>
      ${signoff(ctx, { className: 'cover__signoff' })}
    </div>
    <figure class="cover__photo">
      <picture>
        <source ${attrs({ type: 'image/avif', srcset: `${portrait.srcAvifSmall} ${portrait.srcAvifSmallWidth}w, ${portrait.srcAvif} ${portrait.width}w`, sizes: '(min-width: 80em) 480px, (min-width: 48em) 46vw, 100vw' })}>
        <img ${attrs({ class: 'cover__img', src: portrait.src, alt: portrait.alt, width: portrait.width, height: portrait.height, fetchpriority: 'high' })}>
      </picture>
      <figcaption class="caption cover__caption">${caption(portrait.caption)}</figcaption>
    </figure>
    ${a && b ? html`<div class="cover__proof">
      <p class="cover__proof-line"><span class="cover__num">${a.value}</span> ${a.label} across <span class="cover__num">${b.value}</span> ${b.label}.</p>
      ${meta(d.logosNote, { className: 'cover__proof-note' })}
    </div>` : null}
    ${scopeFigure(ctx, { className: 'cover__scope' })}
  </div>
</section>`;
}

// --- 2. Credits ------------------------------------------------------------------------------

function credits(ctx) {
  const { logos = [], industries = [], logosNote } = ctx.data;
  if (!logos.length) return null;
  return html`<section class="home-credits" aria-labelledby="credits-title">
  <div class="container">
    ${logoStrip(logos, { industries, label: "Who I've built for", note: logosNote, id: 'credits-title', className: 'home-credits__strip' })}
  </div>
</section>`;
}

// --- 3. Services -----------------------------------------------------------------------------

function services(ctx) {
  const c = COPY.services;
  return html`<section class="section home-services" id="services" aria-labelledby="services-title">
  <div class="container home-side">
    ${runningBar(c.label, c.note)}
    <div class="home-side__head">
      <h2 class="h2 home-side__title" id="services-title">${c.title}</h2>
      <p class="lede home-side__lede">${c.lede}</p>
      <p class="home-side__link">${linkArrow({ label: 'All services', href: '/services/' })}</p>
    </div>
    <div class="home-side__main">${serviceIndex(ctx, { variant: 'home', className: 'home-services__idx' })}</div>
  </div>
</section>`;
}

// --- 4. The record ---------------------------------------------------------------------------

// The ruler (8.16) for the record's last row: marks on a log scale from proof.mjs `ruler`
// (positions computed, never placed by hand). SVG lengths in percent and no viewBox, so the type
// stays at its CSS size at any width: horizontal from 48em, vertical (rule on the left) below.
// Home-scoped classes (.hruler) until WS1's ruler() lands in ui.mjs.
function rulerFigure(r) {
  const [lo, hi] = r.span.map(Math.log10);
  const at = (m) => Math.round(((Math.log10(m) - lo) / (hi - lo)) * 1000) / 10;
  const marks = r.marks.map((m, i) => ({ ...m, a: at(m.minutes[0]), b: at(m.minutes[1]), last: i === r.marks.length - 1 }));
  const ticks = Array.from({ length: 41 }, (_, i) => i * 2.5);
  const pct = (n) => `${n}%`;
  const wide = html`<svg class="hruler__svg hruler__svg--wide" width="100%" height="96" aria-hidden="true" focusable="false">
    <line class="hruler__base" x1="0" x2="100%" y1="44" y2="44"/>
    ${ticks.map((t) => html`<line class="hruler__tick" x1="${pct(t)}" x2="${pct(t)}" y1="${t % 25 === 0 ? 36 : 40}" y2="44"/>`)}
    ${marks.map((m) => html`<g class="hruler__mark">
      <line class="hruler__stem" x1="${pct(m.a)}" x2="${pct(m.a)}" y1="44" y2="56"/>
      <line class="hruler__range" x1="${pct(m.a)}" x2="${pct(m.b)}" y1="44" y2="44"/>
      <text class="hruler__value" x="${pct(m.last ? m.b : m.a)}" y="28" text-anchor="${m.last ? 'end' : 'start'}">${m.value}</text>
      <text class="hruler__text" x="${pct(m.last ? m.b : m.a)}" y="74" text-anchor="${m.last ? 'end' : 'start'}">${m.label}</text>
    </g>`)}
  </svg>`;
  const tall = html`<svg class="hruler__svg hruler__svg--tall" width="100%" height="320" aria-hidden="true" focusable="false">
    <g class="hruler__frame">
      <line class="hruler__base" x1="1" x2="1" y1="0" y2="100%"/>
      ${ticks.map((t) => html`<line class="hruler__tick" x1="1" x2="${t % 25 === 0 ? 9 : 6}" y1="${pct(t)}" y2="${pct(t)}"/>`)}
      ${marks.map((m) => html`<g class="hruler__mark">
        <line class="hruler__stem" x1="1" x2="14" y1="${pct(m.a)}" y2="${pct(m.a)}"/>
        <line class="hruler__range" x1="1" x2="1" y1="${pct(m.a)}" y2="${pct(m.b)}"/>
        <text class="hruler__value" x="24" y="${pct(m.a)}" dy="8">${m.value}</text>
        <text class="hruler__text" x="24" y="${pct(m.a)}" dy="27">${m.label}</text>
      </g>`)}
    </g>
  </svg>`;
  return html`<figure class="hruler">
    <p class="meta hruler__label">${r.label}</p>
    <div class="hruler__drawing">${wide}${tall}</div>
    <ul class="visually-hidden">${marks.map((m) => html`<li>${m.value}: ${m.label}</li>`)}</ul>
    <figcaption class="hruler__caption">${caption(r.caption, { lead: false })}</figcaption>
  </figure>`;
}

function theRecord(ctx) {
  const rulerRow = html`<tr class="ledger__row ledger__row--ruler"><td class="ledger__ruler" colspan="3">${rulerFigure(ruler)}</td></tr>`;
  return html`<section class="section section--tight home-record" id="record" aria-labelledby="record-title">
  <div class="container">
    <div class="record">
      <div class="record__poster">
        <p class="record__figure"><span class="poster record__numeral">${record.numeral}</span> <span class="record__label">${record.label}</span></p>
        ${meta(record.source, { className: 'record__source' })}
      </div>
      <div class="record__text">
        <h2 class="h2 record__title" id="record-title">${record.title}</h2>
        <p class="record__body">${record.body}</p>
        <p class="record__link">${linkArrow(record.link)}</p>
      </div>
    </div>
    ${proofBand(ledger, { caption: 'The record, with sources', rows: rulerRow, className: 'home-record__ledger' })}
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
    ${sectionHead({ type: 'titled', title: COPY.work.title, note: ctx.data.workNote, id: 'work-title', className: 'home-work__head' })}
    <div class="paper">
      ${workCard(lead, { variant: 'lead', image: findPhoto(ctx, 'podium-wide'), sizes: '(min-width: 64em) 62vw, 100vw', className: 'paper__lead' })}
      ${workCard(side, {
        variant: 'readout',
        className: 'paper__side',
        extra: printout(fixLog.rows, { prompt: fixLog.prompt, title: fixLog.title, tally: fixLog.tally, caption: fixLog.caption, className: 'paper__printout' }),
      })}
      ${shop ? workCard(shop, { variant: 'capture', sizes: '(min-width: 64em) 480px, 100vw', className: 'paper__shop' }) : null}
      ${pod ? workCard(pod, { variant: 'plain', extra: tape(pod.minutes || 39), className: 'paper__pod' }) : null}
    </div>
  </div>
</section>`;
}

// --- 6. Replace SaaS (night band) ------------------------------------------------------------

function saas(ctx) {
  const c = COPY.saas;
  const row = (ctx.data.pricing || []).find((p) => p.key === 'saas-replacement-app');
  const keep = ctx.data.keepSaasWhen || [];
  const fig = bricksFigure({ surface: 'night', caption: c.caption });
  const figHasCaption = String(fig).includes('<figcaption');
  return html`<section class="section section--night home-saas" id="replace" aria-labelledby="saas-title">
  <div class="container home-saas__grid">
    ${meta(c.note, { className: 'home-saas__note' })}
    <div class="home-saas__text">
      <h2 class="h2 home-saas__title" id="saas-title">${c.title}</h2>
      <p class="lede home-saas__lede">${c.lede}</p>
      ${row ? html`<p class="home-saas__price">A replacement app is <span class="nowrap">${row.priceLabel}</span>, built in ${nobreak(inWords(row.timeline))}.</p>` : null}
      <p class="home-saas__cta">${button({ label: 'Run your numbers', href: '/replace/', variant: 'night', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
    <div class="home-saas__figure">
      ${fig}
      ${figHasCaption ? null : html`<p class="caption home-saas__caption">${caption(c.caption, { lead: false })}</p>`}
    </div>
    ${keep.length ? html`<div class="home-saas__keep">
      <h3 class="home-saas__keep-title">${c.keep}</h3>
      <ul class="home-saas__keep-list" role="list">${keep.map((k) => html`<li>${k}</li>`)}</ul>
    </div>` : null}
  </div>
</section>`;
}

// --- 7. Training and hackathons --------------------------------------------------------------

// The three tier rows (12.3) while the seats figure is still the Phase 0 stub (it renders no
// tier rows); WS5's seatsFigure({ tiers: true }) draws them itself once it lands.
function tierRows(ctx) {
  const tiers = ctx.data.tiers || [];
  const pricing = ctx.data.pricing || [];
  return html`<ul class="tiers" role="list">${tiers.map((t) => {
    const p = pricing.find((r) => r.key === t.pricingKey);
    const size = String(t.size).replace(/ people$/, '').replace(/^Up/, 'up');
    const from = p && p.price.min != null ? `from $${p.price.min.toLocaleString('en-US')}` : null;
    return html`<li class="tiers__item"><a class="tiers__row" href="/services/ai-training/#cost" data-tier="${t.key}">
      <span class="tiers__swatch" aria-hidden="true"></span>
      <span class="tiers__name">${t.name}</span>
      <span class="tiers__size">${size}</span>
      ${from ? html`<span class="tiers__price">${from}</span>` : null}
    </a></li>`;
  })}</ul>`;
}

function training(ctx) {
  const c = COPY.training;
  const fig = seatsFigure(ctx, { tiers: true, caption: c.seatsCaption });
  const s = String(fig);
  const stub = s.includes('data-stub=');
  const photos = ['workshop', 'logisteed'].map((k) => findPhoto(ctx, k)).filter(Boolean);
  return html`<section class="section home-train" id="training" aria-labelledby="training-title">
  <div class="container home-train__grid">
    ${runningBar(c.label, c.note)}
    <div class="home-train__head">
      <h2 class="h2 home-train__title" id="training-title">${c.title}</h2>
      <p class="lede home-train__deck">${c.deck}</p>
    </div>
    <div class="home-train__figure">
      ${fig}
      ${s.includes('<figcaption') ? null : html`<p class="caption home-train__caption">${caption(c.seatsCaption, { lead: false })}</p>`}
      ${stub ? tierRows(ctx) : null}
    </div>
    ${photoBand(photos, { className: 'home-train__photos', sizes: '(min-width: 64em) 416px, (min-width: 48em) 33vw, 100vw' })}
    <div class="home-train__aside">
      <p class="home-train__line">${c.line}</p>
      <p class="home-train__link">${linkArrow({ label: 'See training and hackathons', href: '/training/' })}</p>
    </div>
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

// --- 9. Prices -------------------------------------------------------------------------------

function prices(ctx) {
  const c = COPY.prices;
  const notes = (ctx.data.guarantees || []).map((g) => ({
    title: g.scope ? `${g.title}, on ${g.scope.toLowerCase()}.` : `${g.title}.`,
    body: g.body,
  }));
  return html`<section class="section home-prices" id="prices" aria-labelledby="prices-title">
  <div class="container home-side home-side--prices">
    ${runningBar(c.label, c.note)}
    <div class="home-side__head">
      <h2 class="h2 home-side__title" id="prices-title">${c.title}</h2>
      <p class="lede home-side__lede">${c.lede}</p>
    </div>
    <div class="home-side__main">
      ${rateCard(ctx, { caption: 'Every service’s starting offer, with time and price', className: 'home-prices__rates' })}
      <p class="home-prices__all">${linkArrow({ label: 'See all prices', href: '/pricing/' })}</p>
    </div>
    <div class="home-side__foot">
      <ol class="notes" role="list">${notes.map((n, i) => html`<li class="notes__item"><span class="notes__no" aria-hidden="true">${i + 1}</span><p class="notes__text"><strong class="notes__title">${n.title}</strong> ${n.body}</p></li>`)}</ol>
      <p class="home-prices__cta">${button({ label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
  </div>
</section>`;
}

// --- 10. Letter ------------------------------------------------------------------------------

function letter(ctx) {
  const c = COPY.letter;
  return ctaBand({
    id: 'start',
    salutation: c.salutation,
    title: c.title,
    lede: c.lede,
    primary: { label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref() },
    omit: ['quote-24h'],
  });
}

export default {
  path: '/',
  title: 'Will West — Applied AI & forward deployed engineering',
  description:
    'Will West builds AI agents and custom apps inside your systems and hands them to your team: 200+ AI applications in production across 100+ enterprises.',
  // ART-DIRECTION.md 13.1 wants ['controlroom', 'bricks', 'room']. Held empty until WS5's rewrite
  // lands (PHASE0.md: the Week 2 controlroom.js mounts into the wrong DOM, and boot.js does not
  // know 'bricks' or 'room' yet). The static figures are the complete design without them.
  scenes: [],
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
${prices(ctx)}
${letter(ctx)}`;
  },
};
