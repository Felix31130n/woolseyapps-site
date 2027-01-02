// The money engine. One step is a quarter of a year. No screens in here, so tests can run thousands of games.
// Sizes in decisions are written in "units": 1 unit = about one year of the company's normal profit, so a choice bites the same at any company.
(function (root) {
'use strict';
const G = root.CO, clamp = G.clamp = (v, a, b) => Math.min(Math.max(v, a), b), R = G.REGIONS;
G.YEARS = 10; G.TURNS = 40;
G.DIFF = [{ n: 'EASY', rv: .75, bd: .75, goal: .985, heat: .7, s: 'Your rival is slower and the board is patient.' }, { n: 'NORMAL', rv: .92, bd: .93, goal: .994, heat: 1, s: 'The real job.' }, { n: 'HARD', rv: 1.3, bd: 1.3, goal: 1.02, heat: 1.3, s: 'A fierce rival and a board with no patience.' }];
G.DIALS = {
  rd: { n: 'New products', lo: 'Cut research', hi: 'Spend big on research', up: 'Products get better every quarter', dn: 'Products slowly fall behind', s: 'prod' },
  ad: { n: 'Advertising', lo: 'Cut ads', hi: 'Advertise everywhere', up: 'More people love your name', dn: 'People slowly forget you', s: 'brand' },
  pay: { n: 'Pay and training', lo: 'Freeze pay', hi: 'Pay well above others', up: 'Your people do better work', dn: 'Good people leave', s: 'team' },
  cap: { n: 'Building', lo: 'Stop building', hi: 'Build fast', up: 'Room to sell more', dn: 'Less room to grow', s: 'mom' },
  give: { n: 'Cash to shareholders', lo: 'Keep more cash', hi: 'Pay out nearly all profit', up: 'Lifts the stock, drains cash', dn: 'Saves cash, annoys shareholders', s: 'cash' } };
G.PLANS = {
  star: { n: 'STOCK STAR', s: 'Make the stock soar.', perk: 'Your stock climbs a little faster', goal: g => `Stock up ${Math.round((g.planT - 1) * 100)}% from day one`, val: g => g.me.price / g.p0, need: g => g.planT, show: v => (v >= 1 ? '+' : '') + Math.round((v - 1) * 100) + '%' },
  map: { n: 'MARKET KING', s: 'Win markets around the world.', perk: 'You win 15% more in every market', goal: g => `Lift your world market share to ${g.planT.toFixed(1)}%`, val: g => g.world(), need: g => g.planT, show: v => v.toFixed(2) + '%' },
  maker: { n: 'INVENTOR', s: 'Make things nobody else has.', perk: 'Research works a third better', goal: g => `Get Products to ${g.planT}`, val: g => Math.round(g.me.prod), need: g => g.planT, show: v => '' + Math.floor(v) },
  rock: { n: 'STEADY HAND', s: 'Build a company no storm can sink.', perk: 'Your loans cost less', goal: g => `Pay off ${G.money(g.planT)} of debt`, val: g => g.debt0 - g.me.debt, need: g => g.planT, show: (v, n) => v < 0 ? `it is up ${G.money(-v)}. Pay some back in the Budget` : v < n ? `it is down ${G.money(v)}. ${G.money(n - v)} to go` : `it is down ${G.money(v)}` } };
G.money = v => { const a = Math.abs(v), s = v < 0 ? '-$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(2) + ' trillion' : a >= 100 ? s + a.toFixed(0) + ' billion' : a >= .995 ? s + a.toFixed(1).replace(/\.0$/, '') + ' billion' : s + Math.round(a * 1000) + ' million'; };
G.mon = v => { const a = Math.abs(v), s = v < 0 ? '-$' : '$'; return a >= 1000 ? s + (a / 1000).toFixed(1) + 'T' : a >= 100 ? s + a.toFixed(0) + 'B' : a >= .995 ? s + a.toFixed(1).replace(/\.0$/, '') + 'B' : s + Math.round(a * 1000) + 'M'; };

G.NEWCO = { drinks: 'Moo Fizz', tech: 'Quillbit', cars: 'Dragonfly Cars', stores: 'Penny Planet', air: 'Skip Air', shows: 'Clip Club' };
G.size = s => clamp(s / 10, .15, 1.6);   // a push wins more where you are already strong
// ---------- one company
function makeCo(c) {
  const ind = G.INDUSTRY[c.ind], rev = c.rev[9], raw = ind.ms.reduce((a, m, i) => a + m * c.sh[i], 0), grow = Math.pow(c.rev[9] / c.rev[6], 1 / 3) - 1, sc = clamp(c.m, .03, .46);
  const o = { id: c.id, k: rev / raw, sh: c.sh.slice(), rev, sc, m0: c.m, m: c.m, eff: 0, tmp: 0, brand: c.brand, prod: c.prod, team: c.team, mom: clamp((grow - ind.g) * .5, -.02, .05), heat: 0, sent: 0, cash: c.cash, debt: c.debt, shares: c.sh0, pe: c.pe,
    pay: c.pay, capex: c.capex, dep: c.dep, dial: { rd: 0, ad: 0, pay: 0, cap: 0, give: 0 }, g: clamp(grow, -.02, .16), grow0: clamp(grow, -.02, .16), price: 0, ni: 0, b0: c.brand, d0: c.prod, bad: 0 };
  o.lev0 = Math.max(lev(o), .8); o.ni = netOf(o); o.nn = o.ni; o.price = fair(o); return o;
}
const opOf = o => o.rev * o.m, rate = o => .044 + .05 * clamp((lev(o) - 2.5) / 3.5, 0, 1) - (o.cheap ? .012 : 0) - .01 * (o.cheap2 || 0) + .03 * strain(o);
// how far past its first-day debt load a company has gone. 0 is fine, 1 is bad
const strain = G.strain = o => clamp((lev(o) - (o.lev0 == null ? 9 : o.lev0) - .7) / 2.2, 0, 1.2);
const lev = G.lev = o => Math.max(o.debt - o.cash * .8, 0) / Math.max(o.rev * (o.m + o.dep), o.rev * .012);
function netOf(o) { const p = opOf(o) - o.debt * rate(o) + o.cash * .03; return p > 0 ? p * .8 : p; }
function fair(o) {
  const want = o.pe * clamp(1 + 5 * (o.g - o.grow0) + .008 * (o.prod - o.d0) + .005 * (o.brand - o.b0), .4, 2.2), floor = o.rev * o.sc * (o.pe > 60 ? 40 : 5);
  return Math.max(Math.max(o.nn, 0) * want, floor) / o.shares * (1 + .3 * clamp(o.sent, -1.2, 1.2)) * (1 - .24 * strain(o));
}
const unit = G.unit = o => o.rev * o.sc;
G.payOps = g => [['repay', Math.min(.15, g.debt0 * .06 / unit(g.me))]]; // the most debt you can pay back in one quarter
const dialCost = (o, k) => k === 'give' || k === 'cap' ? 0 : o.dial[k] * o.sc * (o.dial[k] < 0 ? .036 : .055);

// ---------- the game
const same = (a, b) => G.mon(a) === G.mon(b);
class Game {
  constructor(id, diff = 1, seed = 1) {
    this.id = id; this.diff = diff; this.t = 0; this.seed = seed >>> 0 || 1; this.ind = G.byId[id].ind; this.ms = G.INDUSTRY[this.ind].ms.slice();
    this.me = makeCo(G.byId[id]); this.rv = makeCo(G.rivalOf(id)); this.rvName = G.byId[this.rv.id].short; this.p0 = this.me.price; this.rp0 = this.rv.price; this.sh0 = this.me.sh.slice(); this.net0 = this.me.debt - this.me.cash;
    this.board = 58; this.econ = .15; this.hist = []; this.rhist = []; this.log = []; this.later = []; this.attack = null; this.seen = {}; this.last = {}; this.flags = {}; this.aims = [null, null, null]; this.plan = null; this.planT = 0; this.over = null; this.goal = null; this.goals = 0; this.goalN = 0; this.caught = 0; this.mv = -1; this.merged = false; this.bid = null; this.wins = []; this.wolf = null; this.dream = null; this.r6 = null; this.debt0 = this.me.debt;
    for (let i = 7; i >= 0; i--) this.hist.push(this.p0 * (1 - i * .012)); this.rhist.push(this.rp0); this.slumpAt = 9 + Math.floor(this.rnd() * 16); this.newGoal(); const q = this.clone(); q.path = .05; for (let i = 0; i < 40; i++) q.step(true); this.path = clamp(Math.pow(Math.max(q.me.price / q.p0, .1), .1) - 1 + .025, .04, .1);
  }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() - 1.5) * 1.15; }
  clone() { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(this))); return g; }
  static load(o) { const g = Object.assign(Object.create(Game.prototype), JSON.parse(JSON.stringify(o))); if (g.debt0 == null) g.debt0 = G.byId[g.id].debt; return G.setup ? G.setup(g) : g; }
  get c() { return G.byId[this.id]; } get rc() { return G.byId[this.rv.id]; } get w() { return this.c.w ? Object.assign({}, G.INDUSTRY[this.ind].w, this.c.w) : G.INDUSTRY[this.ind].w; }
  year() { return 2027 + Math.floor(this.t / 4); } when(t = this.t) { return 'Q' + (t % 4 + 1) + ' ' + (2027 + Math.floor(t / 4)); }
  cap(o = this.me) { return o.price * o.shares; }
  regRev(o, i) { return o.k * this.ms[i] * o.sh[i]; }
  weight(o, i) { return this.regRev(o, i) / Math.max(o.rev, .001); }
  world(o = this.me) { return o.sh.reduce((a, s, i) => a + s * this.ms[i], 0) / this.ms.reduce((a, b) => a + b, 0); }
  best() { let b = 0; R.forEach((r, i) => { if (this.regRev(this.me, i) > this.regRev(this.me, b)) b = i; }); return b; }
  weak() { let b = -1, v = -1; R.forEach((r, i) => { const x = this.ms[i] * R[i].g * (1 - this.me.sh[i] / 30); if (i !== this.best() && x > v) { v = x; b = i; } }); return b; }
  region(r) { return r === 'best' ? this.best() : r === 'weak' ? this.weak() : r; }
  risk() { return clamp(this.me.heat / 420 * G.DIFF[this.diff].heat, 0, .3); }
  riskYear() { return 1 - Math.pow(1 - this.risk(), 4); }
  setPlan(k) { if (G.setup) G.setup(this); this.plan = k; this.w0 = this.world(); const m = this.me; this.planT = k === 'star' ? +(1 + .55 * (this.c.pe > 60 ? .45 : 1) * (this.diff === 2 ? 1.25 : this.diff === 0 ? .8 : 1)).toFixed(2) : k === 'map' ? +(this.world() * [1.15, 1.22, 1.3][this.diff]).toFixed(2) : k === 'maker' ? Math.min(Math.round(m.prod + [12, 16, 20][this.diff]), 96) : +this.rockNeed().toPrecision(2); if (k === 'rock') m.cheap = 1; }
  // how much debt a careful boss could pay off by year 6, found by trying it on a copy
  rockNeed() { const q = this.clone(); q.me.cheap = 1; for (let i = 0; i < 24; i++) { q.apply(G.payOps(q)); q.step(true); } const d = this.me.debt; return clamp((d - q.me.debt) * [.5, .68, .85][this.diff], d * .12, d * (this.me.cash > d ? .93 : [.45, .58, .7][this.diff])); }
  // ---- effects. who = me or rival
  apply(ops, o = this.me) {
    for (const [k, a, b, c, d, e, f] of ops) {
      const u = unit(o);
      if (k === 'pay') this.spend(o, a * u); else if (k === 'get') o.cash += a * u; else if (k === 'eff') o.eff += a * o.sc * (a > 0 ? .62 : 1); else if (k === 'tmp') o.tmp += a * o.sc; else if (k === 'mom') o.mom += a;
      else if (k === 'brand' || k === 'prod' || k === 'team') o[k] = clamp(o[k] + a * (a > 0 ? .75 * clamp((100 - o[k]) / 40, .15, 1) : 1), 3, 99);
      else if (k === 'heat') { if (a > 0 && o === this.me && this.src) this.hs = this.src; o.heat = clamp(o.heat + a, 0, 100); } else if (k === 'sent') { o.sent = clamp(o.sent + a, -1.5, 1.5); if (o === this.me && Math.abs(a) >= .08) this.moodBy = { up: a > 0, t: this.t, s: this.ev || (this.src ? `"${this.src}"` : '') }; } else if (k === 'board') this.board = clamp(this.board + a, 0, 100);
      else if (k === 'borrow') { o.debt += a * u; o.cash += a * u; } else if (k === 'repay') { const x = Math.min(a * u, o.debt, Math.max(o.cash - o.rev * .027, 0)); o.debt -= x; o.cash -= x; }
      else if (k === 'buyback') { const x = a * u; this.spend(o, x); o.shares *= 1 - clamp(x / this.cap(o), 0, .15) * .9; o.sent += .06; } else if (k === 'issue') { const v = this.cap(o) * .93, x = Math.min(a * v, .9 * u); o.shares *= 1 + x / v; o.cash += x; } else if (k === 'dilute') o.shares *= 1 + a;
      else if (k === 'win') { const i = this.region(a), p = o.k * this.ms[i], was = o.sh[i]; this.shift(o, i, b * o.rev / p * (o === this.me && this.plan === 'map' && b > 0 ? 1.2 : 1)); if (o.sh[i] === was) o.cash += 0; } // win: b = part of a year's sales gained in that market
      else if (k === 'sh') { const i = this.region(a); this.shift(o, i, b * G.size(o.sh[i]) * (o === this.me && this.plan === 'map' && b > 0 ? 1.15 : 1)); } else if (k === 'shall') R.forEach((r, i) => { if (o.sh[i] > .1) this.shift(o, i, a * (a > 0 ? .62 : 1) * G.size(o.sh[i])); });
      else if (k === 'rv') this.apply(a, this.rv); else if (k === 'dial') o.dial[a] = b; else if (k === 'flag') this.flags[a] = b === undefined ? this.t : b;
      else if (k === 'later') this.later.push({ t: this.t + a, p: b, good: c, bad: d, gt: e, bt: f, src: this.src }); else if (k === 'defend') { if (this.attack) this.attack.stop = Math.max(this.attack.stop || 0, a); } else if (k === 'call') this[a](b); else if (k === 'slump') this.flags.slump = this.t; else if (G.OPS && G.OPS[k]) G.OPS[k](this, a, b, c);
    }
  }
  spend(o, x) { o.cash -= x; const min = o.rev * .015; if (o.cash < min) { o.debt += min - o.cash; o.cash = min; } }
  shift(o, i, pts) { const x = o === this.me ? this.rv : this.me; if (i < 0) return; const was = o.sh[i]; o.sh[i] = clamp(was + pts, 0, 60); const d = o.sh[i] - was; x.sh[i] = clamp(x.sh[i] - d * clamp(x.sh[i] / 12, .15, .5), 0, 60); }
  // ---- what the numbers will do for one company
  run(o, x, quiet) {
    const ig = G.INDUSTRY[this.ind].g, me = o === this.me;
    const slope = { rd: ['prod', (me && this.plan === 'maker' ? 1.35 : 1)], ad: ['brand', 1], pay: ['team', 1] };
    for (const k in slope) { const [s, mul] = slope[k], d = o.dial[k], base = s === 'prod' ? -.45 : s === 'brand' ? -.35 : -.18; o[s] = clamp(o[s] + base + (d > 0 ? 1.05 * mul * clamp((100 - o[s]) / 45, .1, 1) : d * 1.45), 3, 99); }
    o.mom += o.dial.cap * .0035; o.mom *= .9; o.k *= 1 + o.mom / 4;
    // better products, name and people win customers from the other side
    const pw = o.prod * .5 + o.brand * .35 + o.team * .15, px = x.prod * .5 + x.brand * .35 + x.team * .15, edge = clamp((pw - px) / 100, -.4, .4) - (o.edge0 || 0);
    R.forEach((r, i) => { if (o.sh[i] > .05) this.shift(o, i, o.sh[i] * edge * .045); });
    const was = o.rev; o.rev = R.reduce((a, r, i) => a + this.regRev(o, i), 0);
    o.g = o.g * .72 + (Math.pow(o.rev / was, 4) - 1) * .28;
    const cost = dialCost(o, 'rd') + dialCost(o, 'ad') + dialCost(o, 'pay'), mt = o.m0 + o.eff + (o.team - 55) * .0035 * o.sc + this.econ * .1 * o.sc - cost;
    o.mb = (o.mb == null ? o.m : o.mb) + .5 * (mt - (o.mb == null ? o.m : o.mb)); o.eff *= o.eff > 0 ? .95 : .97; o.tmp *= .72; o.m = o.mb + o.tmp;
    const ni0 = o.ni; o.ni = netOf(o); o.nn = o.nn * .45 + o.ni * .55;
    const capex = o.rev * o.capex * (1 + .22 * o.dial.cap), po = clamp(o.pay + (o.dial.give > 0 ? .3 : o.dial.give < 0 ? -.35 : 0), 0, 1.1), room = .5 * Math.max((o.cash - o.rev * .015) * 4 + o.ni + o.rev * o.dep - capex, 0), out = Math.min(Math.max(o.ni, 0) * po, me && o.dial.give < 1 ? room : 1e9); // no borrowing just to pay shareholders
    o.cash += (o.ni + o.rev * o.dep - capex) / 4; if (me && !quiet) this.flow = { ni: o.ni / 4, build: (o.rev * o.dep - capex) / 4, out: -out / 4 }; if (me && po > 0) this.spend(o, out / 4); else o.cash -= out / 4;
    o.shares *= 1 - clamp(out / 4 * .45 / Math.max(this.cap(o), .01), 0, .02); if (o.dial.give > 0) o.sent += .025; else if (o.dial.give < 0) o.sent -= .035;
    this.spend(o, 0); const keep = o.rev * .1; if (!me && o.cash > keep) { const y = Math.min(o.debt * .1, (o.cash - keep) * .25); o.debt -= y; o.cash -= y; if (o.cash > keep * 1.6) { const z = (o.cash - keep * 1.6) * .25; o.cash -= z; o.shares *= 1 - clamp(z / this.cap(o), 0, .02) * .9; } }
    o.pe += (Math.min(o.pe, 26) - o.pe) * .008; o.grow0 += (o.g - o.grow0) * .05; o.sent *= .78;
    const sur = (o.ni - ni0) / Math.max(Math.abs(ni0), o.rev * o.sc * .25) - o.g / 4; if (me) this.surprise = sur;
    const f = fair(o) * (1 + (me && this.plan === 'star' ? .03 : 0)), p0 = o.price; o.price = Math.max(p0 + (f - p0) * .42 + p0 * clamp(sur * .35, -.12, .12) + (quiet ? 0 : p0 * this.gauss() * .024), .5); if (!me) o.price = clamp(o.price, p0 * .84, p0 * 1.14);
  }
  step(quiet) {
    if (this.over) return; const was = { price: this.me.price, rev: this.me.rev, ni: this.me.ni, econ: this.econ }, D = G.DIFF[this.diff]; this.t++;
    if (!quiet) { this.econ = clamp(this.econ * .9 + this.gauss() * .22, -1, 1); if (this.flags.slump != null && this.t - this.flags.slump < 5) this.econ = Math.min(this.econ, -.55); } else this.econ *= .9;
    R.forEach((r, i) => { this.ms[i] *= 1 + (G.INDUSTRY[this.ind].g + r.g - .028 + .035 * this.econ) / 4; });
    const e0 = o => { if (o.edge0 == null) { const x = o === this.me ? this.rv : this.me; o.edge0 = clamp(((o.prod - x.prod) * .5 + (o.brand - x.brand) * .35 + (o.team - x.team) * .15) / 100, -.4, .4); } }; e0(this.me); e0(this.rv);
    for (const l of this.later.filter(l => l.t <= this.t)) { const ok = quiet ? (this.bet != null ? this.bet : l.p >= .5) : this.rnd() < l.p; const s = ok ? l.gt : l.bt; this.ev = s; this.apply(ok ? l.good : l.bad || []); this.ev = null; if (s && !quiet) this.say(ok ? 'win' : 'bad', s, l); } this.later = this.later.filter(l => l.t > this.t);
    if (!quiet && this.t === 19) this.say('bad', 'Somebody is quietly buying our stock. Nobody knows who'); if (G.tick) G.tick(this, quiet); if (this.onlyTick) this.onlyTick(quiet); if (!quiet) this.rivalMove(D);
    this.run(this.me, this.rv, quiet); this.run(this.rv, this.me, quiet);
    if (!quiet) this.me.heat = Math.max(this.me.heat * .965 - .15, 0);
    // the board compares the stock with the climb Wall Street expected from this company on day one (2% to 7.5% a year)
    const path = this.hope(), tgt = clamp(54 + 75 * Math.log(this.me.price / path) + clamp((this.surprise || 0) * 40, -8, 8) - 14 * strain(this.me) - (lev(this.me) > 4 ? 6 : 0), 5, 97); const b0 = this.board; this.board = clamp(this.board + (tgt - this.board) * .22 * D.bd, 0, 100);
    const beh = this.me.price / path - 1, dn = this.board < b0, sp = this.surprise || 0; this.bd = { drift: this.board - b0, goal: 0, why: dn ? (strain(this.me) > .3 && beh > -.1 ? 'you owe a lot more than on day one' : beh < -.03 ? `your stock is ${Math.round(-beh * 100)}% below what they hoped for by now` : lev(this.me) > 4 ? 'you owe too much' : sp < -.02 ? (this.slumping() ? 'the recession cut your profit' : 'profit grew less than they hoped') : 'good news wears off without more of it') : (beh > .03 ? `your stock is ${Math.round(beh * 100)}% above what they hoped for by now` : sp > .02 ? 'profit came in strong' : 'things are calm, and they are warming to you') };
    if (quiet) return; this.hist.push(this.me.price); this.rhist.push(this.rv.price); this.was = was;
    if (this.wolfUp) this.wolfUp(D); this.why = this.reasons(was); if (this.over) return; if (this.bank) this.bank(); this.checks(); if (this.t % 4 === 0 && !this.over) this.yearEnd();
  }
  slumping() { return this.flags.slump != null && this.t - this.flags.slump < 5; }
  // what the board thinks the stock should be by now: a steady climb, and more once you have shown you can do it
  hope() { const y = (1 + this.path) * G.DIFF[this.diff].goal, h = this.hb; return Math.max(this.p0 * Math.pow(y, this.t / 4), h ? h.p * Math.pow(y, (this.t - h.t) / 4) : 0); }
  // splits the price move into what caused it, by swapping last quarter's numbers back in one at a time
  snap() { const o = this.me; return { o: Object.assign({}, o), f: fair(o), s: strain(o) }; }
  split(w) { const o = this.me, z = this.sn || (this.sn = this.snap()), P = {}, B = this.bag || (this.bag = {}), L = Math.log, p0 = w.price, q = Object.assign({}, z.o), add = (k, ks) => { const a = fair(q); for (const x of ks) q[x] = o[x]; B[k] = (B[k] || 0) + L(fair(q) / a); };
    add('grow', ['g', 'grow0', 'pe']); add('better', ['prod', 'brand']); add('mood', ['sent']); add('profit', ['nn', 'ni', 'rev', 'm', 'mb', 'dep']); add('debt', ['debt', 'cash']); add('shares', ['shares']); // the price closes 42% of the gap to fair value each quarter, so each cause keeps paying out until it is used up
    for (const k in B) P[k] = .42 * B[k]; P.profit += clamp((this.surprise || 0) * .35, -.12, .12); const d = L(o.price / p0); P.luck = (P.luck || 0) + d - Object.values(P).reduce((a, b) => a + b, 0); for (const k in P) B[k] = (B[k] || 0) - P[k]; this.sn = this.snap();
    const yr = this.t % 4 === 1 || !this.yr ? (this.yr = {}) : this.yr; for (const k in P) yr[k] = (yr[k] || 0) + P[k]; return P; }
  tell(P, n = 3, min = .01) { const slow = this.slumping(), mess = this.flags.took != null && this.merged && this.t - this.flags.took < 6, N = { profit: v => v < 0 ? (mess ? 'joining the two companies' : slow ? 'the recession cut profit' : 'profit') : 'profit', grow: v => v < 0 ? 'sales growing slower than before' : 'sales growing faster', better: v => v < 0 ? 'your products or name slipping' : 'better products and a better name', mood: v => { const m = this.moodBy; return m && m.s && m.s.length < 46 && this.t - m.t < 4 && m.up === v > 0 ? `investors ${v > 0 ? 'liked' : 'hated'} ${m.s[0] === '"' ? m.s : 'that ' + m.s[0].toLowerCase() + m.s.slice(1)}` : v > 0 ? 'investors getting over bad news' : 'the excitement wearing off'; }, debt: () => 'debt', shares: v => v > 0 ? 'fewer shares, so each is worth more' : 'you handed out new shares', luck: v => v > 0 ? 'a cheerful stock market' : 'a grumpy stock market' };
    const top = Object.entries(P).filter(x => Math.abs(x[1]) >= min).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, n), rest = Object.values(P).reduce((a, v) => a + v, 0) - top.reduce((a, x) => a + x[1], 0);
    // whatever is not named is added up, so the list always explains the whole move
    N.rest = () => top.length ? 'everything else' : 'many small things'; if (Math.abs(rest) >= .005) top.push(['rest', rest]);
    return top.map(([k, v]) => { const p = (Math.exp(v) - 1) * 100; return `${N[k](v)} ${p > 0 ? '+' : '-'}${Math.abs(p) < 9.5 ? Math.abs(p).toFixed(1).replace(/\.0$/, '') : Math.abs(p).toFixed(0)}%`; }); }
  reasons(w) { const o = this.me, d = o.price / w.price - 1, dn = (o.ni - w.ni) / Math.max(Math.abs(w.ni), .01), L = [];
    L.push([Math.abs(this.surprise || 0) * 1.1, (this.surprise || 0) >= 0, this.surprise >= 0 ? 'profit beat what Wall Street hoped for' : o.ni > w.ni ? 'profit grew, but less than Wall Street hoped' : 'profit came in below what Wall Street hoped for']);
    L.push([Math.abs(o.sent) * .13, o.sent >= 0, o.sent >= 0 ? 'investors like your recent moves' : 'investors are still upset about recent moves']);
    L.push([Math.abs(o.g - o.grow0) * .9, o.g >= o.grow0, o.g >= o.grow0 ? 'sales are growing faster than before' : 'sales are growing slower than before']);
    L.push([Math.abs(this.econ) * .035, this.econ >= 0, this.econ >= 0 ? 'the economy is healthy' : 'the economy is weak']);
    const s0 = this.st0 || 0, s1 = strain(o); if (Math.abs(s1 - s0) > .02) L.push([Math.abs(s1 - s0) * .3 + .01, s1 < s0, s1 < s0 ? 'investors like that you owe less' : 'investors do not like how much you owe']); this.st0 = s1; if (this.slumping()) L.push([.06, false, 'the recession. People are spending less']); if (o.pe > 60) L.push([.028, false, 'the dream price is hard to hold up']);
    const up = d >= 0, fit = L.filter(x => x[1] === up).sort((a, b) => b[0] - a[0])[0]; const f = fair(o) / w.price - 1, pull = up ? 'the price is still catching up with how well you have done' : 'the price had run ahead of your profit, and it is coming back down';
    const P = this.split(w), T = this.tell(P); return { list: T, price: fit && fit[0] > (Math.abs(d) > .045 ? .02 : .008) ? fit[2] : Math.abs(d) > .045 && (up ? f > .03 : f < -.03) ? pull : fit && fit[0] > .008 ? fit[2] : Math.abs(d) < .02 ? 'a calm quarter. Prices wobble' : up ? 'a good mood across the whole stock market' : 'a bad mood across the whole stock market' }; }
  say(kind, text, l) { this.log.push({ t: this.t, kind, text, src: l && l.src, tag: l ? kind === 'win' ? (l.p < 1 ? 'It worked' : 'It paid off') : 'It failed' : undefined }); }
  // ---- the rival plays too
  rivalMove(D) {
    const r = this.rv; if (this.attack && this.attack.t <= this.t) { const a = this.attack, left = a.stop ? 1 - a.stop : 1; if (left > 0) { const hit = this.me.sh[a.r] * .11 * D.rv * left * (this.staff && this.staff.law.good === 'wall' ? 1 - .33 * G.help(this.staff.law) : 1); r.sh[a.r] = Math.min(r.sh[a.r] + hit * .8, 60); this.me.sh[a.r] -= hit; this.say('bad', `${this.rvName} took ground in ${R[a.r].n}`); } else this.say('win', `You held off ${this.rvName} in ${R[a.r].n}`); this.attack = null; this.lastAtk = this.t; }
    if (!this.attack && this.t > 2 && this.t - (this.lastAtk || -2) >= 4 && this.rnd() < .4 * D.rv) { let i = this.best(); if (this.rnd() < .55) { const L = R.map((x, j) => j).filter(j => this.me.sh[j] > 1); i = L[Math.floor(this.rnd() * L.length)]; } this.attack = { r: i, t: this.t + 2, k: this.atk() }; this.attack.v = this.av; this.fresh = true; }
    if (this.t % 4 === 1) { const ks = ['rd', 'ad', 'pay', 'cap']; for (const k of ks) r.dial[k] = this.rnd() < .33 * D.rv ? 1 : this.rnd() < .25 ? -1 : 0; if (r.prod < this.me.prod - 8) r.dial.rd = 1; }
    // a rival far behind fights harder; one far ahead gets lazy
    if (G.chase) G.chase(this, D); const [ra, rb] = this.race(), gap = (r.price / rb) / (this.me.price / ra); if (this.t > 22) { r.eff += .004 * r.sc * D.rv; r.prod = Math.min(r.prod + .35 * D.rv, 95); } if (gap < .75) { r.eff += .008 * r.sc * D.rv; r.sent += .03; } else if (gap > 1.5) r.sent -= .05;
  }
  atk() { const b = { slash: 0, copy: 2, buy: 1, dirty: 1 }[this.boss], all = [0, 1, 2, 3, 4, 5]; let L = all.filter(x => !(this.usedA || []).includes(x)); if (!L.length) { this.usedA = []; L = all; } const own = L.filter(x => x % 3 === b), p = own.length && this.rnd() < .6 ? own : L, x = p[Math.floor(this.rnd() * p.length)]; (this.usedA = this.usedA || []).push(x); this.av = x > 2 ? 1 : 0; return x % 3; }
  // ---- losing
  checks() {
    const o = this.me, L = lev(o), S = strain(o); if (S > .4 && !this.junk) { this.junk = 1; this.say('bad', 'Lenders cut your grade. Your loans now cost more, and investors worry'); } else if (S < .2 && this.junk) { this.junk = 0; this.say('win', 'Lenders raised your grade again. Your loans cost less'); } if (L > 6) { o.bad++; if (o.bad >= 3) return this.end('broke'); if (o.bad === 1) this.say('bad', 'Lenders say you owe too much. Fix it within 3 quarters'); } else o.bad = 0;
    if (this.board < 12) return this.end('fired');
    if (this.hs && this.rnd() < this.risk()) { this.caught++; this.flags.probe = 1; this.say('bad', 'Investigators are looking into your company'); }
    const hi = Math.max(...this.hist.slice(-10)); if (this.t > 5 && !this.bid && o.price < hi * .55 && this.t - (this.flags.raid || -20) > 12) { this.bid = 1; this.flags.raid = this.t; }
  }
  newGoal() { const o = this.me, y = this.t / 4, D = G.DIFF[this.diff], pool = ['stock', 'sales', 'profit']; if (lev(o) > 2.2 || strain(o) > .15) pool.push('debt', 'debt'); pool.push(...{ star: ['stock', 'stock'], map: ['sales', 'sales'], maker: ['sales', 'profit'], rock: ['profit', 'debt'] }[this.plan] || []); const pl = pool.filter(x => !this.goal || x !== this.goal.k), k = pl[Math.floor(this.rnd() * pl.length)] || 'stock';
    const g = clamp(o.g + .005, .02, .1) * D.goal, r = v => +v.toPrecision(3); this.goal = { k, base: { stock: o.price, sales: o.rev, profit: o.ni, debt: o.debt }[k], need: k === 'stock' ? r(o.price * (1.05 * D.goal)) : k === 'sales' ? r(o.rev * (1 + g)) : k === 'profit' ? r(Math.max(o.ni * 1.04 * D.goal, o.rev * .008)) : r(o.debt * .94) }; }
  goalText(g = this.goal) { return { stock: `Get the stock to $${g.need}`, sales: `Grow yearly sales to ${G.money(g.need)}`, profit: `Lift yearly profit to ${G.money(g.need)}`, debt: `Cut debt to ${G.money(g.need)}`, join: `Buy your rival. Done` }[g.k]; }
  goalNow(g = this.goal) { return { stock: this.me.price, sales: this.me.rev, profit: this.me.ni, debt: this.me.debt }[g.k]; }
  // a goal that reads as reached on the screen counts as reached
  goalMet(g = this.goal) { if (g.k === 'join') return true; const v = this.goalNow(g); return g.k === 'debt' ? v <= g.need || same(v, g.need) : v >= g.need || g.k !== 'stock' && same(v, g.need); }
  yearEnd() {
    const met = this.goalMet(), trust = this.board; this.goalN++; if (met) { this.goals++; this.board = clamp(this.board + 7, 0, 100); } else this.board = clamp(this.board - 6, 0, 100); if (this.bd) this.bd.goal = met ? 7 : -6;
    const y = this.t / 4; this.report = { y: 2026 + y, met, trust, text: this.goalText(), why: this.tell(this.yr || {}, 3, .015), rev: this.me.rev, ni: this.me.ni, price: this.me.price, board: this.board };
    if (y === 3) { this.trust3 = Math.max(trust, this.board); this.aims[0] = this.trust3 >= 50; } if (y === 6 && this.plan && this.aims[1] == null) this.aims[1] = G.PLANS[this.plan].val(this) >= G.PLANS[this.plan].need(this); if (y === 6 && G.act2) G.act2(this); if (y === 10) { this.aims[2] = this.beat() > 0; this.dreamWon = !!this.dream && this.dreamMet(); this.end('done'); return; }
    if (this.board < 25) return this.end('fired'); this.slumpAt = 9 + Math.floor(this.rnd() * 16); this.newGoal(); const h = this.hope(), want = this.me.price * ([.74, .82, .9][this.diff] + (y > 3 ? .04 : 0)); if (want > h) this.hb = { p: want, t: this.t };
  }
  end(why) { this.over = why; }
  // ---- taking over your rival. Watchdogs make you sell a slice.
  canTake() { return !this.merged && this.t >= 20 && this.cap() >= this.cap(this.rv) * .9 && this.t - (this.flags.took == null ? -20 : this.flags.took) > 8; }
  merge(tier) { this.flags.took = this.t; if (!tier) { this.apply([['pay', .35], ['sent', -.4], ['board', -12]]); this.say('bad', `${this.rvName}'s shareholders voted no`); return; }
    const o = this.me, r = this.rv, w9 = { ni: o.ni, rev: o.rev, debt: o.debt, share: this.world() }, prem = tier === 2 ? 1.25 : 1.6, add = r.rev, prof = r.ni; o.shares += this.cap(r) * prem / o.price * .85; this.spend(o, this.cap(r) * prem * .04); o.debt += r.debt * .75; o.cash += r.cash * .8;
    R.forEach((x, i) => { const gain = this.regRev(r, i) * .92 / (o.k * this.ms[i]); o.sh[i] = Math.min(o.sh[i] + gain, 60); }); const was = o.rev; o.rev = R.reduce((a, x, i) => a + this.regRev(o, i), 0); const mix = (was * o.m + (o.rev - was) * r.m) / o.rev, d = mix - o.m; o.m = mix; o.m0 += d; o.mb = (o.mb || o.m) + d; o.dep = (o.dep * was + r.dep * (o.rev - was)) / o.rev; o.capex = (o.capex * was + r.capex * (o.rev - was)) / o.rev; o.sc = clamp(o.m0, .03, .46); o.tmp -= .2 * o.sc; o.team = Math.max(o.team - 10, 3); this.later.push({ t: this.t + 5, p: tier === 2 ? .7 : .5, good: [['eff', .14], ['team', 5]], bad: [['eff', -.09], ['team', -6], ['sent', -.3], ['board', -8]], gt: `${this.rvName} and your company now work as one`, bt: `${this.rvName}'s people and yours still fight. Costs are up`, src: `Taking over ${this.rvName}` }); o.ni = netOf(o); o.nn = o.ni; o.sent += .1;
    // goals grow with the company, so buying the rival is a new start and not the finish
    { const add = o.debt - w9.debt, up = this.world() - w9.share; this.debt0 += Math.max(add, 0); if (this.t < 24) { if (this.plan === 'map') { if (this.aims[1] == null) this.planT = +(this.planT + up).toFixed(2); if (this.more && !this.more.won) this.more.need = +(this.more.need + up).toFixed(2); this.w0 += up; } } const d = this.dream; if (d && d.k !== 'stock') { const x = d.k === 'sales' ? o.rev / w9.rev : o.ni / Math.max(w9.ni, o.rev * .005); if (x > 1) { d.need = +(d.need * x).toPrecision(3); this.grew = this.t; } } }
    this.merged = true; this.mergedWith = this.rvName; this.say('win', `You took over ${this.rvName}`); r.sh = r.sh.map(s => s * .3 + .6); r.k *= .8; r.rev = R.reduce((a, x, i) => a + this.regRev(r, i), 0); r.debt *= .1; r.cash = r.rev * .1; r.ni = netOf(r); r.nn = r.ni; r.prod = Math.min(r.prod + 8, 92); this.rvName = G.NEWCO[this.ind]; this.newRival = this.t; this.mt = this.rhist.length - 1; r.k *= 1.15; r.mom = .05; r.eff = 0; r.tmp = 0; r.sent = 0; r.m = r.mb = r.m0; r.b0 = 74; r.d0 = 80; r.pe = clamp(r.pe, 18, 40); r.g = r.grow0 = .1; r.prod = Math.max(r.prod, 80); r.brand = Math.max(r.brand, 74); r.lev0 = Math.max(lev(r), .8); for (let i = 0; i < 6; i++) { this.run(r, o, true); r.price = fair(r); } this.rp0 = r.price; this.pm = o.price; if (this.r6) this.r6 = { p: o.price, rp: r.price, t: this.t }; this.goalFree = Math.floor(this.t / 4); this.st0 = strain(o); this.sh0 = this.sh0.map((s, i) => s); this.attack = null; r.edge0 = null; o.edge0 = null; this.rhist[this.mt] = r.price; this.goal = { k: 'join', base: 0, need: 0 }; this.pushScore(); }
  pushScore() { this.p0m = 1; }
  scandal(sev) { this.apply([['pay', .12 * sev], ['brand', -4 * sev], ['sent', -.25 * sev], ['board', -5 * sev]]); this.me.heat *= .35; }
  sold() { this.end('sold'); }
  score() { const v = this.me.price / this.p0; return Math.max(Math.round(Math.min(v, 6) * 250 + this.t * 8 + this.goals * 45 + this.stars() * 150 + (this.merged ? 200 : 0) - this.caught * 40), 0) * [.75, 1, 1.5][this.diff] | 0; }
  view() { const o = this.me; return { price: o.price, rev: o.rev, ni: o.ni, cash: o.cash, debt: o.debt, board: this.board, prod: o.prod, brand: o.brand, team: o.team, heat: this.riskYear() * 100, share: this.world(), lev: lev(o), rprice: this.rv.price, wolf: this.wolf ? this.wolf.v : null, only: this.only ? (this.only() || {}).v : null }; }
}
G.Game = Game;
// ---- what a choice does, worked out by really playing it on a copy: right away, and a year later compared with doing nothing
G.look = function (g, ops, bet, H = 4) {
  const a = g.clone(), b = g.clone(), n0 = a.view(); b.apply(ops); const n1 = b.view(); a.bet = b.bet = bet; let dip = 0; for (let i = 0; i < H; i++) { a.step(true); b.step(true); if (!i) dip = b.me.ni - a.me.ni; } return { n0, n1, a: a.view(), b: b.view(), dip };
};
G.horizon = opts => { let q = 1; for (const o of opts) for (const L of o.game ? o.game.out : [o.ops]) for (const x of L) if (x[0] === 'later') q = Math.max(q, x[1]); return Math.max(4, Math.ceil((q + 1) / 4) * 4); };
G.fx = function (g, ops, bet, H = 4) {
  const inT = H === 4 ? 'in a year' : `in ${H / 4} years`, L = G.look(g, ops, bet, H), out = [], big = unit(g.me), add = (t, good, w) => out.push({ t, good, w }), pc = (x, y) => Math.abs(x / y - 1);
  const dp = L.b.price - L.a.price; if (Math.abs(dp) / L.a.price > .004) add(`Stock ${dp > 0 ? '+' : '-'}$${Math.abs(dp) >= 10 ? Math.abs(dp).toFixed(0) : Math.abs(dp).toFixed(2)} ${inT}`, dp > 0, 3 + pc(L.b.price, L.a.price) * 30);
  const dn = L.b.ni - L.a.ni; const dips = L.dip < -big * .04 && dn > L.dip * .5; if (Math.abs(dn) > big * .008) add(`Profit ${dn > 0 ? '+' : '-'}${G.mon(Math.abs(dn))} a year${dips ? ' after that' : ''}`, dn > 0, 3 + Math.abs(dn) / big * 25);
  if (L.dip < -big * .04 && dn > L.dip * .5) add(`Profit -${G.mon(-L.dip)} a year at first`, false, 3.4 + -L.dip / big * 12);
  const dr = L.b.rev - L.a.rev; if (Math.abs(dr) / L.a.rev > .0025) add(`Sales ${dr > 0 ? '+' : '-'}${G.mon(Math.abs(dr))} a year`, dr > 0, 2 + Math.abs(dr) / L.a.rev * 60);
  const df = (L.b.cash - L.b.debt - L.a.cash + L.a.debt) - (L.n1.cash - L.n1.debt - L.n0.cash + L.n0.debt); if (ops.some(x => x[0] === 'dial') && Math.abs(df) > big * .02) add(`Cash ${df > 0 ? '+' : '-'}${G.mon(Math.abs(df))} ${inT}`, df > 0, 4);
  const dc = L.n1.cash - L.n0.cash; if (Math.abs(dc) > big * .008) add(`Cash ${dc > 0 ? '+' : '-'}${G.mon(Math.abs(dc))} now`, dc > 0, dc < -big * .07 ? 13 : 3 + Math.abs(dc) / big * 8);
  const dd = L.n1.debt - L.n0.debt; if (Math.abs(dd) > big * .008) add(`Debt ${dd > 0 ? '+' : '-'}${G.mon(Math.abs(dd))} now`, dd < 0, 3 + Math.abs(dd) / big * 8);
  for (const [k, n] of [['prod', 'Products'], ['brand', 'Reputation'], ['team', 'People']]) { const d = Math.round(L.b[k]) - Math.round(L.a[k]); if (d) add(`${n} ${d > 0 ? '+' : ''}${d}${Math.round(L.n1[k]) === Math.round(L.n0[k]) && ops.some(x => x[0] === 'later') ? ' later' : ''}`, d > 0, 2 + Math.abs(d) * .25); }
  const lt = ops.find(x => x[0] === 'later' && x[2] < 1), lb = lt ? ((bet === false ? lt[4] : lt[3]) || []).filter(x => x[0] === 'board').reduce((a, x) => a + x[1], 0) + ((bet === false ? lt[4] : lt[3]) || []).filter(x => x[0] === 'call' && x[1] === 'scandal').reduce((a, x) => a - 5 * x[2], 0) : 0; if (Math.round(lb)) add(`Board ${lb > 0 ? '+' : ''}${Math.round(lb)}`, lb > 0, 5);
  const lc = ops.filter(x => x[0] === 'later').reduce((a, x) => a + ((x[2] < 1 && bet === false ? x[4] : x[3]) || []).reduce((s, y) => s + (y[0] === 'pay' ? -y[1] : y[0] === 'get' ? y[1] : y[0] === 'call' && y[1] === 'scandal' ? -.12 * y[2] : 0), 0), 0); if (Math.abs(lc) > .02) add(`Cash ${lc > 0 ? '+' : '-'}${G.mon(Math.abs(lc) * big)} later`, lc > 0, 4 + Math.abs(lc) * 8);
  const db = Math.round(L.n1.board) - Math.round(L.n0.board); if (db) add(`Board ${db > 0 ? '+' : ''}${db} now`, db > 0, 2.5 + Math.abs(db) * .3);
  const ds = L.b.share - L.a.share; if (Math.abs(ds) >= .1 || g.plan === 'map' && Math.abs(ds) >= .02) add(`World share ${ds > 0 ? '+' : ''}${ds.toFixed(Math.abs(ds) < .1 ? 2 : 1)}%`, ds > 0, g.plan === 'map' ? 4.5 : 2.4 + Math.abs(ds) * .3);
  if (L.n0.only != null) { const s = g.only().s, dv = Math.round(L.n1.only - L.n0.only), lt = ops.filter(x => x[0] === 'later').reduce((a, x) => a + ((x[2] < 1 && bet === false ? x[4] : x[3]) || []).reduce((q, y) => q + (y[0] === 'sp' ? y[1] : 0), 0), 0); for (const [d, w] of [[dv, ''], [lt, ' later']]) if (d) out.push({ t: `${s.n} ${d > 0 ? '+' : ''}${d}${w}`, good: s.up * d > 0, plain: s.up ? 0 : 1, w: 14 }); }
  if (L.n0.wolf != null) { const dw = Math.round(L.n1.wolf - L.n0.wolf); if (dw) add(`Crane's votes ${dw > 0 ? '+' : ''}${dw}%`, dw < 0, 12); }
  const dh = Math.round(L.n1.heat) - Math.round(L.n0.heat); if (dh) add(`Risk of a scandal ${dh < 0 ? 'down' : 'up'} to ${Math.round(L.n1.heat)}%`, dh < 0, 9);
  return out.sort((x, y) => y.w - x.w);
};
})(typeof window !== 'undefined' ? window : globalThis);
