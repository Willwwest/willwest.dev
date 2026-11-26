// controlroom: the service scope in the home hero (ART-DIRECTION.md 12.1).
//
// The static SVG (src/figs/scope.mjs) is the complete drawing and this scene's first frame. Once
// live, the scene takes over the parts that move, the per-service group .sc-live (spoke, range
// bar, node), and draws them on a canvas under the SVG; rings, bundles, leaders, the centre
// square and every word stay crisp SVG and HTML above it (60-fx.css hides .sc-live while
// .scope.is-live). The geometry is rebuilt from the DOM with the same scopeLayout() that drew the
// SVG (data-lead, data-bearing, data-bundles), so world units are viewBox units and the canvas
// lines up with the drawing exactly.
//
// Motion (12.1, 11):
//   the run    once, when the plate is at least half visible and the start is not `settled`:
//              the spokes drop to 15%, seven ink pulses leave the centre together and travel
//              their spokes in 0.35 s + 2.2 s x r/R (so they arrive in lead-time order, training
//              first, SaaS last), each spoke re-inks behind its pulse, and each node fills with
//              ink for 240 ms on arrival. Then it holds. Under 3 s in all.
//   on demand  pointer over or keyboard focus on a label (.scope-node): that service goes red
//              over 120 ms (spoke 1.75 px, range bar, node filled) and one red pulse runs from the
//              centre to it in its lead-time duration. Leave or blur: back to ink after 400 ms.
//              One hot service at a time. Touch is left alone: a tap simply follows the link.
// Nothing loops. Frames are drawn only while something moves and the plate is on screen.
//
// Lifecycle (boot.js): mount(host, kind, { settled, onDown }) -> { destroy }. When the scene
// stops on its own (lost GPU context, a failed frame) it hands the drawing back to the static
// SVG and calls onDown(reason).
import { BufferGeometry, CircleGeometry, RingGeometry, Color } from 'three';
import { scopeLayout, NODE_R } from '../../site/src/figs/scope.mjs';
import { orthoStage, ribbon, cssColor, basic, mesh, onceVisible, animator, bezier, clamp01, lerp } from './lib.js';

// Drawing (12.1), in CSS px for strokes and viewBox units for radii.
const SPOKE_PX = 1, SPOKE_HOT_PX = 1.75, RANGE_PX = 3, RING_PX = 1.5;
const SPOKE_O = 0.7, DIM_O = 0.15;
const PULSE_R = 3.5;
// Timing, seconds.
const DROP = 0.18;          // the spokes fade to 15% before the pulses leave
const FLASH = 0.24;         // a node holds its ink fill this long on arrival
const HOT_IN = 0.12;        // ink to red
const HOT_OUT = 0.12;       // red back to ink...
const LINGER = 0.4;         // ...this long after the pointer or focus leaves
const travel = (r, R) => 0.35 + (2.2 * r) / R;
// a pulse eases away from the centre and settles into its node
const glide = bezier(0.3, 0, 0.25, 1);

