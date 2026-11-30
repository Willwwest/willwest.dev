#!/usr/bin/env node
// willwest.dev QA runner. See README.md.
//
//   node tools/qa/run.mjs [--pages /,/pricing/] [--viewports all|phones|tablets|desktop|<id>,...]
//                         [--quick] [--motion reduce] [--browsers chrome,webkit] [--workers 4]
//                         [--skip axe,sweep,links,budget,shots,menu,tab,tap,fallback] [--base-url https://...]
//
// Exit code: 0 = no error-level issues, 1 = errors found, 2 = the runner itself failed.

import os from 'node:os';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { serve, REPO_ROOT } from './serve.mjs';
import { resolveViewports, maxCanvasRatio } from './checks/viewports.mjs';
import { launchChrome, launchWebKit } from './checks/browsers.mjs';
import { installQa, passiveMetrics, scrollPass, auditLayout, auditTapTargets, auditFixed } from './checks/inpage.mjs';
import { attachNetwork, networkIssues, assetSizes } from './checks/network.mjs';
import { runAxe, axeIssues } from './checks/axe.mjs';
import { checkMenu, checkTabOrder, checkScrolledTab } from './checks/interaction.mjs';
import { checkHtml, checkUnique } from './checks/html.mjs';
import { checkLinks } from './checks/links.mjs';
import { sweepPage } from './checks/sweep.mjs';
import { checkFallback, SCENARIOS, WEBKIT_SCENARIOS } from './checks/fallback.mjs';
import { writeReport } from './checks/report.mjs';

const QA_DIR = path.dirname(fileURLToPath(import.meta.url));
let OUT = path.join(QA_DIR, 'out');
let SHOTS = path.join(OUT, 'shots');
const PROBE = '/404-probe-path';
const STYLEGUIDE = '/styleguide/';
const PAGE_AUDIT_MS = 150000;
const TEARDOWN_GRACE_MS = 2000;
const SKIPPABLE = ['axe', 'sweep', 'links', 'budget', 'shots', 'menu', 'tab', 'tap', 'fallback', 'webkit'];

const HELP = `Usage: node tools/qa/run.mjs [options]

  --pages <list>       Comma-separated paths. Default: every published page (each index.html outside
                       dot-folders, node_modules and tools/, including noindex pages and build
                       stubs), plus ${PROBE}
  --viewports <list>   all (default) | phones | tablets | desktop | touch | ids like 390x844 (comma-separated)
  --quick              0.5s settle instead of 2s, viewport-only screenshots, Chrome only,
                       no width sweep / link / budget checks
  --motion reduce      Emulate prefers-reduced-motion: reduce
  --browsers <list>    chrome,webkit (default; chrome only with --quick) | chrome | webkit.
                       WebKit (iPhone/iPad Safari engine) runs the phone and tablet viewports only
                       and is skipped with a note when no compatible build is installed.
  --webkit             Same as --browsers chrome,webkit (also in --quick mode)
  --gl <mode>          auto (default: the Mac's GPU, SwiftShader on CI / no GPU) | gpu | swiftshader
  --swiftshader        Same as --gl swiftshader (software WebGL, the portable CI setup)
  --workers <n>        Pages audited in parallel per browser (default ${defaultWorkers()})
  --skip <list>        Skip parts: ${SKIPPABLE.join(', ')}
  --base-url <url>     Audit an already running site instead of starting the local server
  --out <dir>          Output folder (default tools/qa/out)
  --root <dir>         Serve this folder instead of the repo root (used by selftest.mjs)
  --headed             Show the browser windows
`;

function defaultWorkers() {
  const cpus = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
  return Math.max(2, Math.min(6, Math.floor(cpus / 2)));
}

