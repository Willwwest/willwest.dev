#!/usr/bin/env node
// Self-test for the QA runner: audits tools/qa/fixtures/broken/ (a page that is wrong on
// purpose) and tools/qa/fixtures/fxstuck/ (a scene that fails and keeps its reserved space), and
// fails unless every check reports the defect planted for it.
//
//   node tools/qa/selftest.mjs [--webkit] [--out <dir>]

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const QA = path.dirname(fileURLToPath(import.meta.url));
const outIndex = process.argv.indexOf('--out');
const OUT = outIndex < 0 ? path.join(QA, 'out', 'selftest') : path.resolve(process.argv[outIndex + 1]);
const webkit = process.argv.includes('--webkit');

const args = [
  path.join(QA, 'run.mjs'),
  '--root', path.join(QA, 'fixtures'),
  '--out', OUT,
  '--pages', '/broken/,/fxstuck/',
  '--viewports', '390x844,1440x900',
  '--skip', 'budget',
  '--browsers', webkit ? 'chrome,webkit' : 'chrome',
];
const run = spawnSync(process.execPath, args, { encoding: 'utf8' });
if (run.status === 2 || run.error) {
  console.error(run.stderr || run.error);
  process.exit(2);
}
const report = JSON.parse(readFileSync(path.join(OUT, 'report.json'), 'utf8'));

// [check, rule, viewport or null (any), browser]
const EXPECT = [
  ['overflow', 'scrolls-x', '390x844'],
  ['sweep', 'scrolls-x', 'sweep'],
  ['clipped-text', 'clipped', null],
  ['overlap', 'text-overlap', null],
  ['tap-target', 'small', '390x844'],
  ['focus', 'no-indicator', null],
  ['focus', 'no-skip-link', null],
  ['images', 'alt-missing', null],
  ['images', 'broken', null],
  ['http', 'http-404', null],
  ['html', 'style-attr', null],
  ['csp', 'style-src-attr', null],
  ['axe', 'color-contrast', null],
  ['scene', 'pixel-ratio', '390x844'],
  ['scene', 'canvas-aria', null],
  ['links', 'link-404', null],
  ['links', 'missing-fragment', null],
  ['cls', 'cls', null],
  ['console', 'console-error', null],
  ['pageerror', 'uncaught', null],
  // Not pinned to 390x844: there the planted 600px row makes mobile Chrome zoom out to fit,
  // which moves the fixed bar below the content (what a real phone does too).
  ['fixed-cover', 'covers-end', null],
  ['menu', 'not-expanded', '390x844'],
  ['menu', 'focus-not-moved', '390x844'],
  ['menu', 'esc-not-closing', '390x844'],
  ['fallback', 'not-released', '390x844'],
];
const browsers = webkit ? ['chrome', 'webkit'] : ['chrome'];
let failed = 0;
for (const browser of browsers) {
  for (const [check, rule, vp] of EXPECT) {
    // Once-per-page checks (static HTML, links, width sweep) run in Chrome only.
    if (browser === 'webkit' && (check === 'sweep' || check === 'links' || check === 'html' || vp === '1440x900')) continue;
    if (browser === 'webkit' && check === 'cls') continue; // no layout-shift API in WebKit
    const hit = report.issues.some(
      (i) => i.check === check && i.rule === rule && (!vp || i.viewport === vp || vp === 'sweep') && (i.browser === browser || ['links', 'sweep'].includes(check)),
    );
    console.log(`${hit ? 'ok  ' : 'MISS'} ${browser.padEnd(6)} ${check} / ${rule}${vp ? ` @ ${vp}` : ''}`);
    if (!hit) failed++;
  }
}
const runner = report.issues.filter((i) => i.check === 'runner');
for (const r of runner) console.log(`MISS runner error: ${r.message}`);
failed += runner.length;
console.log(failed ? `\nSelf-test FAILED: ${failed} expected finding(s) missing` : '\nSelf-test passed: every check caught its planted defect');
process.exit(failed ? 1 : 0);
