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
import { sectionHead, logoStrip, linkArrow, button, meta, notes, ruler } from '../components/ui.mjs';
import { workCard, partnerCard, ctaBand, proofBand, photoBand, serviceIndex, printout, signoff, rateCard, caption } from '../components/sections.mjs';
import { scopeFigure } from '../figs/scope.mjs';
import { bricksFigure } from '../figs/bricks.mjs';
import { seatsFigure } from '../figs/seats.mjs';
import { record, ledger, ruler as rulerData, printout as fixLog } from '../data/proof.mjs';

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
    title: html`The <span class="nowrap">build-versus-buy</span> line moved.`,
    lede: 'Most core SaaS functions a company pays for every month can now be rebuilt, fitted to how your team works and owned outright. Some tools are still worth keeping.',
    note: 'No savings figures here. The calculator uses your numbers.',
    caption: 'Six examples of tools to assess. The quote covers one replacement app.',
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

// The generator lists its finished public pages here. The Week 3 calculator is a
// noindex stub and the legacy pricing page covers only the engineering offers.
const hasPublishedPage = (ctx, path) => ctx.pages.some((page) => page.path === path && !page.noindex);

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
        ${linkArrow({ label: 'See prices', href: hasPublishedPage(ctx, '/pricing/') ? '/pricing/' : '#prices', attrs: { 'data-bottom-bar-yield': true } })}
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

// Opener C: the numeral stands on a 1px rule with its label and source under it, the h2 and
// Will's background beside it. Row 2: the sourced ledger (8.12), then the ruler (8.16, ui.mjs) set
// as its last row.
// Integration gate (7.5 rule 6, "cut copy or rows"): home shows the first three ledger rows. The
// keynote and audit rows ("5 agents", "25 fixes") restate the Work stories directly below, which
// carry the same two links. proof.mjs keeps all five rows for /about/.
const HOME_LEDGER_ROWS = 3;
function theRecord() {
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
    <div class="record__ledger">
      ${proofBand(ledger.slice(0, HOME_LEDGER_ROWS), { caption: 'The record, with sources' })}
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
    ${sectionHead({ type: 'titled', title: COPY.work.title, note: ctx.data.workNote, id: 'work-title', className: 'home-work__head' })}
    <div class="paper">
      ${workCard(lead, { variant: 'lead', image: findPhoto(ctx, 'podium-wide'), sizes: '(min-width: 64em) 62vw, 100vw', className: 'paper__lead' })}
      ${workCard(side, {
        // 'plain', not 'readout' (integration gate, 7.5 rule 6): the printout head right under the
        // story already reads "25 fixes · 5 ETLs · 0 errors" (8.13), so the large readout said it twice.
        variant: 'plain',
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

// Opener D: the ground changes and the h2 leads (the mono note follows it in reading order and
// sits top right from 64em). The bricks figure (src/figs/bricks.mjs, WS5) carries its caption.
function saas(ctx) {
  const c = COPY.saas;
  const row = (ctx.data.pricing || []).find((p) => p.key === 'saas-replacement-app');
  const keep = ctx.data.keepSaasWhen || [];
  const calculatorReady = hasPublishedPage(ctx, '/replace/');
  const action = calculatorReady
    ? { label: 'Run your numbers', href: '/replace/' }
    : { label: 'See replacement pricing', href: '/services/saas-replacement/#cost' };
  return html`<section class="section section--night home-saas" id="replace" aria-labelledby="saas-title">
  <div class="container home-saas__grid">
    <h2 class="h2 home-saas__title" id="saas-title">${c.title}</h2>
    <div class="home-saas__text">
      <p class="lede home-saas__lede">${c.lede}</p>
      ${row ? html`<p class="home-saas__price">Replacing one tool costs <span class="nowrap">${row.priceLabel}</span> and takes ${nobreak(inWords(row.timeline))}.</p>` : null}
      <p class="home-saas__cta">${button({ ...action, variant: 'night', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
    ${calculatorReady ? meta(c.note, { className: 'home-saas__note' }) : null}
    <div class="home-saas__figure">${bricksFigure({ surface: 'night', caption: c.caption })}</div>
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
function training(ctx) {
  const c = COPY.training;
  const photos = ['workshop', 'logisteed'].map((k) => findPhoto(ctx, k)).filter(Boolean);
  return html`<section class="section home-train" id="training" aria-labelledby="training-title">
  <div class="container home-train__grid">
    ${runningBar(c.label, c.note)}
    <div class="home-train__head">
      <h2 class="h2 home-train__title" id="training-title">${c.title}</h2>
      <p class="lede home-train__deck">${c.deck}</p>
      <p class="home-train__link">${linkArrow({ label: 'See training and hackathons', href: '/training/' })}</p>
    </div>
    <div class="home-train__figure">${seatsFigure(ctx, { tiers: true, caption: c.seatsCaption })}</div>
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

// --- 9. Prices -------------------------------------------------------------------------------

function prices(ctx) {
  const c = COPY.prices;
  // C9 margin notes: B2 titles, scoped where the guarantee is ("…, on every build."), B2 bodies.
  const margin = (ctx.data.guarantees || []).map((g) => ({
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
      ${hasPublishedPage(ctx, '/pricing/') ? html`<p class="home-prices__all">${linkArrow({ label: 'See all prices', href: '/pricing/' })}</p>` : null}
    </div>
    <div class="home-side__foot">
      ${notes(margin, { className: 'home-prices__notes' })}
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
  // ART-DIRECTION.md 13.1. boot.js mounts a scene only where its .fx-host is in the page: the
  // scope carries controlroom's; the bricks and seats figures gain theirs with WS5's scenes.
  scenes: ['controlroom', 'bricks', 'room'],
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
