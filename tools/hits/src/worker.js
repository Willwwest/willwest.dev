// Visit counter for the laptop-lid QR page (https://willwest.dev/1).
// A Cloudflare Worker on hits.willwest.dev with one D1 table. See ../README.md.
//
//   GET  /v.gif?p=lid       one visit: the 1x1 image on the page (works without JavaScript)
//   POST /e   "lid quote"   a tap on a button (navigator.sendBeacon from assets/lid/lid.js)
//   GET  /stats?k=KEY       dashboard, times in TZ (America/Phoenix)
//   GET  /stats.csv?k=KEY   every row, for a spreadsheet
//
// Nothing that identifies a person is stored: no IP address, no cookie, no user agent. Each row
// keeps the time, the event, Cloudflare's city-level location, a device family, and a visitor
// tag that is a salted hash of IP + browser + the UTC date. The tag changes every day, so it can
// tell one person reloading from two people on the same day, and nothing more.

const GIF = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='), (c) => c.charCodeAt(0));
const EVENTS = new Set(['view', 'quote', 'vcard', 'site']);
const PAGE = /^[a-z0-9-]{1,20}$/;
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|skype|curl|wget|python|go-http|headless|lighthouse|monitor/i;
const DAY = 86400000;
const NO_STORE = { 'cache-control': 'no-store, max-age=0', 'x-robots-tag': 'noindex' };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/v.gif' && request.method === 'GET') {
        ctx.waitUntil(record(request, env, url.searchParams.get('p') || 'lid', 'view', 'referer'));
        return new Response(GIF, { headers: { 'content-type': 'image/gif', ...NO_STORE } });
      }
      if (url.pathname === '/e' && request.method === 'POST') {
        const [page, event] = (await request.text()).trim().split(/\s+/);
        ctx.waitUntil(record(request, env, page, event, 'origin'));
        return new Response(null, { status: 204, headers: NO_STORE });
      }
      if (url.pathname === '/stats' || url.pathname === '/stats.csv') {
        if (!(await authorised(url.searchParams.get('k'), env.STATS_KEY))) return new Response('Not found', { status: 404 });
        return url.pathname === '/stats' ? dashboard(env, url) : csv(env);
      }
      if (url.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n');
    } catch (error) {
      console.error(error);
      return new Response('Error', { status: 500, headers: NO_STORE });
    }
    return new Response('Not found', { status: 404 });
  },
};

// ---- recording ------------------------------------------------------------------------------

async function record(request, env, page, event, check) {
  if (!PAGE.test(page || '') || !EVENTS.has(event)) return;
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOTS.test(ua)) return;
  // Only count requests that come from the landing page. Browsers send Origin on the beacon
  // and (with referrerpolicy="origin" on the image) Referer on the visit; some privacy tools
  // strip them, so a missing header still counts, a foreign one does not.
  const allowed = env.ALLOWED_ORIGIN || 'https://willwest.dev';
  const from = check === 'origin' ? request.headers.get('origin') : request.headers.get('referer');
  if (from && !from.startsWith(allowed)) return;

  const now = Date.now();
  const ip = request.headers.get('cf-connecting-ip') || '';
  const visitor = (await sha256(`${env.SALT || ''}|${new Date(now).toISOString().slice(0, 10)}|${ip}|${ua}`)).slice(0, 16);
  const cf = request.cf || {};
  const device = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android'
    : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Other';

  let first = false;
  if (env.NTFY_TOPIC && event === 'view') {
    const seen = await env.DB.prepare("SELECT 1 FROM hits WHERE visitor = ? AND event = 'view' LIMIT 1").bind(visitor).first();
    first = !seen;
  }
  await env.DB.prepare('INSERT INTO hits (ts, page, event, visitor, country, region, city, device) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(now, page, event, visitor, cf.country || null, cf.region || null, cf.city || null, device).run();

  if (env.NTFY_TOPIC && (first || event === 'quote')) {
    const where = [cf.city, cf.region].filter(Boolean).join(', ') || 'somewhere';
    const text = event === 'quote' ? `Someone tapped "Get a fixed quote" (${device}, ${where})`
      : `Someone just scanned your laptop (${device}, ${where})`;
    await fetch(`https://ntfy.sh/${env.NTFY_TOPIC}`, {
      method: 'POST', body: text, headers: { Title: event === 'quote' ? 'Quote tap' : 'Lid scan', Tags: event === 'quote' ? 'moneybag' : 'eyes' },
    }).catch(() => {});
  }
}

