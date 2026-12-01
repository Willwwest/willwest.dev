// Shell behaviour: the header's stuck state, the mobile menu (below 64em), the bottom bar's
// hide-while-typing and yield rules, and focus clearance under the sticky header and fixed bar.
// Each part starts only when its markup (from src/components/shell.mjs) is on the page.

const root = document.documentElement;
// The desktop nav breakpoint is 66.3125em (1061px), not px: em in a media query follows the visitor's
// default text size, so with text at 200% the full nav appears only where it fits (2122px wide)
// and the menu toggle stays below that. Keep it in step with styles/20-layout.css.
const DESKTOP_NAV = '(min-width: 66.3125em)';
const header = document.querySelector('[data-site-header]');
const toggle = document.querySelector('.nav-toggle[aria-controls]');
const menu = toggle && document.getElementById(toggle.getAttribute('aria-controls'));

if (header) initHeader(header);
if (toggle && menu) initMenu(toggle, menu, header);
const bar = document.querySelector('.bottom-bar');
if (bar) initTyping();
if (bar) initActionYield();
initFocusClearance(bar, header);

// ---------------------------------------------------------------------------------------------
// Header: .is-stuck once the page scrolls (a state hook only; it changes nothing visually,
// ART-DIRECTION.md 8.10). One passive scroll listener, at most one rAF per frame.

function initHeader(el) {
  let queued = false;
  const update = () => {
    queued = false;
    el.classList.toggle('is-stuck', window.scrollY > 4);
  };
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }, { passive: true });
  update();
}

