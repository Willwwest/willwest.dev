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

import { html, raw, attrs } from '../lib/html.mjs';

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

// A smooth path through points (Catmull-Rom, as cubic Beziers). Returns { d, points } where
// points samples the curve (the scene draws from them).
function smooth(pts, { samples = 10 } = {}) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  const out = [{ ...pts[0] }];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${r1(c1.x)} ${r1(c1.y)} ${r1(c2.x)} ${r1(c2.y)} ${p2.x} ${p2.y}`;
    for (let k = 1; k <= samples; k++) {
      const t = k / samples, u = 1 - t;
      out.push({
        x: r1(u * u * u * p1.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p2.x),
        y: r1(u * u * u * p1.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p2.y),
      });
    }
  }
  return { d, points: out };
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
  // Roads: a main road down the middle band, a cross road between the rows, spurs to each place,
  // and two minor roads so the sheet reads as a map rather than a diagram.
  const roads = [
    smooth([{ x: 236, y: M.y }, { x: 246, y: 70 }, { x: 232, y: 150 }, { x: 246, y: 230 }, { x: 236, y: 320 }, { x: 250, y: M.y + M.h }]).d,
    smooth([{ x: M.x, y: 214 }, { x: 96, y: 206 }, { x: 170, y: 196 }, { x: 240, y: 200 }, { x: 330, y: 190 }, { x: 420, y: 198 }, { x: right, y: 186 }]).d,
    smooth([{ x: by.services.x, y: by.services.y }, { x: 206, y: 112 }, { x: 238, y: 118 }]).d,
    smooth([{ x: by.call.x, y: by.call.y }, { x: 274, y: 104 }, { x: 243, y: 96 }]).d,
    smooth([{ x: by.home.x, y: by.home.y }, { x: 206, y: 286 }, { x: 240, y: 280 }]).d,
    smooth([{ x: by.pricing.x, y: by.pricing.y }, { x: 272, y: 300 }, { x: 239, y: 306 }]).d,
    smooth([{ x: 420, y: 198 }, { x: 440, y: 250 }, { x: 430, y: 330 }, { x: 452, y: M.y + M.h }]).d,
    smooth([{ x: M.x, y: 52 }, { x: 80, y: 60 }, { x: 150, y: 48 }, { x: 241, y: 40 }]).d,
  ];
  const end = (p, from) => toward(p, from, PLACE_R + 2.5);
  // The wander: out of Home, round the south of the map, then off its right edge to "here".
  const wanderPts = [
    end(by.home, { x: 214, y: 326 }), { x: 214, y: 334 }, { x: 268, y: 356 }, { x: 330, y: 340 },
    { x: 384, y: 356 }, { x: 446, y: 342 }, { x: 476, y: 288 }, { x: 488, y: 236 }, { x: right, y: 212 },
    { x: 548, y: 204 }, toward(HERE, { x: 548, y: 204 }, 11),
  ];
  const route = smooth(wanderPts);
  // From "here" back to each place, approaching from the open band between the label rows.
  const via = {
    home: [{ x: 512, y: 214 }, { x: 430, y: 236 }, { x: 330, y: 252 }, { x: 236, y: 266 }],
    services: [{ x: 512, y: 194 }, { x: 420, y: 178 }, { x: 310, y: 160 }, { x: 222, y: 134 }],
    call: [{ x: 512, y: 190 }, { x: 440, y: 172 }, { x: 360, y: 154 }, { x: 318, y: 130 }],
    pricing: [{ x: 512, y: 212 }, { x: 440, y: 232 }, { x: 362, y: 252 }, { x: 318, y: 272 }],
  };
  const routes = {};
  for (const p of placed) {
    const pts = via[p.key];
    routes[p.key] = smooth([toward(HERE, pts[0], 11), ...pts, end(p, pts[pts.length - 1])]);
  }
  return { ...LOST_VIEW, map: M, roads, places: placed, route, routes, here: HERE };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function lostSvg(L) {
  const M = L.map;
  let s = `<svg class="lost__svg" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true" focusable="false"><g class="lm-static">`;
  s += `<rect class="lm-neat" x="${M.x}" y="${M.y}" width="${M.w}" height="${M.h}"/>`;
  s += '<g class="lm-roads">';
  for (const d of L.roads) s += `<path d="${d}"/>`;
  s += '</g><g class="lm-places">';
  for (const p of L.places) s += `<circle data-place="${esc(p.key)}" cx="${p.x}" cy="${p.y}" r="${PLACE_R}"/>`;
  s += `</g><g class="lm-here"><circle class="lm-here__ring" cx="${L.here.x}" cy="${L.here.y}" r="9"/><circle class="lm-here__dot" cx="${L.here.x}" cy="${L.here.y}" r="4"/></g>`;
  s += '</g><g class="lm-routes">';
  s += `<path class="lm-route lm-route--wander" d="${L.route.d}"/>`;
  for (const p of L.places) s += `<path class="lm-route" data-to="${esc(p.key)}" d="${L.routes[p.key].d}"/>`;
  return `${s}</g></svg>`;
}

/** The static figure (12.4). ctx.data supplies callLabel() and bookHref(). */
export function lostMap(ctx, { scene = true, id = null, className = null, caption = null } = {}) {
  const places = lostPlaces(ctx);
  const L = lostLayout(places);
  return html`<figure ${attrs({ class: ['lost', className].filter(Boolean).join(' '), id, 'data-fx-scope': scene })}>
  <div class="lost__plate plate">
    ${raw(lostSvg(L))}
    <nav class="lost__places" aria-label="${LOST_NAV_LABEL}">
      ${L.places.map((p) => html`<a ${attrs({ class: `lost-place lost-place--${p.side}`, href: p.href, 'data-place': p.key })}>${p.label}</a>`)}
    </nav>
    <span class="lost__here" aria-hidden="true">You are here</span>
    ${scene ? html`<div class="fx-host lost__fx" data-fx="lost" aria-hidden="true"></div>` : null}
  </div>
  ${caption ? html`<figcaption class="lost__caption">${caption}</figcaption>` : null}
</figure>`;
}
