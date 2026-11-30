// The 404 field map (ART-DIRECTION.md 12.4, contract C4).
//
// A map printed on a plate (viewBox 640 x 400): a 1px neatline round the mapped area, a few 1px
// ink roads, four places (Home, Services, Pricing, Set up a call) whose names are real HTML links,
// and a dashed ink route that leaves Home, wanders, and runs off the map's right edge to the live
// node mark (red disc in a dashed red ring), "You are here", in the margin just outside the map.
// Hover or focus a place and the route redraws from the red mark to it: the lost scene draws it
// over 1.2 s; without the scene (no WebGL, reduced motion, Save-Data) CSS shows that place's
// route at once (60-fx.css, :has()).
//
// The places sit in a 2 x 2 arrangement so their labels (HTML, positioned by a CSS grid over the
// map) never collide, down to a 280px plate: left names end just short of their marker, right
// names start just after theirs, and the roads keep to the band between the markers.
//
// Pure module: no DOM, no three.js, no import from src/data (labels and hrefs come in through
// ctx.data: callLabel(), bookHref()). The lost scene imports lostLayout() for the same routes.
//
//   LOST_VIEW, LOST_MAP              viewBox and the neatline rectangle
//   lostPlaces(ctx)                  [{ key, label, href }] Home, Services, Pricing, the call
//   lostLayout(places?)              { W, H, map, roads, places, route, routes, here }
//   lostMap(ctx, { id, className, caption })   the static <figure class="lost">
//
// DOM (60-fx.css; lost.js):
//   figure.lost[data-fx-scope]
//     div.lost__plate.plate
//       svg.lost__svg (aria-hidden)
//         g.lm-static: rect.lm-neat, g.lm-roads > path, g.lm-places > circle[data-place], g.lm-here
//         g.lm-routes: path.lm-route.lm-route--wander, path.lm-route[data-to=<key>] x4 (hidden until hot)
//       nav.lost__places[aria-label] > a.lost-place[href][data-place] x4
//       span.lost__here[aria-hidden] "You are here"
//       div.fx-host.lost__fx[data-fx="lost"][aria-hidden]
//   Other links on the page with [data-place="<key>"] (the 404 page's ruled list) drive the
//   scene too.

import { html, attrs } from '../lib/html.mjs';

export const LOST_VIEW = { W: 640, H: 400 };
// the mapped area; the margin right of it (512 to 640) is off the map
export const LOST_MAP = { x: 16, y: 16, w: 496, h: 368 };
export const PLACE_R = 4.5;
export const LOST_NAV_LABEL = 'Places on the map';

// Marker columns and rows (60-fx.css lays the HTML names out on the same grid: left names end
// 12 units before x 176, right names start 12 units after x 304; rows at 25% and 75%).
const COL = { l: 176, r: 304 };
const ROW = { t: LOST_MAP.y + LOST_MAP.h * 0.25, b: LOST_MAP.y + LOST_MAP.h * 0.75 }; // 108, 292
const SLOTS = {
  services: { x: COL.l, y: ROW.t, side: 'l' },
  call: { x: COL.r, y: ROW.t, side: 'r' },
  home: { x: COL.l, y: ROW.b, side: 'l' },
  pricing: { x: COL.r, y: ROW.b, side: 'r' },
};
const HERE = { x: 576, y: 200 };

/** The four places, labels and hrefs from the data (the call label through callLabel()). */
export function lostPlaces(ctx) {
  const data = (ctx && ctx.data) || ctx || {};
  const call = typeof data.callLabel === 'function' ? data.callLabel() : 'Set up a call';
  const book = typeof data.bookHref === 'function' ? data.bookHref() : '/book/';
  return [
    { key: 'home', label: 'Home', href: '/' },
    { key: 'services', label: 'Services', href: '/services/' },
    { key: 'pricing', label: 'Pricing', href: '/pricing/' },
    { key: 'call', label: call, href: book },
  ];
}

const r1 = (n) => +n.toFixed(1);

// A road segment between two junctions. The SVG uses the cubic commands and WebGL uses
// samples of the same curves. A return trip joins segments without smoothing across a turn.
function road(pts) {
  const start = pts[0];
  let curves = '';
  const samples = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    curves += `C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${p2.x} ${p2.y}`;
    for (let k = 1; k <= 10; k++) {
      const t = k / 10, u = 1 - t;
      samples.push({
        x: r1(u * u * u * p1.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p2.x),
        y: r1(u * u * u * p1.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p2.y),
      });
    }
  }
  return { start, curves, samples };
}

function pathThrough(...segments) {
  const start = segments[0].start;
  return {
    d: `M${start.x} ${start.y}` + segments.map((s) => s.curves).join(''),
    points: [start, ...segments.flatMap((s) => s.samples)],
  };
}

// a point `d` units from a towards b
const toward = (a, b, d) => { const L = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: r1(a.x + ((b.x - a.x) * d) / L), y: r1(a.y + ((b.y - a.y) * d) / L) }; };

