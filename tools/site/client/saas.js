// /replace/ measures the visitor's subscriptions. Currency arithmetic stays in whole cents.
import { decimalUnits } from '../src/lib/decimal-units.mjs';

function readInput(input, places, message) {
  const value = input.valueAsNumber;
  let units = null;
  if (Number.isFinite(value) && value >= Number(input.min)) {
    units = decimalUnits(input.value, places);
    // The email and readout use a Number too, so it must refer to the same decimal amount as the form.
    if (units !== decimalUnits(String(value), places)) units = null;
  }
  const invalid = units === null && (input.value !== '' || input.validity.badInput);
  input.setAttribute('aria-invalid', String(invalid));
  const error = document.getElementById(input.id + '-error');
  const correction = invalid ? message : '';
  if (error.textContent !== correction) error.textContent = correction;
  return units;
}

function dollars(cents) {
  const whole = (cents / 100n).toLocaleString('en-US');
  const fraction = cents % 100n;
  return '$' + whole + (fraction ? '.' + String(fraction).padStart(2, '0') : '');
}

function mount(calculator) {
  const count = calculator.querySelector('[name="tools"]');
  const spend = calculator.querySelector('[name="monthly"]');
  const amount = calculator.querySelector('[data-saas-annual]');
  const basis = calculator.querySelector('[data-saas-basis]');
  const email = calculator.querySelector('[data-saas-email]');
  const empty = amount.textContent;
  const status = calculator.querySelector('[data-saas-status]');
  let previousCount = null;
  let announcementTimer;

  function announce(message) {
    clearTimeout(announcementTimer);
    announcementTimer = setTimeout(() => {
      if (status.textContent !== message) status.textContent = message;
    }, 600);
  }

  function update() {
    const tools = readInput(count, 0, 'Enter a whole number of tools, at least one.');
    const cents = readInput(spend, 2, 'Enter a dollar amount of zero or more, to the nearest cent.');
    if (tools === null || cents === null) {
      const corrections = [count, spend].map(input => document.getElementById(input.id + '-error').textContent).filter(Boolean);
      announce(corrections.join(' ') || (previousCount === null ? '' : 'Estimate cleared. ' + empty + '.'));
      delete calculator.dataset.tools;
      delete calculator.dataset.monthly;
      amount.textContent = empty;
      basis.hidden = true;
      basis.textContent = '';
      email.hidden = true;
      email.removeAttribute('href');
      return;
    }

    const monthly = spend.valueAsNumber;
    if (calculator.dataset.tools === String(tools) && calculator.dataset.monthly === String(monthly)) return;
    previousCount = tools;
    const monthlyLabel = dollars(BigInt(cents));
    const annualLabel = dollars(BigInt(cents) * 12n);
    const { price, timeline } = calculator.dataset;
    const body = [
      "I'd like to review this SaaS replacement estimate.",
      '',
      'Tools under review: ' + tools.toLocaleString('en-US'),
      'Total monthly spend: ' + monthlyLabel,
      'Yearly spend at this rate: ' + annualLabel,
      '',
      'One replacement app for one tool: ' + price + ' (one-time build, ' + timeline + ').',
    ].join('\r\n');
    amount.textContent = annualLabel;
    basis.textContent = `Across ${tools.toLocaleString('en-US')} ${tools === 1 ? 'tool' : 'tools'} at ${monthlyLabel} a month in total.`;
    basis.hidden = false;
    announce(`Your yearly cost at today's prices: ${annualLabel}. ${basis.textContent}`);
    email.href = 'mailto:' + calculator.dataset.email + '?subject=' +
      encodeURIComponent('My SaaS replacement estimate') + '&body=' + encodeURIComponent(body);
    email.hidden = false;

    calculator.dataset.tools = String(tools);
    calculator.dataset.monthly = String(monthly);
    calculator.dispatchEvent(new CustomEvent('saas:update', { bubbles: true, detail: { tools, monthly } }));
  }

  calculator.querySelector('[data-saas-fields]').hidden = false;
  calculator.addEventListener('input', update);
  update();
  // History traversal can restore form values without firing input.
  window.addEventListener('pageshow', update);
}

document.querySelectorAll('[data-saas-calculator]').forEach(mount);
