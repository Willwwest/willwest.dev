// Keyboard and touch interaction checks.
//   menu: open .nav-toggle, screenshot, focus moves inside, focus stays trapped, bottom bar hides,
//         Esc closes and returns focus to the toggle.
//   tab:  Tab through the first N focusable elements: each one visible, with a focus indicator,
//         not hidden under a fixed/sticky layer; the first stop should be the .skip-link.

import { menuState, focusState, auditTapTargets } from './inpage.mjs';

const pause = (page, ms) => page.waitForTimeout(ms);
// Wait for the menu / bottom bar / header transitions to finish (max 1.5s) instead of a fixed
// sleep, so a slow machine does not produce "still visible" false alarms.
const settleUi = async (page) => {
  await pause(page, 60);
  await page.evaluate(() => window.__wwqa.U.settle(document.querySelector('.mobile-menu') || document.body, 1500)).catch(() => {});
};

export async function checkMenu(page, { vp, keys, add, shoot, quick }) {
  const before = await page.evaluate(menuState);
  if (!before.hasToggle) {
    if (vp.width < 1024) {
      if (before.hasHeader) add('error', 'menu', 'no-toggle', '.nav-toggle', `No visible .nav-toggle below 1024px (contract: hamburger opens .mobile-menu)`);
      else add('warn', 'menu', 'legacy-shell', 'body', 'Legacy page shell: no .site-header / .nav-toggle / .mobile-menu yet');
    }
    return { ran: false, before };
  }
  const result = { ran: true, before };
  if (before.expanded !== 'false') add('error', 'menu', 'aria-expanded', '.nav-toggle', `.nav-toggle should start with aria-expanded="false" (got ${JSON.stringify(before.expanded)})`);
  if (!before.controlsMenu) add('warn', 'menu', 'aria-controls', '.nav-toggle', `.nav-toggle aria-controls should point at the .mobile-menu id (got "${before.controls}")`);
  if (before.menuVisible) add('error', 'menu', 'open-at-load', '.mobile-menu', '.mobile-menu is visible before the toggle is used');

  const toggle = page.locator('.nav-toggle >> visible=true').first();
  try {
    if (vp.hasTouch) await toggle.tap({ timeout: 5000 });
    else await toggle.click({ timeout: 5000 });
  } catch (err) {
    add('error', 'menu', 'toggle-not-tappable', '.nav-toggle', `Could not tap .nav-toggle: ${String(err.message).split('\n')[0]}`);
    return result;
  }
  await settleUi(page);
  const open = await page.evaluate(menuState);
  result.open = open;
  if (shoot) await shoot().catch(() => {});
  if (open.expanded !== 'true') add('error', 'menu', 'not-expanded', '.nav-toggle', `After tapping .nav-toggle aria-expanded is ${JSON.stringify(open.expanded)}, expected "true"`);
  if (!open.menuVisible) add('error', 'menu', 'not-visible', '.mobile-menu', 'After tapping .nav-toggle the .mobile-menu is not visible on screen');
  if (open.menuVisible && !open.focusInMenu) add('error', 'menu', 'focus-not-moved', open.active, `Focus did not move into the open menu (focus is on ${open.active})`);
  if (open.barVisible) add('error', 'menu', 'bottom-bar-visible', '.bottom-bar', '.bottom-bar is still visible while the menu is open');
  if (open.menuCutOff) add('error', 'menu', 'cut-off', '.mobile-menu', 'Open menu runs past the bottom of the screen without scrolling; some items cannot be reached');

  if (open.menuVisible) {
    const taps = await page.evaluate(auditTapTargets, { min: 44, probe: false, scope: '.mobile-menu' });
    for (const t of taps.targets) add('error', 'menu', 'menu-tap-target', t.sel, `Menu item "${t.text}" is ${t.w}×${t.h}px, needs 44×44`, t);

    // Focus trap: Tab around the menu more times than it has stops; focus must never leave.
    const presses = Math.min(Math.max(open.focusables + 2, 3), quick ? 8 : 25);
    let escaped = '';
    for (let i = 0; i < presses && !escaped; i++) {
      await page.keyboard.press(keys.tab);
      const st = await page.evaluate(menuState);
      if (!st.focusInMenu && !st.focusOnToggle) escaped = st.active;
    }
    if (!escaped) {
      await page.keyboard.press(keys.shiftTab);
      const st = await page.evaluate(menuState);
      if (!st.focusInMenu && !st.focusOnToggle) escaped = st.active;
    }
    if (escaped) add('error', 'menu', 'focus-trap', escaped, `Focus escaped the open menu to ${escaped} (contract: focus trap)`);
  }

  await page.keyboard.press('Escape');
  await settleUi(page);
  const closed = await page.evaluate(menuState);
  result.closed = closed;
  if (closed.menuVisible) add('error', 'menu', 'esc-not-closing', '.mobile-menu', 'Escape did not close the menu');
  if (closed.expanded !== 'false') add('error', 'menu', 'esc-expanded', '.nav-toggle', `After Escape aria-expanded is ${JSON.stringify(closed.expanded)}, expected "false"`);
  if (!closed.focusOnToggle) add('error', 'menu', 'focus-not-returned', closed.active, `After Escape focus is on ${closed.active}, expected the .nav-toggle`);
  if (closed.menuVisible) {
    // Leave the page usable for the next checks (a DOM click, since the open menu may cover
    // the toggle).
    await page.evaluate(() => {
      const t = Array.from(document.querySelectorAll('.nav-toggle')).find((x) => window.__wwqa.U.visible(x));
      if (t) t.click();
    });
    await settleUi(page);
  }
  return result;
}

