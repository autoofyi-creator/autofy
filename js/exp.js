(() => {
  'use strict';
  const num = document.getElementById('expNum'), out = document.getElementById('expCount');
  if (!num || !out) return;
  const to = 8;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { out.textContent = to; return; }
  out.textContent = '0';
  const run = () => {
    const t0 = performance.now(), dur = 1500;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      out.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .4 }).observe(num);
})();
