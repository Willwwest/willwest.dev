// Work index and audit article (ART-DIRECTION 13.5–13.6, COPY-V2 C5/E8).
import { html, attrs } from '../lib/html.mjs';
import { chip, chips, linkArrow, meta, sectionHead } from '../components/ui.mjs';
import { caption, ctaBand, metaParts, picture, printout, workCard } from '../components/sections.mjs';

const keynoteSlug = 'domopalooza-keynote-build';
const auditSlug = 'domo-ai-pipeline-audit';
const calendarDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

function closing(ctx) {
  return ctaBand({
    salutation: 'To whoever owns the problem,',
    title: "If this is the shape of the problem you have, I'd like to hear about it.",
    lede: 'A short call about what you are trying to build and what has blocked it so far. If it fits, I scope it in writing before either of us commits.',
    primary: { label: ctx.data.callLabel('a 20-minute call'), href: ctx.bookHref() },
  });
}

function filters(data) {
  const keys = ['all', ...data.activeWorkCategories()];
  return html`<div data-work-filters hidden>
    ${chips(keys.map((key) => {
      const all = key === 'all';
      return chip({
        label: all ? 'All' : data.workCategoryLabels[key],
        count: all ? data.work.length : data.work.filter((item) => item.categories.includes(key)).length,
      }, { as: 'button', pressed: all, attrs: { 'data-work-filter': key } });
    }), { label: 'Filter work by category' })}
  </div>`;
}

function workDate(item) {
  if (!item.date) return item.year;
  const day = new Date(item.date);
  return Number.isNaN(day.getTime()) ? item.year : html`<time datetime="${item.date}">${calendarDate.format(day)}</time>`;
}

function ledgerRow(item, fixLog) {
  const audit = item.slug === auditSlug;
  // The captured website and the stage transcript each supply their own result.
  const figure = !audit && !item.image?.capture && item.figure;
  const links = item.links || [{ href: item.href, label: item.title, external: item.external }];
  return html`<article ${attrs({ class: 'work-row', 'data-work': item.slug, 'data-work-categories': item.categories.join(' ') })}>
    ${figure ? html`<p class="work-row__figure"><span class="work-row__value">${figure.value}</span> <span class="work-row__unit">${figure.unit}</span></p>` : null}
    <div class="work-row__story">
      <h3 class="story__title${item.titleIsWork ? ' story__title--work' : ''}">${item.headline || item.title}</h3>
      <p class="story__text">${item.summary}</p>
    </div>
    ${audit ? printout(fixLog.rows, { ...fixLog, className: 'work-row__log' }) : null}
    <div class="work-row__source">
      ${meta(metaParts([...item.context.split(' · '), workDate(item)]))}
      ${item.image && !audit ? html`<figure class="work-row__thumb">
        ${picture(item.image, { className: item.image.capture ? 'work-row__capture' : null, sizes: '240px' })}
        <figcaption class="caption">${caption(item.image.caption)}</figcaption>
      </figure>` : null}
    </div>
    <div class="story__links">${links.map((link) => linkArrow({ ...link, quiet: true }))}</div>
  </article>`;
}

function workIndex(ctx) {
  const data = ctx.data;
  const lead = data.workBySlug(keynoteSlug);
  return html`<header class="container work-hero">
    <div>${meta('Work')}<h1 class="h1">Recent work</h1></div>
    <p class="lede">Five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a coffee shop in Glendale.</p>
  </header>
  <section class="container work-ledger" aria-labelledby="all-work" data-work-ledger>
    ${sectionHead({ type: 'titled', title: 'All work', note: `${data.work.length} entries`, id: 'all-work' })}
    <div class="work-ledger__tools">
      ${filters(data)}
      ${meta(data.workNote, { className: 'work-ledger__credit' })}
    </div>
    <div class="work-lead" data-work-categories="${lead.categories.join(' ')}">
      ${workCard(lead, { variant: 'lead', image: data.photos.find((p) => p.key === 'podium-wide'),
        sizes: '(min-width: 90em) 752px, (min-width: 64em) 53vw, (min-width: 48em) 90vw, 100vw', eager: true, quietLinks: true })}
    </div>
    ${data.work.filter((item) => item !== lead).map((item) => ledgerRow(item, data.fixLog))}
  </section>${closing(ctx)}`;
}

