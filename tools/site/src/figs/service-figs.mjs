// The seven service-page hero figures (ART-DIRECTION.md 13.4). Pure functions: no DOM, no three.js,
// no import from src/data (the words come in on `service.fig`, photos and prices through ctx.data).
// Each returns one static <figure class="sfig sfig--<kind>"> with the drawing on a graph-paper
// .plate and its caption (8.17) under it. Labels are HTML (selectable, and never scaled by a
// viewBox, so they keep their size at every width); lines are CSS borders or small inline SVG
// marks in the ink language of the scope: 1px ink, Franklin 14px labels, mono annotations, ONE red
// markup per figure. Every figure has a wide and a tall layout, switched by container queries in
// 51-services.css (.sfig is the query container), so the same markup serves cols 7–12 at 1440,
// the full-width figure on tablets and the phone column.
//
//   serviceFigure(ctx, service)  the figure servicePage() puts in the hero, or null when there is
//                                nothing to ship (a WS5 stub marked data-stub, a missing photo)
//   figureScenes(service, ctx)   the three.js scenes the figure asks for: only once WS5's figure
//                                carries its .fx-host[data-fx] (until then the static SVG is the
//                                complete design and the page loads no fx boot)
//
// 01 websites 'page-markup'     the Third Strand capture with callouts A–D (B is the red one)
// 02 FDE 'stack'                where the work sits: six ruled bands, red bracket "I hit these early"
// 03 agents 'workflow'          an example workflow; red dashed bracket over the steps an agent takes
// 04 SaaS 'bricks'              src/figs/bricks.mjs (WS5) on a night plate, scene 'bricks'
// 05 training 'seats'           src/figs/seats.mjs (WS5) with the tier rows, scene 'room'
// 06 hackathons 'judging-sheet' an example score sheet, red ring on "Fund next"
// 07 consulting 'two-weeks'     ten weekday cells, four phase bars, the final cell outlined red

import { html, attrs, nobreak } from '../lib/html.mjs';
import { bricksFigure } from './bricks.mjs';
import { seatsFigure } from './seats.mjs';

const cls = (...parts) => parts.filter(Boolean).join(' ');

// figcaption: a plain sentence, or { lead, text } whose first phrase is set in ink (8.17).
function caption(cap) {
  if (!cap) return null;
  if (typeof cap === 'string') return html`<figcaption class="sfig__caption">${cap}</figcaption>`;
  return html`<figcaption class="sfig__caption"><b>${cap.lead}</b> ${cap.text}</figcaption>`;
}

function plate(kind, body, cap) {
  return html`<figure ${attrs({ class: `sfig sfig--${kind}`, 'data-figure': kind })}>
  <div class="sfig__plate plate">${body}</div>
  ${caption(cap)}
</figure>`;
}

// <picture>: AVIF (with the small AVIF in the srcset when there is one) and the JPEG fallback,
// width/height always set so the box is reserved (CLS 0). The hero figure is above the fold on
// desktop, so it loads eagerly; the H1 stays the LCP element.
function picture(img, { className, sizes }) {
  const avif = img.srcAvif
    ? img.srcAvifSmall && img.srcAvifSmallWidth
      ? `${img.srcAvifSmall} ${img.srcAvifSmallWidth}w, ${img.srcAvif} ${img.width}w`
      : img.srcAvif
    : null;
  return html`<picture>${avif ? html`<source ${attrs({ type: 'image/avif', srcset: avif, sizes: avif.includes(' ') ? sizes : null })}>` : null}<img ${attrs({
    class: className, src: img.src, alt: img.alt || '', width: img.width, height: img.height, decoding: 'async',
  })}></picture>`;
}

// --- 01 a page, marked up ------------------------------------------------------------------------
// The callout boxes sit on the capture by percentage, measured on third-strand-1024 (1024 x 640;
// 51-services.css .mkup__box--a…d and .mkup__lead--a…d hold the numbers): A the "See the menu"
// button (the menu board is one tap away), B the hero "Order ahead" button, C the "Directions"
// button, D the string lights the seasonal theme redraws by date (third-strand/preview.html
// LIGHT_THEMES). `edge` says which band the label sits in on the wide layout. Wide: each label
// sits in a band above or below the capture at the end of a 1px leader. Tall (phones): the
// letters sit on the capture and the key is a list under it.
const EDGE = { A: 'bottom', B: 'bottom', C: 'top', D: 'top' };

