(() => {
  'use strict';
  const sec = document.getElementById('enterprise'); if (!sec) return;
  const cards = [...sec.querySelectorAll('.ent__card')];
  const dots = [...sec.querySelectorAll('.ent__flow li')];
  const light = i => dots.forEach(d => d.classList.toggle('on', d.dataset.i === i));

  cards.forEach(c => {
    const btn = c.querySelector('.ent__more');
    const set = o => { c.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    btn.addEventListener('click', () => set(!c.classList.contains('open')));
    c.addEventListener('mouseenter', () => light(c.dataset.i));
    c.addEventListener('mouseleave', () => light(''));
    c.addEventListener('focusin', () => light(c.dataset.i));
    c.addEventListener('focusout', () => light(''));
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  dots.forEach(d => d.addEventListener('mouseenter', () => {
    light(d.dataset.i);
    const c = cards.find(x => x.dataset.i === d.dataset.i); if (c) c.classList.add('hl');
  }));
  dots.forEach(d => d.addEventListener('mouseleave', () => { light(''); cards.forEach(c => c.classList.remove('hl')); }));
})();
