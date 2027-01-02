// Every screen fits between the top and bottom bars, on any phone, without scrolling.
// 1. tighten the spacing (t1, t2), 2. shrink the words and pictures a little, 3. split what is still too long into pages.
(() => {
  const $ = id => document.getElementById(id), app = $('app'), main = $('main'), foot = $('foot'), popIn = $('popIn');
  const LONG = { report: .84, over: .88 }, MIN = innerHeight < 600 ? .64 : .68, STEP = [1, .96, .92, .88, .84, .8, .76, .72, .68, MIN];
  const over = e => e.scrollHeight - e.clientHeight > 2, full = () => over(main) || [...main.querySelectorAll('.sheet,.say')].some(over);
  let key = '', from = 0, pages = null, at = 0, feet = '';
  const scale = z => { main.style.cssText = ''; if (z === 1) return; const h = main.clientHeight, w = main.clientWidth; main.style.cssText = `--z:${z};flex:0 0 ${h / z}px;width:${w / z}px;margin-bottom:${h - h / z}px;transform:scale(${z});transform-origin:0 0`; };
  const level = i => { app.classList.toggle('t1', i > 0); app.classList.toggle('t2', i > 1); scale(STEP[Math.max(0, i - 2)]); };
  const kids = () => [...main.children].filter(e => e.id !== 'sndPage'), leaves = () => kids().flatMap(e => /^(tale|lb2|ledger|weave|warn|crowns)/.test(e.className) ? [...e.children].filter(x => x.tagName !== 'H3') : [e]).filter(e => e.offsetHeight || e.getClientRects().length);
  const only = (L, a, b) => { L.forEach((e, i) => e.classList.toggle('pgh', i < a || i >= b)); for (const c of kids()) if (!L.includes(c)) c.classList.toggle('pgh', !L.some((e, i) => i >= a && i < b && c.contains(e))); };
  const cut = L => { const out = []; let a = 0; while (a < L.length) { let b = a + 1; app.classList.toggle('pg2', a > 0); only(L, a, b); while (b < L.length) { only(L, a, b + 1); if (over(main)) break; b++; } while (b < L.length && b > a + 1 && L[b - 1].tagName === 'H3') b--; out.push([a, b]); a = b; } return out; };
  function turn(d) { if (!pages || at + d < 0 || at + d >= pages.length) return false; at += d; draw(); return true; }
  function draw() {
    const last = at === pages.length - 1, n = `${at + 1} of ${pages.length}`, L = leaves.list; only(L, ...pages[at]); main.scrollTop = 0; app.classList.toggle('pg2', at > 0);
    if (K.App.scr === 'over') { let b = $('pgbar'); if (!b) { b = document.createElement('div'); b.id = 'pgbar'; foot.before(b); } b.innerHTML = `<button data-act="pgt" data-v="-1" aria-label="Page back"${at ? '' : ' disabled'}>‹</button><b>${['How it ended', 'Your story'][at] || 'Your story'}<em>${n}</em></b><button data-act="pgt" data-v="1" aria-label="Next page"${last ? ' disabled' : ''}>›</button>`; return; }
    foot.innerHTML = (at ? '<button class="btn line pgb" data-act="pgt" data-v="-1" aria-label="Page back">‹</button>' : '') + (last ? feet : `<button class="btn gold" data-act="pgt" data-v="1">More news<small>${n}</small></button>`);
  }
  // always measured with the screen's own buttons, never with the page buttons, or the last page loses its way out
  K.fit = again => {
    const scr = K.App.scr, k = scr + (K.App.g ? K.App.g.t : '') + (main.querySelector('h2') || {}).textContent;
    const bar = $('pgbar'); if (bar) bar.remove(); if (foot.querySelector('[data-act="pgt"]')) foot.innerHTML = feet; else feet = foot.innerHTML; const keep = again && k === key ? at : 0; pages = null; at = 0; app.classList.remove('pg2'); leaves.list = null; main.querySelectorAll('.pgh').forEach(e => e.classList.remove('pgh'));
    app.classList.remove('nomap'); if (k !== key) { key = k; from = 0; } const low = LONG[scr] || MIN; let i = from; level(i);
    while (full() && i < STEP.length + 1 && STEP[Math.max(0, i - 1)] >= low) level(++i);
    from = i;
    if (LONG[scr] && over(main)) { if (scr === 'over') { const b = document.createElement('div'); b.id = 'pgbar'; b.innerHTML = '<b>.</b>'; foot.before(b); level(i); } const L = leaves.list = leaves(); pages = cut(L); if (pages.length < 2) { only(L, 0, L.length); pages = null; app.classList.remove('pg2'); const b = $('pgbar'); if (b) b.remove(); } else { at = Math.min(keep, pages.length - 1); draw(); } }
    const mw = main.querySelector('.lnd') && main.querySelector('.mapw'); if (mw && mw.clientHeight * (STEP[Math.max(0, i - 2)] || 1) < 150) { app.classList.add('nomap'); while (full() && i < STEP.length + 1) level(++i); if (full()) { app.classList.remove('nomap'); level(i = from); } } // a map too small to tap becomes a row of names
    const sm = main.querySelector('.mapw.sm'); if (sm) sm.classList.toggle('thin', sm.clientHeight < 80); // too low to read as a map
    if (K.fitHall) K.fitHall();
  };
  K.fitPop = () => { popIn.style.cssText = ''; popIn.classList.remove('tight'); if (over(popIn)) popIn.classList.add('tight'); let z = 1; while (over(popIn) && z > .72) { z -= .04; popIn.style.cssText = `--z:${z};width:${100 / z}%;max-height:${100 / z}%;transform:scale(${z});transform-origin:50% 50%;animation:none;justify-self:center`; } };
  let tall = 0; const f0 = K.fit; K.fit = a => { f0(a); tall = main.offsetTop + '/' + foot.offsetTop; }; // the top bar can grow after the screen is drawn
  K.refit = () => { if (main.firstChild && main.className === 's-' + K.App.scr && tall && tall !== main.offsetTop + '/' + foot.offsetTop) K.fit(true); };
  K.pageBack = () => turn(-1); K.pageTurn = d => { if (turn(d)) { K.snd && K.snd('page'); return true; } return false; };
  let w = 0; const re = () => { clearTimeout(w); w = setTimeout(() => { from = 0; K.App.scr && K.fit(true); }, 60); };
  window.addEventListener('resize', re); if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
})();
