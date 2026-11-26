// Shared page sections (owned by the home builder; used by home, services, work, partners,
// pricing and training pages). Pure functions; every one returns SafeHtml except fromPrice(),
// which returns a plain string so it can go into text and attributes alike. Styles:
// tools/site/styles/55-sections.css. Nothing here writes a style="" attribute or a handler.
//
//   import { fromPrice, workCard, partnerCard, ctaBand, proofBand, priceCards, photoBand,
//            relatedServices } from '../components/sections.mjs';
//
// Contract (signatures are fixed; extra option keys are optional and backwards compatible):
//   fromPrice(service, pricing)                 'From $2,000' | 'From $6,000/mo' | 'Quoted' | null
//   workCard(item, { level = 3, link })         a work.mjs item as a card (one tab stop; none with link: false)
//   partnerCard(partner, { level = 3, cta })    a partners.mjs entry: styled name, category, one line, CTA
//                                               (cta: 'page' links to /partners/<slug>/ instead of Book)
//   ctaBand({ title, lede, primary, secondary }) the closing CTA <section> (full width, own container);
//                                               pass `service` (a slug) to show its guarantees
//   proofBand(stats)                            proof.mjs stats as a big-number row (a block)
//   priceCards(rows, { level = 3 })             pricing.mjs rows as offer cards (status never shown)
//   photoBand(items)                            real photos with captions (a block)
//   relatedServices(services, { level = 3 })    2–3 compact service links (objects or slugs)
//
// Blocks (proofBand, priceCards, photoBand, relatedServices, the cards) sit inside the caller's
// .container; ctaBand is a whole section with its own container.

import { html, raw, attrs, nobreak } from '../lib/html.mjs';
import { stat, cx } from './ui.mjs';
import { guarantees, guaranteesFor, workCategoryLabels, serviceBySlug, fromPrice as entryPrice } from '../data/index.mjs';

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

// Breaks a price label only after its en dash ('$15,000–<wbr>$30,000'), never inside a number,
// and sets a trailing '/mo' as a quieter unit.
function priceMarkup(label) {
  const text = String(label);
  const mo = /\/mo$/.test(text);
  const core = mo ? text.slice(0, -3) : text;
  const parts = core.split('–');
  return html`<span class="price-tag__amount">${parts.map((p, i) => (i ? html`–<wbr>${p}` : p))}</span>${mo ? html`<span class="price-tag__unit">/mo</span>` : null}`;
}

const CHECK = raw('<svg class="tick" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
const EXTERNAL = raw('<svg class="work-card__ext" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 3.5H3.5v9h9V10M9 3h4v4M13 3 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>');

// A <picture>: AVIF (with an optional smaller AVIF in the srcset) and the JPEG fallback, always
// with width/height so the browser reserves the box (CLS 0).
function picture(img, { className, sizes = null, eager = false } = {}) {
  if (!img || !img.src) return null;
  const avifSet = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  const useSizes = avifSet && avifSet.includes(' ') ? sizes : null;
  return html`<picture>${avifSet ? html`<source ${attrs({ type: 'image/avif', srcset: avifSet, sizes: useSizes })}>` : null}<img ${attrs({
    class: className,
    src: img.src,
    alt: img.alt || '',
    width: img.width,
    height: img.height,
    loading: eager ? null : 'lazy',
    decoding: 'async',
  })}></picture>`;
}

// --- fromPrice -------------------------------------------------------------------------------

/**
 * The entry price for one service, read from its FIRST pricingKey only (never another service's
 * offer, never the lowest across keys): 'From $4,000', 'From $300/mo', or 'Quoted' for a
 * quote-only row. Null when the service has no priced row. `service` may be a services.mjs entry
 * or its slug; `pricing` is the pricing.mjs array (ctx.data.pricing). The rule lives in
 * data/index.mjs fromPrice() (also ctx.data.fromPrice), so every page agrees.
 */
export function fromPrice(service, pricing) {
  return entryPrice(service, pricing);
}

// --- workCard --------------------------------------------------------------------------------

const CATEGORY_COLOR = {
  websites: 'sky',
  agents: 'violet',
  apps: 'teal',
  training: 'lime',
  hackathons: 'amber',
  saas: 'coral',
};

// A readout card already sets its result large, so the summary drops any sentence that restates
// it ('… Those 67 people now run the work.' under '67 people now run the work').
function summaryWithout(summary, result) {
  if (!summary) return null;
  const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const r = result ? norm(result) : '';
  const kept = String(summary)
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !r || !norm(s).includes(r));
  return kept.join(' ') || null;
}

