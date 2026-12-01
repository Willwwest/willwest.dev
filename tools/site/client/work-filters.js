// The /work/ filters. The full list is readable before enhancement. The work page supplies the
// chip labels and counts, a space-separated list of category keys on each entry
// ([data-work-categories]) and an empty polite live region ([data-work-count]). A click shows the
// entries in that category and says how many are shown, so the count never describes hidden rows.
for (const ledger of document.querySelectorAll('[data-work-ledger]')) {
  const controls = ledger.querySelector('[data-work-filters]');
  if (!controls) continue;
  const buttons = controls.querySelectorAll('button[data-work-filter]');
  const stories = ledger.querySelectorAll('[data-work-categories]');
  const status = ledger.querySelector('[data-work-count]');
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
    if (status) {
      const text = `${shown} of ${stories.length} entries shown`;
      if (status.textContent !== text) status.textContent = text;
    }
  });
  controls.hidden = false;
}
