#!/usr/bin/env node
// The AI-tell lint: every **[lint]** item of ART-DIRECTION.md section 3, run over the CSS in
// tools/site/styles and the text and markup of the generated pages. Exit 1 on any hit.
//
//   node tools/site/scripts/tells.mjs                        all CSS + every generated page
//   node tools/site/scripts/tells.mjs --css-only             CSS only
//   node tools/site/scripts/tells.mjs --html-only            generated pages only
//   node tools/site/scripts/tells.mjs --pages /,/services/websites/
//                                                            only these pages (no CSS unless --css)
//   node tools/site/scripts/tells.mjs --css 51-services.css,55-sections.css
//                                                            only these stylesheets (no pages unless --pages)
//   node tools/site/scripts/tells.mjs --rules V2,C11         only these rules
//   node tools/site/scripts/tells.mjs --summary              counts per rule, no hit lines
//   node tools/site/scripts/tells.mjs --limit 5              print at most 5 hits per rule
//
// A builder checks their own work with --pages <their pages> --css <their stylesheets>.
// Each hit prints as `file:line:col  RULE  message  «excerpt»` (paths relative to the repo root).
//
// Clean design (Dec 2026, tools/site/styles/00-tokens.css): rounded cards, soft shadows, radial
// warmth on the dark grounds and tracked caps on buttons, nav and time labels are the design now,
// so V1, V2, V3, V6 and M1 were rewritten for it (the Field Notes versions banned all of those).
//
// Rules (section 3 unless noted):
//   V1   a colour literal outside 00-tokens.css whose colour is not in the palette (any hex or
//        rgb()/rgba() is fine when its RGB is a token's colour, at any alpha, or pure black/white
//        for shadows); hsl()/lab()/color-mix() and friends, named colours; SVG fill/stroke
//        attributes in the pages. Exempt: <meta name="theme-color"> and the favicon.
//   V2   text-shadow, filter: blur()/drop-shadow(), conic-gradient anywhere; backdrop-filter
//        outside the stuck header, the phone bar and the caption pill (no glass); SVG
//        blur/shadow filters and gradients in the pages. Box shadows and radial/linear
//        gradients are allowed (soft card shadows, the brass sheen, the radial warmth).
//   V3   retired (everything is rounded in the clean design).
//   V6   eyebrows (ruling C1): any `eyebrow` or `kicker` class or selector; small caps; and
//        text-transform: uppercase or positive letter-spacing outside the selectors C1 keeps
//        tracked caps for (buttons, links with arrows, nav, the status line, footer column heads,
//        time and unit labels, the letter's small print: TRACKED_OK below).
//   V11  font-family values: outside 00-tokens.css only var(--font-display|body|mono), the three
//        families or inherit; @font-face may name the three families and their metric fallbacks.
//   V13  fake telemetry: `ops-meter`, `eyebrow--live`.
//   V14  retired: the clean design's calm reveals (client/motion.js, [data-reveal] opts a block in)
//        are approved, and they never hide content under reduced motion or before the script runs.
//   R1   a class section 8 removes (section-header, btn--ghost, chip--sm, tick, card--service,
//        logo-strip--marquee).
//   T1   a deprecated alias or removed token (section 4.1: --teal, --amber…, --shadow-*,
//        --glow-*, --inset-hi, --ease-spring, --dur-4, --z-meter) outside 00-tokens.css.
//   M1   infinite animation, in CSS or as an SVG repeatCount="indefinite", except the two the
//        clean design keeps: the status dot's pulse (folio-pulse) and the client marquee
//        (marquee-slide), both off under reduced motion.
//   C11  a COPY-V2 A5 banned word or phrase in rendered text.
//   C12  an em dash, an exclamation mark or an emoji in rendered text.
//   G1   a typed →, ↗ or ▾ (not in the font subsets; draw them with icon(), section 5.1).
// Added by WS1 in Phase 1 (the mechanical part of items section 3 judges by eye):
//   V9   a check-mark glyph (✓ ✔ ☑ ✗ ✘) in rendered text or a CSS content value.
//   V17  a drop cap (::first-letter, initial-letter), hanging-punctuation, "Fig. N" numbering or
//        map coordinates ("33.45° N") in rendered text.
//   V23  a badge or ribbon: an element whose whole text is "Popular", "Most popular",
//        "Recommended", "Best value", "Best seller" or "New", or a badge/ribbon class.
//   V24  an icon outside the seven of section 10: icon-font classes (fa-, bi-, material-icons…)
//        or an .icon--<name> that icon() does not draw.
//   C3   a heading (h1 to h6) ending with "?" outside an FAQ (an ancestor class containing faq).
//   C18  an h1 over 10 words, an h2 over 8 (the verbatim legacy C10 letter heading and the A6 lines
//        exempt), a .lede over 32 words or 2 sentences, or a button (.btn) label over 5 words.
//        Sentences end at . ! ? before a space and a capital or digit, or at the end; an email
//        address or "Co." is not a boundary.
//
// "Rendered text" is every text node in <body> (screen-reader-only text included), the <title>
// (without the generator's " — Will West" separator, or a leading "Will West — "), the meta
// description, and the alt, title, aria-label and placeholder attributes. Text inside
// <code>/<pre> is exempt from the "!" check.
//
// Escape hatches (use sparingly, say why in a comment beside them):
//   - `data-tells-ignore` on an element skips it and its subtree: the style guide's "don't"
//     specimens only (13.14). In CSS, a rule whose every selector contains [data-tells-ignore]
//     is skipped.
//   - ALLOW below: exact phrases a rule may accept (e.g. a literal "end-to-end" test). Request
//     additions from WS1.
//
// Generated pages are the ones carrying <meta name="generator" content="willwest.dev/tools/site">;
// hand-written legacy pages and third-strand/ are never read.

