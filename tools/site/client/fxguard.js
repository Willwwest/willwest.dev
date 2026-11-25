// Scene fallback of last resort. CSS reserves room for a three.js scene from first paint while
// scripting is on (styles/60-fx.css), and tools/fx/src/boot.js gives it back (html.no-fx,
// .is-static on the scope) whenever a scene will not run. The one case boot.js cannot cover is
// itself: if the boot file fails to load (offline, a blocked request, an engine without module
// support for it), nothing would ever release that room. Both bundles are deferred modules, so
// by the window load event boot.js has run (and set html.fx or html.no-fx) or it never will.

const root = document.documentElement;
const hosts = document.querySelectorAll('[data-fx]');

if (hosts.length) {
  const check = () => {
    if (root.classList.contains('fx') || root.classList.contains('no-fx')) return;
    root.classList.add('no-fx');
    for (const host of hosts) {
      const scope = host.closest('[data-fx-scope]');
      if (scope) scope.classList.add('is-static');
    }
  };
  if (document.readyState === 'complete') check();
  else addEventListener('load', check, { once: true });
}
