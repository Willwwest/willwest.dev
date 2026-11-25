// Code that runs INSIDE the page. Playwright serialises each function with toString(), so a
// function here may only use its own body, its argument and window.__wwqa (installed by
// installQa as an init script, before any page script runs). Nothing here touches the DOM in a
// way the page's CSP would block: no inline styles, no injected <style>/<script>.
//
// Opt-out hook for deliberate effects: data-qa-ignore="overflow clip overlap tap cover" on an
// element (or an ancestor) skips that check for it. A bare data-qa-ignore skips all of them.

export function installQa() {
  if (window.__wwqa) return;
  const qa = { csp: [], cls: 0, shifts: [], lcp: null, support: {} };

  const U = {};
  U.cs = (el) => getComputedStyle(el);
  U.sel = (el) => {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    let n = el;
    for (let depth = 0; n && n.nodeType === 1 && depth < 4; depth++) {
      const tag = n.tagName.toLowerCase();
      if (n.id && /^[A-Za-z][\w-]*$/.test(n.id)) {
        parts.unshift(`${tag}#${n.id}`);
        break;
      }
      let p = tag;
      const cls = Array.from(n.classList).filter((c) => !/^(is-|has-|js-)/.test(c)).slice(0, 2);
      if (cls.length) p += '.' + cls.join('.');
      const parent = n.parentElement;
      if (parent && !cls.length) {
        const same = Array.from(parent.children).filter((s) => s.tagName === n.tagName);
        if (same.length > 1) p += `:nth-of-type(${same.indexOf(n) + 1})`;
      }
      parts.unshift(p);
      if (!parent || parent === document.body || parent === document.documentElement) break;
      n = parent;
    }
    return parts.join(' > ');
  };
  U.text = (el, max = 48) => {
    if (!el) return '';
    let t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) t = el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || el.value || '';
    t = String(t).replace(/\s+/g, ' ').trim();
    return t.length > max ? t.slice(0, max - 1) + '…' : t;
  };
  U.visible = (el) => {
    if (!el || !el.isConnected) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // Visually hidden on purpose (.sr-only / .visually-hidden patterns).
  U.srOnly = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2) return true;
    const s = getComputedStyle(el);
    if (/rect\(\s*0(px)?[ ,]+0(px)?[ ,]+0(px)?[ ,]+0(px)?\s*\)/.test(s.clip)) return true;
    if (/inset\(\s*50%/.test(s.clipPath)) return true;
    return false;
  };
  U.ignored = (el, kind) => {
    const a = el && el.closest && el.closest('[data-qa-ignore]');
    if (!a) return false;
    const v = (a.getAttribute('data-qa-ignore') || '').trim();
    return v === '' || v.split(/\s+/).includes(kind);
  };
  U.box = (r) => ({ x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) });
  U.layerOf = (el) => {
    for (let n = el; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
      const p = getComputedStyle(n).position;
      if (p === 'fixed' || p === 'sticky') return n;
    }
    return null;
  };
  U.raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  U.scrollTo = async (y) => {
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    await U.raf2();
  };
  // Running CSS transitions that can change what is on screen around `el`: on el itself, its
  // ancestors/descendants (incl. pseudo-elements) and fixed/sticky layers (skip link, header,
  // bottom bar). Endless decorative animations elsewhere are ignored.
  U.transitionsNear = (el) =>
    (document.getAnimations ? document.getAnimations() : []).filter((a) => {
      if (a.playState !== 'running') return false;
      if (typeof CSSTransition !== 'undefined' && !(a instanceof CSSTransition)) return false;
      const t = a.effect && a.effect.target;
      if (!t || !t.isConnected) return false;
      return !el || t === el || t.contains(el) || el.contains(t) || !!U.layerOf(t);
    });
  // Wait for smooth scrolling (scroll-behavior: smooth) and nearby transitions to finish.
  // With wantInView, a focus-triggered smooth scroll may not have started yet when the first
  // frames come back still, so keep waiting (up to 900ms) until the element is on screen.
  U.settle = async (el, cap = 700, wantInView = false) => {
    const t0 = performance.now();
    let lastY = NaN;
    let still = 0;
    const onScreen = () => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    };
    while (performance.now() - t0 < cap) {
      await new Promise((r) => requestAnimationFrame(() => r()));
      still = scrollY === lastY ? still + 1 : 0;
      lastY = scrollY;
      if (still < 2 || U.transitionsNear(el).length) continue;
      if (!wantInView || !el || onScreen() || performance.now() - t0 > 900) return true;
    }
    return false;
  };
  qa.U = U;
  Object.defineProperty(window, '__wwqa', { value: qa, configurable: false, enumerable: false, writable: false });

  // CSP violations (meta CSP fires these on the document; capture phase catches them all).
  const onViolation = (e) => {
    if (qa.csp.length > 200) return;
    qa.csp.push({
      directive: e.effectiveDirective || e.violatedDirective,
      blocked: e.blockedURI,
      source: e.sourceFile,
      line: e.lineNumber,
      sample: (e.sample || '').slice(0, 80),
      disposition: e.disposition,
      target: e.target && e.target.nodeType === 1 ? U.sel(e.target) : '',
    });
  };
  document.addEventListener('securitypolicyviolation', onViolation, true);

  const types = (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [];
  qa.support.cls = types.includes('layout-shift');
  qa.support.lcp = types.includes('largest-contentful-paint');

  // CLS = largest session window (gap < 1s, window < 5s), the Core Web Vitals definition.
  if (qa.support.cls) {
    let cur = 0;
    let start = 0;
    let last = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        if (cur && e.startTime - last < 1000 && e.startTime - start < 5000) cur += e.value;
        else {
          cur = e.value;
          start = e.startTime;
        }
        last = e.startTime;
        qa.cls = Math.max(qa.cls, cur);
        if (qa.shifts.length < 40) {
          qa.shifts.push({
            value: Math.round(e.value * 10000) / 10000,
            t: Math.round(e.startTime),
            sources: (e.sources || [])
              .map((s) => (s.node ? U.sel(s.node.nodeType === 1 ? s.node : s.node.parentElement) : ''))
              .filter(Boolean)
              .slice(0, 3),
          });
        }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  }

  if (qa.support.lcp) {
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const e = entries[entries.length - 1];
      if (!e) return;
      const el = e.element;
      qa.lcp = {
        t: Math.round(e.renderTime || e.loadTime || e.startTime),
        size: e.size,
        url: e.url || '',
        tag: el ? el.tagName.toLowerCase() : '',
        sel: el ? U.sel(el) : '',
        text: el ? U.text(el, 60) : '',
        inScene: !!(el && el.closest && el.closest('.fx-host,[data-fx],canvas')),
      };
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  }
}