/** Pure geometry (viewBox units = the scene's world units). */
export function lostLayout(places = lostPlaces()) {
  const M = LOST_MAP;
  const right = M.x + M.w; // 512: the map's right edge
  const placed = places.map((p) => {
    const s = SLOTS[p.key];
    if (!s) throw new Error(`lostLayout(): no slot for place "${p.key}"`);
    return { ...p, x: s.x, y: s.y, side: s.side };
  });
  const by = Object.fromEntries(placed.map((p) => [p.key, p]));
  const end = (p, from) => toward(p, from, PLACE_R + 2.5);
  const edge = { x: right, y: 207 };
  const east = { x: 421, y: 184 };
  const crossroads = { x: 239, y: 202 };
  const north = { x: 247, y: 126 };
  const south = { x: 224, y: 268 };
  const approach = road([toward(HERE, edge, 11), { x: 546, y: 201 }, edge]);
  const entryRoad = road([edge, { x: 479, y: 197 }, east]);
  const crossRoad = road([east, { x: 352, y: 177 }, { x: 301, y: 194 }, crossroads]);
  const northRoad = road([crossroads, { x: 230, y: 172 }, north]);
  const southRoad = road([crossroads, { x: 246, y: 227 }, south]);
  const spur = (junction, bend, place) => road([junction, bend, end(place, bend)]);
  const turns = {
    services: [northRoad, spur(north, { x: 209, y: 115 }, by.services)],
    call: [northRoad, spur(north, { x: 274, y: 118 }, by.call)],
    home: [southRoad, spur(south, { x: 196, y: 275 }, by.home)],
    pricing: [southRoad, spur(south, { x: 259, y: 289 }, by.pricing)],
  };
  const roads = [
    entryRoad, crossRoad, northRoad, southRoad,
    ...Object.values(turns).map(([, branch]) => branch),
    road([north, { x: 257, y: 77 }, { x: 242, y: 52 }, { x: 250, y: M.y }]),
    road([south, { x: 225, y: 302 }, { x: 258, y: 346 }, { x: 247, y: M.y + M.h }]),
    road([crossroads, { x: 167, y: 192 }, { x: 117, y: 207 }, { x: M.x, y: 214 }]),
    road([east, { x: 444, y: 239 }, { x: 429, y: 311 }, { x: 452, y: M.y + M.h }]),
    road([{ x: M.x, y: 55 }, { x: 95, y: 65 }, { x: 149, y: 47 }, { x: 242, y: 52 }]),
  ].map((segment) => pathThrough(segment).d);
  // The wander: out of Home, round the south of the map, then off its right edge to "here".
  const wanderPts = [
    end(by.home, { x: 214, y: 326 }), { x: 214, y: 334 }, { x: 268, y: 356 }, { x: 330, y: 340 },
    { x: 384, y: 356 }, { x: 446, y: 342 }, { x: 476, y: 288 }, { x: 488, y: 236 }, { x: right, y: 212 },
    { x: 548, y: 204 }, toward(HERE, { x: 548, y: 204 }, 11),
  ];
  const route = pathThrough(road(wanderPts));
  const routes = Object.fromEntries(placed.map(({ key }) =>
    [key, pathThrough(approach, entryRoad, crossRoad, ...turns[key])]));
  return { ...LOST_VIEW, map: M, roads, places: placed, route, routes, here: HERE };
}

function lostSvg({ W, H, map, roads, places, route, routes, here }) {
  return html`<svg class="lost__svg" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
    <g class="lm-static">
      <rect class="lm-neat" x="${map.x}" y="${map.y}" width="${map.w}" height="${map.h}"/>
      <g class="lm-roads">${roads.map((d) => html`<path d="${d}"/>`)}</g>
      <g class="lm-places">${places.map((p) => html`<circle data-place="${p.key}" cx="${p.x}" cy="${p.y}" r="${PLACE_R}"/>`)}</g>
      <g class="lm-here">
        <circle class="lm-here__ring" cx="${here.x}" cy="${here.y}" r="9"/>
        <circle class="lm-here__dot" cx="${here.x}" cy="${here.y}" r="4"/>
      </g>
    </g>
    <g class="lm-routes">
      <path class="lm-route lm-route--wander" d="${route.d}"/>
      ${places.map(({ key }) => html`<path class="lm-route" data-to="${key}" d="${routes[key].d}"/>`)}
    </g>
  </svg>`;
}

/** The static figure (12.4). ctx.data supplies callLabel() and bookHref(). */
export function lostMap(ctx, { scene = true, id = null, className = null, caption = null } = {}) {
  const places = lostPlaces(ctx);
  const L = lostLayout(places);
  return html`<figure ${attrs({ class: ['lost', className].filter(Boolean).join(' '), id, 'data-fx-scope': scene })}>
  <div class="lost__plate plate">
    ${lostSvg(L)}
    <nav class="lost__places" aria-label="${LOST_NAV_LABEL}">
      ${L.places.map((p) => html`<a ${attrs({ class: `lost-place lost-place--${p.side}`, href: p.href, 'data-place': p.key })}>${p.label}</a>`)}
    </nav>
    <span class="lost__here" aria-hidden="true">You are here</span>
    ${scene ? html`<div class="fx-host lost__fx" data-fx="lost" aria-hidden="true"></div>` : null}
  </div>
  ${caption ? html`<figcaption class="lost__caption">${caption}</figcaption>` : null}
</figure>`;
}

// Public page contract. The styleguide and scene fixtures still import lostMap.
export { lostMap as lostmapFigure };