// ---------------------------------------------------------------------------------------------
// Mobile menu: a disclosure (button + aria-expanded/aria-controls) that behaves like a modal
// while open: focus moves in and is trapped between the toggle and the menu, the rest of the
// page is inert, the page behind does not scroll, Esc closes and returns focus to the toggle,
// following a link to another page closes it, and growing to the desktop nav closes it. A link
// that leaves this page where it is (mailto:, a new tab, a download) keeps the menu open, so
// focus never ends up on a hidden, inert element.

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function initMenu(button, panel, headerEl) {
  const desktop = matchMedia(DESKTOP_NAV);
  // The sheet opens right under the masthead. The header is sticky at top: -folio height, so its
  // bottom edge is lower at the top of the page (folio strip showing) than further down: measure
  // it on open and on resize rather than assume --header-h (CSSOM write; CSP-safe).
  const place = () => {
    if (!headerEl) return;
    const bottom = Math.max(0, Math.round(headerEl.getBoundingClientRect().bottom));
    panel.style.setProperty('--menu-top', `${bottom}px`);
  };
  // Everything a screen reader could reach outside the toggle and the panel, including the
  // header's own links (folio email, wordmark and desktop navigation).
  const outside = () => document.querySelectorAll(
    'body > main, body > .site-footer, body > .bottom-bar, body > .skip-link, [data-site-header] a[href]',
  );
  let hideTimer = 0;

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const visible = (node) => node === button || node.getClientRects().length > 0;
  const focusables = () => [button, ...panel.querySelectorAll(FOCUSABLE)].filter(visible);

  function open() {
    if (isOpen()) return;
    clearTimeout(hideTimer);
    place();
    panel.hidden = false;
    panel.inert = false;
    button.setAttribute('aria-expanded', 'true');
    root.classList.add('is-menu-open');
    for (const node of outside()) node.inert = true;
    document.addEventListener('keydown', onKey);
    void panel.offsetWidth; // commit the closed state so the opening transition runs
    panel.classList.add('is-open');
    const first = panel.querySelector(FOCUSABLE);
    if (first) first.focus({ preventScroll: true });
  }

  function close({ restoreFocus = true } = {}) {
    if (!isOpen()) return;
    button.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-menu-open');
    for (const node of outside()) node.inert = false;
    document.removeEventListener('keydown', onKey);
    panel.inert = true; // nothing in the fading panel can take focus or be read
    panel.classList.remove('is-open');
    const ms = Math.max(0, ...getComputedStyle(panel).transitionDuration.split(',').map((d) => parseFloat(d) * (d.includes('ms') ? 1 : 1000) || 0));
    hideTimer = setTimeout(() => {
      if (!isOpen()) panel.hidden = true;
    }, ms);
    if (restoreFocus) button.focus({ preventScroll: true });
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = focusables();
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!items.includes(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  button.addEventListener('click', () => (isOpen() ? close() : open()));
  panel.addEventListener('click', (event) => {
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || event.defaultPrevented) return;
    if (!followsHere(link, event)) return;
    // The panel turns inert and hidden as it closes, so focus goes back to the toggle (in the
    // sticky header): right for a link to a spot on this page, and harmless for one to another
    // page, which may still be loading or be cancelled.
    close();
  });
  const onDesktop = (event) => {
    if (event.matches) close({ restoreFocus: false });
  };
  addEventListener('resize', () => {
    if (isOpen()) place();
  }, { passive: true });
  if (desktop.addEventListener) desktop.addEventListener('change', onDesktop);
  // Coming back through the back/forward cache with the menu open: start closed.
  addEventListener('pageshow', (event) => {
    if (event.persisted) close({ restoreFocus: false });
  });
}

// True when following this link navigates this window (to another page or a spot on this one).
// False when the page stays exactly as it is: another app handles mailto:/tel:, or a modified
// click, target or download attribute sends it to a new tab, window or file.
function followsHere(link, event) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const target = (link.getAttribute('target') || '').toLowerCase();
  if ((target && target !== '_self') || link.hasAttribute('download')) return false;
  try {
    const { protocol } = new URL(link.href, location.href);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------------------------
// The fixed bottom bar would ride up on the on-screen keyboard and cover the field being typed
// in, so it steps aside while a text field has focus.

const TEXT_FIELD = 'textarea, select, input:not([type]), input[type="text"], input[type="email"], input[type="tel"], input[type="number"], input[type="search"], input[type="url"], [contenteditable=""], [contenteditable="true"]';

function initTyping() {
  document.addEventListener('focusin', (event) => {
    if (event.target instanceof Element && event.target.matches(TEXT_FIELD)) root.classList.add('is-typing');
  });
  document.addEventListener('focusout', (event) => {
    const next = event.relatedTarget;
    if (!(next instanceof Element && next.matches(TEXT_FIELD))) root.classList.remove('is-typing');
  });
}

// ---------------------------------------------------------------------------------------------
// Keyboard focus is never left partly under the fixed bottom bar or the sticky header (WCAG
// 2.4.11 / 2.4.12). Browsers scroll a focused element into view, but WebKit ignores
// scroll-padding for that and neither knows about the fixed bar, so a footer link could land
// half under it. After the browser's own scroll, nudge the page by the overlap. Only overlap is
// corrected: once the visitor scrolls on purpose (wheel, touch, keys) the pending checks stop.

function initFocusClearance(barEl, headerEl) {
  const GAP = 8;
  let token = 0;
  const shown = (el) => {
    if (!el) return false;
    const cs = getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  const cancel = () => { token++; };
  addEventListener('wheel', cancel, { passive: true });
  addEventListener('touchstart', cancel, { passive: true });
  const KEEP = new Set(['Tab', 'Shift', 'Alt', 'Control', 'Meta']);
  addEventListener('keydown', (event) => {
    if (!KEEP.has(event.key)) cancel();
  });

  document.addEventListener('focusin', (event) => {
    const el = event.target;
    if (!(el instanceof Element) || root.classList.contains('is-menu-open')) return;
    if ((barEl && barEl.contains(el)) || (headerEl && headerEl.contains(el))) return;
    const mine = ++token;
    // The browser's own focus scroll may be smooth and may start after this event, so check
    // again as it settles (scrollend is not in every Safari): see the scroll listener below.
    const check = () => {
      if (mine !== token || document.activeElement !== el) return;
      const top = headerEl && shown(headerEl) ? Math.max(0, headerEl.getBoundingClientRect().bottom) : 0;
      // Reserve the bar's place whenever it is part of the layout (below 768px), even while it
      // is tucked away (html.is-cta-visible): it slides back in as soon as the page's own CTA
      // scrolls off, and would then cover what was just focused. Its resting top is its box
      // minus the current slide (transform), measured rather than derived from innerHeight,
      // because Safari pins fixed bars to a visual viewport that toolbars can shift.
      const barCs = barEl && getComputedStyle(barEl);
      const barOn = barCs && barCs.display !== 'none' && !root.classList.contains('is-typing');
      let bottom = window.innerHeight;
      if (barOn) {
        let slide = 0;
        try { slide = new DOMMatrixReadOnly(barCs.transform === 'none' ? undefined : barCs.transform).m42; } catch { slide = 0; }
        bottom = Math.min(bottom, barEl.getBoundingClientRect().top - slide);
      }
      const room = bottom - top - 2 * GAP;
      // A stretched card link draws its ring around the whole card; if the card cannot fit,
      // keep the link itself clear instead.
      const card = el.matches('.card__link') && el.closest('.card');
      let r = (card || el).getBoundingClientRect();
      if (card && r.height > room) r = el.getBoundingClientRect();
      // Scrolled away entirely: not ours to fix. (Under the floating phone bar is ours: compare
      // with the viewport's foot, not the bar's top.)
      if (r.bottom <= top || r.top >= window.innerHeight) return;
      // A small, instant nudge: no second smooth scroll trailing the browser's own.
      const nudge = (dy) => window.scrollBy({ top: dy, behavior: 'instant' });
      if (r.height > room) {
        // taller than the clear area (a long tab panel): keep its leading edge below the header
        if (r.top < top + GAP) nudge(r.top - top - GAP);
      } else if (r.bottom > bottom - GAP) nudge(r.bottom - bottom + GAP);
      else if (r.top < top + GAP) nudge(r.top - top - GAP);
    };
    // Re-check after every scroll frame for a second (the browser's focus scroll, smooth or not,
    // ends with a scroll event) and once more at the end.
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; check(); });
    };
    addEventListener('scroll', onScroll, { passive: true });
    setTimeout(() => { removeEventListener('scroll', onScroll); check(); }, 1000);
    requestAnimationFrame(check);
  });
}

