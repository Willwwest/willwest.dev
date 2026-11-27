// Convert a native number input's nonempty numeric spelling (or a finite Number's
// string representation) to unsigned whole units without binary rounding.
export function decimalUnits(text, places) {
  // Number controls allow an exponent. Shift the decimal in the entered digits before
  // converting to Number so rounding cannot turn a fractional cent or tool into a valid one.
  const [mantissa, exponent = '0'] = text.toLowerCase().split('e');
  const [whole, fraction = ''] = mantissa.replace(/^-/, '').split('.');
  const digits = (whole + fraction).replace(/^0+/, '');
  if (!digits) return 0;
  if (mantissa.startsWith('-')) return null;

  const end = digits.length - fraction.length + Number(exponent) + places;
  if (end <= 0 || end > 16 || /[1-9]/.test(digits.slice(end))) return null;
  const units = Number(digits.slice(0, end).padEnd(end, '0'));
  return Number.isSafeInteger(units) ? units : null;
}
