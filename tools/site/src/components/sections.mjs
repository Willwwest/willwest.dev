// Shared page sections (WS3, Art Direction v2 "Field Notes"; ART-DIRECTION.md 8.4, 8.6, 8.8,
// 8.12-8.14, 8.22). Pure functions; every one returns SafeHtml except fromPrice(), which returns a
// plain string so it can go into text and attributes alike. Styles: tools/site/styles/55-sections.css.
// Nothing here writes a style="" attribute or a handler (CSP).
//
// Contract C3 (ART-DIRECTION.md 16.2). Names and arguments are kept from Week 2; their output is
// the v2 one. Extra option keys are optional and backwards compatible.
//
//   fromPrice(service, pricing)                  'From $2,000' | 'From $6,000/mo' | 'Quoted' | null
//   workCard(item, { level, link, variant, image, sizes, eager, extra, className })
//                                                a work.mjs item as a .story (8.22): mono meta, headline,
//                                                paragraph, text links. variant: 'lead' (3:2 photo above),
//                                                'readout' (figures set large), 'capture' (screen capture
//                                                beside the text), 'plain', or 'auto' (the default:
//                                                readout with figures, lead with an image, else plain).
//                                                image: a proof.mjs photo to show instead of item.image.
//                                                extra: SafeHtml placed before the links (the printout).
//                                                link: false drops the links (the page they point to).
//   partnerCard(partner, { level, cta, detail, className })
//                                                a .nameplate row (7.4 nameplates): category, name, the one
//                                                allowed line, then "About <name>" (cta: 'page') or the
//                                                partner's call (cta: 'book', the default)
//   ctaBand({ title, lede, primary, secondary, salutation, id, service, omit })
//                                                the closing letter (8.14), a whole <section>
//   proofBand(stats, { caption, rows, className }) ledger rows (8.12) in a <table class="ledger">;
//                                                rows: extra SafeHtml <tr>s after the figures (the ruler)
//   priceCards(rows, { level, className })       offer columns (8.8): "Start here", then "Next"
//   photoBand(items, { sizes, className })       .photo-pair (8.22): photos side by side with captions
//   relatedServices(services, { level, className })  the compact services index (.idx--compact)
//   serviceIndex(ctx, { variant: 'home'|'sheet'|'compact', slugs, level, className })
//                                                the services contents index (8.4)
//   printout(rows, { prompt, title, tally, caption, className })   the fix log as a printed table (8.13)
//   signoff(ctx, { line, lead, className })      headshot + "You talk to the person who writes the code." (8.6)
//   rateCard(ctx, { slugs, caption, className }) the entry offers as a rate card: service, starting offer,
//                                                time, price; build rows carry the Day-1 superscript (8.7, C9)
//   caption(text, { lead })                      figcaption content: the first phrase in ink (8.17)
//
// Blocks sit inside the caller's .container; ctaBand is a whole section with its own container.

import { html, raw, attrs, nobreak } from '../lib/html.mjs';
import { stat, cx, linkArrow, button } from './ui.mjs';
import {
  site,
  guarantees,
  guaranteesFor,
  BUILD_SERVICES,
  serviceBySlug,
  services as allServices,
  pricing as allPricing,
  headshot,
  fromPrice as entryPrice,
} from '../data/index.mjs';

// --- internals -------------------------------------------------------------------------------

function headingTag(level, where) {
  const n = Number(level);
  if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error(`${where}: heading level ${level} is not 1–6`);
  return raw(`h${n}`);
}

// A slug for ids: lowercase ASCII words joined by hyphens, starting with a letter.
function slugId(prefix, text) {
  const s = String(text || '')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 48)
    .replace(/-+$/, '');
  return `${prefix}-${s || 'x'}`;
}

// '$15,000–$30,000' breaks only after the en dash, never inside a number; a trailing '/mo' is
// set as a quieter mono unit (5.4).
function priceMarkup(label) {
  const text = String(label);
  const mo = /\/mo$/.test(text);
  const core = mo ? text.slice(0, -3) : text;
  return html`${core.split('–').map((p, i) => (i ? html`–<wbr>${p}` : p))}${mo ? html`<span class="price__unit">/mo</span>` : null}`;
}

