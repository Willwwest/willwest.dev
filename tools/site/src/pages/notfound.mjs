// The 404 page in the clean design: a dark hero under the header, the field map on a light
// rounded card, and the four ruled routes back into the site. No scene (the map is static) and
// no "Not found" eyebrow (ruling C1).
import { html, attrs } from '../lib/html.mjs';
import { accent, icon } from '../components/ui.mjs';
import { lostmapFigure, lostPlaces } from '../figs/lostmap.mjs';

export default {
  path: '/404.html',
  title: 'Not found',
  description: 'Find the home page, services, prices or a call with Will West if the address is old or mistyped.',
  noindex: true,
  render(ctx) {
    return html`<section class="section section--ground hero-under nf-map" aria-labelledby="nf-title">
      <div class="container nf-map__grid">
        <header class="nf-intro">
          <h1 class="h1" id="nf-title">${accent("This page isn't on the map.", 'map.')}</h1>
          <p class="lede">The link may be old or mistyped. Here is where most people meant to go.</p>
        </header>
        <div class="nf-plate on-light" data-bottom-bar-yield>${lostmapFigure(ctx, { scene: false })}</div>
        <ul class="idx idx--compact nf-places" role="list">
          ${lostPlaces(ctx).map(({ key, label, href }) => html`<li class="idx__item">
            <a ${attrs({ class: 'idx__row', href, 'data-place': key, 'data-bottom-bar-yield': key === 'call' })}><span class="idx__name">${label}</span>${icon('arrow')}</a>
          </li>`)}
        </ul>
      </div>
    </section>`;
  },
};
