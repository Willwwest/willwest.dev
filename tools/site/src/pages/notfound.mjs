import { html, attrs } from '../lib/html.mjs';
import { icon, meta } from '../components/ui.mjs';
import { lostmapFigure, lostPlaces } from '../figs/lostmap.mjs';

export default {
  path: '/404.html',
  title: 'Not found',
  description: 'Find the home page, services, prices or a call with Will West if the address is old or mistyped.',
  noindex: true,
  scenes: ['lost'],
  render(ctx) {
    return html`<section class="section container grid--12 nf-map" aria-labelledby="nf-title">
      <header class="nf-intro">
        ${meta('Not found')}
        <h1 class="h1" id="nf-title">This page isn't on the map.</h1>
        <p class="lede">The address may be old or mistyped. These are the places people usually mean.</p>
      </header>
      <div class="nf-plate" data-bottom-bar-yield>${lostmapFigure(ctx)}</div>
      <ul class="idx idx--compact nf-places" role="list">
        ${lostPlaces(ctx).map(({ key, label, href }) => html`<li class="idx__item">
          <a ${attrs({ class: 'idx__row', href, 'data-place': key, 'data-bottom-bar-yield': key === 'call' })}><span class="idx__name">${label}</span>${icon('arrow')}</a>
        </li>`)}
      </ul>
    </section>`;
  },
};
