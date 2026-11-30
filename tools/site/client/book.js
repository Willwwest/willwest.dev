// RFC 6068 body lines use CRLF. Measure the finished URL, including UTF-8 escapes.
const MAILTO_LIMIT = 1800;

function bookingDraft(form, recipient) {
  const lines = [];
  for (const [name, value] of new FormData(form)) {
    if (!value) continue;
    const control = form.elements.namedItem(name);
    const label = control.labels[0].querySelector('.field__name').textContent;
    if (control.tagName === 'TEXTAREA') {
      if (lines.length) lines.push('');
      lines.push(label, value);
    } else {
      const answer = name === 'topic' ? control.selectedOptions[0].label : value;
      lines.push(`${label}: ${answer}`);
    }
  }
  const body = lines.join('\n').replace(/\r\n?|\n/g, '\r\n');
  return `${recipient}?subject=${encodeURIComponent('Project inquiry')}&body=${encodeURIComponent(body)}`;
}

function initBooking(form) {
  const plain = form.querySelector('[data-book-plain]');
  const error = form.querySelector('[data-book-error]');
  const topic = form.elements.namedItem('topic');
  const requested = new URLSearchParams(location.search).get('topic');
  if (requested && Array.from(topic.options).some((option) => option.value === requested)) {
    topic.value = requested;
  }

  // No transport or storage. Build the draft anew on submit so restored and
  // autofilled fields are included even without an input event.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const draft = bookingDraft(form, plain.href);
    error.hidden = draft.length < MAILTO_LIMIT;
    if (error.hidden) window.location.assign(draft);
  });
  form.addEventListener('input', () => {
    if (!error.hidden) error.hidden = bookingDraft(form, plain.href).length < MAILTO_LIMIT;
  });
  form.querySelector('[data-book-fields]').disabled = false;
  form.querySelector('[data-book-submit]').hidden = false;
  plain.hidden = true;
}

const booking = document.querySelector('[data-book-form]');
if (booking) initBooking(booking);
