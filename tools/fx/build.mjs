// Builds src/ into /assets/fx, writes assets/fx/manifest.json ({"boot": "boot.<hash>.js"}) for
// the site generator, and points every committed page that already loads the boot file at the
// new one.
//   cd tools/fx && npm install && npm run build
// tools/build.sh runs this first, then the site build (which reads the manifest), then the CSP
// and search checks.
//
// Order matters, so a failed or over-budget build never leaves a page pointing at a missing
// file: bundle in memory, check the budget, write the new files next to the old ones, repoint
// the pages and the manifest, and only then remove the files nothing references any more.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.join(root, 'assets/fx');
// REDESIGN.md §8: three.js + every scene, gzipped
const BUDGET_KB = 180;
// never rewritten: dependencies, and the Third Strand preview, which is its own site
const SKIP = new Set(['node_modules', 'third-strand']);
const BOOT_REF = /\/assets\/fx\/boot\.[A-Za-z0-9_-]+\.js/g;

const result = await build({
  entryPoints: [path.join(here, 'src/boot.js')],
  outdir: out,
  write: false,
  bundle: true,
  splitting: true,
  format: 'esm',
  target: 'es2020',
  minify: true,
  entryNames: '[name].[hash]',
  chunkNames: '[name].[hash]',
  legalComments: 'eof', // keeps the three.js MIT notice
  logLevel: 'warning',
});

const files = result.outputFiles.map((f) => ({ name: path.basename(f.path), data: f.contents }));
const boot = files.map((f) => f.name).find((n) => /^boot\.[A-Za-z0-9_-]+\.js$/.test(n));
if (!boot) throw new Error('esbuild produced no boot.<hash>.js');

let total = 0;
for (const f of files.sort((a, b) => a.name.localeCompare(b.name))) {
  const gz = gzipSync(f.data, { level: 9 }).length;
  total += gz;
  console.log(`${f.name.padEnd(28)} ${(f.data.length / 1024).toFixed(1).padStart(7)} KB  ${(gz / 1024).toFixed(1).padStart(6)} KB gz`);
}
console.log(`${'all js (three + scenes + boot)'.padEnd(28)} ${''.padStart(10)} ${(total / 1024).toFixed(1).padStart(6)} KB gz  (budget ${BUDGET_KB})`);
if (total / 1024 > BUDGET_KB) {
  console.error(`fx bundle is over budget: ${(total / 1024).toFixed(1)} KB gz > ${BUDGET_KB} KB. Nothing written.`);
  process.exit(1);
}

await mkdir(out, { recursive: true });
for (const f of files) await writeFile(path.join(out, f.name), f.data);
await writeFile(path.join(out, 'manifest.json'), `${JSON.stringify({ boot }, null, 2)}\n`);

async function* pages(dir) {
  for (const ent of await readdir(dir, { withFileTypes: true })) {
    if (ent.name.startsWith('.') || SKIP.has(ent.name)) continue;
    const file = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* pages(file);
    else if (ent.isFile() && ent.name.endsWith('.html')) yield file;
  }
}

const touched = [];
for await (const file of pages(root)) {
  const html = await readFile(file, 'utf8');
  if (!html.includes('/assets/fx/boot.')) continue; // pages without a scene are fine as they are
  const next = html.replace(BOOT_REF, `/assets/fx/${boot}`);
  if (next !== html) { await writeFile(file, next); touched.push(path.relative(root, file)); }
}

const keep = new Set([...files.map((f) => f.name), 'manifest.json']);
const stale = (await readdir(out)).filter((n) => !keep.has(n));
for (const n of stale) await rm(path.join(out, n), { force: true });

console.log(`manifest: assets/fx/manifest.json -> ${boot}`);
console.log(touched.length ? `boot path updated in: ${touched.join(', ')}` : 'boot path already current in every page');
if (stale.length) console.log(`removed: ${stale.join(', ')}`);
