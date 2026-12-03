// Service page template, clean design (v3 "clean", approved 1 Dec 2026). Used by
// src/pages/services.mjs for the /services/<slug>/ pages (apps included) and /consulting/. Every word comes
// from the service object services.mjs hands in (src/data/services.mjs with the page's plain-
// language copy laid over it); prices only from pricing.mjs rows. Styles: styles/51-services.css
// (prefix .svc-, figures .sfig); the apps hero arch in styles/65-apps.css. Nothing here writes
// style="" or a handler.
//
//   servicePage(ctx, service, { related: [slugs] })
//
// The page alternates grounds the way the home page does (ruling: evergreen and cream rhythm):
//   hero        evergreen, under the header   H1 with its accent word, deck, offer card, actions,
//                                             the figure on a cream card (or the photo / bricks;
//                                             apps: a proof.mjs photo in an arch)
//   [band]      paper      agentic page only: the podium photo as a wide rounded card
//   #who        paper      three statements between brass hairlines
//   #get        cream      h2 + intro left, deliverables on a white card right (FDE: + photo)
//   #how        paper      numbered steps in circles, the duration as a plain note (FDE: ruler)
//   #proof      evergreen  photo card / fix log / photo pair, stories as cards (SaaS: night band)
//   [#inside]   cream      consulting only: four answers as cards
//   #cost       paper      offer cards, the terms, the primary
//   #faq        cream      "Questions"
//   #related    paper      related services + partner cards
//   letter                 ctaBand() with the page's salutation
// Ruling C1: no eyebrows or kickers. The breadcrumb is gone (it read as an eyebrow over the H1,
// and the header already marks Services as the current section); story cards run without their
// mono dateline; table heads are visually hidden.

import { html, attrs, nobreak, raw } from '../lib/html.mjs';
import { button, faq, linkArrow, notes, steps, ruler, priceText, accent, cx } from './ui.mjs';
import { workCard, partnerCard, ctaBand, priceCards, serviceIndex, printout, photoBand, caption, decoPhoto } from './sections.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';
import { bricksFigure } from '../figs/bricks.mjs';
import { seatsFigure, tierPriceHref } from '../figs/seats.mjs';

// The terms in plain words (the home page's wording, COPY-V4). The formal titles stay in
// pricing.mjs for the pricing page; the promise itself is unchanged.
const PLAIN_TERMS = {
  'day-one': 'Day one is refundable.',
  'quote-24h': 'A fixed quote in writing within 24 hours.',
  'fixed-price': 'No surprise invoices.',
};
const PLAIN_BODY = [
  ["If the first day isn't the direction you want, you stop there and the first payment is refunded.", "If the first day isn't what you want, stop there and get your first payment back."],
  ["If it isn't the direction you want, you stop there and the first payment is refunded.", "If it isn't what you want, stop there and get your first payment back."],
  ['Scope and price are agreed in writing before either of us commits.', 'We agree on scope and price in writing before work starts.'],
];
const plainBody = (text) => PLAIN_BODY.reduce((s, [from, to]) => s.replace(from, to), String(text || ''));

// The heading states the promise. Its body names the written trigger once beside the offer.
export function serviceTerm(g) {
  const body = g.key === 'quote-24h' ? `Email me a line about the project. ${g.shortBody}` : plainBody(g.body);
  return { title: PLAIN_TERMS[g.key] || g.title, body };
}

// Link an approved phrase without putting HTML in the service data (the phrase itself is the
// link). Phones give the link a 44px box in its line (.svc-link, 51-services.css); the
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

// One italic accent word per headline (ui.mjs accent() throws when the word is missing, so a copy
// change cannot silently drop it). `word` null keeps the heading plain.
const acc = (text, word) => (word ? accent(text, word) : text);

