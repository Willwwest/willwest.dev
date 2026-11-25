// Home. Week 1: the hero only (the other sections in REDESIGN.md §7 arrive in Week 2).
//
// The hero works in two modes:
//  - static (no WebGL, Save-Data, reduced motion, or before the scene loads): .hero-nodes is a
//    tidy grid of service-coloured chips inside the "control panel" (.hero__panel);
//  - live: the controlroom scene renders into .hero-fx, sets html.fx, and moves each
//    <a data-node> over its node with el.style.transform (styles/60-fx.css, fx builder).
// The <h1> is the LCP element in both modes.

import { html, attrs } from '../lib/html.mjs';

const HERO = {
  eyebrow: 'Applied AI & forward deployed engineering',
  headline: 'Your business, running itself.',
  subline: 'Agents, apps and training that cut cost in weeks, not quarters.',
  primary: 'Book a 20-min call',
  secondary: { label: 'See what it costs', href: '/pricing/' },
};

function hero(ctx) {
  const copy = { ...HERO, ...pick(ctx.site.hero) };
  const services = ctx.data.services || [];
  return html`<section class="hero" data-fx-scope aria-labelledby="hero-title">
  <div class="container hero__inner">
    <div class="hero__copy">
      <p class="eyebrow hero__eyebrow">${copy.eyebrow}</p>
      <h1 class="display hero__title" id="hero-title">${copy.headline}</h1>
      <p class="lede hero__lede">${copy.subline}</p>
      <div class="hero__ctas">
        <a class="btn btn--primary hero__cta" href="${ctx.bookHref()}" data-bottom-bar-yield>${copy.primary}</a>
        <a class="btn btn--ghost hero__cta" href="${copy.secondary.href}">${copy.secondary.label}</a>
      </div>
    </div>
    <div class="hero__panel">
      <div class="fx-host hero-fx" data-fx="controlroom" aria-hidden="true"></div>
      <p class="eyebrow eyebrow--live hero__panel-label" aria-hidden="true">${services.length} services online</p>
      <nav class="hero-nodes" aria-label="Services">
        ${services.map((s) => html`<a ${attrs({ class: 'hero-node', href: s.url, 'data-node': s.slug, 'data-service': s.slug, 'data-color': s.color })}><span class="hero-node__dot" aria-hidden="true"></span><span class="hero-node__label">${s.short || s.name}</span></a>`)}
      </nav>
    </div>
  </div>
</section>`;
}

// site.hero (content data) may override the copy; its CTA hrefs are ignored on purpose:
// Book goes through ctx.bookHref() so site.bookingUrl is honoured everywhere.
function pick(h) {
  if (!h) return {};
  const out = {};
  if (h.headline) out.headline = h.headline;
  if (h.subline) out.subline = h.subline;
  if (h.primary && h.primary.label) out.primary = h.primary.label;
  if (h.secondary && h.secondary.label && h.secondary.href) out.secondary = { label: h.secondary.label, href: h.secondary.href };
  return out;
}

export default {
  path: '/',
  title: 'Will West — Applied AI & forward deployed engineering',
  description:
    'Agents, apps, websites and AI training that cut cost in weeks, not quarters. Forward deployed engineering from Phoenix, with fixed quotes within 24 hours.',
  scenes: ['controlroom'],
  opsMeter: true,
  bodyClass: 'page-home',
  render(ctx) {
    return hero(ctx);
  },
};
