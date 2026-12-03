// About (clean design, Dec 2026; copy to the COPY-V4 standard).
//
//   1 Hero (dark, under the header)  h1 with its accent, deck, background, sign-off; the Tokyo
//                                    customer session (proof.mjs `workshop`, its own caption) in the
//                                    arch, with the Milwaukee Tool sales floor as a circle. Not the
//                                    Domopalooza portrait: home's hero already leads with it.
//   2 Practice (paper)               the 67 numeral beside the Domo practice
//   3 Career (cream)                 one rounded card per role, photo on top
//   4 Keynote and podcast (night)    two cards; the podcast carries its tape
//   5 Skills and credits (paper)     skill pills, then the one centred logo wall
//   6 Letter                         sections.mjs closingLetter() (the Logisteed photo)
//
// Ruling C1: no eyebrow, no dateline above a role title (the years follow it), the logos note
// said once. Facts come from src/data/proof.mjs; the wording below is page copy, facts unchanged.
// Styles: styles/62-about.css.
import { html } from '../lib/html.mjs';
import { accent, logoStrip, linkArrow } from '../components/ui.mjs';
import { caption, closingLetter, decoPhoto, metaParts, picture, signoff, workCard } from '../components/sections.mjs';
import { record } from '../data/proof.mjs';

const COPY = {
  h1: accent(record.title, 'sales.'),
  deck: "Discovery calls, executive meetings, a quota to hit. That's why I can help you decide what's worth building before anyone writes code.",
  background: "Teams in regulated industries have been burned by tools that demoed well and then couldn't go live. So I spend the first sessions with their data and security people.",
  signoffLine: 'A fixed quote in writing within 24 hours, and day one of every build is refundable.',
  practice: {
    label: 'people on the delivery team I built at Domo',
    title: accent(record.practice.title, 'zero.'),
    body: 'Within a year it had an engineering team of twenty and a Center of Excellence of forty-seven. I set the five-phase delivery plan, the standard every build had to meet, and the bar for who we hired.',
    training: 'Those teams run the work today. Several hundred more people came through the training under them, across departments and inside customer companies.',
  },
  career: {
    title: accent("Where I've worked", 'worked'),
    // Plainer role lines, keyed by title. Same facts as proof.mjs career.
    body: {
      '#1 U.S. Sales Representative': 'I grew a 250-account distributor territory by 130%, to more than $1M a year. It taught me to read what a buyer needs and what their team will actually use.',
      'Host Success Team Lead': 'I led nine to thirteen Host Success Managers, who looked after the largest book of accounts in the company.',
      'Data Analyst': "I led the company-wide move from Salesforce and Tableau to Domo, and built the Redshift data logic underneath it.",
      'Senior Technical Consultant': 'I built custom apps, and the connectors that link them to other systems, for large accounts on fixed-deadline contracts.',
      'Director of AI Ecosystems': "I built the forward-deployed practice: engineers who worked inside large customers' own systems and put AI live there.",
    },
  },
  media: accent('Keynote and podcast', 'podcast'),
  skills: accent('The tools I use', 'tools'),
  credits: accent("Who I've built for", 'built'),
};

// The full-size frame of a career photo (proof.mjs fullSrc), for a shape larger than its card.
const full = (ph) => ph && { ...ph, src: ph.fullSrc || ph.src, width: ph.fullWidth || ph.width, height: ph.fullHeight || ph.height, srcAvifSmall: null, srcAvif: null };

function hero(ctx) {
  const { portrait, career, photos } = ctx.data;
  const lead = photos.find((p) => p.key === 'workshop') || portrait;
  const sales = career.find((r) => r.era.includes('Milwaukee'))?.photo;
  return html`<section class="section section--ground hero-under abt-hero" aria-labelledby="about-title">
  <div class="container abt-hero__grid">
    <div class="abt-hero__copy">
      <h1 class="h1 abt-hero__title" id="about-title">${COPY.h1}</h1>
      <p class="lede abt-hero__deck">${COPY.deck}</p>
      <p class="abt-hero__body">${COPY.background}</p>
      ${signoff(ctx, { line: COPY.signoffLine, className: 'abt-hero__signoff' })}
    </div>
    <figure class="abt-hero__photo">
      <div class="arch abt-hero__arch" data-parallax="-0.05">${picture(lead, { eager: true, sizes: '(min-width: 64em) 480px, (min-width: 48em) 46vw, 100vw' })}</div>
      ${sales ? decoPhoto(full(sales), { className: 'photo-circle abt-hero__circle', sizes: '240px', parallax: 0.05 }) : null}
      <figcaption class="caption abt-hero__caption">${caption(lead.caption)}</figcaption>
    </figure>
  </div>
</section>`;
}

