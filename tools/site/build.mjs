#!/usr/bin/env node
// willwest.dev static site generator. Zero dependencies (Node 26, ESM); esbuild for the client
// bundle is borrowed from tools/fx/node_modules. Works from any directory:
//
//   node tools/site/build.mjs            pages, CSS, JS and sitemap.xml
//   node tools/site/build.mjs --strict   also fail on internal links to pages that do not exist
//
// then `python3 .github/scripts/page_policy.py` (CSP) and `python3 .github/scripts/check_search.py`.
// tools/build.sh runs the whole chain. The contract every builder codes against is REDESIGN.md.
//
// Page modules: tools/site/src/pages/*.mjs (files starting with "_" are skipped). Each one
// default-exports a page object or an array of them:
//
//   { path: '/services/websites/' | '/' | '/404.html',
//     title, description,            title gets " — Will West" appended unless it already names Will West
//     render(ctx) → SafeHtml,       the <main> content, built with html`` from src/lib/html.mjs
//     scenes: ['controlroom'],       three.js scenes on the page (adds the fx boot script)
//     noindex, bodyClass, section ('/services/' to light a nav item),
//     stub }                         a placeholder for a page a later sprint builds (see below)
//
// Stubs (src/pages/stubs.mjs): every route the shell links to exists from Week 1, so links and
// check_search.py stay green while pages are built sprint by sprint. A stub is always noindex,
// carries <meta name="build-status" content="stub">, stays out of the sitemap, and silently
// yields to any real page module with the same path. check_search.py --live/--release fails while
// any stub remains, so a stub can never reach production unnoticed.
//
// ctx = { page, site, data, origin, url(path), bookHref(topic), pages, exists(path), assets }
//   data      every export of src/data/index.mjs
//   pages     [{ path, title, noindex }] for every generated page
//   exists()  true when a path will resolve after this build (generated page, legacy page or file)
//   assets    { css, js, fx } public URLs (fx is null when assets/fx/manifest.json is missing)

import { readdir, readFile, writeFile, mkdir, rm, rmdir, rename } from 'node:fs/promises';
import { existsSync, statSync, lstatSync, accessSync, constants as fsConstants } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { SafeHtml } from './src/lib/html.mjs';
import { startTags, srcsetUrls } from './src/lib/tags.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const ORIGIN = 'https://willwest.dev';
// Marks the pages this script owns, so a page whose module is deleted is removed on the next
// build while hand-written legacy pages are left alone.
const GENERATOR = 'willwest.dev/tools/site';
const SITE_ASSETS = path.join(ROOT, 'assets/site');
const FX_DIR = path.join(ROOT, 'assets/fx');
const FONTS = ['/assets/fonts/newsreader-opsz48-latin-wght.woff2', '/assets/fonts/libre-franklin-latin-wght.woff2'];
const BUDGET_GZIP = 60 * 1024; // REDESIGN.md §9: each page's CSS + JS (excluding three) ≤ 60 KB gzip
const STRICT = process.argv.includes('--strict');
// Paths a page module may never write to (REDESIGN.md §4: left untouched by the generator).
const PROTECTED = /^(?:third-strand|tools|assets|\.github|\.git|node_modules)(?:\/|$)|^(?:CNAME|robots\.txt|sitemap\.xml|google70c9a464aa6987f3\.html)$/;
// Directory pages and /404.html only: exactly the files page_policy.py and check_search.py cover.
const PAGE_PATH = /^\/(?:[a-z0-9][a-z0-9-]*\/)*$|^\/404\.html$/;

const warnings = [];
const warn = (message) => warnings.push(message);
const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/');
const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

function fail(message) {
  console.error(`site build failed:\n  ${String(message).replaceAll('\n', '\n  ')}`);
  process.exit(1);
}

// ---------------------------------------------------------------------------------------------
// Site tree helpers. These mirror site_pages() in .github/scripts/page_policy.py: every
// index.html outside dot-directories, node_modules and the top-level tools/ folder, plus 404.html.