export function mount(host, kind, { settled = false, onDown = () => {} } = {}) {
  const scope = host.closest('.scope');
  const plate = host.parentElement;
  const svgs = scope && { wide: scope.querySelector('.scope__svg--wide'), narrow: scope.querySelector('.scope__svg--narrow') };
  const links = scope ? [...scope.querySelectorAll('.scope-node[data-node]')] : [];
  if (!scope || !svgs.wide || !svgs.narrow || !links.length) throw new Error('controlroom: no .scope figure around the host');

  // The plotted services and bundles, from the attributes scope.mjs wrote.
  const services = links.map((a) => ({
    slug: a.dataset.node,
    lead: String(a.dataset.lead || '').split(',').map(Number),
    brg: Number(a.dataset.bearing),
  }));
  const bundles = String(scope.dataset.bundles || '').split(';').filter(Boolean).map((p) => p.split(' '));
  const layouts = { wide: scopeLayout('wide', services, bundles), narrow: scopeLayout('narrow', services, bundles) };

  const INK = cssColor(host, '--ink-1');
  const RED = cssColor(host, '--signal');
  const PAPER = cssColor(host, '--bg-2');

  let L = null;            // the layout drawn now (whichever SVG CSS shows)
  let kindNow = null;
  const st = orthoStage(host, { fit: () => svgs[kindNow].getBoundingClientRect(), width: () => L.W });

  // One set of meshes per service. Render order: every spoke, then every range bar, the pulses,
  // then the nodes, so no line ever crosses a node and a pulse sinks into its node on arrival.
  const items = services.map((s) => {
    const it = {
      slug: s.slug,
      range: s.lead[0] !== s.lead[1],
      ink: mesh(new BufferGeometry(), basic(INK.clone(), SPOKE_O), 1),     // spoke, centre to the pulse
      dim: mesh(new BufferGeometry(), basic(INK.clone(), SPOKE_O), 1),     // spoke, the pulse to the node
      bar: mesh(new BufferGeometry(), basic(INK.clone(), 1), 2),
      pulse: mesh(new CircleGeometry(PULSE_R, 24), basic(INK.clone(), 1), 3),
      fill: mesh(new CircleGeometry(NODE_R, 48), basic(PAPER.clone(), 1), 4),
      ring: mesh(new BufferGeometry(), basic(INK.clone(), 1), 5),
      d: 1,                // lead-time travel duration
      h: 0, hot: false,    // hot amount 0..1 and its target
      coolAt: null,        // clock time to go back to ink
      redAt: null,         // clock time the red pulse left
      over: false,         // pointer over the label
      runDone: false,      // went hot during the run: its run is over
    };
    it.pulse.visible = false;
    for (const m of [it.ink, it.dim, it.bar, it.pulse, it.fill, it.ring]) st.scene.add(m);
    return it;
  });
  const bySlug = new Map(items.map((it) => [it.slug, it]));

  let clock = 0;           // seconds of drawn time (stands still while paused off screen)
  let run = null;          // { t0 } while the one-time run plays
  let runEnd = 0;
  let px = 1;              // world units per CSS px

  // Positions that only change with the layout.
  function place() {
    L = layouts[kindNow];
    let longest = 0;
    L.nodes.forEach((n, i) => {
      const it = items[i];
      it.d = travel(n.r, L.R);
      longest = Math.max(longest, it.d);
      it.fill.position.set(n.p.x, n.p.y, 0);
      it.ring.position.set(n.p.x, n.p.y, 0);
    });
    runEnd = DROP + longest + FLASH;
  }

  // Stroke widths are CSS px, so they are rebuilt whenever the drawing's scale changes.
  function strokes() {
    px = 1 / st.s;
    L.nodes.forEach((n, i) => {
      const it = items[i];
      if (it.range) ribbon([n.q0, n.q1], RANGE_PX * px, it.bar.geometry);
      it.bar.visible = it.range;
      it.ring.geometry.dispose();
      it.ring.geometry = new RingGeometry(NODE_R - (RING_PX / 2) * px, NODE_R + (RING_PX / 2) * px, 48);
    });
  }

  const tmp = new Color();
  const mix = (a, b, t, out) => out.copy(a).lerp(b, clamp01(t));

  function draw(dt) {
    clock += dt;
    let moving = false;
    const t = run ? clock - run.t0 : Infinity;
    if (run && t >= runEnd) run = null;
    if (run) moving = true;
    L.nodes.forEach((n, i) => {
      const it = items[i];
      // hot amount toward its target; the leave waits LINGER first
      if (it.coolAt !== null && clock >= it.coolAt) { it.hot = false; it.coolAt = null; }
      if (it.coolAt !== null) moving = true;
      const target = it.hot ? 1 : 0;
      if (it.h !== target) {
        it.h = target > it.h ? Math.min(1, it.h + dt / HOT_IN) : Math.max(0, it.h - dt / HOT_OUT);
        moving = true;
      }
      const h = it.h;

      // the run: how much of the spoke is inked, where the pulse is, the arrival flash
      let inked = 1, dimO = SPOKE_O, pulseAt = null, flash = 0;
      if (run && !it.runDone) {
        if (t < DROP) { inked = 0; dimO = lerp(SPOKE_O, DIM_O, t / DROP); }
        else if (t < DROP + it.d) { inked = glide((t - DROP) / it.d); dimO = DIM_O; pulseAt = inked; }
        else {
          const a = t - DROP - it.d;
          flash = a < FLASH * 0.6 ? 1 : clamp01(1 - (a - FLASH * 0.6) / (FLASH * 0.4));
        }
      }
      // the red pulse of a hot service
      let red = false;
      if (it.redAt !== null) {
        const u = (clock - it.redAt) / it.d;
        if (u >= 1 || !it.hot) it.redAt = null;
        else { pulseAt = glide(u); red = true; moving = true; }
      }

      const C = L.C, P = n.p;
      const cut = { x: C.x + (P.x - C.x) * inked, y: C.y + (P.y - C.y) * inked };
      const w = lerp(SPOKE_PX, SPOKE_HOT_PX, h) * px;
      const lineColour = mix(INK, RED, h, tmp);
      ribbon([C, cut], w, it.ink.geometry);
      ribbon([cut, P], w, it.dim.geometry);
      it.ink.visible = inked > 0;
      it.dim.visible = inked < 1;
      it.ink.material.color.copy(lineColour);
      it.dim.material.color.copy(lineColour);
      it.ink.material.opacity = lerp(SPOKE_O, 1, h);
      it.dim.material.opacity = lerp(dimO, 1, h);
      it.bar.material.color.copy(lineColour);
      it.ring.material.color.copy(lineColour);
      // node fill: paper, ink for a moment on arrival, red while hot
      mix(PAPER, INK, flash, it.fill.material.color).lerp(RED, h);

      it.pulse.visible = pulseAt !== null;
      if (pulseAt !== null) {
        it.pulse.position.set(C.x + (P.x - C.x) * pulseAt, C.y + (P.y - C.y) * pulseAt, 0);
        it.pulse.material.color.copy(red ? RED : INK);
      }
    });
    st.render();
    return moving;
  }

  // ---- lifecycle ---------------------------------------------------------------------------
  let live = false, stopped = false;
  const anim = animator(host, draw, { onError: (err) => down('error', err) });

  // Re-measure; switch layouts when CSS swaps the SVG; draw. False while there is nothing to fit.
  function relayout() {
    const k = getComputedStyle(svgs.wide).display !== 'none' ? 'wide' : 'narrow';
    if (k !== kindNow) { kindNow = k; place(); }
    if (!st.resize()) return false;
    strokes();
    anim.now();
    return true;
  }

  function goLive() {
    if (live || stopped) return;
    // A keyboard user can reach a service while the scene chunk is still loading.
    // Carry the static highlight into the first canvas frame synchronously.
    const selected = links.find((a) => a.matches(':focus-visible')) || links.find((a) => a.matches(':hover'));
    if (selected) {
      const item = bySlug.get(selected.dataset.node);
      item.h = 1;
      item.over = selected.matches(':hover');
      item.runDone = true;
      enter(selected);
    }
    if (!relayout()) return; // not laid out yet: the ResizeObserver brings us back
    live = true;
    // the first frame is on the canvas: swap in the same task, so no frame shows both or neither
    host.classList.add('is-live');
    scope.classList.add('is-live');
    if (!settled) stopWatch = onceVisible(plate, startRun, 0.5);
  }

  function startRun() {
    if (stopped) return;
    run = { t0: clock };
    anim.want();
  }

  // ---- hot state ---------------------------------------------------------------------------
  function enter(a) {
    const it = bySlug.get(a.dataset.node);
    if (!it || stopped) return;
    for (const o of items) if (o !== it && (o.hot || o.coolAt !== null)) { o.hot = false; o.coolAt = null; o.over = false; }
    it.coolAt = null;
    if (run) it.runDone = true;
    if (!it.hot) { it.hot = true; it.redAt = clock; }
    anim.want();
  }
  function leave(a) {
    const it = bySlug.get(a.dataset.node);
    if (!it || !it.hot) return;
    if (it.over || a.matches(':focus-visible')) return;
    it.coolAt = clock + LINGER;
    anim.want();
  }
  const onOver = (e) => {
    if (e.pointerType === 'touch') return; // a tap follows the link; nothing to show first
    const a = e.currentTarget, it = bySlug.get(a.dataset.node);
    if (it) it.over = true;
    enter(a);
  };
  const onOut = (e) => {
    const a = e.currentTarget, it = bySlug.get(a.dataset.node);
    if (it) it.over = false;
    leave(a);
  };
  const onFocus = (e) => { if (e.currentTarget.matches(':focus-visible')) enter(e.currentTarget); };
  const onBlur = (e) => leave(e.currentTarget);
  for (const a of links) {
    a.addEventListener('pointerenter', onOver);
    a.addEventListener('pointerleave', onOut);
    a.addEventListener('focus', onFocus);
    a.addEventListener('blur', onBlur);
  }

  const ro = new ResizeObserver(() => { if (live) relayout(); else goLive(); });
  ro.observe(plate);
  let stopWatch = null;

  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  // Hand the drawing back to the static SVG and free the GPU.
  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    ro.disconnect();
    if (stopWatch) stopWatch();
    st.canvas.removeEventListener('webglcontextlost', onLost);
    for (const a of links) {
      a.removeEventListener('pointerenter', onOver);
      a.removeEventListener('pointerleave', onOut);
      a.removeEventListener('focus', onFocus);
      a.removeEventListener('blur', onBlur);
    }
    host.classList.remove('is-live');
    scope.classList.remove('is-live');
    st.dispose();
  }
  function down(reason, err) {
    if (stopped) return;
    if (err) console.warn('fx: controlroom', err);
    teardown();
    onDown(reason);
  }

  goLive();
  return { destroy: teardown };
}
