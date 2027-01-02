/* Woolsey Studios shared navigation (v1, Dec 24 2026). Matt, Dec 23 2026: "all apps need "menu" buttons or home
   buttons that easily bring you back to the home screen. And all apps should return to the previous screen when the
   back button is hit."
   What it does:
   - Remembers the screens the player opened. Back goes to the one before it, at the same scroll position.
   - Draws a back button and a home button in the app's top bar on every screen except home and the title screen.
   - The phone's own back button (Android) and the web browser's back button do the same thing as the drawn one.
     An open pop-up (tour, how-to-play coach, More apps, stats) closes first. On home, Android back leaves the app.
   How an app uses it: load this file before the app's own script, call WSNav.setup once, then WSNav.at for every
   screen shown.
     WSNav.setup({ home(), bars: [{ sel, where, cls }], theme, css, host, pops: [[overlay selector, close button selector]] })
     bars: where the two buttons go. where = prepend | append | before | after | replace (replace swaps out the old X).
     host: a screen with no bar at all gets the two buttons at the top of this element.
     at(key, redo, opts): key names the screen, redo() opens it again.
       opts.home   the home screen          opts.root  a title screen in front of home (no buttons there)
       opts.flow   part of playing a level (lesson cards): forgotten once the level's result shows
       opts.once   can't be reopened as it was (a level or game in progress): forgotten when left
       opts.end    a result screen: Back skips the finished level, and starting another level replaces it
       opts.inner  a function that steps back inside the screen first; it returns true when it did something
   Phone builds: tools/store-src.js connects the Android back button (see WSNav.back). */