function parseArgs(argv) {
  const o = { pages: null, viewports: 'all', quick: false, motion: 'no-preference', browsers: null, workers: defaultWorkers(), baseUrl: null, skip: new Set(), headed: false, gl: 'auto', out: null, root: null };
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    let inline = null;
    if (a.startsWith('--') && a.includes('=')) [a, inline] = [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)];
    const val = () => {
      const v = inline ?? argv[++i];
      if (v === undefined || (inline === null && v.startsWith('--'))) throw new Error(`${a} needs a value`);
      return v;
    };
    switch (a) {
      case '--pages': o.pages = val().split(',').map((s) => s.trim()).filter(Boolean); break;
      case '--viewports': o.viewports = val(); break;
      case '--quick': o.quick = true; break;
      case '--motion': o.motion = val() === 'reduce' ? 'reduce' : 'no-preference'; break;
      case '--browsers': o.browsers = val().split(',').map((s) => s.trim()).filter(Boolean); break;
      case '--webkit': o.browsers = ['chrome', 'webkit']; break;
      case '--workers': o.workers = Math.max(1, Number(val()) || 1); break;
      case '--skip': for (const s of val().split(',')) o.skip.add(s.trim()); break;
      case '--base-url': o.baseUrl = val().replace(/\/+$/, ''); break;
      case '--headed': o.headed = true; break;
      case '--out': o.out = path.resolve(val()); break;
      case '--root': o.root = path.resolve(val()); break;
      case '--gl': o.gl = val(); break;
      case '--gpu': o.gl = 'gpu'; break;
      case '--swiftshader': o.gl = 'swiftshader'; break;
      case '-h':
      case '--help': o.help = true; break;
      default: throw new Error(`Unknown option ${a}\n\n${HELP}`);
    }
  }
  if (!['auto', 'gpu', 'swiftshader'].includes(o.gl)) throw new Error(`--gl must be auto, gpu or swiftshader`);
  o.browsers ??= o.quick ? ['chrome'] : ['chrome', 'webkit'];
  for (const b of o.browsers) if (!['chrome', 'webkit'].includes(b)) throw new Error(`Unknown browser ${b} (chrome, webkit)`);
  for (const s of o.skip) if (!SKIPPABLE.includes(s)) throw new Error(`Unknown --skip part ${s} (${SKIPPABLE.join(', ')})`);
  if (o.skip.has('webkit')) o.browsers = o.browsers.filter((b) => b !== 'webkit');
  if (o.quick) for (const s of ['sweep', 'links', 'budget', 'fallback']) o.skip.add(s);
  return o;
}

function normalisePath(p) {
  let s = p.trim();
  try {
    if (/^https?:\/\//.test(s)) s = new URL(s).pathname;
  } catch {}
  if (!s.startsWith('/')) s = '/' + s;
  const last = s.split('/').pop();
  if (s !== PROBE && last && !last.includes('.')) s += '/';
  return s;
}

function slugFor(p) {
  if (p === '/') return 'home';
  return p.replace(/^\/+|\/+$/g, '').replace(/\.html$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'home';
}

// Every published page: each index.html outside dot-directories, node_modules and the top-level
// tools/ folder, the same walk as site_pages() in .github/scripts/page_policy.py and
// existingPages() in tools/site/build.mjs. Not the sitemap: noindex pages (/styleguide/) and the
// build stubs are left out of it on purpose, yet they are what the header, menu, bottom bar and
// footer link to. /404.html is covered by the 404 probe. Home first, then alphabetical.
async function publishedPaths(root, dir = root, prefix = '/') {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = entry.name;
    if (entry.isDirectory()) {
      if (name.startsWith('.') || name === 'node_modules' || (prefix === '/' && name === 'tools')) continue;
      found.push(...(await publishedPaths(root, path.join(dir, name), `${prefix}${name}/`)));
    } else if (entry.isFile() && name === 'index.html') found.push(prefix);
  }
  return prefix === '/' ? found.sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b))) : found;
}

function fileForPath(root, p) {
  if (p.endsWith('/')) return path.join(root, p, 'index.html');
  return path.join(root, p);
}

async function pool(items, n, fn) {
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) await fn(items[next++]);
    }),
  );
}

function withTimeout(promise, ms, label) {
  let t;
  return Promise.race([promise, new Promise((_, fail) => (t = setTimeout(() => fail(new Error(`${label} timed out after ${ms / 1000}s`)), ms)))]).finally(() => clearTimeout(t));
}

