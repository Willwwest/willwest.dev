// No page loads a three.js scene any more (the clean design), but a figure from src/figs/ still
// carries an empty [data-fx] host when its page passes scene: true. Mark the page as scene-less
// at once (html.no-fx, .is-static on each figure), the state tools/fx/src/boot.js used to set
// when a scene could not run, so CSS and the QA fallback check read the static design. Pages
// that pass scene: false have no hosts, and this does nothing.

const hosts = document.querySelectorAll('[data-fx]');
if (hosts.length) {
  document.documentElement.classList.add('no-fx');
  for (const host of hosts) host.closest('[data-fx-scope]')?.classList.add('is-static');
}
