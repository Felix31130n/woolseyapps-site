/* Learn Pool: how a lesson plays. A lesson is a list of steps: cards (words under a moving table) and rounds.
   Kinds of round:
     shoot    take the shot with the slingshot                             ghost   the same, but you place the see-through ball
     tap      tap a ball, a pocket or a marked spot                       call    watch a shot, then tap the ruling
     place    ball in hand: drag the cue ball somewhere good              predict drag the ring to where the cue ball will stop
     order    tap balls in the order you would play them
   A round is made fresh by the lesson's maker each time, so a missed one comes back as a new question on the same idea. */
(function () {
'use strict';
const P = window.PH, MK = window.MK, { Table, Snd, PAL, clamp, RM } = window.PT, { W, H, R, D } = P;
function h(tag, a, ...kids) {
  const e = document.createElement(tag);
  if (a) for (const k in a) { const v = a[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v); }
  kids.flat(9).forEach(c => { if (c == null || c === false) return; e.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); }); return e;
}
const HAND = '<svg viewBox="0 0 48 56" width="46" height="54" aria-hidden="true"><path d="M17 30V9a5 5 0 0 1 10 0v16l3-1a4.5 4.5 0 0 1 6 2l1 1a4.5 4.5 0 0 1 6 4v9c0 9-6 14-14 14h-3c-5 0-8-2-11-6L5 36c-3-5 2-9 6-6z" fill="#fff" stroke="#26130e" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const strip0 = s => String(s).replace(/<[^>]+>/g, '');
const PN = id => P.pocket(id).name, BN = n => n === 0 ? 'the cue ball' : 'the ' + n;
/* how far the cue is pulled (0 to 1) and how fast the ball leaves. 'soft' is a gentler cue for the rolling rounds */
const CURVE = m => m === 'soft' ? [4, 56, 1.2] : [8, m ? 336 : 182, 1.6], spOf = (p, m) => { const c = CURVE(m); return c[0] + c[1] * Math.pow(p, c[2]); }, pullOf = (sp, m) => { const c = CURVE(m); return Math.pow(clamp((sp - c[0]) / c[1], 0, 1), 1 / c[2]); };

/* ---------- the moving hand: path in table inches, or a function giving screen points inside el ---------- */
function hand(root, pts, tap) { const e = h('div', { class: 'hand', html: HAND }); root.appendChild(e); let t0 = 0, dead = false; const go = t => { if (dead || !e.isConnected) return; if (!t0) t0 = t; const p = pts(), k = ((t - t0) % (tap ? 1500 : 2400)) / (tap ? 1500 : 2400); let q = p[0], dn = false; if (tap) { dn = k > .45 && k < .65; } else if (k > .18) { dn = k < .86; const u = clamp((k - .22) / .5, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(u)), f = u - i; q = [p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f]; } e.style.left = q[0] + 'px'; e.style.top = q[1] + 'px'; e.classList.toggle('dn', dn); if (!RM()) requestAnimationFrame(go); }; requestAnimationFrame(go); return () => { dead = true; e.remove(); }; }

/* ---------- the slingshot: press anywhere, pull back, swing until the line turns green, let go ----------
   o: ang (where the cue rests), locked (aim is set, only the pull counts), lines, snaps() (shots that count as green), mag (how far off still locks on),
      zone [a, b] (the green part of the power bar, 0 to 1), showZone, must (no shot until green), free (nothing to turn green: words to show instead), quiet (words when green is hidden),
      best (the shot the moving hand shows), say(step, words, look), fire(ang, pull, shot), bank, obank, chain, touch */
const NEARBY = 22, turnOf = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const SAY = { pull: 'Press the table and pull back, like a slingshot.', more: 'Keep holding. Pull back farther.', swing: 'Swing sideways until the line turns green.', go: 'Green! Let go to shoot.', not: 'Not yet. Swing until the line turns green.', edge: 'Start farther from the edge.' }, WAY = w => `Move your finger ${w} until the line turns green.`;
/* the words over the table keep room for their longest line, so the table never moves while you aim */
function roomy(el, inner, list) { const t = el.querySelector(inner); if (!t) return; const was = t.innerHTML, hid = el.hidden; let m = 0; el.style.minHeight = ''; el.hidden = false; list.filter(Boolean).forEach(x => { t.textContent = x; m = Math.max(m, Math.ceil(el.getBoundingClientRect().height)); }); t.innerHTML = was; el.hidden = hid; if (m) el.style.minHeight = m + 'px'; }
function Sling(T, o) {
  const host = T.cv.parentNode, fill = h('s'), zn = h('u', { hidden: true }), tick = h('em', { hidden: true }), pow = h('div', { class: 'pow', 'aria-hidden': 'true' }, h('b', null, 'Hard'), h('div', null, zn, fill, tick), h('b', null, 'Soft')), c = () => P.cue(T.bs), px = () => [T.X(c().x), T.Y(c().y)];
  let st = null, log = [], snap = null, off = false, nos = 0, way = '', k = 0, was = false, sm = null, stopHand = null, last = '';
  const A = { ang: 0, lines: 0, far: 1, on: false, pull: 0, hit: 0, bank: o.bank, obank: o.obank, chain: o.chain }, range = () => clamp(host.clientHeight * .3, 110, 160);
  host.append(pow); if (o.zone && o.showZone !== false) { zn.hidden = false; zn.style.bottom = o.zone[0] * 100 + '%'; zn.style.height = (o.zone[1] - o.zone[0]) * 100 + '%'; }
  /* the bar rides on the rail that has less going on beside it */
  const busy = x => T.bs.filter(b => b.on && Math.abs(b.x - x) < 5).length + T.marks.reduce((n, m) => { const q = m.t === 'pocket' ? P.pocket(m.id).x : m.t === 'zone' ? clamp(x, m.x - m.r, m.x + m.r) : -99; return n + (Math.abs(q - x) < 5 ? 2 : 0); }, 0); let left = false;
  const ride = () => { if (!pow.isConnected) return; const w = host.clientWidth, e = T.eyeR; if (e && w - T.view.w * T.S < 60) left = e.x > w / 2; if (left) { pow.style.right = 'auto'; pow.style.left = Math.max(3, T.X(-4.4)) + 'px'; } else { pow.style.left = 'auto'; pow.style.right = Math.max(3, w - T.X(P.W + 4.4)) + 'px'; } requestAnimationFrame(ride); }; requestAnimationFrame(() => { left = !T.eyeOn && busy(P.W) > busy(0) + 1; ride(); });
  const say = (n, t, cl) => { const key = n + t + (cl || ''); if (key === last) return; last = key; if (o.say) o.say(n, t, cl); };
  const near = a => { let r = null; for (const s of o.snaps ? o.snaps() : []) { const d = turnOf(a, s.ang); if (d < Math.max(s.tol * (o.mag || 1.6), .013) * (1 + .4 * Math.min(nos, 4)) * (s === snap || snap && turnOf(s.ang, snap.ang) < 1e-6 ? 1.35 : 1) && (!r || d < r.d)) r = { d, s }; } return r && r.s; };
  const bar = v => { k = v;  fill.style.height = v * 100 + '%'; pow.classList.toggle('on', v > 0); };
  const aim = (a, v) => { snap = o.locked ? null : near(a); A.ang = o.locked ? o.ang : snap ? snap.ang : a; A.on = !!o.locked || !!snap && !o.quiet; A.lines = o.lines == null ? 3 : o.lines; A.noghost = false; A.pull = v * .85; A.live = 1; bar(v); if (T.aim !== A) T.aim = A; T.poke(); };
  const rest = quiet => { snap = null; Object.assign(A, { ang: o.ang, lines: o.locked ? 3 : 0, on: !!o.locked, noghost: !o.locked, pull: 0, live: 0 }); bar(0); if (T.aim !== A) T.aim = A; T.poke(); if (!quiet) say(1, o.start || SAY.pull); };
  /* which way the finger still has to go, as the player sees it on the screen */
  const toward = () => { if (o.must !== true || !st || !sm) return ''; const a = Math.atan2(st[1] - sm[1], st[0] - sm[0]), L = Math.hypot(st[0] - sm[0], st[1] - sm[1]), s = o.snaps().slice().sort((x, y) => turnOf(a, x.ang) - turnOf(a, y.ang))[0]; if (!s) return ''; const dx = st[0] - Math.cos(s.ang) * L - sm[0], dy = st[1] - Math.sin(s.ang) * L - sm[1], side = way === 'left' || way === 'right'; way = Math.abs(dx) * (side ? 1.5 : way ? .67 : 1) > Math.abs(dy) ? dx < 0 ? 'left' : 'right' : dy < 0 ? 'up' : 'down'; return WAY(way); };
  const words = v => { const z = o.zone; if (!o.locked && !snap) return o.free ? say(2, o.free, 'go') : say(2, toward() || SAY.swing); if (o.quiet) return say(3, o.quiet); const g = o.locked ? 2 : 3; if (z && o.showZone !== false) return v < z[0] ? say(g, 'Pull back more, until the bar reaches green.') : v > z[1] ? say(g, 'Too far. Ease back to the green.') : say(g, 'Right there! Let go to shoot.', 'go'); if (z) return say(g, 'Let go when the power feels right.', 'go'); say(g, o.locked ? 'Now let go to shoot.' : SAY.go, 'go'); };
  /* the pull always has room: near the edge of the screen a shorter pull counts as a full one */
  const room = (p, ux, uy) => { const r = host.getBoundingClientRect(), x = p[0] + r.left, y = p[1] + r.top, w = innerWidth, hh = innerHeight; return Math.min(ux > .01 ? (w - 8 - x) / ux : ux < -.01 ? (8 - x) / ux : 1e4, uy > .01 ? (hh - 8 - y) / uy : uy < -.01 ? (8 - y) / uy : 1e4); };
  const unhand = () => { if (stopHand) { stopHand(); stopHand = null; } };
  T.onDown = (t, p) => { if (off) return; unhand(); if (o.touch) o.touch(); st = p; sm = null; log = []; was = false; way = ''; rest(true); };
  T.onMove = (t, p) => {
    if (!st || off) return; sm = sm ? [sm[0] + (p[0] - sm[0]) * .6, sm[1] + (p[1] - sm[1]) * .6] : p; const dx = st[0] - sm[0], dy = st[1] - sm[1], L = Math.hypot(dx, dy);
    if (L < NEARBY) { rest(true); log = []; return say(1, was ? 'Let go here to start over.' : L > 5 && room(st, -dx / L, -dy / L) < NEARBY + 16 ? SAY.edge : SAY.more); }
    was = true; T.eyeBig = false; const R0 = clamp(room(st, -dx / L, -dy / L) - NEARBY, 50, range()), v = clamp((L - NEARBY) / R0, 0, 1), a = Math.atan2(dy, dx); log.push([performance.now(), a, v]); if (log.length > 50) log.shift(); aim(a, v); words(v);
  };
  T.onUp = (t, p, d, gone) => {
    if (!st || off) return; st = null; const now = performance.now(), q = log.filter(z => now - z[0] > 70).pop() || log[log.length - 1]; log = []; if (!q || gone) return rest();
    aim(q[1], q[2]); const s = snap, ang = A.ang, v = q[2]; const no = !s && !o.locked && !o.free && (typeof o.must === 'function' ? o.must(ang) : o.must && SAY.not); if (no) { nos++; rest(true); say(2, no, 'no'); if (o.must === true) setTimeout(() => { if (!st && !off && !stopHand && pow.isConnected) demo(); }, 1700); return; }
    tick.hidden = false; tick.style.bottom = v * 100 + '%'; o.fire(ang, v, s);
  };
  /* a hand that does the whole move, with the real line and the real bar, until the player touches the table */
  function demo() {
    const b = o.best; if (!b) return () => {}; unhand(); const e = h('div', { class: 'hand', html: HAND }), v = o.zone ? (o.zone[0] + o.zone[1]) / 2 : .5, len = NEARBY + range() * v, side = Math.cos(b.ang) > 0 ? 1 : -1, off0 = b.ang + side * .42; host.append(e); let t0 = 0, dead = false;
    const at = a => { const q = px(), l = len, x1 = q[0] - Math.cos(b.ang) * l, y1 = q[1] - Math.sin(b.ang) * l, sx = clamp(x1, 24, host.clientWidth - 50) - x1, sy = clamp(y1, 20, innerHeight - host.getBoundingClientRect().top - 40) - y1; return u => [q[0] + sx - Math.cos(a) * l * u, q[1] + sy - Math.sin(a) * l * u]; };
    const go = t => { if (dead || !e.isConnected) return; if (!t0) t0 = t; const T0 = o.locked ? 3600 : 6000, u = RM() ? .8 : ((t - t0) % T0) / T0, e1 = z => z * z * (3 - 2 * z), pullk = clamp((u - .12) / (o.locked ? .5 : .26), 0, 1), sw = o.locked ? 1 : clamp((u - .44) / .28, 0, 1), up = u > .88, a = off0 + (b.ang - off0) * e1(sw), a1 = o.locked ? b.ang : a, pt = at(a1)(e1(pullk)); e.style.left = pt[0] + 'px'; e.style.top = pt[1] + 'px'; e.classList.toggle('dn', u > .08 && !up); e.style.opacity = u > .95 ? 0 : 1; if (up || pullk < .1) rest(true); else aim(a1, v * e1(pullk)); if (u < .08) say(1, o.start || SAY.pull); else if (o.locked ? pullk > .9 : pullk >= 1) words(v); if (!RM()) requestAnimationFrame(go); };
    requestAnimationFrame(go); stopHand = () => { dead = true; e.remove(); if (T.aim === A) rest(true); }; return unhand;
  }
  rest(); if (o.box) roomy(o.box[0], o.box[1], [o.start || SAY.pull, SAY.more, SAY.edge, 'Let go here to start over.', o.free, o.quiet].concat(o.locked || o.free ? [] : [SAY.swing, SAY.not, SAY.go], o.must === true && !o.free ? [WAY('right')] : [], o.zone && o.showZone !== false ? ['Pull back more, until the bar reaches green.', 'Right there! Let go to shoot.'] : [], o.words || []));
  return { A, o, demo, rest, unhand, get snap() { return snap; }, get pull() { return k; }, set(k2, v) { o[k2] = v; }, off(b) { off = b; st = null; pow.hidden = b; if (b) unhand(); else { last = ''; rest(); } }, hold(s) { Object.assign(A, { ang: s.ang, lines: 3, on: true, noghost: false, pull: .4 }); T.aim = A; T.poke(); }, kill() { unhand(); pow.remove(); T.onDown = T.onMove = T.onUp = null; if (T.aim === A) { T.aim = null; T.poke(); } } };
}
/* how fast the ball leaves. A green line always gets enough speed to reach the pocket; near the green part of the bar the speed is made exact */
const slingSp = (v, md, s, zone, want) => zone && want && v >= zone[0] && v <= zone[1] ? want : Math.max(spOf(v, md), s && s.p && s.d2 != null && !zone ? P.needSpeed(s) : 0);
const zoneFor = (sp, a, b, md) => { const x = pullOf(sp * a, md), y = pullOf(sp * b, md), m = (x + y) / 2, w = Math.max((y - x) / 2, .1), lo = clamp(m - w, .05, .8); return [lo, Math.max(lo + 2 * w > 1 ? 1 : lo + 2 * w, lo + .16)]; };
/* a touch of tip height so the cue ball doesn't follow the ball in */
const calm = (bs, ang, sp) => { for (const q of [0, -.2, -.35, .15]) if (!P.run(bs, { ang, sp, hit: q }).ev.drops.some(d => !d.n)) return q; return 0; };
/* a shot taken right should not scratch by a hair: try the same shot a touch softer or harder until it does what was asked */
const tidy = (bs, ang, sp, hit, ok) => { for (const f of [1, .985, 1.015, .97, 1.03, .955, 1.045, .93, 1.07]) if (ok(P.run(bs, { ang, sp: sp * f, hit }))) return sp * f; return sp; };
/* the spin picker: where the tip meets the cue ball */
function SpinBtn(o) {
  const v = { x: 0, y: 0 }, dot = h('i'), put = (d, s) => { d.style.left = 50 + v.x * 100 * s + '%'; d.style.top = 50 - v.y * 100 * s + '%'; }; let d2 = null, big = null;
  /* a ball you drag the red dot on */
  const Ball = () => { d2 = h('i'); const ball = h('button', { class: 'spinb drag', type: 'button', 'aria-label': 'Drag the red dot' }, h('div', { class: 'lim' }), d2); let dn = false; put(d2, .64); const mv = e => { const r = ball.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width - .5, y = .5 - (e.clientY - r.top) / r.height; x /= .64; y /= .64; const l = Math.hypot(x, y); if (l > .5) { x *= .5 / l; y *= .5 / l; } if (o && o.updown) x = 0; v.x = Math.abs(x) < .06 ? 0 : x; v.y = Math.abs(y) < .06 ? 0 : y; put(dot, .7); put(d2, .64); if (o && o.change) o.change(v); };
    ball.addEventListener('pointerdown', e => { Snd.wake(); dn = true; if (o && o.touch) o.touch(); try { ball.setPointerCapture(e.pointerId); } catch (z) {} mv(e); }); ball.addEventListener('pointermove', e => dn && mv(e)); ball.addEventListener('pointerup', () => { if (dn && o && o.done) o.done(v); dn = false; }); return ball; };
  const api = { v, set(x, y) { v.x = x; v.y = y; put(dot, .7); if (d2) put(d2, .64); if (o && o.change) o.change(v); }, close() { if (big) { big.remove(); big = null; } } };
  if (o && o.open) { api.el = Ball(); return api; }
  const b = h('button', { class: 'spinb', type: 'button', 'aria-label': 'Where to hit the cue ball' }, dot); put(dot, .7);
  b.addEventListener('click', () => { if (big) return api.close(); Snd.play('tap'); big = h('div', { class: 'spinbig' }, h('b', null, 'Drag the red dot. The cue hits there.'), Ball(), h('button', { class: 'btn sm', type: 'button', onclick: api.close }, 'Done')); b.closest('.full').appendChild(big); });
  api.el = b; return api;
}

/* which way to move the aim, as seen on the screen */
const toward = (g, w) => { if (!w) return 'Aim at the side away from the pocket.'; const x = w[0] - g[0], y = w[1] - g[1]; return Math.abs(x) > Math.abs(y) ? `Point the line a little more to the ${x > 0 ? 'right' : 'left'}.` : `Point the line a little ${y > 0 ? 'lower' : 'higher'}.`; };
/* what went wrong with a shot at ball n into pocket p, said from where the player stands */
function diagnose(res, start, n, p, want) {
  const ev = res.ev, dr = ev.drops, hit = dr.some(d => d.n === n), scr = dr.some(d => d.n === 0); if (scr) return { picked: 'a scratch', did: 'The cue ball fell in a pocket.', tip: 'Pull back a little less.' };
  if (ev.first == null) return { picked: 'a miss', did: `The cue ball missed the ${n}.`, tip: 'Point the line at the ' + n + '.' };
  if (ev.first !== n) return { picked: 'the ' + ev.first + ' first', did: `You hit the ${ev.first} first.`, tip: `Find a clear path to the ${n}.` };
  if (hit) { const d = dr.find(q => q.n === n); return { picked: 'the ' + PN(d.p) + ' pocket', did: `It dropped in the ${PN(d.p)} pocket.`, tip: 'Look for the ringed pocket.' }; }
  const s = start.find(b => b.n === n), g = ev.ghost, pk = P.pocket(p || (want && want.p)), a = Math.atan2(s.y - g[1], s.x - g[0]), w = Math.atan2(pk.ty - s.y, pk.tx - s.x); let e = a - w; e = Math.atan2(Math.sin(e), Math.cos(e)); const l = Math.hypot(pk.tx - s.x, pk.ty - s.y);
  if (Math.abs(e) * l < (pk.side ? 1.2 : 1.5)) return { picked: 'too soft', did: 'Good line, but too soft.', tip: 'Pull back farther.' };
  return { picked: 'a miss', did: `The ${n} missed the pocket.`, tip: toward(g, want && want.g) };
}

/* what a shot shows about aiming: how much of the ball was hit, and where. f = 1 is full in the middle, 0 is a miss */
const fullness = cut => 1 - Math.sin(Math.min(90, cut) * Math.PI / 180);
function whyHit(res, start, ang) { const ev = res.ev, b = start.find(q => q.n === ev.first), c = P.cue(start); if (!b || !ev.ghost) return 'In it goes.'; const a = ang == null ? Math.atan2(ev.ghost[1] - c.y, ev.ghost[0] - c.x) : ang, d = turnOf(a, Math.atan2(b.y - ev.ghost[1], b.x - ev.ghost[0])) * 180 / Math.PI, f = fullness(d);
  return f > .86 ? `A straight shot. You hit the ${b.n} full, right in the middle.` : f > .62 ? `You hit most of the ${b.n}, a little off the middle, so it turned a little.` : f > .36 ? `You hit about half of the ${b.n}, so it turned toward the pocket.` : `You hit just the edge of the ${b.n}, so it turned a lot.`; }

/* a starting aim that is off, but still touches the ball, so the picture makes sense */
const offAim = (c, b, k) => P.angTo(c, [b.x, b.y]) + MK.pick([-1, 1]) * Math.asin(clamp(D * (k || MK.rnd(.45, .8)) / Math.hypot(b.x - c.x, b.y - c.y), 0, .9));

/* a picture of the cue ball with the tip on it */
const tipShow = y => { const d = h('i'), b = h('span', { class: 'spinb', 'aria-hidden': 'true' }, d); d.style.left = '50%'; d.style.top = 50 - y * 70 + '%'; return h('div', { class: 'tipsh' }, b, h('span', null, y > .1 ? 'The cue hits it high' : y < -.26 ? 'The cue hits it low' : 'The cue hits it just below the middle')); };
/* say what went down, where it went down */
const dropTags = res => { const at = {}; res.ev.drops.forEach(d => (at[d.p] = at[d.p] || []).push(d.n)); return Object.keys(at).map(id => ({ t: 'pocket', id, c: '#fff', text: at[id].map(n => n ? 'The ' + n : 'Cue ball').join(', '), over: 1 })); };

/* ---------- one lesson ---------- */
function Level(e, o) {
  const A = window.APP, lv = e.lv, daily = o && o.daily, S = A.S, big = !!S.set.big;
  const askEl = h('div', { class: 'ask', role: 'status' }), num = h('i'), stxt = h('p'), stepEl = h('div', { class: 'step', role: 'status', hidden: true }, num, stxt), host = h('div', { class: 'host' }), pan = h('div', { class: 'pan' }), bar = h('i'), root = h('main', { class: 'full play' }, A.topbar(daily ? 'Daily challenge' : lv.t, () => A.show(A.Home())), h('div', { class: 'bar' }, bar), askEl, stepEl, host, pan);
  let T = null, hd = null, timers = [], cur = null, dead = false; const steps = o && o.steps || expand(lv.steps), again = []; let i = -1, right = 0, total = 0, doneR = 0, phase = 'play'; const nR = steps.filter(s => s.make).length; let kStreak = 0, fixed = 0, late = 0;
  const later = (f, ms) => { const t = setTimeout(() => { if (!dead) f(); }, window.__fast ? ms / 12 : ms); timers.push(t); return t; }, quiet = () => { timers.forEach(clearTimeout); timers = []; if (hd) hd(); hd = null; };
  root._clean = [() => { dead = true; quiet(); if (T) T.destroy(); }];
  function expand(st) { const out = []; let ri = 0; st.forEach(s => { if (s.make) { for (let k = 0; k < (s.n || 1); k++) out.push({ make: s.make, i: ri++, k }); } else out.push(s); }); return out; }
  const pct = () => bar.style.width = Math.round(100 * Math.max(0, i) / (steps.length + again.length)) + '%';
  const ask = (q, sm) => { askEl.innerHTML = ''; askEl.hidden = !q; if (q) askEl.append(sm ? h('small', null, sm) : '', h('b', null, q)); };
  let sling = null; const step = (n, t, cl) => { stepEl.hidden = false; num.textContent = n; stxt.textContent = t; stepEl.className = 'step' + (cl ? ' ' + cl : ''); };
  const clearT = () => { askEl.classList.remove('go'); if (sling) sling.kill(); sling = null; stepEl.hidden = true; host.style.marginBottom = ''; quiet(); T.stop(); T.onDown = T.onMove = T.onUp = T.onTap = T.onHit = T.onDrop = T.after = T.tick = null; T.aim = null; T.marks = []; T.trail = null; T.eyeOn = false; T.eyeBig = false; T.rate = window.__fast ? 14 : 1.15; };
  const showHand = (pts, tap) => { hd = hand(root, pts, tap); cur.hand = true; }, unhand = () => { if (hd) { hd(); hd = null; } if (cur) cur.hand = false; };
  const scr = (x, y) => { const r = T.cv.getBoundingClientRect(); return [r.left + T.X(x), r.top + T.Y(y)]; };

  function go() {
    clearT(); i++; pct();
    if (i >= steps.length) { if (again.length) { phase = 'fix'; const s = again.shift(); steps.push(s); return round(s); } return finish(); }
    const s = steps[i]; if (!s.make) return card(s);
    round(s);
  }
  /* ----- cards ----- */
  function card(s) {
    cur = { screen: 'card' }; ask(''); pan.className = 'pan crd'; pan.innerHTML = '';
    const nx = steps[i + 1], cs = steps.filter(z => !z.make), at = cs.indexOf(s); let first = i > 0 && !steps[i - 1].make;
    pan.appendChild(h('div', { class: 'sheet' }, h('p', { class: 'cardp', html: s.p }), h('div', { class: 'row' }, first ? h('button', { class: 'btn ghost sm', type: 'button', style: 'flex:0 0 96px', onclick: () => { Snd.play('tap'); i -= 2; go(); } }, 'Back') : null, h('button', { class: 'btn nx', type: 'button', onclick: () => { Snd.play('tap'); go(); } }, nx && nx.make ? (s.go || 'Try it') : 'Next'))));
    const d = s.demo ? s.demo() : {}; demo(d); T.onDown = () => { const b = pan.querySelector('.nx'); if (!b) return; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); };
  }
  /* the whole table on a small phone: draw the balls as big as the gaps between them allow, so the numbers can be read */
  const roomK = bs => { const v = T.view, s = Math.min(host.clientWidth / v.w, host.clientHeight / v.h); if (s > 6.2) return 1; let m = 9; bs.forEach((a, i) => bs.forEach((b, j) => { if (i < j && a.on && b.on) m = Math.min(m, Math.hypot(a.x - b.x, a.y - b.y)); })); return clamp(m / D * .96, 1, big ? 1.75 : 1.6); };
  /* the closest look that still shows everything that matters: balls, marks, answers, and where the shot ends up */
  const viewFor = (bs, shot, ms, tg, all) => { const cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return T.FAR; const s1 = Math.min(cw / 47.4, ch / 48), s2 = Math.min(cw / 47.4, ch / 86.4), ys = bs.map(b => b.y).concat((ms || []).concat(tg || []).map(m => m.t === 'pocket' ? P.pocket(m.id).y : m.p ? P.pocket(m.p).y : m.y != null ? m.y + (m.r || m.h || 1) : 0)); if (shot) { const r = P.run(bs, shot, { track: [0] }); r.bs.forEach(b => ys.push(b.on ? b.y : b.py || 0)); r.path[0].forEach(q => ys.push(q[1])); } const need = Math.min(H, Math.max(...ys) + 3); if (all || s2 > s1 * .86 || need > H - 6) return T.FULL; return need + 4.2 <= ch / s1 ? T.FAR : { x: T.FAR.x, y: T.FAR.y, w: T.FAR.w, h: need + 4.2, pin: 't' }; };
  /* a near pocket is in play: show the whole table */
  const wide = (bs, shot, ms) => (ms || []).some(m => m.t === 'pocket' && m.id[0] === 'n') || !!shot && P.run(bs, shot).ev.drops.some(d => d.p[0] === 'n') ? T.FULL : null;
  /* a picture that plays itself, over and over */
  function demo(d) {
    T.look(d.view || wide(d.bs, d.shot, d.marks) || viewFor(d.bs, d.shot, d.marks, null, d.all), 350); let dn = 0; const reset = () => { T.ballK = d.ballK || 1; T.set(d.bs); T.marks = (d.marks || []).slice(); T.eyeOn = !!d.eye; T.trail = null; if (d.shot) { T.aim = { ang: d.shot.ang, lines: d.lines == null ? 3 : d.lines, on: d.on !== false && !!d.on, pull: 0, stick: true, noghost: d.noghost, bank: d.bank }; if (d.eyeBig) T.eyeBig = true; T.poke(); later(pull, d.wait || 1700); } else if (d.still !== false && d.anim) later(() => d.anim(T, later), 700); };
    const pull = () => { let k = 0; const P0 = clamp(pullOf(d.shot.sp, d.brk), .15, 1); T.tick = dt => { k += dt * (window.__fast ? 12 : 1) / .7; if (!T.aim) return false; T.aim.pull = Math.min(1, k) * P0 * .8; if (k > 1.25) { T.tick = null; fire(); return false; } return true; }; T.poke(); };
    const fire = () => { T.aim = null; T.marks = (d.marks || []).filter(m => m.keep || m.t === 'pocket' || m.t === 'zone'); if (d.trail) T.trail = d.trail.map(n => ({ n, pts: [] })); T.after = d.trail ? trails : null; T.rate = window.__fast ? 14 : d.rate || .95; if (d.onHit) T.onHit = ev => d.onHit(T, ev); T.shoot(d.shot, r => { T.onHit = null; if (d.end) d.end(T, r); T.poke(); later(() => { T.after = null; reset(); }, d.hold || 2200); }); };
    reset();
  }
  const trails = (g, X, Y, S) => { (T.trail || []).forEach(k => { if (k.pts.length < 2) return; g.save(); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = k.c || (k.n === 0 ? '#fff' : PAL.gold); g.globalAlpha = .85; g.setLineDash([7, 6]); g.beginPath(); k.pts.forEach((p, j) => j ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke(); g.restore(); }); };

  /* ----- rounds ----- */
  function round(s, re) {
    clearT(); const fix = phase === 'fix', f = nR ? doneR / nR : 0, help = fix || o && o.help != null ? 2 : f < .4 ? 2 : f < .72 ? 1 : 0; const r = re || s.make(help, s.k, s.i); const kind = r.k + (r.lock ? '-pull' : '') + (r.spin ? '-tip' : '') + (r.obank ? '-bank' : r.bank ? '-kick' : ''), rk = r.read ? 'read-' + r.read.kind : '', isTry = !daily && !fix && (!S.tried[kind] || !!rk && !S.tried[rk]); r.help = isTry ? 2 : r.help != null ? r.help : help;
    cur = { screen: 'ask', kind, phase: isTry ? 'try' : fix ? 'fix' : 'play', s, r, id: Math.random(), over: false, tries: 0, isTry, fix, rk };
    T.ballK = r.ballK || (r.all && r.k !== 'shoot' ? 1.3 : 1); T.set(r.bs); T.marks = (r.marks || []).slice(); T.lead = null;
    ask(r.q, isTry ? r.sub ? 'Free try. ' + r.sub : 'Free try: this one doesn\'t count' : fix ? r.sub ? 'One more go. ' + r.sub : 'One more go at this one' : r.sub || ''); pan.className = 'pan ctl'; pan.innerHTML = ''; if (r.tip != null) pan.append(tipShow(r.tip)); const play = () => { KIND[r.k](r); T.look(r.view || r.k === 'call' && wide(r.bs, r.shot, r.marks) || viewFor(r.bs, r.shot, T.marks, r.targets, r.all), 350); if (r.k !== 'shoot' && !r.brk) T.ballK = Math.max(T.ballK, roomK(r.bs)); T.poke(); }; if (r.read) read(r, play); else play();
  }
  /* think first, then shoot: the player answers one question about the shot before the slingshot is live. A wrong answer is played out so they see what it does.
     read: { kind: 'spot' | 'pick', q, opts: [{ id, label, pic, at: [x, y], shot, say }], a, yes, marks, aim, eye, view } */
  function read(r, play) {
    const c = cur, d = r.read, base = T.marks.slice(), rb = d.base || base, spot = d.kind === 'spot', small = askEl.querySelector('small'), sm = small ? small.textContent : ''; let box = null;
    const setup = () => { c.screen = 'ask'; T.onTap = null; T.after = null; T.trail = null; T.set(r.bs); T.aim = d.aim != null ? { ang: d.aim, lines: 0, noghost: true, stick: true } : null; T.eyeOn = !!d.eye; T.marks = rb.concat(d.marks || [], spot ? d.opts.map(o => ({ t: 'ring', x: o.at[0], y: o.at[1], r: R, c: '#fff', fill: 'rgba(255,255,255,.3)' })) : []); askEl.classList.remove('go'); ask(d.q, sm); T.look(d.view || viewFor(r.bs, null, T.marks), 350); pan.innerHTML = '';
      if (spot) { pan.append(h('p', { class: 'note' }, d.note || 'Tap one of the white rings.')); T.onTap = (t, px) => { let b = null, bd = 40; d.opts.forEach(o => { const l = Math.hypot(o.at[0] - t[0], o.at[1] - t[1]) * T.S; if (l < bd) { bd = l; b = o; } }); if (b) choose(b); }; }
      else { box = h('div', { class: 'opts read' }, d.opts.map(o => h('button', { class: 'btn', type: 'button', 'data-id': o.id, onclick: () => choose(o) }, o.pic ? h('span', { class: 'pic', html: o.pic }) : null, h('span', null, o.label)))); pan.append(box); }
      if (c.isTry && !c.readBad) { const o = d.opts.find(z => z.id === d.a); later(() => showHand(() => { if (spot) return [scr(o.at[0], o.at[1] + .3)]; const q = box.querySelector(`[data-id="${o.id}"]`).getBoundingClientRect(); return [[q.left + q.width / 2, q.top + q.height * .6]]; }, true), 450); } T.poke(); };
    const goOn = () => { c.reading = null; c.screen = 'ask'; T.onTap = null; T.aim = null; T.eyeOn = false; pan.className = 'pan ctl'; pan.innerHTML = ''; T.set(r.bs); T.marks = base.slice(); askEl.classList.remove('go'); ask(r.q, sm); play(); };
    const choose = o => { if (c.screen !== 'ask' || c.over) return; unhand(); T.onTap = null; const start = P.clone(T.bs);
      if (o.id === d.a) { Snd.play('good'); c.screen = 'busy'; T.marks = rb.concat(d.marks || [], d.show || []); ask(d.yes, 'Yes!'); askEl.classList.add('go'); if (spot) pan.firstChild.style.visibility = 'hidden'; if (box) box.querySelectorAll('button').forEach(b => { b.disabled = b.dataset.id !== o.id; }); T.poke(); return later(goOn, c.readBad ? 1500 : 1900); }
      Snd.play('tap'); c.readBad = 1; c.screen = 'busy'; T.marks = rb.concat((d.marks || []).filter(m => m.t === 'pocket')); if (o.set) return nope(o); T.eyeOn = false; T.aim = { ang: o.shot.ang, lines: 0, on: false, stick: true, pull: .5 }; ask('Watch what happens.', sm); pan.innerHTML = ''; T.look(o.wide || viewFor(r.bs, o.shot, T.marks), 350); T.poke();
      later(() => { T.aim = null; T.trail = [{ n: o.tr || r.n, pts: [] }].concat(o.white ? [{ n: 0, pts: [] }] : []); T.after = trails; T.shoot(o.shot, res => { if (o.end) o.end(T, res); if (!o.nog && (spot || o.pic) && res.ev.ghost) T.marks.push({ t: 'ghost', x: res.ev.ghost[0], y: res.ev.ghost[1], c: PAL.bad, text: 'You hit it here', dy: 4 }); told(o, res); }); }, 800); };
    /* a wrong answer that is shown, not shot: the balls jump to where that choice would leave them */
    const nope = o => { T.aim = null; pan.innerHTML = ''; o.set(T); T.poke(); told(o, null); };
    const told = (o, res) => { Snd.play('bad'); c.screen = 'retry'; ask(d.q, sm); const again = () => { sh.remove(); setup(); }, sh = h('div', { class: 'sheet fb info' }, h('p', { html: typeof o.say === 'function' ? o.say(res) : o.say }), h('button', { class: 'btn', type: 'button', onclick: () => { Snd.play('tap'); again(); } }, 'Look again')); c.retry = again; pan.appendChild(sh); clearUnder(sh); };
    c.reading = { opts: d.opts, a: d.a }; setup(); c.solve = ok => { unhand(); if (!ok) c.readBad = 1; goOn(); return cur.solve(ok); };
  }
  /* one place judges every answer. picked and answer are what the player reads */
  function settle(ok, picked, answer, why, more) {
    const c = cur; if (c.over) return; c.over = true; unhand(); if (c.fix && ok) fixed++; Snd.play(ok ? 'good' : 'bad'); let hdT, first = !c.fix && !c.isTry; if (c.isTry) { S.tried[c.kind] = 1; if (c.rk) S.tried[c.rk] = 1; A.save(); }
    if (first) { doneR++; total++; if (ok && c.readBad) { kStreak = 0; if (daily) late++; else again.push(c.s); } else if (ok && c.tries) { late++; kStreak = 0; } else if (ok) { right++; kStreak++; } else { kStreak = 0; if (!daily && c.s) again.push(c.s); } } if (A.track && !c.isTry && c.s) A.track(daily ? c.s.from : e.id, ok);
    hdT = ok ? c.isTry ? 'That\'s it.' : c.fix ? 'You fixed it.' : c.tries || c.readBad ? 'Got it this time.' : kStreak > 2 ? `${kStreak} in a row!` : MK.pick(['Yes!', 'Good.', 'Nice.', 'You got it.', 'Clean.']) : 'Not quite.';
    const said = ok ? '' : `You picked <b>${picked}</b>. The answer is <b>${answer}</b>. `;
    c.feedback = strip0(hdT + ' ' + (more && more.said != null && !ok ? more.said : said) + why);
    const sh = h('div', { class: 'sheet fb ' + (ok ? 'ok' : 'no') }, h('div', { class: 'hd' }, hdT), h('p', { html: (more && more.said != null && !ok ? more.said : said) + why }), (!ok || c.readBad) && first && !daily ? h('p', { class: 'hint' }, 'You get one like it again at the end.') : null, h('div', { class: 'row' },
      c.isTry ? h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { S.tried[c.kind] = 0; if (c.rk) S.tried[c.rk] = 0; round(c.s); } }, 'Try again') : null, h('button', { class: 'btn nx', type: 'button', onclick: () => { if (performance.now() - t0 < 300) return; Snd.play('tap'); c.isTry ? round(c.s) : go(); } }, c.isTry ? 'Now for real' : 'Next')));
    const t0 = performance.now(); pan.appendChild(sh); c.screen = 'answered'; clearUnder(sh); T.poke();
  }
  /* if something worth seeing would sit under the words, the table makes room */
  const clearUnder = sh => { const hb = host.getBoundingClientRect(), top = sh.offsetHeight ? innerHeight - sh.offsetHeight : hb.bottom, ys = T.bs.filter(b => b.on && b.n === 0).map(b => b.y + 2).concat(T.marks.map(m => m.t === 'pocket' ? P.pocket(m.id).y + 3 : m.n != null ? (T.bs.find(b => b.n === m.n && b.on) || { y: 0 }).y + 2 : m.y != null ? m.y + 3 : 0)); if (ys.some(y => hb.top + T.Y(y) > top)) host.style.marginBottom = hb.bottom - top + 'px'; };
  const evidence = (res, start, j) => { /* mark what the referee saw */ const ev = res.ev, m = []; if (j.foul === 'wrong') { m.push({ t: 'ghost', x: ev.ghost[0], y: ev.ghost[1], c: PAL.bad, text: 'Hit this first', dy: 4 }); } if (ev.drops.some(d => d.n === 0)) m.push({ t: 'pocket', id: ev.drops.find(d => d.n === 0).p, c: PAL.bad, text: 'Cue ball went in', over: 1 }); if (j.foul === 'norail') m.push({ t: 'tag', x: W / 2, y: 26, text: 'Nothing touched a rail', c: PAL.bad, over: 1 }); return m; };

  /* leave a mark where the white ball met the other one: that spot is the lesson */
  const hitMark = res => { const g = res.ev.ghost, c = P.cue(res.bs); if (g) T.marks.push({ t: 'ghost', x: g[0], y: g[1], c: PAL.good, text: 'You hit it here', over: 1, dy: c.on && c.y > g[1] && Math.hypot(c.x - g[0], c.y - g[1]) < 8 ? -4 : 4 }); };
  const KIND = {
/* take a real shot with the slingshot. r.lock: the aim is set and only the pull counts. r.zoneW: the speed matters too, so the bar gets a green part */
    shoot(r) {
      const c = cur, goal = r.goal || ((res) => res.ev.drops.some(d => d.n === r.n && (!r.p || d.p === r.p)) && !res.ev.drops.some(d => d.n === 0)), md = r.soft ? 'soft' : r.brk;
      const hb = r.hitBest != null ? r.hitBest : r.hit || 0, pots = r.snap ? () => [r.snap] : () => { const L = P.shots(T.bs, r.legal || (r.n ? [r.n] : [])).filter(s => !r.p || s.p === r.p); return L.length || !r.best ? L : [r.best]; }, best = r.best || pots()[0]; if (r.p && !r.nomark) T.marks.push({ t: 'pocket', id: r.p }); if (r.n && !r.nomark) T.marks.push({ t: 'ring', n: r.n }); T.eyeOn = !!r.eye;
      const a0 = r.lock ? best.ang : (() => { const b = T.bs.find(q => q.n === (r.n || (r.legal || [])[0])), c0 = P.cue(T.bs); return b ? P.angTo(c0, [b.x, b.y]) : r.ang0 != null ? r.ang0 : -Math.PI / 2; })();
      const want = r.sp || P.needSpeed(best), zone = r.zoneP || (r.zoneW ? zoneFor(want, r.zoneA || .9, r.zoneW, md) : null), fits = res => goal.length < 3 ? goal(res, T.bs) : !res.ev.drops.some(d => !d.n) && (!r.p || !r.n || res.ev.drops.some(d => d.n === r.n)), showZone = !!r.zoneP || r.zone !== false && r.help > 0, n0 = r.spin ? 1 : 0;
      let dotDone = !r.spin; const say = (n, t, cl) => { if (!dotDone && n === 1) return step(1, r.dotq || 'Drag the red dot to where the cue should hit.'); step(n + n0, t, cl); };
      const sl = sling = Sling(T, { ang: a0, locked: r.lock, lines: r.help ? 3 : 2, mag: [1.5, 1.7, 2.3][r.help], snaps: pots, zone, showZone, must: c.isTry || r.help === 2, box: [stepEl, 'p'], words: r.spin ? [r.dotq || 'Drag the red dot to where the cue should hit.'] : null, best, bank: r.bank, obank: r.obank, chain: r.chain, start: r.start, say, touch: unhand, fire: (ang, v, s) => { const sp = slingSp(v, md, s || (r.lock && r.n ? best : null), r.zoneP ? null : zone, want), hit = spin ? spin.v.y : r.hit != null ? r.hit : zone ? 0 : s || r.lock ? calm(T.bs, ang, sp) : 0, well = !spin && (s || r.lock) && (!zone || v >= zone[0] && v <= zone[1]); fire(ang, well ? tidy(T.bs, ang, sp, hit, fits) : sp, hit, spin ? spin.v.x : 0, s); } });
      const spin = r.spin ? SpinBtn({ open: true, updown: r.updown, touch: () => { unhand(); }, change: v => { sl.A.hit = v.y; T.poke(); }, done: () => { if (dotDone) return; dotDone = true; sl.rest(); if (c.isTry) hd = sl.demo(); } }) : null; if (spin && r.hit != null) spin.set(0, r.hit);
      if (spin) pan.append(h('div', { class: 'dotrow' }, spin.el, h('span', null, 'High rolls on. Low comes back.'))); else pan.className = 'pan none'; c.kids = { sl, spin }; sl.rest();
      if (c.isTry || r.hand) { if (spin) showHand(() => { const q = spin.el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; return [[x, y], [x, y + (hb > 0 ? -1 : 1) * q.height * .24]]; }); else { c.hand = true; hd = sl.demo(); } }
      function fire(ang, sp, hit, side, s) {
        if (c.over || T.live) return; unhand(); if (spin) spin.close(); sl.off(true); step('…', 'Watch the balls.'); const start = P.clone(T.bs), mk = T.marks; c.screen = 'busy'; T.marks = mk.filter(m => m.t !== 'ring'); T.trail = [{ n: 0, pts: [] }].concat(r.n ? [{ n: r.n, pts: [] }] : []); T.eyeOn = false; T.aim = null; if (r.before) r.before(T);
        T.shoot({ ang, sp, hit, side }, res => { T.after = trails; stepEl.hidden = true; if (r.read) hitMark(res); if (goal(res, start, T, { ang, sp })) { const w = typeof r.why === 'function' ? r.why(res, start, { ang, sp, hit }) : r.why || whyHit(res, start, ang); return later(() => settle(true, '', '', w), 350); }
          c.tries++; const dg = r.miss ? r.miss(res, start, { ang, sp, hit }) : diagnose(res, start, r.n, r.p, best); if (!r.lock && !s && !res.ev.drops.some(d => d.n === 0)) dg.tip = 'Wait until the line turns green. Then let go.'; if (best && r.n && !r.lock) { const p = best.p ? P.pocket(best.p) : null, b = start.find(q => q.n === r.n), keepM = mk.filter(m => m.keep); T.marks = [{ t: 'ghost', x: best.g[0], y: best.g[1], c: PAL.good, text: 'Aim here', dy: keepM.some(m => m.x != null && m.y >= best.g[1] && Math.hypot(m.x - best.g[0], m.y - best.g[1]) < 12) ? -3.6 : 3.6 }, { t: 'line', pts: [[start[0].x, start[0].y], best.g], c: PAL.good, dash: [1, .8], w: 2 }, { t: 'line', pts: r.line2 || (p ? [[b.x, b.y], [p.tx, p.ty]] : []), c: PAL.good, dash: [1, .8], w: 2 }].filter(m => !m.pts || m.pts.length).concat(keepM); } T.poke();
          if (c.tries < 3) return retry(dg, start, mk); const an = r.answer || `the ${r.n} in the ${PN(best.p)} pocket`; settle(false, dg.picked, an, dg.tip + (r.whyMiss ? ' ' + r.whyMiss : ''), { said: `${dg.did || 'You got ' + dg.picked + '.'} We wanted <b>${an}</b>. ` }); });
      }
      const back = (start, mk) => { T.after = null; T.trail = null; T.set(start); T.marks = mk; T.eyeOn = !!r.eye; sl.off(false); c.screen = 'ask'; T.poke(); };
      function retry(dg, start, mk) { const say2 = (dg.did ? dg.did + ' ' : '') + dg.tip; Snd.play('bad'); c.screen = 'retry'; const again = () => { sh.remove(); back(start, mk); }, sh = h('div', { class: 'sheet fb info' }, h('p', { html: '<b>' + say2 + '</b>' }), h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { again(); show(); } }, 'Show me'), h('button', { class: 'btn', type: 'button', onclick: () => { Snd.play('tap'); again(); } }, 'Shoot again'))); pan.appendChild(sh); c.retry = again; }
      /* the table plays the right shot itself, then hands the cue back */
      function show() { if (!best) return; if (spin) spin.set(0, hb); const start = P.clone(T.bs), mk = T.marks; sl.off(true); step('…', 'Watch this one.'); c.screen = 'busy'; sl.hold(best); later(() => { T.trail = [{ n: 0, pts: [] }]; T.aim = null; const q = spin || r.hit != null ? hb : zone ? 0 : calm(T.bs, best.ang, want); T.shoot({ ang: best.ang, sp: spin ? want : tidy(T.bs, best.ang, want, q, fits), hit: q, side: 0 }, () => { T.after = trails; later(() => back(start, mk), 1200); }); }, 1000); }
      c.solve = ok => { if (ok) { const q = spin || r.hit != null ? hb : zone || md ? 0 : calm(T.bs, best.ang, want); fire(best.ang, spin ? want : tidy(T.bs, best.ang, want, q, fits), q, 0, best); } else { c.tries = 2; if (r.bad) fire(...r.bad(best)); else fire(r.lock ? best.ang : best.ang + (r.n ? .35 : .5), r.lock ? 12 : 70, 0, 0); } return { picked: '', answer: '' }; };
    },
    /* the same slingshot, but you judge where the see-through ball goes; the table picks the speed */
    ghost(r) {
      const c = cur, best = P.shots(T.bs, [r.n]).find(s => s.p === r.p), seen = c.isTry || r.help === 2; T.marks.push({ t: 'pocket', id: r.p }, { t: 'ring', n: r.n }); T.eyeOn = r.eye !== false; const b0 = T.bs.find(q => q.n === r.n); pan.className = 'pan none';
      const sl = sling = Sling(T, { ang: P.angTo(P.cue(T.bs), [b0.x, b0.y]), lines: [0, 1, 3][r.help], mag: [1.2, 1.7, 2.3][r.help], snaps: () => [best], must: seen, box: [stepEl, 'p'], best, say: step, touch: unhand, free: seen ? null : 'No green this time. Put the ghost ball in place, let go.', quiet: seen ? null : 'No green this time. Put the ghost ball in place, let go.', fire: ang => fire(ang) }); c.kids = { sl }; if (c.isTry) { c.hand = true; hd = sl.demo(); }
      function fire(ang) { if (c.over || T.live) return; unhand(); sl.off(true); step('…', 'Watch the balls.'); const start = P.clone(T.bs), mk = T.marks; c.screen = 'busy'; T.eyeOn = false; T.aim = null; T.marks = mk.filter(m => m.t === 'pocket'); T.trail = [{ n: r.n, pts: [] }]; const sp = P.needSpeed(best) * 1.1; T.shoot({ ang, sp, hit: calm(T.bs, ang, sp) }, res => { T.after = trails; stepEl.hidden = true; hitMark(res); const ok = res.ev.drops.some(d => d.n === r.n && d.p === r.p);
        if (ok) return later(() => settle(true, '', '', (typeof r.why === 'function' ? r.why(res, start) : r.why) || whyHit(res, start, ang)), 300); c.tries++; const dg = diagnose(res, start, r.n, r.p, best); dg.tip = (dg.did ? dg.did + ' ' : '') + dg.tip.replace('Point the line', 'Put the ghost ball').replace('at the', 'against the'); T.marks = [{ t: 'pocket', id: r.p }, { t: 'ghost', x: best.g[0], y: best.g[1], c: PAL.good, text: 'It goes here', dy: 3.6 }]; T.poke();
        if (c.tries < 3) { Snd.play('bad'); c.screen = 'retry'; const ag = () => { sh.remove(); T.after = null; T.trail = null; T.set(start); T.marks = mk.concat({ t: 'ghost', x: best.g[0], y: best.g[1], c: PAL.good }); T.eyeOn = r.eye !== false; sl.off(false); c.screen = 'ask'; T.poke(); }, sh = h('div', { class: 'sheet fb info' }, h('p', { html: '<b>' + dg.tip + '</b>' }), h('button', { class: 'btn', type: 'button', onclick: () => { Snd.play('tap'); ag(); } }, 'Try again')); c.retry = ag; pan.appendChild(sh); return; }
        settle(false, dg.picked, 'opposite the pocket', `The <b>ghost ball</b> goes on the spot opposite the ${PN(r.p)} pocket.`, { said: (dg.did || 'You got ' + dg.picked + '.') + ' ' }); }); }
      c.solve = ok => { if (!ok) c.tries = 2; fire(ok ? best.ang : best.ang + .12); return { picked: '', answer: '' }; };
    },
    /* tap a ball { n }, a pocket { p } or a spot { id, x, y } */
    tap(r) {
      const c = cur, tg = r.targets, at = t => { if (t.n != null) { const b = T.bs.find(q => q.n === t.n); return b ? [b.x, b.y] : [0, 0]; } if (t.p) { const p = P.pocket(t.p); return [p.x, p.y]; } return [t.x, t.y]; }, idOf = t => t.n != null ? 'b' + t.n : t.p || t.id, nm = t => t.name || (t.n != null ? 'the ' + t.n : 'the ' + PN(t.p) + ' pocket');
      if (r.dots !== false) tg.forEach(t => { if (t.n == null && !t.p) T.marks.push({ t: 'ring', x: t.x, y: t.y, r: t.r || 1.3, fill: 'rgba(255,209,102,.18)' }); else if (t.p) T.marks.push({ t: 'pocket', id: t.p }); }); if (r.aim != null) T.aim = { ang: r.aim, lines: r.lines == null ? 0 : r.lines, stick: true };
      pan.append(h('p', { class: 'note' }, r.note || (r.many ? 'Tap one. More than one can be right.' : 'Tap your answer on the table.')));
      const good = t => r.a.includes(idOf(t)), choose = t => { if (c.over) return; const ok = good(t), ans = tg.filter(good); unhand(); T.marks = T.marks.filter(m => m.t !== 'ring' && m.t !== 'pocket'); ans.forEach(z => T.marks.push(z.p ? { t: 'pocket', id: z.p, c: PAL.good } : z.n != null ? { t: 'ring', n: z.n, c: PAL.good } : { t: 'ring', x: z.x, y: z.y, r: z.r || 1.3, c: PAL.good, fill: 'rgba(125,240,166,.35)' })); if (!ok) T.marks.push(t.p ? { t: 'pocket', id: t.p, c: PAL.bad } : t.n != null ? { t: 'x', n: t.n, over: 1 } : { t: 'x', x: t.x, y: t.y, over: 1 }); T.poke();
        const fin = () => { if (r.aim != null && !r.keep) { T.after = null; T.trail = null; T.set(r.bs); T.aim = { ang: r.aim, lines: 3, stick: false }; T.eyeOn = false; T.poke(); } settle(ok, nm(t), r.ansName || (ans.length > 3 ? r.ansMany || nm(ans[0]) : ans.map(nm).join(' or ')), typeof r.why === 'function' ? r.why(t, ok) : r.why, r.said != null ? { said: r.said } : null); }; if (r.after) { c.screen = 'busy'; T.aim = null; r.after(T, () => later(fin, 350), trails); } else fin(); };
      T.onTap = (t, px) => { let b = null, bd = 1e9; tg.forEach(z => { const q = at(z), d = Math.hypot(q[0] - t[0], q[1] - t[1]) * T.S; if (d < bd) { bd = d; b = z; } }); if (b && bd < 34) choose(b); };
      if (c.isTry) { const z = tg.find(good), q = at(z); showHand(() => [scr(clamp(q[0], 0, W), clamp(q[1], 0, H) + .6)], true); }
      c.solve = ok => { const t = ok ? tg.find(good) : tg.find(z => !good(z)); choose(t); return { picked: nm(t), answer: '' }; };
    },
    /* watch a shot, then say what the referee says */
    call(r) {
      const c = cur, start = P.clone(T.bs); c.screen = 'busy'; let res0 = null, plays = 0; const base = T.marks.slice(); const box = h('div', { class: 'opts' }), wa = h('button', { class: 'btn ghost sm', type: 'button', hidden: true, onclick: () => play() }, 'Watch again, slower'); pan.append(box, wa);
      const bs = r.opts.map(([id, label]) => h('button', { class: 'btn', type: 'button', disabled: true, 'data-id': id, onclick: () => choose(id) }, label)); box.append(...bs);
      function choose(id) { if (c.over || T.live) return; const ok = id === r.a, nm = x => r.opts.find(q => q[0] === x)[1]; bs.forEach(b => { b.disabled = true; }); wa.hidden = true; if (r.mark && res0) T.marks = base.filter(m => m.keep).concat(r.mark(res0, start)); T.poke(); const fin = () => settle(ok, nm(id), nm(r.a), typeof r.why === 'function' ? r.why(id) : r.why); if (!r.shot && r.after) { c.screen = 'busy'; unhand(); T.aim = null; return r.after(T, () => later(fin, 350), trails, later); } fin(); }
      function play() { if (T.live || c.over) return; plays++; wa.hidden = true; bs.forEach(b => b.disabled = true); T.after = null; T.trail = null; T.set(start); T.marks = base.slice(); T.aim = { ang: r.shot.ang, lines: 0, noghost: true, stick: true }; if (r.first) T.onHit = () => { if (T.ev.hits.length === 1) { T.marks = T.marks.filter(m => !m.first); const tx = clamp(T.ev.ghost[0], 9, W - 9), ty = [4.6, -4.6, 7.5, -7.5, 10].map(d => T.ev.ghost[1] + d).filter(y => y > 2 && y < 58).map(y => [T.bs.filter(b => b.on && Math.abs(b.x - tx) < 7.5 && Math.abs(b.y - y) < 2.4).length, y]).sort((a, b) => a[0] - b[0])[0][1]; T.marks.push({ t: 'tag', x: tx, y: ty, text: 'Touched first: ' + T.ev.first, over: 1, first: 1 }); T.poke(); } }; c.screen = 'busy'; T.poke(); let k = 0; later(() => { T.tick = dt => { k += dt * (window.__fast ? 12 : 1) / .6; if (!T.aim) return false; T.aim.pull = Math.min(1, k) * pullOf(r.shot.sp, r.brk) * .8; if (k < 1.15) return true; T.tick = null; T.aim = null; T.trail = [{ n: 0, pts: [] }]; T.after = trails; T.rate = window.__fast ? 14 : (r.rate || 1) * (plays > 1 ? .6 : 1); T.shoot(r.shot, res => { res0 = res; if (!r.brk) dropTags(res).forEach(d => { const cl = T.marks.find(m => m.t === 'pocket' && m.id === d.id && m.text); if (cl) { d.c = PAL.gold; d.text = 'Called: ' + d.text.toLowerCase(); T.marks = T.marks.filter(m => m !== cl); } T.marks.push(d); }); if (r.shown) r.shown(T, res); c.screen = 'ask'; bs.forEach(b => b.disabled = false); wa.hidden = false; T.poke(); if (c.isTry && plays === 1) { const b = bs.find(x => x.dataset.id === r.a); showHand(() => { const q = b.getBoundingClientRect(); return [[q.left + q.width / 2, q.top + q.height * .6]]; }, true); } }); return false; }; T.poke(); }, plays > 1 ? 350 : 1100); }
      c.solve = ok => { const id = ok ? r.a : r.opts.find(x => x[0] !== r.a)[0]; choose(id); return { picked: r.opts.find(x => x[0] === id)[1], answer: r.opts.find(x => x[0] === r.a)[1] }; };
      if (r.shot) return play(); /* nothing moves: look and answer */
      if (r.aim != null) T.aim = { ang: r.aim, lines: 1, stick: true }; c.screen = 'ask'; bs.forEach(b => b.disabled = false); wa.remove(); res0 = {}; if (c.isTry) { const b = bs.find(x => x.dataset.id === r.a); showHand(() => { const q = b.getBoundingClientRect(); return [[q.left + q.width / 2, q.top + q.height * .6]]; }, true); }
    },
    /* ball in hand: put the cue ball down where the next shot is easy */
    place(r) {
      const c = cur, cb = P.cue(T.bs); let ok1 = false, grab = null; const legal = r.legal, bst = () => P.shots(T.bs, legal)[0], btn = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => fire() }, 'Shoot from here'); pan.append(btn);
      const chk = () => { ok1 = P.free(T.bs, cb.x, cb.y, 0) && !(r.above && cb.y > r.above) && !(r.behind && cb.y < r.behind); btn.disabled = !ok1 || !c.moved; T.marks = (r.marks || []).concat([{ t: 'ring', n: 0, c: ok1 ? PAL.good : PAL.bad }]); if (r.help === 2 && ok1) { const s = bst(); if (s && s.tol > .035) { const q = P.pocket(s.p), b = T.bs.find(z => z.n === s.n); T.marks.push({ t: 'line', pts: [[cb.x, cb.y], s.g], c: '#fff', dash: [1, .8], w: 2 }, { t: 'line', pts: [[b.x, b.y], [q.tx, q.ty]], c: PAL.gold, w: 2.5, arrow: 1 }); } } T.poke(); };
      T.onDown = t => { unhand(); grab = [cb.x - t[0], cb.y - t[1]]; if (Math.hypot(...grab) * T.S > 60) { cb.x = t[0]; cb.y = t[1]; grab = [0, -2.2]; } c.moved = true; }; T.onMove = t => { if (!grab) return; cb.x = clamp(t[0] + grab[0], R, W - R); cb.y = clamp(t[1] + grab[1], R, H - R); chk(); }; T.onUp = () => { grab = null; chk(); }; chk();
      const good = (() => { let b = null; for (let k = 0; k < 900; k++) { const x = MK.rnd(3, W - 3), y = MK.rnd(3, r.view === T.FULL ? H - 3 : 42); if (!P.free(T.bs, x, y, 0)) continue; const s = P.shots(T.bs, legal, { x, y })[0]; if (s && s.d1 > 5 && !(r.above && y > r.above) && !(r.behind && y < r.behind) && (!b || s.tol > b.s.tol)) b = { x, y, s }; } return b; })();
      if ((!good || good.s.tol < .04) && !r.again) return round(c.s, Object.assign(c.s.make(r.help, c.s.k, c.s.i), { again: 1 }));
      if (c.isTry) showHand(() => [scr(cb.x, cb.y + 1), scr(good.x, good.y + 1)]);
      function fire() { if (c.over || T.live) return; const s = bst(), fine = !!s && s.tol > .026; unhand(); btn.disabled = true; T.marks = []; const start = P.clone(T.bs); const end = () => { if (!fine) T.marks = [{ t: 'ghost', x: good.x, y: good.y, c: PAL.good, text: 'Try here' }, { t: 'line', pts: [[good.x, good.y], good.s.g], c: PAL.good, dash: [1, .8], w: 2 }]; T.poke(); settle(fine, 'a hard spot', 'close and in line', fine ? r.why || `Close, and nearly straight. The ${s.n} was easy from there.` : 'Get close. Line up the cue ball, your ball and a pocket.', { said: s ? 'You picked a hard spot: long, or at a sharp angle. ' : 'You picked a spot with no clear shot. ' }); };
        if (!s) return end(); c.screen = 'busy'; T.aim = { ang: s.ang, on: true, lines: 3, stick: true }; T.poke(); later(() => { T.aim = null; T.trail = [{ n: 0, pts: [] }]; T.shoot({ ang: s.ang + (fine ? 0 : (s.p[1] === 'l' ? 1 : -1) * s.tol * 1.7), sp: P.needSpeed(s) }, () => later(end, 300)); }, 900); }
      c.solve = ok => { c.moved = true; if (ok) { cb.x = good.x; cb.y = good.y; } else { let w = null; for (let k = 0; k < 500; k++) { const x = MK.rnd(3, W - 3), y = MK.rnd(3, 42); if (!P.free(T.bs, x, y, 0)) continue; const s = P.shots(T.bs, legal, { x, y })[0], v = s ? s.tol : 0; if (!w || v < w.v) w = { x, y, v }; if (v === 0) break; } cb.x = w.x; cb.y = w.y; } chk(); fire(); return { picked: '', answer: '' }; };
    },
    /* where will the cue ball stop? */
    predict(r) {
      const c = cur, m = { t: 'zone', x: r.from[0], y: r.from[1], r: r.r || 3.4, c: PAL.sky, text: 'Here?' }; T.marks.push(m); T.aim = { ang: r.shot.ang, lines: r.lines == null ? 2 : r.lines, stick: true, hit: r.shot.hit }; const btn = h('button', { class: 'btn', type: 'button', disabled: !c.isTry && false, onclick: () => fire() }, 'Check it'); pan.append(btn); let g = null;
      T.onDown = t => { unhand(); g = Math.hypot(t[0] - m.x, t[1] - m.y) * T.S < 50 ? [m.x - t[0], m.y - t[1]] : [0, 0]; if (!g[0]) { m.x = t[0]; m.y = t[1]; } T.poke(); }; T.onMove = t => { if (!g) return; m.x = clamp(t[0] + g[0], 1, W - 1); m.y = clamp(t[1] + g[1], 1, H - 1); T.poke(); }; T.onUp = () => g = null; const res0 = P.run(T.bs, r.shot, r.sec ? { max: 20 } : {}), e0 = P.cue(res0.bs); if (c.isTry) showHand(() => [scr(m.x, m.y + 1), scr(e0.x, e0.y + 1)]);
      function fire() { if (c.over || T.live) return; unhand(); btn.disabled = true; T.aim = null; T.onDown = T.onMove = null; c.screen = 'busy'; m.text = ''; T.trail = [{ n: 0, pts: [] }]; T.after = trails; T.shoot(r.shot, res => { const q = P.cue(res.bs), pts = T.trail[0].pts, near = z => Math.hypot(z[0] - m.x, z[1] - m.y) < m.r + R * .8, rl = res.ev.rails[0], i0 = r.pass && rl ? pts.findIndex(z => Math.hypot(z[0] - rl.x, z[1] - rl.y) < 1.2) : -1, ok = q.on && near([q.x, q.y]) || i0 >= 0 && pts.slice(i0 + 4).some(z => Math.hypot(z[0] - rl.x, z[1] - rl.y) > 8 && near(z)); m.c = ok ? PAL.good : PAL.bad; T.poke(); later(() => settle(ok, 'the ring', r.ans, r.why, { said: r.pass ? 'The ball missed your ring. ' : `It stopped ${Math.max(1, Math.round(Math.hypot(q.x - m.x, q.y - m.y)))} inches ${Math.abs(q.x - m.x) > Math.abs(q.y - m.y) ? q.x > m.x ? 'to the right of' : 'to the left of' : q.y < m.y ? 'above' : 'below'} the middle of your ring. ` }), 300); }); }
      c.solve = ok => { if (ok) { m.x = e0.x; m.y = e0.y; } else { m.x = e0.x > W / 2 ? 4 : W - 4; m.y = e0.y > 22 ? 5 : 40; } fire(); return { picked: '', answer: '' }; };
    },
    /* tap balls in playing order */
    order(r) {
      const c = cur, got = [], und = h('button', { class: 'btn ghost sm', type: 'button', disabled: true, onclick: () => { got.pop(); paint(); } }, 'Undo'), ck = h('button', { class: 'btn', type: 'button', disabled: true, onclick: () => fire() }, 'Play it'); pan.append(h('div', { class: 'row' }, und, ck));
      const paint = () => { T.marks = (r.marks || []).concat(got.map((n, k) => ({ t: 'num', n, v: k + 1, over: 1 }))); und.disabled = !got.length; ck.disabled = got.length !== r.of.length; T.poke(); }; T.onTap = t => { unhand(); let b = null, bd = 34; T.bs.forEach(z => { if (!z.on || !r.of.includes(z.n) || got.includes(z.n)) return; const d = Math.hypot(z.x - t[0], z.y - t[1]) * T.S; if (d < bd) { bd = d; b = z; } }); if (b) { got.push(b.n); Snd.play('tap'); paint(); } };
      if (c.isTry) { const b = T.bs.find(q => q.n === r.a[0][0]); showHand(() => [scr(b.x, b.y + .6)], true); }
      function fire() { if (c.over) return; unhand(); const ok = r.a.some(a => a.join() === got.join()), fin = () => { T.set(r.bs); ask(r.q, r.sub || ''); T.marks = r.a[0].map((n, k) => ({ t: 'num', n, v: k + 1, c: PAL.good, over: 1 })); T.poke(); settle(ok, got.join(', '), r.a[0].join(', '), typeof r.why === 'function' ? r.why(got, ok) : r.why); }; ck.disabled = und.disabled = true; if (r.after && ok) { c.screen = 'busy'; T.marks = []; ask('Watch your plan play out.'); r.after(T, fin, later); } else fin(); }
      c.solve = ok => { const s = ok ? r.a[0] : r.of.slice().sort((a, b) => r.a[0].indexOf(b) - r.a[0].indexOf(a)); got.length = 0; s.forEach(n => got.push(n)); fire(); return { picked: '', answer: '' }; };
    }
  };
  function finish() { quiet(); if (daily) return A.dailyDone(right, total); A.finish(e, right, total, fixed, late); }

  root._nav = { key: 'level', once: true, redo: () => A.start(e) };
  A.show(root); T = Table(host); T.big = big; if (e.table && e.table.cloth) T.cloth = e.table.cloth; Object.assign(T, { evidence, trails, later });
  window.__lv = { get cur() { return cur; }, get T() { return T; }, get steps() { return steps; }, round };
  i = -1; if (o && o.at) i = o.at - 1; go(); return root;
}
window.PP = { whyHit, fullness, h, Level, Sling, slingSp, calm, SpinBtn, hand, spOf, pullOf, diagnose, PN, BN, strip0, offAim, dropTags };
})();
