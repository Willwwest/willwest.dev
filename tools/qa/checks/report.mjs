// report.json + summary.md. Issues that repeat across viewports/browsers (same page, check,
// rule and target) are folded into one line listing where they occur.

import { writeFile } from 'node:fs/promises';

const LEVEL_RANK = { error: 0, warn: 1, info: 2 };

export function groupIssues(issues) {
  const groups = new Map();
  for (const i of issues) {
    const key = [i.page, i.check, i.rule, i.target, i.level].join('\u0000');
    let g = groups.get(key);
    if (!g) {
      g = { page: i.page, check: i.check, rule: i.rule, target: i.target, level: i.level, message: i.message, where: [] };
      groups.set(key, g);
    }
    const w = i.browser && i.browser !== 'chrome' ? `${i.browser}:${i.viewport}` : i.viewport;
    if (w && !g.where.includes(w)) g.where.push(w);
  }
  return Array.from(groups.values());
}

function countBy(list, fn) {
  const m = new Map();
  for (const x of list) m.set(fn(x), (m.get(fn(x)) || 0) + 1);
  return m;
}

// "chrome: all · webkit: 390x844, 768x1024", or "all viewports" when every run of the page hit it.
const TOUCH = ['360x740', '390x844', '430x932', '768x1024', '820x1180', '1024x1366', '1024x768', '1180x820'];
const PHONES = ['360x740', '390x844', '430x932'];
function whereText(report, g) {
  const runs = report.results.filter((r) => r.kind === 'page' && r.page === g.page);
  const special = g.where.filter((w) => ['links', 'site', 'sweep'].includes(w));
  if (special.length === g.where.length) return g.where.join(', ');
  const byBrowser = new Map();
  for (const w of g.where) {
    if (special.includes(w)) continue;
    const [b, vp] = w.includes(':') ? w.split(':') : ['chrome', w];
    if (!byBrowser.has(b)) byBrowser.set(b, []);
    byBrowser.get(b).push(vp);
  }
  const browsersRun = new Set(['chrome', 'webkit'].filter((b) => runs.some((r) => r.browser === b)));
  const parts = [];
  let everything = g.where.length > 1;
  for (const b of browsersRun) {
    const ran = runs.filter((r) => r.browser === b).map((r) => r.viewport);
    const hit = byBrowser.get(b) || [];
    if (hit.length !== ran.length) everything = false;
    if (!hit.length) continue;
    const order = (list) => list.slice().sort((x, y) => report.viewports.indexOf(x) - report.viewports.indexOf(y));
    let text;
    if (hit.length === ran.length && ran.length > 1) text = 'all';
    else if (hit.length > 1 && TOUCH.every((v) => !ran.includes(v) || hit.includes(v)) && hit.every((v) => TOUCH.includes(v))) text = 'phones+tablets';
    else if (hit.length > 1 && PHONES.every((v) => !ran.includes(v) || hit.includes(v)) && hit.every((v) => PHONES.includes(v))) text = 'phones';
    else text = order(hit).join(', ');
    parts.push(browsersRun.size > 1 ? `${b}: ${text}` : text);
  }
  if (everything && !special.length) return 'all viewports';
  return [...parts, ...special].join(' · ');
}

