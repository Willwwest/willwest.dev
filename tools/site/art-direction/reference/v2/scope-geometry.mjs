// Starting point for tools/site/src/figs/scope.mjs (ART-DIRECTION.md section 12.1).
// Pure functions, no DOM, no three.js: the static SVG and controlroom.js both read this geometry,
// so the scene's first frame and the no-WebGL fallback cannot drift apart.
//
//   node scope-geometry.mjs > scope.svg.html     (prints the two static SVGs for the v2 sketch)
//
// Lead times are the ENTRY offer of each service (its first pricingKey), in days, from
// pricing.mjs `leadDays` (to be added; values below mirror the current `timeline` strings).
// Radius is sqrt-scaled so a half-day and a six-week offer both stay readable.

export const SERVICES = [
  // no, slug, short name, entry offer lead time in days [min, max], bearing in degrees clockwise from north
  { no: '01', slug: 'websites', name: 'Websites', lead: [14, 21], leadLabel: '2–3 wk', from: '$4,000', brg: 38 },
  { no: '02', slug: 'forward-deployed-engineering', name: 'Engineering', lead: [7, 7], leadLabel: '1 wk', from: '$2,000', brg: 78 },
  { no: '03', slug: 'agentic-workflows', name: 'Agents', lead: [14, 21], leadLabel: '2–3 wk', from: '$5,000', brg: 118 },
  { no: '04', slug: 'saas-replacement', name: 'Replace SaaS', lead: [21, 42], leadLabel: '3–6 wk', from: '$10,000', brg: 158 },
  { no: '05', slug: 'ai-training', name: 'Training', lead: [0.5, 1], leadLabel: '½–1 day', from: '$3,500', brg: 218 },
  { no: '06', slug: 'hackathons', name: 'Hackathons', lead: [1, 2], leadLabel: '1–2 days', from: '$15,000', brg: 268 },
  { no: '07', slug: 'consulting', name: 'Consulting', lead: [14, 14], leadLabel: '2 wk', from: '$5,000', brg: 318 },
];
// pricing.mjs bundles, as pairs of services they join (Launch Pack; AI-Ready Team)
export const BUNDLES = [['websites', 'agentic-workflows'], ['ai-training', 'hackathons'], ['hackathons', 'forward-deployed-engineering']];
export const RINGS = [[1, '1 day'], [7, '1 week'], [14, '2 weeks'], [28, '4 weeks'], [42, '6 weeks']];

const MAX_DAYS = 42;
export const radius = (days, R) => R * Math.sqrt(Math.min(days, MAX_DAYS) / MAX_DAYS);
const pt = (C, deg, r) => { const a = (deg * Math.PI) / 180; return { x: +(C.x + r * Math.sin(a)).toFixed(1), y: +(C.y - r * Math.cos(a)).toFixed(1) }; };

// layout 'wide': 960 x 540 viewBox, labels in two HTML columns (left 0..LX, right RX..W), leaders drawn here.
// layout 'narrow': 400 x 412 viewBox, numbers drawn beside nodes, names in an HTML legend below.
export function layoutFor(kind) {
  if (kind === 'wide') {
    const W = 960, H = 540, C = { x: 480, y: 270 }, R = 220, LX = 224, RX = 736;
    const right = SERVICES.filter((s) => s.brg < 180), left = SERVICES.filter((s) => s.brg >= 180).reverse(); // left: top to bottom = 07, 06, 05
    const rowY = (i, n) => +(56 + ((H - 112) * (i + 0.5)) / n).toFixed(1);
    const nodes = SERVICES.map((s) => {
      const mid = (s.lead[0] + s.lead[1]) / 2;
      const p = pt(C, s.brg, radius(mid, R));
      const q0 = pt(C, s.brg, radius(s.lead[0], R)), q1 = pt(C, s.brg, radius(s.lead[1], R));
      const side = s.brg < 180 ? 'r' : 'l';
      const col = side === 'r' ? right : left;
      const ly = rowY(col.indexOf(s), col.length);
      return { ...s, p, q0, q1, side, ly };
    });
    return { kind, W, H, C, R, LX, RX, nodes };
  }
  const W = 400, H = 412, C = { x: 200, y: 206 }, R = 180;
  const nodes = SERVICES.map((s) => {
    const mid = (s.lead[0] + s.lead[1]) / 2;
    return { ...s, p: pt(C, s.brg, radius(mid, R)), q0: pt(C, s.brg, radius(s.lead[0], R)), q1: pt(C, s.brg, radius(s.lead[1], R)) };
  });
  return { kind, W, H, C, R, nodes };
}

export function scopeSvg(kind) {
  const L = layoutFor(kind), { W, H, C, R } = L;
  const by = Object.fromEntries(L.nodes.map((n) => [n.slug, n]));
  let s = '';
  s += `<g class="sc-rings">`;
  for (const [d] of RINGS) s += `<circle cx="${C.x}" cy="${C.y}" r="${radius(d, R).toFixed(1)}"/>`;
  s += `</g><g class="sc-ringlabels">`;
  for (const [d, lab] of RINGS) s += `<text x="${C.x + 4}" y="${(C.y - radius(d, R) - 4).toFixed(1)}">${lab}</text>`;
  s += `</g><g class="sc-bundles">`;
  for (const [a, b] of BUNDLES) {
    const A = by[a].p, B = by[b].p, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
    const dx = mx - C.x, dy = my - C.y, d = Math.hypot(dx, dy) || 1, k = 0.35 * R;
    s += `<path d="M${A.x} ${A.y} Q${(mx + (dx / d) * k).toFixed(1)} ${(my + (dy / d) * k).toFixed(1)} ${B.x} ${B.y}"/>`;
  }
  s += `</g>`;
  for (const n of L.nodes) {
    s += `<g class="sc-svc" data-node="${n.slug}">`;
    s += `<line class="sc-spoke" x1="${C.x}" y1="${C.y}" x2="${n.p.x}" y2="${n.p.y}"/>`;
    if (n.lead[0] !== n.lead[1]) s += `<line class="sc-range" x1="${n.q0.x}" y1="${n.q0.y}" x2="${n.q1.x}" y2="${n.q1.y}"/>`;
    if (L.kind === 'wide') {
      const ex = n.side === 'r' ? L.RX - 18 : L.LX + 18, ax = n.side === 'r' ? L.RX - 4 : L.LX + 4;
      s += `<polyline class="sc-leader" points="${n.p.x},${n.p.y} ${ex},${n.ly} ${ax},${n.ly}"/>`;
    } else {
      const left = n.brg >= 180, nx = n.p.x + (left ? -9 : 9);
      s += `<text class="sc-no" x="${nx.toFixed(1)}" y="${(n.p.y + 4).toFixed(1)}" text-anchor="${left ? 'end' : 'start'}">${n.no}</text>`;
    }
    s += `<circle class="sc-node" cx="${n.p.x}" cy="${n.p.y}" r="5.5"/>`;
    s += `</g>`;
  }
  s += `<g class="sc-centre"><rect x="${C.x - 5}" y="${C.y - 5}" width="10" height="10"/></g>`;
  return `<svg class="scope__svg scope__svg--${kind}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">${s}</svg>`;
}

if (process.argv[1] && process.argv[1].endsWith('scope-geometry.mjs')) {
  console.log(scopeSvg('wide'));
  console.log(scopeSvg('narrow'));
}
