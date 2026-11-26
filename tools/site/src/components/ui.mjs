// Design-system helpers. Pure functions that return SafeHtml (html`` from ../lib/html.mjs), so
// every value passed in is escaped unless it is already SafeHtml. Styles: tools/site/styles/30-*.
// Nothing here writes a style="" attribute or an inline handler (the CSP blocks both).
//
// Contract C2 (ART-DIRECTION.md 16.2), published in Phase 0. Signatures are fixed; the look comes
// from WS1's CSS:
//   button({ label, href, variant: 'primary'|'outline'|'night', size: 'sm'|'md'|'lg', block,
//            icon: 'arrow'|'arrow-out'|null, type, className, attrs })
//   linkArrow({ label, href, external, quiet, className, attrs })
//   sectionHead({ type: 'running'|'titled'|'credits', label, note, title, lede, level, id, className })
//   meta(text, { as: 'p'|'span', className })
//   icon(name, { className })       name: arrow, arrow-out, plus, minus, menu, close, chevron (section 10)
//   stat({ value, unit, label, source, href, service }, { as: 'p'|'row' })
//   faq(items, opts)  priceTable(rows, { caption, markBuilds, columns, labels, serviceNames })
//   logoStrip(logos, { industries, label, note })
//   tabs(), chip(), field(), selectField(), textareaField(), rangeField(), radioCards(): unchanged
//   signatures (output restyled per 8.18 to 8.21).
// Added in Phase 1 (WS1), for every workstream:
//   steps(items, { start, className })                     8.15 instruction sheet
//   ruler(marks, { label, caption, scale, className })     8.16 log-scale ruler
//   notes(items, { variant: 'mono', className })           numbered margin notes (the guarantees)
//   priceText(label, { lg, className })                    a price with its /mo unit in mono
//   chips(chipList, { label, className })                  8.20 filter row with " / " separators
//   liveNode({ className })                                section 10 live node mark
// Deprecated, removed at the integration gate: serviceCard(), sectionHeader(), button variants
// 'default' (= 'outline') and 'ghost' (use linkArrow), icon name 'external' (= 'arrow-out'),
// logoStrip({ marquee }).
//
// Ids passed to tabs() and the field helpers must be unique on the page (build.mjs fails on
// duplicates) and must start with a letter: [A-Za-z][A-Za-z0-9_-]*.

import { html, raw, attrs, SafeHtml } from '../lib/html.mjs';
import { BUILD_SERVICES } from '../data/pricing.mjs';

// --- small internals -------------------------------------------------------------------------

/** Join class names, skipping falsy parts. */
export function cx(...parts) {
  return parts.flat(Infinity).filter(Boolean).join(' ');
}

const ID_RE = /^[A-Za-z][\w-]*$/;
function checkId(id, where) {
  if (!ID_RE.test(String(id ?? ''))) {
    throw new Error(`${where}: id "${id}" must match [A-Za-z][A-Za-z0-9_-]*`);
  }
  return String(id);
}

function headingTag(level, where) {
  const n = Number(level);
  if (!Number.isInteger(n) || n < 1 || n > 6) throw new Error(`${where}: heading level ${level} is not 1–6`);
  return raw(`h${n}`);
}

// Merge caller attributes with ours. Ours win where we set a value; the caller fills the rest,
// and a caller `class` is appended rather than replacing ours.
function mergeAttrs(ours, extra = {}) {
  const { class: extraClass, ...merged } = extra;
  for (const [k, v] of Object.entries(ours)) {
    if (k === 'class') continue;
    if ((v !== null && v !== undefined && v !== false) || !(k in merged)) merged[k] = v;
  }
  return attrs({ ...merged, class: cx(ours.class, extraClass) || null });
}

// Text, an array of paragraphs, or ready-made SafeHtml.
function richText(value) {
  if (value instanceof SafeHtml) return value;
  if (Array.isArray(value)) return value.map((p) => (p instanceof SafeHtml ? p : html`<p>${p}</p>`));
  return html`<p>${value}</p>`;
}

// --- icons -----------------------------------------------------------------------------------
// ART-DIRECTION.md section 10: seven 12x12 line glyphs, drawn because the font subsets have no
// arrows or chevrons (never type U+2192, U+2197 or U+25BE). stroke currentColor, 1.5, square caps.
// The width/height attributes are the fallback size; CSS sets `.icon { width: .75em; height: .75em }`.

const ICON_PATHS = {
  arrow: 'M1.5 6h8.5M6.5 2.5 10 6 6.5 9.5',
  'arrow-out': 'M2.5 9.5 9.5 2.5M4 2.5h5.5V8',
  plus: 'M6 1.5v9M1.5 6h9',
  minus: 'M1.5 6h9',
  close: 'M2.5 2.5l7 7M9.5 2.5l-7 7',
  chevron: 'M2.5 4.5 6 8l3.5-3.5',
};
export const ICON_NAMES = ['arrow', 'arrow-out', 'plus', 'minus', 'menu', 'close', 'chevron'];

