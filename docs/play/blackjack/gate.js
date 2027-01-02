/* Learn Blackjack: the one unlock screen. Free: Parts 1 and 2, the hard chart, the hand on Home, four games, half the guide. $1.99 once opens the rest.
   Store builds set window.WS_STORE and bring window.WSPay (store.js). The web test build is all open unless "Act like the store version" is on in Test tools. */
(function () {
'use strict';
const A = () => window.APP, { h, UPS, best } = window.BJ, BR = window.BR, { Chart } = window.BP, STORE = !!window.WS_STORE, PRICE = '$1.99', PAY = () => window.WSPay || null, price = () => (PAY() && PAY().price) || PRICE;
const RC = '438af80a0b7f5726507bf091df1c3c8af35d1b8acb17f750fa019d8ef6422ac9'; /* fingerprint of the code the stores' reviewers get */
const FREE_PARTS = 2, FREE_ART = ['play', 'moves', 'splits', 'cant', 'pays', 'read', 'manners', 'edge', 'ins', 'words', 'real', 'safe'], FREE_GAME = ['table', 'sums'];
const full = () => !(STORE || A().S.set.locks) || !!A().S.set.owned;
const open = { part: n => full() || n <= FREE_PARTS, art: id => full() || FREE_ART.includes(id), game: id => full() || FREE_GAME.includes(id) };
const LOCK = '<svg class="lkd" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.500 7V5a3.500 3.500 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.800"/><rect x="2.500" y="7" width="11" height="7.500" rx="2" fill="currentColor"/></svg>';
/* put the small lock on a button that opens this screen */
const lock = (el, ok) => { if (!ok) { el.classList.add('locked'); el.insertAdjacentHTML('beforeend', LOCK); el.append(h('span', { class: 'vh' }, 'Part of the full app')); } return el; };
function got(msg, line) { A().S.set.owned = true; A().save(); const r = document.querySelector('.gate'); if (!r) return; const nx = A().nextUp(); r.querySelector('.panel').replaceChildren(h('h1', { class: 'h1' }, 'It’s all yours'), h('p', null, line), h('p', null, 'Every lesson, chart, game and page is open. Play them in any order.'), h('button', { class: 'btn', type: 'button', onclick: () => nx ? A().start(nx) : A().tab('home') }, nx ? 'Next lesson: ' + nx.lv.t : 'Go to Home'), h('button', { class: 'btn ghost sm', type: 'button', onclick: () => A().tab('chart') }, 'See all the charts')); window.WSNav && (r._nav = { key: 'gate', once: true }); }
function buy(el, msg) { WSK.stats.unlockTap(); if (!PAY()) { if (STORE) { msg.textContent = 'The store is not available right now. Try again in a moment.'; return; } return got(msg, 'Test only: this web version does not charge.'); }
  if (el.disabled) return; el.disabled = true; msg.textContent = ''; PAY().buy().then(ok => { if (ok) got(msg, 'Thank you. The full app is unlocked.'); else el.disabled = false; }).catch(er => { el.disabled = false; msg.textContent = (er && er.userMessage) || 'The purchase did not go through. You have not been charged.'; }); }
function restore(msg) { if (!PAY()) { msg.textContent = STORE ? 'The store is not available right now. Try again in a moment.' : 'In the store version, this checks your store account.'; return; }
  msg.textContent = 'Checking with the store…'; PAY().restore().then(ok => { if (ok) got(msg, 'Your purchase is back.'); else msg.textContent = 'No earlier purchase was found for this store account.'; }).catch(() => { msg.textContent = 'Could not reach the store. Try again.'; }); }
function code(inp, msg) { const v = inp.value.trim().toUpperCase(); if (!v) return; window.WSHA(v).then(x => { if (x === RC) got(msg, 'Review code accepted.'); else msg.textContent = 'That code did not work.'; }); }
function Gate() {
  WSK.stats.unlockView(); const msg = h('p', { class: 'hint', role: 'status' }), n = A().ALL.filter(e => !open.part(e.part.no)).length;
  const pic = g => BR.within(BR.LESSON, () => { const c = Chart({ rows: BR.GROUPS[g], cls: 'mini', label: 'Chart' }); BR.GROUPS[g].forEach(r => UPS.forEach((u, i) => c.set(r, i, best(/^\d/.test(r) ? +r : r, u)))); return c; });
  const inp = h('input', { class: 'srch', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Review code' }), rc = h('div', { class: 'row', hidden: true }, inp, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => code(inp, msg) }, 'Use code')); let taps = 0;
  const r = h('main', { class: 'screen gate' }, A().topbar('The full app', () => WSNav.back()), h('section', { class: 'panel' },
    h('h1', { class: 'h1', onclick: () => { if (STORE && ++taps === 7) { rc.hidden = false; inp.focus(); } } }, 'Learn every hand there is'),
    h('div', { class: 'gch' }, h('div', null, pic('soft'), h('span', null, 'With an ace')), h('div', null, pic('pair'), h('span', null, 'Pairs'))),
    h('ul', null, h('li', null, `${n} more lessons: doubles, aces, pairs, counting`), h('li', null, 'Ace and pair charts, for any table’s rules'), h('li', null, 'Look up a hand and see its odds'), h('li', null, 'Real hands, speed deal, three more games'), h('li', null, 'The rest of the player’s guide')),
    h('button', { class: 'btn buy', type: 'button', onclick: ev => buy(ev.currentTarget, msg) }, `Unlock it all: ${price()}`), h('p', { class: 'hint' }, 'Pay once. No ads. No subscription.'),
    h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => WSNav.back() }, 'Not now'), h('button', { class: 'btn ghost sm', type: 'button', onclick: () => restore(msg) }, 'Restore purchase')), rc, msg));
  r._nav = { key: 'gate', once: true }; return r;
}
window.BGate = { Gate, LOCK, open, full, lock, check() { if (PAY() && !A().S.set.owned && PAY().owned) PAY().owned().then(ok => { if (ok) { A().S.set.owned = true; A().save(); if (document.querySelector('.tabbed')) A().show(A().Home()); } }).catch(() => {}); } };
})();
