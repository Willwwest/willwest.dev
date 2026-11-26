// The seven service-page hero figures (ART-DIRECTION.md 13.4). Pure functions: no DOM, no three.js,
// no import from src/data (the words come in on `service.fig`, the photo through ctx.data). Each
// returns one static <figure class="sfig sfig--<kind>"> with the drawing on a graph-paper .plate
// and its caption (8.17) under it. Labels are HTML (selectable, and never scaled by a viewBox, so
// they stay 13px and up at every width); lines are CSS borders or small inline SVG marks drawn in
// the ink language of the scope: 1px ink, Franklin 14px labels, mono annotations, ONE red markup.
// Every figure has a wide and a tall layout, switched by container queries in 51-services.css
// (the plate is the query container), so the same markup serves the 7–12 column at 1440, the
// full-width figure on tablets and the phone column.
//
//   serviceFigure(ctx, service)  the figure servicePage() puts in the hero, or null when the
//                                figure is a WS5 stub that must not ship (data-stub)
//   figureScenes(service)        the three.js scenes the figure asks for ([] while stubbed)
//
// 01 websites 'page-markup'     the Third Strand capture with callouts A–D (B is red)
// 02 FDE 'stack'                where the work sits: six ruled bands, red bracket "I hit these early"
// 03 agents 'workflow'          an example workflow; red dashed bracket over the steps an agent takes
// 04 SaaS 'bricks'              src/figs/bricks.mjs (WS5), night surface, scene 'bricks'
// 05 training 'seats'           src/figs/seats.mjs (WS5), tier rows, scene 'room'
// 06 hackathons 'judging-sheet' an example score sheet, red ring on "Fund next"
// 07 consulting 'two-weeks'     ten weekday cells, four phase bars, the final cell outlined red

import { html, attrs } from '../lib/html.mjs';
import { bricksFigure } from './bricks.mjs';
import { seatsFigure } from './seats.mjs';

const cls = (...parts) => parts.filter(Boolean).join(' ');

// figcaption: a plain sentence, or { lead, text } whose first phrase is set in ink (8.17).
function caption(cap) {
  if (!cap) return null;
  if (typeof cap === 'string') return html`<figcaption class="sfig__caption">${cap}</figcaption>`;
  return html`<figcaption class="sfig__caption"><span class="sfig__lead">${cap.lead}</span> ${cap.text}</figcaption>`;
}

function plate(kind, body, cap, { label = null } = {}) {
  return html`<figure ${attrs({ class: `sfig sfig--${kind}`, 'data-figure': kind, 'aria-label': label })}>
  <div class="sfig__plate plate">${body}</div>
  ${caption(cap)}
</figure>`;
}

