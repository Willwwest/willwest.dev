// Deliberately broken behaviour for the QA self-test.
console.error('fixture console error');
setTimeout(() => {
  throw new Error('fixture page error');
}, 50);
// Layout shift: a banner pushes all content down after first paint.
setTimeout(() => {
  const late = document.createElement('div');
  late.className = 'late';
  late.textContent = 'Late banner';
  document.querySelector('main').prepend(late);
}, 400);
// Menu that opens but never updates aria-expanded, never moves focus and ignores Escape.
document.querySelector('.nav-toggle').addEventListener('click', () => {
  const menu = document.getElementById('menu');
  menu.hidden = !menu.hidden;
});
