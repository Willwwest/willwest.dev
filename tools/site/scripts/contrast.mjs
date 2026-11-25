#!/usr/bin/env node
// WCAG 2.2 contrast check for every text/background and UI-boundary pair the design system uses.
//
//   node tools/site/scripts/contrast.mjs          table of every pair, exit 1 if any fails
//   node tools/site/scripts/contrast.mjs --fails  only the failures
//
// Colours are read from tools/site/styles/00-tokens.css (the first :root block), so this always
// checks what ships. Thresholds: 4.5:1 for body and small text, 3:1 for large text and for UI
// boundaries and state indicators (WCAG 1.4.3 and 1.4.11). Translucent colours are composited
// over their background; color-mix(in srgb, A p%, B) is reproduced with mix().
//
// The style guide imports readTokens(), resolveColor() and ratio() from here to label swatches.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const TOKENS_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../styles/00-tokens.css');

// --- token parsing -------------------------------------------------------------------------

export function readTokens(file = TOKENS_FILE) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const root = /:root\s*\{([\s\S]*?)\}/.exec(css);
  if (!root) throw new Error(`no :root block in ${file}`);
  const raw = {};
  for (const m of root[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim().replace(/\s+/g, ' ');
  const resolve = (value, depth = 0) =>
    value.replace(/var\(--([\w-]+)\)/g, (_, name) => {
      if (depth > 8 || !(name in raw)) throw new Error(`unresolvable var(--${name})`);
      return resolve(raw[name], depth + 1);
    });
  const tokens = {};
  for (const [name, value] of Object.entries(raw)) {
    try {
      tokens[name] = resolve(value);
    } catch {
      tokens[name] = value; // non-colour tokens may reference runtime-only values
    }
  }
  return tokens;
}

// --- colour maths --------------------------------------------------------------------------

export function parseColor(value) {
  const v = String(value).trim();
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v);
  if (m) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join('') : m[1];
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: 1 };
  }
  m = /^rgba?\(\s*([\d.]+)\s*,?\s*([\d.]+)\s*,?\s*([\d.]+)\s*(?:[,/]\s*([\d.]+%?))?\s*\)$/i.exec(v);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  throw new Error(`not a colour: ${value}`);
}

