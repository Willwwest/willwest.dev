// The estimator is local to /pricing/. Price data and option labels are projected
// from pricing.mjs by the generator. Native rate tables work without this module.
const dollars = (n) => '$' + n.toLocaleString('en-US');
const rounded = (n) => dollars(Math.round(n / 500) * 500);

function mvpEstimate(model, answers, offers) {
  let low = model.base;
  let high = model.base;
  let known = 0;
  const factors = [];
  for (const key of ['systems', 'security', 'users']) {
    const value = answers[key];
    const costs = model[key];
    if (!value || value === 'unsure') {
      low += Math.min(...Object.values(costs));
      const upper = Math.max(...Object.values(costs));
      high += upper;
      if (value === 'unsure') factors.push([key === 'systems' ? 'Systems undecided' : 'Review undecided', 'Up to +' + dollars(upper)]);
    } else {
      low += costs[value];
      high += costs[value];
      known++;
      const input = model.inputs.find((input) => input.name === key);
      factors.push([input.options[value], costs[value] ? '+' + dollars(costs[value]) : 'Included']);
    }
  }
  if (known === 3) high = low + model.spread;
  if (factors.length) factors.unshift(['Core build', dollars(model.base)]);
  const over = low > model.cap;
  low = Math.min(low, model.cap);
  high = Math.min(high, model.cap);
  const weeks = (amount) => model.weeks.find((band) => band.maxAdd === null || amount - model.base <= band.maxAdd).weeks;
  const first = weeks(low);
  const last = weeks(high);
  const unsure = ['goal', 'systems', 'security'].filter((key) => answers[key] === 'unsure').length;
  const sprintFirst = over || answers.goal === 'unsure' || unsure >= 2;
  const sprint = offers.find((r) => r.key === model.sprintKey);
  const partner = offers.find((r) => r.key === model.partnerKey);
  const reason = over ? 'to split this build into phases' : 'to test the open questions on your data';
  const position = (amount) => (amount - model.base) / (model.cap - model.base) * 100 + '%';
  return {
    price: over ? 'Over ' + dollars(model.cap) : low === high ? rounded(low) : rounded(low) + '–' + rounded(high),
    time: over ? 'Best split into phases' : first === last ? `About ${first} weeks` : `${first}–${last} weeks`,
    advice: sprintFirst ? `Start with an ${sprint.offer} (${sprint.priceLabel}) ${reason}.` : 'Systems, security review and who will use the software determine the build price.',
    after: answers.after === 'partner' ? `After launch: ${partner.offer}, ${partner.priceLabel}.` : '',
    span: over ? null : [position(low), position(high)],
    factors,
  };
}

