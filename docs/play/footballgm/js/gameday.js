// Run the Team: game day. Before the big game your two coaches each bring a plan. In the last quarter they bring you one or two calls. The odds come from your real players against theirs.
(function (root) {
'use strict';
const F = root.FO, clamp = F.clamp, S = F.short, id = (g, k) => (g.sel(k) || {}).id;
const avg = (g, pos) => { const L = g.line().filter(p => p.pos === pos); return L.reduce((a, p) => a + p.r, 0) / L.length; };
// [id, who, name, one line, what it does in this game, what it costs after]
const PLANS = F.PLANS = [
  ['deep', 'bell', 'Throw it deep all day', '{qb} to {wr}, over and over', g => ({ mix: .2, pass: 3.5 + (avg(g, 'WR') - 74) * .12 }), g => [F.bet(1, .87, [], [['hurt', id(g, 'qb'), 3]], '', '{qb} takes one hit too many')], { risk: '{qb} gets hurt 1 time in 8' }],
  ['pound', 'bell', 'Run it straight at them', '{rb} until they fall over', g => ({ mix: -.25, run: 4.5 + (avg(g, 'OL') - 74) * .12 }), () => [['tmp', 'run', -3, 2, 1]], { risk: 'Tired legs for two weeks' }],
  ['quick', 'bell', 'Short throws, no waiting', 'The ball is gone before they arrive', g => ({ mix: .1, pass: 3.2 - (avg(g, 'OL') - 74) * .1 }), () => [['spirit', 1]], {}],
  ['feed', 'bell', 'Everything goes to {wr}', 'He gets the ball 15 times', g => ({ mix: .12, pass: 2.4 + (g.sel('wr').r - 74) * .22 }), g => [['r', id(g, 'wr'), .8], ['spirit', -4]], { risk: 'The others stop smiling' }],
  ['noh', 'bell', 'Go fast and never stop', 'No breaks between plays', () => ({ mix: .05, pass: 4, run: 3.5, passD: -2, runD: -2.5 }), () => [['tmp', 'all', -1.5, 1, 1]], { risk: 'Our defense gets tired too' }],
  ['blitz', 'rudd', 'Chase their quarterback', 'Everyone runs at him', g => ({ passD: 4.2 + (avg(g, 'DL') - 74) * .16, runD: -2.5 }), g => [F.bet(1, .88, [], [['hurt', id(g, 'lb'), 3]], '', '{lb} is hurt chasing the quarterback')], { risk: '{lb} gets hurt 1 time in 8' }],
  ['back', 'rudd', 'Nothing over our heads', 'Sit deep and make them walk', () => ({ passD: 5.5, runD: -4.5 }), () => [['spirit', -1]], {}],
  ['box', 'rudd', 'Take away the run', 'Dare them to throw', g => ({ runD: 6.5 + (g.sel('lb').r - 74) * .1, passD: -2 }), () => [], {}],
  ['shadow', 'rudd', '{cb} follows {star2} everywhere', 'Even to the water bucket', g => ({ passD: 3 + (g.sel('cb').r - 74) * .24 }), g => [['r', id(g, 'cb'), .5], ['tmp', 'passD', -1, 1, 1]], { when: (g, o) => o.t.star.pos === 'WR' }],
  ['hit', 'rudd', 'Hit {star2} on every play', 'It is legal. Mostly', () => ({ passD: 2.5, runD: 3.5 }), () => [['heat', 7], ['trust', -2]], { shady: 1, when: (g, o) => o.t.star.pos !== 'DL' }],
  ['trick', 'any', 'Use a secret play', 'The one we never showed anyone', () => ({ pts: 3.4 }), () => [['secret', -1]], { when: g => g.sec > 0 }],
  ['hide', 'any', 'Show them nothing', 'Plain football. Save the good ideas', () => ({ pts: -.9 }), () => [['secret', 1]], { when: g => g.sec < 3 && !g.play }],
  ['kids', 'any', 'Play the young men', 'They learn more here than all year', g => ({ pts: -1.8 }), g => g.ros.filter(p => p.age < 26 && p.pot - p.r > 2).sort((a, b) => b.pot - b.r - a.pot + a.r).slice(0, 4).flatMap(p => [['r', p.id, 1.8], ['pot', p.id, 1.4]]), { when: g => !g.play && g.ros.filter(p => p.age < 26 && p.pot - p.r > 2).length > 1 }],
  ['rest', 'any', 'Rest the sore ones', 'Four starters sit and heal', () => ({ pts: -3 }), () => [['tmp', 'all', 2.6, 2, 1], ['spirit', 2]], { plus: 'Fresh legs for the next two games', when: g => !g.play && g.wk > 2 }],
  ['speech', 'any', 'Let {QB} give the speech', 'He has been practicing in the shower', () => ({ pts: .9 }), g => [F.bet(1, .7, [['spirit', 6]], [['spirit', -4]], '{qb}’s speech brings the house down', '{qb} forgets his speech')], {}],
];
const film = (g, k) => g.film.filter(x => x === k).length;
F.plan = g => {
  const o = g.play ? g.playOpp() : g.opp(), P = PLANS.filter(x => { const w = x[6].when; return (!w || w(g, o)) && !(x[6].shady && F.step(g) < 9); }), base = g.prob(g.margin(g.team(0), o.t, o.home) + (g.play && g.play.round ? 1.6 : 0)), fill = t => F.fill(g, t.replace(/\{star2\}/g, o.t.star.n.split(' ').pop()));
  const mod = x => { const m = Object.assign({}, x[4](g)), n = film(g, x[0]); if (n) m.pts = (m.pts || 0) - 1.7 * n; return m; }, val = x => g.margin(g.team(0), o.t, o.home, mod(x));
  // each coach brings one of his two best ideas for this opponent, but never the same one twice running
  const best = w => { const L = P.filter(x => x[1] === w && !(g.lastPlans || []).includes(x[0])).sort((a, b) => val(b) - val(a)); return L[g.rnd() < .6 ? 0 : 1] || L[0]; }, any = P.filter(x => x[1] === 'any' && !(g.lastPlans || []).includes(x[0])), step = F.step(g), L = [best('bell'), best('rudd'), step === 4 && P.find(x => x[0] === 'trick') || g.pick(any.length ? any : P.filter(x => x[1] === 'any'))]; if (step < 3) L.pop(); g.lastPlans = L.map(x => x[0]);
  const T = o.t, me = g.units(), W = [['When you throw', me.pass, T.passD], ['When you run', me.run, T.runD], ['When they throw', me.passD, T.pass], ['When they run', me.runD, T.run]], big = W.slice().sort((a, b) => (b[1] - b[2]) - (a[1] - a[2])), rd = ['First round', 'One win from the final', 'The championship game'];
  const say = { 'When you throw': 'They cannot cover receivers', 'When you run': 'They cannot stop the run', 'When they throw': 'Their passing game is weak', 'When they run': 'They cannot run the ball' }, bad = { 'When you throw': 'nobody throws on them', 'When you run': 'nobody runs on them', 'When they throw': 'they throw better than anyone we have seen', 'When they run': 'they will run right over us' };
  const d0 = big[0][1] - big[0][2], d1 = big[1][1] - big[1][2], d3 = big[3][1] - big[3][2], body = `${d0 > 2 ? say[big[0][0]] + (d3 < -1 ? ', but ' + bad[big[3][0]] : d1 > 3 ? ', and ' + say[big[1][0]].replace('Th', 'th') : '. The rest is a fair fight') : d3 < -1 ? 'There is no soft spot, and ' + bad[big[3][0]] : 'They are just like us. It will come down to one or two plays'}. Watch ${T.star.n}, their ${F.POS[T.star.pos]}.`;
  return { id: 'game', kind: 'plan', who: 'bell', o, base, bars: W, title: `${o.i === 1 ? F.RV + ' and the Crowns' : `${T.city} ${T.n}`}`, tag: g.play ? rd[g.play.round] : `Week ${g.wk + 1}${o.home ? ', at home' : ', away'}`, body, opts: L.map(x => { const n = film(g, x[0]), m = mod(x), p = g.prob(g.margin(g.team(0), o.t, o.home, m) + (g.play && g.play.round ? 1.6 : 0)); return { label: fill(x[2]), sub: fill(x[3]), pid: x[0], coach: x[1], ops: x[5](g).map(y => y[0] === 'later' ? [...y.slice(0, 5), y[5] && fill(y[5]), y[6] && fill(y[6])] : y), mod: m, p, does: [x[6].risk && fill(x[6].risk), n ? `They have watched you do this ${n === 1 ? 'before' : n + ' times'}` : ''].filter(Boolean).join('. '), shady: x[6].shady, plus: x[6].plus }; }) };
};
})(typeof window !== 'undefined' ? window : globalThis);