// Snapshot of what the observers collected so far, plus scene/canvas facts.
export function passiveMetrics(opts) {
  const qa = window.__wwqa;
  const U = qa.U;
  const de = document.documentElement;
  const canvases = Array.from(document.querySelectorAll('canvas'))
    .filter((c) => U.visible(c))
    .map((c) => {
      const r = c.getBoundingClientRect();
      return {
        sel: U.sel(c),
        cssW: Math.round(r.width),
        cssH: Math.round(r.height),
        ratio: r.width ? Math.round((c.width / r.width) * 100) / 100 : 0,
        ariaHidden: !!c.closest('[aria-hidden="true"]'),
        host: c.closest('.fx-host') ? U.sel(c.closest('.fx-host')) : '',
      };
    });
  const hosts = Array.from(document.querySelectorAll('.fx-host,[data-fx]')).map((h) => ({
    sel: U.sel(h),
    fx: h.getAttribute('data-fx') || '',
    ariaHidden: h.getAttribute('aria-hidden') === 'true',
    isFxHost: h.classList.contains('fx-host'),
  }));
  return {
    cls: Math.round(qa.cls * 10000) / 10000,
    shifts: qa.shifts.slice(),
    lcp: qa.lcp,
    support: qa.support,
    csp: qa.csp.slice(),
    fx: de.classList.contains('fx'),
    canvases,
    hosts,
    maxCanvasRatio: opts.maxCanvasRatio,
    media: {
      coarse: matchMedia('(pointer: coarse)').matches,
      hoverNone: matchMedia('(hover: none)').matches,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    },
    docHeight: de.scrollHeight,
    title: document.title,
  };
}

// Scroll through the page once so IntersectionObserver reveals, lazy images and scroll-driven
// UI settle before measuring and screenshotting. Ends back at the top.
export async function scrollPass() {
  const U = window.__wwqa.U;
  const de = document.documentElement;
  const step = Math.max(200, Math.round(innerHeight * 0.9));
  for (let y = 0, i = 0; y < de.scrollHeight && i < 50; y += step, i++) await U.scrollTo(y);
  await U.scrollTo(de.scrollHeight);
  await U.sleep(120);
  const pending = Array.from(document.images).filter((img) => !img.complete);
  await Promise.all(
    pending.map(
      (img) =>
        new Promise((done) => {
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          setTimeout(done, 2500);
        }),
    ),
  );
  await U.scrollTo(0);
  await U.sleep(250);
  return { cls: Math.round(window.__wwqa.cls * 10000) / 10000, pending: pending.length };
}

