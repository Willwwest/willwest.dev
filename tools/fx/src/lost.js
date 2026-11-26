// lost: the 404 field map (ART-DIRECTION.md 12.4).
//
// The static map (src/figs/lostmap.mjs) is complete: roads, the four places, the dashed route
// that wanders off the map's right edge, and the live node mark ("you are here") outside it.
// Without the scene, hovering or focusing a place swaps the wander for that place's route at
// once (60-fx.css, :has()). With it, the route is drawn instead: dash by dash, from the red mark
// to the place, over 1.2 s, then it holds. The wander stays SVG throughout (CSS hides it while a
// place is hot), so the first frame is the static map exactly; the canvas only ever holds the
// route being drawn. Any link on the page with [data-place] drives it (the 404 page's ruled list
// is the map labels' HTML twin).
//
// Lifecycle (boot.js): mount(host, kind, { settled, onDown }) -> { destroy }.
import { BufferGeometry } from 'three';
import { lostLayout } from '../../site/src/figs/lostmap.mjs';
import { orthoStage, ribbons, dashes, polyLength, cssColor, basic, mesh, animator, easeInOut } from './lib.js';

const ROUTE_PX = 1.25;      // the static route's stroke (60-fx.css .lm-route)
const DASH_PX = 4;          // stroke-dasharray: 4 4
const DRAW = 1.2;           // seconds to draw a route

export function mount(host, kind, { onDown = () => {} } = {}) {
  const fig = host.closest('.lost');
  const svg = fig && fig.querySelector('.lost__svg');
  const keys = fig ? [...fig.querySelectorAll('.lost-place[data-place]')].map((a) => a.dataset.place) : [];
  if (!fig || !svg || !keys.length) throw new Error('lost: no .lost map around the host');

  const L = lostLayout(keys.map((key) => ({ key })));
  const routes = Object.fromEntries(keys.map((k) => {
    const pts = L.routes[k].points;
    return [k, { pts, len: polyLength(pts) }];
  }));

  const st = orthoStage(host, { fit: () => svg.getBoundingClientRect(), width: L.W });
  const route = mesh(new BufferGeometry(), basic(cssColor(host, '--ink-1'), 1), 1);
  route.visible = false;
  st.scene.add(route);

  let hot = null;           // the place whose route is drawn
  let t = 0;                // seconds into drawing it

  function draw(dt) {
    let moving = false;
    if (hot) {
      t = Math.min(DRAW, t + dt);
      const r = routes[hot];
      const px = 1 / st.s;
      ribbons(dashes(r.pts, DASH_PX * px, DASH_PX * px, r.len * easeInOut(t / DRAW)), ROUTE_PX * px, route.geometry);
      route.visible = true;
      moving = t < DRAW;
    } else route.visible = false;
    st.render();
    return moving;
  }

  let live = false, stopped = false;
  const anim = animator(host, draw, { onError: (err) => down('error', err) });

  function relayout() {
    if (!st.resize()) return false;
    anim.now();
    return true;
  }

  function goLive() {
    if (live || stopped || !relayout()) return;
    live = true;
    host.classList.add('is-live');
    fig.classList.add('is-live');
    sync();
  }

  // The hot place mirrors the CSS rule: a [data-place] link under the pointer or with visible
  // focus. Re-read on every change, so the canvas and the CSS never disagree.
  function sync() {
    const a = document.querySelector('a[data-place]:hover, a[data-place]:focus-visible');
    const key = a && routes[a.dataset.place] ? a.dataset.place : null;
    if (key === hot) return;
    hot = key;
    t = 0;
    anim.want();
    anim.now();
  }
  // after the event, once :hover and :focus-visible have moved
  const onChange = (e) => { if (e.target instanceof Element && e.target.closest('a[data-place]')) requestAnimationFrame(() => { if (!stopped) sync(); }); };
  const events = ['pointerover', 'pointerout', 'focusin', 'focusout'];
  for (const ev of events) document.addEventListener(ev, onChange);

  const ro = new ResizeObserver(() => { if (live) relayout(); else goLive(); });
  ro.observe(svg);
  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    ro.disconnect();
    for (const ev of events) document.removeEventListener(ev, onChange);
    st.canvas.removeEventListener('webglcontextlost', onLost);
    host.classList.remove('is-live');
    fig.classList.remove('is-live');
    st.dispose();
  }
  function down(reason, err) {
    if (stopped) return;
    if (err) console.warn('fx: lost', err);
    teardown();
    onDown(reason);
  }

  goLive();
  return { destroy: teardown };
}
