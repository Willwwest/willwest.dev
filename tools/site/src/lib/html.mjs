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

// Text that must not break inside short compounds and ranges: '20-minute', 'per-seat', '2–3',
// '1–4 weeks' never split at the hyphen or en dash ('20-/minute' at 390px). Escapes the text and
// wraps each short hyphenated compound (≤ 12 characters, so a long one can still wrap on a
// narrow screen) and each duration or dollar range with its unit in <span class="nowrap">.
const NOBREAK = /\$\d+(?:[,.]\d+)*–\$\d+(?:[,.]\d+)*(?:\/mo)?\b|\$\d+(?:[,.]\d+)*\+?\/(?:mo|yr|wk)\b|\b(?:\d+–\d+(?:\s(?:days?|weeks?|wks|hours?|hrs|minutes?|min))?|[A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)\b/g;

export function nobreak(text) {
  if (text instanceof SafeHtml) return text;
  if (text === null || text === undefined || text === false) return new SafeHtml('');
  const s = String(text);
  let out = '';
  let last = 0;
  for (const m of s.matchAll(NOBREAK)) {
    if (/-/.test(m[0]) && m[0].length > 12) continue;
    out += escape(s.slice(last, m.index)) + `<span class="nowrap">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return new SafeHtml(out + escape(s.slice(last)));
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
