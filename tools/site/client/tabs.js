// Tabs behaviour (REDESIGN.md §5 tabs contract; markup from tabs() in src/components/ui.mjs).
//
// Without JS the rail is a navigation landmark (<nav aria-label>) and every link jumps to a
// headed <section>: no tab roles, so screen readers never announce tabs that do not behave as
// tabs. With scripting on but before this runs, CSS shows the [data-tab-default] panel and the
// links switch panels through :target. Once wired, this module owns the state:
//   - role=tablist/tab/tabpanel, aria-controls, aria-selected, a roving tabindex (0 / -1) and
//     data-tabs-ready on the root, all installed together;
//   - `hidden` on inactive panels; ←/→ move (wrapping), Home/End jump; a tab activates on
//     focus, click, Enter or Space; modified clicks keep their native behaviour;
//   - activation writes the panel's fragment as a native history entry (WebKit restores form
//     text across such an entry, not across a pushState one) and puts the page back where it
//     was; the panel named by location.hash, or the one remembered in history.state for a
//     fragment that names no panel, is selected on load and on Back/Forward;
//   - the next-tab button (.tabs__next) shows only while the single-row rail clips a label.
const KEYS = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };

function wire(root) {
  const list = root.querySelector(':scope > .tabs__rail > .tabs__list, :scope > .tabs__list');
  if (!list) return;
  const tabs = [...list.querySelectorAll(':scope > a.tab')];
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || panels.some((panel) => !panel || !root.contains(panel))) return;
  const initial = Math.max(0, panels.findIndex((panel) => panel.hasAttribute('data-tab-default')));
  const nextButton = root.querySelector(':scope > .tabs__rail > .tabs__next');

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].tabIndex = 0;
  });

  function select(index) {
    const active = document.activeElement;
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (panels.some((panel) => panel.hidden && panel.contains(active))) {
      panels[index].focus({ preventScroll: true });
    } else if (tabs.includes(active) && active !== tabs[index]) {
      tabs[index].focus({ preventScroll: true });
    }
    if (nextButton) {
      const next = tabs[(index + 1) % tabs.length];
      nextButton.setAttribute('aria-label', `Next tab: ${next.textContent.trim()}`);
    }

    // Reveal a clipped label within the phone rail without scrolling the document.
    if (list.scrollWidth > list.clientWidth) {
      const rail = list.getBoundingClientRect();
      const tab = tabs[index].getBoundingClientRect();
      if (tab.left < rail.left || tab.right > rail.right) {
        list.scrollLeft += tab.left - rail.left - 6;
      }
    }
  }

  function activate(index) {
    const hash = tabs[index].hash;
    if (location.hash !== hash) {
      // An entry such as #estimate does not identify a panel. Remember its
      // selection for Back, including independent tab sets on the styleguide.
      const previous = tabs.findIndex((tab) => tab.tabIndex === 0);
      const state = history.state;
      const saved = { ...state?.tabPanels, [root.id]: panels[previous].id };
      if (state?.tabPanels?.[root.id] !== saved[root.id]) {
        history.replaceState({ ...state, tabPanels: saved }, '');
      }
      // A native fragment entry lets WebKit restore form text after leaving the page, so write
      // the fragment with location.hash, not pushState. Unname the panel for that one statement:
      // a fragment with no target scrolls nowhere. (With the panel still named, Chrome keeps a
      // fragment anchor and scrolls to the panel once it is shown, even after a scrollTo back.)
      const target = panels[index];
      const id = target.id;
      const top = window.scrollY;
      const left = window.scrollX;
      target.removeAttribute('id');
      try {
        location.hash = hash;
      } finally {
        target.id = id;
      }
      history.replaceState({ ...state, tabPanels: { ...saved, [root.id]: id } }, '');
      if (window.scrollY !== top || window.scrollX !== left) window.scrollTo({ top, left, behavior: 'instant' });
    }
    select(index);
  }

  // The phone rail scrolls with its scrollbar hidden (it would lift the selected underline off
  // the rule), so a next-tab button shows whenever the single row clips a label. A rail that
  // wraps or lays out as the tablet index (overflow visible) shows every tab and needs none.
  if (nextButton) {
    const rail = list.parentElement;
    const sizeRail = () => {
      const first = tabs[0].getBoundingClientRect();
      const last = tabs[tabs.length - 1].getBoundingClientRect();
      const fits = getComputedStyle(list).overflowX === 'visible' || last.right - first.left <= rail.clientWidth + 1;
      if (nextButton.hidden !== fits) nextButton.hidden = fits;
    };
    // Write after the observer's delivery, once per frame, so the button's own layout change
    // can never re-enter the observer loop (WebKit reports that as an error).
    let queued = false;
    new ResizeObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        sizeRail();
      });
    }).observe(rail);
    document.fonts.ready.then(sizeRail);
    sizeRail();
    nextButton.addEventListener('click', () => {
      const next = (tabs.findIndex((tab) => tab.tabIndex === 0) + 1) % tabs.length;
      activate(next);
      tabs[next].focus({ preventScroll: true });
    });
  }

  function fromHash() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = panels.some((panel) => panel.id === id) ? id : history.state?.tabPanels?.[root.id];
    const index = panels.findIndex((panel) => panel.id === target);
    if (index >= 0) select(index);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(i);
      tab.focus({ preventScroll: true });
    });
    tab.addEventListener('focus', () => {
      if (tab.getAttribute('aria-selected') !== 'true') activate(i);
    });
    tab.addEventListener('keydown', (event) => {
      if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault();
        activate(i);
        return;
      }
      const key = KEYS[event.key];
      if (key === undefined) return;
      event.preventDefault();
      const n = tabs.length;
      const next = key === 'first' ? 0 : key === 'last' ? n - 1 : (i + key + n) % n;
      activate(next);
      tabs[next].focus({ preventScroll: true });
    });
  });

  select(initial);
  fromHash();
  root.setAttribute('data-tabs-ready', '');
  // Back and Forward between panel fragments fire hashchange. Switch panels one frame later:
  // on a traversal Chrome holds a fragment anchor for the next frame's layout and scrolls the
  // page to the panel if it is showing by then (the step's own scroll restoration, when it
  // moves, cancels that anchor; when it does not move, the page jumped). A hidden panel gives
  // the anchor nothing to scroll to. Activation above has already selected its panel, so the
  // late call changes nothing there.
  addEventListener('hashchange', () => {
    requestAnimationFrame(() => requestAnimationFrame(fromHash));
  });
}

document.querySelectorAll('[data-tabs]').forEach(wire);