function workCtaLabel(item) {
  if (item.links && item.links.length && item.links[0].href === item.href) return item.links[0].label;
  const href = String(item.href || '');
  if (href.startsWith('/work/')) return 'Read the case study';
  if (href.startsWith('/services/')) return 'See the service';
  if (href.startsWith('/about/')) return 'Read the background';
  if (href.startsWith('/third-strand/')) return 'See the site';
  return item.external ? 'Open the source' : 'See the work';
}

/**
 * A work.mjs item as a card. The title is the one link and stretches over the card; the visible
 * "Watch on YouTube" style cue is aria-hidden and given to the link as its description
 * (aria-describedby, id `work-cue-<slug>`), so heading navigation reads the title alone.
 * Items without an image get a typographic readout of their context and result instead of a
 * photo (a leading figure, '67 people now run the work', is set large), and their body carries
 * the item's summary in place of the result line.
 * `link: false` (or an item without href) renders the card with no link and no cue: a card on
 * the very page its link points to (the Third Strand site on /services/websites/).
 * workCard(item, { level = 3, eager = false, sizes, className, link = true })
 */
export function workCard(item, { level = 3, eager = false, sizes = '(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw', className = null, link = true } = {}) {
  const h = headingTag(level, 'workCard()');
  const linked = Boolean(link && item.href);
  const cta = linked ? workCtaLabel(item) : null;
  const cueId = linked ? slugId('work-cue', item.slug || item.title) : null;
  const linkAttrs = {
    class: 'card__link work-card__link',
    href: item.href,
    target: item.external ? '_blank' : null,
    rel: item.external ? 'noopener' : null,
    'aria-describedby': cueId,
  };
  const cats = (item.categories || []).filter((c) => workCategoryLabels[c]);
  // The body comes first in the DOM so the heading is read first; CSS shows the media on top.
  // A readout card (no photo) sets its context and result in the media panel instead of the body.
  const readout = !item.image;
  const figure = readout ? /^([\d,.+]+%?)\s+(.+)$/.exec(String(item.result || '')) : null;
  return html`<article ${attrs({ class: cx('card work-card', readout && 'work-card--readout', !linked && 'work-card--static', className), 'data-work': item.slug || null, 'data-categories': cats.join(' ') || null })}>
  <div class="work-card__body">
    ${cats.length ? html`<ul class="work-card__chips" role="list">${cats.map((c) => html`<li><span ${attrs({ class: 'chip chip--sm', 'data-color': CATEGORY_COLOR[c] || 'teal' })}>${workCategoryLabels[c]}</span></li>`)}</ul>` : null}
    <${h} class="h3 card__title work-card__title">${linked ? html`<a ${attrs(linkAttrs)}>${item.title}</a>` : item.title}</${h}>
    ${!readout && item.result ? html`<p class="work-card__result">${item.result}</p>` : null}
    ${!readout && item.context ? html`<p class="card__meta work-card__context">${item.context}</p>` : null}
    ${readout && summaryWithout(item.summary, item.result) ? html`<p class="card__text work-card__summary">${summaryWithout(item.summary, item.result)}</p>` : null}
    ${linked ? html`<p class="work-card__cta" id="${cueId}" aria-hidden="true"><span>${cta}</span>${item.external ? html`${EXTERNAL}<span class="visually-hidden"> (opens in a new tab)</span>` : html`<span class="work-card__chev"></span>`}</p>` : null}
  </div>
  <div class="work-card__media">${readout
    ? html`<p class="work-card__readout">${item.context || item.client ? html`<span class="work-card__readout-k">${item.context || item.client}</span> ` : null}<span class="work-card__readout-v">${figure ? html`<span class="work-card__readout-num">${figure[1]}</span> ${figure[2]}` : item.result}</span></p>`
    : picture(item.image, { className: 'work-card__img', sizes, eager })}</div>
</article>`;
}

