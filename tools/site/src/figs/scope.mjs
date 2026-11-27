// The service scope: the home hero's drawn instrument (ART-DIRECTION.md 12.1, contract C4).
//
// Seven services plotted around "your company" (the square at the centre). Each sits on a fixed
// bearing at a distance equal to how long its ENTRY offer takes (the first pricingKeys row, the
// same rule as fromPrice()), on a square-root scale so half a day and six weeks both read. Five
// rings mark 1 day, 1 week, 2 weeks, 4 weeks and 6 weeks; a 3px bar on each spoke shows the
// offer's range; dashed arcs join services sold together (pricing.mjs `bundles`).
//
// Pure module: no DOM, no three.js, and no import from src/data, so tools/fx (controlroom.js,
// imported by relative path '../../site/src/figs/scope.mjs') and the static SVG share one
// geometry. Data is passed in. Never hand-place a node: change pricing.mjs leadDays and the
// drawing follows.
//
//   scopeServices({ services, pricing, fromPrice })  the plotted list, in service order:
//       [{ no, slug, name, href, lead: [min, max], leadLabel, price, brg }]
//   scopeBundles(bundles, pricing)                    [[slugA, slugB], …] chains of services sold together
//   scopeLayout(kind, services, bundles = [])         pure geometry for 'wide' (960x540) or 'narrow' (400x412)
//   scopeSvg(layout)                                  one static <svg class="scope__svg scope__svg--<kind>">
//   scopeFigure(ctx, { caption, id })                 the complete <figure class="scope"> of 12.1
//
// DOM (12.1; home.mjs <-> 50-home.css <-> 60-fx.css <-> controlroom.js):
//   figure.scope[data-fx-scope][data-bundles="a b;c d"]
//     div.scope__frame
//       div.scope__plate.plate
//         svg.scope__svg.scope__svg--wide   (viewBox 0 0 960 540)
//           g.sc-static: g.sc-rings (path: a ring, cut where a node sits on it), g.sc-bundles (path[data-from][data-to]),
//                        g.sc-leaders (polyline.sc-leader[data-node]), g.sc-centre (rect)
//           g.sc-live:   g.sc-svc[data-node] x7: line.sc-spoke, line.sc-range (when min < max), circle.sc-node
//           g.sc-text:   g.sc-ringlabels (text)
//         svg.scope__svg.scope__svg--narrow (viewBox 0 0 400 412): the same without leaders, and
//                        g.sc-numbers (text.sc-no[data-node]) in g.sc-text
//         div.fx-host.scope__fx[data-fx="controlroom"][aria-hidden="true"]
//       nav.scope__nodes[aria-label]
//         a.scope-node[href][data-node][data-lead="14,21"][data-bearing="38"] x7:
//           span.scope-node__no, span.scope-node__name,
//           span.scope-node__meta > span (lead) + span.scope-node__sep + span (price)
//     figcaption.scope__caption
// Colours, strokes and type come from CSS classes only (no hex in the SVG, C1). The extra
// data-lead / data-bearing / data-bundles attributes let the scene rebuild the layout from the
// DOM with scopeLayout() without importing src/data.

// html.mjs is a pure string library (no DOM), so the fx bundle can import this file as is.
import { html, raw, attrs } from '../lib/html.mjs';

export const MAX_DAYS = 42;

// Fixed bearings, degrees clockwise from north (12.1). Right column 01-04, left column 07, 06, 05.
export const BEARINGS = {
  websites: 38,
  'forward-deployed-engineering': 78,
  'agentic-workflows': 118,
  'saas-replacement': 158,
  'ai-training': 218,
  hackathons: 268,
  consulting: 318,
};

// Ring days and their labels (COPY-V2 C1).
export const RINGS = [[1, '1 day'], [7, '1 week'], [14, '2 weeks'], [28, '4 weeks'], [42, '6 weeks']];

export const VIEWS = {
  wide: { W: 960, H: 540, C: { x: 480, y: 270 }, R: 220, LX: 224, RX: 736, top: 56, bottom: 484 },
  narrow: { W: 400, H: 412, C: { x: 200, y: 206 }, R: 180 },
};

