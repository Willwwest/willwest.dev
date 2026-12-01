// Work index and the audit article (clean design, Dec 2026; copy to the COPY-V4 standard).
//
// /work/
//   1 Hero (dark, under the header)   h1 + deck, then the keynote as the featured story
//   2 More work (cream)               filters, then one rounded card per entry: the fix log, the
//                                     enablement photo, the podcast tape, the Third Strand screen,
//                                     the delivery-practice numeral
//   3 Letter                          sections.mjs closingLetter()
//
// /work/domo-ai-pipeline-audit/
//   1 Hero (dark)  h1, deck, byline, the keynote photo      2 What broke (paper) + the filter card
//   3 The log (night): the stage capture beside its transcript, keynote links
//   4 What to check (paper)                                  5 Letter
//
// Ruling C1: no eyebrows or datelines above a headline; notes said once per page. Every fact comes
// from src/data (facts policy); only the wording here is page copy. Styles: styles/56-work.css.
import { html, attrs } from '../lib/html.mjs';
import { accent, chip, chips, linkArrow, sectionHead } from '../components/ui.mjs';
import { caption, closingLetter, picture, printout, workCard } from '../components/sections.mjs';

const keynoteSlug = 'domopalooza-keynote-build';
const auditSlug = 'domo-ai-pipeline-audit';
const calendarDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

const COPY = {
  index: {
    h1: accent('Recent work', 'work'),
    deck: "Five AI agents, built live in Domo's CEO keynote at Domopalooza 2026. A mortgage data audit fixed live on stage, and a website for a coffee shop in Glendale.",
    more: accent('More work', 'work'),
  },
};

function workDate(item) {
  if (!item.date) return item.year;
  const day = new Date(item.date);
  return Number.isNaN(day.getTime()) ? item.year : html`<time datetime="${item.date}">${calendarDate.format(day)}</time>`;
}

// --- /work/ ------------------------------------------------------------------------------------

// Filters over the entries in the "More work" grid (the featured keynote sits above them). A
// category with no entry in the grid gets no chip.
function filters(data, entries) {
  const keys = ['all', ...data.activeWorkCategories()];
  const count = (key) => (key === 'all' ? entries.length : entries.filter((item) => item.categories.includes(key)).length);
  return html`<div class="work-filters" data-work-filters hidden>
    ${chips(keys.filter((key) => count(key) > 0).map((key) => chip({
      label: key === 'all' ? 'All' : data.workCategoryLabels[key],
      count: count(key),
    }, { as: 'button', pressed: key === 'all', attrs: { 'data-work-filter': key } })), { label: 'Filter work by category' })}
  </div>`;
}

// The podcast as a strip of tape: 00:00 to its length, a tick every five minutes. Decorative (the
// meta line already says "39 min"); the .tape styles are shared with the home card.
function tape(minutes) {
  const ticks = Array.from({ length: Math.floor(minutes / 5) + 1 }, (_, i) => Math.round(((i * 5) / minutes) * 1000) / 10);
  const end = `${String(minutes).padStart(2, '0')}:00`;
  return html`<div class="tape wk-media" aria-hidden="true">
    <svg class="tape__svg" width="100%" height="34" focusable="false">
      <line class="tape__base" x1="0" x2="100%" y1="8" y2="8"/>
      ${ticks.map((t) => html`<line class="tape__tick" x1="${t}%" x2="${t}%" y1="2" y2="8"/>`)}
      <line class="tape__tick" x1="100%" x2="100%" y1="0" y2="8"/>
      <text class="tape__time" x="0" y="28">00:00</text>
      <text class="tape__time" x="100%" y="28" text-anchor="end">${end}</text>
    </svg>
  </div>`;
}

// A sourced figure set large: the delivery practice's panel, or a readout under a story's text.
function figureLine(figure, className) {
  return html`<p class="${className}"><span class="wk-figure__value">${figure.value}</span> <span class="wk-figure__unit">${figure.unit}</span></p>`;
}

