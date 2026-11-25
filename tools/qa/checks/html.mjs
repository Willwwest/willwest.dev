// Static checks on the raw HTML the server sent (REDESIGN.md section 4 page contract + CSP rules).
// Runs once per page. Returns the page's meta so run.mjs can check title/description uniqueness.

const SITE = 'https://willwest.dev';

function strip(html) {
  // Drop comments and the bodies of script/style/pre/code/textarea so code samples on the
  // styleguide don't trip the attribute checks.
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|pre|code|textarea)\b([^>]*)>[\s\S]*?<\/\1>/gi, '<$1$2></$1>');
}

const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? (m[2] ?? m[3] ?? m[4] ?? '') : null;
};

export function checkHtml(html, { path, isProbe, add }) {
  const meta = { path, title: '', description: '', canonical: '', noindex: false };
  const clean = strip(html);
  const tags = clean.match(/<[a-zA-Z][^>]*>/g) || [];
  const metaTags = tags.filter((t) => /^<meta\b/i.test(t));
  const linkTags = tags.filter((t) => /^<link\b/i.test(t));

  if (!/^\s*<!doctype html>/i.test(html)) add('error', 'html', 'doctype', 'html', 'Missing <!doctype html> as the first line');
  const htmlTag = tags.find((t) => /^<html\b/i.test(t)) || '';
  if (attr(htmlTag, 'lang') !== 'en') add('error', 'html', 'lang', 'html', `<html lang> should be "en" (got ${JSON.stringify(attr(htmlTag, 'lang'))})`);
  const charsets = metaTags.filter((t) => attr(t, 'charset') !== null).length;
  if (charsets !== 1) add('error', 'html', 'charset', 'head', `Expected exactly one <meta charset="utf-8">, found ${charsets}`);
  const viewport = metaTags.find((t) => attr(t, 'name') === 'viewport');
  if (!viewport) add('error', 'html', 'viewport', 'head', 'Missing <meta name="viewport">');
  else if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/i.test(attr(viewport, 'content') || '')) add('error', 'html', 'zoom-blocked', 'head', 'Viewport meta blocks pinch zoom (WCAG 1.4.4)');

  const title = /<title>([\s\S]*?)<\/title>/i.exec(html);
  meta.title = title ? title[1].replace(/\s+/g, ' ').trim() : '';
  if (!meta.title) add('error', 'html', 'title', 'head', 'Missing or empty <title>');
  const robots = metaTags.find((t) => attr(t, 'name') === 'robots');
  meta.noindex = !!(robots && /noindex/i.test(attr(robots, 'content') || ''));
  const desc = metaTags.find((t) => attr(t, 'name') === 'description');
  meta.description = desc ? (attr(desc, 'content') || '').trim() : '';
  if (!meta.description) add(meta.noindex ? 'warn' : 'error', 'html', 'description', 'head', 'Missing <meta name="description">');

  const canonical = linkTags.find((t) => (attr(t, 'rel') || '').toLowerCase() === 'canonical');
  meta.canonical = canonical ? attr(canonical, 'href') || '' : '';
  if (!meta.noindex && !isProbe) {
    if (!meta.canonical) add('error', 'html', 'canonical', 'head', `Missing <link rel="canonical" href="${SITE}${path}">`);
    else if (meta.canonical !== SITE + path) add('error', 'html', 'canonical', 'head', `Canonical is ${meta.canonical}, expected ${SITE}${path}`);
    const og = (p) => metaTags.find((t) => attr(t, 'property') === p);
    const missing = ['og:title', 'og:description', 'og:url', 'og:type'].filter((p) => !og(p));
    if (missing.length) add('warn', 'html', 'open-graph', 'head', `Missing Open Graph tags: ${missing.join(', ')}`);
  }

  // CSP (inserted by .github/scripts/page_policy.py).
  const cspTag = metaTags.find((t) => (attr(t, 'http-equiv') || '').toLowerCase() === 'content-security-policy');
  const csp = cspTag ? attr(cspTag, 'content') || '' : '';
  if (!csp) add('error', 'html', 'csp-missing', 'head', 'No Content-Security-Policy meta (run .github/scripts/page_policy.py)');
  else {
    if (/unsafe-inline|unsafe-eval|unsafe-hashes/.test(csp)) add('error', 'html', 'csp-weak', 'head', `CSP allows unsafe-* sources: ${csp}`);
    if (/(^|\s)(\*|https?:|data:)(\s|;|$)/.test(csp.replace(/img-src[^;]*/, ''))) add('error', 'html', 'csp-weak', 'head', `CSP has a wildcard/scheme source outside img-src: ${csp}`);
    if (/\.woff2?\b/.test(html) && !/font-src[^;]*'self'/.test(csp)) add('error', 'html', 'csp-font-src', 'head', "Page uses web fonts but CSP has no font-src 'self'");
  }

  // CSP consequences (contract): no style attributes, no inline handlers, no embeds.
  const styled = tags.filter((t) => /\sstyle\s*=/i.test(t));
  if (styled.length) add('error', 'html', 'style-attr', styled[0].slice(0, 60), `${styled.length} style="" attribute(s) in the HTML (blocked by CSP): ${styled.slice(0, 3).map((t) => t.slice(0, 50)).join(' | ')}`);
  const handlers = tags.filter((t) => /\son[a-z]+\s*=/i.test(t));
  if (handlers.length) add('error', 'html', 'inline-handler', handlers[0].slice(0, 60), `${handlers.length} inline event handler(s) (blocked by CSP): ${handlers.slice(0, 3).map((t) => t.slice(0, 50)).join(' | ')}`);
  const embeds = tags.filter((t) => /^<(iframe|embed|object|frame)\b/i.test(t));
  if (embeds.length) add('error', 'html', 'embed', embeds[0].slice(0, 60), `${embeds.length} iframe/embed/object element(s) (contract: none)`);

  // External resources referenced from markup.
  for (const t of tags) {
    const name = (/^<([a-z0-9]+)/i.exec(t) || [])[1]?.toLowerCase();
    let url = null;
    if (name === 'script' || name === 'img' || name === 'source' || name === 'video' || name === 'audio') url = attr(t, 'src') || attr(t, 'srcset');
    if (name === 'link' && /stylesheet|preload|modulepreload|icon|manifest|prefetch|preconnect|dns-prefetch/i.test(attr(t, 'rel') || '')) url = attr(t, 'href');
    if (url && /^(https?:)?\/\//i.test(url.trim()) && !/^(https?:)?\/\/(www\.)?willwest\.dev(\/|$)/i.test(url.trim())) {
      add('error', 'html', 'external-resource', url.slice(0, 80), `<${name}> loads a third-party resource: ${url.slice(0, 120)}`);
    }
  }

  // Inline blocks: page_policy.py parses every <script> and <style> and hash-pins each inline one
  // the browser would run or apply, whatever its attributes. The contract still prefers none.
  let inline = 0;
  for (const [, open] of html.matchAll(/<script\b([^>]*)>/gi)) {
    if (/\ssrc\s*=/i.test(' ' + open)) continue;
    const type = (attr('<x ' + open + '>', 'type') || '').toLowerCase();
    if (type === 'application/ld+json' || type === 'application/json') continue;
    inline++;
  }
  inline += (html.match(/<style\b[^>]*>/gi) || []).length;
  if (inline) add('info', 'html', 'inline-blocks', 'head', `${inline} inline <script>/<style> block(s) (contract prefers zero)`);
  return meta;
}

// Cross-page: titles and descriptions must be unique among indexable pages.
export function checkUnique(metas, add) {
  for (const field of ['title', 'description']) {
    const by = new Map();
    for (const m of metas) {
      if (m.noindex || m.isProbe || !m[field]) continue;
      if (!by.has(m[field])) by.set(m[field], []);
      by.get(m[field]).push(m.path);
    }
    for (const [value, paths] of by) {
      if (paths.length < 2) continue;
      for (const p of paths) add(p, 'error', 'html', `duplicate-${field}`, field, `Same ${field} as ${paths.filter((x) => x !== p).join(', ')}: "${value.slice(0, 80)}"`);
    }
  }
}