// A <picture> for a proof.mjs photo (AVIF srcset + JPEG), width/height always set (CLS 0).
function picture(img, { className = null, sizes = null, eager = false } = {}) {
  if (!img || !img.src) return null;
  const avif = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  return html`<picture>${avif ? html`<source ${attrs({ type: 'image/avif', srcset: avif, sizes: avif.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className, src: img.src, alt: img.alt || '', width: img.width, height: img.height, loading: eager ? 'eager' : 'lazy', decoding: 'async',
  })}></picture>`;
}

const photo = (ctx, key) => (ctx.data.photos || []).find((p) => p.key === key) || null;

// A captioned photo in a rounded card: the caption in one shape through sections.mjs caption()
// (the first phrase in ink, then the rest). `data-photo` names the photo for its crop.
function captioned(img, { className, sizes, text = null, credit = null } = {}) {
  if (!img) return null;
  const cap = text || img.caption || null;
  const key = String(img.src).replace(/^.*\/([a-z-]+-\d+)\.[^/]*$/, '$1');
  return html`<figure ${attrs({ class: cx('svc-photo', className), 'data-photo': key })}>
  <div class="svc-photo__frame photo-card">${picture(img, { className: 'svc-photo__img', sizes })}</div>
  ${cap ? html`<figcaption class="svc-photo__caption">${caption(cap)}${credit ? html` <span class="svc-photo__credit">${credit}</span>` : null}</figcaption>` : null}
</figure>`;
}

// Replace one exact piece of a shared figure's markup (throws when it is missing, so a change in
// the shared figure cannot silently undo the page's version).
function inject(markup, needle, replacement) {
  const s = String(markup);
  if (!s.includes(needle)) throw new Error(`service-page.mjs: "${needle}" not found in a figure's markup`);
  return html`${raw(s.replace(needle, String(replacement)))}`;
}

// --- hero ----------------------------------------------------------------------------------------

// Every printed price has a stable target, #price-<pricing key> (each amount prints once per
// page, so links to an offer land where its amount is). Rows priced in the hero offer card are
// those below; the others are the cost block's offer cards.
const priceId = (key) => `price-${key}`;
const heroPriced = (service) => [service.pricingKeys[0], service.specThen].filter(Boolean);

// The offer card: Start with · Price · Timeline, read from the entry row (pricingKeys[0]);
// a service with specThen adds that recurring row under the timeline ("then $…/mo"; none today).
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

// The hero figure. The drawn figures (service-figs.mjs) sit on a cream card; SaaS shows the
// bricks card as the home page does; training shows the Domopalooza hall with the tier pills
// (the home page's room), both without the retired scene hosts.
function heroFigure(ctx, service) {
  if (service.figure === 'bricks') {
    // The drawing's empty top band is cropped so the six bricks read larger on the card (home).
    const fig = bricksFigure({ surface: 'night', scene: false, caption: service.fig.caption, className: 'sfig-bricks' });
    return { kind: 'bricks', markup: inject(inject(fig, 'viewBox="0 0 640 300"', 'viewBox="0 46 640 226"'), 'viewBox="0 0 340 460"', 'viewBox="0 12 340 450"') };
  }
  if (service.figure === 'seats') {
    const fig = seatsFigure(ctx, { scene: false, tiers: true, href: tierPriceHref(''), caption: service.fig.caption, className: 'sfig-seats' });
    const hall = photo(ctx, 'mainstage');
    const markup = hall
      ? inject(fig, '<div class="seats__art">', html`${decoPhoto(hall, { className: 'seats__photo', sizes: '(min-width: 64em) 600px, 100vw' })}\n      <div class="seats__art">`)
      : fig;
    return { kind: 'seats', markup };
  }
  if (service.figure === 'photo') {
    // Apps: a real photo in the home page's arch, its caption on the evergreen ground.
    const img = photo(ctx, service.fig.photo);
    if (!img) throw new Error(`service-page.mjs: ${service.slug} hero photo "${service.fig.photo}" is not in proof.mjs`);
    return { kind: 'photo', markup: html`<figure class="svc-arch">
  <div class="arch svc-arch__frame">${picture(img, { className: 'svc-arch__img', sizes: '(min-width: 64em) 440px, (min-width: 40em) 400px, 88vw', eager: true })}</div>
  <figcaption class="svc-arch__caption">${caption(service.fig.caption)}</figcaption>
</figure>` };
  }
  const markup = serviceFigure(ctx, service);
  return markup ? { kind: 'card', markup } : null;
}

