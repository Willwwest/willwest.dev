// Local scene fixtures. The generator and test.css are source. Generated pages and bundles are ignored.
//
//   node tools/site/build-locked.mjs --fx
//   node tools/fx/test/make-tests.mjs
//
// Writes, next to this file:
//   home.html          the built home page with its live scope, bricks and room
//   controlroom.html   the scope alone at three plate widths (wide, wrapping side labels, narrow)
//   bricks.html        night illustration beside the independent paper version
//   lost.html          the 404 composition of 13.13 around lostMap() (12.4)
// Then audit them like any page:
//   node tools/qa/run.mjs --pages /tools/fx/test/home.html,/tools/fx/test/lost.html --out <dir>
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const site = (p) => pathToFileURL(path.join(root, 'tools/site/src', p)).href;
const data = await import(site('data/index.mjs'));
const { bricksFigure } = await import(site('figs/bricks.mjs'));
const { scopeFigure } = await import(site('figs/scope.mjs'));
const { lostMap, lostPlaces } = await import(site('figs/lostmap.mjs'));
const { html } = await import(site('lib/html.mjs'));

const { boot } = JSON.parse(await readFile(path.join(root, 'assets/fx/manifest.json'), 'utf8'));
const BOOT = `<script type="module" src="/assets/fx/${boot}"></script>`;
// Other builders rebuild all the time and each build renames the hashed bundles, so the test
// pages load private copies of the CSS and JS that were current when this script ran.
let index = await readFile(path.join(root, 'index.html'), 'utf8');
if (!index.includes(BOOT)) throw new Error('make-tests: rebuild home with the current fx manifest');
for (const [re, name] of [[/\/assets\/site\/site\.[a-f0-9]+\.css/, 'site.css'], [/\/assets\/site\/site\.[a-f0-9]+\.js/, 'site.js']]) {
  const m = re.exec(index);
  if (!m) throw new Error(`make-tests: no ${name} bundle in index.html`);
  await copyFile(path.join(root, m[0]), path.join(here, name));
  index = index.replace(m[0], `/tools/fx/test/${name}`);
}
index = index.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
const ctx = { data };

await writeFile(path.join(here, 'home.html'), index.replace(/<title>[^<]*<\/title>/, '<title>Home with the scope scene (test)</title>'));

// The built shell around new <main> content.
function page(title, main, { bodyClass = '' } = {}) {
  const start = index.indexOf('<main');
  const end = index.indexOf('</main>') + '</main>'.length;
  if (start < 0 || end < start) throw new Error('make-tests: no <main> in index.html');
  return (index.slice(0, start) + main + index.slice(end))
    .replace('</head>', '<link rel="stylesheet" href="/tools/fx/test/test.css">\n</head>')
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/<body[^>]*>/, `<body class="${bodyClass}">`);
}

const scope = String(scopeFigure(ctx));
await writeFile(path.join(here, 'controlroom.html'), page('controlroom test', `<main id="main" tabindex="-1">
<section class="section"><div class="container t-stack">
<h1 class="h2">Scope, three plate widths</h1>
<div class="t-w1">${scope}</div>
<div class="t-w2">${scope}</div>
<div class="t-w3">${scope}</div>
</div></section>
</main>`));

const comparison = html`<main id="main" tabindex="-1">
  <section class="section section--night"><div class="container t-stack">
    <h1 class="h2">Rented tools and one owned app</h1>
    <div class="t-w2">${bricksFigure()}</div>
  </div></section>
  <section class="section"><div class="container t-w3">${bricksFigure({ surface: 'paper' })}</div></section>
</main>`;
await writeFile(path.join(here, 'bricks.html'), page('Bricks test', comparison));

const places = lostPlaces(ctx);
const lost = String(html`<main id="main" tabindex="-1">
<section class="section t-404"><div class="container t-404__grid">
  <div class="t-404__map">${lostMap(ctx)}</div>
  <div class="t-404__text">
    <p class="meta">Not found</p>
    <h1 class="h1">This page isn't on the map.</h1>
    <p class="lede">The address may be old or mistyped. These are the places people usually mean.</p>
  </div>
  <ul class="t-404__list" role="list">
    ${places.map((p) => html`<li><a class="t-404__link" href="${p.href}" data-place="${p.key}">${p.label}</a></li>`)}
  </ul>
</div></section>
</main>`);
await writeFile(path.join(here, 'lost.html'), page('lost test', lost));
console.log(`wrote home.html, controlroom.html, bricks.html, lost.html (boot ${boot})`);
