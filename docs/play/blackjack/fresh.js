/* Learn Blackjack: rounds dealt fresh. Each function makes one round of a set kind with new cards and its own reason,
   so playing a lesson again is new practice and not the same answers in the same order. */
(function () {
'use strict';
const { ri, pick, shuffle, total, isBJ, val, nm, an, UPS } = window.BJ, BR = window.BR;
const NUMS = [...'23456789'], FACE = ['J', 'Q', 'K'], S4 = 'shdc', su = r => r + pick([...S4]), cap = s => s[0].toUpperCase() + s.slice(1), T = cs => total(cs).t, n_ = c => val(c);
const a8 = n => /^(8|11|18)/.test(n) ? 'an ' + n : 'a ' + n, orHigher = n => n >= 10 ? 'A 10-card' : `${n === 8 ? 'An' : 'A'} ${n} or higher`;
/* no hand comes round twice in a row: the last 40 are remembered */
const seen = []; function fresh(f) { let x, k, i = 0; do { x = f(); k = [...x.key].sort().join(); } while (seen.includes(k) && ++i < 60); seen.push(k); if (seen.length > 40) seen.shift(); delete x.key; return x; }
const deal = (test, make) => fresh(() => { let p, i = 0; do p = make(); while (!test(p) && ++i < 4000); return { p, key: p.map(c => c[0]) }; }).p;
const nums = n => () => { const p = Array.from({ length: n }, () => su(pick(NUMS))); return new Set(p).size === n ? p : nums(n)(); }, any = n => () => { const p = Array.from({ length: n }, () => su(pick([...NUMS, 'T', ...FACE]))); return new Set(p).size === n ? p : any(n)(); };
/* the dealer plays by the table's rule from two cards with no ace */
const dealerRun = ok => deal(ok, () => { const p = any(2)(); while (T(p) < 17) p.push(su(pick([...NUMS, 'T', ...FACE]))); return p; });

window.BF = q => {
  const { tot, bustQ, safeQ, ace, bjQ, who, dl, two, ins } = q, F = {};
  F.tot = (kind, o) => { const m = {
    num: () => { const p = deal(p => T(p) > 8 && p[0][0] !== p[1][0], nums(2)); return [p, `${n_(p[0])} and ${n_(p[1])} make ${T(p)}.`]; },
    face: () => { const p = deal(() => true, () => [su(pick(FACE)), su(pick(NUMS))]); return [p, `A ${nm(p[0])} is worth 10. 10 and ${n_(p[1])} make ${T(p)}.`]; },
    faces: () => { const p = deal(p => p[0][0] !== p[1][0], () => [su(pick(FACE)), su(pick(FACE))]); return [p, `The ${nm(p[0])} and ${nm(p[1])} are worth 10 each. That makes 20.`]; },
    three: () => { const p = deal(p => T(p) < 22 && T(p) > 11, nums(3)); return [p, `${n_(p[0])} and ${n_(p[1])} make ${T(p.slice(0, 2))}. Then ${n_(p[2])} more makes ${T(p)}.`]; },
    high: () => { const p = deal(() => true, () => shuffle([su('A'), su(pick(NUMS))])), x = p.find(c => c[0] !== 'A'); return [p, `The ace fits as 11. 11 and ${n_(x)} make ${T(p)}.`]; },
    faceAce: () => { const p = deal(() => true, () => shuffle([su('A'), su(pick(FACE))])), x = p.find(c => c[0] !== 'A'); return [p, `A ${nm(x)} is 10 and the ace fits as 11. That makes 21.`]; },
    low: () => { const p = deal(p => p.some(c => c[0] === 'A') && !total(p).soft && T(p) < 21, () => shuffle([su('A'), ...any(2)()])), r = p.filter(c => c[0] !== 'A').map(n_); return [p, `As 11 the ace would make ${T(p) + 10}. So it is 1: 1 and ${r[0]} and ${r[1]} make ${T(p)}.`]; },
    high3: () => { const p = deal(p => total(p).soft, () => shuffle([su('A'), ...nums(2)()])), r = p.filter(c => c[0] !== 'A').map(n_); return [p, `The ace fits as 11. 11 and ${r[0]} and ${r[1]} make ${T(p)}.`]; } }[kind](); return Object.assign(tot(...m), o); };
  F.bust = (yes, o) => Object.assign(bustQ(deal(p => yes ? T(p) > 21 : T(p) > 15 && T(p) < 22, any(3))), o);
  F.safe = (kind, o) => { const p = kind === 'soft' ? deal(() => true, () => shuffle([su('A'), su(pick([...'2345678']))])) : kind === 'dropped' ? deal(p => !total(p).soft && T(p) > 12 && T(p) < 20, () => [su('A'), ...any(2)()]) : typeof kind === 'number' ? q.make(kind) : deal(p => T(p) > 12 && T(p) < 20 && p[0][0] !== p[1][0], any(2)), t = T(p);
    return Object.assign(safeQ(p, kind === 'soft' ? `Soft ${t}. If the next card is big, the ace drops to 1.` : t === 11 ? 'Even a 10-card only makes 21.' : t === 10 ? 'A 10-card makes 20. Nothing can bust a 10.' : t < 10 ? `Nothing can bust ${a8(t)}.` : `${kind === 'dropped' ? 'The ace has already dropped to 1. ' : kind === 'hard' ? 'No ace here. ' : ''}${orHigher(22 - t)} takes ${t} over 21.`), o); };
  F.ace = (n, o) => Object.assign(ace(deal(p => total(p).soft === (n === 11), () => shuffle([su('A'), ...any(2)()])), n), o);
  F.bj = (kind, o) => { const p = kind === 'yes' ? deal(() => true, () => shuffle([su('A'), su(pick(['T', ...FACE]))])) : kind === 'three' ? deal(p => T(p) === 21, any(3)) : kind === 'nine' ? deal(() => true, () => shuffle([su('A'), su(pick([...'6789']))])) : deal(p => p[0][0] !== p[1][0], () => [su(pick(['T', ...FACE])), su(pick(['T', ...FACE]))]);
    return Object.assign(bjQ(p, { yes: 'An ace and a 10-card, in two cards. Blackjack.', three: 'It is 21, but it took three cards. Blackjack takes exactly two.', nine: `That is ${T(p)}. A blackjack needs a 10-card with the ace.`, tens: 'Two 10-cards make 20. A blackjack needs an ace.' }[kind]), o); };
  F.who = (kind, o) => { const mine = (lo, hi) => deal(p => T(p) >= lo && T(p) <= hi, any(pick([2, 2, 3]))), BJ = () => deal(() => true, () => shuffle([su('A'), su(pick(['T', ...FACE]))])); let p, d, y;
    if (kind === 'bj' || kind === 'dbj' || kind === 'both') { p = kind === 'dbj' ? mine(17, 20) : BJ(); d = kind === 'bj' ? dealerRun(d => T(d) === 21 && d.length === 3) : BJ(); y = kind === 'bj' ? 'Both are 21, but yours is a blackjack.' : kind === 'both' ? 'Two blackjacks: a tie.' : `The dealer has a blackjack. That beats your ${T(p)}.`; }
    else if (kind === '21s') { p = deal(p => T(p) === 21, any(3)); d = dealerRun(d => T(d) === 21 && d.length === 3); y = 'Both are 21 and nobody has a blackjack. A tie.'; }
    else if (kind === 'dbust') { p = mine(12, 17); d = dealerRun(d => T(d) > 21 && d.length < 5); y = `The dealer has ${T(d)}, a bust. Your ${T(p)} is still in, so you win.`; }
    else if (kind === 'ybust') { p = deal(p => T(p) > 21 && T(p.slice(0, 2)) < 18, any(3)); d = dealerRun(d => T(d) < 21 && d.length === 2); y = `You have ${T(p)}, a bust. You lose at once.`; }
    else { d = dealerRun(d => T(d) > (kind === 'win' ? 16 : 17) && T(d) < (kind === 'win' ? 20 : 21) && d.length < 4); const t = T(d); p = kind === 'win' ? mine(t + 1, 20) : kind === 'tie' ? mine(t, t) : mine(13, t - 1); y = kind === 'tie' ? `${t} and ${t} is a tie.` : `${Math.max(T(p), t)} is closer to 21 than ${Math.min(T(p), t)}.`; }
    return Object.assign(who(p, d, y), o); };
  F.dealer = (kind, o) => { let r; if (kind === 'hit' || kind === 'two') { const p = dealerRun(d => T(d) < 22 && d.length === (kind === 'hit' ? 3 : 4)), a = T(p.slice(0, 2)); r = dl(p.slice(0, 2), p.slice(2), kind === 'hit' ? `The dealer had ${a}, so a card was forced.` : `${a}, then ${T(p.slice(0, 3))}: still 16 or less, so the dealer keeps drawing.`); }
    else if (kind === 'stop') { const p = dealerRun(d => d.length === 2); r = dl(p, [], `${cap(nm(p[0]))} and ${nm(p[1])} make ${T(p)}, so the dealer must stop.`); }
    else if (kind === 'hard17') r = dl(deal(p => T(p) === 17, any(2)), [], 'This 17 has no ace, so the dealer stops.');
    else if (kind === 'soft17') { const x = pick([...'234']); r = dl(shuffle([su('A'), su('6')]), [su(x)], `It was 17 with an ace counted as 11, so the dealer had to draw. ${17 + +x} is over 17, so stop.`); }
    else { const p = deal(() => true, () => shuffle([su('A'), su(pick([...'789']))])); r = dl(p, [], `Soft ${T(p)} is more than 17. The dealer must stop.`); } return Object.assign(r, o); };
  /* one weak dealer beside one strong dealer */
  F.duel = (ask, why, o) => { const { p } = fresh(() => { const p = [pick([...'3456']), pick(['7', '8', '9', 'K'])]; return { p, key: ['d', ...p] }; }), a = p[0], ups = shuffle(p); return two(ask, ups.map(x => [x, 'The ' + nm(x)]), a, why(a, p[1]), Object.assign({ ups }, o)); };
  F.dbl = (yes, o) => { const p = yes ? deal(p => T(p) > 8 && T(p) < 12 && p[0][0] !== p[1][0], nums(2)) : deal(p => T(p) > 8 && T(p) < 12, nums(3)); return two('Tap: can you still double this hand?', [['y', 'Still in time'], ['n', 'Too late']], yes ? 'y' : 'n', yes ? 'It has only two cards, so you still can.' : 'You already hit. Doubling is for the first two cards.', Object.assign({ p }, o)); };
  F.ins = (good, o) => ins(deal(p => good ? T(p) > 18 : T(p) > 12 && T(p) < 17, any(2)), su('A'), good ? 'A good hand doesn’t change the odds of the hidden card. No thanks.' : 'A bad hand doesn’t need a second bad bet.', o);
  F.pays = (P, o) => { const { b } = fresh(() => { const b = pick([10, 20, 30, 40, 50, 100]); return { b, key: ['pay', P, b] }; }), $ = n => '$' + n, less = b * 3 / 2 - b * 6 / 5; return two(`${$(b)} bet, blackjack, ${P ? '6 to 5' : '3 to 2'} table. Tap what you win.`, [['a', $(b * 6 / 5)], ['b', $(b * 3 / 2)], ['c', $(b * 2)]], P ? 'a' : 'b', P ? `6 for every 5. That is $${less} less than at 3 to 2.` : '3 for every 2: one and a half times your bet.', Object.assign({ p: shuffle([su('A'), su(pick(['T', ...FACE]))]) }, o)); };
  /* counting: v = 1, 0 or -1 */
  F.tagged = v => fresh(() => { const r = pick(v > 0 ? [...'23456'] : v ? ['T', ...FACE, 'A'] : [...'789']); return { r, key: ['t', r] }; }).r + pick([...S4]);
  F.stream = n => { const w = c => { const v = val(c); return v === 1 || v === 10 ? -1 : v <= 6 ? 1 : 0; }; return fresh(() => { let p; do p = shuffle([...'AAAA23456789TJQK'].flatMap(r => [r + pick([...S4])])).slice(0, n); while (new Set(p).size < n || Math.abs(p.reduce((a, c) => a + w(c), 0)) > 4 || p.filter(w).length < n * .6); return { p, key: p.map(c => c[0]) }; }).p.join(' '); };
  /* running count and decks left. exact: no part left over */
  F.share = (exact, neg) => fresh(() => { let d, r; do { d = ri(2, 5); r = ri(3, 14); } while ((r % d === 0) !== exact || r < d || r / d > 6); return { v: [neg ? -r : r, d], key: ['s', neg ? -r : r, d] }; }).v;
  return F;
};
})();