// ---------------------------------------------------------------------------------------------
// One CTA at a time: while a page's own primary action is on screen (marked
// data-bottom-bar-yield, e.g. the home hero's call button), the bottom bar stays out of the way,
// so a phone never shows two "Set up a call" buttons at once. It slides in once that button
// scrolls away or slips under the sticky header. The bar stays while it holds keyboard focus
// (CSS :focus-within). Until observation is active, the footer carries both links.

function initActionYield() {
  const marks = document.querySelectorAll('[data-bottom-bar-yield]');
  if (!marks.length || !('IntersectionObserver' in window)) return;
  // Service pages start with an outline masthead action, including without JS.
  // Promote it only while the page's own actions are out of view.
  const mastAction = header?.querySelector('[data-yield-primary]');
  const update = (visible) => {
    root.classList.toggle('is-cta-visible', visible);
    mastAction?.classList.toggle('btn--primary', !visible);
  };
  let io;
  function observe() {
    io?.disconnect();
    // Only the masthead and its bottom rule stay pinned after the folio scrolls away.
    const headerH = header ? header.offsetHeight - (header.querySelector('.folio')?.offsetHeight || 0) : 0;
    const seen = new Set([...marks].filter((mark) => {
      const r = mark.getBoundingClientRect();
      return r.bottom > headerH && r.top < innerHeight && r.width > 0;
    }));
    update(seen.size > 0);
    io = new IntersectionObserver((entries) => {
      for (const e of entries) (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
      update(seen.size > 0);
    }, { rootMargin: `-${headerH}px 0px 0px 0px` });
    marks.forEach((m) => io.observe(m));
  }
  observe();
  root.classList.add('has-action-bar');
  matchMedia(DESKTOP_NAV).addEventListener('change', observe);
}