function pageMarkup(ctx, service) {
  const f = service.fig;
  const work = ctx && ctx.data && ctx.data.workBySlug ? ctx.data.workBySlug(f.work) : null;
  const img = work && work.image;
  if (!img) return null;
  const notes = f.callouts.map((n) => ({ ...n, k: n.key.toLowerCase(), edge: EDGE[n.key] || 'top' }));
  const body = html`<div class="mkup">
    <div class="mkup__frame">
      ${picture(img, { className: 'mkup__img', sizes: '(min-width: 1440px) 590px, (min-width: 1024px) 42vw, (min-width: 768px) 88vw, 100vw' })}
      ${notes.map((n) => html`<span ${attrs({ class: cls('mkup__box', `mkup__box--${n.k}`, n.red && 'is-red'), 'aria-hidden': 'true' })}><span class="mkup__pin">${n.key}</span></span><span ${attrs({ class: cls('mkup__lead', `mkup__lead--${n.k}`, `mkup__lead--${n.edge}`, n.red && 'is-red'), 'aria-hidden': 'true' })}></span>`)}
    </div>
    <ol class="mkup__notes" role="list">
      ${notes.map((n) => html`<li ${attrs({ class: cls('mkup__note', `mkup__note--${n.k}`, `mkup__note--${n.edge}`, n.red && 'is-red') })}><span class="mkup__k">${n.key}</span> <span class="mkup__label">${n.label}</span></li>`)}
    </ol>
  </div>`;
  return plate('markup', body, f.caption);
}

// --- 02 where the work sits ----------------------------------------------------------------------
// Six ruled bands, listed top to bottom as drawn. The red bracket spans `from`…`to` (by label);
// the ink tag sits on the bottom band. Wide: the bands in a column, the bracket and its label in
// a right margin on the bands' own grid rows (data-from / data-to are 1-based rows). Tall: the
// bracket becomes a red left rule on the bracketed bands, its label a key line under the stack.
function stack(ctx, service) {
  const f = service.fig;
  const from = f.bands.indexOf(f.bracket.from);
  const to = f.bands.indexOf(f.bracket.to);
  if (from < 0 || to < from) throw new Error(`service-figs: bracket ${f.bracket.from}…${f.bracket.to} not in the bands`);
  const last = f.bands.length - 1;
  const body = html`<div class="stk" data-bands="${f.bands.length}">
    <ul class="stk__bands" role="list">
      ${f.bands.map((b, i) => html`<li ${attrs({ class: cls('stk__band', i >= from && i <= to && 'is-hit', i === last && 'is-base') })}><span class="stk__name">${b}</span>${i === last ? html`<span class="stk__tag">${f.tag}</span>` : null}</li>`)}
    </ul>
    <p class="stk__bracket" data-from="${from + 1}" data-to="${to + 1}"><span class="stk__bracket-label">${f.bracket.label}</span></p>
  </div>`;
  return plate('stack', body, f.caption);
}

