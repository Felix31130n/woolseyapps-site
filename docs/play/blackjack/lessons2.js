/* Learn Blackjack: parts 4 to 7. Aces, pairs, the table's own rules, and counting practice. Same shape as data.js. */
(function () {
'use strict';
const D = window.BD, { call, two, spot, paint, line, cs, T, who, every, order, F, PV } = D.h, BR = window.BR, { bust, shuffle, pick } = window.BJ, L = BR.LESSON;
const S17 = Object.freeze(Object.assign({}, L, { h: 0 })), LS = Object.freeze(Object.assign({}, L, { x: 1 })), rl = o => Object.assign({}, L, o), cut = R => Math.round(BR.edge(R) * 100 + 1e-7);
const cents = R => { const c = cut(R); return c >= 100 ? `$${(c / 100).toFixed(2)}` : `${c} cents`; };
const mv = (t, a, q, y, next, d, ms) => ({ k: 'move', p: t, a, q, why: y, next, d, ms, soft: 1 });
const full = (o) => Object.assign({ k: 'table', all: 1 }, o);
/* rounds for the table rules */
const kp = (n, R) => cut(R) < 0 ? `${n} pays you ${-cut(R)} cents` : cut(R) ? `${n} keeps ${cents(R)}` : `${n} keeps nothing`;
const sign = (A, B, y, o) => { if (Math.random() < .5) [A, B] = [B, A]; /* the good table isn't always on the same side */ const a = BR.edge(A) < BR.edge(B) ? 'a' : 'b'; return two('Tap the table that costs you less.', [['a', 'Table A'], ['b', 'Table B']], a, `${y} Per $100 played, ${kp('A', A)} and ${kp('B', B)}.`, Object.assign({ v: ['signs', A, B] }, o)); };
const ins = (p, d, y, o) => two('The dealer offers insurance. Tap your answer.', [['y', 'Take it'], ['n', 'No thanks']], 'n', y, Object.assign({ p, d: [d] }, o));
D.h.ins = ins; const ruleText = R => window.BP.RULE(R).map((x, i) => i ? x.replace('Blackjack pays', 'pays').replace('Dealer ', '').replace(/^N/, 'n') : x).join(', ');
/* two tables that differ in one thing (or in the payout, whatever else they offer), made new each time */
const shop = (what, o) => { const { pick } = window.BJ, any = () => rl({ d: pick([1, 2, 6, 8]), h: pick([0, 1]), das: pick([0, 1]), dbl: pick([1, 2, 3]), x: what === 'd' ? pick([0, 0, 1]) : 0 }); let A, B, y, i = 0;
  do { A = any(); if (what === 'pay') { B = Object.assign(any(), { pay: 1 }); y = '3 to 2 beats 6 to 5, whatever else the sign says.'; } else if (what === 'h') { A.h = 0; B = Object.assign({}, A, { h: 1 }); y = 'Everything else matches. Stopping on all 17s is better for you.'; } else if (what === 'd') { A.d = pick([1, 2]); B = Object.assign({}, A, { d: pick([6, 8]) }); y = 'Everything else matches, so fewer decks wins.'; } else { const k = pick(['das', 'dbl']); A[k] = 1; B = Object.assign({}, A, { [k]: k === 'das' ? 0 : 3 }); y = k === 'das' ? 'Being able to double after a split helps you.' : 'Doubling only on 10 and 11 takes good hands away from you.'; } } while ((B == null || cut(B) - cut(A) < 4) && ++i < 200); return sign(A, B, y, o); };
/* three tables, cheapest first */
const rank3 = (l, y, o) => order('Tap the tables in order, cheapest for you first.', l.map(R => ({ t: ruleText(R), v: -BR.edge(R), n: `keeps ${cents(R)} per $100` })), y, o);
/* rounds for counting */
const N = { 1: '+1', 0: '0', '-1': '−1' }, tag = (c, o) => { const v = window.BJ.val(c), a = v === 1 || v === 10 ? -1 : v <= 6 ? 1 : 0; return two('Tap what this card adds to the count.', [['1', '+1'], ['0', '0'], ['-1', '−1']], String(a), a === 1 ? 'Low cards, 2 to 6, are +1.' : a ? '10-cards and aces are −1.' : '7, 8 and 9 are 0. Let them go by.', Object.assign({ p: [c] }, o)); };
const cnt = (c, o) => Object.assign({ k: 'count', cs: cs(c) }, o);
const tru = (run, left, o) => { const a = Math.trunc(run / left), s = window.BP ? window.BP.sg : (n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0'), x = new Set([a]); for (const q of [run, a + 1, a - 1, a + 2]) if (x.size < 4) x.add(q); return two('Tap the true count.', [...x].sort((p, q) => p - q).map(n => [String(n), s(n)]), String(a), `${s(run)} shared over ${left} decks is ${s(a)} for each deck${run % left ? ', once you drop the part left over' : ''}.`, Object.assign({ v: ['tru', run, left] }, o)); };

D.PARTS.push(
{ no: 4, t: 'Aces: soft hands', d: 'One more card can’t bust you, so you can be bolder.', L: [
  { id: 'p4-1', t: 'You can’t bust these', sq: ['s20'], can: 'You know why an ace changes the whole plan.', rule: 'Never stop on soft 17 or less. Always stop on soft 20.', steps: () => [
    { c: 'An ace is a safety net', x: 'A hand with an ace counted as 11 is <b>soft</b>. If the next card is too big, the ace drops to 1. So one more card can’t bust it.', pic: ['hand', cs('Ah 6c Kd')] },
    mv(cs('Ac 6d'), 'H', 'Tap Hit. This soft 17 can’t bust.', '17 and a 10-card would be 27, so the ace dropped to 1. You still have 17.', 'Kh', '9s'),
    two('Tap what this hand is now.', [['a', 'A bust'], ['b', '15'], ['c', '25']], 'b', 'The ace drops to 1. 1 and 4 and 10 make 15.', { p: cs('Ad 4h Qs') }),
    two('Tap: could one more card bust this?', [['y', 'It could bust'], ['n', 'It’s safe']], 'n', 'Soft 16. The ace can still drop to 1.', { p: cs('5d As') }),
    { c: '17 isn’t good enough', x: 'Soft 17 wins only when the dealer busts. A free card can only help the long run, so never stand on soft 17 or less.', pic: ['bars', 's17', '9', ['H', 'S']] },
    call('s17', '9', { hint: 1 }), call('s15', T, { hint: 1 }), call('s16', '8'), call('s13', 'A'),
    { c: 'Soft 20: leave it alone', x: 'An ace and a 9 make 20. Only 21 beats it. Stand against every dealer card.', pic: ['strip', 's20'] },
    call('s20', '6'), call('s20', T), spot([['s20', '5', 'S'], ['s17', T, 'S'], ['s14', '9', 'H']], 'Soft 17 against a 10-card should hit. One card can’t bust it, and 17 rarely wins.'),
    call('s20', 'A', { prove: 1 }), call('s14', '7', { prove: 1 }), call('s17', '8', { prove: 1 })] },
  { id: 'p4-2', t: 'Ace with a 2, 3, 4 or 5', sq: ['s13', 's14', 's15', 's16'], can: 'You know when a small soft hand should double.', rule: 'Ace with 2 or 3 doubles against 5 and 6. Ace with 4 or 5 also doubles against 4.', steps: () => [
    { c: 'Ace with a 2 or 3', x: 'Double when the dealer is in the most trouble: a 5 or a 6. Otherwise hit.', pic: ['strip', 's13'] },
    call('s13', '6', { hint: 1 }), call('s14', '4', { hint: 1 }), call('s14', '5'), call('s13', '3'),
    { c: 'Why double soft 14?', x: 'It isn’t the 14 that wins. The dealer is weak, your card can’t bust you, and a doubled win counts twice.', pic: ['bars', 's14', '6', ['D', 'H']] },
    call('s14', '6'), call('s13', '9'), call('s13', '5'),
    { c: 'Ace with a 4 or 5', x: 'A little better, so start one card sooner. Double against 4, 5 and 6. Otherwise hit.', pic: ['strip', 's16'] },
    paint(['s16'], { br: 'D' }), call('s15', '4'), call('s16', '3'), call('s15', '6'),
    spot([['s15', '5', 'D'], ['s13', '4', 'D'], ['s16', '7', 'H']], 'Ace and 2 against a 4 should just hit. It doubles only against 5 and 6.'),
    call('s16', '4', { prove: 1 }), call('s14', '4', { prove: 1 }), call('s15', '2', { prove: 1 }), call('s13', '6', { prove: 1 })] },
  { id: 'p4-3', t: 'Ace and 6', sq: ['s17'], can: 'You never freeze on soft 17 again.', rule: 'Ace and 6: double against 3 to 6. Otherwise hit. Never stand.', steps: () => [
    { c: 'The one people get wrong', x: 'It says 17, so people stop. Don’t. Double it against 3, 4, 5 and 6. Hit it against everything else.', pic: ['strip', 's17'] },
    call('s17', '4', { hint: 1 }), call('s17', '2', { hint: 1 }), call('s17', '7'), call('s17', '3'),
    { c: 'Hard 17 is different', x: 'A 10 and a 7 is a <b>hard</b> 17: no ace counted as 11. That one stands. Check for the ace before you decide.', pic: ['hand', cs('Kd 7s')] },
    call(17, '5'), call('s17', '5'), call(17, T), call('s17', T), paint(['s17'], { br: 'D' }),
    call('s17', '6', { prove: 1 }), call('s17', 'A', { prove: 1 }), call(17, '6', { prove: 1 }), call('s16', '6', { prove: 1 })] },
  { id: 'p4-4', t: 'Ace and 7', sq: ['s18'], can: 'You can play the trickiest hand on the chart.', rule: 'Ace and 7: double 2 to 6, stand on 7 and 8, hit 9 and up.', steps: () => [
    { c: 'One hand, three moves', x: 'Soft 18 is the only row that uses all three. Double against 2 to 6. Stand against 7 and 8. Hit against 9, 10-card and ace.', pic: ['strip', 's18'], more: 'With three cards or more you can’t double. In the squares that say double, stand with soft 18 or 19 instead, and hit anything lower.' },
    call('s18', '5', { hint: 1 }), call('s18', '8', { hint: 1 }), call('s18', T, { hint: 1 }),
    { c: 'Hit an 18? Really?', x: 'Against a 9 or better, the dealer often lands on 19 or 20. Hitting soft 18 still loses, but it loses less.', pic: ['bars', 's18', '9', ['H', 'S']] },
    call('s18', '9'), call('s18', 'A'), call('s18', '7'), paint(['s18'], { br: 'D' }),
    spot([['s18', '3', 'D'], ['s18', T, 'S'], ['s18', '7', 'S']], 'Ace and 7 against a 10-card should hit. 18 usually isn’t enough there.'),
    call('s18', '2', { prove: 1 }), call('s18', '9', { prove: 1 }), call('s18', '8', { prove: 1 }), call('s18', '6', { prove: 1 })] },
  { id: 'p4-5', t: 'Ace and 8, and the full row', sq: ['s19'], can: 'You can play every hand with an ace.', rule: 'Ace and 8 stands, except double against a 6.', steps: () => [
    { c: 'Ace and 8: one surprise', x: '19 is a hand to keep. The single exception is a dealer’s 6, where doubling is slightly better.', pic: ['strip', 's19'], more: 'With 2 decks or more and a dealer who stops on every 17, just stand with this hand every time.' },
    call('s19', '6', { hint: 1 }), call('s19', '5'), call('s19', 'A'),
    { c: 'See the staircase', x: 'Each step up doubles sooner: 5 and 6, then from 4, then from 3, then from 2. Stopping starts at soft 18.', pic: ['chart', 'soft', 1] },
    paint(['s18', 's17', 's16', 's15', 's14', 's13'], { br: 'D' }), call('s14', '6'), call('s16', '5'), call('s18', '4'),
    ...shuffle([['s13', '4'], ['s15', '4'], ['s17', '3'], ['s18', T], ['s19', '6'], ['s20', '6']]).map(a => call(a[0], a[1], { prove: 1 }))] }] },
{ no: 5, t: 'Pairs: when to split', d: 'Turn one hand into two, or leave it alone.', L: [
  { id: 'p5-1', t: 'Aces and 8s', sq: ['p1', 'p8'], can: 'You know what a split is and the two you always make.', rule: 'Always split aces and 8s.', steps: () => [
    { c: 'One hand becomes two', x: 'With two cards of the same worth you can <b>split</b>. Each card starts its own hand, and you put a second equal bet on the new one.', pic: ['split', cs('8h 8c'), '6d', cs('3s Td')] },
    mv(cs('8d 8s'), 'P', 'Tap Split to make two hands of 8.', 'Now each 8 gets its own second card, and you play them one at a time.', null, '6c', ['H', 'S', 'D', 'P']),
    two('Tap: can you split this hand?', [['y', 'Yes'], ['n', 'No']], 'y', 'Two cards of the same worth. A pair.', { p: cs('7d 7s') }), two('Tap: can you split this hand?', [['y', 'Yes'], ['n', 'No']], 'n', '9 and 8 are worth different amounts.', { p: cs('9d 8s') }),
    two('You split. Tap how many bets you have out.', [['1', 'One'], ['2', 'Two']], '2', 'Each hand has its own bet, and each one wins or loses alone.', { p: cs('8h 8d') }),
    { c: 'Always split 8s', x: '16 is the worst total there is. Two hands starting from 8 are better against every dealer card.', pic: ['bars', 'p8', '6', ['P', 'S']] },
    call('p8', '5', { hint: 1 }), call('p8', T, { hint: 1 }), call('p8', '9'),
    { c: 'Always split aces', x: 'Together they are a poor 12. Apart, each starts from 11. The price: most tables give each split ace one card only.', pic: ['split', cs('As Ad'), '9h', cs('Kc 7h')], more: 'A 10-card on a split ace is a plain 21, not a blackjack, so it gets no bonus.' },
    call('p1', '9', { hint: 1 }), call('p1', '6'), call(16, T), call('p1', T), call('p8', 'A', { prove: 1 }), call('p1', 'A', { prove: 1 }), call('p8', '3', { prove: 1 })] },
  { id: 'p5-2', t: 'Never split 10s or 5s', sq: ['p10', 'p5'], can: 'You leave two good hands alone.', rule: '10s stay together. 5s play as a 10.', steps: () => [
    { c: 'Two 10-cards: keep them', x: '20 wins about 7 or 8 times in 10 against a weak dealer. Two hands starting from 10 do worse. Stand every time.', pic: ['bars', 'p10', '6', ['S', 'P']] },
    call('p10', '6'), call('p10', '5'), call('p10', T),
    { c: 'Two 5s are a 10', x: 'Forget they are a pair. Double against 2 to 9 and hit against a 10-card or ace, just like any 10.', pic: ['strip', 'p5'] },
    call('p5', '6', { hint: 1 }), call('p5', T), call('p5', '9'), two('Tap the best way to see two 5s.', [['a', 'A pair to split'], ['b', 'A 10']], 'b', 'Starting from 10 beats starting twice from 5.', { p: cs('5h 5c') }),
    spot([['p10', '6', 'P'], ['p5', '4', 'D'], ['p8', '7', 'P']], '20 is almost the best hand there is. Never break it up.'),
    call('p5', 'A', { prove: 1 }), call('p10', '4', { prove: 1 }), call('p5', '2', { prove: 1 }), call('p1', '7', { prove: 1 })] },
  { id: 'p5-3', t: '2s, 3s and 7s', sq: ['p2', 'p3', 'p7'], can: 'You know three pairs with one rule.', rule: '2s, 3s and 7s: split against 2 to 7. Otherwise hit.', steps: () => [
    { c: 'One rule for three pairs', x: 'Split 2s, 3s and 7s when the dealer shows 2 to 7. Against 8 and up, just hit.', pic: ['strip', 'p7'] },
    call('p7', '6', { hint: 1 }), call('p3', '7', { hint: 1 }), call('p2', '8'), call('p2', '4'),
    { c: 'Why stop at 7?', x: 'Against an 8 or higher, two hands usually means two losses. One bet at risk is enough.', pic: ['bars', 'p3', T, ['H', 'P']] },
    call('p7', T), call('p3', '9'), line('p7'), call('p7', '7'), call('p3', '2'),
    spot([['p2', '7', 'P'], ['p3', '5', 'P'], ['p7', '8', 'P']], 'Two 7s against an 8 should hit. Split them only against 2 to 7.'),
    call('p2', '2', { prove: 1 }), call('p7', '8', { prove: 1 }), call('p3', '6', { prove: 1 }), call('p2', T, { prove: 1 })] },
  { id: 'p5-4', t: '6s and 4s', sq: ['p6', 'p4'], can: 'You know the two pairs people mix up.', rule: '6s split against 2 to 6. 4s split only against 5 and 6.', steps: () => [
    { c: '6s: weak dealers only', x: 'Two 6s make 12, a poor hand. Split them against 2 to 6. Against 7 and up, hit.', pic: ['strip', 'p6'] },
    call('p6', '5', { hint: 1 }), call('p6', '7', { hint: 1 }), line('p6'), call('p6', '2'),
    { c: '4s: almost never', x: 'Two 4s make 8, a safe start. Split only against 5 and 6, the two weakest dealers. Otherwise hit.', pic: ['strip', 'p4'], more: 'If the table doesn’t let you double after a split, never split 4s. If you aren’t sure, ask the dealer.' },
    call('p4', '6', { hint: 1 }), call('p4', '4'), call('p4', '9'), call('p4', '5'), paint(['p6', 'p4'], { br: 'P' }),
    call('p4', '3', { prove: 1 }), call('p6', '6', { prove: 1 }), call('p6', '9', { prove: 1 }), call('p4', '6', { prove: 1 })] },
  { id: 'p5-5', t: 'The tricky 9s', sq: ['p9'], can: 'You know the pair with a hole in the middle.', rule: '9s split against 2 to 9, except 7. Otherwise stand.', steps: () => [
    { c: '18 can do better', x: 'Split 9s against 2 to 6, and against 8 and 9. Two hands starting from 9 beat one 18 there.', pic: ['strip', 'p9'] },
    call('p9', '4', { hint: 1 }), call('p9', '9', { hint: 1 }), call('p9', '8'),
    { c: 'Not against a 7', x: 'A dealer showing a 7 stops at 17 more than any other total. Your 18 already beats that, so stand.', pic: ['bars', 'p9', '7', ['S', 'P']] },
    call('p9', '7'), call('p9', T), call('p9', '6'), paint(['p9'], { br: 'P' }), call('p9', 'A'),
    call('p9', '7', { prove: 1 }), call('p9', '9', { prove: 1 }), call('p9', '2', { prove: 1 }), call('p7', '7', { prove: 1 })] },
  { id: 'p5-6', t: 'All 280 squares', finale: 'pair', can: 'You know the right call for any two cards.', rule: 'Pair first, then ace, then total.', steps: () => [
    { c: 'Ask in this order', x: 'Is it a pair I should split? Is there an ace counted as 11? If neither, play the total.', pic: ['chart', 'pair', 1] },
    paint(['p9', 'p8', 'p7', 'p6', 'p5', 'p4', 'p3', 'p2'], { br: 'P' }), ...shuffle([['p6', '3'], ['s18', '9'], ['p9', '7'], [12, '3'], ['p4', '5']]).map(a => call(a[0], a[1])),
    spot([['p5', '6', 'P'], ['p8', T, 'P'], ['s17', '4', 'D']], 'Two 5s are a 10. Double it, never split it.'),
    { c: 'Real hands, start to finish', x: 'Aces, pairs, splits and doubles, straight from a shuffled six-deck shoe. You are scored on your calls.', pic: ['split', cs('9h 9c'), '5d', cs('Ks 2d')] },
    full({ p: cs('8h 8c'), d: '6s' }), full(), full(), full({ p: cs('Ad 7s'), d: '9d', prove: 1 }), full({ prove: 1 }), full({ prove: 1 }), full({ prove: 1 })] }] },
{ no: 6, t: 'The table’s own rules', d: 'What to refuse, what to look for, and what changes.', L: [
  { id: 'p6-1', t: 'Insurance: say no', can: 'You know why the answer is always no.', rule: 'Unless you count cards, never take insurance or even money.', steps: () => [
    { c: 'A side bet with a kind name', x: 'When the dealer shows an ace, you can bet half as much again that the hidden card is a 10-card. That is <b>insurance</b>. It pays 2 to 1.', pic: ['versus', cs('Kd 7s'), cs('Ah Ks'), 'down'] },
    two('Tap what insurance is a bet on.', [['a', 'Your hand winning'], ['b', 'A 10-card under the ace']], 'b', 'It has nothing to do with your own cards.', { p: cs('Kd 9s'), d: ['Ah'], down: 'Ks' }), two('You take insurance. The hidden card is a 6. Tap what happens.', [['a', 'You lose the insurance'], ['b', 'You get it back']], 'a', 'No 10-card, no blackjack. The insurance bet is gone and the hand goes on.', { p: cs('Kd 8s'), d: cs('Ah 6c') }),
    { c: 'The math says no', x: 'You need a 10-card 1 time in 3 to break even. But only 4 of the 13 kinds are 10-cards. That is less than 1 in 3.', pic: ['ranks', cs('T J Q K')] },
    F.ins(1), F.ins(0), every('Tap every hidden card that wins the insurance.', cs('T J Q K'), 'Only a 10, jack, queen or king makes the dealer’s blackjack. The other 9 kinds lose your bet.', { p: cs('9c 7h'), d: ['Ah'], down: 'Ks' }),
    two('Out of 13 hidden cards, tap how many win the insurance.', [['4', '4'], ['6', '6'], ['8', '8']], '4', 'The 10, jack, queen and king. You would need more than 4 for it to be fair.', { p: cs('9h 5c'), d: ['Ad'] }),
    { c: '“Even money” is the same bet', x: 'You have a blackjack and the dealer shows an ace. Taking <b>even money</b> gives up the bonus to be safe. Over time that costs you.', pic: ['versus', cs('Ah Kd'), cs('As 9c'), 'down'] },
    two('You have blackjack. The dealer offers even money. Tap your answer.', [['y', 'Take it'], ['n', 'No thanks']], 'n', 'About 9 times in 13 the dealer has no blackjack and you get paid in full.', { p: cs('As Qd'), d: ['Ac'] }), two('Tap why even money is a bad deal.', [['a', 'It’s insurance in disguise'], ['b', 'You could still lose']], 'a', 'A blackjack can’t lose. At worst it ties. Even money is insurance with another name.', { p: cs('Ah Jd'), d: ['Ad'] }),
    F.ins(1, PV), ins(cs('Ac Ts'), 'Ah', 'With a blackjack this is even money. Still no.', { prove: 1, q: 'You have blackjack. The dealer offers insurance. Tap your answer.' })] },
  { id: 'p6-2', t: 'Look for 3 to 2', can: 'You can spot a bad table before you sit down.', rule: 'Blackjack should pay 3 to 2. Walk past 6 to 5.', steps: () => [
    { c: 'What a blackjack pays', x: 'At <b>3 to 2</b>, a $10 bet wins $15. At <b>6 to 5</b>, the same hand wins $12. It is printed on the table.', pic: ['pays', 10] },
    F.pays(0), F.pays(1),
    { c: 'It more than triples the cost', x: `With 6 decks and perfect play, a 3 to 2 table keeps about ${cents(L)} of every $100 you play. At 6 to 5 it keeps about ${cents(rl({ pay: 1 }))}.`, pic: ['signs', L, rl({ pay: 1 })] },
    sign(L, rl({ pay: 1 }), 'Same rules, but 3 to 2 pays more.'), sign(rl({ d: 1, das: 0, pay: 1 }), L, 'One deck sounds good, but 6 to 5 ruins it.'), shop('pay'),
    { c: 'Then look at soft 17', x: 'It is better for you when the dealer stops on every 17. The cloth will say “Dealer must stand on all 17s”.', pic: ['signs', S17, L] },
    sign(L, S17, 'The payouts match, so look at soft 17. Stopping is better for you.'), sign(rl({ h: 0, d: 8 }), rl({ d: 6 }), 'Stopping on all 17s is worth more than two fewer decks.'),
    rank3([S17, L, rl({ pay: 1 })], 'Payout first, then soft 17. 3 to 2 with a dealer who stops is the best of these.'),
    two('Tap the first thing to check at a new table.', [['a', 'What blackjack pays'], ['b', 'How friendly it looks'], ['c', 'Who is winning']], 'a', 'Nothing else on the sign costs you as much.', { v: ['signs', L] }),
    shop('pay', PV), shop('h', PV)] },
  { id: 'p6-3', t: 'Surrender: lose half', rules: LS, can: 'You know the few hands worth giving up.', rule: 'Surrender 16 against 9, 10, ace. 15 against 10, ace. 17 against an ace.', steps: () => [
    { c: 'Pay half and walk away', x: 'Some tables let you <b>surrender</b> your first two cards. You lose half your bet and the hand is over. It only makes sense with a terrible hand.', pic: ['moves', ['H', 'S', 'R']], more: 'This is late surrender: the dealer checks for blackjack first. If the dealer has it, you lose the whole bet.' },
    mv(cs('Kd 6s'), 'R', 'Tap Surrender to give up half.', 'Half the bet comes back to you. The hand is over.', null, 'Th', ['H', 'S', 'R']), two('You surrender a $10 bet. Tap what you get back.', [['0', '$0'], ['5', '$5'], ['10', '$10']], '5', 'You lose half and keep half.', { p: cs('9d 7s'), d: ['Ah'] }),
    { c: 'When half is cheaper', x: 'Play 16 against a 10-card 100 times and you end up about 54 bets down. Give up half each time and you’re down 50. That’s better.', pic: ['bars', 16, T, ['R', 'H']] },
    call(16, T, { hint: 1 }), call(16, '9'), call(16, 'A'), call(16, '8'),
    { c: '15, and one 17', x: 'Surrender 15 against a 10-card or ace, and 17 against an ace. Keep 18 and up.', pic: ['strip', 15], more: 'That is for a dealer who draws on soft 17, like this one. If the dealer stops on every 17, give up 15 only against a 10-card, and never give up 17 or two 8s.' },
    call(15, T, { hint: 1 }), call(15, '9'), call(17, 'A'), call(15, 'A'), call(17, T),
    { c: 'Pairs count too', x: '9 and 7 make a 16 you give up. Two 8s are different: split them, except against an ace, where you surrender.', pic: ['strip', 'p8'] },
    call('p8', T), call('p8', 'A'), call(14, T, { prove: 1 }), call(16, T, { prove: 1 }), call('p8', '9', { prove: 1 }), call(15, 'A', { prove: 1 })] },
  { id: 'p6-4', t: 'If the dealer stops on all 17s', rules: S17, can: 'You know the three squares that change.', rule: 'Dealer stops on all 17s: play 11 against ace, soft 18 against 2, and soft 19 against 6 without doubling.', steps: () => [
    { c: 'Only three squares move', x: 'A dealer who stops on every 17 busts a bit less, so three close doubles aren’t worth it. First: 11 against an ace is a hit here.', pic: ['strip', 11], more: 'That is for 4, 6 or 8 decks. If you can also surrender, keep 15, 17 and two 8s against an ace instead of giving them up.' },
    call(11, 'A', { hint: 1 }), call(11, T), call(11, 'A'),
    { c: 'Soft 18 and 19: stand', x: 'Ace and 7 against a 2 stands. Ace and 8 against a 6 stands. The rest of both rows stays the same.', pic: ['strip', 's18'] },
    call('s18', '2', { hint: 1 }), call('s19', '6'), call('s18', '3'), call('s18', '2'),
    two('Tap where you double 11 against an ace.', [['a', 'Dealer draws on soft 17'], ['b', 'Dealer stops on all 17s']], 'a', 'A dealer who draws on soft 17 busts more often, so doubling pays.', { p: cs('6d 5s'), d: ['Ah'] }),
    call('s19', '6', { prove: 1 }), call(11, 'A', { prove: 1 }), call('s18', '9', { prove: 1 }), call('s18', '4', { prove: 1 })] },
  { id: 'p6-5', t: 'Pick your table', can: 'You can compare two tables in ten seconds.', rule: 'Payout first. Then soft 17 and the number of decks. Then doubling and surrender.', steps: () => [
    { c: 'More freedom is better', x: 'Every choice a table takes away costs you. Doubling only on 10 and 11, or no doubling after a split, both help the casino.', pic: ['signs', L, rl({ das: 0, dbl: 3 })] },
    shop('free'), shop('free'),
    { c: 'Surrender helps, if you use it', x: `Being able to surrender saves about ${cut(L) - cut(LS)} cents per $100 at this kind of table. It only helps if you use it on the right hands.`, pic: ['signs', LS, L] },
    sign(LS, L, 'Surrender is one more choice for you.'), sign(L, rl({ h: 0, x: 1 }), 'Stopping on all 17s and surrender both help you.'),
    { c: 'Decks, after the payout', x: `Going from 6 decks to 2 saves about ${Math.round((BR.edge(L) - BR.edge(rl({ d: 2 }))) * 100)} cents per $100. That is as much as a dealer who stops on every 17. But a single deck often comes with worse rules.`, pic: ['signs', L, rl({ d: 2 })] },
    shop('d'), sign(rl({ d: 1, das: 0, pay: 1 }), rl({ d: 8, dbl: 2, das: 0 }), 'One deck looks good, but 6 to 5 spoils it.'), rank3([rl({ h: 0, d: 2 }), rl({ d: 8, das: 0 }), rl({ d: 1, pay: 1 })], 'Any 3 to 2 table beats 6 to 5. After that, fewer decks and stopping on all 17s win.'),
    shop('pay', PV), shop('h', PV), sign(rl({ pay: 2, h: 0, d: 2 }), rl({ d: 8, dbl: 3, das: 0 }), '1 to 1 on a blackjack is even worse than 6 to 5.', { prove: 1 })] }] },
{ no: 7, t: 'Counting practice', d: 'How counting works, with the app’s own cards.', L: [
  { id: 'p7-1', t: 'High cards help you', can: 'You know what every card is worth to a counter.', rule: '2 to 6 is +1. 7 to 9 is 0. 10-cards and aces are −1.', steps: () => [
    { c: 'Why anyone counts', x: '10-cards and aces help the player: more blackjacks and better doubles. When lots of low cards are gone, more high cards are left.', pic: ['ranks', cs('T J Q K A')] },
    two('Lots of low cards are gone. Tap who that helps.', [['a', 'You'], ['b', 'The dealer']], 'a', 'The cards that are left are richer in 10-cards and aces.', { p: cs('3d 5s 4h') }), two('Tap the cards you’d like still to be in the deck.', [['a', '10-cards and aces'], ['b', '5s and 6s']], 'a', 'They make blackjacks, strong doubles and dealer busts.', { p: cs('Ad Ks') }),
    { c: 'Three groups', x: 'Every card gets a number. Low cards add 1, middle cards add nothing, high cards take 1 away. This is called <b>Hi-Lo</b>.', pic: ['tags'] },
    ...shuffle([1, 1, 0, 0, -1, -1]).map(v => tag(F.tagged(v))), every('Tap every card that counts as +1.', cs('2 3 4 5 6'), '2, 3, 4, 5 and 6 are +1. That is all of them.', { v: ['say', 'Hi-Lo', '+1'] }),
    { c: 'It isn’t magic', x: 'Counting is legal in your head, but casinos can ask you to leave. Using a phone or any device to help you play is against the law in Nevada and other places.', pic: ['say', 'Phone away at the table.', 'Practice only'] },
    two('Tap the one you must never do.', [['a', 'Count in your head'], ['b', 'Let a phone help you play']], 'b', 'Nevada law bans any device or software that tracks cards or works out strategy.', { v: ['say', 'At a casino table'] }),
    two('A casino spots you counting. Tap what usually happens.', [['a', 'You’re arrested'], ['b', 'They ask you to stop or leave']], 'b', 'Counting in your head isn’t cheating, but most casinos are private places and can turn you away.', { v: ['say', 'At a casino table'] }),
    every('Tap every card that counts as −1.', cs('A T J Q K'), '10-cards and aces are −1.', { v: ['say', 'Hi-Lo', '−1'], prove: 1 }), ...shuffle([1, 0]).map(v => tag(F.tagged(v), PV))] },
  { id: 'p7-2', t: 'Keep the running count', can: 'You can follow the count through a stream of cards.', rule: 'Add each card as it lands. Pairs of high and low cancel.', steps: () => [
    { c: 'Start at zero and add', x: 'Keep one number in your head. A 5 makes it +1. Then a king brings it back to 0. That number is the <b>running count</b>.', pic: ['tags'] },
    cnt(F.stream(3)), cnt(F.stream(4)), cnt(F.stream(5)),
    { c: 'Cancel in pairs', x: 'A high card and a low card together make 0. Look for those pairs and skip them. It’s much faster.', pic: ['hand', cs('Kd 4s'), '0'] },
    every('Tap every card that cancels a king.', cs('2 3 4 5 6'), 'A king is −1, so any +1 card cancels it: 2, 3, 4, 5 or 6.', { p: ['Kd'], lab: 'Dealt' }),
    cnt(F.stream(4), { n: 2 }), cnt(F.stream(6), { n: 2 }), cnt(F.stream(6), { n: 2 }), cnt(F.stream(6), { n: 2, start: 3 }),
    cnt(F.stream(6), { prove: 1, ms: 1000 }), cnt(F.stream(8), { n: 2, prove: 1, ms: 1200 }), cnt(F.stream(6), { prove: 1, ms: 900, start: 2 })] },
  { id: 'p7-3', t: 'The true count', can: 'You can turn a running count into one that means something.', rule: 'True count is the running count divided by the decks left.', steps: () => [
    { c: 'Share it over the decks left', x: '+6 with six decks to go is hardly anything. +6 with one deck to go is a lot. Divide the running count by the decks left: that’s the <b>true count</b>.', pic: ['tru', 6, 3] },
    ...[0, 0, 0, 1].map(n => tru(...F.share(true, n))),
    { c: 'Drop the part left over', x: '+7 over 2 decks is 3 and a half. Use 3. Dropping the extra keeps you careful when the count is high.', pic: ['tru', 7, 2] },
    ...[0, 0, 0].map(n => tru(...F.share(false, n))), order('Tap the counts in order, best for you first.', [[6, 1], [8, 4], [5, 5]].map(([r, d]) => ({ t: `+${r}, ${d === 1 ? 'one deck' : d + ' decks'} left`, v: r / d, n: `true count +${r / d}` })), 'Share each one out first. +6 over one deck beats +8 over four.'), two('Tap which means more.', [['a', '+5 with 5 decks left'], ['b', '+4 with 1 deck left']], 'b', '+5 over 5 decks is +1. +4 over 1 deck is +4.', { v: ['say', 'Two running counts'] }),
    tru(...F.share(true), PV), tru(...F.share(false), PV), tru(...F.share(true, 1), PV)] },
  { id: 'p7-4', t: 'What the count changes', rules: S17, can: 'You know what counters do differently, and why it’s hard.', rule: 'At a true count of +3, insurance becomes fair. That’s the most useful change.', steps: () => [
    { c: 'A few calls flip', x: 'When the true count is high, 10-cards are more likely. So a few close calls change. The biggest: at +3 or more, insurance is worth taking.', pic: ['tru', 9, 3] },
    ...shuffle([[...pick([[6, 2], [7, 2], [12, 4]]), 'y'], [...pick([[4, 4], [5, 3], [6, 3]]), 'n'], [...pick([[9, 2], [8, 2], [15, 3]]), 'y']]).map(([r, l, a]) => two('Tap: is insurance worth it at this count?', [['y', 'Yes'], ['n', 'No']], a, `The true count is about +${Math.trunc(r / l)}. ` + (a === 'y' ? 'At +3 or more, enough 10-cards are left.' : 'Below +3, insurance still loses.'), { v: ['tru', r, l] })),
    { c: '16 against a 10-card', x: 'This close call comes up a lot. If the count is above 0 at all, stand. At 0 or below, hit. The Guide has the full list.', pic: ['bars', 16, T, ['H', 'S']] },
    two('16 against a 10-card, true count +2. Tap the move.', [['h', 'Hit'], ['s', 'Stand']], 's', 'More 10-cards are left, so hitting busts you more.', { p: cs('9d 7s'), d: ['Kh'] }), two('16 against a 10-card, true count −1. Tap the move.', [['h', 'Hit'], ['s', 'Stand']], 'h', 'Fewer 10-cards are left, so hitting is a little safer.', { p: cs('Kd 6s'), d: ['Qh'] }), two('15 against a 10-card, true count +5. Tap the move.', [['h', 'Hit'], ['s', 'Stand']], 's', 'From +4 up, standing on 15 is better too.', { p: cs('9d 6s'), d: ['Jh'] }),
    { c: 'Why most counters fail', x: 'A good counter is ahead by only about 1 percent, needs hundreds of hours, and can still lose for months. Treat it as a puzzle, not a job.', pic: ['say', 'Even done right', '1 in 100'] },
    two('Tap how big a good counter’s advantage is.', [['a', 'About 1 percent'], ['b', 'About 20 percent'], ['c', 'They always win']], 'a', 'Tiny. Luck hides it for a very long time.', { v: ['say', 'Six decks, played well'] }), two('Tap what counting replaces.', [['a', 'The chart'], ['b', 'Nothing. You need both']], 'b', 'The count changes a few squares. You still need all the others.', { v: ['say', 'What do you need first?'] }),
    cnt(F.stream(8), { n: 2, prove: 1, ms: 1200 }), tru(...F.share(true), PV), two('Tap: is insurance worth it at this count?', [['y', 'Yes'], ['n', 'No']], 'n', 'The true count is +1. Below +3, insurance still loses.', { v: ['tru', 5, 4], prove: 1 })] }] });
Object.assign(D, { S17, LS });
})();
