// King's Word: what sits around a reign. The goal on screen, the road you choose, the level, red dots, a free step back, the next challenge and your records.
(function () {
'use strict';
const K = window.K, A = K.App, snd = K.snd, btn = K.btn, get = A.get, put = A.put, REC = 'kingsword_records_v1', BACK = 'kingsword_back', SEEN = 'kingsword_pages';
const n = v => Math.round(v).toLocaleString('en-US'), rec = () => Object.assign({ names: {}, best: {}, wins: {} }, get(REC));
const seasons = v => `${v} season${v === 1 ? '' : 's'}`;

// ---- the goal, always on screen. It speaks only of things the player has met
K.goalBar = (g, q) => {
  if (!g || A.les) return ''; const kn = w => K.knows(g, w), left = K.WAR - g.t; let ic, t, b, e, ok = 0, was = null;
  if (!kn('war')) { ic = 'word'; t = 'Keep your crown, season'; b = q.t + 1; e = 'of 10'; }
  else if (!kn('foe')) { ic = 'men'; t = 'Fighters for the war'; b = n(K.fighters(q)); e = 'so far'; was = K.fighters(g) - K.fighters(q); }
  else {
    const r = K.roadNow(q), o = K.roadNow(g); ok = r.ok; was = o.v - r.v; b = n(r.v);
    if ((g.road || 'army') === 'army') { ic = 'men'; t = 'Outnumber Vorland'; e = `of ${n(K.foeForce(q))}`; } else if (g.road === 'lords') { ic = 'crown'; t = 'Lords at 60 approval'; e = 'of 6'; } else { ic = 'peace'; t = 'Peace with Vorland'; e = 'of 100'; }
  }
  return `<button class="gpan rg${ok ? ' met' : ''}" data-act="aim" aria-label="Your goal: ${t}. ${b} ${e}. Tap to see how"><span class="gr${ok ? ' ok2' : ''}">${ic === 'crown' ? K.faceSvg(60, 22) : K.ic(ic, 22)}<i>Goal</i><span>${t}</span><b class="${was ? (was < 0 ? 'gn' : 'rd') : ''}">${b}</b><em>${e}${ok ? ' ✓' : ''}</em></span></button>`;
};
const row = (id, on, act, g) => { const R = K.ROADS[id], r = K.roadNow(Object.assign({}, g, { road: id })); return `<button class="bk rdb${on ? ' on' : ''}" data-act="${act}" data-v="${id}" aria-pressed="${!!on}">${K.motif(R.art, 54)}<span><b>${R.n}</b><em>${R.d}</em><em><strong>You get:</strong> ${R.perk}</em><u>Now: ${id === 'army' ? `you ${n(r.v)}, she ${n(K.foeForce(g))}` : `${n(r.v)} of ${r.need}`}</u></span></button>`; };
const gift = id => `One of the three cards you are offered after each season will come from ${K.ROADS[id].houses.map(h => K.HNAME[h]).join(' or ')}.`;
// asked once: in the second season, or in a first reign when Vorland's army first shows
K.needRoad = g => !A.les && !g.road && !g.over && g.phase === 'court' && K.knows(g, 'foe') && g.t >= 1 && g.t < K.WAR - 1;
K.pickRoad = () => { const g = A.g; K.show('road', `<div class="say top"><h2>How will you keep the crown?</h2><p>Queen Ragna of Vorland attacks in ${seasons(K.WAR - g.t)}. Any of these three can save you. Pick the one you will aim for. You can change it in the menu until year 3.</p></div><div class="ofs">${Object.keys(K.ROADS).map(id => row(id, A.sel === id, 'rdp', g)).join('')}</div>${A.sel ? `<p class="say sm">${gift(A.sel)}</p>` : ''}`, btn(A.sel ? `Aim for ${K.ROADS[A.sel].n.toLowerCase()}`.replace('queen', 'Queen') : 'Tap a road', 'rdgo', 'gold seal', '', !A.sel)); };
K.PG.road = () => { const g = A.g, r = K.roadNow(g), id = g.road || 'army'; K.pop(`<h2>Your goal: ${K.ROADS[id].n.toLowerCase().replace('queen', 'Queen')}</h2>${Object.keys(K.ROADS).map(x => row(x, x === id, 'rdc', g)).join('')}<p>${gift(id)} ${g.t < K.ROADEND ? 'You can change your road until year 3 begins.' : 'It is year 3, so your road is set.'}</p>${id === 'army' ? '<p>With more fighters than her in all, you should win two of the three fields. You can win with a few less if you guess where she is weak.</p>' : id === 'lords' ? '<p>The war still comes. Six lands at 60 send 2,100 fighters. Your own soldiers come on top.</p>' : ''}`); };
K.aim = () => { const g = A.g; if (K.knows(g, 'foe')) return K.PG.road(); if (K.knows(g, 'war')) return K.PG.war(); K.pop(`<h2>Your goal</h2><p>Keep the crown for 10 seasons. This is season ${g.t + 1}.</p><p>You lose it if three of the six lands turn against you, or if you lose the war at the end.</p>`); };
Object.assign(K.ACT, {
  aim: () => K.aim(), rdp: v => { A.sel = v; snd('pick'); K.pickRoad(); }, rdgo: () => { if (!A.sel) return; A.g.road = A.sel; A.sel = null; snd('seal'); K.save(); K.route(); },
  rdc: v => { if (A.g.t >= K.ROADEND) return snd('bad'); A.g.road = v; snd('pick'); K.save(); K.PG.road(); K.hud(); if (A.scr === 'move' && !A.land) K.table(); }
});

// ---- red dots: one menu page at a time, only until each has been opened once
const PAGES = [['prom', 1, () => 1], ['deck', 2, g => K.knows(g, 'map')], ['war', 3, g => K.knows(g, 'war')], ['road', 4, g => g.road], ['fit', 5, g => K.knows(g, 'timber')], ['tap', 6, () => 1]];
const WHY = {
  prom: 'Look here before you promise more. It shows what you owe, to whom, and when.', deck: 'Look here to see which cards are still to come, and which weak ones to throw out.', war: 'Look here to see who would fight for you today, and which lords are holding back.',
  road: 'Look here to see how close you are, or to aim for something else.', fit: 'Look here when a number surprises you. It shows how one thing feeds the next.', tap: 'Look here to see how your choices led to today.', clue: 'Look here to work out which lord will change sides in the battle.'
};
K.dot = g => { if (!g || A.les) return null; if (g.clues.length && !g.flags.sawClue && K.knows(g, 'clues')) return 'clue'; const s = get(SEEN) || {}, late = g.first ? 2 : 0, p = PAGES.find(x => !s[x[0]]); return p && g.t >= p[1] + late && p[2](g) ? p[0] : null; };
K.sawPage = v => { const s = get(SEEN) || {}; if (WHY[v] && !s[v]) { s[v] = 1; put(SEEN, s); } const h = document.querySelector('#popIn h2'); if (WHY[v] && h) h.insertAdjacentHTML('afterend', `<p class="whyp">${WHY[v]}</p>`); K.fitPop(); };
const pg = K.ACT.pg; K.ACT.pg = v => { pg(v); K.sawPage(v); K.hud(); };

// ---- a free step back: the start of each year is kept until the next reign begins
K.keepYear = g => { if (A.les || g.over || g.t % 4) return; const l = (g.t ? get(BACK) || [] : []).filter(x => x.t < g.t); l.push({ t: g.t, g: K.clone(g) }); put(BACK, l); };
const backs = g => (get(BACK) || []).filter(x => x.t < g.t && x.g.ruler === g.ruler).sort((a, b) => b.t - a.t).slice(0, 2);
const year = t => `the start of year ${t / 4 + 1}`;
K.ACT.goback = v => { const l = get(BACK) || [], b = l.find(x => x.t === +v); if (!b) return; A.g = K.clone(b.g); A.rep = null; A.g.foePlan = K.shuffle(A.g, A.g.foePlan); put(BACK, l.filter(x => x.t <= b.t)); snd('good'); K.save(); K.route(); };

// ---- records and the next challenge, in the order robots found them harder (tests/deckbot.js)
const LADDER = [['heir', 'normal'], ['heir', 'hard'], ['soldier', 'normal'], ['trader', 'normal'], ['trader', 'hard'], ['soldier', 'hard']];
K.lvName = g => g.first ? 'First reign' : K.lv(g).n;
K.record = (g, won, crowns) => { const r = rec(); r.best[g.ruler] = Math.max(r.best[g.ruler] || 0, crowns); if (won) { const k = g.ruler + '-' + (g.first ? 'first' : g.level || 'normal'); r.wins[k] = Math.max(r.wins[k] || 0, crowns); } return r; };
K.nextUp = g => {
  const w = rec().wins, at = LADDER.findIndex(x => x[0] === g.ruler && x[1] === g.level && !g.first), c = (at < 0 ? [[g.ruler, 'normal'], ...LADDER] : LADDER.slice(at + 1)).find(x => !w[x.join('-')]); if (!c) return null;
  const [r, lv] = c, L = K.LEVELS[lv], O = K.lv(g), R = K.RULERS[r], B = K.RULERS[g.ruler], why = [];
  if (g.first) why.push('Everything is there from the first season, not one piece at a time.');
  if (L.grow > O.grow) why.push(`Queen Ragna adds ${L.grow} fighters every season, not ${O.grow}.`);
  if (L.fade < (g.first || (g.ease && !g.level) ? 50 : O.fade)) why.push(`Approval fades to ${L.fade} by itself, so lands may send only half their fighters.`);
  if (r !== g.ruler) { if (r === 'soldier') why.push(`${R.name} starts with ${R.men} soldiers to pay and feed, and only ${R.gold} gold.`); if (r === 'trader') why.push(`The lords like ${R.name} less from the start, and ${R.name} has only ${R.men} soldiers.`); if (r === 'heir' && !why.length) why.push('A new family, with new lords to win over.'); }
  return { r, lv, why, name: `${R.name} ${R.tag.replace('The', 'the')}, on ${L.n}` };
};
K.ACT.dare = () => { const c = K.nextUp(A.g); if (!c) return K.ACT.pick(); A.level = c.lv; put('kingsword_level', c.lv); K.ACT.rule(c.r); };
K.after = (g, won) => {
  if (!won) { const b = backs(g); return { html: `<div class="nextch"><h3>${b.length ? 'It doesn’t have to end here' : 'Another heir is waiting'}</h3><p>${b.length ? `Go back to ${year(b[0].t)} with everything you had that day, and choose differently. It is free. Queen Ragna will split her army a new way.` : 'Try a different road: a great army, loyal lords, or peace with the Queen.'}</p>${b[1] ? btn(`Or go back to ${year(b[1].t)}`, 'goback', 'line', b[1].t) : ''}</div>`, foot: b.length ? btn(`Go back to year ${b[0].t / 4 + 1}<small>free</small>`, 'goback', 'gold', b[0].t) + btn('New reign', 'crown', 'line') : btn('Rule again', 'crown', 'gold') + btn('Home', 'title', 'line') }; }
  const c = K.nextUp(g); return c ? { html: `<div class="nextch"><h3>Your next challenge</h3><p><b>${c.name}</b></p>${c.why.map(x => `<p class="why2">${x}</p>`).join('')}</div>`, foot: btn(`Take the challenge${K.owned() ? '' : '<small>in the full game</small>'}`, 'dare', 'gold') + btn('Home', 'title', 'line') } : { html: '<div class="nextch"><h3>You have won the hardest reigns</h3><p>Now go for all five crowns with every ruler.</p></div>', foot: btn('Rule again', 'crown', 'gold') + btn('Home', 'title', 'line') };
};
K.bestRow = r => { const c = rec().best[r]; return c == null ? '' : `<span class="best" aria-label="Your best: ${c} of 5 crowns">Your best: ${[0, 1, 2, 3, 4].map(i => `<i class="${i < c ? 'on' : ''}">${K.motif('crown', 19)}</i>`).join('')}</span>`; };
K.records = () => { const r = rec(), lv = { first: 'First reign', easy: 'Easy', normal: 'Normal', hard: 'Hard' }; K.pop(`<h2>Your records</h2><p>Each reign can earn five crowns. This is your best with each ruler, and the wars you came through.</p>${Object.keys(K.RULERS).map(k => `<div class="rcd"><b>${K.RULERS[k].name}, ${K.RULERS[k].tag}</b>${K.bestRow(k) || '<span class="best">Not played yet</span>'}<em>${Object.keys(lv).filter(l => r.wins[k + '-' + l]).map(l => `Won: ${lv[l]}`).join(', ') || 'No win yet'}</em></div>`).join('')}${btn('Names history gave you', 'names', 'red')}`); };
K.ACT.records = () => K.records();
// ---- the level buttons on the ruler screen
K.level = () => A.level || (A.level = get('kingsword_level') || (Object.keys(rec().names).length ? 'normal' : 'easy'));
K.levelRow = () => { const l = K.level(); return `<div class="seg lv" role="group" aria-label="Level">${K.LV.map(x => `<button data-act="lvl" data-v="${x}" class="${l === x ? 'on' : ''}" aria-pressed="${l === x}">${K.LEVELS[x].n}</button>`).join('')}</div><p class="lvd">${K.LEVELS[l].d}</p>`; };
K.ACT.lvl = v => { A.level = v; put('kingsword_level', v); snd('pick'); const m = document.getElementById('main'), y = m.scrollTop; K.ACT.pick(); m.scrollTop = y; };
})();
