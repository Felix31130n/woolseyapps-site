// Run the Kingdom: the free part and the full game, settings, privacy, sharing and the store's one rating question.
// Free: every lesson and one whole reign to its very end, win or lose, with free steps back. The full game is one purchase.
(function () {
'use strict';
const K = window.K, A = K.App, btn = K.btn, get = A.get, put = A.put, REC = 'kingsword_records_v1', OWN = 'kingsword_owned', LOCKT = 'kingsword_locktest';
const NAME = 'Run the Kingdom', STORE = !!window.WS_STORE, WEB = 'https://woolseyapps.com', CODE = '9f85c2ad7eb30f3b3613b86ada915abac2cf64bde19d243bd78a972510d9dd50';
const PAY = () => window.WSPay || null, price = () => (PAY() && PAY().price) || '$1.99';
const owned = () => STORE ? get(OWN) === 1 : get(LOCKT) !== 1, done = () => { const r = get(REC); return !!(r && r.names && Object.keys(r.names).length); };
let paying = 0, taps = 0, from = null;
K.owned = owned;
// a second reign, or another ruler, is the full game. A reign already begun always goes on
K.gate = (r) => { if (owned() || (!done() && (!r || r === 'heir'))) return false; unlock(r); return true; };
const say = t => { const m = document.getElementById('payMsg'); if (m) { m.textContent = t; m.scrollIntoView({ block: 'nearest' }); } };
const got = t => { put(OWN, 1); put(LOCKT, 0); K.snd('win'); say(t); if (A.scr === 'unlock') document.getElementById('foot').innerHTML = btn('Rule again', 'pick', 'gold'); setTimeout(() => { if (A.scr === 'unlock') { const f = from; from = null; if (f === 'settings') K.settings(); else K.ACT.pick(); } }, 1300); };
function unlock(r) {
  from = r || null; taps = 0; const rec = get(REC) || { names: {} }, d = done(), g = A.g && A.g.over ? A.g : null, best = Math.max(0, ...Object.values(rec.best || {}));
  A.les = null; const row = (art, t) => `<div class="ulr">${K.motif(art, 38)}<p>${t}</p></div>`;
  K.show('unlock', `<div class="ulh">${['ash', 'heir', 'wren'].map(x => K.head(x, 1, 104)).join('')}</div><div class="say"><h2 id="ulT">${d ? 'Take the crown again' : 'The full game'}</h2><p>${d ? `History calls you ${K.RULERS[g ? g.ruler : 'heir'].name} ${g ? K.epithet(g).name : Object.keys(rec.names).pop()}. You won ${best} of 5 crowns. Your lessons and your first reign stay free.` : 'The lessons and one whole reign as Rowan are free. The rest is one purchase.'}</p></div>
  <div class="ulb"><h3>The full game opens</h3>${row('crown', '<b>As many reigns as you like.</b> New matters at court, a new poisoner and a new war every time.')}${row('sword', '<b>Two more rulers.</b> Ash has a big army and little gold. Wren is rich, and the lords are not sure about it.')}${row('scales', '<b>Room to try it all.</b> Three levels and five noble houses, with each ruler.')}<p class="uls">Pay once and keep it. No ads. No subscription.</p><p id="payMsg" role="status"></p><div id="rcBox" class="hide"><input id="rcIn" autocomplete="off" placeholder="Code" aria-label="Review code">${btn('Use code', 'rcuse', 'red')}</div>${btn('Restore purchase', 'restore', 'line')}</div>`,
    btn(`Unlock for ${price()}`, 'buyfull', 'gold') + btn('Not now', 'unback', 'line'));
  document.getElementById('ulT').onclick = () => { if (++taps >= 7) { document.getElementById('rcBox').classList.remove('hide'); K.fit(true); document.getElementById('rcIn').focus(); } };
}
K.unlock = unlock;
const priv = () => K.pop('<h2>Privacy policy</h2><p>This game collects nothing about you. There are no accounts, no ads and no tracking.</p><p>Your reigns, records and settings are saved only on this device. Deleting the app deletes them.</p><p>If you buy the full game, the app store handles the payment. We never see your payment details.</p><p>Questions: woolseystudios@gmail.com</p>');
K.settings = () => {
  A.les = null; A.g = null; const it = (act, art, t, s) => `<button class="mi" data-act="${act}">${K.motif(art, 40)}<span><b>${t}</b><em>${s}</em></span></button>`, own = owned();
  K.show('settings', `<h2>Settings</h2>${it('full', 'crown', own ? 'You have the full game' : 'The full game', own ? 'Thank you. It is yours for good.' : `One payment of ${price()}. Restore a purchase here too.`)}${it('sharegame', 'letter', 'Share the game', navigator.share ? 'Send the link to a friend' : 'Copy the link for a friend')}${PAY() && PAY().redeem ? it('redeem', 'coin', 'Enter a store code', 'Opens the store’s own page for codes') : ''}${PAY() && PAY().rate ? it('rateapp', 'bell', 'Rate this app', 'Opens its page in the store') : ''}${it('privacy', 'seal', 'Privacy policy', 'We collect nothing')}<p class="uls">${NAME}, by Woolsey Studios. All people and places are made up.</p>${STORE ? '' : `<div class="ulb"><h3>Test tools</h3><p>Only in this test version. With the lock on, the game asks for the full game after one reign, like the store version will.</p>${btn(get(LOCKT) === 1 ? 'The lock is on. Turn it off' : 'Try the $1.99 lock', 'lockt', 'red')}</div>`}`, btn('Back', 'title', 'line'));
};
Object.assign(K.ACT, {
  settings: () => { K.unpop(); K.settings(); }, privacy: priv, full: () => { if (!owned()) unlock('settings'); }, redeem: () => PAY().redeem(), rateapp: () => PAY().rate(), lockt: () => { put(LOCKT, get(LOCKT) === 1 ? 0 : 1); K.settings(); },
  sharegame: () => { if (navigator.share) return navigator.share({ title: NAME, text: 'Everyone wants a promise. You can’t keep them all.', url: WEB }).catch(() => {}); try { navigator.clipboard.writeText(WEB).catch(() => {}); } catch (e) {} K.pop(`<h2>Share the game</h2><p>Send your friends to ${WEB.slice(8)}.</p>`); },
  unback: () => from === 'settings' ? K.settings() : A.g && A.g.over ? K.route() : K.ACT.title(),
  buyfull: () => { if (paying) return; if (!PAY()) return STORE ? say('The store is not available right now. Try again in a moment.') : got('Unlocked. This web version is a test and does not charge.'); paying = 1; say('Opening the store...'); Promise.resolve().then(() => PAY().buy()).then(ok => { paying = 0; ok ? got('The full game is yours.') : say(''); }).catch(e => { paying = 0; say((e && e.userMessage) || 'The purchase did not go through. You have not been charged.'); }); },
  restore: () => { if (!PAY()) return say(STORE ? 'The store is not available right now.' : 'Nothing to restore in this web version.'); say('Checking...'); Promise.resolve().then(() => PAY().restore()).then(ok => ok ? got('Purchase restored. The full game is open.') : say('No purchase found for this store account.')).catch(() => say('Could not reach the store. Try again in a moment.')); },
  rcuse: () => { const v = (document.getElementById('rcIn').value || '').trim().toUpperCase(); if (!v) return say('Type the code first.'); WSHA(v).then(h => h === CODE ? got('Code accepted. The full game is open.') : say('That code did not work.')); }
});
// a purchase made on another phone, or after a reinstall, is found quietly at the start
if (STORE && !owned()) setTimeout(() => { const p = PAY(); if (p && p.owned) Promise.resolve().then(() => p.owned()).then(ok => { if (ok) put(OWN, 1); }).catch(() => {}); }, 2500);
// the store's own rating window, only right after a good moment (a lesson passed, a crown held): from the 2nd opening, three times at most,
// 30 days and 3 openings apart (Matt, Dec 27 2026). The store decides if anything shows
const RATE = 'wsk-rate-runthekingdom', ro = () => get(RATE) || {}; { const o = ro(); o.n = (o.n || 0) + 1; put(RATE, o); }
const ready = () => { const o = ro(), P = PAY(); return !!(P && P.review) && o.n >= 2 && (o.asks || 0) < 3 && (!o.asks || (Date.now() - (o.last || 0) >= 30 * 864e5 && o.n >= (o.nAt || 0) + 3)); };
K.rateAsk = scr => { if (ready()) setTimeout(() => { if (A.scr !== scr || !ready()) return; const o = ro(); o.asks = (o.asks || 0) + 1; o.last = Date.now(); o.nAt = o.n; put(RATE, o); try { window.WSPay.review(); } catch (e) {} }, 3000); };
window.WS_MORE = { review: !STORE, self: 'runthekingdom', theme: { bg: '#5c0720', panel: '#7f0f2c', ink: '#ffffff', dim: '#ffe6b3', line: '#ffc52e', accent: '#ffc52e', accentInk: '#3a0716', fd: 'Grenze,Georgia,serif', fb: 'Aleg,sans-serif' }, mounts: [{ sel: '#sndTitle', where: 'prepend' }] };
})();
