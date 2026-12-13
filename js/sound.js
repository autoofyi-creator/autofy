(() => {
  'use strict';
  /* Soft click sounds made with the Web Audio API: no audio files, nothing loaded until the first tap. */
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx = null, on = true;
  try { on = localStorage.getItem('af-sound') !== 'off'; } catch (e) {}
  const btn = document.createElement('button');
  btn.className = 'snd'; btn.type = 'button';
  const paint = () => { btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Turn click sounds off' : 'Turn click sounds on'); btn.innerHTML = on
    ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>'
    : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'; };
  const tone = (f1, f2, dur, vol, type) => {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  const play = k => {
    if (!on) return;
    if (k === 'main') { tone(660, 990, .13, .07); setTimeout(() => tone(990, 1320, .12, .05), 70); }
    else if (k === 'toggle') tone(520, 780, .1, .06);
    else tone(900, 520, .06, .05, 'triangle');
  };
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('a[href],button,summary,.btn,.ind__card,.ent__card,[role="tab"]');
    if (!t || t === btn || t.closest('.snd')) return;
    play(t.matches('.btn,.dock__main,.bar__cta') ? 'main' : (t.matches('summary,button') ? 'toggle' : 'tick'));
  }, { passive: true });
  btn.addEventListener('click', () => {
    on = !on; try { localStorage.setItem('af-sound', on ? 'on' : 'off'); } catch (e) {}
    paint(); if (on) play('toggle');
  });
  paint(); document.body.appendChild(btn);
})();
