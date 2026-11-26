// Service page template (ART-DIRECTION.md 13.3, Art Direction v2 "Field Notes"). Used by
// src/pages/services.mjs for the six /services/<slug>/ pages and /consulting/. Every word comes
// from src/data (services.mjs carries the COPY-V2 E copy); prices only from pricing.mjs rows.
// Styles: tools/site/styles/51-services.css (prefix .svc-, figures .sfig). Shared blocks come from
// sections.mjs (WS3: workCard, partnerCard, ctaBand, priceCards, serviceIndex, printout) and
// ui.mjs (WS1: button, linkArrow, sectionHead, faq). Nothing here writes style="" or a handler.
//
//   servicePage(ctx, service, { related: [slugs] })
//
// Order and rhythm (13.3, binding; no two adjacent sections share composition or opener):
//   hero        split            breadcrumb "Services / 03" + name; H1, deck, spec block, actions, figure
//   [band]      photo            agentic page only (1b)
//   #who        triptych     B   three statements split by hairlines, no numbers
//   #get        sidebar      S   h2 + intro left (sticky from 64em), deliverables as ruled rows right
//   #how        instructions B   numbered list cols 1–7, the duration note (FDE: the ruler) cols 9–12
//   #proof      band         D   inset --bg-1 band (SaaS: the night band with the playbook ledger)
//   [#inside]   nameplates   B   consulting only, between the proof band (D) and the cost sidebar (S)
//   #cost       sidebar      S   h2, lede, line, guarantees as numbered notes, primary; offer columns
//   #faq        list         B   "Questions" + "Asked on most first calls", max 4
//   #related    compact      S   compact index (+ #partners nameplates when the page names one)
//   letter                   E   ctaBand() with the page's salutation
// Removed (v2): the svc-graph wheel, the per-service accent colour, eyebrows, drop caps, the
// step tracker, template headings shared across pages.

import { html, attrs, nobreak } from '../lib/html.mjs';
import { button, faq, sectionHead, linkArrow, cx } from './ui.mjs';
import { workCard, partnerCard, ctaBand, priceCards, serviceIndex, printout } from './sections.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';

const QUOTE_VALUE = 'Written and fixed, within 24 hours';
const COST_LEDE = 'Published ranges. Your scope gets one fixed price, in writing, before work starts.';
const FAQ_NOTE = 'Asked on most first calls';

// The service's own price rows, in pricingKeys order.
function rowsFor(ctx, service) {
  return service.pricingKeys.map((k) => ctx.data.pricing.find((p) => p.key === k)).filter(Boolean);
}

// '$15,000–$30,000' may break only after the en dash; '/mo' is set as a mono unit (5.4).
export function priceText(label) {
  const text = String(label);
  const mo = /\/mo$/.test(text);
  const core = mo ? text.slice(0, -3) : text;
  return html`${core.split('–').map((p, i) => (i ? html`–<wbr>${p}` : p))}${mo ? html`<span class="price__unit">/mo</span>` : null}`;
}