async function existingPages(dir = ROOT, prefix = '/') {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const name = entry.name;
    if (entry.isDirectory()) {
      if (name.startsWith('.') || name === 'node_modules' || (prefix === '/' && name === 'tools')) continue;
      found.push(...(await existingPages(path.join(dir, name), `${prefix}${name}/`)));
    } else if (entry.isFile() && name === 'index.html') {
      found.push(prefix);
    }
  }
  const notFound = path.join(ROOT, '404.html');
  if (prefix === '/' && existsSync(notFound) && !lstatSync(notFound).isSymbolicLink()) found.push('/404.html');
  return found.sort();
}

function fileFor(pagePath) {
  return path.join(ROOT, pagePath.endsWith('/') ? `${pagePath}index.html` : pagePath);
}

// ---------------------------------------------------------------------------------------------
// CSS: concatenate styles/*.css in filename order, drop comments, collapse whitespace. Strings and
// unquoted url(...) values are lifted out first so nothing inside them is ever rewritten.

function minifyCss(source) {
  const kept = [];
  const hold = (text) => `\u0000${kept.push(text) - 1}\u0000`;
  let out = '';
  for (let i = 0; i < source.length; ) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      if (end < 0) throw new Error('unterminated comment');
      out += ' ';
      i = end + 2;
    } else if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < source.length && source[j] !== c) {
        if (source[j] === '\\') j++;
        else if (source[j] === '\n') throw new Error('unterminated string');
        j++;
      }
      if (j >= source.length) throw new Error('unterminated string');
      out += hold(source.slice(i, j + 1));
      i = j + 1;
    } else if (/^url\(\s*[^\s"')]/i.test(source.slice(i, i + 64)) && !/[\w-]/.test(source[i - 1] || '')) {
      const end = source.indexOf(')', i);
      if (end < 0) throw new Error('unterminated url(');
      out += hold(source.slice(i, end + 1).replace(/^url\(\s*/i, 'url(').replace(/\s*\)$/, ')'));
      i = end + 1;
    } else {
      out += c;
      i++;
    }
  }
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}])\s*/g, '$1')
    .replace(/(?<!:)\s*;\s*/g, ';') // keeps "--empty: ;" valid
    .replace(/\s*,\s*/g, ',')
    .replace(/;}/g, '}')
    .trim();
  // Strings are still lifted out here, so a "{" inside content: '…' cannot skew the count.
  let depth = 0;
  for (const c of out) {
    if (c === '{') depth++;
    else if (c === '}' && --depth < 0) break;
  }
  if (depth !== 0) throw new Error('unbalanced braces');
  return out.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[Number(n)]);
}

async function buildCss() {
  const dir = path.join(HERE, 'styles');
  const files = existsSync(dir) ? (await readdir(dir)).filter((f) => f.endsWith('.css')).sort() : [];
  if (!files.length) warn('no tools/site/styles/*.css yet: the stylesheet is empty');
  let source = '';
  for (const file of files) source += `/* ${file} */\n${await readFile(path.join(dir, file), 'utf8')}\n`;
  let css;
  try {
    css = minifyCss(source);
  } catch (error) {
    fail(`CSS: ${error.message} (in tools/site/styles)`);
  }
  const buf = Buffer.from(css);
  return { name: `site.${hash(buf)}.css`, buf, files };
}

// ---------------------------------------------------------------------------------------------
// JS: bundle client/main.js with the esbuild that tools/fx already pins.

async function buildJs() {
  const entry = path.join(HERE, 'client/main.js');
  if (!existsSync(entry)) fail('tools/site/client/main.js is missing');
  let esbuild;
  try {
    esbuild = createRequire(path.join(ROOT, 'tools/fx/package.json'))('esbuild');
  } catch {
    fail('esbuild is not installed. Run: (cd tools/fx && npm ci)');
  }
  let result;
  try {
    result = await esbuild.build({
      entryPoints: [entry],
      outfile: path.join(SITE_ASSETS, 'site.js'),
      bundle: true,
      format: 'esm',
      platform: 'browser',
      target: 'es2020',
      minify: true,
      charset: 'utf8',
      legalComments: 'none',
      write: false,
      logLevel: 'silent',
    });
  } catch (error) {
    fail(`client bundle:\n${(error.errors || []).map((e) => `${e.location?.file}:${e.location?.line} ${e.text}`).join('\n') || error.message}`);
  }
  const out = result.outputFiles.find((f) => f.path.endsWith('.js'));
  const buf = Buffer.from(out.contents);
  return { name: `site.${hash(buf)}.js`, buf };
}