// Overflow, clipped text, overlapping text, images, document structure. Read-only; assumes
// the page is scrolled to the top.
export function auditLayout(opts) {
  const U = window.__wwqa.U;
  const de = document.documentElement;
  const body = document.body;
  const vw = de.clientWidth;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'BR', 'WBR', 'HEAD', 'META', 'LINK', 'TITLE', 'SOURCE', 'TRACK', 'PARAM', 'OPTION']);
  const all = body ? Array.from(body.querySelectorAll('*')).filter((el) => !SKIP.has(el.tagName)) : [];
  const csMap = new Map();
  const cs = (el) => {
    let s = csMap.get(el);
    if (!s) {
      s = getComputedStyle(el);
      csMap.set(el, s);
    }
    return s;
  };
  const rectMap = new Map();
  const rect = (el) => {
    let r = rectMap.get(el);
    if (!r) {
      r = el.getBoundingClientRect();
      rectMap.set(el, r);
    }
    return r;
  };
  const isFixed = (el) => {
    for (let n = el; n && n !== body && n !== de; n = n.parentElement) if (cs(n).position === 'fixed') return true;
    return false;
  };
  const clipAncestorX = (el) => {
    for (let n = el.parentElement; n && n !== body && n !== de; n = n.parentElement) if (cs(n).overflowX !== 'visible') return n;
    return null;
  };
  const hasContent = (el) => /\S/.test(el.textContent || '') || el.matches('img,svg,video,canvas,input,select,textarea,button,a[href]');
  const out = { vw, scrollWidth: de.scrollWidth, overflow: [], cutoff: [], clipped: [], overlap: [], images: [], doc: {} };

  // 1. Horizontal overflow.
  const docScrolls = de.scrollWidth > de.clientWidth;
  const right = new Set();
  const left = new Set();
  for (const el of all) {
    const r = rect(el);
    if (r.width <= 0 && r.height <= 0) continue;
    const pastRight = r.right > vw + 0.5;
    const pastLeft = r.left < -0.5;
    if (!pastRight && !pastLeft) continue;
    if (cs(el).display === 'contents' || isFixed(el) || clipAncestorX(el) || U.ignored(el, 'overflow')) continue;
    if (pastRight) right.add(el);
    else left.add(el);
  }
  const rootsOf = (set) => Array.from(set).filter((el) => !set.has(el.parentElement));
  if (docScrolls) {
    for (const el of rootsOf(right).slice(0, 12)) {
      const r = rect(el);
      out.overflow.push({ sel: U.sel(el), text: U.text(el, 40), right: Math.round(r.right), by: Math.round(r.right - vw), width: Math.round(r.width) });
    }
  }
  for (const el of [...rootsOf(right), ...rootsOf(left)]) {
    if (out.cutoff.length >= 12) break;
    if (docScrolls && right.has(el)) continue;
    if (!U.visible(el) || el.closest('[aria-hidden="true"]') || !hasContent(el)) continue;
    const r = rect(el);
    if (r.right <= 0 || r.left >= vw) continue; // parked fully off-screen on purpose (old skip links, off-canvas panels)
    out.cutoff.push({ sel: U.sel(el), text: U.text(el, 40), left: Math.round(r.left), right: Math.round(r.right), side: r.right > vw + 0.5 ? 'right' : 'left' });
  }

  // Clip boxes: the visible region of an element after every overflow-clipping ancestor.
  const clipMap = new Map();
  const clipOf = (el) => {
    if (!el || el === de || el === body) return { l: -1e9, t: -1e9, r: 1e9, b: 1e9 };
    if (clipMap.has(el)) return clipMap.get(el);
    let c = cs(el).position === 'fixed' ? { l: -1e9, t: -1e9, r: 1e9, b: 1e9 } : clipOf(el.parentElement);
    const s = cs(el);
    if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
      const r = rect(el);
      const l = r.left + el.clientLeft;
      const t = r.top + el.clientTop;
      c = {
        l: s.overflowX !== 'visible' ? Math.max(c.l, l) : c.l,
        r: s.overflowX !== 'visible' ? Math.min(c.r, l + el.clientWidth) : c.r,
        t: s.overflowY !== 'visible' ? Math.max(c.t, t) : c.t,
        b: s.overflowY !== 'visible' ? Math.min(c.b, t + el.clientHeight) : c.b,
      };
    }
    clipMap.set(el, c);
    return c;
  };

  // 2. Clipped text: text partly cut by an overflow:hidden/clip box (fully hidden = deliberate).
  const range = document.createRange();
  const seen = new Set();
  for (const el of all) {
    const s = cs(el);
    const hx = s.overflowX === 'hidden' || s.overflowX === 'clip';
    const hy = s.overflowY === 'hidden' || s.overflowY === 'clip';
    if (!hx && !hy) continue;
    if (!((hx && el.scrollWidth > el.clientWidth + 1) || (hy && el.scrollHeight > el.clientHeight + 1))) continue;
    if (U.ignored(el, 'clip') || !U.visible(el) || U.srOnly(el)) continue;
    const r = rect(el);
    const box = { l: r.left + el.clientLeft, t: r.top + el.clientTop };
    box.r = box.l + el.clientWidth;
    box.b = box.t + el.clientHeight;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    // Line boxes are tallied per text block (the text node's parent element), so
    // "Visible<br>Missing" counts as one paragraph with a hidden second line.
    const blocks = new Map();
    let n;
    let count = 0;
    while ((n = tw.nextNode()) && count < 600) {
      if (!/\S/.test(n.nodeValue)) continue;
      count++;
      const p = n.parentElement;
      if (!p || seen.has(p) || p.closest('[aria-hidden="true"]') || !U.visible(p) || U.srOnly(p)) continue;
      let scroller = false;
      for (let a = p; a && a !== el; a = a.parentElement) {
        const o = cs(a);
        if (/auto|scroll/.test(o.overflowX + o.overflowY)) scroller = true;
      }
      if (scroller) continue;
      // Per line box of this text node: inside, partly cut, or entirely outside the box.
      // Cut lines, or a paragraph with some lines shown and later lines hidden = clipped.
      // Every line outside = hidden on purpose (collapsed panel, off-screen slide).
      range.selectNodeContents(n);
      if (!blocks.has(p)) blocks.set(p, { inside: 0, outside: 0, partial: '' });
      const tally = blocks.get(p);
      for (const tr of range.getClientRects()) {
        if (tr.width < 1 || tr.height < 1) continue;
        const tolY = Math.max(2, tr.height * 0.25);
        const outX = hx && (tr.right > box.r + 1 || tr.left < box.l - 1);
        const outY = hy && (tr.bottom > box.b + tolY || tr.top < box.t - tolY);
        if (!outX && !outY) tally.inside++;
        else if (tr.right <= box.l || tr.left >= box.r || tr.bottom <= box.t || tr.top >= box.b) tally.outside++;
        else tally.partial = tally.partial || (outX ? 'x' : 'y');
      }
    }
    for (const [p, { inside, outside, partial }] of blocks) {
      if (partial || (inside && outside)) {
        const ps = cs(p);
        seen.add(p);
        out.clipped.push({
          sel: U.sel(p),
          container: U.sel(el),
          text: U.text(p, 48),
          axis: partial || (hy ? 'y' : 'x'),
          lines: partial ? 'cut' : `${outside} of ${inside + outside} lines hidden`,
          intentional: s.textOverflow === 'ellipsis' || ps.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none') || (ps.webkitLineClamp && ps.webkitLineClamp !== 'none'),
        });
      }
      if (out.clipped.length >= 30) break;
    }
  }

  // 3. Overlapping text: glyph boxes of different text blocks / controls intersecting.
  const INTERACTIVE = 'a[href],button,[role=button],[role=tab],summary,select,input:not([type=hidden]),textarea';
  const items = [];
  for (const el of all) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    let rects = [];
    for (const c of el.childNodes) {
      if (c.nodeType !== 3 || !/\S/.test(c.nodeValue)) continue;
      range.selectNodeContents(c);
      for (const r of range.getClientRects()) if (r.width >= 1 && r.height >= 1) rects.push(r);
    }
    const interactive = el.matches(INTERACTIVE);
    const isControl = el.matches('select,input,textarea');
    if (!rects.length && interactive && !isControl) {
      const r = rect(el);
      if (r.width >= 1 && r.height >= 1 && !el.querySelector('*:not(svg):not(svg *):not(img)')) rects = [r];
    }
    if (!rects.length) continue;
    if (isFixed(el) || el.closest('[aria-hidden="true"]') || U.ignored(el, 'overlap')) continue;
    if (!U.visible(el) || U.srOnly(el)) continue;
    const c = clipOf(el);
    const boxes = [];
    for (const r of rects) {
      const b = { l: Math.max(r.left, c.l), t: Math.max(r.top, c.t), r: Math.min(r.right, c.r), b: Math.min(r.bottom, c.b) };
      if (b.r - b.l >= 1 && b.b - b.t >= 1) boxes.push({ l: b.l, t: b.t + scrollY, r: b.r, b: b.b + scrollY });
    }
    if (boxes.length) items.push({ el, boxes });
  }
  const BAND = 200;
  const bands = new Map();
  items.forEach((it, i) =>
    it.boxes.forEach((b, j) => {
      for (let k = Math.floor(b.t / BAND); k <= Math.floor(b.b / BAND); k++) {
        if (!bands.has(k)) bands.set(k, []);
        bands.get(k).push([i, j]);
      }
    }),
  );
  const pairs = new Set();
  for (const list of bands.values()) {
    if (out.overlap.length >= 30) break;
    for (let x = 0; x < list.length; x++) {
      for (let y = x + 1; y < list.length; y++) {
        const [i, bi] = list[x];
        const [j, bj] = list[y];
        if (i === j) continue;
        const key = i < j ? `${i}:${j}` : `${j}:${i}`;
        if (pairs.has(key)) continue;
        const A = items[i];
        const B = items[j];
        const a = A.boxes[bi];
        const b = B.boxes[bj];
        const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
        const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (w <= 2 || h <= 2) continue;
        const area = w * h;
        const minArea = Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t));
        if (area < 0.1 * minArea) continue;
        if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
        if ((A.el.tagName === 'LABEL' && A.el.control === B.el) || (B.el.tagName === 'LABEL' && B.el.control === A.el)) continue;
        pairs.add(key);
        out.overlap.push({
          a: U.sel(A.el),
          aText: U.text(A.el, 32),
          b: U.sel(B.el),
          bText: U.text(B.el, 32),
          w: Math.round(w),
          h: Math.round(h),
          y: Math.round(Math.max(a.t, b.t)),
        });
        if (out.overlap.length >= 30) break;
      }
    }
  }

  // 4. Images.
  for (const img of Array.from(document.images)) {
    const issue = { sel: U.sel(img), src: (img.currentSrc || img.getAttribute('src') || '').replace(location.origin, '') };
    if (!img.hasAttribute('alt')) {
      const decorative = img.closest('[aria-hidden="true"]') || /presentation|none/.test(img.getAttribute('role') || '');
      out.images.push({ ...issue, kind: decorative ? 'alt-missing-decorative' : 'alt-missing' });
    }
    if (img.complete && img.naturalWidth === 0 && issue.src) out.images.push({ ...issue, kind: 'broken' });
    else if (!img.complete && img.getAttribute('loading') !== 'lazy') out.images.push({ ...issue, kind: 'not-loaded' });
  }

  // 5. Document structure.
  const ids = new Map();
  for (const el of document.querySelectorAll('[id]')) ids.set(el.id, (ids.get(el.id) || 0) + 1);
  out.doc = {
    h1: document.querySelectorAll('h1').length,
    main: document.querySelectorAll('main,[role=main]').length,
    duplicateIds: Array.from(ids).filter(([, c]) => c > 1).map(([id]) => id).slice(0, 10),
    hasSiteHeader: !!document.querySelector('.site-header'),
    hasSkipLink: !!document.querySelector('.skip-link'),
    brokenFragments: Array.from(document.querySelectorAll('a[href^="#"]'))
      .map((a) => a.getAttribute('href').slice(1))
      .filter((id) => {
        let dec = id;
        try {
          dec = decodeURIComponent(id);
        } catch {}
        return id && id !== 'top' && !document.getElementById(dec) && !document.getElementsByName(dec).length;
      })
      .slice(0, 10),
    links: Array.from(new Set(Array.from(document.querySelectorAll('a[href]')).map((a) => a.href))).slice(0, 400),
  };
  return out;
}

