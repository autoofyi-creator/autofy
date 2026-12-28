(() => {
  'use strict';
  const stages = [...document.querySelectorAll('[data-stage]')];
  if (!stages.length) return;
  const nav = navigator, lowEnd = (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.connection && nav.connection.saveData);
  let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  if (lowEnd || !gl) return; // the poster render stays in place
  let loading;
  const load = () => loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/3d/scene.v1.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
  const start = el => load().then(() => {
    const chips = [...el.querySelectorAll('.d-chip')].map(c => ({ el: c, anchor: c.dataset.anchor }));
    AutofyScene.mount(el, { mode: el.dataset.mode, variant: el.dataset.variant, chips });
  }).catch(() => {});
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); (window.requestIdleCallback || setTimeout)(() => start(e.target)); } }), { rootMargin: '200px' });
  stages.forEach(s => io.observe(s));
})();
