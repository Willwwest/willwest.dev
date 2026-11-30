// Field Notes 13.11. The dated career and the undated Tokyo photograph are
// independent records within the same ledger.
import { html } from '../lib/html.mjs';
import { logoStrip, meta } from '../components/ui.mjs';
import { caption, closingLetter, picture, signoff, workCard } from '../components/sections.mjs';
import { record } from '../data/proof.mjs';

function front(ctx) {
  const { portrait } = ctx.data;
  return html`<header class="container grid--12 abt-hero">
    <div class="abt-hero__opening">
      ${meta('About')}
      <h1 class="h1">${record.title}</h1>
      <p class="lede">${record.lead}</p>
    </div>
    <figure class="abt-hero__portrait">
      ${picture(portrait, { eager: true, sizes: '(min-width: 90em) 592px, (min-width: 48em) 42vw, 100vw' })}
      <figcaption class="caption">${caption(portrait.caption)}
        ${meta(ctx.data.logosNote, { as: 'span', className: 'abt-hero__source' })}
      </figcaption>
    </figure>
    <div class="abt-hero__copy">
      <p>${record.background}</p>
      ${signoff(ctx)}
    </div>
  </header>`;
}

function practice() {
  return html`<section class="container grid--12 abt-practice" aria-labelledby="practice-title">
    <p class="abt-practice__number"><span class="poster">${record.numeral}</span> ${meta('people', { as: 'span' })}</p>
    <div class="abt-practice__copy">
      <h2 class="h2" id="practice-title">${record.practice.title}</h2>
      <p>${record.practice.body}</p>
      <p>${record.practice.training}</p>
    </div>
  </section>`;
}

function careerLedger({ career, careerFieldPhoto }) {
  return html`<section class="container grid--12 abt-career" aria-labelledby="career-title">
    <h2 class="h2 abt-career__heading" id="career-title">Career</h2>
    <ol class="abt-career__roles" role="list">
      ${career.map(({ era, title, body, photo }) => html`<li class="abt-role">
        <div class="abt-role__copy">
          ${meta(era)}
          <h3 class="h3">${title}</h3>
          <p class="abt-role__body">${body}</p>
        </div>
        <figure class="abt-role__photo">
          ${picture(photo, { sizes: '(min-width: 64em) 240px, (min-width: 48em) 208px, 240px' })}
          <figcaption class="caption">${caption(photo.caption, { lead: false })}</figcaption>
        </figure>
      </li>`)}
    </ol>
    <figure class="abt-career__field">
      ${picture(careerFieldPhoto, { sizes: '216px' })}
      <figcaption class="caption">${caption(careerFieldPhoto.caption, { lead: false })}</figcaption>
    </figure>
  </section>`;
}

function stories(data) {
  const keynote = data.workBySlug('domopalooza-keynote-build');
  const podcast = data.workBySlug('governed-agents-podcast');
  const options = { variant: 'plain', quietLinks: true };
  return html`<section class="section section--band section--tight abt-media" aria-labelledby="recordings-title">
    <div class="container grid--12">
      <header class="abt-media__header">
        <h2 class="h2" id="recordings-title">Keynote and podcast</h2>
        ${meta(data.logosNote)}
      </header>
      ${workCard({ ...keynote, summary: null }, options)}
      ${workCard(podcast, options)}
    </div>
  </section>`;
}

function skillsList(skills) {
  return html`<section class="container grid--12 abt-skills" aria-labelledby="skills-title">
    <h2 class="h2" id="skills-title">Skills</h2>
    ${skills.map(({ label, items }) => html`<div class="abt-skills__group">
      <h3 class="h3">${label}</h3>
      <ul class="meta" role="list">${items.map(item => html`<li>${item}</li>`)}</ul>
    </div>`)}
  </section>`;
}

export default {
  path: '/about/',
  title: 'About',
  description: 'Will West came to engineering through sales, at Milwaukee Tool and Turo, then built a 67-person AI delivery practice from zero at Domo.',
  render(ctx) {
    const { logos, industries, logosNote, skills } = ctx.data;
    return html`${front(ctx)}${practice()}${careerLedger(ctx.data)}${stories(ctx.data)}${skillsList(skills)}
      <section class="container abt-credits" aria-labelledby="credits-title">
        ${logoStrip(logos, { industries, note: logosNote, label: "Who I've built for", id: 'credits-title' })}
      </section>${closingLetter(ctx)}`;
  },
};
