// Run the Team: calling the plays. Every snap is a guess against a guess: your play against their call. All odds shown to the player come from here and are the odds used.
(function (root) {
'use strict';
const F = root.FO, clamp = F.clamp, S = F.short, Z = ['stack', 'man', 'zone', 'blitz'];
const by = (a, b, c, d) => ({ stack: a, man: b, zone: c, blitz: d }), all = v => by(v, v, v, v);
// what each play does against each kind of defense. run plays: yards. throws: how often it is caught, yards, danger
const PL = F.PL = {
  inside: { n: 'Run up the middle', run: 1, m: by(1.6, 4.4, 5.6, 4.6), sd: 2.7, big: .03, fum: .008, who: 'rb', why: 'Best when they sit back' },
  outside: { n: 'Run wide', run: 1, m: by(3.8, 4.6, 3.4, 6.2), sd: 4.6, big: .06, fum: .012, who: 'rb', why: 'Best when they chase the quarterback' },
  sneak: { n: 'Push it forward', run: 1, m: by(1.3, 1.9, 2.1, 1.7), sd: .9, big: 0, fum: .01, who: 'qb', why: 'For one yard, nothing else' },
  quick: { n: 'Quick throw', c: by(.76, .6, .7, .74), y: by(6.5, 5, 5, 7), sd: 2.6, int: by(.008, .015, .01, .015), sack: by(.01, .01, .01, .03), who: 'te', why: 'Safe. Good against a rush' },
  screen: { n: 'Let them rush, toss short', c: by(.76, .64, .72, .86), y: by(4, 3, 4.5, 12), sd: 4, int: all(.008), sack: by(.02, .02, .01, .02), who: 'rb', why: 'Punishes a rush' },
  medium: { n: 'Throw over the middle', read: 1, c: by(.66, .52, .47, .5), y: all(13), sd: 3.5, int: by(.02, .03, .045, .04), sack: by(.04, .06, .05, .14), who: 'wr2', why: 'Moves the chains' },
  deep: { n: 'Throw it deep', read: 1, c: by(.46, .37, .2, .36), y: all(30), sd: 9, int: by(.03, .045, .08, .05), sack: by(.06, .08, .08, .2), who: 'wr', why: 'Best with nobody deep' },
  fake: { n: 'Fake the run, throw', read: 1, c: by(.68, .47, .4, .4), y: all(18), sd: 6, int: by(.02, .035, .05, .045), sack: by(.05, .08, .07, .2), who: 'wr', why: 'Run first, then use this' },
  trick: { n: 'Secret play', c: by(.66, .6, .56, .6), y: all(24), sd: 9, int: all(.03), sack: all(.06), who: 'te', why: 'Works once a game' } };
// the right play against the right defense counts for more: every play is pulled further from its own average
for (const k in PL) if (k !== 'sneak') { const P = PL[k], t = P.run ? P.m : P.c, a = Z.reduce((x, z) => x + t[z] / 4, 0); for (const z of Z) t[z] = P.run ? a + (t[z] - a) * 1.25 : clamp(a + (t[z] - a) * 1.35, .1, .92); }
const DF = F.DF = {
  stack: { n: 'Crowd the line', why: 'Stops runs. Weak against long throws', who: 'lb' }, man: { n: 'One man on each', why: 'Stops short throws', who: 'cb' },
  zone: { n: 'Stay deep', why: 'Nothing long. Gives up runs', who: 's' }, blitz: { n: 'Rush the quarterback', why: 'Sacks him, or gets burned', who: 'dl' }, double: { n: 'Two men on their star', why: 'Someone else must beat you', who: 'cb' } };
F.LOOK = { stack: ['They crowd the line', 'Seven men up close to stop a run. Nobody waits far back.'], man: ['Every receiver has a man on him', 'Throws will be tight. Fewer men are left to stop a run.'], zone: ['They sit back deep', 'Two men wait far back for a long throw. There is room up front.'], blitz: ['Three men creep up to rush', 'They leave open space behind them.'] };
F.FORM = { big: ['They squeeze in tight', 'Extra men up close to block. That is mostly a run.'], even: ['A normal line-up', 'It could be anything. Look at the yards they need.'], wide: ['They spread out wide', 'Four men ready to catch. That is mostly a throw.'] };
// ---- the men in each job today
F.men = g => { const L = g.line(), at = p => L.filter(x => x.pos === p).sort((a, b) => b.r - a.r), w = at('WR'); return { qb: at('QB')[0], rb: at('RB')[0], wr: w[0], wr2: w[1], te: at('TE')[0], dl: at('DL')[0], lb: at('LB')[0], cb: at('CB')[0], s: at('S')[0], k: at('K')[0] }; };
const nrm = o => { let s = 0; for (const k in o) s += o[k]; const r = {}; for (const k in o) r[k] = o[k] / s; return r; };
// what a team likes to do. It is hidden until you scout them
F.habit = (g, i) => { g.hab = g.hab || {}; const k = g.year + '.' + i; if (!g.hab[k]) { const f = Z[Math.floor(g.rnd() * 4)], f2 = ['run', 'short', 'long'][Math.floor(g.rnd() * 3)], d = {}, o = {}; for (const z of Z) d[z] = 1 + g.rnd() * .5 + (z === f ? 2.2 : 0); for (const z of ['run', 'short', 'long']) o[z] = 1 + g.rnd() * .4 + (z === f2 ? 1.6 : 0); o.long *= .8; g.hab[k] = { d: nrm(d), o: nrm(o), f, f2 }; } return g.hab[k]; };
F.scouted = (g, i) => !!(g.sct && g.sct[g.year + '.' + i]);
const PLAN = { deep: ['deep'], pound: ['inside', 'outside'], quick: ['quick', 'screen'], feed: ['deep', 'medium'], noh: ['quick', 'medium'], blitz: ['d_blitz'], back: ['d_zone'], box: ['d_stack'], shadow: ['d_double', 'd_man'], hit: ['d_man', 'd_stack'], trick: ['trick'] };
const lvl = (g, st, k) => (g.book && g.book[k] || 0) + (st.up[k] || 0);
// ---- start of a game
F.kick = (g, o, mod, pid) => {
  const T = o.t, u = g.units(), st = { o, a: 0, b: 0, seg: 0, n: 0, tot: 0, up: {}, heat: { run: 0, pass: 0 }, last: [], legs: 0, log: [], tally: {}, used: {}, know: F.scouted(g, o.i), kr: g.sel('k').r };
  st.q = { pass: u.pass + (mod.pass || 0) - T.passD, run: u.run + (mod.run || 0) - T.runD, tp: T.pass - u.passD - (mod.passD || 0), tr: T.run - u.runD - (mod.runD || 0) }; st.edge = (o.home ? 1.6 : -1.6) + (mod.pts || 0) + (g.play && g.play.round ? 1.6 : 0) - 2.8 + (g.ease && g.year === 1 ? 1.2 : 0); st.M = g.margin(g.team(0), T, o.home, mod) + (g.play && g.play.round ? 1.6 : 0); st.hab = F.habit(g, o.i); for (const k of PLAN[pid] || []) st.up[k] = 1.5; if (g.style > .04) st.up.deep = (st.up.deep || 0) + .7; if (g.style < -.04) st.up.inside = (st.up.inside || 0) + .7;
  st.star = T.star.n.split(' ').pop(); st.spos = T.star.pos; begin(g, st); return st;
};
const qu = st => st.q.pass * .6 + st.q.run * .4 + st.edge, qt = st => st.q.tp * .6 + st.q.tr * .4 - st.edge; F.quality = st => [qu(st), qt(st)];
const sides = (st, x) => { st.us = x.us; st.y = x.y; st.down = 1; st.to = Math.min(10, x.y); st.n = 0; };
const begin = (g, st) => { if (st.seg === 0) { st.t = 52; sides(st, { us: 1, y: 58 }); } else if (st.seg === 1) { st.t = 36; sides(st, { us: 0, y: 48 }); } else { st.t = 4.2; sides(st, { us: g.rnd() < .5 ? 1 : 0, y: g.ri(62, 75) }); } st.pend = 'snap'; deal(g, st); };
// everything between the drives you call: both teams trade the ball a few times
const DR = (g, q) => { const td = clamp(.2 + q * .0084, .03, .6), fg = clamp(.17 + q * .0016, .08, .24), r = g.rnd(); return r < td ? 7 : r < td + fg ? 3 : 0; };
const pass = (g, st, n) => { st.far = []; for (let i = 0; i < n; i++) { const x = DR(g, qu(st)), y = (st.a += x, DR(g, qt(st))); if (x) st.far.push([1, x, st.a, st.b]); st.b += y; if (y) st.far.push([0, y, st.a, st.b]); } };
F.clock = t => { const s = Math.max(0, Math.round((t > 45 ? t - 45 : t > 30 ? t - 30 : t > 15 ? t - 15 : t) * 60)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
F.quarter = st => st.ot ? 'Overtime' : st.t > 45 ? '1st quarter' : st.t > 30 ? '2nd quarter' : st.t > 15 ? '3rd quarter' : 'Last quarter';
// ---- before each snap both sides choose in secret
const hold = .8, seeP = (look, call, know) => { const h = hold + (know ? .1 : 0); return look === call ? h : (1 - h) / 3; };
const dWeights = (st, know) => { const w = {}, d = know ? st.hab.d : by(.25, .25, .25, .25); for (const z of Z) w[z] = d[z]; w.stack *= 1 + st.heat.run * .45; w.zone *= 1 + st.heat.pass * .28; w.man *= 1 + st.heat.pass * .12; if (st.down >= 3) { if (st.to > 6) { w.stack *= .25; w.blitz *= 1.5; w.zone *= 1.3; } else if (st.to < 3) { w.stack *= 2.4; w.zone *= .5; } } if (st.y < 12) { w.zone *= .4; w.stack *= 1.4; } return nrm(w); };
const oWeights = (st, know) => { const h = know ? st.hab.o : { run: .36, short: .38, long: .26 }, w = { run: h.run, short: h.short, long: h.long }; if (st.down >= 3 && st.to > 4) { w.run *= .3; w.long *= 1.4; } if (st.to < 3) w.run *= 2; const lead = st.b - st.a; if (st.t < 5 && lead > 0) w.run *= 2.6; if (st.t < 5 && lead < 0) { w.run *= .25; w.long *= 1.4; } if (st.y < 10) w.long *= .4; return nrm(w); };
const FORMP = { run: { big: .7, even: .24, wide: .06 }, short: { big: .1, even: .36, wide: .54 }, long: { big: .06, even: .3, wide: .64 } };
const choose = (g, w) => { let r = g.rnd(); for (const k in w) { r -= w[k]; if (r <= 0) return k; } return Object.keys(w)[0]; };
const deal = (g, st) => { if (st.us) { const w = dWeights(st, true); st.call = choose(g, w); const o = {}; for (const z of Z) o[z] = seeP(z, st.call, st.know); st.look = choose(g, o); } else { st.kind = choose(g, oWeights(st, true)); st.form = choose(g, FORMP[st.kind]); st.their = st.kind === 'run' ? (g.rnd() < .6 ? 'inside' : 'outside') : st.kind === 'short' ? (g.rnd() < .7 ? 'quick' : 'screen') : (g.rnd() < .55 ? 'medium' : 'deep'); } };
F.posterior = st => { if (st.us) { const w = dWeights(st, st.know), p = {}; for (const z of Z) p[z] = w[z] * seeP(st.look, z, st.know); return nrm(p); } const w = oWeights(st, st.know), p = {}; for (const k in w) p[k] = w[k] * FORMP[k][st.form]; return nrm(p); };
// ---- one play against one call, as numbers
const starOn = (st, id) => st.spos === 'RB' ? ['inside', 'outside', 'screen'].includes(id) : st.spos === 'WR' ? ['deep', 'medium', 'quick'].includes(id) : st.spos === 'QB' ? !PL[id].run : false;
const ALL = { men: 1, lv: 1, rep: 1 };
const facts = (g, st, id, call, M, on = ALL) => {
  const P = PL[id], us = st.us, z = call === 'double' ? 'man' : call, q = !on.men ? 0 : us ? (P.run ? st.q.run : st.q.pass) + st.edge * .8 : (P.run ? st.q.tr : st.q.tp) - st.edge * .8, r = on.men && us && M ? (M[P.who] || { r: 74 }).r - 74 : 0, L = !on.lv ? 0 : us ? lvl(g, st, id) : -lvl(g, st, 'd_' + call), rep = us && on.rep ? st.last.filter(x => x === id).length : 0, h = on.men && !us && M && DF[call] ? ((M[DF[call].who] || { r: 74 }).r - 74) * -.4 : 0;
  let dd = 0, dy = 0; if (call === 'double') { if (starOn(st, id)) { dd = -.17; dy = -2; } else { dd = .05; dy = 1; } }
  if (P.run) return { run: 1, m: P.m[z] + q * .085 + (r + h) * .035 + L * .45 - rep * .8 - (us && on.rep ? Math.max(0, st.legs - 7) * .22 : 0) + dy * .6, sd: P.sd, big: clamp(P.big + q * .002, 0, .15), fum: P.fum };
  const c = clamp(P.c[z] + q * .0068 + (r + h) * .0035 + L * .035 - rep * .07 + dd + (id === 'fake' && us ? (on.rep ? Math.min(4, st.heat.run) * .035 : 0) - .05 : 0), .06, .95); return { c, y: P.y[z] + dy, sd: P.sd, int: clamp(P.int[z] - q * .0008, .003, .15), sack: clamp(P.sack[z] - q * .0025 - (us ? 0 : 0), .003, .35) };
};
const YD = {}; const bell = [[-1.6, .09], [-.9, .2], [-.3, .21], [.3, .21], [.9, .2], [1.6, .09]];
// the whole spread of results: [yards or 'x' for losing the ball, chance]
const spread = f => { const o = []; if (f.run) { o.push(['x', f.fum]); const k = 1 - f.fum - f.big; for (const [z, p] of bell) o.push([f.m + z * f.sd, p * k]); o.push([f.m + 16, f.big]); } else { o.push([-7, f.sack], ['x', f.int]); const k = 1 - f.sack - f.int, c = f.c; for (const [z, p] of bell) { const y = Math.max(1, f.y + z * f.sd); o.push([y, p * k * c * .94], [y + 14, p * k * c * .06]); } o.push([0, k * (1 - c)]); } return o; };
const need = st => Math.min(st.to, Math.ceil(st.y), st.down >= 3 ? 99 : st.down === 2 ? Math.max(2, Math.ceil(st.to / 2)) : 4); F.need = need;
const ep = y => clamp(5.5 - .068 * y, -.6, 6.5), conv = (to, k) => 1 - Math.pow(1 - clamp(.62 - to * .035, .1, .75), k);
const alt = (g, st, y) => { const f = F.fg(y, st.us ? st.kr : 74); return y < 40 ? 3 * f - .3 - (1 - f) * ep(93 - y) : -ep(clamp(140 - y, 60, 88)); };
// how good a spot is, in points
const worth = (g, st, y, down, to) => { if (y <= 0) return 6.9; const k = 4 - down; if (down > 4) return -ep(100 - y); const c = k <= 0 ? 0 : conv(to, k), lead = st.us ? st.a - st.b : st.b - st.a, late = st.t < 2.5 && lead < 0, A = late ? (lead >= -3 && y < 42 ? 2.6 * F.fg(y, 74) : -1.5) : alt(g, st, y); return c * ep(Math.max(1, y - to * .6 - 4)) * 1.05 + (1 - c) * A; };
const after = (g, st, y) => { const ny = st.y - y; if (ny <= 0) return 6.9; return y >= st.to - .5 ? worth(g, st, ny, 1, Math.min(10, ny)) : worth(g, st, ny, st.down + 1, st.to - y); };
// a throw that opens up: three men run free and you throw to the best of them. This is the same draw as in F.hike
const READ = { a: -.035, spread: .44 }, E3 = [-1 / 3, 0, 1 / 3];
const men3 = (P, f, e1, e2, y1, s = 0) => { const a = clamp(f.c + e1 * READ.spread + READ.a, .05, .93), b = clamp(clamp(f.c * .45 + .4 + e2 * READ.spread * .7, .2, .92), .05, .93); return [[a, Math.max(6, y1), Math.min(f.int * 1.4 * (1.5 - a), 1 - a)], [b, clamp(P.y.man * .5, 5, 10) + 1.5 + s, Math.min(f.int * .7, 1 - b)], [.82, 4 + s * 1.33, .004]]; };
// how far the two short men stand, in yards from their usual spot
const Y2 = [-1, 0, 1];
// [yards or 'x', chance] for a throw, as it goes when you pick the best open man
const spreadRead = (g, st, id, f) => { const P = PL[id], o = [[-7, f.sack]], k = 1 - f.sack, A = [...Array(8)].map((_, i) => after(g, st, i)), lost = -ep(100 - st.y + 5); let x = 0, miss = 0; for (const e1 of E3) for (const e2 of E3) for (const [z, w] of bell) for (const s of Y2) { const T = men3(P, f, e1, e2, P.y.man + z * P.sd, s), v = T.map(t => t[0] * after(g, st, Math.min(t[1], st.y)) + (1 - t[0] - t[2]) * A[0] + t[2] * lost), b = T[v.indexOf(Math.max(...v))], q = k * w / 27, y = Math.max(1, Math.round(Math.min(b[1], st.y + 1.5))); o.push([y, q * b[0] * .92], [y + 15, q * b[0] * .08]); x += q * b[2]; miss += q * (1 - b[0] - b[2]); } o.push(['x', x], [0, miss]); return o; };
const TH = { run: [['inside', .6], ['outside', .4]], short: [['quick', .7], ['screen', .3]], long: [['medium', .55], ['deep', .45]] };
// what the player sees on a tile. good is always YOUR side of it: you gain enough, or you stop them
F.odds = (g, st, id, M, opt = {}) => { M = M || F.men(g); const post = opt.post || F.posterior(st), n = need(st), on = opt.on, us = st.us; let good = 0, td = 0, x = 0, mean = 0, val = 0, big = 0, sack = 0; const add = (f, w, pid) => { for (const [y, p] of us && PL[pid].read ? spreadRead(g, st, pid, f) : spread(f)) { const q = p * w; if (y === 'x') { x += q; val += q * -ep(100 - st.y + 5); continue; } if (y < -4) sack += q; const yy = Math.min(y, Math.ceil(st.y)); if (Math.round(yy) >= n) good += q; if (yy >= st.y - .5) td += q; if (yy >= 15) big += q; mean += yy * q; val += q * after(g, st, yy); } };
  if (us) for (const z in post) add(facts(g, st, id, z, M, on), post[z], id); else for (const k in post) for (const [p, w] of opt.their ? [[opt.their, 1]] : TH[k]) add(facts(g, st, p, id, M, on), post[k] * w, p);
  return { good: us ? good : 1 - good, td, x, mean, val, big, sack }; };
// where the number comes from, one step at a time. The steps always add up to the number on the tile
F.why = (g, st, id) => { const M = F.men(g), us = st.us, pr = us ? dWeights(st, st.know) : oWeights(st, st.know), off = { men: 0, lv: 0, rep: 0 }, at = (o, post) => Math.round(F.odds(g, st, id, M, { on: o, post }).good * 100), A = [at(off, pr), at(off), at({ men: 1, lv: 0, rep: 0 }), at({ men: 1, lv: 1, rep: 0 }), at(ALL)], T = [['Usually', A[0]], ['Line-up', A[1] - A[0]], ['Team', A[2] - A[1]], ['Practice', A[3] - A[2]], [id === 'fake' ? 'You ran' : 'Used it', A[4] - A[3]]]; return { t: T.filter((x, i) => i < 3 || x[1]), n: A[4] }; };
// what it really was, once you know what they did
F.truth = (g, st, id) => F.odds(g, st, id, null, st.us ? { post: { [st.call]: 1 } } : { post: { [st.kind]: 1 }, their: st.their }).good;
// ---- your choices
F.sheet = (g, st) => { const M = F.men(g), nm = k => M[k] && !M[k].none ? S(M[k]) : 'The stand-in', step = F.step(g), out = [];
  if (st.pend === 'pat') { const L = st.a - st.b; return [{ id: 'one', label: 'Kick for one point', p: .95, sub: `Lead by ${L + 1}`.replace(/Lead by -(\d+)/, 'Trail by $1').replace('Lead by 0', 'Tie it'), by: 'rudd' }, { id: 'two', label: `Go for two with ${nm('rb')}`, p: clamp(.47 + st.q.run * .006 + lvl(g, st, 'inside') * .03, .25, .7), sub: `Lead by ${L + 2}`.replace(/Lead by -(\d+)/, 'Trail by $1').replace('Lead by 0', 'Tie it'), by: 'bell' }]; }
  if (st.pend === 'read') return st.read.map((r, i) => ({ id: i, label: r.n, p: r.c, y: Math.round(r.y), sub: r.main ? `${Math.round(r.y)} yards` : `${Math.round(r.y)} yards`, x: r.int }));
  if (!st.us) { let L = ['stack', 'man', 'zone', 'blitz']; if (step > 3 && st.spos !== 'DL') L.push('double'); const O = L.map(id => { const o = F.odds(g, st, id, M); return { id, d: 1, label: id === 'double' ? `Two men on ${st.star}` : DF[id].n, sub: DF[id].why, o, lv: lvl(g, st, 'd_' + id) }; }), b = O.slice().sort((a, c) => a.o.val - c.o.val)[0]; b.by = 'rudd'; return O; }
  const L = []; if (st.down === 4) { if (st.y <= 45) L.push({ id: 'fg', label: `Kick with ${nm('k')}`, p: F.fg(st.y, M.k.r), sub: `${Math.round(st.y) + 17} yards, 3 points`, by: 'rudd' }); if (st.y > 34 && !(st.t < 3 && st.a < st.b)) L.push({ id: 'punt', label: 'Punt it away', sub: 'They start far back', by: st.y > 45 ? 'rudd' : '' }); }
  let P = step < 3 ? ['inside', 'quick', 'medium', 'deep'] : ['inside', 'outside', 'quick', 'screen', 'medium', 'deep', 'fake']; if (st.to <= 2 && step > 2) P[1] = 'sneak'; if (step > 3 && g.sec > 0 && !st.used.trick) P.push('trick'); if (L.length) P = P.filter(x => !['screen', 'outside', 'medium'].includes(x)); if (st.y < 14) P = P.filter(x => x !== 'deep');
  const O = P.map(id => { const o = F.odds(g, st, id, M); return { id, label: PL[id].n, who: nm(PL[id].who), sub: PL[id].why, o, lv: lvl(g, st, id) }; }), bold = O.slice().sort((a, b) => b.o.val + b.o.big * 1.2 - a.o.val - a.o.big * 1.2)[0], safe = O.slice().sort((a, b) => b.o.val - b.o.x * 6 - b.o.sack * 2 + b.o.good - (a.o.val - a.o.x * 6 - a.o.sack * 2 + a.o.good))[0]; bold.by = 'bell'; if (!L.some(x => x.by) && safe !== bold) safe.by = 'rudd'; return L.concat(O); };
// the coaches' own pick, used when you hand them the drive
F.auto = (g, st) => { const L = F.sheet(g, st); if (st.pend === 'pat') return [-1, -4, 2, 5].includes(st.a - st.b + 1) || st.a - st.b === -2 ? 1 : 0; if (st.pend === 'read') return best(g, st); if (!st.us) return L.map(x => -x.o.val).reduce((b, v, i, A) => v > A[b] ? i : b, 0);
  const lead = st.a - st.b, late = st.t < 2.5 && lead < 0; const v = L.map(x => x.id === 'fg' ? late && lead < -3 ? -5 : 3 * x.p - .3 - (1 - x.p) * ep(93 - st.y) : x.id === 'punt' ? -ep(clamp(140 - st.y, 60, 88)) : x.o.val + (st.t < 3 && lead > 0 && PL[x.id].run ? .5 : 0)); return v.indexOf(Math.max(...v)); };
const best = (g, st) => { const v = st.read.map(r => r.c * after(g, st, r.y) + (1 - r.c - r.int) * after(g, st, 0) - r.int * ep(100 - st.y + 5)); return v.indexOf(Math.max(...v)); };
F.bestRead = best;
// ---- the snap. Returns what happened, or a choice of open men
const tally = (st, n, k, y) => { const t = st.tally[n] = st.tally[n] || { run: 0, rec: 0, c: 0 }; t[k] += y; if (k === 'rec') t.c++; };
const bellR = g => { let r = g.rnd(); for (const [z, p] of bell) { r -= p; if (r <= 0) return z + (g.rnd() - .5) * .5; } return 0; };
const us3 = (P, st) => st.us && P.read;
// where the play landed between all the ways it could have gone: 0 is the best luck there is, 1 the worst
const luck = (R, y, us) => { if (!R.sp || y == null) return null; let a = 0, same = 0; for (const [v, p] of R.sp) { const q = v === 'x' ? us ? -99 : 99 : us ? v : -v, w = y === 'x' ? us ? -99 : 99 : us ? y : -y; if (Math.round(q) > Math.round(w)) a += p; else if (Math.round(q) === Math.round(w)) same += p; } return a + same / 2; };
F.hike = (g, st, i) => { const us = st.us, R = snapIt(g, st, i); if (R.pt != null && R.at == null) { const u = luck(R, R.lost ? 'x' : R.gain, us), k = R.pt; R.at = u == null ? R.good ? k * .5 : k + (1 - k) * .5 : R.good ? Math.min(u, k - .015) : Math.max(u, k + .015); R.at = clamp(R.at, .01, .99); } delete R.sp; return R; };
const snapIt = (g, st, i) => {
  const L = F.sheet(g, st), o = L[i], M = F.men(g), nm = k => M[k] && !M[k].none ? S(M[k]) : 'The stand-in'; const R = { us: st.us, y0: st.y, to0: st.to, id: o.id, call: st.call, look: st.look };
  if (st.pend === 'pat') { const x = g.rnd(), ok = x < o.p; R.at = x; st.a += ok ? (o.id === 'one' ? 1 : 2) : 0; st.pend = 'snap'; R.pat = 1; R.p = R.pt = o.p; R.good = ok; R.txt = ok ? o.id === 'one' ? 'The kick is good' : 'Two points!' : o.id === 'one' ? 'He misses the short kick' : 'Stopped at the line'; handOver(g, st, 75, R); return R; }
  if (st.pend === 'read') { const r = st.read[i], x = g.rnd(); st.pend = 'snap'; R.id = st.rid; R.throwTo = i; R.read = 1; R.p = R.pt = r.c; R.at = x; if (x < r.c) return land(g, st, Math.max(1, Math.round(r.y)) + (g.rnd() < .08 ? 15 : 0), R, /* he gets at least the yards you were shown */ { rec: r.n, k: 'rec' }); if (x > 1 - r.int) return lose(g, st, R, 'Intercepted!'); return land(g, st, 0, R, { miss: r.n }); }
  st.tot++; st.n++;
  if (o.id === 'fg') { const x = g.rnd(), ok = x < o.p; R.at = x; R.kick = 1; R.p = R.pt = o.p; R.good = ok; R.txt = ok ? 'The kick is good!' : 'He misses it'; if (ok) st.a += 3; st.t -= .1; st.sc = ok; handOver(g, st, ok ? 75 : Math.max(20, 93 - st.y), R); return R; }
  if (o.id === 'punt') { const y = clamp(Math.round(140 - st.y + g.bell3() * 9), 62, 95); R.punt = 1; R.good = y > 80; R.txt = `They start ${y} yards away`; st.t -= .15; handOver(g, st, y, R); return R; }
  const id = st.us ? o.id : st.their, call = st.us ? st.call : o.id, f = facts(g, st, id, call, M), P = PL[id]; R.play = id; R.call = call; if (o.o) { R.p = o.o.good; R.pt = F.truth(g, st, o.id); if (Math.abs(R.pt - R.p) < .05) R.pt = R.p; /* a tiny difference is not worth a second number */ R.sp = us3(P, st) ? null : spread(f); } if (st.us) { st.last = st.last.concat(id).slice(-3); st.heat.run = clamp(st.heat.run * .75 + (P.run ? 1 : 0), 0, 4); st.heat.pass = clamp(st.heat.pass * .75 + (P.run ? 0 : 1), 0, 4); if (P.run && id !== 'sneak') st.legs++; if (id === 'trick') { st.used.trick = 1; g.sec = Math.max(0, g.sec - 1); } }
  if (f.run) { const r = g.rnd(); if (r < f.fum) return lose(g, st, R, 'He drops the ball!'); const y = r < f.fum + f.big ? f.m + 12 + g.rnd() * 25 : f.m + bellR(g) * f.sd; return land(g, st, y, R, { rec: st.us ? nm(P.who) : st.spos === 'RB' ? st.star : 'Their runner', k: 'run' }); }
  const r = g.rnd(); if (r < f.sack) { R.sack = 1; return land(g, st, -7, R, { sack: 1 }); }
  if (st.us && P.read) { // the play opens up in front of you: three men, one throw
    const e = () => (g.rnd() - .5) * .44, a = f.c + e() - .035, b = clamp(f.c * .45 + .4 + e() * .7, .2, .92), y2 = clamp(P.y.man * .5, 5, 10); st.rid = id; st.pend = 'read'; const mk = (n, c, y, I, main) => ({ n, c: clamp(c, .05, .93), y: Math.min(y, st.y + (g.rnd() * 3)), int: Math.min(I, 1 - clamp(c, .05, .93)), main }); const w = P.who === 'wr' ? ['wr', 'te', 'rb'] : ['wr2', 'wr', 'rb'];
    st.read = [mk(nm(w[0]), a, Math.max(6, P.y.man + bellR(g) * P.sd), f.int * 1.4 * (1.5 - a), 1), mk(nm(w[1]), b, y2 + g.rnd() * 3, f.int * .7), mk(nm(w[2]), clamp(.86 + e() * .3, .7, .94), 2 + g.rnd() * 4, .004)]; R.open = st.read; R.txt = 'Who is open?'; return R; }
  const v = (r - f.sack) / (1 - f.sack); if (v < f.int) return lose(g, st, R, st.us ? 'Intercepted!' : 'You take the ball away!'); if (g.rnd() < f.c) return land(g, st, Math.max(1, f.y + bellR(g) * f.sd + (g.rnd() < .06 ? 14 : 0)), R, { rec: st.us ? nm(P.who) : st.spos === 'WR' && id !== 'screen' ? st.star : 'Their man', k: 'rec' }); return land(g, st, 0, R, { miss: 1 });
};
const spend = (st, still) => { const lead = st.us ? st.a - st.b : st.b - st.a; st.t -= st.ot ? 0 : still ? .1 : st.t < 5 ? lead > 0 ? .66 : lead < 0 ? .3 : .42 : .55; };
const lose = (g, st, R, t) => { R.lost = 1; R.good = !st.us; R.txt = t; R.gain = 3; spend(st, 1); handOver(g, st, clamp(100 - st.y + 3, 12, 92), R); return R; };
function land(g, st, y, R, w) {
  y = Math.min(Math.round(y), Math.ceil(st.y)); R.gain = y; const us = st.us, n = need(st); if (us && w.k) tally(st, w.rec, w.k, y); if (us && w.sack) st.sk = (st.sk || 0) + 1; st.y = Math.round(st.y - y); if (st.y > 99) st.y = 99; spend(st, !!w.miss);
  if (st.y <= 0) { R.td = 1; R.good = !!us; R.txt = us ? `Touchdown, ${w.rec}!` : 'Touchdown against you'; if (us) { st.a += 6; const L = st.a - st.b; if (st.t < 12 && !st.ot && [-5, -2, -1, 1, 4, 5].includes(L)) { st.pend = 'pat'; return R; } if (!st.ot) st.a += g.rnd() < .95 ? 1 : 0; } else { st.b += st.ot ? 6 : 7; } st.sc = 1; handOver(g, st, 75, R); return R; }
  const first = y >= st.to; R.first = first; R.good = us ? y >= n : y < n; R.txt = w.sack ? us ? 'Your quarterback goes down' : 'You sack him!' : w.miss ? us ? 'It falls to the grass' : 'Nobody catches it' : us ? first ? `First down, ${w.rec}` : y > 0 ? `${w.rec} gets ${y}` : y === 0 ? `${w.rec} goes nowhere` : `${w.rec} loses ${-y}` : first ? `They get ${y}. First down` : y > 0 ? `You hold them to ${y}` : 'You stop them cold'; if (R.gain > 14 && us && !w.miss) R.txt = `${w.rec} breaks free for ${y}!`;
  if (first) { st.down = 1; st.to = Math.min(10, st.y); } else { st.down++; st.to -= y; }
  if (st.down > 4) { R.over = us ? 'They take the ball' : 'You get the ball'; R.txt += us ? '. They take over' : '. Your ball!'; handOver(g, st, 100 - st.y, R); return R; }
  if (!us && st.down === 4) theirFourth(g, st, R); if (st.t <= 0 && !st.ot) time(g, st, R); if (!R.end && st.seg === 1 && st.t <= 30) { R.then = 'The half is over'; handOver(g, st, 75, R); } if (!R.end) deal(g, st); return R;
}
// their coach on fourth down
const theirFourth = (g, st, R) => { const lead = st.b - st.a, late = st.t < 2.5 && lead < 0; if (st.y <= 37 && !(late && lead < -3)) { const ok = g.rnd() < F.fg(st.y, 75); if (ok) st.b += 3; st.sc = ok; st.t -= .1; R.then = ok ? 'They kick a field goal' : 'They try a kick and miss it'; R.bad3 = ok; handOver(g, st, ok ? 75 : Math.max(20, 93 - st.y), R); } else if (!late && !(st.y < 55 && st.to < 2)) { R.then = 'They punt'; st.t -= .15; handOver(g, st, clamp(Math.round(140 - st.y), 65, 92), R); } };
const time = (g, st, R) => { if (st.a === st.b) { st.ot = 1; st.t = .01; sides(st, { us: g.rnd() < .5 ? 1 : 0, y: 55 }); st.pend = 'snap'; R.ot = 1; deal(g, st); } else { st.over = 1; R.end = 1; } };
// the ball changes hands: the drive you were calling is over
function handOver(g, st, y, R) {
  const was = st.us; st.pend = 'snap'; if (st.seg < 2) { if (st.t < 30.001) st.t = 30.001; st.done = 1; R.end = 1; return; } if (st.ot && st.sc) { st.over = 1; R.end = 1; return; } if (st.t <= 0 && !st.ot) return time(g, st, R); const lead = st.a - st.b; if (st.t < .6 && !st.ot && (Math.abs(lead) > 8 || (lead > 0 && !was) || (lead < 0 && was))) { st.over = 1; R.end = 1; return; } st.sc = 0; sides(st, { us: was ? 0 : 1, y }); R.turn = 1; deal(g, st);
}
// ---- moving from one part of the game to the next
F.advance = (g, st) => { st.done = 0; if (st.seg === 0) { pass(g, st, 3); st.seg = 1; begin(g, st); return 'drive'; } if (st.seg === 1) { pass(g, st, 1); st.seg = 1.5; return 'half'; } st.seg = 2; pass(g, st, 5); begin(g, st); return 'drive'; };
F.half = (g, st) => { const O = [['bell', 'Run at them until they crack', { run: 5, pass: -1.5 }, 'inside', 'They will crowd the line. Then fake it'], ['bell', 'Throw early, throw often', { pass: 4, run: -1.5 }, 'medium', 'They will start to sit deep'], ['rudd', 'Take away the throw', { tp: -4.2, tr: 1.5 }, 'd_zone', 'They will run more'], ['rudd', 'Hit them in the mouth', { tr: -5, tp: 1.5 }, 'd_stack', 'They will throw more'], ['any', 'Change nothing, trust the plan', { pass: .8, run: .8, tp: -.8, tr: -.8 }, '', 'Everyone knows the job']], q = st.q, val = m => (m.pass || 0) * .6 + (m.run || 0) * .4 - (m.tp || 0) * .6 - (m.tr || 0) * .4, L = [st.legs >= 3 || q.run > q.pass ? O[0] : O[1], q.tp > q.tr ? O[2] : O[3], O[4]]; return L.map(([coach, label, m, up, sub]) => ({ coach, label, m, up, sub })); };
// what a change is worth in yards a play, on a plain first down. f changes the copy
const FLAT = { stack: .25, man: .25, zone: .25, blitz: .25 }, OURS = { run: ['inside', 'outside'], pass: ['quick', 'medium', 'deep'] };
F.yards = (g, st, k, f) => { const us = k === 'run' || k === 'pass', c = Object.assign({}, st, { us: us ? 1 : 0, y: 60, to: 10, down: 1, t: 40, last: [], legs: 0, heat: { run: 0, pass: 0 }, q: Object.assign({}, st.q), up: Object.assign({}, st.up) }), M = F.men(g), at = (L, post) => L.reduce((s, id) => s + F.odds(g, c, id, M, { post }).mean, 0) / L.length, go = () => us ? at(OURS[k], FLAT) : at(['man', 'zone', 'stack', 'blitz'], k === 'tr' ? { run: 1, short: 0, long: 0 } : { run: 0, short: .6, long: .4 }), a = go(); f(c); return go() - a; };
F.halfYards = (g, st, o) => Object.entries(o.m).map(([k, v]) => [k, F.yards(g, st, k, c => { c.q[k] += v * .8; })]);
// what one more practice star does to a play, in yards
F.starYards = (g, k) => { const o = F.nextUp && F.nextUp(g) || { t: g.teams[1], i: 1, home: true }, c = { o, q: { pass: 0, run: 0, tp: 0, tr: 0 }, edge: 0, us: k.slice(0, 2) === 'd_' ? 0 : 1, y: 60, to: 10, down: 1, t: 40, a: 0, b: 0, kr: 74, last: [], legs: 0, heat: { run: 0, pass: 0 }, up: {}, star: '', spos: '' }, f = () => F.odds(g, c, k.replace('d_', ''), null, { post: c.us ? FLAT : { run: 1 / 3, short: 1 / 3, long: 1 / 3 } }).mean, a = f(); c.up[k] = 1; return f() - a; };
F.doHalf = (g, st, i) => { const o = F.half(g, st)[i]; for (const k in o.m) st.q[k] += o.m[k] * .8; if (o.up) st.up[o.up] = (st.up[o.up] || 0) + 1; st.log.push(['Halftime', o.label]); return F.advance(g, st); };
// your chance to win right now
const zNow = st => { const d = st.a - st.b, [u, t] = F.quality(st), f = Math.min(1, st.t / 60), ball = (st.us ? 1 : -1) * (st.ot ? 2.2 : ep(st.y) * .8); return [1.65 * (d + ball + (u - t) * .72 * f) / (13.6 * Math.sqrt(Math.max(.06, f))), Math.sqrt(f)]; };
// the game opens on the same chance the plan promised, and the promise fades as the real game takes over
F.prior = (st, p) => { st.z0 = 0; const [z, f] = zNow(st), q = clamp(p, .02, .98); st.z0 = (Math.log(q / (1 - q)) - z) / f; };
F.winNow = st => { const d = st.a - st.b; if (st.over) return d > 0 ? 1 : 0; const [u, t] = F.quality(st); if (st.t <= 11 && !st.ot) return clamp(F.wp(d, Math.max(.03, st.t), !!st.us, st.y, u, t), .005, .995); const [z, f] = zNow(st); return clamp(1 / (1 + Math.exp(-z - (st.z0 || 0) * f)), .005, .995); };
// the coaches finish the drive, or the whole game, without you
// they are good, not perfect: about one call in two is only their second or third idea. A man who reads the field beats them by a little
const COACH = F.COACH = { slip: .5 };
F.coachCall = (g, st) => { const w = F.auto(g, st); if (st.pend !== 'snap' || st.down === 4 || g.rnd() > COACH.slip) return w; const L = F.sheet(g, st), us = st.us, O = L.map((x, i) => [x, i]).filter(([x, i]) => x.o && i !== w && x.id !== 'trick').sort((a, b) => us ? b[0].o.val - a[0].o.val : a[0].o.val - b[0].o.val); return O.length ? O[Math.min(O.length - 1, g.rnd() < .5 ? 0 : 1 + Math.floor(g.rnd() * 2))][1] : w; };
F.coast = (g, st) => { const s = st.seg; let k = 0, R; while (!st.done && !st.over && k++ < 90 && st.seg === s) R = F.hike(g, st, F.coachCall(g, st)); if (k > 89) { st.over = 1; if (st.a === st.b) st.a += 3; } return R; };
F.wholeGame = (g, st, f) => { let k = 0; while (!st.over && k++ < 400) { if (st.seg === 1.5) { F.doHalf(g, st, f && f.half ? f.half(st) : 2); continue; } if (st.done) { F.advance(g, st); continue; } F.hike(g, st, f && f.pick ? f.pick(st) : F.auto(g, st)); } if (!st.over) { st.over = 1; if (st.a === st.b) st.a += 3; } return st.a > st.b; };
})(typeof window !== 'undefined' ? window : globalThis);
