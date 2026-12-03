// /book/ (clean design, Dec 2026; prototype v3/clean, copy to the COPY-V4 standard).
//
//   1 Hero   dark, under the transparent header: the h1 with its accent word and the deck; an
//            arch photo of Will at work with his headshot in a circle (decorative; the caption is
//            the photo's own). No salutation and no name chip (ruling C1).
//   2 Form   paper: the project note on a white card; "What happens next" beside it. After
//            "Email this to Will", client/book.js opens the mailto draft and shows the sent panel
//            under the form: the draft should be open in the email app; for webmail or a laptop
//            with no mail app, "Copy message" (subject and body) and the address to paste it to.
//            No network call: the panel only copies text to the clipboard.
//
// Ruling C1: no eyebrows; the two terms are plain notes, said once. Every fact comes from
// src/data (facts policy); only wording is set here.
import { html, attrs } from '../lib/html.mjs';
import { callLabel } from '../data/site.mjs';
import { accent, button, field, notes, radioCards, selectField, textareaField } from '../components/ui.mjs';
import { caption, decoPhoto } from '../components/sections.mjs';
import { phoenixClock } from '../components/shell.mjs';

const COPY = {
  h1: accent("Tell me what you're trying to build.", 'build.'),
  deck: "A line or two about the project and what's in the way is enough to start.",
  instruction: "Fill this in and your email app opens a draft to send me. That's how we set up the call.",
  deadline: 'You get a fixed quote in writing within 24 hours. I read every message myself.',
  sent: {
    title: accent('Check your email app for the draft.', 'draft.'),
    send: 'It should have opened there. Send it and it comes straight to me.',
    alt: 'Nothing opened, or you use email in a browser? Copy the message and paste it into any email to',
  },
  next: accent('What happens next', 'next'),
  terms: {
    'fixed-price': { title: 'No surprise invoices.', body: 'We agree on scope and price in writing before work starts.' },
    'day-one': { title: 'Day one of every build is refundable.', body: "If the first day isn't what you want, stop there and get your first payment back." },
  },
};

// Partner intake (v2.1 referral addendum): when the topic is a partner, client/book.js shows that
// partner's optional questions and adds the answers to the email, whose subject names the partner
// so Will can register the referral. Each group ships hidden and disabled (a disabled fieldset's
// answers never reach the draft); nothing is stored or sent anywhere but the mailto draft.
const INTAKE = {
  'blue-finch': {
    note: 'Attach your last processing statement to the email before you send it.',
    fields: [
      { kind: 'field', id: 'bf-business', name: 'business_type', label: 'Type of business' },
      { kind: 'field', id: 'bf-sales', name: 'card_sales', label: 'Monthly card sales, roughly' },
      { kind: 'field', id: 'bf-processor', name: 'processor', label: 'Current card processor' },
    ],
  },
  'go-ai': {
    fields: [
      { kind: 'select', id: 'ga-industry', name: 'industry', label: 'Industry', options: ['Bank', 'Credit union', 'Healthcare', 'Insurance', 'Other'] },
      { kind: 'field', id: 'ga-staff', name: 'staff', label: 'Staff who would use it', inputmode: 'numeric' },
      { kind: 'textarea', id: 'ga-first', name: 'first_job', label: 'What should the AI do first?' },
      { kind: 'textarea', id: 'ga-limits', name: 'limits', label: 'Any regulator or policy limits?' },
    ],
  },
  clearsquare: {
    fields: [
      { kind: 'field', id: 'cs-tools', name: 'tools', label: 'Tools you use (Domo or other)' },
      { kind: 'field', id: 'cs-deadline', name: 'deadline', label: 'Deadline' },
      { kind: 'checks', id: 'cs-need', name: 'need', label: 'What you need', options: ['Dashboards', 'Data pipelines', 'Analysts', 'A part-time data lead'] },
    ],
  },
};

function intakeField(f) {
  if (f.kind === 'select') {
    return selectField({ id: f.id, name: f.name, label: f.label, options: [{ value: '', label: 'Choose one' }, ...f.options.map((o) => ({ value: o, label: o }))] });
  }
  if (f.kind === 'textarea') return textareaField({ id: f.id, name: f.name, label: f.label, rows: 2, className: 'field--wide' });
  if (f.kind === 'checks') {
    return radioCards({ id: f.id, name: f.name, legend: f.label, type: 'checkbox', columns: 2, className: 'field--wide bk-checks', options: f.options.map((o) => ({ value: o, title: o })) });
  }
  return field({ id: f.id, name: f.name, label: f.label, inputmode: f.inputmode ?? null });
}

function partnerIntake(ctx) {
  return ctx.data.partners.filter((p) => INTAKE[p.slug]).map((p) => {
    const intake = INTAKE[p.slug];
    return html`<fieldset class="bk-partner" data-book-partner="${p.slug}" data-partner-name="${p.name}" aria-describedby="${`bk-partner-${p.slug}-note`}" hidden disabled>
      <legend class="bk-partner__legend">A few ${p.name} questions</legend>
      <p class="form-note bk-partner__note" id="${`bk-partner-${p.slug}-note`}">All optional. ${intake.note ?? 'Answer what you can.'}</p>
      <div class="bk-partner__fields">${intake.fields.map(intakeField)}</div>
    </fieldset>`;
  });
}