// One entry in the grid. The wrapper carries the filter categories; the card fills it.
function entry(item, data) {
  let card;
  if (item.slug === auditSlug) {
    card = workCard(item, {
      variant: 'plain',
      className: 'wk-card wk-card--panel',
      extra: printout(data.fixLog.rows, { ...data.fixLog, className: 'wk-media wk-log' }),
    });
  } else if (item.image?.capture) {
    card = workCard(item, { variant: 'capture', className: 'wk-card', sizes: '(min-width: 64em) 560px, (min-width: 40em) 46vw, 100vw' });
  } else if (item.image) {
    card = workCard(item, {
      variant: 'lead',
      className: 'wk-card',
      sizes: '(min-width: 64em) 560px, (min-width: 40em) 46vw, 100vw',
      extra: item.figure ? figureLine(item.figure, 'wk-figure') : null,
    });
  } else if (item.minutes) {
    card = workCard(item, { variant: 'plain', className: 'wk-card wk-card--panel', extra: tape(item.minutes) });
  } else {
    card = workCard(item, {
      variant: 'plain',
      className: 'wk-card wk-card--panel wk-card--wide',
      extra: item.figure ? html`<div class="wk-media wk-numeral" aria-hidden="true">${figureLine(item.figure, 'wk-numeral__figure')}</div>` : null,
    });
  }
  return html`<div ${attrs({ class: 'wk-cell', 'data-work-categories': item.categories.join(' '), 'data-reveal': true })}>${card}</div>`;
}

function workIndex(ctx) {
  const data = ctx.data;
  const c = COPY.index;
  const lead = data.workBySlug(keynoteSlug);
  const entries = data.work.filter((item) => item !== lead);
  return html`<section class="section section--ground hero-under work-hero" aria-labelledby="work-title">
  <div class="container">
    <div class="work-hero__head">
      <h1 class="h1 work-hero__title" id="work-title">${c.h1}</h1>
      <p class="lede work-hero__deck">${c.deck}</p>
    </div>
    ${workCard(lead, {
      variant: 'lead',
      level: 2,
      image: data.photos.find((p) => p.key === 'podium-wide'),
      sizes: '(min-width: 64em) 720px, 100vw',
      eager: true,
      className: 'work-feature',
    })}
  </div>
</section>
<section class="section section--cream work-ledger" aria-labelledby="more-work" data-work-ledger>
  <div class="container">
    ${sectionHead({ type: 'titled', title: c.more, note: data.workNote, id: 'more-work', className: 'work-ledger__head' })}
    ${filters(data, entries)}
    <p class="visually-hidden" data-work-count aria-live="polite"></p>
    <div class="wk-grid">
      ${entries.map((item) => entry(item, data))}
    </div>
  </div>
</section>
${closingLetter(ctx)}`;
}

// --- /work/domo-ai-pipeline-audit/ -------------------------------------------------------------

// The two values are verbatim. Only the surrounding SQL is illustrative.
function filterFigure() {
  return html`<figure class="case-filter">
    <div class="case-filter__sheet" aria-hidden="true">
      <code class="case-filter__line"><span>WHERE residence =</span> <span class="case-filter__edit"><span class="case-filter__actual">Principal residence</span><span>'<del>Prinicial</del> residence'</span></span></code>
    </div>
    <p class="visually-hidden">Illustrative SQL showing the filter value: WHERE residence = 'Prinicial residence'. The value in the data was 'Principal residence'.</p>
    <figcaption class="caption">Illustrative SQL. Struck through: the spelling in the rule. In serif: the spelling in the data.</figcaption>
  </figure>`;
}

