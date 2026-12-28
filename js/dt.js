(() => {
  'use strict';
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // reveal on scroll
  const rv = $$('.d-rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));
  // 3D stages: load the scene bundle only when a stage is near the viewport, and only on capable devices
  const stages = $$('[data-stage]');
  if (!stages.length) return;
  const nav = navigator, lowEnd = (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2) || (nav.connection && nav.connection.saveData);
  let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
  if (lowEnd || !gl) { stages.forEach(s => s.classList.add('no3d')); return; }
  let loading;
  const load = () => loading || (loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/3d/scene.v1.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
  const start = el => load().then(() => {
    const chips = $$('.d-chip', el).map(c => ({ el: c, anchor: c.dataset.anchor }));
    AutofyScene.mount(el, { mode: el.dataset.mode, variant: el.dataset.variant, chips });
  }).catch(() => el.classList.add('no3d'));
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io2.unobserve(e.target); (window.requestIdleCallback || setTimeout)(() => start(e.target)); } }), { rootMargin: '200px' });
  stages.forEach(s => io2.observe(s));
})();