// Touch targets smaller than opts.min (44) CSS px. Links inside running text are exempt
// (WCAG 2.5.8 "inline" exception). Undersized boxes get a hit-test probe: if every point of a
// min x min square centred on the control still hits it (e.g. an ::after hit-area extension),
// it passes. Scrolls; ends at the top.
export async function auditTapTargets(opts) {
  const U = window.__wwqa.U;
  const min = opts.min || 44;
  const root = (opts.scope && document.querySelector(opts.scope)) || document.body;
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=tab],[role=button]';
  const words = /[A-Za-z0-9]{2,}/;
  const inlineInText = (el) => {
    if (getComputedStyle(el).display !== 'inline') return false;
    let block = el.parentElement;
    while (block && /^(inline|contents)$/.test(getComputedStyle(block).display)) block = block.parentElement;
    if (!block) return false;
    const tw = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let other = '';
    let n;
    while ((n = tw.nextNode())) {
      const owner = n.parentElement && n.parentElement.closest(SEL);
      if (owner && block.contains(owner)) continue;
      other += n.nodeValue;
      if (words.test(other)) return true;
    }
    return false;
  };
  const fails = [];
  let checked = 0;
  for (const el of Array.from(root.querySelectorAll(SEL))) {
    if (el.closest('[aria-hidden="true"],[inert]') || U.ignored(el, 'tap')) continue;
    let target = el;
    if (!U.visible(el) || U.srOnly(el)) {
      if (el.matches('input[type=radio],input[type=checkbox],input[type=file]') && el.labels && el.labels.length && U.visible(el.labels[0])) target = el.labels[0];
      else continue;
    }
    if (target === el && el.closest('label') && el.matches('input[type=radio],input[type=checkbox]')) target = el.closest('label');
    if (inlineInText(el)) continue;
    const r = target.getBoundingClientRect();
    // Parked off-screen until focused (skip links, closed off-canvas panels).
    if (r.right <= 0 || r.left >= document.documentElement.clientWidth) continue;
    if (U.layerOf(target) && (r.bottom <= 0 || r.top >= document.documentElement.clientHeight)) continue;
    checked++;
    if (r.width >= min - 0.5 && r.height >= min - 0.5) continue;
    fails.push({ el, target, w: Math.round(r.width), h: Math.round(r.height) });
  }
  const out = [];
  let expanded = 0;
  for (const f of fails.slice(0, 200)) {
    let ok = false;
    if (opts.probe) {
      f.target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const r = f.target.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const half = min / 2 - 1;
      let total = 0;
      let hits = 0;
      for (const dx of [-half, -half / 2, 0, half / 2, half]) {
        for (const dy of [-half, -half / 2, 0, half / 2, half]) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
          total++;
          const h = document.elementFromPoint(x, y);
          if (h && (h === f.el || h === f.target || f.el.contains(h) || f.target.contains(h))) hits++;
        }
      }
      ok = total >= 15 && hits === total;
    }
    if (ok) {
      expanded++;
      continue;
    }
    out.push({ sel: U.sel(f.el), text: U.text(f.el, 36), tag: f.el.tagName.toLowerCase(), w: f.w, h: f.h, wcag: f.w >= 24 && f.h >= 24 });
  }
  if (opts.probe) await U.scrollTo(0);
  return { checked, failing: fails.length, expanded, targets: out, truncated: fails.length > 200 };
}