/** An inline SVG icon by name (section 10). Decorative: aria-hidden. 'external' is a deprecated alias of 'arrow-out'. */
export function icon(name, { className = null } = {}) {
  const key = name === 'external' ? 'arrow-out' : name;
  if (key === 'menu') {
    // the nav toggle: two 1.5px hairlines, 28 wide and 7 apart
    return html`<svg ${attrs({ class: cx('icon icon--menu', className), viewBox: '0 0 28 7', width: 28, height: 7, 'aria-hidden': 'true', focusable: 'false' })}><path d="M0 .75h28M0 6.25h28" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;
  }
  if (!ICON_PATHS[key]) throw new Error(`icon(): unknown icon "${name}" (known: ${ICON_NAMES.join(', ')})`);
  return html`<svg ${attrs({ class: cx('icon', `icon--${key}`, className), viewBox: '0 0 12 12', width: 12, height: 12, 'aria-hidden': 'true', focusable: 'false' })}><path d="${ICON_PATHS[key]}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>`;
}

/**
 * The live node (section 10): a filled --signal disc inside a dashed --signal ring. It is the
 * favicon and the scope's hot node; nothing else uses it. Colours come from CSS (.live-node__*).
 */
export function liveNode({ className = null } = {}) {
  return html`<svg ${attrs({ class: cx('live-node', className), viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true', focusable: 'false' })}><circle class="live-node__ring" cx="12" cy="12" r="10"/><circle class="live-node__disc" cx="12" cy="12" r="4.5"/></svg>`;
}

// --- actions ---------------------------------------------------------------------------------

// variant -> classes. 'outline' is the bare .btn (8.2: the outline secondary); 'night' is the
// primary on the night band. 'default' and 'ghost' are the Week 2 names, kept until the gate.
const BTN_VARIANTS = {
  primary: ['btn--primary'],
  outline: [],
  night: ['btn--primary', 'btn--night'],
  default: [],
  ghost: ['btn--ghost'],
};
const BTN_SIZES = new Set(['sm', 'md', 'lg']);

/**
 * A button, or a link styled as one when `href` is given (ART-DIRECTION.md 8.2).
 * button({ label, href, variant: 'primary'|'outline'|'night', size: 'sm'|'md'|'lg', block,
 *          icon: 'arrow'|'arrow-out'|null, type, className, attrs })
 * One primary per block; a block's secondary action is a linkArrow(), never a second button.
 * Primary and night buttons carry the arrow unless `icon: null` is passed. In-page primaries
 * pass attrs: { 'data-bottom-bar-yield': true } (the phone bar steps aside while they show).
 * sm 44px (masthead), md 52px, lg 60px (letter); block = full width (bottom bar, phone hero).
 */
export function button({
  label,
  href = null,
  variant = 'outline',
  size = 'md',
  icon: iconName,
  block = false,
  type = 'button',
  className = null,
  attrs: extra = {},
} = {}) {
  if (label === undefined || label === null || label === '') throw new Error('button(): label is required');
  if (!BTN_VARIANTS[variant]) throw new Error(`button(): unknown variant "${variant}" (primary, outline, night)`);
  if (!BTN_SIZES.has(size)) throw new Error(`button(): unknown size "${size}"`);
  const glyph = iconName === undefined ? (variant === 'primary' || variant === 'night' ? 'arrow' : null) : iconName;
  const cls = cx(
    'btn',
    BTN_VARIANTS[variant],
    size !== 'md' && `btn--${size}`,
    block && 'btn--block',
    className,
  );
  const inner = html`<span class="btn__label">${label}</span>${glyph ? icon(glyph) : null}`;
  return href
    ? html`<a ${mergeAttrs({ class: cls, href }, extra)}>${inner}</a>`
    : html`<button ${mergeAttrs({ class: cls, type }, extra)}>${inner}</button>`;
}

/**
 * The text link (8.2): Franklin 500 with a red underline and a drawn arrow.
 * linkArrow({ label, href, external, quiet, className, attrs })
 * `external` (default: an http(s) URL off willwest.dev) draws arrow-out and adds rel="noopener";
 * it never opens a new tab. `quiet` keeps the underline in --line until hover.
 */
export function linkArrow({ label, href, external = null, quiet = false, className = null, attrs: extra = {} }) {
  if (!label || !href) throw new Error('linkArrow(): label and href are required');
  const ext = external ?? (/^https?:\/\//i.test(String(href)) && !/^https:\/\/willwest\.dev(\/|$)/i.test(String(href)));
  return html`<a ${mergeAttrs({ class: cx('link-arrow', quiet && 'link-arrow--quiet', className), href, rel: ext ? 'noopener' : null }, extra)}><span class="link-arrow__label">${label}</span>${icon(ext ? 'arrow-out' : 'arrow')}</a>`;
}

// --- openers and meta --------------------------------------------------------------------------

const SHEAD_TYPES = new Set(['running', 'titled', 'credits']);

/**
 * Section opener (ART-DIRECTION.md 7.3, 8.3). Types C (poster), D (band) and E (letter) are page
 * compositions, not this helper.
 *   running  A: rule, mono label left + optional mono note right, then the h2 (a sentence) and lede.
 *            sectionHead({ type: 'running', label: 'Services', note: 'Prices fixed…', title, lede })
 *   titled   B: rule, the h2 (a label) with the mono note on its first baseline, then the lede.
 *            sectionHead({ type: 'titled', title: 'Recent work', note: 'Built at Domo…' })
 *   credits  F: rule, italic serif label as the heading, mono note right.
 *            sectionHead({ type: 'credits', label: "Who I've built for", note: logosNote })
 * level sets the heading element (default h2); id goes on the heading (aria-labelledby target).
 * Labels are never numbered and never repeat the heading (7.3).
 */
export function sectionHead({ type = 'running', label = null, note = null, title = null, lede = null, level = 2, id = null, className = null } = {}) {
  if (!SHEAD_TYPES.has(type)) throw new Error(`sectionHead(): unknown type "${type}" (running, titled, credits)`);
  const h = headingTag(level, 'sectionHead()');
  const hid = id ? checkId(id, 'sectionHead()') : null;
  const noteEl = note ? html`<p class="meta shead__note">${note}</p>` : null;
  const ledeEl = lede ? html`<p class="lede shead__lede">${lede}</p>` : null;
  const cls = cx('shead', `shead--${type}`, className);
  if (type === 'running') {
    if (!label || !title) throw new Error('sectionHead(): a running head needs label and title');
    return html`<div class="${cls}">
  <div class="shead__bar"><p class="meta shead__label">${label}</p>${noteEl}</div>
  <${h} ${attrs({ class: 'h2 shead__title', id: hid })}>${title}</${h}>
  ${ledeEl}
</div>`;
  }
  if (type === 'titled') {
    if (!title) throw new Error('sectionHead(): a titled head needs title');
    return html`<div class="${cls}">
  <div class="shead__bar"><${h} ${attrs({ class: 'h2 shead__title', id: hid })}>${title}</${h}>${noteEl}</div>
  ${ledeEl}
</div>`;
  }
  const text = title || label;
  if (!text) throw new Error('sectionHead(): a credits head needs label');
  return html`<div class="${cls}">
  <div class="shead__bar"><${h} ${attrs({ class: 'shead__label', id: hid })}>${text}</${h}>${noteEl}</div>
</div>`;
}

/** Mono meta text (8.1 .meta): Plex Mono 13, --ink-3, sentence case. meta(text, { as: 'p'|'span', className }) */
export function meta(text, { as = 'p', className = null } = {}) {
  if (as !== 'p' && as !== 'span') throw new Error(`meta(): as must be 'p' or 'span'`);
  const tag = raw(as);
  return html`<${tag} class="${cx('meta', className)}">${text}</${tag}>`;
}

/**
 * Numbered margin notes: the guarantees beside a price (13.1 row 9, 13.2, 13.3, 13.9, 13.12).
 * notes(items, { variant, className })
 *   items: [{ title, body, scope }] (e.g. guaranteesFor(slug)) or plain strings.
 *   default: red mono numeral, Franklin 600 title, one-sentence body, optional mono scope label.
 *   variant 'mono': the closing letter's promise lines, "1 Day-1 refundable checkpoint on every
 *   build" in mono 12 with red numerals (8.14); pass strings.
 * Numerals are ink on an inset band (no red text on --bg-1, 4.3).
 */
export function notes(items, { variant = null, className = null } = {}) {
  if (variant !== null && variant !== 'mono') throw new Error(`notes(): unknown variant "${variant}"`);
  const list = (items || []).filter(Boolean);
  return html`<ol class="${cx('notes', variant && `notes--${variant}`, className)}" role="list">
  ${list.map((it, i) => {
    const isText = typeof it === 'string' || it instanceof SafeHtml;
    const text = isText
      ? it
      : variant === 'mono'
        ? it.title
        : html`<strong class="notes__title">${it.title}</strong>${it.body ? html` ${it.body}` : null}${it.scope ? html`<span class="notes__scope">${it.scope}</span>` : null}`;
    return html`<li class="notes__item"><span class="notes__no">${i + 1}</span><p class="notes__text">${text}</p></li>`;
  })}
</ol>`;
}

/**
 * Steps as an instruction sheet (8.15), never circles on a line (V22).
 * steps(items, { start = 1, className })   items: [{ title, body }]
 * Each item: a Newsreader numeral in a 64px column, a run-in bold title (one plain verb from
 * COPY-V2; a full stop is added when the data has none), then the body on the same line.
 */
export function steps(items, { start = 1, className = null } = {}) {
  return html`<ol class="${cx('steps', className)}" role="list">
  ${(items || []).map((s, i) => {
    const title = String(s.title ?? '').trim();
    const t = !title || /[.:?]$/.test(title) ? title : `${title}.`;
    return html`<li class="steps__item"><span class="steps__no">${start + i}</span><p class="steps__text">${t ? html`<strong class="steps__title">${t}</strong> ` : null}${s.body}</p></li>`;
  })}
</ol>`;
}

// --- ruler (8.16) ------------------------------------------------------------------------------
// A log scale from one minute to eight weeks, in 40 columns (the 2.5% minor ticks). Marks snap to
// the nearest tick so the bar, its tick and its label line up exactly; the error is at most 1.25%
// of the scale, invisible at this size and honest for a drawing captioned "a log scale".

export const RULER_COLS = 40;
export const RULER_SCALE = [1, 8 * 7 * 24 * 60]; // minutes: 1 min to 8 weeks
const MINUTES = { min: 1, minute: 1, minutes: 1, h: 60, hr: 60, hrs: 60, hour: 60, hours: 60, day: 1440, days: 1440, wk: 10080, wks: 10080, week: 10080, weeks: 10080 };

/** Minutes [lo, hi] read from a ruler value: '5–10 min', '1–4 wks', 'An afternoon' (3–5 hours). */
export function rulerSpan(value) {
  const s = String(value ?? '');
  if (/afternoon/i.test(s)) return [180, 300];
  if (/\bmorning\b/i.test(s)) return [120, 240];
  const m = /(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(minutes?|min|hours?|hrs?|h|days?|weeks?|wks?)\b/i.exec(s);
  if (!m) throw new Error(`ruler(): cannot read a duration from "${s}"; pass span: [loMinutes, hiMinutes]`);
  const unit = MINUTES[m[3].toLowerCase()];
  return [Number(m[1]) * unit, Number(m[2] ?? m[1]) * unit];
}

/**
 * The ruler (8.16): a 1px ink baseline with minor ticks every 2.5%, each mark a 3px bar at its
 * log-scaled range, its value (Newsreader 24) and label (mono 12) hanging from the bar's start.
 * Vertical below 48em with the rule on the left. Reused on home (record) and the FDE page.
 * ruler(marks, { label, caption, scale, className })
 *   marks: [{ value: '5–10 min', label: 'an agent on your live data', span?: [loMin, hiMin] }]
 *          (proof.mjs `process` rows work as they are; span is read from value when omitted)
 *   label: the mono row label ("How fast a build moves"); caption: COPY-V2 C4 ruler caption.
 * Label positions come from colspan on a presentational 40-column table: no inline style.
 */
export function ruler(marks, { label = null, caption: cap = null, scale = RULER_SCALE, className = null } = {}) {
  const [lo, hi] = scale;
  const N = RULER_COLS;
  const at = (min) => Math.min(N, Math.max(0, Math.round((Math.log(min / lo) / Math.log(hi / lo)) * N)));
  const placed = (marks || []).map((m) => {
    const [a, b] = m.span || rulerSpan(m.value);
    return { ...m, s: at(a), e: at(b) };
  });
  placed.sort((x, y) => x.s - y.s);
  placed.forEach((m, i) => {
    if (i && m.s <= placed[i - 1].s) m.s = placed[i - 1].s + 1; // never two marks on one tick
    m.s = Math.min(m.s, N - 1);
    m.e = Math.min(N, Math.max(m.e, m.s + 1));
  });
  const pct = (c) => `${+(c * (100 / N)).toFixed(3)}%`;
  const minor = Array.from({ length: N + 1 }, (_, i) => html`<line class="ruler__tick" x1="${pct(i)}" x2="${pct(i)}" y1="10" y2="16"/>`);
  const svg = html`<svg class="ruler__scale" width="100%" height="16" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
    <line class="ruler__base" x1="0" x2="100%" y1="15.5" y2="15.5"/>
    ${minor}
    ${placed.map((m) => html`<line class="ruler__major" x1="${pct(m.s)}" x2="${pct(m.s)}" y1="2" y2="16"/><rect class="ruler__range" x="${pct(m.s)}" y="13" width="${pct(m.e - m.s)}" height="3"/>`)}
  </svg>`;
  const cells = [];
  if (placed.length && placed[0].s > 0) cells.push(html`<td class="ruler__gap" colspan="${placed[0].s}"></td>`);
  placed.forEach((m, i) => {
    const span = (i + 1 < placed.length ? placed[i + 1].s : N) - m.s;
    cells.push(html`<td class="ruler__mark" colspan="${span}"><span class="ruler__value">${m.value}</span> <span class="ruler__text">${m.label}</span></td>`);
  });
  return html`<figure class="${cx('ruler', className)}">
  ${label ? html`<p class="meta ruler__label">${label}</p>` : null}
  ${svg}
  <table class="ruler__marks" role="presentation"><colgroup><col span="${N}"></colgroup><tbody><tr>${cells}</tr></tbody></table>
  ${cap ? html`<figcaption>${cap}</figcaption>` : null}
</figure>`;
}

/**
 * A price set in Newsreader 500 tabular (5.4 .price) with a trailing unit ('/mo') in mono 12.
 * priceText('$300–$900/mo', { lg, className }) → <span class="price">$300–$900<span class="price__unit">/mo</span></span>
 * lg: the cost block size (.price--lg). Prices come from pricing.mjs priceLabel, never typed.
 */
export function priceText(label, { lg = false, className = null } = {}) {
  const s = String(label ?? '');
  const m = /^(.*?)(\/(?:mo|month|yr|year|day|seat))$/.exec(s);
  return html`<span class="${cx('price', lg && 'price--lg', className)}">${m ? html`${m[1]}<span class="price__unit">${m[2]}</span>` : s}</span>`;
}

// --- surfaces --------------------------------------------------------------------------------

/**
 * Service card from a services.mjs entry. The whole card is one link (to service.url, named by
 * service.name); --accent comes from data-service.
 * serviceCard(service, { level = 3, priceLabel, className })  e.g. priceLabel: fromPrice(slug)
 */
export function serviceCard(service, { level = 3, priceLabel = null, className = null } = {}) {
  const h = headingTag(level, 'serviceCard()');
  return html`<article ${attrs({ class: cx('card card--service', className), 'data-service': service.slug })}>
  <p class="eyebrow card__eyebrow">${service.short || service.name}</p>
  <${h} class="h3 card__title">${service.headline}</${h}>
  <p class="card__text">${service.subline}</p>
  ${priceLabel ? html`<p class="card__meta">${priceLabel}</p>` : null}
  <a class="link-arrow card__link" href="${service.url}">${service.name}</a>
</article>`;
}

/**
 * A filter (8.20, kept name .chip): mono text, not a pill. Pressed or current reads ink with a
 * 1.5px red underline; the rest --ink-3. item.count renders as a mono superscript.
 *   chip(service)                                   → <span> labelled service.short
 *   chip({ label, count })                          → any label
 *   chip(item, { as: 'button', pressed: true })     → filter toggle (aria-pressed), ≥ 44×44
 *   chip(item, { as: 'a', href, current: true })    → link (aria-current="true")
 * Put a row of them in chips(), which adds the aria-hidden " / " separators.
 */
export function chip(item, { as = 'span', href = null, pressed, current = false, className = null, attrs: extra = {} } = {}) {
  const text = item.short || item.label || item.name;
  const service = item.url && item.slug ? item.slug : item.service || null;
  const base = { class: cx('chip', className), 'data-service': service };
  const inner = html`${text}${item.count !== undefined && item.count !== null ? html`<sup class="chip__count">${item.count}</sup>` : null}`;
  if (as === 'a') {
    if (!href) throw new Error('chip(): as "a" needs href');
    return html`<a ${mergeAttrs({ ...base, href, 'aria-current': current ? 'true' : null }, extra)}>${inner}</a>`;
  }
  if (as === 'button') {
    const ariaPressed = pressed === undefined ? null : pressed ? 'true' : 'false';
    return html`<button ${mergeAttrs({ ...base, type: 'button', 'aria-pressed': ariaPressed }, extra)}>${inner}</button>`;
  }
  return html`<span ${mergeAttrs(base, extra)}>${inner}</span>`;
}

/**
 * A row of filters (8.20): chips([chip(...), chip(...)], { label, className }) → a list whose
 * items are split by an aria-hidden " / ". `label` names the group (aria-label on the list).
 */
export function chips(list, { label = null, className = null } = {}) {
  const items = (list || []).filter(Boolean);
  return html`<ul ${attrs({ class: cx('chips', className), role: 'list', 'aria-label': label })}>${items.map((c, i) => html`<li class="chips__item">${i ? html`<span class="chips__sep" aria-hidden="true">/</span>` : null}${c}</li>`)}</ul>`;
}

/**
 * A sourced figure (8.12). stat({ value, unit, label, source, href, service }, { as })
 *   as: 'row'  a ledger row: <tr class="ledger__row"> figure (th) · what it counts · source
 *              (a quiet linkArrow when `href` is given). proofBand() wraps rows in <table class="ledger">.
 *   as: 'p'    (default) the Week 2 block readout, kept until proofBand() moves to the ledger.
 * `unit` is set beside the figure in Newsreader at 0.4em, roman.
 */
export function stat({ value, unit = null, label, source = null, href = null, service = null } = {}, { as = 'p' } = {}) {
  const figure = html`<span class="stat__value">${value}</span>${unit ? html`<span class="stat__unit">${unit}</span>` : null}`;
  if (as === 'row') {
    const src = source ? (href ? linkArrow({ label: source, href, quiet: true }) : html`<span class="meta">${source}</span>`) : null;
    return html`<tr class="ledger__row">
  <th scope="row" class="ledger__figure">${figure}</th>
  <td class="ledger__label">${label}</td>
  <td class="ledger__source">${src}</td>
</tr>`;
  }
  if (as !== 'p') throw new Error(`stat(): as must be 'p' or 'row'`);
  return html`<p ${attrs({ class: 'stat', 'data-service': service })}>${figure} <span class="stat__label">${label}</span>${source ? html` <span class="stat__source">${href ? html`<a href="${href}">${source}</a>` : source}</span>` : null}</p>`;
}

/**
 * Eyebrow, heading and lede for the top of a section.
 * sectionHeader({ eyebrow, title, lede, level = 2, size: 'display'|'h1'|'h2'|'h3', align: 'start'|'center',
 *                 id, live, className })
 * `size` changes the look only; `level` sets the real heading element.
 */
export function sectionHeader({
  eyebrow = null,
  title,
  lede = null,
  level = 2,
  size = null,
  align = 'start',
  id = null,
  live = false,
  className = null,
}) {
  const h = headingTag(level, 'sectionHeader()');
  const sizeClass = size || `h${Math.min(Math.max(Number(level), 1), 3)}`;
  return html`<div class="${cx('section-header', align === 'center' && 'section-header--center', className)}">
  ${eyebrow ? html`<p class="${cx('eyebrow', live && 'eyebrow--live')}">${eyebrow}</p>` : null}
  <${h} ${attrs({ class: sizeClass, id: id ? checkId(id, 'sectionHeader()') : null })}>${title}</${h}>
  ${lede ? html`<p class="lede">${lede}</p>` : null}
</div>`;
}

// --- tabs ------------------------------------------------------------------------------------

/**
 * ARIA tabs whose tabs are real anchors, so the markup works with no JS at all.
 * tabs({ id, label, items: [{ id, label, panel, service, className }], selected = 0, panelLevel = 3, className })
 *
 * Ids: root `id`; panel `${id}-${item.id}`; tab `${id}-${item.id}-tab`.
 *
 * Without scripting every panel shows, stacked, under its own heading (.tab-panel__title) and
 * each tab jumps to its panel. With scripting the CSS shows only the default panel and lets tab
 * anchors switch panels through :target until the behaviour script takes over.
 *
 * Contract for the behaviour script (client JS, written later):
 *   - find [data-tabs]; set data-tabs-ready on it once wired;
 *   - set `hidden` on every inactive panel, aria-selected="true|false" on the tabs, and a roving
 *     tabindex (0 on the selected tab, -1 on the rest);
 *   - Left/Right arrows move between tabs (wrapping), Home/End jump to first/last; activate on
 *     focus or on Enter/Space; preventDefault on tab clicks so the page does not jump;
 *   - on load, select the tab whose panel id matches location.hash, if any;
 *   - the server never sets tabindex on tabs: keyboard users can reach every anchor without JS.
 */
export function tabs({ id, label, items, selected = 0, panelLevel = 3, className = null }) {
  const root = checkId(id, 'tabs()');
  if (!label) throw new Error('tabs(): label (the tablist aria-label) is required');
  if (!Array.isArray(items) || !items.length) throw new Error('tabs(): items must be a non-empty array');
  const h = headingTag(panelLevel, 'tabs()');
  const sel = Math.min(Math.max(0, Number(selected) || 0), items.length - 1);
  const ids = items.map((item) => `${root}-${checkId(item.id, 'tabs() item')}`);
  return html`<div ${attrs({ class: cx('tabs', className), id: root, 'data-tabs': true })}>
  <div class="tabs__list" role="tablist" aria-label="${label}">
    ${items.map((item, i) => html`<a ${attrs({
      class: cx('tab', item.className),
      role: 'tab',
      id: `${ids[i]}-tab`,
      href: `#${ids[i]}`,
      'aria-controls': ids[i],
      'aria-selected': i === sel ? 'true' : 'false',
      'data-service': item.service || null,
    })}>${item.label}</a>`)}
  </div>
  <div class="tabs__panels">
    ${items.map((item, i) => html`<section ${attrs({
      class: 'tab-panel',
      role: 'tabpanel',
      id: ids[i],
      'aria-labelledby': `${ids[i]}-tab`,
      tabindex: '0',
      'data-tab-default': i === sel,
      'data-service': item.service || null,
    })}>
      <${h} class="h3 tab-panel__title">${item.label}</${h}>
      ${item.panel}
    </section>`)}
  </div>
</div>`;
}

// --- faq -------------------------------------------------------------------------------------

/**
 * Native <details> FAQ (8.18). faq(items, { name, open: [indexes], className })
 * items: [{ q, a }] where a is text, an array of paragraphs or SafeHtml.
 * The plus icon turns to a red minus when open (CSS). `name` makes it an exclusive accordion.
 */
export function faq(items, { name = null, open = [], className = null } = {}) {
  return html`<div class="${cx('faq', className)}">
  ${items.map((item, i) => html`<details ${attrs({ class: 'faq__item', name, open: open.includes(i) })}>
    <summary class="faq__q"><span class="faq__q-text">${item.q}</span>${icon('plus')}${icon('minus')}</summary>
    <div class="faq__a">${richText(item.a)}</div>
  </details>`)}
</div>`;
}

// --- price table -----------------------------------------------------------------------------

/**
 * The rate card (8.7): pricing rows from pricing.mjs as a real table, stacked rows below 48em
 * (name and price on one line, then the description, then the time).
 * priceTable(rows, { caption, markBuilds, columns, labels, serviceNames, className })
 *   columns: any of 'service', 'offer', 'what' (the row's blurb), 'includes' (its list), 'time',
 *            'price'. Default ['offer', 'what', 'time', 'price']. The first column is the row head.
 *            The home rate card (COPY-V2 C9) is ['service', 'offer', 'time', 'price'] with
 *            labels { offer: 'Starting offer' }.
 *   labels: head text per column (defaults: Service, Offer, What it is, What's included, Time, Price).
 *   serviceNames: { slug: 'Websites' } for the service column (e.g. services[].short).
 *   markBuilds: true marks every row of a build service (pricing.mjs BUILD_SERVICES) with a red
 *            superscript 1 on the offer that matches the Day-1 checkpoint margin note; an array of
 *            service slugs marks those services' rows instead.
 * Explicit ARIA roles keep table semantics when the small-screen CSS changes display.
 * A row's status ('published' | 'proposed' | 'referral') stays in pricing.mjs: it is internal,
 * so it is never written into the public HTML.
 */
const PT_COLUMNS = ['service', 'offer', 'what', 'includes', 'time', 'price'];
const PT_LABELS = { service: 'Service', offer: 'Offer', what: 'What it is', includes: "What's included", time: 'Time', price: 'Price' };

export function priceTable(rows, { caption = 'Prices', markBuilds = false, columns = null, labels = {}, serviceNames = null, className = null } = {}) {
  const cols = columns || ['offer', 'what', 'time', 'price'];
  for (const c of cols) if (!PT_COLUMNS.includes(c)) throw new Error(`priceTable(): unknown column "${c}" (${PT_COLUMNS.join(', ')})`);
  if (cols[0] === 'price') throw new Error('priceTable(): the first column is the row head; it cannot be the price');
  const marked = markBuilds === true ? BUILD_SERVICES : Array.isArray(markBuilds) ? markBuilds : [];
  const mark = (r) => (marked.includes(r.service)
    ? html`<sup class="price-table__mark" aria-hidden="true">1</sup><span class="visually-hidden"> (Day-1 refundable checkpoint)</span>`
    : null);
  const cell = (c, r) => {
    switch (c) {
      case 'service': return (serviceNames && serviceNames[r.service]) || r.serviceName || r.service;
      case 'offer': return html`${r.offer}${mark(r)}`;
      case 'what': return r.blurb || null;
      case 'includes': return html`<ul class="price-table__includes" role="list">${(r.includes || []).map((x) => html`<li>${x}</li>`)}</ul>`;
      case 'time': return r.timeline;
      default: return priceText(r.priceLabel);
    }
  };
  const cls = (c) => (c === 'includes' ? 'price-table__what price-table__list' : `price-table__${c}`);
  const head = (c) => html`<th ${attrs({ scope: 'col', role: 'columnheader', class: c === 'price' ? 'price-table__num' : null })}>${labels[c] || PT_LABELS[c]}</th>`;
  return html`<div class="${cx('price-table', className)}">
<table class="price-table__table" role="table">
  <caption class="visually-hidden">${caption}</caption>
  <thead role="rowgroup">
    <tr role="row">${cols.map(head)}</tr>
  </thead>
  <tbody role="rowgroup">
    ${rows.map((r) => html`<tr ${attrs({ role: 'row', 'data-pricing-key': r.key })}>
      ${cols.map((c, i) => (i === 0
        ? html`<th ${attrs({ scope: 'row', role: 'rowheader', class: cx('price-table__head', cls(c)) })}>${cell(c, r)}</th>`
        : html`<td ${attrs({ role: 'cell', class: cls(c) })}>${cell(c, r)}</td>`))}
    </tr>`)}
  </tbody>
</table>
</div>`;
}

// --- logo strip ------------------------------------------------------------------------------

// Marks that read on navy without the keyline (measured on the legacy site, not a taste call).
const LOGOS_WITHOUT_KEYLINE = new Set(['cisco', 'omnicom', 'regions', 'yum', 'cti', 'fwm']);

// Optical balance for the credits (8.11): display height h = clamp(18, round(46 / sqrt(a)), 34)
// for aspect a = width / height, written as the <img> width/height.
export function logoSize(logo) {
  const a = logo.width / logo.height;
  const h = Math.min(34, Math.max(18, Math.round(46 / Math.sqrt(a))));
  return { width: Math.round(h * a), height: h };
}

/**
 * Credits (8.11): logos grouped by industry like film credits.
 * logoStrip(logos, { industries, label, note, level = 2, id, className })
 * With `industries` (proof.mjs, in data order) it renders the credits: an opener F
 * (sectionHead credits) when `label` is given, then one column per industry with a mono head
 * and its logos stacked, sized by logoSize(). `note` (proof.mjs logosNote) must travel with the
 * logos: it sits in the opener, or under the columns without a label. A logo with `knock: true`
 * (white marks, proof.mjs) gets data-knock for the darker filter.
 *
 * Without `industries`: the Week 2 strip, deprecated (removed at the gate):
 * logoStrip(logos, { label, note, marquee, className })
 * Wrapped grid by default: label above, note below. marquee: true scrolls one row when motion
 * is allowed (the copy set is aria-hidden with empty alt), sets the label and note on one line
 * above it with a CSS-only pause toggle at the end of that line, and loads the logos eagerly
 * (in the clipped track a lazy logo is only fetched once it slides into view, so it popped in
 * late). Pass proof.mjs `logosNote` as `note`: it must travel with the logos.
 */
export function logoStrip(logos, { industries = null, label = null, note = null, level = 2, id = null, marquee = false, className = null } = {}) {
  if (Array.isArray(industries) && industries.length) {
    const cols = industries
      .map((ind) => ({ ind, list: logos.filter((l) => l.industry === ind.key) }))
      .filter((c) => c.list.length);
    const img = (logo) => {
      const size = logoSize(logo);
      return html`<li class="logo-strip__item"><img ${attrs({
        class: 'logo-strip__logo',
        src: logo.src,
        alt: logo.name,
        width: size.width,
        height: size.height,
        loading: 'lazy',
        decoding: 'async',
        'data-logo': logo.key || null,
        'data-knock': logo.knock ? 'true' : null,
      })}></li>`;
    };
    return html`<div class="${cx('logo-strip', 'logo-strip--credits', className)}">
  ${label ? sectionHead({ type: 'credits', label, note, level, id }) : null}
  <div class="logo-strip__cols">
    ${cols.map(({ ind, list }) => html`<div class="logo-strip__col">
      <p class="meta logo-strip__head">${ind.name}</p>
      <ul class="logo-strip__list" role="list">${list.map(img)}</ul>
    </div>`)}
  </div>
  ${!label && note ? html`<p class="meta logo-strip__note">${note}</p>` : null}
</div>`;
  }
  const item = (logo, copy) => html`<li class="logo-strip__item"><img ${attrs({
    class: 'logo-strip__logo',
    src: logo.src,
    alt: copy ? '' : logo.name,
    width: logo.width,
    height: logo.height,
    loading: marquee ? null : 'lazy',
    decoding: 'async',
    'data-logo': logo.key || null,
    'data-keyline': logo.keyline ?? !LOGOS_WITHOUT_KEYLINE.has(logo.key),
  })}></li>`;
  const viewport = html`<div class="logo-strip__viewport">
    <ul class="logo-strip__track" role="list">${logos.map((l) => item(l, false))}</ul>
    ${marquee ? html`<ul class="logo-strip__track logo-strip__track--dup" role="list" aria-hidden="true">${logos.map((l) => item(l, true))}</ul>` : null}
  </div>`;
  if (marquee) {
    return html`<div class="${cx('logo-strip', 'logo-strip--marquee', className)}">
  ${label || note ? html`<div class="logo-strip__head">
    <p class="logo-strip__intro">${label ? html`<span class="eyebrow logo-strip__label">${label}</span>` : null}${label && note ? html`<span class="logo-strip__sep" aria-hidden="true">·</span>` : null}${note ? html`<span class="logo-strip__note">${note}</span>` : null}</p>
    <label class="logo-strip__pause"><input class="logo-strip__pause-input" type="checkbox"><span>Pause</span><span class="visually-hidden"> logo animation</span></label>
  </div>` : html`<label class="logo-strip__pause"><input class="logo-strip__pause-input" type="checkbox"><span>Pause</span><span class="visually-hidden"> logo animation</span></label>`}
  ${viewport}
</div>`;
  }
  return html`<div class="${cx('logo-strip', className)}">
  ${label ? html`<p class="eyebrow logo-strip__label">${label}</p>` : null}
  ${viewport}
  ${note ? html`<p class="logo-strip__note">${note}</p>` : null}
</div>`;
}

// --- forms -----------------------------------------------------------------------------------
// Every control has a visible <label>. Notes and errors are tied on with aria-describedby. The
// error element is always rendered (hidden while empty) with id `${id}-error`, so client JS can
// fill it, set aria-invalid="true" on the control and move focus to the first invalid field.

// 8.21: "required" is a word in mono, not an asterisk. The control's own `required` attribute
// tells assistive tech, so the word is aria-hidden to avoid saying it twice.
const REQ = html`<span class="field__req" aria-hidden="true">required</span>`;
const OPT = html`<span class="field__optional">optional</span>`;

function fieldLabel(id, label, required, optional) {
  return html`<label class="field__label" for="${id}"><span class="field__name">${label}</span>${required ? REQ : null}${optional ? OPT : null}</label>`;
}

function fieldFoot(id, note, error) {
  return html`${note ? html`<p class="form-note" id="${id}-note">${note}</p>` : null}<p class="form-error" id="${id}-error">${error || ''}</p>`;
}

function describedBy(id, note) {
  return [note && `${id}-note`, `${id}-error`].filter(Boolean).join(' ');
}

/**
 * Text-like input. field({ id, label, name = id, type = 'text', value, required, optional, note,
 *   error, placeholder, autocomplete, inputmode, min, max, step, pattern, maxlength, disabled,
 *   className, attrs })
 */
export function field({
  id,
  label,
  name = null,
  type = 'text',
  value = null,
  required = false,
  optional = false,
  note = null,
  error = null,
  placeholder = null,
  autocomplete = null,
  inputmode = null,
  min = null,
  max = null,
  step = null,
  pattern = null,
  maxlength = null,
  disabled = false,
  className = null,
  attrs: extra = {},
}) {
  const fid = checkId(id, 'field()');
  const control = html`<input ${mergeAttrs({
    class: 'input',
    id: fid,
    name: name || fid,
    type,
    value,
    required,
    disabled,
    placeholder,
    autocomplete,
    inputmode,
    min,
    max,
    step,
    pattern,
    maxlength,
    'aria-invalid': error ? 'true' : null,
    'aria-describedby': describedBy(fid, note),
  }, extra)}>`;
  return html`<div class="${cx('field', className)}">
  ${fieldLabel(fid, label, required, optional)}
  ${control}
  ${fieldFoot(fid, note, error)}
</div>`;
}

/** Multi-line text: textareaField({ id, label, name, value, rows = 5, required, optional, note, error, placeholder, maxlength }) */
export function textareaField({
  id,
  label,
  name = null,
  value = '',
  rows = 5,
  required = false,
  optional = false,
  note = null,
  error = null,
  placeholder = null,
  maxlength = null,
  className = null,
  attrs: extra = {},
}) {
  const fid = checkId(id, 'textareaField()');
  return html`<div class="${cx('field', className)}">
  ${fieldLabel(fid, label, required, optional)}
  <textarea ${mergeAttrs({
    class: 'input',
    id: fid,
    name: name || fid,
    rows,
    required,
    placeholder,
    maxlength,
    'aria-invalid': error ? 'true' : null,
    'aria-describedby': describedBy(fid, note),
  }, extra)}>${value ?? ''}</textarea>
  ${fieldFoot(fid, note, error)}
</div>`;
}

/**
 * Native select. selectField({ id, label, name, options: [{ value, label, selected, disabled }],
 *   placeholder, required, optional, note, error })
 * `placeholder` adds a first, empty, disabled option ("Choose…"), selected unless another is.
 */
export function selectField({
  id,
  label,
  name = null,
  options,
  placeholder = null,
  required = false,
  optional = false,
  note = null,
  error = null,
  disabled = false,
  className = null,
  attrs: extra = {},
}) {
  const fid = checkId(id, 'selectField()');
  const anySelected = options.some((o) => o.selected);
  return html`<div class="${cx('field', className)}">
  ${fieldLabel(fid, label, required, optional)}
  <div class="select-wrap"><select ${mergeAttrs({
    class: 'select',
    id: fid,
    name: name || fid,
    required,
    disabled,
    'aria-invalid': error ? 'true' : null,
    'aria-describedby': describedBy(fid, note),
  }, extra)}>
    ${placeholder ? html`<option ${attrs({ value: '', disabled: true, selected: !anySelected })}>${placeholder}</option>` : null}
    ${options.map((o) => html`<option ${attrs({ value: o.value, selected: Boolean(o.selected), disabled: Boolean(o.disabled) })}>${o.label}</option>`)}
  </select>${icon('chevron')}</div>
  ${fieldFoot(fid, note, error)}
</div>`;
}

// The range's ruler ticks (8.21): every 10% under the 1px track, the ends and middle taller.
const rangeTicks = html`<svg class="range-field__ticks" width="100%" height="7" aria-hidden="true" focusable="false" shape-rendering="crispEdges">${Array.from({ length: 11 }, (_, i) => html`<line x1="${i * 10}%" x2="${i * 10}%" y1="0" y2="${i % 5 === 0 ? 7 : 4}"/>`)}</svg>`;

/**
 * Slider with a live readout. rangeField({ id, label, name, min, max, step, value, valueText,
 *   scale: [minLabel, maxLabel], note })
 * Renders <output id="${id}-value" for=id>. Client JS keeps the output text, aria-valuetext and
 * the CSS custom property --range-pct (el.style.setProperty) in step with the value.
 */
export function rangeField({
  id,
  label,
  name = null,
  min = 0,
  max = 100,
  step = 1,
  value = min,
  valueText = null,
  scale = null,
  note = null,
  className = null,
  attrs: extra = {},
}) {
  const fid = checkId(id, 'rangeField()');
  const shown = valueText ?? String(value);
  return html`<div class="${cx('field range-field', className)}">
  <div class="range-field__head">
    <label class="field__label" for="${fid}">${label}</label>
    <output class="range-field__value" id="${fid}-value" for="${fid}">${shown}</output>
  </div>
  <input ${mergeAttrs({
    class: 'range',
    id: fid,
    name: name || fid,
    type: 'range',
    min,
    max,
    step,
    value,
    'aria-valuetext': valueText,
    'aria-describedby': note ? `${fid}-note` : null,
    'data-range': true,
  }, extra)}>
  ${rangeTicks}
  ${scale ? html`<div class="range-field__scale" aria-hidden="true"><span>${scale[0]}</span><span>${scale[1]}</span></div>` : null}
  ${note ? html`<p class="form-note" id="${fid}-note">${note}</p>` : null}
</div>`;
}

/**
 * A group of radio (or checkbox) cards in a fieldset.
 * radioCards({ id, name, legend, type: 'radio'|'checkbox', columns: 1|2|3, required, note, error,
 *              options: [{ value, title, text, meta, checked, disabled, service, className }] })
 * Option ids are `${id}-${index}`.
 */
export function radioCards({
  id,
  name = null,
  legend,
  type = 'radio',
  columns = 1,
  required = false,
  note = null,
  error = null,
  options,
  className = null,
}) {
  const gid = checkId(id, 'radioCards()');
  if (type !== 'radio' && type !== 'checkbox') throw new Error(`radioCards(): unknown type "${type}"`);
  return html`<fieldset ${attrs({
    class: cx('radio-group', className),
    id: gid,
    'aria-describedby': describedBy(gid, note),
  })}>
  <legend class="field__label"><span class="field__name">${legend}</span>${required ? REQ : null}</legend>
  <div class="${cx('radio-group__options', columns > 1 && `radio-group__options--${Math.min(columns, 3)}`)}">
    ${options.map((o, i) => html`<label ${attrs({ class: cx('radio-card', o.className), for: `${gid}-${i}`, 'data-service': o.service || null })}>
      <input ${attrs({
        class: 'radio-card__input',
        id: `${gid}-${i}`,
        type,
        name: name || gid,
        value: o.value,
        checked: Boolean(o.checked),
        disabled: Boolean(o.disabled),
        required: type === 'radio' && required && i === 0,
      })}>
      <span class="radio-card__body"><span class="radio-card__title">${o.title}</span>${o.text ? html`<span class="radio-card__text">${o.text}</span>` : null}</span>
      ${o.meta ? html`<span class="radio-card__meta">${o.meta}</span>` : null}
    </label>`)}
  </div>
  ${fieldFoot(gid, note, error)}
</fieldset>`;
}
