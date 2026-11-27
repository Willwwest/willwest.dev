// /replace/ measures the visitor's subscriptions. Currency arithmetic stays in whole cents.
import { html } from '../src/lib/html.mjs';
import { bricksFigure, MAX_BRICKS } from '../src/figs/bricks.mjs';
import { decimalUnits } from '../src/lib/decimal-units.mjs';

function readInput(input, places, message) {
  const value = input.valueAsNumber;
  let units = null;
  if (Number.isFinite(value) && value >= Number(input.min)) {
    units = decimalUnits(input.value, places);
    // The scene receives a Number, so it must refer to the same decimal amount as the form.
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

// The animated host keeps its original SVG for restart and context loss. Supply the same
// geometry for the entered count when the host is static, including before its lazy mount.
function staticEstimateFigure(tools) {
  const count = Math.min(tools, MAX_BRICKS);
  const total = tools.toLocaleString('en-US');
  const measure = tools > count ? `${count} of ${total} tools shown` : `${total} ${tools === 1 ? 'tool' : 'tools'} entered`;
  const template = document.createElement('template');
  template.innerHTML = String(bricksFigure({
    scene: false, count, className: 'rep-calc__static',
    caption: html`<span class="rep-calc__previous">Last valid entry. </span>${measure}. The quote covers one replacement app.`,
  }));
  const figure = template.content.firstElementChild;
  for (const note of figure.querySelectorAll('.bk-pile .bk-note')) {
    note.textContent = count === 1 ? 'Example category' : 'Example categories';
  }
  return figure;
}

function mount(calculator) {
  const count = calculator.querySelector('[name="tools"]');
  const spend = calculator.querySelector('[name="monthly"]');
  const amount = calculator.querySelector('[data-saas-annual]');
  const basis = calculator.querySelector('[data-saas-basis]');
  const email = calculator.querySelector('[data-saas-email]');
  const empty = amount.textContent;
  const status = calculator.querySelector('[data-saas-status]');
  const illustration = calculator.querySelector('[data-saas-illustration]');
  let previousCount = null;
  let staticFigure;
  let announcementTimer;

  function announce(message) {
    clearTimeout(announcementTimer);
    announcementTimer = setTimeout(() => {
      if (status.textContent !== message) status.textContent = message;
    }, 600);
  }

  function update() {
    const tools = readInput(count, 0, 'Enter a whole number of tools, at least one.');
    const cents = readInput(spend, 2, 'Enter a nonnegative dollar amount to the nearest cent.');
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
    if (previousCount !== tools) {
      const next = staticEstimateFigure(tools);
      if (staticFigure) staticFigure.replaceWith(next);
      else illustration.append(next);
      staticFigure = next;
      previousCount = tools;
    }
    const monthlyLabel = dollars(BigInt(cents));
    const annualLabel = dollars(BigInt(cents) * 12n);
    const { price, timeline } = calculator.dataset;
    const body = [
      "I'd like to review this SaaS replacement estimate.",
      '',
      'Tools under review: ' + tools.toLocaleString('en-US'),
      'Total monthly spend: ' + monthlyLabel,
      'Annual spend at this rate: ' + annualLabel,
      '',
      'One replacement app for one tool: ' + price + ' (one-time build, ' + timeline + ').',
    ].join('\r\n');
    amount.textContent = annualLabel;
    basis.textContent = `Across ${tools.toLocaleString('en-US')} ${tools === 1 ? 'tool' : 'tools'} at ${monthlyLabel} a month in total.`;
    basis.hidden = false;
    announce(`Annual cost at your current rate: ${annualLabel}. ${basis.textContent}`);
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
