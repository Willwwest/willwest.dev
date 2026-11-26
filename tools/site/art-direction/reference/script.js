// Field Notes prototype: mobile menu, reading meter, index-to-graph highlight.
// CSP-safe: external file, no inline handlers, styles only through CSSOM.
(() => {
  const root = document.documentElement;

  // Mobile menu
  const btn = document.querySelector('.mast__menu');
  const menu = document.getElementById('menu');
  if (btn && menu) {
    const label = btn.querySelector('.mast__menu-label');
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      root.classList.toggle('is-menu-open', open);
      if (label) label.textContent = open ? 'Close' : 'Menu';
      if (open) { const first = menu.querySelector('a'); if (first) first.focus(); }
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
  }

  // Reading meter (replaces the Ops Health meter): a vermilion hairline under the masthead.
  const bar = document.querySelector('.mast__meter-bar');
  if (bar) {
    let ticking = false;
    const draw = () => {
      const max = root.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4) + ')';
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }, { passive: true });
    draw();
  }

  // Index rows and graph labels light the matching node.
  const plate = document.querySelector('[data-plate]');
  if (plate) {
    const labels = plate.querySelectorAll('.node');
    const hot = (slug) => {
      if (slug) plate.dataset.hot = slug; else delete plate.dataset.hot;
      labels.forEach((l) => l.classList.toggle('is-hot', l.dataset.node === slug));
    };
    document.querySelectorAll('[data-node]').forEach((el) => {
      el.addEventListener('mouseenter', () => hot(el.dataset.node));
      el.addEventListener('mouseleave', () => hot(null));
      el.addEventListener('focus', () => hot(el.dataset.node));
      el.addEventListener('blur', () => hot(null));
    });
  }
})();
