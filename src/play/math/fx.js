/* Sound (synthesized, no files), confetti and small animation helpers. */
(function () {
  'use strict';
  const FX = window.FX = {};
  let ac = null, on = true;
  try { on = localStorage.getItem('math-snd') !== '0'; } catch (e) {}
  FX.soundOn = () => on;
  FX.setSound = v => { on = !!v; try { localStorage.setItem('math-snd', on ? '1' : '0'); } catch (e) {} };
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, t0, dur, type, vol, f2) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .18, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  function noise(t0, dur, vol, hp) {
    const a = ctx(); if (!a) return;
    const n = a.createBuffer(1, Math.max(1, a.sampleRate * dur | 0), a.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
    s.buffer = n; g.gain.value = vol || .12; s.connect(f); f.connect(g); g.connect(a.destination); s.start(a.currentTime + t0);
  }
  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  FX.snd = function (k, i) {
    if (!on) return;
    try {
      switch (k) {
        case 'tap': tone(660, 0, .06, 'triangle', .1); break;
        case 'tick': tone(1200, 0, .03, 'square', .04); break;
        case 'step': tone(440 + (i || 0) * 40, 0, .07, 'triangle', .1); break;
        case 'good': tone(659, 0, .1, 'triangle', .16); tone(988, .08, .16, 'triangle', .16); break;
        case 'combo': tone(notes[Math.min(7, i || 0)], 0, .09, 'square', .07); tone(notes[Math.min(7, (i || 0)) ] * 1.5, .07, .12, 'triangle', .12); break;
        case 'bad': tone(180, 0, .22, 'sawtooth', .09, 120); break;
        case 'star': tone(notes[(i || 0) + 2], 0, .18, 'triangle', .16); tone(notes[(i || 0) + 4], .05, .22, 'sine', .1); break;
        case 'win': [0, 2, 4, 5, 7].forEach((n, j) => tone(notes[n] || 1318, j * .09, .22, 'triangle', .14)); break;
        case 'whoosh': noise(0, .35, .1, 1500); tone(300, 0, .3, 'sine', .06, 900); break;
        case 'pop': noise(0, .08, .18, 2500); tone(900, 0, .08, 'square', .05, 300); break;
        case 'boom': noise(0, .4, .2, 200); tone(90, 0, .35, 'sine', .2, 40); break;
        case 'slide': tone(300 + (i || 0) * 30, 0, .05, 'sine', .06); break;
      }
    } catch (e) {}
  };
  FX.unlockAudio = () => { ctx(); };
  const rm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  FX.reduced = rm;
  /* tween(ms, f): calls f(t) for t from 0 to 1 with ease-out; resolves when done. Instant under reduced motion or FX.fast. */
  FX.fast = false;
  FX.tween = function (ms, f, ease) {
    return new Promise(res => {
      if (rm() || FX.fast || ms <= 0) { f(1); return res(); }
      const t0 = performance.now(), e = ease || (t => 1 - Math.pow(1 - t, 3));
      const step = now => { const t = Math.min(1, (now - t0) / ms); f(e(t)); if (t < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step);
    });
  };
  FX.wait = ms => new Promise(r => setTimeout(r, FX.fast ? 0 : ms));
  FX.confetti = function (n) {
    if (rm()) return;
    n = n || 90;
    const c = document.createElement('canvas'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:95';
    document.body.appendChild(c); const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio, g = c.getContext('2d');
    const cols = ['#2f5bff', '#ffc928', '#ff4f3d', '#14b886', '#ffffff'];
    const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 22 * devicePixelRatio, vy: (-Math.random() * 22 - 8) * devicePixelRatio, r: Math.random() * 6, s: (5 + Math.random() * 7) * devicePixelRatio, c: cols[Math.random() * cols.length | 0], sh: Math.random() < .3 }));
    let f = 0; (function tick() {
      g.clearRect(0, 0, W, H);
      ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .7 * devicePixelRatio; p.vx *= .99; p.r += .15; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; if (p.sh) { g.font = `700 ${p.s * 2.2}px sans-serif`; g.fillText(['+', '\u00d7', '\u00f7', '='][(p.s | 0) % 4], 0, 0); } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
      if (++f < 110) requestAnimationFrame(tick); else c.remove();
    })();
  };
  /* little burst of sparkles at a page point (for a collected star) */
  FX.burst = function (x, y, col) {
    if (rm()) return;
    for (let i = 0; i < 10; i++) {
      const d = document.createElement('i'); const a = i / 10 * Math.PI * 2, r = 30 + Math.random() * 20;
      d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:8px;height:8px;border-radius:50%;background:${col || '#ffc928'};pointer-events:none;z-index:96;transition:transform .5s ease-out,opacity .5s`;
      document.body.appendChild(d);
      requestAnimationFrame(() => { d.style.transform = `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.3)`; d.style.opacity = '0'; });
      setTimeout(() => d.remove(), 560);
    }
  };
})();
