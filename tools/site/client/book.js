// RFC 6068 body lines use CRLF. Measure the finished URL, including UTF-8 escapes.
import { MAILTO_LIMIT } from './mailto.js';

const encodeBody = (text) => encodeURIComponent(text.replace(/\r\n?|\n/g, '\r\n'));

// The partner questions now showing (or null): its fieldset names the partner for the subject.
const shownPartner = (form) => form.querySelector('[data-book-partner]:not([hidden])');

function bookingDraft(form, recipient) {
  const lines = [];
  const data = new FormData(form);
  const done = new Set();
  for (const [name, value] of data) {
    if (!value || done.has(name)) continue;
    done.add(name);
    const control = form.elements.namedItem(name);
    if (control instanceof RadioNodeList) {
      // A checkbox group: its legend is the label, the ticked values one line.
      const legend = control[0].closest('fieldset').querySelector('legend .field__name').textContent;
      lines.push(`${legend}: ${data.getAll(name).join(', ')}`);
      continue;
    }
    const label = control.labels[0].querySelector('.field__name').textContent;
    if (control.tagName === 'TEXTAREA') {
      if (lines.length) lines.push('');
      lines.push(label, value);
    } else {
      const answer = control.tagName === 'SELECT' ? control.selectedOptions[0].label : value;
      lines.push(`${label}: ${answer}`);
    }
  }
  const partner = shownPartner(form);
  const subject = partner ? `Partner inquiry: ${partner.dataset.partnerName}` : 'Project inquiry';
  return `${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeBody(lines.join('\n'))}`;
}

// Show the chosen partner's optional questions; hide and disable the rest, so their answers
// stay out of the draft.
function syncPartner(form) {
  const topic = form.elements.namedItem('topic').value;
  for (const group of form.querySelectorAll('[data-book-partner]')) {
    const on = group.dataset.bookPartner === topic;
    group.hidden = !on;
    group.disabled = !on;
  }
}

// Count from the end of the answer, using the same UTF-8 and newline costs as the link.
function shorteningHint(value, excess) {
  let removed = 0;
  for (const char of Array.from(value).reverse()) {
    excess -= encodeBody(char).length;
    removed++;
    if (excess <= 0) return `To fit the email link, cut about ${removed} ${removed === 1 ? 'character' : 'characters'} from this answer.`;
  }
  return 'To fit the email link, shorten this answer and the other long answers.';
}

function initBooking(form) {
  const plain = form.querySelector('[data-book-plain]');
  const error = form.querySelector('[data-book-error]');
  const topic = form.elements.namedItem('topic');
  const requested = new URLSearchParams(location.search).get('topic');
  const navigation = performance.getEntriesByType('navigation')[0];
  if (navigation?.type !== 'back_forward' && requested && Array.from(topic.options).some((option) => option.value === requested)) {
    topic.value = requested;
  }

  let invalid = null;
  function validateDraft(submit = false) {
    const draft = bookingDraft(form, plain.href);
    const excess = draft.length - MAILTO_LIMIT + 1;
    let longest = null;
    if (excess > 0) {
      let largestCost = 0;
      for (const field of form.querySelectorAll('input:enabled:not([type="checkbox"]), textarea:enabled')) {
        const cost = encodeBody(field.value).length;
        if (cost > largestCost) {
          longest = field;
          largestCost = cost;
        }
      }
    }
    if (invalid && invalid !== longest) {
      invalid.removeAttribute('aria-invalid');
      document.getElementById(invalid.id + '-error').textContent = '';
    }
    invalid = longest;
    error.hidden = excess <= 0;
    if (longest) {
      // The field component already connects this message through aria-describedby.
      document.getElementById(longest.id + '-error').textContent = shorteningHint(longest.value, excess);
      longest.setAttribute('aria-invalid', 'true');
      if (submit) longest.focus();
    }
    return excess > 0 ? null : draft;
  }

  // Recheck on submit for autofill and history restoration without an input event.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const draft = validateDraft(true);
    if (draft) window.location.assign(draft);
  });
  form.addEventListener('input', () => validateDraft());
  topic.addEventListener('change', () => {
    syncPartner(form);
    validateDraft();
  });
  form.querySelector('[data-book-fields]').disabled = false;
  syncPartner(form);
  form.querySelector('[data-book-submit]').hidden = false;
  plain.hidden = true;
}

const booking = document.querySelector('[data-book-form]');
if (booking) initBooking(booking);
