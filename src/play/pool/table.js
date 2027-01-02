/* Learn Pool: draws the table and everything on it, seen from above, plus the player's-eye window (the same shot seen
   from behind the cue ball). Knows nothing about lessons. Table(host) returns the live table; see the list at the end. */
(function () {
'use strict';
const P = window.PH, { W, H, R, D } = P;
const RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, k) => a + (b - a) * k;
const COL = ['#fbf6e9', '#f5bd1c', '#1d56c4', '#d8302f', '#6b36a8', '#f07a1e', '#14824d', '#8d2430', '#17161a'];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const RGB = COL.map(hex), WHITE = hex('#fbf6e9');
const PAL = { gold: '#ffd166', good: '#7df0a6', bad: '#ff8f7a', ink: '#fff8ea', sky: '#a9e4ff' };

/* ---------- balls: a lit, turning sphere drawn dot by dot, kept until it turns ---------- */
const GLYPH = {};
function glyph(n) { if (GLYPH[n]) return GLYPH[n]; const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'); g.fillStyle = '#000'; g.font = `800 ${n > 9 ? 33 : 40}px "Barlow Semi Condensed",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 24, 26); if (n === 6 || n === 9) g.fillRect(14, 42, 20, 3); const d = g.getImageData(0, 0, 48, 48).data, a = new Uint8Array(48 * 48); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; return GLYPH[n] = a; }
const ID = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (a, b) => { const o = Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
function rot(ax, ay, az, t) { const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; const c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [c + ax * ax * k, ax * ay * k - az * s, ax * az * k + ay * s, ay * ax * k + az * s, c + ay * ay * k, ay * az * k - ax * s, az * ax * k - ay * s, az * ay * k + ax * s, c + az * az * k]; }
/* M: rows are view x, y, z of the ball's own axes; the number sits on its own +z and -z, a stripe runs round its own y = 0 */
function paintBall(cv, n, M, r) {
  const s = Math.ceil(r) * 2 + 2; if (cv.width !== s) cv.width = cv.height = s; const g = cv.getContext('2d'), im = g.createImageData(s, s), d = im.data, c = s / 2, k = n === 0 ? 0 : n > 8 ? n - 8 : n, col = RGB[k], gl = n ? glyph(n) : null, str = n > 8;
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const px = (x + .5 - c) / r, py = (y + .5 - c) / r, q = px * px + py * py; if (q > 1.06) continue; const e = Math.sqrt(q), al = clamp((1 - e) * r + .5, 0, 1); if (!al) continue; const f = q > 1 ? 1 / e : 1, vx = px * f, vy = py * f, vz = Math.sqrt(Math.max(0, 1 - vx * vx - vy * vy));
    const lx = M[0] * vx + M[3] * vy + M[6] * vz, ly = M[1] * vx + M[4] * vy + M[7] * vz, lz = M[2] * vx + M[5] * vy + M[8] * vz; let cr = col[0], cg = col[1], cb = col[2];
    if (n) {
      if (str && Math.abs(ly) > .62) { cr = WHITE[0]; cg = WHITE[1]; cb = WHITE[2]; }
      const nr = Math.hypot(lx, ly), q0 = r < 26 ? 1.36 : r < 46 ? 1.24 : 1; if (nr < .5 * q0) { cr = WHITE[0]; cg = WHITE[1]; cb = WHITE[2]; const gx = Math.floor((lx * (lz > 0 ? 1 : -1) / (.46 * q0) * .5 + .5) * 48), gy = Math.floor((ly / (.46 * q0) * .5 + .5) * 48); if (gx >= 0 && gx < 48 && gy >= 0 && gy < 48) { const a = gl[gy * 48 + gx] / 255; cr *= 1 - a * .92; cg *= 1 - a * .92; cb *= 1 - a * .92; } }
    } else { if (Math.hypot(lx - .0, ly) < .13 || Math.hypot(lz, ly) < .13 || Math.hypot(lx, lz) < .13) { cr = 214; cg = 60; cb = 52; } }
    const li = vx * -.38 + vy * -.5 + vz * .78, sh = .42 + .66 * Math.max(0, li) - .16 * (1 - vz) * (1 - vz), hx = -.2 - vx, hy = -.27 - vy, sp = Math.max(0, 1 - (hx * hx + hy * hy) * 26), g2 = sp * sp * 235, i = (y * s + x) * 4;
    d[i] = Math.min(255, cr * sh + g2); d[i + 1] = Math.min(255, cg * sh + g2); d[i + 2] = Math.min(255, cb * sh + g2 * .95); d[i + 3] = al * 255;
  }
  g.putImageData(im, 0, 0);
}

/* ---------- sounds, made on the spot ---------- */
const Snd = { on: true, ctx: null,
  wake() { if (!this.on) return null; try { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) {} return this.ctx; },
  tone(f, t, v, type, to, at) { const c = this.on && this.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(), n = c.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(g).connect(c.destination); o.start(n); o.stop(n + t + .02); },
  noise(t, v, f, q) { const c = this.on && this.ctx; if (!c) return; const n = Math.floor(c.sampleRate * t), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), g = c.createGain(), z = c.createBiquadFilter(); z.type = 'bandpass'; z.frequency.value = f; z.Q.value = q || 1; s.buffer = b; g.gain.value = v; s.connect(z).connect(g).connect(c.destination); s.start(); },
  play(k, v) { v = v == null ? 1 : clamp(v, .05, 1); if (k !== 'hit' && k !== 'rail' && k !== 'drop') this.wake(); ({ hit: () => { this.tone(2300, .045, .16 * v, 'triangle', 1500); this.noise(.025, .3 * v, 3600, 1.2); }, rail: () => this.noise(.09, .32 * v, 240, 1), drop: () => { this.noise(.16, .5, 170, 1.4); this.tone(135, .16, .22, 'sine', 70); this.noise(.3, .12, 420, .7); }, cue: () => { this.noise(.035, .35 * v + .1, 1500, 1); this.tone(520, .05, .1, 'triangle', 300); },
    good: () => { this.tone(660, .16, .09, 'triangle'); this.tone(990, .26, .09, 'triangle', 0, .09); }, bad: () => this.tone(230, .24, .11, 'triangle', 165), tap: () => this.tone(620, .04, .05, 'triangle'), win: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .3, .09, 'triangle', 0, i * .11)), whistle: () => { this.tone(1900, .2, .05, 'square', 2050); } })[k](); } };