(function () {
  const C = { home() {}, bars: [], css: '', pops: [['.wsm-ov', '.wsm-x'], ['.wsk-tour', '.wsk-skip'], ['.wsk-ov', '[data-x=close],.wsk-x']] };
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  let stack = [], redoing = false;
  const top = () => stack[stack.length - 1];

  const st = document.createElement('style'); st.id = 'wsn-css'; document.head.appendChild(st);
  function setup(o) {
    const t = Object.assign({ line: 'rgba(255,255,255,.28)', panel: 'rgba(255,255,255,.08)', ink: 'currentColor', accent: '#ffd23f', radius: '12px' }, o.theme);
    C.home = o.home || C.home; C.bars = o.bars || C.bars; C.host = o.host || ''; C.pops = (o.pops || []).concat(C.pops);
    st.textContent = `.wsn{display:inline-flex;gap:6px;flex:none;align-items:center}
.wsn .wsn-b{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;border-radius:${t.radius};border:1.5px solid ${t.line};background:${t.panel};color:${t.ink};box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.wsn .wsn-b svg{width:24px;height:24px;display:block;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.wsn .wsn-b:active{transform:translateY(1px)}
.wsn .wsn-b:focus-visible{outline:3px solid ${t.accent};outline-offset:2px}
${o.css || ''}`;
  }
  const BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.2L12 4l8 7.2M6.2 9.6V20h11.6V9.6M10 20v-5.6h4V20"/></svg>';

  const shown = el => !!el && el.isConnected && el.getClientRects().length > 0;
  function closePop() {
    const d = [...document.querySelectorAll('dialog[open]')].pop(); if (d) { d.close(); return true; }
    for (const [box, x] of C.pops) for (const o of [...document.querySelectorAll(box)].reverse()) {
      if (!shown(o)) continue;
      if (typeof x === 'function') { x(o); return true; }
      const b = o.querySelector(x); if (b) { b.click(); return true; }
      /* a pop-up with no marked close button (such as "How to play" with only "Got it"): its one button closes it */
      const bs = o.querySelectorAll('button'); if (box === '.wsk-ov') { if (bs.length === 1) bs[0].click(); else o.remove(); return true; }
    }
    return false;
  }
  function group() {
    const g = document.createElement('span'); g.className = 'wsn';
    const mk = (cls, label, svg, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wsn-b ' + cls; b.setAttribute('aria-label', label); b.title = label; b.innerHTML = svg; b.addEventListener('click', e => { e.stopPropagation(); f(); }); g.appendChild(b); };
    mk('wsn-back', 'Back', BACK, back); mk('wsn-home', 'Home', HOME, home);
    return g;
  }
  function paint() {
    const p = top(), off = !p || p.home || p.root;
    document.documentElement.classList.toggle('wsn-in', !off);
    if (off) { document.querySelectorAll('.wsn').forEach(x => x.remove()); return; }
    let drawn = !!document.querySelector('.wsn');
    C.bars.forEach(b => [...document.querySelectorAll(b.sel)].slice(0, 1).forEach(el => {
      const host = b.where === 'prepend' || b.where === 'append' ? el : el.parentNode;
      if (!host) return; if (host.querySelector(':scope > .wsn')) { drawn = true; return; }
      const g = group(); if (b.cls) g.classList.add(b.cls);
      drawn = true;
      if (b.where === 'replace') el.replaceWith(g); else if (b.where === 'append') el.appendChild(g); else if (b.where === 'before') el.before(g); else if (b.where === 'after') el.after(g); else el.prepend(g);
    }));
    const host = !drawn && C.host && document.querySelector(C.host); if (host && !host.querySelector(':scope > .wsn')) host.prepend(group());
  }
  function at(key, redo, o) {
    const p = Object.assign({ key, redo, y: 0 }, o || {});
    if (redoing) { p.y = (top() || p).y; stack.pop(); }
    const i = stack.findIndex(x => x.key === key);
    if (i >= 0) { if (i === stack.length - 1) p.y = stack[i].y; stack.length = i; }
    else if (p.home) stack = stack.filter(x => x.root).slice(0, 1);
    else {
      if (p.end) while (top() && (top().flow || top().once || top().end)) stack.pop();
      else { while (top() && top().once) stack.pop(); if (p.flow || p.once) while (top() && top().end) stack.pop(); }
    }
    stack.push(p);
    paint(); arm();
  }
  function back() {
    if (closePop()) return true;
    const p = top(); if (!p) return false;
    if (p.inner && p.inner()) return true;
    if (stack.length > 1) {
      stack.pop(); const q = top(), y = q.y || 0; redoing = true;
      try { q.redo(); } finally { redoing = false; }
      if (y) { const go = () => { if (top() && top().key === q.key) scrollTo(0, y); }; go(); requestAnimationFrame(go); }
      return true;
    }
    if (!p.home && !p.root) { home(); return true; }
    return false;
  }
  function home() {
    for (let k = 0; k < 4 && closePop(); k++);
    C.home(); scrollTo(0, 0);
  }
  addEventListener('scroll', () => { const p = top(); if (p) p.y = scrollY; }, { passive: true });

  /* web version: the browser's back button. One spare history entry is kept while there is somewhere to go back to. */
  let armed = false;
  function arm() {
    if (native || window.WS_STORE || armed || !top() || top().home && stack.length < 2 || top().root) return;
    try { history.pushState({ wsn: 1 }, ''); armed = true; } catch (e) {}
  }
  addEventListener('popstate', () => { if (!armed) return; armed = false; if (back()) arm(); else history.back(); });

  /* For apps that build each screen as one element and put it up with show(el): call this at the end of show().
     The element's class says what it is: tabbed (home and its tabs), title, lesson, game/play, result(s). Put WSNav.tag(el,
     { redo, inner, ... }) on a screen that needs its own way back. o = { tab, main, open(tab), show } */
  function node(el, o) {
    const is = k => el.classList.contains(k), n = el._nav || {};
    if (is('tabbed')) return at('tab:' + o.tab, () => o.open(o.tab), { home: o.tab === o.main });
    const drill = is('drill') || is('drillpage'), lesson = !drill && (is('lesson') || is('cardv'));
    at(n.key || el.className, n.redo || (() => o.show(el)), Object.assign({ root: is('title'), flow: lesson, once: !lesson && !drill && (is('game') || is('play')), end: is('result') || is('results') }, n));
  }
  const tag = (el, n) => { el._nav = n; return el; };

  window.WSNav = { setup, node, tag, at, back, home, paint, get stack() { return stack.map(x => x.key); }, get onHome() { const p = top(); return !p || !!(p.home || p.root); } };
})();
