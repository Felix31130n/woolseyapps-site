/* Learn Blackjack: the best move and the exact odds for any hand at any table. Numbers come from odds.js.
   A table is {d: decks, h: 1 dealer draws on soft 17, das: 1 double after a split, dbl: 1 any two cards | 2 only 9 to 11 | 3 only 10 and 11,
   x: 0 plain | 1 you can surrender | 2 no hole card, pay: 0 = 3 to 2 | 1 = 6 to 5 | 2 = even money}.
   A hand key is a plain total (16), 's18' for a hand with an ace counted as 11, or 'p8' for a pair ('p1' = aces, 'p10' = 10-cards). */
(function () {
'use strict';
const O = window.ODDS, LESSON = Object.freeze({ d: 6, h: 1, das: 1, dbl: 1, x: 0, pay: 0 }); let cur = LESSON;
const HARD = ['17', '16', '15', '14', '13', '12', '11', '10', '9', '8'], SOFT = ['s20', 's19', 's18', 's17', 's16', 's15', 's14', 's13'], PAIR = ['p1', 'p10', 'p9', 'p8', 'p7', 'p6', 'p5', 'p4', 'p3', 'p2'];
const raw = k => { k = String(k); return /^\d/.test(k) ? +k === 4 ? 'p2' : +k >= 20 ? 'p10' : 'h' + k : k === 's12' ? 'p1' : k; }, kind = k => { const c = String(k)[0]; return c === 's' ? 'soft' : c === 'p' ? 'pair' : 'hard'; }, num = k => +String(k).replace(/\D/, '');
/* what the hand adds up to */
const tot = k => kind(k) === 'pair' ? k === 'p1' ? 12 : num(k) * 2 : num(k);
const cell = (k, i, R) => O.sets['' + R.d + R.h].v[raw(k)][i];
/* chance the dealer already has blackjack, for tables where nobody checks first */
const hidden = (k, i, R) => R.x !== 2 || i < 8 ? 0 : i === 8 ? (4 * R.d - (k === 'p1' ? 2 : kind(k) === 'soft' ? 1 : 0)) / (52 * R.d - 3) : (16 * R.d - (k === 'p10' ? 2 : kind(k) === 'hard' && num(k) > 11 ? 1 : 0)) / (52 * R.d - 3);
const canDbl = (k, R) => R.dbl === 1 || (kind(k) !== 'soft' && k !== 'p1' && tot(k) >= (R.dbl === 2 ? 9 : 10) && tot(k) <= 11);
const moves = (k, R = cur) => ['H', 'S'].concat(canDbl(k, R) ? 'D' : [], kind(k) === 'pair' ? 'P' : [], R.x === 1 ? 'R' : []);
/* average result per hand started, 1 = one bet */
function ev(k, i, m, R = cur) { if (m === 'R') return -.5; const v = cell(k, i, R), q = hidden(k, i, R); if (m === 'P') { const n = q ? O.sets['' + R.d + R.h].n[num(k) - 1][i - 8] : 0; return (1 - q) * v[6 + (q || !R.das ? 0 : R.dbl)] / 1e5 - q * n; } const j = { S: 0, H: 2, D: 4 }[m], s = m === 'D' ? 2 : 1; return s * ((1 - q) * (v[j] - v[j + 1]) / 1e5 - q); }
const bestOf = (k, i, ms, R = cur) => ms.reduce((a, m) => ev(k, i, m, R) > ev(k, i, a, R) + 1e-9 ? m : a);
const bestAt = (k, i, R = cur) => bestOf(k, i, moves(k, R), R);
const per100 = a => { const r = a.map(x => Math.floor(x * 100 + 1e-9)); let left = 100 - r.reduce((p, q) => p + q, 0); a.map((x, i) => [x * 100 - r[i], i]).sort((p, q) => q[0] - p[0]).forEach(([, i]) => { if (left-- > 0) r[i]++; }); return r; };
/* 100 deals: hands won, tied, lost, and where that leaves you */
function outAt(k, i, m, R = cur) { const e = ev(k, i, m, R) * 100; if (m === 'P' || m === 'R') return { net: Math.round(e) }; const v = cell(k, i, R), q = hidden(k, i, R), j = { S: 0, H: 2, D: 4 }[m], w = (1 - q) * v[j] / 1e5, l = (1 - q) * v[j + 1] / 1e5 + q, a = per100([w, Math.max(0, 1 - w - l), l]), n = (a[0] - a[2]) * (m === 'D' ? 2 : 1); return { win: a[0], tie: a[1], lose: a[2], net: Math.abs(n - e) > 1.01 ? Math.round(e) : n }; }
/* percent of every bet the casino keeps when every call is right */
const edge = (R = cur) => O.edge['' + R.d + R.h + R.das + R.dbl + R.x] + O.bj[R.d] * [0, .3, .5][R.pay];
/* how the dealer finishes: 17, 18, 19, 20, 21, bust. With no hole card nobody checks first, so a dealer blackjack is still possible and counts as 21 */
const dealerEnds = (i, R = cur) => { const q = R.x === 2 && i > 7 ? (i === 8 ? 4 : 16) * R.d / (52 * R.d - 1) : 0; return O.sets['' + R.d + R.h].d[i].map((x, j) => x / 1e4 * (1 - q) + (j === 4 ? q : 0)); };
const use = R => { cur = R || LESSON; }, within = (R, f) => { const o = cur; cur = R || LESSON; try { return f(); } finally { cur = o; } }, same = (a, b) => ['d', 'h', 'das', 'dbl', 'x'].every(k => a[k] === b[k]);
/* the rows of a chart. 18 to 20 and 5 to 7 share a row with 17 and 8 unless a rule makes them differ */
const top = R => R.x === 1 && bestAt('17', 9, R) === 'R', low = R => [3, 4].some(i => bestAt('8', i, R) === 'D');
const rows = (g, R = cur) => g === 'soft' ? SOFT : g === 'pair' ? PAIR : (top(R) ? ['18'] : []).concat(HARD, low(R) ? ['7'] : []);
/* names of hands */
const CN = { 1: 'ace', 10: '10' }, cn = n => CN[n] || String(n), aAn = w => (/^(a|8|11|18)/.test(w) ? 'an ' : 'a ') + w;
const span = (k, R) => ({ 17: top(R) ? null : ['17+', '17 or more'], 18: ['18+', '18 to 20'], 8: low(R) ? null : ['5-8', '5 to 8'], 7: ['5-7', '5 to 7'] })[num(k)];
const short = (k, R = cur) => { const n = num(k); return kind(k) === 'soft' ? 'A,' + (n - 11) : kind(k) === 'pair' ? n === 1 ? 'A,A' : `${n},${n}` : (span(k, R) || [String(n)])[0]; };
const long = (k, R = cur) => { const n = num(k); return kind(k) === 'soft' ? `Ace and ${n - 11}` : kind(k) === 'pair' ? n === 1 ? 'Two aces' : n === 10 ? 'Two 10-cards' : `Two ${n}s` : (span(k, R) || [0, String(n)])[1]; };
const inText = k => { const l = long(k); return kind(k) === 'hard' ? l : kind(k) === 'soft' ? 'an ' + l.toLowerCase() : l.toLowerCase(); };
window.BR = { LESSON, HARD, SOFT, PAIR, rows, GROUPS: { hard: HARD, soft: SOFT, pair: PAIR }, kind, num, tot, moves, canDbl, ev, bestOf, bestAt, outAt, edge, dealerEnds, use, within, same, short, long, inText, cn, aAn, get cur() { return cur; } };
})();