const FULL = { x: -4.2, y: -4.2, w: W + 8.4, h: H + 8.4 }, FAR = { x: -4.2, y: -4.2, w: W + 8.4, h: 48, pin: 't' }, NEAR = { x: -4.2, y: H + 4.2 - 48, w: W + 8.4, h: 48, pin: 'b' };
/* only Apple's browser engine needs the check, and reading dots back is slow elsewhere */
const KEEP = /Apple/.test(navigator.vendor || '') || !!window.PT_WATCH;
let CLOTH = ['#17808c', '#0c5561', '#073a44'];

function Table(host, o) {
  o = o || {};
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); let bg = document.createElement('canvas'), bx = bg.getContext('2d'); cv.className = 'tcv'; cv.setAttribute('role', 'img'); host.appendChild(cv);
  const T = { cv, host, bs: [], marks: [], view: FULL, aim: null, live: false, ev: null, rate: 1.15, eye: null, eyeOn: false, cloth: CLOTH };
  let cw = 0, ch = 0, dpr = 1, S = 1, ox = 0, oy = 0, dirty = true, bgKey = '', raf = 0, last = 0, acc = 0, cam = null, dead = false, spr = {}, settling = 0, sink = [], onDone = null, tNow = 0, simT = 0, hurry = 1, dash = 0, side = 0;
  const X = x => ox + x * S, Y = y => oy + y * S, toT = (px, py) => [(px - ox) / S, (py - oy) / S];
  const poke = () => { dirty = true; if (!raf && !dead) { last = 0; raf = requestAnimationFrame(frame); } };

  let ready = false;
  function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const d = Math.min(3, window.devicePixelRatio || 1); let blank = false; if (w !== cw || h !== ch || d !== dpr) { cw = w; ch = h; dpr = d; cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; bgKey = ''; blank = true; } fit(); if (blank && ready) draw(); /* a new size clears the canvas; redraw now, or an iPhone shows an empty table for a moment */ poke(); }
  function fit() { const v = cam ? cam.now : T.view; S = Math.min(cw / v.w, ch / v.h); if (T.wantEye && v === FULL && cw < ch) S = Math.min(S, (cw - (T.sideW || 100)) / v.w); side = T.wantEye && v === FULL && cw - v.w * S > 84 ? 1 : 0; ox = (side ? 0 : (cw - v.w * S) / 2) - v.x * S; oy = (v.pin === 't' ? 0 : v.pin === 'b' ? ch - v.h * S : (ch - v.h * S) / 2) - v.y * S; if (v.h * S < ch - 1 && v.pin && ch > (H + 8.4) * S) oy = (ch - (H + 8.4) * S) / 2 + 4.2 * S; T.S = S; }
  function look(v, ms) { v = v || FULL; if (v === T.view) return; const from = cam ? cam.now : T.view; T.view = v; if (!ms || RM()) { cam = null; fit(); } else cam = { from, to: v, t: 0, ms, now: Object.assign({}, from) }; poke(); }

  /* ---------- the parts that never move ---------- */
  function drawBg() {
    const key = [cw, ch, dpr, S.toFixed(3), ox.toFixed(1), oy.toFixed(1)].join(); if (key === bgKey) return; bgKey = key; bg.width = cw * dpr; bg.height = ch * dpr; const c = bx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cw, ch);
    const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(X(x), Y(y), w * S, h * S, r * S); };
    c.save(); c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 2.4 * S; c.shadowOffsetY = 1 * S; rr(-4.1, -4.1, W + 8.2, H + 8.2, 3.2); c.fillStyle = '#3c1d12'; c.fill(); c.restore();
    /* wood, with grain */
    let q = c.createLinearGradient(X(-4), 0, X(W + 4), 0); q.addColorStop(0, '#5b2c18'); q.addColorStop(.06, '#8a4a28'); q.addColorStop(.5, '#74391d'); q.addColorStop(.94, '#8a4a28'); q.addColorStop(1, '#4c2413'); rr(-4.1, -4.1, W + 8.2, H + 8.2, 3.2); c.fillStyle = q; c.fill(); c.save(); c.clip(); c.lineWidth = Math.max(.5, .06 * S);
    for (let i = 0; i < 46; i++) { const a = (i * 7919 % 97) / 97, L = i % 2; c.strokeStyle = `rgba(${i % 3 ? '40,16,6' : '214,140,90'},${.1 + a * .12})`; c.beginPath(); const x = L ? W + 1.8 + a * 2.2 : -4 + a * 2.3; c.moveTo(X(x), Y(-4)); c.bezierCurveTo(X(x + .3), Y(20), X(x - .3), Y(50), X(x + .1), Y(H + 4)); c.stroke(); const y = L ? H + 1.8 + a * 2.2 : -4 + a * 2.3; c.beginPath(); c.moveTo(X(-4), Y(y)); c.bezierCurveTo(X(10), Y(y + .3), X(26), Y(y - .3), X(W + 4), Y(y)); c.stroke(); } c.restore();
    c.lineWidth = .14 * S; c.strokeStyle = 'rgba(255,214,160,.35)'; rr(-3.95, -3.95, W + 7.9, H + 7.9, 3); c.stroke();
    /* cushions sit under the bed cloth edge */
    rr(-1.7, -1.7, W + 3.4, H + 3.4, .6); c.fillStyle = T.cloth[2]; c.fill();
    const lamp = c.createRadialGradient(X(W / 2), Y(H * .42), 4 * S, X(W / 2), Y(H * .46), 52 * S); lamp.addColorStop(0, T.cloth[0]); lamp.addColorStop(1, T.cloth[1]); c.fillStyle = lamp; c.fillRect(X(0), Y(0), W * S, H * S);
    /* cushion strips */
    P.SEG.forEach(s => { if (!s.rail) return; const nx = -s.nx, ny = -s.ny, a = [s.x1, s.y1], b = [s.x2, s.y2], w = 1.7, cut = (e, sg) => { const mid = Math.abs(e[1] - H / 2) < 5; const k = mid ? .4 : 1.35; return [e[0] + nx * w + s.dx * sg * k, e[1] + ny * w + s.dy * sg * k]; }; const p3 = cut(b, 1), p4 = cut(a, -1); c.beginPath(); c.moveTo(X(a[0]), Y(a[1])); c.lineTo(X(b[0]), Y(b[1])); c.lineTo(X(p3[0]), Y(p3[1])); c.lineTo(X(p4[0]), Y(p4[1])); c.closePath(); const gr = c.createLinearGradient(X(a[0]), Y(a[1]), X(a[0] + nx * w), Y(a[1] + ny * w)); gr.addColorStop(0, T.cloth[0]); gr.addColorStop(.25, T.cloth[1]); gr.addColorStop(1, T.cloth[2]); c.fillStyle = gr; c.fill();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = .22 * S; c.beginPath(); c.moveTo(X(a[0] + s.nx * .12), Y(a[1] + s.ny * .12)); c.lineTo(X(b[0] + s.nx * .12), Y(b[1] + s.ny * .12)); c.stroke(); });
    /* pockets */
    P.POCKETS.forEach(p => { const x = X(p.x), y = Y(p.y), r = (p.side ? 2.05 : 2.35) * S; c.beginPath(); c.arc(x, y, r * 1.16, 0, 7); c.fillStyle = '#1c0d07'; c.fill(); const z = c.createRadialGradient(x, y, r * .2, x, y, r); z.addColorStop(0, '#000'); z.addColorStop(.85, '#0a0706'); z.addColorStop(1, '#2a1710'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = z; c.fill(); c.strokeStyle = 'rgba(233,180,76,.55)'; c.lineWidth = .16 * S; c.stroke(); });
    /* diamonds: the little marks on the wood */
    c.fillStyle = '#f7ead0'; const dm = (x, y) => { c.beginPath(); c.moveTo(X(x), Y(y - .42)); c.lineTo(X(x + .3), Y(y)); c.lineTo(X(x), Y(y + .42)); c.lineTo(X(x - .3), Y(y)); c.closePath(); c.fill(); };
    [1, 2, 3].forEach(i => { dm(W * i / 4, -2.9); dm(W * i / 4, H + 2.9); }); [1, 2, 3, 5, 6, 7].forEach(i => { dm(-2.9, H * i / 8); dm(W + 2.9, H * i / 8); });
    /* foot spot */
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(X(P.FOOT[0]), Y(P.FOOT[1]), .3 * S, 0, 7); c.fill();
    c.fillStyle = 'rgba(0,0,0,.02)'; c.fillRect(0, 0, 2, 2); /* never seen: lets wiped() tell a kept picture from an emptied one */
  }
  /* An iPhone can empty canvases that are kept in memory (its drawing process restarts), and the table and balls would
     then be copied from blank pictures. Look at one dot of what is kept, a few times a second, and paint it again if it is gone. */
  let looked = 0, failed = 0;
  function wiped() {
    if (!KEEP || !bgKey) return false; const n = performance.now(); if (n - looked < 200) return false; looked = n;
    const empty = (c, x) => !c.width || !c.getContext('2d').getImageData(x, x, 1, 1).data[3];
    try { if (empty(bg, 0)) return true; const k = Object.keys(spr)[0]; return !!k && empty(spr[k].cv, spr[k].cv.width >> 1); } catch (e) { return ++failed < 9; }
  }
  function renew() { bg = document.createElement('canvas'); bx = bg.getContext('2d'); bgKey = ''; spr = {}; }

  /* ---------- helpers for drawing on top ---------- */
  function line(pts, c, w, ds, arrow) { if (!pts || pts.length < 2) return; g.save(); g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (ds) g.setLineDash(ds.map(v => v * S)); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = w + 2.4; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.setLineDash([]);
    if (arrow) { const b = pts[pts.length - 1]; let k = pts.length - 2; while (k > 0 && Math.hypot(b[0] - pts[k][0], b[1] - pts[k][1]) < 1.2) k--; const a = pts[k], t = Math.atan2(b[1] - a[1], b[0] - a[0]), z = Math.max(8, 1.1 * S); g.beginPath(); g.moveTo(X(b[0]) + Math.cos(t) * z * .5, Y(b[1]) + Math.sin(t) * z * .5); g.lineTo(X(b[0]) + Math.cos(t + 2.5) * z, Y(b[1]) + Math.sin(t + 2.5) * z); g.lineTo(X(b[0]) + Math.cos(t - 2.5) * z, Y(b[1]) + Math.sin(t - 2.5) * z); g.closePath(); g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.stroke(); g.fill(); } g.restore(); }
  function tag(x, y, text, c) { const px = Math.max(13, Math.min(18, 13 + (S - 7) * .5)) * (T.big ? 1.15 : 1); g.font = `700 ${px}px "Barlow Semi Condensed",Arial,sans-serif`; const w = g.measureText(text).width + 14, h = px + 9, a = clamp(X(x) - w / 2, 3, cw - w - 3), b = clamp(Y(y) - h / 2, 3, ch - h - 3); g.fillStyle = 'rgba(12,9,8,.86)'; g.beginPath(); g.roundRect(a, b, w, h, h / 2); g.fill(); g.strokeStyle = c || PAL.gold; g.lineWidth = 1.6; g.stroke(); g.fillStyle = PAL.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, a + w / 2, b + h / 2 + 1); }
  function ghostAt(x, y, c) { g.save(); g.beginPath(); g.arc(X(x), Y(y), R * S, 0, 7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); g.lineWidth = Math.max(1.6, .2 * S); g.strokeStyle = c || '#fff'; g.stroke(); g.restore(); }
  function sprite(b, r, M, key) { let s = spr[key]; if (!s) s = spr[key] = { cv: document.createElement('canvas'), k: '' }; const k = r.toFixed(1) + M.map(v => v.toFixed(2)).join() + b.n; if (s.k !== k) { s.k = k; paintBall(s.cv, b.n, M, r); } return s.cv; }
  function drawBall(b, x, y, sc, al) { const r = R * S * sc, rp = Math.min(60, r * dpr), c = sprite(b, rp, b.M || (b.M = ID()), 'b' + b.n), k = r / rp; g.save(); g.globalAlpha = (al == null ? 1 : al); g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(X(x) + r * .32, Y(y) + r * .42, r * 1.02, r * .96, 0, 0, 7); g.fill(); g.drawImage(c, X(x) - c.width * k / 2, Y(y) - c.height * k / 2, c.width * k, c.height * k); g.restore(); }
  function stick(x, y, a, pull) { const c = Math.cos(a), s = Math.sin(a), t = R + .5 + pull, L = 46; g.save(); g.translate(X(x - c * t), Y(y - s * t)); g.rotate(a + Math.PI); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 5; const w1 = .28 * S, w2 = .62 * S, z = g.createLinearGradient(0, 0, L * S, 0); z.addColorStop(0, '#f3dfb5'); z.addColorStop(.62, '#d3a565'); z.addColorStop(.63, '#2a1a14'); z.addColorStop(.66, '#e9b44c'); z.addColorStop(.67, '#5a1f1a'); z.addColorStop(1, '#2c0f0d'); g.beginPath(); g.moveTo(0, -w1); g.lineTo(L * S, -w2); g.lineTo(L * S, w2); g.lineTo(0, w1); g.closePath(); g.fillStyle = z; g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillRect(.3 * S, -w1, .5 * S, w1 * 2); g.fillStyle = '#3f86d8'; g.fillRect(-.12 * S, -w1, .42 * S, w1 * 2); g.restore(); }

  function draw() {
    if (wiped()) renew();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
    if (T.eyeBig && T.aim) { eyeDraw(0, 0, cw, ch); return; }
    drawBg(); g.drawImage(bg, 0, 0, cw, ch);
    const low = T.marks.filter(m => !m.over), hi = T.marks.filter(m => m.over); low.forEach(mark);
    const A = T.aim, c = P.cue(T.bs);
    if (A && c && c.on && !T.live) aimDraw(A, c);
    sink.forEach(s => drawBall(s.b, lerp(s.x, s.px, s.k), lerp(s.y, s.py, s.k), 1 - s.k * .45, 1 - s.k));
    T.bs.forEach(b => { if (b.on) drawBall(b, b.x, b.y, T.ballK || 1, b.dim ? .38 : 1); });
    if (A && c && c.on && !T.live && A.stick !== false) stick(c.x, c.y, A.ang, .4 + (A.pull || 0) * 7);
    if (T.after) T.after(g, X, Y, S); hi.forEach(mark);
    if (A && T.eyeOn && !T.live) { const r = A.live && T.eyeR || eyeRect(c); T.eyeR = r; g.save(); g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 14); g.clip(); eyeDraw(r.x, r.y, r.w, r.h); g.restore(); g.beginPath(); g.roundRect(r.x, r.y, r.w, r.h, 14); g.strokeStyle = '#e9b44c'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = 'rgba(12,9,8,.82)'; g.beginPath(); g.roundRect(r.x + 6, r.y + 5, r.w - 12, 20, 10); g.fill(); g.fillStyle = PAL.ink; g.font = '700 13px "Barlow Semi Condensed",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((k => k == null || r.w < 92 ? 'Your view' : 'Your view: the ' + k)(P.cast(T.bs, c, A.ang).n), r.x + r.w / 2, r.y + 16); } else T.eyeR = null;
  }
  function aimDraw(A, c) {
    const h = P.cast(T.bs, c, A.ang), lv = A.lines == null ? 3 : A.lines; T.hit = h; const okc = A.on ? PAL.good : '#fff';
    if (A.noghost) return line([[c.x, c.y], [c.x + Math.cos(A.ang) * 9, c.y + Math.sin(A.ang) * 9]], '#fff', 2, [.8, .8]);
    line([[c.x, c.y], [h.x, h.y]], okc, 2); 
    if (h.n != null) { ghostAt(h.x, h.y, okc); const b = T.bs.find(q => q.n === h.n), a = Math.atan2(b.y - h.y, b.x - h.x);
      if (lv > 0) { const l = lv > 2 || A.obank || A.chain ? 60 : lv > 1 ? 14 : 6, z = { x: b.x, y: b.y }, k = P.cast(T.bs, Object.assign(z, {}), a, [h.n]), e = Math.min(l, k.d); line([[b.x + Math.cos(a) * R, b.y + Math.sin(a) * R], [b.x + Math.cos(a) * e, b.y + Math.sin(a) * e]], A.on ? PAL.good : PAL.gold, 2.4, null, !(A.obank && k.rail && k.d <= l) && !(A.chain && k.n != null)); const oc = A.on ? PAL.good : PAL.gold;
        if (A.obank && k.rail && k.d <= l) { const v = [Math.cos(a), Math.sin(a)]; if (k.rail === 'left' || k.rail === 'right') v[0] *= -1; else v[1] *= -1; const q = P.cast(T.bs, { x: k.x + v[0] * .01, y: k.y + v[1] * .01 }, Math.atan2(v[1], v[0]), [h.n]); line([[k.x, k.y], [q.x, q.y]], oc, 2.4, [1, .7], true); }
        if (A.chain && k.n != null) { const m = T.bs.find(w => w.n === k.n), a3 = Math.atan2(m.y - k.y, m.x - k.x), q = P.cast(T.bs, { x: m.x, y: m.y }, a3, [h.n, k.n]); ghostAt(k.x, k.y, oc); line([[m.x + Math.cos(a3) * R, m.y + Math.sin(a3) * R], [q.x, q.y]], oc, 2.4, null, true); } }
      if (A.bad && A.bad.includes(h.n)) { g.strokeStyle = PAL.bad; g.lineWidth = 3; const q = R * S * .9; g.beginPath(); g.moveTo(X(b.x) - q, Y(b.y) - q); g.lineTo(X(b.x) + q, Y(b.y) + q); g.moveTo(X(b.x) + q, Y(b.y) - q); g.lineTo(X(b.x) - q, Y(b.y) + q); g.stroke(); }
    } else { ghostAt(h.x, h.y); if (A.bank) { let a = A.ang; const v = [Math.cos(a), Math.sin(a)]; if (h.rail === 'left' || h.rail === 'right') v[0] *= -1; else v[1] *= -1; const a2 = Math.atan2(v[1], v[0]), k = P.cast(T.bs, { x: h.x + v[0] * .01, y: h.y + v[1] * .01 }, a2); line([[h.x, h.y], [k.x, k.y]], okc, 2, [.9, .7]); if (k.n != null) ghostAt(k.x, k.y, okc); } }
  }
  /* a label goes where it hides no ball and no other label: the first of the offered places that is clear */
  function place(m, x, y, text, tries) {
    if (m.at && m.atS === S) return m.at; const px = Math.max(13, Math.min(18, 13 + (S - 7) * .5)) * (T.big ? 1.15 : 1), hw = (text.length * px * .47 + 14) / 2 / S, hh = (px + 9) / 2 / S;
    const c = P.cue(T.bs), cost = (dx, dy, i) => { const a = clamp(x + dx, hw - 4, W + 4 - hw), b = y + dy; return i * .3 + (b < -4 + hh || b > H + 4 - hh || Math.abs(a - x - dx) > 3 ? 6 : 0) + T.bs.filter(q => q.on && Math.abs(q.x - a) < hw + R * .8 && Math.abs(q.y - b) < hh + R * .8).length * (1.5) + T.marks.filter(o => o !== m && o.box && Math.abs(o.box[0] - a) < hw + o.box[2] && Math.abs(o.box[1] - b) < hh + o.box[3]).length * 4; };
    const L = tries(hw, hh).map((q, i) => [cost(q[0], q[1], i), q]).sort((u, v) => u[0] - v[0])[0][1]; m.at = L; m.atS = S; m.box = [clamp(x + L[0], hw - 4, W + 4 - hw), y + L[1], hw, hh]; return L;
  }
  function mark(m) {
    const c = m.c || PAL.gold, pul = RM() ? 0 : (Math.sin(tNow / 260) + 1) / 2;
    if (m.t === 'ring') { const b = m.n != null ? T.bs.find(q => q.n === m.n) : m; if (!b || (m.n != null && !b.on)) return; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 5.5; g.beginPath(); const r = ((m.r || R * (T.ballK || 1)) + (m.r ? 0 : .55 + pul * .3)) * S; g.arc(X(b.x), Y(b.y), r, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); if (m.fill) { g.fillStyle = m.fill; g.fill(); } if (m.text) { const k = (m.r || R * (T.ballK || 1)) + .9, q = place(m, b.x, b.y, m.text, (w, z) => { const s = b.x + (k + w) * 1.6 > W ? -1 : 1, o = []; [0, D, D * 2, D * 3].forEach(e => o.push([s * (k + w + e), 0], [-s * (k + w + e), 0])); return o.concat([[0, k + z], [0, -k - z]]); }); tag(b.x + q[0], b.y + q[1], m.text, c); } }
    else if (m.t === 'mine') { const b = T.bs.find(q => q.n === m.n); if (!b || !b.on) return; g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 1.8; g.beginPath(); g.arc(X(b.x), Y(b.y), (R + .42) * S, 0, 7); g.stroke(); }
    else if (m.t === 'line') line(m.pts, c, m.w || 3, m.dash, m.arrow);
    else if (m.t === 'ghost') { ghostAt(m.x, m.y, c); if (m.text) { const y0 = m.dy == null ? 3 : m.dy, q = place(m, m.x, m.y, m.text, (w, z) => { const e = Math.max(Math.abs(y0), R + z + .5) * Math.sign(y0); return [[m.dx || 0, e], [m.dx || 0, -e], [R + 1 + w, 0], [-R - 1 - w, 0], [0, e * 1.7], [0, -e * 1.7]]; }); tag(m.x + q[0], m.y + q[1], m.text, c); } }
    else if (m.t === 'tag') { const q = place(m, m.x, m.y, m.text, (w, z) => [[0, 0], [0, 2 * z + .4], [0, -2 * z - .4], [0, 4 * z + .8], [0, -4 * z - .8], [0, 6 * z], [0, -6 * z]]); tag(m.x + q[0], m.y + q[1], m.text, c); }
    else if (m.t === 'x') { const b = m.n != null ? T.bs.find(q => q.n === m.n) : m, q = R * S * 1.1; if (!b) return; [['rgba(0,0,0,.5)', 7], [PAL.bad, 4]].forEach(([k, w]) => { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(X(b.x) - q, Y(b.y) - q); g.lineTo(X(b.x) + q, Y(b.y) + q); g.moveTo(X(b.x) + q, Y(b.y) - q); g.lineTo(X(b.x) - q, Y(b.y) + q); g.stroke(); }); }
    else if (m.t === 'pocket') { const p = P.pocket(m.id), r = (p.side ? 2.3 : 2.6) * S; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(X(p.x), Y(p.y), r + pul * 3, 0, 7); g.stroke(); g.strokeStyle = c; g.lineWidth = 4; g.stroke(); if (m.text) tag(clamp(p.x, 3, W - 3), p.y + (p.y > H / 2 ? -4.2 : 4.2), m.text, c); }
    else if (m.t === 'zone') { g.save(); g.globalAlpha = .34 + pul * .1; g.fillStyle = c; g.beginPath(); if (m.r) g.arc(X(m.x), Y(m.y), m.r * S, 0, 7); else g.roundRect(X(m.x), Y(m.y), m.w * S, m.h * S, .8 * S); g.fill(); g.globalAlpha = 1; g.lineWidth = 2.5; g.strokeStyle = c; g.setLineDash([.9 * S, .6 * S]); g.stroke(); g.restore(); if (m.text) { const hw = m.text.length * .36 * Math.max(1, 9 / S), dx = m.r ? m.r + 1 + hw : 0; if (!m.r) tag(m.x + m.w / 2, m.y + m.h / 2, m.text, c); else { if (!m.at) m.at = [[dx, 0], [-dx, 0], [0, m.r + 2], [0, -m.r - 2]].map((q, i) => { const x = m.x + q[0], y = m.y + q[1]; return [i * .1 + (x - hw < -1 || x + hw > W + 1 || y < 1 ? 5 : 0) + T.bs.filter(b => b.on && Math.abs(b.x - x) < hw + 1.6 && Math.abs(b.y - y) < 2.8).length, q]; }).sort((u, v) => u[0] - v[0])[0][1]; tag(m.x + m.at[0], m.y + m.at[1], m.text, c); } } }
    else if (m.t === 'num') { const b = T.bs.find(q => q.n === m.n); if (!b) return; g.fillStyle = c; g.beginPath(); const r = Math.max(10, R * S * .72), o = (R * S * (T.ballK || 1) + r * .75) * .75, x = X(b.x) + o, y = Y(b.y) - o; g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#1b1210'; g.font = `800 ${r * 1.5}px "Barlow Semi Condensed",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.v, x, y + 1); }
    else if (m.t === 'arc') { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(X(m.x), Y(m.y), m.r * S, m.a, m.b); g.stroke(); if (m.text) { const k = (m.a + m.b) / 2; tag(m.x + Math.cos(k) * (m.r + 3), m.y + Math.sin(k) * (m.r + 2.6), m.text, c); } }
  }

  /* ---------- the player's-eye window ---------- */
  function eyeRect(c) { if (side) { const w = cw - T.view.w * S - 8; return { x: cw - w - 4, y: 8, w, h: Math.min(w * 1.5, ch * .42) }; } const w = Math.min(164, cw * .42), h = Math.min(w * .92, ch * .34), pad = 8, tests = []; const ax = T.aim, hh = P.cast(T.bs, c, ax.ang), pts = [[c.x, c.y], [h && hh.x, hh.y], [(c.x + hh.x) / 2, (c.y + hh.y) / 2], [c.x - Math.cos(ax.ang) * 8, c.y - Math.sin(ax.ang) * 8]].concat(T.bs.filter(b => b.on).map(b => [b.x, b.y])); T.marks.forEach(m => { if (m.t === 'pocket') { const p = P.pocket(m.id); for (let i = 0; i < 5; i++) pts.push([p.x, p.y]); } if (m.t === 'zone' && m.text) pts.push([m.x + m.r + 6, m.y], [m.x - m.r - 6, m.y], [m.x, m.y]); if (m.x != null) pts.push([m.x + (m.w || 0) / 2, m.y + (m.h || 0) / 2]); });
    [[pad, pad], [cw - w - pad, pad], [pad, ch - h - pad], [cw - w - pad, ch - h - pad]].forEach(([x, y], i) => { let s = T.eyeC === i ? -.6 : 0; pts.forEach(p => { const a = X(p[0]), b = Y(p[1]); if (a > x - 12 && a < x + w + 12 && b > y - 12 && b < y + h + 12) s++; }); tests.push([s, x, y, i]); }); tests.sort((a, b) => a[0] - b[0]); T.eyeC = tests[0][3]; return { x: tests[0][1], y: tests[0][2], w, h }; }
  function eyeDraw(x0, y0, w, h) {
    const A = T.aim, c = P.cue(T.bs); if (!c || !A) return; const ca = Math.cos(A.ang), sa = Math.sin(A.ang), hh = P.cast(T.bs, c, A.ang), dist = Math.hypot(hh.x - c.x, hh.y - c.y);
    const back = 21, ht = 12.5, ex = c.x - ca * back, ey = c.y - sa * back, fx = c.x + ca * Math.max(16, dist * .8), fy = c.y + sa * Math.max(16, dist * .8), run = Math.hypot(fx - ex, fy - ey), pitch = Math.atan2(ht - 1, run), cp = Math.cos(pitch), sp = Math.sin(pitch), F = Math.min(w * 1.5, h * 1.55), mx = x0 + w / 2, my = y0 + h * .52;
    /* to eye space: right, up, forward */
    const E = (x, y, z) => { const dx = x - ex, dy = y - ey, f = dx * ca + dy * sa, r = -dx * sa + dy * ca, u = z - ht; return [r, u * cp + f * sp, f * cp - u * sp]; }, prj = e => [mx + e[0] / e[2] * F, my - e[1] / e[2] * F], N = 1.2;
    const poly = (pts, fill, z) => { let e = pts.map(p => E(p[0], p[1], z || 0)); const out = []; for (let i = 0; i < e.length; i++) { const a = e[i], b = e[(i + 1) % e.length]; if (a[2] >= N) out.push(a); if ((a[2] >= N) !== (b[2] >= N)) { const k = (N - a[2]) / (b[2] - a[2]); out.push(a.map((v, j) => lerp(v, b[j], k))); } } if (out.length < 3) return; g.beginPath(); out.forEach((q, i) => { const s = prj(q); i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); };
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); const wall = g.createLinearGradient(0, y0, 0, y0 + h); wall.addColorStop(0, '#120c0b'); wall.addColorStop(1, '#2a1814'); g.fillStyle = wall; g.fillRect(x0, y0, w, h);
    const box = (a, b, d, e) => [[a, b], [d, b], [d, e], [a, e]]; poly(box(-4.1, -4.1, W + 4.1, H + 4.1), '#4c2413', 0); poly(box(-4.1, -4.1, W + 4.1, H + 4.1), '#7d4022', 1.3); poly(box(-1.7, -1.7, W + 1.7, H + 1.7), T.cloth[2], 1.2); poly(box(0, 0, W, H), T.cloth[1], 0);
    /* a pool of lamp light in soft steps, so the table has depth */
    [[17, .16], [12, .16], [7, .16]].forEach(([r, al]) => { const p = []; for (let i = 0; i < 20; i++) p.push([W / 2 + Math.cos(i / 20 * 6.283) * r, H * .45 + Math.sin(i / 20 * 6.283) * r * 1.8]); g.globalAlpha = al * 1.6; poly(p, T.cloth[0], 0); g.globalAlpha = 1; });
    P.POCKETS.forEach(p => { const q = [], r = p.side ? 2.05 : 2.3; for (let i = 0; i < 18; i++) q.push([p.x + Math.cos(i / 18 * 6.283) * r, p.y + Math.sin(i / 18 * 6.283) * r]); poly(q, '#070404', .4); });
    P.SEG.forEach(s => { if (!s.rail) return; const e1 = E(s.x1, s.y1, 1.2), e2 = E(s.x2, s.y2, 1.2); if (e1[2] < N && e2[2] < N) return; const cl = (a, b) => a[2] >= N ? a : a.map((v, j) => lerp(v, b[j], (N - a[2]) / (b[2] - a[2]))); const a = prj(cl(e1, e2)), b = prj(cl(e2, e1)); g.strokeStyle = 'rgba(190,240,240,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); });
    const seg3 = (a, b, col, lw) => { let p = E(a[0], a[1], .1), q = E(b[0], b[1], .1); if (p[2] < N && q[2] < N) return; if (p[2] < N) p = p.map((v, j) => lerp(v, q[j], (N - p[2]) / (q[2] - p[2]))); if (q[2] < N) q = q.map((v, j) => lerp(v, p[j], (N - q[2]) / (p[2] - q[2]))); const s = prj(p), t = prj(q); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(t[0], t[1]); g.stroke(); };
    T.marks.forEach(m => { if (m.t === 'pocket') { const p = P.pocket(m.id), q = []; for (let i = 0; i < 20; i++) q.push([p.x + Math.cos(i / 20 * 6.283) * 2.9, p.y + Math.sin(i / 20 * 6.283) * 2.9]); q.forEach((a, i) => seg3(a, q[(i + 1) % 20], m.c || PAL.gold, 3)); } });
    const lc = A.on ? PAL.good : '#fff'; if (!A.noghost) { seg3([c.x, c.y], [hh.x, hh.y], lc, 2.2); if (hh.n != null && (A.lines == null || A.lines > 0)) { const b = T.bs.find(q => q.n === hh.n), a = Math.atan2(b.y - hh.y, b.x - hh.x), l = A.far && A.lines > 2 ? P.cast(T.bs, { x: b.x, y: b.y }, a, [hh.n]).d : A.lines === 1 ? 6 : 14; seg3([b.x, b.y], [b.x + Math.cos(a) * l, b.y + Math.sin(a) * l], A.on ? PAL.good : PAL.gold, 2.4); } }
    const items = T.bs.filter(b => b.on).map(b => ({ b, e: E(b.x, b.y, R) })); if (hh.n != null && !A.noghost) items.push({ gh: 1, e: E(hh.x, hh.y, R) }); items.sort((a, b) => b.e[2] - a.e[2]);
    /* turn the ball pictures so numbers face the player: table up is view up-and-toward */
    const V = [-sa, ca, 0, -ca * sp, -sa * sp, -cp, -ca * cp, -sa * cp, sp];
    items.forEach(({ b, e, gh }) => { if (e[2] < 3) return; const s = prj(e), r = R / e[2] * F; if (gh) { g.beginPath(); g.arc(s[0], s[1], r, 0, 7); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); g.strokeStyle = lc; g.lineWidth = 2; g.stroke(); return; } const sd = prj(E(b.x + .5, b.y + .3, 0)); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(sd[0], sd[1], r * 1.1, r * .42, 0, 0, 7); g.fill(); const rp = Math.min(70, Math.max(3, r * dpr)), cvs = sprite(b, rp, mul(V, b.M || ID()), 'e' + b.n), k = r / rp; g.drawImage(cvs, s[0] - cvs.width * k / 2, s[1] - cvs.height * k / 2, cvs.width * k, cvs.height * k); });
    /* the cue, coming in from below */
    if (A.stick !== false) { const t = prj(E(c.x - ca * (R + .5 + (A.pull || 0) * 7), c.y - sa * (R + .5 + (A.pull || 0) * 7), R + (A.hit || 0) * R)), z = g.createLinearGradient(0, t[1], 0, y0 + h); z.addColorStop(0, '#f3dfb5'); z.addColorStop(1, '#c08d4c'); g.fillStyle = z; const a = w * .012 + 1.5, bb = w * .04 + 2; g.beginPath(); g.moveTo(t[0] - a, t[1]); g.lineTo(t[0] + a, t[1]); g.lineTo(mx + bb, y0 + h + 4); g.lineTo(mx - bb, y0 + h + 4); g.closePath(); g.fill(); g.fillStyle = '#3f86d8'; g.fillRect(t[0] - a, t[1] - 2, a * 2, 4); }
    g.restore();
  }

  /* ---------- time ---------- */
  function turn(b, dt) { const wx = -b.ry / R, wy = b.rx / R, l = Math.hypot(wx, wy); if (!b.M) b.M = ID(); if (l > .05) b.M = mul(rot(wx, wy, 0, l * dt), b.M); }
  function settle(b, k) { /* ease the number back to the top once the ball rests */
    const M = b.M; if (!M) return false; const z = M[8] >= 0 ? 1 : -1, tg = z > 0 ? ID() : [-1, 0, 0, 0, 1, 0, 0, 0, -1], Q = mul(tg, [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]), an = Math.acos(clamp((Q[0] + Q[4] + Q[8] - 1) / 2, -1, 1)); if (an < .02) { b.M = tg; return false; } let ax = Q[7] - Q[5], ay = Q[2] - Q[6], az = Q[3] - Q[1]; if (Math.hypot(ax, ay, az) < 1e-4) { ax = 0; ay = 0; az = 1; } b.M = mul(rot(ax, ay, az, an * k), M); return true; }
  function advance(dt) { /* dt in seconds of play */
    acc += dt; const ev = T.ev; let go = true; while (acc >= P.DT && go) { acc -= P.DT; const h0 = ev.hits.length, r0 = ev.rails.length, d0 = ev.drops.length; go = P.step(T.bs, P.DT, ev, simT); simT += P.DT; T.bs.forEach(b => b.on && (b.rx || b.ry) && turn(b, P.DT));
      if (T.trail) T.trail.forEach(k => { const b = T.bs.find(q => q.n === k.n), p = k.pts[k.pts.length - 1]; if (b && b.on && (!p || Math.hypot(p[0] - b.x, p[1] - b.y) > .5)) k.pts.push([b.x, b.y]); });
      for (let i = h0; i < ev.hits.length; i++) if (ev.hits[i].v > 2) { Snd.play('hit', ev.hits[i].v / 130); if (T.onHit) T.onHit(ev.hits[i], ev); } for (let i = r0; i < ev.rails.length; i++) if (ev.rails[i].v > 3) Snd.play('rail', ev.rails[i].v / 120);
      for (let i = d0; i < ev.drops.length; i++) { const d = ev.drops[i], b = T.bs.find(q => q.n === d.n); Snd.play('drop'); sink.push({ b, x: b.x, y: b.y, px: b.px, py: b.py, k: 0 }); if (T.onDrop) T.onDrop(d); } }
    if (!go || simT > 22) { if (sink.length && !RM()) { stopIn = Math.max(stopIn, .01); } T.live = false; settling = 1; const f = onDone; onDone = null; T.trailOff && T.trailOff(); if (f) f({ ev, bs: T.bs, t: simT }); } }
  let stopIn = 0;
  function frame(t) { raf = 0; if (dead) return; const dt = last ? Math.min(.05, (t - last) / 1000) : .016; last = t; tNow = t; dirty = false; let more = false;
    if (cam) { cam.t += dt * 1000; const k = Math.min(1, cam.t / cam.ms), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k); cam.now = { x: lerp(cam.from.x, cam.to.x, e), y: lerp(cam.from.y, cam.to.y, e), w: lerp(cam.from.w, cam.to.w, e), h: lerp(cam.from.h, cam.to.h, e), pin: cam.to.pin }; if (k >= 1) cam = null; fit(); more = true; }
    if (T.live && !T.paused) { advance(dt * T.rate * hurry); more = true; }
    if (sink.length) { sink.forEach(s => s.k += dt * 5); sink = sink.filter(s => s.k < 1); more = true; }
    if (settling && !T.live) { let any = false; T.bs.forEach(b => { if (b.on && settle(b, RM() ? 1 : Math.min(1, dt * 9))) any = true; }); if (any) more = true; else settling = 0; }
    if (T.tick) { if (T.tick(dt)) more = true; }
    if (T.marks.some(m => ['ring', 'pocket', 'zone'].includes(m.t)) && !RM()) more = true;
    draw(); if ((more || dirty) && !raf) raf = requestAnimationFrame(frame); }

  /* ---------- fingers ---------- */
  /* the table is measured once, when the finger lands, so nothing that changes on the page can move the aim */
  let down = null, box = null; const at = (e, fresh) => { if (fresh || !box) box = cv.getBoundingClientRect(); return [e.clientX - box.left, e.clientY - box.top]; };
  cv.addEventListener('pointerdown', e => { Snd.wake(); const p = at(e, true); if (T.live) { hurry = 3; return; } const q = T.eyeR; const eye = !!(T.eyeBig || q && p[0] > q.x && p[0] < q.x + q.w && p[1] > q.y && p[1] < q.y + q.h); down = { p, id: e.pointerId, moved: false, eye }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (T.onDown) T.onDown(toT(...p), p); });
  cv.addEventListener('pointermove', e => { if (!down || e.pointerId !== down.id) return; const p = at(e); if (Math.hypot(p[0] - down.p[0], p[1] - down.p[1]) > 7) down.moved = true; if (T.onMove) T.onMove(toT(...p), p, down); });
  const up = e => { if (!down || e.pointerId !== down.id) return; const d = down, p = at(e); down = null; if (T.onUp) T.onUp(toT(...p), p, d, e.type !== 'pointerup'); if (d.eye && !d.moved) { T.eyeBig = !T.eyeBig; if (T.onEye) T.onEye(T.eyeBig); poke(); return; } if (!d.moved && e.type === 'pointerup' && T.onTap) T.onTap(toT(...p), p); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  /* a still table is not redrawn, so look now and then, and whenever the player comes back to the app */
  const check = () => { if (!document.hidden && wiped()) { renew(); draw(); } }, watch = KEEP ? setInterval(check, 700) : 0, back = () => { if (!document.hidden) { renew(); poke(); } }; document.addEventListener('visibilitychange', back);
  const ro = new ResizeObserver(size); ro.observe(host); size(); ready = true;
  if (document.fonts && document.fonts.ready) document.fonts.load('800 20px "Barlow Semi Condensed"').then(() => { for (const k in GLYPH) delete GLYPH[k]; spr = {}; poke(); }).catch(() => {});

  return Object.assign(T, {
    FULL, FAR, NEAR, toT, X: x => X(x), Y: y => Y(y), poke, look, size,
    set(bs, keep) { T.bs = P.clone(bs); T.bs.forEach(b => { b.M = keep && b.M || ID(); }); T.live = false; onDone = null; sink = []; T.ev = null; T.trail = null; poke(); },
    /* play a shot in real time. shot = { ang, sp, hit, side }. done({ ev, bs }) when everything stops */
    shoot(shot, done) { const c = P.cue(T.bs); T.start = P.clone(T.bs); T.ev = P.newEv(); P.strike(c, shot.ang, shot.sp, shot.hit, shot.side); simT = 0; acc = 0; hurry = 1; T.live = true; T.eyeBig = false; onDone = done; Snd.play('cue', shot.sp / 200); poke(); },
    hurry() { hurry = 3; }, stop() { T.live = false; onDone = null; },
    /* finish the shot that is rolling right now, at once */
    finish() { if (T.live) advance(30); },
    destroy() { dead = true; clearInterval(watch); document.removeEventListener('visibilitychange', back); cancelAnimationFrame(raf); ro.disconnect(); }
  });
}
window.PT = { Table, Snd, PAL, COL, FULL, FAR, NEAR, clamp, lerp, RM, setCloth(c) { CLOTH = c; }, ballURL(n, px) { const c = document.createElement('canvas'); paintBall(c, n, ID(), px); return c.toDataURL(); } };
})();
