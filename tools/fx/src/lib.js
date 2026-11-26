// Shared plumbing for the scenes (ART-DIRECTION.md 12.0). The scenes are drawings, not spaces:
//
//   orthoStage(host, { fit, width })  a transparent WebGL canvas filling `host`, with an
//                                     orthographic camera whose world units are the viewBox units
//                                     of the figure's static SVG (y down, as in SVG). `fit()`
//                                     returns the DOMRect the viewBox maps onto (the visible
//                                     <svg>), so the canvas lines up with the drawing exactly,
//                                     wherever CSS puts it inside the host. st.s = CSS px per unit.
//   ribbon(points, width)             a stroke as thin triangles (strokes wider than one device
//                                     pixel; no Line2), width in world units
//   dashes(points, on, off)           a polyline cut into dash polylines, phase from its start
//   cssColor(el, '--ink-1')           a token's colour, read at mount, as a THREE.Color
//   bezier(x1, y1, x2, y2)            the CSS easing curve, for the --ease-* tokens
//   rng(seed)                         seeded random in [0, 1)
//   onceVisible(el, fn, ratio)        fn() once, when el is at least `ratio` visible
//   animator(host, frame, opts)       requestAnimationFrame only while something moves, the host
//                                     is on screen and the tab is visible; an exception in a frame
//                                     stops it and goes to onError
//
// Materials are MeshBasicMaterial only (no lights, glow shaders or post-processing). Every
// mesh is frustumCulled = false and DoubleSide, because the camera flips y to keep SVG
// coordinates.
import {
  WebGLRenderer, OrthographicCamera, Scene, Color, BufferGeometry, BufferAttribute,
  Mesh, MeshBasicMaterial, DoubleSide,
} from 'three';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const coarse = matchMedia('(pointer: coarse)').matches;
// REDESIGN.md 8 / ART-DIRECTION.md 12.0: pixel ratio <= 1.5, <= 1.25 on coarse pointers
export const DPR_CAP = coarse ? 1.25 : 1.5;

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

// seeded random in [0, 1) (mulberry32): the same crowd or pile for every visitor
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const lerp = (a, b, t) => a + (b - a) * t;

// cubic-bezier(x1, y1, x2, y2) as a function of progress, like CSS
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = X(t) - x, d = dX(t);
      if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    if (t < 0 || t > 1 || Math.abs(X(t) - x) > 1e-3) { // fall back to bisection
      let lo = 0, hi = 1;
      for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (X(t) < x) lo = t; else hi = t; }
    }
    return Y(t);
  };
}
// the motion tokens (00-tokens.css)
export const easeOut = bezier(0.2, 0.8, 0.2, 1);
export const easeInOut = bezier(0.65, 0, 0.35, 1);

// A token's colour. Read through a probe element so var() chains and any colour syntax resolve
// to what the browser actually paints (CSSOM writes are allowed under the site CSP).
export function cssColor(el, name) {
  const probe = document.createElement('i');
  probe.style.color = `var(${name})`;
  probe.style.display = 'none';
  el.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return new Color(value);
}

export function basic(color, opacity = 1) {
  return new MeshBasicMaterial({ color, transparent: true, opacity, depthTest: false, depthWrite: false, side: DoubleSide });
}

export function mesh(geometry, material, order = 0) {
  const m = new Mesh(geometry, material);
  m.frustumCulled = false;
  m.renderOrder = order;
  return m;
}

/**
 * Triangles for a stroke along `points` ([{x, y}], world units), `width` wide, with mitred joins
 * (capped at 2x the half-width so a sharp turn never spikes). Butt ends. Pass `into` to rewrite
 * an existing geometry in place (its buffers grow when needed).
 */
export function ribbon(points, width, into = null) {
  return ribbons([points], width, into);
}

/** Several strokes of one width in one geometry (dashes). */
export function ribbons(lines, width, into = null) {
  let verts = 0, quads = 0;
  for (const p of lines) if (p.length > 1) { verts += p.length * 2; quads += p.length - 1; }
  const g = into || new BufferGeometry();
  let pos = g.getAttribute('position');
  let index = g.getIndex();
  if (!pos || pos.count < verts) {
    pos = new BufferAttribute(new Float32Array(Math.max(verts, 4) * 3), 3);
    g.setAttribute('position', pos);
  }
  if (!index || index.count < quads * 6) {
    const Arr = verts > 65535 ? Uint32Array : Uint16Array;
    index = new BufferAttribute(new Arr(Math.max(quads, 1) * 6), 1);
    g.setIndex(index);
  }
  const P = pos.array, I = index.array, hw = width / 2;
  let v = 0, k = 0;
  for (const p of lines) {
    const n = p.length;
    if (n < 2) continue;
    const base = v;
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      let nx = -ty, ny = tx, m = hw;
      if (i > 0 && i < n - 1) { // mitre: scale the normal by 1 / cos(half the turn)
        const sx = p[i + 1].x - p[i].x, sy = p[i + 1].y - p[i].y, sl = Math.hypot(sx, sy) || 1;
        const cos = (-sy / sl) * nx + (sx / sl) * ny;
        m = Math.min(hw / Math.max(cos, 0.5), hw * 2);
      }
      P[v * 3] = p[i].x + nx * m; P[v * 3 + 1] = p[i].y + ny * m; P[v * 3 + 2] = 0; v++;
      P[v * 3] = p[i].x - nx * m; P[v * 3 + 1] = p[i].y - ny * m; P[v * 3 + 2] = 0; v++;
    }
    for (let i = 0; i < n - 1; i++) {
      const o = base + i * 2;
      I[k++] = o; I[k++] = o + 1; I[k++] = o + 2;
      I[k++] = o + 1; I[k++] = o + 3; I[k++] = o + 2;
    }
  }
  pos.needsUpdate = true;
  index.needsUpdate = true;
  g.setDrawRange(0, k);
  g.computeBoundingSphere();
  return g;
}

