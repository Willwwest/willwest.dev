// Home hero, concept A "Control Room": the business as a living graph. Seven service nodes,
// each a glowing core with a halo, a slow status arc and a few satellites (its team), float in
// shallow depth. On load the links between them arrive as a tangle and pull straight into clean
// arcs (the pitch in one gesture: mess in, order out); after that small data pulses run along
// them. The node labels are the hero's real links (a[data-node]); the scene only moves them, with
// el.style.transform, so each one sits under its node. Hover, focus or tap a label and "an agent
// takes it": the node brightens, its links turn teal and their pulses speed up.
//
// DOM contract (styles/60-fx.css has the same list):
//   scope   host.closest('[data-fx-scope]'): the hero. Gets 'is-live' with the first frame.
//   area    scope's .hero-nodes: the box the nodes are laid out in (labels' parent otherwise).
//   labels  scope's [data-node="<service slug>"]: absolutely positioned at 0,0 of their
//           containing block while live; this file sets their transform every frame. They stay
//           visible and clickable throughout: going live, each one glides from its place in the
//           chip grid to its node (instantly under reduced motion or when starting settled).
// Without WebGL (or if anything here fails) 'is-live' never arrives and the chip grid stays.
// Lifecycle (boot.js): mount(host, kind, { settled, onDown }) -> { destroy }. When the scene
// stops on its own (lost context, error, labels that cannot fit) it restores the chip grid and
// calls onDown(reason); boot.js decides whether to start it again or release the space.
import {
  Group, Points, Mesh, BufferGeometry, BufferAttribute, DynamicDrawUsage, ShaderMaterial,
  AdditiveBlending, DoubleSide, Vector3,
} from 'three';
import { stage, run, rng, clamp01, smooth, easeOut, easeInOut, rgb, reduce, fine, coarse } from './lib.js';

const TAU = Math.PI * 2;
// REDESIGN.md §5 service colours, in the service order
const SERVICES = {
  websites: '#5CC8FF',
  'forward-deployed-engineering': '#2EE6C5',
  'agentic-workflows': '#8B7CFF',
  'saas-replacement': '#FF6B6B',
  'ai-training': '#7EE787',
  hackathons: '#FFB547',
  consulting: '#C792EA',
};
const HUB = 'forward-deployed-engineering';
const TEAL = rgb('#2EE6C5'), WHITE = [1, 1, 1], SLATE = rgb('#8D96B8');

// Node arrangements: x, y in -1..1 of the node area (y down, as on screen), z in -1..1 of
// DEPTH. WIDE is a wheel around the hub (needs three labels side by side); TALL stacks the
// same wheel into four rows for phones and narrow columns.
const WIDE = {
  consulting: [-0.56, -1, -0.4],
  websites: [0.6, -0.9, 0.2],
  'ai-training': [-1, 0.02, 0.5],
  [HUB]: [0, -0.1, 1],
  'agentic-workflows': [1, -0.04, -0.6],
  hackathons: [-0.5, 1, 0],
  'saas-replacement': [0.58, 0.92, 0.6],
};
const TALL = {
  consulting: [-1, -1, -0.4],
  websites: [1, -0.86, 0.2],
  [HUB]: [0, -0.36, 1],
  'ai-training': [-1, 0.24, 0.5],
  'agentic-workflows': [1, 0.32, -0.6],
  hackathons: [-0.88, 1, 0],
  'saas-replacement': [0.9, 0.9, 0.6],
};
// spokes from the hub (all curving the same way) plus most of the rim (curving outward)
const LINKS = [
  [HUB, 'consulting'],
  [HUB, 'websites'],
  [HUB, 'agentic-workflows'],
  [HUB, 'saas-replacement'],
  [HUB, 'hackathons'],
  ['consulting', 'websites'],
  ['websites', 'agentic-workflows'],
  ['agentic-workflows', 'saas-replacement'],
  ['hackathons', 'ai-training'],
  ['ai-training', 'consulting'],
];

const DEPTH = 70;
const SETTLE = 1.6;   // seconds for a tangled link to pull straight
const TOP = 30;       // room above the top row for halos and arcs
const GAP = 15;       // node centre to label top
const PAD = 10;       // minimum clear space between labels
const CORE = 16;      // half-size of the box a label must not cover around another node
const EDGE = 8;       // labels stay this far inside the host

