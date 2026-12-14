(() => {
  'use strict';
  const root = document.querySelector('.ix'); if (!root) return;
  const tabs = [...root.querySelectorAll('.ix__tab')], panes = [...root.querySelectorAll('.ix__pane')];
  const show = (i, focus) => {
    tabs.forEach((t, k) => { const on = k === i; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panes.forEach((p, k) => p.classList.toggle('is-on', k === i));
    if (focus) tabs[i].focus();
    const t = tabs[i], box = t.parentElement;
    if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: t.offsetLeft - (box.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    if (matchMedia('(hover:hover) and (min-width:1040px)').matches) t.addEventListener('pointerenter', () => show(i));
    t.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); show((i + k + tabs.length) % tabs.length, true); }
    });
  });
  show(0);
})();
