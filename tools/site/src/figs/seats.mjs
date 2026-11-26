// The 200 seats (ART-DIRECTION.md 12.3, contract C4): one training session drawn seat by seat.
//
// A 25 x 8 grid of 6px seats at a 16px pitch (viewBox 400 x 160) under a 1px "stage" rule marked
// "Front". The tiers are rows, so the drawing is exact: row 1 is a team of 25 (filled --signal,
// the entry tier), rows 2-3 the rest of a department of 75 (filled --ink-1), rows 4-8 the rest of
// an all-hands of 200 (1px --ink-1 rings). Beside it, one ruled link per tier with a matching
// swatch: "Team · up to 25 · from $3,500". Hover or focus a tier row and the seats outside that
// tier dim to 20% (60-fx.css, :has() on the static SVG; the room scene mirrors it).
//
// Pure module: no DOM, no three.js, no import from src/data. Tier sizes come from training.mjs
// `tiers[].size` ("Up to 25 people") and prices from pricing.mjs through the tier's pricingKey, so
// changing the data changes the drawing; a capacity that is not a whole number of rows throws.
//
//   SEAT_VIEW                          { W 400, H 160, cols 25, rows 8, pitch 16, size 6 }
//   seatTiers({ tiers, pricing })      [{ key, name, seats, rows: [from, to], price }] in tier order
//   seatLayout(tierList?)              { ...SEAT_VIEW, stage, front, seats: [{ row, col, x, y, tier }], tiers }
//   seatsFigure(ctx, { tiers, href, caption, id, className })   the static <figure class="seats">
//
// DOM (60-fx.css; tools/fx/src/room.js):
//   figure.seats[data-tiers][data-fx-scope]
//     div.seats__frame
//       div.seats__plate.plate > div.seats__art
//         svg.seats__svg (viewBox 0 0 400 160, aria-hidden)
//           line.seats__stage · g.seats__band.seats__band--<signal|ink|ring>[data-tier] x3 > circle x25/50/125
//         span.seats__front[aria-hidden] "Front" (on the stage rule)
//         div.fx-host.seats__fx[data-fx="room"][aria-hidden] (the scene's canvas, under the SVG)
//       ul.seats__tiers (tiers: true)
//         li > a.seats-tier[href][data-tier]
//           svg.seats-tier__swatch · span.seats-tier__name · span.seats-tier__size · span.seats-tier__price
//     figcaption.seats__caption

import { html, raw, attrs } from '../lib/html.mjs';

export const SEAT_VIEW = { W: 400, H: 160, cols: 25, rows: 8, pitch: 16, size: 6 };

// COPY-V2 C7 (seat chart caption). It names 25, 75 and 200: seatsFigure() checks the data agrees.
export const SEATS_CAPTION = 'One session seats up to 200. Row one is a team of 25; rows one to three, a department of 75.';

// The tiers as drawn when no data is passed (the published sizes; used by the scene's tests).
const DEFAULT_TIERS = [
  { key: 'team', name: 'Team', seats: 25 },
  { key: 'department', name: 'Department', seats: 75 },
  { key: 'all-hands', name: 'All-hands', seats: 200 },
];

const usd = (n) => '$' + Number(n).toLocaleString('en-US');

/** Seat rows per tier from the data: training.mjs tiers + pricing.mjs rows. */
export function seatTiers({ tiers, pricing }) {
  if (!Array.isArray(tiers) || !tiers.length) throw new Error('seatTiers(): no tiers (training.mjs)');
  return withRows(tiers.map((t) => {
    const m = /(\d+)/.exec(String(t.size || ''));
    if (!m) throw new Error(`seatTiers(): tier "${t.key}" has no size like "Up to 25 people"`);
    const row = Array.isArray(pricing) ? pricing.find((p) => p.key === t.pricingKey) : null;
    const min = row && row.price && row.price.min;
    return { key: t.key, name: t.name, seats: Number(m[1]), price: min != null ? usd(min) : null };
  }));
}

// Each tier fills whole rows after the tier before it.
function withRows(list) {
  const { cols, rows } = SEAT_VIEW;
  let prev = 0;
  return list.map((t) => {
    if (t.seats % cols || t.seats <= prev || t.seats > cols * rows) {
      throw new Error(`seats: tier "${t.key}" seats ${t.seats}; the drawing needs a multiple of ${cols}, above the tier before it, at most ${cols * rows}`);
    }
    const out = { ...t, rows: [prev / cols + 1, t.seats / cols] };
    prev = t.seats;
    return out;
  });
}