// The default caption (COPY-V2 C1, B3; flags F-22, F-23).
export const SCOPE_CAPTION = "The square is your company. Distance from it is how long each service's first offer takes, from half a day to six weeks. Dashed lines join services sold together.";
export const SCOPE_NAV_LABEL = 'Services by time to deliver the first offer';

export const radius = (days, R) => R * Math.sqrt(Math.min(days, MAX_DAYS) / MAX_DAYS);

// Node ring radius in viewBox units (it scales with the drawing; strokes and type do not: 60-fx.css
// sets them in CSS px). Leaders and bundle arcs stop this far plus a hair short of a node's centre,
// so nothing drawn above the live canvas (the static SVG) ever crosses a node drawn on it.
export const NODE_R = 5.5;
const CLEAR = NODE_R + 1.5;

const round1 = (n) => +n.toFixed(1);
const rad = (deg) => (deg * Math.PI) / 180;
const at = (C, deg, r) => ({ x: C.x + r * Math.sin(rad(deg)), y: C.y - r * Math.cos(rad(deg)) });
const pt = (C, deg, r) => { const q = at(C, deg, r); return { x: round1(q.x), y: round1(q.y) }; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// a point `d` units from a towards b
const toward = (a, b, d) => { const L = dist(a, b) || 1; return { x: round1(a.x + ((b.x - a.x) * d) / L), y: round1(a.y + ((b.y - a.y) * d) / L) }; };

// '2–3 wk', '1 wk', '½–1 day', '1–2 days' (COPY-V2 C1 label column).
export function leadLabel([min, max]) {
  if (max < 7) {
    const d = (n) => (n === 0.5 ? '½' : String(n));
    if (min === max) return `${d(min)} day${min > 1 ? 's' : ''}`;
    return `${d(min)}–${d(max)} day${max > 1 ? 's' : ''}`;
  }
  const w = (n) => String(Math.round((n / 7) * 10) / 10);
  return min === max ? `${w(min)} wk` : `${w(min)}–${w(max)} wk`;
}

/**
 * The plotted services from the data, in service order. `fromPrice` (data/index.mjs, also
 * ctx.data.fromPrice) supplies the entry price; without it `price` is null.
 */
export function scopeServices({ services, pricing, fromPrice = null }) {
  return services.map((s) => {
    const entry = pricing.find((p) => p.key === s.pricingKeys[0]);
    if (!entry || !Array.isArray(entry.leadDays)) throw new Error(`scope: ${s.slug} entry row has no leadDays (pricing.mjs)`);
    if (!(s.slug in BEARINGS)) throw new Error(`scope: no bearing for ${s.slug}`);
    const from = fromPrice ? fromPrice(s, pricing) : null;
    return {
      no: s.no,
      slug: s.slug,
      name: s.short,
      href: s.url,
      offer: entry.offer,
      timeline: entry.timeline,
      lead: [...entry.leadDays],
      leadLabel: leadLabel(entry.leadDays),
      price: from ? from.replace(/^From /, 'from ') : null,
      brg: BEARINGS[s.slug],
    };
  });
}

// A bundle may include more than one offer from a service. Keep every offer in the text
// equivalent, and use each service only once when drawing the connections.
function bundleOffers(bundles, pricing) {
  return (bundles || []).map((bundle) => {
    const rows = bundle.includes.map((key) => pricing.find((p) => p.key === key)).filter(Boolean);
    return {
      name: bundle.name,
      offers: rows.map((row) => row.offer),
      slugs: [...new Set(rows.map((row) => row.service))],
    };
  });
}

function bundlePairs(groups) {
  const pairs = [];
  for (const { slugs } of groups) {
    for (let i = 1; i < slugs.length; i++) pairs.push([slugs[i - 1], slugs[i]]);
  }
  return pairs;
}

/** Services sold together: each bundle's rows mapped to their services, joined in order. */
export function scopeBundles(bundles, pricing) {
  return bundlePairs(bundleOffers(bundles, pricing));
}

// A dashed arc joining two services sold together. It runs around the centre the short way, its
// radius easing from one node's to the other's with a slight outward bow, so it reads as part of
// the drawing (an orbit) rather than a chord through the middle. Cubic Bezier segments of at most
// 45 degrees each, fitted to that curve; both ends stop CLEAR short of the nodes.
function bundleArc(C, R, A, B) {
  const sweep = ((B.brg - A.brg + 540) % 360) - 180; // signed, clockwise positive
  const bow = 0.1 * R * Math.max(0, 1 - Math.abs(sweep) / 180);
  const f = (t) => at(C, A.brg + sweep * t, A.r + (B.r - A.r) * t + bow * Math.sin(Math.PI * t));
  const solve = (end) => { // t at which the curve is CLEAR from the node at `end` (0 or 1)
    const P = f(end);
    let lo = end, hi = 0.5;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (dist(f(m), P) < CLEAR) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const t0 = solve(0), t1 = solve(1);
  const n = Math.max(1, Math.ceil((Math.abs(sweep) * (t1 - t0)) / 45));
  const h = 1e-4;
  const df = (t) => { const a = f(t - h), b = f(t + h); return { x: (b.x - a.x) / (2 * h), y: (b.y - a.y) / (2 * h) }; };
  const P0 = f(t0);
  let d = `M${round1(P0.x)} ${round1(P0.y)}`;
  for (let i = 0; i < n; i++) {
    const ta = t0 + ((t1 - t0) * i) / n, tb = t0 + ((t1 - t0) * (i + 1)) / n, k = (tb - ta) / 3;
    const a = f(ta), b = f(tb), da = df(ta), db = df(tb);
    d += `C${round1(a.x + da.x * k)} ${round1(a.y + da.y * k)} ${round1(b.x - db.x * k)} ${round1(b.y - db.y * k)} ${round1(b.x)} ${round1(b.y)}`;
  }
  // sampled points too, so other parts of the layout can keep clear of the arc
  const samples = [];
  for (let i = 0; i <= 24; i++) samples.push(f(t0 + ((t1 - t0) * i) / 24));
  return { d, samples };
}

// A ring as SVG path data, with a gap wherever a node sits on it. The node's plate-coloured disc
// covers that stretch in the static drawing anyway; the gap matters while the scene is live,
// because then the nodes are on the canvas UNDER the SVG and a ring would cross them.
function ringPath(C, r, nodes) {
  const gaps = [];
  for (const n of nodes) {
    if (Math.abs(n.r - r) >= NODE_R) continue;
    const cos = (r * r + n.r * n.r - NODE_R * NODE_R) / (2 * r * n.r);
    const half = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
    gaps.push([n.brg - half, n.brg + half]);
  }
  const p = (deg) => { const q = at(C, deg, r); return `${round1(q.x)} ${round1(q.y)}`; };
  // arcs of at most 120 degrees each, so the large-arc flag is always 0
  const arc = (a, b) => `A${r} ${r} 0 0 1 ${p(b)}`;
  if (!gaps.length) return `M${p(0)}${arc(0, 120)}${arc(120, 240)}${arc(240, 360)}Z`;
  gaps.sort((a, b) => a[0] - b[0]);
  let d = '';
  for (let i = 0; i < gaps.length; i++) {
    const from = gaps[i][1];
    let to = i + 1 < gaps.length ? gaps[i + 1][0] : gaps[0][0] + 360;
    if (to <= from) continue; // overlapping gaps
    d += `M${p(from)}`;
    for (let a = from; a < to - 1e-9; a += 120) d += arc(a, Math.min(to, a + 120));
  }
  return d;
}

// distance from point p to segment ab
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

// Narrow layout: where each mono number ("01") sits. Eight candidate spots around the node; the
// one farthest from every spoke, range bar, node, bundle arc and number already placed wins, with
// a small preference for the spot straight out from the centre. NUM_BOX is the label's half size
// in viewBox units at the smallest narrow drawing (60-fx.css sets the text at 12px rendered).
const NUM_BOX = { w: 11, h: 7 };
// Ring labels as boxes: mono 11px is 8.25 units a character and about 10 units of cap height at
// the smallest narrow drawing (320px for 400 units).
const ringLabelBox = (r) => ({ x0: r.labelAt.x - 2, x1: r.labelAt.x + r.label.length * 8.25 + 2, y0: r.labelAt.y - 11, y1: r.labelAt.y + 3 });
const boxDist = (q, b) => Math.hypot(Math.max(b.x0 - q.x, 0, q.x - b.x1), Math.max(b.y0 - q.y, 0, q.y - b.y1));

function placeNumbers(nodes, C, arcs, rings) {
  const placed = [];
  const labels = rings.map(ringLabelBox);
  const spokes = nodes.map((n) => [C, n.p]);
  const bars = nodes.map((n) => [n.q0, n.q1]);
  const pts = arcs.flatMap((a) => a.samples);
  for (const n of nodes) {
    let best = null;
    for (let k = 0; k < 8; k++) {
      const deg = k * 45;
      const ux = Math.sin(rad(deg)), uy = -Math.cos(rad(deg));
      const off = NODE_R + 3 + Math.abs(ux) * NUM_BOX.w + Math.abs(uy) * NUM_BOX.h;
      const c = { x: n.p.x + ux * off, y: n.p.y + uy * off };
      // clearance of the label box (approximated by its centre and corners)
      const probes = [c, { x: c.x - NUM_BOX.w, y: c.y - NUM_BOX.h }, { x: c.x + NUM_BOX.w, y: c.y - NUM_BOX.h }, { x: c.x - NUM_BOX.w, y: c.y + NUM_BOX.h }, { x: c.x + NUM_BOX.w, y: c.y + NUM_BOX.h }];
      let clear = Infinity;
      for (const q of probes) {
        for (const [a, b] of spokes) clear = Math.min(clear, segDist(q, a, b));
        for (const [a, b] of bars) clear = Math.min(clear, segDist(q, a, b) - 1.5);
        for (const m of nodes) clear = Math.min(clear, dist(q, m.p) - NODE_R);
        for (const s of pts) clear = Math.min(clear, dist(q, s));
        for (const b of labels) clear = Math.min(clear, boxDist(q, b) - 1);
        for (const o of placed) clear = Math.min(clear, Math.max(Math.abs(q.x - o.x) - NUM_BOX.w, Math.abs(q.y - o.y) - NUM_BOX.h));
      }
      const out = Math.cos(rad(deg - n.brg)); // 1 = straight out from the centre
      const score = Math.min(clear, 8) + out * 0.75;
      if (!best || score > best.score) best = { score, c };
    }
    placed.push(best.c);
    n.numberAt = { x: round1(best.c.x), y: round1(best.c.y) };
  }
}

/**
 * Pure geometry for one layout. `services`: entries with { slug, lead: [min, max] } and
 * optionally { no, brg } (bearing defaults to BEARINGS[slug]). `bundles`: [[slugA, slugB], …].
 * Returns { kind, W, H, C, R, rings, nodes, bundles } (+ LX, RX for 'wide'); every coordinate is
 * in viewBox units, which are also the scene's world units (12.0).
 *   rings:   [{ days, label, r, labelAt: { x, y }, d }] d = SVG path data (gaps under nodes)
 *   nodes:   [{ slug, no, brg, lead, mid, r, p, q0, q1, side?, ly?, leader?, numberAt? }]
 *            r = distance from the centre, p = node centre, q0/q1 = range bar ends,
 *            leader = polyline from the node's edge to the label column (wide),
 *            numberAt = centre of the mono number (narrow; text-anchor middle, baseline central)
 *   bundles: [{ a, b, d }] d = SVG path data of the dashed arc (ends clear of both nodes)
 */
export function scopeLayout(kind, services, bundles = []) {
  const V = VIEWS[kind];
  if (!V) throw new Error(`scopeLayout(): kind must be 'wide' or 'narrow', not "${kind}"`);
  const { W, H, C, R } = V;
  const list = services.map((s) => ({ ...s, brg: s.brg ?? BEARINGS[s.slug] }));
  for (const s of list) {
    if (!Array.isArray(s.lead) || s.lead.length !== 2) throw new Error(`scopeLayout(): ${s.slug} needs lead: [min, max]`);
    if (!Number.isFinite(s.brg)) throw new Error(`scopeLayout(): no bearing for ${s.slug}`);
  }
  const rings = RINGS.map(([days, label]) => {
    const r = round1(radius(days, R));
    return { days, label, r, labelAt: { x: C.x + 4, y: round1(C.y - r - 4) } };
  });
  for (const ring of rings) ring.d = ringPath(C, ring.r, list.map((s) => ({ brg: s.brg, r: radius((s.lead[0] + s.lead[1]) / 2, R) })));
  const right = list.filter((s) => s.brg < 180);
  const left = list.filter((s) => s.brg >= 180).reverse(); // top to bottom: 07, 06, 05
  const nodes = list.map((s) => {
    const mid = (s.lead[0] + s.lead[1]) / 2;
    const r = radius(mid, R);
    const n = {
      slug: s.slug, no: s.no, brg: s.brg, lead: s.lead, mid, r: round1(r),
      p: pt(C, s.brg, r),
      q0: pt(C, s.brg, radius(s.lead[0], R)),
      q1: pt(C, s.brg, radius(s.lead[1], R)),
    };
    if (kind === 'wide') {
      n.side = s.brg < 180 ? 'r' : 'l';
      const col = n.side === 'r' ? right : left;
      // label rows: a 12-row grid between y 56 and 484; right items span 3 rows, left items 4
      n.ly = round1(V.top + ((V.bottom - V.top) * (col.indexOf(s) + 0.5)) / col.length);
      const edge = n.side === 'r' ? V.RX : V.LX;
      const sign = n.side === 'r' ? -1 : 1;
      const bend = { x: edge + sign * 18, y: n.ly };
      n.leader = [toward(n.p, bend, CLEAR), bend, { x: edge + sign * 4, y: n.ly }];
    }
    return n;
  });
  const by = Object.fromEntries(nodes.map((n) => [n.slug, n]));
  const arcs = [];
  for (const [a, b] of bundles) {
    if (!by[a] || !by[b]) continue;
    arcs.push({ a, b, ...bundleArc(C, R, { brg: by[a].brg, r: radius(by[a].mid, R) }, { brg: by[b].brg, r: radius(by[b].mid, R) }) });
  }
  if (kind === 'narrow') placeNumbers(nodes, C, arcs, rings);
  const out = { kind, W, H, C, R, rings, nodes, bundles: arcs.map(({ a, b, d }) => ({ a, b, d })) };
  if (kind === 'wide') Object.assign(out, { LX: V.LX, RX: V.RX });
  return out;
}

// --- static SVG --------------------------------------------------------------------------------

// Our own numbers and fixed class names only, so this string is safe to emit with raw().
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * One static SVG for a layout: the scene's first frame and the complete no-WebGL drawing.
 * Three groups, bottom to top: g.sc-static (rings, bundles, leaders, the centre square), g.sc-live
 * (per service: spoke, range bar, node; the scene draws these on its canvas while live) and
 * g.sc-text (ring labels, and the numbers in the narrow layout), on top so their knockout
 * (60-fx.css) clears every line under them, live or not.
 */
export function scopeSvg(L) {
  const { C } = L;
  let st = '<g class="sc-rings">';
  for (const r of L.rings) st += `<path d="${r.d}"/>`;
  st += '</g><g class="sc-bundles">';
  for (const b of L.bundles) st += `<path d="${b.d}" data-from="${esc(b.a)}" data-to="${esc(b.b)}"/>`;
  st += '</g>';
  if (L.kind === 'wide') {
    st += '<g class="sc-leaders">';
    for (const n of L.nodes) st += `<polyline class="sc-leader" data-node="${esc(n.slug)}" points="${n.leader.map((q) => `${q.x},${q.y}`).join(' ')}"/>`;
    st += '</g>';
  }
  st += `<g class="sc-centre"><rect x="${C.x - 5}" y="${C.y - 5}" width="10" height="10"/></g>`;
  let live = '';
  for (const n of L.nodes) {
    live += `<g class="sc-svc" data-node="${esc(n.slug)}">`;
    live += `<line class="sc-spoke" x1="${C.x}" y1="${C.y}" x2="${n.p.x}" y2="${n.p.y}"/>`;
    if (n.lead[0] !== n.lead[1]) live += `<line class="sc-range" x1="${n.q0.x}" y1="${n.q0.y}" x2="${n.q1.x}" y2="${n.q1.y}"/>`;
    live += `<circle class="sc-node" cx="${n.p.x}" cy="${n.p.y}" r="${NODE_R}"/>`;
    live += '</g>';
  }
  let tx = '<g class="sc-ringlabels">';
  for (const r of L.rings) {
    tx += html`<g transform="translate(${r.labelAt.x} ${r.labelAt.y})"><rect x="-.25ch" y="-.94em" width="${r.label.length + 0.5}ch" height="1.24em"/><text>${r.label}</text></g>`;
  }
  tx += '</g>';
  if (L.kind === 'narrow') {
    tx += '<g class="sc-numbers">';
    for (const n of L.nodes) {
      tx += html`<g transform="translate(${n.numberAt.x} ${n.numberAt.y})"><rect x="-1.25ch" y="-.6em" width="2.5ch" height="1.2em"/><text class="sc-no" data-node="${n.slug}" text-anchor="middle" dominant-baseline="central">${n.no}</text></g>`;
    }
    tx += '</g>';
  }
  return `<svg class="scope__svg scope__svg--${L.kind}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true" focusable="false"><g class="sc-static">${st}</g><g class="sc-live">${live}</g><g class="sc-text">${tx}</g></svg>`;
}

// --- the figure ----------------------------------------------------------------------------------

/**
 * The complete static <figure class="scope"> (12.1). ctx is the generator context (ctx.data
 * carries services, pricing, bundles and fromPrice). Options: caption (default SCOPE_CAPTION),
 * id (on the figure), className.
 */
export function scopeFigure(ctx, { scene = true, caption = SCOPE_CAPTION, id = null, className = null } = {}) {
  const data = (ctx && ctx.data) || ctx || {};
  const list = scopeServices({ services: data.services, pricing: data.pricing, fromPrice: data.fromPrice });
  const groups = bundleOffers(data.bundles, data.pricing);
  const pairs = bundlePairs(groups);
  const wide = scopeSvg(scopeLayout('wide', list, pairs));
  const narrow = scopeSvg(scopeLayout('narrow', list, pairs));
  const node = (s) => {
    const price = s.price?.startsWith('from ')
      ? html`from <span class="price">${s.price.slice(5)}</span>`
      : s.price;
    const bundles = groups.filter((group) => group.slugs.includes(s.slug))
      .map((group) => `${group.name} (${group.offers.join(' · ')})`);
    const title = [[s.offer, s.timeline].filter(Boolean).join(' · '), ...bundles].filter(Boolean).join('\n');
    return html`<a ${attrs({ class: 'scope-node', href: s.href, title: title || null, 'data-node': s.slug, 'data-lead': s.lead.join(','), 'data-bearing': s.brg })}><span class="scope-node__no">${s.no}</span><span class="scope-node__name">${s.name}</span><span class="scope-node__meta"><span>${s.leadLabel}</span>${price ? html`<span class="scope-node__sep"> · </span><span>${price}</span>` : null}</span></a>`;
  };
  return html`<figure ${attrs({ class: ['scope', className].filter(Boolean).join(' '), id, 'data-fx-scope': scene, 'data-bundles': pairs.map((p) => p.join(' ')).join(';') || null })}>
  <div class="scope__frame">
    <div class="scope__plate plate">
      ${raw(wide)}
      ${raw(narrow)}
      ${scene ? html`<div class="fx-host scope__fx" data-fx="controlroom" aria-hidden="true"></div>` : null}
    </div>
    <nav class="scope__nodes" aria-label="${SCOPE_NAV_LABEL}">
      ${list.map(node)}
    </nav>
  </div>
  ${caption ? html`<figcaption class="scope__caption">${caption}</figcaption>` : null}
</figure>`;
}