// --- partnerCard -----------------------------------------------------------------------------

/**
 * A partners.mjs entry. No logos exist, so the name is set as styled text. Only the data's own
 * sentences are shown (facts policy). The CTA is partner.cta.
 * A partner's headline and subline say the same thing (the subline is the exact REDESIGN.md §1
 * sentence, the headline its short form), so a card shows one: the headline, or the subline
 * when there is no headline. `detail: true` adds the subline under the headline, for a partner's
 * own page where the full sentence is the point.
 * partnerCard(partner, { level = 3, className, detail = false, cta: 'book' | 'page' })
 */
export function partnerCard(partner, { level = 3, className = null, detail = false, cta: ctaMode = 'book' } = {}) {
  const h = headingTag(level, 'partnerCard()');
  // cta: 'page' links to the partner's own page instead of booking (home and the hub, where
  // three more Book links would compete with the page's one primary action).
  const about = { label: `About ${partner.name}`, href: `/partners/${partner.slug}/` };
  const cta = ctaMode === 'page' ? about : partner.cta || about;
  const named = String(cta.label).includes(partner.name);
  const lead = partner.headline || partner.subline;
  return html`<article ${attrs({ class: cx('card partner-card', className), 'data-service': 'partners', 'data-partner': partner.slug })}>
  <div class="partner-card__head">
    ${partner.category ? html`<p class="partner-card__category">${partner.category}</p>` : null}
    <${h} class="partner-card__name">${partner.name}</${h}>
  </div>
  ${lead ? html`<p class="partner-card__headline">${lead}</p>` : null}
  ${detail && partner.subline && partner.subline !== lead ? html`<p class="card__text partner-card__text">${partner.subline}</p>` : null}
  <div class="card__foot partner-card__foot"><a class="link-arrow partner-card__cta" href="${cta.href}">${cta.label}${named ? null : html`<span class="visually-hidden"> (${partner.name})</span>`}</a></div>
</article>`;
}

// --- ctaBand ---------------------------------------------------------------------------------

/**
 * The closing call to action: a whole <section> with its own container. Amber primary (it also
 * tells the phone bottom bar to step aside while on screen), optional ghost secondary, and the
 * risk-reversal line from pricing.mjs `guarantees` beneath: the first two that hold for
 * `service` (a slug), or, without one, the first two with their scope named.
 * ctaBand({ title, lede, primary: { label, href }, secondary: { label, href }, eyebrow, id, service, omit })
 */
export function ctaBand({ title, lede = null, primary, secondary = null, eyebrow = null, id = null, service = null, omit = [] } = {}) {
  if (!title || !primary || !primary.href || !primary.label) throw new Error('ctaBand(): title and primary { label, href } are required');
  const hid = id || slugId('cta', title);
  // Site-wide bands (no service) name the scope of a scoped guarantee ("… on every build").
  // `omit` drops guarantees (by key) the band's own title already promises.
  const promises = (service ? guaranteesFor(service) : guarantees)
    .filter((g) => !omit.includes(g.key))
    .slice(0, 2)
    .map((g) => ({ title: !service && g.scope ? `${g.title} on ${g.scope.toLowerCase()}` : g.title }));
  return html`<section class="section cta-band" aria-labelledby="${hid}">
  <div class="container">
    <div class="cta-band__panel">
      <div class="cta-band__copy">
        ${eyebrow ? html`<p class="eyebrow eyebrow--live cta-band__eyebrow">${eyebrow}</p>` : null}
        <h2 class="h1 cta-band__title" id="${hid}">${title}</h2>
        ${lede ? html`<p class="lede cta-band__lede">${nobreak(lede)}</p>` : null}
      </div>
      <div class="cta-band__actions">
        <a class="btn btn--primary btn--lg cta-band__btn" href="${primary.href}" data-bottom-bar-yield>${primary.label}</a>
        ${secondary && secondary.href ? html`<a class="btn btn--ghost btn--lg cta-band__btn" href="${secondary.href}">${secondary.label}</a>` : null}
      </div>
      <ul class="cta-band__promises" role="list" aria-label="Our guarantees">
        ${promises.map((g) => html`<li class="cta-band__promise">${CHECK}<span>${g.title}</span></li>`)}
      </ul>
    </div>
  </div>
</section>`;
}

