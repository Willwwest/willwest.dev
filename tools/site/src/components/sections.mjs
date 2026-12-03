// Shared page sections (WS3, Art Direction v2 "Field Notes"; ART-DIRECTION.md 8.4, 8.6, 8.8,
// 8.12-8.14, 8.22). Pure functions; every one returns SafeHtml except fromPrice(), which returns a
// plain string so it can go into text and attributes alike. Styles: tools/site/styles/55-sections.css.
// Nothing here writes a style="" attribute or a handler (CSP).
//
// Contract C3 (ART-DIRECTION.md 16.2). Names and arguments are kept from Week 2; their output is
// the v2 one. Extra option keys are optional and backwards compatible.
//
//   fromPrice(service, pricing)                  'From $2,000' | 'From $6,000/mo' | 'Quoted' | null
//   workCard(item, { level, link, variant, image, sizes, eager, extra, quietLinks, className })
//                                                a work.mjs item as a .story (8.22): mono meta, headline,
//                                                paragraph, text links. variant: 'lead' (3:2 photo above),
//                                                'readout' (figures set large), 'capture' (screen capture
//                                                beside the text), 'plain', or 'auto' (the default:
//                                                readout with figures, lead with an image, else plain).
//                                                image: a proof.mjs photo to show instead of item.image.
//                                                extra: SafeHtml placed before the links (the printout).
//                                                link: false drops the links (the page they point to).
//                                                quietLinks selects the shared quiet underline.
//   partnerCard(partner, { level, cta, detail, className })
//                                                a .nameplate row (7.4 nameplates): category, name, the one
//                                                allowed line, then "About <name>" (cta: 'page') or the
//                                                partner's call (cta: 'book', the default)
//   ctaBand({ title, lede, primary, secondary, id, service, omit, photo })
//                                                the closing letter (8.14), a whole <section>
//   proofBand(stats, { caption, className })     ledger rows (8.12) in a <table class="ledger">
//   priceCards(rows, { level, className })       offer columns (8.8), labelled by their relationship
//   photoBand(items, { sizes, className, captionNotes })   .photo-pair (8.22) with per-photo captions
//   photoDetailNote(detail, photos)              empty notes for the uncropped session pair (R12)
//   relatedServices(services, { level, className })  the compact services index (.idx--compact)
//   serviceIndex(ctx, { variant: 'home'|'sheet'|'compact', slugs, level, className })
//                                                the services contents index (8.4)
//   printout(rows, { prompt, title, tally, caption, className })   the fix log as a printed table (8.13)
//   signoff(ctx, { line, lead, className })      headshot + "You talk to the person who writes the code." (8.6)
//   rateCard(ctx, { slugs, caption, className, id }) the entry offers as a rate card: service, starting offer,
//                                                time, price; build rows carry the Day-1 superscript (8.7, C9)
//   caption(text, { lead })                      figcaption content: the first phrase in ink (8.17)
//   decoPhoto(photo, { className, sizes, parallax })  a decorative photo (aria-hidden) in a shape wrapper
//
// Blocks sit inside the caller's .container; ctaBand is a whole section with its own container.

