const sectionKeys = ['home', 'history', 'charts', 'settings'];
function activateSection(key, updateHistory = true) {
  if (!sectionKeys.includes(key)) key = 'home';
  const panel = document.querySelector(`[data-panel="${key}"]`);
  if (!panel) return;
  document.querySelectorAll('[data-section]').forEach((item) => {
    const active = item.dataset.section === key;
    item.classList.toggle('is-active', active);
    if (item.matches('a')) {
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('[data-panel]').forEach((item) => {
    const active = item.dataset.panel === key;
    item.hidden = !active;
    item.setAttribute('aria-hidden', String(!active));
  });
  if (updateHistory && location.hash !== `#${key}`) history.pushState({ section: key }, '', `#${key}`);
  window.scrollTo({ top: 0, behavior: 'instant' });
  const title = panel.querySelector('h1');
  if (title) title.focus({ preventScroll: true });
}
document.querySelectorAll('[data-section]').forEach((link) => {
  link.addEventListener('click', (event) => { event.preventDefault(); activateSection(link.dataset.section); });
});
window.addEventListener('popstate', () => activateSection(location.hash.slice(1) || 'home', false));
activateSection(location.hash.slice(1) || 'home', false);
