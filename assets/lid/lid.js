// Reports taps on the landing page's buttons to the visit counter (tools/hits). The visit itself is
// counted by the 1x1 image in /1, so this file is only for clicks. No cookies, no identifiers.
(() => {
  const ENDPOINT = 'https://hits.willwest.dev/e';
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-ev]');
    if (!link || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon(ENDPOINT, `lid ${link.dataset.ev}`);
    } catch (_) {
      // Counting must never get in the way of the link.
    }
  });
})();