function caseStudy(ctx) {
  const keynote = ctx.data.workBySlug(keynoteSlug);
  const audit = ctx.data.workBySlug(auditSlug);
  const recording = ctx.data.media.keynote;
  const log = ctx.data.fixLog;
  return html`<section class="section section--ground hero-under case-hero" aria-labelledby="case-title">
  <div class="container case-hero__grid">
    <div class="case-hero__copy">
      <h1 class="h1 case-hero__title" id="case-title">How I audited Domo mortgage pipelines with <em>Claude Code</em></h1>
      <p class="lede case-hero__deck">At Domopalooza, I used Claude Code to check mortgage pipelines that ran without errors but gave wrong numbers. Live on stage: 25 fixes across five pipelines, zero errors applying them.</p>
      <p class="meta case-hero__byline">Will West, ${workDate(audit)}. ${ctx.data.workNote}</p>
    </div>
    <figure class="case-hero__photo">
      <div class="photo-card case-hero__frame">${picture(keynote.image, { eager: true, sizes: '(min-width: 64em) 560px, 100vw' })}</div>
      <figcaption class="caption">${caption(keynote.image.caption)}</figcaption>
    </figure>
  </div>
</section>
<section class="section section--paper case-body" aria-labelledby="case-wrong">
  <div class="container container--narrow">
    <div class="prose">
      <h2 class="h2" id="case-wrong">How a clean run gave <em>wrong</em> numbers</h2>
      <p>One pipeline built the 2018–2020 Home Mortgage Disclosure Act report. Its rule for who bought each loan, <code>purchaser_type</code>, had eleven branches, and all eleven checked the same value. Only the first could ever match, so every row came out "Not applicable", even rows that should have named a buyer.</p>
      <p>Another rule looked for <code>Prinicial residence</code>. The data said <code>Principal residence</code>. Every filter after it found zero matching rows, and nothing raised an error. Eight more rules had no fallback (no ELSE branch), so any value they didn't expect came out blank (NULL).</p>
    </div>
    ${filterFigure()}
    <div class="prose">
      <h2 class="h2">What changed during the <em>keynote</em></h2>
      <p>Through the Domo API, I saved the fixes: the purchaser codes and the residence spelling corrected, fallbacks added to the rules that had none, join keys that now match, and guards on three divisions so they can't divide by zero (NULLIF). The log on screen counted each change as it was applied.</p>
    </div>
  </div>
</section>
<section class="section section--night case-exhibit" aria-labelledby="case-log">
  <div class="container">
    <h2 class="h2 case-exhibit__title" id="case-log">The log, as the room <em>saw</em> it</h2>
    <div class="case-exhibit__grid" role="group" aria-label="On-stage fix log">
      <figure class="case-evidence">
        <div class="photo-card case-evidence__frame">${picture(audit.image, { sizes: '(min-width: 64em) 532px, 100vw' })}</div>
        <figcaption class="caption">${log.caption}</figcaption>
      </figure>
      ${printout(log.rows, { ...log, title: 'Transcript of the on-stage fix log', caption: null, className: 'case-log' })}
    </div>
    <p class="case-links">${linkArrow({ href: recording.href, pill: true, label: 'Watch the keynote' })}${linkArrow({ href: recording.source, pill: true, label: 'Explore the keynote project on GitHub' })}</p>
  </div>
</section>
<section class="section section--paper case-next" aria-labelledby="case-check">
  <div class="container container--narrow">
    <div class="prose">
      <h2 class="h2" id="case-check">What I'd check first in any <em>pipeline</em></h2>
      <p>Start with the rules that can quietly change what a report means: conditions repeated by mistake, filters that match nothing, and missing fallbacks. A job can finish without a single error and still have all three.</p>
      <p>${linkArrow({ label: 'How I work with enterprise data teams', href: '/consulting/' })}</p>
    </div>
  </div>
</section>
${closingLetter(ctx)}`;
}

export default [
  {
    path: '/work/',
    section: '/work/',
    title: 'Work',
    description: 'Work by Will West: five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a Glendale coffee shop.',
    bodyClass: 'page-work',
    render: workIndex,
  },
  {
    path: '/work/domo-ai-pipeline-audit/',
    ogType: 'article',
    section: '/work/',
    title: 'Domo AI Pipeline Audit at Domopalooza 2026',
    description: 'At Domopalooza 2026, Will West audited mortgage pipelines with Claude Code and the Domo API: 25 fixes across 5 pipelines, zero errors applying the changes.',
    bodyClass: 'page-work page-case',
    render: caseStudy,
  },
];
