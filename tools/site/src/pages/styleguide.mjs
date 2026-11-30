// /styleguide/: the internal specimen of the Field Notes system (ART-DIRECTION.md 13.14; noindex,
// kept out of the sitemap). One page shows every token with its 4.2 contrast, every 5.4 type style
// with its rendered sizes at 390 / 820 / 1440, the openers A to F and S, every section 8 component
// in its rest, hover, focus and disabled states, the seven icons and the live node, the static
// figures, and the AI-tell checklist of section 3 with do and don't thumbnails.
//
// Colours, sizes and ratios are read at build time from 00-tokens.css (through scripts/contrast.mjs)
// and the checklist from ART-DIRECTION.md, so this page cannot disagree with what ships. Required
// renderers propagate named diagnostics to the build.
//
// State classes (.is-hover, .is-focus) exist only for this page. The "don't" thumbnails sit inside
// [data-tells-ignore], the one escape hatch tells.mjs allows (section 3.3), and so do the two
// checklist tables, which quote the banned patterns.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { html, raw } from '../lib/html.mjs';
import {
  button,
  linkArrow,
  sectionHead,
  meta,
  icon,
  ICON_NAMES,
  liveNode,
  chip,
  chips,
  tabs,
  faq,
  priceTable,
  priceText,
  notes,
  steps,
  ruler,
  field,
  selectField,
  textareaField,
  rangeField,
  radioCards,
  logoStrip,
  cx,
} from '../components/ui.mjs';
import * as sections from '../components/sections.mjs';
import * as proof from '../data/proof.mjs';
import { estimator, fromPrice, priceFor } from '../data/index.mjs';
import { readTokens, check, label as pairLabel } from '../../scripts/contrast.mjs';
import { scopeFigure } from '../figs/scope.mjs';
import { seatsFigure } from '../figs/seats.mjs';
import { bricksFigure } from '../figs/bricks.mjs';
import { lostMap } from '../figs/lostmap.mjs';
import { serviceFigure } from '../figs/service-figs.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SPEC = path.resolve(HERE, '../../art-direction/ART-DIRECTION.md');

// --- helpers -----------------------------------------------------------------------------------

// Required specimens fail the build with the renderer name and its diagnostic.
function specimen(name, render) {
  try {
    const out = render();
    if (!out || !String(out).trim() || /data-stub=/.test(String(out))) {
      throw new Error('expected a complete specimen');
    }
    return out;
  } catch (error) {
    throw new Error(`Style guide ${name}: ${error.message ?? error}`, { cause: error });
  }
}

// A style guide section: opener B (the h2 is a label), then its specimens.
function block(id, title, note, body, { ground = null } = {}) {
  return html`<section class="${cx('section', 'sg-block', ground && `section--${ground}`)}" id="sg-${id}" aria-labelledby="sg-${id}-title">
  <div class="container">
    ${sectionHead({ type: 'titled', title, note, id: `sg-${id}-title` })}
    ${body}
  </div>
</section>`;
}

// One specimen: a label row (name, mono note), then the component at its real size. The label row
// draws no rule, so every rule under it belongs to the component.
function sub(title, body, note = null, { className = null } = {}) {
  return html`<div class="${cx('sg-sub', className)}">
  <div class="sg-sub__head"><h3 class="sg-sub__title">${title}</h3>${note ? html`<p class="sg-sub__note">${note}</p>` : null}</div>
  <div class="sg-sub__body">${body}</div>
</div>`;
}

// Add the style guide's state classes to the nth match of `cls` in a helper's markup (index rows
// render their own <a>, so the state has to go onto the generated element).
function withStates(markup, cls, states) {
  let n = 0;
  const out = String(markup).replace(new RegExp(`class="${cls}"`, 'g'), (whole) => {
    const s = states[n++];
    return s ? `class="${cls} ${s}"` : whole;
  });
  return raw(out);
}

// Rendered px of a size token at a viewport width: clamp(a rem, b rem + c vw, d rem) or n rem.
function pxAt(value, w) {
  const v = String(value || '').trim();
  const m = /^clamp\(\s*([\d.]+)rem\s*,\s*([\d.]+)rem\s*\+\s*([\d.]+)vw\s*,\s*([\d.]+)rem\s*\)$/.exec(v);
  if (m) return Math.min(+m[4] * 16, Math.max(+m[1] * 16, +m[2] * 16 + (+m[3] * w) / 100));
  const r = /^([\d.]+)rem$/.exec(v);
  return r ? +r[1] * 16 : null;
}

function sizes(tokens, token, extra = null) {
  if (!token) return extra;
  const at = [390, 820, 1440].map((w) => pxAt(tokens[token.replace(/^--/, '')], w));
  if (at.some((x) => x === null)) return extra;
  return `${at.map((x) => Math.round(x)).join(' / ')}px`;
}