// --- 03 an example workflow, marked up -----------------------------------------------------------
// Five steps in order; `decide` is the step a person keeps (a diamond with a double ink outline
// and the ink label "A person decides"). The red dashed bracket covers every other step: one run
// over the steps before the decision and one over the steps after it; its label is set once,
// over the first run. Wide: the steps in a row of boxes joined by arrows. Tall: the shapes in a
// column joined by arrows down, the labels to their right.
const ARROW_RIGHT = html`<svg class="wf__arrow wf__arrow--right" viewBox="0 0 20 10" width="20" height="10" aria-hidden="true" focusable="false"><path d="M0 5h18M13.5 1 18 5l-4.5 4" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
const ARROW_DOWN = html`<svg class="wf__arrow wf__arrow--down" viewBox="0 0 10 20" width="10" height="20" aria-hidden="true" focusable="false"><path d="M5 0v18M1 13.5 5 18l4-4.5" fill="none" stroke="currentColor" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
const DIAMOND = html`<svg class="wf__diamond" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M50 1 99 50 50 99 1 50Z" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="M50 9 91 50 50 91 9 50Z" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;

function workflow(ctx, service) {
  const f = service.fig;
  const n = f.steps.length;
  const d = f.decide;
  if (!(d >= 1 && d <= n)) throw new Error(`service-figs: decide step ${d} is not one of the ${n} steps`);
  const body = html`<div class="wf" data-steps="${n}">
    <p class="wf__agent">${f.agentLabel}</p>
    <ol class="wf__steps" role="list">
      ${f.steps.map((label, i) => {
        const no = i + 1;
        const decide = no === d;
        // a bracket run starts on step 1 (it covers the steps before the decision) and on the
        // step after the decision (it covers the rest)
        const run = decide ? null : no === 1 && d > 1 ? d - 1 : no === d + 1 ? n - d : null;
        return html`<li ${attrs({ class: cls('wf__step', decide ? 'wf__step--decide' : 'wf__step--agent', run && 'starts-run'), 'data-run': run })}>
          ${no > 1 ? html`${ARROW_RIGHT}${ARROW_DOWN}` : null}
          ${run ? html`<span class="wf__run" aria-hidden="true"></span>` : null}
          <span class="wf__shape" aria-hidden="true">${decide ? DIAMOND : null}<span class="wf__no">${no}</span></span>
          <span class="wf__label">${label}</span>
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
      <p class="jsheet__head"><span class="jsheet__title">${head}</span><span class="jsheet__sub">Judging sheet</span></p>
      <!-- QA: on the narrowest phones the four columns may not fit; the sheet then scrolls inside the plate (data-qa-ignore), never the page. -->
      <div class="jsheet__scroll" data-qa-ignore="overflow">
        <table class="jsheet__table">
          <caption class="visually-hidden">${head}: an example judging sheet with empty scores</caption>
          <thead><tr>${f.columns.map((c, i) => html`<th ${attrs({ scope: 'col', class: cls(i > 0 && 'jsheet__score', c === f.ring && 'is-ringed') })}>${c === f.ring ? html`<span class="jsheet__ringed">${c}${RING}</span>` : c}</th>`)}</tr></thead>
          <tbody>
            ${f.teams.map((t) => html`<tr><th scope="row">${t}</th>${f.columns.slice(1).map(() => html`<td class="jsheet__blank"><span class="jsheet__line"></span></td>`)}</tr>`)}
          </tbody>
        </table>
      </div>
    </div>
  </div>`;
  return plate('sheet', body, f.caption);
}

// --- 07 two weeks, drawn as a plan ---------------------------------------------------------------
// Two weeks of five weekday cells. The four phases take equal widths (2.5 days each), so each week
// holds exactly two: its bar track is split in halves. The final cell holds the two deliverables
// and is outlined in red. Wide: two rows of five cells, each over its bar track. Tall (phones):
// each week is a vertical list of its five days, the bars as left rules beside them.
const DAYS = [['M', 'Mon'], ['T', 'Tue'], ['W', 'Wed'], ['T', 'Thu'], ['F', 'Fri']];

function twoWeeks(ctx, service) {
  const f = service.fig;
  if (f.phases.length !== 4) throw new Error('service-figs: the two-week plan draws four phases, two per week');
  const week = (w) => {
    const phases = f.phases.slice((w - 1) * 2, w * 2);
    return html`<div class="twk__week twk__week--${w}">
      <p class="twk__wk">Week ${w}</p>
      <ol class="twk__days" role="list">
        ${DAYS.map(([ini, full], i) => {
          const last = w === 2 && i === DAYS.length - 1;
          return html`<li ${attrs({ class: cls('twk__day', last && 'is-last') })}><span class="twk__ini"><span class="twk__short" aria-hidden="true">${ini}</span><span class="twk__full">${full}</span></span>${last ? html`<ul class="twk__out" role="list">${f.out.map((o) => html`<li>${nobreak(o)}</li>`)}</ul>` : null}</li>`;
        })}
      </ol>
      <ol class="twk__bars" role="list" start="${(w - 1) * 2 + 1}">
        ${phases.map((p) => html`<li class="twk__bar"><span class="twk__phase">${p}</span></li>`)}
      </ol>
    </div>`;
  };
  const body = html`<div class="twk">${week(1)}${week(2)}</div>`;
  return plate('weeks', body, f.caption);
}

// --- WS5 figures ---------------------------------------------------------------------------------
// bricks and seats come from WS5's modules. While either is a Phase 0 stub (data-stub), the hero
// shows no figure rather than an empty plate (PHASE0.md: never ship a stub).
const isStub = (markup) => /\bdata-stub=/.test(String(markup));

// 04: the bricks on a night plate (51-services.css paints the plate; the caption sits on paper).
function bricks(ctx, service) {
  const fig = bricksFigure({ surface: 'night', caption: service.fig.caption, className: 'sfig-bricks' });
  return isStub(fig) ? null : fig;
}

// 05: the 200 seats with the three tier rows (they link to the cost block on this page).
function seats(ctx, service) {
  const fig = seatsFigure(ctx, { tiers: true, href: '#cost', caption: service.fig.caption, className: 'sfig-seats' });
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

/** The three.js scenes a service page needs: the figure's scene once its markup has a host for it. */
export function figureScenes(service, ctx = null) {
  const scene = SCENES[service.figure];
  if (!scene) return [];
  const fig = service.figure === 'bricks' ? bricks(ctx, service) : seats(ctx, service);
  return fig && new RegExp(`data-fx="${scene}"`).test(String(fig)) ? [scene] : [];
}
