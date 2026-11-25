// "No horizontal scroll at any width 320-1920" (REDESIGN.md section 9). One desktop context per
// page, resized through every width step without reloading; the culprits are listed at the
// first failing width of each failing range.

import { installQa, auditLayout } from './inpage.mjs';

export const SWEEP_WIDTHS = (() => {
  const w = new Set([320, 375, 414, 600, 767, 768, 1023, 1024, 1279, 1280, 1439, 1440, 1920]);
  for (let x = 320; x <= 1920; x += 40) w.add(x);
  return Array.from(w).sort((a, b) => a - b);
})();

export async function sweepPage(browser, url, { reducedMotion, timeout = 30000 }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion, serviceWorkers: 'block' });
  await context.addInitScript(installQa);
  const page = await context.newPage();
  const failing = [];
  try {
    await page.goto(url, { waitUntil: 'load', timeout });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const width of SWEEP_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      const sw = await page.evaluate(async () => {
        await window.__wwqa.U.raf2();
        const de = document.documentElement;
        return { scroll: de.scrollWidth, client: de.clientWidth };
      });
      if (sw.scroll > sw.client) failing.push({ width, by: sw.scroll - sw.client });
    }
    // Group consecutive failing widths into ranges and name the culprits at the first width.
    const ranges = [];
    for (const f of failing) {
      const last = ranges[ranges.length - 1];
      const idx = SWEEP_WIDTHS.indexOf(f.width);
      if (last && SWEEP_WIDTHS.indexOf(last.to) === idx - 1) {
        last.to = f.width;
        last.maxBy = Math.max(last.maxBy, f.by);
      } else ranges.push({ from: f.width, to: f.width, maxBy: f.by });
    }
    for (const r of ranges) {
      await page.setViewportSize({ width: r.from, height: 900 });
      const lay = await page.evaluate(auditLayout, {});
      r.culprits = lay.overflow.slice(0, 5);
    }
    return { widths: SWEEP_WIDTHS.length, ranges };
  } finally {
    await context.close();
  }
}