export async function checkTabOrder(page, { keys, add, count = 15 }) {
  // Start from the top of the document like a fresh keyboard user: park focus on <body>
  // (temporary tabindex) so the sequential-navigation starting point is the document start.
  await page.evaluate(async () => {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (!document.body.hasAttribute('tabindex')) {
      document.body.setAttribute('tabindex', '-1');
      document.body.dataset.qaTabindex = '1';
    }
    document.body.focus({ preventScroll: true });
    await window.__wwqa.U.raf2();
  });
  const stops = [];
  const seen = new Set();
  for (let i = 0; i < count; i++) {
    await page.keyboard.press(keys.tab);
    if (i === 0) {
      await page.evaluate(() => {
        if (document.body.dataset.qaTabindex) {
          document.body.removeAttribute('tabindex');
          delete document.body.dataset.qaTabindex;
        }
      });
    }
    const st = await page.evaluate(focusState);
    if (st.none) break;
    const key = st.sel + '|' + st.rect.x + ',' + st.rect.y;
    if (seen.has(key)) break; // wrapped around
    seen.add(key);
    stops.push(st);
    const label = `${st.tag}${st.text ? ` "${st.text}"` : ''}`;
    if (!st.visible) add('error', 'focus', 'invisible-focus', st.sel, `Tab stop ${i + 1} lands on an invisible or off-screen element: ${label}${st.inMenu ? ' (inside the closed .mobile-menu)' : ''}`, st);
    else {
      if (!st.indicator) {
        if (st.weak) add('warn', 'focus', 'weak-indicator', st.sel, `Tab stop ${i + 1} (${label}) shows focus only by ${st.weak}; add an outline or box-shadow ring`, st);
        else add('error', 'focus', 'no-indicator', st.sel, `Tab stop ${i + 1} (${label}) has no visible focus indicator (no outline or box-shadow change)`, st);
      }
      if (st.points && st.obscured === st.points) add('error', 'focus', 'obscured', st.sel, `Tab stop ${i + 1} (${label}) is completely hidden under ${st.by} (WCAG 2.4.11)`, st);
      else if (st.obscured >= 2) add('warn', 'focus', 'partly-obscured', st.sel, `Tab stop ${i + 1} (${label}) is partly hidden under ${st.by}`, st);
    }
  }
  if (stops.length) {
    const first = stops[0];
    const hasSkip = await page.evaluate(() => !!document.querySelector('.skip-link'));
    if (!hasSkip) add('warn', 'focus', 'no-skip-link', 'body', 'No .skip-link on the page (contract: shell has a skip link)');
    else if (!first.isSkip) add('warn', 'focus', 'skip-not-first', first.sel, `First Tab stop is ${first.sel}, expected the .skip-link`);
    else if (!first.visible) add('error', 'focus', 'skip-invisible', first.sel, 'The .skip-link stays invisible when focused');
  } else {
    add('error', 'focus', 'no-tab-stops', 'body', 'Pressing Tab never focused anything');
  }
  return stops.map((s) => ({ sel: s.sel, text: s.text, indicator: s.indicator || s.weak || '', visible: s.visible }));
}
