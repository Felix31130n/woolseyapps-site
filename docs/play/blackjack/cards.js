/* Learn Blackjack: cards, hands, pictures and sounds. Nothing in here knows about lessons. */
(function () {
'use strict';
const h = (tag, a, ...kids) => { const e = document.createElement(tag); for (const k in a || {}) { const v = a[k]; if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') e.style.cssText = v; else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v); } kids.flat(9).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); }); return e; };
const X = { rate: 1 }, wait = ms => new Promise(f => setTimeout(f, ms * X.rate)), RM = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[ri(0, a.length - 1)], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- card math. A card is 'Ks', '7h', 'Td' ... ---- */
const UPS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'A'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K'];
const val = c => c[0] === 'A' ? 1 : 'TJQK'.includes(c[0]) ? 10 : +c[0], rk = c => c[0] === 'T' ? '10' : c[0];
const total = cs => { let t = 0, a = false; cs.forEach(c => { t += val(c); a = a || c[0] === 'A'; }); return a && t + 10 <= 21 ? { t: t + 10, soft: true } : { t, soft: false }; };
const isBJ = cs => cs.length === 2 && total(cs).t === 21, col = c => { const v = val(c); return v === 1 ? 9 : v - 2; };
const NAME = { A: 'ace', T: '10', J: 'jack', Q: 'queen', K: 'king' }, nm = c => NAME[c[0]] || c[0], an = c => (/^(A|8)/.test(c[0]) ? 'an ' : 'a ') + nm(c);
const dealerDraws = cs => { const x = total(cs); return x.t < 17 || (x.t === 17 && x.soft && !!window.BR.cur.h); };

/* ---- drawing ---- */
const SP = { h: 'M12 21.500C5 15.500 1.800 12 1.800 7.900A5.300 5.300 0 0 1 12 5.700a5.300 5.300 0 0 1 10.200 2.200c0 4.100-3.200 7.600-10.200 13.600z', d: 'M12 1.200L20.500 12 12 22.800 3.500 12z', s: 'M12 1.200C8 6.500 2.300 9.800 2.300 14.300a4.700 4.700 0 0 0 8.500 2.700c-.2 2.300-.9 4-2.400 5.500h7.200c-1.500-1.500-2.200-3.200-2.400-5.500a4.700 4.700 0 0 0 8.500-2.700C21.700 9.800 16 6.500 12 1.200z', c: 'M12 1.300a4.900 4.900 0 0 0-4.100 7.600A4.900 4.900 0 1 0 10.800 17c-.2 2.300-.9 4-2.400 5.500h7.200c-1.500-1.500-2.200-3.200-2.400-5.500a4.900 4.900 0 1 0 2.900-8.100A4.900 4.900 0 0 0 12 1.300z' };
const suit = s => `<svg viewBox="0 0 24 24" class="su" aria-hidden="true"><path d="${SP[s]}"/></svg>`;
/* court cards: one bold flat bust each, cut off by the card's edge */
const COURT = {
  K: s => `<path d="M8 74c0-17 9-24 24-24s24 7 24 24z" fill="#1f49c7"/><path d="M26 50l6 24 6-24z" fill="#ffc72e"/><path d="M8 74c0-14 6-21 14-23l5 23zM56 74c0-14-6-21-14-23l-5 23z" fill="${s}"/><circle cx="32" cy="34" r="13" fill="#ffe0c2"/><path d="M18 33c0 17 6 23 14 23s14-6 14-23c-3 7-8 8-14 8s-11-1-14-8z" fill="#12173a"/><path d="M27 42h10" stroke="#ffe0c2" stroke-width="2" stroke-linecap="round"/><path d="M15 25L12 6l10 8L32 2l10 12L52 6l-3 19z" fill="#ffc72e" stroke="#12173a" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="17" r="3" fill="${s}"/><path d="M26 32h3M35 32h3" stroke="#12173a" stroke-width="2.600" stroke-linecap="round"/>`,
  Q: s => `<path d="M15 60c-6-34 2-46 17-46s23 12 17 46z" fill="${s === '#12173a' ? '#5a2f1a' : '#12173a'}"/><path d="M8 74c0-16 9-22 24-22s24 6 24 22z" fill="${s}"/><path d="M22 53c2 7 6 10 10 10s8-3 10-10z" fill="#ffe0c2"/><circle cx="32" cy="36" r="13" fill="#ffe0c2"/><path d="M19 34c1-9 6-13 13-13s12 4 13 13c-6-1-10-3-13-7-3 4-7 6-13 7z" fill="${s === '#12173a' ? '#5a2f1a' : '#12173a'}"/><path d="M17 20l1-13 7 6 7-9 7 9 7-6 1 13c-9-4-21-4-30 0z" fill="#ffc72e" stroke="#12173a" stroke-width="2" stroke-linejoin="round"/><path d="M26 36h3M35 36h3" stroke="#12173a" stroke-width="2.600" stroke-linecap="round"/><path d="M28 43c3 2 5 2 8 0" stroke="#e5352b" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="32" cy="66" r="3" fill="#ffc72e"/>`,
  J: s => `<path d="M8 74c0-16 9-22 24-22s24 6 24 22z" fill="${s}"/><path d="M20 54l12 20 12-20-6 0-6 9-6-9z" fill="#ffc72e"/><path d="M17 24h30v18H17z" fill="#d98a2b"/><circle cx="32" cy="36" r="13" fill="#ffe0c2"/><path d="M12 26c1-12 9-17 20-17s18 4 21 14c-12-3-28-2-41 3z" fill="#1f49c7" stroke="#12173a" stroke-width="2" stroke-linejoin="round"/><path d="M44 12c3-6 8-9 14-9-1 7-5 12-12 14z" fill="#ffc72e" stroke="#12173a" stroke-width="2" stroke-linejoin="round"/><path d="M26 35h3M35 35h3" stroke="#12173a" stroke-width="2.600" stroke-linecap="round"/><path d="M28 43c3 1.500 5 1.500 8 0" stroke="#12173a" stroke-width="2.200" fill="none" stroke-linecap="round"/>` };
function face(c) { const red = 'hd'.includes(c[1]), k = c[0]; return `<b class="ix">${rk(c)}</b><i class="sx">${suit(c[1])}</i>` + (COURT[k] ? `<svg class="ct" viewBox="0 0 64 74" aria-hidden="true">${COURT[k](red ? '#e5352b' : '#12173a')}</svg>` : `<i class="bp">${suit(c[1])}</i>`); }
const card = (c, back) => h('div', { class: 'card' + ('hd'.includes(c[1]) ? ' red' : '') + (back ? ' down' : ''), 'data-c': c, role: 'img', 'aria-label': back ? 'Hidden card' : nm(c) }, h('div', { class: 'cf', html: face(c) }), h('div', { class: 'cb' }));
const mini = u => h('span', { class: 'mc' + (u === 'A' || u === 'T' ? ' ' + u : '') }, u === 'T' ? '10' : u);
const flip = el => { el.classList.remove('down'); el.setAttribute('aria-label', nm(el.dataset.c)); Snd.play('flip'); };

/* one side of the table: a fan of cards and a round total */
function Seat(name, o = {}) {
  const hand = h('div', { class: 'hand' }), tot = h('span', { class: 'tot', hidden: true }), el = h('div', { class: 'seat ' + (o.cls || '') }, h('span', { class: 'who' }, name), h('div', { class: 'hw' }, hand, tot)), cs = [];
  const show = v => { tot.hidden = v == null; if (v != null) { tot.textContent = v; tot.classList.toggle('word', isNaN(v)); tot.classList.toggle('bust', typeof v === 'number' && v > 21); } };
  const S = { el, cs, tot, show, o, count: () => total(cs).t, auto: () => { if (o.total === false) return; const x = total(cs.filter((c, i) => !hand.children[i].classList.contains('down'))); show(o.soft && x.soft && x.t < 21 ? 'Soft ' + x.t : x.t || null); },
    async add(c, k = {}) { cs.push(c); const e = card(c, k.down); hand.append(e); hand.style.setProperty('--n', cs.length); hand.classList.toggle('many', cs.length > 2); hand.classList.toggle('lots', cs.length > 3); if (!k.still && !RM()) { Snd.play('deal'); const r = hand.getBoundingClientRect(); e.animate([{ transform: `translate(${Math.max(80, innerWidth - r.left)}px,-160px) rotate(38deg)`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: Math.max(1, 300 * X.rate), easing: 'cubic-bezier(.2,.8,.3,1)' }); await wait(k.gap == null ? 210 : k.gap); } if (!k.quiet) S.auto(); return e; },
    async flip(i) { flip(hand.children[i]); await wait(280); S.auto(); }, hand };
  return S;
}

/* ---- numbers from the exact table (rules.js) ---- */
const R_ = window.BR, U10 = u => UPS.indexOf(u === 'J' || u === 'Q' || u === 'K' ? 'T' : u);
const best = (k, u) => R_.bestAt(k, U10(u)), out = (k, u, m) => R_.outAt(k, U10(u), m), bust = u => Math.round(R_.dealerEnds(U10(u))[5] * 100);
const MOVE = { H: 'Hit', S: 'Stand', D: 'Double', P: 'Split', R: 'Surrender' }, MC = { H: 'hit', S: 'stand', D: 'dbl', P: 'spl', R: 'sur' };
const signed = v => v > 0 ? 'Up ' + v : v < 0 ? 'Down ' + -v : 'Even';

/* 100 deals of the same hand, move by move */
function bars(k, u, moves, good) {
  const rs = moves.map(m => [m, out(k, u, m)]), i = U10(u), gap = rs.length > 1 ? Math.abs(R_.ev(k, i, moves[0]) - R_.ev(k, i, moves[1])) * 100 : 9, other = rs.find(r => r[0] !== good), close = gap < 1; if (close || (other && good && out(k, u, good).net <= other[1].net)) rs.forEach(r => { r[1].net = Math.round(R_.ev(k, i, r[0]) * 1000) / 10; }); /* near ties need the decimal, or the winner looks like the loser */
  const tail = m => m === 'D' ? ', since each hand counts twice' : m === 'P' ? ', with two hands in play' : m === 'R' ? ', half a hand lost every time' : '';
  const el = h('div', { class: 'bars' + (moves.includes('R') ? ' sr' : ''), role: 'img', 'aria-label': `The same hand dealt 100 times. ` + rs.map(([m, r]) => `${MOVE[m]}: ${r.win == null ? '' : `win ${r.win}, tie ${r.tie}, lose ${r.lose}. `}${signed(r.net)}${tail(m)}.`).join(' ') }, h('div', { class: 'bh' }, h('span', { class: 'kk' }, '100 deals:', ['win', 'tie', 'lose'].map(w => h('span', null, h('i', { class: w[0] }), w))), h('span', null, 'Up or down')), rs.map(([m, r]) => h('div', { class: 'br' + (m === good ? ' ok' : '') }, h('b', null, MOVE[m]), h('div', { class: 'bt' }, r.win == null ? h('i', { class: 'x', style: 'flex-grow:1' }, m === 'P' ? 'two hands' : 'lose half') : [['w', r.win], ['t', r.tie], ['l', r.lose]].map(([c, n]) => n ? h('i', { class: c, style: `flex-grow:${n}` }, n > 6 ? n : '') : null)), h('span', { class: 'net' }, signed(r.net)))), close ? h('p', { class: 'cl' }, `Almost a tie. ${MOVE[good]} is ahead by less than 1.`) : odd(rs, good));
  el._net = (rs.find(r => r[0] === good) || rs[0])[1].net; return el;
}
/* the better move can win less often. Say why, or it looks like a mistake */
function odd(rs, good) { const g = (rs.find(r => r[0] === good) || [])[1], o = (rs.find(r => r[0] !== good && r[1].win != null) || [])[1]; if (!g || !o || g.win == null || g.win >= o.win) return null; return h('p', { class: 'cl' }, good === 'D' ? 'Double wins less often, but every win counts twice.' : `${MOVE[good]} wins less often, but it also loses less often.`); }
/* 100 small cards turning over: red ones went past 21 */
function dots(u, o = {}) {
  const n = bust(u), order = shuffle(Array.from({ length: 100 }, (_, i) => i < n)), g = h('div', { class: 'dg' }, order.map(() => h('i'))), num = h('b', null, '0'), el = h('div', { class: 'dots', role: 'img', 'aria-label': `${n} of 100 dealers bust starting from ${an(u)}` }, g, h('p', { class: 'dn', 'aria-hidden': 'true' }, num, ' of 100 went bust'));
  el.run = async () => { let k = 0; const cells = [...g.children], step = RM() || X.rate < .2 ? 100 : 2; for (let i = 0; i < 100; i += step) { for (let j = i; j < Math.min(100, i + step); j++) { cells[j].className = order[j] ? 'b' : 'm'; if (order[j]) k++; } num.textContent = k; if (step < 100) { if (i % 10 === 0) Snd.play('tick'); await wait(26); } } }; return el;
}
/* the ten dealer cards as columns: how often each one busts */
const dealers = o => h('div', { class: 'dcol', role: 'img', 'aria-label': 'How many of 100 dealers bust, by face-up card: ' + UPS.map(u => `${nm(u)} ${bust(u)}`).join(', ') }, UPS.map((u, i) => h('div', { class: i < 5 ? 'wk' : 'st' }, h('b', null, bust(u)), h('i', { style: `height:${bust(u) * 2.1}px;animation-delay:${i * 60}ms` }), mini(u))));
/* one row of the chart: ten squares */
const strip = (t, u, o = {}) => h('div', { class: 'strip', role: 'img', 'aria-label': `${R_.long(t)} against: ` + UPS.map(x => `${nm(x)} ${MOVE[best(t, x)].toLowerCase()}`).join(', ') }, UPS.map((x, i) => h('div', { class: x === u ? 'me' : '' }, mini(x), h('i', { class: 'sq ' + (o.hide && o.hide(i) ? '' : MC[best(t, x)]) }, o.hide && o.hide(i) ? '' : best(t, x)))));

/* ---- sound: short synthesized clicks and bells ---- */
const Snd = { on: true, ctx: null, play(n) { if (!Snd.on) return; try { const c = Snd.ctx = Snd.ctx || new (window.AudioContext || window.webkitAudioContext)(); if (c.state === 'suspended') c.resume(); const t = c.currentTime;
  const tone = (f, at, d, v, ty) => { const o = c.createOscillator(), g = c.createGain(); o.type = ty || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(v, t + at + .008); g.gain.exponentialRampToValueAtTime(.0008, t + at + d); o.connect(g).connect(c.destination); o.start(t + at); o.stop(t + at + d + .02); };
  const hiss = (at, d, v, f) => { const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 2); const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(c.destination); s.start(t + at); };
  ({ deal: () => hiss(0, .11, .5, 2600), flip: () => { hiss(0, .07, .5, 3600); hiss(.06, .05, .35, 1500); }, tap: () => hiss(0, .04, .4, 1100), tick: () => hiss(0, .02, .16, 4200), good: () => { tone(660, 0, .22, .12, 'triangle'); tone(990, .08, .3, .12, 'triangle'); }, bad: () => { tone(220, 0, .22, .13, 'triangle'); tone(185, .1, .26, .12, 'triangle'); }, paint: () => tone(520 + Math.random() * 160, 0, .07, .05, 'triangle'), win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .35, .11, 'triangle')) }[n] || (() => {}))(); } catch (e) {} } };
window.BJ = { h, X, wait, RM, ri, pick, shuffle, UPS, RANKS, val, rk, total, isBJ, col, nm, an, dealerDraws, card, mini, Seat, best, out, bust, signed, MOVE, MC, bars, dots, dealers, strip, Snd, U10, suit };
})();
