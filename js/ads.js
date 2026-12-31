(() => {
  'use strict';
  const v = document.getElementById('adsVideo'), b = document.getElementById('adsPlay'), f = document.getElementById('adsFrame');
  if (!v || !b) return;
  const start = () => { v.controls = true; f.classList.add('playing'); v.play().catch(() => { v.controls = true; }); };
  b.addEventListener('click', start);
  v.addEventListener('ended', () => { f.classList.remove('playing'); v.controls = false; v.load(); });
  v.addEventListener('pause', () => { if (!v.ended && v.currentTime === 0) f.classList.remove('playing'); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && !v.paused) v.pause(); }), { threshold: .2 }).observe(f);
  }
})();