// The two values are verbatim. Only the surrounding SQL is illustrative.
function filterFigure() {
  return html`<figure class="case-filter">
    <div class="case-filter__sheet" aria-hidden="true">
      <code class="case-filter__line"><span>WHERE residence =</span> <span class="case-filter__edit"><span class="case-filter__actual">Principal residence</span><span>'<del>Prinicial</del> residence'</span></span></code>
    </div>
    <p class="visually-hidden">Illustrative SQL showing the filter value: WHERE residence = 'Prinicial residence'. The value in the data was 'Principal residence'.</p>
    <figcaption class="caption">Illustrative SQL. The struck word appeared in the rule. The correction matches the value in the data.</figcaption>
  </figure>`;
}

function caseStudy(ctx) {
  const keynote = ctx.data.workBySlug(keynoteSlug);
  const audit = ctx.data.workBySlug(auditSlug);
  const recording = ctx.data.media.keynote;
  const log = ctx.data.fixLog;
  return html`<article class="case-article">
    <header class="container case-header">
      <div class="case-header__copy">
        ${meta(metaParts(['Will West', 'Domopalooza keynote', workDate(audit)]))}
        <h1 class="h1">How I audited Domo mortgage dataflows with Claude Code</h1>
        <p class="lede">At Domopalooza, I used Claude Code and the Domo API to audit mortgage dataflows that still ran successfully. The live fix log recorded 25 fixes across five ETLs and zero errors applying the changes.</p>
        ${meta(ctx.data.workNote, { className: 'case-header__credit' })}
      </div>
      <figure class="case-header__photo">
        ${picture(keynote.image, { eager: true })}
        <figcaption class="caption">${caption(keynote.image.caption)}</figcaption>
      </figure>
    </header>
    <div class="container container--narrow case-body">
      <div class="prose">
        <h2>How a successful run produced wrong numbers</h2>
        <p>In a 2018–2020 Home Mortgage Disclosure Act dataflow, eleven branches of a <code>purchaser_type</code> rule checked the same value. Only the first branch could run. The mapping labeled every row "Not applicable," including rows that should have identified a mortgage purchaser.</p>
        <p>Another rule used <code>Prinicial residence</code> where the data used <code>Principal residence</code>. Downstream filters returned zero matching rows without raising an error. Eight other CASE statements omitted an ELSE branch, so unmatched values became NULL.</p>
      </div>
      ${filterFigure()}
      <div class="prose">
        <h2>What changed during the keynote</h2>
        <p>Using the Domo API, I saved corrections to the purchaser codes and residence spelling, added fallback branches, aligned join keys and guarded three divisions with NULLIF. The on-screen log counted changes applied during the demonstration.</p>
      </div>
      <div class="case-exhibit" role="group" aria-label="On-stage fix log">
        <figure class="case-evidence">
          ${picture(audit.image)}
          <figcaption class="caption">${log.caption}</figcaption>
        </figure>
        ${printout(log.rows, { ...log, title: 'Transcript of the on-stage fix log', caption: null, className: 'case-log' })}
      </div>
      <div class="prose">
        <p class="case-links">${linkArrow({ href: recording.href, quiet: true, label: 'Watch the keynote' })}${linkArrow({ href: recording.source, quiet: true, label: 'Explore the keynote project on GitHub' })}</p>
        <h2>What I'd look for in another pipeline</h2>
        <p>I'd start with rules that can quietly change the meaning of the output. Repeated conditions, filters that match no records and missing fallback values all deserve inspection even when the job finishes successfully.</p>
        <p>${linkArrow({ label: 'How I work with enterprise data teams', href: '/consulting/', quiet: true })}</p>
      </div>
    </div>
  </article>${closing(ctx)}`;
}

export default [
  {
    path: '/work/',
    section: '/work/',
    title: 'Work',
    description: 'Work by Will West: five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a Glendale coffee shop.',
    render: workIndex,
  },
  {
    path: '/work/domo-ai-pipeline-audit/',
    ogType: 'article',
    section: '/work/',
    title: 'Domo AI Pipeline Audit at Domopalooza 2026',
    description: 'At Domopalooza 2026, Will West audited mortgage dataflows with Claude Code and the Domo API: 25 fixes across 5 ETLs, zero errors applying the changes.',
    render: caseStudy,
  },
];