const md = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function summaryMarkdown(report, { maxPerCheck = 12 } = {}) {
  const { counts } = report;
  const groups = groupIssues(report.issues.filter((i) => i.level !== 'info'));
  const lines = [];
  const verdict = counts.error ? `FAIL: ${counts.error} errors, ${counts.warn} warnings` : counts.warn ? `PASS with ${counts.warn} warnings` : 'PASS: clean';
  const gErr = groups.filter((g) => g.level === 'error').length;
  const gWarn = groups.filter((g) => g.level === 'warn').length;
  lines.push('# QA summary', '');
  lines.push(`**${verdict}** (${gErr} distinct errors, ${gWarn} distinct warnings after folding repeats across viewports)`, '');
  lines.push(
    `${report.pages.length} pages × ${report.viewports.length} viewports · ${report.browsers.filter((b) => !b.skipped).map((b) => `${b.name} ${b.version}`).join(', ')}` +
      `${report.browsers.some((b) => b.skipped) ? ` · ${report.browsers.filter((b) => b.skipped).map((b) => `${b.name} skipped (${b.skipped})`).join('; ')}` : ''}` +
      ` · ${report.options.quick ? 'quick' : 'full'} run · motion ${report.options.motion} · ${(report.durationMs / 1000).toFixed(1)}s · ${report.generatedAt}`,
    '',
  );

  // By check.
  const checks = Array.from(new Set(groups.map((g) => g.check)));
  if (checks.length) {
    lines.push('## By check', '', '| check | errors | warnings | pages |', '| --- | ---: | ---: | --- |');
    const rows = checks.map((c) => {
      const gs = groups.filter((g) => g.check === c);
      return { c, e: gs.filter((g) => g.level === 'error').length, w: gs.filter((g) => g.level === 'warn').length, pages: Array.from(new Set(gs.map((g) => g.page))) };
    });
    rows.sort((a, b) => b.e - a.e || b.w - a.w);
    for (const r of rows) lines.push(`| ${r.c} | ${r.e} | ${r.w} | ${r.pages.join(' ')} |`);
    lines.push('');
  }

  // By page, worst first.
  const pages = Array.from(new Set(groups.map((g) => g.page)));
  const pageScore = (p) => {
    const gs = groups.filter((g) => g.page === p);
    return [gs.filter((g) => g.level === 'error').length, gs.filter((g) => g.level === 'warn').length];
  };
  pages.sort((a, b) => {
    const [ea, wa] = pageScore(a);
    const [eb, wb] = pageScore(b);
    return eb - ea || wb - wa || a.localeCompare(b);
  });
  if (pages.length) lines.push('## By page (worst first)', '');
  for (const p of pages) {
    const [e, w] = pageScore(p);
    lines.push(`### ${p} (${e} errors, ${w} warnings)`, '');
    const gs = groups.filter((g) => g.page === p);
    const byCheck = countBy(gs, (g) => g.check);
    const order = Array.from(byCheck.keys()).sort((a, b) => {
      const ea = gs.filter((g) => g.check === a && g.level === 'error').length;
      const eb = gs.filter((g) => g.check === b && g.level === 'error').length;
      return eb - ea || byCheck.get(b) - byCheck.get(a);
    });
    for (const c of order) {
      const items = gs.filter((g) => g.check === c).sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || b.where.length - a.where.length);
      lines.push(`- **${c}**`);
      for (const g of items.slice(0, maxPerCheck)) {
        const where = whereText(report, g);
        lines.push(`  - ${g.level === 'error' ? 'ERROR' : 'warn'} ${md(g.message)}${where ? ` _(${where})_` : ''}`);
      }
      if (items.length > maxPerCheck) lines.push(`  - … ${items.length - maxPerCheck} more in report.json`);
    }
    lines.push('');
  }

  // Page facts (LCP, CLS, scenes), one row per page across every viewport and browser.
  const pageRows = report.results.filter((x) => x.kind === 'page');
  if (pageRows.length) {
    lines.push('## Page facts', '', '| page | runs | LCP element(s) | LCP ms | max CLS | html.fx | canvases | example shot |', '| --- | ---: | --- | --- | ---: | --- | ---: | --- |');
    for (const p of report.pages) {
      const rows = pageRows.filter((r) => r.page === p);
      if (!rows.length) continue;
      const lcpEls = Array.from(new Set(rows.map((r) => (r.lcp ? `${r.lcp.tag} ${r.lcp.sel.split(' > ').pop()}` : r.lcpSupported === false ? 'n/a' : 'none'))));
      const ms = rows.filter((r) => r.lcp).map((r) => r.lcp.t);
      const cls = Math.max(0, ...rows.map((r) => r.cls || 0));
      const fx = rows.filter((r) => r.fx).length;
      const shot = (rows.find((r) => r.viewport === '390x844' && r.browser === 'chrome') || rows[0]).shot || '';
      lines.push(`| ${p} | ${rows.length} | ${md(lcpEls.slice(0, 3).join('; '))}${lcpEls.length > 3 ? ' …' : ''} | ${ms.length ? `${Math.min(...ms)}-${Math.max(...ms)}` : ''} | ${Math.round(cls * 1000) / 1000} | ${fx}/${rows.length} | ${Math.max(0, ...rows.map((r) => r.canvases || 0))} | ${shot} |`);
    }
    lines.push('');
  }
  if (report.budgets && report.budgets.length) {
    lines.push('## Budgets (gzip)', '', '| page | site CSS+JS | limit | scenes (fx) | limit |', '| --- | ---: | ---: | ---: | ---: |');
    for (const b of report.budgets) lines.push(`| ${b.page} | ${(b.site / 1024).toFixed(1)} KB | 60 KB | ${(b.fx / 1024).toFixed(1)} KB | 180 KB |`);
    lines.push('');
  }
  if (report.links) {
    lines.push(`Internal links checked: ${report.links.checked}. External origins linked: ${report.links.external.map((e) => e.origin).join(', ') || 'none'}.`, '');
  }
  return lines.join('\n');
}

export async function writeReport(report, { jsonPath, mdPath }) {
  await writeFile(jsonPath, JSON.stringify(report, null, 2));
  const text = summaryMarkdown(report);
  await writeFile(mdPath, text);
  return text;
}
