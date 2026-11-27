// room: the 200 seats (ART-DIRECTION.md 12.3; src/figs/seats.mjs draws the static figure).
//
// The static SVG is the finished room: row 1 filled red (a team of 25), rows 2-3 filled ink (the
// rest of a department of 75), rows 4-8 ink rings (the rest of an all-hands of 200). The scene
// fills it once: 200 ink dots wait as a loose crowd at the back of the room, then file into
// their seats row by row from the front (rows 120 ms apart, 600 ms each, --ease-out), taking
// their tier's mark as they sit; about 1.6 s, then it holds on exactly the static drawing.
// The SVG paints both the first and the held frame. During the single 1.56s filing sequence
// the canvas carries the dots. Choosing a tier opens its seated plan immediately, including
// when a selection precedes the scene download. CSS owns the cumulative 20% dimming in every
// resting state, at the screen's native resolution.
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
  const rowYs = [...new Set(seats.map((s) => s.y))].sort((a, b) => a - b);
  for (const s of seats) s.row = rowYs.indexOf(s.y);
  seats.sort((a, b) => a.row - b.row || a.x - b.x);
  // a walking person is a seat-sized dot (seats.mjs: 6 units across)
  const R = SEAT_VIEW.size / 2;

  // Stage the crowd between the last row and the plate's back edge. Its depth depends on
  // the responsive padding, so keep the seeded positions as fractions of the available depth.
  const rand = rng(200);
  const xs = seats.map((s) => s.x), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const entryTop = rowYs.at(-1) + SEAT_VIEW.size;
  const cols = Math.ceil((x1 - x0) / (SEAT_VIEW.size * 1.25));
  const rows = Math.ceil(seats.length / cols);
  const cells = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cells.push({ i, j });
  for (let k = cells.length - 1; k > 0; k--) { const m = Math.floor(rand() * (k + 1)); [cells[k], cells[m]] = [cells[m], cells[k]]; }
  const cw = (x1 - x0) / Math.max(1, cols - 1);
  const crowd = cells.slice(0, seats.length).map(({ i, j }) => ({
    x: Math.max(R, Math.min(vb.width - R, x0 + i * cw + (rand() - 0.5) * cw * 0.7)),
    depth: (j + 0.5 + (rand() - 0.5) * 0.3) / rows,
  })).sort((a, b) => a.depth - b.depth);
  for (let row = 0, k = 0; row < rowYs.length; row++) {
    const inRow = seats.filter((s) => s.row === row);
    const group = crowd.slice(k, k + inRow.length).sort((a, b) => a.x - b.x);
    inRow.forEach((s, n) => { s.from = group[n]; });
    k += inRow.length;
  }

  const INK = cssColor(host, '--ink-1');
  const RED = cssColor(host, '--signal');
  const st = orthoStage(host, { fit: () => svg.getBoundingClientRect(), width: vb.width });

  // One draw for the crowd and one for the ring seats. The SVG supplies the stage throughout.
  const discs = new InstancedMesh(new CircleGeometry(R, 24), basic(new Color(1, 1, 1)), seats.length);
  const ringSeats = seats.filter((seat) => seat.style === 'ring');
  const rings = new InstancedMesh(new RingGeometry(1, 2, 24), basic(INK), ringSeats.length);
  for (const part of [discs, rings]) {
    part.frustumCulled = false;
    st.scene.add(part);
  }

  const end = (rowYs.length - 1) * ROW_GAP + WALK + MARK;
  const matrix = new Matrix4(), color = new Color();
  let elapsed = 0, filing = false, stopped = false;
  let finished = settled || (fig.hasAttribute('data-tier-controls') && fig.dataset.selectedTier !== bands.at(-1).dataset.tier);
  let ringScale = 0;

  function draw(dt) {
    elapsed += dt;
    if (filing && elapsed >= end) finish();
    if (!filing) {
      st.renderer.clear();
      return false;
    }
    fig.classList.add('is-filing');
    if (ringSeats.length && ringScale !== st.s) {
      ringScale = st.s;
      const radius = ringSeats[0].r, half = RING_PX / (2 * st.s);
      rings.geometry.dispose();
      rings.geometry = new RingGeometry(Math.max(0, radius - half), radius + half, 24);
    }
    let visibleRings = 0;
    const entryDepth = Math.min(SEAT_VIEW.pitch * 2, st.camera.bottom - entryTop - 1);
    const waitingScale = Math.min(1, entryDepth / rows * 0.7 / SEAT_VIEW.size);
    seats.forEach((seat, i) => {
      const time = elapsed - seat.row * ROW_GAP;
      const walk = easeOut(clamp01(time / WALK));
      const arrival = clamp01((time - WALK) / MARK);
      const x = seat.from.x + (seat.x - seat.from.x) * walk;
      const fromY = entryTop + seat.from.depth * entryDepth;
      const y = fromY + (seat.y - fromY) * walk;
      const walkingScale = waitingScale + (1 - waitingScale) * walk;
      const scale = walkingScale * (seat.style === 'ring' ? 1 - arrival : 1);
      discs.setMatrixAt(i, matrix.makeScale(scale, scale, 1).setPosition(x, y, 0));
      discs.setColorAt(i, seat.style === 'signal' ? color.copy(INK).lerp(RED, arrival) : INK);
      if (seat.style === 'ring' && arrival > 0) {
        rings.setMatrixAt(visibleRings++, matrix.makeTranslation(seat.x, seat.y, 0));
      }
    });
    rings.count = visibleRings;
    discs.instanceColor.needsUpdate = true;
    discs.instanceMatrix.needsUpdate = true;
    rings.instanceMatrix.needsUpdate = true;
    st.render();
    return true;
  }

  const anim = animator(host, draw, { onError: (err) => down('error', err) });
  function finish() {
    finished = true;
    filing = false;
    fig.classList.remove('is-filing');
  }
  function selectTier() {
    finish();
    anim.now();
  }
  function inspectLink(event) {
    if (event.target.closest('a.seats-tier:is(:hover, :focus-visible)')) selectTier();
  }
  fig.addEventListener('room:tier', selectTier);
  fig.addEventListener('pointerover', inspectLink);
  fig.addEventListener('focusin', inspectLink);

  function layout() {
    if (stopped || !st.resize() || !anim.now()) return;
    host.classList.add('is-live');
    fig.classList.add('is-live');
  }
  const ro = new ResizeObserver(layout);
  ro.observe(svg);
  ro.observe(host);
  const stopWatch = onceVisible(svg, () => {
    if (finished || stopped || fig.querySelector('a.seats-tier:is(:hover, :focus-visible)')) return;
    filing = true;
    anim.want();
  });
  const onLost = () => down('lost');
  st.canvas.addEventListener('webglcontextlost', onLost);

  function teardown() {
    if (stopped) return;
    stopped = true;
    anim.stop();
    ro.disconnect();
    stopWatch();
    fig.removeEventListener('room:tier', selectTier);
    fig.removeEventListener('pointerover', inspectLink);
    fig.removeEventListener('focusin', inspectLink);
    st.canvas.removeEventListener('webglcontextlost', onLost);
    host.classList.remove('is-live');
    fig.classList.remove('is-live', 'is-filing');
    st.dispose();
  }
  function down(reason, err) {
    if (stopped) return;
    if (err) console.warn('fx: room', err);
    teardown();
    onDown(reason);
  }

  layout();
  return { destroy: teardown };
}