// ---------------------------------------------------------------------------------------------
// fx: tools/fx writes assets/fx/manifest.json {"boot": "boot.<hash>.js"}.

// Returns { url, problem }: url is null (and problem says why) when there is no usable boot file.
async function readFxBoot() {
  let manifest;
  try {
    manifest = JSON.parse(await readFile(path.join(FX_DIR, 'manifest.json'), 'utf8'));
  } catch (error) {
    return { url: null, problem: `assets/fx/manifest.json ${error.code === 'ENOENT' ? 'not found (run the fx build)' : `unreadable: ${error.message}`}` };
  }
  const boot = manifest && manifest.boot;
  if (typeof boot !== 'string' || !/^boot\.[A-Za-z0-9_-]+\.js$/.test(boot)) return { url: null, problem: 'assets/fx/manifest.json has no valid "boot" entry' };
  if (!existsSync(path.join(FX_DIR, boot))) return { url: null, problem: `assets/fx/manifest.json names ${boot}, which is not in assets/fx` };
  return { url: `/assets/fx/${boot}`, problem: null };
}

// ---------------------------------------------------------------------------------------------
// Pages

async function loadPages() {
  const dir = path.join(HERE, 'src/pages');
  const files = existsSync(dir) ? (await readdir(dir)).filter((f) => f.endsWith('.mjs') && !f.startsWith('_')).sort() : [];
  const pages = [];
  const errors = [];
  for (const file of files) {
    let mod;
    try {
      mod = await import(pathToFileURL(path.join(dir, file)).href);
    } catch (error) {
      errors.push(`src/pages/${file} failed to load: ${error.stack || error.message}`);
      continue;
    }
    const list = [mod.default].flat();
    list.forEach((page, i) => {
      const where = `src/pages/${file}${list.length > 1 ? `[${i}]` : ''}`;
      if (!page || typeof page !== 'object') return errors.push(`${where}: default export is not a page object`);
      const problems = [];
      if (typeof page.path !== 'string' || !PAGE_PATH.test(page.path)) problems.push(`bad path ${JSON.stringify(page.path)} (use '/dir/' or '/404.html')`);
      else if (PROTECTED.test(page.path.slice(1))) problems.push(`path ${page.path} is protected`);
      if (typeof page.title !== 'string' || !page.title.trim()) problems.push('missing title');
      if (!isNoindex(page) && (typeof page.description !== 'string' || !page.description.trim())) problems.push('missing description');
      if (typeof page.render !== 'function') problems.push('missing render(ctx)');
      if (page.scenes !== undefined && !(Array.isArray(page.scenes) && page.scenes.every((s) => typeof s === 'string'))) problems.push('scenes must be an array of names');
      if (problems.length) errors.push(`${where}: ${problems.join('; ')}`);
      else pages.push({ ...page, source: where });
    });
  }
  // A real page module replaces the stub for its path.
  const real = new Set(pages.filter((p) => !p.stub).map((p) => p.path));
  const kept = pages.filter((p) => !(p.stub && real.has(p.path)));
  pages.length = 0;
  pages.push(...kept.map((p) => (p.stub ? { ...p, noindex: true } : p)));
  const seen = new Map();
  const titles = new Map();
  for (const page of pages) {
    if (seen.has(page.path)) errors.push(`${page.path} is produced by both ${seen.get(page.path)} and ${page.source}`);
    seen.set(page.path, page.source);
    if (isNoindex(page)) continue;
    const title = page.title.trim();
    if (titles.has(title)) errors.push(`${page.path} repeats the title of ${titles.get(title)}: "${title}"`);
    titles.set(title, page.path);
  }
  return { pages, errors };
}

const isNoindex = (page) => Boolean(page.noindex) || !String(page.path).endsWith('/');

function fullTitle(title, site) {
  const name = (site && site.name) || 'Will West';
  return title.includes(name) ? title : `${title} — ${name}`;
}