// A <picture> for a proof.mjs photo (AVIF srcset + JPEG), width/height always set.
function picture(img, { className = null, sizes = null, eager = false } = {}) {
  if (!img || !img.src) return null;
  const avif = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  return html`<picture>${avif ? html`<source ${attrs({ type: 'image/avif', srcset: avif, sizes: avif.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className, src: img.src, alt: img.alt || '', width: img.width, height: img.height, loading: eager ? null : 'lazy', decoding: 'async',
  })}></picture>`;
}

const photo = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key) || null;

// A captioned photo (8.17): the first phrase (place and date) in ink. Captions come from
// proof.mjs; a caption written "Place · thing" sets the part before the middot as the lead.
function captioned(img, { className, sizes, lead = null, text = null } = {}) {
  if (!img) return null;
  let first = lead;
  let rest = text;
  if (!first && !rest && img.caption) {
    const m = /^(.+?\.)\s+(.+)$/.exec(img.caption);
    if (m) { first = m[1]; rest = m[2]; } else { first = img.caption; }
  }
  return html`<figure class="${cx('svc-photo', className)}">
  <div class="svc-photo__frame">${picture(img, { className: 'svc-photo__img', sizes })}</div>
  ${first || rest ? html`<figcaption class="svc-photo__caption">${first ? html`<span class="svc-photo__lead">${first}</span>` : null}${first && rest ? ' ' : null}${rest || null}</figcaption>` : null}
</figure>`;
}

// --- hero ----------------------------------------------------------------------------------------

function crumb(service) {
  return html`<nav class="svc-crumb" aria-label="Breadcrumb">
  <ol class="svc-crumb__list" role="list">
    <li class="svc-crumb__item"><a class="svc-crumb__link" href="/services/">Services</a><span class="svc-crumb__sep" aria-hidden="true">/</span></li>
    <li class="svc-crumb__item svc-crumb__item--here" aria-current="page"><span class="svc-crumb__no">${service.no}</span><span class="svc-crumb__dot" aria-hidden="true">·</span><span class="svc-crumb__name">${service.label || service.name}</span></li>
  </ol>
</nav>`;
}

// The spec block (13.3, E0): Start with · Price (full range) · Timeline · Quote. Read from the
// entry row (pricingKeys[0]); websites adds its monthly row under the timeline ("then $300–$900/mo").
function spec(ctx, service) {
  const rows = rowsFor(ctx, service);
  const entry = rows[0];
  if (!entry) return null;
  const then = service.specThen ? rows.find((r) => r.key === service.specThen) : null;
  const cells = [
    { k: 'Start with', v: service.startWith || entry.offer, key: 'offer' },
    { k: 'Price', v: html`<span class="price svc-spec__price">${priceText(entry.priceLabel)}</span>`, key: 'price' },
    { k: 'Timeline', v: html`<span class="svc-spec__time">${entry.timeline}</span>${then ? html`<span class="svc-spec__then">then <span class="svc-spec__then-price">${priceText(then.priceLabel)}</span></span>` : null}`, key: 'time' },
    { k: 'Quote', v: QUOTE_VALUE, key: 'quote' },
  ];
  return html`<dl class="svc-spec">
  ${cells.map((c) => html`<div class="svc-spec__cell" data-key="${c.key}"><dt class="svc-spec__k">${c.k}</dt><dd class="svc-spec__v">${c.v}</dd></div>`)}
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
        ${linkArrow({ label: 'See prices', href: '#cost', className: 'svc-hero__prices' })}
      </div>
    </div>
    ${figure ? html`<div class="svc-hero__figure">${figure}</div>` : null}
  </div>
</section>`;
}

// 1b (agentic only): the podium photo across the content width, 21:9 from 48em, 16:9 on phones.
// The 1400px file comes from proof.mjs photos when WS3 lists it, else from the career entry that
// already names it (same file, same legacy alt).
function photoBand(ctx, service) {
  const band = service.band;
  if (!band) return null;
  const listed = (ctx.data.photos || []).find((p) => String(p.src).includes(`/${band.file}.`));
  const career = (ctx.data.career || []).find((c) => c.photo && String(c.photo.fullSrc).includes(`/${band.file}.`));
  const img = listed
    ? { ...listed, alt: band.alt || listed.alt }
    : career
      ? { src: career.photo.fullSrc, width: career.photo.fullWidth, height: career.photo.fullHeight, alt: band.alt || career.photo.alt }
      : null;
  if (!img) return null;
  return html`<section class="svc-band-photo" aria-label="${band.caption.lead.replace(/\.$/, '')}">
  <div class="container">
    ${captioned(img, { className: 'svc-band-photo__fig', sizes: '(min-width: 1440px) 1312px, 100vw', lead: band.caption.lead, text: band.caption.text })}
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
  return html`<section class="section svc-get" id="get" aria-labelledby="get-title">
  <div class="container svc-side">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="get-title">${service.get.title}</h2>
      <p class="lede svc-side__lede">${service.get.intro}</p>
      ${shot ? captioned(shot, { className: 'svc-get__photo', sizes: '(min-width: 1024px) 416px, (min-width: 768px) 40vw, 80vw' }) : null}
    </div>
    <div class="svc-side__body">
      <ul class="svc-rows" role="list">
        ${service.deliverables.map((d) => html`<li class="svc-rows__item">${d}</li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- #how: instruction sheet, opener B -----------------------------------------------------------

// 8.15: a numbered instruction sheet. The numeral hangs in its own column (aria-hidden: the <ol>
// numbers the items for assistive tech), the title runs in, one plain verb and a full stop.
// Items without a title (the hub's D3 steps) are plain sentences.
export function steps(list, { className = null } = {}) {
  return html`<ol class="${cx('svc-steps', className)}" role="list">
  ${list.map((s, i) => html`<li class="svc-steps__item"><span class="svc-steps__no" aria-hidden="true">${i + 1}</span><p class="svc-steps__text">${s.title ? html`<strong class="svc-steps__title">${s.title}.</strong> ` : null}${s.body}</p></li>`)}
</ol>`;
}

// 8.16 ruler, vertical (it sits in cols 9–12): a log scale from one minute to six weeks. The
// SVG draws the baseline, minor ticks every 2.5% and each mark's range bar; the labels are HTML
// at fixed positions (51-services.css .svc-ruler__mark--1…3), checked against the maths below.
const RULER_MAX = 6 * 7 * 24 * 60; // six weeks, in minutes
const RULER_POS = [14.6, 49.8, 83.7]; // % from the top: the start of each mark (CSS keeps these)
const rpos = (min) => (Math.log10(Math.max(1, min)) / Math.log10(RULER_MAX)) * 100;
const r1 = (n) => Math.round(n * 10) / 10;

function ruler(r) {
  if (!r) return null;
  r.marks.forEach((m, i) => {
    const at = r1(rpos(m.minutes[0]));
    if (Math.abs(at - RULER_POS[i]) > 0.15) throw new Error(`ruler: mark ${i + 1} starts at ${at}%, 51-services.css has ${RULER_POS[i]}% (update both)`);
  });
  const ticks = [];
  for (let t = 0; t <= 1000; t += 25) ticks.push(`M12 ${t}h${t % 250 === 0 ? 12 : 6}`);
  const bars = r.marks.map((m) => {
    const a = rpos(m.minutes[0]) * 10;
    const b = rpos(m.minutes[1]) * 10;
    return b - a < 6 ? `M8 ${r1(a - 3)}V${r1(a + 3)}` : `M8 ${r1(a)}V${r1(b)}`;
  });
  return html`<figure class="svc-ruler">
  <div class="svc-ruler__scale">
    <svg class="svc-ruler__svg" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="svc-ruler__base" d="M12 0V1000" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="svc-ruler__ticks" d="${ticks.join('')}" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/><path class="svc-ruler__bars" d="${bars.join('')}" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>
    <ol class="svc-ruler__marks" role="list">
      ${r.marks.map((m, i) => html`<li class="svc-ruler__mark svc-ruler__mark--${i + 1}"><span class="svc-ruler__value">${m.value}</span> <span class="svc-ruler__label">${m.label}</span></li>`)}
    </ol>
  </div>
  <figcaption class="svc-ruler__caption">${r.caption}</figcaption>
</figure>`;
}

function how(ctx, service) {
  // The mono note beside the list is the real duration: the page's lede (COPY-V2 E), or, where the
  // deck gives none (consulting), the entry offer and its timeline from pricing.mjs.
  const entry = rowsFor(ctx, service)[0];
  const fdeRuler = service.ruler ? ruler(service.ruler) : null;
  const note = service.how.lede || (entry ? `${entry.offer} · ${entry.timeline}` : null);
  return html`<section class="section svc-how" id="how" aria-labelledby="how-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: service.how.title, id: 'how-title', lede: fdeRuler ? service.how.lede : null, className: 'svc-how__head' })}
    <div ${attrs({ class: cx('svc-how__grid', fdeRuler && 'svc-how__grid--ruler') })}>
      ${steps(service.steps)}
      ${fdeRuler ? html`<div class="svc-how__aside">${fdeRuler}</div>` : note ? html`<p class="svc-how__note">${nobreak(note)}</p>` : null}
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

function proofFigure(ctx, service) {
  const pb = service.proofBlock;
  if (pb.printout) {
    // consulting: the fix log (8.13) beside the keynote photo. The rows live in proof.mjs (WS3);
    // until they land, the photo stands alone.
    const rows = ctx.data.printout || ctx.data.fixLog || null;
    const list = rows && (Array.isArray(rows) ? rows : rows.rows);
    const sheet = list && list.length
      ? printout(list, { prompt: rows.prompt || null, title: rows.title || 'Fix log, as shown on stage', tally: rows.tally || '25 fixes · 5 ETLs · 0 errors', caption: rows.caption || 'The fix log shown on stage after the five dataflows were saved.', className: 'svc-proof__printout' })
      : null;
    return html`${sheet}${captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 560px, 100vw' })}`;
  }
  if (pb.pair) {
    const pair = pb.pair.map((k) => photo(ctx, k)).filter(Boolean);
    return html`${captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo svc-proof__photo--lead', sizes: '(min-width: 768px) 432px, 100vw' })}
    <div class="svc-pair">${pair.map((p) => captioned(p, { className: 'svc-pair__item', sizes: '(min-width: 768px) 300px, 50vw' }))}</div>`;
  }
  if (pb.photo) return captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 640px, 100vw' });
  return null;
}

function proof(ctx, service) {
  const pb = service.proofBlock;
  if (service.slug === 'saas-replacement') return saasNight(ctx, service);
  const items = ctx.data.proofForService(service.slug);
  const domo = items.some((w) => w.client === 'Domo') || /Domo/.test(pb.caption);
  // Stories run without their photos here: the band's own figure carries the photograph, the
  // Third Strand capture is already the hero figure, and the fix-log screenshot stays on the case
  // study page (8.13). A case whose link is this very page shows without a link.
  const stories = items.map((item) => workCard({ ...item, image: null }, { level: 3, link: item.href !== service.url }));
  const fig = proofFigure(ctx, service);
  return html`<section class="section section--band svc-proof" id="proof" aria-labelledby="proof-title">
  <div ${attrs({ class: cx('container svc-band', !fig && 'svc-band--text') })}>
    <div class="svc-band__text">
      <div class="svc-band__bar"><h2 class="h2 svc-band__title" id="proof-title">${pb.title}</h2>${domo ? html`<p class="meta svc-band__note">${ctx.data.workNote}</p>` : null}</div>
      <p class="svc-band__caption">${pb.caption}</p>
    </div>
    ${fig ? html`<div class="svc-band__figure">${fig}</div>` : null}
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
          ${ctx.data.saasPlaybooks.map((p) => html`<tr><th scope="row">${p.category}</th><td>${p.signs}</td><td>${p.build}</td></tr>`)}
        </tbody>
      </table>
    </div>
    <div class="svc-keep">
      <div class="svc-keep__head">
        <h3 class="svc-keep__title" id="keep-title">${pb.keepTitle}</h3>
        <p class="svc-keep__lede">${pb.keepLede}</p>
        <p class="svc-keep__link">${linkArrow({ label: 'Run your numbers', href: '/replace/', className: 'svc-keep__cta' })}</p>
      </div>
      <ul class="svc-keep__list" role="list" aria-labelledby="keep-title">
        ${ctx.data.keepSaasWhen.map((line) => html`<li class="svc-keep__item">${line}</li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- #cost: sidebar, opener S --------------------------------------------------------------------

export function terms(list, { scopes = false, className = null } = {}) {
  return html`<ol class="${cx('svc-terms', className)}" role="list">
  ${list.map((g, i) => html`<li class="svc-terms__item"><span class="svc-terms__no" aria-hidden="true">${i + 1}</span><div class="svc-terms__copy"><p class="svc-terms__title">${g.title}</p>${scopes ? html`<p class="svc-terms__scope">${g.scope || 'Every service'}</p>` : null}<p class="svc-terms__body">${g.body}</p></div></li>`)}
</ol>`;
}

function cost(ctx, service) {
  const all = ctx.data.guaranteesFor(service.slug);
  const shown = service.cost.guarantees ? all.filter((g) => service.cost.guarantees.includes(g.key)) : all;
  return html`<section class="section svc-cost" id="cost" aria-labelledby="cost-title">
  <div class="container svc-side svc-side--cost">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="cost-title">What it costs</h2>
      <p class="lede svc-side__lede">${COST_LEDE}</p>
      <p class="svc-cost__line">${nobreak(service.cost.line)}</p>
      ${terms(shown, { className: 'svc-cost__terms' })}
      <p class="svc-cost__action">${button({ label: service.cta.label, href: service.cta.href, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
    <div class="svc-side__body svc-cost__offers">
      ${priceCards(rowsFor(ctx, service), { level: 3 })}
    </div>
  </div>
</section>`;
}

// --- #faq: full-width list, opener B -------------------------------------------------------------

function questions(ctx, service) {
  const email = ctx.site.email;
  return html`<section class="section svc-faq" id="faq" aria-labelledby="faq-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title: 'Questions', note: FAQ_NOTE, id: 'faq-title', className: 'svc-faq__head' })}
    ${faq(service.faq, { name: `faq-${service.slug}`, className: 'svc-faq__list' })}
    <div class="svc-faq__more">
      <p class="svc-faq__lede">Anything else, ask on the call or email <a class="svc-faq__mail" href="mailto:${email}">${email}</a>.</p>
      ${linkArrow({ label: 'Ask on a call', href: ctx.bookHref(service.slug) })}
    </div>
  </div>
</section>`;
}

// --- #related + #partners: compact index and nameplates, opener S --------------------------------

function related(ctx, service, slugs = []) {
  const list = slugs.filter((s) => s !== service.slug && ctx.data.serviceBySlug(s)).slice(0, 3);
  const bench = service.partner ? service.partner.slugs.map((s) => ctx.data.partnerBySlug(s)).filter(Boolean) : [];
  if (!list.length && !bench.length) return null;
  return html`<section class="section svc-related" id="related" aria-labelledby="related-title">
  <div class="container svc-side svc-side--related">
    <div class="svc-side__head">
      <h2 class="h2 svc-side__title" id="related-title">Related services</h2>
    </div>
    <div class="svc-side__body">
      ${list.length ? serviceIndex(ctx, { variant: 'compact', slugs: list, level: 3, className: 'svc-related__idx' }) : null}
      ${bench.length ? html`<div class="svc-partner" id="partners">
        <h3 class="svc-partner__title">${service.partner.title}</h3>
        <div class="svc-partner__plates">${bench.map((p) => partnerCard(p, { level: 4, cta: 'page' }))}</div>
      </div>` : null}
    </div>
  </div>
</section>`;
}

// --- letter (E) ----------------------------------------------------------------------------------

function closing(ctx, service) {
  const c = service.closing;
  return ctaBand({
    salutation: c.salutation,
    title: c.title,
    lede: c.lede,
    primary: { label: service.cta.label, href: service.cta.href },
    secondary: c.secondary || null,
    id: 'letter-title',
    service: service.slug,
  });
}

// --- page ----------------------------------------------------------------------------------------

export function servicePage(ctx, service, opts = {}) {
  if (!service) throw new Error('servicePage(): unknown service');
  return html`<div class="svc svc--${service.slug}" data-figure="${service.figure}">
${hero(ctx, service)}
${photoBand(ctx, service)}
${who(service)}
${get(ctx, service)}
${how(ctx, service)}
${proof(ctx, service)}
${inside(service)}
${cost(ctx, service)}
${questions(ctx, service)}
${related(ctx, service, opts.related || [])}
${closing(ctx, service)}
</div>`;
}
