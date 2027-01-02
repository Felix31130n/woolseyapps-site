// Run the Team: everything that lasts longer than a week. How hard it is, what kind of boss you are, boss levels, the year's report card, tryouts. No drawing here.
(function (root) {
'use strict';
const F = root.FO, clamp = F.clamp, S = F.short, G = F.Game.prototype;
// ---- how hard. str: how much stronger every other team is. lose: how fast an owner loses trust. inj: injuries. back: choices you can take back each year
F.LEVEL = [
  { n: 'Easy', t: 'Other teams are weaker. Owners are patient. Take back two choices a year.', str: -2.6, lose: .6, inj: .6, back: 2 },
  { n: 'Medium', t: 'A fair league. Owners expect results. Take back one choice a year.', str: 0, lose: 1, inj: 1, back: 1 },
  { n: 'Hard', t: 'Other teams are stronger. Owners fire fast. No taking anything back.', str: 1.8, lose: 1.25, inj: 1.3, back: 0 }];
F.lvOf = g => g.lv == null ? 1 : g.lv; F.level = g => F.LEVEL[F.lvOf(g)];
F.tbOf = g => g.tb && g.tb.y === g.year ? g.tb.n : 0;
F.backs = g => Math.max(0, F.level(g).back - F.tbOf(g));
// ---- what kind of boss. Each has one gift and one goal of its own. [id, name, gift, goal, how far you are, how far to go]
const young = g => g.line().filter(p => !p.none && p.age < 26 && p.r >= 79.5).length;
F.BOSS = [
  ['build', 'The builder', 'Young men get better much faster', 'Start 4 men under 26 rated 80 or more', g => young(g), 4],
  ['coach', 'The play caller', 'Every practice day counts one and a half times', 'Beat the Crowns 5 times', g => g.kb || 0, 5],
  ['deal', 'The dealmaker', 'Other teams and players ask for less', 'Make 12 trades with other teams', g => g.trades || 0, 12],
  ['lead', 'The players’ boss', 'A loss hurts spirit and trust half as much', 'Finish 2 years with the owner’s trust at 75 or more', g => g.calm || 0, 2]];
F.boss = g => F.BOSS.find(b => b[0] === g.boss) || null;
F.bossAt = g => { const b = F.boss(g); if (!b) return null; const n = g.bossWon ? b[5] : Math.min(b[5], b[4](g)); return { n, of: b[5], done: !!g.bossWon || n >= b[5] }; };
F.SYS.boss = g => F.build(g, 'boss', 'own', 'What kind of boss are you?', 'Each kind has one gift, and one goal of its own. You keep it for the rest of your career.', F.BOSS.map(b => [b[1], [['boss', b[0]]], { does: b[2], aim: `Your goal: ${b[3][0].toLowerCase() + b[3].slice(1)}` }]), { tag: 'Pick once' });
const op = G.op; G.op = function (o) { if (o[0] === 'boss') this.boss = o[1]; else op.call(this, o); };
F.bossDue = g => !g.boss && g.ph === 'office' && F.step(g) === 99 && g.year < 6 && !!g.flags.plan && (g.ease || g.year > 1 ? 1 : g.turn >= 2);
// each kind of boss meets one problem nobody else does
const id = (g, k) => (g.sel(k) || {}).id, is = b => ({ when: g => g.boss === b, once: 1 });
F.CARDS.push(
['school', 'nell', 'The young men want a night school', 'They want to watch film together after dinner. It costs sleep, and a frightening amount of pizza.', [
  ['Open it every night', g => [['pot', id(g, 'kid'), 8], ['r', id(g, 'kid'), 6], ['tmp', 'all', -1.5, 2]], { nell: 2 }], ['One night a week', g => [['pot', id(g, 'kid'), 3], ['spirit', 3]]], ['Let {OLD} teach it', g => [['r', id(g, 'old'), -3], ['pot', id(g, 'kid'), 6], ['spirit', 6]]]], is('build')],
['headset', 'bell', '{QB} wants to change your plays', 'He sees things down there that we do not. He also once called a play he named after his dog.', [
  ['Let him change anything', [['boost', 'pass', 3], ['boost', 'run', -1.6], ['mood', 'bell', -12]], { bell: -2 }], ['Only when they rush', g => [['r', id(g, 'qb'), 3], ['boost', 'pass', .6]]], ['I call every play', [['boost', 'run', 1.8], ['secret', 1], ['spirit', -5]]]], is('coach')],
['lunch', 'sol', 'Another boss wants to have lunch', 'His team is broke, and he talks when he eats. I told the kitchen to go slowly.', [
  ['Buy his best young man', g => { const p = g.man(g.sel('weak').pos, 73, 22, { pay: 3, yrs: 4 }); p.pot = 88; return [['add', p, 7]]; }], ['Buy his draft pick, cheap', [['cash', -4], ['pick', 1, 1]]], ['Order him dessert and listen', [['rv', 'all', -1.6], ['secret', 1]], { does: 'You learn how they practice. The Crowns get 2 worse at everything' }]], is('deal')],
['dinner', 'bell', 'The players cooked you dinner', 'All of them. In your kitchen. There was a small fire. They would like to know if you mean what you say about them.', [
  ['Promise nobody gets traded', [['spirit', 14], ['pick', 2, -1]], { does: 'You stop shopping your picks to prove it' }], ['Tell each man what he does well', [['spirit', 7], ['boost', 'passD', 1]]], ['Ask them to work even harder', [['boost', 'run', 1.6], ['boost', 'runD', 1.6], ['spirit', -7]]]], Object.assign(is('lead'), { when: g => g.boss === 'lead' && g.picks[2] > 0 })]);
// ---- boss levels. Wins, goals and titles fill the bar, and every level opens something
F.UP = [0, 45, 105, 180, 270, 375, 500, 650, 820, 1000];
F.GIFT = { 2: ['a new secret play', g => g.apply([['secret', 1]])], 3: ['$5M from the owner', g => g.apply([['cash', 5]])], 4: ['your scouts watch every next opponent for free', () => 0], 5: ['a third work day, every week', () => 0], 6: ['a second-round pick', g => g.apply([['pick', 2, 1]])], 7: ['one more look for your scout on draft night', () => 0], 8: ['the owner’s trust, up 20', g => g.apply([['trust', 20]])], 9: ['a first-round pick', g => g.apply([['pick', 1, 1]])], 10: ['a statue outside the stadium', g => g.apply([['spirit', 15]])] };
F.rank = g => { const x = g.xp || 0; let l = 1; while (l < 10 && x >= F.UP[l]) l++; return l; };
F.toNext = g => { const l = F.rank(g); return l > 9 ? null : { l: l + 1, need: F.UP[l] - (g.xp || 0), k: ((g.xp || 0) - F.UP[l - 1]) / (F.UP[l] - F.UP[l - 1]), gift: F.GIFT[l + 1][0] }; };
F.earn = (g, n) => { const a = F.rank(g); g.xp = (g.xp || 0) + n; for (let l = a + 1; l <= F.rank(g); l++) { F.GIFT[l][1](g); (g.lvUp = g.lvUp || []).push(l); } };
const after = G.after; G.after = function (won, p, o, safe) { const t = this.trust, s = this.spirit; after.call(this, won, p, o, safe); if (!won) { const k = F.level(this).lose * (this.boss === 'lead' ? .5 : 1); if (this.trust < t) this.trust = clamp(t + (this.trust - t) * k, 0, 100); if (this.boss === 'lead' && this.spirit < s) this.spirit = s + (this.spirit - s) * .5; } if (won && o.i === 1) this.kb = (this.kb || 0) + 1; F.earn(this, won ? o.i === 1 ? 18 : 10 : 2); };
const endYear = G.endYear; G.endYear = function (title) { const t = this.trust, met = this.me.w >= this.goal; endYear.call(this, title); if (this.trust < t) this.trust = clamp(t + (this.trust - t) * F.level(this).lose, 0, 100); if (this.trust >= 74.5) this.calm = (this.calm || 0) + 1; F.earn(this, (met ? 20 : 0) + (this.madeIt ? 15 : 0) + (title ? 60 : 0)); const y = this.years[this.years.length - 1]; y.card = F.reportCard(this, y); y.lv = F.lvOf(this); F.bossCheck(this); };
F.bossCheck = g => { const a = F.bossAt(g); if (a && a.done && !g.bossWon) { g.bossWon = g.year; F.earn(g, 60); return 1; } return 0; };
const hurt = G.hurtMan; G.hurtMan = function (p, w) { const k = F.level(this).inj; return hurt.call(this, p, w * (k < 1 ? .8 : k > 1 ? 1.15 : 1)); };
// the builder's young men
const tick = G.tick; G.tick = function () { tick.call(this); if (this.boss === 'build') for (const p of this.ros) if (p.age < 26 && p.r < p.pot) p.r = Math.min(p.pot, p.r + .28); F.bossCheck(this); };
// practice counts for more, trades and contracts cost less
const train = F.train; F.train = (g, k) => { if (g.boss !== 'coach') return train(g, k); g.apply([['book', k, 1.5]]); F.spend(g); };
const weigh = F.weigh; F.weigh = (g, T, d) => { const w = weigh(g, T, d); if (g.boss === 'deal') { w.ask *= .88; w.x = w.ask ? w.off / w.ask : w.off ? 9 : 0; } return w; };
const wants = F.wants; F.wants = (g, p) => { const w = wants(g, p); if (g.boss === 'deal') w.ask = Math.max(1, Math.round(w.ask * .9)); return w; };
const offer = F.offer; F.offer = (g, T, d) => { const r = offer(g, T, d); if (r.yes) { g.trades = (g.trades || 0) + 1; F.bossCheck(g); } return r; };
const days = F.daysMax; F.daysMax = g => { const n = days(g); return n === 2 && F.rank(g) >= 5 ? 3 : n; };
const seen = F.scouted; F.scouted = (g, i) => seen(g, i) || F.rank(g) >= 4 && !!g.sched && g.wk < 12 && (() => { const n = F.nextUp(g); return !!n && n.i === i || !g.play && g.opp().i === i; })();
// ---- the report card at the end of a year: five grades, each with the number it came from
const LET = v => v >= .9 ? 'A' : v >= .72 ? 'B' : v >= .5 ? 'C' : v >= .3 ? 'D' : 'F';
F.count = (g, k, ok, n = 1) => { const c = g.sm && g.sm.y === g.year ? g.sm : (g.sm = { y: g.year }); c[k] = c[k] || [0, 0]; c[k][0] += ok; c[k][1] += n; };
F.reportCard = (g, y) => { const c = g.sm && g.sm.y === g.year ? g.sm : {}, f = g.future(), out = [['Winning', LET(y.title ? 1 : clamp(.62 + (y.w - y.goal) * .13 + (y.po ? .12 : 0), 0, 1)), `${y.w} wins. The goal was ${y.goal}`]];
  if (c.office && c.office[1] > 1) out.push(['Office decisions', LET(c.office[0] / c.office[1]), `${c.office[0]} of ${c.office[1]} were smart`]); if (c.calls && c.calls[1] > 3) out.push(['Game day calls', LET(c.calls[0] / c.calls[1]), `${c.calls[0]} of ${c.calls[1]} were smart`]);
  out.push(['The future', LET(clamp((f - 22) / 50, 0, 1)), `${Math.round(f)} of 100. Average is 50`], ['Happy people', LET(clamp((g.spirit + g.trust - 50) / 100, 0, 1)), `Spirit ${Math.round(g.spirit)}, owner’s trust ${Math.round(g.trust)}`]); return out; };
// ---- tryout day: before the draft you watch runners yourself. The better your eye, the more looks your scout gets
F.tryout = (g, k) => { let s = g.seed + g.year * 577 + k * 91 + (g.n % 97); const r = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }, n = 3 + Math.min(k, 2), gap = [.2, .15, .11][Math.min(k, 2)], L = [...Array(n)].map((_, i) => ({ v: 1 - r() * .06, at: r() * .5, x: 0 })), b = Math.floor(r() * n); L.forEach((q, i) => { q.v = i === b ? 1 + gap / 2 : 1 - gap / 2 - r() * .08; }); return { L, best: b }; };
F.tryDone = (g, hits) => { g.tryY = g.year; const c = g.card; if (c && c.id === 'draft') c.study += hits; F.earn(g, hits * 3); };
F.tryDue = g => g.ph === 'winter' && !!g.card && g.card.id === 'draft' && g.tryY !== g.year && !!g.card.study;
const draft = F.draft; F.draft = g => { const c = draft(g); if (c.study && F.rank(g) >= 7) c.study++; return c; };
// ---- what to try after a career: a harder league first, then a team you have not won with
F.dare = (g, best) => { const n = F.stars(g).filter(x => x > 0).length, l = F.lvOf(g), J = F.JOBS, me = J.findIndex(j => j.id === (g.first || g.id)), at = me < 0 ? 0 : me; if (n < 1) return { id: J[at].id, lv: Math.max(0, l - 1), t: l > 0 ? `Try ${J[at].city} again on ${F.LEVEL[l - 1].n}` : `One more try with ${J[at].city}`, why: 'Win one star first. You know the job now.' }; const nx = J.find((j, i) => i !== at && !((best || {})[j.id + l] || {}).s); if (n >= 2 && l < 2) return { id: J[at].id, lv: l + 1, t: `${J[at].city} on ${F.LEVEL[l + 1].n}`, why: F.LEVEL[l + 1].t }; if (nx) return { id: nx.id, lv: l, t: `The ${nx.city} ${nx.n}`, why: nx.line }; return { id: J[at].id, lv: Math.min(2, l + 1), t: `Three stars with ${J[at].city} on ${F.LEVEL[Math.min(2, l + 1)].n}`, why: 'Very few people will ever do it.' }; };
})(typeof window !== 'undefined' ? window : globalThis);
