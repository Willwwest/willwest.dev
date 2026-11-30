// lost: the 404 field map (ART-DIRECTION.md 12.4).
//
// The static map (src/figs/lostmap.mjs) is complete: roads, the four places, the dashed route
// that wanders off the map's right edge, and the live node mark ("you are here") outside it.
// Without the scene, hovering or focusing a place swaps the wander for that place's route at
// once (60-fx.css, :has()). With it, the route is drawn instead: dash by dash, from the red mark
// to the place, over 1.2 s, then it holds until another destination is chosen. The wander stays
// SVG, so the first frame is the static map exactly; the canvas only ever holds the
// route being drawn. Any link on the page with [data-place] drives it (the 404 page's ruled list
// is the map labels' HTML twin).
//
// Lifecycle (boot.js): mount(host, kind, { settled, onDown }) -> { destroy }.
import { BufferGeometry } from 'three';
import { lostLayout } from '../../site/src/figs/lostmap.mjs';
import { orthoStage, ribbons, dashes, polyLength, cssColor, basic, mesh, animator, easeInOut } from './lib.js';

const ROUTE_PX = 1.25;      // the static route's stroke (60-fx.css .lm-route)
const DASH_PX = 4;          // stroke-dasharray: 4 4
const DRAW_MS = 1200;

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

  let destination = null;
  let startedAt = 0;

  function draw(dt, now) {
    const progress = Math.min(1, (now - startedAt) / DRAW_MS);
    if (destination) {
      const r = routes[destination];
      const px = 1 / st.s;
      ribbons(dashes(r.pts, DASH_PX * px, DASH_PX * px, r.len * easeInOut(progress)), ROUTE_PX * px, route.geometry);
      route.visible = true;
    }
    st.render();
    return destination !== null && progress < 1;
  }

  let live = false, stopped = false;
  const anim = animator(host, draw, { onError: (err) => down('error', err) });

  function relayout() {
    if (!st.resize()) return false;
    return anim.now();
  }

  function goLive() {
    if (live || stopped || !relayout()) return;
    live = true;
    host.classList.add('is-live');
    fig.classList.add('is-live');
    // A reader may have already chosen a place while the lazy scene was loading.
    select(document.querySelector('a[data-place]:focus-visible') || document.querySelector('a[data-place]:hover'));
  }

  function select(link) {
    const key = link?.dataset.place;
    if (!live || !Object.hasOwn(routes, key) || destination === key) return;
    destination = key;
    fig.dataset.route = key;
    startedAt = performance.now();
    anim.want();
  }
  const onSelect = (event) => select(event.target.closest?.('a[data-place]'));
  document.addEventListener('pointerover', onSelect);
  document.addEventListener('focusin', onSelect);

  const ro = new ResizeObserver(() => { if (live) relayout(); else goLive(); });
  ro.observe(svg);
  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    ro.disconnect();
    document.removeEventListener('pointerover', onSelect);
    document.removeEventListener('focusin', onSelect);
    st.canvas.removeEventListener('webglcontextlost', onLost);
    host.classList.remove('is-live');
    fig.classList.remove('is-live');
    delete fig.dataset.route;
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
