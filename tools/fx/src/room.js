// room: the 200 seats (ART-DIRECTION.md 12.3; src/figs/seats.mjs draws the static figure).
//
// The static SVG is the finished room: row 1 filled red (a team of 25), rows 2-3 filled ink (the
// rest of a department of 75), rows 4-8 ink rings (the rest of an all-hands of 200). The scene
// fills it once: 200 ink dots wait as a loose crowd at the back of the room, then file into
// their seats row by row from the front (rows 120 ms apart, 600 ms each, --ease-out), taking
// their tier's mark as they sit; about 1.6 s, then it holds on exactly the static drawing.
// The crowd is set up while the plate is still off screen (the scene loads after first paint,
// and the room sits below the fold on home), so the visitor never sees the room empty itself. If
// the plate is already on screen when the scene arrives (the AI training hero), or the start is
// `settled` (bfcache, a lost context), the scene starts on the finished room and does not run. Hover or focus a tier row (or any [data-tier] link in the figure)
// and the seats outside that tier dim to 20%, as the CSS does for the static SVG.
//
// Geometry is read from the static SVG (every seat's circle, grouped by tier band), so the scene
// draws exactly what seats.mjs drew (sizes from its SEAT_VIEW), in its viewBox units.
//
// Lifecycle (boot.js): mount(host, kind, { settled, onDown }) -> { destroy }.
import { CircleGeometry, RingGeometry, InstancedMesh, Matrix4, Color } from 'three';

import { SEAT_VIEW } from '../../site/src/figs/seats.mjs';
import { orthoStage, cssColor, basic, onceVisible, animator, easeOut, rng, clamp01 } from './lib.js';

const ROW_GAP = 0.12;       // s between rows starting
const WALK = 0.6;           // s for one row to reach its seats
const MARK = 0.12;          // s for a seat to take its tier's mark
const DIM = 0.2, DIM_T = 0.18;
const RING_PX = 1;