// Rules every generated page must follow under the site CSP (REDESIGN.md §4). Tags and attributes
// come from a real tokenizer (src/lib/tags.mjs): any quoting, entities decoded, comments and
// script/style bodies skipped, so neither a single-quoted URL nor a code sample can slip past.
const EMBEDS = new Set(['iframe', 'frame', 'frameset', 'embed', 'object', 'portal']);
// <script type> values that are data, not code: never executed, so not covered by script-src.
const DATA_SCRIPT = /^(?:application\/(?:ld\+)?json)$/i;
// <link rel> tokens that make the browser fetch the href (as opposed to canonical, me, …).
const FETCHING_REL = new Set(['stylesheet', 'icon', 'apple-touch-icon', 'apple-touch-icon-precomposed', 'mask-icon', 'preload', 'modulepreload', 'prefetch', 'preconnect', 'dns-prefetch', 'prerender', 'manifest']);

// Every URL a tag makes the browser fetch: [url, kind]. kind 'image' may be a data: URL
// (img-src allows data:); anything else must be same-origin.
function fetchedUrls(tag) {
  const out = [];
  const add = (value, kind) => { if (value !== null && value.trim()) out.push([value.trim(), kind]); };
  const set = (value, kind) => { if (value !== null) for (const url of srcsetUrls(value)) add(url, kind); };
  switch (tag.name) {
    case 'script': add(tag.attr('src'), 'script'); break;
    case 'img': add(tag.attr('src'), 'image'); set(tag.attr('srcset'), 'image'); break;
    case 'source': add(tag.attr('src'), 'media'); set(tag.attr('srcset'), 'image'); break;
    case 'video': add(tag.attr('src'), 'media'); add(tag.attr('poster'), 'image'); break;
    case 'audio': case 'track': add(tag.attr('src'), 'media'); break;
    case 'input': if ((tag.attr('type') || '').toLowerCase() === 'image') add(tag.attr('src'), 'image'); break;
    case 'image': case 'use': case 'feimage': add(tag.attr('href'), 'image'); add(tag.attr('xlink:href'), 'image'); break;
    case 'link': {
      const rel = (tag.attr('rel') || '').toLowerCase().split(/\s+/);
      if (rel.some((r) => FETCHING_REL.has(r))) add(tag.attr('href'), rel.includes('icon') || rel.includes('apple-touch-icon') || rel.includes('mask-icon') ? 'image' : 'resource');
      set(tag.attr('imagesrcset'), 'image');
      break;
    }
    default:
  }
  return out;
}

function lintPage(page, doc) {
  const errors = [];
  const ids = new Map();
  let h1 = 0;
  for (const tag of startTags(doc)) {
    const short = tag.raw.slice(0, 100);
    if (tag.has('style')) errors.push(`style attribute: ${short}`);
    if (tag.attrs.some(([name]) => /^on[a-z]+$/.test(name))) errors.push(`inline event handler: ${short}`);
    if (EMBEDS.has(tag.name)) errors.push(`embedded content is blocked by the CSP: ${short}`);
    if (tag.name === 'script' && !tag.has('src') && !DATA_SCRIPT.test((tag.attr('type') || '').trim())) errors.push('inline <script> block (put code in tools/site/client)');
    for (const [url, kind] of fetchedUrls(tag)) {
      let target;
      try {
        target = new URL(url, ORIGIN + page.path);
      } catch {
        errors.push(`unparseable resource URL ${JSON.stringify(url)}: ${short}`);
        continue;
      }
      if (target.protocol === 'data:' ? kind !== 'image' : target.origin !== ORIGIN) errors.push(`third-party resource: ${short}`);
    }
    if (tag.name === 'h1') h1++;
    const id = tag.attr('id');
    if (id !== null) ids.set(id, (ids.get(id) || 0) + 1);
  }
  if (!isNoindex(page) && h1 !== 1) errors.push(`needs exactly one <h1>, found ${h1}`);
  for (const [id, n] of ids) if (n > 1) errors.push(`duplicate id="${id}" (${n}×)`);
  return errors.map((e) => `${page.path}: ${e}`);
}

// Same-origin link paths (still percent-encoded; exists() decodes once), resolved against the page.
function internalLinks(doc, pagePath) {
  const links = new Set();
  for (const tag of startTags(doc)) {
    if ((tag.name !== 'a' && tag.name !== 'area') || tag.attr('href') === null) continue;
    const href = tag.attr('href');
    try {
      const url = new URL(href, ORIGIN + pagePath);
      if (url.origin === ORIGIN) links.add(url.pathname);
    } catch {
      links.add(href); // unparseable: reported as a missing target
    }
  }
  return links;
}