// Fixed elements that cover content which can never be scrolled out from under them: at the
// very bottom (bottom bar over the footer) and at the very top (fixed header over the hero).
// Also: sticky/fixed header taller than scroll-padding-top (in-page anchors land under it).
export async function auditFixed() {
  const U = window.__wwqa.U;
  const de = document.documentElement;
  const CONTENT = 'p,h1,h2,h3,h4,h5,h6,li,a[href],button,input,select,textarea,label,dt,dd,td,th,figcaption,blockquote,summary,[role=tab],img';
  const out = { covered: [], header: null };
  const layersNow = () =>
    Array.from(document.body.querySelectorAll('*')).filter((el) => {
      const p = getComputedStyle(el).position;
      return (p === 'fixed' || p === 'sticky') && U.visible(el) && !U.ignored(el, 'cover');
    });
  for (const where of ['bottom', 'top']) {
    await U.scrollTo(where === 'bottom' ? de.scrollHeight : 0);
    await U.sleep(200);
    await U.raf2();
    const vh = de.clientHeight; // fixed elements are laid out against the layout viewport
    const vw = de.clientWidth;
    const layers = layersNow().filter((L) => {
      if (getComputedStyle(L).position !== 'fixed') return false;
      const r = L.getBoundingClientRect();
      if (r.width * r.height > vw * vh * 0.6) return false; // full-screen backdrops / scene layers
      // Anchored to an edge, allowing for floating bars inset by up to 64px.
      return where === 'bottom' ? vh - r.bottom <= 64 && r.top > vh * 0.4 : r.top <= 64 && r.bottom < vh * 0.6;
    });
    const top = layers.filter((L) => !layers.some((o) => o !== L && o.contains(L)));
    if (!top.length) continue;
    const content = Array.from(document.body.querySelectorAll(CONTENT)).filter((el) => !U.layerOf(el) && U.visible(el) && !U.srOnly(el));
    for (const L of top) {
      const lr = L.getBoundingClientRect();
      const hits = [];
      for (const C of content) {
        const r = C.getBoundingClientRect();
        const w = Math.min(r.right, lr.right) - Math.max(r.left, lr.left);
        const h = Math.min(r.bottom, lr.bottom) - Math.max(r.top, lr.top);
        if (w <= 2 || h <= 2) continue;
        const iy = Math.max(r.top, lr.top) + h / 2;
        const xs = [Math.max(r.left, lr.left) + 2, Math.max(r.left, lr.left) + w / 2, Math.min(r.right, lr.right) - 2];
        const hit = xs.some((x) => {
          const e = document.elementFromPoint(x, iy);
          return e && L.contains(e);
        });
        if (!hit) continue;
        hits.push({ C, h });
      }
      // Report the innermost covered elements (the link, not also its <li>).
      const inner = hits.filter((x) => !hits.some((o) => o !== x && x.C.contains(o.C)));
      for (const { C, h } of inner.slice(0, 6)) out.covered.push({ where, layer: U.sel(L), sel: U.sel(C), text: U.text(C, 36), px: Math.round(h) });
    }
  }
  // At the top now. Header vs scroll-padding-top.
  const header = layersNow().find((L) => {
    const r = L.getBoundingClientRect();
    return r.top <= 2 && r.height > 0 && r.height < innerHeight * 0.4 && r.width > de.clientWidth * 0.6;
  });
  if (header) {
    const pad = parseFloat(getComputedStyle(de).scrollPaddingTop) || 0;
    const anchors = Array.from(document.querySelectorAll('a[href*="#"]')).filter((a) => {
      const h = a.getAttribute('href');
      return h.length > 1 && !a.classList.contains('skip-link') && (h.startsWith('#') || a.pathname === location.pathname);
    }).length;
    out.header = { sel: U.sel(header), height: Math.round(header.getBoundingClientRect().height), scrollPaddingTop: pad, anchors };
  }
  await U.scrollTo(0);
  return out;
}

