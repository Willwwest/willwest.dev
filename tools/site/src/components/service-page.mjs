// Service page template (ART-DIRECTION.md 13.3, Art Direction v2 "Field Notes"). Used by
// src/pages/services.mjs for the six /services/<slug>/ pages and /consulting/. Every word comes
// from src/data (services.mjs carries the COPY-V2 E copy); prices only from pricing.mjs rows.
// Styles: tools/site/styles/51-services.css (prefix .svc-, figures .sfig). Shared blocks come from
// ui.mjs (WS1: button, linkArrow, sectionHead, faq, notes, steps, ruler, priceText) and
// sections.mjs (WS3: workCard, partnerCard, ctaBand, priceCards, serviceIndex, printout, caption,
// photoBand). Nothing here writes style="" or a handler.
//
//   servicePage(ctx, service, { related: [slugs] })
//
// Order and rhythm (13.3, binding; no two adjacent sections share composition or opener):
//   hero        split            breadcrumb "Services / 03" + name; H1, deck, spec block, actions, figure
//   [band]      photo            agentic page only (1b)
//   #who        triptych     B   three statements split by hairlines, no numbers
//   #get        sidebar      S   h2 + intro left (sticky from 64em), deliverables as ruled rows right
//   #how        instructions B   numbered list cols 1–7, the duration note cols 9–12 (FDE: + the ruler)
//   #proof      band         D   inset --bg-1 band (SaaS: the night band with the playbook ledger)
//   [#inside]   nameplates   B   consulting only, between the proof band (D) and the cost sidebar (S)
//   #cost       sidebar      S   h2, line, a link to the hero amount, notes, primary; offer columns
//   #faq        list         B   "Questions", max 4
//   #related    compact      S   compact index (+ #partners nameplates when the page names one)
//   letter                   E   ctaBand() with the page's salutation
// Removed (v2): the svc-graph wheel, the per-service accent colour, eyebrows, drop caps, the
// step tracker, template headings shared across pages.

import { html, attrs, nobreak } from '../lib/html.mjs';
import { button, faq, sectionHead, linkArrow, notes, steps, ruler, priceText, cx } from './ui.mjs';
import { workCard, partnerCard, ctaBand, priceCards, serviceIndex, printout, photoBand, caption } from './sections.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';

// The heading states the deadline. Its body names the written trigger once beside the offer.
export function serviceTerm(g) {
  const body = g.key === 'quote-24h' ? `Email me a line about the project. ${g.shortBody}` : g.body;
  return { title: g.title, body };
}

// Link an approved phrase without putting HTML in the service data (COPY-V2 E8: the phrase itself
// is the link). Phones give the link a 44px box in its line (.svc-link, 51-services.css); the
// punctuation that closes the phrase stays on the link's line.
export function linkedText(text, link, { className = 'svc-link' } = {}) {
  if (!link) return nobreak(text);
  const at = text.indexOf(link.label);
  if (at < 0) throw new Error(`Missing service link phrase: ${link.label}`);
  const rest = text.slice(at + link.label.length);
  const close = (rest.match(/^[.,;:!?)]+/) || [''])[0];
  const a = html`<a ${attrs({ class: className, href: link.href })}>${link.label}</a>`;
  return html`${nobreak(text.slice(0, at))}${close ? html`<span class="nowrap">${a}${close}</span>` : a}${nobreak(rest.slice(close.length))}`;
}