// <picture>: AVIF (with the small AVIF in the srcset when there is one) and the JPEG fallback,
// width/height always set so the box is reserved (CLS 0).
function picture(img, { className, sizes }) {
  const avif = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  return html`<picture>${avif ? html`<source ${attrs({ type: 'image/avif', srcset: avif, sizes: avif.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className, src: img.src, alt: img.alt || '', width: img.width, height: img.height, loading: 'eager', decoding: 'async',
  })}></picture>`;
}

// --- 01 a page, marked up ------------------------------------------------------------------------
// The callout boxes and leaders sit on the capture by percentage (51-services.css .mkup__box--a…d;
// measured on third-strand-1024: A the MENU link, B the hero ORDER AHEAD button, C the DIRECTIONS
// button, D the seal the seasonal theme recolours). Wide: each label sits in a band above or below
// the capture at the end of a 1px leader. Tall (phones): the letters sit on the capture and the
// key is a list under it.
function pageMarkup(ctx, service) {
  const f = service.fig;
  const work = ctx && ctx.data && ctx.data.workBySlug ? ctx.data.workBySlug(f.work) : null;
  const img = work && work.image;
  if (!img) return null;
  const notes = f.callouts.map((n) => ({ ...n, k: n.key.toLowerCase() }));
  const body = html`<div class="mkup">
    <div class="mkup__shot">
      <div class="mkup__frame">
        ${picture(img, { className: 'mkup__img', sizes: '(min-width: 1440px) 592px, (min-width: 1024px) 42vw, (min-width: 768px) 90vw, 100vw' })}
        ${notes.map((n) => html`<span ${attrs({ class: cls('mkup__box', `mkup__box--${n.k}`, n.red && 'is-red'), 'aria-hidden': 'true' })}><span class="mkup__pin">${n.key}</span></span>`)}
      </div>
      <ol class="mkup__notes" role="list">
        ${notes.map((n) => html`<li ${attrs({ class: cls('mkup__note', `mkup__note--${n.k}`, n.red && 'is-red') })}><span class="mkup__label"><span class="mkup__k">${n.key}</span> ${n.label}</span></li>`)}
      </ol>
    </div>
  </div>`;
  return plate('markup', body, f.caption);
}

// --- 02 where the work sits ----------------------------------------------------------------------
// Six ruled bands, listed top to bottom as drawn. The red bracket spans `from`…`to` (by label);
// the ink tag points at the bottom band. Wide: bands in a column, the bracket and tag in a right
// margin, both on the bands' own grid rows so they line up exactly. Tall: the bracket becomes a
// red left rule on the bracketed bands.
function stack(ctx, service) {
  const f = service.fig;
  const from = f.bands.indexOf(f.bracket.from);
  const to = f.bands.indexOf(f.bracket.to);
  if (from < 0 || to < from) throw new Error(`service-figs: bracket ${f.bracket.from}…${f.bracket.to} not in the bands`);
  const last = f.bands.length - 1;
  const body = html`<div class="stk" data-bands="${f.bands.length}">
    <ul class="stk__bands" role="list">
      ${f.bands.map((b, i) => html`<li ${attrs({ class: cls('stk__band', `stk__band--${i + 1}`, i >= from && i <= to && 'is-hit', i === last && 'is-base') })}>${b}</li>`)}
    </ul>
    <p class="stk__bracket"><span class="stk__bracket-label">${f.bracket.label}</span></p>
    <p class="stk__tag">${f.tag}</p>
  </div>`;
  return plate('stack', body, f.caption);
}

// --- 03 an example workflow, marked up -----------------------------------------------------------
// Five steps in order; `decide` is the step a person keeps (a diamond with a double ink outline).
// The red dashed bracket covers every other step: one run over the steps before the decision and
// one over the steps after it, with its label once, over the first run.
const ARROW_RIGHT = html`<svg class="wf__arrow wf__arrow--right" viewBox="0 0 20 10" width="20" height="10" aria-hidden="true" focusable="false"><path d="M0 5h18M13.5 1 18 5l-4.5 4" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
const ARROW_DOWN = html`<svg class="wf__arrow wf__arrow--down" viewBox="0 0 10 20" width="10" height="20" aria-hidden="true" focusable="false"><path d="M5 0v18M1 13.5 5 18l4-4.5" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
const DIAMOND = html`<svg class="wf__diamond" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M50 1 99 50 50 99 1 50Z" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M50 7 93 50 50 93 7 50Z" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;

function workflow(ctx, service) {
  const f = service.fig;
  const n = f.steps.length;
  const d = f.decide;
  const body = html`<div class="wf" data-steps="${n}">
    <p class="wf__agent"><span class="wf__agent-label">${f.agentLabel}</span></p>
    <ol class="wf__steps" role="list">
      ${f.steps.map((label, i) => {
        const no = i + 1;
        const decide = no === d;
        // bracket runs: before the decision (first step starts it) and after it (step after starts it)
        const run = !decide && (no === 1 || no === d + 1) ? (no === 1 ? 'a' : 'b') : null;
        return html`<li ${attrs({
          class: cls('wf__step', decide ? 'wf__step--decide' : 'wf__step--agent', no < d && 'is-before', no > d && 'is-after', run && `starts-run starts-run--${run}`),
          'data-run-len': run === 'a' ? d - 1 : run === 'b' ? n - d : null,
        })}>
          ${no > 1 ? html`${ARROW_RIGHT}${ARROW_DOWN}` : null}
          ${run ? html`<span class="wf__run" aria-hidden="true"></span>` : null}
          <span class="wf__box">${decide ? DIAMOND : null}<span class="wf__no">${no}</span> <span class="wf__label">${label}</span></span>
          ${decide ? html`<span class="wf__decide">${f.decideLabel}</span>` : null}
        </li>`;
      })}
    </ol>
  </div>`;
  return plate('workflow', body, f.caption);
}

// --- 06 an example judging sheet -----------------------------------------------------------------
// Printout styling (8.13): a printed sheet on the plate, a real table with empty score cells.
// The head names the event from the pricing row (offer · lead time without the prep).
const RING = html`<svg class="jsheet__ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><ellipse cx="50" cy="20" rx="48" ry="17" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;

function judgingSheet(ctx, service) {
  const f = service.fig;
  const row = ctx && ctx.data && ctx.data.pricing ? ctx.data.pricing.find((p) => p.key === service.pricingKeys[0]) : null;
  const head = row ? `${row.offer} · ${String(row.timeline).replace(/\s+plus prep$/i, '')}` : service.name;
  const body = html`<div class="jsheet">
    <div class="jsheet__paper">
      <p class="jsheet__head">${head}</p>
      <!-- QA: phones keep all four columns; if a narrow plate cannot fit them the sheet scrolls inside the plate (data-qa-ignore), never the page. -->
      <div class="jsheet__scroll" data-qa-ignore="overflow">
        <table class="jsheet__table">
          <caption class="visually-hidden">${head}: an example judging sheet with empty scores</caption>
          <thead><tr>${f.columns.map((c, i) => html`<th ${attrs({ scope: 'col', class: cls(i > 0 && 'jsheet__score', c === f.ring && 'is-ringed') })}>${c === f.ring ? html`<span class="jsheet__ringed">${c}${RING}</span>` : c}</th>`)}</tr></thead>
          <tbody>
            ${f.teams.map((t) => html`<tr><th scope="row">${t}</th>${f.columns.slice(1).map(() => html`<td class="jsheet__blank"></td>`)}</tr>`)}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
  return plate('sheet', body, f.caption);
}

