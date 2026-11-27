// The bricks: rented tools against one app you own (ART-DIRECTION.md 12.2, contract C4).
//
// A loose pile of outline rectangles, one per rented tool (CRM, Tasks, Forms, Dashboards, Help desk,
// Booking), each offset and turned between -3 and +3 degrees from a seeded random (the pile is the
// page's one tilted object). A 1px arrow leads to one "Your app" block (the 1.8px red outline)
// with three mono lines: your data, your workflow, your code. Under the pile "6 renewals · per
// seat", under the block "1 build · owned" (COPY-V2 C6).
//
// Two layouts: 'wide' (viewBox 640 x 300: pile left, arrow, block right) and 'tall' (340 x 460:
// pile above, arrow down, block below; 60-fx.css switches below a 560px container). Two surfaces:
// 'night' (the home SaaS band and /replace/: no plate, --on-night-* lines) and 'paper' (a graph
// paper plate, ink lines). Colours, strokes and type come from CSS classes only (no hex, C1).
//
// Pure module: no DOM, no three.js, no import from src/data. The bricks scene (bricks.js, when
// mounted) uses the same layout and pile markup as the static plate.
//
//   brickLayout(kind, count, labels)     { kind, W, H, count, bricks, pile, pileNote, arrow, block }
//   bricksFigure({ surface, scene = surface === 'night', count, labels, caption, id, className })
//
// DOM:
//   figure.bricks.bricks--<surface>[data-count][data-fx-scope when animated]
//     div.bricks__plate[.plate on paper]
//       svg.bricks__svg.bricks__svg--wide  (viewBox 0 0 640 300, aria-hidden)
//         g.bk-pile > g.bk-brick[transform] x count > rect + text ; text.bk-note
//         path.bk-arrow
//         g.bk-block > rect.bk-own + text.bk-name + text.bk-line x3 ; text.bk-note
//       svg.bricks__svg.bricks__svg--tall  (viewBox 0 0 340 460): the same
//       div.fx-host.bricks__fx[data-fx="bricks"][aria-hidden] (scene option only)
//     figcaption.bricks__caption

import { html, attrs } from '../lib/html.mjs';

export const BRICK_VIEWS = { wide: { W: 640, H: 300 }, tall: { W: 340, H: 460 } };
export const BRICK_LABELS = ['CRM', 'Tasks', 'Forms', 'Dashboards', 'Help desk', 'Booking'];
export const BLOCK_NAME = 'Your app';
export const BLOCK_LINES = ['your data', 'your workflow', 'your code'];
// COPY-V2 C6 figure caption; it says "Six", so it is the default only for six bricks. The six are
// examples to assess; one replacement app covers one tool (pricing.mjs saas-replacement-app).
export const BRICKS_CAPTION = 'Six examples of tools to assess. The quote covers one replacement app.';
export const MAX_BRICKS = 12;

// mulberry32: the same pile for every visitor and every build
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (n) => +n.toFixed(1);

/** Labels for `count` bricks: the six defaults, then "Tool 7", "Tool 8"… */
export function brickLabels(count = BRICK_LABELS.length, labels = BRICK_LABELS) {
  return Array.from({ length: count }, (_, i) => labels[i] || `Tool ${i + 1}`);
}

// Areas in viewBox units for each layout: where the pile, arrow and block go. The pile is laid
// like loose brickwork: courses of two, every other course shifted by `bond`, each brick nudged
// and turned a little. Brick widths are fixed per layout and fit the longest label ("Dashboards",
// mono 12px) at the smallest size each layout is drawn (60-fx.css: wide from a 560px container,
// tall from 300px).
const AREAS = {
  wide: { pile: { x: 12, y: 38, w: 268, h: 198 }, brick: { w: 112, h: 38 }, gap: { x: 14, y: 12 }, bond: 30, arrow: { x1: 300, x2: 372, y: 137 }, block: { x: 394, y: 58, w: 230, h: 158 }, noteY: 258 },
  tall: { pile: { x: 10, y: 16, w: 320, h: 164 }, brick: { w: 140, h: 38 }, gap: { x: 10, y: 12 }, bond: 30, arrow: { x: 170, y1: 216, y2: 268 }, block: { x: 60, y: 284, w: 220, h: 134 }, noteY: 448, pileNoteY: 206 },
};