// Inline markdown from the spec: `code` and **bold**; [lint] becomes a mono tag.
function inline(text) {
  const out = [];
  const re = /`([^`]+)`|\*\*\[lint\]\*\*|\*\*([^*]+)\*\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(html`<code>${m[1]}</code>`);
    else if (m[2] !== undefined) out.push(html`<strong>${m[2]}</strong>`);
    else out.push(html`<span class="sg-lint">lint</span>`);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

// The section 3 tables, read from the spec so the checklist here is always the binding one.
function checklist(prefix) {
  let md = '';
  try { md = readFileSync(SPEC, 'utf8'); } catch { return []; }
  const rows = [];
  for (const line of md.split('\n')) {
    const m = new RegExp(`^\\|\\s*(${prefix}\\d+)\\s*\\|(.*)\\|\\s*$`).exec(line);
    if (!m) continue;
    const cells = m[2].split(' | ').map((c) => c.trim());
    if (cells.length >= 2) rows.push({ no: m[1], pattern: cells[0], test: cells.slice(1).join(' | ') });
  }
  return rows;
}

// --- tokens --------------------------------------------------------------------------------------

const COLOURS = [
  {
    title: 'Paper',
    note: 'Opaque grounds for pages, bands and figure plates.',
    tokens: [
      ['bg-0', 'paper: the page ground'],
      ['bg-1', 'paper-2: footer, inset bands'],
      ['bg-2', 'plate: figure plates, printout'],
      ['bg-3', 'tint: hovered row, pressed filter'],
      ['bg-4', 'tint-2: hover on a tinted control, ink text only'],
      ['night', 'the one dark band per page'],
    ],
  },
  {
    title: 'Ink',
    note: 'Cool near-black. Body copy is --ink-2; captions and meta --ink-3.',
    tokens: [
      ['ink-1', 'headings, strong, rules, focus ring'],
      ['ink-2', 'body copy, decks'],
      ['ink-3', 'captions, meta, mono labels'],
      ['on-night-1', 'headings on night'],
      ['on-night-2', 'body on night'],
      ['on-night-3', 'captions, table heads and form underlines on night'],
    ],
  },
  {
    title: 'Lines',
    note: '--line is decorative. --line-field is the boundary of every control and clears 3:1.',
    tokens: [
      ['line', 'hairlines: row dividers, column rules'],
      ['line-2', 'rules: section rules, table heads, masthead edge'],
      ['line-field', 'input underline, outline button border'],
      ['line-night', 'hairlines on night'],
      ['plate-edge', 'the 1px frame of a figure plate'],
      ['grid-major', 'graph paper every 80px, plates only', 'grid'],
    ],
  },
  {
    title: 'Signal',
    note: 'The only colour. Live, or do this next: at most three red marks per screen.',
    tokens: [
      ['signal', 'primary fill, live mark, link underline, red text'],
      ['signal-hi', 'primary hover'],
      ['on-signal', 'text on a red fill'],
      ['signal-night', 'red on the night band'],
      ['signal-night-hi', 'its hover'],
      ['on-signal-night', 'text on --signal-night'],
    ],
  },
];

function swatch(tokens, [name, role, kind]) {
  const chipClass = kind === 'grid' ? 'sg-swatch__chip plate sg-on--grid' : `sg-swatch__chip sg-on--${name}`;
  return html`<li class="sg-swatch">
  <div class="${chipClass}"></div>
  <p class="sg-swatch__name">--${name}</p>
  <p class="sg-swatch__value">${tokens[name]}</p>
  <p class="sg-swatch__role">${role}</p>
</li>`;
}

// Sections of the contrast table, in this order: ink text, the signal, 3:1 boundaries and focus,
// then the night band.
const PAIR_GROUPS = [
  ['ink', 'Ink on paper'],
  ['signal', 'Signal red'],
  ['marks', 'Boundaries and focus (3:1)'],
  ['night', 'The night band'],
];
const pairGroup = (r) => (r.group === 'night' ? 'night' : r.group === 'signal' ? 'signal' : r.fg === 'line-field' || r.fg === 'focus' ? 'marks' : 'ink');

// A live sample of the pair: text for a 4.5:1 pair, the mark itself for a 3:1 one.
function sample(r) {
  const bg = typeof r.bg === 'string' ? r.bg : null;
  const ground = bg ? `sg-on--${bg}` : 'plate';
  let inner = html`Aa`;
  if (r.min < 4.5) {
    if (r.fg === 'focus' || (r.fg === 'on-night-1' && bg === 'night')) inner = html`<span class="sg-sample__ring"></span>`;
    else if (r.fg === 'line-field') inner = html`<span class="sg-sample__rule"></span>`;
    else inner = html`<span class="sg-sample__mark"></span>`;
  }
  return html`<span class="${`sg-sample ${ground} sg-fg--${r.fg}`}" aria-hidden="true">${inner}</span>`;
}

function pairsTable() {
  const all = check();
  const body = [];
  for (const [key, title] of PAIR_GROUPS) {
    const rows = all.filter((r) => pairGroup(r) === key);
    if (!rows.length) continue;
    body.push(html`<tr class="sg-pairs__group"><th scope="colgroup" colspan="5">${title}</th></tr>`);
    for (const r of rows) {
    const on = typeof r.bg === 'string' ? r.bg : 'plate graph paper';
    body.push(html`<tr>
      <td class="sg-pairs__sample">${sample(r)}</td>
      <td class="sg-pairs__pair">${pairLabel(r.fg)} on ${on}</td>
      <td class="sg-pairs__ratio">${r.ratio.toFixed(2)}</td>
      <td class="sg-pairs__needs">${r.pass ? `needs ${r.min}:1` : html`<span class="sg-pairs__fail">fails ${r.min}:1</span>`}</td>
      <td class="sg-pairs__use">${r.use}</td>
    </tr>`);
    }
  }
  return html`<table class="sg-pairs">
  <caption class="visually-hidden">Contrast of every colour pair the CSS may use</caption>
  <thead><tr><th scope="col"><span class="visually-hidden">Sample</span></th><th scope="col">Pair</th><th scope="col" class="sg-pairs__ratio">Ratio</th><th scope="col">Needs</th><th scope="col">Where</th></tr></thead>
  <tbody>${body}</tbody>