/** Pure geometry: every seat (row 1 is the front), the stage rule and the "Front" label point. */
export function seatLayout(tierList = withRows(DEFAULT_TIERS)) {
  const { cols, rows, pitch, W, H, size } = SEAT_VIEW;
  const x0 = (W - (cols - 1) * pitch) / 2;       // 8: seat centres 8 … 392
  const y0 = H - (rows - 1) * pitch - 12;        // 36: rows at 36 … 148
  const seats = [];
  for (const tier of tierList) {
    for (let row = tier.rows[0]; row <= tier.rows[1]; row++) {
      for (let col = 1; col <= cols; col++) {
        seats.push({ row, col, x: x0 + (col - 1) * pitch, y: y0 + (row - 1) * pitch, tier: tier.key });
      }
    }
  }
  const stageY = y0 - 14;
  return { ...SEAT_VIEW, stage: { x1: x0 - size / 2, x2: W - x0 + size / 2, y: stageY }, front: { x: W / 2, y: stageY - 6 }, seats, tiers: tierList };
}

// The seat glyph for a tier, by its place in the order: entry tier red, then ink, then rings.
const STYLE = ['signal', 'ink', 'ring'];
const styleOf = (i) => STYLE[Math.min(i, STYLE.length - 1)];

function seatsSvg(L) {
  const bands = L.tiers.map((t, i) => {
    const kind = styleOf(i);
    const r = kind === 'ring' ? L.size / 2 - 0.5 : L.size / 2; // a ring's 1px stroke keeps it 6px across
    const circles = L.seats.filter((seat) => seat.tier === t.key)
      .map((seat) => html`<circle cx="${seat.x}" cy="${seat.y}" r="${r}"/>`);
    return html`<g ${attrs({ class: `seats__band seats__band--${kind}`, 'data-tier': t.key })}>${circles}</g>`;
  });
  return html`<svg class="seats__svg" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true" focusable="false"><line class="seats__stage" x1="${L.stage.x1}" y1="${L.stage.y}" x2="${L.stage.x2}" y2="${L.stage.y}"/>${bands}</svg>`;
}

const swatch = (kind) => raw(`<svg class="seats-tier__swatch seats-tier__swatch--${kind}" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><circle cx="6" cy="6" r="${kind === 'ring' ? 4.5 : 5}"/></svg>`);

/**
 * The static figure. ctx.data supplies tiers (training.mjs) and pricing. Options: tiers (the
 * three ruled tier links; false for the plate alone, e.g. beside a rate table), href for the tier
 * links (COPY-V2 C7: the AI training cost block), caption (null for none), id, className.
 */
export function seatsFigure(ctx, { tiers = true, href = '/services/ai-training/#cost', caption = SEATS_CAPTION, id = null, className = null } = {}) {
  const data = (ctx && ctx.data) || ctx || {};
  const list = data.tiers ? seatTiers({ tiers: data.tiers, pricing: data.pricing }) : withRows(DEFAULT_TIERS);
  if (caption === SEATS_CAPTION && list.map((t) => t.seats).join(',') !== '25,75,200') {
    throw new Error('seatsFigure(): the default caption names 25, 75 and 200; pass a caption that matches the data');
  }
  const L = seatLayout(list);
  const row = (t, i) => html`<li><a ${attrs({ class: 'seats-tier', href, 'data-tier': t.key })}>${swatch(styleOf(i))}<span class="seats-tier__name">${t.name}</span><span class="seats-tier__size">up to ${t.seats}</span>${t.price ? html`<span class="seats-tier__price"><span class="seats-tier__from">from</span> <span class="price">${t.price}</span></span>` : null}</a></li>`;
  return html`<figure ${attrs({ class: ['seats', className].filter(Boolean).join(' '), id, 'data-tiers': tiers ? 'true' : null, 'data-fx-scope': true })}>
  <div class="seats__frame">
    <div class="seats__plate plate">
      <div class="seats__art">
        ${seatsSvg(L)}
        <span class="seats__front" aria-hidden="true">Front</span>
        <div class="fx-host seats__fx" data-fx="room" aria-hidden="true"></div>
      </div>
    </div>
    ${tiers ? html`<ul class="seats__tiers" role="list">${list.map(row)}</ul>` : null}
  </div>
  ${caption ? html`<figcaption class="seats__caption">${caption}</figcaption>` : null}
</figure>`;
}
