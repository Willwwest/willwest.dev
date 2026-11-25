// axe-core, WCAG 2.0/2.1/2.2 A + AA rules, impact >= moderate.
// The source is evaluated through the automation protocol (not a <script> tag), so the page's
// strict CSP neither blocks it nor records a violation for it.

import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let source;

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const IMPACT = { minor: 1, moderate: 2, serious: 3, critical: 4 };

export async function runAxe(page) {
  source ??= await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
  const has = await page.evaluate(() => typeof window.axe === 'object');
  if (!has) await page.evaluate(source);
  const violations = await page.evaluate(async (tags) => {
    const r = await window.axe.run(document, {
      runOnly: { type: 'tag', values: tags },
      resultTypes: ['violations'],
      preload: false,
      iframes: false,
    });
    return r.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      helpUrl: v.helpUrl,
      tags: v.tags.filter((t) => /^wcag\d/.test(t)),
      nodes: v.nodes.slice(0, 8).map((n) => ({
        target: n.target.join(' '),
        html: n.html.slice(0, 160),
        summary: (n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 240),
      })),
      count: v.nodes.length,
    }));
  }, AXE_TAGS);
  return violations.filter((v) => (IMPACT[v.impact] || 0) >= IMPACT.moderate);
}

export function axeIssues(violations, add) {
  for (const v of violations) {
    const first = v.nodes[0] || {};
    add(
      'error',
      'axe',
      v.id,
      v.id,
      `${v.help} [${v.impact}] ×${v.count}: ${v.nodes.map((n) => n.target).slice(0, 4).join(', ')}${v.count > 4 ? ', …' : ''}`,
      { impact: v.impact, helpUrl: v.helpUrl, tags: v.tags, nodes: v.nodes, example: first.summary },
    );
  }
}
