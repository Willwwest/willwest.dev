// Safe HTML templating for the generator. Every interpolated value is escaped unless it is
// already a SafeHtml (the result of html`` or raw()). Arrays are joined, null/undefined/false
// render as nothing.
//
//   import { html, raw, attrs } from '../lib/html.mjs';
//   html`<a href="${url}">${label}</a>`          // url and label escaped
//   html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>`
//   raw(trustedMarkupFromOurOwnSource)          // only for markup we wrote ourselves
//   html`<div ${attrs({ class: 'card', 'data-service': slug, hidden: false })}>`

export class SafeHtml {
  constructor(value) { this.value = String(value); }
  toString() { return this.value; }
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };

export function escape(value) {
  return String(value).replace(/[&<>"'`]/g, (c) => ESC[c]);
}

function render(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(render).join('');
  return escape(value);
}

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) out += render(values[i]) + strings[i + 1];
  return new SafeHtml(out);
}

export function raw(markup) {
  return new SafeHtml(markup);
}

// Attribute list from an object. true → bare attribute, false/null/undefined → omitted.
// Refuses style and on* attributes: the Content Security Policy blocks both.
export function attrs(obj) {
  const parts = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === false || v === null || v === undefined) continue;
    if (k === 'style' || /^on/i.test(k)) throw new Error(`attrs(): "${k}" is not allowed under the site CSP`);
    if (!/^[a-zA-Z_:][-a-zA-Z0-9_:.]*$/.test(k)) throw new Error(`attrs(): bad attribute name "${k}"`);
    parts.push(v === true ? k : `${k}="${escape(v)}"`);
  }
  return new SafeHtml(parts.join(' '));
}
