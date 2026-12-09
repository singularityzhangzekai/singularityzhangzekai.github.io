const filters = document.querySelector('.filters');
if (filters) {
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('.work-section .project-card')];
  filters.addEventListener('click', event => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const card of cards) {
      card.hidden = selected.dataset.filter !== 'all' && card.dataset.group !== selected.dataset.filter;
    }
  });
  filters.hidden = false;
}
