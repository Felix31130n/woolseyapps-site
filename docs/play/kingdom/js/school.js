// King's Word: the heir's year. Twelve short lessons, one for every lever, each a real puzzle on the real rules.
// The puzzles are plain data at the top so the tests can solve them in Node. The screens are below.
(function (root) {
'use strict';
const K = root.K = root.K || {}, clone = o => JSON.parse(JSON.stringify(o));
const base = x => { const g = K.start('heir', 'King', 7); delete g.hand; Object.assign(g, x, { loy: Object.assign(g.loy, { agnes: 50, alaric: 50, maren: 50, dario: 50, sunniva: 50, crispin: 50 }, x.loy) }); g.traitor = 'none'; g.flags.caught = 'none'; return g; };
const deck = (x, hand) => { const g = base(x); return Object.assign(g, { hand, draw: [], disc: [], council: x.council || [], works: x.works || [], played: [], lesson: 1, seals: K.SEALS, lessonEnd: 9, errand: 0, fin: 0, owed: 0, plot: null, foiled: 0, timber: x.timber || 0, iron: x.iron || 0, t: 0 }); };
const S4 = ['spring', 'summer', 'autumn', 'winter'];

K.SCHOOL = [
{ id: 'gold', like: 'reading the whole bill before you sign it.', who: 'father', art: 'coin', name: 'The price of yes', learn: 'Read a choice before you make it',
  intro: '“Everyone who kneels wants something. Look at the price first. Then look at who pays it.”', gl: [{ k: 'gold', need: 15, t: 'Gold: finish with 15 or more', ex: 'You start with 48.' }, { l: ['agnes', 'crispin', 'dario'], need: 45, t: 'Approval: all three at 45 or more', ex: 'That is Agnes, Crispin and Dario. Approval is how much a person likes you, from 0 to 100, like a president’s poll numbers. Everyone starts at 50.' }], step: (g, i) => `Person ${i + 1} of 3`,
  tour: [['.gr0', 'This is your gold. You start with <b>48</b>. Three people will ask for some. Finish with <b>15 or more</b>.'], ['.ll', 'These are the three people you will hear, and their <b>approval</b>: how much each one likes you, from 0 to 100. All three start at <b>50</b>. The white line is <b>45</b>. Don’t let anyone fall below it.'], ['.chs .ch', 'Each answer shows its price before you choose. This one costs <b>22 gold</b> and raises <b>Agnes’s approval by 12</b>. Tap an answer to see it happen up top. Nothing is final until you tap “Seal it”.'], ['#hud', 'Your goal stays up here the whole time, with a green check while you are meeting it. Tap it if you want this tour again.']],
  nums: ['gold'], lords: ['agnes', 'crispin', 'dario'], start: () => base({ gold: 48 }), rounds: 3,
  round: (g, i) => [
    { who: 'agnes', art: 'bread', h: 'The market roof leaks', p: '“Rain in the flour, Your Highness. Rain in the fish.”', ch: [{ t: 'Pay for a new roof', ops: [['gold', -22], ['loy', 'agnes', 12]] }, { t: 'Pay for a patch', ops: [['gold', -9], ['loy', 'agnes', 3]] }, { t: 'Tell her to buy a bigger hat', ops: [['loy', 'agnes', -9]] }] },
    { who: 'crispin', art: 'bell', h: 'The great bell cracked', p: '“It rings like a dropped pan,” says the abbot.', ch: [{ t: 'Buy a new bell', ops: [['gold', -26], ['loy', 'crispin', 12]] }, { t: 'Sell the old bell for its metal', ops: [['gold', 14], ['loy', 'crispin', -10]] }, { t: 'Let it ring badly', ops: [['loy', 'crispin', -4]] }] },
    { who: 'dario', art: 'ship', h: 'The harbor needs a light', p: '“Two ships hit the rocks this month. One was mine.”', ch: [{ t: 'Build a lighthouse', ops: [['gold', -24], ['loy', 'dario', 14]] }, { t: 'Hang up some lanterns', ops: [['gold', -11], ['loy', 'dario', 3]] }, { t: 'Tax the ships that made it', ops: [['gold', 12], ['loy', 'dario', -9]] }] }][i],
  check: g => { const low = ['agnes', 'crispin', 'dario'].filter(k => g.loy[k] < 45); return g.gold >= 15 && !low.length ? [1, `You kept ${g.gold} gold, and all three stayed at 45 approval or more.`] : [0, low.length ? `${low.map(k => `${K.LORDS[k].name}’s approval fell to ${g.loy[k]}`).join(' and ')}. It had to stay at 45 or more.` : `Only ${g.gold} gold is left. You needed 15.`]; },
  keep: 'Gold buys approval. You can’t give everyone everything, so check what each answer costs and what it gives.', hint: 'Saying no costs approval. A small yes costs a little gold. You can afford one big yes, at most.' },

{ id: 'word', like: 'your credit score. Pay on time and it goes up. Miss one payment and it drops a lot.', who: 'crispin', art: 'seal', name: 'A promise is a debt', learn: 'Promise only what you can pay on the day',
  intro: '“A promise costs nothing today. That is why it is dangerous.”', gl: [{ ic: 'word', v: g => g.tally.kept + g.tally.broke + g.prom.length, need: 2, t: 'Promise 24 gold to both of them', ex: 'Lady Sunniva and Duke Alaric each want it.' }, { ic: 'gold', ok: g => g.t < 3 ? null : !g.tally.broke && g.tally.kept === 2, t: 'Pay both on time, 24 gold each', ex: 'You have 10 gold now, and 16 more comes in at the start of every season.' }], step: (g, i) => `Person ${i + 1} of 2`, subs: { gold: 'Gold, +16 a season' },
  tour: [['.rdw', 'These are the next four seasons. When you promise to pay in one, a <b>red seal</b> lands on it. That is when they come to collect.'], ['.n-gold', 'You have <b>10 gold</b> today, and <b>16 more</b> comes in every season. So by summer you will have 26. Will that be enough for the promise you make?'], ['.n-word', '<b>Your word</b> is how much people trust your promises, from 0 to 100. Pay on time and it goes up 5. Miss a payment and it falls 20.'], ['.chs .ch', 'Pick the season you will pay in. Paying sooner earns more approval, but only if the gold is there.']],
  nums: ['gold', 'word'], lords: ['sunniva', 'alaric'], road: 1, start: () => base({ gold: 10, word: 60 }), rounds: 2,
  round: (g, i) => { const p = (to, n, q, l) => ['promise', { to, res: 'gold', n, in: q, loy: l }], W = q => S4[q]; return [
    { who: 'sunniva', art: 'seal', h: 'She needs 24 gold', p: '“For the border wall. Say when, and mean it.”', ch: [1, 2].map(q => ({ t: `Promise it for ${W(q)}`, ops: [p('sunniva', 24, q, q === 1 ? 14 : 9)] })).concat([{ t: 'Say no', ops: [['loy', 'sunniva', -10]] }]) },
    { who: 'alaric', art: 'seal', h: 'He needs 24 gold too', p: '“For swords. You have already promised hers, I hear.”', ch: [1, 2, 3].map(q => ({ t: `Promise it for ${W(q)}`, ops: [p('alaric', 24, q, [0, 14, 10, 6][q])] })).concat([{ t: 'Say no', ops: [['loy', 'alaric', -10]] }]) }][i]; },
  end: g => { const log = [`Spring: you start with ${g.gold} gold.`]; for (g.t = 1; g.t <= 3; g.t++) { g.gold += 16; let l = `${S4[g.t][0].toUpperCase() + S4[g.t].slice(1)}: 16 comes in, so you have ${g.gold}.`; for (const p of g.prom.filter(p => p.due === g.t)) { const nm = K.LORDS[p.to].name; if (g.gold >= p.n) { K.keep(g, p); l += ` You pay ${nm} 24. <b>Kept.</b>`; } else { K.breakP(g, p); l += ` ${nm} comes for 24. <b class="rd">Broken.</b>`; } } log.push(l); } g.t = 3; return log; },
  check: g => g.tally.kept === 2 ? [1, 'Two promises, two payments. Your word went up both times.'] : [0, g.tally.broke ? 'You could not pay on time. A broken promise takes 20 points off “your word”.' : 'You said no. It is honest, but nobody’s wall got built.'],
  keep: 'Kept, your word goes up 5. Broken, it falls 20. The red seals up top show when each one is due.', hint: 'Count the gold on each day: 26 in summer. If you pay 24 then, what is left for autumn?' },

{ id: 'cards', like: 'hiring. You pay once to bring someone in, and they earn for you every month after.', who: 'maren', art: 'wheat', name: 'Cards that keep working', learn: 'People and buildings pay you every season',
  intro: '“Your cards are your people, your buildings and your deeds. A deed happens once. People and buildings go on working long after you forget them.”', target: 66, gl: [{ k: 'grain', t: 'Grain: GOAL after 3 seasons', ex: 'You start with 12, and the city eats 8 every season.' }],
  tour: [['.gr0', 'You have <b>12 grain</b>. Get to <b>66</b> in three seasons. The city eats <b>8</b> every season, so standing still is not enough.'], ['.hand', 'These are your cards. The strip on top is the <b>price</b>. Tap a card to read it. A dark card costs more than you have.'], ['.sls', 'You get <b>three plays</b> a season. Each card uses one, unless it says “Takes no play”.'], ['.tbl', 'This is your table. People you play sit here and work for you <b>every season</b>, so the early ones pay the most.'], ['.fc', 'This says what will change when you end the season. It updates as you play cards.'], ['.mapw', 'And this is your kingdom. You don’t need it yet. The next lesson uses the map.']],
  nums: ['gold', 'grain', 'timber', 'iron'], lords: [], cards: 1, start: () => deck({ gold: 9, grain: 12, timber: 4 }, ['mill', 'miller', 'cart', 'trade']), hands: [0, ['seed', 'miller', 'mill', 'cart'], ['seed', 'barn', 'trade', 'mill']], base: () => [['grain', -8]],
  check: (g, T) => g.grain >= T ? [1, `${g.grain} grain. The mice are very pleased too.`] : [0, `${g.grain} grain. You needed ${T}.`],
  keep: 'You have three plays a season, and cards that let you draw don’t use one. So play the cards that will work longest first.', hint: 'A card played in spring pays three times. What could you sell today to afford both the person and the building? If you did that and still came up short, play a card that draws more cards. It takes no play.' },

{ id: 'map', like: 'raising your prices. It works today, until customers start to leave.', who: 'dario', art: 'coin', name: 'Squeeze or grow', learn: 'Some cards ask for a land',
  intro: '“You can shake a tree once, or you can water it. I sell both kinds of fruit.”', target: 74, gl: [{ k: 'gold', t: 'Gold: GOAL after 3 seasons', ex: 'You start with 6.' }, { l: K.IDS, need: 48, t: 'Approval: all six at 48 or more', ex: 'Each lord rules one land. Taxing a land lowers its lord’s approval of you.' }],
  tour: [['.ll', 'Six lords, one for each land, and their approval of you. The <b>shield</b> matches the land on the map. The white line is <b>48</b>. Dario is at <b>47</b>, so he starts just under it.'], ['.mapw', 'Some cards ask you to pick a land on this map. A <b>Tax Rider</b> takes gold and lowers that lord’s approval. A <b>Royal Gift</b> raises it.'], ['.mh', 'Dario’s land, <b>Saltmouth</b>, pays you 6 gold a season if his approval is 50 or more, and only 3 if it is less.']],
  nums: ['gold', 'timber'], lords: K.IDS, cards: 1, note: 'Saltmouth pays you 6 gold a season, or 3 if Dario’s approval is under 50.', start: () => deck({ gold: 6, timber: 12, loy: { agnes: 55, alaric: 49, maren: 52, dario: 47, sunniva: 48, crispin: 53 } }, ['docks', 'tax', 'gift', 'tax']), hands: [0, ['tax', 'gift', 'tax', 'spice'], ['tax', 'tax', 'gift', 'gift']], base: g => [['gold', g.loy.dario >= 50 ? 6 : 3]],
  check: (g, T) => { const low = K.IDS.filter(k => g.loy[k] < 48); return g.gold >= T && !low.length ? [1, `${g.gold} gold, and they are all still smiling. Mostly.`] : [0, low.length ? `${low.map(k => `${K.LORDS[k].name} is at ${g.loy[k]} approval`).join(' and ')}. Everyone had to be at 48 or more.` : `${g.gold} gold. You needed ${T}.`]; },
  keep: 'A lord whose approval is 50 or more pays you in full. Under 50, you get half. Tax the lords with approval to spare.', hint: 'Dario’s approval is 47. At 50 he pays in full, so he needs only 3 more. And a building you make early pays three times.' },

{ id: 'judge', like: 'asking for the one thing only the real owner would know.', who: 'agnes', art: 'scales', name: 'Who is lying?', learn: 'Pick the test only the honest one can pass',
  intro: '“They will both cry. Ignore the crying. Ask what only the true owner could know.”', mini: 'judge', gl: [{ ic: 'clue', t: 'Try two tests, then pick who tells the truth' }], step: () => 'One case',
  tour: [['.two', 'Both of them say the sword is theirs. One is lying.'], ['.tests', 'You can try <b>two</b> of these tests. Pick the ones that only the real owner would pass. Then tap the person you believe.']],
  nums: [], lords: [], start: () => base({ cases: ['sword', 'sword'], t: 4, r: (Math.random() * 1e9) | 0, claim2: ['dario', 'sunniva', 'crispin'][Math.floor(Math.random() * 3)], foePlan: [Math.random(), .3, .2] }),
  check: g => g.tally.just ? [1, 'The city trusts a fair judge.'] : [0, 'The liar walked out with the sword.'], keep: 'Some tests prove nothing, because anyone could pass them. Two cases come to you in every reign.', hint: 'One of them is left-handed. Which tests would show it?' },

{ id: 'evening', like: 'doing jobs in the right order. Paint first, then bring in the furniture.', who: 'alaric', art: 'sword', name: 'One evening, five cards', learn: 'The order you play them changes everything',
  intro: '“Five plays tonight instead of three. Same five cards, two generals. One gets a parade. The other gets an army. The difference is the order.”', target: 565, gl: [{ k: 'men', t: 'Soldiers: GOAL before this season ends', ex: 'You start with 100, and this lesson is one season long.' }],
  tour: [['.gr0', 'You have <b>100 soldiers</b>. Get to <b>565</b> before you end this season. There is no second season.'], ['.sls', 'You have <b>five plays</b> this time, enough to play all five cards.'], ['.hand', 'Read all five cards before you play one. Some get stronger when others are already down, so the <b>order</b> matters.']],
  nums: ['gold', 'iron', 'men'], lords: [], cards: 1, start: () => Object.assign(deck({ gold: 10, iron: 6, men: 100 }, ['levy', 'guard', 'drill', 'chest', 'drum']), { seals: 5 }), hands: [0],
  check: (g, T) => g.men >= T ? [1, `${g.men} soldiers out of five cards. “Hm,” says your uncle.`] : [0, `${g.men} soldiers. You needed ${T}.`],
  keep: 'Cards of the same color belong to one family, called a house, and they help each other. First the person who adds to every card, then the ones that pay, and the big one last.', hint: 'Who gets better when somebody else is already at the table? What gets better the later you play it?' },

{ id: 'hearts', like: 'asking friends to help you move. Good friends all show up. So-so friends send half.', who: 'sunniva', art: 'cup', name: 'Who will come?', learn: 'How a lord’s approval decides how many fighters come',
  intro: '“When Vorland comes, I count who stands next to me. Nothing else counts.”', gl: [{ ic: 'men', v: g => K.comes(g), need: 900, t: 'Fighters: get 900 to come' }, { l: ['alaric', 'maren', 'dario', 'sunniva', 'crispin'], marks: [35, 50], t: 'Approval: 50 sends all, 35 sends half', ex: 'Each lord has fighters of their own. Under 35, they send nobody. You have three visits, and each adds 12 approval.' }], step: (g, i) => `Visit ${i + 1} of 3`,
  tour: [['.ll', 'Each lord’s approval, with <b>two lines</b>. At the second line, <b>50</b>, a lord sends all their fighters. At the first, <b>35</b>, they send half. Under 35, nobody comes.'], ['.gr0', 'This counts who would come today. Get it to <b>900</b>.'], ['.chs', 'You can visit three times. A visit adds <b>12 approval</b>. The fighters written here are all that lord has.']],
  nums: [], lords: ['alaric', 'maren', 'dario', 'sunniva', 'crispin'], fighters: 1, start: () => base({ gold: 60, loy: { alaric: 41, maren: 30, dario: 47, sunniva: 38, crispin: 20 } }), rounds: 3,
  round: (g, i) => ({ who: 'sunniva', art: 'cup', h: `Visit ${i + 1} of 3`, p: 'Pick a lord to visit. It raises that lord’s approval by 12.', ch: ['alaric', 'maren', 'dario', 'sunniva', 'crispin'].map(k => ({ t: `${K.LORDS[k].land}: ${K.LORDS[k].host} fighters`, ops: [['loy', k, 12]], who: k })) }),
  check: g => K.comes(g) >= 900 ? [1, `${K.comes(g)} fighters. That is an army.`] : [0, `${K.comes(g)} fighters. You needed 900.`],
  keep: 'A lord at 49 approval sends half. At 50, all of them. Spend your visits on lords who are just under a line.', hint: 'Whose approval would cross 50 with 12 more? Which of those has the most fighters?' },

{ id: 'owe', like: 'a credit card. It is worth it when the thing earns before the bill arrives.', who: 'dario', art: 'seal', name: 'Pay with your word', learn: 'Get a card now, and pay for it later',
  intro: '“Why wait until you can afford it? Take it today. Sign here. I do so love it when you sign here.”', target: 95, gl: [{ k: 'gold', t: 'Gold: GOAL after 4 seasons', ex: 'You start with 3, and 5 more comes in every season.' }, { ic: 'word', ok: g => !g.tally.broke, t: 'Pay every promise on its day' }],
  tour: [['.hand', 'You can’t afford these today. Tap one and choose <b>Pay with your word</b>: you get the card now and pay later.'], ['.rdw', 'A red seal lands on the season when the bill arrives, <b>two seasons later</b>, and it costs about a quarter more. The card has to earn that much before then.']],
  nums: ['gold', 'grain', 'timber', 'word'], lords: [], road: 1, cards: 1, note: 'One promise a season.', start: () => Object.assign(deck({ gold: 3, timber: 2, grain: 20, word: 60 }, ['docks', 'harbor', 'spice']), { lessonEnd: 4 }), hands: [0, ['orchard', 'cart', 'trade'], ['harbor', 'cart', 'spice'], ['trade', 'spice', 'cart']], base: () => [['gold', 5]],
  check: (g, T) => g.tally.broke ? [0, 'Somebody came to collect, and you did not have it. A broken promise takes 20 points off “your word”.'] : g.gold >= T ? [1, `${g.gold} gold, and you started with 3.`] : [0, `${g.gold} gold. You needed ${T}.`],
  keep: 'On your word a card costs about a quarter more, two seasons later. It is worth it for a card that earns before the day comes.', hint: 'A building you promise for in spring has already paid twice by autumn. A Supply Cart brings timber to pay for it.' },

{ id: 'plan', like: 'a rival store that puts next week’s sale in its window. You have time to answer.', who: 'sunniva', art: 'wolf', name: 'She tells you first', learn: 'Stop Queen Ragna with the right house, or ride',
  intro: '“The Queen of Vorland always says what she will do. She enjoys watching you run.”', target: 20, gl: [{ ic: 'foe', v: g => g.foiled + (g.plot && g.plot.off ? 1 : 0), need: 3, t: 'Stop all 3 of the Queen’s plans' }, { k: 'gold', t: 'Gold: have GOAL left at the end', ex: 'She makes one plan a season, and tells you what stops it.' }],
  tour: [['.plot', 'This is what Queen Ragna will do when the season ends, and <b>what stops it</b>. Any one of those is enough.'], ['.hand', 'Every card belongs to a house, shown by its color. A <b>green Goldenrye</b> card stops a plan against Goldenrye.'], ['.mapw', 'Or tap a land here to <b>ride there</b> yourself. It costs 6 gold, and you can ride once a season.']],
  nums: ['gold', 'grain', 'timber'], lords: K.IDS, cards: 1, ride: 1, start: () => Object.assign(deck({ gold: 16, grain: 14, timber: 7, red: 'crown', clueAt: [] }, ['trade', 'scout', 'feast', 'pilgrim']), { plot: { id: 'barns', off: 0 } }), hands: [0, ['ambush', 'gift', 'spice', 'bless'], ['pilgrim', 'seed', 'docks', 'gift']], plots: ['barns', 'pirate', 'lies'], base: () => [],
  check: (g, T) => g.foiled < 3 ? [0, `You stopped ${g.foiled} of her 3 plans.`] : g.gold >= T ? [1, 'Three plans, three failures. She has started throwing things.'] : [0, `You stopped her, but only ${g.gold} gold is left. You needed ${T}.`],
  keep: 'Her plan names a land. Play any card from that land’s house, send a Royal Gift there, or ride there. One is enough.', hint: 'A ride costs 6 gold. When does a card do the same job for less?' },

{ id: 'battle', like: 'a best-of-three series. You don’t need to win every game.', who: 'alaric', art: 'sword', name: 'Two fields out of three', learn: 'Win where it matters, lose where it doesn’t',
  intro: '“Beginners try to win everywhere. I let them. Then I take the other two fields.”', mini: 'battle', gl: [{ ic: 'men', t: 'Win two of the three fields', ex: 'It is a practice battle. Your uncle plays Vorland.' }], step: () => 'One battle',
  tour: [['#main .fl', 'This is one of <b>three fields</b>, with how many fighters your uncle put there. Bring more than that to <b>two</b> of the three.'], ['.camp', 'These are your fighters, one banner for each group. Tap a banner, then tap the field you want it on.']],
  nums: [], lords: [], start: () => base({ t: 10, men: 300, foe: 1900, foePlan: [.46, .32, .22], built: { sunniva: 1 }, word: 50, loy: { crispin: 20, maren: 60, dario: 60, alaric: 30, sunniva: 60, agnes: 60 } }),
  check: g => g.over === 'won' ? [1, '“Hm,” says your uncle. It is the nicest thing he has ever said.'] : [0, 'You spread out, and he didn’t.'], keep: 'Give up the strongest field. Send each land where it fights best, for 30% more.', hint: 'He has the most on the hill. Leave it empty.' },

{ id: 'peace', like: 'haggling over a car. Find out what the seller really needs.', who: 'halvard', art: 'axe', name: 'What peace costs', learn: 'Find out what she wants, not what you’d want',
  intro: 'Halvard, envoy of Vorland, pours his own wine. “My Queen will never tell you what she wants. She will let you work it out.”', mini: 'scales', gl: [{ ic: 'peace', t: 'Offer enough to fill the gold pan', ex: 'You have three tries. She wants some things far more than others.' }], step: () => 'Three tries',
  tour: [['.hints', 'Two clues about what the Queen <b>wants</b> and what she has <b>plenty</b> of.'], ['.terms', 'Tap the things you will offer her. The pan sinks more for what she really wants. Fill it in three tries.']],
  nums: ['gold', 'grain', 'word'], lords: ['alaric', 'dario', 'crispin'], start: () => { const g = base({ gold: 70, grain: 70, word: 70, r: (Math.random() * 1e9) | 0 }), w = K.shuffle(g, [30, 26, 16, 14, 7, 5]); K.TERMS.forEach((t, i) => g.worth[t.id] = w[i]); return g; },
  check: g => g.tally.talk ? [1, 'You heard what she didn’t say.'] : [0, 'She left the table. In a real reign she comes back in two seasons.'], keep: 'The two clues tell you what she wants and what she doesn’t. Peace at 100 stops the war.', hint: 'Start with what the clues point to. Skip anything she already has plenty of.' },

{ id: 'ring', like: 'twenty questions. A good question rules out half the answers.', who: 'father', art: 'ring', name: 'The feast game', learn: 'Cross out who it can’t be',
  intro: '“One of my five lords has my ring in a pocket. I play this at every feast. Three questions, then a name.”', deduce: 1, gl: [{ ic: 'clue', t: 'Name the lord who has your father’s ring' }], step: g => `${3 - g.clues.length} question${g.clues.length === 2 ? '' : 's'} left`,
  tour: [['.qs', 'You can ask <b>three</b> of these four questions. Each answer crosses out lords who don’t fit.'], ['#main .chs', 'The five lords, and what you know about each. When only one still fits, tap that name.']],
  nums: [], lords: [], start: () => { const g = base({ r: (Math.random() * 1e9) | 0 }); g.traitor = K.SUSPECTS[Math.floor(Math.random() * 5)]; g.flags = {}; g.clues = []; return g; },
  check: (g, x) => x === g.traitor ? [1, 'Your father laughs until he coughs. “You’re ready,” he says.'] : [0, `It was ${K.LORDS[g.traitor].name}. Your father shows you the ring and grins.`], keep: 'Every answer rules somebody out. One day the question will be bigger than a ring.', hint: 'Ask the question that splits the names left in half.' }
];
K.comes = g => K.SUSPECTS.reduce((s, k) => s + (g.loy[k] >= 50 ? K.LORDS[k].host : g.loy[k] >= 35 ? K.LORDS[k].host / 2 : 0), 0);
// the rules of a lesson round: run one choice, then let the season turn if the lesson has seasons
K.lessonOps = (g, x) => { for (const o of x.ops) if (o[0] === 'proj') g.proj.push({ k: o[1], at: g.t + 2 }); else K.apply(g, [o]); return g; };
K.lessonLock = (g, x) => x.lock || K.locked(g, x.ops.filter(o => o[0] !== 'proj'));
K.lessonStep = (L, g, i, c) => { const x = L.round(g, i).ch[c]; K.lessonOps(g, x); if (L.tick) L.tick(g, i); return g; };

// a season of a card lesson: the table works, debts are paid or broken, the Queen does what she said, new cards come
K.lessonTurn = (L, g, turn) => {
  const log = [], o = { gold: [], grain: [], timber: [], iron: [], men: [] }, b = clone(g); K.deckIncome(g, o); for (const k in o) g[k] += K.sum(o[k]); K.deckSeason(g); if (L.base) K.apply(g, L.base(g)); g.t++;
  g.later = g.later.filter(l => { if (l.at > g.t) return true; K.apply(g, l.a); return false; });
  for (const p of g.prom.filter(p => p.due <= g.t)) { if (g[p.res] >= p.n) { K.keep(g, p); log.push(`You paid ${K.promName(p)}. Promise kept.`); } else { K.breakP(g, p); log.push(`<b class="rd">You could not pay ${K.promName(p)}. Promise broken.</b>`); } }
  if (g.plot) { if (g.plot.off) g.foiled++; log.push(...K.plotEnd(g).map(x => x.text)); }
  g.lastTurn = K.diff(b, g); g.hand = (L.hands[turn + 1] || []).slice(); g.played = []; g.errand = 0; g.owed = 0; g.seals = K.SEALS; g.plot = L.plots && L.plots[turn + 1] ? { id: L.plots[turn + 1], off: 0 } : null; return log;
};
for (const L of K.SCHOOL) for (const x of L.gl) { x.t = x.t.replace('GOAL', L.target); if (x.k && !x.need) x.need = L.target; }
// where a goal stands right now: the number to show and whether it is met
K.goalNow = (x, g) => x.l ? { ok: !x.need ? null : x.l.every(k => g.loy[k] >= x.need), low: x.need ? x.l.filter(k => g.loy[k] < x.need) : [] } : x.k || x.v ? (v => ({ v, ok: v >= x.need, left: x.need - v }))(x.k ? g[x.k] : x.v(g)) : { ok: x.ok ? x.ok(g) : null };
if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = K; return; }

// ---- the screens
const A = K.App, KEY = 'kingsword_school', snd = K.snd, n = v => Math.round(v).toLocaleString('en-US');
K.P.father = { skin: '#eebd98', sh: '#cc9068', hair: '#f3efe6', hs: '#c9c2b2', w: 32, j: 25, robe: '#8e1026', r2: '#640618', back: 'swept', front: 'swept', beard: 'big', hat: 'crown', brow: '#c9c2b2', old: 1, collar: 'ermine' };
const NAME = { father: 'The old King', halvard: 'Halvard of Vorland' }, ROLE = { father: 'your father', halvard: 'the Queen’s envoy' };
const nm = k => K.LORDS[k] ? K.LORDS[k].name : NAME[k], rl = k => K.LORDS[k] ? K.LORDS[k].role : ROLE[k];
const rec = () => A.get(KEY) || { done: {} }, put = r => A.put(KEY, r);
const title = () => A.title === 'Queen' ? 'Princess' : 'Prince';
let L = null, g = null, i = 0, x = null, tries = 0, asked = [];
const gIc = x => x.l ? K.faceSvg(60, 24) : K.ic(x.k || x.ic, 24), stepOf = () => L.step ? L.step(g, Math.min(i, (L.rounds || 1) - 1)) : L.cards ? (L.hands.length > 1 ? `Season ${Math.min(A.turn + 1, L.hands.length)} of ${L.hands.length}` : 'One season') : '';
// one line of the goal: what it is, where it stands and whether it is met
const goalRow = (x, k, q, end) => { const s = K.goalNow(x, q), nmS = z => z.map(k => K.short(k)).join(', '); return `<div class="gr gr${k}${s.ok ? ' ok' : ''}">${gIc(x)}<span>${x.t}</span>${s.v != null ? `<b>${n(s.v)}</b>` : ''}<em>${s.ok == null || (x.l && !x.need) ? '' : s.ok ? '✓' : s.v != null ? (end ? '✗' : `${n(s.left)} to go`) : s.low && s.low.length ? (s.low.length > 2 ? `${s.low.length} too low` : `${nmS(s.low)} too low`) : '✗'}</em></div>`; };
const scene = (who, m, art, tall) => `<div class="scene${tall ? ' tall' : ''}">${K.hall(who, m, art, g ? g.t : 0)}<div class="name"><b>${nm(who)}</b><span>${rl(who)}</span></div></div>`;
for (const l of K.SCHOOL) if (l.cards) { l.turnName = (g, t) => l.hands.length > 1 ? `Season ${t + 1} of ${l.hands.length}` : 'One season'; l.turnText = (g, t) => `${l.note ? l.note + ' ' : ''}${g.seals ? `You can play ${g.seals} ${l.hands.length > 1 && g.seals < 3 ? 'more ' : ''}card${g.seals > 1 ? 's' : ''}${l.ride && !g.errand ? ' and ride to one land' : ''}.` : l.ride && !g.errand ? 'No plays left, but you can still ride.' : 'No plays left. End the season.'}`; }
// the way out of the lessons, in the same corner on every lesson screen
const topBar = (act, label, mid) => `<div class="bar1"><button class="ib" data-act="${act}" aria-label="${label}"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 4l-8 8 8 8" stroke="currentColor" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${mid}<button class="sty" data-act="story">Start the story</button><span id="sndTop"></span></div>`;
const Sch = K.School = {
  count: () => Object.keys(rec().done).length, all: () => Sch.count() >= K.SCHOOL.length,
  list() {
    A.les = null; A.g = null; L = g = null; const d = rec().done, nx = K.SCHOOL.findIndex(l => !d[l.id]);
    K.show('school', `<div class="schd">${K.head('father', 1, 92)}<div><h2>The King’s lessons</h2><p>${nx < 0 ? 'You know every trick he knew.' : nx === 0 ? 'Your father has one year to teach you everything. Each lesson takes a minute or two.' : `${Sch.count()} of ${K.SCHOOL.length} learned. Play them in any order.`}</p></div></div>
    ${K.SCHOOL.map((l, k) => `<button class="lsn${k === nx ? ' nx' : ''}${d[l.id] ? ' dn' : ''}" data-act="les" data-v="${l.id}">${K.head(l.who, d[l.id] ? 1 : 0, 50)}<span><b>${l.name}</b><em>${l.learn}</em></span>${d[l.id] ? `<i class="dn2">${d[l.id] > 1 ? K.motif('crown', 30) + 'First try' : '<u>✓</u>Learned'}</i>` : ''}</button>`).join('')}`,
    (nx < 0 ? K.btn('Take the crown', 'crown', 'gold') : K.btn(nx ? 'Next lesson' : 'First lesson', 'les', 'gold', K.SCHOOL[nx].id)) + K.btn('Home', 'title', 'line'));
  },
  open(id) { L = K.SCHOOL.find(l => l.id === id); tries = 0; Sch.begin(1); },
  begin(first) {
    g = L.start(); i = 0; x = null; asked = []; A.g = g; A.les = L; A.sel = null; g.title = title();
    if (first) return K.show('lintro', `${scene(L.who, 0, L.art, 1)}<div class="say"><h2>${L.name}</h2><p>${L.intro}</p><p class="like"><b>Think of it as</b> ${L.like}</p></div><div class="goal gl2"><b>Your goal</b>${L.gl.map(x => `<p>${gIc(x)}<span><b>${x.t}.</b>${x.ex ? ` ${x.ex}` : ''}</span></p>`).join('')}</div>`, K.btn('Begin', 'lgo', 'gold') + K.btn('All lessons', 'school', 'line'));
    Sch.play();
  },
  play() { Sch.go(); if (L.tour && !(rec().toured || {})[L.id]) { const q = rec(); (q.toured = q.toured || {})[L.id] = 1; put(q); K.tour(L.tour, L.who); } },
  go() { if (L.cards) { A.turn = 0; A.land = null; K.tableReset(); return K.table(); } if (L.mini === 'judge') return K.Mini.judge(); if (L.mini === 'battle') return K.Mini.battle(null); if (L.mini === 'scales') return K.Mini.scales(); if (L.deduce) return Sch.ask(); Sch.round(); },
  round() {
    const R = L.round(g, i), pv = x != null ? K.lessonOps(clone(g), R.ch[x]) : null, y = document.getElementById('main').scrollTop, same = A.scr === 'lround' && x != null;
    K.show('lround', `${L.map ? `<div class="mapw sm">${K.map(g, L.map, pv)}</div>` : scene(R.who, K.LORDS[R.who] ? (g.loy[R.who] >= 58 ? 1 : g.loy[R.who] < 42 ? -1 : 0) : 0, R.art)}<div class="say"><h2>${R.h}</h2><p>${R.p}</p></div>
    <div class="chs">${R.ch.map((c, k) => { const l = K.lessonLock(g, c); return `<button class="ch${x === k ? ' on' : ''}${c.who ? ' hw2' : ''}" data-act="lch" data-v="${k}" ${l ? 'aria-disabled="true"' : ''}>${c.who ? K.shield(c.who, 28) : ''}<span><b>${c.t}</b>${c.extra ? `<em>${c.extra}</em>` : ''}<span class="cs">${l ? `<span class="chip n">${l}</span>` : K.chips(K.diff(g, K.lessonOps(clone(g), c)), g)}</span></span></button>`; }).join('')}</div>`, K.btn(x == null ? 'Tap a choice' : 'Seal it', 'lseal', 'gold seal', '', x == null));
    if (same) document.getElementById('main').scrollTop = y; if (pv) K.hud(pv);
  },
  pick(v) { if (K.lessonLock(g, L.round(g, i).ch[v])) return snd('bad'); x = +v; snd('pick'); Sch.round(); },
  seal() { if (x == null) return; K.lessonStep(L, g, i, x); x = null; i++; K.stamp(); setTimeout(() => { if (!A.les) return; if (i < L.rounds) Sch.round(); else Sch.done(L.end ? L.end(g) : []); }, 480); },
  // the feast game: ask, cross out, name
  ask() {
    const left = K.SUSPECTS.filter(k => K.fits(g, k)), can = g.clues.length < 3;
    K.show('lask', `<div class="say top"><h2>Who has the ring?</h2><p>${can ? `${['Three questions', 'Two more questions', 'One more question'][g.clues.length]}. Or tap a name when you are sure.` : 'No more questions. Tap a name.'}</p></div><div class="qs">${K.CLUES.map((c, k) => `<button class="ts${g.clues.includes(k) ? ' used' : ''}" data-act="lq" data-v="${k}" ${g.clues.includes(k) || !can ? 'disabled' : ''}><b>${['Left-handed?', 'At last night’s feast?', 'Green wax or red?', 'In debt?'][k]}</b>${g.clues.includes(k) ? `<span>${[['Right-handed', 'Left-handed'], ['Not at the feast', 'At the feast'], ['Red wax', 'Green wax'], ['Owes nobody', 'Deep in debt']][k][K.LORDS[g.traitor].bits[k]]}</span>` : ''}</button>`).join('')}</div>
    <div class="chs">${K.SUSPECTS.map(k => { const ok = left.includes(k), b = K.bits(g, k); return `<button class="ch hw2${x === k ? ' on' : ''}${ok ? '' : ' gone'}" data-act="lname" data-v="${k}">${K.head(k, 0, 44)}<span><b>${K.LORDS[k].name}</b><em>${[b[0] ? 'left-handed' : 'right-handed', b[1] ? 'at the feast' : 'not at the feast', b[2] ? 'green wax' : 'red wax', b[3] ? 'in debt' : 'no debts'].map((t, q) => g.clues.includes(q) ? (b[q] === K.bits(g, g.traitor)[q] ? `<mark>${t}</mark>` : `<s>${t}</s>`) : t).join(', ')}</em></span></button>`; }).join('')}</div>`, K.btn(x ? `It is ${K.LORDS[x].name}` : 'Ask, or tap a name', 'lring', 'gold seal', '', !x));
  },
  done(log, ans) {
    const [ok, line] = L.check(g, L.target || ans), r = rec(), F = r.lost = r.lost || {}; tries++; if (!ok) { F[L.id] = 1; put(r); } else if (F[L.id]) tries = Math.max(2, tries); if (ok) { r.done[L.id] = Math.max(r.done[L.id] || 0, tries === 1 ? 2 : 1); put(r); } A.g = g; const nx = K.SCHOOL.find(l => !r.done[l.id]);
    A.lesOver = 1; if (ok && L.id === 'ring') A.feast = 1;
    K.show('lend', `${scene(L.who, ok ? 1 : -1, L.art, 1)}<div class="say"><h2>${ok ? (tries === 1 ? 'Solved on the first try' : 'You have it') : 'Not yet'}</h2><p>${line}</p></div><div class="gpan end">${L.gl.map((x, k) => goalRow(x, k, g, 1)).join('')}</div>${log && log.length ? `<div class="llog">${log.map(t => `<p>${t}</p>`).join('')}</div>` : ''}<div class="goal">${K.motif(ok ? 'crown' : 'eye', 34)}<p><b>${ok ? 'Remember:' : 'Think about this:'}</b> ${ok ? L.keep : L.hint}</p></div>`,
      ok ? (A.feast ? K.btn('Go on', 'lfeast', 'gold') : K.btn(nx ? 'Next lesson' : 'All lessons', nx ? 'les' : 'school', 'gold', nx ? nx.id : '')) + (A.feast ? '' : K.btn('All lessons', 'school', 'line')) : K.btn('Try again', 'lagain', 'gold') + K.btn('All lessons', 'school', 'line'));
    snd(ok ? 'win' : 'bad'); if (ok && K.rateAsk) K.rateAsk('lend');
  },
  route() { if (L.cards) { A.land = null; return K.table(); } Sch.done([]); }, // a hands-on part has ended
  endTurn() { const log = K.lessonTurn(L, g, A.turn); A.turn++; K.tableReset(); if (A.turn >= L.hands.length) return Sch.done(log); snd('bell'); K.table(); K.toast(`<b>${S4[(A.turn + 3) % 4][0].toUpperCase() + S4[(A.turn + 3) % 4].slice(1)} is over</b><span class="cs">${K.chips(g.lastTurn, g)}</span>${log.length ? `<em>${log[log.length - 1]}</em>` : ''}`); },
  feast() { A.feast = 0; A.les = null; A.g = null; const n = K.SCHOOL.length - Sch.count(); K.show('lfeast', `<div class="scene tall">${K.hall('father', 0, 'cup', 3)}<div class="name"><b>The old King</b><span>your father</span></div></div><div class="say"><h2>He lifts his cup to you</h2><p>“To the next one,” he says, and drinks. Then he looks at the cup for a long time.</p><p>By morning every bell in the city is ringing.</p></div>${n ? `<div class="goal">${K.motif('letter', 34)}<p>He left ${n} lesson${n > 1 ? 's' : ''} you haven’t played. You can still learn ${n > 1 ? 'them' : 'it'} first.</p></div>` : ''}`, K.btn('Take the crown', 'crown', 'gold') + (n ? K.btn('All lessons', 'school', 'line') : '')); snd('bell'); },
  // the bar at the top while a lesson runs
  hud(pv) {
    const h = document.getElementById('hud'), q = pv || g, scr = A.scr; h.classList.remove('slim'); h.classList.toggle('hide', scr === 'lfeast'); if (scr === 'lfeast') return;
    if (['lintro', 'lend', 'school'].includes(scr)) { h.innerHTML = topBar(scr === 'school' ? 'title' : 'school', scr === 'school' ? 'Home screen' : 'Back to all lessons', `<p class="task">${scr === 'school' ? 'Lessons' : `Lesson ${K.SCHOOL.indexOf(L) + 1} of ${K.SCHOOL.length}`}</p>`); return root.WSSound.paint(); }
    const nums = L.nums, d = k => Math.round(q[k] - g[k]), sg = v => (v > 0 ? '+' : '−') + n(Math.abs(v)), T = { gold: 'Gold', grain: 'Grain', timber: 'Timber', iron: 'Iron', men: 'Soldiers', word: 'Your word' }, quiet = ['battle', 'fight', 'judge'].includes(scr);
    let road = ''; if (L.road) for (let t = 0; t < 4; t++) road += `<i class="s${t}${t === (L.cards ? g.t : 0) ? ' now' : ''}">${q.prom.some(p => p.due === t) ? `<b class="due">${q.prom.filter(p => p.due === t).length > 1 ? 2 : ''}</b>` : ''}</i>`;
    const inGoal = L.gl.map(x => x.k), rest = nums.filter(k => !inGoal.includes(k)), gLords = L.gl.find(x => x.l), mk = gLords ? gLords.marks || [gLords.need] : [];
    const row = L.lords.length && !quiet ? `<div class="lords ll" style="grid-template-columns:repeat(${L.lords.length},1fr)">${L.lords.map(k => { const v = q.loy[k] - g.loy[k], low = gLords && gLords.need && q.loy[k] < gLords.need; return `<div class="${v ? (v > 0 ? 'up' : 'dn') : ''}${low ? ' low' : ''}">${L.cards ? K.shield(k, 19) : K.faceSvg(q.loy[k], 20)}<b>${q.loy[k]}</b><u class="apb"><i style="width:${q.loy[k]}%"></i>${mk.map(m => `<s style="left:${m}%"></s>`).join('')}</u><small>${v ? `${K.short(k)} ${sg(v)}` : K.short(k)}</small></div>`; }).join('')}</div>` : '';
    h.innerHTML = `${topBar('school', 'Back to all lessons', `<p class="task two">Your goal<em>${stepOf()}</em></p>`)}
    <button class="gpan" data-act="goal" aria-label="Your goal. Tap to see it explained">${L.gl.map((x, k) => goalRow(x, k, q) + (x.l ? row : '')).join('')}</button>${gLords || !row ? '' : `<p class="cap">Approval: how much each lord likes you, out of 100</p>${row}`}
    ${road ? `<div class="rdw"><div class="road lr"><span class="rd">${road}</span></div><div class="rl"><span>spring</span><span>summer</span><span>autumn</span><span>winter</span></div></div>` : ''}
    ${rest.length && !quiet ? `<div class="nums" style="grid-template-columns:repeat(${rest.length},1fr)">${rest.map(k => `<div class="num n-${k}${d(k) ? (d(k) > 0 ? ' up' : ' dn') : ''}">${K.ic(k, 23)}<b>${n(q[k])}</b><small>${d(k) ? sg(d(k)) : (L.subs || {})[k] || T[k]}</small></div>`).join('')}</div>` : ''}`;
    root.WSSound.paint(); if (K.refit) K.refit();
  }
};
// a pointing finger: dims the screen, rings the exact spot a sentence is about, and says it there
let T = null;
K.tour = (steps, who) => { K.tourEnd(); T = { s: steps.filter(x => document.querySelector(x[0])), i: 0, who }; if (T.s.length) drawTour(); else T = null; };
K.tourEnd = () => { const e = document.getElementById('tour'), on = !!e; if (e) e.remove(); T = null; return on; };
function drawTour() {
  const app = document.getElementById('app'), [sel, text] = T.s[T.i], el = document.querySelector(sel); if (!el) return K.tourEnd(); if (document.getElementById('main').contains(el)) el.scrollIntoView({ block: 'nearest' });
  let e = document.getElementById('tour'); if (!e) { e = document.createElement('div'); e.id = 'tour'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); app.appendChild(e); }
  const a = app.getBoundingClientRect(), b = el.getBoundingClientRect(), top = Math.max(2, b.top - a.top - 4), bot = Math.min(a.height - 2, b.bottom - a.top + 4), lf = Math.max(2, b.left - a.left - 4), rt = Math.min(a.width - 2, b.right - a.left + 4), last = T.i === T.s.length - 1, below = a.height - bot > top;
  e.innerHTML = `<div class="tring" style="top:${top}px;left:${lf}px;width:${rt - lf}px;height:${bot - top}px"></div><div class="bub" style="${below ? `top:${bot + 14}px` : `bottom:${a.height - top + 14}px`}"><div class="bb">${K.head(T.who, 1, 46)}<p>${text}</p></div><div class="bt"><span>${T.i + 1} of ${T.s.length}</span>${last ? '' : K.btn('Skip', 'tskip', 'line')}${K.btn(last ? 'Got it' : 'Next', 'tnext', 'gold')}</div></div>`;
}
addEventListener('resize', () => T && drawTour());
const busy = () => A.les && !['lintro', 'lend', 'lfeast', 'school'].includes(A.scr) && (i || A.turn || (L.cards && g.seals < (L.id === 'evening' ? 5 : 3)));
const quit = () => { if (busy()) { K.pop(`<h2>Leave this lesson?</h2><p>You will start it over next time.</p>${K.btn('Leave', 'school2', 'line')}`, 'Keep playing'); return true; } return false; };
K.School.quit = quit; K.School.busy = busy;
K.School.leave = () => K.pop(`<h2>Start the story now?</h2><p>The lessons you finished stay finished. You can come back to the rest from the menu at any time.</p>${K.btn('Start the story', 'story2', 'gold')}`, 'Keep learning');
Object.assign(K.ACT, { school2: () => { K.unpop(); Sch.list(); }, goal: () => L && L.tour && K.tour(L.tour, L.who), tnext: () => { if (!T) return; snd('pick'); if (++T.i >= T.s.length) K.tourEnd(); else drawTour(); }, tskip: () => K.tourEnd(), school: () => { if (quit()) return; K.unpop(); Sch.list(); }, les: v => { K.unpop(); Sch.open(v); }, lgo: () => Sch.play(), lch: v => Sch.pick(v), lseal: () => Sch.seal(), lagain: () => Sch.begin(0), lfeast: () => Sch.feast(),
  lq: v => { if (g.clues.length < 3) g.clues.push(+v); x = null; snd('pick'); Sch.ask(); }, lname: v => { x = v; snd('pick'); Sch.ask(); }, lring: () => { if (!x) return; K.stamp(); setTimeout(() => A.les && Sch.done([], x), 480); } });
})(typeof window !== 'undefined' ? window : globalThis);