// --- 07 two weeks, drawn as a plan ---------------------------------------------------------------
// Ten weekday cells (two weeks of five), four phase bars at equal widths (2.5 days each), the
// final cell holding the two deliverables and outlined in red. The day letters are decoration
// (aria-hidden); the phases and the deliverables are the text.
const DAYS = [['M', 'Mon'], ['T', 'Tue'], ['W', 'Wed'], ['T', 'Thu'], ['F', 'Fri']];

function twoWeeks(ctx, service) {
  const f = service.fig;
  const cells = [];
  for (let w = 1; w <= 2; w++) {
    DAYS.forEach(([ini, full], i) => {
      const no = (w - 1) * 5 + i + 1;
      const lastCell = no === 10;
      cells.push(html`<div ${attrs({ class: cls('twk__day', `twk__day--${no}`, lastCell && 'is-last') })}>
        <span class="twk__ini" aria-hidden="true"><span class="twk__short">${ini}</span><span class="twk__full">${full}</span></span>
        ${lastCell ? html`<ul class="twk__out" role="list">${f.out.map((o) => html`<li>${o}</li>`)}</ul>` : null}
      </div>`);
    });
  }
  const body = html`<div class="twk">
    <p class="twk__wk twk__wk--1">Week 1</p>
    <p class="twk__wk twk__wk--2">Week 2</p>
    ${cells}
    <ol class="twk__phases" role="list">
      ${f.phases.map((p, i) => html`<li class="twk__phase twk__phase--${i + 1}"><span class="twk__phase-label">${p}</span></li>`)}
    </ol>
  </div>`;
  return plate('weeks', body, f.caption);
}

// --- WS5 figures ---------------------------------------------------------------------------------
// bricks and seats come from WS5's modules. While either is still a Phase 0 stub (data-stub), the
// hero shows no figure rather than an empty plate (PHASE0.md: never ship a stub).
const isStub = (markup) => /\bdata-stub=/.test(String(markup));

function bricks(ctx, service) {
  const fig = bricksFigure({ surface: 'night', className: 'sfig__ws5' });
  return isStub(fig) ? null : fig;
}

function seats(ctx, service) {
  const fig = seatsFigure(ctx, { tiers: true, className: 'sfig__ws5' });
  return isStub(fig) ? null : fig;
}

const FIGURES = {
  'page-markup': pageMarkup,
  stack,
  workflow,
  bricks,
  seats,
  'judging-sheet': judgingSheet,
  'two-weeks': twoWeeks,
};

const SCENES = { bricks: 'bricks', seats: 'room' };

/** The hero figure for a service (13.4), or null when there is none to ship yet. */
export function serviceFigure(ctx, service) {
  const draw = FIGURES[service.figure];
  if (!draw) throw new Error(`serviceFigure(): unknown figure "${service.figure}" on ${service.slug}`);
  return draw(ctx, service);
}

/** The three.js scenes a service page needs for its figure: [] for drawn figures and stubs. */
export function figureScenes(service, ctx = null) {
  const scene = SCENES[service.figure];
  if (!scene) return [];
  const fig = service.figure === 'bricks' ? bricksFigure({ surface: 'night' }) : seatsFigure(ctx, { tiers: true });
  return isStub(fig) ? [] : [scene];
}