// Playwright's WebKit screenshotter injects a <style> element, which the page's strict CSP
// blocks and reports. Only that violation (an inline <style> with no source file) raised while
// QA is taking a screenshot is dropped; anything else the page does meanwhile is kept.
// Chrome cannot capture a surface taller than 16384px: a longer full-page shot silently repeats
// the top of the page. Tall pages are saved in parts: <slug>.jpg, then <slug>--part2.jpg, ...
const SHOT_PART = 12000;
async function screenshot(page, file, fullPage, net) {
  const before = await page.evaluate(() => window.__wwqa.csp.length);
  net.quietUntil = Infinity;
  try {
    const opts = { type: 'jpeg', quality: 70, fullPage, scale: 'css', caret: 'initial' };
    const size = fullPage ? await page.evaluate(() => ({ w: Math.max(document.documentElement.clientWidth, document.documentElement.scrollWidth), h: document.documentElement.scrollHeight })) : null;
    if (!size || size.h <= SHOT_PART) {
      await page.screenshot({ path: file, ...opts });
    } else {
      for (let y = 0, n = 1; y < size.h; y += SHOT_PART, n++) {
        // Re-measure before each later part: a page can legitimately get shorter while the first
        // part is captured (a scene that loses its GPU context under load hands back its reserved
        // height), and a part clipped below the new end fails with "Clipped area is either empty
        // or outside the resulting image". scrollHeight also rounds up, so a sub-2px rest is noise.
        if (n > 1) size.h = await page.evaluate(() => document.documentElement.scrollHeight);
        if (n > 1 && size.h - y < 2) break;
        const part = n === 1 ? file : file.replace(/\.jpg$/, `--part${n}.jpg`);
        await page.screenshot({ path: part, ...opts, clip: { x: 0, y, width: size.w, height: Math.min(SHOT_PART, size.h - y) } });
      }
    }
  } finally {
    await page.waitForTimeout(50);
    await page
      .evaluate((n) => {
        const list = window.__wwqa.csp;
        const kept = list.slice(n).filter((v) => !(v.directive === 'style-src-elem' && v.blocked === 'inline' && !v.source));
        list.splice(n, list.length - n, ...kept);
      }, before)
      .catch(() => {});
    net.quietUntil = Date.now() + 250;
  }
}

