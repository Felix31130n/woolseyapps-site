// Short made-up sounds: a lute, a drum, a bell, coins. No music and no hum.
(function () {
'use strict';
const K = window.K; let ac = null, on = true;
try { on = localStorage.getItem('kingsword_sound') !== '0'; } catch (e) {}
const ctx = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); } if (ac.state === 'suspended') ac.resume(); return ac; };
function tone(f, at, len, type, vol, to) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .05); }
function hit(at, len, vol, freq) { const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(ac.destination); s.start(ac.currentTime + at); }
const lute = (a, gap = .09, v = .13) => a.forEach((f, i) => { tone(f, i * gap, .55, 'triangle', v); tone(f * 2, i * gap, .2, 'sine', v * .3); });
const S = {
  tap: () => tone(520, 0, .07, 'triangle', .07), pick: () => lute([392, 494], .05, .08), seal: () => { hit(0, .16, .5, 500); tone(110, 0, .22, 'sine', .3, 60); }, good: () => lute([392, 494, 587, 784]), bad: () => lute([330, 311, 233], .13),
  coin: () => [0, .06, .13].forEach((t, i) => tone(1500 + i * 280, t, .12, 'square', .03)), drum: () => [0, .22, .44, .55].forEach(t => { hit(t, .2, .5, 300); tone(95, t, .2, 'sine', .35, 50); }), bell: () => { tone(330, 0, 1.6, 'sine', .16); tone(832, 0, .9, 'sine', .06); tone(1390, 0, .4, 'sine', .03); }, clash: () => { hit(0, .12, .4, 6000); tone(2100, 0, .16, 'square', .025, 1400); hit(.12, .2, .4, 400); }, win: () => lute([392, 494, 587, 784, 988, 1175], .12, .16), lose: () => lute([294, 277, 220, 147], .24, .15)
};
K.snd = n => { if (!on) return; if (window.WSHaptic) window.WSHaptic(n); try { if (ctx()) S[n](); } catch (e) {} };
K.sound = { get: () => on, set: v => { on = v; try { localStorage.setItem('kingsword_sound', v ? '1' : '0'); } catch (e) {} if (v) K.snd('pick'); } };
})();
