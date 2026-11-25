// Build stubs: one honest placeholder for every route the shell already links to, so links,
// tools/qa and check_search.py stay green while later sprints build the real pages.
//
// Rules (build.mjs and check_search.py enforce them):
//   - every stub is noindex, carries <meta name="build-status" content="stub"> and stays out of
//     the sitemap;
//   - a real page module with the same path replaces its stub automatically: just add the page
//     module, no need to edit this file (delete the entry here when convenient);
//   - `check_search.py --release` (and --live, in the production workflow) fails while any stub
//     remains, so none can ship.
//
// Content comes only from src/data (facts policy, REDESIGN.md §2). Each stub states its headline,
// one or two lines from the data and a real next step (book, price, or a page that exists).

import { html } from '../lib/html.mjs';
import { button, serviceCard } from '../components/ui.mjs';
import { services, partners } from '../data/index.mjs';

// intro: extra lines under the lede (narrow column). body: wide content such as a card grid.
function shell(ctx, { eyebrow, headline, lede, intro = null, body = null, primary, secondary = null }) {
  return html`<section class="section page-stub" aria-labelledby="stub-title">
  <div class="container stack stack--xl">
    <div class="stack page-stub__head">
      <p class="eyebrow">${eyebrow}</p>
      <h1 class="h1" id="stub-title">${headline}</h1>
      ${lede ? html`<p class="lede">${lede}</p>` : null}
      ${intro}
    </div>
    <div class="cluster page-stub__actions">
      ${button({ variant: 'primary', ...primary, attrs: { 'data-bottom-bar-yield': true } })}
      ${secondary ? button({ variant: 'ghost', ...secondary }) : null}
    </div>
    ${body}
    <p class="eyebrow eyebrow--live page-stub__status">Full page in build</p>
  </div>
</section>`;
}

const stub = (path, title, description, render) => ({ path, title, description, noindex: true, stub: true, render });
const pricingLink = { label: 'See what it costs', href: '/pricing/' };

const serviceStubs = (services) =>
  services
    .filter((s) => s.url.startsWith('/services/'))
    .map((s) =>
      stub(s.url, s.name, `${s.headline} ${s.subline}`, (ctx) => {
        const from = ctx.data.fromPrice(s.slug);
        return shell(ctx, {
          eyebrow: s.name,
          headline: s.headline,
          lede: s.subline,
          intro: html`<p class="page-stub__text">${s.summary}</p>${from ? html`<p class="page-stub__meta">${from}</p>` : null}`,
          primary: { label: s.cta.label, href: s.cta.href },
          secondary: pricingLink,
        });
      }),
    );

const partnerStubs = (partners) =>
  partners.map((p) =>
    stub(`/partners/${p.slug}/`, `${p.name} partnership`, p.subline, (ctx) =>
      shell(ctx, {
        eyebrow: `Partner · ${p.category}`,
        headline: p.headline,
        lede: p.subline,
        primary: { label: p.cta.label, href: p.cta.href },
        secondary: { label: 'All partners', href: '/partners/' },
      }),
    ),
  );

export default [
  stub('/services/', 'Services', 'Seven services, each with a fixed quote within 24 hours.', (ctx) =>
    shell(ctx, {
      eyebrow: 'Services',
      headline: 'Pick the work. Get a quote.',
      lede: 'Seven services. A written, fixed quote within 24 hours.',
      body: html`<div class="grid grid--3 page-stub__grid">${ctx.data.services.map((s) => serviceCard(s, { level: 2, priceLabel: ctx.data.fromPrice(s.slug) }))}</div>`,
      primary: { label: 'Book a call', href: ctx.bookHref() },
      secondary: pricingLink,
    }),
  ),
  ...serviceStubs(services),
  stub('/replace/', 'Replace SaaS', 'Replace per-seat SaaS with one custom app you own.', (ctx) => {
    const s = ctx.data.serviceBySlug('saas-replacement');
    return shell(ctx, {
      eyebrow: 'Replace SaaS',
      headline: s.headline,
      lede: s.subline,
      intro: html`<p class="page-stub__text">${s.summary}</p>`,
      primary: { label: 'Book a call', href: ctx.bookHref('saas-replacement') },
      secondary: { label: 'See the service', href: s.url },
    });
  }),
  stub('/work/', 'Work', 'Agents, apps and training built in production.', (ctx) =>
    shell(ctx, {
      eyebrow: 'Work',
      headline: 'Work that shipped.',
      lede: ctx.data.workNote,
      primary: { label: 'Read the pipeline audit', href: '/work/domo-ai-pipeline-audit/' },
      secondary: { label: 'Book a call', href: ctx.bookHref() },
    }),
  ),
  stub('/partners/', 'Partners', 'Payments, private inference and BI through our partners.', (ctx) =>
    shell(ctx, {
      eyebrow: 'Partners',
      headline: 'The partner bench.',
      body: html`<ul class="grid grid--3 page-stub__grid" role="list">${ctx.data.partners.map((p) => html`<li class="card">
  <p class="eyebrow card__eyebrow">${p.category}</p>
  <h2 class="h3 card__title">${p.name}</h2>
  <p class="card__text">${p.subline}</p>
  <a class="link-arrow card__link" href="/partners/${p.slug}/">${p.name} partnership</a>
</li>`)}</ul>`,
      primary: { label: 'Book a call', href: ctx.bookHref() },
    }),
  ),
  ...partnerStubs(partners),
  stub('/training/', 'Training & hackathons', 'Hands-on AI training for teams of 10 to 200, plus hackathon hosting.', (ctx) =>
    shell(ctx, {
      eyebrow: 'Training & hackathons',
      headline: ctx.data.trainingIntro.headline,
      lede: ctx.data.trainingIntro.subline,
      intro: html`<p class="page-stub__text">${ctx.data.trainingIntro.proof}</p>`,
      primary: { label: 'Book a training call', href: ctx.bookHref('ai-training') },
      secondary: { label: 'Hackathon hosting', href: '/services/hackathons/' },
    }),
  ),
  stub('/about/', 'About', 'Will West: applied AI and forward deployed engineering, based in Phoenix.', (ctx) =>
    shell(ctx, {
      eyebrow: 'About',
      headline: ctx.site.name,
      lede: `${ctx.site.role}. Based in ${ctx.site.location}.`,
      intro: html`<p class="page-stub__text">${ctx.site.footerTagline}</p>`,
      primary: { label: 'Book a call', href: ctx.bookHref() },
      secondary: { label: 'See the work', href: '/work/' },
    }),
  ),
  stub('/book/', 'Book a call', 'Book a 20-minute call or email quotes@willwest.dev for a fixed quote within 24 hours.', (ctx) =>
    shell(ctx, {
      eyebrow: 'Book a call',
      headline: 'Book a 20-min call.',
      lede: 'Send a line about the project. A written, fixed quote follows within 24 hours.',
      intro: html`<p class="page-stub__meta">${ctx.site.replyNote}</p>`,
      primary: { label: `Email ${ctx.site.email}`, href: `mailto:${ctx.site.email}?subject=${encodeURIComponent('Book a 20-min call')}` },
      secondary: pricingLink,
    }),
  ),
];
