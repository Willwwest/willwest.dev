// The only module a page references directly, and the only code that runs before a scene is
// wanted: it decides whether to load three.js at all, and it owns every scene's lifecycle.
// Hosts are any element with data-fx. Without WebGL2, with Save-Data on, or without script,
// nothing loads and the page is exactly the static design. Scene modules (and three.js, a shared
// chunk) arrive on demand.
//
// Scene module contract: mount(host, kind, { settled, onDown }) -> { destroy() }
//   settled  start already settled (no intro), e.g. after a bfcache restore or a lost context
//   onDown   the scene calls onDown(reason) once when it stops on its own, after it has put the
//            static design back: 'lost' (GPU context lost), 'error' (a frame or shader failed),
//            'no-fit' (its labels cannot be laid out). Never called for destroy().
//   destroy  frees the GPU at once and restores the static design, silently (pagehide).
// mount may throw: that counts as 'error'.
//
// State classes (ART-DIRECTION.md 12.0, styles/60-fx.css):
//   html.fx          at least one scene on the page runs or is on its way
//   html.no-fx       the page has scene hosts but none of them will run (any more)
//   .is-live         on a host and its [data-fx-scope] figure once the scene has drawn its first
//                    frame (the scene adds it; CSS then hides the static parts the canvas draws)
//   scope.is-static  this figure's scene will not run (any more); the static SVG is the design
// Every figure keeps its own fixed aspect ratio whether or not a scene runs, so nothing is
// reserved and nothing moves when a scene arrives, fails or goes away. A scene that loses its
// GPU context (phones and tablets drop it when a tab is backgrounded) hands the drawing back to
// the static SVG and is started again, settled, once the page is visible.
// client/fxguard.js (the site bundle) covers the one case this file cannot: boot itself failing
// to load.
const scenes = {
  controlroom: () => import('./controlroom.js'),
  lost: () => import('./lost.js'),
  room: () => import('./room.js'),
};
// Every scene is a moment of motion over a static figure that is already the complete design
// (ART-DIRECTION.md 11, 12.0), so with reduced motion none of them loads: the visitor gets the
// static SVG with its CSS hover states.
// Scenes listed here would load only as their host approaches the viewport. None is: every scene
// shares the one three.js chunk the page loads after first paint anyway, a scene module is 2-4 KB,
// and a host that never starts would keep html.fx on a page whose other scenes failed (the
// fallback contract wants html.no-fx then). A scene that runs below the fold sets itself up off
// screen and plays when it is scrolled to (room.js).
const onApproach = new Set();
// a lost context is retried this many times per host before the scene gives up for the visit;
// a retry whose GPU probe fails (the GPU is often not back the instant a tab returns) uses one
// up and tries again a little later
const RETRIES = 2;
const PROBE_WAIT = 1000;

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const conn = navigator.connection;
const root = document.documentElement.classList;
const hosts = [...document.querySelectorAll('[data-fx]')];
const active = new Set();   // hosts whose scene runs or is on its way
const mounted = new Map();  // host -> the running scene's handle
const eligible = new Set(); // compatible figure markup, excluding hosts that permanently failed
let cached = false;
// host -> generation: every start, release and pagehide moves it on, so a module that arrives
// late or a retry that was waiting for the tab to come back can never mount a second scene
const gens = new Map();
const bump = (host) => { const g = (gens.get(host) || 0) + 1; gens.set(host, g); return g; };

function sync() {
  root.toggle('fx', active.size > 0);
  root.toggle('no-fx', active.size === 0);
}

// This host's scene will not run (any more): its scope keeps the static design at natural size.
function release(host, why) {
  bump(host);
  active.delete(host);
  if (why) eligible.delete(host);
  mounted.get(host)?.destroy();
  mounted.delete(host);
  host.replaceChildren(); // a canvas left by a mount that threw halfway
  host.classList.remove('is-live');
  const scope = host.closest('[data-fx-scope]');
  if (scope) { scope.classList.remove('is-live'); scope.classList.add('is-static'); }
  sync();
  if (why) console.warn('fx:', host.dataset.fx, why);
}

