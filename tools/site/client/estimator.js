// The estimator is local to /pricing/. Price data and option labels are projected
// from pricing.mjs by the generator. Native rate tables work without this module.
import { decimalUnits } from '../src/lib/decimal-units.mjs';
import { MAILTO_LIMIT } from './mailto.js';

const dollars = (n) => '$' + n.toLocaleString('en-US');
// An open-ended rate label reads as a starting price: '$100+/yr' -> 'From $100/yr'.
const fromLabel = (label) => String(label).replace(/^(\$[\d,]+)\+(\/[a-z]+)?$/, (_, amount, unit = '') => `From ${amount}${unit}`);

// The App MVP is billed by the week from a starting rate (model.rate). The scope answers pick a
// length inside its published timeline; the estimate is that length times the starting rate,
// shown as a "from" price. Unanswered or unsure factors widen the length, never the rate.
function mvpEstimate(model, answers, offers) {
  let low = 0;
  let high = 0;
  const factors = [];
  for (const key of ['systems', 'security', 'users']) {
    const value = answers[key];
    const points = model[key];
    const input = model.inputs.find((input) => input.name === key);
    if (!value || value === 'unsure') {
      const amounts = Object.keys(input.options).filter((option) => option !== 'unsure').map((option) => points[option]);
      low += Math.min(...amounts);
      high += Math.max(...amounts);
      if (value === 'unsure') factors.push([key === 'systems' ? 'Systems undecided' : 'Review undecided', 'May add time']);
    } else {
      low += points[value];
      high += points[value];
      factors.push([input.options[value], points[value] ? 'Adds time' : 'Included']);
    }
  }
  const rate = `${dollars(model.rate)}/wk`;
  if (factors.length) factors.unshift(['Weekly rate', `From ${rate}`]);
  const over = low > model.phasePoints;
  const weeks = (points) => model.weeks.find((band) => band.maxPoints === null || points <= band.maxPoints).weeks;
  const first = weeks(low);
  const last = weeks(high);
  const unsure = ['goal', 'systems', 'security'].filter((key) => answers[key] === 'unsure').length;
  const sprintFirst = over || answers.goal === 'unsure' || unsure >= 2;
  const sprint = offers.find((r) => r.key === model.sprintKey);
  const partner = offers.find((r) => r.key === model.partnerKey);
  const reason = over ? 'to split this build into phases' : 'to test the open questions on your data';
  const span = model.maxWeeks - model.minWeeks;
  const position = (n) => (span > 0 ? (n - model.minWeeks) / span * 100 : 0) + '%';
  return {
    price: `From ${dollars(model.rate * first)}`,
    time: over ? `${model.maxWeeks}+ weeks, best split into phases` : first === last ? `About ${first} weeks, from ${rate}` : `${first}–${last} weeks, from ${rate}`,
    advice: sprintFirst ? `Start with an ${sprint.offer} (${sprint.priceLabel}) ${reason}.` : 'The number of weeks depends on how many systems it connects to, the security review, and who will use it.',
    after: answers.after === 'partner' ? `After launch: ${partner.offer}, ${partner.priceLabel}.` : '',
    span: over ? null : [position(first), position(last)],
    factors,
  };
}

