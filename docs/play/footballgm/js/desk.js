// Run the Team: the work week. Before Sunday's problem you have days to spend: trade, talk money, practice, scout, sign. No drawing here.
(function (root) {
'use strict';
const F = root.FO, clamp = F.clamp, M = F.money, S = F.short, PK = F.PAYK;
// ---- days
F.daysMax = g => g.play || g.ph === 'call' || g.ph === 'plan' ? 0 : g.ph === 'winter' ? 1 : F.step(g) === 1 ? 0 : 2;
F.days = g => Math.max(0, F.daysMax(g) - (g.day && g.day.t === g.turn && g.day.ph === g.ph ? g.day.n : 0));
F.spend = g => { if (!g.day || g.day.t !== g.turn || g.day.ph !== g.ph) g.day = { t: g.turn, ph: g.ph, n: 0 }; g.day.n++; g.v0 = null; F.fresh$(g); };
// a story about a man who has just left makes no sense, so another one takes its place
F.fresh$ = g => { const c = g.card; if (!c || g.ph !== 'office') return; const ids = c.opts.flatMap(o => o.ops).filter(x => ['r', 'pot', 'pay', 'yrs', 'hurt', 'go', 'sign', 'cut', 'lose'].includes(x[0])).map(x => x[1]); if (c.pid) ids.push(c.pid); if (ids.some(i => !g.who(i))) { g.seen[c.id] = g.turn; g.card = null; F.next(g); } };
const rnd = (g, k) => { let s = g.seed + g.turn * 97 + k * 7919 | 0; return () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }; };
// ---- what a man is worth to other teams, in trade points. A second-round pick is about 3, a first about 7
F.PICKV = { 1: 7, 2: 3 };
F.value = p => { const up = p.age < 27 ? Math.max(0, p.pot - p.r) * .42 : 0, old = Math.max(0, p.age - 28) * (p.pos === 'QB' ? .5 : 1.1), pay = Math.max(-4, Math.min(8, p.pay - F.fair(p.pos, p.r))) * .55; return Math.max(.3, PK[p.pos] * Math.pow(Math.max(0, p.r - 62), 1.45) * .15 + up - old - pay - (p.yrs <= 1 ? 1 : 0) - (p.hurt ? 2 : 0)); };
const NEED = ['QB', 'WR', 'OL', 'DL', 'CB', 'LB', 'RB', 'S', 'TE'];
// three teams answer the phone each week
F.market = g => {
  if (g.mkt && g.mkt.t === g.turn && g.mkt.y === g.year) return g.mkt.L; const r = rnd(g, 3), ids = []; while (ids.length < 3) { const i = 2 + Math.floor(r() * 14); if (!ids.includes(i)) ids.push(i); } const line = g.line(), weak = line.filter(p => p.pos !== 'K').sort((a, b) => (a.r - 74) * PK[a.pos] - (b.r - 74) * PK[b.pos]).slice(0, 4).map(p => p.pos), keep = g.n;
  const L = ids.map((i, k) => { const need = NEED[Math.floor(r() * NEED.length)], have = [], pos = [weak[k] || weak[0], NEED[Math.floor(r() * 9)], NEED[Math.floor(r() * 9)]].map(p => p === need ? 'OL' : p); pos.forEach((q, j) => { g.n = Math.floor(r() * 1e6); const kid = j === 2, m = g.man(q, kid ? 66 + r() * 6 : 76 + r() * 11, kid ? 22 + Math.floor(r() * 2) : 25 + Math.floor(r() * 7), { yrs: 1 + Math.floor(r() * 3) }); if (kid) m.pot = Math.round(Math.max(m.r + 8, 78 + r() * 11)); have.push(m); }); return { i, need, have, tough: 1.04 + r() * .18, tries: 3 }; });
  g.n = keep; g.mkt = { t: g.turn, y: g.year, L }; return L; };
// deal: { get: [player], gp: { 1: n, 2: n }, give: [id], pp: { 1: n, 2: n } }
F.weigh = (g, T, d) => { const k = p => p.pos === T.need ? 1.35 : 1, off = d.give.reduce((a, id) => { const p = g.who(id); return a + (p ? F.value(p) * k(p) : 0); }, 0) + d.pp[1] * 7 + d.pp[2] * 3, ask = (d.get.reduce((a, p) => a + F.value(p), 0) + d.gp[1] * 7.4 + d.gp[2] * 3.3) * T.tough, junk = Math.max(0, d.give.length - d.get.length - 1) * 1.2; return { off: off - junk, ask, x: ask ? (off - junk) / ask : off ? 9 : 0 }; };
F.tradeOps = (g, d) => [...d.give.map(id => ['cut', id, .9]), ...d.get.map(p => ['add', p, Math.round(p.pay * .9 * 2) / 2]), ...[1, 2].filter(k => d.gp[k] - d.pp[k]).map(k => ['pick', k, d.gp[k] - d.pp[k]])];
F.lots = (g, p) => { const L = g.ros.filter(x => x.pos === p.pos); return L.length > F.SLOTS.find(s => s[0] === p.pos)[1]; };
// offer it. They say yes, name what is missing, or hang up
F.offer = (g, T, d) => {
  const w = F.weigh(g, T, d); if (w.x >= 1) { const fav = g.sel('star'), sad = d.give.includes(fav.id); g.apply(F.tradeOps(g, d)); if (sad) g.apply([['spirit', -4]]); const t = g.teams[T.i]; for (const p of d.get) t[F.OFF.includes(p.pos) ? 'pass' : 'passD'] -= Math.max(0, p.r - 72) * .12; for (const p of d.give) { } F.spend(g); return { yes: 1, sad: sad ? S(fav) : '' }; }
  T.tries--; if (T.tries <= 0) return { gone: 1 }; const miss = w.ask - w.off, free = k => g.picks[k] - d.pp[k], want = g.ros.filter(p => !d.give.includes(p.id) && (p.pos === T.need || p.age < 25)).map(p => [p, F.value(p) * (p.pos === T.need ? 1.35 : 1)]).filter(x => x[1] >= miss - .05).sort((a, b) => a[1] - b[1])[0];
  if (free(2) > 0 && miss <= 3) return { add: { k: 2 }, say: 'Add your second-round pick and we shake hands.' }; if (free(1) > 0 && miss <= 7 && !(want && want[1] < 6)) return { add: { k: 1 }, say: 'Your first-round pick, and he is yours.' }; if (want) return { add: { id: want[0].id }, say: `Put in ${want[0].n} and we have a deal.` }; return { say: 'You are not even close.' };
};
// ---- talking money with one man
F.talkers = g => g.ros.filter(p => p.yrs <= 2 && !p.asked && !p.hurt).sort((a, b) => a.yrs - b.yrs || b.r * PK[b.pos] - a.r * PK[a.pos]).slice(0, 6);
F.wants = (g, p) => { const h = (p.id * 37 + p.age) % 3, long = p.age > 28 ? 4 : p.age < 26 ? 2 : 3; return { ask: Math.max(1, Math.round(F.fair(p.pos, p.r + (p.age < 26 ? (p.pot - p.r) * .35 : 0)) * 1.12 + 1)), yrs: long, love: ['money', 'role', 'win'][h], say: [`He grew up poor. Money talks loudest.`, `He wants to be the man here, and he wants it said out loud.`, `He wants a ring. ${g.me.w > g.me.l ? 'He likes what he sees.' : 'He is not sure he will get one here.'}`][h] }; };
F.talkOdds = (g, p, o, heat = 0) => { const w = F.wants(g, p), x = o.pay / (w.ask * (1 + heat * .05)) - Math.abs(o.yrs - w.yrs) * .06 + (o.role ? w.love === 'role' ? .15 : .05 : 0) + (w.love === 'win' ? clamp((g.me.w - g.me.l) * .02 + (g.v0 ? g.v0.v.title * .25 : 0), -.1, .14) : 0) + (g.spirit - 60) * .003; return clamp(1 / (1 + Math.exp(-(x - .98) * (w.love === 'money' ? 20 : 15))), .01, .99); };
F.talkOps = (g, p, o) => [['sign', p.id, o.pay, o.yrs], ...(o.role ? [['go', p.id, 1], ['spirit', p.r >= 76 ? 1 : -2]] : [])];
F.talk = (g, p, o, heat) => { const q = F.talkOdds(g, p, o, heat), yes = g.rnd() < q; if (yes) { g.apply(F.talkOps(g, p, o)); g.apply([['spirit', 2]]); F.spend(g); return { yes }; } if (heat >= 2) { p.asked = 1; g.apply([['spirit', -2]]); F.spend(g); return { gone: 1 }; } return { no: 1 }; };
// ---- practice: get better at one play or one defense
F.BOOK = ['inside', 'outside', 'quick', 'screen', 'medium', 'deep', 'fake', 'd_stack', 'd_man', 'd_zone', 'd_blitz']; const UNIT = k => k[0] === 'd' && k[1] === '_' ? k === 'd_stack' ? 'runD' : 'passD' : F.PL[k].run ? 'run' : 'pass';
F.bookName = k => k.slice(0, 2) === 'd_' ? F.DF[k.slice(2)].n : F.PL[k].n; F.unitOf = UNIT;
F.train = (g, k) => { g.apply([['book', k, 1]]); F.spend(g); };
const op1 = F.Game.prototype.op; F.Game.prototype.op = function (o) { if (o[0] === 'book') { this.book = Object.assign({}, this.book); const l = this.book[o[1]] || 0; this.book[o[1]] = clamp(l + o[2], 0, 3); if (l < 3) this.op(['boost', UNIT(o[1]), .7]); } else if (o[0] === 'team') { this.teams[o[1]] = Object.assign({}, this.teams[o[1]], { [o[2]]: this.teams[o[1]][o[2]] + o[3] }); } else op1.call(this, o); };
const winter0 = F.Game.prototype.winter; F.Game.prototype.winter = function () { if (this.book) for (const k in this.book) this.book[k] = Math.max(0, this.book[k] - 1); return winter0.call(this); };
// ---- scouting the team you coach against next
F.nextUp = g => { const w = g.ph === 'office' ? g.wk + 1 : g.wk; return w < 12 && g.ph !== 'winter' ? g.opp(w) : null; };
F.scout = g => { const o = F.nextUp(g); g.sct = g.sct || {}; g.sct[g.year + '.' + o.i] = 1; F.spend(g); return o; };
// ---- draft night: a scout can take one more look
F.study = (g, i) => { const c = g.card, o = c.opts[i]; if (!o.real || !c.study || o.seenBy) return 0; c.study--; o.seenBy = 1; const t = o.real.pot; o.range = [o.range[0], Math.max(o.range[0], t - 1), Math.min(98, t + 1)]; const a = o.ops.find(x => x[0] === 'add'); a[1] = Object.assign({}, a[1], { pot: t }); return 1; };
F.draft = g => {
  const place = g.lastPlace || 8, r1 = g.picks[1] > 0, n = r1 ? clamp(17 - place * 2 + g.ri(-1, 1), 1, 16) : 17 + clamp(17 - place * 2, 1, 16), base = r1 ? 75 - n * .25 : 67, line = g.line().filter(p => p.pos !== 'K').sort((a, b) => a.r - b.r), need = line[0].pos, fog = [11, 8, 6, 4][g.dial.scout], pool = ['QB', 'WR', 'OL', 'DL', 'CB', 'LB', 'RB', 'S'].filter(x => x !== need), use = r1 ? 1 : 2, nth = n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const say = ['Ready to help now', 'Raw, but gifted', 'Steady. Never misses a day', 'The fastest man here. Nobody taught him the game'], mk = (pos, r, mid, k) => { const p = g.man(pos, r, k === 0 ? 22 : 21, { yrs: 4, pay: r1 ? 4 : 2 }), tru = Math.round(clamp(mid + g.bell3() * fog * 1.25, p.r + 1, 98)); p.pot = tru; const lo = Math.round(Math.max(p.r, mid - fog)), hi = Math.round(Math.min(98, mid + fog)), see = Object.assign({}, p, { pot: Math.round(clamp(mid, p.r, 98)) }); return [`${p.n}, ${F.POS[pos]}`, [['pick', use, -1], ['add', see]], { does: say[k], range: [p.r, lo, hi], real: p }]; }, q = () => pool.splice(Math.floor(g.rnd() * pool.length), 1)[0];
  const L = [mk(need, base + 4, base + 12, 0), mk(q(), base - 4, base + 17, 1), mk(q(), base + 1, base + 13, 2), mk(q(), base - 9, base + 20, 3)]; for (let i = 3; i > 0; i--) { const j = Math.floor(g.rnd() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  return F.build(g, 'draft', 'nell', r1 ? `We pick ${nth} tonight` : 'No first pick. We wait', `The bar shows what we think each man could become. My scout can take a closer look at a few of them.`, [...L, ['Trade the pick for more next year', [['pick', use, -1], ['pick', use, use === 1 ? 1 : 0], ['pick', 2, use === 1 ? 1 : 2]], { does: 'You add nobody tonight' }]], { tag: 'Draft night', study: 2 });
};
// ---- the first card of a first career: what we become good at
F.START[0] = g => { const m = F.men(g); return F.build(g, 'first', 'bell', 'What will we be great at?', 'You get one week of practice before we play. Pick the play we master. You will call it yourself on game day.', [
  [`Throw it deep to ${S(m.wr)}`, [['book', 'deep', 2], ['boost', 'pass', .5]], { does: 'Big points, big risk' }], [`Run ${S(m.rb)} up the middle`, [['book', 'inside', 2], ['boost', 'run', .7]], { does: 'Slow, steady and tiring for them' }], ['Rush their quarterback', [['book', 'd_blitz', 2], ['boost', 'passD', .5]], { does: 'Win it on defense' }]]); };
})(typeof window !== 'undefined' ? window : globalThis);
