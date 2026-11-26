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

// --- the pairs the CSS actually uses (ART-DIRECTION.md 4.2) --------------------------------

export const SURFACES = ['bg-0', 'bg-1', 'bg-2', 'bg-3'];

// At an 80px crossing both major and both minor strokes coincide. Use the
// CSS paint order so a translucent token change also gets tested at intersections.
export const PLATE_GRID = layer('grid-major', 'grid-major', 'grid-minor', 'grid-minor', 'bg-2');
const GRID_SURFACES = [
  PLATE_GRID,
  layer('grid-major', 'grid-minor', 'grid-minor', 'bg-2'),
  layer('grid-major', 'grid-minor', 'bg-2'),
  layer('grid-minor', 'grid-minor', 'bg-2'),
  layer('grid-minor', 'bg-2'),
];

// Each pair: fg on bg, the minimum ratio, and where the CSS uses it. `group` lets the style guide
// show the same list as swatches (paper, signal, night).
export function pairs() {
  const P = [];
  const add = (fg, bg, min, use, group = 'paper') => P.push({ fg, bg, min, use, group });

  // Ink on paper: every surface, plus the plate graph paper.
  const INK_USE = {
    'ink-1': 'headings, strong, nav, table text, scope labels, hovered row',
    'ink-2': 'body, decks, footer tagline, plate and printout body',
    'ink-3': 'captions, mono meta, footer column heads, drawing annotations',
  };
  for (const ink of ['ink-1', 'ink-2', 'ink-3']) {
    for (const s of SURFACES) add(ink, s, 4.5, INK_USE[ink]);
  }
  add('ink-1', PLATE_GRID, 4.5, 'labels over graph paper');
  add('ink-3', PLATE_GRID, 4.5, 'annotations over graph paper');
  add('signal', PLATE_GRID, 4.5, 'hovered or focused link over graph paper', 'signal');
  add('ink-1', 'bg-4', 4.5, 'ink text on a hovered tinted control (--bg-4 is ink text only)');

  // Signal red: text at 4.5 on bg-0, bg-2, bg-3; marks only (3:1) on bg-1, never red text there.
  add('signal', 'bg-0', 4.5, 'red text: hot label, "Start here", guarantee numerals, form errors', 'signal');
  add('signal', 'bg-2', 4.5, 'hot label inside a plate', 'signal');
  add('signal', 'bg-3', 4.5, 'red number on a hovered row (13px and up)', 'signal');
  add('signal', 'bg-1', 3, 'red marks on paper-2 (no red text on --bg-1)', 'signal');
  add('on-signal', 'signal', 4.5, '.btn--primary label', 'signal');
  add('on-signal', 'signal-hi', 4.5, '.btn--primary:hover label', 'signal');

  // UI boundaries and focus (WCAG 1.4.11): field underline and outline button on every surface,
  // the ink focus ring on every surface.
  for (const s of SURFACES) add('line-field', s, 3, 'input underline, outline button border (1.4.11)');
  for (const s of SURFACES) add('focus', s, 3, 'focus ring (2px ink, 3px offset)');

  // The one night band per page.
  add('on-night-1', 'night', 4.5, 'night headings', 'night');
  add('on-night-2', 'night', 4.5, 'night body', 'night');
  add('on-night-3', 'night', 4.5, 'night captions, table heads', 'night');
  add('signal-night', 'night', 4.5, 'red text and outlines on night', 'night');
  add('on-signal-night', 'signal-night', 4.5, '.btn--night label', 'night');
  add('on-signal-night', 'signal-night-hi', 4.5, '.btn--night:hover label', 'night');
  add('on-night-1', 'night', 3, 'focus ring on night', 'night');
  return P;
}

export function check(tokens = readTokens()) {
  return pairs().map((p) => {
    // The plate row reports the weakest actual contrast, including when a
    // future minor stroke paints darker than the major stroke above it.
    const surfaces = p.bg === PLATE_GRID ? GRID_SURFACES : [p.bg];
    const [weakest] = surfaces.map((bg) => ({ bg, ratio: ratio(p.fg, bg, tokens) }))
      .sort((a, b) => a.ratio - b.ratio);
    return { ...p, ...weakest, pass: weakest.ratio >= p.min };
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