// Points: per-vertex colour, alpha and size. SOFT is a gaussian glow; otherwise a round dot
// with a white-hot centre.
const PT_VERT = /* glsl */ `
attribute vec3 color;
attribute float alpha;
attribute float size;
uniform float uDpr, uDist;
varying vec3 vC;
varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1.0, size * uDpr * uDist / max(1.0, -mv.z));
  vC = color; vA = alpha;
}`;
const PT_FRAG = /* glsl */ `
varying vec3 vC;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
#ifdef SOFT
  float a = exp(-d * d * 3.2) * (1.0 - d * d);
  vec3 c = vC;
#else
  float a = 1.0 - smoothstep(0.55, 1.0, d);
  vec3 c = mix(vC, vec3(1.0), 0.6 * (1.0 - smoothstep(0.0, 0.5, d)));
#endif
  a *= vA;
  if (a < 0.003) discard;
  gl_FragColor = vec4(c, min(a, 1.0));
}`;
// Ribbons: polylines expanded to a strip of constant pixel width on the CPU (WebGL lines are
// 1 device pixel), side = -1..1 across the strip for the soft edge.
const RB_VERT = /* glsl */ `
attribute vec3 color;
attribute float alpha;
attribute float side;
varying vec3 vC;
varying float vA;
varying float vS;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vC = color; vA = alpha; vS = side;
}`;
const RB_FRAG = /* glsl */ `
varying vec3 vC;
varying float vA;
varying float vS;
void main() {
#ifdef SOFT
  float a = exp(-vS * vS * 3.5);
#else
  float a = 1.0 - smoothstep(0.25, 1.0, abs(vS));
#endif
  a *= vA;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vC, min(a, 1.0));
}`;

function geo(n, layout) {
  const g = new BufferGeometry(), out = { g };
  for (const [name, d] of Object.entries(layout)) {
    const a = new BufferAttribute(new Float32Array(n * d), d).setUsage(DynamicDrawUsage);
    g.setAttribute(name, a);
    out[name] = a.array;
  }
  out.dirty = () => { for (const name in layout) g.attributes[name].needsUpdate = true; };
  return out;
}

// One strip geometry for many polylines of fixed point counts; starts[i] is polyline i's first point.
function ribbon(counts) {
  const total = counts.reduce((a, c) => a + c, 0);
  const r = geo(total * 2, { position: 3, color: 3, alpha: 1, side: 1 });
  const idx = [];
  r.starts = [];
  let base = 0;
  for (const c of counts) {
    r.starts.push(base);
    for (let i = 0; i < c - 1; i++) {
      const v = (base + i) * 2;
      idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
    }
    base += c;
  }
  r.g.setIndex(idx);
  for (let i = 0; i < total * 2; i++) r.side[i] = i & 1 ? 1 : -1;
  return r;
}

// polyline pts[off..] of c points -> strip vertices from point `first`, half-width w (in the XY plane)
function stroke(r, first, pts, off, c, w) {
  const P = r.position;
  for (let i = 0; i < c; i++) {
    const a = off + Math.max(0, i - 1) * 3, b = off + Math.min(c - 1, i + 1) * 3, p = off + i * 3;
    let tx = pts[b] - pts[a], ty = pts[b + 1] - pts[a + 1];
    const l = Math.hypot(tx, ty) || 1;
    tx = (tx / l) * w; ty = (ty / l) * w;
    const v = (first + i) * 6;
    P[v] = pts[p] + ty; P[v + 1] = pts[p + 1] - tx; P[v + 2] = pts[p + 2];
    P[v + 3] = pts[p] - ty; P[v + 4] = pts[p + 1] + tx; P[v + 5] = pts[p + 2];
  }
}

function paint(r, first, i, c, a) {
  const v = (first + i) * 2;
  r.color.set(c, v * 3); r.color.set(c, v * 3 + 3);
  r.alpha[v] = r.alpha[v + 1] = a;
}

const mix3 = (a, b, t, out) => {
  out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
};
const wave = (h, u, t) => {
  let v = 0;
  for (const k of h) v += k.amp * Math.sin(TAU * k.f * u + k.p + k.w * t);
  return v;
};

const INTRO = 0.75;    // seconds for a label to glide from the chip grid to its node
const STAGGER = 0.05;  // between consecutive labels

