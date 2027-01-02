/* Sisyphus: Learn Philosophy, store build only: Parts 1 to 3 are free with nothing locked, plus one sample lesson for each paid topic that has its own store page (SAMPLE, by lesson id). One payment opens the rest (Matt, Dec 29 2026).
   The book's own files are not changed. This file listens to the book's screens from outside:
   it stops a tap that would open a paid lesson, adds small locks to every button that leads to one, and tidies Settings.
   A thinker's page is free when a free lesson teaches them. Free for everyone, as they show the whole book in outline: the ten questions, timeline, map, words, puzzles, search and progress.
   Loaded right after book.js and before the parts. window.WSPay comes from store.js (the real stores). */
(() => {
  const FREE = 3, SAMPLE = [] /* Stoicism, Buddhism, Taoism, God, politics, Nietzsche, existentialism, mind, ethics */, PRICE = '$19.99', CODE = 'f6499ee55d4401cb6ad5054598dd2cdd18dc641e3aafcb8998e6594abc16103a', CK = 'philosophy-owned', PRIV = 'https://docs.google.com/document/d/1xd0PD545zYZAt59RCrHc1_-PSjHk60bvVg4rZUuYpdI/edit';
  const book = document.getElementById('p'), partOf = {}, names = {}, pay = () => window.WSPay, ok = () => { try { return localStorage.getItem(CK) == '1' } catch (e) { return false } };
  const owned = () => ok() || !!(pay() && pay().owned), free = id => partOf[id] <= FREE || SAMPLE.includes(String(id)), paid = id => id in partOf && !free(id) && !owned();
  const TH = () => window.THINK || {}, tfree = k => !!TH()[k] && TH()[k].lessons.some(i => i in partOf && free(i)), tpaid = k => k in TH() && !tfree(k) && !owned();
  const add = BOOK.lesson; BOOK.lesson = (l, b) => { partOf[l.id] = l.part; names[l.id] = l.t; return add(l, b) };
  const count = f => Object.keys(partOf).filter(k => String(k)[0] != 'F' && f(k)).length, parts = () => Math.max(...Object.values(partOf));
  const h = (t, a, ...k) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([n, v]) => n.startsWith('on') ? e.addEventListener(n.slice(2), v) : e.setAttribute(n, v)); e.append(...k.filter(Boolean)); return e };
  const lock = '<svg class="lk" viewBox="0 0 24 24" role="img" aria-label="Locked"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v9H5z"/></svg>';
  let box, last;

  /* the unlock page */
  const close = () => { if (!box) return false; box.remove(); box = null; if (last && last.isConnected) last.focus(); return true };
  const show = go => {
    const g = aim(go), name = g && (g[0] == 'l' ? names[g[1]] : TH()[g[1]].name);
    close(); last = document.activeElement;
    const msg = h('p', { class: 't', role: 'status' }), off = () => { msg.textContent = 'The store isn’t available right now. Try again in a moment.' };
    const got = t => { box.firstChild.replaceChildren(h('h1', {}, t), h('p', {}, 'Every lesson in the book is open now. Thank you.'), h('button', { class: 'go', id: 'ul-on', onclick: () => { close(); marks(); if (g) { const b = [...book.querySelectorAll('[data-a]')].find(x => x.dataset.a == go); if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true })) } } }, g ? 'Go to ' + name : 'Carry on')) };
    const buy = h('button', { class: 'go', id: 'ul-buy', onclick: () => { if (!pay()) return off(); buy.disabled = true; msg.textContent = 'Opening the store…'; pay().buy().then(y => { buy.disabled = false; msg.textContent = ''; if (y) got('The whole book is yours.') }).catch(z => { buy.disabled = false; msg.textContent = (z && z.userMessage) || 'The purchase didn’t go through. You haven’t been charged.' }) } }, 'Open the whole book, ' + ((pay() && pay().price) || PRICE));
    const back = h('button', { class: 'op', id: 'ul-restore', onclick: () => { if (!pay()) return off(); msg.textContent = 'Looking for your purchase…'; pay().restore().then(y => y ? got('Your purchase is back.') : msg.textContent = 'No earlier purchase found.').catch(() => { msg.textContent = 'Could not reach the store. Try again.' }) } }, 'Restore purchase');
    const first = count(k => partOf[k] <= FREE), extra = count(k => free(k)) - first, rest = count(k => !free(k));
    box = h('div', { id: 'unlock', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Open the whole book' }, h('div', {},
      h('h1', {}, 'Open the whole book'),
      h('p', {}, `Parts 1 to ${FREE} are free: ${first} lessons, up to Aristotle. Parts ${FREE + 1} to ${parts()} have ${rest} more to open, from ancient ways to live to today’s arguments.`),
      extra ? h('p', { id: 'ul-extra' }, extra > 1 ? `${extra} lessons in the later parts are free to try. They say “Free” in Contents.` : 'One lesson in the later parts is free to try. It says “Free” in Contents.') : null,
      g && g[0] == 't' ? h('p', { id: 'ul-who' }, `You also get the page on ${name} and ${Object.keys(TH()).filter(k => !tfree(k)).length - 1} more thinkers.`) : null,
      h('ul', {}, ...['Pay once. No subscription and no ads.', 'Works without the internet.'].map(t => h('li', {}, t))),
      msg, buy, h('div', { class: 'two' }, back, h('button', { class: 'op', id: 'ul-no', onclick: close }, 'Not now'))));
    document.body.append(box); buy.focus({ preventScroll: true });
  };

  /* what a button leads to: a lesson (also a saved page of one), a thinker, or nothing we sell. Any tap on a paid one comes here first, whichever screen it is on */
  const aim = a => { let x; return (x = /^open:(.+)/.exec(a || '') || /^sg:(.+):\d+$/.exec(a || '')) && x[1] in partOf ? ['l', x[1]] : (x = /^(?:tk|cb|cm|ts):(\w+)/.exec(a || '')) && x[1] in TH() ? ['t', x[1]] : null };
  const need = t => { const g = aim(t.dataset.a); return !!g && (g[0] == 'l' ? paid(g[1]) : tpaid(g[1])) };
  book.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && need(t)) { e.preventDefault(); e.stopImmediatePropagation(); show(t.dataset.a) } }, true);

  /* locks in Contents; Settings without the test tools */
  let taps = 0;
  const hash = s => WSHA(s.trim().toUpperCase());
  const marks = () => {
    book.querySelectorAll('.row[data-a],.lnk[data-a],.tod[data-a],.wrapc [data-a]').forEach(r => { const has = r.querySelector('.lk'), n = need(r); if (n && !has) r.insertAdjacentHTML('beforeend', lock); if (!n && has) has.remove();
      const i = (/^open:(.+)/.exec(r.dataset.a) || [])[1], fr = r.querySelector('.fr'), s = i && partOf[i] > FREE && free(i) && !owned(); if (s && !fr) r.insertAdjacentHTML('beforeend', '<span class="fr">Free</span>'); if (!s && fr) fr.remove() });
    if (book.querySelector('#ul-set')) return; const t = [...book.querySelectorAll('.toc h3')].find(x => x.textContent == 'Test tools'); if (!t) return;
    const toc = t.parentNode, note = t.nextElementSibling; if (note && note.tagName == 'P') note.remove();
    ['bz', 'due'].forEach(a => { const b = toc.querySelector(`[data-a="${a}"]`); if (b) { const g = b.nextElementSibling; if (g && !g.dataset.a && !g.textContent) g.remove(); b.remove() } });
    t.textContent = 'Your book'; const H = toc.querySelector('h1'), code = h('div', { id: 'ul-code' }); H.addEventListener('click', () => { if (++taps >= 7 && !code.firstChild && !owned()) { const i = h('input', { 'aria-label': 'Review code', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false' }), m = h('p', { class: 't', role: 'status' }); code.append(h('p', {}, 'Have a review code?'), h('form', { onsubmit: e => { e.preventDefault(); hash(i.value).then(x => { if (x != CODE) return m.textContent = 'That code did not work. Check the letters and try again.'; try { localStorage.setItem(CK, '1') } catch (e) { } m.textContent = 'Every lesson is open.' }) } }, i, h('button', { class: 'op', type: 'submit' }, 'Use code')), m) } });
    const w = toc.querySelector('[data-a="wipe"]'), more = h('div', { id: 'ul-set' }, owned() ? h('p', { class: 't' }, 'The whole book is open.') : h('button', { class: 'op', id: 'ul-open', onclick: () => show() }, 'Open the whole book, ' + ((pay() && pay().price) || PRICE)), owned() || !pay() ? null : h('button', { class: 'op', id: 'ul-back', onclick: () => { show(); document.getElementById('ul-restore').click() } }, 'Restore purchase'), pay() && pay().ratePage && pay().canRate ? h('button', { class: 'op', onclick: () => pay().ratePage() }, 'Rate this app') : null, h('p', {}, 'What you write stays in this browser. We collect nothing about you. ', h('a', { href: PRIV, target: '_blank', rel: 'noopener' }, 'Privacy policy')), code);
    toc.insertBefore(more, w);
  };
  /* one request for a store rating, through the store's own box, on the "done" page of a lesson once five are finished (never after a final, never twice) */
  const RK = 'philosophy-asked'; let asking;
  const rate = () => {
    const T = window.__test, end = () => { const s = T && T.state(); return s && s.screen == 'end' && String(s.id || '')[0] != 'F' && Object.keys(T.S().done).length >= 5 };
    if (asking || box || !pay() || !pay().review || !end()) return;
    try { if (localStorage.getItem(RK)) return } catch (e) { return }
    asking = setTimeout(() => { asking = 0; if (box || !end()) return; try { localStorage.setItem(RK, '1') } catch (e) { return } pay().review() }, 1500);
  };
  new MutationObserver(() => { marks(); rate() }).observe(book, { childList: true, subtree: true });
  addEventListener('keydown', e => { if (e.key == 'Escape' && close()) e.stopImmediatePropagation() }, true);
  window.UNLOCK = { show, close, owned, paid, free, SAMPLE, partOf, names, tfree, need };
})();
