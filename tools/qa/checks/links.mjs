// Internal link check: every same-site <a href> found on the audited pages must answer 200
// (after GitHub-Pages-style directory redirects) and every #fragment must exist on its target.
// Links to https://willwest.dev/... are checked against the local server too.

const SITE = /^https?:\/\/(www\.)?willwest\.dev$/i;
const safeDecode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function checkLinks(linksByPage, { origin, add }) {
  const targets = new Map(); // path -> Set(source pages)
  const fragments = new Map(); // path -> Map(fragment -> Set(source pages))
  const external = new Map();
  for (const [page, hrefs] of linksByPage) {
    for (const href of hrefs) {
      let u;
      try {
        u = new URL(href);
      } catch {
        continue;
      }
      if (!/^https?:$/.test(u.protocol)) continue;
      const local = u.origin === origin || SITE.test(u.origin);
      if (!local) {
        if (!external.has(u.origin)) external.set(u.origin, new Set());
        external.get(u.origin).add(page);
        continue;
      }
      const path = u.pathname;
      if (!targets.has(path)) targets.set(path, new Set());
      targets.get(path).add(page);
      const frag = safeDecode(u.hash.slice(1));
      if (frag && frag !== 'top' && path !== page) {
        if (!fragments.has(path)) fragments.set(path, new Map());
        const m = fragments.get(path);
        if (!m.has(frag)) m.set(frag, new Set());
        m.get(frag).add(page);
      }
    }
  }
  let checked = 0;
  const bodies = new Map();
  for (const [path, sources] of targets) {
    checked++;
    let res;
    try {
      res = await fetch(origin + path, { redirect: 'follow' });
    } catch (err) {
      for (const p of sources) add(p, 'error', 'links', 'fetch-failed', path, `Link to ${path} could not be fetched (${err.message})`);
      continue;
    }
    const type = res.headers.get('content-type') || '';
    if (res.status >= 400) {
      for (const p of sources) add(p, 'error', 'links', `link-${res.status}`, path, `Broken internal link: ${path} returns HTTP ${res.status}`);
      await res.arrayBuffer();
      continue;
    }
    if (type.startsWith('text/html') && fragments.has(path)) bodies.set(path, await res.text());
    else await res.arrayBuffer();
  }
  for (const [path, frags] of fragments) {
    const html = bodies.get(path);
    if (!html) continue;
    for (const [frag, sources] of frags) {
      const esc = frag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (!new RegExp(`\\s(id|name)\\s*=\\s*["']?${esc}["'\\s>]`).test(html)) {
        for (const p of sources) add(p, 'error', 'links', 'missing-fragment', `${path}#${frag}`, `Link to ${path}#${frag}: no element with id "${frag}" on that page`);
      }
    }
  }
  return {
    checked,
    external: Array.from(external, ([o, pages]) => ({ origin: o, pages: Array.from(pages) })),
  };
}