import { readFileSync, readdirSync, existsSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const STYLES = path.resolve(HERE, '../styles');
const TOKENS_FILE = path.join(STYLES, '00-tokens.css');
const GENERATOR = '<meta name="generator" content="willwest.dev/tools/site">';
const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/');

export const RULES = {
  V1: 'colour literal outside 00-tokens.css',
  V2: 'shadow, blur, glass or gradient',
  V3: 'border-radius above 2px',
  V6: 'eyebrow: uppercase, small caps, letter-spaced label or eyebrow class',
  V11: 'font family other than Newsreader, Libre Franklin, IBM Plex Mono',
  V13: 'fake telemetry (ops-meter, eyebrow--live)',
  V14: 'scroll reveal (data-reveal)',
  R1: 'class removed by ART-DIRECTION.md section 8',
  T1: 'deprecated alias or removed token (section 4.1)',
  M1: 'infinite animation (section 11)',
  C11: 'COPY-V2 A5 banned word',
  C12: 'em dash, exclamation mark or emoji in copy',
  G1: 'typed arrow or chevron glyph (not in the font subsets; use icon())',
  V9: 'check-mark glyph',
  V17: 'editorial affectation (drop cap, hanging punctuation, Fig. N, coordinates)',
  V23: 'badge or ribbon',
  V24: 'icon outside the seven of section 10',
  C3: 'rhetorical-question heading',
  C18: 'too long: h1 over 10 words, h2 over 8, lede over 32 words or 2 sentences, button over 5',
};

// Phrases a rule accepts. For the text rules (C11, C12, G1) the phrase is blanked out of the
// text before the rule runs; for the others a hit whose excerpt matches is dropped.
// { rule, re (with the g flag), why }
export const ALLOW = [
  { rule: 'C12', re: /Yum! Brands/g, why: 'a company name (proof.mjs logos), not an exclamation' },
];

// --- options ---------------------------------------------------------------------------------

function parseArgs(argv) {
  const o = { pages: null, css: null, cssOnly: false, htmlOnly: false, rules: null, summary: false, limit: Infinity };
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split(/=(.*)/s);
    const val = () => {
      const v = inline ?? argv[++i];
      if (v === undefined) usage(`${flag} needs a value`);
      return v;
    };
    switch (flag) {
      case '--pages': o.pages = val().split(',').map((s) => s.trim()).filter(Boolean); break;
      case '--css': o.css = val().split(',').map((s) => s.trim()).filter(Boolean); break;
      case '--css-only': o.cssOnly = true; break;
      case '--html-only': o.htmlOnly = true; break;
      case '--rules': o.rules = new Set(val().split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)); break;
      case '--summary': o.summary = true; break;
      case '--limit': o.limit = Math.max(0, Number(val()) || 0); break;
      case '-h': case '--help': usage(); break;
      default: usage(`unknown option ${argv[i]}`);
    }
  }
  if (o.pages && (!o.pages.length || o.cssOnly)) usage('--pages requires page paths and HTML checks');
  if (o.cssOnly && o.htmlOnly) usage('--css-only and --html-only exclude each other');
  if (o.rules) for (const r of o.rules) if (!RULES[r]) usage(`unknown rule ${r} (known: ${Object.keys(RULES).join(', ')})`);
  // --pages alone checks only those pages; --css alone checks only those stylesheets.
  o.doCss = !o.htmlOnly && (o.cssOnly || o.css !== null || o.pages === null);
  o.doHtml = !o.cssOnly && (o.htmlOnly || o.pages !== null || o.css === null);
  return o;
}

function usage(problem) {
  const lines = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1);
  const head = lines.slice(0, lines.findIndex((l) => !l.startsWith('//')));
  if (problem) console.error(`tells.mjs: ${problem}\n`);
  console.error(head.map((l) => l.slice(3)).join('\n'));
  process.exit(problem ? 2 : 0);
}

// --- hits ------------------------------------------------------------------------------------

const hits = [];
const TEXT_RULES = new Set(['C11', 'C12', 'G1', 'V9', 'V17']);
let opts = { rules: null };

function hit(rule, file, src, index, message, excerpt) {
  if (opts.rules && !opts.rules.has(rule)) return;
  const ex = String(excerpt ?? '').replace(/\s+/g, ' ').trim().slice(0, 90);
  if (!TEXT_RULES.has(rule) && ALLOW.some((a) => a.rule === rule && new RegExp(a.re.source, a.re.flags.replace('g', '')).test(ex))) return;
  const { line, col } = position(src, index);
  hits.push({ rule, file, line, col, message, excerpt: ex });
}

// Line starts are cached per source text.
const lineStarts = new Map();
function position(src, index) {
  let s = lineStarts.get(src);
  if (!s) {
    s = [0];
    for (let i = 0; i < src.length; i++) if (src[i] === '\n') s.push(i + 1);
    lineStarts.set(src, s);
  }
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (s[mid] <= index) lo = mid; else hi = mid - 1;
  }
  return { line: lo + 1, col: index - s[lo] + 1 };
}

// --- shared vocabulary -----------------------------------------------------------------------

const NAMED_COLOURS = new Set(('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue ' +
  'blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue ' +
  'darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid ' +
  'darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink ' +
  'deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold ' +
  'goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush ' +
  'lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey ' +
  'lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime ' +
  'limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
  'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin ' +
  'navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise ' +
  'palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue ' +
  'saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow ' +
  'springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').split(' '));
const HEX = /(^|[^\w&-])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
const COLOUR_FN = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i;
// Properties whose identifiers are never colours (names, areas, keyframes, lists).
const NON_COLOUR_PROPS = /^(font|font-family|src|content|grid-template-areas|grid-area|grid-row|grid-column|animation|animation-name|transition|transition-property|will-change|counter-reset|counter-increment|list-style|list-style-type|container|container-name|container-type|view-transition-name|quotes|unicode-range)$/;

// Deprecated aliases and removed tokens (ART-DIRECTION.md 4.1).
const DEPRECATED_TOKENS = /var\(\s*--(teal|amber|amber-hi|on-amber|violet|sky|coral|lime|orchid|shadow-[123]|inset-hi|glow-[\w-]+|ease-spring|dur-4|z-meter)\s*[,)]/;

// Ruling C1: tracked caps live only on buttons, links with arrows, nav, the status line, footer
// column heads, time and unit labels, and the letter's small print. Every selector of a rule that
// sets uppercase or positive letter-spacing must name one of these.
const TRACKED_OK = /\.btn(?![\w-])|\.btn--|bottom-bar|link-arrow|site-nav|nav-toggle|nav-jump|folio|site-header__note|mobile-menu__title|site-footer__title|__time\b|\.unit(?![\w-])|letter__write|letter__where|ledger__source|seats__front|printout__head|:root/;