function hero(ctx, service) {
  const figure = heroFigure(ctx, service);
  const a = service.accent || {};
  return html`<section ${attrs({ class: cx('section section--ground hero-under svc-hero', !figure && 'svc-hero--text'), 'aria-labelledby': 'svc-title' })}>
  <div class="container svc-hero__grid">
    <div class="svc-hero__text">
      <h1 class="h1 svc-hero__title" id="svc-title">${acc(service.headline, a.headline)}</h1>
      <p class="lede svc-hero__deck">${nobreak(service.subline)}</p>
      ${spec(ctx, service)}
      <div class="svc-hero__actions">
        ${button({ label: service.cta.label, href: service.cta.href, variant: 'primary', className: 'svc-hero__cta', attrs: { 'data-bottom-bar-yield': true } })}
        ${linkArrow({ label: 'See prices', href: '/pricing/', pill: true, className: 'svc-hero__prices' })}
      </div>
    </div>
    ${figure ? html`<div ${attrs({ class: cx('svc-hero__figure', `svc-hero__figure--${figure.kind}`, figure.kind === 'card' && 'on-light') })}>${figure.markup}</div>` : null}
  </div>
</section>`;
}

// Agentic only: the podium photo across the content width, as a wide rounded card.
function photoBandSection(ctx, service) {
  const band = service.band;
  if (!band) return null;
  const listed = (ctx.data.photos || []).find((p) => String(p.src).includes(`/${band.file}.`));
  if (!listed) return null;
  const img = { ...listed, alt: band.alt || listed.alt };
  return html`<section class="section section--paper svc-wide" aria-label="${band.caption.lead.replace(/[.,]$/, '')}">
  <div class="container" data-reveal>
    ${captioned(img, { className: 'svc-wide__fig', sizes: '(min-width: 1440px) 1240px, 100vw', text: `${band.caption.lead} ${band.caption.text}` })}
  </div>
</section>`;
}

// --- #who: three statements ----------------------------------------------------------------------

function who(service) {
  const a = service.accent || {};
  return html`<section class="section section--paper svc-who" id="who" aria-labelledby="who-title">
  <div class="container">
    <h2 class="h2 svc-who__title" id="who-title" data-reveal>${acc(service.who.title, a.who)}</h2>
    <ul class="svc-tri" role="list">
      ${service.forWho.map((line) => html`<li class="svc-tri__item" data-reveal>${typeof line === 'string' ? line : linkedText(line.text, line.link)}</li>`)}
    </ul>
  </div>
</section>`;
}

// --- #get: deliverables on a white card ----------------------------------------------------------

function get(ctx, service) {
  const a = service.accent || {};
  const shot = service.get.photo ? photo(ctx, service.get.photo) : null;
  return html`<section class="section section--cream svc-get" id="get" aria-labelledby="get-title">
  <div class="container svc-side">
    <div class="svc-side__head" data-reveal>
      <h2 class="h2 svc-side__title" id="get-title">${acc(service.get.title, a.get)}</h2>
      <p class="lede svc-side__lede">${service.get.intro}</p>
    </div>
    <div class="svc-side__body" data-reveal>
      <ul class="svc-rows" role="list">
        ${service.deliverables.map((d) => html`<li class="svc-rows__item">${d}</li>`)}
      </ul>
    </div>
    ${shot ? html`<div class="svc-side__aside" data-reveal>${captioned(shot, { className: 'svc-get__photo', sizes: '(min-width: 1024px) 340px, (min-width: 768px) 440px, 88vw' })}</div>` : null}
  </div>
</section>`;
}

