// The last four years. After year 6 the stock race starts again from zero, you pick one big goal, and a raider comes for your chair.
(function (root) {
'use strict';
const G = root.CO, P = G.Game.prototype, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
G.WIN = 3; G.LEGEND = 5; G.WOLF = 'Victor Crane'; G.VOTE = 38;
// ---------- the race: from year 6 both stocks are measured from the same fresh day
P.race = function () { return this.r6 ? [this.r6.p, this.r6.rp] : [this.pm || this.p0, this.rp0]; };
P.beat = function () { const [a, b] = this.race(); return this.me.price / a - this.rv.price / b; };
P.stars = function () { return this.aims.filter(Boolean).length + (this.dreamWon && this.dream ? this.dream.stars : 0) + (this.more && this.more.won ? 1 : 0); };
// ---------- a goal met early is banked at once, and a harder one worth a bonus star takes its place until year 6
P.six = function () { const m = this.more; return m ? { need: m.need, live: !m.won && this.t < 24, bonus: 1 } : { need: this.planT, live: this.aims[1] == null, bonus: 0 }; };
P.moreText = function () { const q = Object.assign(Object.create(P), this, { planT: this.more.need }); return G.PLANS[this.plan].goal(q); };
P.bank = function () { if (!this.plan || this.t > 24 || this.t === 24 && this.aims[1] == null) return; const p = G.PLANS[this.plan], v = p.val(this), hit = s => { this.say('win', s); this.log[this.log.length - 1].big = 1; this.starAt = this.t; };
  if (this.aims[1] == null) { if (v < this.planT) return; this.aims[1] = true; const s0 = this.plan === 'star' ? 1 : this.plan === 'rock' ? 0 : this.plan === 'maker' ? G.byId[this.id].prod : this.w0 || this.planT / 1.22, gain = (Math.max(v, this.planT) - s0) * (.35 + .035 * (24 - this.t)); let n = Math.max(v, this.planT) + gain; if (this.plan === 'maker') n = Math.min(Math.max(Math.round(n), Math.floor(v) + 3), 97); if (this.plan === 'rock') n = Math.min(n, this.debt0 * .92); n = this.plan === 'maker' ? n : +n.toPrecision(3);
    if (this.t < 22 && n > v) { this.more = { need: n, t: this.t }; hit(`You reached your year 6 goal early. That star is yours for good. Go further for a bonus star: ${this.moreText()[0].toLowerCase() + this.moreText().slice(1)} by the end of year 6`); } else hit('You reached your year 6 goal early. That star is yours for good'); }
  else if (this.more && !this.more.won && v >= this.more.need) { this.more.won = 1; hit('You went even further than your goal. The bonus star is yours'); } };
// ---------- the big goal. Each target comes from playing the next four years on a copy, then asking for more
G.DREAM = { sales: { n: 'GROW BIGGER', stars: 1, f: 1.02 }, profit: { n: 'EARN MORE', stars: 2, f: .98 }, stock: { n: 'SHOCK WALL STREET', stars: 3, f: 1.13 } };
const NOW = { sales: g => g.me.rev, profit: g => g.me.ni, stock: g => g.me.price };
G.dreams = g => { if (g.dreamL) return g.dreamL; const q = g.clone(); q.later = []; q.wolf = null; for (let i = 0; i < 40 - g.t; i++) q.step(true); const r = v => +v.toPrecision(3); return g.dreamL = Object.entries(G.DREAM).map(([k, d]) => { const now = NOW[k](g), ref = NOW[k](q); return { k, stars: d.stars, base: now, need: r(Math.max(ref * d.f, now > 0 ? now * (1 + .04 * d.stars) : g.unit() * .1 * d.stars)) }; }); };
P.pickDream = function (d) { this.dream = d; this.dreamL = null; };
P.dreamNow = function () { return NOW[this.dream.k](this); };
P.dreamMet = function () { const v = this.dreamNow(), n = this.dream.need; return v >= n || this.dream.k !== 'stock' && G.mon(v) === G.mon(n); };
G.dreamText = d => ({ sales: `Grow yearly sales to ${G.money(d.need)}`, profit: `Lift yearly profit to ${G.money(d.need)}`, stock: `Get the stock to $${d.need}` })[d.k];
// ---------- year 6 ends: a new boss and new money next door
G.act2 = g => { const r = g.rv, m = g.me; g.r6 = { p: m.price, rp: r.price, t: g.t }; g.fresh6 = 1; r.sent = Math.max(r.sent, 0); if (r.heat) r.heat = 0; g.newBoss = 1; };
// the rival keeps the race close: it works harder when it is behind and rests when it is far ahead
G.chase = (g, D) => { if (!g.r6) return; const [a, b] = g.race(), gap = (g.rv.price / b) / (g.me.price / a), r = g.rv; if (gap < .95) { r.sent = Math.min(r.sent + clamp((.95 - gap) * .6, 0, .14) * D.rv, .8); } else if (gap > 1.18) r.sent -= .08; };
// ---------- the raider. He collects votes every quarter. At the vote, half of them takes your job
const AT = [26, 30, 33, 36];
P.wolfUp = function (D) { if (!this.wolf || this.wolf.done) return; const w = this.wolf, was = w.v; w.v = clamp(w.v + (5.9 - (this.board - 50) * .045) * [.8, 1, 1.12][this.diff] + this.gauss() * 1.1, 2, 80); w.was = was;
  if (this.t >= G.VOTE) { w.done = 1; if (w.v >= 50) { w.lost = 1; return this.end('wolf'); } this.apply([['board', 9], ['sent', .25]]); this.say('win', `${G.WOLF} lost the vote with ${Math.round(w.v)}%. Your chair is yours`); this.log[this.log.length - 1].big = 1; } };
// your own move against him, once a quarter. It works a little less each time
G.fight = g => [['buyback', .25], ['wolf', -+(5 * Math.pow(.84, g.fights || 0)).toFixed(1)]];
G.wolfCard = g => { if (g.t < 26 || g.wolf && (g.wolf.done || g.wolf.n >= 4) || g.t < AT[g.wolf ? g.wolf.n : 0] || !g.r6) return null; const w = g.wolf || (g.wolf = { v: 11, n: 0 }), n = w.n++, v = Math.round(w.v), left = G.VOTE - g.t, B = (id, who, t, b, o, ex) => G.build(g, id, who, t, b, o, Object.assign({ bad: 1 }, ex));
  if (n === 0) return B('wolf1', 'board', 'A raider is buying our stock', `${G.WOLF} buys great companies, fires the boss and sells the pieces. He already has ${v}% of the votes. In three years he will call a vote. If half are his, you are out.`, [['Buy our stock before he can', [['buyback', .3], ['wolf', -7]]], ['Dig up dirt on him', [['pay', .05], ['wolf', -9], ['heat', 14]], { shady: 1 }], ['Ignore him and run the company', [['prod', 4], ['eff', .03], ['wolf', 3]]]]);
  if (n === 1) return B('wolf2', 'money', 'Crane is on every business show', `He says your {site}s waste money, and people are nodding. He has ${v}% of the votes.`, [['Debate him live', { kind: 'call', t: 'Debate Victor Crane', why: 'Your shareholders are watching at home.', out: [[['wolf', 5]], [['wolf', -7]], [['wolf', -14], ['sent', .15]]] }], ['Pay shareholders a huge thank-you', [['pay', .22], ['wolf', -10], ['sent', .1]]], ['Cut costs to prove him wrong', [['eff', .07], ['team', -9], ['wolf', -6]]]]);
  if (n === 2) return B('wolf3', 'law', 'Crane wants a seat at your table', `"One seat, and I will be nice," he says. He has ${v}% of the votes.`, [['Give him the seat', [['wolf', -13], ['board', -10]]], ['Sell him the part he hates most', [['get', .5], ['shall', -.5], ['wolf', -10]]], ['Bring in a friendly giant', [['issue', .08], ['wolf', -9], ['eff', -.045], ['board', -4]]]]);
  return B('wolf4', 'board', 'The vote is almost here', `Crane has ${v}% of the votes. He needs 50%, and he is still collecting. ${left > 2 ? 'Nine months' : 'Six months'} to go.`, [['Win over the last shareholders', { kind: 'vote', t: 'Keep your chair', why: 'Each big owner cares about something different.', out: [[['wolf', 5]], [['wolf', -9]], [['wolf', -18], ['board', 3]]] }], ['Pay him to go away', [['pay', .65], ['wolf', -22], ['brand', -4], ['board', -4]]], ['Trust your record', [['wolf', -2], ['board', 4], ['team', 4]]]]); };
if (G.OPS) G.OPS.wolf = (g, x) => { if (g.wolf && !g.wolf.done) g.wolf.v = clamp(g.wolf.v + x, 1, 80); };
})(typeof window !== 'undefined' ? window : globalThis);
