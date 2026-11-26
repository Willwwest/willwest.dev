// Scene fallbacks (REDESIGN.md §8: "never a blank hole"). CSS reserves room for a three.js scene
// from first paint (styles/60-fx.css), so every way a scene can fail must hand that room back,
// or the static design sits in an oversized box with an empty band under it. Each scenario
// loads a page with scene hosts, breaks WebGL in one way, waits for the page to settle and
// checks the end state:
//
//   no-webgl2           the browser has no WebGL2 API                  -> static design
//   no-context          the API exists but no context can be created   -> static design
//   chunk-blocked       three.js / the scene module fails to download   -> static design
//   boot-blocked        the boot file itself fails to download          -> static design
//   context-lost        the live scene loses its GPU context            -> the scene comes back
//   context-lost-final  ...and no new context can be created            -> static design
//
// "Static design" means: html.no-fx (no scene runs on the page), html.fx gone, no visible
// canvas, and each scope's .hero-nodes at its natural height (no reserved space left over).
// The .hero-nodes reserve is the Week 2 contract (kept for fixtures/fxstuck and legacy markup); v2
// plates (ART-DIRECTION.md 12.0) keep a fixed aspect-ratio whether or not a scene runs, so there is
// no reserve to release and the html.fx / .no-fx / canvas tests are what apply to them.
// With the boot file blocked only the site bundle (client/fxguard.js) can set the classes, and a
// legacy page without that bundle has nothing to release, so there the visible part is checked:
// no canvas and no reserved space left over.
// "Comes back" means: html.fx, the host live again with a canvas.
//
// Under reduced motion (--motion reduce) no scene loads at all (ART-DIRECTION.md 11 and 12.0: the
// static SVG is the design), so a lost context cannot happen. There the context-lost scenario
// checks that contract instead: the page must settle static (html.no-fx, no canvas), and an error
// `motion-scene` fires if a scene runs anyway. context-lost-final is skipped (same check).

export const SCENARIOS = ['no-webgl2', 'no-context', 'chunk-blocked', 'boot-blocked', 'context-lost', 'context-lost-final'];
// WebKit (iPhone/iPad Safari) runs the two that phones actually hit.
export const WEBKIT_SCENARIOS = ['no-context', 'context-lost'];

const INIT = {
  'no-webgl2': () => { delete window.WebGL2RenderingContext; },
  'no-context': () => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      return /webgl/i.test(String(type)) ? null : get.call(this, type, ...rest);
    };
  },
};

// In-page: the scene state of every host on the page.
function sceneState() {
  const cl = document.documentElement.classList;
  const hosts = [...document.querySelectorAll('[data-fx]')].map((host) => {
    const scope = host.closest('[data-fx-scope]');
    const canvas = host.querySelector('canvas');
    const out = {
      kind: host.dataset.fx,
      live: host.classList.contains('is-live') || Boolean(scope && scope.classList.contains('is-live')),
      canvas: Boolean(canvas && canvas.isConnected && Number(getComputedStyle(canvas).opacity) > 0.01 && canvas.width > 0),
      // a canvas made after the test broke the old one (see context-lost below)
      fresh: Boolean(canvas && !canvas.__qaLost),
      isStatic: Boolean(scope && scope.classList.contains('is-static')),
      reserve: null,
    };
    const nodes = scope && scope.querySelector('.hero-nodes');
    if (nodes && !out.live) {
      // the box as laid out, and as tall as its own content needs (min-height lifted for a moment
      // through the CSSOM, which the CSP allows)
      const h = nodes.getBoundingClientRect().height;
      const prev = nodes.style.minHeight;
      nodes.style.minHeight = '0px';
      const natural = nodes.getBoundingClientRect().height;
      nodes.style.minHeight = prev;
      out.reserve = { height: Math.round(h), natural: Math.round(natural) };
    }
    return out;
  });
  return { fx: cl.contains('fx'), noFx: cl.contains('no-fx'), hosts };
}

const released = (s) => s.hosts.every((h) => !h.live && !h.canvas && (!h.reserve || h.reserve.height - h.reserve.natural <= 2));
const isStatic = (s) => s.noFx && !s.fx && released(s);
const isLive = (s) => s.fx && !s.noFx && s.hosts.every((h) => h.live && h.canvas);
// back after a lost context: live on a new canvas (the lost event is asynchronous, so the old
// canvas can still look live for a moment right after loseContext())
const isBack = (s) => isLive(s) && s.hosts.every((h) => h.fresh);