export const toHex = ({ r, g, b }) =>
  '#' + [r, g, b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();

// Alpha-composite fg over an opaque bg.
export function over(fg, bg) {
  const a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

// color-mix(in srgb, a p, b) for opaque colours, p in 0..1.
export function mixColors(a, b, p) {
  return { r: a.r * p + b.r * (1 - p), g: a.g * p + b.g * (1 - p), b: a.b * p + b.b * (1 - p), a: 1 };
}

const channel = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luminance = ({ r, g, b }) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

// --- expressions ---------------------------------------------------------------------------
// A colour expression is a token name ('ink-1'), a literal ('#1A1200', 'rgba(...)'),
// mix(a, b, p) or layer(top, ..., base) (paint order: last is the bottom).

export const mix = (a, b, p) => ({ mix: [a, b, p] });
export const layer = (...stack) => ({ layer: stack });

export function resolveColor(expr, tokens, base = null) {
  if (typeof expr === 'object' && expr.mix) {
    const [a, b, p] = expr.mix;
    const bc = resolveColor(b, tokens);
    return mixColors(over(resolveColor(a, tokens), bc), bc, p);
  }
  if (typeof expr === 'object' && expr.layer) {
    const stack = [...expr.layer];
    let out = resolveColor(stack.pop(), tokens);
    while (stack.length) out = over(resolveColor(stack.pop(), tokens), out);
    return out;
  }
  const value = /^(#|rgb)/i.test(expr) ? expr : tokens[expr];
  if (value === undefined) throw new Error(`unknown token --${expr}`);
  const c = parseColor(value);
  return base && c.a < 1 ? over(c, base) : c;
}

export function ratio(fgExpr, bgExpr, tokens) {
  const bg = resolveColor(bgExpr, tokens);
  const fg = resolveColor(fgExpr, tokens, bg);
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export const label = (expr) =>
  typeof expr === 'string'
    ? expr
    : expr.mix
      ? `mix(${label(expr.mix[0])} ${Math.round(expr.mix[2] * 100)}%, ${label(expr.mix[1])})`
      : `layer(${expr.layer.map(label).join(' / ')})`;

// --- the pairs the CSS actually uses --------------------------------------------------------

export const SURFACES = ['bg-0', 'bg-1', 'bg-2', 'bg-3'];
export const SERVICE_COLORS = ['sky', 'teal', 'violet', 'coral', 'lime', 'amber', 'orchid'];

// Brightest point of the body background (10-base.css): both top glows and a grid keyline.
export const TEXTURE_PEAK = layer(
  'rgba(148, 163, 255, .045)',
  'rgba(139, 124, 255, .07)',
  'rgba(46, 104, 197, .16)',
  'bg-0',
);

export function pairs() {
  const P = [];
  const add = (fg, bg, min, use) => P.push({ fg, bg, min, use });

  for (const s of SURFACES) {
    add('ink-1', s, 4.5, 'headings, strong text, field values');
    add('ink-2', s, 4.5, 'body copy');
    add('ink-3', s, 4.5, '.muted, notes, stat labels, placeholders');
    for (const c of SERVICE_COLORS) add(c, s, 4.5, `.eyebrow / accent text (${c}); teal also links`);
    add('line-field', s, 3, 'input / select boundary (1.4.11)');
  }

  add('ink-1', 'bg-4', 4.5, '.btn:hover text');
  add('ink-2', TEXTURE_PEAK, 4.5, 'body copy on the brightest page glow');
  add('ink-3', TEXTURE_PEAK, 4.5, 'meta on the brightest page glow');
  add('teal', TEXTURE_PEAK, 4.5, 'links on the brightest page glow');
  add('ink-2', layer('rgba(148, 163, 255, .05)', 'bg-2'), 4.5, '.card body at its top gradient');
  add('ink-3', layer('rgba(148, 163, 255, .05)', 'bg-2'), 4.5, '.card meta at its top gradient');

  add('on-amber', 'amber', 4.5, '.btn--primary label');
  add('on-amber', 'amber-hi', 4.5, '.btn--primary:hover label');
  add('amber', 'bg-0', 3, '.btn--primary shape on the page');
  add('ink-1', layer('rgba(148, 163, 255, .08)', 'bg-0'), 4.5, '.btn--ghost:hover label');
  add('ink-1', layer('rgba(148, 163, 255, .07)', 'bg-1'), 4.5, '.tab:hover label');
  add('ink-2', 'bg-1', 4.5, '.tab label at rest');
  for (const c of SERVICE_COLORS) add(c, 'bg-3', 3, `.tab selected bar (${c}) on --bg-3`);

  for (const c of SERVICE_COLORS) {
    add('ink-1', mix(c, 'bg-2', 0.12), 4.5, `.chip[data-service] label (${c})`);
    add('ink-1', mix(c, 'bg-2', 0.18), 4.5, `.chip selected label (${c})`);
    add(c, mix(c, 'bg-2', 0.12), 3, `.chip dot (${c})`);
    add(c, mix(c, 'bg-2', 0.18), 3, `.chip selected ring (${c})`);
  }

  add('ink-1', mix('teal', 'bg-2', 0.08), 4.5, '.radio-card checked title');
  add('ink-3', mix('teal', 'bg-2', 0.08), 4.5, '.radio-card checked text');
  add('teal', mix('teal', 'bg-2', 0.08), 4.5, '.radio-card__meta when checked');
  add('teal', 'bg-2', 3, '.radio-card checked ring, range thumb ring');
  add('teal', 'bg-1', 3, 'focus ring / selected indicators on --bg-1');
  add('bg-0', 'coral', 4.5, '.form-error "!" badge');
  add('coral', 'bg-1', 4.5, '.form-error text on a field band');
  add('ink-1', layer('rgba(46, 230, 197, .32)', 'bg-0'), 4.5, '::selection');
  add('ink-1', layer('rgba(46, 230, 197, .32)', 'bg-2'), 4.5, '::selection in a card');
  return P;
}

export function check(tokens = readTokens()) {
  return pairs().map((p) => {
    const r = ratio(p.fg, p.bg, tokens);
    return { ...p, ratio: r, pass: r >= p.min };
  });
}

// --- CLI -----------------------------------------------------------------------------------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const onlyFails = process.argv.includes('--fails');
  const results = check();
  const fails = results.filter((r) => !r.pass);
  const rows = (onlyFails ? fails : results).map((r) => [
    r.pass ? 'ok  ' : 'FAIL',
    r.ratio.toFixed(2).padStart(6),
    `${r.min}:1`.padEnd(6),
    label(r.fg).padEnd(14),
    label(r.bg).padEnd(30),
    r.use,
  ].join('  '));
  console.log(rows.join('\n'));
  const tightest = [...results].sort((a, b) => a.ratio / a.min - b.ratio / b.min)[0];
  console.log(
    `\n${results.length} pairs, ${fails.length} failing. Tightest: ${label(tightest.fg)} on ${label(tightest.bg)} ` +
      `${tightest.ratio.toFixed(2)}:1 (needs ${tightest.min}:1).`,
  );
  process.exit(fails.length ? 1 : 0);
}