// --- #how: numbered steps ------------------------------------------------------------------------

// The note beside the list is the page's duration line, or, where there is none (consulting),
// the entry offer and its timeline from pricing.mjs. FDE carries the durations on its ruler.
function how(ctx, service) {
  const a = service.accent || {};
  const entry = ctx.data.pricingForService(service.slug)[0];
  const r = service.ruler;
  const note = service.how.lede || (entry ? `The ${entry.offer} takes ${entry.timeline.toLowerCase()}.` : null);
  return html`<section class="section section--paper svc-how" id="how" aria-labelledby="how-title">
  <div class="container svc-how__grid">
    <div class="svc-how__head" data-reveal>
      <h2 class="h2 svc-how__title" id="how-title">${acc(service.how.title, a.how)}</h2>
      ${note ? html`<p class="lede svc-how__note">${nobreak(note)}</p>` : null}
    </div>
    <div class="svc-how__body" data-reveal>
      ${steps(service.steps.map((s) => ({ ...s, body: linkedText(s.body, s.link) })), { className: 'svc-how__steps' })}
    </div>
    ${r ? html`<div class="svc-how__ruler" data-reveal>${ruler(r.marks.map((m) => ({ value: m.value, label: m.label, span: m.minutes })), { label: 'How fast a build moves', caption: r.caption })}</div>` : null}
  </div>
</section>`;
}

// --- #inside (consulting): four answers as cards -------------------------------------------------

function inside(service) {
  const block = service.inside;
  if (!block) return null;
  const a = service.accent || {};
  return html`<section class="section section--cream svc-inside" id="inside" aria-labelledby="inside-title">
  <div class="container">
    <h2 class="h2 svc-inside__title" id="inside-title" data-reveal>${acc(block.title, a.inside)}</h2>
    <ul class="svc-plates" role="list">
      ${block.blocks.map((b) => html`<li class="svc-plates__row" data-reveal>
        <h3 class="svc-plates__name">${b.title}</h3>
        <div class="svc-plates__text"><p>${b.body}</p>${b.link ? html`<p class="svc-plates__link">${linkArrow(b.link)}</p>` : null}</div>
      </li>`)}
    </ul>
  </div>
</section>`;
}

// --- #proof: the evergreen band (SaaS: the night band) -------------------------------------------