export function mount(host, kind, { settled = false, onDown = () => {} } = {}) {
  const scope = host.closest('[data-fx-scope]') || host.parentElement || host;
  const labels = [...scope.querySelectorAll('[data-node]')];
  const area = scope.querySelector('.hero-nodes') || (labels[0] && labels[0].parentElement) || host;
  const slugs = labels.length ? labels.map((el) => el.dataset.node) : Object.keys(SERVICES);
  const N = slugs.length;
  const small = coarse || innerWidth < 640;
  const SAT = small ? 3 : 6, SEG = small ? 40 : 56, PER = small ? 1 : 2, TRAIL = 5, DUST = small ? 50 : 120;
  const RING = 36;

  const st = stage(host);
  const R = rng(7070);
  const col = slugs.map((s) => (SERVICES[s] ? rgb(SERVICES[s]) : TEAL));
  const lite = col.map((c) => mix3(c, WHITE, 0.3, [0, 0, 0]));

  const links = [];
  for (const [a, b] of LINKS) {
    const i = slugs.indexOf(a), j = slugs.indexOf(b);
    if (i < 0 || j < 0) continue;
    links.push({
      a: i, b: j, spoke: a === HUB, sign: 1,
      // the tangle: three harmonics per axis, tethered at both ends
      h: [0, 1, 2].map(() => [0.55, 0.3, 0.15].map((amp) => ({
        amp, f: 1.2 + R() * 3, p: R() * TAU, w: (0.9 + R() * 1.6) * (R() < 0.5 ? -1 : 1),
      }))),
      delay: 0.2 + links.length * 0.045,
      speed: 0.085 + R() * 0.05,
      ph: Array.from({ length: PER }, (_, q) => (q / PER + R() * 0.25) % 1),
    });
  }
  const L = links.length;

  const ph = Array.from({ length: N }, () => R() * TAU);
  const sats = Array.from({ length: N * SAT }, (_, k) => {
    const inc = 1.05 + R() * 0.3, yaw = (R() - 0.5) * 0.7;
    return {
      r: 20 + ((k % SAT) / SAT) * 14 + R() * 4, a0: R() * TAU,
      w: (0.35 + R() * 0.4) * (R() < 0.5 ? -1 : 1),
      ci: Math.cos(inc), si: Math.sin(inc), cy: Math.cos(yaw), sy: Math.sin(yaw),
      size: 2.2 + R() * 1.2,
    };
  });
  const dust = Array.from({ length: DUST }, () => ({
    x: R(), y: R(), z: -230 + R() * 260, size: 1.1 + R() * 1.1, a: 0.08 + R() * 0.14,
    ph: R() * TAU, tint: R() < 0.18, focus: 1,
  }));

  // geometry: [link strips][status arcs][pings] in one ribbon, link glows in another,
  // [inner glow, halo] per node + pulse glows as soft points, everything else as dots
  const line = ribbon([...Array(L).fill(SEG + 1), ...Array(N * 2).fill(RING + 1)]);
  const glow = ribbon(Array(L).fill(SEG + 1));
  const soft = geo(N * 2 + L * PER, { position: 3, color: 3, alpha: 1, size: 1 });
  const dots = geo(N + N * SAT + L * PER * TRAIL + DUST, { position: 3, color: 3, alpha: 1, size: 1 });
  const ARC0 = L, PING0 = L + N, SAT0 = N, PULSE0 = N + N * SAT, DUST0 = PULSE0 + L * PER * TRAIL;

  const mat = (vs, fs, isSoft) => new ShaderMaterial({
    vertexShader: vs, fragmentShader: fs, defines: isSoft ? { SOFT: '' } : {},
    uniforms: { uDpr: st.u.dpr, uDist: st.u.dist },
    transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending, side: DoubleSide,
  });
  const group = new Group();
  for (const o of [
    new Mesh(glow.g, mat(RB_VERT, RB_FRAG, true)),
    new Mesh(line.g, mat(RB_VERT, RB_FRAG, false)),
    new Points(soft.g, mat(PT_VERT, PT_FRAG, true)),
    new Points(dots.g, mat(PT_VERT, PT_FRAG, false)),
  ]) { o.frustumCulled = false; group.add(o); }
  st.scene.add(group);

  // layout (host pixels, y down) and rest positions (group space)
  const px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N);
  const bx = new Float32Array(N), by = new Float32Array(N), bz = new Float32Array(N);
  const lw = new Float32Array(N), lh = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N);
  const lastT = Array(N).fill('');
  const bA = [0, 0, 0, 0], bB = [0, 0, 0, 0];
  let mw = 0, mh = 0;

  const box = (i, node, o) => {
    if (node) { o[0] = px[i] - CORE; o[1] = py[i] - CORE; o[2] = px[i] + CORE; o[3] = py[i] + CORE; }
    else { o[0] = px[i] - lw[i] / 2; o[1] = py[i] + GAP; o[2] = o[0] + lw[i]; o[3] = o[1] + lh[i]; }
    return o;
  };
  // push nodes i and j apart until label/label or label/node boxes clear by PAD
  const sep = (i, j, ni, nj, it, wide) => {
    if ((!ni && !lw[i]) || (!nj && !lw[j])) return false;
    const A = box(i, ni, bA), B = box(j, nj, bB);
    const dx = Math.min(A[2], B[2]) - Math.max(A[0], B[0]) + PAD;
    const dy = Math.min(A[3], B[3]) - Math.max(A[1], B[1]) + PAD;
    if (dx <= 0 || dy <= 0) return false;
    if (it < 60 && dx < dy * (wide ? 1 : 0.5)) {
      const d = (A[0] + A[2] <= B[0] + B[2] ? 1 : -1) * (dx / 2 + 0.5);
      px[i] -= d; px[j] += d;
    } else {
      const d = (A[1] + A[3] <= B[1] + B[3] ? 1 : -1) * (dy / 2 + 0.5);
      py[i] -= d; py[j] += d;
    }
    return true;
  };
  const relax = (x0, x1, y0, y1, wide) => {
    for (let it = 0; it < 300; it++) {
      let hit = false;
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          hit = sep(i, j, false, false, it, wide) || hit;
          hit = sep(i, j, true, false, it, wide) || hit;
          hit = sep(i, j, false, true, it, wide) || hit;
        }
      }
      for (let i = 0; i < N; i++) {
        const lo = x0 + lw[i] / 2 + 2, hi = x1 - lw[i] / 2 - 2;
        px[i] = lo > hi ? (x0 + x1) / 2 : Math.min(Math.max(px[i], lo), hi);
        const top = y0 + TOP * 0.6, bottom = Math.max(top, y1 - GAP - lh[i] - 4);
        py[i] = Math.min(Math.max(py[i], top), bottom);
      }
      if (!hit) return true;
    }
    return false;
  };
  const arrange = (arr, wide, x0, x1, y0, y1) => {
    const aw = x1 - x0, room = Math.max(0, y1 - y0 - TOP - GAP - mh - 4);
    let spanX = aw, spanY = room;
    if (wide) spanX = Math.min(aw, room * 2.3 + mw);          // not a panorama
    else spanY = Math.min(room, Math.max(330, aw * 1.45));   // not a totem pole
    const cx = (x0 + x1) / 2, top = y0 + TOP + (room - spanY) / 2;
    for (let i = 0; i < N; i++) {
      const p = arr[slugs[i]] || [Math.cos(i * 2.4) * 0.8, Math.sin(i * 2.4) * 0.8, 0];
      const half = Math.max(0, spanX / 2 - (wide ? mw : lw[i]) / 2 - 2);
      px[i] = cx + p[0] * half;
      py[i] = top + ((p[1] + 1) / 2) * spanY;
      pz[i] = p[2] * DEPTH;
    }
    return relax(x0, x1, y0, y1, wide);
  };

  // false when the labels cannot be placed without overlapping (say, very large text zoom)
  function layout() {
    if (!live || !st.w) return true;
    const W = st.w, H = st.h;
    const hr = host.getBoundingClientRect(), ar = area.getBoundingClientRect();
    let x0 = Math.max(0, ar.left - hr.left), x1 = Math.min(W, ar.right - hr.left);
    let y0 = Math.max(0, ar.top - hr.top), y1 = Math.min(H, ar.bottom - hr.top);
    if (x1 - x0 < 120 || y1 - y0 < 120) { x0 = EDGE; x1 = W - EDGE; y0 = EDGE; y1 = H - EDGE; }
    mw = 0; mh = 0;
    for (let i = 0; i < N; i++) {
      const el = labels[i];
      lastT[i] = '';
      if (!el) { lw[i] = lh[i] = ox[i] = oy[i] = 0; continue; }
      lw[i] = el.offsetWidth; lh[i] = el.offsetHeight;
      const op = el.offsetParent;
      if (op) {
        const r = op.getBoundingClientRect();
        ox[i] = r.left + op.clientLeft - hr.left; oy[i] = r.top + op.clientTop - hr.top;
      } else ox[i] = oy[i] = 0;
      mw = Math.max(mw, lw[i]); mh = Math.max(mh, lh[i]);
    }
    const wide = x1 - x0 >= 3 * mw + 4 * PAD + 32 && x1 - x0 >= (y1 - y0) * 0.95;
    let ok = arrange(wide ? WIDE : TALL, wide, x0, x1, y0, y1);
    if (!ok && wide) ok = arrange(TALL, false, x0, x1, y0, y1);
    // too little room in the area: let the graph use the rest of the hero below it
    if (!ok) ok = arrange(TALL, false, Math.min(x0, EDGE), Math.max(x1, W - EDGE), y0, H - EDGE);

    // group pivot at the area centre, so tilt and drift turn the graph about itself
    const gx = (x0 + x1) / 2 - W / 2, gy = H / 2 - (y0 + y1) / 2;
    group.position.set(gx, gy, 0);
    for (let i = 0; i < N; i++) {
      // pre-scale by depth so each node projects exactly onto its laid-out pixel at rest
      const k = (st.dist - pz[i]) / st.dist;
      bx[i] = (px[i] - W / 2) * k - gx; by[i] = (H / 2 - py[i]) * k - gy; bz[i] = pz[i];
    }
    for (const q of links) {
      if (q.spoke) { q.sign = 1; continue; }
      // rim links bow away from the centre
      const mx = (bx[q.a] + bx[q.b]) / 2, my = (by[q.a] + by[q.b]) / 2;
      q.sign = -(by[q.b] - by[q.a]) * mx + (bx[q.b] - bx[q.a]) * my >= 0 ? 1 : -1;
    }
    for (const d of dust) {
      const ex = Math.max(x0 - d.x * W, 0, d.x * W - x1), ey = Math.max(y0 - d.y * H, 0, d.y * H - y1);
      d.focus = 0.35 + 0.65 * (1 - smooth(0, 180, Math.hypot(ex, ey)));
    }
    gpx = gx; gpy = gy;
    return ok;
  }
  // a layout that cannot fit hands the hero back to the static chip grid
  const relayout = () => { if (!layout()) teardown('no-fit'); };

  // state
  let live = false, gpx = 0, gpy = 0;
  let labelHot = -1, focusHot = -1, ptrHot = -1;
  let tx = 0, ty = 0, ptx = 0, pty = 0;
  const hl = new Float32Array(N);
  const cur = new Float32Array(N * 3);
  const lp = new Float32Array(L * (SEG + 1) * 3);
  const ring = new Float32Array((RING + 1) * 3);
  const scr = new Float32Array(N * 2);
  const bl = new Float32Array(N), bt = new Float32Array(N);
  const v3 = new Vector3(), c3 = [0, 0, 0];

  const putPt = (b, i, x, y, z, c, a, s) => {
    b.position[i * 3] = x; b.position[i * 3 + 1] = y; b.position[i * 3 + 2] = z;
    b.color.set(c, i * 3); b.alpha[i] = a; b.size[i] = s;
  };
  const sample = (o, u, out) => {
    const f = u * SEG, i = Math.min(SEG - 1, Math.floor(f)), r = f - i, p = o + i * 3;
    out[0] = lp[p] + (lp[p + 3] - lp[p]) * r;
    out[1] = lp[p + 1] + (lp[p + 4] - lp[p + 1]) * r;
    out[2] = lp[p + 2] + (lp[p + 5] - lp[p + 2]) * r;
    return out;
  };
  const at = [0, 0, 0];
  const TRAIL_A = [1, 0.55, 0.34, 0.2, 0.1], TRAIL_S = [4.4, 3.5, 3, 2.5, 2.1];

  // The handoff from chip grid to graph: each label starts where its chip was (top-left, host
  // pixels) and glides to its node, so it is never invisible while it can be focused or tapped.
  // Its top-left does not move at the swap itself, so the swap is not a layout shift either.
  // Without the glide (reduced motion, or starting settled) the label still spends the swap
  // frame where its chip was and moves on the next one: a transform-only change, not a shift.
  const sx = new Float32Array(N), sy = new Float32Array(N);
  let introT = -1;   // scene clock at the swap; -1 = no glide (reduced motion, settled, done)
  let snap = false;  // the next placement keeps the chip positions (no-glide swap frame)

  function goLive(t) {
    const hr = host.getBoundingClientRect();
    labels.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      sx[i] = r.left - hr.left; sy[i] = r.top - hr.top;
    });
    live = true;
    scope.classList.add('is-live');
    host.classList.add('is-live');
    st.resize();
    relayout();
    introT = reduce || settled ? -1 : t;
    snap = reduce || settled;
  }

  function placeLabels(t) {
    const W = st.w, H = st.h;
    for (let i = 0; i < N; i++) {
      bl[i] = Math.min(Math.max(scr[i * 2] - lw[i] / 2, EDGE), W - lw[i] - EDGE);
      bt[i] = Math.min(Math.max(scr[i * 2 + 1] + GAP, EDGE), H - lh[i] - EDGE);
    }
    // guard: if drift ever brings two pills together, the lower one gives way; repeat until
    // clean, since a move can create a new contact with a pair already checked
    for (let pass = 0; pass < N * 2; pass++) {
      let moved = false;
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          if (!lw[i] || !lw[j]) continue;
          if (bl[i] < bl[j] + lw[j] + 2 && bl[j] < bl[i] + lw[i] + 2 && bt[i] < bt[j] + lh[j] + 2 && bt[j] < bt[i] + lh[i] + 2) {
            if (bt[i] <= bt[j]) bt[j] = bt[i] + lh[i] + 2; else bt[i] = bt[j] + lh[j] + 2;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
    const since = introT < 0 ? Infinity : t - introT;
    if (since > INTRO + STAGGER * N) introT = -1;
    const hold = snap;
    if (snap) {
      snap = false;
      // reduced motion draws only on demand: ask for the frame that moves the labels
      if (reduce) queueMicrotask(kick);
    }
    for (let i = 0; i < N; i++) {
      if (!labels[i]) continue;
      let x = bl[i], y = bt[i];
      if (hold) { x = sx[i]; y = sy[i]; } else if (since < Infinity) {
        const k = easeInOut(clamp01((since - i * STAGGER) / INTRO));
        x = sx[i] + (x - sx[i]) * k; y = sy[i] + (y - sy[i]) * k;
      }
      const s = `translate3d(${Math.round(x - ox[i])}px,${Math.round(y - oy[i])}px,0)`;
      if (s !== lastT[i]) { labels[i].style.transform = s; lastT[i] = s; }
    }
  }

  function frame(dt, t) {
    if (!live) goLive(t);
    if (dead) return;
    const W = st.w, H = st.h;
    const it = reduce || settled ? 99 : t;   // intro clock
    const T = reduce ? 0 : t;                // motion clock

    const target = labelHot >= 0 ? labelHot : focusHot >= 0 ? focusHot : ptrHot;
    const kh = reduce ? 1 : 1 - Math.exp(-dt * 8);
    let anyHot = 0;
    for (let i = 0; i < N; i++) {
      hl[i] += ((i === target ? 1 : 0) - hl[i]) * kh;
      anyHot = Math.max(anyHot, hl[i]);
    }

    // parallax on fine pointers, a slow drift for everyone else
    const kp = 1 - Math.exp(-dt * 2.2);
    ptx += (tx - ptx) * kp; pty += (ty - pty) * kp;
    const amp = fine ? 0.5 : 1;
    group.rotation.set(
      pty * 0.1 + (reduce ? 0 : Math.sin(T * 0.05 + 1) * 0.035 * amp),
      ptx * 0.14 + (reduce ? 0 : Math.sin(T * 0.07) * 0.06 * amp),
      0,
    );
    group.updateMatrixWorld();

    for (let i = 0; i < N; i++) {
      cur[i * 3] = bx[i] + (reduce ? 0 : Math.sin(T * 0.31 + ph[i]) * 2);
      cur[i * 3 + 1] = by[i] + (reduce ? 0 : Math.sin(T * 0.43 + ph[i] * 1.7) * 3);
      cur[i * 3 + 2] = bz[i] + (reduce ? 0 : Math.sin(T * 0.27 + ph[i] * 2.3) * 10);
    }

    // links: quadratic arcs, plus a tethered tangle that unwinds over SETTLE seconds
    const fadeL = smooth(0.05, 0.6, it);
    for (let k = 0; k < L; k++) {
      const q = links[k], A = q.a * 3, B = q.b * 3;
      const ax = cur[A], ay = cur[A + 1], az = cur[A + 2], ex = cur[B], ey = cur[B + 1], ez = cur[B + 2];
      const dx = ex - ax, dy = ey - ay, len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(len * (q.spoke ? 0.13 : 0.11), 56) * q.sign;
      const cx = (ax + ex) / 2 - (dy / len) * bend, cy = (ay + ey) / 2 + (dx / len) * bend, cz = (az + ez) / 2 + 24;
      const loose = 1 - easeInOut(clamp01((it - q.delay) / SETTLE));
      const K = Math.min(len * 0.42, 110) * loose;
      const o = k * (SEG + 1) * 3;
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG, m = 1 - u, p = o + s * 3;
        let x = m * m * ax + 2 * m * u * cx + u * u * ex;
        let y = m * m * ay + 2 * m * u * cy + u * u * ey;
        let z = m * m * az + 2 * m * u * cz + u * u * ez;
        if (K > 0.05) {
          const g = Math.sin(Math.PI * u) * K;
          x += wave(q.h[0], u, it) * g; y += wave(q.h[1], u, it) * g; z += wave(q.h[2], u, it) * g;
        }
        lp[p] = x; lp[p + 1] = y; lp[p + 2] = z;
      }
      const f0 = line.starts[k], g0 = glow.starts[k];
      stroke(line, f0, lp, o, SEG + 1, 0.85);
      stroke(glow, g0, lp, o, SEG + 1, 6);
      const lh_ = Math.max(hl[q.a], hl[q.b]);
      const dim = 1 - 0.6 * anyHot * (1 - lh_);
      const aLine = (0.4 + 0.5 * lh_ + 0.12 * loose) * fadeL * dim;
      const aGlow = (0.07 + 0.22 * lh_) * fadeL * dim;
      // a clear gap where a link meets a node
      const gap = Math.min(0.3, 15 / len);
      for (let s = 0; s <= SEG; s++) {
        const u = s / SEG, end = smooth(0, gap, u) * smooth(1, 1 - gap, u);
        mix3(col[q.a], col[q.b], u, c3);
        mix3(c3, TEAL, lh_, c3);
        paint(line, f0, s, c3, aLine * end);
        paint(glow, g0, s, c3, aGlow * end);
      }

      // pulses: a head and a short trail; the integrated phase keeps speed changes smooth
      const on = smooth(1.3, 2.3, it) * dim;
      const speed = q.speed * (1 + 2.6 * lh_);
      for (let n = 0; n < PER; n++) {
        if (!reduce) q.ph[n] = (q.ph[n] + dt * speed) % 1;
        const back = n & 1;
        for (let j = 0; j < TRAIL; j++) {
          let u = q.ph[n] - j * 0.022 * (1 + 0.5 * lh_);
          u -= Math.floor(u);
          if (back) u = 1 - u;
          sample(o, u, at);
          const fade = smooth(0, 0.08, u) * smooth(1, 0.92, u) * on;
          mix3(col[q.a], col[q.b], u, c3);
          mix3(c3, TEAL, lh_, c3);
          mix3(c3, WHITE, 0.35, c3);
          const idx = PULSE0 + (k * PER + n) * TRAIL + j;
          putPt(dots, idx, at[0], at[1], at[2], c3, TRAIL_A[j] * fade, TRAIL_S[j] * (1 + 0.2 * lh_));
          if (j === 0) putPt(soft, N * 2 + k * PER + n, at[0], at[1], at[2], c3, (0.32 + 0.2 * lh_) * fade, 20 + 8 * lh_);
        }
      }
    }

    // nodes: core, inner glow, halo, status arc, satellites; a ping ring while hot
    for (let i = 0; i < N; i++) {
      const appear = easeOut(smooth(0.05 + i * 0.06, 0.6 + i * 0.06, it));
      const h = hl[i], dim = 1 - 0.45 * anyHot * (1 - h);
      const ds = 1 + (bz[i] / DEPTH) * 0.12;
      const x = cur[i * 3], y = cur[i * 3 + 1], z = cur[i * 3 + 2];
      const breathe = 1 + (reduce ? 0 : 0.08 * Math.sin(T * 1.3 + ph[i]));
      putPt(soft, i * 2, x, y, z, col[i], (0.7 * dim + 0.3 * h) * appear, (40 + 14 * h) * ds * (0.5 + 0.5 * appear));
      putPt(soft, i * 2 + 1, x, y, z, col[i], (0.2 * dim + 0.16 * h) * appear * breathe, (130 + 40 * h) * ds);
      putPt(dots, i, x, y, z, col[i], appear * (0.65 + 0.35 * dim), (10.5 + 3.5 * h) * ds * appear);

      const r0 = (14.5 + 2.5 * h) * ds, rot = ph[i] + T * 0.45 * (1 + 2 * h);
      for (let s = 0; s <= RING; s++) {
        const a = rot + (s / RING) * TAU * 0.82;
        ring[s * 3] = x + Math.cos(a) * r0; ring[s * 3 + 1] = y + Math.sin(a) * r0; ring[s * 3 + 2] = z;
      }
      const fa = line.starts[ARC0 + i];
      stroke(line, fa, ring, 0, RING + 1, 0.75);
      for (let s = 0; s <= RING; s++) {
        const u = s / RING;
        paint(line, fa, s, col[i], (0.1 + 0.45 * u * u) * appear * dim * (1 + 0.6 * h));
      }

      const pp = reduce ? 0.35 : (T * 0.85 + ph[i]) % 1;
      const r1 = (15 + 34 * easeOut(pp)) * ds;
      for (let s = 0; s <= RING; s++) {
        const a = (s / RING) * TAU;
        ring[s * 3] = x + Math.cos(a) * r1; ring[s * 3 + 1] = y + Math.sin(a) * r1; ring[s * 3 + 2] = z;
      }
      const fp = line.starts[PING0 + i];
      stroke(line, fp, ring, 0, RING + 1, 0.75);
      const pa = 0.55 * (1 - pp) * (1 - pp) * h;
      for (let s = 0; s <= RING; s++) paint(line, fp, s, TEAL, pa);

      for (let s = 0; s < SAT; s++) {
        const o = sats[i * SAT + s], a = o.a0 + T * o.w * (1 + 1.8 * h);
        const r = o.r * (1 + 0.15 * h) * (0.35 + 0.65 * appear) * ds;
        const lx = Math.cos(a) * r, ly = Math.sin(a) * r * o.ci, lz = Math.sin(a) * r * o.si;
        const back = 0.7 + 0.3 * (lz / r);
        putPt(dots, SAT0 + i * SAT + s, x + lx * o.cy - ly * o.sy, y + lx * o.sy + ly * o.cy, z + lz,
          lite[i], (0.7 + 0.3 * h) * appear * dim * back, o.size * (1 + 0.2 * h));
      }
    }

    // dust: a faint, deep field across the whole hero, brightest around the graph
    const fadeD = smooth(0, 1.2, it);
    for (let k = 0; k < DUST; k++) {
      const d = dust[k];
      const x = d.x * W - W / 2 - gpx + (reduce ? 0 : Math.sin(T * 0.05 + d.ph) * 10);
      const y = H / 2 - d.y * H - gpy + (reduce ? 0 : Math.cos(T * 0.04 + d.ph * 1.3) * 8);
      const tw = reduce ? 0.85 : 0.7 + 0.3 * Math.sin(T * 0.6 + d.ph * 3);
      putPt(dots, DUST0 + k, x, y, d.z, d.tint ? TEAL : SLATE, d.a * d.focus * tw * fadeD, d.size);
    }

    line.dirty(); glow.dirty(); soft.dirty(); dots.dirty();

    for (let i = 0; i < N; i++) {
      v3.set(cur[i * 3], cur[i * 3 + 1], cur[i * 3 + 2]).applyMatrix4(group.matrixWorld).project(st.camera);
      scr[i * 2] = (v3.x + 1) * 0.5 * W;
      scr[i * 2 + 1] = (1 - v3.y) * 0.5 * H;
    }
    placeLabels(t);
  }

  // interaction
  const offs = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); offs.push(() => el.removeEventListener(ev, fn, opt)); };
  let loop = null;
  const kick = () => loop && loop.kick();
  labels.forEach((el, i) => {
    on(el, 'pointerenter', () => { labelHot = i; kick(); });
    on(el, 'pointerleave', () => { if (labelHot === i) labelHot = -1; kick(); });
    on(el, 'focus', () => { focusHot = i; kick(); });
    on(el, 'blur', () => { if (focusHot === i) focusHot = -1; kick(); });
  });
  const setPtrHot = (n) => {
    if (n === ptrHot) return;
    if (labels[ptrHot]) labels[ptrHot].classList.remove('is-hot');
    ptrHot = n;
    if (labels[n]) labels[n].classList.add('is-hot');
    scope.style.cursor = labels[n] ? 'pointer' : '';
    kick();
  };
  // the node within 30px of a viewport point, or -1
  const nodeAt = (clientX, clientY) => {
    if (!live) return -1;
    const r = host.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
    let best = -1, bd = 30 * 30;
    for (let i = 0; i < N; i++) {
      const ddx = scr[i * 2] - x, ddy = scr[i * 2 + 1] - y, d = ddx * ddx + ddy * ddy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  if (fine) {
    // a mouse near a node lights it as if its label were hovered, and a click there follows it
    on(window, 'pointermove', (e) => {
      if (!reduce) { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }
      setPtrHot(nodeAt(e.clientX, e.clientY));
    }, { passive: true });
    on(document.documentElement, 'pointerleave', () => { tx = ty = 0; setPtrHot(-1); });
    on(scope, 'click', (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.target.closest('a, button, input, select, textarea, summary, label, [role="button"]')) return;
      const n = nodeAt(e.clientX, e.clientY);
      if (labels[n]) labels[n].click();
    });
  }

  // fonts arriving or the copy reflowing changes label sizes and the area: lay out again
  const ro = new ResizeObserver(() => { if (live && !dead) { relayout(); kick(); } });
  ro.observe(area);
  for (const el of labels) ro.observe(el);

  loop = run(st, host, frame, {
    still: reduce,
    onResize: () => { if (!dead) relayout(); },
    onError: (err) => { console.warn('fx: controlroom', err); teardown('error'); },
  });
  // a shader that fails to compile draws nothing: give the hero back to the static grid
  st.renderer.debug.onShaderError = () => { console.warn('fx: controlroom shader error'); queueMicrotask(() => teardown('error')); };
  // phones and tablets drop the context when a tab is backgrounded: boot.js starts us again
  on(st.canvas, 'webglcontextlost', () => teardown('lost'));

  let dead = false;
  // Back to the static chip grid. reason 'destroy' (boot.js, pagehide) is silent; anything else
  // is the scene stopping on its own, which boot.js hears about through onDown.
  function teardown(reason) {
    if (dead) return;
    dead = true;
    if (loop) loop.stop();
    ro.disconnect();
    for (const off of offs) off();
    scope.classList.remove('is-live'); host.classList.remove('is-live');
    scope.style.cursor = '';
    for (const el of labels) { el.style.transform = ''; el.classList.remove('is-hot'); }
    st.dispose();
    if (reason !== 'destroy') onDown(reason);
  }
  return { destroy: () => teardown('destroy') };
}