function practice() {
  const c = COPY.practice;
  return html`<section class="section section--paper abt-practice" aria-labelledby="practice-title">
  <div class="container abt-practice__grid">
    <p class="abt-practice__figure" data-reveal><span class="poster abt-practice__numeral">${record.numeral}</span> <span class="abt-practice__label">${c.label}</span></p>
    <div class="abt-practice__copy" data-reveal>
      <h2 class="h2" id="practice-title">${c.title}</h2>
      <p>${c.body}</p>
      <p>${c.training}</p>
    </div>
  </div>
</section>`;
}

function careerCards(career) {
  const c = COPY.career;
  return html`<section class="section section--cream abt-career" aria-labelledby="career-title">
  <div class="container">
    <h2 class="h2 abt-career__title" id="career-title">${c.title}</h2>
    <ol class="abt-roles" role="list">
      ${career.map(({ era, title, body, photo }) => html`<li class="abt-role" data-reveal>
        <figure class="abt-role__photo">
          <div class="abt-role__frame">${picture(photo, { sizes: '(min-width: 64em) 380px, (min-width: 40em) 46vw, 100vw' })}</div>
          <figcaption class="caption abt-role__caption">${caption(photo.caption, { lead: false })}</figcaption>
        </figure>
        <div class="abt-role__body">
          <h3 class="abt-role__title">${title}</h3>
          <p class="meta abt-role__era">${metaParts(era.split(' · '))}</p>
          <p class="abt-role__text">${c.body[title] || body}</p>
        </div>
      </li>`)}
    </ol>
  </div>
</section>`;
}

// The podcast as a strip of tape: 00:00 to its length (decorative; its meta says the minutes).
function tape(minutes) {
  const ticks = Array.from({ length: Math.floor(minutes / 5) + 1 }, (_, i) => Math.round(((i * 5) / minutes) * 1000) / 10);
  const end = `${String(minutes).padStart(2, '0')}:00`;
  return html`<div class="tape abt-media__tape" aria-hidden="true">
    <svg class="tape__svg" width="100%" height="34" focusable="false">
      <line class="tape__base" x1="0" x2="100%" y1="8" y2="8"/>
      ${ticks.map((t) => html`<line class="tape__tick" x1="${t}%" x2="${t}%" y1="2" y2="8"/>`)}
      <line class="tape__tick" x1="100%" x2="100%" y1="0" y2="8"/>
      <text class="tape__time" x="0" y="28">00:00</text>
      <text class="tape__time" x="100%" y="28" text-anchor="end">${end}</text>
    </svg>
  </div>`;
}

function recordings(data) {
  const keynote = data.workBySlug('domopalooza-keynote-build');
  const podcast = data.workBySlug('governed-agents-podcast');
  return html`<section class="section section--night abt-media" aria-labelledby="recordings-title">
  <div class="container">
    <h2 class="h2 abt-media__title" id="recordings-title">${COPY.media}</h2>
    <div class="abt-media__grid">
      <div class="abt-media__cell" data-reveal>${workCard(keynote, { variant: 'lead', image: data.photos.find((p) => p.key === 'keynote'), sizes: '(min-width: 64em) 600px, 100vw', className: 'abt-media__card' })}</div>
      <div class="abt-media__cell" data-reveal>${workCard(podcast, { variant: 'plain', extra: tape(podcast.minutes || 39), className: 'abt-media__card abt-media__card--pod' })}</div>
    </div>
  </div>
</section>`;
}

function skillsAndCredits({ skills, logos, industries, logosNote }) {
  return html`<section class="section section--paper abt-skills" aria-labelledby="skills-title">
  <div class="container">
    <div class="abt-skills__grid">
      <h2 class="h2 abt-skills__title" id="skills-title">${COPY.skills}</h2>
      ${skills.map(({ label, items }) => html`<div class="abt-skills__group" data-reveal>
        <h3 class="abt-skills__label">${label}</h3>
        <ul class="abt-skills__pills" role="list">${items.map((item) => html`<li class="abt-skills__pill">${item}</li>`)}</ul>
      </div>`)}
    </div>
    <div class="abt-credits">
      ${logoStrip(logos, { industries, note: logosNote, label: COPY.credits, id: 'credits-title' })}
    </div>
    <p class="abt-credits__more">${linkArrow({ label: 'See the work', href: '/work/', pill: true })}</p>
  </div>
</section>`;
}

export default {
  path: '/about/',
  title: 'About',
  description: 'Will West came to engineering through sales, at Milwaukee Tool and Turo, then built a 67-person AI delivery practice from zero at Domo.',
  bodyClass: 'page-about',
  render(ctx) {
    return html`${hero(ctx)}
${practice()}
${careerCards(ctx.data.career)}
${recordings(ctx.data)}
${skillsAndCredits(ctx.data)}
${closingLetter(ctx)}`;
  },
};