// Classes section 8 removes. Eyebrows count as V6, the telemetry ones as V13.
const REMOVED_CLASSES = ['section-header', 'section-header--center', 'btn--ghost', 'chip--sm', 'tick', 'card--service', 'logo-strip--marquee'];
// The seven icons icon() draws (section 10); 'external' is its deprecated alias.
const ICONS = new Set(['arrow', 'arrow-out', 'plus', 'minus', 'menu', 'close', 'chevron', 'external']);
const ICON_FONT = /^(fa[srlbdt]?|fa-[\w-]+|bi|bi-[\w-]+|material-(icons|symbols)[\w-]*|lucide|lucide-[\w-]+|ph|ph-[\w-]+|ri-[\w-]+|glyphicon[\w-]*|ion-[\w-]+|feather|feather-[\w-]+)$/;
const classRule = (cls) => {
  if (cls === 'eyebrow--live' || /ops-meter/.test(cls)) return ['V13', `.${cls} is fake telemetry (8.1, 8.9)`];
  if (/(^|[-_])(eyebrow|kicker)($|[-_])/.test(cls)) return ['V6', `.${cls} is an eyebrow (ruling C1: no labels over headlines)`];
  if (REMOVED_CLASSES.includes(cls)) return ['R1', `.${cls} is removed (section 8)`];
  if (/(^|[-_])(badge|ribbon)($|[-_])/.test(cls)) return ['V23', `.${cls} is a badge or ribbon (V23)`];
  if (ICON_FONT.test(cls)) return ['V24', `.${cls} is an icon-font class (section 10 draws seven icons, no set)`];
  const ic = /^icon--([\w-]+)$/.exec(cls);
  if (ic && !ICONS.has(ic[1])) return ['V24', `.${cls} is not one of the seven icons (section 10)`];
  return null;
};

const FAMILIES = ['newsreader', 'libre franklin', 'ibm plex mono'];
const FALLBACK_FAMILIES = ['newsreader fallback', 'libre franklin fallback', 'plex mono fallback'];
const GENERIC = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

// --- CSS ---------------------------------------------------------------------------------------

// Same-length copy of the source with comments blanked and the insides of strings and url()
// replaced, so braces, colons and semicolons inside them never confuse the scanner, and a hex
// colour inside a string is not a hit. Newlines survive, so offsets map to the same lines.
function maskCss(src) {
  const out = src.split('');
  const blank = (a, b, ch = ' ') => { for (let k = a; k < b; k++) if (out[k] !== '\n') out[k] = ch; };
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end < 0 ? src.length : end + 2;
      blank(i, stop);
      i = stop;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      blank(i + 1, j, '_');
      i = j + 1;
    } else if (/^url\(/i.test(src.slice(i, i + 4)) && !/[\w-]/.test(src[i - 1] || '')) {
      const end = src.indexOf(')', i);
      const stop = end < 0 ? src.length : end;
      blank(i + 4, stop, '_');
      i = stop + 1;
    } else i++;
  }
  return out.join('');
}

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, ' ');

// Yields { kind: 'rule', prelude, index } for each block opener and
// { kind: 'decl', prop, value, raw, index, valueIndex, selector, atRules } for each declaration.
function* scanCss(src) {
  const m = maskCss(src);
  const stack = []; // { prelude }
  let start = 0;
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (c !== '{' && c !== '}' && c !== ';') continue;
    const seg = m.slice(start, i);
    const lead = seg.length - seg.trimStart().length;
    const segIndex = start + lead;
    if (c === '{') {
      const prelude = stripComments(src.slice(segIndex, i)).trim();
      yield { kind: 'rule', prelude, index: segIndex };
      stack.push({ prelude });
    } else if (seg.trim() && stack.length) {
      const colon = seg.indexOf(':');
      if (colon > 0) {
        const prop = seg.slice(0, colon).trim().toLowerCase();
        const vStart = start + colon + 1;
        const value = m.slice(vStart, i).trim();
        const raw = stripComments(src.slice(vStart, i)).trim();
        const rules = stack.map((s) => s.prelude);
        const selector = [...rules].reverse().find((p) => !p.startsWith('@')) || rules[rules.length - 1] || '';
        if (/^[-\w]+$/.test(prop)) yield { kind: 'decl', prop, value, raw, index: segIndex, selector, atRules: rules.filter((p) => p.startsWith('@')), inFontFace: rules.some((p) => /^@font-face\b/i.test(p)) };
      }
    }
    if (c === '}') stack.pop();
    start = i + 1;
  }
}

// The palette: every hex colour in the first :root block of 00-tokens.css, plus black and white.
function paletteSet(tokens) {
  const set = new Set(['0,0,0', '255,255,255']);
  for (const v of Object.values(tokens)) for (const m of String(v).matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) set.add(rgbKey(m[1]));
  return set;
}

function rgbKey(hex) {
  const h = hex.length === 3 || hex.length === 4 ? [...hex.slice(0, 3)].map((c) => c + c).join('') : hex.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
}

// True when every hex and rgb()/rgba() literal in the value is a palette colour.
function onPalette(value, palette) {
  for (const m of value.matchAll(/#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi)) if (!palette.has(rgbKey(m[1]))) return false;
  for (const m of value.matchAll(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/gi)) if (!palette.has(`${+m[1]},${+m[2]},${+m[3]}`)) return false;
  return !/(?<![\w-])(hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/i.test(value);
}

function readTokenValues() {
  const css = stripComments(readFileSync(TOKENS_FILE, 'utf8'));
  const root = /:root\s*\{([\s\S]*?)\}/.exec(css);
  const out = {};
  if (root) for (const t of root[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) out[t[1]] = t[2].trim();
  return out;
}

function resolveVars(value, tokens, depth = 0) {
  return value.replace(/var\(\s*--([\w-]+)\s*(?:,([^)]*))?\)/g, (whole, name, fallback) => {
    if (depth > 6) return whole;
    if (name in tokens) return resolveVars(tokens[name], tokens, depth + 1);
    return fallback !== undefined ? fallback : whole;
  });
}

const selectors = (prelude) => prelude.split(',').map((s) => s.trim()).filter(Boolean);
const everySelector = (prelude, re) => selectors(prelude).length > 0 && selectors(prelude).every((s) => re.test(s));
const IGNORED_RULE = /\[data-tells-ignore\]/;

function familiesOf(prop, raw) {
  let list = raw;
  if (prop === 'font') {
    if (GENERIC.has(raw.trim().toLowerCase()) || /^(caption|icon|menu|message-box|small-caption|status-bar)$/i.test(raw.trim())) return [];
    // the family list follows the size (and optional /line-height)
    const sizeRe = /(?:^|\s)(?:[\d.]+(?:px|r?em|%|vw|vh|ch|ex|pt)|var\(--[\w-]+\)|calc\([^)]*\)|clamp\((?:[^()]|\([^)]*\))*\)|min\([^)]*\)|max\([^)]*\)|xx-small|x-small|small|medium|large|x-large|xx-large|larger|smaller)(?:\s*\/\s*(?:[\d.]+(?:px|r?em|%)?|var\(--[\w-]+\)|normal|calc\([^)]*\)))?\s+(.+)$/i;
    const m = sizeRe.exec(raw.trim());
    if (!m) return null;
    list = m[1];
  }
  return list.split(',').map((f) => f.trim()).filter(Boolean);
}