// A <picture> for a proof.mjs photo (AVIF srcset + JPEG), width/height always set (CLS 0).
function picture(img, { className = null, sizes = null } = {}) {
  if (!img || !img.src) return null;
  const avif = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  return html`<picture>${avif ? html`<source ${attrs({ type: 'image/avif', srcset: avif, sizes: avif.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className, src: img.src, alt: img.alt || '', width: img.width, height: img.height, loading: 'lazy', decoding: 'async',
  })}></picture>`;
}

const photo = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key) || null;

// A captioned photo (8.17): the caption in one shape through sections.mjs caption() (the first
// phrase, place and date, in ink). `photo` names the photo for the size caps in 51-services.css
// (9.2: phone shots never above 0.6 x their source width).
function captioned(img, { className, sizes, text = null, credit = null } = {}) {
  if (!img) return null;
  const cap = text || img.caption || null;
  const key = String(img.src).replace(/^.*\/([a-z-]+-\d+)\.[^/]*$/, '$1');
  return html`<figure ${attrs({ class: cx('svc-photo', className), 'data-photo': key })}>
  <div class="svc-photo__frame">${picture(img, { className: 'svc-photo__img', sizes })}</div>
  ${cap ? html`<figcaption class="svc-photo__caption">${caption(cap)}${credit ? html` <span class="svc-photo__credit">${credit}</span>` : null}</figcaption>` : null}
</figure>`;
}

// --- hero ----------------------------------------------------------------------------------------

// "Services / 03" then the full name: one line from 48em, two lines by design below it (the name
// drops to its own line, so "Services /" is never orphaned). The number is the service's (rule 6).
function crumb(service) {
  return html`<nav class="svc-crumb" aria-label="Breadcrumb">
  <ol class="svc-crumb__list" role="list">
    <li class="svc-crumb__item"><a class="svc-crumb__link" href="/services/">Services</a></li>
    <li class="svc-crumb__item svc-crumb__item--here"><span class="svc-crumb__sep" aria-hidden="true">/</span> <span class="svc-crumb__here" aria-current="page"><span class="svc-crumb__no">${service.no}</span><span class="svc-crumb__dot" aria-hidden="true"> · </span><span class="svc-crumb__name">${service.label || service.name}</span></span></li>
  </ol>
</nav>`;
}

// Every printed price has a stable target, #price-<pricing key> (R9: each amount prints once per
// page, so links to an offer land where its amount is). Rows priced in the hero spec block are
// those below; the others are the cost block's offer columns.
const priceId = (key) => `price-${key}`;
const heroPriced = (service) => [service.pricingKeys[0], service.specThen].filter(Boolean);

// The spec block (13.3, E0): Start with · Price · Timeline. Read from the entry row
// (pricingKeys[0]); websites adds its monthly row under the timeline ("then $300–$900/mo").
// The entry's target is the whole block, so a visitor lands on the offer, price and timeline.
function spec(ctx, service) {
  const rows = ctx.data.pricingForService(service.slug);
  const entry = rows[0];
  if (!entry) return null;
  const then = service.specThen ? rows.find((r) => r.key === service.specThen) : null;
  const cells = [
    { k: 'Start with', v: service.startWith || entry.offer, key: 'offer' },
    { k: 'Price', v: priceText(entry.priceLabel, { className: 'svc-spec__price' }), key: 'price' },
    { k: 'Timeline', v: html`<span class="svc-spec__time">${entry.timeline}</span>${then ? html`<span class="svc-spec__then" id="${priceId(then.key)}">then ${priceText(then.priceLabel, { className: 'svc-spec__then-price' })}</span>` : null}`, key: 'time' },
  ];
  return html`<dl class="svc-spec" id="${priceId(entry.key)}">
  ${cells.map((c) => html`<div class="svc-spec__cell svc-spec__cell--${c.key}"><dt class="svc-spec__k">${c.k}</dt><dd class="svc-spec__v">${c.v}</dd></div>`)}
</dl>`;
}

function hero(ctx, service) {
  const figure = serviceFigure(ctx, service);
  return html`<section ${attrs({ class: cx('svc-hero', !figure && 'svc-hero--text'), 'aria-labelledby': 'svc-title' })}>
  <div class="container svc-hero__grid">
    ${crumb(service)}
    <div class="svc-hero__text">
      <h1 class="h1 svc-hero__title" id="svc-title">${service.headline}</h1>
      <p class="lede svc-hero__deck">${nobreak(service.subline)}</p>
      ${spec(ctx, service)}
      <div class="svc-hero__actions">
        ${button({ label: service.cta.label, href: service.cta.href, variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', className: 'svc-hero__prices' })}
      </div>
    </div>
    ${figure ? html`<div class="svc-hero__figure">${figure}</div>` : null}
  </div>
</section>`;
}

// 1b (agentic only): the podium photo across the content width, 21:9 from 48em, 16:9 on phones.
function photoBandSection(ctx, service) {
  const band = service.band;
  if (!band) return null;
  const listed = (ctx.data.photos || []).find((p) => String(p.src).includes(`/${band.file}.`));
  if (!listed) return null;
  const img = { ...listed, alt: band.alt || listed.alt };
  return html`<section class="svc-wide" aria-label="${band.caption.lead.replace(/[.,]$/, '')}">
  <div class="container">
    ${captioned(img, { className: 'svc-wide__fig', sizes: '(min-width: 1440px) 1312px, 100vw', text: `${band.caption.lead} ${band.caption.text}`, credit: ctx.data.workNote })}
  </div>
</section>`;
}

// --- #who: triptych, opener B --------------------------------------------------------------------

function who(service) {
  return html`<section class="section svc-who" id="who" aria-labelledby="who-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: service.who.title, id: 'who-title', className: 'svc-who__head' })}
    <ul class="svc-tri" role="list">
      ${service.forWho.map((line) => html`<li class="svc-tri__item">${line}</li>`)}
    </ul>
  </div>
</section>`;
}

// --- #get: sidebar, opener S ---------------------------------------------------------------------

function get(ctx, service) {
  const shot = service.get.photo ? photo(ctx, service.get.photo) : null;
  return html`<section class="section section--tight svc-get" id="get" aria-labelledby="get-title">
  <div class="container svc-side">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="get-title">${service.get.title}</h2>
      <p class="lede svc-side__lede">${service.get.intro}</p>
    </div>
    <div class="svc-side__body">
      <ul class="svc-rows" role="list">
        ${service.deliverables.map((d) => html`<li class="svc-rows__item">${d}</li>`)}
      </ul>
    </div>
    ${shot ? html`<div class="svc-side__aside">${captioned(shot, { className: 'svc-get__photo', sizes: '(min-width: 1024px) 416px, (min-width: 768px) 440px, 88vw' })}</div>` : null}
  </div>
</section>`;
}

// --- #how: instruction sheet, opener B -----------------------------------------------------------

// The mono note beside the list is the page's lede (COPY-V2 E), which is the real duration on
// every page but FDE, or, where the deck gives none (consulting), the entry offer and its timeline
// from pricing.mjs. FDE carries the durations on its ruler (8.16, WS1's ruler()) under the list.
function how(ctx, service) {
  const entry = ctx.data.pricingForService(service.slug)[0];
  const r = service.ruler;
  const note = service.how.lede || (entry ? `${entry.offer} · ${entry.timeline}` : null);
  return html`<section class="section svc-how" id="how" aria-labelledby="how-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: service.how.title, id: 'how-title', className: 'svc-how__head' })}
    <div class="svc-how__grid">
      ${steps(service.steps.map((s) => ({ ...s, body: linkedText(s.body, s.link) })), { className: 'svc-how__steps' })}
      ${note ? html`<p class="svc-how__note">${nobreak(note)}</p>` : null}
      ${r ? html`<div class="svc-how__ruler">${ruler(r.marks.map((m) => ({ value: m.value, label: m.label, span: m.minutes })), { label: 'How fast a build moves', caption: r.caption })}</div>` : null}
    </div>
  </div>
</section>`;
}

// --- #inside (consulting): nameplate rows, opener B ---------------------------------------------

function inside(service) {
  const block = service.inside;
  if (!block) return null;
  return html`<section class="section svc-inside" id="inside" aria-labelledby="inside-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: block.title, id: 'inside-title', className: 'svc-inside__head' })}
    <ul class="svc-plates" role="list">
      ${block.blocks.map((b) => html`<li class="svc-plates__row">
        <h3 class="svc-plates__name">${b.title}</h3>
        <div class="svc-plates__text"><p>${b.body}</p>${b.link ? html`<p class="svc-plates__link">${linkArrow(b.link)}</p>` : null}</div>
      </li>`)}
    </ul>
  </div>
</section>`;
}

// --- #proof: inset band (D); SaaS: the night band ------------------------------------------------

// The band's figure: the photograph, the fix log, or the photo pair (9.3). Returns
// { main, aside }: `main` takes the right columns, `aside` sits under the text on the left.
function proofFigures(ctx, service) {
  const pb = service.proofBlock;
  if (pb.printout) {
    // consulting: the fix log (8.13, rows verbatim from proof.mjs) beside the keynote photo.
    const log = ctx.data.fixLog;
    const sheet = log && log.rows && log.rows.length
      ? printout(log.rows, { prompt: log.prompt, title: log.title, tally: log.tally, caption: log.caption, className: 'svc-proof__printout' })
      : null;
    return { main: sheet, aside: captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 544px, (min-width: 768px) 640px, 100vw' }) };
  }
  if (pb.pair) {
    // Training: the same two captioned session photographs as /training/, with no detail line (R12).
    const pair = pb.pair.map((k) => photo(ctx, k)).filter(Boolean);
    return {
      main: pair.length ? photoBand(pair, {
        className: 'svc-proof__pair',
        sizes: '(min-width: 1024px) 304px, (min-width: 768px) 45vw, 100vw',
      }) : null,
      aside: null,
    };
  }
  if (pb.photo) return { main: captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 640px, 100vw' }), aside: null };
  return { main: null, aside: null };
}

function proof(ctx, service) {
  const pb = service.proofBlock;
  if (service.slug === 'saas-replacement') return saasNight(ctx, service);
  const items = pb.stories === false ? [] : ctx.data.proofForService(service.slug);
  const domo = items.some((w) => w.client === 'Domo') || /Domo/.test(pb.caption);
  // The note beside the h2: the Domo attribution where Domo-era work is shown (C15), else the
  // one case's own meta line ("Website build · Glendale, Arizona").
  const own = ctx.data.proofForService(service.slug)[0];
  const note = domo ? ctx.data.workNote : own && own.meta ? own.meta : null;
  // Stories run without photos (the band's figure carries the photograph, the Third Strand
  // capture is the hero figure, the fix-log screenshot stays on the case study, 8.13) and without
  // their summaries: the band's caption already tells them. A page may give an item its own
  // headline (COPY-V2 E2 "Third item"). A case whose link is this very page shows without a link.
  const heads = pb.headlines || {};
  const stories = items.map((item) => workCard({ ...item, image: null, summary: null, headline: heads[item.slug] || item.headline }, { level: 3, link: item.href !== service.url, className: 'svc-story' }));
  const { main, aside } = proofFigures(ctx, service);
  const kind = main ? 'figure' : stories.length ? 'stories' : 'text';
  return html`<section class="section section--band svc-proof" id="proof" aria-labelledby="proof-title" data-band="${kind}">
  <div class="container svc-band">
    <div class="svc-band__text">
      <h2 class="h2 svc-band__title" id="proof-title">${pb.title}</h2>
      ${note ? html`<p class="meta svc-band__note">${note}</p>` : null}
      <p class="svc-band__caption">${pb.caption}</p>
    </div>
    ${aside ? html`<div class="svc-band__aside">${aside}</div>` : null}
    ${main ? html`<div class="svc-band__figure">${main}</div>` : null}
    ${stories.length ? html`<div class="svc-band__stories" data-count="${stories.length}">${stories}</div>` : null}
  </div>
</section>`;
}

// SaaS (no case study): the night band with the playbook ledger and "When to keep the SaaS".
function saasNight(ctx, service) {
  const pb = service.proofBlock;
  return html`<section class="section section--night svc-proof svc-night" id="proof" aria-labelledby="proof-title">
  <div class="container">
    <div class="svc-night__head">
      <h2 class="h2 svc-night__title" id="proof-title">${pb.title}</h2>
      <p class="svc-night__caption">${pb.caption}</p>
    </div>
    <div class="svc-ledger">
      <table class="svc-ledger__table">
        <caption class="visually-hidden">Replacement playbooks: the sign to look for and what I'd build</caption>
        <thead><tr><th scope="col">Category</th><th scope="col">The sign</th><th scope="col">What I'd build</th></tr></thead>
        <tbody>
          ${ctx.data.saasPlaybooks.map((p) => html`<tr><th scope="row">${p.category}</th><td class="svc-ledger__sign">${p.signs}</td><td class="svc-ledger__build">${p.build}</td></tr>`)}
        </tbody>
      </table>
    </div>
    <div class="svc-keep">
      <div class="svc-keep__head">
        <h3 class="svc-keep__title" id="keep-title">${pb.keepTitle}</h3>
        <p class="svc-keep__lede">${pb.keepLede}</p>
        ${pb.keepLink ? html`<p class="svc-keep__link">${linkArrow(pb.keepLink)}</p>` : null}
      </div>
      <ul class="svc-keep__list" role="list" aria-labelledby="keep-title">
        ${ctx.data.keepSaasWhen.map((line) => html`<li class="svc-keep__item">${line}</li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- #cost: sidebar, opener S --------------------------------------------------------------------

function cost(ctx, service, terms) {
  const rows = ctx.data.pricingForService(service.slug);
  const pricedInHero = heroPriced(service);
  // R9: the entry amount (and websites' monthly one, specThen) prints once, in the hero spec
  // block, so those columns here carry no figure. One link, named as the spec block names the
  // offer, lands on it: a direct visit to #cost (home's rate card, the training tiers) still
  // reaches every price from here. Each amount printed in this block gets its own target on the
  // offer name, the first thing above the figure.
  const entry = rows[0];
  const name = entry ? (service.startWith || entry.offer).replace(/,\s*up to \d+$/, '') : null;
  const toHero = entry ? linkArrow({
    label: service.specThen ? `${name} and monthly prices` : `${name} price`,
    href: `#${priceId(entry.key)}`,
  }) : null;
  const offers = rows.map((r) => (pricedInHero.includes(r.key) ? r : {
    ...r, offer: html`<span class="svc-cost__target" id="${priceId(r.key)}">${r.offer}</span>`,
  }));
  return html`<section class="section svc-cost" id="cost" aria-labelledby="cost-title">
  <div class="container svc-side svc-side--cost">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="cost-title">What it costs</h2>
      <p class="lede svc-side__lede">${linkedText(service.cost.line, service.cost.link)}</p>
      ${toHero ? html`<p class="svc-cost__link">${toHero}</p>` : null}
    </div>
    <div class="svc-side__body svc-cost__offers">
      ${priceCards(offers, { pricedInHero })}
    </div>
    <div class="svc-side__foot">
      ${notes(terms.map(serviceTerm), { className: 'svc-cost__notes' })}
      <p class="svc-cost__action">${button({ label: service.cta.label, href: service.cta.href, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
  </div>
</section>`;
}

// --- #faq: full-width list, opener B -------------------------------------------------------------

function questions(service) {
  const items = service.faq.slice(0, 4).map((q) =>
    q.link ? { ...q, a: html`<p>${linkedText(q.a, q.link)}</p>` } : q);
  return html`<section class="section section--tight svc-faq" id="faq" aria-labelledby="faq-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: 'Questions', id: 'faq-title', className: 'svc-faq__head' })}
    ${faq(items, { name: `faq-${service.slug}`, className: 'svc-faq__list' })}
  </div>
</section>`;
}

// --- #related + #partners: compact index and nameplates, opener S --------------------------------

function related(ctx, service, slugs = []) {
  const list = slugs.filter((s) => s !== service.slug && ctx.data.serviceBySlug(s)).slice(0, 3);
  const bench = service.partner ? service.partner.slugs.map((s) => ctx.data.partnerBySlug(s)).filter(Boolean) : [];
  if (!list.length && !bench.length) return null;
  return html`<section class="section section--tight svc-related" id="related" aria-labelledby="related-title">
  <div class="container svc-side svc-side--related">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="related-title">Related services</h2>
    </div>
    <div class="svc-side__body">
      ${list.length ? serviceIndex(ctx, { variant: 'compact', slugs: list, level: 3, showPrices: false, className: 'svc-related__idx' }) : null}
      ${bench.length ? html`<div class="svc-partner" id="partners">
        <h3 class="svc-partner__title">${service.partner.title}</h3>
        <ul class="nameplates svc-partner__plates" role="list">${bench.map((p) => html`<li class="nameplates__item">${partnerCard(p, { level: 4, cta: 'page' })}</li>`)}</ul>
      </div>` : null}
    </div>
  </div>
</section>`;
}

// --- letter (E) ----------------------------------------------------------------------------------

function closing(service, terms) {
  const c = service.closing;
  // ctaBand() drops a mailto: secondary (the COPY-V2 "Email quotes@willwest.dev"): the letter's
  // "or write to quotes@willwest.dev" line already is that action (8.14).
  return ctaBand({
    salutation: c.salutation,
    title: c.title,
    lede: c.lede,
    primary: { label: service.cta.label, href: service.cta.href },
    secondary: c.secondary || null,
    id: 'letter-title',
    service: service.slug,
    omit: terms.map((g) => g.key),
  });
}

// --- page ----------------------------------------------------------------------------------------

export function servicePage(ctx, service, opts = {}) {
  if (!service) throw new Error('servicePage(): unknown service');
  const terms = ctx.data.guaranteesFor(service.slug);
  return html`<div class="svc svc--${service.slug}" data-figure="${service.figure}">
${hero(ctx, service)}
${photoBandSection(ctx, service)}
${who(service)}
${get(ctx, service)}
${how(ctx, service)}
${proof(ctx, service)}
${inside(service)}
${cost(ctx, service, terms)}
${questions(service)}
${related(ctx, service, opts.related || [])}
${closing(service, terms)}
</div>`;
}
