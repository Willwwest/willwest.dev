import { html } from '../lib/html.mjs';
import { callLabel } from '../data/site.mjs';
import { button, field, notes, selectField, textareaField } from '../components/ui.mjs';
import { signoff } from '../components/sections.mjs';
import { phoenixClock } from '../components/shell.mjs';

function bookingForm(ctx) {
  const email = ctx.site.email;
  const emailAction = {
    label: 'Email this to Will',
    variant: ctx.site.bookingUrl ? 'outline' : 'primary',
    size: 'lg',
    attrs: { 'data-bottom-bar-yield': true },
  };
  return html`<form class="bk-form" id="project-note" tabindex="-1" method="dialog" data-book-form aria-labelledby="book-title">
    ${ctx.site.bookingUrl ? null : html`<p class="bk-instruction">To arrange a call, send me the draft that opens in your email app.</p>`}
    <fieldset class="bk-fields" data-book-fields disabled>
      <legend class="visually-hidden">Project details</legend>
      ${field({ id: 'book-name', name: 'name', label: 'Name', autocomplete: 'name' })}
      ${field({ id: 'book-email', name: 'email', label: 'Email', type: 'email', autocomplete: 'email' })}
      ${field({ id: 'book-company', name: 'company', label: 'Company', autocomplete: 'organization' })}
      ${selectField({ id: 'book-topic', name: 'topic', label: 'Topic', options: [{ value: '', label: 'Choose a topic' }, ...ctx.data.bookingTopics] })}
      ${textareaField({ id: 'book-build', name: 'build', label: 'What are you trying to build?', rows: 3, className: 'field--wide' })}
      ${textareaField({ id: 'book-blocker', name: 'blocker', label: 'What has blocked it so far?', rows: 3, className: 'field--wide' })}
    </fieldset>
    <div class="bk-action">
      ${button({ ...emailAction, type: 'submit', attrs: { ...emailAction.attrs, 'data-book-submit': true, hidden: true } })}
      ${button({ ...emailAction, href: `mailto:${email}`, attrs: { ...emailAction.attrs, 'data-book-plain': true } })}
      <p class="bk-deadline">A written, fixed quote comes back within 24 hours, and I read every message myself.</p>
    </div>
    <div role="status" aria-atomic="true">
      <p class="form-note bk-error" data-book-error hidden>For a longer draft, copy your answers into an email to <a href="mailto:${email}">${email}</a>.</p>
    </div>
  </form>`;
}

function margin(ctx) {
  const fixed = ctx.data.guaranteesFor().find((term) => term.key === 'fixed-price');
  const checkpoint = ctx.data.guarantees.find((term) => term.key === 'day-one');
  return html`<aside class="bk-margin" aria-labelledby="book-next">
    <h2 class="h3" id="book-next">What happens next</h2>
    ${notes([fixed, { title: `${checkpoint.title} on every build`, body: checkpoint.body }])}
    <p class="bk-local meta">${phoenixClock(ctx)}<br>${ctx.site.replyNote}</p>
  </aside>`;
}

export default {
  path: '/book/',
  title: callLabel(),
  description: 'Set up a 20-minute call with Will West, or email quotes@willwest.dev for a written, fixed quote within 24 hours.',
  render(ctx) {
    return html`<section class="bk-letter section container grid--12" aria-labelledby="book-title">
      <header class="bk-opening letter__inner">
        <p class="letter__salutation">To whoever owns the problem,</p>
        <h1 class="h1 letter__title" id="book-title">Tell me what you're trying to build.</h1>
        <p class="lede letter__deck">Send a line about the project and what has blocked it so far.</p>
        ${signoff(ctx, { lead: ctx.site.name, line: null })}
        ${ctx.site.bookingUrl ? button({ label: 'Pick a time', href: ctx.bookHref(), variant: 'primary', attrs: { 'data-bottom-bar-yield': true } }) : null}
      </header>
      ${bookingForm(ctx)}
      ${margin(ctx)}
    </section>`;
  },
};