async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function authorised(given, key) {
  if (!key || !given) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(key)]);
  return crypto.subtle.timingSafeEqual(new TextEncoder().encode(a), new TextEncoder().encode(b));
}

// ---- reading --------------------------------------------------------------------------------

async function rows(env, since = 0) {
  const { results } = await env.DB.prepare(
    'SELECT ts, page, event, visitor, country, region, city, device FROM hits WHERE ts >= ? ORDER BY ts DESC LIMIT 50000',
  ).bind(since).all();
  return results;
}

function clock(tz) {
  const part = (options) => new Intl.DateTimeFormat('en-US', { timeZone: tz, ...options });
  const ymd = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const hour = part({ hour: 'numeric', hourCycle: 'h23' });
  const weekday = part({ weekday: 'short' });
  const stamp = part({ weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const label = part({ weekday: 'short', month: 'short', day: 'numeric' });
  return {
    day: (ts) => ymd.format(ts),
    hour: (ts) => Number(hour.format(ts)) % 24,
    weekday: (ts) => weekday.format(ts),
    stamp: (ts) => stamp.format(ts),
    label: (ts) => label.format(ts),
  };
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function dashboard(env, url) {
  const tz = env.TZ || 'America/Phoenix';
  const c = clock(tz);
  const page = url.searchParams.get('p');
  const all = (await rows(env)).filter((r) => !page || r.page === page);
  const views = all.filter((r) => r.event === 'view');
  const now = Date.now();
  const today = c.day(now);

  // A "person" is one visitor tag on one day (tags reset daily).
  const people = (list) => new Set(list.map((r) => `${c.day(r.ts)}|${r.visitor}`)).size;
  const inLast = (list, ms) => list.filter((r) => r.ts >= now - ms);
  const clicked = (event) => all.filter((r) => r.event === event);
  const viewers = people(views);
  const quoters = people(clicked('quote'));

  const tiles = [
    ['Scans today', people(views.filter((r) => c.day(r.ts) === today))],
    ['Last 7 days', people(inLast(views, 7 * DAY))],
    ['All time', viewers],
    ['Quote taps', quoters, viewers ? `${Math.round((100 * quoters) / viewers)}% of scans` : ''],
    ['Contact saves', people(clicked('vcard'))],
    ['Page loads', views.length, 'including reloads'],
  ];

  const byDay = new Map();
  for (let i = 29; i >= 0; i--) byDay.set(c.day(now - i * DAY), { label: c.label(now - i * DAY), list: [] });
  for (const r of views) byDay.get(c.day(r.ts))?.list.push(r);
  const dayRows = [...byDay.values()].reverse().map((d) => [d.label, people(d.list)]);

  const hours = Array.from({ length: 24 }, (_, h) => [h, views.filter((r) => c.hour(r.ts) === h)]);
  const hourRows = hours.map(([h, list]) => [`${(h % 12) || 12} ${h < 12 ? 'am' : 'pm'}`, people(list)]);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekRows = days.map((d) => [d, people(views.filter((r) => c.weekday(r.ts) === d))]);
  const count = (key) => [...views.reduce((m, r) => m.set(r[key] || 'Unknown', (m.get(r[key] || 'Unknown') || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1]).slice(0, 8);
  const places = [...views.reduce((m, r) => {
    const k = [r.city, r.region].filter(Boolean).join(', ') || r.country || 'Unknown';
    return m.set(k, (m.get(k) || 0) + 1);
  }, new Map())].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const bars = (list) => {
    const max = Math.max(1, ...list.map(([, n]) => n));
    return `<table class="bars">${list.map(([k, n]) => `<tr><th>${esc(k)}</th><td><i style="width:${(100 * n) / max}%"></i></td><td class="n">${n}</td></tr>`).join('')}</table>`;
  };
  const verb = { view: 'Scanned', quote: 'Tapped quote', vcard: 'Saved contact', site: 'Opened site' };
  const recent = all.slice(0, 60).map((r) => `<tr><td>${esc(c.stamp(r.ts))}</td><td>${esc(verb[r.event] || r.event)}</td>` +
    `<td>${esc([r.city, r.region].filter(Boolean).join(', ') || r.country || '')}</td><td>${esc(r.device)}</td></tr>`).join('');

  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Lid scans</title><style>
:root{--ink:#111;--yel:#FFD100;--red:#E8381E;--line:#ddd}
*{box-sizing:border-box}body{margin:0;font:15px/1.4 -apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;color:var(--ink);background:#fff}
header{background:var(--yel);padding:18px 20px}h1{margin:0;font-size:24px;letter-spacing:-.02em}header p{margin:4px 0 0;font-size:13px}
main{max-width:860px;margin:0 auto;padding:8px 20px 40px}h2{font-size:13px;text-transform:none;letter-spacing:.02em;margin:28px 0 8px;color:var(--red)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:16px}
.tile{border:2px solid var(--ink);padding:10px 12px}.tile b{display:block;font-size:34px;line-height:1;letter-spacing:-.03em}.tile span{font-size:13px;font-weight:600}.tile small{display:block;color:#555;font-size:12px}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 28px}
table{width:100%;border-collapse:collapse}td,th{padding:4px 6px 4px 0;text-align:left;font-weight:500;vertical-align:top}
.bars th{width:96px;white-space:nowrap;font-size:13px;color:#444}.bars i{display:block;height:12px;background:var(--ink);min-width:1px}.bars .n{width:36px;text-align:right;font-variant-numeric:tabular-nums}
.log td{border-bottom:1px solid var(--line);font-size:13px}.log td:first-child{white-space:nowrap}
a{color:inherit}footer{margin-top:28px;font-size:12px;color:#555}
</style></head><body><header><h1>Laptop lid scans</h1><p>willwest.dev/1 &middot; times in ${esc(tz)} &middot; a person is counted once a day</p></header><main>
<div class="tiles">${tiles.map(([k, n, s]) => `<div class="tile"><b>${n}</b><span>${esc(k)}</span>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}</div>
<div class="cols"><section><h2>Last 30 days</h2>${bars(dayRows)}</section>
<section><h2>Time of day</h2>${bars(hourRows)}<h2>Day of week</h2>${bars(weekRows)}<h2>Where</h2>${bars(places)}<h2>Device</h2>${bars(count('device'))}</section></div>
<h2>Latest</h2><table class="log">${recent || '<tr><td>No scans yet.</td></tr>'}</table>
<footer><a href="/stats.csv?k=${encodeURIComponent(url.searchParams.get('k'))}">Download every row (CSV)</a></footer>
</main></body></html>`;
  return new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'referrer-policy': 'no-referrer', ...NO_STORE } });
}

async function csv(env) {
  const tz = env.TZ || 'America/Phoenix';
  const c = clock(tz);
  const cell = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));
  const lines = [['utc', `local (${tz})`, 'page', 'event', 'visitor_today', 'city', 'region', 'country', 'device'].join(',')];
  for (const r of await rows(env)) {
    lines.push([new Date(r.ts).toISOString(), c.stamp(r.ts), r.page, r.event, r.visitor, r.city, r.region, r.country, r.device].map(cell).join(','));
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="lid-scans.csv"', ...NO_STORE },
  });
}