// total length of a polyline, and the prefix of it `len` long (the last point interpolated)
export function polyLength(p) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y);
  return L;
}

/** The stretch of polyline `p` between lengths `a` and `b` along it (`cum` = cumulative lengths). */
function slice(p, cum, a, b) {
  const at = (len) => {
    let i = 1;
    while (i < p.length - 1 && cum[i] < len) i++;
    const seg = cum[i] - cum[i - 1] || 1, t = (len - cum[i - 1]) / seg;
    return { i, q: { x: p[i - 1].x + (p[i].x - p[i - 1].x) * t, y: p[i - 1].y + (p[i].y - p[i - 1].y) * t } };
  };
  const s = at(a), e = at(b);
  const out = [s.q];
  for (let k = s.i; k < e.i; k++) out.push(p[k]);
  out.push(e.q);
  return out;
}

/**
 * The polyline cut into dashes `on` long with `off` gaps, starting with a dash at p[0], up to
 * `upTo` along it. Dash by dash over the cumulative length, so no floating-point remainder can
 * stall it.
 */
export function dashes(p, on, off, upTo = Infinity) {
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  const end = Math.min(cum[cum.length - 1], upTo);
  const out = [];
  if (!(on > 0) || !(off >= 0) || !(end > 0)) return out;
  const period = on + off;
  for (let k = 0, a = 0; a < end; k++, a = k * period) out.push(slice(p, cum, a, Math.min(a + on, end)));
  return out;
}

export function orthoStage(host, { fit = () => host.getBoundingClientRect(), width, maxDpr = DPR_CAP }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const camera = new OrthographicCamera(0, 1, 0, 1, -10, 10);
  const scene = new Scene();
  const st = {
    renderer, camera, scene, canvas, w: 0, h: 0, s: 1,
    // re-measure: canvas size from the host, camera from where the drawing sits in it. Returns
    // false while the host or the drawing has no size (not laid out, display: none).
    resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return false;
      const hr = host.getBoundingClientRect(), f = fit();
      const vw = typeof width === 'function' ? width() : width;
      if (!f || !f.width || !vw) return false;
      const s = f.width / vw;
      // Host edges in viewBox units; top < bottom keeps SVG's y-down coordinates. Chrome shows
      // the canvas over its box snapped to whole CSS px, so the camera spans the snapped width
      // and height from the box's true top-left (measured against the static SVG: this lines
      // the first frame up with it at every width and pixel ratio we test).
      const left = (hr.left - f.left) / s, top = (hr.top - f.top) / s;
      camera.left = left;
      camera.right = left + (Math.round(hr.right) - Math.round(hr.left)) / s;
      camera.top = top;
      camera.bottom = top + (Math.round(hr.bottom) - Math.round(hr.top)) / s;
      camera.updateProjectionMatrix();
      if (w !== st.w || h !== st.h) {
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
        renderer.setSize(w, h, false);
      }
      st.w = w; st.h = h; st.s = s;
      return true;
    },
    render() { renderer.render(scene, camera); },
    // frees the GPU side at once (geometries, materials, the context) and takes the canvas out
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  return st;
}

/** fn() once, the first time `el` is at least `ratio` visible (or fills half the viewport). */
export function onceVisible(el, fn, ratio = 0.5) {
  let done = false;
  const io = new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    if (done || !e.isIntersecting) return;
    if (e.intersectionRatio >= ratio - 0.01 || e.intersectionRect.height >= innerHeight * 0.5) {
      done = true;
      io.disconnect();
      fn();
    }
  }, { threshold: [0, 0.25, ratio, 0.75, 1] });
  io.observe(el);
  return () => { done = true; io.disconnect(); };
}

/**
 * On-demand frames. frame(dt, now) draws and returns true while something is still moving.
 * want() asks for frames (after an event or a resize); frames run only while the host
 * intersects the viewport and the tab is visible, so a scene scrolled away simply pauses.
 */
export function animator(host, frame, { onError } = {}) {
  let raf = 0, last = 0, visible = false, moving = false, stopped = false;
  const tick = (now) => {
    raf = 0;
    if (stopped) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    try {
      moving = Boolean(frame(dt, now));
    } catch (err) {
      api.stop();
      if (onError) onError(err); else console.warn('fx:', err);
      return;
    }
    if (moving && visible && !document.hidden) raf = requestAnimationFrame(tick);
    else last = 0;
  };
  const want = () => {
    moving = true;
    if (!stopped && !raf && visible && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => {
    const e = es[es.length - 1];
    visible = e.isIntersecting;
    if (visible && moving) want();
    else if (!visible) { cancelAnimationFrame(raf); raf = 0; last = 0; }
  });
  io.observe(host);
  const onVis = () => { if (!document.hidden && moving) want(); else if (document.hidden) { cancelAnimationFrame(raf); raf = 0; last = 0; } };
  document.addEventListener('visibilitychange', onVis);
  const api = {
    want,
    // draw one frame now, synchronously (the first frame, a resize)
    now() { try { frame(0, performance.now()); } catch (err) { api.stop(); if (onError) onError(err); else console.warn('fx:', err); } },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf); raf = 0;
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    },
  };
  return api;
}