</table>`;
}

// --- type ---------------------------------------------------------------------------------------

const HOME_DECK = 'Agents and custom apps, built inside your systems and through your security review, then handed to the team that will run them. Most scopes reach production in one to four weeks.';

const TYPE = [
  { name: 'Home H1', cls: '.display', token: '--text-hero', spec: 'Newsreader 400 · 1.04 · −0.03em · max 16ch', sample: () => html`<p class="display">I build AI where your data already lives.</p>` },
  { name: 'Service H1', cls: '.h1', token: '--text-display', spec: 'Newsreader 400 · 1.04 · −0.03em · max 15ch', sample: () => html`<p class="h1">I build your website and keep it running.</p>` },
  { name: 'h2', cls: '.h2', token: '--text-3xl', spec: 'Newsreader 400 · 1.06 · −0.022em · max 18ch', sample: () => html`<p class="h2">Every service starts with a published price.</p>` },
  { name: 'Poster numeral', cls: '.poster', token: '--text-poster', spec: 'Newsreader 300 tabular · 0.8 · −0.04em · one per page', sample: () => html`<p class="poster">67</p>` },
  { name: 'Ledger figure', cls: '.stat__value', token: '--text-stat', spec: 'Newsreader 300 tabular · 0.95 · unit at 0.4em, roman', sample: () => html`<p><span class="stat__value">25</span><span class="stat__unit">fixes</span></p>` },
  { name: 'Story headline, nameplate', cls: '.headline', token: '--text-2xl', spec: 'Newsreader 400 · 1.1 · −0.015em', sample: () => html`<p class="headline">Five agents, built live inside a CEO keynote</p>` },
  { name: 'h3, FAQ question', cls: '.h3', token: '--text-xl', spec: 'Newsreader 400 · 1.15 · −0.01em', sample: () => html`<p class="h3">What does a website cost?</p>` },
  { name: 'Index name', cls: '.idx__name', token: null, px: '22 / 23 / 24px', spec: 'Newsreader 400 · 1.15 · −0.01em (55-sections.css)', sample: () => html`<p class="sg-t-index">Website build &amp; management</p>` },
  { name: 'Deck, lede', cls: '.lede', token: '--text-deck', spec: 'Newsreader 400 · 1.4 · --ink-2 · max 36ch', sample: () => html`<p class="lede">${HOME_DECK}</p>` },
  { name: 'Price', cls: '.price', token: '--text-price', spec: 'Newsreader 500 tabular · nowrap · /mo in mono 12', sample: () => html`<p class="sg-row">${priceText(priceFor('launch-site').priceLabel)}${priceText(priceFor('managed-site').priceLabel)}</p>` },
  { name: 'Large price', cls: '.price--lg', token: '--text-price-lg', spec: 'Newsreader 400 tabular · 1.05 · the cost block only', sample: () => html`<p>${priceText(priceFor('mvp-build').priceLabel, { lg: true })}</p>` },
  { name: 'Body', cls: 'body', token: '--text-base', spec: 'Libre Franklin 400 · 1.6 · --ink-2 · max 62ch', sample: () => html`<p class="measure">Discovery, executive rooms and carrying a number are where I started, and why I'm useful in the room before anyone opens an editor. <strong>Emphasis in body is Franklin 600.</strong> An inline link reads <a href="#sg-type">like this</a>.</p>` },
  { name: 'Long-form body', cls: '.prose', token: '--text-lg', spec: 'Libre Franklin 400 · 1.65 · 62ch', sample: () => html`<div class="prose"><p>Two mortgage dataflows ran without an error and still produced wrong numbers. Eleven branches of one rule tested the same value, and a filter written as "Prinicial residence" dropped every matching record.</p></div>` },
  { name: 'Small body, list rows', cls: '.small', token: '--text-sm', spec: 'Libre Franklin 400 · 1.5', sample: () => html`<p class="small">Tested on phone, tablet and desktop</p>` },
  { name: 'Nav, buttons, text links', cls: '.btn, .link-arrow', token: null, px: '15 to 16px', spec: 'Libre Franklin 500 · 1.2 · +0.005em on buttons', sample: () => html`<p class="sg-t-nav">Services · Work · Replace SaaS · Partners · Pricing</p>` },
  { name: 'Mono meta, captions', cls: '.meta', token: '--text-mono', spec: 'IBM Plex Mono 400 · 1.5 · --ink-3 · never uppercase or tracked', sample: () => html`<p class="meta"><b class="sg-swatch__name">Phoenix, Arizona</b> · Usually replies same day</p>` },
  { name: 'Units, times, lead times', cls: '.unit', token: '--text-xs', spec: 'IBM Plex Mono 400 · 1.4', sample: () => html`<p class="unit">2–3 weeks · ½–1 day · 39 min</p>` },
  { name: 'Drawing annotations', cls: '.annot', token: '--text-drawing', spec: 'IBM Plex Mono 400 · 1.3 · never below 11px on screen', sample: () => html`<p class="annot">6 weeks · 4 weeks · 2 weeks · 1 week · 1 day</p>` },
  { name: 'Wordmark', cls: '.site-header wordmark', token: null, px: '22 / 24 / 24px', spec: 'Newsreader 500 · 1 · −0.02em · no mark (20-layout.css)', sample: () => html`<p class="sg-t-wordmark">Will West</p>` },
  { name: 'Italic', cls: 'salutation, signature, titles of works', token: null, px: '22px and up', spec: 'Newsreader italic 400 · titles of works, the salutation, the signature, the credits label only', sample: () => html`<p class="sg-t-italic">To whoever owns the problem,</p><p class="sg-t-italic"><i>From Dashboards to Digital Operators</i></p>` },
];

// --- page ---------------------------------------------------------------------------------------