function wireEstimator(form) {
  const { model, panels, rooms } = JSON.parse(form.dataset.prcModel);
  const find = (selector) => form.querySelector(selector);
  const part = (name) => find(`[data-prc-${name}]`);
  const { service, offer, email, note } = form.elements;
  const people = find('#prc-people');
  // This ruler shares its readout with an editable headcount. Mount it after the
  // standalone slider initializer so invalid typed input can clear that readout.
  const rulerTemplate = part('slider');
  rulerTemplate.replaceWith(rulerTemplate.content);
  const slider = find('#prc-seats');
  const groups = [...form.querySelectorAll('.radio-group')];
  const send = part('send');
  const mailbox = `mailto:${form.dataset.prcMailbox}`;
  let step = 0;

  // Keep typing in the email and notes fields from repeatedly announcing an
  // unchanged price or rebuilding its explanation in the status region.
  function showText(name, value) {
    const el = part(name);
    if (el.textContent !== value) el.textContent = value;
  }

  let lastFactors = '';
  function showFactors(factors = []) {
    const key = JSON.stringify(factors);
    if (key === lastFactors) return;
    lastFactors = key;
    const list = part('factors');
    list.hidden = !factors.length;
    list.replaceChildren(...factors.flatMap(([label, cost]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = cost;
      return [dt, dd];
    }));
  }

  function panel() {
    return panels.find((p) => p.slug === service.value);
  }

  function setOffers() {
    const rows = panel()?.rows || [];
    offer.replaceChildren(...rows.map((r) => new Option(r.offer, r.key, false, r.key === model.pricingKey)));
    const training = service.value === 'ai-training';
    offer.closest('.field').hidden = rows.length < 2 || training;
    part('room').hidden = !training;
    step = 0;
  }

  function showStep(focus = false) {
    const last = step === groups.length - 1;
    groups.forEach((group, i) => { group.hidden = i !== step; });
    part('step').textContent = `Scope question ${step + 1} of ${groups.length}`;
    part('back').hidden = step === 0;
    part('next').querySelector('.btn__label').textContent = last ? 'Review estimate' : 'Next question';
    if (focus) {
      const input = groups[step].querySelector(':checked') || groups[step].querySelector('input');
      // Finish the question change before the reader makes the next choice.
      // A smooth focus scroll can move a radio row during the following tap.
      input.focus({ preventScroll: true });
      input.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  function syncRuler(value) {
    slider.value = value;
    const text = value === '1' ? '1 person' : value + ' people';
    slider.setAttribute('aria-valuetext', text);
    find('#prc-seats-value').textContent = text;
  }

  function clearResult(message, control) {
    for (const name of ['name', 'price', 'time', 'advice', 'after']) showText(name, '');
    showFactors();
    part('result').hidden = true;
    part('deadline').hidden = true;
    showText('error', message);
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-errormessage', 'prc-issue');
    }
    return null;
  }

  function refresh(sending = false) {
    send.href = mailbox;
    for (const field of form.querySelectorAll('[aria-invalid="true"]')) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    }
    const current = panel();
    const training = service.value === 'ai-training';
    let row = current?.rows.find((r) => r.key === offer.value);
    const isMvp = row?.key === model.pricingKey;
    part('questions').hidden = !isMvp;
    if (training) {
      const count = people.valueAsNumber;
      if (!Number.isSafeInteger(count) || !people.validity.valid || count < 1 || count > rooms[rooms.length - 1].seats) {
        find('#prc-seats-value').textContent = '';
        return clearResult(`Enter a whole group size from 1 to ${people.max}.`, people);
      }
      syncRuler(people.value);
      const room = rooms.find((r) => count <= r.seats);
      row = current.rows.find((r) => r.key === room.key);
    }
    if (!row) return clearResult('Choose a service and offer.', current ? offer : service);

    const reply = email.value.trim();
    if ((sending || reply) && (!email.validity.valid || reply.length > email.maxLength || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply))) {
      return clearResult('Enter an email I can reply to, like name@company.com.', email);
    }
    if (note.value.length > note.maxLength) return clearResult(`Keep project notes under ${note.maxLength + 1} characters.`, note);

    const scope = [`Service: ${service.selectedOptions[0].label}`, `Offer: ${row.offer}`];
    let estimate = { price: row.priceLabel, time: row.timeline, advice: row.blurb };
    if (isMvp) {
      const answers = {};
      for (const { name, label, options } of model.inputs) {
        const checked = form.querySelector(`input[name="${name}"]:checked`);
        if (!checked) continue; // An unanswered factor widens the range.
        if (!Object.hasOwn(options, checked.value)) return clearResult('Choose one of the listed scope options.', checked);
        answers[name] = checked.value;
        scope.push(`${label} ${options[checked.value]}`);
      }
      estimate = mvpEstimate(model, answers, current.rows);
    }
    if (training) scope.push(`People in the session: ${people.valueAsNumber}`);
    part('result').hidden = false;
    showText('error', '');
    showText('name', row.offer);
    showText('price', estimate.price);
    showText('time', row.timeline === 'On request' ? '' : estimate.time);
    showText('advice', estimate.advice);
    showText('after', estimate.after || '');
    showFactors(estimate.factors);
    part('after').hidden = !estimate.after;
    part('ruler').hidden = !estimate.span;
    if (estimate.span) {
      part('span').setAttribute('x1', estimate.span[0]);
      part('span').setAttribute('x2', estimate.span[1]);
    }
    part('deadline').hidden = current.slug === 'partners';
    scope.push(`Estimate: ${estimate.price}`);
    if (part('time').textContent) scope.push(estimate.time);
    if (isMvp) scope.push(estimate.advice);
    if (estimate.after) scope.push(estimate.after);
    if (note.value.trim()) scope.push('', 'Project notes:', note.value.trim());
    scope.push('', `Reply to: ${reply}`);
    if (reply) {
      const body = scope.join('\n').replace(/\r\n?|\n/g, '\r\n');
      try {
        send.href = `${mailbox}?subject=${encodeURIComponent('Quote request: ' + row.offer)}&body=${encodeURIComponent(body)}`;
      } catch {
        // A paste at the character limit can leave an incomplete surrogate pair.
        return clearResult('Retype the incomplete character in your project notes.', note);
      }
    }
    return true;
  }

  function onEdit(event) {
    if (event.target === service) {
      setOffers();
      showStep();
    }
    if (event.target === slider) people.value = slider.value;
    refresh();
  }
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  part('back').addEventListener('click', () => {
    step = Math.max(0, step - 1);
    showStep(true);
  });
  part('next').addEventListener('click', () => {
    if (step === groups.length - 1) {
      part('result').focus();
      if (part('result').hidden) form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    step++;
    showStep(true);
  });
  send.addEventListener('click', (event) => {
    if (refresh(true)) return;
    event.preventDefault();
    form.querySelector('[aria-invalid="true"]')?.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send.click();
  });

  part('result').tabIndex = -1;
  setOffers();
  showStep();
  refresh();
  form.hidden = false;
  document.querySelector('[data-prc-fallback]').hidden = true;
  for (const comparison of document.querySelectorAll('.prc-compare')) comparison.open = false;
}

const form = document.getElementById('prc-estimator');
if (form) wireEstimator(form);
