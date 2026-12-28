(() => {
  'use strict';
  /* scroll progress bar: one transform per frame */
  const prog = document.getElementById('prog');
  if (prog) {
    let t = false;
    const upd = () => { t = false; const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; };
    addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
  /* pause animations that are off screen to save CPU and battery */
  const els = document.querySelectorAll('[data-anim]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '80px' });
    els.forEach(el => { el.classList.add('is-off'); io.observe(el); });
  }
  /* pause everything when the tab is hidden */
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('tab-off', document.hidden));
  /* pointer spotlight on cards (desktop only, one rAF per move) */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let card = null, px = 0, py = 0, raf = 0;
    const paint = () => { raf = 0; if (!card) return; const r = card.getBoundingClientRect(); card.style.setProperty('--mx', (px - r.left) + 'px'); card.style.setProperty('--my', (py - r.top) + 'px'); };
    document.addEventListener('pointermove', e => {
      const c = e.target.closest && e.target.closest('.ind__card,.ent__card,.card,.svc');
      if (!c) { card = null; return; }
      card = c; px = e.clientX; py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
  }
})();