function wireEstimator(form) {
  const { model, panels, rooms } = JSON.parse(form.dataset.prcModel);
  const find = (selector) => form.querySelector(selector);
  const part = (name) => find(`[data-prc-${name}]`);
  const { service, offer, email, note } = form.elements;
  const people = find('#prc-people');
  const groups = [...form.querySelectorAll('.radio-group')];
  const send = part('send');
  const mailbox = `mailto:${form.dataset.prcMailbox}`;
  const rateTabs = document.querySelector('#rates [role="tablist"]');
  const activeTab = () => rateTabs.querySelector('[aria-selected="true"]');
  let step = 0;
  let populatedService;
  let edited = false;
  let checkEmail = false;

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

  function setOffers(preferred = offer.value) {
    const rows = panel()?.rows || [];
    offer.replaceChildren(...rows.map((r) => new Option(r.offer, r.key, false, r.key === model.pricingKey)));
    if (rows.some((row) => row.key === preferred)) offer.value = preferred;
    populatedService = service.value;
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

  function invalid(message, control, errorId) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-errormessage', errorId);
    document.getElementById(errorId).textContent = message;
    return false;
  }

  function clearResult(message, control) {
    for (const name of ['name', 'price', 'time', 'advice', 'after']) showText(name, '');
    showFactors();
    part('result').hidden = true;
    part('deadline').hidden = true;
    showText('error', '');
    return invalid(message, control, 'prc-scope-issue');
  }

  function refresh(sending = false) {
    send.href = mailbox;
    part('plain').hidden = true;
    if (populatedService !== service.value) {
      setOffers();
      showStep();
    }
    for (const field of form.querySelectorAll('[aria-invalid="true"]')) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-errormessage');
    }
    showText('scope-error', '');
    const current = panel();
    const training = service.value === 'ai-training';
    let row = current?.rows.find((r) => r.key === offer.value);
    const isMvp = row?.key === model.pricingKey;
    part('questions').hidden = !isMvp;
    const count = training ? decimalUnits(people.value, 0) : null;
    if (training) {
      if (!Number.isSafeInteger(count) || !people.validity.valid || count < 1 || count > rooms[rooms.length - 1].seats) {
        return clearResult(`Enter a whole group size from 1 to ${people.max}.`, people);
      }
      const room = rooms.find((r) => count <= r.seats);
      row = current.rows.find((r) => r.key === room.key);
    }
    if (!row) return clearResult('Choose a service and offer.', current ? offer : service);

    const scope = [`Service: ${service.selectedOptions[0].label}`, `Offer: ${row.offer}`];
    let estimate = { price: fromLabel(row.priceLabel), time: row.timeline, advice: row.blurb };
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
    if (training) scope.push(`People in the session: ${count}`);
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
      part('point').setAttribute('cx', estimate.span[0]);
      part('point').setAttribute('visibility', estimate.span[0] === estimate.span[1] ? 'visible' : 'hidden');
    }
    part('deadline').hidden = current.slug === 'partners';
    scope.push(`Estimate: ${estimate.price}`);
    if (part('time').textContent) scope.push(estimate.time);
    if (isMvp) scope.push(estimate.advice);
    if (estimate.after) scope.push(estimate.after);
    const reply = email.value.trim();
    if (!email.validity.valid || reply.length > email.maxLength || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reply)) {
      if (sending || checkEmail) return invalid('Enter an email I can reply to.', email, 'prc-issue');
      return false;
    }
    if (note.value.length > note.maxLength) {
      return invalid(`Keep project notes to ${note.maxLength} characters.`, note, 'prc-issue');
    }
    if (note.value.trim()) scope.push('', 'Project notes:', note.value.trim());
    scope.push('', `Reply to: ${reply}`);
    const body = scope.join('\n').replace(/\r\n?|\n/g, '\r\n');
    try {
      const draft = `${mailbox}?subject=${encodeURIComponent('Quote request: ' + row.offer)}&body=${encodeURIComponent(body)}`;
      if (draft.length >= MAILTO_LIMIT) {
        part('plain').hidden = false;
        return invalid('Shorten your project notes or email me directly below.', note, 'prc-issue');
      }
      send.href = draft;
    } catch {
      return invalid('Retype the incomplete character in your project notes.', note, 'prc-issue');
    }
    return true;
  }

  function syncRateTab() {
    const tab = activeTab();
    if (!edited && service.value !== tab.dataset.service) {
      service.value = tab.dataset.service;
      refresh();
    }
    part('switch').hidden = service.value === tab.dataset.service;
    part('switch').querySelector('.btn__label').textContent = `Estimate ${tab.textContent.trim()}`;
  }

  function onEdit() {
    edited = true;
    refresh();
    syncRateTab();
  }
  // WebKit can focus the enclosing main on label mousedown, scrolling the
  // choice out from under the pointer before its native click is delivered.
  part('questions').addEventListener('mousedown', (event) => {
    const label = event.target.closest('label.radio-card');
    if (event.button !== 0 || !label || event.target === label.control) return;
    event.preventDefault();
    label.control.focus({ preventScroll: true });
  });
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  email.addEventListener('blur', () => {
    checkEmail = Boolean(email.value);
    refresh();
  });
  part('switch').addEventListener('click', () => {
    service.value = activeTab().dataset.service;
    onEdit();
    service.focus();
  });
  new MutationObserver(syncRateTab).observe(rateTabs, {
    subtree: true, attributes: true, attributeFilter: ['aria-selected'],
  });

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
    checkEmail = true;
    if (refresh(true)) return;
    event.preventDefault();
    form.querySelector('[aria-invalid="true"]')?.focus();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send.click();
  });

  // Keep the scope with its history entry, including WebKit fragment entries
  // that lose native controls. Leave contact details to native form restoration.
  addEventListener('pagehide', () => {
    history.replaceState({ ...history.state, pricingSelection: {
      service: service.value, offer: offer.value, people: people.value, edited, step,
      answers: model.inputs.map(({ name }) => form.elements.namedItem(name).value),
    } }, '');
  });
  function restore() {
    const saved = history.state?.pricingSelection;
    if (saved && panels.some((p) => p.slug === saved.service)) {
      service.value = saved.service;
      edited = saved.edited;
      people.value = saved.people;
      if (populatedService !== saved.service) {
        setOffers(saved.offer);
      } else if (panel().rows.some((row) => row.key === saved.offer)) offer.value = saved.offer;
      model.inputs.forEach(({ name, options }, index) => {
        const value = saved.answers?.[index];
        if (Object.hasOwn(options, value)) form.elements.namedItem(name).value = value;
      });
      step = Math.max(0, Math.min(saved.step || 0, groups.length - 1));
      showStep();
    }
    syncRateTab();
    refresh();
  }
  part('result').tabIndex = -1;
  restore();
  // Some engines restore native field values after pageshow has fired.
  addEventListener('pageshow', () => setTimeout(restore, 0));
  form.hidden = false;
  document.querySelector('[data-prc-fallback]').hidden = true;
}

const form = document.getElementById('prc-estimator');
if (form) wireEstimator(form);