function checkFamilies(file, src, d, tokensFile) {
  const fams = familiesOf(d.prop, d.raw);
  if (fams === null) return hit('V11', file, src, d.index, `cannot read the family list of this font shorthand; use var(--font-*)`, `${d.prop}: ${d.raw}`);
  const bad = fams.filter((f) => {
    const name = f.replace(/^['"]|['"]$/g, '').toLowerCase();
    if (GENERIC.has(name) || /^var\(--font-(display|body|mono)\)$/.test(name) || FAMILIES.includes(name)) return false;
    if (d.inFontFace && FALLBACK_FAMILIES.includes(name)) return false;
    // the token stacks may name the metric fallbacks and the generic last resorts
    if (tokensFile && (FALLBACK_FAMILIES.includes(name) || /^(georgia|times new roman|serif|arial|helvetica|sans-serif|ui-monospace|menlo|consolas|monospace)$/.test(name))) return false;
    return true;
  });
  if (bad.length) hit('V11', file, src, d.index, `font famil${bad.length > 1 ? 'ies' : 'y'} ${bad.join(', ')} not allowed here (use var(--font-display|body|mono))`, `${d.prop}: ${d.raw}`);
}

function lintCss(file) {
  const src = readFileSync(file, 'utf8');
  const name = path.basename(file);
  const tokensFile = file === TOKENS_FILE;
  const tokens = readTokenValues();
  const palette = paletteSet(tokens);
  for (const ev of scanCss(src)) {
    if (ev.kind === 'rule') {
      if (IGNORED_RULE.test(ev.prelude) && everySelector(ev.prelude, IGNORED_RULE)) continue;
      // removed and banned classes in selectors: one hit per rule per selector list
      const byRule = new Map();
      for (const cm of ev.prelude.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
        const r = classRule(cm[1]);
        if (r && !byRule.has(r[0])) byRule.set(r[0], r[1]);
      }
      for (const [rule, why] of byRule) hit(rule, file, src, ev.index, `selector uses ${why}`, ev.prelude);
      if (/::?first-letter\b/i.test(ev.prelude)) hit('V17', file, src, ev.index, '::first-letter (a drop cap, V17)', ev.prelude);
      continue;
    }
    const d = ev;
    if (IGNORED_RULE.test(d.selector) && everySelector(d.selector, IGNORED_RULE)) continue;
    const show = `${d.prop}: ${d.raw}`;
    const isCustom = d.prop.startsWith('--');
    const v = d.value; // masked: strings and url() contents blanked

    // V1 colour literals
    if (!tokensFile) {
      const offPalette = !onPalette(v, palette);
      if (HEX.test(v) && offPalette) hit('V1', file, src, d.index, 'hex colour outside the palette; add a token to 00-tokens.css', show);
      else if (COLOUR_FN.test(v) && offPalette) hit('V1', file, src, d.index, `${COLOUR_FN.exec(v)[1]}() colour outside the palette; use a token from 00-tokens.css`, show);
      else if (!NON_COLOUR_PROPS.test(d.prop) && !isCustom) {
        for (const id of v.matchAll(/(?<![\w-])([a-z]+)(?![\w(-])/gi)) {
          if (NAMED_COLOURS.has(id[1].toLowerCase())) { hit('V1', file, src, d.index, `named colour "${id[1]}"; use a token`, show); break; }
        }
      }
      for (const u of d.raw.matchAll(/url\(\s*['"]?(data:[^)]*)\)/gi)) {
        if (!onPalette(u[1].replace(/%23/gi, '#'), palette)) hit('V1', file, src, d.index, 'colour inside a data: URL is not a palette colour', show);
      }
    }

    // T1 deprecated aliases and removed tokens
    if (!tokensFile && DEPRECATED_TOKENS.test(v)) hit('T1', file, src, d.index, `deprecated token ${DEPRECATED_TOKENS.exec(v)[0].replace(/[,)]$/, ')')}`, show);

    // V2 shadows, blur, glass, gradients
    const none = /^(none|initial|inherit|unset|revert)$/i.test(v);
    if (d.prop === 'text-shadow' && !none) hit('V2', file, src, d.index, 'text-shadow (no glow)', show);
    if (/^(-webkit-)?backdrop-filter$/.test(d.prop) && !none && !everySelector(d.selector, /site-header|bottom-bar|story__caption/)) hit('V2', file, src, d.index, 'backdrop-filter (glass) outside the header, phone bar and caption pill', show);
    if (/^(-webkit-)?filter$/.test(d.prop) && /\b(blur|drop-shadow)\(/i.test(v)) hit('V2', file, src, d.index, 'filter blur()/drop-shadow()', show);
    if (/conic-gradient\(/i.test(v)) hit('V2', file, src, d.index, `${/(repeating-)?conic-gradient/i.exec(v)[0]}`, show);

    // V3 radius: retired (clean design).

    // V6 eyebrows
    const trackedOk = everySelector(d.selector, TRACKED_OK);
    if (d.prop === 'text-transform' && /uppercase/i.test(v) && !trackedOk) hit('V6', file, src, d.index, 'text-transform: uppercase outside buttons, nav and time labels (C1)', show);
    if (/^font-variant(-caps)?$/.test(d.prop) && /small-caps|all-small-caps|petite-caps|unicase|titling-caps/i.test(v)) hit('V6', file, src, d.index, 'small caps (5.4, V17)', show);
    if (d.prop === 'letter-spacing') {
      const r = resolveVars(v, tokens).trim();
      const n = /^(-?[\d.]+)(em|rem|px)?$/.exec(r);
      const num = n ? parseFloat(n[1]) : 0;
      const em = n ? (n[2] === 'px' ? num / 16 : num) : 0;
      void em;
      if (num > 0 && !trackedOk) hit('V6', file, src, d.index, `positive letter-spacing ${r} outside buttons, nav and time labels (C1)`, show);
    }

    // V11 fonts
    if (d.prop === 'font-family' || d.prop === 'font' || (tokensFile && /^--font-/.test(d.prop))) checkFamilies(file, src, d, tokensFile);
    else if (isCustom && /^--font-/.test(d.prop) && !/^var\(--font-(display|body|mono)\)$/.test(d.raw.trim())) checkFamilies(file, src, { ...d, prop: 'font-family' }, false);

    // V17 drop caps and hanging punctuation; V9 check marks drawn through content
    if (d.prop === 'initial-letter' || d.prop === '-webkit-initial-letter') hit('V17', file, src, d.index, 'initial-letter (a drop cap, V17)', show);
    if (d.prop === 'hanging-punctuation' && !none) hit('V17', file, src, d.index, 'hanging-punctuation (V17)', show);
    if (d.prop === 'content' && /\\0*27(13|14|05|17|18)|[\u2713\u2714\u2705\u2717\u2718]/i.test(d.raw)) hit('V9', file, src, d.index, 'a check mark drawn through content (V9)', show);

    // M1 infinite animation
    if (/^(-webkit-)?animation(-iteration-count)?$/.test(d.prop) && /\binfinite\b/i.test(v) && !/\b(folio-pulse|marquee-slide)\b/.test(v)) hit('M1', file, src, d.index, 'infinite animation (motion runs once and holds)', show);
  }
}

// --- HTML ----------------------------------------------------------------------------------------

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes']);
const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', middot: '·', times: '×', rarr: '→', larr: '←', excl: '!', frac12: '½', minus: '−', deg: '°', copy: '©' };

function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);/gi, (whole, ref) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return NAMED_ENTITIES[ref.toLowerCase()] ?? whole;
  });
}

// A small tokenizer: start tags (with attributes and their offsets), end tags and text runs.
function* tokens(doc) {
  const n = doc.length;
  let i = 0;
  while (i < n) {
    const lt = doc.indexOf('<', i);
    if (lt < 0) { yield { type: 'text', text: doc.slice(i), index: i }; return; }
    if (lt > i) yield { type: 'text', text: doc.slice(i, lt), index: i };
    if (doc.startsWith('<!--', lt)) { const e = doc.indexOf('-->', lt + 4); i = e < 0 ? n : e + 3; continue; }
    const next = doc[lt + 1] || '';
    if (next === '!' || next === '?') { const e = doc.indexOf('>', lt); i = e < 0 ? n : e + 1; continue; }
    if (next === '/') {
      const e = doc.indexOf('>', lt);
      yield { type: 'end', name: doc.slice(lt + 2, e < 0 ? n : e).trim().toLowerCase(), index: lt };
      i = e < 0 ? n : e + 1;
      continue;
    }
    if (!/[a-z]/i.test(next)) { yield { type: 'text', text: '<', index: lt }; i = lt + 1; continue; }
    let j = lt + 1;
    while (j < n && !/[\s/>]/.test(doc[j])) j++;
    const name = doc.slice(lt + 1, j).toLowerCase();
    const attrs = [];
    for (;;) {
      while (j < n && /[\s/]/.test(doc[j])) j++;
      if (j >= n || doc[j] === '>') break;
      let k = j + 1;
      while (k < n && !/[\s/>=]/.test(doc[k])) k++;
      const an = doc.slice(j, k).toLowerCase();
      j = k;
      while (j < n && /\s/.test(doc[j])) j++;
      let value = '', vIndex = j;
      if (doc[j] === '=') {
        j++;
        while (j < n && /\s/.test(doc[j])) j++;
        const q = doc[j];
        if (q === '"' || q === "'") { const e = doc.indexOf(q, j + 1); vIndex = j + 1; value = doc.slice(j + 1, e < 0 ? n : e); j = e < 0 ? n : e + 1; }
        else { let e = j; while (e < n && !/[\s>]/.test(doc[e])) e++; vIndex = j; value = doc.slice(j, e); j = e; }
      }
      attrs.push({ name: an, value: decode(value), index: vIndex });
    }
    const end = Math.min(n, j + 1);
    const map = new Map();
    for (const a of attrs) if (!map.has(a.name)) map.set(a.name, a);
    const selfClosing = doc[j - 1] === '/';
    yield { type: 'start', name, attrs, attr: (a) => map.get(a)?.value ?? null, attrAt: (a) => map.get(a)?.index ?? lt, index: lt, raw: doc.slice(lt, end), selfClosing };
    i = end;
    if (RAW_TEXT.has(name)) {
      const close = doc.toLowerCase().indexOf(`</${name}`, i);
      const stop = close < 0 ? n : close;
      yield { type: 'raw', name, text: doc.slice(i, stop), index: i };
      i = stop;
    }
  }
}

// A5 (COPY-V2): the banned words and phrases. Each pattern is matched case-insensitively.
const BANNED = [
  [/\bunlock(s|ed|ing)?\b/i, 'unlock'], [/\bsupercharg(e|es|ed|ing)\b/i, 'supercharge'], [/\belevat(e|es|ed|ing)\b/i, 'elevate'],
  [/\bempower(s|ed|ing|ment)?\b/i, 'empower'], [/\bseamless(ly)?\b/i, 'seamless'], [/\bleverag(e|es|ed|ing)\b/i, 'leverage'],
  [/\bstreamlin(e|es|ed|ing)\b/i, 'streamline'], [/\bgame[- ]chang(er|ers|ing)\b/i, 'game changer'],
  [/\bcutting[- ]edge\b/i, 'cutting-edge'], [/\bbleeding[- ]edge\b/i, 'bleeding-edge'], [/\brevolutioni[sz](e|es|ed|ing)\b/i, 'revolutionize'],
  [/\bnext[- ]level\b/i, 'next-level'], [/\bharness(es|ed|ing)?\b/i, 'harness'], [/\btransform(s|ed|ing|ative|ation|ations)?\b/i, 'transform(ative)'],
  [/\breimagin(e|es|ed|ing)\b/i, 'reimagine'], [/\bunleash(es|ed|ing)?\b/i, 'unleash'], [/\bskyrocket(s|ed|ing)?\b/i, 'skyrocket'],
  [/\bturbocharg(e|es|ed|ing)\b/i, 'turbocharge'], [/\brobust(ly|ness)?\b/i, 'robust'], [/\bbest[- ]in[- ]class\b/i, 'best-in-class'],
  [/\bworld[- ]class\b/i, 'world-class'], [/\bstate[- ]of[- ]the[- ]art\b/i, 'state-of-the-art'], [/\binnovati(ve|on|ons)\b/i, 'innovative'],
  [/\bturnkey\b/i, 'turnkey'], [/\bend[- ]to[- ]end\b/i, 'end-to-end'], [/\bsynerg(y|ies|istic)\b/i, 'synergy'], [/\bjourneys?\b/i, 'journey'],
  [/\bsolutions\b/i, 'solutions'], [/\bactionable insights?\b/i, 'actionable insights'], [/\bdriv(e|es|ing) results\b/i, 'drive results'],
  [/\bmov(e|es|ing) the needle\b/i, 'move the needle'], [/\bat scale\b/i, 'at scale'], [/\bin today['’]s fast[- ]paced world\b/i, "in today's fast-paced world"],
  [/\bin the age of AI\b/i, 'in the age of AI'], [/\bthe future of work\b/i, 'the future of work'], [/\bimagine a world\b/i, 'imagine a world'],
  [/\blook no further\b/i, 'look no further'], [/\bwe['’]ve got you covered\b/i, "we've got you covered"], [/\bit['’]s not just\b/i, "it's not just X, it's Y"],
  [/\bdelv(e|es|ed|ing)\b/i, 'delve'], [/\bnavigat(e|es|ed|ing) the (\w+ )?landscape\b/i, 'navigate the landscape'], [/\bfluent(ly)?\b/i, 'fluent'],
  [/\beffortless(ly)?\b/i, 'effortless'], [/\bsimply\b/i, 'simply'], [/\btruly\b/i, 'truly'], [/\bincredibly\b/i, 'incredibly'],
  [/\bmagic(al|ally)?\b/i, 'magic'], [/\bbusywork\b/i, 'busywork'], [/\b(the|quick|big|early|easy|small|fast|real|your|our|more|those|these|biggest|first)\s+wins\b/i, 'wins (as a noun)'], [/\bruns? itself\b|\brunning itself\b/i, 'running itself'],
  [/\bsells? while you sleep\b/i, 'sells while you sleep'], [/\bper[- ]seat tax\b/i, 'per-seat tax'], [/\binside your walls\b/i, 'inside your walls'],
  [/\bno surprises\b/i, 'no surprises'],
];

const TEXT_ATTRS = ['alt', 'title', 'aria-label', 'placeholder', 'aria-description'];
const COLOUR_ATTRS = new Set(['fill', 'stroke', 'stop-color', 'flood-color', 'lighting-color', 'color']);
const SVG_TELLS = new Set(['fegaussianblur', 'fedropshadow', 'radialgradient', 'lineargradient']);

// Block boundaries end a phrase. Inline tags contribute their text without adding a space.
const COPY_BLOCK = new Set(('address article aside blockquote body button caption dd details dialog div dl dt fieldset ' +
  'figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr label legend li main nav ol option p pre section ' +
  'select summary svg table td textarea th tr ul').split(' '));

function checkBanned(file, doc, text, offsetAt, where = '') {
  const plain = ALLOW.filter((a) => a.rule === 'C11').reduce((s, a) => s.replace(a.re, (m) => ' '.repeat(m.length)), text);
  for (const [re, word] of BANNED) {
    const m = re.exec(plain);
    if (m) hit('C11', file, doc, offsetAt(m.index), `banned word "${word}" (COPY-V2 A5)${where}`,
      plain.slice(Math.max(0, m.index - 40), m.index + 40));
  }
}

function checkCopyFlow(file, doc, parts) {
  let plain = '';
  const offsets = [];
  for (const { text, index } of parts) {
    for (const m of text.matchAll(/&(?:#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);|\s+|[^\s&]+|&/gi)) {
      const value = m[0].startsWith('&') ? decode(m[0]) : m[0];
      if (/^\s+$/.test(value)) {
        if (plain.endsWith(' ')) continue;
        plain += ' ';
        offsets.push(index + m.index);
      } else {
        plain += value;
        for (let i = 0; i < value.length; i++) offsets.push(index + m.index + (value === m[0] ? i : 0));
      }
    }
  }
  if (plain.trim()) checkBanned(file, doc, plain, (i) => offsets[i]);
}

function checkText(file, doc, text, index, { inCode = false, source = 'text' } = {}) {
  if (!text || !/\S/.test(text)) return;
  const decoded = decode(text);
  const plainFor = (rule) => ALLOW.filter((a) => a.rule === rule).reduce((t, a) => t.replace(a.re, (m) => ' '.repeat(m.length)), decoded);
  let plain = plainFor('C12');
  // Offsets in `plain` drift from the source where entities decode, so a hit points at the raw
  // position of the match when it can be found, else at the start of the run.
  const rawAt = (re) => index + Math.max(0, text.search(re));
  const ctx = (k) => plain.slice(Math.max(0, k - 40), k + 40);
  const where = source === 'text' ? '' : ` in ${source}`;
  // Body phrases are checked over a whole inline flow. Attributes and raw text stand alone.
  if (source !== 'text') checkBanned(file, doc, decoded, (i) => index + i, where);
  let k = plain.indexOf('\u2014');
  if (k >= 0) hit('C12', file, doc, rawAt(/\u2014|&mdash;|&#8212;|&#x2014;/i), `em dash${where} (use a colon, comma or full stop)`, ctx(k));
  if (!inCode && (k = plain.indexOf('!')) >= 0) hit('C12', file, doc, rawAt(/!|&excl;|&#33;/i), `exclamation mark${where}`, ctx(k));
  // Extended_Pictographic also holds (c), (r), TM and the arrows (G1 handles those).
  const emoji = /(?![\u00a9\u00ae\u2122\u2190-\u21ff])\p{Extended_Pictographic}/u.exec(plain);
  if (emoji) hit('C12', file, doc, index, `emoji ${emoji[0]}${where}`, ctx(emoji.index));
  plain = plainFor('G1');
  const glyph = /[\u2192\u2197\u25be]/.exec(plain);
  if (glyph) hit('G1', file, doc, index + Math.max(0, text.indexOf(glyph[0])), `typed ${glyph[0]} (not in the font subsets; draw it with icon())`, ctx(glyph.index));
  plain = plainFor('V9');
  const tick = /[\u2713\u2714\u2611\u2717\u2718]/.exec(plain);
  if (tick) hit('V9', file, doc, index + Math.max(0, text.indexOf(tick[0])), `check mark ${tick[0]}${where} (lists use en dashes, never ticks)`, ctx(tick.index));
  plain = plainFor('V17');
  const fig = /\bFig(?:ure)?\.?\s+\d+\b/.exec(plain);
  if (fig) hit('V17', file, doc, rawAt(/\bFig(?:ure)?\.?\s+\d/), `"${fig[0]}" numbering${where} (no Fig. N, 8.17)`, ctx(fig.index));
  const coord = /\d{1,3}(?:\.\d+)?\s*\u00b0\s*[NSEW]\b/.exec(plain);
  if (coord) hit('V17', file, doc, index, `map coordinates "${coord[0]}"${where} (V17)`, ctx(coord.index));
}

// V23: an element whose whole text is a badge word.
const BADGE = /^(most popular|popular|recommended|best value|best seller|bestseller|new)$/i;
const words = (t) => t.replace(/\s+/g, ' ').trim().split(' ').filter((w) => /[\p{L}\p{N}]/u.test(w));
// C18 sentences: a stop before whitespace and a capital/digit (or the end). "Co." and similar
// abbreviations, and the dots inside quotes@willwest.dev, are not boundaries.
const sentences = (t) => {
  const s = t.replace(/\s+/g, ' ').trim();
  if (!s) return 0;
  const ends = s.match(/(?<!\b(?:Co|Inc|Ltd|Mr|Ms|Dr|St|vs|e\.g|i\.e))[.!?](?=\s+["'\u201c\u2018(]?[\p{Lu}\p{N}]|\s*$)/gu) || [];
  return Math.max(1, ends.length + (/[.!?]["'\u201d\u2019)]?\s*$/.test(s) ? 0 : 1));
};
// C18 exemptions (COPY-V2 A6, C7, C10 and E8): Will's verbatim legacy lines may run long.
const C18_EXEMPT = [
  'At Domopalooza, I used Claude Code and the Domo API to audit mortgage dataflows that still ran successfully. The live fix log recorded 25 fixes across five ETLs and zero errors applying the changes.',
  "If this is the shape of the problem you have, I'd like to hear about it.",
  "Got a problem like this? I'd like to hear about it.", // COPY-V4, the closing letter on every page
  "Custom AI tools and apps that work inside the systems you already use. They go through your security review, and your team runs them when I'm done. Most projects go live in one to four weeks.", // COPY-V4 home deck, approved
  "The job is finished when the team doesn't need you.",
  'Hackathons work better than documentation.',
  'Hackathons work better than a manual.', // COPY-V4, /training/ and /services/hackathons/
  "Sitting with a customer's team in Japan beats shipping them a runbook.",
  "Sitting with a customer's team in Japan beats mailing them a manual.", // COPY-V4
  'I hit the connectors, sign-in, pipelines and access rules early instead of at the end.',
].map((l) => l.replace(/[\u2018\u2019]/g, "'"));
const c18Exempt = (text) => C18_EXEMPT.includes(text.replace(/[\u2018\u2019]/g, "'"));

function lintHtml(file) {
  const doc = readFileSync(file, 'utf8');
  const siteName = 'Will West';
  const stack = [];
  const classes = []; // class attribute per open element, parallel to stack
  let ignoreDepth = -1; // stack depth at which a data-tells-ignore subtree started
  let inBody = false;
  let codeDepth = 0;
  // Open collectors: a heading (C3, C18) or a button (C18) gathers its text until it closes.
  // Every open element also counts its text for V23 (an element whose whole text is a badge).
  const collectors = [];
  const own = []; // { depth, text, index, hasChild } per open element, for V23
  const finish = (c) => {
    const text = c.text.replace(/\s+/g, ' ').trim();
    if (c.kind === 'heading') {
      if (/\?$/.test(text) && !c.inFaq) hit('C3', file, doc, c.index, `<${c.name}> asks a question outside an FAQ (C3)`, text);
      if (c.name === 'h1' && words(text).length > 10) hit('C18', file, doc, c.index, `h1 has ${words(text).length} words (10 at most)`, text);
      if (c.name === 'h2' && words(text).length > 8 && !c18Exempt(text)) hit('C18', file, doc, c.index, `h2 has ${words(text).length} words (8 at most)`, text);
    } else if (c.kind === 'lede') {
      const n = words(text).length;
      const k = sentences(text);
      if ((n > 32 || k > 2) && !c18Exempt(text)) hit('C18', file, doc, c.index, `lede has ${n} words and ${k} sentence${k === 1 ? '' : 's'} (32 words and 2 sentences at most)`, text);
    } else if (c.kind === 'button' && words(text).length > 5) {
      hit('C18', file, doc, c.index, `button label has ${words(text).length} words (5 at most)`, text);
    }
  };
  let copyParts = [];
  for (const t of tokens(doc)) {
    if (copyParts.length && (COPY_BLOCK.has(t.name) || (t.type === 'start' && t.attr('data-tells-ignore') !== null))) {
      checkCopyFlow(file, doc, copyParts);
      copyParts = [];
    }
    if (t.type === 'start') {
      const ignoredHere = ignoreDepth >= 0;
      if (!VOID.has(t.name) && !t.selfClosing) {
        stack.push(t.name);
        classes.push(t.attr('class') || '');
        if (inBody && !ignoredHere) {
          if (own.length) own[own.length - 1].hasChild = true;
          own.push({ depth: stack.length, text: '', index: t.index });
          if (/^h[1-6]$/.test(t.name)) collectors.push({ kind: 'heading', name: t.name, depth: stack.length, text: '', index: t.index, inFaq: classes.some((c) => /faq/i.test(c)) });
          else if ((t.name === 'a' || t.name === 'button') && /(^|\s)btn(\s|$)/.test(t.attr('class') || '')) collectors.push({ kind: 'button', name: t.name, depth: stack.length, text: '', index: t.index });
          else if (/(^|\s)lede(\s|$)/.test(t.attr('class') || '')) collectors.push({ kind: 'lede', name: t.name, depth: stack.length, text: '', index: t.index });
        }
      }
      if (t.name === 'body') inBody = true;
      if (!ignoredHere && t.attr('data-tells-ignore') !== null) { ignoreDepth = stack.length - (VOID.has(t.name) || t.selfClosing ? 0 : 1); continue; }
      if (ignoredHere) continue;
      if (t.name === 'br' && inBody) copyParts.push({ text: ' ', index: t.index });
      if (t.name === 'code' || t.name === 'pre') codeDepth++;

      // the head: only the description is copy
      if (t.name === 'meta' && (t.attr('name') || '').toLowerCase() === 'description') checkText(file, doc, t.attr('content'), t.attrAt('content'), { source: 'meta description' });
      const isThemeColor = t.name === 'meta' && (t.attr('name') || '').toLowerCase() === 'theme-color';
      const isIcon = t.name === 'link' && /\bicon\b/i.test(t.attr('rel') || '');
      if (isThemeColor || isIcon) continue;

      for (const a of TEXT_ATTRS) if (t.attr(a) !== null) checkText(file, doc, t.attr(a), t.attrAt(a), { source: `${a}=""` });

      // classes
      const flagged = new Set();
      for (const cls of (t.attr('class') || '').split(/\s+/).filter(Boolean)) {
        const r = classRule(cls);
        if (r && !flagged.has(r[0])) { flagged.add(r[0]); hit(r[0], file, doc, t.index, `element uses ${r[1]}`, t.raw); }
      }
      if (!flagged.has('V13') && t.attrs.some((a) => /ops-meter/.test(a.name) || (a.name !== 'class' && /ops-meter/.test(a.value)))) hit('V13', file, doc, t.index, 'ops-meter (fake telemetry, 8.9)', t.raw);

      // inline SVG: colours, radius, blur and gradients, endless animation, fonts
      for (const a of t.attrs) {
        if (!COLOUR_ATTRS.has(a.name)) continue;
        const v = a.value.trim().toLowerCase();
        if (!v || /^(none|currentcolor|transparent|inherit|context-fill|context-stroke)$/.test(v) || /^url\(#/.test(v)) continue;
        if (/^#|^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/.test(v) || NAMED_COLOURS.has(v)) hit('V1', file, doc, a.index, `${a.name}="${a.value}" (SVG reads tokens through CSS classes, never a literal)`, t.raw);
      }
      if (SVG_TELLS.has(t.name)) hit('V2', file, doc, t.index, `<${t.name}> in inline SVG`, t.raw);
      if ((t.attr('repeatcount') || '').toLowerCase() === 'indefinite') hit('M1', file, doc, t.index, 'SVG animation repeats forever', t.raw);
      if (t.attr('font-family') !== null) {
        const fams = t.attr('font-family').split(',').map((f) => f.trim().replace(/^['"]|['"]$/g, '').toLowerCase());
        if (fams.some((f) => !FAMILIES.includes(f) && !GENERIC.has(f))) hit('V11', file, doc, t.attrAt('font-family'), `font-family="${t.attr('font-family')}"`, t.raw);
      }
    } else if (t.type === 'end') {
      const k = stack.lastIndexOf(t.name);
      if (k >= 0) { stack.length = k; classes.length = k; }
      while (collectors.length && collectors[collectors.length - 1].depth > stack.length) finish(collectors.pop());
      while (own.length && own[own.length - 1].depth > stack.length) {
        const o = own.pop();
        const txt = o.text.replace(/\s+/g, ' ').trim();
        if (!o.hasChild && BADGE.test(txt)) hit('V23', file, doc, o.index, `"${txt}" reads as a badge (V23)`, txt);
      }
      if (ignoreDepth >= 0 && stack.length <= ignoreDepth) { ignoreDepth = -1; continue; }
      if (ignoreDepth >= 0) continue;
      if ((t.name === 'code' || t.name === 'pre') && codeDepth) codeDepth--;
    } else if (t.type === 'raw') {
      if (ignoreDepth >= 0) continue;
      if (t.name === 'title') {
        // The " — Will West" separator is the generator's (build.mjs fullTitle), and a title that
        // already names Will West may lead with "Will West — ": neither is copy.
        const sep = '(?:\u2014|&mdash;|&#8212;|&#x2014;)';
        const text = t.text.replace(new RegExp(` ${sep} ${siteName}$`), '').replace(new RegExp(`^${siteName} ${sep} `), '');
        checkText(file, doc, text, t.index, { source: '<title>' });
      } else if (t.name === 'textarea') {
        checkText(file, doc, t.text, t.index, { source: 'textarea' });
      }
    } else if (t.type === 'text') {
      if (!inBody || ignoreDepth >= 0) continue;
      checkText(file, doc, t.text, t.index, { inCode: codeDepth > 0 });
      copyParts.push(t);
      const dt = decode(t.text);
      for (const c of collectors) c.text += dt;
      if (own.length) own[own.length - 1].text += dt;
    }
  }
  if (copyParts.length) checkCopyFlow(file, doc, copyParts);
}

// --- the page set --------------------------------------------------------------------------------

function sitePages(dir = ROOT, prefix = '/') {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const name = entry.name;
    if (entry.isDirectory()) {
      if (name.startsWith('.') || name === 'node_modules' || (prefix === '/' && name === 'tools')) continue;
      found.push(...sitePages(path.join(dir, name), `${prefix}${name}/`));
    } else if (entry.isFile() && name === 'index.html') found.push(prefix);
  }
  if (prefix === '/' && existsSync(path.join(ROOT, '404.html')) && !lstatSync(path.join(ROOT, '404.html')).isSymbolicLink()) found.push('/404.html');
  return found.sort();
}
const fileFor = (p) => path.join(ROOT, p.endsWith('/') ? `${p}index.html` : p);
const isGenerated = (file) => readFileSync(file, 'utf8').includes(GENERATOR);

function normalisePage(p) {
  let s = p.trim();
  if (!s.startsWith('/')) s = `/${s}`;
  if (s.endsWith('/index.html')) s = s.slice(0, -'index.html'.length);
  if (!s.endsWith('/') && !/\.html$/.test(s)) s += '/';
  return s;
}

// --- main ----------------------------------------------------------------------------------------

function main() {
  opts = parseArgs(process.argv.slice(2));
  const checked = { css: [], pages: [], skipped: [] };

  if (opts.doCss) {
    const all = readdirSync(STYLES).filter((f) => f.endsWith('.css')).sort();
    let files = all;
    if (opts.css) {
      const want = opts.css.map((f) => path.basename(f));
      const missing = want.filter((f) => !all.includes(f));
      if (missing.length) usage(`no such stylesheet in tools/site/styles: ${missing.join(', ')}`);
      files = all.filter((f) => want.includes(f));
    }
    for (const f of files) { lintCss(path.join(STYLES, f)); checked.css.push(f); }
  }

  if (opts.doHtml) {
    const all = sitePages().filter((p) => isGenerated(fileFor(p)));
    let pages = all;
    if (opts.pages) {
      pages = [];
      for (const raw of opts.pages) {
        const p = normalisePage(raw);
        if (all.includes(p)) pages.push(p);
        else checked.skipped.push(`${p} (${existsSync(fileFor(p)) ? 'not a generated page' : 'no such page; build first'})`);
      }
    }
    for (const p of pages) { lintHtml(fileFor(p)); checked.pages.push(p); }
  }

  // report
  const byRule = new Map(Object.keys(RULES).map((r) => [r, []]));
  for (const h of hits) byRule.get(h.rule).push(h);
  if (!opts.summary) {
    for (const [rule, list] of byRule) {
      for (const h of list.slice(0, opts.limit)) console.log(`${rel(h.file)}:${h.line}:${h.col}  ${rule}  ${h.message}  «${h.excerpt}»`);
      if (list.length > opts.limit) console.log(`  … ${list.length - opts.limit} more ${rule} hit(s)`);
    }
    if (hits.length) console.log('');
  }
  const scope = [
    checked.css.length ? `${checked.css.length} stylesheet(s)` : null,
    checked.pages.length ? `${checked.pages.length} generated page(s)` : null,
  ].filter(Boolean).join(' and ') || 'nothing';
  console.log(`tells: ${hits.length} hit(s) in ${scope}${opts.rules ? ` (rules ${[...opts.rules].join(', ')})` : ''}`);
  for (const [rule, list] of byRule) {
    if (opts.rules && !opts.rules.has(rule)) continue;
    const files = new Set(list.map((h) => rel(h.file)));
    console.log(`  ${rule.padEnd(4)} ${String(list.length).padStart(4)}  ${RULES[rule]}${list.length ? `  (${files.size} file${files.size > 1 ? 's' : ''})` : ''}`);
  }
  for (const s of checked.skipped) console.log(`  skipped ${s}`);
  if (checked.skipped.length || (!checked.css.length && !checked.pages.length)) process.exit(2);
  process.exit(hits.length ? 1 : 0);
}

// For tests: lint one file outside the page set and collect the hits.
export function lintFiles({ css = [], html = [], rules = null } = {}) {
  opts = { rules };
  hits.length = 0;
  for (const f of css) lintCss(f);
  for (const f of html) lintHtml(f);
  return hits.slice();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