/** Pure geometry. Every coordinate is in viewBox units (= the scene's world units). */
export function brickLayout(kind = 'wide', count = BRICK_LABELS.length, labels = BRICK_LABELS) {
  const V = BRICK_VIEWS[kind];
  if (!V) throw new Error(`brickLayout(): kind must be 'wide' or 'tall', not "${kind}"`);
  if (!Number.isInteger(count) || count < 1 || count > MAX_BRICKS) throw new Error(`brickLayout(): count must be 1 to ${MAX_BRICKS}`);
  const A = AREAS[kind];
  const names = brickLabels(count, labels);
  const courses = Math.ceil(count / 2);
  // squeeze the courses (never the bricks' width) when there are more tools than fit
  const h = Math.min(A.brick.h, (A.pile.h - A.gap.y * (courses - 1)) / courses);
  const gy = A.gap.y; // h already reserves these gaps, even for six courses
  const w = A.brick.w;
  const courseW = 2 * w + A.gap.x;
  const left = A.pile.x + (A.pile.w - courseW - A.bond) / 2;
  const top = A.pile.y + (A.pile.h - (courses * h + (courses - 1) * gy)) / 2;
  const R = rng(0x5aa5 + count);
  const bricks = names.map((label, i) => {
    const course = Math.floor(i / 2), slot = i % 2;
    const single = slot === 0 && i === count - 1; // an odd last brick sits over the joint below
    const shift = course % 2 ? A.bond : 0;
    const x = single ? left + shift + (w + A.gap.x) / 2 : left + shift + slot * (w + A.gap.x);
    const y = top + course * (h + gy);
    const dx = (R() - 0.5) * 8, dy = (R() - 0.5) * 4;
    const rot = r1((R() < 0.5 ? -1 : 1) * (1 + R() * 2)); // 1 to 3 degrees either way: loose, never flat
    const bx = x + dx, by = y + dy;
    return { label, x: r1(bx), y: r1(by), w, h: r1(h), rot, cx: r1(bx + w / 2), cy: r1(by + h / 2) };
  });
  const B = A.block;
  const block = {
    ...B,
    name: { x: B.x + 20, y: B.y + 40, text: BLOCK_NAME },
    lines: BLOCK_LINES.map((text, i) => ({ x: B.x + 20, y: B.y + 70 + i * 22, text })),
    note: { x: B.x, y: A.noteY, text: '1 build · owned' },
  };
  const arrow = kind === 'wide'
    ? { d: `M${A.arrow.x1} ${A.arrow.y}H${A.arrow.x2}M${A.arrow.x2 - 12} ${A.arrow.y - 9}L${A.arrow.x2 + 1} ${A.arrow.y}L${A.arrow.x2 - 12} ${A.arrow.y + 9}` }
    : { d: `M${A.arrow.x} ${A.arrow.y1}V${A.arrow.y2}M${A.arrow.x - 9} ${A.arrow.y2 - 12}L${A.arrow.x} ${A.arrow.y2 + 1}L${A.arrow.x + 9} ${A.arrow.y2 - 12}` };
  const pileNote = { x: r1(left), y: A.pileNoteY || A.noteY, text: `${count} renewal${count === 1 ? '' : 's'} · per seat` };
  return { kind, ...V, count, bricks, pile: A.pile, pileNote, arrow, block };
}

/** Contents of a pile group. The calculator uses the same marks after a visitor edits the count. */
export function brickPile(layout, note = layout.pileNote.text) {
  const marks = layout.bricks.map((b) => html`<g class="bk-brick" transform="rotate(${b.rot} ${b.cx} ${b.cy})">
    <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/>
    <text x="${r1(b.x + 14)}" y="${b.cy}" dominant-baseline="central">${b.label}</text></g>`);
  return html`${marks}<text class="bk-note" x="${layout.pileNote.x}" y="${layout.pileNote.y}">${note}</text>`;
}

function bricksSvg(L) {
  const B = L.block;
  return html`<svg class="bricks__svg bricks__svg--${L.kind}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true" focusable="false">
    <g class="bk-pile">${brickPile(L)}</g>
    <path class="bk-arrow" d="${L.arrow.d}"/>
    <g class="bk-block"><rect class="bk-own" x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}"/>
      <text class="bk-name" x="${B.name.x}" y="${B.name.y}">${B.name.text}</text>
      ${B.lines.map((l) => html`<text class="bk-line" x="${l.x}" y="${l.y}">${l.text}</text>`)}
      <text class="bk-note" x="${B.note.x}" y="${B.note.y}">${B.note.text}</text></g>
  </svg>`;
}

/**
 * The static figure. surface 'night' | 'paper'; count rented tools (labels from `labels`, then
 * "Tool 7"…); caption defaults to COPY-V2 C6 for six bricks and to none otherwise.
 */
export function bricksFigure({ surface = 'night', scene = surface === 'night', count = BRICK_LABELS.length, labels = BRICK_LABELS, caption, id = null, className = null } = {}) {
  if (surface !== 'night' && surface !== 'paper') throw new Error(`bricksFigure(): surface must be 'night' or 'paper'`);
  const cap = caption === undefined ? (count === 6 ? BRICKS_CAPTION : null) : caption;
  const wide = bricksSvg(brickLayout('wide', count, labels));
  const tall = bricksSvg(brickLayout('tall', count, labels));
  const examples = new Intl.ListFormat('en-GB').format(brickLabels(count, labels));
  return html`<figure ${attrs({ class: ['bricks', `bricks--${surface}`, className].filter(Boolean).join(' '), id, 'data-count': count, 'data-fx-scope': scene })}>
  <div ${attrs({ class: surface === 'paper' ? 'bricks__plate plate' : 'bricks__plate' })}>
    ${wide}
    ${tall}${scene ? html`
    <div class="fx-host bricks__fx" data-fx="bricks" aria-hidden="true"></div>` : null}
  </div>
  <p class="visually-hidden bricks__description">Tools to assess include ${examples}. Your app uses your data, your workflow and your code.</p>
  ${cap ? html`<figcaption class="bricks__caption">${cap}</figcaption>` : null}
</figure>`;
}
