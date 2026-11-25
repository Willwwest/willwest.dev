// Range sliders (REDESIGN.md §5 range contract; markup from rangeField() in src/components/ui.mjs).
// Keeps three things in step with each .range input's value:
//   - the readout <output id="<id>-value">,
//   - aria-valuetext (only when the server rendered one),
//   - the CSS property --range-pct (0%–100%), which fills the track.
// The readout keeps the server's wording: "120 seats" becomes "125 seats". A page that needs
// different text (a currency total, say) listens for `input` itself and writes its own readout
// after this module, or sets data-range-text="{value} seats" on the input.

// Decimal places implied by the slider's step (and min), so 0.0001 steps are never rounded away.
function decimals(input) {
  const places = (v) => (String(v || '').split('.')[1] || '').length;
  return Math.min(20, Math.max(places(input.step), places(input.min)));
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function template(input, output, fmt) {
  if (input.dataset.rangeText) return input.dataset.rangeText;
  const text = input.getAttribute('aria-valuetext') || (output && output.textContent.trim()) || '';
  const value = input.value;
  for (const shown of [fmt(value), String(value)]) {
    // the whole number token only: "10" must not match inside "100" or "0.10"
    const m = new RegExp(`(^|[^\\d.,])${escapeRe(shown)}(?![\\d]|[.,]\\d)`).exec(text);
    if (m) {
      const at = m.index + m[1].length;
      return `${text.slice(0, at)}{value}${text.slice(at + shown.length)}`;
    }
  }
  return '{value}';
}

function wire(input) {
  const output = input.id ? document.getElementById(`${input.id}-value`) : null;
  const places = decimals(input);
  const fmt = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: places });
  const text = template(input, output, fmt);
  const hasValueText = input.hasAttribute('aria-valuetext');
  const update = () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--range-pct', `${Math.min(100, Math.max(0, pct)).toFixed(2)}%`);
    const label = text.replace('{value}', fmt(input.value));
    if (output) output.textContent = label;
    if (hasValueText) input.setAttribute('aria-valuetext', label);
  };
  input.addEventListener('input', update);
  input.addEventListener('change', update);
  // a form reset restores the value without firing input/change
  if (input.form) input.form.addEventListener('reset', () => setTimeout(update, 0));
  update();
}

document.querySelectorAll('input.range[type="range"]').forEach(wire);