async function waitFor(page, pred, ms) {
  const until = Date.now() + ms;
  let state = await page.evaluate(sceneState);
  while (!pred(state) && Date.now() < until) {
    await page.waitForTimeout(200);
    state = await page.evaluate(sceneState);
  }
  return state;
}

// Runs one scenario; returns { state, skipped } and reports through add(level, check, rule, target, message, detail).
export async function checkFallback(browser, { url, vp, scenario, motion, add }) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.deviceScaleFactor,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
    reducedMotion: motion,
    colorScheme: 'dark',
    serviceWorkers: 'block',
  });
  try {
    if (INIT[scenario]) await context.addInitScript(INIT[scenario]);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e).split('\n')[0]));
    if (scenario === 'boot-blocked') await page.route(/\/assets\/fx\/boot\.[^/]+\.js$/, (r) => r.abort());
    if (scenario === 'chunk-blocked') await page.route(/\/assets\/fx\/(?!boot\.)[^/]+\.js$/, (r) => r.abort());
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });

    let state;
    if (motion === 'reduce' && scenario.startsWith('context-lost')) {
      if (scenario === 'context-lost-final') return { state: null, skipped: true };
      state = await waitFor(page, isStatic, 10000);
      if (!isStatic(state)) {
        add('error', 'fallback', 'motion-scene', scenario, `reduced motion: a scene runs or keeps its canvas (html${state.fx ? '.fx' : ''}${state.noFx ? '.no-fx' : ''}); with prefers-reduced-motion the static SVG is the design (ART-DIRECTION.md 11, 12.0)`, state);
      }
      for (const e of errors) add('error', 'fallback', 'uncaught', scenario, `${scenario}: uncaught exception: ${e}`);
      return { state, skipped: false };
    }
    if (scenario.startsWith('context-lost')) {
      const before = await waitFor(page, isLive, 12000);
      if (!isLive(before)) {
        add('warn', 'fallback', 'not-live', scenario, `${scenario}: the scene never went live in this browser, so a lost context could not be tested`, before);
        return { state: before, skipped: true };
      }
      const lost = await page.evaluate((final) => {
        let n = 0;
        const exts = [...document.querySelectorAll('[data-fx] canvas')].map((c) => {
          c.__qaLost = true;
          const gl = c.getContext('webgl2') || c.getContext('webgl');
          return gl && gl.getExtension('WEBGL_lose_context');
        });
        if (final) {
          // from now on no new context can be made, as on a phone whose GPU process is gone
          const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
            return /webgl/i.test(String(type)) ? null : get.call(this, type, ...rest);
          };
        }
        for (const e of exts) if (e) { e.loseContext(); n++; }
        return n;
      }, scenario === 'context-lost-final');
      if (!lost) {
        add('warn', 'fallback', 'not-live', scenario, `${scenario}: no WEBGL_lose_context extension, so a lost context could not be tested`);
        return { state: before, skipped: true };
      }
      state = await waitFor(page, scenario === 'context-lost' ? isBack : isStatic, 10000);
    } else {
      state = await waitFor(page, scenario === 'boot-blocked' ? released : isStatic, 10000);
    }

    const expectLive = scenario === 'context-lost';
    const ok = expectLive ? isBack(state) : scenario === 'boot-blocked' ? released(state) : isStatic(state);
    if (!ok) {
      const host = state.hosts.find((h) => h.reserve && h.reserve.height - h.reserve.natural > 2);
      let msg;
      if (expectLive) msg = `after losing its GPU context the scene neither came back nor released its space (html${state.fx ? '.fx' : ''}${state.noFx ? '.no-fx' : ''}, live: ${state.hosts.map((h) => h.live).join('/')})`;
      else if (host) msg = `the static design is left in the space reserved for the scene: .hero-nodes is ${host.reserve.height}px tall but its content needs ${host.reserve.natural}px (${host.reserve.height - host.reserve.natural}px of empty band)`;
      else if (!state.noFx || state.fx) msg = `the page still says a scene runs (html${state.fx ? '.fx' : ''}${state.noFx ? '.no-fx' : ''}; expected .no-fx only)`;
      else msg = 'a canvas is still showing after the scene failed';
      add('error', 'fallback', expectLive ? 'no-return' : 'not-released', scenario, `${scenario}: ${msg}`, state);
    }
    for (const e of errors) add('error', 'fallback', 'uncaught', scenario, `${scenario}: uncaught exception: ${e}`);
    return { state, skipped: false };
  } finally {
    await context.close().catch(() => {});
  }
}
