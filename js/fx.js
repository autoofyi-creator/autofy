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
})();
