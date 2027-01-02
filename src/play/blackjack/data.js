/* Learn Blackjack: the lessons. A level is a list of cards {c: title, x: words, pic} and rounds {k: kind, ...}.
   A term is taught where it first shows in bold. squares = the chart squares a level lights up. */
(function () {
'use strict';
const { UPS, RANKS, ri, pick, shuffle, total, best, out, bust, nm, an, MOVE } = window.BJ;
const BR = window.BR, { kind, num } = BR, S4 = 'shdc', su = r => r + pick([...S4]), TEN = ['T', 'J', 'Q', 'K'];
/* a two-card hand with this total: no ace, no pair, so it is always a plain "hard" hand */
function make(t) { if (kind(t) === 'soft') { const n = num(t) - 11; return shuffle([su('A'), su(String(n))]); } if (kind(t) === 'pair') { const r = t === 'p1' ? 'A' : t === 'p10' ? pick(TEN) : String(num(t)), z = shuffle([...S4]); return [r + z[0], r + z[1]]; } t = +t; if (t === 20) { const a = shuffle(TEN); return [su(a[0]), su(a[1])]; } const p = []; for (let a = 2; a <= 10; a++) { const b = t - a; if (b >= 2 && b <= 10 && a !== b) p.push([a, b]); } const z = pick(p); return z.map(v => su(v === 10 ? pick(TEN) : String(v))); }
const up = u => su(u === 'T' ? pick(TEN) : u);
const weak = u => '23456'.includes(u);

/* why a call is right, in one or two short lines */
/* doubling would be the best move, but this table's rules don't let you double this hand */
const barred = (k, u) => { const i = UPS.indexOf(u); return !BR.canDbl(k, BR.cur) && BR.ev(k, i, 'D') > BR.ev(k, i, best(k, u)) + 1e-9; }, NODBL = 'Doubling would be best here, but this table doesn’t allow it.';
const BREAK = { 17: 9, 18: 10, 19: 11, 20: 12 };
function whyBig(k, u, m) {
  const n = num(k), w = weak(u), D2 = 'The dealer is weak and no card can bust you. Make this hand count twice.';
  if (m === 'R') return 'This hand loses so often that giving up half costs less than playing it.';
  if (m !== 'P' && barred(k, u)) return m === 'S' ? `${NODBL} ${n} is good enough as it is, so keep it.` : `${NODBL} Take a card.`;
  if (kind(k) === 'soft') {
    if (n === 20) return 'Only 21 beats this. Keep it.';
    if (n === 19) return m === 'D' ? 'A 6 is the dealer’s worst card. You are ahead, so make the hand count twice. It is close.' : m === 'S' ? '19 is good enough as it is. Keep it.' : 'Take a card.';
    if (n === 18) return m === 'D' ? D2 : m === 'S' ? w ? '18 is good enough here. Keep it.' : u === 'A' ? 'Very close. Keeping 18 loses a little less than hitting it here.' : `18 holds up against ${an(u)}. Keep it.` : `18 usually isn’t enough against ${an(u)}, and one card can’t bust you. Try for better.`;
    if (m === 'D') return D2;
    if (n === 17) return '17 wins only when the dealer busts. One card can’t bust you, so take it.';
    return w ? 'One card can’t bust you, so take it. The dealer isn’t quite weak enough to double.' : `One card can’t bust you, and ${n} wins only when the dealer busts. Take it.`;
  }
  if (n === 1) return m === 'P' ? 'Together they make a poor 12. Split them and each hand starts from 11.' : 'With no hidden card dealt yet, two bets against an ace is one too many. Hit.';
  if (n === 10) return '20 is almost the best hand there is. Never break it up.';
  if (n === 5) return m === 'D' ? 'Two 5s make a 10. Double it like any 10. Never split it.' : 'Two 5s make a 10. This dealer is too strong to double against, so just hit.';
  if (n === 9) return m === 'P' ? w ? 'The dealer is weak. Two hands starting from 9 beat one 18.' : `18 is only so-so against ${an(u)}. Two hands starting from 9 do better.` : u === '7' ? 'A dealer showing a 7 often stops at 17. Your 18 already beats that.' : 'The dealer is strong. Keep the 18 and risk one hand, not two.';
  if (n === 8) return m === 'P' ? w ? '16 is the worst total there is. Two hands starting from 8 are far better.' : BR.ev(k, UPS.indexOf(u), 'P') > 0 ? '16 is the worst total there is. Two hands starting from 8 even come out ahead here.' : '16 is the worst total there is. Splitting still loses here, but it loses less.' : '16 is a bad hand, but two bets against this dealer is worse.';
  if (n === 4) return m === 'P' ? 'The dealer is at their weakest, and you may get to double after the split.' : m === 'D' ? '8 against the weakest dealer. Make it count twice.' : 'Two 4s make 8, a safe start. Hit and keep it as one hand.';
  if (m === 'P') return !w ? `${n * 2} is a poor hand against ${an(u)}. Two hands starting from ${n} do better.` : `The dealer is weak. Two hands starting from ${n} do better than one ${n * 2}.`;
  if (m === 'S') return 'The two 7s you hold leave fewer 7s to make 21. With one deck, standing loses a little less.';
  return `The dealer is ${w ? 'not weak enough' : 'too strong'} to put two hands at risk.`;
}
/* ms: the moves still open, when that isn't all of them (three cards or more, or after a split) */
function why(t, u, ms) {
  if ('JQK'.includes(u)) u = 'T';
  if (ms) { const i = UPS.indexOf(u), pr = kind(t) === 'pair', m = BR.bestOf(t, i, ms), b = BR.bestOf(t, i, ['H', 'S', 'D'].concat(pr ? 'P' : [], BR.cur.x === 1 ? 'R' : []));
    if (b !== m) return (b === 'R' ? 'You can only give up on your first two cards.' : b === 'P' ? 'You can’t split this hand again.' : 'You can’t double this hand now.') + (m === 'S' ? ' Standing beats hitting here.' : m === 'P' ? ' Splitting is the best of the rest.' : ' Hitting beats standing here.'); }
  if (kind(t) !== 'hard') return whyBig(t, u, best(t, u));
  if (best(t, u) === 'R') return whyBig(t, u, 'R');
  if (barred(t, u)) return `${NODBL} You can’t bust, so take a card.`;
  t = +t; const m = best(t, u), d = nm(u), w = out(t, u, 'S').win;
  if (t >= 17) return `${BREAK[t]} of the 13 kinds of card would bust you. Keep what you have.`;
  if (t >= 13) return weak(u) ? `A dealer showing ${an(u)} busts about ${w} times in 100. Let the dealer take the risk.` : `The dealer is strong. Standing on ${t} wins only when the dealer busts, about ${w} times in 100.`;
  if (t === 12) return m === 'S' ? `The dealer is weak enough here. Let the dealer take the risk.` : weak(u) ? `Only the 10-cards bust a 12, and ${an(u)} isn’t quite weak enough. Hitting loses less often.` : `The dealer is strong, and only the 10-cards bust a 12. Take a card.`;
  if (t === 11 && m === 'H') return `You can’t bust, but this dealer is too strong to raise the stakes. Just hit.`;
  if (t === 8 && m === 'D') return `The dealer is at their weakest. With one deck, 8 is worth making count twice.`;
  if (t === 11) return `You can’t bust, and a 10-card makes 21. Make this hand count twice.`;
  if (t === 10 && m === 'H' && BR.cur.x === 2) return `With no hidden card dealt yet, a doubled bet against ${an(u)} is too much at risk. Hit.`;
  if (t === 10) return m === 'D' ? `You can’t bust, and a 10-card makes 20. Make this hand count twice.` : weak(u) || '789'.includes(u) ? 'You can’t bust, so take a card.' : u === 'A' ? 'An ace is a strong card for the dealer, even with no blackjack. Hit, but don’t raise the stakes.' : `The dealer is as likely as you to have a 10-card underneath. Hit, but don’t raise the stakes.`;
  if (t === 9 && !BR.canDbl(9, BR.cur)) return 'You can’t bust, so take a card.';
  if (t === 9) return m === 'D' ? `The dealer is weak and a 10-card makes you 19. Make it count twice.` : '3456'.includes(u) ? 'You can’t bust, so take a card.' : weak(u) ? `Close, but a dealer showing a 2 is a little too safe. Just hit.` : `The dealer is too strong to raise the stakes. Just hit.`;
  return `Nothing can bust ${t === 8 ? 'an' : 'a'} ${t}, and ${t} won’t win unless the dealer busts. Always take a card.`;
}
/* rounds */
const call = (t, u, o) => Object.assign({ k: 'call', t, u, p: make(t), d: up(u), a: o && o.R ? BR.within(o.R, () => best(t, u)) : best(t, u), q: 'Tap your move.' }, o);
const tot = (p, y) => ({ k: 'total', p, q: 'Tap what this hand adds up to.', why: y });
const two = (q, opts, a, y, o) => Object.assign({ k: 'pick', q, opts, a, why: y }, o);
const bustQ = p => { const t = total(p).t; return two('Tap: is this hand a bust?', [['y', 'Bust'], ['n', 'Still in']], t > 21 ? 'y' : 'n', t > 21 ? `It makes ${t}. Anything over 21 is a bust.` : `It makes ${t}. ${t === 21 ? 'Exactly 21 is the best you can do.' : '21 or less is still in.'}`, { p }); };
const safeQ = (p, y) => { const x = total(p), s = x.soft || x.t <= 11; return two('Tap: could one more card bust this?', [['y', 'It could bust'], ['n', 'It’s safe']], s ? 'n' : 'y', y, { p, total: x.t }); };
const stiff = p => { const t = total(p).t, y = t > 11 && t < 17; return two('Tap: is this a stiff hand?', [['y', 'Stiff'], ['n', 'Not stiff']], y ? 'y' : 'n', y ? `${t} is between 12 and 16. One more card could bust it.` : `${t} is past 16. You keep a hand like that.`, { p }); };
const ace = (p, n) => { const t = total(p).t; return two('Tap what the ace counts as here.', [['11', '11'], ['1', '1']], String(n), n === 1 ? `As 11 the hand would be ${t + 10}, a bust. So the ace is 1 and the hand is ${t}.` : `11 fits. The hand is ${t}.`, { p }); };
const bjQ = (p, y) => two('Tap: is this a blackjack?', [['y', 'Blackjack'], ['n', 'Not a blackjack']], total(p).t === 21 && p.length === 2 ? 'y' : 'n', y, { p });
const who = (p, d, y) => ({ k: 'who', p, d, why: y }), dl = (cs, deck, y) => ({ k: 'dealer', cs, deck, why: y });
const busts = t => ({ k: 'busts', t, p: make(t) }), guess = (u, y) => ({ k: 'guess', u, why: y }), srt = u => ({ k: 'sort', u });
const line = (t, m) => ({ k: 'line', t, q: `Drag the edge: ${MOVE[best(t, '2')].toLowerCase()} left, ${MOVE[best(t, 'A')].toLowerCase()} right.` });
const paint = (rows, o) => Object.assign({ k: 'paint', rows }, o), spot = (hs, y) => ({ k: 'spot', hs, why: y });
const T = 'T', cs = s => s.split(' ');
/* tap every kind of card that fits, and put things in order. Both work for any part */
const every = (q, need, y, o) => Object.assign({ k: 'busts', q, need, why: y }, o), order = (q, items, y, o) => Object.assign({ k: 'order', q, items, why: y }, o);
const F = window.BF({ tot, bustQ, safeQ, ace, bjQ, who, dl, two, make, ins: (...a) => window.BD.h.ins(...a) }), PV = { prove: 1 };

const PARTS = [
{ no: 1, t: 'How a hand works', d: 'Cards, aces, the dealer and the word bust.', L: [
  { id: 'p1-1', t: 'Get close to 21', can: 'You can read a hand and know when it is a bust.', rule: 'Get close to 21. Go over and you lose.', steps: () => [
    { c: 'Cards add up', x: 'Number cards are worth their number. The jack, queen and king are each worth 10.', pic: ['hand', cs('Ks 7h')] },
    F.tot('num'), F.tot('face'), F.tot('faces'), F.tot('num'),
    { c: 'Get close to 21', x: 'A high hand beats a low one, but only up to 21. Go over 21 and you lose on the spot. That is called a <b>bust</b>.', pic: ['hand', cs('Kd 7s 8h')] },
    ...shuffle([1, 0, pick([0, 1])]).map(y => F.bust(y)), F.tot('three'),
    F.tot('three', PV), F.bust(1, PV), F.bust(0, PV)] },
  { id: 'p1-6', t: 'Hit or stand', can: 'You know what the two main moves do.', rule: 'Hit takes one more card. Stand keeps what you have.', steps: () => [
    { c: 'You have two moves', x: '<b>Hit</b> means take one more card. <b>Stand</b> means stop and keep what you have.', pic: ['moves', ['H', 'S']] },
    { k: 'move', p: cs('5s 6h'), a: 'H', next: 'Kd', q: 'Tap Hit to take one more card.', why: '11 and 10 make 21. That is as good as it gets.' },
    { k: 'move', p: cs('Ks Qd'), a: 'S', q: 'Tap Stand to keep this 20.', why: '20 is one step from perfect. Almost any card would bust it.' },
    two('You want one more card. Tap your move.', [['h', 'Hit'], ['s', 'Stand']], 'h', 'Hit always means one more card.', { p: make(ri(7, 9)) }), two('You like this hand. Tap the move that keeps it.', [['h', 'Hit'], ['s', 'Stand']], 's', 'Stand means stop and keep what you have.', { p: make(ri(18, 19)) }),
    { c: 'You can hit again', x: 'After a hit you can hit again, as often as you like. Your turn ends when you stand or bust.', pic: ['hand', cs('4s 3h 5d 6c')] },
    { k: 'move', p: cs('2s 6h 3c'), a: 'H', next: '9d', q: 'Tap Hit to take one more card.', why: 'You had hit once already. You can go again.' },
    two('You hit and got this. Tap what happens.', [['a', 'You can hit again'], ['b', 'Your turn is over']], 'b', 'It is over 21, a bust. The hand is lost.', { p: F.bust(1).p }), two('You hit and got this. Tap what you can do.', [['a', 'Hit again or stand'], ['b', 'Only stand']], 'a', 'You are still under 21, so both moves are open.', { p: cs(pick(['4d 5c 3s', '2h 7s 5d', '6c 3d 4h'])) }),
    { k: 'move', p: cs('5h 9s 7c'), a: 'S', q: 'Tap your move.', why: '21 is the best total. Never take another card.', prove: 1 }, two('Tap what ends your turn, besides a bust.', [['a', 'Hitting twice'], ['b', 'Standing']], 'b', 'You can hit as often as you like. Standing stops it.', { p: make(ri(14, 17)), prove: 1 })] },
  { id: 'p1-2', t: 'The ace is two cards in one', can: 'You can count an ace the right way every time.', rule: 'An ace is 11 when that fits. If not, it is 1.', steps: () => [
    { c: 'An ace is 11 or 1', x: 'Count the <b>ace</b> as 11 if the hand stays at 21 or less. So an ace and a 6 make 17.', pic: ['hand', cs('As 6h')] },
    F.tot('high'), F.tot('high'), F.tot('faceAce'),
    { c: 'It drops to 1 by itself', x: 'Now add a 9. With the ace as 11 that would be 26, so the ace drops to 1. The hand is 16.', pic: ['hand', cs('As 6h 9d')] },
    F.tot('low'), F.tot('low'), F.ace(1), F.ace(11),
    { c: 'Soft hands can’t bust', x: 'A hand with an ace counted as 11 is called <b>soft</b>. One more card can’t bust it, because the ace can drop to 1.', pic: ['hand', cs('Ah 6d')] },
    F.safe('soft'), F.safe('hard'), F.safe('dropped'), F.safe('soft'),
    tot(cs('As Ad'), 'Only one ace can be 11. The other is 1. That makes 12.'), F.tot('low', PV), F.tot('high3', PV)] },
  { id: 'p1-3', t: 'Beat the dealer', can: 'You know who wins, and what the dealer must do.', rule: 'The dealer draws to 16 and stops on 17, but draws again on an ace and a 6.', steps: () => [
    { c: 'It is you against the dealer', x: 'You both try to get close to 21. The closer one wins. Same total is a <b>tie</b>, and nobody wins.', pic: ['versus', cs('Kd 9s'), cs('Kh 8c')] },
    ...shuffle(['win', 'lose', 'tie']).map(k => F.who(k)),
    { c: 'You go first', x: 'If you bust, you lose right away. If you don’t, the dealer plays next. A dealer who busts loses to you.', pic: ['versus', cs('Kd 6s 8h'), cs('Th 5c')] },
    F.who('dbust'), F.who('ybust'), F.who('dbust'),
    { c: 'The dealer has no choices', x: 'At 16 or less, the dealer must take a card. At 17 or more, the dealer must stop.', pic: ['dealer'] },
    F.dealer('hit'), F.dealer('stop'), F.dealer('two'),
    { c: 'One exception', x: 'An ace and a 6 make 17, but here the dealer draws again. Any 17 with an ace counted as 11 gets another card.', pic: ['twist'], more: 'Some tables stop on every 17. The table’s cloth usually says which. It only changes a few calls.' },
    F.dealer('soft17'), F.dealer('hard17'), F.dealer('soft17'),
    F.dealer('soft18', PV), F.who('dbust', PV)] },
  { id: 'p1-4', t: 'Blackjack!', can: 'You can spot a blackjack and what beats what.', rule: 'Blackjack is an ace and a 10-card in your first two cards.', steps: () => [
    { c: 'An ace and a 10-card', x: 'A 10, jack, queen or king is called a <b>10-card</b>. An ace and a 10-card as your first two cards is <b>blackjack</b>. You win at once, unless the dealer has one too.', pic: ['hand', cs('As Kh'), 'Blackjack'] },
    ...['yes', ...shuffle(['three', 'nine', 'tens', 'yes'])].map(k => F.bj(k)),
    { c: 'It beats any other 21', x: 'A blackjack beats a 21 made with three or more cards. If you and the dealer both have one, it is a tie.', pic: ['versus', cs('Ah Jd'), cs('7s 5h 9c')], more: 'On a real table a blackjack pays extra. Look for “3 to 2” on the cloth. “6 to 5” pays you less for the same hand.' },
    F.who('bj'), F.who('dbj'), F.who('both'), F.who('bj'),
    F.who('21s', PV), F.bj('three', PV)] },
  { id: 'p1-5', t: 'Count the bust cards', can: 'You can count your risk before you hit.', rule: 'On 11 or less, no card can bust you.', steps: () => [
    { c: '13 kinds of card', x: 'The deck has 13 kinds, ace to king. Four of them are worth 10. So a 10-card is the one you’ll see most.', pic: ['ranks', TEN] },
    two('Tap how many of the 13 kinds count as 10.', [['1', '1'], ['4', '4'], ['10', '10']], '4', 'The 10, jack, queen and king. Four of the 13.', { p: cs('6d 5s') }), two('Tap the card you’re most likely to draw.', [['5', 'A 5'], ['T', 'A 10-card'], ['A', 'An ace']], 'T', 'Four of the 13 kinds are 10-cards. A 5 or an ace is only one kind each.', { p: cs('7c 4h') }),
    { c: 'Count the ones that hurt', x: 'You have 16. A 6 or higher takes you over 21. That is 8 of the 13 kinds.', pic: ['ranks', cs('6 7 8 9 T J Q K'), 16] },
    busts(15), ...shuffle([12, 13, 14, 17]).slice(1).map(busts),
    { c: '11 or less is free', x: 'No card can bust 11 or less. An ace would just count as 1. So there is never a reason to stop there.', pic: ['ranks', [], 11] },
    F.safe(11), F.safe(12), F.safe(10),
    Object.assign(busts(16), PV), F.safe(ri(7, 9), PV)] }] },
{ no: 2, t: 'Read the dealer', d: 'One face-up card tells you when to hit and when to stand.', L: [
  { id: 'p2-1', t: 'The card you can see', can: 'You know a 6 and a 10 are very different dealers.', rule: 'Look at the dealer’s face-up card before you do anything.', steps: () => [
    { c: 'One card up, one card down', x: 'The dealer shows you one card and hides the other. The <b>face-up card</b> tells you how much trouble the dealer is in.', pic: ['versus', cs('Kd 6c'), cs('6h Ks'), 'down'] },
    two('Tap what the dealer’s hidden card is.', [['a', 'We don’t know'], ['b', 'Always a 10-card']], 'a', 'It stays hidden until you finish. All you have to go on is the face-up card.', { p: cs('9d 4c'), d: ['6s'], down: '9h' }),
    { c: 'Take a guess', x: 'Say the dealer shows a 6. We deal that hand 100 times. How many of those dealers bust? Guess, then watch.', pic: ['upcard', '6h'] },
    guess('6', `A 6 is the dealer’s worst card. About ${bust('6')} times in 100 it ends in a bust.`),
    { c: 'Nearly half!', x: 'A dealer stuck on 16 must take a card, and most cards bust 16. A 6 up leads there a lot.', pic: ['versus', cs('Kd 3c'), cs('6h Ks')] },
    guess('T', `A 10-card is a tough dealer. It busts only about ${bust('T')} times in 100.`), ...shuffle([pick(['3', '4', '5']), pick(['7', '8', '9'])]).map(u => guess(u, u < '6' ? `${u === '8' ? 'An' : 'A'} ${u} is nearly as bad as a 6: about ${bust(u)} in 100.` : `${u === '8' ? 'An' : 'A'} ${u} is much safer than a 6. It busts about ${bust(u)} times in 100.`)),
    F.duel('Tap the dealer more likely to bust.', (a, b) => `The ${a} busts about ${bust(a)} times in 100. The ${nm(b)}, about ${bust(b)}.`),
    order('Tap the dealers in order, most busts first.', ['6', '3', 'T'].map(u => ({ u, v: bust(u), n: `${bust(u)} in 100` })), 'The 6 busts most, then the 3. The 10-card busts least.'),
    F.duel('Tap the dealer more likely to bust.', (a, b) => `The ${a} busts about ${bust(a)} times in 100. The ${nm(b)}, only about ${bust(b)}.`, PV)] },
  { id: 'p2-2', t: 'Weak or strong', can: 'You can sort any dealer card in a second.', rule: '2 to 6 is weak. 7 to ace is strong.', steps: () => [
    { c: 'Two kinds of dealer', x: '2 to 6 is a <b>weak</b> dealer: about 4 busts in 10. 7 to ace is a <b>strong</b> dealer: about 2 in 10.', pic: ['dealers'], more: 'With a 10-card or ace up, the dealer first checks for blackjack. These numbers are for the hands that go on.' },
    srt('5'), ...shuffle(['K', '3', '7', 'A', '6', '2', '8']).map(srt),
    ...[0, 1, 1].map(v => F.duel('Tap the dealer you’d rather face.', (a, b) => `The ${a} is weak: ${bust(a)} busts in 100. The ${nm(b)} busts ${bust(b)}.`, v ? PV : null))] },
  { id: 'p2-3', t: 'Two easy calls', sq: ['17', '8'], can: 'You own the top and bottom rows of the chart.', rule: '17 or more: stand. 8 or less: hit.', steps: () => [
    { c: '17 or more: stand', x: 'These are hands with no ace counted as 11. At least 9 of the 13 kinds would bust you, so stand, whatever the dealer shows.', pic: ['strip', 17] },
    { c: 'How to judge a move', x: 'We deal the same hand 100 times. Each win is 1 up and each loss is 1 down. The better move leaves you higher.', pic: ['bars', 18, T, ['S', 'H']] },
    call(18, T, { hint: 1 }), call(17, 'A'), call(19, '9'),
    { c: '8 or less: hit', x: 'Nothing can bust you, and 8 won’t win unless the dealer busts. Hit, whatever the dealer shows.', pic: ['strip', 8] },
    call(7, '6', { hint: 1 }), call(8, '5'), call(6, 'K'),
    { c: 'A good call can still lose', x: '17 against a 10-card loses most of the time, even played right. Hitting loses more. Judge the call, not the card that came.', pic: ['bars', 17, T, ['S', 'H']] },
    call(17, T), call(8, 'K'), spot([[ri(18, 20), '6', 'H'], [ri(5, 8), T, 'H'], [17, '9', 'S']], 'At 17 or more, stand. Even a weak dealer is no reason to risk it.'), call(20, '6', { prove: 1 }), call(7, '9', { prove: 1 }), call(17, '7', { prove: 1 })] },
  { id: 'p2-4', t: 'Stiff hands, weak dealer', sq: ['16w', '15w', '14w', '13w'], can: 'You know when to do nothing, and why it works.', rule: '13 to 16 against a weak dealer: stand.', steps: () => [
    { c: 'The tricky hands', x: '12 to 16 are called <b>stiff</b> hands. Too low to be happy with, too high to hit safely. 12 gets its own lesson.', pic: ['ranks', cs('7 8 9 T J Q K'), 15] },
    ...shuffle([ri(12, 13), ri(14, 16), ri(17, 19)]).map(t => stiff(make(t))),
    { c: 'Weak dealer? Stand', x: 'With 13 to 16 against a 2 to 6, stand. The dealer has to draw, and busts about 4 times in 10.', pic: ['strip', 16, i => i > 4] },
    call(16, '6', { hint: 1 }), call(13, '5', { hint: 1 }), call(14, '3'),
    { c: 'Even the close one', x: '13 against a 2 is the closest of these. Played both ways 100 times, standing still loses less.', pic: ['bars', 13, '2', ['S', 'H']] },
    call(15, '4'), call(14, '2'), call(18, '7'), call(16, '3'), call(8, '6'), call(13, '3', { prove: 1 }), call(15, '6', { prove: 1 })] },
  { id: 'p2-5', t: 'Stiff hands, strong dealer', sq: ['16s', '15s', '14s', '13s'], can: 'You can play the hand most people get wrong.', rule: '13 to 16 against a strong dealer: hit.', steps: () => [
    { c: 'Strong dealer? Hit', x: 'Against a 7 or higher the dealer usually ends up with 17 or more. Your 16 beats none of those. So hit.', pic: ['strip', 16] },
    call(14, '7', { hint: 1 }), call(16, '9', { hint: 1 }), call(13, '8'),
    { c: 'The hand nobody likes', x: '16 against a 10-card loses most of the time, whatever you do. But hitting loses a little less often.', pic: ['bars', 16, T, ['H', 'S']], more: 'Standing here wins about 3 more hands in 100, but it also loses about 3 more. Hitting gets some ties instead, and comes out just ahead.' },
    call(16, T, { hint: 1 }), line(16), call(15, '9'), call(15, '5'), call(13, 'A'), line(13), call(14, '6'), call(16, '7', { prove: 1 }), call(14, 'K', { prove: 1 }), call(16, '2', { prove: 1 })] },
  { id: 'p2-6', t: 'The odd one: 12', sq: ['12'], can: 'You know the one stiff hand with its own rule.', rule: '12 stands only against 4, 5 and 6.', steps: () => [
    { c: '12 is safer to hit', x: 'Only the 10-cards bust a 12. That is 4 of the 13 kinds. So you can afford to be braver.', pic: ['ranks', TEN, 12] },
    busts(12), two('Tap the hand that is safer to hit.', [['12', 'A 12'], ['15', 'A 15']], '12', 'Only 4 of the 13 kinds bust a 12. A 15 busts on 7.', { p: cs('7d 5h') }),
    { c: 'Stand only against 4, 5, 6', x: 'A 2 or 3 isn’t quite weak enough. Hit those too, and hit everything from 7 up.', pic: ['strip', 12] },
    paint(['12']), call(12, '5'), call(12, '2'), call(12, '6'), call(12, T), call(12, '4'),
    spot([[12, '5', 'S'], [12, '3', 'S'], [14, '3', 'S']], '12 against a 3 should hit. A 3 isn’t quite weak enough.'), call(12, '3', { prove: 1 }), call(12, '8', { prove: 1 }), call(13, '3', { prove: 1 })] },
  { id: 'p2-7', t: 'Table test: hit or stand', can: 'You know when to hit and when to stand.', rule: 'Weak dealer: let them bust. Strong dealer: take a card.', steps: () => [
    { c: 'Put it together', x: 'No new rules here. Paint the stiff hands from memory, then make the calls without hints.', pic: ['strip', 14] },
    paint(['16', '15', '14', '13', '12']), two('Tap the best reason to stand here.', [['a', 'The dealer often busts'], ['b', '14 is a strong hand'], ['c', 'A tie is likely']], 'a', `14 can’t beat 17 or more. You are hoping for the bust: about ${bust('6')} in 100.`, { p: cs('Kh 4s'), d: cs('6d') }),
    spot([[16, '9', 'S'], [17, 'A', 'S'], [13, '6', 'S']], '16 against a 9 should hit. The dealer is strong.'), spot([[12, '4', 'S'], [15, '6', 'H'], [16, T, 'H']], '15 against a 6 should stand. The dealer is weak, so let them take the risk.'), ...shuffle([[14, '4'], [12, '3'], [15, T], [13, '2'], [17, '8'], [16, 'A'], [12, '5']]).map(a => call(a[0], a[1], { prove: 1 }))] }] },
{ no: 3, t: 'Double your good hands', d: 'When to make a hand count twice.', L: [
  { id: 'p3-1', t: 'What double means', can: 'You know what doubling costs and what it gives.', rule: 'Double: twice the stakes, exactly one card.', steps: () => [
    { c: 'One hand, twice the stakes', x: 'At a table you put your bet down first. <b>Double</b> makes the hand count twice, win or lose. In return you get exactly one more card, and then you must stop.', pic: ['moves', ['H', 'S', 'D']] },
    { k: 'move', p: cs('6d 5s'), d: '6c', a: 'D', next: 'Qh', q: 'Tap Double to raise the stakes on 11.', why: 'One card came, and it made 21. Now the hand counts twice.' },
    two('You doubled and won. Tap what you win.', [['a', 'One hand'], ['b', 'Two hands']], 'b', 'The hand counts twice, win or lose.', { p: cs('6s 5h Td'), d: cs('9c 8d') }),
    { c: 'Do it when you’re ahead', x: 'With 11 against a 6 you win far more than you lose. Doubled, each win is 2 up and each loss is 2 down.', pic: ['bars', 11, '6', ['D', 'H']] },
    call(11, '6'), two('Tap: should you double this 16?', [['y', 'Yes'], ['n', 'No']], 'n', '16 against a 10-card loses most of the time. Doubling would lose twice as much.', { p: cs('9s 7d'), d: ['Kh'] }),
    { c: 'First two cards only', x: 'You can double only on your first two cards. Once you hit, the chance is gone. If the chart says double and you can’t, hit.', pic: ['hand', cs('3s 2h 6d')] },
    ...shuffle([1, 0, 1, 0]).map(y => F.dbl(y)),
    two('You doubled and got the last card. Tap what’s next.', [['a', 'Hit again'], ['b', 'You must stop']], 'b', 'Double gives you exactly one card, good or bad.', { p: cs('6h 5c 3d'), prove: 1 }), two('You doubled and lost. Tap what it cost.', [['a', 'One hand'], ['b', 'Two hands']], 'b', 'It counts twice, win or lose.', { p: cs('7s 4h 2d'), d: cs('9h Ks'), prove: 1 })] },
  { id: 'p3-2', t: '11 and 10', sq: ['11', '10'], can: 'You double your two best starts.', rule: '11 always doubles. 10 doubles unless the dealer shows a 10-card or ace.', steps: () => [
    { c: '11: always double', x: 'Four of the 13 kinds make it 21, and nothing can bust you. Double against every dealer card.', pic: ['strip', 11], more: 'With 4, 6 or 8 decks and a dealer who stops on every 17, 11 against an ace is a hit instead.' },
    call(11, '6', { hint: 1 }), call(11, 'A'), call(11, '8'),
    { c: '10: double against 2 to 9', x: 'Against a 10-card or an ace, just hit. Those are the dealer’s two strongest cards.', pic: ['strip', 10] },
    call(10, '9', { hint: 1 }), line(10), call(10, T), call(10, '4'), call(10, '2'), call(16, '5'), call(10, 'A', { prove: 1 }), call(11, 'K', { prove: 1 }), call(10, '7', { prove: 1 })] },
  { id: 'p3-3', t: '9, against the weak ones', sq: ['9'], can: 'You know the last double on this chart.', rule: '9 doubles against 3 to 6. Otherwise it hits.', steps: () => [
    { c: '9: double against 3 to 6', x: '9 is only a fair start. Doubling pays against a 3, 4, 5 or 6. Against anything else, just hit.', pic: ['strip', 9] },
    paint(['9']), call(9, '5'), call(9, '2'), call(9, '9'), call(9, '3'), call(9, '4'), spot([[9, '7', 'D'], [11, '9', 'D'], [10, 'A', 'H']], '9 against a 7 should just hit. A 7 is a strong dealer.'), call(9, '6', { prove: 1 }), call(10, '6', { prove: 1 }), call(9, 'T', { prove: 1 })] },
  { id: 'p3-4', t: 'All 100 hard hands', can: 'You know every hit, stand and double without an ace or a pair.', rule: 'Judge the call, not the luck.', finale: true, steps: () => [
    { c: 'The whole chart', x: 'You have learned all 100 squares for hands without an ace or a pair. Paint the doubles, make some calls, then play real hands to the end.', pic: ['chart'] },
    paint(['11', '10', '9', '8']), ...shuffle([[12, '2'], [9, '4'], [16, T], [11, '8'], [13, '6']]).map(a => call(a[0], a[1])), spot([[9, '5', 'D'], [12, '2', 'H'], [10, T, 'D']], '10 against a 10-card should just hit. The dealer is too strong to raise the stakes.'),
    { c: 'What this buys you', x: 'Played perfectly, the casino still keeps about 62 cents of every $100 you start hands with. Good play loses slowly. It doesn’t beat the house.', pic: ['edge'], more: 'That is for this table’s rules, with aces and pairs played right too.' },
    { k: 'table' }, { k: 'table' }, { k: 'table', prove: 1 }, { k: 'table', prove: 1 }, { k: 'table', prove: 1 }] }] }];
/* drills with a real deck, away from the phone */
const DRILLS = [
  { id: 'r1', n: 'Flash totals', time: '5 min', gear: '1 deck', goal: '20 hands with no mistakes', why: 'Adding fast leaves your mind free for the dealer’s card.', s: ['Turn over two cards and say the total out loud.', 'Turn a third card and say the new total.', 'Move on to the next two. Try to go a little faster each time.'] },
  { id: 'r2', n: 'Weak or strong piles', time: '3 min', gear: '1 deck', goal: 'The whole deck in 60 seconds', why: 'The dealer’s card should make you think one word at once.', s: ['Hold the deck face down.', 'Turn one card at a time. 2 to 6 goes left, 7 to ace goes right.', 'Say “weak” or “strong” as each card lands.'] },
  { id: 'r3', n: 'Be the dealer', time: '10 min', gear: '1 deck and a friend', goal: '10 hands dealt with no slips', why: 'Deal it yourself and the dealer’s rules stick for good.', s: ['Deal two cards face up to your friend. Give yourself one up, one down.', 'Let your friend hit or stand.', 'Turn your hidden card. Draw to 16, stop on 17, but draw again on an ace and a 6.'] },
  { id: 'r4', n: 'The 16 drill', time: '5 min', gear: '1 deck', goal: '13 right calls in a row', why: 'These are the hands people guess at under pressure.', s: ['Put a 10 and a 6 on the table. That is your hand.', 'Turn over one card after another as the dealer’s card.', 'Say hit or stand each time. Then swap the 6 for a 2 and go again.'] },
  { id: 'r5', n: 'Hand signals', time: '3 min', gear: 'A table', goal: 'Each signal without thinking', why: 'In a casino the dealer needs to see your move, not just hear it.', s: ['<b>Hit:</b> tap the table with a finger.', '<b>Stand:</b> wave a flat hand over your cards, palm down.', '<b>Double:</b> point with one finger, next to your cards. Hold still until the card comes.'] },
  { id: 'r6', n: 'Count the good calls', time: '10 min', gear: '1 deck and a friend', goal: '18 good calls in 20 hands', why: 'It trains you to judge the call and not the result.', s: ['Have a friend deal you 20 hands.', 'After each one, check your call on the Charts tab. Mark it good or not.', 'Don’t write down who won. Only the calls count.'] },
  { id: 'r7', n: 'The ace drill', time: '5 min', gear: '1 deck', goal: '15 right calls in a row', why: 'Hands with an ace are the ones people play worst.', s: ['Put an ace on the table. Turn one card next to it: that is your hand.', 'Turn another card as the dealer’s. Say hit, stand or double.', 'Check it on the Charts tab under “With an ace”. Leave the ace and turn two more.'] },
  { id: 'r8', n: 'Split or not', time: '5 min', gear: '1 deck', goal: 'Every pair, no mistakes', why: 'You see each pair so rarely that it never sticks at the table.', s: ['Lay out one card of each kind, ace to 10, in a row. Each stands for a pair.', 'Turn the next card as the dealer’s. Go down the row and say split or not for each.', 'Turn a new dealer’s card and go again. Check any you’re unsure of on the Charts tab.'] },
  { id: 'r9', n: 'Count the deck down', time: '5 min', gear: '1 deck', goal: 'The right count in 30 seconds', why: 'A full deck always ends at 0, so you can check yourself.', s: ['Take out one card without looking.', 'Turn the rest one at a time and keep the running count.', 'Your count tells you the missing card. +1 means a high card is missing, −1 a low one, 0 a 7, 8 or 9. Turn it and see.'] }];
window.BD = { PARTS, DRILLS, h: { call, two, spot, paint, line, cs, T, who, every, order, F, PV }, make, up, su, why, call, weak, TEN };
})();