// State of the currently focused element: visible? focus ring? hidden under a fixed layer?
// Blurs and re-focuses to compare focused vs unfocused styles (an always-on card shadow is not
// a focus indicator).
export async function focusState() {
  const U = window.__wwqa.U;
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { none: true };
  // A visually hidden native radio/checkbox (.radio-card pattern) shows focus on its label.
  let proxy = el;
  if (el.matches('input[type=radio],input[type=checkbox],input[type=file]') && (!U.visible(el) || U.srOnly(el))) {
    const label = (el.labels && Array.from(el.labels).find((l) => U.visible(l))) || el.closest('label');
    if (label && U.visible(label)) proxy = label;
  }
  const ring = (target, pseudo) => {
    const s = getComputedStyle(target, pseudo);
    return {
      outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 && !/^(transparent|rgba\(.*,\s*0\))$/.test(s.outlineColor) ? `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` : '',
      shadow: s.boxShadow && s.boxShadow !== 'none' ? s.boxShadow : '',
      border: s.borderColor,
      bg: s.backgroundColor,
      deco: s.textDecorationLine + ' ' + s.textDecorationColor,
    };
  };
  // The ring may sit on the element, its ::before/::after, or a child (a card link whose inner
  // box gets the outline, a radio-card's indicator span).
  const kids = Array.from(proxy.querySelectorAll('*')).filter((k) => !(k.closest('svg') && k.tagName.toLowerCase() !== 'svg')).slice(0, 20);
  const parts = [[proxy, null, ''], [proxy, '::before', '::before'], [proxy, '::after', '::after'], ...kids.map((k) => [k, null, ` on ${U.sel(k).split(' > ').pop()}`])];
  const snap = () => parts.map(([t, pseudo]) => ring(t, pseudo));
  // Let the focus scroll (smooth over a long page can take >1s) and the skip link / header
  // transitions finish.
  await U.settle(proxy, 2500, true);
  const measure = () => {
    const r = proxy.getBoundingClientRect();
    const pts = [];
    const L = Math.max(r.left, 0) + 2;
    const R = Math.min(r.right, innerWidth) - 2;
    const T = Math.max(r.top, 0) + 2;
    const B = Math.min(r.bottom, innerHeight) - 2;
    if (R > L && B > T) for (const p of [[L, T], [R, T], [(L + R) / 2, (T + B) / 2], [L, B], [R, B]]) pts.push(p);
    // Obscured = a fixed/sticky layer that does not contain the element is painted on top of
    // it (WCAG 2.4.11). If the element is not hit-testable (pointer-events: none) we can't tell.
    let obscured = 0;
    let by = '';
    for (const [x, y] of pts) {
      const stack = document.elementsFromPoint(x, y);
      const top = stack[0];
      if (!top || top === proxy || proxy.contains(top)) continue;
      const layer = U.layerOf(top);
      if (!layer || layer.contains(proxy)) continue;
      if (!stack.some((e) => e === proxy || proxy.contains(e))) continue;
      obscured++;
      by = U.sel(layer);
    }
    return { r, pts, obscured, by };
  };
  let m = measure();
  if (m.obscured) {
    await U.sleep(250);
    const again = measure();
    if (again.obscured < m.obscured) m = again;
  }
  const r = m.r;
  const vis = U.visible(proxy) && !U.srOnly(proxy);
  const inView = r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;

  // Focused vs unfocused styles, with the element's own transitions switched off (CSSOM, which
  // CSP allows) so the comparison does not catch a ring halfway through fading in or out.
  const hadStyle = proxy.hasAttribute('style');
  const prev = proxy.style.getPropertyValue('transition');
  const prevPri = proxy.style.getPropertyPriority('transition');
  proxy.style.setProperty('transition', 'none', 'important');
  const focused = snap();
  el.blur();
  if (U.transitionsNear(proxy).length) await U.settle(proxy, 400);
  const blurred = snap();
  el.focus({ preventScroll: true, focusVisible: true });
  if (prev) proxy.style.setProperty('transition', prev, prevPri);
  else proxy.style.removeProperty('transition');
  if (!hadStyle && !proxy.getAttribute('style')) proxy.removeAttribute('style');
  let indicator = '';
  let weak = '';
  for (let i = 0; i < parts.length; i++) {
    const f = focused[i];
    const b = blurred[i];
    const where = parts[i][2];
    if (f.outline && f.outline !== b.outline) indicator = indicator || `outline${where} ${f.outline}`;
    if (f.shadow && f.shadow !== b.shadow) indicator = indicator || `box-shadow${where}`;
    if (!weak && (f.border !== b.border || f.bg !== b.bg || f.deco !== b.deco)) weak = `colour change${where}`;
  }
  return {
    sel: U.sel(el),
    tag: el.tagName.toLowerCase(),
    text: U.text(proxy, 36),
    via: proxy !== el ? U.sel(proxy) : '',
    href: el.getAttribute('href') || '',
    isSkip: el.classList.contains('skip-link'),
    inMenu: !!el.closest('.mobile-menu'),
    visible: vis && inView,
    rect: U.box(r),
    indicator,
    weak,
    focusVisible: el.matches(':focus-visible'),
    obscured: m.obscured,
    points: m.pts.length,
    by: m.by,
  };
}

