// Browser launchers. Chrome = the installed Google Chrome driven by playwright-core, with
// SwiftShader so WebGL scenes render headless. WebKit = Playwright's WebKit build (closest thing
// to iPhone / iPad Safari on a Mac); it is optional and skipped cleanly when no compatible build
// is installed.

import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

export const CHROME_PATH =
  process.env.QA_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// gl = 'swiftshader': SwiftShader software GL (--use-angle=swiftshader), identical on any
//   machine or CI runner, but every frame is rasterised on the CPU: ~12x more CPU per page.
// gl = 'gpu': the machine's own GPU (ANGLE/Metal on a Mac); fast, and LCP timings are real.
// gl = 'auto' (default): 'gpu' on macOS outside CI when the warm-up page reports a hardware
//   WebGL2 renderer, otherwise 'swiftshader'.
export async function launchChrome({ headed = false, gl = 'auto' } = {}) {
  const { chromium } = require('playwright-core');
  if (!existsSync(CHROME_PATH)) {
    throw new Error(`Google Chrome not found at ${CHROME_PATH} (set QA_CHROME_PATH)`);
  }
  const launch = (mode) =>
    chromium.launch({
      executablePath: CHROME_PATH,
      headless: !headed,
      args: mode === 'gpu' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
  let mode = gl === 'auto' ? (process.platform === 'darwin' && !process.env.CI ? 'gpu' : 'swiftshader') : gl;
  let browser = await launch(mode);
  // Warm-up: the first page in a fresh browser pays for GPU-process start and (with SwiftShader)
  // shader JIT, ~4s. Do it once here so the first audited pages don't report a fake slow LCP.
  let renderer = await warmUp(browser);
  if (gl === 'auto' && mode === 'gpu' && !/apple|metal|intel|amd|radeon|nvidia|geforce/i.test(renderer)) {
    await browser.close();
    mode = 'swiftshader';
    browser = await launch(mode);
    renderer = await warmUp(browser);
  }
  // Headless Chrome hides scrollbars (macOS-like overlay behaviour), so a `100vw` element is not
  // caught as overflow the way it would be on Windows with classic scrollbars.
  return { name: 'chrome', browser, version: browser.version(), gl: mode, renderer, tabKey: 'Tab', shiftTabKey: 'Shift+Tab' };
}

async function warmUp(browser) {
  const page = await browser.newPage();
  try {
    await page.setContent('<!doctype html><h1>warm-up</h1><canvas id="c" width="64" height="64"></canvas>');
    return await page.evaluate(async () => {
      const gl = document.getElementById('c').getContext('webgl2');
      let name = 'no webgl2';
      if (gl) {
        gl.clearColor(0.1, 0.2, 0.3, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        name = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      }
      const t0 = performance.now();
      while (!performance.getEntriesByType('paint').length && performance.now() - t0 < 10000) await new Promise((r) => setTimeout(r, 50));
      return name;
    });
  } catch {
    return 'unknown';
  } finally {
    await page.close().catch(() => {});
  }
}

// The WebKit build must match the playwright-core protocol version. We try the main
// playwright-core first (its own revision, if someone ran `npx playwright-core install webkit`),
// then the pinned alias `playwright-core-webkit` (playwright-core 1.58.2 <-> webkit-2248, the
// build already cached in ~/Library/Caches/ms-playwright).
export async function launchWebKit({ headed = false } = {}) {
  const reasons = [];
  for (const pkg of ['playwright-core', 'playwright-core-webkit']) {
    let webkit;
    try {
      ({ webkit } = require(pkg));
    } catch (err) {
      reasons.push(`${pkg}: not installed`);
      continue;
    }
    let exe;
    try {
      exe = webkit.executablePath();
    } catch (err) {
      reasons.push(`${pkg}: ${err.message.split('\n')[0]}`);
      continue;
    }
    if (!exe || !existsSync(exe)) {
      reasons.push(`${pkg}: no WebKit build at ${exe}`);
      continue;
    }
    try {
      const browser = await webkit.launch({ headless: !headed });
      // Safari's plain Tab skips links and buttons unless "Press Tab to highlight each item" is
      // on; Option+Tab walks every focusable element, which is what a keyboard user relies on.
      const renderer = await warmUp(browser);
      return { name: 'webkit', browser, version: browser.version(), via: pkg, renderer, tabKey: 'Alt+Tab', shiftTabKey: 'Alt+Shift+Tab' };
    } catch (err) {
      reasons.push(`${pkg}: launch failed (${err.message.split('\n')[0]})`);
    }
  }
  return { name: 'webkit', browser: null, skipped: reasons.join('; ') };
}