export default {
  path: '/styleguide/',
  title: 'Style guide',
  description: 'Internal specimen of the Field Notes design system: tokens, type, openers, every component state, icons, figures and the AI-tell checklist.',
  noindex: true,
  render(ctx) {
    const data = ctx.data || {};
    const tokens = readTokens();
    const services = data.services || [];
    const pricing = data.pricing || [];
    const byKey = (k) => pricing.find((p) => p.key === k);
    const entryRows = services.map((s) => byKey(s.pricingKeys[0])).filter(Boolean);
    const short = Object.fromEntries(services.map((s) => [s.slug, s.short || s.name]));
    const rowsFor = (slug) => (typeof data.pricingForService === 'function' ? data.pricingForService(slug) : pricing.filter((p) => p.service === slug));
    const callLabel = typeof data.callLabel === 'function' ? data.callLabel : (n = 'a call') => `Set up ${n}`;
    const allGuarantees = data.guarantees || [];
    const photos = data.photos || proof.photos || [];
    const photo = (key) => photos.find((p) => p.key === key);

    const contents = [
      ['colour', 'Colour'],
      ['type', 'Type'],
      ['space', 'Space, rules, radius'],
      ['openers', 'Openers'],
      ['actions', 'Buttons and links'],
      ['icons', 'Icons'],
      ['tables', 'Tables and notes'],
      ['credits', 'Credits'],
      ['sheets', 'Steps, ruler, captions'],
      ['disclosure', 'FAQ, tabs, filters'],
      ['forms', 'Forms'],
      ['night', 'Night band'],
      ['sections', 'Shared sections'],
      ['figures', 'Figures'],
      ['tells', 'AI-tell checklist'],
    ];

    const intro = html`<section class="section section--tight sg-block" aria-labelledby="sg-title">
  <div class="container sg-intro">
    ${meta('Internal · not indexed · Art Direction v2, Field Notes')}
    <h1 class="h1" id="sg-title">Style guide</h1>
    <p class="lede">Every token, type style, component and figure of the Field Notes system, with each state shown at once. Colours, sizes and ratios are read from the token file when the site builds.</p>
    <nav aria-label="Style guide sections">
      <ul class="sg-contents" role="list">${contents.map(([id, label]) => html`<li><a href="#sg-${id}">${label}</a></li>`)}</ul>
    </nav>
  </div>
</section>`;

    // Colour (section 4) ----------------------------------------------------------------------
    const colour = block('colour', 'Colour', 'Section 4 · read from 00-tokens.css', [
      ...COLOURS.map((g) => sub(g.title, html`<ul class="sg-swatches" role="list">${g.tokens.map((t) => swatch(tokens, t))}</ul>`, g.note)),
      sub('Contrast of every pair the CSS may use', pairsTable(), 'Section 4.2 · computed by scripts/contrast.mjs at build time · no red text on --bg-1'),
    ]);

    // Type (section 5.4) ----------------------------------------------------------------------
    const type = block('type', 'Type', 'Section 5.4 · sizes at 390 / 820 / 1440', html`<ol class="sg-specimens" role="list">
  ${TYPE.map((t) => html`<li class="sg-specimen">
    <div class="sg-specimen__spec">
      <p class="meta sg-specimen__name">${t.name}</p>
      <p class="unit">${t.cls}${t.token ? ` · ${t.token}` : ''}</p>
      <p class="unit">${sizes(tokens, t.token, t.px)}</p>
      <p class="unit">${t.spec}</p>
    </div>
    <div class="sg-specimen__sample">${t.sample()}</div>
  </li>`)}
</ol>`);

    // Space, rules, radius (section 6) ----------------------------------------------------------
    const SPACE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32];
    const space = block('space', 'Space, rules, radius', 'Section 6 · a 4px grid', [
      sub('Spacing scale', html`<ul class="sg-space" role="list">${SPACE.map((n) => html`<li><span class="unit">--space-${n} · ${tokens[`space-${n}`]}</span><svg width="${n * 4}" height="10" aria-hidden="true" focusable="false"><rect class="sg-bar" width="${n * 4}" height="10"/></svg></li>`)}</ul>`, `Section padding ${tokens['section-y']} · tight ${tokens['section-y-tight']}`),
      sub('Rules', html`<ul class="sg-rules" role="list">
  <li><span class="unit">Hairline · 1px --line · row dividers, column rules</span><div class="sg-rule--hair"></div></li>
  <li><span class="unit">Rule · 1px --line-2 · openers, table heads, the masthead edge</span><div class="sg-rule--rule"></div></li>
  <li><span class="unit">Heavy rule · 2px --line-2 · the top of an index, a ledger, a rate card, the FAQ</span><div class="sg-rule--heavy"></div></li>
  <li><span class="unit">Double rule · 1px, 3px gap, 1px · the closing letter only</span><div class="sg-rule--double"></div></li>
</ul>`),
      sub('Radius and depth', html`<div class="sg-radius">
  <div class="sg-radius__box sg-radius__box--control"><span class="unit">2px · controls</span></div>
  <div class="sg-radius__box"><span class="unit">0 · everything else</span></div>
</div>`, 'No shadows anywhere. Depth comes from rules, grounds and photographs.'),
      sub('Figure plate', html`<div class="plate sg-plate" role="presentation"></div>`, 'Section 8.5 · .plate: --bg-2, graph paper every 16px and 80px, a 1px --plate-edge frame, square. Drawings only, never text blocks.'),
    ]);

    // Openers (7.3) ------------------------------------------------------------------------------
    const openers = block('openers', 'Openers', 'Section 7.3 · never the same twice in a row', [
      sub('A · Running head', sectionHead({ type: 'running', label: 'Services', note: 'Prices fixed in writing before work starts', title: 'Every service starts with a published price.', lede: 'Send a line about your project and a written, fixed quote comes back within 24 hours. I read every message myself.', level: 4 }), "sectionHead({ type: 'running' }) · at most three per page"),
      sub('B · Headline on the rule', sectionHead({ type: 'titled', title: 'Recent work', note: 'Built at Domo and through independent consulting.', level: 4 }), "sectionHead({ type: 'titled' }) · the h2 is a label"),
      sub('C · Poster', html`<div class="sg-poster">
  <p class="sg-poster__figure"><span class="poster">${services.length}</span></p>
  <div class="sg-poster__text"><p class="h2">Services and prices</p><p class="small muted">The numeral stands on a 1px rule, the h2 beside it. One per page at most.</p></div>
</div>`, 'A page composition, not a helper'),
      sub('D · Band', html`<div class="section--band sg-band-spec"><p class="h2">Training and hackathons</p><p class="lede">The ground changes and there is no rule. The h2 sits right under the band's top padding.</p></div>`, 'An inset band or the night band (below)'),
      sub('E · Letter', html`<div class="sg-letter"><p class="sg-letter__to">To whoever owns the problem,</p><p class="h2">If this is the shape of the problem you have, I'd like to hear about it.</p></div>`, 'The closing letter only (ctaBand, 8.14; the real one ends this page)'),
      sub('F · Credits', sectionHead({ type: 'credits', label: "Who I've built for", note: data.logosNote || 'Built at Domo and through independent consulting.', level: 4 }), "sectionHead({ type: 'credits' })"),
      sub('S · Sidebar head', html`<div class="sg-sidebar">
  <div><p class="h2">What it costs</p><p class="lede">Published ranges. Your scope gets one fixed price, in writing, before work starts.</p></div>
  <div>${priceTable(rowsFor('websites'), { caption: 'Websites prices' })}</div>
</div>`, 'The label h2 in cols 1 to 4; the right column brings its own 2px rule'),
    ]);

    // Buttons and links (8.2) ------------------------------------------------------------------
    const states = (variant, label) => {
      const ic = variant === 'outline' ? null : undefined;
      return html`<div class="sg-row">
  ${button({ label, variant, href: '#sg-actions', icon: ic })}
  ${button({ label: 'Hover', variant, className: 'is-hover', icon: ic })}
  ${button({ label: 'Focus', variant, className: 'is-focus', icon: ic })}
  ${button({ label: 'Disabled', variant, attrs: { disabled: true }, icon: ic })}
</div>`;
    };
    const actions = block('actions', 'Buttons and links', 'Section 8.2 · one primary per block', [
      sub('Primary', states('primary', callLabel('a 20-minute call')), '--signal fill, 52px · the arrow nudges 3px on hover'),
      sub('Outline', states('outline', 'Pricing'), 'The bottom bar "Pricing" and the estimator\'s second step only'),
      sub('Sizes', html`<div class="sg-row">
  ${button({ label: callLabel(), variant: 'primary', size: 'sm', href: '#sg-actions' })}
  ${button({ label: 'Start your site', variant: 'primary', href: '#sg-actions' })}
  ${button({ label: callLabel('a 20-minute call'), variant: 'primary', size: 'lg', href: '#sg-actions' })}
</div>`, 'sm 44px (masthead) · md 52px · lg 60px (letter)'),
      sub('Block', html`<div class="sg-narrow">${button({ label: callLabel('a 20-minute call'), variant: 'primary', block: true, href: '#sg-actions' })}</div>`, 'Full width: the bottom bar and the phone hero'),
      sub('Text links', html`<div class="sg-row">
  ${linkArrow({ label: 'See prices', href: '/pricing/' })}
  ${linkArrow({ label: 'Hover', href: '#sg-actions', className: 'is-hover' })}
  ${linkArrow({ label: 'Focus', href: '#sg-actions', className: 'is-focus' })}
  ${linkArrow({ label: 'Watch the keynote', href: 'https://www.youtube.com/' })}
  ${linkArrow({ label: 'Read the audit', href: '#sg-actions', quiet: true })}
</div>`, 'Internal arrow · external arrow-out with rel="noopener" · quiet keeps a hairline until hover'),
      sub('Inline link in body', html`<p class="measure">The fix log is reset as a real table on <a href="#sg-actions">the audit page</a>, typo included. Ink text, a 1px red underline at 4px; visited is unchanged.</p>`),
      sub('On an inset band', html`<div class="section--band sg-ground">
  <div class="sg-row">${button({ label: callLabel('a 20-minute call'), variant: 'primary', href: '#sg-actions' })}${linkArrow({ label: 'See all prices', href: '/pricing/' })}</div>
  <p class="small">Red stays a mark on --bg-1: fills and underlines, never text.</p>
</div>`),
    ]);

    // Icons (section 10) ----------------------------------------------------------------------
    const ICON_USE = {
      arrow: 'internal links, buttons',
      'arrow-out': 'external links',
      plus: 'FAQ, closed',
      minus: 'FAQ, open',
      menu: 'nav toggle, two hairlines',
      close: 'menu open state',
      chevron: 'select fields',
    };
    const icons = block('icons', 'Icons', 'Section 10 · seven glyphs and one mark, no icon set', html`<ul class="sg-icons" role="list">
  ${ICON_NAMES.map((n) => html`<li class="sg-icon"><span class="sg-icon__big">${icon(n)}</span><span class="sg-icon__at">${icon(n)}<span class="meta">${n}</span></span><span class="unit">${ICON_USE[n]}</span></li>`)}
  <li class="sg-icon"><span class="sg-icon__big">${liveNode()}</span><span class="sg-icon__at">${liveNode()}<span class="meta">live node</span></span><span class="unit">the favicon and the scope's hot node</span></li>
</ul>`);

    // Tables and notes (8.7) --------------------------------------------------------------------
    const tables = block('tables', 'Tables and notes', 'Section 8.7 · one head style for every table', [
      sub('Rate card, entry offers, beside the guarantees', html`<div class="sg-sidebar">
  <div>${notes(allGuarantees)}</div>
  ${priceTable(entryRows, { caption: 'Starting offers, with time and price', columns: ['service', 'offer', 'time', 'price'], labels: { offer: 'Starting offer' }, serviceNames: short, markBuilds: true })}
</div>`, 'priceTable({ columns, markBuilds }) and notes(guarantees) · the red 1 marks the Day-1 checkpoint'),
      sub('Full rate rows for one service', priceTable(rowsFor('forward-deployed-engineering'), { caption: 'Forward deployed engineering prices', markBuilds: true }), 'priceTable(rows): offer, what it is, time, price · stacked rows below 48em'),
      sub('Included lists', priceTable(rowsFor('ai-training'), { caption: 'AI training prices', columns: ['offer', 'includes', 'time', 'price'] }), "columns: ['offer', 'includes', 'time', 'price']"),
      sub('Guarantees on an inset band', html`<div class="section--band sg-ground">${notes(allGuarantees.slice(0, 2))}</div>`, 'The numerals turn ink on --bg-1 (no red text there)'),
    ]);

    // Credits (8.11) ---------------------------------------------------------------------------
    const credits = block('credits', 'Credits', 'Section 8.11 · grouped by industry, sized optically', logoStrip(data.logos || [], { industries: data.industries, label: "Who I've built for", note: data.logosNote, level: 3, id: 'sg-credits-head' }));

    // Steps, ruler, captions (8.15 to 8.17) ----------------------------------------------------
    const web = services.find((s) => s.slug === 'websites') || services[0] || {};
    const rulerData = proof.ruler && Array.isArray(proof.ruler.marks) ? proof.ruler : { marks: data.process || [], label: 'How fast a build moves', caption: 'Drawn to a log scale, minutes to weeks.' };
    const podium = photo('podium');
    const sheets = block('sheets', 'Steps, ruler, captions', 'Sections 8.15 to 8.17', [
      sub('Steps', steps(web.steps || []), 'steps(items): an instruction sheet, never circles on a line (V22)'),
      sub('Ruler', ruler(rulerData), 'ruler(proof.ruler): a log scale, ticks every 2.5% · vertical below 48em'),
      podium ? sub('Caption', html`<figure class="sg-narrow"><img src="${podium.src}" alt="${podium.alt}" width="${podium.width}" height="${podium.height}" loading="lazy" decoding="async"><figcaption>${specimen('caption', () => sections.caption(podium.caption))}</figcaption></figure>`, 'figcaption: mono 13, the first phrase in ink, 10px under the image, no "Fig. N"') : null,
      sub('Photo pair', specimen('photoBand', () => sections.photoBand(['workshop', 'training'].map(photo).filter(Boolean))), 'photoBand() · 4:5 side by side; phones put the second at 78%, right-aligned'),
    ]);

    // FAQ, tabs, filters (8.18 to 8.20) ------------------------------------------------------
    const tabItems = services
      .filter((s) => rowsFor(s.slug).length)
      .map((s) => ({ id: s.slug, label: s.short || s.name, panel: priceTable(rowsFor(s.slug), { caption: `${s.name} prices`, markBuilds: true }) }));
    const categoryLabels = data.workCategoryLabels || {};
    const active = typeof data.activeWorkCategories === 'function' ? data.activeWorkCategories() : data.workCategories || [];
    const count = (c) => (data.work || []).filter((w) => (w.categories || []).includes(c)).length;
    const disclosure = block('disclosure', 'FAQ, tabs, filters', 'Sections 8.18 to 8.20', [
      sub('FAQ', faq((web.faq || []).slice(0, 3), { open: [0] }), 'Native details · a plus, then a red minus when open'),
      sub('FAQ states', html`<div class="faq"><details class="faq__item"><summary class="faq__q is-hover"><span class="faq__q-text">Hover</span>${icon('plus')}${icon('minus')}</summary><div class="faq__a"><p>Answer.</p></div></details><details class="faq__item"><summary class="faq__q is-focus"><span class="faq__q-text">Keyboard focus</span>${icon('plus')}${icon('minus')}</summary><div class="faq__a"><p>Answer.</p></div></details></div>`),
      tabItems.length ? sub('Tabs', tabs({ id: 'sg-tabs', label: 'Prices by service', items: tabItems, panelLevel: 4 }), 'Serif labels over a 1px rule · phones scroll the rail, with a next-tab button · 48 to 64em: a ruled four-column index') : null,
      sub('Tab states', tabs({
        id: 'sg-tabstates',
        label: 'Tab states',
        panelLevel: 4,
        items: [
          { id: 'selected', label: 'Selected', panel: html`<p class="small">The selected tab: ink, with a 2px underline on the rule.</p>` },
          { id: 'hover', label: 'Hover', className: 'is-hover', panel: html`<p class="small">Hover.</p>` },
          { id: 'focus', label: 'Focus', className: 'is-focus', panel: html`<p class="small">Focus.</p>` },
          { id: 'rest', label: 'Rest', panel: html`<p class="small">Rest.</p>` },
        ],
      })),
      sub('Filters', chips([
        chip({ label: 'All', count: (data.work || []).length }, { as: 'button', pressed: true }),
        ...active.map((c) => chip({ label: categoryLabels[c] || c, count: count(c) }, { as: 'button', pressed: false })),
        chip({ label: 'Hover' }, { as: 'button', pressed: false, className: 'is-hover' }),
        chip({ label: 'Focus' }, { as: 'button', pressed: false, className: 'is-focus' }),
      ], { label: 'Filter work' }), 'chips([chip(…)]) · aria-pressed · counts as superscripts'),
    ]);

    // Forms (8.21) -------------------------------------------------------------------------------
    const topics = services.map((s) => ({ value: s.slug, label: s.name }));
    const securityAddon = (key) => priceText(`+$${estimator.security[key].toLocaleString('en-US')}`);
    const managed = byKey('managed-site');
    const forms = block('forms', 'Forms', 'Section 8.21 · an underline, a mono label, no box', [
      sub('Fields', html`<div class="sg-form">
  ${field({ id: 'sg-name', label: 'Name', autocomplete: 'name', required: true })}
  ${field({ id: 'sg-email', label: 'Email', type: 'email', autocomplete: 'email', inputmode: 'email', required: true, note: 'A written, fixed quote comes back within 24 hours.' })}
  ${field({ id: 'sg-company', label: 'Company', optional: true, placeholder: 'Placeholder in --ink-3' })}
  ${selectField({ id: 'sg-topic', label: 'Topic', placeholder: 'Choose a service', options: topics })}
  ${field({ id: 'sg-hover', label: 'Hover', value: 'Third Strand Coffee Co.', attrs: { class: 'is-hover' } })}
  ${field({ id: 'sg-focus', label: 'Focus', value: 'Glendale, Arizona', attrs: { class: 'is-focus' } })}
  ${field({ id: 'sg-error', label: 'Email', type: 'email', value: 'will.willwest.dev', error: 'Add the @ between the name and the domain.' })}
  ${field({ id: 'sg-disabled', label: 'Disabled', value: 'Not editable', disabled: true })}
  <div class="sg-form__wide">${textareaField({ id: 'sg-build', label: 'What are you trying to build?', rows: 4, required: true })}</div>
  <div class="sg-form__wide">${rangeField({ id: 'sg-seats', label: 'Seats you pay for', min: 0, max: 500, step: 5, value: 120, valueText: '120 seats', scale: ['0', '500'] })}</div>
</div>`, 'required is a word, not an asterisk · the error starts with "Fix:"'),
      sub('Option rows', html`<div class="sg-form">
  <div class="sg-form__wide">${radioCards({
    id: 'sg-security',
    legend: 'Security review',
    columns: 3,
    required: true,
    options: [
      { value: 'light', title: 'Light', meta: securityAddon('light'), checked: true },
      { value: 'standard', title: 'Standard', meta: securityAddon('standard'), className: 'is-hover' },
      { value: 'regulated', title: 'Regulated', text: 'Banking, insurance, health or education', meta: securityAddon('regulated'), className: 'is-focus' },
    ],
    note: 'Checked, hover and focus, left to right.',
  })}</div>
  <div class="sg-form__wide">${radioCards({
    id: 'sg-addons',
    legend: 'Add after launch',
    type: 'checkbox',
    columns: 2,
    options: [
      { value: 'managed', title: 'Managed site', text: 'Hosting and security updates, edits on request', meta: managed ? priceText(managed.priceLabel) : null, checked: true },
      { value: 'none', title: 'Unavailable option', text: 'Disabled', disabled: true },
    ],
    error: 'Pick at least one, or skip this step.',
  })}</div>
</div>`, 'Ruled rows, not cards: an 18px ring; selected is a red disc in a ring of the ground'),
      sub('On an inset band', html`<div class="section--band sg-ground sg-form">
  ${field({ id: 'sg-band-email', label: 'Email', type: 'email', value: 'will.willwest.dev', error: 'Add the @ between the name and the domain.' })}
  ${selectField({ id: 'sg-band-users', label: 'Who will use it?', options: [{ value: 'team', label: 'One team' }, { value: 'company', label: 'The whole company' }, { value: 'customers', label: 'Your customers' }] })}
</div>`, 'No red text on --bg-1: the error is ink and a 2px red rule carries the mark'),
    ]);

    // The one night band (opener D, 8.1 .section--night) --------------------------------------
    const night = html`<section class="section section--night sg-block" id="sg-night" aria-labelledby="sg-night-title">
  <div class="container">
    <div class="sg-sub">
      ${meta('Opener D · .section--night · one per page, never by the footer')}
      <h2 class="h2" id="sg-night-title">The build-versus-buy line moved.</h2>
      <p class="lede">Components re-read the tokens on night: ink becomes --on-night-*, red becomes --signal-night and focus turns light.</p>
    </div>
    ${sub('Buttons and links', html`<div class="sg-row">
  ${button({ label: 'Run your numbers', variant: 'night', href: '#sg-night' })}
  ${button({ label: 'Hover', variant: 'night', className: 'is-hover' })}
  ${button({ label: 'Focus', variant: 'night', className: 'is-focus' })}
  ${button({ label: 'Pricing', href: '#sg-night' })}
  ${linkArrow({ label: 'Run your numbers', href: '#sg-night' })}
</div>`, 'btn--night · the outline secondary · the text link')}
    ${sub('Form on night', html`<div class="sg-form">
  ${field({ id: 'sg-night-tools', label: 'Tools you pay for', type: 'number', value: '6', inputmode: 'numeric' })}
  ${field({ id: 'sg-night-focus', label: 'Focus', value: '40', attrs: { class: 'is-focus' } })}
  ${field({ id: 'sg-night-error', label: 'Monthly cost per seat', value: 'forty', error: 'Enter a number of dollars.' })}
  ${rangeField({ id: 'sg-night-seats', label: 'Seats you pay for', min: 0, max: 500, step: 5, value: 80, valueText: '80 seats', scale: ['0', '500'] })}
</div>`, 'Underline --on-night-3 (6.61:1) · focus --on-night-1')}
    ${sub('Figure on night', specimen('bricksFigure', () => bricksFigure({ surface: 'night', scene: false })), '12.2 · the home SaaS band and the SaaS service page')}
  </div>
</section>`;

    // Shared sections (sections.mjs, WS3) -----------------------------------------------------
    const nameplates = (data.partners || []).map((p) => html`<li>${specimen('partnerCard', () => sections.partnerCard(p, { cta: 'page' }))}</li>`);
    const firstWork = (data.work || [])[0];
    const fixLog = proof.printout;
    const ledgerRows = Array.isArray(proof.ledger) && proof.ledger.length ? proof.ledger : (data.stats || []).slice(0, 4);
    const sectionsBlock = block('sections', 'Shared sections', 'sections.mjs (WS3) · 8.4, 8.6, 8.8, 8.12, 8.13, 8.22', [
      sub('Contents index', specimen('serviceIndex', () => sections.serviceIndex(ctx, { variant: 'home' })), '8.4 · .idx--home · one link per row'),
      sub('Index row states', html`<div class="sg-states">${specimen('serviceIndex', () => withStates(sections.serviceIndex(ctx, { variant: 'home', slugs: ['websites', 'forward-deployed-engineering', 'agentic-workflows'] }), 'idx__row', [null, 'is-hover', 'is-focus']))}</div>`, 'Rest, hover and keyboard focus: --bg-3, the number turns red, the name gets a red underline'),
      sub('Contents index, sheet', specimen('serviceIndex', () => sections.serviceIndex(ctx, { variant: 'sheet', slugs: ['websites', 'consulting'] })), '.idx--sheet · the services hub'),
      sub('Contents index, compact', specimen('relatedServices', () => sections.relatedServices(['agentic-workflows', 'saas-replacement'])), '.idx--compact · related services'),
      sub('Sign-off', specimen('signoff', () => sections.signoff(ctx)), '8.6 · under the hero CTA'),
      sub('Offer columns', specimen('priceCards', () => sections.priceCards(rowsFor('forward-deployed-engineering').slice(0, 2))), '8.8 · the service cost block'),
      sub('Ledger', specimen('proofBand', () => sections.proofBand(ledgerRows)), "8.12 · stat({ as: 'row' }) rows: figure, what it counts, source"),
      sub('Printout', specimen('printout', () => (fixLog && fixLog.rows
        ? sections.printout(fixLog.rows, { prompt: fixLog.prompt, title: fixLog.title, tally: fixLog.tally, caption: fixLog.caption })
        : null)), '8.13 · the fix log, transcribed verbatim, typos included'),
      firstWork ? sub('Story', specimen('workCard', () => sections.workCard(firstWork, { variant: 'plain' })), '8.22 · workCard()') : null,
      nameplates.length ? sub('Nameplates', html`<ul class="nameplates" role="list">${nameplates}</ul>`, '8.22 · partnerCard() · never a logo') : null,
    ]);

    // Figures (8.5, section 12, 13.4) ----------------------------------------------------------
    const consulting = services.find((s) => s.slug === 'consulting');
    const figures = block('figures', 'Figures', 'Section 12 · each drawing on a .plate', [
      sub('Service scope, wide', html`<div class="sg-scroll" data-qa-ignore="overflow"><div class="sg-wide">${specimen('scopeFigure', () => scopeFigure(ctx, { scene: false }))}</div></div>`, 'Containers 680px and up · on a phone it scrolls sideways inside its frame'),
      sub('Service scope, narrow', html`<div class="sg-narrow">${specimen('scopeFigure', () => scopeFigure(ctx, { scene: false }))}</div>`, 'Containers under 680px · the numbered legend sits under the plate'),
      sub('200 seats', specimen('seatsFigure', () => seatsFigure(ctx, { scene: false })), '12.3 · hover a tier and the other seats dim'),
      sub('Bricks on paper', specimen('bricksFigure', () => bricksFigure({ surface: 'paper' })), '12.2 · the /replace/ hero'),
      sub('Lost map', specimen('lostMap', () => lostMap(ctx, { scene: false })), '12.4 · the 404 page'),
      consulting ? sub('A service figure', specimen('serviceFigure', () => serviceFigure(ctx, consulting)), '13.4 · consulting, two weeks') : null,
    ]);

    // The AI-tell checklist (section 3) -------------------------------------------------------
    const vRows = checklist('V');
    const cRows = checklist('C');
    const checkTable = (rows, cap) => html`<table class="sg-checks">
  <caption class="visually-hidden">${cap}</caption>
  <colgroup><col class="sg-checks__no"><col class="sg-checks__pattern"><col></colgroup>
  <thead><tr><th scope="col">No.</th><th scope="col">Banned pattern</th><th scope="col">Fails if</th></tr></thead>
  <tbody>${rows.map((r) => html`<tr><th scope="row">${r.no}</th><td>${inline(r.pattern)}</td><td>${inline(r.test)}</td></tr>`)}</tbody>
</table>`;
    const thumb = (kind, body) => html`<div class="${`sg-thumb sg-thumb--${kind}`}"${kind === 'dont' ? raw(' data-tells-ignore') : null}><p class="sg-thumb__tag">${kind === 'do' ? 'Do' : "Don't"}</p><div class="sg-thumb__body">${body}</div></div>`;
    const tell = (no, title, doBody, dontBody) => html`<li class="sg-tell"><p class="meta sg-tell__name"><b>${no}</b> · ${title}</p><div class="sg-tell__pair">${thumb('do', doBody)}${thumb('dont', dontBody)}</div></li>`;
    const miniRows = html`<ol class="sg-mini-rows" role="list">${services.slice(0, 3).map((service) => {
      const entry = fromPrice(service, pricing);
      return html`<li><span class="unit">${service.no}</span><span>${service.short}</span><span>${entry?.startsWith('From ') ? html`<span class="unit">from</span> ${priceText(entry.slice(5))}` : entry}</span></li>`;
    })}</ol>`;
    const miniPhoto = podium
      ? html`<img class="sg-mini-photo" src="${podium.src}" alt="" width="${podium.width}" height="${podium.height}" loading="lazy" decoding="async"><p class="sg-mini-cap"><b>Domopalooza 2026.</b> The CEO keynote.</p>`
      : html`<p class="sg-mini-cap"><b>Domopalooza 2026.</b> The CEO keynote.</p>`;
    const tellsBlock = block('tells', 'AI-tell checklist', 'Section 3 · every gate, at 1440, 820 and 390', [
      sub('Visual tells', html`<div data-tells-ignore>${checkTable(vRows, 'Visual tells')}</div>`, 'Items marked lint are checked by scripts/tells.mjs'),
      sub('Copy tells', html`<div data-tells-ignore>${checkTable(cRows, 'Copy tells')}</div>`, 'COPY-V2 A4 to A7 hold the full rules'),
      sub("Do and don't", html`<ul class="sg-tells" role="list">
  ${tell('V3', 'Rounded cards with translucent borders', miniRows, html`<div class="sg-bad-card"><p class="sg-mini-h">Agentic workflows</p><p>Agents take the repeat tasks.</p><p>Learn more</p></div>`)}
  ${tell('V5', 'Red overuse', html`<p class="sg-mini-h">The ranges are public.</p><p>Your scope gets one fixed price, in writing.</p><span class="sg-mini-btn">${callLabel()} ${icon('arrow')}</span>`, html`<p class="sg-bad-red">The ranges are public.</p><div class="sg-bad-redrule"></div><p class="sg-bad-red">Fixed price.</p><span class="sg-mini-btn">${callLabel()}</span>`)}
  ${tell('V6', 'Eyebrows', html`<div class="sg-rule--rule"></div><p class="sg-mini-cap">Services</p><p class="sg-mini-h">Every service starts with a published price.</p>`, html`<p class="sg-bad-eyebrow">Forward deployed engineering</p><p class="sg-mini-h">An engineer inside your walls.</p>`)}
  ${tell('V8', 'Grid of identical cards', miniRows, html`<div class="sg-bad-cards"><div class="sg-bad-card">Websites<br>Learn more</div><div class="sg-bad-card">Agents<br>Learn more</div><div class="sg-bad-card">Training<br>Learn more</div></div>`)}
  ${tell('V17', 'Editorial affectations', miniPhoto, html`<p class="sg-bad-quote">The busywork can run itself now.</p><p class="sg-bad-drop">Discovery, executive rooms and carrying a number are where I started.</p><p class="sg-mini-cap">Fig. 2 · 33.45° N 112.07° W</p>`)}
  ${tell('V22', 'Generic step tracker', html`<ol class="sg-mini-steps" role="list"><li><span class="sg-mini-num">1</span><span><b>Scope.</b> Send a line about the business.</span></li><li><span class="sg-mini-num">2</span><span><b>Draft.</b> You review real pages.</span></li><li><span class="sg-mini-num">3</span><span><b>Launch.</b> On your domain.</span></li></ol>`, html`<ol class="sg-bad-tracker"><li><span>1</span>Discover</li><li><span>2</span>Design</li><li><span>3</span>Build</li><li><span>4</span>Launch</li></ol>`)}
</ul>`, "Miniatures · the don'ts are drawn on purpose and skipped by the lint"),
    ]);

    const letter = specimen('ctaBand', () => sections.ctaBand({
      salutation: 'To whoever owns the problem,',
      title: "If this is the shape of the problem you have, I'd like to hear about it.",
      lede: 'A short call about what you are trying to build and what has blocked it so far. If it fits, I scope it in writing before either of us commits.',
      primary: { label: callLabel('a 20-minute call'), href: typeof data.bookHref === 'function' ? data.bookHref() : '/book/' },
      id: 'sg-letter-title',
    }));

    return html`${intro}${colour}${type}${space}${openers}${actions}${icons}${tables}${credits}${sheets}${disclosure}${forms}${night}${sectionsBlock}${figures}${tellsBlock}${letter}`;
  },
};