/**
 * A <picture>: AVIF first (with an optional smaller AVIF in its srcset), then the JPEG fallback
 * (with an optional smaller JPEG, srcSmall), always with width/height so the browser reserves
 * the box (CLS 0). eager: the hero portrait (loading eager, fetchpriority high).
 */
function picture(img, { className = null, sizes = null, eager = false } = {}) {
  if (!img || !img.src) return null;
  const avifSet = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  const jpegSet = img.srcSmall && img.srcSmallWidth ? `${img.srcSmall} ${img.srcSmallWidth}w, ${img.src} ${img.width}w` : null;
  return html`<picture>${avifSet ? html`<source ${attrs({ type: 'image/avif', srcset: avifSet, sizes: avifSet.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className,
    src: img.src,
    srcset: jpegSet,
    sizes: jpegSet ? sizes : null,
    alt: img.alt || '',
    width: img.width,
    height: img.height,
    loading: eager ? null : 'lazy',
    fetchpriority: eager ? 'high' : null,
    decoding: eager ? null : 'async',
  })}></picture>`;
}

// Phone shots (proof.mjs sharp: false) never render wider than 0.6 x their source width (9.2).
// The cap is written as data-cap and matched by a fixed list of rules in 55-sections.css.
function softCap(img) {
  return img && img.sharp === false ? String(Math.round(img.width * 0.6)) : null;
}

// --- caption (8.17) --------------------------------------------------------------------------

/**
 * Figcaption content in one shape (COPY-V2 A2 rule 15, ART-DIRECTION.md 8.17): the first phrase
 * (place and date) in --ink-1 ending with a full stop, then the rest. The first phrase runs to the
 * first full stop that ends a sentence, or else to the first ' · ' ('Customer session · Tokyo'
 * becomes "Customer session." + "Tokyo."). lead: false sets a plain caption (a sentence about a
 * figure, not a place). Returns SafeHtml for inside a <figcaption>.
 */
export function caption(text, { lead = true } = {}) {
  const t = String(text || '').trim();
  if (!t) return null;
  if (!lead) return html`${t}`;
  const stop = (s) => (/[.?]$/.test(s) ? s : `${s}.`);
  const m = /^(.+?\.)\s+(?=[A-Z0-9])(.+)$/.exec(t);
  let first;
  let rest = '';
  if (m) {
    [, first, rest] = m;
  } else if (t.includes(' · ')) {
    const i = t.indexOf(' · ');
    first = stop(t.slice(0, i));
    rest = stop(t.slice(i + 3));
  } else {
    first = stop(t);
  }
  return html`<b>${first}</b>${rest ? html` ${rest}` : null}`;
}

// --- fromPrice -------------------------------------------------------------------------------

/**
 * The entry price for one service, read from its FIRST pricingKey only (never another service's
 * offer, never the lowest across keys): 'From $4,000', 'From $300/mo', or 'Quoted' for a
 * quote-only row. Null when the service has no priced row. The rule lives in data/index.mjs
 * fromPrice() (also ctx.data.fromPrice), so every page agrees.
 */
export function fromPrice(service, pricing) {
  return entryPrice(service, pricing);
}

// --- workCard: the story (8.22) --------------------------------------------------------------

function workCtaLabel(item) {
  const href = String(item.href || '');
  if (href.startsWith('/work/')) return 'Read the case study';
  if (href.startsWith('/services/')) return 'See the service';
  if (href.startsWith('/about/')) return 'Read my background';
  return 'See the work';
}

const STORY_VARIANTS = new Set(['auto', 'lead', 'readout', 'capture', 'plain']);

/**
 * A work.mjs item as a story (8.22): a mono meta line, a Newsreader headline (no full stop), a
 * Franklin paragraph and one or two text links. The headline is a plain heading; the links are
 * the story's actions (external ones draw arrow-out and never open a new tab).
 * workCard(item, { level = 3, link = true, variant = 'auto', image, sizes, eager, extra, className })
 */
export function workCard(item, { level = 3, link = true, variant = 'auto', image = null, sizes = '(min-width: 80em) 864px, 100vw', eager = false, extra = null, className = null } = {}) {
  if (!STORY_VARIANTS.has(variant)) throw new Error(`workCard(): unknown variant "${variant}"`);
  const h = headingTag(level, 'workCard()');
  const img = image || item.image || null;
  const figures = Array.isArray(item.figures) && item.figures.length ? item.figures : null;
  const kind = variant !== 'auto' ? variant : figures ? 'readout' : img ? (img.capture ? 'capture' : 'lead') : 'plain';
  const withMedia = (kind === 'lead' || kind === 'capture') && img;
  const links = !link
    ? []
    : item.links && item.links.length
      ? item.links
      : item.href
        ? [{ label: workCtaLabel(item), href: item.href, external: item.external }]
        : [];
  const metaLine = item.meta || [item.context, item.date && String(item.date).slice(0, 4)].filter(Boolean).join(' · ');
  return html`<article ${attrs({ class: cx('story', `story--${kind}`, className), 'data-work': item.slug || null })}>
  ${withMedia ? html`<figure ${attrs({ class: cx('story__media', kind === 'capture' && 'story__media--capture'), 'data-cap': softCap(img) })}>
    ${picture(img, { className: 'story__img', sizes, eager })}
    ${img.caption ? html`<figcaption class="caption story__caption">${caption(img.caption)}</figcaption>` : null}
  </figure>` : null}
  <div class="story__body">
    ${metaLine ? html`<p class="meta story__meta">${metaLine}</p>` : null}
    ${kind === 'readout' && figures ? html`<p class="story__figures">${figures.map((f, i) => html`${i ? html`<span class="visually-hidden">, </span>` : null}<span class="story__figure"><span class="story__value">${f.value}</span> <span class="story__unit">${f.unit}</span></span>`)}</p>` : null}
    <${h} ${attrs({ class: cx('story__title', item.titleIsWork && 'story__title--work') })}>${item.headline || item.title}</${h}>
    ${item.summary ? html`<p class="story__text">${item.summary}</p>` : null}
    ${extra}
    ${links.length ? html`<p class="story__links">${links.map((l) => linkArrow({ label: l.label, href: l.href, external: l.external ?? null }))}</p>` : null}
  </div>
</article>`;
}

// --- partnerCard: the nameplate (8.22) -------------------------------------------------------

/**
 * A partners.mjs entry as a nameplate row (7.4 `nameplates`): the category in mono, the name in
 * Newsreader, the one allowed line (partner.line, COPY-V2 C8) and one text link. Never a logo.
 * cta: 'page' links to /partners/<slug>/ ("About Blue Finch"); 'book' (default) is the partner's
 * call (partner.cta). detail: true adds the partner page's first sentence (partner.subline).
 * Wrap rows in <ul class="nameplates" role="list"><li>…</li></ul> for the ruled list.
 * partnerCard(partner, { level = 3, className, detail = false, cta: 'book' | 'page' })
 */
export function partnerCard(partner, { level = 3, className = null, detail = false, cta: ctaMode = 'book' } = {}) {
  const h = headingTag(level, 'partnerCard()');
  const about = { label: `About ${partner.name}`, href: `/partners/${partner.slug}/` };
  const cta = ctaMode === 'page' ? about : partner.cta || about;
  const line = partner.line || partner.headline || partner.subline;
  return html`<article ${attrs({ class: cx('nameplate', className), 'data-partner': partner.slug })}>
  ${partner.category ? html`<p class="meta nameplate__category">${partner.category}</p>` : null}
  <${h} class="nameplate__name">${partner.name}</${h}>
  <div class="nameplate__text">
    ${line ? html`<p class="nameplate__line">${line}</p>` : null}
    ${detail && partner.subline && partner.subline !== line ? html`<p class="nameplate__line">${partner.subline}</p>` : null}
    <p class="nameplate__link">${linkArrow({ label: cta.label, href: cta.href })}</p>
  </div>
</article>`;
}

// --- ctaBand: the closing letter (8.14) ------------------------------------------------------

// The deck's last word carries the red end mark, kept on one line with it.
function withEndMark(text) {
  const s = String(text).trim();
  const i = s.lastIndexOf(' ');
  const head = i > 0 ? s.slice(0, i + 1) : '';
  const tail = i > 0 ? s.slice(i + 1) : s;
  return html`${nobreak(head)}<span class="letter__last">${tail}<span class="letter__mark" aria-hidden="true"></span></span>`;
}

/**
 * The closing letter (8.14, opener E): a double rule, the italic salutation, the h2, a serif deck
 * that ends in the red end mark, the primary (it tells the phone bottom bar to step aside) with
 * "or write to quotes@willwest.dev" beside it, the signature (headshot, name, Phoenix, the reply
 * note and, once client/folio.js has run, "It's 9:41 am here."), and two promises with red
 * numerals: the first two guarantees that hold for `service` (a slug) or, without one, the first
 * two with their scope named ("… on every build"). `omit` drops guarantees by key.
 * ctaBand({ title, lede, primary: { label, href }, secondary: { label, href }, salutation, id,
 *           service, omit, eyebrow (ignored, Week 2) })
 */
export function ctaBand({ title, lede = null, primary, secondary = null, eyebrow = null, id = null, service = null, omit = [], salutation = null } = {}) {
  void eyebrow; // Week 2 argument: eyebrows are gone (V6)
  if (!title || !primary || !primary.href || !primary.label) throw new Error('ctaBand(): title and primary { label, href } are required');
  const hid = id || slugId('cta', title);
  const promises = (service ? guaranteesFor(service) : guarantees)
    .filter((g) => !omit.includes(g.key))
    .slice(0, 2)
    .map((g) => (!service && g.scope ? `${g.title} on ${g.scope.toLowerCase()}` : g.title));
  const shot = headshot;
  const email = site.email;
  return html`<section class="section letter" aria-labelledby="${hid}">
  <div class="container container--narrow letter__inner">
    ${salutation ? html`<p class="letter__salutation">${salutation}</p>` : null}
    <h2 class="h2 letter__title" id="${hid}">${title}</h2>
    ${lede ? html`<p class="lede letter__deck">${withEndMark(lede)}</p>` : null}
    <div class="letter__actions">
      ${button({ label: primary.label, href: primary.href, variant: 'primary', size: 'lg', className: 'letter__btn', attrs: { 'data-bottom-bar-yield': true } })}
      ${secondary && secondary.href ? linkArrow({ label: secondary.label, href: secondary.href, className: 'letter__secondary' }) : null}
      <p class="meta letter__write">or write to <a class="letter__email" href="mailto:${email}">${email}</a></p>
    </div>
    <div class="letter__signature">
      ${shot ? html`<img ${attrs({ class: 'letter__headshot', src: shot.src, alt: '', width: 56, height: 56, loading: 'lazy', decoding: 'async' })}>` : null}
      <p class="letter__sign"><span class="letter__name">${site.name}</span> <span class="meta letter__where">${site.location} · ${site.replyNote}<span class="letter__clock" data-phoenix-clock hidden> · It's <span data-phoenix-time></span> here.</span></span></p>
    </div>
    ${promises.length ? html`<ol class="notes notes--mono letter__promises" role="list">${promises.map((t, i) => html`<li class="notes__item"><span class="notes__no" aria-hidden="true">${i + 1}</span><p class="notes__text">${t}</p></li>`)}</ol>` : null}
  </div>
</section>`;
}

// --- proofBand: the ledger (8.12) ------------------------------------------------------------

/**
 * Sourced figures as rows of a <table class="ledger"> (8.12): figure · what it counts · source
 * (a quiet text link when the stat has an href). `rows` appends ready-made <tr>s (the home ruler).
 * proofBand(stats, { caption = 'The record', rows, className })
 */
export function proofBand(stats, { caption: cap = 'The record', rows = null, className = null } = {}) {
  return html`<table class="${cx('ledger', className)}">
  <caption class="visually-hidden">${cap}</caption>
  <thead class="visually-hidden"><tr><th scope="col">Figure</th><th scope="col">What it counts</th><th scope="col">Source</th></tr></thead>
  <tbody>
    ${(stats || []).map((s) => stat(s, { as: 'row' }))}
    ${rows}
  </tbody>
</table>`;
}

// --- priceCards: offer columns (8.8) ---------------------------------------------------------

/**
 * pricing.mjs rows as offer columns (8.8): a mono kicker ("Start here" in red on the entry offer,
 * "Next" on the rest), the offer name, the range (nowrap, breaking only after the dash), the
 * timeline in mono and an en-dash list of what is included. No box, no footer price. A row's
 * `status` is internal and never rendered.
 * priceCards(rows, { level = 3, className })
 */
export function priceCards(rows, { level = 3, className = null } = {}) {
  const h = headingTag(level, 'priceCards()');
  const list = rows || [];
  return html`<div ${attrs({ class: cx('offers', className), 'data-count': list.length })}>
  ${list.map((r, i) => html`<article ${attrs({ class: 'offer', 'data-pricing-key': r.key })}>
    <p ${attrs({ class: cx('meta offer__kicker', i === 0 && 'offer__kicker--start') })}>${i === 0 ? 'Start here' : 'Next'}</p>
    <${h} class="offer__name">${r.offer}</${h}>
    <p class="price price--lg offer__price">${priceMarkup(r.priceLabel)}</p>
    ${r.timeline ? html`<p class="meta offer__time"><span class="visually-hidden">Timeline: </span>${r.timeline}</p>` : null}
    ${r.includes && r.includes.length ? html`<ul class="offer__list" role="list" aria-label="What's included">${r.includes.map((x) => html`<li>${x}</li>`)}</ul>` : null}
  </article>`)}
</div>`;
}

// --- photoBand: the photo pair (8.22) --------------------------------------------------------

/**
 * Real photos with their real captions, side by side at 4:5 (8.22 .photo-pair); phones stack them
 * with the second at 78% width, right-aligned. items: proof.mjs `photos` entries (or the same
 * shape). Phone shots keep their sharpness cap (data-cap).
 * photoBand(items, { sizes, className })
 */
export function photoBand(items, { className = null, sizes = '(min-width: 64em) 416px, (min-width: 48em) 40vw, 100vw' } = {}) {
  const list = items || [];
  return html`<div ${attrs({ class: cx('photo-pair', className), 'data-count': list.length })}>
  ${list.map((p) => html`<figure ${attrs({ class: 'photo-pair__item', 'data-cap': softCap(p) })}>
    <div class="photo-pair__frame">${picture(p, { className: 'photo-pair__img', sizes })}</div>
    ${p.caption ? html`<figcaption class="caption photo-pair__caption">${caption(p.caption)}</figcaption>` : null}
  </figure>`)}
</div>`;
}

// --- relatedServices -------------------------------------------------------------------------

/**
 * Related services as the compact contents index (8.4 .idx--compact): name and entry price,
 * each row one link. `services` may hold services.mjs entries or slugs.
 * relatedServices(services, { level = 3, className })
 */
export function relatedServices(services, { level = 3, className = null } = {}) {
  const slugs = (services || []).map((s) => (typeof s === 'string' ? s : s && s.slug)).filter((s) => serviceBySlug(s));
  return serviceIndex(null, { variant: 'compact', slugs, level, className: cx('related-services', className) });
}

// --- serviceIndex (8.4) ----------------------------------------------------------------------

// 'From $4,000' -> ['from', '$4,000'] for the index's mono word + serif figure; 'Quoted' stays whole.
function splitFrom(label) {
  const m = /^From (.+)$/.exec(String(label || ''));
  return m ? ['from', m[1]] : [null, label];
}

// COPY-V2 C3 / D2 one-liners, used until services.mjs carries `line` (WS4, Phase 1). The data
// field wins as soon as it exists; these strings must match it word for word.
const LINES = {
  websites: 'A custom site live in two to three weeks, then hosted and edited on a monthly plan.',
  'forward-deployed-engineering': 'I build AI inside your systems, through your security review, and hand it to your team.',
  'agentic-workflows': "I map one team's repeat work and put the best target on an agent.",
  'saas-replacement': "Rebuild a per-seat tool as an app you own, or find out it's worth keeping.",
  'ai-training': 'Hands-on sessions on your own tools, for teams of up to 25, 75 or 200.',
  hackathons: 'Mixed teams build working prototypes on real data in one or two days.',
  consulting: 'Two weeks to find where AI pays back, ending in a written 90-day plan.',
};

const IDX_VARIANTS = new Set(['home', 'sheet', 'compact']);

/**
 * The services contents index (ART-DIRECTION.md 8.4; D2 for the hub's sheet variant): an <ol> of
 * ruled rows, each one link to the service page, numbered 01-07 by services.mjs `no`.
 * serviceIndex(ctx, { variant: 'home'|'sheet'|'compact', slugs, level, className })
 *   home     number, name, one line, "from" + entry price, entry timeline
 *   sheet    as home, plus three deliverables and the entry offer with its full range (hub, D2);
 *            each row carries id=<slug> for deep links
 *   compact  name + entry price only (related services)
 * slugs: which services, in that order (default: all seven). level: render each name as an
 * <hN> (default: a span; the hub passes 3). The line is services.mjs `line` (COPY-V2 C3/D2);
 * deliverables are `highlights` (D2), falling back to the first three `deliverables`.
 */
export function serviceIndex(ctx, { variant = 'home', slugs = null, level = null, className = null } = {}) {
  if (!IDX_VARIANTS.has(variant)) throw new Error(`serviceIndex(): unknown variant "${variant}" (home, sheet, compact)`);
  const data = (ctx && ctx.data) || {};
  const list = data.services || allServices;
  const table = data.pricing || allPricing;
  const chosen = slugs ? slugs.map((slug) => list.find((x) => x.slug === slug)).filter(Boolean) : list;
  const h = level ? headingTag(level, 'serviceIndex()') : raw('span');
  const rows = chosen.map((s) => {
    const entry = table.find((p) => p.key === s.pricingKeys[0]);
    const [word, figure] = splitFrom(entryPrice(s, table));
    const price = html`<span class="idx__price">${word ? html`<span class="idx__from">${word}</span> ` : null}<span class="price">${figure}</span></span>`;
    if (variant === 'compact') {
      return html`<li class="idx__item"><a ${attrs({ class: 'idx__row', href: s.url, 'data-node': s.slug })}><${h} class="idx__name">${s.name}</${h}>${price}</a></li>`;
    }
    const line = s.line || LINES[s.slug] || s.subline;
    const time = entry ? html`<span class="idx__time">${entry.timeline}</span>` : null;
    const sheet = variant === 'sheet';
    const items = sheet ? s.highlights || (s.deliverables || []).slice(0, 3) : [];
    return html`<li ${attrs({ class: 'idx__item', id: sheet ? s.slug : null })}><a ${attrs({ class: 'idx__row', href: s.url, 'data-node': s.slug })}>
  <span class="idx__no">${s.no}</span>
  <span class="idx__main"><${h} class="idx__name">${s.name}</${h}>${line ? html`<span class="idx__line">${line}</span>` : null}</span>
  ${sheet && items.length ? html`<ul class="idx__list" role="list">${items.map((x) => html`<li>${x}</li>`)}</ul>` : null}
  <span class="idx__offer">${sheet && entry ? html`<span class="idx__offer-name">${entry.offer}</span> <span class="price">${priceMarkup(entry.priceLabel)}</span>` : price}${time}</span>
</a></li>`;
  });
  return html`<ol class="${cx('idx', `idx--${variant}`, className)}" role="list">
  ${rows}
</ol>`;
}

// --- rateCard (8.7 rate card, COPY-V2 C9) ----------------------------------------------------

/**
 * Every service's entry offer as one rate card: service (row head, linking to its prices),
 * starting offer, time, price. Rows the Day-1 checkpoint covers (pricing.mjs BUILD_SERVICES) carry
 * a red superscript 1 that matches margin note 1. A row's `status` is never rendered.
 * rateCard(ctx, { slugs, caption, className })
 */
export function rateCard(ctx, { slugs = null, caption: cap = 'Starting offers, with time and price', className = null } = {}) {
  const data = (ctx && ctx.data) || {};
  const list = data.services || allServices;
  const table = data.pricing || allPricing;
  const builds = data.BUILD_SERVICES || BUILD_SERVICES;
  const chosen = slugs ? slugs.map((slug) => list.find((x) => x.slug === slug)).filter(Boolean) : list;
  const rows = chosen
    .map((s) => ({ s, r: table.find((p) => p.key === s.pricingKeys[0]) }))
    .filter((x) => x.r);
  return html`<div class="${cx('price-table', 'rate-card', className)}">
<table class="price-table__table">
  <caption class="visually-hidden">${cap}</caption>
  <thead><tr><th scope="col">Service</th><th scope="col">Starting offer</th><th scope="col">Time</th><th scope="col" class="price-table__num">Price</th></tr></thead>
  <tbody>
    ${rows.map(({ s, r }) => html`<tr ${attrs({ 'data-service': s.slug, 'data-pricing-key': r.key })}>
      <th scope="row" class="price-table__head"><a class="rate-card__link" href="${s.url}#cost">${s.short || s.name}</a></th>
      <td class="price-table__offer">${r.offer}${builds.includes(s.slug) ? html`<sup class="price-table__mark" aria-hidden="true">1</sup><span class="visually-hidden"> (Day-1 refundable checkpoint)</span>` : null}</td>
      <td class="price-table__time">${r.timeline}</td>
      <td class="price-table__price"><span class="price">${priceMarkup(r.priceLabel)}</span></td>
    </tr>`)}
  </tbody>
</table>
</div>`;
}

// --- printout (8.13) -------------------------------------------------------------------------

/**
 * The fix log rebuilt as a printed HTML table (8.13): a straight <figure class="printout">.
 * printout(rows, { prompt, title, tally, caption, className })
 * rows: [{ dataflow, id, fixes }] transcribed verbatim from evidence-532 (proof.mjs `printout`),
 * typos included. prompt: the on-stage prompt line, verbatim (COPY-V2 C5, F-21). title / tally:
 * the head row ("Fix log, as shown on stage" / "25 fixes · 5 ETLs · 0 errors"). caption: the
 * figcaption, a plain sentence.
 */
export function printout(rows, { prompt = null, title = null, tally = null, caption: cap = null, className = null } = {}) {
  return html`<figure class="${cx('printout', className)}">
  <div class="printout__sheet">
    ${title || tally ? html`<div class="printout__head">${title ? html`<p class="printout__title">${title}</p>` : null}${tally ? html`<p class="printout__tally">${tally}</p>` : null}</div>` : null}
    ${prompt ? html`<p class="printout__prompt"><span class="visually-hidden">Prompt typed on stage: </span>${prompt}</p>` : null}
    <table class="printout__table">
      <caption class="visually-hidden">${title || 'Fix log'}</caption>
      <thead><tr><th scope="col">Dataflow</th><th scope="col">ID</th><th scope="col">Fixes applied</th></tr></thead>
      <tbody>
        ${(rows || []).map((r) => html`<tr><th scope="row">${r.dataflow}</th><td class="printout__id">${r.id}</td><td>${r.fixes}</td></tr>`)}
      </tbody>
    </table>
  </div>
  ${cap ? html`<figcaption class="caption printout__caption">${caption(cap, { lead: false })}</figcaption>` : null}
</figure>`;
}

// --- signoff (8.6) ---------------------------------------------------------------------------

// COPY-V2 C1 (sign-off beside the headshot).
const SIGNOFF_LEAD = 'You talk to the person who writes the code.';
const SIGNOFF_LINE = 'A written, fixed quote within 24 hours, and a Day-1 refundable checkpoint on every build.';

/**
 * The hero sign-off (8.6): a 48px round headshot (alt="", the name is in the text) beside two
 * lines of Franklin 15px. Reused at the top of /about/ and /book/.
 * signoff(ctx, { line, lead, className })
 */
export function signoff(ctx, { line = SIGNOFF_LINE, lead = SIGNOFF_LEAD, className = null } = {}) {
  const shot = (ctx && ctx.data && ctx.data.headshot) || headshot;
  return html`<div class="${cx('signoff', className)}">
  ${shot ? html`<img ${attrs({ class: 'signoff__headshot', src: shot.src, alt: '', width: 48, height: 48, decoding: 'async' })}>` : null}
  <p class="signoff__text"><strong class="signoff__lead">${lead}</strong> <span class="signoff__line">${line}</span></p>
</div>`;
}