// ---------------------------------------------------------------------------------------------

async function main() {
  const started = performance.now();

  // Data gate first (src/data/validate.mjs): bad pricing or service data stops the build before any
  // bundle or page is written. Its report prints only when it fails.
  const gate = spawnSync(process.execPath, [path.join(HERE, 'src/data/validate.mjs')], { encoding: 'utf8' });
  if (gate.status !== 0) {
    const out = `${gate.stdout || ''}${gate.stderr || ''}`;
    const k = out.indexOf('ERRORS (');
    fail(`data validation failed (node tools/site/src/data/validate.mjs):\n${(k >= 0 ? out.slice(k) : out).trim()}\nNothing was written.`);
  }

  let data;
  try {
    data = { ...(await import(pathToFileURL(path.join(HERE, 'src/data/index.mjs')).href)) };
  } catch (error) {
    fail(`data modules are not ready (tools/site/src/data/index.mjs): ${error.message}\nNothing was written.`);
  }
  const site = data.site || {};
  let layout;
  let layoutModule;
  try {
    layoutModule = await import(pathToFileURL(path.join(HERE, 'src/layout.mjs')).href);
    ({ layout } = layoutModule);
  } catch (error) {
    fail(`src/layout.mjs failed to load: ${error.stack || error.message}`);
  }

  const { pages, errors } = await loadPages();
  if (errors.length) fail(`${errors.join('\n')}\nNothing was written.`);
  if (!pages.length) fail('no page modules in tools/site/src/pages. Nothing was written.');

  const [css, js, fxBoot] = await Promise.all([buildCss(), buildJs(), readFxBoot()]);
  const fx = fxBoot.url;
  const scenePages = pages.filter((p) => p.scenes && p.scenes.length).map((p) => p.path);
  if (!fx && scenePages.length) warn(`${fxBoot.problem}. Built without the fx script (static design only): ${scenePages.join(' ')}`);
  for (const font of layoutModule.FONT_PRELOADS || FONTS) if (!existsSync(path.join(ROOT, font))) warn(`${font} is missing: the font preload will 404`);

  const assets = { css: `/assets/site/${css.name}`, js: `/assets/site/${js.name}`, fx };
  const before = await existingPages();
  const generatedPaths = new Set(pages.map((p) => p.path));
  const marker = `<meta name="generator" content="${GENERATOR}">`;

  // Pages already on disk that this build does not produce. Ones carrying our marker came from a
  // page module that no longer exists and are removed below; the rest are legacy pages kept as is.
  const legacy = [];
  const stale = [];
  for (const p of before) {
    if (generatedPaths.has(p)) continue;
    const markup = await readFile(fileFor(p), 'utf8');
    (markup.includes(marker) ? stale : legacy).push({ path: p, markup });
  }

  const futurePaths = new Set([...generatedPaths, ...legacy.map((l) => l.path)]);
  // files this build deletes (pages no module produces any more) are not link targets either
  const doomed = new Set(stale.map((s) => fileFor(s.path)));
  // Takes a URL path as written in a link (percent-encoded or not) and decodes it once.
  const exists = (p) => {
    const raw = String(p).split(/[?#]/)[0] || '/';
    let clean;
    try {
      clean = decodeURIComponent(raw);
    } catch {
      return false;
    }
    if (futurePaths.has(clean) || futurePaths.has(raw)) return true;
    const file = path.join(ROOT, clean);
    return file.startsWith(ROOT + path.sep) && !doomed.has(file) && existsSync(file) && statSync(file).isFile();
  };
  const bookHref = (topic) =>
    typeof data.bookHref === 'function' ? data.bookHref(topic) : site.bookingUrl || '/book/';
  const pageList = pages.map((p) => ({ path: p.path, title: fullTitle(p.title, site), noindex: isNoindex(p) }));

  // Render everything before writing anything, so a broken page never leaves a half-built tree.
  const rendered = [];
  const renderErrors = [];
  const missingLinks = new Map();
  for (const page of pages) {
    const ctx = { page, site, data, origin: ORIGIN, url: (p) => ORIGIN + p, bookHref, pages: pageList, exists, assets };
    try {
      const body = page.render(ctx);
      if (!(body instanceof SafeHtml)) throw new Error('render(ctx) must return SafeHtml from html`` (plain strings are never trusted)');
      const doc = layout({ ...page, title: fullTitle(page.title, site), noindex: isNoindex(page) }, body, ctx, { generator: GENERATOR });
      renderErrors.push(...lintPage(page, doc));
      for (const link of internalLinks(doc, page.path)) {
        if (!exists(link)) missingLinks.set(link, [...(missingLinks.get(link) || []), page.path]);
      }
      rendered.push({ page, doc });
    } catch (error) {
      renderErrors.push(`${page.path} (${page.source}): ${error.stack || error.message}`);
    }
  }
  if (renderErrors.length) fail(`${renderErrors.join('\n')}\nNothing was written.`);
  if (missingLinks.size) {
    const lines = [...missingLinks].sort().map(([link, from]) => `${link}  ← ${from.join(', ')}`);
    const message = `${missingLinks.size} internal link target(s) do not exist yet (check_search.py will fail until they do):\n    ${lines.join('\n    ')}`;
    if (STRICT) fail(message);
    warn(message);
  }

  // sitemap.xml: every indexable page that exists after this build (generated + legacy).
  const indexable = [
    ...pages.filter((p) => !isNoindex(p)).map((p) => p.path),
    ...legacy.filter((l) => l.path.endsWith('/') && !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(l.markup)).map((l) => l.path),
  ].sort();
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexable.map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>\n`).join('') +
    '</urlset>\n';

  // Legacy pages still on disk keep working: point their fx script at the current boot file.
  const legacyWrites = [];
  for (const page of legacy) {
    const refs = page.markup.match(/\/assets\/fx\/boot\.[A-Za-z0-9_-]+\.js/g) || [];
    if (!refs.length) continue;
    if (fx) {
      const next = page.markup.replace(/\/assets\/fx\/boot\.[A-Za-z0-9_-]+\.js/g, fx);
      if (next !== page.markup) legacyWrites.push({ page, file: fileFor(page.path), data: next });
    } else if (refs.some((r) => !existsSync(path.join(ROOT, r)))) {
      warn(`legacy ${page.path} loads ${refs[0]}, which no longer exists, and there is no fx manifest to repoint it`);
    }
  }

  // Everything this build writes, then everything it deletes. The deletes run only after every
  // write has succeeded: old bundles and pages stay until nothing can still point at them.
  const bundleWrites = [
    { file: path.join(SITE_ASSETS, css.name), data: css.buf },
    { file: path.join(SITE_ASSETS, js.name), data: js.buf },
  ];
  const pageWrites = rendered.map(({ page, doc }) => ({ file: fileFor(page.path), data: doc }));
  const sitemapWrite = { file: path.join(ROOT, 'sitemap.xml'), data: sitemap };
  const staleBundles = existsSync(SITE_ASSETS)
    ? (await readdir(SITE_ASSETS)).filter((f) => /^site\.[^.]+\.(?:css|js)$/.test(f) && f !== css.name && f !== js.name).map((f) => path.join(SITE_ASSETS, f))
    : [];
  const stalePages = stale.map(({ path: p }) => fileFor(p));

  // Preflight: no write may go through a symlink, into a path blocked by a file, over a
  // directory, or into a place we cannot write. Checked for every target before touching any.
  const problems = [];
  for (const { file } of [...bundleWrites, ...pageWrites, ...legacyWrites, sitemapWrite]) problems.push(...preflight(file, 'write'));
  for (const file of [...staleBundles, ...stalePages]) problems.push(...preflight(file, 'delete'));
  if (problems.length) fail(`${[...new Set(problems)].join('\n')}\nNothing was written.`);

  // Write: new bundles first (new names, nothing uses them yet), then pages, legacy repoints and
  // the sitemap. Each file is written to a temporary name and renamed over the old one, so a
  // page is never half written.
  let written = 0;
  const done = [];
  try {
    await mkdir(SITE_ASSETS, { recursive: true });
    for (const w of bundleWrites) { await writeIfChanged(w.file, w.data); done.push(w.file); }
    for (const w of pageWrites) {
      await mkdir(path.dirname(w.file), { recursive: true });
      if (await writeIfChanged(w.file, w.data)) written++;
      done.push(w.file);
    }
    for (const w of legacyWrites) {
      await writeIfChanged(w.file, w.data);
      done.push(w.file);
      console.log(`legacy ${w.page.path}: fx boot → ${fx}`);
    }
    await writeIfChanged(sitemapWrite.file, sitemapWrite.data);
  } catch (error) {
    fail(`writing stopped at an unexpected error: ${error.message}\n` +
      `${done.length} file(s) were already written; they reference only the new bundles, which exist. ` +
      'No old bundle or page was deleted, so every other page still loads its own CSS and JS. ' +
      'Fix the problem and build again (then run page_policy.py).');
  }

  // Prune: only now is nothing left that points at the old bundles or the removed pages.
  for (const file of stalePages) {
    await rm(file);
    for (let dir = path.dirname(file); dir !== ROOT && dir.startsWith(ROOT); dir = path.dirname(dir)) {
      if ((await readdir(dir)).length) break;
      await rmdir(dir);
    }
    warn(`removed ${rel(file)}: generated earlier, but no page module produces it any more`);
  }
  for (const file of staleBundles) await rm(file, { force: true });

  // Report
  const cssGz = gzipSync(css.buf).length;
  const jsGz = gzipSync(js.buf).length;
  console.log(`css  assets/site/${css.name}  ${kb(css.buf.length)}  ${kb(cssGz)} gz  (${css.files.length} files)`);
  console.log(`js   assets/site/${js.name}  ${kb(js.buf.length)}  ${kb(jsGz)} gz`);
  console.log(`fx   ${fx || 'none (no manifest)'}`);
  const stubs = pages.filter((p) => p.stub).map((p) => p.path);
  console.log(`pages ${pages.length} generated (${written} changed), ${legacy.length} legacy kept: ${legacy.map((l) => l.path).join(' ') || 'none'}`);
  if (stubs.length) console.log(`stubs ${stubs.length} (noindex placeholders, replace before release): ${stubs.join(' ')}`);
  console.log(`sitemap.xml ${indexable.length} urls`);
  if (cssGz + jsGz > BUDGET_GZIP) warn(`CSS + JS is ${kb(cssGz + jsGz)} gzip, over the ${kb(BUDGET_GZIP)} budget`);
  for (const w of warnings) console.warn(`warning: ${w}`);
  console.log(`done in ${Math.round(performance.now() - started)} ms. Next: python3 .github/scripts/page_policy.py`);
}

// Why a file cannot be written (or deleted) safely, if it cannot: a symlink anywhere on its path
// (a page must land inside this checkout), a file where a directory is needed, a directory where
// the file goes, or no write permission.
function preflight(file, action) {
  const problems = [];
  const parts = path.relative(ROOT, file).split(path.sep);
  let nearest = ROOT;
  for (let i = 1; i <= parts.length; i++) {
    const p = path.join(ROOT, ...parts.slice(0, i));
    if (!existsSync(p) && !isBrokenLink(p)) break;
    const st = lstatSync(p);
    if (st.isSymbolicLink()) { problems.push(`refusing to ${action} through the symlink ${rel(p)}`); return problems; }
    if (i < parts.length && !st.isDirectory()) { problems.push(`cannot ${action} ${rel(file)}: ${rel(p)} is a file, not a directory`); return problems; }
    if (i === parts.length && !st.isFile()) { problems.push(`cannot ${action} ${rel(file)}: it is not a regular file`); return problems; }
    nearest = i < parts.length ? p : nearest;
  }
  // writing renames a temporary file into place and deleting unlinks: both need the directory
  try {
    accessSync(nearest, fsConstants.W_OK);
  } catch {
    problems.push(`cannot ${action} ${rel(file)}: no write permission`);
  }
  return problems;
}

function isBrokenLink(p) {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
}

// Writes only when the bytes differ, through a temporary file renamed into place.
async function writeIfChanged(file, content) {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content));
  if (existsSync(file) && (await readFile(file)).equals(buf)) return false;
  const tmp = `${file}.tmp-${process.pid}`;
  try {
    await writeFile(tmp, buf);
    await rename(tmp, file);
  } catch (error) {
    await rm(tmp, { force: true }).catch(() => {});
    throw error;
  }
  return true;
}

await main();