// --- proofBand -------------------------------------------------------------------------------

/** proof.mjs stats as a big-number row: 1 column at 360px, 2 on tablets, 4 from 1024px. */
export function proofBand(stats, { className = null } = {}) {
  return html`<ul class="${cx('proof-band', className)}" role="list">
  ${(stats || []).map((s) => html`<li class="proof-band__item">${stat(s)}</li>`)}
</ul>`;
}

// --- priceCards ------------------------------------------------------------------------------

/**
 * pricing.mjs rows as offer cards: offer, price, timeline, blurb and what's included. A row's
 * `status` is internal and never rendered.
 * priceCards(rows, { level = 3, className })
 */
export function priceCards(rows, { level = 3, className = null } = {}) {
  const h = headingTag(level, 'priceCards()');
  return html`<ul class="${cx('price-cards', className)}" role="list">
  ${(rows || []).map((r) => html`<li class="price-cards__item"><article ${attrs({ class: 'card price-card', 'data-service': r.service, 'data-pricing-key': r.key })}>
    <div class="price-card__head">
      <${h} class="h3 price-card__offer">${r.offer}</${h}>
      ${r.timeline ? html`<p class="price-card__timeline"><span class="visually-hidden">Timeline: </span>${r.timeline}</p>` : null}
    </div>
    <p class="price-tag price-card__price">${priceMarkup(r.priceLabel)}</p>
    ${r.blurb ? html`<p class="card__text price-card__blurb">${r.blurb}</p>` : null}
    ${r.includes && r.includes.length ? html`<ul class="price-card__includes" role="list" aria-label="What's included">${r.includes.map((x) => html`<li>${CHECK}<span>${x}</span></li>`)}</ul>` : null}
  </article></li>`)}
</ul>`;
}

// --- photoBand -------------------------------------------------------------------------------

// 'Customer session · Tokyo': a no-break space before the middot keeps it on the first line,
// so a narrow caption never starts its second line with '·'.
const keepDot = (text) => String(text).replace(/ · /g, '\u00a0· ');

/**
 * Real photos with their real captions. items: [{ src, srcAvif, alt, width, height, caption,
 * srcAvifSmall?, srcAvifSmallWidth? }] (proof.mjs `photos` entries fit as they are). Every frame
 * is cropped to the same 4:5 box (4:3 when every photo is landscape) so the row closes square;
 * 2 columns on phones, up to 4 wide.
 */
export function photoBand(items, { className = null, sizes = '(min-width: 1024px) 290px, 50vw' } = {}) {
  const list = items || [];
  // All landscape (a stage, a keynote): 4:3 frames instead of 4:5, so less is cropped away.
  const landscape = list.length > 0 && list.every((p) => p.width > p.height);
  return html`<ul ${attrs({ class: cx('photo-band', className), role: 'list', 'data-count': list.length, 'data-shape': landscape ? 'landscape' : null })}>
  ${list.map((p) => html`<li class="photo-band__item"><figure class="photo-band__figure">
    <div class="photo-band__frame">${picture(p, { className: 'photo-band__img', sizes })}</div>
    ${p.caption ? html`<figcaption class="photo-band__caption">${keepDot(p.caption)}</figcaption>` : null}
  </figure></li>`)}
</ul>`;
}

// --- relatedServices -------------------------------------------------------------------------

/**
 * 2–3 compact links to related services, each in its accent colour. `services` may hold
 * services.mjs entries or slugs. relatedServices(services, { level = 3, className })
 */
export function relatedServices(services, { level = 3, className = null } = {}) {
  const h = headingTag(level, 'relatedServices()');
  const list = (services || []).map((s) => (typeof s === 'string' ? serviceBySlug(s) : s)).filter(Boolean);
  return html`<ul class="${cx('related-services', className)}" role="list">
  ${list.map((s) => html`<li class="related-services__item"><article class="related-service" data-service="${s.slug}">
    <${h} class="related-service__title"><a class="related-service__link" href="${s.url}">${s.name}</a></${h}>
    <p class="related-service__text">${s.headline}</p>
  </article></li>`)}
</ul>`;
}