function bookingForm(ctx) {
  const email = ctx.site.email;
  const emailAction = {
    label: 'Email this to Will',
    variant: ctx.site.bookingUrl ? 'outline' : 'primary',
    size: 'lg',
    attrs: { 'data-bottom-bar-yield': true },
  };
  return html`<form class="bk-form" id="project-note" tabindex="-1" method="dialog" data-book-form aria-labelledby="book-title">
    ${ctx.site.bookingUrl ? null : html`<p class="bk-instruction">${COPY.instruction}</p>`}
    <fieldset class="bk-fields" data-book-fields disabled>
      <legend class="visually-hidden">Project details</legend>
      ${field({ id: 'book-name', name: 'name', label: 'Name', autocomplete: 'name' })}
      ${field({ id: 'book-email', name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
      ${field({ id: 'book-company', name: 'company', label: 'Company', autocomplete: 'organization' })}
      ${selectField({ id: 'book-topic', name: 'topic', label: 'Topic', options: [{ value: '', label: 'Choose a topic' }, ...ctx.data.bookingTopics] })}
      ${partnerIntake(ctx)}
      ${textareaField({ id: 'book-build', name: 'build', label: 'What are you trying to build?', rows: 3, className: 'field--wide' })}
      ${textareaField({ id: 'book-blocker', name: 'blocker', label: "What's in the way so far?", rows: 3, className: 'field--wide' })}
    </fieldset>
    <div class="bk-action">
      ${button({ ...emailAction, type: 'submit', attrs: { ...emailAction.attrs, 'data-book-submit': true, hidden: true } })}
      ${button({ ...emailAction, href: `mailto:${email}`, attrs: { ...emailAction.attrs, 'data-book-plain': true } })}
      <p class="bk-deadline">${COPY.deadline}</p>
    </div>
    <div role="status" aria-atomic="true">
      <p class="form-note bk-error" data-book-error hidden>For a longer draft, copy your answers into an email to <a href="mailto:${email}">${email}</a>.</p>
    </div>
  </form>`;
}

// Shown by client/book.js after "Email this to Will": the copy fallback for webmail and for
// computers with no email app. Focus moves to it; the status line announces each copy.
function sentPanel(ctx) {
  const email = ctx.site.email;
  const c = COPY.sent;
  return html`<div class="bk-sent" id="book-sent" tabindex="-1" role="region" aria-labelledby="book-sent-title" data-book-sent hidden>
    <h2 class="h3 bk-sent__title" id="book-sent-title">${c.title}</h2>
    <p class="bk-sent__send">${c.send}</p>
    <p class="bk-sent__alt">${c.alt} <strong class="bk-sent__address" data-book-address>${email}</strong>.</p>
    <label class="visually-hidden" for="book-sent-text">Your message, with its subject line</label>
    <textarea class="input bk-sent__text" id="book-sent-text" rows="8" readonly data-book-sent-text></textarea>
    <div class="bk-sent__actions">
      ${button({ label: 'Copy message', variant: 'primary', icon: null, attrs: { 'data-book-copy': true } })}
      <button class="bk-sent__quiet" type="button" data-book-copy-address>Copy the address</button>
    </div>
    <p class="bk-sent__status" role="status" aria-live="polite" data-book-copy-status></p>
  </div>`;
}

function margin(ctx) {
  const order = ['fixed-price', 'day-one'];
  const terms = order.map((key) => ctx.data.guarantees.find((g) => g.key === key)).filter(Boolean)
    .map((g) => ({ title: COPY.terms[g.key].title, body: COPY.terms[g.key].body }));
  return html`<aside class="bk-margin" aria-labelledby="book-next" data-reveal>
    <h2 class="h3" id="book-next">${COPY.next}</h2>
    ${notes(terms)}
    <p class="bk-local">${phoenixClock(ctx)}<br>${ctx.site.replyNote}</p>
  </aside>`;
}

// Will at work between customer meetings in Tokyo (proof.mjs `transit`, caption kept), with his
// headshot in a circle. Decorative: the page text is the same without it.
function heroPhoto(ctx) {
  const photo = (ctx.data.photos || []).find((p) => p.key === 'transit');
  if (!photo) return null;
  const shot = ctx.data.headshot;
  return html`<figure class="bk-hero__photo">
    <div class="bk-hero__frame">
      ${decoPhoto(photo, { className: 'arch bk-hero__arch', sizes: '(min-width: 64em) 420px, (min-width: 40em) 40vw, 90vw' })}
      ${shot ? html`<div class="photo-circle bk-hero__face" data-deco aria-hidden="true"><img ${attrs({ src: shot.src, alt: '', width: shot.width, height: shot.height, decoding: 'async' })}></div>` : null}
    </div>
    <figcaption class="caption bk-hero__caption">${caption(photo.caption)}</figcaption>
  </figure>`;
}

export default {
  path: '/book/',
  bottomBar: false,
  title: callLabel(),
  description: 'Set up a 20-minute call with Will West, or email quotes@willwest.dev for a written, fixed quote within 24 hours.',
  render(ctx) {
    return html`<section class="bk-hero hero-under on-dark" aria-labelledby="book-title">
      <div class="container bk-hero__grid">
        <header class="bk-opening">
          <h1 class="h1 bk-title" id="book-title">${COPY.h1}</h1>
          <p class="lede bk-deck">${COPY.deck}</p>
          ${ctx.site.bookingUrl ? button({ label: 'Pick a time', href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } }) : null}
        </header>
        ${heroPhoto(ctx)}
      </div>
    </section>
    <section class="section section--paper bk-body" aria-label="Project note">
      <div class="container bk-grid">
        <div class="bk-card">${bookingForm(ctx)}${sentPanel(ctx)}</div>
        ${margin(ctx)}
      </div>
    </section>`;
  },
};
