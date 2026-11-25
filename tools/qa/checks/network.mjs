// Console errors, uncaught page errors, failed requests, HTTP >= 400, third-party requests and
// (optionally) CSS/JS transfer sizes for the budget check.

import { gzipSync } from 'node:zlib';

const LOCAL = /^(data|blob|about|chrome-extension):/;
const originOf = (u) => {
  try {
    return new URL(u).origin;
  } catch {
    return '';
  }
};
// What Playwright's WebKit screenshotter's injected <style> produces in the console.
export const INJECTED_STYLE = /apply (a )?(stylesheet|inline style)|style-src/i;

export function attachNetwork(page, { origin, isProbe = false, wantBodies = false }) {
  // quietUntil: QA's own screenshot (WebKit injects a <style>) raises a CSP console error that
  // is not the site's fault; run.mjs sets this window around screenshots.
  const s = { console: [], cspConsole: [], pageErrors: [], failed: [], bad: [], thirdParty: [], assets: [], main: null, quietUntil: 0 };
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/Content Security Policy/i.test(text)) {
      if (Date.now() > s.quietUntil || !INJECTED_STYLE.test(text)) s.cspConsole.push(text.slice(0, 300));
      return;
    }
    if (/^Failed to load resource/i.test(text)) return; // reported by the http check with its URL
    const loc = msg.location() || {};
    s.console.push({ text: text.slice(0, 400), url: (loc.url || '').replace(origin, ''), line: loc.lineNumber });
  });
  page.on('pageerror', (err) => {
    s.pageErrors.push({
      message: String((err && err.message) || err).slice(0, 400),
      stack: String((err && err.stack) || '').split('\n').slice(1, 4).map((l) => l.trim().replace(origin, '')).join(' | '),
    });
  });
  page.on('request', (req) => {
    const u = req.url();
    if (originOf(u) !== origin && !LOCAL.test(u)) s.thirdParty.push({ url: u.slice(0, 200), type: req.resourceType() });
  });
  page.on('requestfailed', (req) => {
    const u = req.url();
    if (LOCAL.test(u)) return;
    const f = req.failure();
    s.failed.push({ url: u.replace(origin, ''), type: req.resourceType(), error: (f && f.errorText) || 'failed' });
  });
  page.on('response', (res) => {
    const req = res.request();
    const u = res.url();
    const isMain = req.isNavigationRequest() && res.frame() === page.mainFrame();
    if (isMain) s.main = { url: u.replace(origin, ''), status: res.status(), res };
    if (res.status() >= 400 && !(isMain && isProbe)) {
      s.bad.push({ url: u.replace(origin, ''), status: res.status(), type: req.resourceType(), main: isMain });
    }
    const type = req.resourceType();
    if (wantBodies && originOf(u) === origin && (type === 'stylesheet' || type === 'script') && res.status() < 300) s.assets.push({ url: u.replace(origin, ''), type, res });
  });
  return s;
}

// Turns what was collected into issues. `add(level, check, rule, target, message, detail)`.
export function networkIssues(s, add, { isProbe }) {
  for (const c of s.console) add('error', 'console', 'console-error', c.url ? `${c.url}:${c.line ?? ''}` : '', `Console error: ${c.text}`, c);
  for (const e of s.pageErrors) add('error', 'pageerror', 'uncaught', e.stack.split(' | ')[0] || '', `Uncaught: ${e.message}`, e);
  for (const f of s.failed) {
    if (/ERR_BLOCKED_BY_CSP|csp/i.test(f.error)) {
      add('error', 'csp', 'blocked-load', f.url, `Blocked by CSP: ${f.type} ${f.url}`, f);
      continue;
    }
    const aborted = /ERR_ABORTED|cancelled/i.test(f.error);
    add(aborted ? 'warn' : 'error', 'http', aborted ? 'request-aborted' : 'request-failed', f.url, `${f.type} request ${aborted ? 'aborted' : 'failed'} (${f.error}): ${f.url}`, f);
  }
  for (const b of s.bad) add('error', 'http', `http-${b.status}`, b.url, `${b.main ? 'Page' : b.type} returned HTTP ${b.status}: ${b.url}`, b);
  for (const t of s.thirdParty) add('error', 'http', 'third-party', t.url, `Third-party ${t.type} request (contract: no third-party scripts, fonts, CDNs or embeds): ${t.url}`, t);
  if (!s.main) add('error', 'http', 'no-document', '', 'No main document response was recorded');
  else if (isProbe && s.main.status !== 404) add('error', 'http', 'probe-not-404', s.main.url, `Unknown path returned HTTP ${s.main.status}, expected 404 with /404.html`);
  else if (!isProbe && s.main.status >= 300 && s.main.status < 400) add('warn', 'http', 'redirect', s.main.url, `Page answered with a redirect (${s.main.status})`);
}

// Gzip sizes of same-origin CSS and JS. Scenes (/assets/fx/) are budgeted separately.
export async function assetSizes(s) {
  const rows = [];
  for (const a of s.assets) {
    try {
      const body = await a.res.body();
      rows.push({ url: a.url, type: a.type, bytes: body.length, gzip: gzipSync(body, { level: 9 }).length, fx: a.url.startsWith('/assets/fx/') });
    } catch {
      /* body unavailable (redirect / evicted) */
    }
  }
  return rows;
}
