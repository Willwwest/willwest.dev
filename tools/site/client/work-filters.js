// The full ledger is readable before enhancement. The work page supplies the
// chip labels/counts and a space-separated list of category keys on each story.
// The section note keeps its rendered total for All and reports "shown of total"
// for a category, politely, so the count never describes rows that are hidden.
for (const ledger of document.querySelectorAll('[data-work-ledger]')) {
  const controls = ledger.querySelector('[data-work-filters]');
  if (!controls) continue;
  const buttons = controls.querySelectorAll('button[data-work-filter]');
  const stories = ledger.querySelectorAll('[data-work-categories]');
  const note = ledger.querySelector('.shead__note');
  const total = note ? note.textContent : '';
  if (note) note.setAttribute('aria-live', 'polite');
  controls.addEventListener('click', (event) => {
    const active = event.target.closest('button[data-work-filter]');
    if (!active) return;
    const key = active.dataset.workFilter;
    let shown = 0;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
    for (const story of stories) {
      story.hidden = key !== 'all' && !story.dataset.workCategories.split(/\s+/).includes(key);
      if (!story.hidden) shown += 1;
    }
    if (note) {
      const text = key === 'all' ? total : `${shown} of ${stories.length} entries`;
      if (note.textContent !== text) note.textContent = text;
    }
  });
  controls.hidden = false;
}
