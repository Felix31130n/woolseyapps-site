// King's Word: the council deck. Forty cards from five houses, played on the map. Rules only, no screens.
// People sit at your table and work for you every season. Works are built on a land. Deeds happen once.
(function (root) {
'use strict';
const K = root.K = root.K || {}, clone = o => JSON.parse(JSON.stringify(o));
K.RES = ['gold', 'grain', 'timber', 'iron'];
const P = 'person', W = 'work', D = 'deed', C = (n, h, ty, c, art, tx, x) => Object.assign({ n, h, ty, c, art, tx }, x), G = (gold, o) => Object.assign(gold ? { gold } : {}, o);
const seated = (g, h) => g.council.filter(id => K.DECK[id].h === h).length, low = g => K.IDS.filter(k => !g.rev[k]).sort((a, b) => g.loy[a] - g.loy[b]);
K.HOUSE = { crown: 'you', stag: 'alaric', rye: 'maren', salt: 'dario', pine: 'sunniva', cross: 'crispin' };
K.HNAME = { crown: 'Crown', stag: 'Stagmoor', rye: 'Goldenrye', salt: 'Saltmouth', pine: 'Blackpine', cross: 'Highcross' };
K.HSTYLE = { stag: 'Soldiers and iron', rye: 'Grain that grows', salt: 'Gold and more cards', pine: 'Kept promises and forts', cross: 'Trust and peace' };
K.TYPE = { person: 'Person', work: 'Building', deed: 'Deed' };
K.DECK = {
  // ---- the cards every reign starts with
  tax: C('Tax Rider', 'crown', D, {}, 'coin', '+14 gold. −6 approval in the land you pick.', { tgt: 1, ops: (g, k) => [['gold', 14], ['loy', k, -6]] }),
  gift: C('Royal Gift', 'crown', D, G(4), 'cup', '+8 approval in the land you pick.', { tgt: 1, ops: (g, k) => [['loy', k, 8]] }),
  levy: C('Levy', 'crown', D, G(10), 'sword', '+70 soldiers.', { ops: () => [['men', 70]] }),
  cart: C('Supply Cart', 'crown', D, {}, 'horse', '+7 timber and +4 iron.', { ops: () => [['timber', 7], ['iron', 4]] }),
  // ---- Stagmoor: soldiers and iron
  smith: C('Blacksmith', 'stag', P, G(8, { iron: 4 }), 'axe', 'Every season: turns 3 iron into 45 soldiers.', { season: g => g.iron >= 3 ? [['iron', -3], ['men', 45]] : [] }),
  drum: C('War Drummer', 'stag', P, G(9), 'bell', 'Each Stagmoor card you play: +25 soldiers.', { onPlay: (g, c) => c.h === 'stag' ? [['men', 25]] : [] }),
  forge: C('Great Forge', 'stag', W, { timber: 12, iron: 10 }, 'fire', 'Your own army fights as if a third bigger.', { built: 'alaric' }),
  mine: C('Iron Mine', 'stag', W, G(6, { timber: 9 }), 'castle', 'Every season: +4 iron.', { inc: { iron: 4 } }),
  drill: C('Drill Yard', 'stag', D, { iron: 6 }, 'axe', '+70 soldiers, and 35 more for each Stagmoor person at your table.', { ops: g => [['men', 70 + 35 * seated(g, 'stag')]] }),
  guard: C('Old Guard', 'stag', D, G(10), 'crown', '+60 soldiers for each card you played this season, this one too.', { ops: g => [['men', 60 * (g.played.length + 1)]] }),
  champ: C('Champion', 'stag', P, G(12, { iron: 6 }), 'mask', '150 more fighters on the day of battle.', { host: 150 }),
  chest: C('War Chest', 'stag', D, {}, 'coin', 'Send 60 soldiers home. +22 gold.', { ops: () => [['men', -60], ['gold', 22]] }),
  // ---- Goldenrye: grain that grows
  miller: C('Miller', 'rye', P, G(7), 'wheat', 'Every season: +7 grain.', { inc: { grain: 7 } }),
  mill: C('Windmill', 'rye', W, { timber: 10 }, 'wheat', 'Every season: +10 grain.', { inc: { grain: 10 } }),
  feast: C('Harvest Feast', 'rye', D, { grain: 18 }, 'bread', '+5 approval in every land.', { ops: () => [['all', 5]] }),
  keeper: C('Granary Keeper', 'rye', P, G(9), 'castle', 'Every season: +1 gold for every 6 grain you have, up to 14.', { season: g => { const n = Math.min(14, Math.floor(g.grain / 6)); return n ? [['gold', n]] : []; } }),
  seed: C('Seed Law', 'rye', D, G(5), 'letter', '+8 grain now, and 8 more in each of the next two seasons.', { ops: () => [['grain', 8], ['later', 1, 1, [['grain', 8]], 'The seed law brought in 8 grain.', [], ''], ['later', 2, 1, [['grain', 8]], 'The seed law brought in 8 more grain.', [], '']] }),
  orchard: C('Orchard', 'rye', W, { timber: 8 }, 'cup', 'Every season: +4 grain and +4 gold.', { inc: { grain: 4, gold: 4 } }),
  bee: C('Beekeeper', 'rye', P, G(6), 'ring', 'Each building you play: +7 gold and +3 approval from Maren.', { onPlay: (g, c) => c.ty === W ? [['gold', 7], ['loy', 'maren', 3]] : [] }),
  barn: C('Barn Raising', 'rye', D, { grain: 6 }, 'castle', '+12 timber. Draw a card.', { ops: () => [['timber', 12]], draw: 1 }),
  // ---- Saltmouth: gold and more cards
  harbor: C('Harbor Master', 'salt', P, G(9), 'ship', 'Every season: +3 gold for each building you own.', { season: g => g.works.length ? [['gold', 3 * g.works.length]] : [] }),
  docks: C('New Docks', 'salt', W, { timber: 12 }, 'ship', 'Every season: +9 gold.', { inc: { gold: 9 } }),
  lender: C('Money Lender', 'salt', P, G(7), 'coin', 'Pay for a card with a promise: +6 gold and draw a card.', { onOwe: () => [['gold', 6]], oweDraw: 1 }),
  spice: C('Spice Ship', 'salt', D, G(10), 'ship', 'In two seasons: +26 gold.', { ops: () => [['later', 2, 1, [['gold', 26]], 'The spice ship came home with 26 gold.', [], '']] }),
  smug: C('Smuggler', 'salt', P, G(5), 'mask', 'Every season: +9 gold, and your word falls 2.', { inc: { gold: 9 }, season: () => [['word', -2]] }),
  trade: C('Trade Deal', 'salt', D, { grain: 12 }, 'scales', '+17 gold. Draw a card.', { ops: () => [['gold', 17]], draw: 1 }),
  navi: C('Navigator', 'salt', P, G(9), 'eye', 'Every season you draw one more card.', { hand: 1 }),
  auction: C('Auction', 'salt', D, {}, 'bell', 'Throw away the rest of your hand. +6 gold for each card.', { ops: g => [['gold', 6 * Math.max(0, g.hand.length - (g.playing ? 1 : 0))]], dump: 1 }),
  // ---- Blackpine: kept promises and forts
  ranger: C('Ranger', 'pine', P, G(8), 'wolf', 'Every season: Vorland loses 30 soldiers.', { season: () => [['foe', -30]] }),
  tower: C('Watchtower', 'pine', W, { timber: 9 }, 'castle', 'Shows every enemy field before the battle. 60 more fighters that day.', { built: 'sunniva', host: 60 }),
  saw: C('Sawmill', 'pine', W, G(8), 'bridge', 'Every season: +6 timber.', { inc: { timber: 6 } }),
  oath: C('Oathkeeper', 'pine', P, G(9), 'seal', 'Each promise of 8 or more you keep: +70 soldiers, and your word rises 2.', { onKeep: (g, p) => p.n >= 8 ? [['men', 70], ['word', 2]] : [] }),
  ambush: C('Ambush', 'pine', D, { timber: 7 }, 'axe', 'Vorland loses 90 soldiers, or 180 if you own a Watchtower.', { ops: g => [['foe', g.works.some(w => w.id === 'tower') ? -180 : -90]] }),
  trap: C('Trapper', 'pine', P, G(6), 'wolf', 'Every season: +3 gold and +3 timber.', { inc: { gold: 3, timber: 3 } }),
  scout: C('Scouts', 'pine', D, G(6), 'eye', 'Vorland loses 40 soldiers. Draw two cards.', { ops: () => [['foe', -40]], draw: 2 }),
  wall: C('Palisade', 'pine', W, { timber: 14 }, 'castle', '170 more fighters on the day of battle.', { host: 170 }),
  // ---- Highcross: trust and peace
  confess: C('Confessor', 'cross', P, G(7), 'bell', 'Every season: your word rises 2.', { season: () => [['word', 2]] }),
  school: C('School', 'cross', W, G(5, { timber: 8 }), 'letter', 'Every season: +4 approval in the land with the least.', { season: g => [['loy', low(g)[0], 4]] }),
  alms: C('Almsgiving', 'cross', D, G(9), 'bread', '+9 approval in the two lands with the least.', { ops: g => low(g).slice(0, 2).map(k => ['loy', k, 9]) }),
  truth: C('Truth Teller', 'cross', P, G(9), 'scales', 'Every season: +12 gold if your word is 70 or more.', { season: g => g.word >= 70 ? [['gold', 12]] : [] }),
  pilgrim: C('Pilgrims', 'cross', D, {}, 'cup', '+1 gold for every 5 of your word.', { ops: g => [['gold', Math.floor(g.word / 5)]] }),
  bless: C('Blessing', 'cross', D, G(5), 'bell', 'Your word rises 4. Draw a card.', { ops: () => [['word', 4]], draw: 1 }),
  choir: C('Peace Choir', 'cross', P, G(10), 'bell', 'Every season: peace rises 5.', { season: () => [['peace', 5]] }),
  dome: C('Cathedral', 'cross', W, G(18, { timber: 16 }), 'castle', 'Every season: +3 approval in every land.', { season: () => [['all', 3]] })
};
for (const id in K.DECK) K.DECK[id].id = id;
// three royal seals a season: every card takes one, except the cards that draw another card
K.SEALS = 3; K.isFree = id => !!K.DECK[id].draw;
// the house that stands beside you on the first day: two of its cards, and its lord likes you more
K.BACK = { stag: ['drum', 'drill'], rye: ['miller', 'seed'], salt: ['lender', 'spice'], pine: ['trap', 'scout'], cross: ['confess', 'alms'] };
K.backing = (g, h) => { g.back = h; g.disc.push(...K.BACK[h]); g.draw = K.shuffle(g, g.draw.concat(g.disc, g.hand)); g.hand = []; g.disc = []; K.drawCards(g, K.handSize(g)); K.apply(g, [['loy', K.HOUSE[h], 6]]); };
K.HOUSES = ['stag', 'rye', 'salt', 'pine', 'cross']; K.SEATS = 5;
K.START_DECK = ['tax', 'tax', 'gift', 'gift', 'levy', 'levy', 'cart', 'cart'];
// each ruler brings two people's worth of a plan
K.EXTRA = { heir: ['bless', 'miller'], soldier: ['drill', 'drum'], trader: ['trade', 'lender'] };

K.deckStart = g => {
  g.timber = 8; g.iron = 5; g.hand = []; g.disc = []; g.council = []; g.works = []; g.played = []; g.errand = 0; g.fin = 0; g.offer = null; g.owed = 0; g.seals = K.SEALS;
  g.draw = K.shuffle(g, g.first ? ['tax', 'tax', 'gift', 'gift', 'gift'] : K.START_DECK.concat(K.EXTRA[g.ruler]));
  return g;
};
K.drawCards = (g, n) => { let got = 0; while (n-- > 0) { if (!g.draw.length) { if (!g.disc.length) break; g.draw = K.shuffle(g, g.disc); g.disc = []; } g.hand.push(g.draw.pop()); got++; } return got; };
K.handSize = g => 5 + g.council.filter(id => K.DECK[id].hand).length;
K.dealHand = g => {
  if (g.first) g.disc.push(...({ 2: ['miller'], 3: ['levy', 'levy'], 4: ['cart', 'cart', 'bless'] }[g.t] || []));
  g.disc.push(...g.hand); g.hand = []; g.played = []; g.errand = 0; g.fin = 0; g.owed = 0; g.seals = K.SEALS; g.offer = null; K.drawCards(g, K.handSize(g)); K.newPlot(g);
};
// ---- Queen Ragna plays too. Every season she says what she will do, and any one of three things stops her
K.PLOTS = {
  barns: { k: 'maren', art: 'fire', t: 'Her riders will burn the barns', did: 'Vorland’s riders burned the barns.', ops: [['grain', -14]] },
  ore: { k: 'alaric', art: 'axe', t: 'Her men will rob the forges', did: 'Vorland robbed the forges.', ops: [['iron', -5], ['men', -30]] },
  pirate: { k: 'dario', art: 'ship', t: 'Her pirates will rob the harbor', did: 'Pirates robbed the harbor.', ops: [['gold', -14]] },
  forest: { k: 'sunniva', art: 'fire', t: 'Her scouts will burn the forest', did: 'Vorland burned part of the forest.', ops: [['timber', -8], ['loy', 'sunniva', -5]] },
  lies: { k: 'crispin', art: 'mask', t: 'Her singers will spread lies about you', did: 'People heard lies about you, and believed some.', ops: [['word', -6]] },
  bribe: { k: 'agnes', art: 'coin', t: 'Her gold will buy friends in the city', did: 'Vorland’s gold bought friends in the city.', ops: [['loy', 'agnes', -10]] },
  call: { k: 'foe', art: 'wolf', t: 'She will call up 120 more soldiers', did: 'Vorland called up 120 more soldiers.', ops: [['foe', 120]] }
};
K.plotHouse = p => p.k === 'foe' ? 'pine' : K.HOUSES.find(h => K.HOUSE[h] === p.k);
K.newPlot = g => { const old = g.plot && g.plot.id; g.plot = null; if (g.t < 1 || !K.knows(g, 'foe') || g.t >= K.WAR || g.peace >= 100) return; const ids = Object.keys(K.PLOTS).filter(id => id !== old && !g.rev[K.PLOTS[id].k]); g.plot = { id: K.pick(g, ids), off: 0 }; };
K.foil = (g, k, c) => { if (!g.plot || g.plot.off) return; const p = K.PLOTS[g.plot.id]; if (k === p.k || (c && c.h === K.plotHouse(p))) g.plot.off = 1; };
K.plotEnd = g => { if (!g.plot) return []; const p = K.PLOTS[g.plot.id], b = clone(g); if (g.plot.off) return [{ tone: 1, art: p.art, text: 'You stopped Queen Ragna’s plan this season.', d: [] }]; if (g.peace >= 100) return [{ tone: 1, art: 'scales', text: 'Peace is at 100, so Queen Ragna gave up her plan for this season.', d: [] }]; K.apply(g, p.ops); return [{ tone: -1, art: p.art, text: p.did, d: K.diff(b, g) }]; };
// when a land turns against you, its people get up from your table and leave
K.walkOut = (g, k) => { g.council = g.council.filter(id => { if (K.HOUSE[K.DECK[id].h] !== k) return true; g.disc.push(id); return false; }); };
// Ash gets soldier cards for half
const ARMY = { levy: 1, guard: 1, drill: 1, smith: 1, drum: 1, champ: 1 };
K.cost = (g, id) => { const c = K.DECK[id].c; return g && g.ruler === 'soldier' && !g.lesson && ARMY[id] ? Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.ceil(v / 2)])) : c; };
K.missing = (g, id) => Object.entries(K.cost(g, id)).filter(([k, v]) => g[k] < v);
K.owedCost = (id, g) => Object.entries(K.cost(g, id)).map(([k, v]) => [k, Math.ceil(v * 1.25)]);
// why a card can't be played, or '' if it can. pay: 'now' or 'word'
K.cardLock = (g, id, pay, seat) => {
  const c = K.DECK[id]; if (c.ty === P && g.council.includes(id)) return 'Already sitting at your table'; if (c.ty === W && g.works.some(w => w.id === id)) return 'Already built';
  if (c.ty === P && g.council.length >= K.SEATS && seat == null) return 'full'; if (!K.isFree(id) && g.seals < 1) return 'No plays left this season'; if (id === 'chest' && g.men < 60) return 'You need 60 soldiers';
  if (pay === 'word') { if (!Object.keys(c.c).length) return 'It costs nothing'; if (g.owed) return 'You can promise for one card a season'; if (g.lesson && g.t + 2 > g.lessonEnd) return 'This lesson ends before you would pay'; if (!K.believe(g)) return 'Nobody believes your promises now'; if (g.t + 2 >= K.WAR) return 'Too few seasons left to pay it later'; return ''; }
  const m = K.missing(g, id); return m.length ? `You need ${m.map(([k, v]) => v + ' ' + k).join(' and ')}` : '';
};
const run = (g, ops) => { for (const o of ops) K.apply(g, [o]); };
// play the card at place i of the hand. x: { land, pay, seat (whose chair to take when the table is full) }
K.playCard = (g, i, x) => {
  x = x || {}; const id = g.hand[i], c = K.DECK[id]; g.playing = 1;
  if (x.pay === 'word') { for (const [res, n] of K.owedCost(id, g)) { const to = c.h === 'crown' ? 'agnes' : K.HOUSE[c.h]; g.prom.push({ id: g.pid++, made: g.t, kind: 'pay', to, res, n, due: g.t + 2, card: id }); } g.owed = 1; K.remember(g, c.h === 'crown' ? 'agnes' : K.HOUSE[c.h], 'You took our ' + c.n + ' on your word.'); for (const m of g.council) if (K.DECK[m].onOwe) { run(g, K.DECK[m].onOwe(g)); } }
  else for (const [k, v] of Object.entries(K.cost(g, id))) g[k] -= v;
  if (c.ops) run(g, c.ops(g, x.land)); g.hand.splice(i, 1); g.playing = 0; if (!c.draw) g.seals--;
  if (x.pay === 'word') for (const m of g.council) if (K.DECK[m].oweDraw) K.drawCards(g, 1);
  if (c.dump) { g.disc.push(...g.hand); g.hand = []; }
  if (c.ty === P) { if (g.council.length >= K.SEATS) g.disc.push(g.council.splice(x.seat, 1, id)[0]); else g.council.push(id); }
  else if (c.ty === W) { g.works.push({ id, at: g.t }); if (c.built) g.built[c.built] = 1; g.tally.build++; g.chron.push({ t: g.t, art: c.art, text: 'You built: ' + c.n }); }
  else g.disc.push(id);
  if (id === 'tax') { g.tally.tax++; K.remember(g, x.land, 'You sent the tax rider.'); for (const p of K.taxPromises(g, x.land)) K.breakP(g, p); } if (id === 'gift') K.remember(g, x.land, 'You sent a gift.');
  K.foil(g, id === 'gift' ? x.land : null, c);
  for (const m of g.council) if (m !== id && K.DECK[m].onPlay) run(g, K.DECK[m].onPlay(g, c));
  if (c.draw) K.drawCards(g, c.draw); g.played.push(id); return g;
};
// everything a table and its buildings bring in, by name, for the season's account
K.deckIncome = (g, o) => { for (const id of g.council.concat(g.works.map(w => w.id))) { const c = K.DECK[id]; for (const k in c.inc || {}) o[k].push([c.n, c.inc[k]]); } };
K.deckSeason = g => { const news = []; for (const id of g.council.concat(g.works.map(w => w.id))) { const c = K.DECK[id]; if (!c.season) continue; const b = clone(g); run(g, c.season(g)); const d = K.diff(b, g); if (d.length) news.push({ id, d }); } return news; };
K.onKeep = (g, p) => { if (g.council) for (const m of g.council) if (K.DECK[m].onKeep) run(g, K.DECK[m].onKeep(g, p)); };
K.deckHosts = g => g.council.concat(g.works.map(w => w.id)).filter(id => K.DECK[id].host).map(id => ({ id: 'c_' + id, who: K.HOUSE[K.DECK[id].h], name: K.DECK[id].n, men: K.DECK[id].host, own: 1 }));