// Mobile menu / bottom bar state (contract: .nav-toggle, .mobile-menu, .bottom-bar).
export function menuState() {
  const U = window.__wwqa.U;
  const toggle = Array.from(document.querySelectorAll('.nav-toggle')).find((t) => U.visible(t));
  const menu = document.querySelector('.mobile-menu');
  const bar = document.querySelector('.bottom-bar');
  const onScreen = (el) => {
    if (!el || !U.visible(el)) return false;
    const r = el.getBoundingClientRect();
    return r.right > 1 && r.bottom > 1 && r.left < innerWidth - 1 && r.top < innerHeight - 1;
  };
  const ae = document.activeElement;
  const controls = toggle && toggle.getAttribute('aria-controls');
  // Cut off = a fixed menu whose box runs past the bottom of the screen, or content clipped
  // inside a non-scrolling menu box. Either way some items can never be reached.
  let menuCutOff = false;
  if (menu && onScreen(menu)) {
    const ms = getComputedStyle(menu);
    const r = menu.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    if (U.layerOf(menu) && (r.bottom > innerHeight + 1 || r.right > vw + 1 || r.left < -1)) menuCutOff = true;
    if (/hidden|clip/.test(ms.overflowY) && menu.scrollHeight > menu.clientHeight + 2) menuCutOff = true;
  }
  const focusables = menu
    ? Array.from(menu.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"])')).filter((e) => U.visible(e)).length
    : 0;
  return {
    hasHeader: !!document.querySelector('.site-header'),
    hasToggle: !!toggle,
    anyToggle: !!document.querySelector('.nav-toggle'),
    expanded: toggle ? toggle.getAttribute('aria-expanded') : null,
    controls: controls || '',
    controlsMenu: !!(controls && menu && document.getElementById(controls) === menu),
    menuExists: !!menu,
    menuVisible: onScreen(menu),
    barExists: !!bar,
    barVisible: onScreen(bar),
    focusInMenu: !!(menu && ae && menu.contains(ae)),
    focusOnToggle: !!(toggle && ae === toggle),
    active: ae && ae !== document.body ? U.sel(ae) : 'body',
    menuCutOff,
    focusables,
  };
}
