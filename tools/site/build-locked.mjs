// Serialised build for parallel builders: waits for a lock, then runs the site generator and the
// CSP refresh (and, with --fx, the three.js build first). Several agents can call this at once
// without two generators racing over assets/site/ and the page files.
//
//   node tools/site/build-locked.mjs [--fx] [--check]
//
// --check also runs check_search.py. Exit code is the first failing step's.
import { mkdir, rmdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lock = path.join(os.tmpdir(), 'willwest-site-build.lock');
const args = new Set(process.argv.slice(2));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function acquire() {
  for (let i = 0; i < 900; i++) {
    try { await mkdir(lock); return; } catch {
      // a lock older than 10 minutes is stale (a crashed build)
      try { const s = await stat(lock); if (Date.now() - s.mtimeMs > 600_000) await rmdir(lock); } catch {}
      await wait(1000);
    }
  }
  throw new Error('build lock not acquired after 15 minutes');
}

function run(cmd, argv, cwd = root) {
  console.log(`\n$ ${cmd} ${argv.join(' ')}`);
  const r = spawnSync(cmd, argv, { cwd, stdio: 'inherit' });
  return r.status ?? 1;
}

await acquire();
let code = 0;
try {
  if (args.has('--fx')) code = run('npm', ['run', 'build'], path.join(root, 'tools/fx'));
  if (!code) code = run('node', ['tools/site/build.mjs']);
  if (!code) code = run('python3', ['.github/scripts/page_policy.py']);
  if (!code && args.has('--check')) code = run('python3', ['.github/scripts/check_search.py']);
} finally {
  await rmdir(lock).catch(() => {});
}
process.exit(code);