export function mount(host, kind, { settled = false, onDown = () => {} } = {}) {
  const fig = host.closest('.seats');
  const svg = fig && fig.querySelector('.seats__svg');
  const bands = svg ? [...svg.querySelectorAll('.seats__band[data-tier]')] : [];
  if (!fig || !svg || !bands.length) throw new Error('room: no .seats figure around the host');
  const vb = svg.viewBox.baseVal;

  // Every seat, with its tier and how the tier is drawn (seats.mjs: signal, ink or ring).
  const seats = [];
  for (const g of bands) {
    const style = g.classList.contains('seats__band--signal') ? 'signal' : g.classList.contains('seats__band--ring') ? 'ring' : 'ink';
    for (const c of g.querySelectorAll('circle')) seats.push({ tier: g.dataset.tier, style, x: c.cx.baseVal.value, y: c.cy.baseVal.value, r: c.r.baseVal.value });
  }
  const tiers = [...new Set(seats.map((s) => s.tier))];
  const rowYs = [...new Set(seats.map((s) => s.y))].sort((a, b) => a - b);
  for (const s of seats) s.row = rowYs.indexOf(s.y);
  seats.sort((a, b) => a.row - b.row || a.x - b.x);
  // a walking person is a seat-sized dot (seats.mjs: 6 units across)
  const R = SEAT_VIEW.size / 2;

  // The crowd at the back of the room: a jittered grid over the lower rows, seeded, so it is the
  // same loose crowd for everyone. Front-most people take the front row, each row in x order,
  // so nobody walks through the people still waiting beside them.
  const rand = rng(200);
  const xs = seats.map((s) => s.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const yTop = rowYs[Math.min(3, rowYs.length - 1)] - 4, yBot = rowYs[rowYs.length - 1] + 6;
  const cols = Math.ceil(Math.sqrt((seats.length * (x1 - x0)) / (yBot - yTop)));
  const rows = Math.ceil(seats.length / cols);
  const cells = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cells.push({ i, j });
  for (let k = cells.length - 1; k > 0; k--) { const m = Math.floor(rand() * (k + 1)); [cells[k], cells[m]] = [cells[m], cells[k]]; }
  const cw = (x1 - x0) / Math.max(1, cols - 1), ch = (yBot - yTop) / Math.max(1, rows - 1);
  const crowd = cells.slice(0, seats.length).map(({ i, j }) => ({
    x: x0 + i * cw + (rand() - 0.5) * cw * 0.7,
    y: yTop + j * ch + (rand() - 0.5) * ch * 0.7,
  })).sort((a, b) => a.y - b.y);
  for (let row = 0, k = 0; row < rowYs.length; row++) {
    const inRow = seats.filter((s) => s.row === row);
    const group = crowd.slice(k, k + inRow.length).sort((a, b) => a.x - b.x);
    inRow.forEach((s, n) => { s.from = group[n]; });
    k += inRow.length;
  }

  const INK = cssColor(host, '--ink-1');
  const RED = cssColor(host, '--signal');
  const st = orthoStage(host, { fit: () => svg.getBoundingClientRect(), width: vb.width });

  // One InstancedMesh of discs (people walking, and the filled seats) and one of rings (the
  // all-hands seats), per tier so each tier can dim on its own.
  const meshes = new Map();
  for (const tier of tiers) {
    const list = seats.filter((s) => s.tier === tier);
    // white material: the instance colours (ink, or ink turning red) are the colour
    const discs = new InstancedMesh(new CircleGeometry(R, 20), basic(new Color(1, 1, 1), 1), list.length);
    const ring = list[0].style === 'ring';
    const rings = ring ? new InstancedMesh(new RingGeometry(1, 2, 24), basic(INK, 1), list.length) : null;
    for (const m of [discs, rings]) {
      if (!m) continue;
      m.frustumCulled = false;
      m.renderOrder = 1;
      st.scene.add(m);
    }
    discs.setColorAt(0, INK); // allocates instanceColor
    meshes.set(tier, { list, discs, rings, dim: 1, dimTo: 1 });
  }

  let clock = 0, run = null, filled = settled;
  const mat = new Matrix4(), col = new Color();
  const at = (s, scale) => mat.makeScale(scale, scale, 1).setPosition(s.x, s.y, 0);

  function draw(dt) {
    clock += dt;
    let moving = false;
    const t = run ? clock - run.t0 : (filled ? Infinity : -1);
    if (run && t > (rowYs.length - 1) * ROW_GAP + WALK + MARK) { run = null; filled = true; }
    if (run) moving = true;
    const ringIn = (RING_PX / 2) / st.s;
    for (const [, m] of meshes) {
      if (m.dim !== m.dimTo) {
        m.dim = m.dimTo > m.dim ? Math.min(m.dimTo, m.dim + (dt / DIM_T) * (1 - DIM)) : Math.max(m.dimTo, m.dim - (dt / DIM_T) * (1 - DIM));
        moving = true;
      }
      m.discs.material.opacity = m.dim;
      if (m.rings) m.rings.material.opacity = m.dim;
      m.list.forEach((s, i) => {
        // u: 0 waiting in the crowd, 1 seated; v: 0..1 taking the tier's mark after sitting
        const start = s.row * ROW_GAP;
        const u = t < 0 ? 0 : clamp01((t - start) / WALK);
        const v = t < 0 ? 0 : clamp01((t - start - WALK) / MARK);
        const e = easeOut(u);
        const p = { x: s.from.x + (s.x - s.from.x) * e, y: s.from.y + (s.y - s.from.y) * e };
        if (s.style === 'ring') {
          // the dot opens into a ring as it sits
          m.discs.setMatrixAt(i, at(p, 1 - v));
          m.rings.setMatrixAt(i, mat.makeScale(1, 1, 1).setPosition(s.x, s.y, 0));
          m.discs.setColorAt(i, INK);
        } else {
          m.discs.setMatrixAt(i, at(p, 1));
          m.discs.setColorAt(i, s.style === 'signal' ? col.copy(INK).lerp(RED, v) : INK);
        }
      });
      m.discs.instanceMatrix.needsUpdate = true;
      m.discs.instanceColor.needsUpdate = true;
      if (m.rings) {
        // ring stroke in CSS px: rebuilt when the scale changes; shown as each seat is taken
        const want = `${(m.list[0].r - ringIn).toFixed(4)}`;
        if (m.ringKey !== want) {
          m.ringKey = want;
          m.rings.geometry.dispose();
          m.rings.geometry = new RingGeometry(m.list[0].r - ringIn, m.list[0].r + ringIn, 24);
        }
        let shown = 0;
        m.list.forEach((s, i) => {
          const v = t < 0 ? 0 : clamp01((t - s.row * ROW_GAP - WALK) / MARK);
          m.rings.setMatrixAt(i, at(s, v > 0 ? 1 : 0));
          if (v > 0) shown++;
        });
        m.rings.count = m.list.length;
        m.rings.instanceMatrix.needsUpdate = true;
        m.rings.visible = shown > 0;
      }
    }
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
    if (live || stopped) return;
    // Already on screen when the scene arrives (a hero, a fast scroll): the visitor has seen the
    // finished room, so it stays finished rather than emptying itself into a crowd.
    const r = svg.getBoundingClientRect();
    if (!filled && r.height && r.bottom > 0 && r.top < innerHeight) filled = true;
    if (!relayout()) return;
    live = true;
    host.classList.add('is-live');
    fig.classList.add('is-live');
    sync();
    if (!filled) stopWatch = onceVisible(svg, () => { if (!stopped) { run = { t0: clock }; anim.want(); } }, 0.5);
  }

  // Dimming mirrors the CSS: a team row keeps only the team, a department keeps team and
  // department (rows 1-3), all-hands keeps everyone.
  function sync() {
    const a = fig.querySelector('[data-tier]:is(a, button):hover, [data-tier]:is(a, button):focus-visible');
    const hot = a ? a.dataset.tier : null;
    const keep = hot ? tiers.slice(0, tiers.indexOf(hot) + 1) : tiers;
    for (const [tier, m] of meshes) m.dimTo = keep.includes(tier) ? 1 : DIM;
    anim.want();
  }
  const onChange = (e) => { if (e.target instanceof Element && e.target.closest('[data-tier]')) requestAnimationFrame(() => { if (!stopped) sync(); }); };
  const events = ['pointerover', 'pointerout', 'focusin', 'focusout'];
  for (const ev of events) fig.addEventListener(ev, onChange);

  let stopWatch = null;
  const ro = new ResizeObserver(() => { if (live) relayout(); else goLive(); });
  ro.observe(svg);
  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    ro.disconnect();
    if (stopWatch) stopWatch();
    for (const ev of events) fig.removeEventListener(ev, onChange);
    st.canvas.removeEventListener('webglcontextlost', onLost);
    host.classList.remove('is-live');
    fig.classList.remove('is-live');
    st.dispose();
  }
  function down(reason, err) {
    if (stopped) return;
    if (err) console.warn('fx: room', err);
    teardown();
    onDown(reason);
  }

  goLive();
  return { destroy: teardown };
}
