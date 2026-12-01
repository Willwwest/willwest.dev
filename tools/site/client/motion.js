// Calm, concrete motion for the clean design (ported from the approved v3/clean prototype):
// the hero eases in on load, sections and cards ease in once as they scroll into view, a few
// photos drift gently ([data-parallax]), the home work rail gets prev/next arrows, and screen
// captures in a browser frame ([data-tilt]) tilt toward the pointer.
//
// CSP: no inline styles in the HTML; this module only toggles classes and writes CSSOM properties
// (el.style.translate / el.style.transform). With prefers-reduced-motion: reduce nothing is
// hidden, nothing moves and the arrows scroll instantly. Elements already on screen are never
// hidden for a reveal, so a late script never blanks what the visitor is reading.

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- hero entrance ---------------------------------------------------------------------------
if (!still) {
  for (const el of document.querySelectorAll('.cover__title, .cover__offer, .cover .arch, .cover__face')) el.classList.add('load-up');
}

// --- reveal on scroll ------------------------------------------------------------------------
// Home groups first (the prototype's list), then the shared components every page reuses.
const GROUPS = [
  '.cover__proof', '.cover .scope', '.shead--credits', '.logo-strip__cols', '.home-side__head', '.home-side .price-table',
  '.record__photos', '.record__poster', '.record__text', '.ledger__row', '.record .ruler, .record__ledger .ruler', '.home-work__head',
  '.home-work .paper', '.home-saas__title', '.home-saas__text', '.home-saas .bricks', '.home-saas__keep', '.home-train__head',
  '.home-train__figure', '.photo-pair__item', '.home-partners .shead', '.nameplate', '.letter__card',
  '[data-reveal]',
];
if (!still && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const seen = new Set();
  for (const sel of GROUPS) {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (seen.has(el)) return;
      seen.add(el);
      if (el.getBoundingClientRect().top < innerHeight) return; // never hide what is already on screen
      el.classList.add('rv');
      if (i % 4) el.classList.add(`d${i % 4}`);
      io.observe(el);
    });
  }
}

// --- gentle parallax -------------------------------------------------------------------------
const drift = [...document.querySelectorAll('[data-parallax]')];
if (!still && drift.length) {
  let queued = false;
  const run = () => {
    queued = false;
    const vh = innerHeight;
    for (const el of drift) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const k = parseFloat(el.dataset.parallax) || 0;
      el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * k).toFixed(1)}px`;
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(run); } }, { passive: true });
  run();
}

// --- work carousel arrows (home) -------------------------------------------------------------
const rail = document.querySelector('.home-work .paper');
const bar = document.querySelector('.home-work__head .shead__bar');
if (rail && bar) {
  const svg = (d) => `<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ctl = document.createElement('div');
  ctl.className = 'carousel-ctl';
  rail.id = rail.id || 'work-rail';
  ctl.innerHTML = `<button type="button" aria-label="Previous work" aria-controls="${rail.id}">${svg('M15 9H3.5M8 4 3 9l5 5')}</button><button type="button" aria-label="Next work" aria-controls="${rail.id}">${svg('M3 9h11.5M10 4l5 5-5 5')}</button>`;
  (bar.querySelector('.shead__title') || bar.firstElementChild).after(ctl);
  const [prev, next] = ctl.querySelectorAll('button');
  const step = () => {
    const card = rail.querySelector('.story');
    return card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 24) : rail.clientWidth * 0.8;
  };
  const sync = () => {
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
  };
  prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }));
  rail.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  addEventListener('resize', sync);
  sync();
}

// --- tilting screen --------------------------------------------------------------------------
if (!still && matchMedia('(hover: hover)').matches) {
  for (const el of document.querySelectorAll('[data-tilt]')) {
    const host = el.closest('.story') || el;
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `rotateX(${(2 - y * 6).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg)`;
    });
    host.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
}