// A throwaway WebGL2 context before three.js is downloaded: the API can exist while the GPU is
// blocklisted or its process has crashed, and then 150 KB of three.js would only fail.
function canRender() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext(); // free the slot now rather than at garbage collection
    return true;
  } catch {
    return false;
  }
}

// Start again, settled, once the tab is visible and the browser idle (checked again just before,
// since a tab can be hidden again meanwhile). tries = retries used so far, this one included.
function retry(host, tries, delay = 0) {
  const g = gens.get(host);
  const go = () => {
    if (gens.get(host) !== g) return; // released, restarted or the page went away meanwhile
    if (document.hidden) return whenVisible(go);
    start(host, { settled: true, tries });
  };
  setTimeout(() => whenVisible(() => idle(go)), delay);
}

function start(host, { settled = false, tries = 0 } = {}) {
  if (cached || motion.matches || !active.has(host)) return;
  const kind = host.dataset.fx;
  if (!canRender()) {
    if (tries > 0 && tries < RETRIES) return retry(host, tries + 1, PROBE_WAIT);
    return release(host, 'no WebGL2 context');
  }
  const g = bump(host);
  active.add(host);
  sync();
  scenes[kind]()
    .then((m) => {
      if (gens.get(host) !== g || motion.matches || cached) return;
      let down = false;
      const onDown = (reason) => {
        if (down || gens.get(host) !== g) return;
        down = true;
        mounted.delete(host);
        if (reason === 'lost' && tries < RETRIES) retry(host, tries + 1);
        else release(host, reason);
      };
      const handle = m.mount(host, kind, { settled, onDown });
      if (!down) mounted.set(host, handle);
    })
    .catch((err) => { if (gens.get(host) === g) release(host, err); });
}

const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200));

function whenVisible(fn) {
  if (!document.hidden) return fn();
  const on = () => {
    if (document.hidden) return;
    removeEventListener('visibilitychange', on);
    fn();
  };
  addEventListener('visibilitychange', on);
}

// after the page's own load, and after the browser has a moment, so a scene never competes
// with the headline for first paint
function whenSettled(fn) {
  if (document.readyState === 'complete') idle(fn);
  else addEventListener('load', () => idle(fn), { once: true });
}

function schedule(host, settled) {
  const g = gens.get(host);
  const go = () => { if (gens.get(host) === g && active.has(host)) start(host, { settled }); };
  if (onApproach.has(host.dataset.fx)) {
    // a display:none element never intersects, so hidden scenes never download
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); }
    }, { rootMargin: '600px 0px' });
    io.observe(host);
  } else whenSettled(go);
}

if (hosts.length) {
  const able = 'WebGL2RenderingContext' in window && !(conn && conn.saveData);
  for (const host of hosts) {
    const kind = host.dataset.fx;
    // The legacy 404 has a lost host but no map. Only the rebuilt figure can draw a route.
    const map = kind === 'lost' && host.closest('.lost');
    const hasDrawing = kind !== 'lost' || (map?.querySelector('.lost__svg') && map.querySelector('.lost-place[data-place]'));
    if (able && Object.hasOwn(scenes, kind) && hasDrawing) eligible.add(host);
    else release(host, able && !Object.hasOwn(scenes, kind) ? `unknown scene "${kind}"` : null);
  }
  function refresh(settled) {
    for (const host of eligible) {
      if (cached || motion.matches) release(host);
      else if (!active.has(host)) {
        host.closest('[data-fx-scope]')?.classList.remove('is-static');
        active.add(host);
        schedule(host, settled);
      }
    }
    sync();
  }
  refresh(false);
  motion.addEventListener('change', () => refresh(true));
  addEventListener('pagehide', () => {
    cached = true;
    refresh(true);
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    cached = false;
    refresh(true);
  });
}
