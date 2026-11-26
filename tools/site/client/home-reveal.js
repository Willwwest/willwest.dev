// Home: fade-up reveal for [data-reveal] blocks (styles/50-home.css). Runs only when motion is
// allowed and IntersectionObserver exists; otherwise it does nothing and everything stays visible.
// Blocks already on screen are marked before html.reveal-ready is set, so nothing above the fold
// ever blinks. Opacity and transform only, so the reveal never shifts layout (CLS 0).
const targets = document.querySelectorAll('[data-reveal]');
const motionOk = window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (targets.length && motionOk && 'IntersectionObserver' in window) {
  const root = document.documentElement;
  const show = (el) => el.classList.add('is-revealed');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          show(entry.target);
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  const fold = window.innerHeight * 0.92;
  for (const el of targets) {
    if (el.getBoundingClientRect().top < fold) show(el);
    else io.observe(el);
  }
  root.classList.add('reveal-ready');

  const showAll = () => {
    io.disconnect();
    targets.forEach(show);
  };
  // Printing, and a later switch to reduced motion, show everything at once.
  window.addEventListener('beforeprint', showAll);
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq.addEventListener) mq.addEventListener('change', (e) => e.matches && showAll());
  // Keyboard focus inside a block that is faded or still fading in shows it at once:
  // .is-instant turns its transitions off, which also cancels a fade in progress.
  document.addEventListener('focusin', (e) => {
    const el = e.target instanceof Element ? e.target.closest('[data-reveal]') : null;
    if (el) el.classList.add('is-revealed', 'is-instant');
  });
}