import { html, raw, attrs, nobreak } from '../lib/html.mjs';
import { stat, cx, linkArrow, button, icon } from './ui.mjs';
import {
  site,
  guarantees,
  guaranteesFor,
  BUILD_SERVICES,
  serviceBySlug,
  services as allServices,
  pricing as allPricing,
  headshot,
  portrait,
  photos as allPhotos,
  careerFieldPhoto,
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

// A price range is never broken (5.4, 8.7: .price is nowrap, and Chrome still breaks at a <wbr>
// inside nowrap, so there is none); a trailing '/mo', '/yr' or '/wk' is set as a quieter mono unit.
function priceMarkup(label) {
  const text = String(label);
  const m = /^(.*?)(\/(?:mo|yr|wk))$/.exec(text);
  return m ? html`${m[1]}<span class="price__unit">${m[2]}</span>` : html`${text}`;
}

/**
 * A <picture>: AVIF first (with an optional smaller AVIF in its srcset), then the JPEG fallback
 * (with an optional smaller JPEG, srcSmall), always with width/height so the browser reserves
 * the box (CLS 0). eager: the hero portrait (loading eager, fetchpriority high).
 */
export function picture(img, { className = null, sizes = null, eager = false } = {}) {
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

/**
 * A decorative photo (the clean design's photo shapes): the same <picture> as picture(), with an
 * empty alt, inside a wrapper marked data-deco and aria-hidden, so the page text and its reading
 * order are unchanged. Shapes are classes on the wrapper (styles/30-components.css):
 *   .photo-card  rounded 28px card      .arch  rounded-top arch      .photo-circle  circle inset
 * parallax: a number (e.g. -0.06) written as data-parallax; client/motion.js moves the wrapper by
 * that fraction of its distance from the viewport centre (off under reduced motion).
 * decoPhoto(photo, { className, sizes, parallax, eager })
 */
export function decoPhoto(img, { className = null, sizes = null, parallax = null, eager = false } = {}) {
  if (!img || !img.src) return null;
  return html`<div ${attrs({ class: className, 'data-deco': true, 'aria-hidden': 'true', 'data-parallax': parallax ?? null })}>${picture({ ...img, alt: '' }, { sizes, eager })}</div>`;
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
    const continuation = t.slice(i + 3);
    rest = stop(continuation.charAt(0).toUpperCase() + continuation.slice(1));
  } else {
    first = stop(t);
  }
  return html`<b>${first}</b>${rest ? html` ${rest}` : null}`;
}

// Keep each editorial dateline segment together when it fits, with the dot on
// its preceding segment. A long segment can still wrap at larger text sizes.
export function metaParts(parts) {
  const shown = parts.filter((part) => part != null && part !== '');
  return shown.map((part, i) => html`<span class="meta-part">${part}${i < shown.length - 1 ? html`&nbsp;·` : null}</span>${i < shown.length - 1 ? ' ' : ''}`);
}

// --- fromPrice -------------------------------------------------------------------------------

/**
 * The entry price for one service, read from its FIRST pricingKey only (never another service's
 * offer, never the lowest across keys): 'From $2,000', 'From $100/yr', or 'Quoted' for a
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
 * A work.mjs item as a story (8.22): a Newsreader headline (no full stop), a
 * Franklin paragraph and one or two text links. The headline is a plain heading; the links are
 * the story's actions (external ones draw arrow-out and never open a new tab).
 * workCard(item, { level = 3, link = true, variant = 'auto', image, sizes, eager, extra, quietLinks, className })
 */
export function workCard(item, { level = 3, link = true, variant = 'auto', image = null, sizes = '(min-width: 80em) 864px, 100vw', eager = false, extra = null, quietLinks = false, className = null } = {}) {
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
  // Ruling C1: no kicker line above the title. item.meta / context / date stay in the data
  // (the case studies and JSON-LD read them); the story says its context in the summary.
  return html`<article ${attrs({ class: cx('story', `story--${kind}`, className), 'data-work': item.slug || null })}>
  ${withMedia ? html`<figure ${attrs({ class: cx('story__media', kind === 'capture' && 'story__media--capture'), 'data-cap': softCap(img) })}>
    ${kind === 'capture'
      // A screen capture sits in a browser frame that tilts toward the pointer (client/motion.js).
      ? html`<div class="browser" data-tilt><span class="browser__bar" data-deco aria-hidden="true"><i></i><i></i><i></i></span>${picture(img, { className: 'story__img', sizes, eager })}</div>`
      : picture(img, { className: 'story__img', sizes, eager })}
    ${img.caption ? html`<figcaption class="caption story__caption">${caption(img.caption)}</figcaption>` : null}
  </figure>` : null}
  <div class="story__body">
    ${kind === 'readout' && figures ? html`<p class="story__figures">${figures.map((f, i) => html`${i ? html`<span class="visually-hidden">, </span>` : null}<span class="story__figure"><span class="story__value">${f.value}</span> <span class="story__unit">${f.unit}</span></span>`)}</p>` : null}
    <${h} ${attrs({ class: cx('story__title', item.titleIsWork && 'story__title--work') })}>${item.headline || item.title}</${h}>
    ${item.summary ? html`<p class="story__text">${item.summary}</p>` : null}
    ${extra}
    ${links.length ? html`<p class="story__links">${links.map((l) => linkArrow({ label: l.label, href: l.href, external: l.external ?? null, quiet: quietLinks }))}</p>` : null}
  </div>
</article>`;
}

// --- partnerCard: the nameplate (8.22) -------------------------------------------------------

/**
 * A partners.mjs entry as a nameplate card: the name in Newsreader (no category kicker, ruling
 * C1), one line (partner.line, or `line` to set a page's own cross-sell line) and one text link.
 * Never a logo. cta: 'page' links to /partners/<slug>/ ("About BlueFinch"); 'book' (default) is
 * the partner's call (partner.cta). detail: true adds the partner page's first sentence
 * (partner.subline). place: true adds the partner's location (partner.place) as a small note
 * under the line. Wrap rows in <ul class="nameplates" role="list"><li>…</li></ul>.
 * partnerCard(partner, { level = 3, className, detail = false, place = false, line, cta: 'book' | 'page' })
 */
export function partnerCard(partner, { level = 3, className = null, detail = false, place = false, line: lineOverride = null, cta: ctaMode = 'book' } = {}) {
  const h = headingTag(level, 'partnerCard()');
  const about = { label: `About ${partner.name}`, href: `/partners/${partner.slug}/` };
  const cta = ctaMode === 'page' ? about : partner.cta || about;
  const line = lineOverride || partner.line || partner.headline || partner.subline;
  return html`<article ${attrs({ class: cx('nameplate', className), 'data-partner': partner.slug })}>
  <${h} class="nameplate__name">${partner.name}</${h}>
  <div class="nameplate__text">
    ${line ? html`<p class="nameplate__line">${line}</p>` : null}
    ${detail && partner.subline && partner.subline !== line ? html`<p class="nameplate__line">${partner.subline}</p>` : null}
    ${place && partner.place ? html`<p class="nameplate__place">${partner.place}</p>` : null}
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

// The letter's photo (cleanup, Dec 2026): every page used to close on the Logisteed photo. Now
// each page gets a real photo of Will's work chosen from LETTER_PHOTOS by the page's service (or,
// through closingLetter(), its path), so neighbouring pages differ; Logisteed stays the default
// (the home page). Each key has its own crop in 55-sections.css (.letter__photo--<key>).
const photoByKey = (key) => allPhotos.find((p) => p.key === key) || null;
const LETTER_PHOTOS = {
  logisteed: careerFieldPhoto,
  workshop: photoByKey('workshop'),
  training: photoByKey('training'),
  transit: photoByKey('transit'),
  keynote: photoByKey('keynote'),
  'podium-wide': photoByKey('podium-wide'),
  portrait: portrait ? { ...portrait, key: 'portrait' } : null,
  // The enablement session at 1200px (the 720px one in proof.mjs is too small for the card).
  'domo-enablement': (() => {
    const p = photoByKey('domo-enablement');
    return p ? { ...p, src: '/assets/domo-stc-1200.7bad58ff.jpg', srcAvif: null, srcAvifSmall: null, srcSmall: p.src, srcSmallWidth: p.width, width: 1200, height: 800 } : null;
  })(),
};
const LETTER_PHOTO_BY_SERVICE = {
  websites: 'workshop',
  'agentic-workflows': 'transit',
  apps: 'keynote',
  'forward-deployed-engineering': 'logisteed',
  'saas-replacement': 'podium-wide',
  consulting: 'portrait',
  'ai-training': 'domo-enablement',
  hackathons: 'training',
};
// Partner pages only get photos with no other company's name in them (no Domo stage, no Logisteed
// wall), so no photo reads as a link between a partner and someone else.
const LETTER_PHOTO_BY_PATH = {
  '/services/': 'portrait',
  '/work/': 'transit',
  '/work/domo-ai-pipeline-audit/': 'domo-enablement',
  '/pricing/': 'keynote',
  '/about/': 'training',
  '/partners/': 'workshop',
  '/partners/blue-finch/': 'transit',
  '/partners/go-ai/': 'training',
  '/partners/clearsquare/': 'workshop',
};
// Any other page: a stable pick from these unbranded photos by its path (same page, same photo).
const ROTATION = ['workshop', 'training', 'transit'];
export function letterPhotoKey({ service = null, path = null } = {}) {
  if (service && LETTER_PHOTO_BY_SERVICE[service]) return LETTER_PHOTO_BY_SERVICE[service];
  if (!path || path === '/') return 'logisteed';
  if (LETTER_PHOTO_BY_PATH[path]) return LETTER_PHOTO_BY_PATH[path];
  let h = 0;
  for (const ch of path) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return ROTATION[h % ROTATION.length];
}
// A photo argument may be a key from LETTER_PHOTOS, a photo object, or null (no photo).
function letterPhoto(photo, service) {
  if (photo === null || photo === false) return null;
  if (typeof photo === 'string') return LETTER_PHOTOS[photo] ? { key: photo, img: LETTER_PHOTOS[photo] } : null;
  if (photo && photo.src) return { key: Object.keys(LETTER_PHOTOS).find((k) => LETTER_PHOTOS[k]?.src === photo.src) || photo.key || null, img: photo };
  const key = letterPhotoKey({ service });
  return LETTER_PHOTOS[key] ? { key, img: LETTER_PHOTOS[key] } : null;
}

/**
 * The closing letter (8.14, opener E): the h2, a serif deck, the primary (it tells the phone
 * bottom bar to step aside) with "or write to quotes@willwest.dev" beside it, the signature
 * (headshot, name, Phoenix, the reply note and, once client/folio.js has run, "It's 9:41 am
 * here."), and two promises: the first two guarantees that hold for `service` (a slug) or,
 * without one, the first two with their scope named ("… on every build"). `omit` drops
 * guarantees by key. A `mailto:` secondary is dropped: the "or write to" line already gives the
 * address. The photo comes from letterPhoto() (a key, a photo object, null for none, or by
 * `service`). `salutation` and `eyebrow` are accepted and ignored (ruling C1: the italic line
 * above the title repeated on every page and read as an eyebrow).
 * ctaBand({ title, lede, primary: { label, href }, secondary: { label, href }, id, service,
 *           omit, photo, salutation (ignored), eyebrow (ignored) })
 */
export function ctaBand({ title, lede = null, primary, secondary = null, eyebrow = null, id = null, service = null, omit = [], salutation = null, photo = undefined } = {}) {
  void eyebrow; // Week 2 argument: eyebrows are gone (V6)
  void salutation; // ruling C1: no line above the letter's title
  if (!title || !primary || !primary.href || !primary.label) throw new Error('ctaBand(): title and primary { label, href } are required');
  const hid = id || slugId('cta', title);
  const promises = (service ? guaranteesFor(service) : guarantees)
    .filter((g) => !omit.includes(g.key))
    .slice(0, 2)
    .map((g) => (!service && g.scope ? `${g.title} on ${g.scope.toLowerCase()}` : g.title));
  const shot = headshot;
  const email = site.email;
  const pic = letterPhoto(photo, service);
  const secondaryLink = secondary?.href && !/^mailto:/i.test(secondary.href)
    ? linkArrow({ label: secondary.label, href: secondary.href, className: 'letter__secondary' })
    : null;
  return html`<section class="section letter" aria-labelledby="${hid}">
  <div class="container letter__card">
  <div class="letter__inner">
    <h2 class="h2 letter__title" id="${hid}">${nobreak(title)}</h2>
    ${lede ? html`<p class="lede letter__deck">${withEndMark(lede)}</p>` : null}
    <div class="letter__actions">
      ${button({ label: primary.label, href: primary.href, variant: 'primary', size: 'lg', className: 'letter__btn', attrs: { 'data-bottom-bar-yield': true } })}${secondaryLink}
      <p class="meta letter__write">or write to <a class="letter__email" href="mailto:${email}">${email}</a></p>
    </div>
    <div class="letter__signature">
      ${shot ? html`<img ${attrs({ class: 'letter__headshot', src: shot.src, alt: '', width: 56, height: 56, loading: 'lazy', decoding: 'async' })}>` : null}
      <p class="letter__sign"><span class="letter__name">${site.name}</span> <span class="meta letter__where"><span class="meta-part">${site.location}&nbsp;·</span> ${site.replyNote}<span data-phoenix-clock hidden>&nbsp;· <span class="meta-part">It's <span data-phoenix-time></span> here.</span></span></span></p>
    </div>
    ${promises.length ? html`<ol class="notes notes--mono letter__promises" role="list">${promises.map((t, i) => html`<li class="notes__item"><span class="notes__no" aria-hidden="true">${i + 1}</span><p class="notes__text">${t}</p></li>`)}</ol>` : null}
  </div>
  ${pic ? decoPhoto(pic.img, { className: cx('letter__photo', pic.key && `letter__photo--${pic.key}`), sizes: '(min-width: 64em) 520px, 100vw' }) : null}
  </div>
</section>`;
}

// The closing letter's headline, with its italic accent words (the home page uses it too).
export const LETTER_TITLE = html`Tell me what you're trying to <em>build.</em>`;

// C10 closing letter for the Week 5 pages. A partner's own call can carry its
// topic through the letter. These pages place any terms next to the relevant offer.
export function closingLetter(ctx, primary = { label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref() }) {
  const opening = "Twenty minutes on what you want to build and what's in the way.";
  return ctaBand({
    title: LETTER_TITLE,
    photo: letterPhotoKey({ path: ctx.page?.path }),
    lede: ctx.page?.path === '/pricing/' ? opening : `${opening} If it fits, I'll put the scope in writing before either of us commits.`,
    primary,
    omit: guarantees.map((term) => term.key),
  });
}

// --- proofBand: the ledger (8.12) ------------------------------------------------------------

/**
 * Sourced figures as rows of a <table class="ledger"> (8.12): figure · what it counts · source
 * (a quiet text link when the stat has an href). Domo-era rows carry the Domo attribution as their
 * source (C15). proofBand(stats, { caption = 'The record', className })
 */
export function proofBand(stats, { caption: cap = 'The record', className = null } = {}) {
  return html`<table class="${cx('ledger', className)}">
  <caption class="visually-hidden">${cap}</caption>
  <thead class="visually-hidden"><tr><th scope="col">Figure</th><th scope="col">What it counts</th><th scope="col">Source</th></tr></thead>
  <tbody>
    ${(stats || []).map((s) => stat(s, { as: 'row' }))}
  </tbody>
</table>`;
}

// --- priceCards: offer cards (the step note follows the name: ruling C1, no kicker above it) ---------------------------------------------------------

// The heading can carry a fragment target around its text. Compare the capacity
// it actually names before omitting that single redundant inclusion.
export function offerInclusions(row) {
  const includes = row.includes || [];
  const capacity = row.service === 'ai-training' && /\bup to (\d+)\b/i.exec(row.offer);
  return capacity ? includes.filter((item) => item !== `Up to ${capacity[1]} people`) : includes;
}

/**
 * pricing.mjs rows as offer columns (8.8): a mono kicker for entry and follow-on offers,
 * the offer name, the unbroken range, the timeline in mono and an en-dash list of what is
 * included. A row's `status` is internal and never rendered.
 * priceCards(rows, { level = 3, className })
 */
export function priceCards(rows, { level = 3, className = null, showKickers = true, pricedInHero = [] } = {}) {
  const h = headingTag(level, 'priceCards()');
  const list = rows || [];
  const entry = list[0];
  function kicker(row) {
    // Each training tier already names its group size. None requires another tier.
    if (row.service === 'ai-training') return null;
    if (row.key === 'site-seo') return 'To get found';
    if (row.key === 'product-partner') return 'Ongoing after launch';
    if (row === entry) return 'Start here';
    return 'Next';
  }
  return html`<div ${attrs({ class: cx('offers', className), 'data-count': list.length })}>
  ${list.map((r) => {
    const label = showKickers ? kicker(r) : null;
    const includes = offerInclusions(r);
    return html`<article ${attrs({ class: 'offer', 'data-pricing-key': r.key })}>
    <${h} class="offer__name">${r.offer}</${h}>
    ${label ? html`<p class="${cx('offer__step', label === 'Start here' && 'offer__step--start')}">${label}</p>` : null}
    ${pricedInHero.includes(r.key) ? null : html`<p class="price price--lg offer__price">${priceMarkup(r.priceLabel)}</p>`}
    ${r.timeline ? html`<p class="meta offer__time"><span class="visually-hidden">Timeline: </span>${r.timeline}</p>` : null}
    ${includes.length ? html`<ul class="offer__list" role="list" aria-label="What's included">${includes.map((x) => html`<li>${x}</li>`)}</ul>` : null}
  </article>`;
  })}
</div>`;
}

// --- photoBand: the photo pair (8.22) --------------------------------------------------------

// Both training pages show the source photograph alone. Keep their caption-notes
// contract while omitting the label for the unpublished detail crop (R12).
export function photoDetailNote() {
  return {};
}

/**
 * Real photos with their real captions, side by side at 4:5 (8.22 .photo-pair); phones stack them
 * with the second at 78% width, right-aligned. Phone shots keep their sharpness cap (data-cap).
 * captionNotes: optional additional caption content keyed by photo, so a note stays with its source.
 */
export function photoBand(items, { className = null, sizes = '(min-width: 64em) 416px, (min-width: 48em) 40vw, 100vw', captionNotes = {} } = {}) {
  const list = items || [];
  return html`<div ${attrs({ class: cx('photo-pair', className), 'data-count': list.length })}>
  ${list.map((p) => html`<figure ${attrs({ class: 'photo-pair__item', 'data-cap': softCap(p) })}>
    <div class="photo-pair__frame">${picture(p, { className: 'photo-pair__img', sizes })}</div>
    ${p.caption ? html`<figcaption class="caption photo-pair__caption">${captionNotes[p.key] ? html`<span class="photo-pair__source">${caption(p.caption)}</span>${captionNotes[p.key]}` : caption(p.caption)}</figcaption>` : null}
  </figure>`)}
</div>`;
}

// --- relatedServices -------------------------------------------------------------------------

/**
 * Related services as the compact contents index (8.4 .idx--compact): name and entry price,
 * each row one link. `services` may hold services.mjs entries or slugs.
 * relatedServices(services, { level = 3, className })
 */
export function relatedServices(services, { level = 3, className = null, showPrices = true } = {}) {
  const slugs = (services || []).map((s) => (typeof s === 'string' ? s : s && s.slug)).filter((s) => serviceBySlug(s));
  return serviceIndex(null, { variant: 'compact', slugs, level, showPrices, className: cx('related-services', className) });
}

// --- serviceIndex (8.4) ----------------------------------------------------------------------

// 'From $2,000' -> ['from', '$2,000'] for the index's mono word + serif figure; 'Quoted' stays whole.
function splitFrom(label) {
  const m = /^From (.+)$/.exec(String(label || ''));
  return m ? ['from', m[1]] : [null, label];
}

const IDX_VARIANTS = new Set(['home', 'sheet', 'compact']);
// D2 shortens these two commercial offer names only on the hub sheet.
const SHEET_OFFERS = { 'saas-replacement-app': 'Replacement app', 'training-team': 'Team training' };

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
export function serviceIndex(ctx, { variant = 'home', slugs = null, level = null, className = null, showPrices = true } = {}) {
  if (!IDX_VARIANTS.has(variant)) throw new Error(`serviceIndex(): unknown variant "${variant}" (home, sheet, compact)`);
  const data = (ctx && ctx.data) || {};
  const list = data.services || allServices;
  const table = data.pricing || allPricing;
  const chosen = slugs ? slugs.map((slug) => list.find((x) => x.slug === slug)).filter(Boolean) : list;
  const h = level ? headingTag(level, 'serviceIndex()') : raw('span');
  const rows = chosen.map((s) => {
    const entry = table.find((p) => p.key === s.pricingKeys[0]);
    const [word, figure] = splitFrom(entryPrice(s, table));
    const price = html`<span class="idx__price">${word ? html`<span class="idx__from">${word}</span> ` : null}<span class="price">${priceMarkup(figure)}</span></span>`;
    if (variant === 'compact') {
      return html`<li class="idx__item"><a ${attrs({ class: 'idx__row', href: s.url, 'data-node': s.slug })}><${h} class="idx__name">${s.name}</${h}>${showPrices ? price : icon('arrow')}</a></li>`;
    }
    const line = s.line || s.subline;
    const time = entry ? html`<span class="idx__time">${entry.timeline}</span>` : null;
    const sheet = variant === 'sheet';
    const name = sheet && s.slug === 'websites' ? 'Website build and management' : s.name;
    const items = sheet ? s.highlights || (s.deliverables || []).slice(0, 3) : [];
    return html`<li ${attrs({ class: 'idx__item', id: sheet ? s.slug : null })}><a ${attrs({ class: 'idx__row', href: s.url, 'data-node': s.slug })}>
  <span class="idx__no">${s.no}</span>
  <span class="idx__main"><${h} class="idx__name">${name}</${h}>${line ? html`<span class="idx__line">${line}</span>` : null}</span>
  ${sheet && items.length ? html`<ul class="idx__list" role="list">${items.map((x) => html`<li>${x}</li>`)}</ul>` : null}
  <span class="idx__offer">${sheet && entry ? html`<span class="idx__offer-name">${SHEET_OFFERS[entry.key] || entry.offer}</span> <span class="price">${priceMarkup(entry.priceLabel)}</span>` : price}${time}</span>
</a></li>`;
  });
  return html`<ol class="${cx('idx', `idx--${variant}`, className)}" role="list">
  ${rows}
</ol>`;
}

// --- rateCard (8.7 rate card, COPY-V2 C9) ----------------------------------------------------

/**
 * Every service's entry offer as one rate card: service (row head, linking to the amount the row
 * prints: #price-<pricing key> on the service page, R9), starting offer, time, price. Rows the Day-1 checkpoint covers (pricing.mjs BUILD_SERVICES) carry
 * a red superscript 1 that matches margin note 1. A row's `status` is never rendered.
 * rateCard(ctx, { slugs, caption, className, id })
 */
export function rateCard(ctx, { slugs = null, caption: cap = 'Starting offers, with time and price', className = null, id = null } = {}) {
  const data = (ctx && ctx.data) || {};
  const list = data.services || allServices;
  const table = data.pricing || allPricing;
  const builds = data.BUILD_SERVICES || BUILD_SERVICES;
  const chosen = slugs ? slugs.map((slug) => list.find((x) => x.slug === slug)).filter(Boolean) : list;
  const rows = chosen
    .map((s) => ({ s, r: table.find((p) => p.key === s.pricingKeys[0]) }))
    .filter((x) => x.r);
  return html`<div ${attrs({ class: cx('price-table', 'rate-card', className), id })}>
<table class="price-table__table">
  <caption class="visually-hidden">${cap}</caption>
  <thead><tr><th scope="col">Service</th><th scope="col">Starting offer</th><th scope="col">Time</th><th scope="col" class="price-table__num">Price</th></tr></thead>
  <tbody>
    ${rows.map(({ s, r }) => html`<tr ${attrs({ 'data-service': s.slug, 'data-pricing-key': r.key })}>
      <th scope="row" class="price-table__head"><a ${attrs({ class: 'rate-card__link', href: `${s.url}#price-${r.key}`, 'data-node': s.slug })}><span class="rate-card__no">${s.no}</span> ${s.short || s.name}</a></th>
      <td class="price-table__offer">${r.offer}${builds.includes(s.slug) ? html`<sup class="price-table__mark" aria-hidden="true">1</sup><span class="visually-hidden"> (Day-1 refundable checkpoint)</span>` : null}</td>
      <td class="price-table__time">${r.timeline}</td>
      <td class="price-table__price"><span class="price">${priceMarkup(r.priceLabel)}</span></td>
    </tr>`)}
  </tbody>
</table>
</div>`;
}

// --- printout (8.13) -------------------------------------------------------------------------

// Group only the arrows and numeric ranges. Every character of the transcription,
// including the surrounding spaces and spelling, passes through html() unchanged.
function fixTokens(text) {
  return String(text ?? '').split(/(\S+->\S+|\(\d+-\d+,?)/g).map((part, i) =>
    i % 2 ? html`<span class="nowrap">${part}</span>` : part);
}

/**
 * The fix log rebuilt as a printed HTML table (8.13): a straight <figure class="printout">.
 * printout(rows, { prompt, title, tally, caption, className, qaIgnore })
 * qaIgnore: QA checks a deliberate crop opts out of (the home card shows the log as a cropped screen).
 * rows: [{ dataflow, id, fixes }] transcribed verbatim from evidence-532 (proof.mjs `printout`),
 * typos included. prompt: the on-stage prompt line, verbatim (COPY-V2 C5, F-21). title / tally:
 * the head row ("Fix log, as shown on stage" / "25 fixes · 5 pipelines · 0 errors"). caption: the
 * figcaption, a plain sentence.
 */
export function printout(rows, { prompt = null, title = null, tally = null, caption: cap = null, className = null, qaIgnore = null } = {}) {
  return html`<figure ${attrs({ class: cx('printout', className), 'data-qa-ignore': qaIgnore })}>
  <div class="printout__sheet">
    ${title || tally ? html`<div class="printout__head">${title ? html`<p class="printout__title">${title}</p>` : null}${tally ? html`<p class="printout__tally">${tally}</p>` : null}</div>` : null}
    ${prompt ? html`<p class="printout__prompt"><span class="visually-hidden">Prompt typed on stage: </span>${prompt}</p>` : null}
    <table class="printout__table">
      <caption class="visually-hidden">${title || 'Fix log'}</caption>
      <thead><tr><th scope="col">Dataflow</th><th scope="col">ID</th><th scope="col">Fixes applied</th></tr></thead>
      <tbody>
        ${(rows || []).map((r) => html`<tr><th scope="row">${r.dataflow}</th><td class="printout__id">${r.id}</td><td>${fixTokens(r.fixes)}</td></tr>`)}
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
  <p class="signoff__text"><strong class="signoff__lead">${lead}</strong>${line ? html` <span class="signoff__line">${line}</span>` : null}</p>
</div>`;
}

