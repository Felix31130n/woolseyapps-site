// King's Word: the rules. No screen code here, so the tests can play thousands of reigns in Node.
(function (root) {
'use strict';
const K = root.K = root.K || {};
K.SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
K.GROW = 130; // how many soldiers Vorland adds each season against a council deck
// easy, normal and hard. The first reign ever and any save from before the levels count as normal
K.LEVELS = {
  easy: { n: 'Easy', grow: 80, hire: .1, talk: 30, fade: 50, start: 0, d: 'Queen Ragna adds 80 fighters a season. Approval never fades below 50.' },
  normal: { n: 'Normal', grow: 145, hire: .3, talk: 24, fade: 47, start: 0, d: 'Queen Ragna adds 145 fighters a season. Approval can fade to 47, so half a land’s fighters may stay home.' },
  hard: { n: 'Hard', grow: 220, hire: .5, talk: 22, fade: 44, start: 200, d: 'Queen Ragna starts bigger and adds 220 fighters a season. Approval can fade to 44.' }
};
K.LV = ['easy', 'normal', 'hard'];
const FIRSTLV = Object.assign({}, K.LEVELS.normal, { grow: 110, talk: 30 }); // the very first reign is a little kinder
K.lv = g => g.first ? FIRSTLV : K.LEVELS[g.level] || K.LEVELS.normal;
// what one good talk with the Queen is worth, and how many fighters a lord would send today
K.talkGain = g => (g.hand && !g.lesson ? K.lv(g).talk : 30) + (g.road === 'peace' ? 10 : 0);
K.brings = (g, k) => { const b = K.banners(g).find(x => x.id === k), h = K.LORDS[k].host; return !b ? `Brings nobody to war today, ${h} at 50 approval.` : b.half ? `Brings ${b.men} fighters to war today, ${h} at 50 approval.` : `Brings ${b.men} fighters to war.`; };
K.setLevel = (g, id) => { g.level = id; g.foe += K.LEVELS[id].start; };
// the three roads to keeping the crown. The aim is counted here, once, for the top bar, the menu and the end screen
K.fighters = g => K.sum(K.banners(g).map(x => [0, x.men]));
K.ROADS = {
  army: { n: 'A great army', art: 'sword', d: 'Have more fighters than Queen Ragna when she attacks.', perk: '40 soldiers join you every season.', need: g => K.foeForce(g) + 1, v: g => K.fighters(g), houses: ['stag', 'pine'] },
  lords: { n: 'Loyal lords', art: 'crown', d: 'Get all six lords to 60 approval or more before the war.', perk: 'A lord at 60 or more sends half again as many fighters.', need: () => 6, v: g => K.IDS.filter(k => !g.rev[k] && g.loy[k] >= 60).length, houses: ['cross', 'rye'] },
  peace: { n: 'Peace with the Queen', art: 'wolf', d: 'Bring peace to 100 before the war, and nobody has to fight. Tap Vorland on the map to talk.', perk: 'Every talk that works brings 10 more peace.', need: () => 100, v: g => g.peace, houses: ['salt', 'cross'] }
};
K.ROADEND = 8; // the season from which the road can no longer be changed
K.roadNow = g => { const R = K.ROADS[g.road || 'army'], v = R.v(g), need = R.need(g); return { R, v, need, ok: v >= need, left: need - v }; };
K.WAR = 10; // the season the Queen of Vorland marches
K.when = t => K.SEASONS[t % 4] + ', year ' + (Math.floor(t / 4) + 1);
const clamp = K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The six people who can hold you up or pull you down. bits: left-handed, at the feast, green seal, in debt.
K.LORDS = {
  agnes: { name: 'Agnes Pell', land: 'Kingsholm', role: 'speaks for the city', host: 200, best: 'ford', gold: 8, likes: 'Cheap bread and fair judges', hates: 'Hunger and high taxes' },
  alaric: { name: 'Duke Alaric', land: 'Stagmoor', role: 'your uncle', host: 420, best: 'hill', gold: 4, likes: 'Soldiers, forges, respect', hates: 'Peace with Vorland', bits: [1, 1, 0, 0] },
  maren: { name: 'Lady Maren', land: 'Goldenrye', role: 'feeds the kingdom', host: 160, best: 'ford', gold: 3, likes: 'Full barns, quiet fields', hates: 'Farmers taken for war', bits: [0, 1, 0, 1] },
  dario: { name: 'Count Dario', land: 'Saltmouth', role: 'owns the harbor', host: 180, best: 'ford', gold: 9, likes: 'Trade, ships, a good deal', hates: 'Anything that stops ships', bits: [1, 0, 0, 1] },
  sunniva: { name: 'Lady Sunniva', land: 'Blackpine', role: 'guards the border', host: 320, best: 'wood', gold: 3, likes: 'People who do what they say', hates: 'Broken promises, twice as much', bits: [1, 0, 1, 0] },
  crispin: { name: 'Abbot Crispin', land: 'Highcross', role: 'leads the church', host: 120, best: 'hill', gold: 7, likes: 'Mercy, books, gifts to the poor', hates: 'Greed and cruelty', bits: [0, 1, 1, 0] }
};
K.IDS = Object.keys(K.LORDS);
K.SUSPECTS = K.IDS.filter(k => K.LORDS[k].bits);
K.CLUES = [
  ['Which hand?', ['The poisoner is right-handed', 'The poisoner is left-handed'], ['right-handed', 'left-handed']],
  ['Where that night?', ['The poisoner stayed away and paid a servant', 'The poisoner sat at the feast'], ['not at the feast', 'at the feast']],
  ['What wax?', ['The secret letter was sealed in red wax', 'The secret letter was sealed in green wax'], ['red wax', 'green wax']],
  ['Why do it?', ['The poisoner owes nobody a coin', 'The poisoner is deep in debt'], ['no debts', 'in debt']]
];
K.RULERS = {
  heir: { name: 'Rowan', tag: 'The Heir', line: 'Raised in the castle. The lords know you.', plus: 'The lords start out fonder of you', gold: 60, grain: 60, men: 300, word: 62, all: 5 },
  soldier: { name: 'Ash', tag: 'The Soldier', line: 'Raised in the camp. The army loves you.', plus: 'Big army. Soldier cards cost half', gold: 46, grain: 60, men: 480, word: 56, all: 4, by: { alaric: 5, crispin: -4 } },
  trader: { name: 'Wren', tag: 'The Merchant', line: 'Raised in the market. You can count.', plus: 'Rich. Sees more of what Queen Ragna wants', gold: 118, grain: 66, men: 180, word: 58, all: -5, by: { dario: 10 } }
};
K.BUILDS = {
  agnes: { name: 'City walls', cost: 34, does: '250 more defenders on the day of battle' },
  alaric: { name: 'Great forge', cost: 34, does: 'Your own army fights as if a third bigger' },
  maren: { name: 'Windmill', cost: 28, does: '+10 grain every season' },
  dario: { name: 'New docks', cost: 32, does: '+9 gold every season' },
  sunniva: { name: 'Watchtower', cost: 24, does: 'Shows every enemy column before the battle' },
  crispin: { name: 'School', cost: 26, does: 'Your word grows by 2 every season' }
};
// ---- chance, kept inside the save so a reload can't change luck
const rnd = K.rnd = g => { g.r = (g.r + 0x6D2B79F5) | 0; let t = Math.imul(g.r ^ (g.r >>> 15), 1 | g.r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = K.pick = (g, a) => a[Math.floor(rnd(g) * a.length)];
const shuffle = K.shuffle = (g, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(g) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// a choice in quotes. One that is already somebody's words has its own quote marks
K.q = t => /^“[^“”]*”$/.test(t) ? t : `“${t}”`;
const clone = K.clone = o => JSON.parse(JSON.stringify(o));

// ---- the first reign ever played brings things in one at a time: the season from which each one is there
const FROM = K.FROM = { word: 1, map: 1, grain: 2, ride: 2, tax: 2, men: 3, war: 3, lords: 3, timber: 4, iron: 4, foe: 6, clues: 5 };
K.knows = (g, what) => !g.first || g.t >= FROM[what];

K.start = (ruler, title, seed, last, first) => {
  const R = K.RULERS[ruler], g = { v: 1, r: seed == null ? (Math.random() * 2 ** 31) | 0 : seed, ruler, title: title || 'King', t: 0, phase: 'court', gold: R.gold, grain: R.grain, men: R.men, word: R.word,
    loy: { agnes: 52, alaric: 46, maren: 54, dario: 48, sunniva: 45, crispin: 53 }, rev: {}, built: {}, proj: [], prom: [], later: [], flags: {}, clues: [], red: null, peace: 0, foe: 1420,
    seen: [], mem: {}, chron: [], news: [], visits: {}, tally: { kept: 0, broke: 0, tax: 0, just: 0, raid: 0, talk: 0, build: 0, mercy: 0 }, pid: 1 };
  for (const k of K.IDS) g.loy[k] += R.all + ((R.by || {})[k] || 0) + Math.round(rnd(g) * 6 - 3);
  g.traitor = pick(g, K.SUSPECTS);
  g.clueAt = shuffle(g, K.IDS).slice(0, 2);
  g.claim2 = pick(g, ['dario', 'sunniva', 'crispin']);
  g.foePlan = shuffle(g, [.46, .32, .22]);
  g.cases = [0, 1].map(h => pick(g, K.CASES.filter(c => c.hard === h && !(last || []).includes(c.id))).id);
  { const w = shuffle(g, [30, 26, 16, 14, 7, 5]); g.worth = {}; K.TERMS.forEach((t, i) => g.worth[t.id] = w[i]); }
  if (!first && last && last.length) { const b = shuffle(g, K.SUSPECTS.map(k => K.LORDS[k].bits)); g.bits = {}; K.SUSPECTS.forEach((k, i) => g.bits[k] = b[i]); }
  g.hinted = []; g.raids = 0; if (first) g.first = 1; else if (last && last.length) g.vary = pick(g, [{ 1: 'red2', 2: 'poison' }, { 2: 'red2', 3: 'poison' }, { 1: 'poison', 3: 'red2' }, { 1: 'red2', 3: 'poison' }]); if (K.deckStart) K.deckStart(g);
  return g;
};
// ---- effects. Every number a choice shows is worked out by running these on a copy of the game.
const remember = K.remember = (g, who, text) => { (g.mem[who] = g.mem[who] || []).unshift([g.t, text]); };
K.believe = g => g.word >= 60 ? 1 : g.word >= 35 ? .6 : 0;
const loy = (g, k, n) => { g.loy[k] = clamp(Math.round(g.loy[k] + n), 0, 100); };
K.promName = p => p.kind === 'pay' ? `${p.n} ${p.res === 'men' ? 'soldiers' : p.res}` : p.kind === 'red' ? 'Redwater Castle' : p.kind === 'build' ? K.BUILDS[p.to].name.toLowerCase() : 'no extra taxes';
const op = {
  gold: (g, n) => { g.gold = Math.max(0, g.gold + n); }, grain: (g, n) => { g.grain = Math.max(0, g.grain + n); }, men: (g, n) => { g.men = Math.max(0, g.men + n); },
  timber: (g, n) => { g.timber = Math.max(0, g.timber + n); }, iron: (g, n) => { g.iron = Math.max(0, g.iron + n); },
  word: (g, n) => { g.word = clamp(g.word + n, 0, 100); }, loy: (g, k, n) => loy(g, k, n), all: (g, n) => K.IDS.forEach(k => loy(g, k, n)), lords: (g, n) => K.SUSPECTS.forEach(k => loy(g, k, n)),
  peace: (g, n) => { g.peace = clamp(g.peace + n, 0, 100); if (g.peace >= 100 && g.plot && !g.plot.off) g.plot = null; }, foe: (g, n) => { g.foe = Math.max(300, g.foe + n / (1 - g.peace * .004)); }, flag: (g, k) => { g.flags[k] = g.t + 1; }, tally: (g, k) => { g.tally[k]++; },
  later: (g, q, p, a, at, b, bt) => { g.later.push({ at: g.t + q, p, a, at2: at, b: b || [], bt: bt || '' }); },
  clue: g => K.addClue(g), red: (g, k) => K.giveRed(g, k),
  promise: (g, s) => { const p = Object.assign({ id: g.pid++, made: g.t, kind: 'pay' }, s, { due: Math.min(g.t + s.in, K.WAR - 1) }); delete p.in; g.prom.push(p); loy(g, p.to, s.loy * K.believe(g)); if (s.peace) op.peace(g, s.peace); remember(g, p.to, 'You promised ' + K.promName(p) + '.'); }
};
K.apply = (g, ops) => { for (const o of ops) op[o[0]](g, ...o.slice(1)); return g; };
K.addClue = g => { const left = [0, 1, 2, 3].filter(i => !g.clues.includes(i)); if (left.length) g.clues.push(pick(g, left)); };
// who is left-handed, who was at the feast: dealt again in every reign after the first, so the answer can't be learned by heart
K.bits = (g, k) => (g.bits || {})[k] || K.LORDS[k].bits;
K.fits = (g, k) => g.clues.every(i => K.bits(g, k)[i] === K.bits(g, g.traitor)[i]);
K.giveRed = (g, k) => {
  g.red = k; if (k === 'crown') { for (const p of g.prom.filter(p => p.kind === 'red')) K.breakP(g, p); return; }
  if (k === 'ragna') { op.peace(g, 26); loy(g, 'alaric', -12); for (const w of K.SUSPECTS) if (w !== 'alaric') loy(g, w, -2); for (const p of g.prom.filter(p => p.kind === 'red')) K.breakP(g, p); return; }
  const owedA = g.prom.some(p => p.kind === 'red' && p.to === 'alaric'); loy(g, k, 26); remember(g, k, 'You gave me Redwater Castle.');
  for (const p of g.prom.filter(p => p.kind === 'red')) if (p.to === k) K.keep(g, p); else K.breakP(g, p);
  if (k !== 'alaric' && !owedA) { loy(g, 'alaric', -8); remember(g, 'alaric', 'You gave Redwater to someone else.'); }
  if (k !== g.claim2) { loy(g, g.claim2, -8); remember(g, g.claim2, 'You gave Redwater to someone else.'); }
};
K.keep = (g, p) => { if (p.kind === 'pay') op[p.res](g, -p.n); op.word(g, p.card ? 2 : 5); loy(g, p.to, p.card ? 2 : 5); g.tally.kept++; if (K.onKeep) K.onKeep(g, p); g.prom = g.prom.filter(x => x.id !== p.id); remember(g, p.to, 'You kept your promise: ' + K.promName(p) + '.'); };
K.breakP = (g, p) => { op.word(g, -20); loy(g, p.to, p.to === 'sunniva' ? -32 : -20); K.IDS.forEach(k => { if (k !== p.to) loy(g, k, -2); }); g.tally.broke++; g.prom = g.prom.filter(x => x.id !== p.id); remember(g, p.to, 'You broke your promise: ' + K.promName(p) + '.'); };
K.delay = (g, p) => { op.word(g, -6); loy(g, p.to, -5); p = g.prom.find(x => x.id === p.id); p.n = Math.ceil(p.n * 1.25); p.due = g.t + 2; p.late = 1; remember(g, p.to, 'You asked me to wait for my ' + (p.res === 'men' ? 'soldiers' : p.res) + '.'); };
K.short = k => k === 'agnes' ? 'Agnes' : K.LORDS[k].name.split(' ').pop();
K.canDelay = (g, p) => p.kind === 'pay' && !p.late && g.t + 2 < K.WAR;

// what changed between two copies of the game, as a list of small labels
K.diff = (a, b) => {
  const o = []; for (const k of ['gold', 'grain', 'timber', 'iron', 'men', 'word']) if (b[k] !== a[k]) o.push({ k, d: b[k] - a[k] });
  for (const k of K.IDS) if (b.loy[k] !== a.loy[k]) o.push({ k: 'loy', who: k, d: b.loy[k] - a.loy[k], a: a.loy[k], b: b.loy[k] });
  for (const k of K.IDS) if (b.rev[k] && !a.rev[k]) o.push({ k: 'rev', who: k, d: -1 });
  if (b.peace !== a.peace) o.push({ k: 'peace', d: b.peace - a.peace }); { const d = K.foeForce(b) - K.foeForce(a); if (d) o.push({ k: 'foe', d }); }
  if (b.clues.length > a.clues.length) o.push({ k: 'clue', d: 1 });
  for (const p of b.prom) if (!a.prom.some(x => x.id === p.id)) o.push({ k: 'prom', p }); else { const q = a.prom.find(x => x.id === p.id); if (q.due !== p.due) o.push({ k: 'prom', p }); }
  for (const l of b.later.slice(a.later.length)) o.push({ k: 'risk', l });
  return o;
};
const need = (g, ops) => { const n = { gold: 0, grain: 0, men: 0, timber: 0, iron: 0 }; for (const o of ops) if (o[0] in n && o[1] < 0) n[o[0]] -= o[1]; for (const k in n) if (n[k] > g[k]) return `You need ${n[k]} ${k === 'men' ? 'soldiers' : k}`; return ''; };
K.locked = (g, ops) => { const n = need(g, ops); if (n) return n; if (g.t >= K.WAR - 1 && ops.some(o => o[0] === 'promise' && /^(pay|build)$/.test(o[1].kind || 'pay'))) return 'No season left to keep it in'; if (ops.some(o => o[0] === 'promise') && K.believe(g) === 0) return 'Nobody believes your promises now'; return ''; };
// the chance shown on a choice, and the same chance named again when the result arrives
K.odds = (g, l) => { const c = K.score(K.diff(g, K.apply(clone(g), l.a))), e = K.score(K.diff(g, K.apply(clone(g), l.b))); if (l.p === 1) return { pct: 100, up: 1 }; if (c > 0) return { pct: Math.round(l.p * 100), up: 1 }; return Math.min(c, e) < 0 ? { pct: Math.round((c < 0 ? l.p : 1 - l.p) * 100), up: 0, on: c < 0 } : {}; };
const oddsText = (l, hit) => !l.src || !l.pct || l.pct === 100 ? '' : l.up ? (hit ? ` You had ${/^(8|11$|18$)/.test(l.pct) ? 'an' : 'a'} ${l.pct}% chance of this.` : ` It had a ${l.pct}% chance to pay off, and this time it did not.`) : (hit === !!l.on ? ` You took a ${l.pct}% risk with ${K.q(l.src)}, and it went wrong.` : ` You took a ${l.pct}% risk with ${K.q(l.src)}, and it went well.`);
K.preview = (g, ops) => K.diff(g, K.apply(clone(g), ops));

// ---- the matter before the court this season
const ALIAS = { alaric: /Alaric|uncle/, maren: /Maren/, dario: /Dario/, sunniva: /Sunniva/, crispin: /Crispin|abbot/i };
const byId = id => K.CARDS.find(c => c.id === id);
K.card = g => byId(g.card);
K.val = (v, g) => typeof v === 'function' ? v(g) : v;
K.deal = g => {
  let fixed = (g.first ? { 0: 'red1', 1: 'red2', 2: 'bread', 3: 'draft', 4: 'judge', 5: 'poison', 6: 'letter', 7: 'judge', 8: 'envoy', 9: 'accuse' } : { 0: 'red1', 1: 'red2', 2: 'poison', 4: 'judge', 5: 'letter', 7: 'judge', 8: 'envoy', 9: 'accuse' })[g.t]; if (g.vary && g.t > 0 && g.t < 4) fixed = g.vary[g.t]; if (fixed === 'accuse' && g.flags.caught) fixed = null;
  // from the middle of the reign on, your earlier choices come back to your door
  const back = g.t >= 6 && K.echo && (!fixed || (fixed === 'judge' && (g.first || rnd(g) < .6))) ? K.echo(g) : null;
  let c = back || (fixed && byId(fixed));
  // nobody asks you to promise a thing that is already built, or on its way
  const hollow = c => K.val(c.ch, g).some(x => x.ops.some(o => o[0] === 'promise' && o[1].kind === 'build' && (g.built[o[1].to] || g.proj.some(p => p.k === o[1].to))));
  if (!c) { const ok = K.CARDS.filter(c => c.pool && !g.seen.includes(c.id) && !hollow(c) && !(g.t >= K.WAR - 2 && K.val(c.ch, g).some(x => x.ops.some(o => o[0] === 'later' && o[2] === 1 && g.t + o[1] >= K.WAR))) && !(g.flags.caught && JSON.stringify(K.val(c.ch, g) || []).includes('["clue"]')) && (!c.when || c.when(g)) && !g.rev[c.who] && g.flags.caught !== c.who && !(g.flags.caught && ALIAS[g.flags.caught].test(K.val(c.text, g) + JSON.stringify(K.val(c.ch, g).map(x => x.t + x.say))))); let tot = ok.reduce((s, c) => s + (c.w || 1), 0) * rnd(g); c = ok[ok.length - 1]; for (const x of ok) if ((tot -= x.w || 1) <= 0) { c = x; break; } }
  g.card = c.id; g.seen.push(c.id); const n = c.ch ? K.val(c.ch, g).length : 0; g.order = shuffle(g, [...Array(n).keys()]);
};
K.choices = g => { const c = K.card(g), ch = K.val(c.ch, g), out = g.order.map(i => ch[i]); if (out.every(x => K.locked(g, x.ops))) out.push({ t: 'Send them away with nothing', ops: [K.LORDS[K.val(c.who, g)] ? ['loy', K.val(c.who, g), -7] : ['all', -2]], say: 'The door closes softly. That is worse than a slam.' }); return out; };
K.decide = (g, i) => { const c = K.card(g), x = K.choices(g)[i], b = clone(g), n0 = g.later.length; (g.did = g.did || {})[c.id] = i < g.order.length ? g.order[i] : -1; K.apply(g, x.ops); for (const l of g.later.slice(n0)) Object.assign(l, K.odds(b, l), { src: x.t }); if (x.mem) remember(g, x.mem[0], x.mem[1]); g.chron.push({ t: g.t, id: c.id, art: x.art || c.art, text: x.chron || c.chron || c.title }); g.phase = 'move'; return K.diff(b, g); };

// ---- your own move on the map
const taxGain = (g, k) => Math.round(({ agnes: 24, dario: 28, crispin: 22, alaric: 18, maren: 16, sunniva: 14 })[k]);
K.moves = (g, k) => {
  if (!K.knows(g, 'map') || (g.hand && !K.knows(g, 'ride')) || (k === 'foe' && !K.knows(g, 'foe'))) return [];
  if (k === 'foe') return [...(g.peace >= 100 ? [{ id: 'sign', name: 'Sign the peace today', note: `Your reign ends here, with ${K.stars(Object.assign({}, g, { over: 'peace' })).filter(x => x[0]).length} of 5 crowns. Or play on to autumn and win more`, ops: [] }] : [
    { id: 'talk', name: 'Send an envoy', note: `If she agrees, peace rises ${K.talkGain(g)}. You get three tries`, cost: g.word < 45 ? 'She only talks if your word is 45 or more' : g.flags.talked && g.t - g.flags.talked < 1 ? 'She answers every second season' : '', mini: 'scales', ops: [['loy', 'alaric', -6], ['flag', 'talked']] }]),
    { id: 'raid', name: 'Raid her camps', note: 'A small battle you plan yourself', cost: g.men < 150 ? 'You need 150 soldiers' : '', mini: 'raid', ops: [] }];
  const home = (g.did || {}).letter != null ? [{ id: 'red_ragna', name: 'Give it back to Queen Ragna', note: 'It is what your father swore to do', ops: [['red', 'ragna']], who: 'foe' }] : [];
  if (k === 'redwater') return g.red === 'crown' ? home : g.red || g.t < 2 ? [] : [...K.SUSPECTS.filter(w => w !== g.flags.caught && (!g.first || w === 'alaric' || w === g.claim2)).map(w => ({ id: 'red_' + w, name: 'Give it to ' + K.LORDS[w].name, ops: [['red', w]], who: w })), { id: 'red_crown', name: 'Keep it yourself', note: '+8 gold every season', ops: [['red', 'crown'], ['lords', -3]] }].concat(home);
  const D = !!g.hand, L = K.LORDS[k], v = g.visits[k], rec = v != null && g.t - v < 3, B = K.BUILDS[k], out = [];
  out.push({ id: 'visit', name: 'Ride out and visit', note: rec ? 'You were just here, so it counts for less' : 'Sit at their table and listen', ops: [['gold', -6], ['loy', k, rec ? 5 : 12]] });
  if (!D && !g.built[k] && !g.proj.some(p => p.k === k) && (K.knows(g, 'war') || !['agnes', 'alaric', 'sunniva'].includes(k))) out.push({ id: 'build', name: 'Build: ' + B.name, note: B.does + '. Ready in 2 seasons', ops: [['gold', -B.cost], ['loy', k, 6]] });
  if (!D && !g.rev[k] && K.knows(g, 'tax')) out.push({ id: 'tax', name: 'Collect an extra tax', note: 'Fast gold. They will remember', ops: [['gold', taxGain(g, k)], ['loy', k, -13]] });
  const c = g.ruler === 'soldier' ? 6 : 12;
  if (!D && !g.rev[k] && K.knows(g, 'men')) out.push({ id: 'raise', name: 'Recruit soldiers here', note: 'Soldiers cost pay every season', ops: [['gold', -c], ['men', k === 'alaric' || k === 'sunniva' ? 140 : 110], ['loy', k, k === 'maren' ? -12 : -6]] });
  if (g.t >= 2 && K.knows(g, 'clues') && g.t < 9 && g.clueAt.includes(k) && g.clues.length < 4) out.push({ id: 'ask', name: 'Ask who poisoned the King', note: 'Someone here saw something', ops: [['gold', -8], ['loy', k, -2], ['clue']] });
  if (L.bits && g.clues.length >= 2 && !g.flags.caught && g.t < 9 && K.fits(g, k)) out.push({ id: 'accuse', name: 'Accuse ' + L.name, note: 'Say it out loud: this lord poisoned the King', cost: g.flags.accused ? 'You already accused someone. Wait for the last hall' : '', ops: [] });
  return out;
};
K.taxPromises = (g, k) => g.prom.filter(p => p.kind === 'notax' && p.to === k);
K.moveOps = (g, k, m) => m.ops;
K.previewMove = (g, k, m) => { const c = clone(g); K.doMove(c, k, m, 1); return K.diff(g, c); };
K.moveLock = (g, k, m) => m.cost || need(g, m.ops);
K.doMove = (g, k, m, quiet) => {
  const b = quiet ? null : clone(g); K.apply(g, m.ops); g.phase = 'end'; g.mini = m.mini || null; if (m.id === 'sign') { if (!quiet) { g.chron.push({ t: g.t, art: 'scales', text: 'You signed the peace with Vorland' }); K.finish(g, 'peace'); } return quiet ? null : []; }
  const say = (art, text) => { if (!quiet) g.chron.push({ t: g.t, art, text, small: 1 }); };
  if (m.id === 'visit') { g.visits[k] = g.t; remember(g, k, 'You came to visit.'); }
  if (m.id === 'build') { g.proj.push({ k, at: g.t + 2 }); g.tally.build++; remember(g, k, 'You are building our ' + K.BUILDS[k].name.toLowerCase() + '.'); say('castle', 'Work began: ' + K.BUILDS[k].name); }
  if (m.id === 'tax') { g.tally.tax++; remember(g, k, 'You took an extra tax.'); for (const p of K.taxPromises(g, k)) K.breakP(g, p); }
  if (m.id === 'raise') remember(g, k, 'You took our young people for soldiers.');
  if (m.id === 'ask') { g.clueAt = g.clueAt.filter(x => x !== k); if (!quiet) { const left = K.IDS.filter(x => x !== k && !g.clueAt.includes(x)); g.clueAt.push(pick(g, left)); } }
  if (m.id.startsWith('red_')) say('castle', m.id === 'red_crown' ? 'You kept Redwater for the crown' : m.id === 'red_ragna' ? 'You gave Redwater back to Ragna' : K.LORDS[m.who].name + ' was given Redwater');
  if (g.hand) { K.foil(g, k); g.errand = 1; if (!g.mini) g.phase = 'move'; }
  return quiet ? null : K.diff(b, g);
};
K.skipMove = g => { g.fin = 1; g.home = 0; if (!g.errand && K.knows(g, 'ride')) { const a = g.loy.agnes; loy(g, 'agnes', 4); g.home = g.loy.agnes - a; } g.phase = 'end'; };

// ---- turning the season. Returns a report that names every cause.
const share = l => l >= 50 ? 1 : l >= 25 ? .5 : 0;
K.income = g => {
  const o = { gold: [], grain: [], men: [], timber: [], iron: [] }, s = g.t % 4;
  for (const k of K.IDS) { const f = g.rev[k] ? 0 : share(g.loy[k]), v = Math.round(K.LORDS[k].gold * f); o.gold.push([K.LORDS[k].land + (f === 1 ? '' : f ? ' (unhappy, pays half)' : ' (pays nothing)'), v]); }
  if (g.hand) { const h = (k, n) => Math.round(n * (g.rev[k] ? 0 : share(g.loy[k]))); o.iron.push(['Stagmoor', h('alaric', 4)]); o.timber.push(['Blackpine', h('sunniva', 5)]); K.deckIncome(g, o); }
  if (g.built.dario) o.gold.push(['New docks', 9]); if (g.red === 'crown') o.gold.push(['Redwater', 8]);
  o.gold.push(['Pay for your army', -Math.ceil(g.men / 27)]);
  if (!K.knows(g, 'grain')) return o;
  const f = g.rev.maren ? 0 : share(g.loy.maren), crop = [6, 22, 62, 0][s]; if (crop) o.grain.push([(s === 2 ? 'Harvest' : 'Early crops') + (f < 1 ? ' (Lady Maren holds some back)' : ''), Math.round(crop * f)]);
  if (g.built.maren) o.grain.push(['Windmill', 10]);
  o.grain.push(['Bread for the city', s === 3 ? -28 : -15]); o.grain.push(['Food for your army', -Math.ceil(g.men / 60)]);
  return o;
};
// gold can always buy bread, at a price: a way out of hunger, and a use for a full vault
K.grainCost = g => g.ruler === 'trader' ? 9 : 13;
K.buyGrain = g => { const c = K.grainCost(g); if (g.gold < c) return false; g.gold -= c; g.grain += 10; return true; };
// and the storerooms can always be sold, cheaply: a way out when the gold is gone
K.SELL = { timber: [10, 6], iron: [5, 5] };
K.sell = (g, k) => { const s = K.SELL[k]; if (!s || g[k] < s[0]) return false; g[k] -= s[0]; g.gold += s[1]; return true; };
K.sum = a => a.reduce((s, x) => s + x[1], 0);
// how far kindness fades: never under 50 in the first reign, a little under it in later ones
K.fade = g => g.first || (g.ease && !g.level) ? 50 : K.lv(g).fade;
K.endSeason = g => {
  let hire = null;
  const inc = K.income(g), b = clone(g), news = [], F0 = K.foeForce(g), N = (tone, text, art, d) => news.push({ tone, text, art, d }), W = (art, text) => g.chron.push({ t: g.t - 1, art, text });
  g.gold += K.sum(inc.gold); g.grain += K.sum(inc.grain); let table = []; if (g.hand) { g.timber += K.sum(inc.timber); g.iron += K.sum(inc.iron); table = K.deckSeason(g); }
  if (g.home > 0) N(1, 'You stayed in the city this season. Agnes and her people liked that.', 'castle', [{ k: 'loy', who: 'agnes', d: g.home, a: b.loy.agnes - g.home, b: b.loy.agnes, day: 1 }]); g.home = 0;
  if (g.gold < 0) { (g.woe = g.woe || []).push(['pay', g.t]); const l = Math.round(g.men * .2); g.gold = 0; g.men -= l; N(-1, `You could not pay the army. ${l} soldiers went home.`, 'coin'); }
  if (g.grain < 0) { (g.woe = g.woe || []).push(['food', g.t]); g.grain = 0; op.all(g, -9); N(-1, 'The barns are empty. People went hungry, and approval fell by 9 in every land.', 'wheat'); g.chron.push({ t: g.t, art: 'wheat', text: 'The barns ran empty' }); }
  if (g.built.crispin) op.word(g, 2);
  if (g.road === 'army') { op.men(g, 40); N(1, 'Your road: 40 more soldiers joined your army.', 'sword'); }
  if (K.knows(g, 'lords') && g.t < K.WAR - 1) for (const k of K.IDS) if (g.loy[k] > K.fade(g)) g.loy[k] = Math.max(K.fade(g), g.loy[k] - (g.loy[k] > 72 ? 3 : 2)); // people forget kindness
  if (g.hand) news.push(...K.plotEnd(g));
  if (g.peace < 100) g.foe += g.hand ? (K.GROW !== 130 ? K.GROW : K.lv(g).grow) : 85; else if (g.hand) N(1, g.t < K.WAR - 1 ? 'Peace is at 100, so Queen Ragna hired nobody. Tap Vorland on the map when you want to sign, or play on for more crowns.' : 'Peace holds. Queen Ragna hired nobody this season.', 'scales');
  // she counts your soldiers too: a big lead makes her hire more, so nobody wins the war in year 2
  if (g.hand && g.t >= 3 && K.knows(g, 'foe')) { const lead = K.sum(K.banners(g).map(x => [0, x.men])) - K.foeForce(g), more = Math.round(clamp(lead * K.lv(g).hire, 0, 260) / 10) * 10; if (more >= 30 && g.peace < 100) { op.foe(g, more); N(0, '', 'wolf', []); hire = [news[news.length - 1], more]; } }
  g.t++;
  g.proj = g.proj.filter(p => { if (p.at > g.t) return true; g.built[p.k] = 1; N(1, `${K.BUILDS[p.k].name} finished in ${K.LORDS[p.k].land}. ${K.BUILDS[p.k].does}.`, 'castle'); return false; });
  g.later = g.later.filter(l => { if (l.at > g.t) return true; const hit = rnd(g) < l.p; const good = score(K.diff(g, K.apply(clone(g), hit ? l.a : l.b))); for (const c of g.calls || []) if (c.did === l.src) c.end = good < 0 ? -1 : good > 0 ? 1 : l.up ? -1 : 1; const ops = hit ? l.a : l.b, od = oddsText(l, hit), tx = ((hit ? l.at2 : l.bt) || (od && l.up ? `Nothing came of ${K.q(l.src)}.` : od ? 'All quiet.' : '')) + od; if (tx) { const c = clone(g); K.apply(g, ops); const d = K.diff(c, g); N(ops.length ? (score(d) >= 0 ? 1 : -1) : 0, tx, 'letter', d); } else K.apply(g, ops); return false; });
  for (const p of g.prom.slice()) if (p.kind !== 'pay') {
    if (p.kind === 'build' && (g.built[p.to] || (p.due < g.t && g.proj.some(x => x.k === p.to)))) { K.keep(g, p); N(1, `Promise kept: ${K.promName(p)} for ${K.LORDS[p.to].name}. Your word grows.`, 'seal'); }
    else if (p.due < g.t && p.kind === 'notax') { K.keep(g, p); N(1, `Promise kept: ${K.promName(p)} in ${K.LORDS[p.to].land}. Your word grows.`, 'seal'); }
    else if (p.due < g.t) { const c = clone(g); K.breakP(g, p); N(-1, `Promise broken: ${K.LORDS[p.to].name} never got ${p.kind === 'build' ? 'the ' : ''}${K.promName(p)}.`, 'seal', K.diff(c, g)); W('skull', 'You broke your word to ' + K.LORDS[p.to].name); }
  }
  for (const k of K.IDS) { if (!g.rev[k] && g.loy[k] <= 13) { g.rev[k] = 1; g.flags.rebel = 1; N(-1, `${K.LORDS[k].land} has turned against you. It pays nothing and sends no one.`, 'fire'); W('fire', K.LORDS[k].land + ' turned against you'); if (g.hand) K.walkOut(g, k); } else if (g.rev[k] && g.loy[k] >= 28) { delete g.rev[k]; N(1, `${K.LORDS[k].land} has come back to you.`, 'castle'); } }
  // counted last, so it is the same sum as "If war came today"
  if (hire) { const up = K.sum(K.banners(g).map(x => [0, x.men])) - K.foeForce(g); hire[0].text = `Queen Ragna saw that you were ahead and hired ${hire[1]} more. ${up > 0 ? `You lead by ${up.toLocaleString('en-US')} now.` : up < 0 ? `She leads by ${(-up).toLocaleString('en-US')} now.` : 'You are even now.'}`; }
  g.phase = 'report'; g.news = news;
  if (Object.keys(g.rev).length >= 3) K.finish(g, 'deposed');
  return { inc, news, table, foe: [F0, K.foeForce(g)], diff: K.diff(b, g) };
};
const score = d => d.reduce((s, x) => s + (x.k === 'loy' ? x.d : x.k === 'gold' || x.k === 'grain' ? x.d * .6 : x.k === 'men' ? x.d * .08 : x.k === 'word' ? x.d : x.k === 'foe' ? -x.d * .05 : x.k === 'peace' ? x.d * .5 : 0), 0);
K.score = score;
K.due = g => g.prom.filter(p => p.kind === 'pay' && p.due <= g.t);
K.beginSeason = g => { if (g.t >= K.WAR) { g.phase = 'war'; if (g.peace >= 100) K.finish(g, 'peace'); return; } g.phase = 'court'; if (g.hand) K.dealHand(g); K.deal(g); };

// ---- battle. Three fields, win two. One banner can only be in one place.
K.FIELDS = ['hill', 'ford', 'wood'];
K.FNAME = { hill: 'The hill', ford: 'The river', wood: 'The forest' };
K.banners = (g, raid) => {
  const own = Math.round(g.men * (g.built.alaric ? 1.33 : 1)), out = [];
  if (raid) { const third = Math.floor(g.men / 3); for (let i = 0; i < 3; i++) out.push({ id: 'you' + i, who: 'you', name: ['First guard', 'Second guard', 'Third guard'][i], men: third }); return out; }
  out.push({ id: 'you0', who: 'you', name: 'Your guard', men: Math.ceil(own / 2) }, { id: 'you1', who: 'you', name: 'Your riders', men: Math.floor(own / 2) });
  for (const k of K.IDS) { const f = g.rev[k] ? 0 : g.road === 'lords' && g.loy[k] >= 60 ? 1.5 : g.loy[k] >= 50 ? 1 : g.loy[k] >= 35 ? .5 : 0; if (!f) continue; const caught = g.flags.caught === k; out.push({ id: k, who: k, name: K.LORDS[k].land, men: Math.round(K.LORDS[k].host * f), best: K.LORDS[k].best, half: f < 1, caught }); }
  if (g.built.agnes) out.push({ id: 'walls', who: 'agnes', name: 'Wall guards', men: 250 });
  if (g.hand) out.push(...K.deckHosts(g));
  if (g.word >= 75) out.push({ id: 'free', who: 'free', name: 'Free riders', men: 220, note: 'They came because you keep your word' });
  return out;
};
K.foeForce = (g, raid) => raid ? Math.round(g.men * Math.min(1.12, .95 + g.raids * .05)) : Math.round(g.foe * (1 - g.peace * .004));
K.columns = (g, raid) => { const f = K.foeForce(g, raid), pl = raid ? raid : g.foePlan; return K.FIELDS.map((k, i) => ({ k, men: Math.round(f * pl[i]) })); };
K.power = (b, f) => Math.round(b.men * (b.best === f ? 1.3 : 1));
K.fight = (g, put, raid) => { // put: banner id -> field
  const bs = K.banners(g, raid), cols = K.columns(g, raid), res = cols.map(c => ({ k: c.k, us: 0, them: c.men, who: [], turned: null }));
  for (const b of bs) { const f = put[b.id]; if (!f) continue; const r = res.find(x => x.k === f), p = K.power(b, f); if (!raid && b.who === g.traitor && g.flags.caught !== g.traitor) { r.them += p; r.turned = b.who; } else r.us += p; r.who.push(b.id); }
  res.forEach(r => r.win = r.us > r.them); return { res, win: res.filter(r => r.win).length >= 2 };
};
K.raidEnd = (g, win) => { const b = clone(g); K.apply(g, [['peace', -10]]); g.foe = b.foe * (1 - b.peace * .004) / (1 - g.peace * .004); K.apply(g, win ? [['foe', -Math.max(80, 170 - g.raids * 30)], ['loy', 'alaric', 4], ['loy', 'sunniva', 4], ['tally', 'raid'], ['men', -Math.round(g.men * .08)]] : [['men', -Math.round(g.men * .22)], ['loy', 'alaric', -4]]); g.raids++; g.chron.push({ t: g.t, art: 'sword', text: win ? 'You won a raid in Vorland' : 'Your raid was beaten back', small: 1 }); return K.diff(b, g); };
// a raid shows one camp and one clue about the other two: read both and you know where the weak camp is
K.raidPlan = g => { const pl = shuffle(g, [.42, .36, .22]), s = Math.floor(rnd(g) * 3), h = [0, 1, 2].filter(i => i !== s).sort((a, b) => pl[b] - pl[a]); return { pl, shown: K.FIELDS[s], clue: [K.FIELDS[h[0]], K.FIELDS[h[1]]] }; };
K.finish = (g, how) => { g.over = how; g.phase = 'over'; };

// ---- what history calls you, worked out from what you really did
K.epithet = g => {
  const T = g.tally, x = [];
  if (T.broke >= 2) x.push([T.broke * 3 + 2, 'the Oathbreaker', `You broke ${T.broke} promises.`]);
  if (T.kept >= 3 && !T.broke) x.push([T.kept * 2 + 3, 'the True', `You kept all ${T.kept} of your promises.`]);
  if (g.over === 'peace') x.push([11, 'the Peacemaker', 'You ended a war before it began.']);
  if (T.raid >= 2) x.push([T.raid * 3 + 1, 'the Wolf', `You won ${T.raid} raids.`]);
  if (T.tax >= 6 && g.word < 70) x.push([T.tax + 3, 'the Taker', `You took ${T.tax} extra taxes.`]);
  if (T.build >= 3) x.push([T.build * 2 + 1, 'the Builder', `You started ${T.build} great works.`]);
  if (T.just >= 1 && g.seen.filter(k => k === 'judge').length === T.just) x.push([T.just > 1 ? 7 : 3, 'the Wise', T.just > 1 ? 'You judged every case right.' : 'You saw through a liar in your own hall.']);
  if (T.mercy >= 2) x.push([T.mercy * 2 + 2, 'the Kind', 'You chose mercy when it cost you.']);
  if (g.men >= 900 && g.peace < 60) x.push([8, 'the Iron', `You raised ${g.men} soldiers.`]);
  if (g.gold >= 180) x.push([7, 'the Golden', `You ended with ${g.gold} gold in the vault.`]);
  if (g.flags.caught) x.push([8, 'the Sharp', 'You found your father’s killer.']);
  if (!x.length) x.push(g.over === 'won' ? [1, 'the Lucky', 'You kept the crown. Nobody is sure how.'] : [1, g.over === 'deposed' ? 'the Brief' : 'the Unready', g.over === 'deposed' ? 'Three lands turned you out.' : 'History is still making up its mind.']);
  x.sort((a, b) => b[0] - a[0]); const sad = !['won', 'peace'].includes(g.over) && !['the Oathbreaker', 'the Taker', 'the Unready', 'the Brief'].includes(x[0][1]);
  return { name: x[0][1], why: x[0][2] + (sad ? ' It did not save the crown.' : '') };
};
K.stars = g => { const won = g.over === 'won' || g.over === 'peace'; return [
  [won, 'Keep the crown past the war'], [g.flags.caught === g.traitor, 'Find who poisoned the King'], [won && g.word >= 70, 'End with your word at 70 or more'],
  [won && !g.flags.rebel && K.IDS.every(k => !g.rev[k]), 'Lose no land to a revolt'], [won && K.IDS.filter(k => g.loy[k] >= 60).length >= 4, 'Get four lords to 60 approval or more']]; };
if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
