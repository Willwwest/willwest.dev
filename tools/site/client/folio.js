// The Phoenix time (ART-DIRECTION.md 8.9, COPY-V2 C0 / C10): "Phoenix, Arizona · 9:41 am MST".
//
// Contract: every [data-phoenix-time] element gets the visitor's current time in the zone named
// by its data-tz (default America/Phoenix), as "9:41 am". Its closest [data-phoenix-clock]
// wrapper (or the element itself) carries `hidden` in the markup and is shown once the time is
// written, so without JavaScript the sentence around it reads without a time
// ("Phoenix, Arizona · MST"). Markup: src/components/shell.mjs phoenixClock(); the closing letter
// ("It's 9:41 am here.") and /book/ use the same two attributes.
//
// The time is written on load, when the tab becomes visible again and when the page comes back
// from the back/forward cache. Never on a timer: nothing on the page ticks (WCAG 2.2.2, rule 8).

const nodes = document.querySelectorAll('[data-phoenix-time]');

// "9:41 am": built from parts, so the separator is a plain space (newer ICU puts a narrow
// no-break space before AM/PM, which the font subsets do not have) and the period is lower case.
function format(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit' }).formatToParts(new Date());
  const part = (type) => (parts.find((p) => p.type === type) || {}).value || '';
  const hour = part('hour');
  const minute = part('minute');
  if (!hour || !minute) return '';
  const period = part('dayPeriod').toLowerCase();
  return period ? `${hour}:${minute} ${period}` : `${hour}:${minute}`;
}

function render() {
  const cache = new Map();
  for (const node of nodes) {
    const zone = node.getAttribute('data-tz') || 'America/Phoenix';
    let text = cache.get(zone);
    if (text === undefined) {
      try {
        text = format(zone);
      } catch {
        text = ''; // an engine without this zone: leave the sentence without a time
      }
      cache.set(zone, text);
    }
    if (!text) continue;
    if (node.textContent !== text) node.textContent = text;
    const wrap = node.closest('[data-phoenix-clock]') || node;
    if (wrap.hidden) wrap.hidden = false;
  }
}

if (nodes.length && typeof Intl === 'object' && Intl.DateTimeFormat) {
  render();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  addEventListener('pageshow', (event) => {
    if (event.persisted) render();
  });
}