async function main() {
  const started = Date.now();
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(HELP);
    return 0;
  }
  const viewports = resolveViewports(opts.viewports);
  if (opts.out) {
    OUT = opts.out;
    SHOTS = path.join(OUT, 'shots');
  }
  const ROOT = opts.root || REPO_ROOT;
  const issues = [];
  const results = [];
  const metas = [];
  const budgets = [];
  const linksByPage = new Map();
  const addFor = (base) => (level, check, rule, target, message, detail) =>
    issues.push({ level, check, rule, target: String(target ?? ''), page: base.page, viewport: base.viewport || '', browser: base.browser || '', message, ...(detail !== undefined ? { detail } : {}) });

  // Pages.
  const explicit = !!opts.pages;
  const published = explicit ? [] : await publishedPaths(ROOT);
  if (!explicit && !published.length) addFor({ page: '/' })('error', 'runner', 'no-pages', ROOT, `No index.html pages found under ${ROOT}; only the 404 probe was audited`);
  let pages = explicit ? opts.pages.map(normalisePath) : [...published, PROBE, STYLEGUIDE];
  pages = Array.from(new Set(pages));
  if (!opts.baseUrl) {
    pages = pages.filter((p) => {
      if (p === PROBE || existsSync(fileForPath(ROOT, p))) return true;
      const add = addFor({ page: p });
      if (p === STYLEGUIDE && !explicit) add('warn', 'runner', 'not-built', p, `${p} is not built yet; skipped`);
      else add('error', 'runner', 'not-built', p, `${p} has no file at ${path.relative(ROOT, fileForPath(ROOT, p))}; skipped`);
      return false;
    });
  }

  await rm(SHOTS, { recursive: true, force: true });
  await mkdir(SHOTS, { recursive: true });
  await rm(path.join(OUT, 'report.json'), { force: true });
  await rm(path.join(OUT, 'summary.md'), { force: true });

  // Server + browsers.
  const server = opts.baseUrl ? { url: opts.baseUrl, close: async () => {} } : await serve({ root: ROOT });
  const origin = server.url;
  const browsers = [];
  const chrome = opts.browsers.includes('chrome') ? await launchChrome({ headed: opts.headed, gl: opts.gl }) : null;
  if (chrome) browsers.push(chrome);
  let webkit = null;
  if (opts.browsers.includes('webkit')) {
    webkit = await launchWebKit({ headed: opts.headed });
    browsers.push(webkit);
    if (!webkit.browser) console.error(`WebKit skipped: ${webkit.skipped}`);
  }

  // Tasks.
  const settle = opts.quick ? 500 : 2000;
  const chromeTasks = [];
  const webkitTasks = [];
  const budgetVp = viewports.find((v) => v.id === '1440x900') || viewports[viewports.length - 1];
  for (const p of pages) {
    viewports.forEach((vp, i) => {
      if (chrome) chromeTasks.push({ kind: 'page', b: chrome, page: p, vp, primary: i === 0, budget: vp === budgetVp && !opts.skip.has('budget') });
      if (webkit && webkit.browser && vp.hasTouch) webkitTasks.push({ kind: 'page', b: webkit, page: p, vp, primary: !chrome && i === 0, budget: false });
    });
    if (chrome && !opts.skip.has('sweep')) chromeTasks.push({ kind: 'sweep', b: chrome, page: p });
  }
  // Scene fallbacks: pages with a [data-fx] host, at the touch viewports (where the reserved
  // space is not hidden inside the desktop hero panel), or at every chosen one if none is touch.
  if (!opts.skip.has('fallback')) {
    const touch = viewports.filter((v) => v.hasTouch);
    const fbViewports = touch.length ? touch : viewports;
    for (const p of pages) {
      const markup = await fetch(origin + p).then((r) => r.text()).catch(() => '');
      if (!/\sdata-fx=/.test(markup)) continue;
      for (const vp of fbViewports) {
        if (chrome) for (const scenario of SCENARIOS) chromeTasks.push({ kind: 'fallback', b: chrome, page: p, vp, scenario });
        if (webkit && webkit.browser && vp.hasTouch) for (const scenario of WEBKIT_SCENARIOS) webkitTasks.push({ kind: 'fallback', b: webkit, page: p, vp, scenario });
      }
    }
  }
  const total = chromeTasks.length + webkitTasks.length;
  if (!total) {
    for (const b of browsers) await b.browser?.close().catch(() => {});
    await server.close();
    throw new Error(`Nothing to audit: ${pages.length} page(s) × ${viewports.length} viewport(s) with browsers ${opts.browsers.join(',')} (WebKit runs touch viewports only)`);
  }
  let done = 0;
  const log = (msg) => process.stderr.write(`[${String(++done).padStart(String(total).length)}/${total}] ${msg}\n`);

  async function runTask(task) {
    const t0 = Date.now();
    const base = { page: task.page, viewport: task.kind === 'sweep' ? 'sweep' : task.vp.id, browser: task.b.name };
    const label = task.kind === 'fallback' ? `${base.viewport} ${task.scenario}` : base.viewport;
    const tally = { error: 0, warn: 0, info: 0 };
    const record = addFor(base);
    const add = (level, ...rest) => {
      if (task.stopped) return;
      tally[level]++;
      record(level, ...rest);
    };
    try {
      if (task.kind === 'sweep') {
        const s = await withTimeout(sweepPage(task.b.browser, origin + task.page, { reducedMotion: opts.motion }), 120000, 'width sweep');
        for (const r of s.ranges) {
          const c = r.culprits[0];
          add('error', 'sweep', 'scrolls-x', c ? c.sel : `${r.from}-${r.to}`, `Horizontal scroll at widths ${r.from === r.to ? r.from : `${r.from}-${r.to}`}px (up to ${r.maxBy}px)${c ? `: ${c.sel}${c.text ? ` "${c.text}"` : ''} sticks out ${c.by}px` : ''}`, r);
        }
        results.push({ kind: 'sweep', page: task.page, browser: 'chrome', widths: s.widths, ranges: s.ranges.map(({ from, to, maxBy }) => ({ from, to, maxBy })) });
      } else if (task.kind === 'fallback') {
        const f = await withTimeout(checkFallback(task.b.browser, { url: origin + task.page, vp: task.vp, scenario: task.scenario, motion: opts.motion, add }), 60000, 'fallback check');
        results.push({ kind: 'fallback', page: task.page, viewport: task.vp.id, browser: task.b.name, scenario: task.scenario, skipped: f.skipped, state: f.state });
      } else {
        task.teardownDeadline = Date.now() + PAGE_AUDIT_MS + TEARDOWN_GRACE_MS;
        const r = await withTimeout(auditPage(task, add), PAGE_AUDIT_MS, 'page audit');
        results.push(r);
      }
    } catch (err) {
      add('error', 'runner', 'crash', task.kind, `${task.kind} audit failed: ${String(err.message || err).split('\n')[0]}`);
      task.flushNetwork?.();
      task.stopped = true;
      await task.closeContext?.();
    }
    log(`${task.b.name.padEnd(6)} ${label.padEnd(9)} ${task.page.padEnd(30)} ${String(tally.error).padStart(3)} errors ${String(tally.warn).padStart(3)} warn  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }

  async function auditPage(task, add) {
    const { b, vp, page: pagePath } = task;
    const isProbe = pagePath === PROBE;
    const slug = slugFor(pagePath);
    const shotDir = path.join(SHOTS, b.name === 'chrome' ? vp.id : `${b.name}-${vp.id}`);
    await mkdir(shotDir, { recursive: true });
    const result = { kind: 'page', page: pagePath, viewport: vp.id, browser: b.name };
    const context = await b.browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.deviceScaleFactor,
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
      reducedMotion: opts.motion,
      colorScheme: 'dark',
      locale: 'en-US',
      timezoneId: 'America/Phoenix',
      serviceWorkers: 'block',
    });
    // Closing the context tears down its pages. Share that single close with the
    // timeout handler, including when the audit times out inside its finally.
    let closing;
    task.closeContext = () => closing ??= withTimeout(context.close(),
      Math.max(0, task.teardownDeadline - Date.now()), 'page teardown').catch(() => {});
    if (task.stopped) return task.closeContext(); // newContext resolved after the audit timed out
    await context.addInitScript(installQa);
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    const net = attachNetwork(page, { origin, isProbe, wantBodies: task.budget });
    let hasCspEvents = false;
    task.flushNetwork = () => {
      task.flushNetwork = null;
      if (!hasCspEvents) for (const text of net.cspConsole) add('error', 'csp', 'console', text.slice(0, 80), `CSP (console): ${text}`);
      networkIssues(net, add, { isProbe });
    };
    const timings = {};
    let tick = Date.now();
    const mark = (name) => {
      const now = Date.now();
      timings[name] = now - tick;
      tick = now;
    };
    result.timings = timings;
    try {
      const t0 = Date.now();
      const resp = await page.goto(origin + pagePath, { waitUntil: 'load', timeout: 30000 });
      try {
        await page.waitForLoadState('networkidle', { timeout: 8000 });
      } catch {
        add('warn', 'http', 'no-network-idle', '', 'Network did not go idle within 8s of load');
      }
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await page.waitForTimeout(settle);
      result.loadMs = Date.now() - t0;
      mark('load');

      if (task.primary && resp) {
        const meta = checkHtml(await resp.text(), { path: pagePath, isProbe, add });
        if (!task.stopped) metas.push({ ...meta, isProbe });
      }

      // Passive metrics before anything scrolls or clicks. LCP is reported after the first
      // frame is presented, which can trail 'load' under SwiftShader.
      await page.waitForFunction(() => !window.__wwqa.support.lcp || window.__wwqa.lcp, null, { timeout: 6000, polling: 100 }).catch(() => {});
      const m = await page.evaluate(passiveMetrics, { maxCanvasRatio: maxCanvasRatio(vp) });
      Object.assign(result, { lcp: m.lcp, lcpSupported: m.support.lcp, fx: m.fx, canvases: m.canvases.length, media: m.media, docHeight: m.docHeight });
      if (m.support.lcp) {
        if (m.lcp && m.lcp.inScene) add('error', 'lcp', 'scene', m.lcp.sel, `LCP element is inside a scene (${m.lcp.sel}); it must be HTML text`, m.lcp);
        else if (!m.lcp && !isProbe) add('warn', 'lcp', 'none', 'page', 'No LCP entry recorded (nothing but canvas painted? canvases are not LCP candidates)');
        else if (m.lcp && m.lcp.t > 2500 && b.gl === 'gpu') add('warn', 'lcp', 'slow', m.lcp.sel, `LCP took ${m.lcp.t}ms on a local server (${m.lcp.tag} ${m.lcp.sel})`, m.lcp);
      }
      for (const c of m.canvases) {
        if (c.ratio > m.maxCanvasRatio + 0.01) add('error', 'scene', 'pixel-ratio', c.sel, `Canvas renders at pixel ratio ${c.ratio} (contract max ${m.maxCanvasRatio} at this viewport)`, c);
        if (!c.ariaHidden) add('error', 'scene', 'canvas-aria', c.sel, 'Canvas is not inside aria-hidden="true"', c);
      }
      for (const h of m.hosts) if (h.isFxHost && !h.ariaHidden) add('error', 'scene', 'host-aria', h.sel, `.fx-host${h.fx ? `[data-fx=${h.fx}]` : ''} must have aria-hidden="true"`, h);

      // Scroll once through the page (reveals, lazy images), then measure.
      mark('passive');
      const sp = await page.evaluate(scrollPass);
      mark('scroll');
      const cls = Math.max(m.cls, sp.cls);
      result.cls = cls;
      if (m.support.cls && cls > 0.1) add('error', 'cls', 'cls', 'page', `Cumulative layout shift ${cls} (limit 0.1)${m.shifts.length ? `; shifted: ${Array.from(new Set(m.shifts.flatMap((s) => s.sources))).slice(0, 4).join(', ')}` : ''}`, { cls, shifts: m.shifts });

      const lay = await page.evaluate(auditLayout, {});
      mark('layout');
      result.scrollWidth = lay.scrollWidth;
      if (lay.scrollWidth > lay.vw) {
        if (!lay.overflow.length) add('error', 'overflow', 'scrolls-x', 'page', `Page scrolls sideways (scrollWidth ${lay.scrollWidth} > ${lay.vw}); no single culprit found`);
        for (const o of lay.overflow) add('error', 'overflow', 'scrolls-x', o.sel, `Page scrolls sideways: ${o.sel}${o.text ? ` "${o.text}"` : ''} sticks out ${o.by}px past ${lay.vw}px`, o);
      }
      for (const o of lay.cutoff) add('warn', 'overflow', 'cut-off', o.sel, `Content cut off at the ${o.side} edge: ${o.sel}${o.text ? ` "${o.text}"` : ''} (${o.side === 'right' ? `ends at ${o.right}px of ${lay.vw}` : `starts at ${o.left}px`})`, o);
      for (const c of lay.clipped) {
        add(c.intentional ? 'warn' : 'error', 'clipped-text', c.intentional ? 'truncated' : 'clipped', c.sel, `${c.intentional ? 'Text truncated (ellipsis/line-clamp)' : 'Text clipped'} ${c.axis === 'x' ? 'horizontally' : 'vertically'} by ${c.container}${c.lines !== 'cut' ? ` (${c.lines})` : ''}: "${c.text}"`, c);
      }
      for (const o of lay.overlap) add('error', 'overlap', 'text-overlap', `${o.a} × ${o.b}`, `Text overlaps (${o.w}×${o.h}px at y=${o.y}): ${o.a} "${o.aText}" and ${o.b} "${o.bText}"`, o);
      for (const im of lay.images) {
        const msg = { 'alt-missing': 'Image has no alt attribute', 'alt-missing-decorative': 'Decorative image has no alt attribute (use alt="")', broken: 'Broken image (naturalWidth 0)', 'not-loaded': 'Image never finished loading' }[im.kind];
        add(im.kind === 'broken' || im.kind === 'alt-missing' ? 'error' : 'warn', 'images', im.kind, im.src || im.sel, `${msg}: ${im.src || im.sel}`, im);
      }
      if (task.primary) {
        if (lay.doc.h1 !== 1) add('warn', 'html', 'h1-count', 'h1', `Page has ${lay.doc.h1} <h1> elements (expected 1)`);
        if (lay.doc.main !== 1) add('warn', 'html', 'main-count', 'main', `Page has ${lay.doc.main} <main> landmarks (expected 1)`);
        if (lay.doc.duplicateIds.length) add('warn', 'html', 'duplicate-id', lay.doc.duplicateIds.join(' '), `Duplicate id(s): ${lay.doc.duplicateIds.join(', ')}`);
        for (const f of lay.doc.brokenFragments) add('error', 'links', 'missing-fragment', `#${f}`, `In-page link to #${f} has no target`);
        if (!task.stopped) linksByPage.set(pagePath, lay.doc.links);
      }

      const fixed = await page.evaluate(auditFixed);
      mark('fixed');
      for (const c of fixed.covered) {
        add('error', 'fixed-cover', c.where === 'bottom' ? 'covers-end' : 'covers-start', `${c.layer} ⊃ ${c.sel}`, `${c.where === 'bottom' ? 'At the end of the page' : 'At the top of the page'} ${c.layer} covers ${c.sel}${c.text ? ` "${c.text}"` : ''} (${c.px}px); it can never be scrolled clear`, c);
      }
      if (fixed.header && fixed.header.anchors && fixed.header.scrollPaddingTop < fixed.header.height - 1) {
        add('warn', 'fixed-cover', 'scroll-padding', fixed.header.sel, `Sticky/fixed header is ${fixed.header.height}px but scroll-padding-top is ${fixed.header.scrollPaddingTop}px; #anchor targets land under it`, fixed.header);
      }

      if (!opts.skip.has('shots')) {
        const shot = path.join(shotDir, `${slug}.jpg`);
        await screenshot(page, shot, !opts.quick, net);
        result.shot = path.relative(QA_DIR, shot);
        mark('shot');
      }

      if (!opts.skip.has('axe')) {
        axeIssues(await runAxe(page), add);
        mark('axe');
      }

      if (vp.hasTouch && !opts.skip.has('tap')) {
        const taps = await page.evaluate(auditTapTargets, { min: 44, probe: true });
        result.tapTargets = { checked: taps.checked, failing: taps.targets.length, expanded: taps.expanded };
        for (const t of taps.targets) {
          add('error', 'tap-target', 'small', t.sel, `${t.tag}${t.text ? ` "${t.text}"` : ''} is ${t.w}×${t.h}px; touch targets need 44×44${t.wcag ? '' : ' (also below the WCAG 2.5.8 24×24 minimum)'}`, t);
        }
        if (taps.truncated) add('warn', 'tap-target', 'truncated', 'page', 'More than 200 undersized targets; only the first 200 were probed');
        mark('tap');
      }

      if (!opts.skip.has('menu')) {
        const keys = { tab: b.tabKey, shiftTab: b.shiftTabKey };
        const shoot = opts.skip.has('shots') ? null : () => screenshot(page, path.join(shotDir, `${slug}--menu.jpg`), false, net);
        result.menu = (await checkMenu(page, { vp, keys, add, quick: opts.quick, shoot })).ran;
        mark('menu');
      }
      if (!opts.skip.has('tab')) {
        result.tabStops = await checkTabOrder(page, { keys: { tab: b.tabKey, shiftTab: b.shiftTabKey }, add, count: 15 });
        result.scrolledTab = await checkScrolledTab(page, { vp, keys: { tab: b.tabKey, shiftTab: b.shiftTabKey }, add });
        mark('tab');
      }

      // A page that navigated itself away (client-side redirect, a menu tap that followed a link)
      // means the findings above may describe another document.
      const finalPath = new URL(page.url()).pathname;
      const startPath = resp ? new URL(resp.url()).pathname : pagePath;
      if (finalPath !== startPath) add('error', 'runner', 'navigated', finalPath, `The page navigated away during the audit (${startPath} -> ${finalPath}); later findings may belong to ${finalPath}`);

      const csp = await page.evaluate(() => window.__wwqa.csp.slice());
      hasCspEvents = csp.length > 0;
      for (const v of csp) {
        add('error', 'csp', v.directive || 'violation', `${v.directive} ${v.blocked} ${v.target}`, `CSP blocked ${v.blocked || 'something'} (${v.directive})${v.source ? ` from ${v.source.replace(origin, '')}:${v.line}` : ''}${v.target ? ` on ${v.target}` : ''}${v.sample ? ` "${v.sample}"` : ''}`, v);
      }
      if (task.budget) {
        const rows = await assetSizes(net);
        if (task.stopped) return;
        const site = rows.filter((r) => !r.fx).reduce((s, r) => s + r.gzip, 0);
        const fx = rows.filter((r) => r.fx).reduce((s, r) => s + r.gzip, 0);
        budgets.push({ page: pagePath, viewport: vp.id, site, fx, files: rows.map(({ url, gzip, bytes }) => ({ url, gzip, bytes })) });
        if (site > 60 * 1024) add('error', 'budget', 'site-css-js', 'page', `Site CSS+JS is ${(site / 1024).toFixed(1)} KB gzip (limit 60 KB, scenes excluded)`);
        if (fx > 180 * 1024) add('error', 'budget', 'fx', 'page', `three.js + scenes are ${(fx / 1024).toFixed(1)} KB gzip (limit 180 KB)`);
      }
    } finally {
      task.flushNetwork?.();
      await task.closeContext();
    }
    return result;
  }

  try {
    const chromePool = chrome ? pool(chromeTasks, opts.workers, runTask) : Promise.resolve();
    const webkitPool = webkitTasks.length ? pool(webkitTasks, opts.workers, runTask) : Promise.resolve();
    await Promise.all([chromePool, webkitPool]);

    let links = null;
    if (!opts.skip.has('links') && linksByPage.size) {
      links = await checkLinks(linksByPage, { origin, add: (p, ...rest) => addFor({ page: p, viewport: 'links' })(...rest) });
    }
    checkUnique(metas, (p, ...rest) => addFor({ page: p, viewport: 'site' })(...rest));

    const order = { error: 0, warn: 1, info: 2 };
    issues.sort((a, b) => order[a.level] - order[b.level] || a.page.localeCompare(b.page) || a.check.localeCompare(b.check));
    const counts = { error: 0, warn: 0, info: 0, byCheck: {} };
    for (const i of issues) {
      counts[i.level]++;
      counts.byCheck[i.check] ??= { error: 0, warn: 0, info: 0 };
      counts.byCheck[i.check][i.level]++;
    }
    const report = {
      generatedAt: new Date().toISOString(),
      durationMs: Date.now() - started,
      origin,
      options: { ...opts, skip: Array.from(opts.skip) },
      browsers: browsers.map((b) => ({ name: b.name, version: b.version || null, via: b.via, gl: b.gl, renderer: b.renderer, skipped: b.skipped || null })),
      pages,
      viewports: viewports.map((v) => v.id),
      viewportCount: viewports.length,
      combosByPage: Object.fromEntries(pages.map((p) => [p, results.filter((r) => r.kind === 'page' && r.page === p).length])),
      counts,
      issues,
      results,
      budgets,
      links,
    };
    const summary = await writeReport(report, { jsonPath: path.join(OUT, 'report.json'), mdPath: path.join(OUT, 'summary.md') });
    const head = summary.split('\n').slice(0, 30).join('\n');
    console.log(head);
    console.log(`\nFull summary: ${path.join(OUT, 'summary.md')}\nReport:       ${path.join(OUT, 'report.json')}\nScreenshots:  ${SHOTS}/<viewport>/<page>.jpg`);
    return counts.error ? 1 : 0;
  } finally {
    for (const b of browsers) await b.browser?.close().catch(() => {});
    await server.close();
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error(err && err.stack ? err.stack : err);
    process.exit(2);
  },
);
