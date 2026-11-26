// Tabs behaviour (REDESIGN.md §5 tabs contract; markup from tabs() in src/components/ui.mjs).
//
// Server markup already works without this file: with scripting off every panel shows; with
// scripting on but before this runs, CSS shows the [data-tab-default] panel and the tab anchors
// switch panels through :target. Once wired, this module owns the state:
//   - data-tabs-ready on the root (turns the CSS fallbacks off);
//   - `hidden` on inactive panels, aria-selected on every tab, a roving tabindex (0 / -1);
//   - ←/→ move (wrapping), Home/End jump; a tab activates on focus, click, Enter or Space;
//   - the panel named by location.hash is selected on load and on hashchange.

const KEYS = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' };

function wire(root) {
  // tabs() wraps the list in .tabs__rail (it carries the baseline); older markup has no rail.
  const tabs = [...root.querySelectorAll(':scope > .tabs__rail > .tabs__list > [role="tab"], :scope > .tabs__list > [role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  if (!tabs.length || panels.some((p) => !p)) return null;

  const select = (index, { focus = false } = {}) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
    // keep the selected tab in view inside a scrolling rail, without moving the page
    const list = tabs[index].parentElement;
    const t = tabs[index];
    if (list.scrollWidth > list.clientWidth) {
      const left = t.offsetLeft - list.offsetLeft;
      if (left < list.scrollLeft || left + t.offsetWidth > list.scrollLeft + list.clientWidth) {
        list.scrollTo({ left: Math.max(0, left - 24), behavior: 'auto' });
      }
    }
  };

  const initial = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
  select(initial);
  root.setAttribute('data-tabs-ready', '');

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      select(i, { focus: true });
    });
    tab.addEventListener('keydown', (event) => {
      const key = KEYS[event.key];
      if (key === undefined) {
        if (event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault();
          select(i);
        }
        return;
      }
      event.preventDefault();
      const n = tabs.length;
      const next = key === 'first' ? 0 : key === 'last' ? n - 1 : (i + key + n) % n;
      select(next, { focus: true });
    });
  });

  return (id) => {
    const index = panels.findIndex((p) => p.id === id);
    if (index < 0) return false;
    const active = document.activeElement;
    select(index);
    // a link inside the old panel switched panels: do not strand focus in a hidden panel
    if (active && active !== document.body && panels.some((p) => p.hidden && p.contains(active))) {
      panels[index].focus({ preventScroll: true });
    }
    return true;
  };
}

const selectors = [...document.querySelectorAll('[data-tabs]')].map(wire).filter(Boolean);

function fromHash() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  if (id) for (const choose of selectors) if (choose(id)) break;
}

if (selectors.length) {
  fromHash();
  addEventListener('hashchange', fromHash);
}
