// Selection belongs to the HTML figure. It also works with a static SVG
// when reduced motion, Save-Data or a missing WebGL context prevents a mount.
for (const figure of document.querySelectorAll('.seats[data-tier-controls]')) {
  for (const button of figure.querySelectorAll('button[data-tier]')) {
    button.disabled = false;
    button.addEventListener('click', () => {
      const tier = button.dataset.tier;
      if (figure.dataset.selectedTier === tier) return;
      figure.dataset.selectedTier = tier;
      for (const item of figure.querySelectorAll('button[data-tier]')) {
        item.setAttribute('aria-pressed', String(item === button));
      }
      figure.dispatchEvent(new CustomEvent('room:tier', { bubbles: true, detail: { tier } }));
    });
  }
}