// The band's figure: the photograph, the fix log, or the photo pair. Returns { main, aside }:
// `main` takes the right columns, `aside` sits under the text on the left.
function proofFigures(ctx, service) {
  const pb = service.proofBlock;
  if (pb.printout) {
    // consulting: the fix log (rows verbatim from proof.mjs) beside the keynote photo.
    const log = ctx.data.fixLog;
    const sheet = log && log.rows && log.rows.length
      ? printout(log.rows, { prompt: log.prompt, title: log.title, tally: log.tally, caption: log.caption, className: 'svc-proof__printout' })
      : null;
    return { main: sheet, aside: captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 820px, (min-width: 768px) 640px, 100vw' }) };
  }
  if (pb.pair) {
    // Training: the same two captioned session photographs as /training/.
    const pair = pb.pair.map((k) => photo(ctx, k)).filter(Boolean);
    return {
      main: pair.length ? photoBand(pair, {
        className: 'svc-proof__pair',
        sizes: '(min-width: 1024px) 320px, (min-width: 768px) 45vw, 100vw',
      }) : null,
      aside: null,
    };
  }
  if (pb.photo) return { main: captioned(photo(ctx, pb.photo), { className: 'svc-proof__photo', sizes: '(min-width: 1024px) 640px, 100vw' }), aside: null };
  return { main: null, aside: null };
}

function proof(ctx, service) {
  const pb = service.proofBlock;
  const a = service.accent || {};
  if (service.slug === 'saas-replacement') return saasNight(ctx, service);
  const items = pb.stories === false ? [] : ctx.data.proofForService(service.slug);
  const domo = items.some((w) => w.client === 'Domo') || /Domo/.test(pb.caption);
  // The note under the h2: the Domo attribution where Domo-era work is shown, else the one
  // case's own meta line ("Website build · Glendale, Arizona").
  const own = ctx.data.proofForService(service.slug)[0];
  const note = domo ? ctx.data.workNote : own && own.meta ? own.meta : null;
  // Stories run without photos (the band's figure carries the photograph) and without their
  // summaries or datelines (the caption already tells them; ruling C1). A page may give an item
  // its own headline. A case whose link is this very page shows without a link.
  const heads = pb.headlines || {};
  const stories = items.map((item) => workCard({ ...item, image: null, summary: null, meta: null, context: null, date: null, headline: heads[item.slug] || item.headline }, { level: 3, link: item.href !== service.url, className: 'svc-story' }));
  const { main, aside } = proofFigures(ctx, service);
  const kind = main ? 'figure' : stories.length ? 'stories' : 'text';
  return html`<section class="section section--ground svc-proof" id="proof" aria-labelledby="proof-title" data-band="${kind}">
  <div class="container svc-band">
    <div class="svc-band__text" data-reveal>
      <h2 class="h2 svc-band__title" id="proof-title">${acc(pb.title, a.proof)}</h2>
      ${note ? html`<p class="meta svc-band__note">${note}</p>` : null}
      <p class="svc-band__caption">${pb.caption}</p>
    </div>
    ${aside ? html`<div class="svc-band__aside" data-reveal>${aside}</div>` : null}
    ${main ? html`<div class="svc-band__figure" data-reveal>${main}</div>` : null}
    ${stories.length ? html`<div class="svc-band__stories" data-count="${stories.length}">${stories}</div>` : null}
  </div>
</section>`;
}

// SaaS (no case study): the night band with the playbook table and "Keep the subscription when".
function saasNight(ctx, service) {
  const pb = service.proofBlock;
  const a = service.accent || {};
  return html`<section class="section section--night svc-proof svc-night" id="proof" aria-labelledby="proof-title">
  <div class="container">
    <div class="svc-night__head" data-reveal>
      <h2 class="h2 svc-night__title" id="proof-title">${acc(pb.title, a.proof)}</h2>
      <p class="svc-night__caption">${pb.caption}</p>
    </div>
    <div class="svc-ledger" data-reveal>
      <table class="svc-ledger__table">
        <caption class="visually-hidden">Replacement playbooks: the sign to look for and what I'd build</caption>
        <thead class="visually-hidden"><tr><th scope="col">Category</th><th scope="col">The sign</th><th scope="col">What I'd build</th></tr></thead>
        <tbody>
          ${ctx.data.saasPlaybooks.map((p) => html`<tr><th scope="row">${p.category}</th><td class="svc-ledger__sign">${p.signs}</td><td class="svc-ledger__build">${p.build}</td></tr>`)}
        </tbody>
      </table>
    </div>
    <div class="svc-keep" data-reveal>
      <div class="svc-keep__head">
        <h3 class="svc-keep__title" id="keep-title">${pb.keepTitle}</h3>
        <p class="svc-keep__lede">${pb.keepLede}</p>
        ${pb.keepLink ? html`<p class="svc-keep__link">${linkArrow({ ...pb.keepLink, pill: true })}</p>` : null}
      </div>
      <ul class="svc-keep__list" role="list" aria-labelledby="keep-title">
        ${ctx.data.keepSaasWhen.map((line) => html`<li class="svc-keep__item">${line}</li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- #cost ---------------------------------------------------------------------------------------

function cost(ctx, service, terms) {
  const rows = ctx.data.pricingForService(service.slug);
  const pricedInHero = heroPriced(service);
  // Every offer card prints its price, the start card included (the menu leads with prices).
  // The hero offer card already holds the #price-<key> targets for the entry amount (and
  // a specThen row's), so those cards here carry no second id.
  const offers = rows.map((r) => (pricedInHero.includes(r.key) ? r : {
    ...r, offer: html`<span class="svc-cost__target" id="${priceId(r.key)}">${r.offer}</span>`,
  }));
  return html`<section class="section section--paper svc-cost" id="cost" aria-labelledby="cost-title">
  <div class="container svc-side svc-side--cost">
    <div class="svc-side__head" data-reveal>
      <h2 class="h2 svc-side__title" id="cost-title">What it <em>costs</em></h2>
      <p class="lede svc-side__lede">${linkedText(service.cost.line, service.cost.link)}</p>
    </div>
    <div class="svc-side__body svc-cost__offers" data-reveal>
      ${priceCards(offers)}
    </div>
    <div class="svc-side__foot" data-reveal>
      ${notes(terms.map(serviceTerm), { className: 'svc-cost__notes' })}
      <p class="svc-cost__action">${button({ label: service.cta.label, href: service.cta.href, variant: 'primary', attrs: { 'data-bottom-bar-yield': true } })}</p>
    </div>
  </div>
</section>`;
}

// --- #faq ----------------------------------------------------------------------------------------

function questions(service) {
  const items = service.faq.slice(0, 4).map((q) =>
    q.link ? { ...q, a: html`<p>${linkedText(q.a, q.link)}</p>` } : q);
  return html`<section class="section section--cream svc-faq" id="faq" aria-labelledby="faq-title">
  <div class="container svc-faq__grid">
    <h2 class="h2 svc-faq__title" id="faq-title" data-reveal>Common <em>questions</em></h2>
    <div class="svc-faq__body" data-reveal>${faq(items, { name: `faq-${service.slug}`, className: 'svc-faq__list' })}</div>
  </div>
</section>`;
}

// --- #related + #partners ------------------------------------------------------------------------

function related(ctx, service, slugs = []) {
  const list = slugs.filter((s) => s !== service.slug && ctx.data.serviceBySlug(s)).slice(0, 3);
  const bench = service.partner ? service.partner.slugs.map((s) => ctx.data.partnerBySlug(s)).filter(Boolean) : [];
  if (!list.length && !bench.length) return null;
  return html`<section class="section section--paper svc-related" id="related" aria-labelledby="related-title">
  <div class="container svc-side svc-side--related">
    <div class="svc-side__head" data-reveal>
      <h2 class="h2 svc-side__title" id="related-title">Related <em>services</em></h2>
    </div>
    <div class="svc-side__body" data-reveal>
      ${list.length ? serviceIndex(ctx, { variant: 'compact', slugs: list, level: 3, showPrices: false, className: 'svc-related__idx' }) : null}
      ${bench.length ? html`<div class="svc-partner" id="partners">
        <h3 class="svc-partner__title">${service.partner.title}</h3>
        <ul class="nameplates svc-partner__plates" role="list" data-count="${bench.length}">${bench.map((p) => html`<li class="nameplates__item">${partnerCard(p, { level: 4, cta: 'page', line: service.partner.pitch?.[p.slug] })}</li>`)}</ul>
      </div>` : null}
    </div>
  </div>
</section>`;
}

// --- letter --------------------------------------------------------------------------------------

function closing(service, terms) {
  const c = service.closing;
  const a = service.accent || {};
  // ctaBand() drops a mailto: secondary: the letter's "or write to quotes@willwest.dev" line
  // already is that action.
  return ctaBand({
    salutation: c.salutation,
    title: acc(c.title, a.closing),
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
  return html`${hero(ctx, service)}
${photoBandSection(ctx, service)}
${who(service)}
${get(ctx, service)}
${how(ctx, service)}
${proof(ctx, service)}
${inside(service)}
${cost(ctx, service, terms)}
${questions(service)}
${related(ctx, service, opts.related || [])}
${closing(service, terms)}`;
}
