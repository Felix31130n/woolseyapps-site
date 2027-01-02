// Run the Team: how a season moves. No drawing here, so the test players use exactly what a person plays.
(function (root) {
'use strict';
const F = root.FO, clamp = F.clamp;
const snap = g => Object.assign(g.view(), { pl: g.place(), w: g.me.w, l: g.me.l });
F.snap = snap;
// what comes next: a card to decide, or 'report', 'over', 'fired'
F.next = g => {
  if (g.trust <= 0 && !g.over) { g.ph = 'fired'; return null; } if (g.card) return g.card;
  if (g.ph === 'plan') g.card = F.plan(g); else if (g.ph === 'winter') { while (g.win.length && !g.card) { const k = g.win[0]; if (k === 'keep') { g.card = F.keep(g); if (g.card) F.mix(g, g.card); if (!g.card) { g.gone = g.winter(); g.win.shift(); F.holes(g); } } else if (g.cash < -1 && k !== 'camp' && (g.brk = (g.brk || 0) + 1) < 4) g.card = F.SYS.broke(g); else if (/^fa/.test(k)) g.card = F.mix(g, F.agents(g, +k.slice(2))); else if (k === 'draft') { if (g.picks[1] + g.picks[2] > 0) g.card = F.draft(g); else g.win.shift(); } else { g.filled = g.fill(); g.card = F.camp(g); } } }
  else if (g.ph === 'office') g.card = F.deal(g); return g.card;
};
// many empty spots after the old deals end mean more rounds of free agents
F.holes = g => { const n = g.line().filter(p => p.none).length; g.brk = 0; g.win = [...Array(Math.max(1, Math.min(3, Math.ceil(n / 3)))).keys()].map(i => 'fa' + i).concat('draft', 'fa8', 'camp'); };
const story = (g, R) => { if (g.play && g.ph === 'plan') g.playOpp(); R.v = snap(g); R.news = g.news.slice(); g.news = []; g.pace(R.v); g.v0 = null; return R; };
// a decision at the office: your choice, then one week of football that plays itself
F.office = (g, i) => {
  const c = g.card, o = c.opts[i], v0 = snap(g), R = { kind: 'office', c, o, i, v0, parts: [] }; g.src = o.label; const told = F.look(g, o.ops), r1 = v => Math.round(v * 10) / 10, sure = !o.ops.some(x => x[0] === 'later'); const L = F.minds(g, F.fx(g, o.ops), o); R.felt = L.map(([w, up]) => [g.staff[w].n, up]); g.apply(L.map(([w, up]) => ['mood', w, up ? 7 : -8])); g.apply(o.ops); let last = snap(g); const add = (n) => { const v = snap(g), d = v.ew - last.ew; R.parts.push([n, d]); last = v; }; R.parts.push(['your choice', sure && !told.a.over && !told.b.over ? (d => Math.abs(d) < .15 ? 0 : d)(r1(told.b.ew) - r1(told.a.ew)) : last.ew - v0.ew]); // the same number the tile showed. What the coaches feel about it counts as the rest of the week
  R.v1 = last; g.card = null;
  if (g.ph === 'winter') { const k = c.id === 'broke' ? '' : g.win.shift(); if (k === 'draft' && o.real) { const p = g.ros[g.ros.length - 1]; p.pot = o.real.pot; } if (k === 'keep') { g.gone = g.winter(); R.aged = 1; F.holes(g); } if (!g.win.length) { g.ph = 'office'; } R.winter = 1; return story(g, R); }
  g.tick(); add('news and practice'); R.game = g.auto(); add(R.game.won ? 'your win' : 'your loss'); g.others(g.wk); g.wk++; add('other teams’ games'); g.ph = 'plan'; return story(g, R);
};
F.gameplan = (g, i) => { const c = g.card, o = c.opts[i], st = F.kick(g, c.o, o.mod, o.pid); st.vb = snap(g); st.plan = { label: o.label, id: o.pid, p: o.p, coach: o.coach, ops: o.ops, does: o.does }; F.prior && F.prior(st, o.p); g.game = st; g.card = null; g.ph = 'call'; return st; };
F.ending = g => {
  const st = g.game, f = { won: st.a > st.b, a: st.a, b: st.b, o: st.o }, R = { kind: 'game', st, f, v0: st.vb, parts: [], play: !!g.play }, o = st.o; g.film = g.film.concat(st.plan.id).slice(-4); g.src = st.plan.label; let last = snap(g); const add = n => { const v = snap(g), d = v.ew - last.ew; R.parts.push([n, d]); last = v; };
  if (g.play) R.round = g.play.round; g.after(f.won, st.plan.p, o, false); g.apply(st.plan.ops); g.staff.bell && st.plan.coach !== 'any' && g.apply([['mood', st.plan.coach, f.won ? 8 : 1]]);
  if (g.play) { g.madeIt = 1; if (!f.won) { g.out = g.play.round; g.play = null; g.done = 1; g.endYear(false); g.ph = 'report'; } else { g.play.round++; if (g.play.round > 2) { g.out = 3; g.endYear(true); R.title = 1; g.ph = 'report'; } else g.ph = 'plan'; } add(f.won ? 'your win' : 'your loss'); }
  else { add(f.won ? 'your win' : 'your loss'); g.others(g.wk); g.wk++; add('other teams’ games'); if (g.wk >= 12) { g.lastPlace = g.place(); if (g.enterPlayoffs()) { g.ph = 'plan'; R.in = 1; g.madeIt = 1; } else { g.endYear(false); R.missed = 1; g.ph = 'report'; } } else g.ph = 'office'; g.tick(); }
  g.game = null; g.card = null; return story(g, R);
};
F.toWinter = g => { if (g.year >= F.YEARS) { g.ph = 'over'; g.over = 1; return; } g.ph = 'winter'; g.win = ['keep', 'fa0', 'draft', 'fa1', 'camp']; };
F.GOALS = [{ y: 2, t: 'Make the playoffs', by: 'by year 2', ok: g => g.years.some(x => x.po && x.y <= 2) }, { y: 4, t: 'Win the title', by: 'by year 4', ok: g => g.years.some(x => x.title && x.y <= 4) }, { y: 6, need: 3, t: 'Win 3 titles', by: 'by year 6', ok: g => g.titles >= 3 }];
F.stars = g => F.GOALS.map(s => s.ok(g) ? 1 : g.years.length >= s.y || s.need && g.titles + F.YEARS - g.years.length < s.need ? -1 : 0);
// ---- fired: two worse teams call
F.offers = g => { const k = g.n, T = g.teams.slice(2, 8).map((t, i) => ({ t, i: i + 2 })).sort((a, b) => a.t.w - b.t.w).slice(0, 2), A = [{ tag: 'Young and hungry', line: 'Nobody expects anything yet. That will change.', base: 70, age: 25, cash: 20, trust: 60, goal: 5 }, { tag: 'Old and stubborn', line: 'They nearly won last year and will not admit it is over.', base: 73, age: 30, cash: 5, trust: 52, goal: 7, bill: 1 }], own = [['Mr. Lindqvist', { sk: 0, h: 5, hc: 3, g: 1, suit: '#25405e', tie: '#ffd23f' }], ['Lady Crane', { sk: 2, h: 2, hc: 5, suit: '#3d3d3d' }]]; g.n = k; return T.map((x, i) => Object.assign({ id: 'job' + g.turn + i, city: x.t.city, n: x.t.n, c: x.t.c, c2: '#fff', owner: own[i][0], look: own[i][1], at: x.i }, A[i])); };
F.hired = (g, j) => { const old = g.job, t = g.teams[j.at]; g.newJob = j; g.fired = (g.fired || 0) + 1; g.teams[j.at] = Object.assign({}, t, { city: old.city, n: old.n, c: old.c, pass: 70, run: 70, passD: 70, runD: 70 }); Object.assign(g.teams[0], { city: j.city, n: j.n, c: j.c }); g.takeJob(j.id); g.boost = { pass: 0, run: 0, passD: 0, runD: 0 }; g.spirit = 60; g.owe = 0; g.income = 0; g.later = []; g.tmp = []; g.card = null; g.game = null; g.style = 0; g.heat = 0; for (const k in g.staff) g.staff[k].mood = 60;
  if (!g.years.some(y => y.y === g.year)) g.years.push({ y: g.year, city: old.city, w: g.me.w, l: g.me.l, goal: g.goal, fired: 1 }); if (g.year >= F.YEARS) { g.ph = 'over'; g.over = 1; return; } g.year++; g.done = 0; g.play = null; g.ph = 'winter'; g.win = ['fa0', 'draft', 'camp']; g.brk = 0; g.picks[1] = Math.max(1, g.picks[1]); g.newSeason(); };
F.save = g => JSON.stringify(g, (k, v) => k === 'v0' ? undefined : v); F.open = s => { const g = F.load(JSON.parse(s)); for (const x of [g.card, g.game]) if (x && x.o && x.o.i != null) x.o.t = g.teams[x.o.i]; return g; };
})(typeof window !== 'undefined' ? window : globalThis);
