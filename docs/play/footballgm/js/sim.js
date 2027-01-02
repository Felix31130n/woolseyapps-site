// Run the Team: the football world. 16 teams, 12 weeks, one salary limit. Every number on screen comes from here.
(function (root) {
'use strict';
const F = root.FO = {};
const clamp = F.clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sum = a => a.reduce((x, y) => x + y, 0);
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LIMIT = F.LIMIT = 150, YEARS = F.YEARS = 6;
F.SLOTS = [['QB', 1], ['RB', 1], ['WR', 2], ['TE', 1], ['OL', 2], ['DL', 2], ['LB', 1], ['CB', 2], ['S', 1], ['K', 1]];
F.POS = { QB: 'quarterback', RB: 'runner', WR: 'receiver', TE: 'tight end', OL: 'blocker', DL: 'pass rusher', LB: 'linebacker', CB: 'cornerback', S: 'safety', K: 'kicker' };
F.OFF = ['QB', 'RB', 'WR', 'TE', 'OL'];
// how much each starter counts in the four jobs a team has
const W = { pass: { QB: .42, WR: .13, TE: .06, OL: .13 }, run: { RB: .38, OL: .24, TE: .14 }, passD: { DL: .18, CB: .19, S: .16, LB: .10 }, runD: { DL: .25, LB: .34, S: .16 } };
const PAYK = { QB: 1.75, RB: .7, WR: 1.1, TE: .65, OL: 1, DL: 1.15, LB: .75, CB: 1, S: .75, K: .3 };
F.fair = (pos, r) => Math.max(1, Math.round((2.3 + Math.pow(Math.max(0, r - 58) / 10, 1.55) * 2.9) * PAYK[pos] * 2) / 2);
const FIRST = 'Ace,Bo,Cal,Dex,Eli,Finn,Gus,Hank,Isaiah,Jax,Kip,Leo,Mack,Nate,Otis,Pete,Quincy,Rex,Sol,Tate,Vic,Wes,Zeke,Moe,Duke,Roy,Art,Clay,Darnell,Malik,Andre,Trey,Jamal,Luis,Mateo,Kai'.split(',');
const LAST = 'Odom,Rainey,Tupper,Cruz,Banks,Hale,Moss,Ibarra,Pike,Stokes,Vance,Doyle,Kato,Frye,Lund,Sims,Boone,Dorsey,Ruiz,Colt,Farrow,Gage,Hobbs,Jett,Kemp,Lowe,Maddox,Nash,Oakes,Parr,Rusk,Shaw,Tully,Udall,Voss,Webb,Yates,Zane,Burke,Crowe,Dunn,Ellis,Whitlock,Prater,Galloway,Okoye,Tatum,Fontaine,Lassiter,Merritt'.split(',');
// [city, name, color, second color]
const WEST = [['Capital City', 'Crowns', '#15151f', '#ffcc33'], ['Tulsa', 'Twisters', '#6b3fc4', '#ffe14a'], ['Boise', 'Lumberjacks', '#8a4a20', '#ffd9a0'], ['Omaha', 'Owls', '#1d4fc4', '#ffffff'], ['El Paso', 'Stingers', '#06403a', '#ffe14a'], ['Fresno', 'Flyers', '#1f9ad6', '#ffffff'], ['Reno', 'Rattlers', '#4a3b10', '#ffe14a']];
const EAST = [['Toledo', 'Torches', '#d64a10', '#ffe9a0'], ['Albany', 'Anchors', '#183a63', '#7fd8ff'], ['Dayton', 'Dynamos', '#c41f4a', '#ffffff'], ['Mobile', 'Mudcats', '#5a6472', '#ffb648'], ['Akron', 'Hammers', '#3a3f4a', '#ff7a3c'], ['Savannah', 'Ghosts', '#7a8fae', '#ffffff'], ['Richmond', 'Foxes', '#b85a12', '#ffffff'], ['Knoxville', 'Knights', '#6a1f3c', '#ffd23f']];
// three jobs, three different problems
F.JOBS = [
  { id: 'austin', city: 'Austin', n: 'Armadillos', c: '#ff5a1f', c2: '#fff', owner: 'Mrs. Pruitt', look: { sk: 0, h: 4, hc: 4, g: 1, suit: '#7a2648' }, start: 'Strong today', tag: 'Great, old and expensive', line: 'They can win right now. In two years the bill comes due.', base: 75.5, age: 31, cash: 6, goal: 8, trust: 62, bill: 1, see: [28, 15, 9], win: [8, 8, 7], fut: '40', lo: .12, hi: .19 },
  { id: 'portland', city: 'Portland', n: 'Foghorns', c: '#8e3bff', c2: '#fff', owner: 'Mr. Okafor', look: { sk: 4, h: 1, hc: 0, b: 1, suit: '#25405e', tie: '#ffd23f' }, start: 'Strong later', tag: 'Young, cheap and not ready', line: 'Lots of talent, lots of money. Nobody has taught them to win.', base: 71, age: 24, cash: 26, goal: 6, trust: 58, see: [9, 5, 2], win: [7, 6, 5], fut: '66', lo: .035, hi: .065 },
  { id: 'memphis', city: 'Memphis', n: 'Hounds', c: '#d81f5a', c2: '#fff', owner: 'Big Walt', look: { sk: 1, h: 0, hc: 4, st: 1, suit: '#6e4a22', tie: '#fff' }, start: 'A big repair job', tag: 'One superstar and a mess', line: 'The best quarterback in football, and nobody to help him.', base: 69, age: 27, cash: 9, goal: 6, trust: 50, qb: 90, see: [10, 6, 2], win: [7, 6, 5], fut: '52', lo: .045, hi: .075 }];
const lineupBase = { QB: 1, RB: 1, WR: 2, TE: 1, OL: 2, DL: 2, LB: 1, CB: 2, S: 1, K: 1 };
// how a chance is said out loud: 47%, and for the rare ones a count, because nobody can picture 3%
const RARE = [10, 12, 15, 20, 25, 30, 40, 50, 75, 100], oneIn = F.oneIn = p => p < .008 ? 'almost never' : `1 in ${p >= .095 ? Math.max(1, Math.round(1 / p)) : RARE.reduce((a, b) => Math.abs(1 / b - p) < Math.abs(1 / a - p) ? b : a)}`;
const p100 = F.p100 = v => v < .095 ? oneIn(v) : v > .985 ? '99%' : Math.round(v * 100) + '%';

class Game {
  constructor(jobId, seed, lv) {
    this.lv = lv == null ? 1 : lv; this.xp = 0; this.first = jobId;
    this.seed = seed || Math.floor(Math.random() * 1e9); this.n = 0; this.id = jobId; this.year = 1; this.wk = 0; this.turn = 0; this.ph = 'office';
    this.spirit = 60; this.sec = 1; this.dial = { scout: 1, train: 1, med: 1, fans: 1 }; this.boost = { pass: 0, run: 0, passD: 0, runD: 0 };
    this.tmp = []; this.later = []; this.flags = {}; this.seen = {}; this.film = []; this.titles = 0; this.years = []; this.hist = []; this.news = []; this.picks = { 1: 1, 2: 1 }; this.log = []; this.income = 0; this.pid = 0;
    this.staff = { bell: { n: 'Coach Bell', job: 'runs the offense', mood: 60, k: 'bell' }, rudd: { n: 'Coach Rudd', job: 'runs the defense', mood: 60, k: 'rudd' }, nell: { n: 'Nell Ortiz', job: 'finds new players', mood: 60, k: 'nell' }, sol: { n: 'Sol Finch', job: 'counts the money', mood: 60, k: 'sol' } };
    this.takeJob(jobId); this.league(); this.newSeason(); this.mark();
  }
  rnd() { this.n++; return rng(this.seed + this.n * 7919)(); }
  ri(a, b) { return a + Math.floor(this.rnd() * (b - a + 1)); }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  bell3() { return (this.rnd() + this.rnd() + this.rnd()) / 1.5 - 1; } // -1 to 1, mostly near 0
  name() { for (let i = 0; i < 40; i++) { const l = this.pick(LAST); if (!(this.used = this.used || {})[l]) { this.used[l] = 1; return this.pick(FIRST) + ' ' + l; } } this.used = {}; return this.pick(FIRST) + ' ' + this.pick(LAST); }
  man(pos, r, age, x = {}) { r = Math.round(clamp(r, 45, 97)); const up = clamp((27 - age) * 2.2, 0, 14), pot = Math.round(clamp(r + up * (.35 + this.rnd() * .9), r, 98)); return Object.assign({ id: ++this.pid, pos, n: this.name(), r, pot, age, pay: F.fair(pos, r), yrs: this.ri(1, 3), hurt: 0, sk: this.ri(0, 4), h: this.ri(0, 5), hc: this.ri(0, 2), b: this.rnd() < .4 ? 1 : 0, j: pos === 'QB' ? this.ri(1, 19) : pos === 'K' ? this.ri(1, 9) : ['OL', 'DL'].includes(pos) ? this.ri(60, 99) : this.ri(10, 59) }, x); }
  get job() { return F.JOBS.find(j => j.id === this.id) || this.newJob; }
  get tilt() { return F.level ? F.level(this).str : 0; }
  get me() { return this.teams[0]; }
  get rv() { return this.teams[1]; }
  takeJob(id) {
    this.id = id; const j = this.job; this.ros = []; this.picks = { 1: j.bill ? 0 : 1, 2: 1 }; this.trust = j.trust; this.cash = j.cash;
    for (const [pos, k] of F.SLOTS) for (let i = 0; i < k; i++) { const old = this.rnd() < .5, a = clamp(Math.round(j.age + (old ? 2 : -2) + this.bell3() * 2), 22, 35), r = pos === 'QB' && j.qb ? j.qb : j.base + this.bell3() * 11 + (pos === 'QB' ? 2 : 0); const p = this.man(pos, r, a); if (pos === 'QB') p.yrs = 2; if (j.bill && a > 27) p.yrs = this.rnd() < .4 ? 2 : 3; this.ros.push(p); }
    for (const pos of ['QB', 'WR', 'OL', 'CB', 'DL']) this.ros.push(this.man(pos, j.base - 9 + this.bell3() * 5, this.ri(22, 25), { yrs: 3 }));
    // every job starts with the money it says it has: pay is scaled so the books are true on day one
    const want = LIMIT - j.cash, f = want / sum(this.ros.map(p => p.pay)); this.ros.forEach(p => { p.pay = Math.max(1, Math.round(p.pay * f * 2) / 2); });
  }
  league() {
    const mk = (a, conf, i) => { const b = 72.6 + this.tilt + this.bell3() * 7, u = () => Math.round((b + this.bell3() * 8) * 10) / 10; return { city: a[0], n: a[1], c: a[2], c2: a[3], conf, pass: u(), run: u(), passD: u(), runD: u(), w: 0, l: 0, star: { n: this.name(), pos: this.pick(['WR', 'QB', 'RB', 'DL', 'WR']) } }; };
    const j = this.job; this.teams = [{ city: j.city, n: j.n, c: j.c, c2: j.c2, conf: 0, w: 0, l: 0 }, ...WEST.map(a => mk(a, 0)), ...EAST.map(a => mk(a, 1))];
    const k = this.rv; k.pass += 7; k.run += 5; k.passD += 6; k.runD += 5; k.star = { n: this.name(), pos: 'QB' };
  }
  newSeason() {
    this.wk = 0; this.play = null; this.gsum = 0; for (const t of this.teams) { t.w = t.l = 0; }
    // circle method: 12 rounds in which nobody plays twice, except that you always meet the Crowns in week 6 and again in week 12
    const ids = [...Array(16).keys()]; let ord = ids.slice(1); for (let i = ord.length - 1; i > 0; i--) { const k = Math.floor(this.rnd() * (i + 1)); [ord[i], ord[k]] = [ord[k], ord[i]]; }
    const R = []; for (let w = 0; w < 15; w++) { const L = [0, ...ord], pr = []; for (let i = 0; i < 8; i++) pr.push([L[i], L[15 - i]]); R.push(pr); ord = [ord[14], ...ord.slice(0, 14)]; }
    const kw = R.findIndex(p => p.some(x => x[0] === 0 && x[1] === 1)); [R[5], R[kw]] = [R[kw], R[5]]; const S = R.slice(0, 12);
    const L = S[11], a = L.find(x => x.includes(0)), b = L.find(x => x.includes(1)); if (a !== b) { const oa = a.find(x => x !== 0), ob = b.find(x => x !== 1); a.splice(0, 2, 0, 1); b.splice(0, 2, oa, ob); }
    this.sched = S.map((p, w) => p.map(([x, y]) => (w + x) % 2 ? [x, y] : [y, x])); // [home, away]
    this.mc = this.seed + this.year * 101; this.goal = this.year === 1 ? this.job.goal : clamp(Math.round(this.view().ew + (this.years.length && this.years[this.years.length - 1].title ? 0 : .6)), 5, 10);
    this.start = this.wk;
  }
  // ---- your team
  line(ros = this.ros) { const L = []; for (const [pos, k] of F.SLOTS) { const A = ros.filter(p => p.pos === pos && !p.hurt).sort((a, b) => (b.go ? 1 : 0) - (a.go ? 1 : 0) || b.r - a.r); for (let i = 0; i < k; i++) L.push(A[i] || { pos, n: 'A stand-in', r: 56, pot: 56, age: 25, pay: 0, yrs: 0, none: 1 }); } return L; }
  raw(L) { const u = { pass: 0, run: 0, passD: 0, runD: 0 }; for (const k in W) for (const p of L) if (W[k][p.pos]) u[k] += W[k][p.pos] * p.r; return u; }
  units(L = this.line(), k = 0) {
    const u = this.raw(L), sp = (this.spirit - 60) * .07, m = k => clamp((this.staff[k].mood - 50) * .05, -2, 2); for (const q in u) { u[q] += this.boost[q] + sp + sum(this.tmp.map(t => (t.u === q || t.u === 'all') && k >= (t.w || 0) && k < (t.w || 0) + t.n ? t.d : 0)); }
    u.pass += m('bell'); u.run += m('bell'); u.passD += m('rudd'); u.runD += m('rudd'); u.k = L.find(p => p.pos === 'K').r; u.mix = clamp(.6 + (this.style || 0), .35, .8); return u;
  }
  team(i, k = 0) { return i ? this.teams[i] : Object.assign({}, this.me, this.units(undefined, k)); }
  get off() { const u = this.units(); return u.pass * u.mix + u.run * (1 - u.mix); }
  get def() { const u = this.units(); return u.passD * .6 + u.runD * .4; }
  margin(a, b, home, mod = {}) { // points a is expected to beat b by
    const mx = clamp((a.mix || .6) + (mod.mix || 0), .25, .85), bx = b.mix || .6;
    return .5 * (mx * (a.pass + (mod.pass || 0) - b.passD) + (1 - mx) * (a.run + (mod.run || 0) - b.runD) - bx * (b.pass - a.passD - (mod.passD || 0)) - (1 - bx) * (b.run - a.runD - (mod.runD || 0))) + (home ? 1.6 : -1.6) + ((a.k || 72) - 72) * .04 + (mod.pts || 0);
  }
  prob(m) { return 1 / (1 + Math.exp(-m / 6)); }
  opp(wk = this.wk) { const g = this.sched[wk].find(x => x.includes(0)), i = g[0] === 0 ? g[1] : g[0]; return { i, t: this.teams[i], home: g[0] === 0 }; }
  // ---- the big number. It plays the rest of the season 900 times with the same dice every time, so two choices can be compared fairly
  view() {
    const N = F.N || 900, T = this.teams.map((t, i) => this.team(i)), P = []; const far = this.team(0, 99); for (let w = this.wk; w < 12; w++) { T[0] = this.tmp.length && w - this.wk < 8 ? this.team(0, w - this.wk) : far; P.push(this.sched[w].map(([h, a]) => [h, a, this.mod && w === this.wk && (h === 0 || a === 0) ? (h === 0 ? this.prob(this.margin(T[0], T[a], true, this.mod)) : 1 - this.prob(this.margin(T[0], T[h], false, this.mod))) : this.prob(this.margin(T[h], T[a], true))])); } T[0] = this.play ? this.team(0) : far;
    const vs = T.map((t, i) => i ? this.prob(this.margin(T[0], t, true) - 1.6) : 1), r = rng(this.mc), w0 = this.teams.map(t => t.w); let title = 0, inn = 0, ew = 0;
    if (this.play) { const q = this.playOdds(T, vs); return { title: q, po: 1, edge: this.edge(T), ew: this.me.w, off: this.off, def: this.def, fut: this.future(), cash: this.cash, nxt: this.nextMoney(), spirit: this.spirit, trust: this.trust, win3: q }; }
    if (this.done) return { title: 0, po: 0, over: 1, ew: this.me.w, off: this.off, def: this.def, fut: this.future(), cash: this.cash, nxt: this.nextMoney(), spirit: this.spirit, trust: this.trust };
    const w = new Float64Array(16);
    for (let s = 0; s < N; s++) {
      for (let i = 0; i < 16; i++) w[i] = w0[i] + r() * .5; // the coin toss that breaks ties
      for (const g of P) for (const [h, a, p] of g) w[r() < p ? h : a]++;
      ew += Math.floor(w[0]); let above = 0; for (let i = 1; i < 8; i++) if (w[i] > w[0]) above++;
      if (above < 4) { inn++; const A = [1, 2, 3, 4, 5, 6, 7].sort((x, y) => w[y] - w[x]).slice(0, 3), B = [8, 9, 10, 11, 12, 13, 14, 15].sort((x, y) => w[y] - w[x]).slice(0, 4), first = above === 0 ? A[2] : above === 3 ? A[0] : above === 1 ? A[1] : A[1], rest = A.filter(x => x !== first), hm = above < 2 ? .05 : -.05;
        title += clamp(vs[first] + hm, 0, 1) * (vs[rest[0]] * .6 + vs[rest[1]] * .4) * (vs[B[0]] * .4 + vs[B[1]] * .3 + vs[B[2]] * .18 + vs[B[3]] * .12); }
    }
    return { title: title / N, po: inn / N, ew: ew / N, off: this.off, def: this.def, fut: this.future(), cash: this.cash, nxt: this.nextMoney(), spirit: this.spirit, trust: this.trust, win3: inn ? title / inn : 0 };
  }
  // playoffs: how many points better you are than the next team, home field counted
  edge(T) { const P = this.play, x = P.path[P.round], f = i => this.margin(T[0], T[i], P.round === 0 ? P.home : false) + (P.round ? 1.6 : 0); return Array.isArray(x) ? sum(x.map(f)) / x.length : f(x); }
  // points better or worse than any team, on a field that helps nobody
  gap(i) { return this.margin(this.team(0), this.teams[i], true) - 1.6; }
  playOdds(T, vs) { const P = this.play; let q = 1; P.path.forEach((x, k) => { if (k < P.round) return; q *= Array.isArray(x) ? sum(x.map(i => vs[i])) / x.length : this.prob(this.margin(T[0], T[x], k === 0 ? P.home : false, k === P.round && this.mod || {}) + (k === 0 ? 0 : 1.6)); }); return q; }
  // ---- how good the next two years look: today's young men grown up, old men older, contracts that end, picks you hold, money you will have
  future() {
    let R = this.ros.map(p => Object.assign({}, p, { hurt: 0 })), S = 0;
    for (let y = 1; y <= 2; y++) {
      R.forEach(p => { p.age++; p.yrs--; p.r = F.grow(p, .42 + this.dial.train * .04 + (this.boss === 'build' ? .14 : 0)); }); R = R.filter(p => p.yrs > 0);
      const pay = sum(R.map(p => p.pay)), room = clamp(LIMIT + this.income * 3 + (y === 1 ? Math.max(-20, this.cash) * .5 : 0) - pay - 6 - (y === 1 ? this.owe || 0 : 0), -20, 130), L = this.line(R), holes = L.filter(p => p.none), wt = p => { let x = 0; for (const k in W) x += (W[k][p.pos] || 0) * (k === 'pass' || k === 'passD' ? .3 : .2); return x; };
      const each = holes.length ? room / (holes.length + 1.5) : 0; holes.forEach(p => { const k = PAYK[p.pos] * 1.25; p.r = clamp(57 + 10 * Math.pow(Math.max(0, each / k - 2.6) / 2.9, 1 / 1.55), 56, 79); });
      const spare = holes.length ? each * 1.5 : room, pk = (this.picks[1] * 1.05 + this.picks[2] * .42) * (.85 + this.dial.scout * .12); S += (sum(L.map(p => wt(p) * p.r)) + clamp(spare, -20, 60) * .07 + pk * (y === 1 ? .7 : 1.15) + sum(Object.values(this.boost)) * .15 + sum(R.map(p => p.age < 26 ? Math.max(0, p.pot - 76) * PAYK[p.pos] * .035 : 0))) / 2;
    }
    return clamp(50 + (S - 72.5 - this.year * .5) * 4, 1, 99);
  }
  nextMoney() { return LIMIT + this.income * 3 + clamp(this.cash * .5, -15, 15) - (this.owe || 0) - this.promised(); }
  promised() { return sum(this.ros.filter(p => p.yrs > 1).map(p => p.pay)); }
  // ---- finding people
  sel(k) {
    const L = this.line().filter(p => !p.none), by = (f, A = L) => A.slice().sort((a, b) => f(b) - f(a))[0], pos = { qb: 'QB', rb: 'RB', wr: 'WR', te: 'TE', ol: 'OL', dl: 'DL', lb: 'LB', cb: 'CB', s: 'S', k: 'K' }[k];
    if (pos) return by(p => p.r, L.filter(p => p.pos === pos)) || by(p => p.r, this.ros.filter(p => p.pos === pos)) || L[0];
    if (k === 'star') return by(p => p.r - (p.pos === 'QB' ? 40 : 0) - (p.pos === 'K' ? 40 : 0)); if (k === 'old') return by(p => p.age + p.r * .05 - (p.pos === 'K' || p.pos === 'QB' ? 20 : 0)); if (k === 'kid') return by(p => (p.pot - p.r) - (p.age > 25 ? 20 : 0), this.ros.filter(p => !p.hurt)) || L[0];
    if (k === 'weak') return by(p => (74 - p.r) * (PAYK[p.pos] + .4) - (p.pos === 'K' || p.pos === 'QB' ? 40 : 0)); if (k === 'pricey') return by(p => p.pay - F.fair(p.pos, p.r) + p.pay * .1 - (p.pos === 'QB' ? 20 : 0)); if (k === 'due') return by(p => p.r - (p.pos === 'K' ? 50 : 0), this.ros.filter(p => p.yrs === 1 && !p.asked)) || null; if (k === 'hurt') return by(p => p.r, this.ros.filter(p => p.hurt > 1 && !p.told)) || null; return L[0];
  }
  who(id) { return this.ros.find(p => p.id === id); }
  // ---- every choice is a list of these small changes
  apply(ops) { for (const o of ops) this.op(o); this.spirit = clamp(this.spirit, 1, 99); this.trust = clamp(this.trust, 0, 100); for (const k in this.staff) this.staff[k].mood = clamp(this.staff[k].mood, 0, 100); this.sec = clamp(this.sec, 0, 3); return this; }
  op([k, a, b, c, d, e, f]) {
    const p = typeof a === 'number' && ['r', 'pay', 'yrs', 'hurt', 'cut', 'go', 'pot', 'sign'].includes(k) ? this.who(a) : null;
    switch (k) {
      case 'cash': this.cash += a; break; case 'spirit': this.spirit += a; break; case 'trust': this.trust += a; break; case 'income': this.income += a; break;
      case 'r': if (p) { p.r = clamp(p.r + b, 40, 99); p.pot = Math.max(p.pot, p.r); } break; case 'pot': if (p) p.pot = clamp(p.pot + b, p.r, 99); break;
      case 'pay': if (p) { p.pay += b; this.cash -= b; } break; case 'yrs': if (p) p.yrs += b; break; case 'hurt': if (p) p.hurt = Math.max(p.hurt, b); break; case 'go': if (p) p.go = b ? 1 : 0; break;
      case 'sign': if (p) { this.cash -= Math.max(0, b - p.pay); p.pay = b; p.yrs = c + 1; p.asked = 1; } break; // a new deal: pay b a year, c more years
      case 'cut': if (p) { this.ros = this.ros.filter(x => x !== p); if (b) this.cash += p.pay * b; } break;
      case 'add': this.ros.push(Object.assign({}, a, { id: a.id || ++this.pid })); this.cash -= b == null ? a.pay : b; break;
      case 'boost': this.boost[a] += b > 0 ? b * clamp(1 - Math.max(0, this.boost[a]) / 7, .25, 1) : b; break; case 'tmp': this.tmp.push({ u: a, d: b, n: c, w: d || 0 }); break; case 'style': this.style = clamp((this.style || 0) + a, -.2, .15); break;
      case 'pick': this.picks[a] = Math.max(0, this.picks[a] + b); break; case 'secret': this.sec += a; break; case 'mood': this.staff[a].mood += b; break; case 'dial': this.dial[a] = clamp(this.dial[a] + b, 0, 3); break;
      case 'rv': for (const u of a === 'all' ? ['pass', 'run', 'passD', 'runD'] : [a]) this.rv[u] += b; break; case 'flag': this.flags[a] = b == null ? this.turn : b; break; case 'heat': this.heat = clamp((this.heat || 0) + a, 0, 100); break;
      case 'owe': this.owe = (this.owe || 0) + a; this.cash += a; break; case 'lose': this.ros = this.ros.filter(x => x.id !== a); break;
      case 'staff': this.staff[a] = Object.assign({}, this.staff[a], b, { mood: 65 }); break; case 'later': this.later.push({ t: this.turn + a, p: b, good: c, bad: d, hg: e, hb: f, src: this.src || '' }); break;
    }
  }
  clone() { const g = Object.create(Game.prototype); for (const k of Object.keys(this)) { const v = this[k]; g[k] = k === 'ros' ? v.map(p => Object.assign({}, p)) : k === 'teams' ? v.map(t => Object.assign({}, t)) : k === 'staff' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, Object.assign({}, b)])) : ['boost', 'picks', 'dial', 'flags', 'seen'].includes(k) ? Object.assign({}, v) : ['tmp', 'later'].includes(k) ? v.slice() : v; } return g; }
  // ---- time passes
  mark() { const v = this.view(); this.pace(v); return v; }
  pace(v) { this.wins = this.wins || []; if (!v.over) this.wins.push(+v.ew.toFixed(2)); if (this.wins.length > 90) this.wins.shift(); }
  say(kind, t) { this.news.push({ kind, t }); }
  tick() { // one turn: bets come due, coaches' work shows, money comes in
    this.turn++; this.cash += .5 + this.income + (this.dial.fans - 1) * .9 - (this.dial.scout - 1) * .6 - (this.dial.train - 1) * .7 - (this.dial.med - 1) * .5;
    const due = this.later.filter(x => x.t <= this.turn); this.later = this.later.filter(x => x.t > this.turn); for (const x of due) { const ok = this.rnd() < x.p; this.apply((ok ? x.good : x.bad) || []); const h = ok ? x.hg : x.hb; if (h) this.news.push({ kind: ok ? 'win' : 'bad', t: h, src: x.src }); }
    for (const p of this.ros) if (p.age < 26 && p.r < p.pot) p.r = Math.min(p.pot, p.r + .12 + this.dial.train * .1 + (p.go ? .35 : 0)); this.spirit += (58 - this.spirit) * .08 - 0; this.trust += (52 - this.trust) * .035; for (const k in this.staff) this.staff[k].mood += (55 - this.staff[k].mood) * .05;
  }
  hurtMan(p, weeks) { if (!p || p.none) return; p.hurt = Math.max(p.hurt, Math.max(2, Math.round(weeks * (1.25 - this.dial.med * .2)))); p.told = 0; this.say('bad', `${p.n} is hurt and out for ${p.hurt} weeks`); }
  // a week of football for everyone else
  others(wk) { const T = this.teams.map((t, i) => this.team(i)); for (const [h, a] of this.sched[wk]) { if (h === 0 || a === 0) continue; const w = this.rnd() < this.prob(this.margin(T[h], T[a], true)); this.teams[w ? h : a].w++; this.teams[w ? a : h].l++; } }
  after(won, p, o, safe) { // what a result does to people
    if (!this.play) { this.me[won ? 'w' : 'l']++; o.t[won ? 'l' : 'w']++; } this.trust = clamp(this.trust + (won ? .6 + (1 - p) * 5 : -1.6 - p * 5.5) * (o.i === 1 ? 1.5 : 1), 0, 100); this.spirit = clamp(this.spirit + (won ? 1.6 : -2.6), 1, 99);
    this.tmp = this.tmp.map(t => t.w ? Object.assign({}, t, { w: t.w - 1 }) : Object.assign({}, t, { n: t.n - 1 })).filter(t => t.n > 0); this.ros.forEach(q => { if (q.hurt) q.hurt--; });
    if (!safe && !(this.ease && this.year === 1 && this.turn < 4)) for (const q of this.line()) if (!q.none && q.pos !== 'K' && this.rnd() < .016 * (F.level ? F.level(this).inj : 1) * (1.4 - this.dial.med * .25) * (q.age > 30 ? 1.7 : 1)) { this.hurtMan(q, this.ri(2, 6)); break; }
  }
  // the first of the two weeks plays itself
  auto() { const o = this.opp(), m = this.margin(this.team(0), o.t, o.home), p = this.prob(m), x = this.rnd(), won = x < p; this.after(won, p, o); const s = F.score(this, won, m); this.lastAuto = { won, us: s[0], them: s[1], o: o.t, home: o.home, p, x }; return this.lastAuto; }
  standing() { return this.teams.map((t, i) => ({ t, i })).filter(x => x.t.conf === 0).sort((a, b) => b.t.w - a.t.w || (this.str(b.i) - this.str(a.i))); }
  str(i) { const t = this.team(i); return (t.pass + t.passD) * .3 + (t.run + t.runD) * .2; }
  rank(f) { const mine = f(this.team(0)); return 1 + this.teams.filter((t, i) => i && f(t) > mine).length; }
  place() { return 1 + this.standing().findIndex(x => x.i === 0); }
  // ---- the playoffs: four from each half, three wins for the title
  enterPlayoffs() {
    const A = this.standing().slice(0, 4).map(x => x.i), B = this.teams.map((t, i) => i).filter(i => this.teams[i].conf).sort((a, b) => this.teams[b].w - this.teams[a].w || this.str(b) - this.str(a)).slice(0, 4), s = A.indexOf(0); this.seeds = [A, B];
    if (s < 0) { this.done = 1; return false; } const first = A[3 - s]; this.play = { round: 0, home: s < 2, path: [first, A.filter(x => x && x !== first), B], left: [] }; return true;
  }
  playOpp() { const P = this.play, x = P.path[P.round]; if (Array.isArray(x)) { const T = x.slice().sort((a, b) => this.str(b) - this.str(a)); P.path = P.path.slice(); P.path[P.round] = T[this.rnd() < .62 ? 0 : Math.min(T.length - 1, 1 + Math.floor(this.rnd() * (T.length - 1)))]; } const i = P.path[P.round]; return { i, t: this.teams[i], home: P.round === 0 && P.home, round: P.round }; }
  // ---- winter
  endYear(title) {
    const w = this.me.w, met = w >= this.goal, d = title ? 25 : (met ? 9 : this.flags.parade != null && this.turn - this.flags.parade < 14 ? -40 : -20) + (this.play || this.madeIt ? 6 : 0); this.trust = clamp(this.trust + d, 0, 100); if (title) this.titles++;
    this.years.push({ y: this.year, city: this.job.city, w, l: 12 - w, goal: this.goal, met, title: !!title, po: !!this.madeIt, round: this.out }); this.play = null; this.done = 1;
  }
  winter() { // a year older: contracts end, young men grow, old men slow down, the other teams change too
    this.year++; this.done = 0; this.madeIt = 0; this.out = 0; const gone = this.ros.filter(p => p.yrs <= 1); this.ros.forEach(p => { p.age++; p.yrs--; p.r = Math.round(clamp(F.grow(p, .42 + this.dial.train * .04 + (this.boss === 'build' ? .14 : 0)) + this.bell3() * 3, 45, 97)); p.pot = Math.max(p.r, p.age > 26 ? p.r : p.pot); p.hurt = 0; p.go = 0; p.asked = 0; }); this.ros = this.ros.filter(p => p.yrs > 0);
    const keep = clamp(this.cash * .5, -15, 15) - (this.owe || 0); this.owe = 0; this.cash = LIMIT + keep + this.income * 3 - sum(this.ros.map(p => p.pay)); for (const k in this.boost) this.boost[k] *= .5; this.tmp = []; this.film = []; this.sec = Math.max(this.sec, 1); this.spirit += (60 - this.spirit) * .5;
    this.teams.forEach((t, i) => { if (i) for (const u of ['pass', 'run', 'passD', 'runD']) t[u] = clamp(t[u] + (72.2 + Math.min(9, this.year * 2 - 1) + this.tilt + 2.2 + (i === 1 ? 6 : 0) - t[u]) * .4 + this.bell3() * 6, 58, 92); }); this.picks[1]++; this.picks[2]++; this.newSeason(); return gone;
  }
}
F.grow = (p, k) => p.age <= 26 ? p.r + (p.pot - p.r) * k : p.age < 30 ? p.r : p.r - (p.age - 29) * (p.pos === 'QB' || p.pos === 'K' ? .5 : p.pos === 'RB' ? 2.2 : 1.6);
// a believable final score that agrees with who won
F.score = (g, won, m) => { const S = [6, 7, 9, 10, 13, 14, 16, 17, 20, 21, 23, 24, 26, 27, 28, 30, 31, 34, 35, 38, 41], lose = S[clamp(Math.round(5.5 + g.bell3() * 5), 0, 13)], up = Math.max(1, Math.round((won ? 1 : -1) * m * .5 + 6 + g.bell3() * 9)), win = S.find(x => x >= lose + up) || lose + 3; return won ? [win, lose] : [lose, win]; };
// ---- the odds of winning from any spot in the last quarter. d: your lead, t: minutes left, us: do you have the ball, y: yards to the other goal, q: how much better the team with the ball is
F.wp = (d, t, us, y, qu, qt, deep = 0) => {
  if (t <= .02 || deep > 6) return d > .01 ? 1 : d < -.01 ? 0 : clamp(.5 + (qu - qt) * .012, .2, .8); const q = us ? qu : qt, D = us ? d : -d, need = y / 45 + .15, hurry = clamp(t / need, 0, 1), late = t < 4;
  let td = clamp(.6 - y * .0048 + q * .013, .06, .8) * hurry, fg = clamp(.36 - Math.max(0, y - 30) * .0042, .08, .36) * Math.min(1, hurry * 1.25) * (1 - td * .5); if (late && D < -3) { td += fg * .35; fg = 0; } if (late && D > 0) { td *= .6; fg *= .75; }
  const use = Math.min(t, D < 0 && late ? Math.min(t * .85, .5 + y / 50) : D > 0 && late ? 1.75 : 2.9), n = t - use, s = us ? 1 : -1, nx = (dd, yy) => F.wp(dd, n, !us, yy, qu, qt, deep + 1); if (td + fg > 1) fg = 1 - td; const TD = dd => D === -8 ? .46 * nx(dd + 8 * s, 75) + .54 * nx(dd + 6 * s, 75) : nx(dd + 7 * s, 75);
  return td * TD(d) + fg * nx(d + 3 * s, 75) + (1 - td - fg) * nx(d, clamp(y > 55 ? 72 : 100 - y + 4, 25, 90));
};
F.fg = (y, k) => clamp(1.02 - Math.pow((y + 17) / 72, 3) + (k - 72) * .009, .05, .98);
// a new game that keeps the promise on the front of the job card
F.fresh = (id, lv = 1) => { let g, best, d0 = 9; const j = F.JOBS.find(x => x.id === id), see = j.see[lv] / 100; for (let i = 0; i < 60; i++) { g = new Game(id, 0, lv); const v = g.view(), d = Math.abs(v.title - see) * (lv ? 1 : .6) + Math.max(0, Math.abs(v.fut - +j.fut) - 5) * .01 + Math.max(0, Math.abs(v.ew - j.goal) - (lv === 1 ? .8 : 1.8)) * .02; if (d < d0) { d0 = d; best = g; } if (d < .008) break; } return best; };
F.Game = Game; F.load = o => { const g = Object.create(Game.prototype); return Object.assign(g, o); }; F.money = v => (v < 0 ? '-' : '') + '$' + (Math.abs(v) >= 9.95 && Math.abs(Math.abs(v) % 1 - .5) > .001 || Math.abs(v) % 1 < .05 ? Math.abs(v).toFixed(0) : Math.abs(v).toFixed(1)) + 'M';
F.short = p => p.n.split(' ').slice(-1)[0]; F.PAYK = PAYK;
if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
