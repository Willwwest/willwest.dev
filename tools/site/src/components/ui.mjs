// Design-system helpers. Pure functions that return SafeHtml (html`` from ../lib/html.mjs), so
// every value passed in is escaped unless it is already SafeHtml. Styles: tools/site/styles/30-*.
// Nothing here writes a style="" attribute or an inline handler (the CSP blocks both).
//
//   import { button, serviceCard, chip, stat, sectionHeader, tabs, faq, priceTable,
//            field, selectField, textareaField, rangeField, radioCards, logoStrip } from '../components/ui.mjs';
//
// Ids passed to tabs() and the field helpers must be unique on the page (build.mjs fails on
// duplicates) and must start with a letter: [A-Za-z][A-Za-z0-9_-]*.

import { html, raw, attrs, SafeHtml } from '../lib/html.mjs';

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
// Inline SVG (allowed by the CSP). U+2192 is not in the font subset, so arrows are drawn.

const ICONS = {
  arrow:
    '<svg class="btn__icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  external:
    '<svg class="btn__icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 3.5H3.5v9h9V10M9 3h4v4M13 3 7.5 8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/** An inline SVG icon by name ('arrow' | 'external'). Decorative: aria-hidden. */
export function icon(name) {
  if (!ICONS[name]) throw new Error(`icon(): unknown icon "${name}"`);
  return raw(ICONS[name]);
}

// --- actions ---------------------------------------------------------------------------------

const BTN_VARIANTS = new Set(['default', 'primary', 'ghost']);
const BTN_SIZES = new Set(['sm', 'md', 'lg']);

/**
 * A button, or a link styled as one when `href` is given.
 * button({ label, href, variant: 'primary'|'ghost'|'default', size: 'sm'|'md'|'lg',
 *          icon: 'arrow'|'external', block, type, className, attrs })
 * Every size is at least 44px tall; primary is the amber CTA (one per block).
 */
export function button({
  label,
  href = null,
  variant = 'default',
  size = 'md',
  icon: iconName = null,
  block = false,
  type = 'button',
  className = null,
  attrs: extra = {},
} = {}) {
  if (label === undefined || label === null || label === '') throw new Error('button(): label is required');
  if (!BTN_VARIANTS.has(variant)) throw new Error(`button(): unknown variant "${variant}"`);
  if (!BTN_SIZES.has(size)) throw new Error(`button(): unknown size "${size}"`);
  const cls = cx(
    'btn',
    variant !== 'default' && `btn--${variant}`,
    size !== 'md' && `btn--${size}`,
    block && 'btn--block',
    className,
  );
  const inner = html`${label}${iconName ? icon(iconName) : null}`;
  return href
    ? html`<a ${mergeAttrs({ class: cls, href }, extra)}>${inner}</a>`
    : html`<button ${mergeAttrs({ class: cls, type }, extra)}>${inner}</button>`;
}

/** A text link with a drawn chevron: linkArrow({ label, href, className, attrs }). */
export function linkArrow({ label, href, className = null, attrs: extra = {} }) {
  return html`<a ${mergeAttrs({ class: cx('link-arrow', className), href }, extra)}>${label}</a>`;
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
 * A chip with a coloured dot.
 *   chip(service)                                   → <span> labelled service.short, accent from data-service
 *   chip({ label, color: 'lime' })                  → any label, accent from data-color
 *   chip(item, { as: 'button', pressed: true })     → filter toggle (aria-pressed)
 *   chip(item, { as: 'a', href, current: true })    → link (aria-current="true")
 */
export function chip(item, { as = 'span', href = null, pressed, current = false, className = null, attrs: extra = {} } = {}) {
  const text = item.short || item.label || item.name;
  const service = item.url && item.slug ? item.slug : item.service || null;
  const base = {
    class: cx('chip', className),
    'data-service': service,
    'data-color': !service && item.color ? item.color : null,
  };
  if (as === 'a') {
    if (!href) throw new Error('chip(): as "a" needs href');
    return html`<a ${mergeAttrs({ ...base, href, 'aria-current': current ? 'true' : null }, extra)}>${text}</a>`;
  }
  if (as === 'button') {
    const ariaPressed = pressed === undefined ? null : pressed ? 'true' : 'false';
    return html`<button ${mergeAttrs({ ...base, type: 'button', 'aria-pressed': ariaPressed }, extra)}>${text}</button>`;
  }
  return html`<span ${mergeAttrs(base, extra)}>${text}</span>`;
}

/** A big readout: stat({ value, label, service }). Read as one sentence by screen readers. */
export function stat({ value, label, service = null }) {
  return html`<p ${attrs({ class: 'stat', 'data-service': service })}><span class="stat__value">${value}</span> <span class="stat__label">${label}</span></p>`;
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
 * Native <details> FAQ. faq(items, { name, open: [indexes], className })
 * items: [{ q, a }] where a is text, an array of paragraphs or SafeHtml.
 * `name` turns the list into an exclusive accordion (one open at a time) where supported.
 */
export function faq(items, { name = null, open = [], className = null } = {}) {
  return html`<div class="${cx('faq', className)}">
  ${items.map((item, i) => html`<details ${attrs({ class: 'faq__item', name, open: open.includes(i) })}>
    <summary class="faq__q"><span>${item.q}</span></summary>
    <div class="faq__a">${richText(item.a)}</div>
  </details>`)}
</div>`;
}

// --- price table -----------------------------------------------------------------------------

/**
 * Pricing rows from pricing.mjs as a table (cards below 640px).
 * priceTable(rows, { caption, className })
 * Explicit ARIA roles keep table semantics when the small-screen CSS changes display.
 * A row's status ('published' | 'proposed' | 'referral') stays in pricing.mjs: it is internal,
 * so it is never written into the public HTML.
 */
export function priceTable(rows, { caption = 'Prices', className = null } = {}) {
  return html`<div class="${cx('price-table', className)}">
<table class="price-table__table" role="table">
  <caption class="visually-hidden">${caption}</caption>
  <thead role="rowgroup">
    <tr role="row">
      <th scope="col" role="columnheader">Offer</th>
      <th scope="col" role="columnheader">Price</th>
      <th scope="col" role="columnheader">Timeline</th>
      <th scope="col" role="columnheader">What's included</th>
    </tr>
  </thead>
  <tbody role="rowgroup">
    ${rows.map((r) => html`<tr ${attrs({ role: 'row', 'data-pricing-key': r.key, 'data-service': r.service })}>
      <th scope="row" role="rowheader"><span class="price-table__offer">${r.offer}</span>${r.blurb ? html`<span class="price-table__blurb">${r.blurb}</span>` : null}</th>
      <td role="cell" data-label="Price"><span class="price-table__price">${r.priceLabel}</span></td>
      <td role="cell" data-label="Timeline">${r.timeline}</td>
      <td role="cell" data-label="What's included"><ul class="price-table__includes" role="list">${(r.includes || []).map((x) => html`<li>${x}</li>`)}</ul></td>
    </tr>`)}
  </tbody>
</table>
</div>`;
}

// --- logo strip ------------------------------------------------------------------------------

// Marks that read on navy without the keyline (measured on the legacy site, not a taste call).
const LOGOS_WITHOUT_KEYLINE = new Set(['cisco', 'omnicom', 'regions', 'yum', 'cti', 'fwm']);

/**
 * Client logos from proof.mjs. logoStrip(logos, { label, note, marquee, className })
 * Wrapped grid by default: label above, note below. marquee: true scrolls one row when motion
 * is allowed (the copy set is aria-hidden with empty alt), sets the label and note on one line
 * above it with a CSS-only pause toggle at the end of that line, and loads the logos eagerly
 * (in the clipped track a lazy logo is only fetched once it slides into view, so it popped in
 * late). Pass proof.mjs `logosNote` as `note`: it must travel with the logos.
 */
export function logoStrip(logos, { label = null, note = null, marquee = false, className = null } = {}) {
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

function fieldLabel(id, label, required, optional) {
  return html`<label class="field__label" for="${id}">${label}${required ? html`<span class="field__req" aria-hidden="true">*</span>` : null}${optional ? html`<span class="field__optional">(optional)</span>` : null}</label>`;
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
  <select ${mergeAttrs({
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
  </select>
  ${fieldFoot(fid, note, error)}
</div>`;
}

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
  <legend class="field__label">${legend}${required ? html`<span class="field__req" aria-hidden="true">*</span>` : null}</legend>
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