// ---- a new card every season. A lord who likes you sends better choices; one who doesn't sends nobody
K.makeOffer = g => {
  const own = g.hand.concat(g.disc, g.draw, g.council, g.works.map(w => w.id)), pool = [];
  for (const h of K.HOUSES) { const k = K.HOUSE[h]; if (g.rev[k] || g.loy[k] < 35) continue; for (const id in K.DECK) { const c = K.DECK[id]; if (c.h !== h || (c.ty !== D && own.includes(id)) || Object.keys(c.c).some(r => !K.knows(g, r)) || own.filter(x => x === id).length >= 2) continue; for (let n = g.loy[k] >= 60 ? 3 : g.loy[k] >= 50 ? 2 : 1; n--;) pool.push(id); } }
  const out = []; let z = 0; while (out.length < 3 && pool.length && z++ < 200) { const id = K.pick(g, pool); if (!out.includes(id)) out.push(id); }
  if (g.road) { const hs = K.ROADS[g.road].houses, mine = pool.filter(id => hs.includes(K.DECK[id].h)); if (mine.length && !out.some(id => hs.includes(K.DECK[id].h))) out[out.length - 1] = K.pick(g, mine); } // your road always sends one card
  g.offer = out; return out;
};
K.takeCard = (g, id) => { if (id) g.draw.push(id); // on top, so it is in the next hand
  g.offer = []; };
K.dropCard = (g, id) => { for (const p of ['disc', 'draw', 'hand']) { const i = g[p].indexOf(id); if (i >= 0) { g[p].splice(i, 1); break; } } g.offer = []; };
K.deckAll = g => g.hand.concat(g.disc, g.draw);
if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
