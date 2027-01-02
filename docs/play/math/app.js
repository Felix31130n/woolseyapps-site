/* Learn Math v2: one action everywhere (tap a big answer).
   Screens: title, home (season map), lesson (2 cards + your turn), quiz (5), world test (8), daily, Bubble Pop, legends, unlock. */
(function () {
  'use strict';
  const { WORLDS, LEGENDS, RANKS, FREE_WORLDS, ask } = window.MATH;
  const STORE = !!(window.WS_STORE || window.MATH_STORE_BUILD);   /* phone store builds set this; the web version is the review build */
  const PAY = () => window.WSPay || null, PRICE = '$1.99', PRICE_NOW = () => (PAY() && PAY().price) || PRICE;
  const RC = 'b700f53ed444ccc589e37e527eeb4da517f04852c70f69b9539a25734f99300c'; /* SHA-256 of the App Review code (app-review/math.md) */
  const REVIEW = !STORE;
  const KEY = 'math-v2';
  const QUIZ_N = 5, TEST_N = 8, TEST_PASS = 6, POP_SECS = 60;
  const $ = s => document.querySelector(s);
  const esc = WSK.esc;
  const main = $('#main');
  const LMAP = {}, WMAP = {};
  WORLDS.forEach(w => { WMAP[w.id] = w; w.levels.forEach(l => LMAP[l.id] = l); });
  const ALL = WORLDS.flatMap(w => w.levels);
  let P = { stars: {}, tests: {}, best: {}, mini: {}, unlocked: false, storeLocks: false, last: null, big: false, train: {} };
  try { const s = localStorage.getItem(KEY); if (s) P = Object.assign(P, JSON.parse(s)); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  const locksOn = () => !REVIEW || P.storeLocks;
  const paid = l => WMAP[l.w].i >= FREE_WORLDS && l.j > 0;
  const isLocked = l => locksOn() && paid(l) && !P.unlocked;
  const testLocked = w => locksOn() && w.i >= FREE_WORLDS && !P.unlocked;
  const TR = window.MATH_TRAIN || { rules: [], drills: [] };
  const trainLocked = d => locksOn() && !d.free && !P.unlocked;
  const popLocked = w => locksOn() && w.i >= FREE_WORLDS && !P.unlocked;
  const totalStars = () => Object.values(P.stars).reduce((a, b) => a + b, 0);
  const xp = () => totalStars() * 10 + Object.keys(P.tests).length * 50;
  const STEP = 120;
  const rankOf = x => Math.min(RANKS.length - 1, Math.floor(x / STEP));
  const wStars = w => w.levels.reduce((a, l) => a + (P.stars[l.id] || 0), 0);
  const starStr = n => [0, 1, 2].map(i => `<span class="${i < n ? 'on' : ''}">\u2605</span>`).join('');
  const armLeave = (b, fn, need) => { let armed = 0, lbl = b.textContent; b.onclick = () => { if (need && !need()) { snd('tap'); return fn(); } if (armed) { clearTimeout(armed); snd('tap'); return fn(); } b.textContent = 'Tap again to leave'; b.classList.add('warn'); armed = setTimeout(() => { armed = 0; b.textContent = lbl; b.classList.remove('warn'); }, 2500); }; };
  const toast = (m, top) => { const t = document.createElement('div'); t.className = 'toast' + (top ? ' top' : ''); t.setAttribute('role', 'status'); t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); };
  const snd = (k, i) => FX.snd(k, i);
  const ICON = { play: '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>', lock: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="currentColor" stroke-width="2.6" fill="none"/><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/></svg>' };
  const WSYM = { frac: '\u00bd', line: '\u00b1', pct: '%', ops: '( )', scale: 'x', graph: '/', shape: '\u25b3', dice: '\u2684', curve: 'f', wave: '\u222b' };

  /* ---------- top bar ---------- */
  const setBig = () => { document.body.classList.toggle('big', !!P.big); $('#aa').classList.toggle('on', !!P.big); $('#aa').setAttribute('aria-pressed', P.big ? 'true' : 'false'); };
  setBig();
  $('#aa').onclick = () => { P.big = !P.big; save(); setBig(); };
  const sndIcon = () => { const b = $('#snd'); WSK.soundIcon(b, FX.soundOn()); };
  sndIcon(); $('#snd').onclick = () => { FX.setSound(!FX.soundOn()); sndIcon(); snd('tap'); };
  /* the title screen has no top bar, so it gets its own speaker button (woolsey-sound.js) */
  WSSound.setup({ get: () => FX.soundOn(), set: v => { FX.setSound(v); sndIcon(); }, cls: 'tb', mounts: [{ sel: '#title' }], css: '#title>.wss{color:#111;position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));z-index:3}' });
  $('#brand').onclick = () => go('home');
  WSK.voice.bindButton('#read', () => [...main.querySelectorAll('[data-read]')].filter(e => e.offsetParent).map(e => WSK.voice.textOf(e)).filter(Boolean));
  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.onclick = () => { snd('tap'); go(b.dataset.tab); });

  WSNav.setup({ home: () => go('home'), bars: [{ sel: '#topbar .in', where: 'prepend' }], theme: { line: 'var(--line)', panel: 'var(--panel)', accent: 'var(--blue)' }, css: 'html.wsn-in .topbtns{margin-left:auto}@media (max-width:479px){html.wsn-in #brand{display:none}}' });
  let cur = null; /* running timer/loop to stop when leaving a screen */
  function go(screen, arg) {
    WSK.voice.stop(); if (cur && cur.stop) cur.stop(); cur = null;
    const tabbed = ['home', 'arcade', 'train', 'legends', 'unlock'].includes(screen);
    $('#tabs').hidden = !tabbed;
    document.querySelectorAll('#tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === screen));
    main.style.removeProperty('--wc');
    window.scrollTo(0, 0);
    /* home and back on every screen (woolsey-nav.js) */
    const id = arg && arg.id || arg || '', redo = () => go(screen, arg);
    if (screen === 'home') WSNav.at('home', redo, { home: true });
    else if (screen === 'lesson') WSNav.at('lesson:' + id, redo, { flow: true, inner: () => arg.i > 0 && (go('lesson', { id, i: arg.i - 1 }), true) });
    else WSNav.at(screen === 'drill' ? 'drill:' + id : screen, redo, { once: ['test', 'daily', 'pop', 'mini'].includes(screen) });
    ({ home, arcade, train, drill, legends, unlock, lesson, test, daily, pop, mini })[screen](arg);
  }

  /* ---------- pictures: draw in, piece by piece ---------- */
  function picHTML(spec) { return spec ? `<div class="pic">${PIC(spec)}</div>` : ''; }
  function animate(root) {
    if (FX.fast || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('.pic svg').forEach(svg => {
      const kids = [...svg.querySelectorAll(':scope > *:not(clipPath), :scope > g > *')].filter(e => e.tagName !== 'g');
      const step = Math.min(18, 300 / Math.max(1, kids.length));
      kids.forEach((e, i) => {
        const d = i * step;
        if (e.tagName === 'path' && e.getAttribute('fill') === 'none' && !e.getAttribute('stroke-dasharray')) {
          e.setAttribute('pathLength', '100'); e.style.strokeDasharray = '100'; e.style.strokeDashoffset = '100';
          e.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 350, delay: d, fill: 'forwards', easing: 'ease-out' });
        } else {
          e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: d, fill: 'backwards', easing: 'ease-out' });
        }
      });
    });
  }
  const rin = el => { el.classList.remove('rin'); void el.offsetWidth; el.classList.add('rin'); window.scrollTo({ top: 0 }); };
  function setPic(host, spec) { host.innerHTML = spec ? PIC(spec) : ''; host.hidden = !spec; host.classList.remove('flash'); void host.offsetWidth; host.classList.add('flash'); animate(host.parentNode); }

  /* ---------- home: season map ---------- */
  /* what the big Keep going button should open: the next unfinished level after the last one played, or that world's test */
  function nextStep() {
    const L = P.last && LMAP[P.last];
    if (L && !P.stars[L.id] && !isLocked(L)) return { l: L };
    if (L) {
      const w = WMAP[L.w], open = w.levels.find(x => !P.stars[x.id] && !isLocked(x));
      if (open) return { l: open };
      if (!P.tests[w.id] && !testLocked(w) && w.levels.every(x => P.stars[x.id])) return { test: w };
      const after = ALL.slice(ALL.indexOf(L) + 1).find(x => !P.stars[x.id] && !isLocked(x)); if (after) return { l: after };
    }
    const f = ALL.find(x => !P.stars[x.id] && !isLocked(x)) || ALL.find(x => (P.stars[x.id] || 0) < 3 && !isLocked(x)) || ALL[0];
    return { l: f };
  }
  function nextLevel() { return nextStep().l || null; }
  function home() {
    const x = xp(), rk = rankOf(x), into = x - rk * STEP, ns = nextStep(), nl = ns.l, played = Object.keys(P.stars).length;
    main.innerHTML = `
<section class="hero"><h1 data-wsk-stats data-read><small>Learn</small>Math: fractions to calculus</h1>
<div class="rank" id="rank"><div class="badge" aria-hidden="true">${rk + 1}</div><div style="flex:1"><div data-read>${esc(RANKS[rk])}</div><div class="bar" aria-label="${into} of ${STEP} to the next rank"><i style="width:${rk === RANKS.length - 1 ? 100 : Math.round(into / STEP * 100)}%"></i></div></div><div class="cap">${totalStars()} \u2605</div></div></section>
<button class="cont" id="cont" type="button"><div><span>${played ? 'Keep going' : 'Start here'}</span><b>${esc(nl ? nl.n : 'Boss round')}</b><span>${nl ? `${esc(WMAP[nl.w].n)} \u00b7 level ${nl.j + 1}` : `${esc(ns.test.n)} \u00b7 win a legend card`}</span></div><div class="pl">${ICON.play}</div></button>
${WSK.daily.homeHTML({ ready: played > 0, noun: 'questions' })}
<p class="cap" data-read>Pick any world. Each one matches a stage of school, so you can jump straight to the math you need.</p>
${WORLDS.map(worldHTML).join('')}
<p class="qt"><button class="link" type="button" data-qt>Quick tour</button></p>
${REVIEW ? toolsHTML() : ''}`;
    main.querySelector('#cont').onclick = () => { snd('tap'); nl ? openLevel(nl) : go('test', ns.test.id); };
    main.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { snd('tap'); openLevel(LMAP[b.dataset.lv]); });
    main.querySelectorAll('[data-test]').forEach(b => b.onclick = () => { snd('tap'); const w = WMAP[b.dataset.test]; testLocked(w) ? go('unlock') : go('test', w.id); });
    main.querySelectorAll('[data-trw]').forEach(b => b.onclick = () => { snd('tap'); go('train', b.dataset.trw); });
    WSK.daily.onStart = () => go('daily');
    main.querySelector('[data-qt]').onclick = () => { snd('tap'); scrollTo(0, 0); tour(true); };
    if (REVIEW) wireTools();
    setTimeout(() => { if (main.querySelector('#cont') && !window.WSK_NOTOUR && !played) tour(); }, 500);
  }
  function worldHTML(w) {
    const ws = wStars(w), nl = nextLevel();
    return `<section class="world" id="${w.id}" style="--wc:${w.c}"><div class="wh"><div class="wn" aria-hidden="true">${WSYM[w.icon] || w.i + 1}</div><div><h2>${esc(w.n)}</h2><div class="age">World ${w.i + 1} \u00b7 ${esc(w.age)}</div></div><div class="st">${ws}/12 \u2605</div></div>
<p class="why">${esc(w.why)}</p>
<div class="lvs">${w.levels.map(l => {
      const s = P.stars[l.id] || 0, lock = isLocked(l);
      return `<button type="button" class="lv ${lock ? 'lock' : ''} ${l === nl ? 'next' : ''}" data-lv="${l.id}"><b>${l.j + 1}. ${esc(l.n)}</b><span class="s" aria-label="${s} of 3 stars">${starStr(s)}</span>${lock ? `<span class="tg" aria-label="Locked">${ICON.lock}</span>` : ''}</button>`;
    }).join('')}
<button type="button" class="lv test" data-test="${w.id}"><b>Boss round</b><span style="margin-left:auto;font-size:15px">${P.tests[w.id] ? 'Passed \u2713 card won' : 'Win a legend card'}</span>${testLocked(w) ? `<span class="tg" aria-label="Locked">${ICON.lock}</span>` : ''}</button></div>
<button type="button" class="trl" data-trw="${w.id}">Real-life training: ${TR.drills.filter(d => d.w === w.id).length} exercises ›</button></section>`;
  }
  function openLevel(l) { if (isLocked(l)) return go('unlock'); go('lesson', { id: l.id, i: 0 }); }
  function tour(force) {
    WSK.tour('home', [
      { sel: '#cont', title: 'Start here', text: 'This big button always takes you to your next lesson.' },
      { sel: '#w1 .lvs', title: 'Worlds and levels', text: 'Each world is one topic. Each level is a short picture lesson, then a hands-on game for up to 3 stars.' },
      { sel: '#tabs [data-tab="arcade"]', title: 'Games', text: 'Replay any level game here, or play Bubble Pop.' }
    ], { force, last: 'Got it' });
  }

  /* ---------- test tools (review build only) ---------- */
  function toolsHTML() {
    return `<section class="box" aria-label="Test tools"><h3>Test tools (review build only)</h3><p class="cap">Every level is open while testing. Store locks shows the real free and paid split.</p>
<div class="row"><button class="btn" data-t="locks" type="button">Store locks: ${P.storeLocks ? 'on' : 'off'}</button><button class="btn" data-t="unlock" type="button">Unlocked: ${P.unlocked ? 'yes' : 'no'}</button><button class="btn" data-t="stars" type="button">Give 3 stars everywhere</button><button class="btn" data-t="reset" type="button">Reset progress</button><button class="btn" data-t="day" type="button">Pretend next day</button><button class="btn" data-t="stats" type="button">Studio stats</button><button class="btn" data-t="tour" type="button">Show the tour again</button></div></section>`;
  }
  function wireTools() {
    main.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
      const t = b.dataset.t;
      if (t === 'locks') P.storeLocks = !P.storeLocks;
      if (t === 'unlock') P.unlocked = !P.unlocked;
      if (t === 'stars') WORLDS.forEach(w => { w.levels.forEach(l => P.stars[l.id] = 3); P.tests[w.id] = 1; });
      if (t === 'reset') { P.stars = {}; P.tests = {}; P.best = {}; P.last = null; }
      if (t === 'day') { WSK._dayShift++; toast('Moved one day ahead.'); }
      if (t === 'stats') return WSK.stats.open();
      if (t === 'tour') { save(); go('home'); return tour(true); }
      save(); go('home');
    });
  }

  /* ---------- one question: 3 big answers ---------- */
  /* opts: {retry: wrong taps can try again, onDone(right, q)} */
  function questionUI(host, q, opts) {
    host.innerHTML = `<p class="qt" data-read>${q.q}</p><div class="pic" data-pic></div><div class="ans">${q.ch.map((c, i) => `<button type="button" data-a="${i}">${c}</button>`).join('')}</div><div class="fb" data-fb hidden aria-live="polite" data-read></div>`;
    const pic = host.querySelector('[data-pic]'), fb = host.querySelector('[data-fb]'), bs = [...host.querySelectorAll('[data-a]')];
    setPic(pic, q.pic);
    let done = false, missed = false;
    const reveal = () => setTimeout(() => fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 120);
    bs.forEach(b => b.onclick = () => {
      if (done || b.classList.contains('no')) return;
      const i = +b.dataset.a;
      if (i === q.a) {
        done = true; b.classList.add('ok'); bs.forEach(x => x !== b && x.classList.add('dim'));
        snd('good'); { const r = b.getBoundingClientRect(); FX.burst && FX.burst(r.left + r.width / 2, r.top + r.height / 2); }
        fb.className = 'fb ok'; fb.hidden = false; fb.innerHTML = `${missed ? 'There it is!' : 'Yes!'} ${esc(q.why)}`;
        if (q.after) setPic(pic, q.after);
        opts.onDone(!missed, q); reveal();
      } else {
        missed = true; b.classList.add('no'); snd('bad');
        if (opts.retry) { fb.className = 'fb no'; fb.hidden = false; fb.textContent = 'Not quite. Tip: ' + (opts.hint || 'look at the picture.') + ' Try again.'; reveal(); }
        else {
          done = true; bs[q.a].classList.add('ok'); bs.forEach(x => x !== b && x !== bs[q.a] && x.classList.add('dim'));
          fb.className = 'fb no'; fb.hidden = false; fb.innerHTML = `The answer is ${q.right}. ${esc(q.why)}`;
          if (q.after) setPic(pic, q.after);
          opts.onDone(false, q); reveal();
        }
      }
    });
    return { solve(right) { const i = right ? q.a : (q.a + 1) % q.ch.length; bs[i].click(); } };
  }

  /* ---------- lesson: 2 cards + your turn ---------- */
  function lesson(arg) {
    const l = LMAP[arg.id], w = WMAP[l.w], i = arg.i | 0, n = l.cards.length;
    P.last = l.id; save();
    if (i === 0) WSK.stats.start(l.id);
    main.style.setProperty('--wc', w.c);
    const pips = `<div class="pips" aria-hidden="true">${Array.from({ length: n + 2 }, (_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>`;
    const eb = `<p class="eyebrow">World ${w.i + 1} \u00b7 ${esc(w.n)} \u00b7 Level ${l.j + 1}</p>`;
    if (i < n) {
      const [t, tx, spec] = l.cards[i];
      main.innerHTML = `<div class="lesson">${eb}${pips}<h1 data-read>${esc(t)}</h1>${picHTML(spec)}<p class="txt" data-read>${esc(tx)}</p>
<div class="nav"><button class="btn ghost" type="button" data-prev>${i === 0 ? 'Worlds' : 'Back'}</button><button class="btn go" type="button" data-next>Next</button></div></div>`;
      animate(main);
      main.querySelector('[data-prev]').onclick = () => { snd('tap'); i === 0 ? go('home') : go('lesson', { id: l.id, i: i - 1 }); };
      main.querySelector('[data-next]').onclick = () => { snd('step'); go('lesson', { id: l.id, i: i + 1 }); };
      return;
    }
    /* your turn: a free try, wrong taps can try again */
    main.innerHTML = `<div class="lesson">${eb}${pips}<p class="yt" data-read>Your turn! Tap the right answer. This one is just practice.</p><div data-q></div>
<div class="nav"><button class="btn ghost" type="button" data-prev>Back</button><button class="btn go" type="button" data-next disabled>Answer to unlock the game</button></div></div>`;
    const nx = main.querySelector('[data-next]');
    const ui = questionUI(main.querySelector('[data-q]'), ask(l), { retry: true, hint: l.hint, onDone: () => { nx.disabled = false; nx.textContent = 'Play the game'; nx.focus({ preventScroll: true }); } });
    main.querySelector('[data-prev]').onclick = () => { snd('tap'); go('lesson', { id: l.id, i: n - 1 }); };
    nx.onclick = () => { snd('step'); go('mini', { id: l.id, level: true }); };
    cur = { ui };
  }

  /* ---------- a run of questions (quiz, world test, daily) ---------- */
  /* cfg: {title, n, wc, make(k) -> question, onAnswer(ok,q), onEnd(right, results)} */
  function run(cfg) {
    let k = 0, right = 0, streak = 0; const res = [], seen = new Set();
    if (cfg.wc) main.style.setProperty('--wc', cfg.wc);
    main.innerHTML = `<div class="lesson"><p class="eyebrow">${esc(cfg.title)}</p><div class="score"><span data-sc></span><div class="dots">${Array.from({ length: cfg.n }, () => '<i></i>').join('')}</div></div><div data-q></div>
<div class="nav"><button class="btn ghost" type="button" data-quit>Leave</button><button class="btn go" type="button" data-next disabled>Next</button></div></div>`;
    const qh = main.querySelector('[data-q]'), nx = main.querySelector('[data-next]'), sc = main.querySelector('[data-sc]'), dots = [...main.querySelectorAll('.dots i')];
    armLeave(main.querySelector('[data-quit]'), () => { cfg.onQuit ? cfg.onQuit() : go('home'); }, () => res.length > 0);
    let ui;
    const show = () => {
      dots.forEach((d, j) => d.classList.toggle('cur', j === k));
      sc.textContent = `${k + 1} of ${cfg.n}` + (streak >= 2 ? ` \u00b7 ${streak} in a row` : '');
      nx.disabled = true; nx.textContent = k === cfg.n - 1 ? (cfg.last || 'See my stars') : 'Next';
      let q = cfg.make(k); for (let t = 0; t < 12 && seen.has(q.q + q.right + JSON.stringify(q.pic)); t++) q = cfg.make(k); seen.add(q.q + q.right + JSON.stringify(q.pic));
      ui = questionUI(qh, q, { retry: false, onDone: ok => {
        res.push({ ok, lid: q.lid }); if (ok) { right++; streak++; if (streak >= 3) snd('combo', streak); } else streak = 0;
        dots[k].classList.remove('cur'); dots[k].classList.add(ok ? 'ok' : 'no');
        sc.textContent = ok ? (streak >= 2 ? `${streak} in a row!` : 'Right!') : 'Keep going!';
        cfg.onAnswer && cfg.onAnswer(ok, q);
        nx.disabled = false;
      } });
      animate(qh);
    };
    nx.onclick = () => { snd('step'); k++; if (k >= cfg.n) cfg.onEnd(right, res); else { show(); window.scrollTo({ top: 0, behavior: 'smooth' }); } };
    show();
    cur = { answer: r => ui.solve(r), next: () => nx.click() };
  }
  /* ---------- Boss round (world test): rounds from all 4 levels; good answers knock the bar down, misses cost a heart ---------- */
  const BOSS_HP = 8;
  const TAUNT_HIT = ['Nice one!', 'That one stung!', 'You know this.', 'Okay, you are good.', 'Ouch! Well done.'], TAUNT_MISS = ['Got you that time!', 'Not so fast!', 'Close, but no.', 'That one was mine.'];
  function test(wid) {
    const w = WMAP[wid], L = LEGENDS.find(x => x.w === wid);
    main.style.setProperty('--wc', w.c);
    main.innerHTML = `<div class="lesson"><p class="eyebrow">World ${w.i + 1} \u00b7 ${esc(w.n)} \u00b7 Boss round</p>
<div class="boss" data-boss><div class="bossrow"><span class="bossav" aria-hidden="true">${esc(L.n.split(/[ &]+/).filter(Boolean).map(x => x[0]).join('').slice(0, 2))}</span><b>${esc(L.n)}\u2019s challenge<small data-taunt>Think you can beat ${/&| and /.test(L.n) ? 'us' : 'me'}?</small></b><span data-hearts aria-label="hearts"></span></div><div class="hp"><i data-hp></i></div></div>
<div data-start class="mstart"><h1 data-read>Boss round</h1><p class="rule" data-read>Beat ${esc(L.n)}\u2019s challenge to win the card.</p><p class="txt" data-read>Rounds from all four levels. A right answer knocks the bar down (a bullseye hits twice). A miss costs a heart. You have 3.</p><button class="btn go" type="button" data-go style="min-width:240px">Start</button></div>
<div data-game hidden></div>
<div class="nav" style="grid-template-columns:1fr"><button class="btn ghost" type="button" data-quit>Leave</button></div></div>`;
    const game = main.querySelector('[data-game]'), hpEl = main.querySelector('[data-hp]'), hEl = main.querySelector('[data-hearts]'), bossEl = main.querySelector('[data-boss]');
    let hp = BOSS_HP, hearts = 3, live = false, hook = null, k = 0, order = [];
    const hud = () => { hpEl.style.width = (hp / BOSS_HP * 100) + '%'; hEl.textContent = '\u2665'.repeat(hearts) + '\u2661'.repeat(3 - hearts); hEl.setAttribute('aria-label', hearts + ' hearts left'); };
    hud();
    armLeave(main.querySelector('[data-quit]'), () => { live = false; go('home'); }, () => live);
    const end = won => {
      live = false;
      if (won) {
        const first = !P.tests[wid]; P.tests[wid] = 1; save(); WSK.stats.finish(wid + '-test'); WSK.daily.done();
        const all = WORLDS.every(x => P.tests[x.id]);
        results({ title: 'Boss beaten!', stars: hearts, wc: w.c, sub: `${hearts} of 3 hearts left.` + (first ? ` You won the ${L.n} card${all ? ' and the Katherine Johnson card' : ''}!` : ''), card: first ? L : null,
          acts: first ? [['See my cards', 'go', () => go('legends')], ['Worlds', 'ghost', () => go('home')]] : [['Worlds', 'go', () => go('home')], ['Play it again', 'sun', () => go('test', wid)]] });
      } else {
        WSK.stats.fail(wid + '-test');
        results({ title: 'The boss won this time', stars: null, wc: w.c, sub: `You knocked the bar down ${BOSS_HP - hp} of ${BOSS_HP}. Every miss showed why, so the next try is easier.`,
          acts: [['Try again', 'go', () => go('test', wid)], ['Worlds', 'ghost', () => go('home')]] });
      }
    };
    const next = () => {
      if (!live) return;
      if (hp <= 0) return end(true);
      if (hearts <= 0) return end(false);
      if (!order.length) order = [0, 1, 2, 3].sort(() => Math.random() - .5);
      const l = w.levels[order.pop()]; k++;
      const tEl = main.querySelector('[data-taunt]');
      const rs = roundFor(l, 3, true);
      hook = playRound(game, rs, () => next(), { boss: true, onCommit: pts => {
        if (pts >= 70) { hp = Math.max(0, hp - (pts >= 92 && rs.kind === 'line' && !rs.exact && !rs.tol || pts >= 92 && rs.kind === 'arc' ? 2 : 1)); bossEl.classList.remove('hit'); void bossEl.offsetWidth; bossEl.classList.add('hit'); WSK.daily.right(l.id); tEl.textContent = TAUNT_HIT[Math.random() * TAUNT_HIT.length | 0]; }
        else { hearts--; bossEl.classList.remove('ouch'); void bossEl.offsetWidth; bossEl.classList.add('ouch'); WSK.daily.miss(l.id); tEl.textContent = TAUNT_MISS[Math.random() * TAUNT_MISS.length | 0]; }
        hud(); window.scrollTo({ top: 0, behavior: 'smooth' });
      } });
      rin(game);
    };
    main.querySelector('[data-go]').onclick = () => { FX.unlockAudio && FX.unlockAudio(); snd('tap'); WSK.stats.start(wid + '-test'); main.querySelector('[data-start]').hidden = true; game.hidden = false; live = true; next(); };
    cur = { stop: () => { live = false; }, start: () => main.querySelector('[data-go]').click(), aim: g => hook.aim(g), next: () => hook.next(), state: () => ({ hp, hearts, live }) };
  }
  /* ---------- Daily challenge: 6 hands-on rounds from levels you have played ---------- */
  function daily() {
    const played = Object.keys(P.stars).filter(id => LMAP[id]);
    const pk = WSK.daily.pick(played, 8); const refs = (pk.all.length ? pk.all : played).filter(id => LMAP[id]);
    while (refs.length < 8) refs.push(refs.length ? refs[refs.length % Math.max(1, refs.length)] : ALL[0].id);
    WSK.stats.start('daily');
    main.innerHTML = `<div class="lesson"><p class="eyebrow">Daily challenge</p><div class="score"><span data-sc>Round 1 of 8</span><span></span></div><div data-game></div>
<div class="nav" style="grid-template-columns:1fr"><button class="btn ghost" type="button" data-quit>Leave</button></div></div>`;
    const game = main.querySelector('[data-game]'), sc = main.querySelector('[data-sc]');
    let k = 0, right = 0, total = 0, live = true, hook = null;
    armLeave(main.querySelector('[data-quit]'), () => { live = false; go('home'); }, () => live && k > 0);
    const next = () => {
      if (!live) return;
      if (k >= 8) { live = false; const f = WSK.daily.finish(right, 8); WSK.stats.finish('daily');
        return results({ title: right === 8 ? 'Daily challenge: perfect!' : 'Daily challenge done', stars: right >= 8 ? 3 : right >= 6 ? 2 : 1, sub: `${right} of 8 good answers, ${total} points. Day streak: ${f.streak}.`, acts: [['Worlds', 'go', () => go('home')]] }); }
      const l = LMAP[refs[k]];
      sc.textContent = `Round ${k + 1} of 8 \u00b7 ${WMAP[l.w].n}`;
      /* the same level again: every second time ask its question instead of its game */
      const again = refs.slice(0, k).filter(x => x === l.id).length % 2;
      hook = playRound(game, again ? fresh(() => ({ kind: 'mc', q: ask(l) })) : roundFor(l, 1), () => { k++; next(); }, { onCommit: pts => { total += pts; if (pts >= 70) { right++; WSK.daily.right(l.id); } else WSK.daily.miss(l.id); } });
      rin(game);
    };
    next();
    cur = { stop: () => { live = false; }, aim: g => hook.aim(g), next: () => hook.next() };
  }
  function results(o) {
    window.scrollTo({ top: 0 }); WSNav.at('result', () => results(o), { end: true });
    if (o.wc) main.style.setProperty('--wc', o.wc);
    main.innerHTML = `<div class="res"><h2 data-read>${esc(o.title)}</h2>${o.stars != null ? `<div class="stars" aria-label="${o.stars} of 3 stars">${starStr(o.stars)}</div>` : ''}
<p data-read>${esc(o.sub)}</p>${o.card ? `<div style="max-width:260px;margin:16px auto">${legendCard(o.card, true)}</div>` : ''}
<div class="acts">${o.acts.map((a, i) => `<button class="btn ${a[1]}" type="button" data-act="${i}">${esc(a[0])}</button>`).join('')}</div></div>`;
    main.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { snd('tap'); o.acts[+b.dataset.act][2](); });
    const ss = [...main.querySelectorAll('.stars span')];
    ss.forEach((s, i) => setTimeout(() => { s.classList.add('show'); if (s.classList.contains('on')) snd('star', i); }, FX.fast ? 0 : 80 + i * 160));
    if (o.stars >= 2 || o.card) { snd('win'); FX.confetti && FX.confetti(); }
  }

  /* ---------- level games (hands-on): Place it, Sort it, Match it ---------- */
  const MINIS = window.MINIS; if (WSK.daily) WSK.daily.MINUTES = 2;
  const MINI_HELP = {
    touch: 'Tap, aim or slide with your finger. A right answer scores 100. On estimates, closer scores more. 5 rounds, and every miss shows you why.',
    catch: 'One card at a time. Does it fit the rule? Tap YES or NO. Quick answers in a row score more.',
    match: 'Look at the cards, then they flip over. Tap two cards that go together to make a pair. A miss shows you why.'
  };
  const sortRule = r => { const t = r.replace(/^Tap (every one that |every |the |)/, ''); return t[0].toUpperCase() + t.slice(1); };
  function nextAfter(l) {
    const w = WMAP[l.w], nxt = ALL[ALL.indexOf(l) + 1];
    return nxt && WMAP[nxt.w] === w ? ['Next level', 'go', () => openLevel(nxt)] : ['Boss round', 'go', () => testLocked(w) ? go('unlock') : go('test', w.id)];
  }
  function mini(arg) {
    const l = LMAP[arg.id], w = WMAP[l.w], m = MINIS[l.id], lvl = !!arg.level;
    main.style.setProperty('--wc', w.c);
    const pips = lvl ? `<div class="pips" aria-hidden="true">${Array.from({ length: l.cards.length + 2 }, () => '<i class="on"></i>').join('')}</div>` : '';
    main.innerHTML = `<div class="lesson"><p class="eyebrow">${lvl ? `World ${w.i + 1} \u00b7 ${esc(w.n)} \u00b7 Level ${l.j + 1} game` : `${esc(w.n)} \u00b7 game`}</p>${pips}<div class="score"><span data-sc>${esc(m.verb || MINIS_TYPES[m.type])}</span><span data-tm></span></div>
<div data-start class="mstart"><h1 data-read>${esc(m.n)}</h1><p class="rule" data-read>${esc(m.type === 'catch' ? 'Rule: ' + sortRule(m.rule) : m.rule)}</p><p class="txt" data-read>${MINI_HELP[m.type]}</p><button class="btn go" type="button" data-go style="min-width:240px">Start</button></div>
<div data-game hidden></div>
<div class="nav" style="grid-template-columns:1fr"><button class="btn ghost" type="button" data-quit>${lvl ? 'Back to the lesson' : 'Leave'}</button></div></div>`;
    armLeave(main.querySelector('[data-quit]'), () => { if (cur && cur.stop) cur.stop(); lvl ? go('lesson', { id: l.id, i: 0 }) : go('arcade'); }, () => game.hidden === false);
    const game = main.querySelector('[data-game]'), sc = main.querySelector('[data-sc]'), tm = main.querySelector('[data-tm]');
    const finish = (stars, line) => {
      if (cur && cur.stop) cur.stop();
      const prev = P.stars[l.id] || 0;
      if (stars > 0) { P.stars[l.id] = Math.max(prev, stars); WSK.stats.finish(l.id); WSK.daily.done(); } else WSK.stats.fail(l.id);
      P.mini[l.id] = Math.max(P.mini[l.id] || 0, stars); save();
      const title = stars === 3 ? 'Three stars!' : stars === 2 ? 'Great job!' : stars === 1 ? 'Level done!' : 'Almost!';
      const sub = line + (stars > 0 && stars < 3 ? ' Play again for 3 stars.' : '') + (stars > prev && prev ? ' New best!' : '') + (stars === 0 ? ' Get 1 star to finish the level.' : '');
      const acts = stars > 0 ? [lvl ? nextAfter(l) : ['Games', 'go', () => go('arcade')], ['Play again', 'sun', () => go('mini', { id: l.id, level: lvl })], ['Worlds', 'ghost', () => go('home')]] : [['Try again', 'go', () => go('mini', { id: l.id, level: lvl })], ['Read the lesson again', 'sun', () => go('lesson', { id: l.id, i: 0 })], ['Worlds', 'ghost', () => go('home')]];
      results({ title, stars, wc: w.c, sub, acts });
    };
    main.querySelector('[data-go]').onclick = () => {
      FX.unlockAudio && FX.unlockAudio(); snd('tap'); WSK.stats.start(l.id);
      main.querySelector('[data-start]').hidden = true; game.hidden = false;
      cur = ({ touch: touchGame, catch: sortGame, match: matchGame })[m.type](m, game, sc, tm, finish);
    };
    cur = { start: () => main.querySelector('[data-go]').click() };
  }
  /* ---------- Touch the math: one round. kinds: line, arc, plot, dial, mc ----------
     Scoring: dial, plot and exact lines (s.exact) are right or wrong (100 or 0). Estimates (fraction line, angles, chance)
     score by closeness: within 5% counts as a bullseye. Computed answers on long lines use s.tol (distance that scores 0).
     o.onCommit(points) runs the moment you answer; done(points) runs after the feedback (auto after a right answer, else "Next").
     o.boss: hit/miss wording instead of points. Returns test hooks. */
  const arcSVG = ends => `<svg viewBox="0 0 300 175" aria-hidden="true"><path d="M20 150A130 130 0 0 1 280 150Z" fill="var(--paper)" stroke="currentColor" stroke-width="3"/>${[0, 30, 60, 90, 120, 150, 180].map(a => { const c = Math.cos(a * Math.PI / 180), si = Math.sin(a * Math.PI / 180); return `<line x1="${150 + c * 130}" y1="${150 - si * 130}" x2="${150 + c * 116}" y2="${150 - si * 116}" stroke="currentColor" stroke-width="2"/>`; }).join('')}<text x="20" y="171" font-size="16" font-weight="700" fill="var(--dim)" text-anchor="middle">${ends[1]}</text><text x="280" y="171" font-size="16" font-weight="700" fill="var(--dim)" text-anchor="middle">${ends[0]}</text><line data-tgl x1="150" y1="150" x2="150" y2="20" stroke="var(--goodB)" stroke-width="6" stroke-linecap="round" opacity="0"/><line data-you x1="150" y1="150" x2="150" y2="20" stroke="var(--coral)" stroke-width="6" stroke-linecap="round" opacity="0"/><circle cx="150" cy="150" r="8" fill="currentColor"/></svg>`;
  const trackHTML = (s, ticks) => `<div class="stoptrack"><div class="bar">${Array.from({ length: Math.max(0, ticks - 1) }, (_, i) => `<i style="left:${(i + 1) / ticks * 100}%"></i>`).join('')}${s.mark != null ? `<span class="smk" style="left:${(s.mark - s.min) / (s.max - s.min) * 100}%"><b>start</b></span>` : ''}<span class="mk" data-you ${s.kind === 'dial' ? '' : 'hidden'}></span><span class="tgm" data-tgl hidden></span></div><div class="ends"><span>${esc(s.ends ? s.ends[0] : '')}</span>${s.mid != null ? `<span>${esc(s.mid)}</span>` : ''}<span>${esc(s.ends ? s.ends[1] : '')}</span></div></div>`;
  const fmtN = x => String(Math.round(x * 1e6) / 1e6).replace('-', '\u2212');
  const HINT = { slide: 'Slide to your number. Fix it with − or +, then tap Check.', bare: 'No helper marks this time. Tap where it goes.', line: 'Tap the line where it goes.', arc: 'Tap the half circle to aim.', plot: 'Tap the grid where the point goes.', dial: 'Slide to set it. Fix it with − or +, then tap Check.' };
  function playRound(host, s, done, o) {
    o = o || {}; window.__rs = s; /* test hook: the round on screen */
    let locked = false, tmr = 0, gone = false;
    const ask = s.ask || (s.kind === 'arc' ? `Aim <b>${esc(s.label)}</b>` : `Tap where <b>${esc(s.label)}</b> goes`);
    const nextBtn = '<div class="rnext" data-rn hidden><button class="btn go" type="button">Next</button></div>';
    const cont = pts => { if (gone) return; gone = true; clearTimeout(tmr); done(pts); };
    const after = (pts, msg) => {
      o.onCommit && o.onCommit(pts); window.__pts = pts;
      const fb = host.querySelector('[data-fb]');
      if (msg != null && fb) { fb.className = 'fb ' + (pts >= 92 ? 'ok' : pts >= 70 ? 'mid' : 'no'); fb.innerHTML = msg; }
      snd(pts >= 92 ? 'combo' : pts >= 70 ? 'good' : 'bad', 3);
      const rn = host.querySelector('[data-rn]');
      if (pts >= 92) tmr = setTimeout(() => cont(pts), FX.fast ? 0 : 1400);
      else { rn.hidden = false; rn.querySelector('button').onclick = () => { snd('tap'); cont(pts); }; }
      setTimeout(() => (pts >= 92 ? fb : rn).scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 150);
    };
    const trap = val => { const t = (s.traps || []).find(t => Math.abs(t[0] - val) <= (s.exact ? 1e-9 : (s.tol || (s.max - s.min) / 3) / 4) && Math.abs(t[0] - s.v) > 1e-9); return t ? esc(t[1]) + ' ' : ''; };
    const verdict = (pts, extra, val) => {
      const head = o.boss ? (pts >= 92 && !exactish ? '<b>Critical hit!</b>' : pts >= 92 ? '<b>Hit!</b>' : pts >= 70 ? '<b>Hit!</b>' : '<b>Miss: you lose a heart.</b>')
        : pts >= 92 ? `<b>${s.exact || s.kind === 'dial' || s.kind === 'plot' ? 'Right!' : 'Bullseye!'} +${pts}</b>` : pts >= 70 ? `<b>Close! +${pts}.</b>` : `<b>${s.exact || s.kind === 'dial' || s.kind === 'plot' ? 'Not quite.' : pts ? `Not quite: +${pts}.` : 'Not quite.'}</b>`;
      return head + (extra ? ' ' + extra : '') + (pts < 92 ? ' ' + (val != null ? trap(val) : '') + esc(s.why || '') : '');
    };
    if (s.kind === 'mc') {
      host.innerHTML = '<div data-q></div>' + nextBtn;
      let res = 0;
      questionUI(host.querySelector('[data-q]'), s.q, { retry: false, onDone: ok => { locked = true; res = ok ? 100 : 0; after(res); } });
      return { aim: good => { const b = [...host.querySelectorAll('[data-a]')]; (good ? b[s.q.a] : b.find((_, i) => i !== s.q.a)).click(); }, next: () => cont(res) };
    }
    const exactish = s.exact || s.kind === 'dial' || s.kind === 'plot';
    host.innerHTML = `<p class="pop-q" data-read>${ask}</p>${s.pic && s.kind !== 'dial' ? `<div class="pic mini" data-pic>${PIC(s.pic)}</div>` : ''}${s.kind === 'dial' ? `<div class="pic dialpic" data-pic></div><div class="stopbox" data-box>${trackHTML(s, (s.max - s.min) / s.step <= 12 ? (s.max - s.min) / s.step : 0)}</div><div class="fine" data-fine><button type="button" class="fbtn" data-fm aria-label="One less">−</button><button type="button" class="btn go" data-ck disabled>Check</button><button type="button" class="fbtn" data-fp aria-label="One more">+</button></div><div class="dialans" data-ans hidden></div>` : s.kind === 'plot' ? `<div class="stopbox plotbox" data-box>${PIC(Object.assign({ k: 'plane' }, s.plane))}</div>` : s.kind === 'arc' ? `<div class="stopbox" data-box><div class="stoparc">${arcSVG(s.ends || ['0\u00b0', '180\u00b0'])}</div></div>` : `<div class="stopbox${s.readout ? ' rdbox' : ''}" data-box>${trackHTML(s, s.ticks || 1)}</div>${s.exact ? '<div class="fine" data-fine><button type="button" class="fbtn" data-fm aria-label="One less">−</button><button type="button" class="btn go" data-ck disabled>Check</button><button type="button" class="fbtn" data-fp aria-label="One more">+</button></div>' : ''}`}<p class="fb" data-fb aria-live="polite">${HINT[s.kind === 'line' && s.exact ? 'slide' : s.kind === 'line' && s.ticks === 1 ? 'bare' : s.kind]}</p>${nextBtn}`;
    const box = host.querySelector('[data-box]'), span = s.max - s.min, pos = v => (v - s.min) / span;
    const score = val => {
      if (exactish) return Math.abs(val - s.v) < 1e-9 ? 100 : s.partial && Math.abs(val - s.v) <= s.step + 1e-9 ? 70 : 0;
      const tol = s.tol || span / 3, p = Math.max(0, Math.round(100 * (1 - Math.abs(val - s.v) / tol)));
      return p >= 92 ? 100 : p;
    };
    let commit;
    /* slide, then fine-tune with − / + and tap Check: a finger slips as it lifts, so letting go never scores (Dec 26 2026, controls rule) */
    const fineUI = (get, set, step, lo, hi, done) => {
      const row = host.querySelector('[data-fine]'); if (!row) return { ready() {}, hide() {} };
      const ck = row.querySelector('[data-ck]'), nudge = d => { if (locked) return; const v = Math.round(Math.min(hi, Math.max(lo, get() + d * step)) * 1e6) / 1e6; if (v !== get()) { set(v); snd('tick'); } ck.disabled = false; };
      /* act on the finger lifting, not on click: right after a slide, phones sometimes drop the click (seen in the bot replay) */
      const press = (el, f) => { let t = 0; el.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button) return; t = Date.now(); f(); }); el.addEventListener('click', () => { if (Date.now() - t > 700) f(); }); };
      press(row.querySelector('[data-fm]'), () => nudge(-1)); press(row.querySelector('[data-fp]'), () => nudge(1));
      press(ck, () => { if (!locked && !ck.disabled) { snd('tap'); done(get()); } });
      return { ready() { ck.disabled = false; }, hide() { row.hidden = true; } };
    };
    if (s.kind === 'line' || s.kind === 'arc') {
      commit = p => {
        if (locked) return; locked = true;
        if (p > .98 && pos(s.v) === 1) p = 1; if (p < .02 && pos(s.v) === 0) p = 0; let val = s.min + p * span; if (s.exact) { const st = s.snap || 1; val = Math.round((val - s.min) / st) * st + s.min; p = pos(val); }
        const pts = score(val), want = pos(s.v);
        if (s.kind === 'arc') { const set = (sel, q) => { const e = box.querySelector(sel), a = q * Math.PI; e.setAttribute('x2', 150 + Math.cos(a) * 130); e.setAttribute('y2', 150 - Math.sin(a) * 130); e.setAttribute('opacity', '1'); if (sel === '[data-you]') e.setAttribute('stroke', pts >= 92 ? 'var(--goodB)' : 'var(--coral)'); }; set('[data-you]', p); set('[data-tgl]', want); }
        else { const y = box.querySelector('[data-you]'), g = box.querySelector('[data-tgl]'); y.hidden = false; y.classList.toggle('hit', pts >= 92); y.style.left = (p * 100) + '%'; g.hidden = false; g.style.left = (want * 100) + '%'; }
        if (s.after) { const pc = host.querySelector('[data-pic]'); if (pc) pc.innerHTML = PIC(s.after); }
        after(pts, verdict(pts, pts < 92 ? (s.exact ? `You ${s.readout ? 'chose' : 'tapped'} ${fmtN(val)}. Green is ${fmtN(s.v)}.` : s.tol ? `You tapped about ${fmtN(Math.round(val))}. It is ${fmtN(s.v)}.` : 'Green shows the right spot.') : s.tol ? `It is ${fmtN(s.v)}.` : '', val));
      };
      if (s.kind === 'line' && s.exact) {
        const bar = box.querySelector('.bar'), y = box.querySelector('[data-you]'); let drag = false;
        const at = cx => { const b = bar.getBoundingClientRect(), p = Math.min(1, Math.max(0, (cx - b.left) / b.width)), st = s.snap || 1; const v = Math.round((s.min + p * span - s.min) / st) * st + s.min; return v; };
        let cur = null; const st0 = s.snap || 1;
        const prev = v => { cur = v; y.hidden = false; y.style.left = (pos(v) * 100) + '%'; y.innerHTML = s.readout ? `<b class="rd">${fmtN(v)}</b>` : ''; };
        const fine = fineUI(() => cur == null ? s.min + Math.round(span / 2 / st0) * st0 : cur, prev, st0, s.min, s.max, v => commit(pos(v)));
        const c0 = commit; commit = p => { fine.hide(); c0(p); };
        box.addEventListener('pointerdown', e => { if (locked) return; drag = true; try { box.setPointerCapture(e.pointerId); } catch (x) {} prev(at(e.clientX)); });
        box.addEventListener('pointermove', e => { if (drag && !locked) { const v = at(e.clientX); if (y.style.left !== (pos(v) * 100) + '%') { prev(v); snd('tick'); } } });
        box.addEventListener('pointerup', () => { if (!drag) return; drag = false; fine.ready(); });
        box.addEventListener('pointercancel', () => { drag = false; });
      } else box.addEventListener('pointerdown', e => {
        if (s.kind === 'arc') { const svg = box.querySelector('svg'), b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 300 - 150, y = 150 - (e.clientY - b.top) / b.height * 175; commit(Math.min(1, Math.max(0, Math.atan2(Math.max(0, y), x) / Math.PI))); }
        else { const b = box.querySelector('.bar').getBoundingClientRect(); commit(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width))); }
      });
      return { aim: good => commit(good ? pos(s.v) : pos(s.v) > .5 ? pos(s.v) - .45 : pos(s.v) + .45), next: () => cont(0) };
    }
    if (s.kind === 'plot') {
      const r = s.plane.r || 6, wide = s.plane.wide ? 1.6 : 1, cy = s.plane.cy || 0;
      commit = (x, y) => {
        if (locked) return; locked = true; const pts = x === s.x && y === s.y ? 100 : 0;
        const pts2 = pts ? [{ x, y, c: '#14b886', t: `(${fmtN(x)}, ${fmtN(y)})` }] : [{ x, y, c: '#ff4f3d', t: `you (${fmtN(x)}, ${fmtN(y)})` }, { x: s.x, y: s.y, c: '#14b886', t: `(${fmtN(s.x)}, ${fmtN(s.y)})` }];
        box.innerHTML = PIC(Object.assign({ k: 'plane' }, s.after || s.plane, { pts: pts2 }));
        after(pts, verdict(pts, pts ? '' : 'Green is the right point.'));
      };
      box.addEventListener('pointerdown', e => {
        const b = box.querySelector('svg').getBoundingClientRect(), vx = (e.clientX - b.left) / b.width * 360, vy = (e.clientY - b.top) / b.height * 220;
        const x = Math.round((vx - 180) / (100 * wide) * r), y = Math.round((110 - vy) / 100 * r + cy);
        commit(Math.max(-r, Math.min(r, x)), Math.max(-r, Math.min(r, y)));
      });
      return { aim: good => commit(good ? s.x : s.x > 0 ? s.x - 3 : s.x + 3, s.y), next: () => cont(0) };
    }
    /* dial: touch, slide, fine-tune, Check */
    if (Math.abs(s.start - s.v) < 1e-9) s.start = s.v - s.min > span / 2 ? s.min : s.max;
    const pic = host.querySelector('[data-pic]'), mk = box.querySelector('[data-you]'), bar = box.querySelector('.bar');
    let val = s.start, drag = false;
    const show = v => { val = v; mk.style.left = (pos(v) * 100) + '%'; pic.innerHTML = PIC(s.pic(v)); };
    const fromX = cx => { const b = bar.getBoundingClientRect(), p = Math.min(1, Math.max(0, (cx - b.left) / b.width)); return Math.round(Math.round(p * span / s.step) * s.step * 1e6) / 1e6 + s.min; };
    show(s.start);
    const fine = fineUI(() => val, show, s.step, s.min, s.max, v => commit(v));
    commit = v => {
      if (locked) return; locked = true; fine.hide(); show(v); const pts = score(v);
      const g = box.querySelector('[data-tgl]'); g.hidden = false; g.style.left = (pos(s.v) * 100) + '%'; mk.classList.toggle('hit', pts >= 92);
      if (pts < 92) { const an = host.querySelector('[data-ans]'); an.hidden = false; an.innerHTML = `<p>Right answer: <b>${esc(s.fmt(s.v))}</b></p><div class="pic mini">${PIC(s.pic(s.v))}</div>`; }
      after(pts, verdict(pts, pts < 92 ? `You made ${esc(s.fmt(v))}.` : '', v));
    };
    const down = e => { if (locked) return; drag = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} const v = fromX(e.clientX); if (v !== val) show(v); };
    box.addEventListener('pointerdown', down); pic.addEventListener('pointerdown', down);
    pic.addEventListener('pointermove', e => { if (drag && !locked) { const v = fromX(e.clientX); if (v !== val) { show(v); snd('tick'); } } });
    pic.addEventListener('pointerup', () => { if (!drag) return; drag = false; fine.ready(); });
    box.addEventListener('pointermove', e => { if (drag && !locked) { const v = fromX(e.clientX); if (v !== val) { show(v); snd('tick'); } } });
    box.addEventListener('pointerup', () => { if (!drag) return; drag = false; fine.ready(); });
    box.addEventListener('pointercancel', () => { drag = false; });
    return { aim: good => commit(good ? s.v : s.v - s.min > span / 2 ? s.min : s.max), set: v => show(v), next: () => cont(0) };
  }
  /* recent rounds, so the same item does not come back in a level, a boss round or the daily */
  const RECENT = [];
  const fresh = make => { let s, t = 0; do s = make(); while (RECENT.includes(s.key = (s.kind === 'mc' ? s.q.q + s.q.right : (s.ask || s.label) + s.why)) && ++t < 25); RECENT.push(s.key); if (RECENT.length > 60) RECENT.shift(); return s; };
  /* the round for any level: its touch game, or (for Match levels) one of its questions. hard: no helper ticks on estimates */
  const roundFor = (l, r, hard) => fresh(() => { const m = MINIS[l.id]; if (m.type !== 'touch') return { kind: 'mc', q: ask(l) }; const s = m.round(r); if (hard && s.kind === 'line' && !s.exact && !s.tol) s.ticks = 1; return s; });
  /* level game: 5 rounds that get harder (estimates lose their helper ticks after round 2), stars from points */
  function touchGame(m, host, sc, tm, finish) {
    const N = 5; let r = 0, total = 0, live = true, hook = null;
    const next = () => {
      if (!live) return;
      if (r >= N) { live = false; const st = total >= 470 ? 3 : total >= 350 ? 2 : total >= 200 ? 1 : 0; return finish(st, `${total} points out of ${N * 100}.` + (st < 3 ? ' 3 stars needs 470.' : '')); }
      const s = fresh(() => { const s = m.round(r); if (r >= 2 && s.kind === 'line' && !s.exact && !s.tol) s.ticks = 1; return s; });
      sc.textContent = `Round ${r + 1} of ${N} \u00b7 ${total} points`;
      hook = playRound(host, s, () => { r++; next(); }, { onCommit: pts => { total += pts; sc.textContent = `Round ${r + 1} of ${N} \u00b7 ${total} points`; } });
      rin(host);
    };
    next();
    return { stop: () => { live = false; }, aim: good => hook.aim(good), next: () => hook.next(), round: () => hook };
  }
  /* Sort it: one card at a time, YES or NO. 10 cards. Fast answers in a row score more; there is no fail timer. */
  function sortGame(m, host, sc, tm, finish) {
    const N = 10; let k = 0, right = 0, combo = 0, score = 0, live = true, it, t0 = 0, busy = false, tmr = 0, raf = 0; const seen = new Set();
    host.innerHTML = `<p class="pop-q rule" data-read>Does it fit? ${esc(sortRule(m.rule))}</p><div class="sortcard" data-card aria-live="polite"></div><div class="speed"><i data-sp></i></div><p class="fb" data-fb>&nbsp;</p><div class="yn"><button type="button" class="btn yes" data-y="1">\u2713 YES</button><button type="button" class="btn no" data-y="0">\u2717 NO</button></div>`;
    const card = host.querySelector('[data-card]'), fb = host.querySelector('[data-fb]'), sp = host.querySelector('[data-sp]');
    const hud = () => { sc.textContent = `Card ${Math.min(busy ? k : k + 1, N)} of ${N} \u00b7 ${score} points` + (combo >= 2 ? ` \u00b7 \u00d7${Math.min(4, combo)}` : ''); };
    const deal = () => {
      if (!live) return;
      if (k >= N) { live = false; cancelAnimationFrame(raf); const st = right >= 10 ? 3 : right >= 8 ? 2 : right >= 6 ? 1 : 0; return finish(st, `${right} of ${N} sorted right. ${score} points.`); }
      let t = 0; do it = m.item(); while ((seen.has(it.t) || (k >= 2 && t < 6 && [...seen].length && it.good === lastGood && lastGood === prevGood)) && ++t < 30); seen.add(it.t);
      prevGood = lastGood; lastGood = it.good;
      card.className = 'sortcard in'; card.textContent = it.t; busy = false; t0 = performance.now(); hud();
      const bar = () => { if (!live || busy) return; const f = Math.max(0, 1 - (performance.now() - t0) / 5000); sp.style.width = (f * 100) + '%'; raf = requestAnimationFrame(bar); }; bar();
    };
    let lastGood = null, prevGood = null;
    const answer = yes => {
      if (!live || busy || !it) return; busy = true; cancelAnimationFrame(raf);
      const ok = yes === it.good; k++;
      if (ok) { right++; combo++; const bonus = Math.round(10 * Math.max(0, 1 - (performance.now() - t0) / 5000)); score += (10 + bonus) * Math.min(4, combo); card.className = 'sortcard ok'; fb.className = 'fb ok'; fb.textContent = combo >= 3 ? `${combo} in a row!` : 'Right!'; snd(combo >= 3 ? 'combo' : 'good', combo); }
      else { combo = 0; card.className = 'sortcard no'; fb.className = 'fb no'; fb.textContent = `${it.t} ${it.good ? 'DOES fit' : 'does NOT fit'}: ${sortRule(m.rule).replace(/^Rule: /, '')}`; snd('bad'); }
      hud(); tmr = setTimeout(() => { fb.className = 'fb'; fb.innerHTML = '&nbsp;'; deal(); }, FX.fast ? 0 : ok ? 650 : 1500);
    };
    host.querySelectorAll('[data-y]').forEach(b => b.onclick = () => answer(b.dataset.y === '1'));
    deal();
    return { stop: () => { live = false; clearTimeout(tmr); cancelAnimationFrame(raf); }, answer: ok => answer(ok ? it.good : !it.good), card: () => it };
  }
  /* Match it: cards show for a moment, then flip; find the pairs */
  function matchGame(m, host, sc, tm, finish) {
    const pairs = m.pairs(), n = pairs.length; let moves = 0, found = 0, open = [], live = true, busy = true;
    let cards; for (let t = 0; t < 40; t++) { cards = pairs.flatMap((p, i) => [{ t: p[0], k: i }, { t: p[1], k: i }]); for (let i = cards.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; } const cols = cards.length > 8 ? 3 : 2; if (!cards.some((c, i) => (i % cols < cols - 1 && cards[i + 1] && cards[i + 1].k === c.k) || (cards[i + cols] && cards[i + cols].k === c.k))) break; }
    host.innerHTML = `<p class="pop-q rule" data-read>${esc(m.rule)}</p><p class="cap peek" data-peek aria-live="polite">Remember them! They flip in 5 seconds, or tap a card to start.</p><div class="mgrid ${cards.length > 8 ? 'c3' : ''}">${cards.map((c, i) => `<button type="button" class="mc up" data-i="${i}"><span>${esc(c.t)}</span></button>`).join('')}</div>`;
    const bs = [...host.querySelectorAll('.mc')];
    const nm = t => /^[a-z]+ is |^double it|, |^the /.test(t) ? `\u201c${t}\u201d` : t;
    const say = (t, c) => { const e = host.querySelector('[data-peek]'); e.className = 'cap peek ' + (c || ''); e.textContent = t; };
    const hud = () => { sc.textContent = `Pairs ${found} of ${n} \u00b7 ${moves} ${moves === 1 ? 'try' : 'tries'}`; };
    hud();
    let peeking = true; const endPeek = () => { if (!peeking || !live) return; peeking = false; clearTimeout(tmr); bs.forEach(b => b.classList.remove('up')); host.querySelector('[data-peek]').textContent = 'Tap two cards that go together.'; busy = false; };
    const tmr = setTimeout(endPeek, FX.fast ? 0 : 5000);
    const flip = i => {
      if (peeking) endPeek();
      const b = bs[i]; if (!live || busy || b.classList.contains('up')) return;
      b.classList.add('up'); snd('tap'); open.push(i);
      if (open.length < 2) return;
      moves++; const [a, c] = open; open = [];
      if (cards[a].k === cards[c].k) { found++; { const p = pairs[cards[a].k]; say(`Yes! ${nm(p[0])} goes with ${nm(p[1])}: ${p[2]}`, 'ok'); } bs[a].classList.add('ok'); bs[c].classList.add('ok'); snd('good'); hud(); if (found === n) { live = false; const st = moves <= n + 2 ? 3 : moves <= 2 * n + 1 ? 2 : 1; setTimeout(() => finish(st, `All ${n} pairs in ${moves} tries.` + (st < 3 ? ` Do it in ${n + 2} or fewer for 3 stars.` : '')), FX.fast ? 0 : 600); } }
      else { busy = true; snd('bad'); bs[a].classList.add('no'); bs[c].classList.add('no'); hud(); { const p = pairs[cards[a].k]; say(`Not a pair. ${nm(p[0])} goes with ${nm(p[1])}: ${p[2]}`, 'no'); } setTimeout(() => { bs[a].classList.remove('up', 'no'); bs[c].classList.remove('up', 'no'); busy = false; }, FX.fast ? 0 : 900); }
    };
    bs.forEach((b, i) => b.onclick = () => flip(i));
    return { stop: () => { live = false; clearTimeout(tmr); }, solve: () => { clearTimeout(tmr); if (busy && !found && !moves) bs.forEach(b => b.classList.remove('up')); busy = false; for (let k = 0; k < n; k++) { const ix = cards.map((c, i) => c.k === k ? i : -1).filter(i => i >= 0); flip(ix[0]); flip(ix[1]); } }, miss: () => { clearTimeout(tmr); if (!moves) bs.forEach(b => b.classList.remove('up')); busy = false; const a = cards.findIndex((c, i) => !bs[i].classList.contains('up')); const b = cards.findIndex((c, i) => i !== a && !bs[i].classList.contains('up') && c.k !== cards[a].k); if (a >= 0 && b >= 0) { flip(a); flip(b); } } };
  }

  /* ---------- Bubble Pop arcade ---------- */
  function arcade() {
    main.innerHTML = `<h1 class="sec" data-read>Games</h1><p class="cap" data-read>Replay any level game, or try Bubble Pop.</p>
<h2 class="sub2" data-read>Bubble Pop</h2><p class="cap" data-read>Pop the bubble with the right answer before it floats away. ${POP_SECS} seconds.</p>
<div class="grid">${WORLDS.map(w => { const lk = popLocked(w); return `<button type="button" class="card cardw" data-pop="${w.id}" style="--wc:${w.c}"><h3>${esc(w.n)}</h3><p>${lk ? 'Unlock to play' : `Best: ${P.best[w.id] || 0}`}</p></button>`; }).join('')}</div>
<h2 class="sub2" data-read>Level games</h2>
${WORLDS.map(w => `<div class="mrow" style="--wc:${w.c}"><h3 style="color:var(--wt)">${esc(w.n)}</h3><div class="grid g2">${w.levels.map(l => { const m = MINIS[l.id], lk = isLocked(l), s = P.stars[l.id] || 0; return `<button type="button" class="card cardw" data-mini="${l.id}" style="--wc:${w.c}"><h3>${esc(m.n)}</h3><p>${lk ? 'Unlock to play' : `${esc(m.verb || MINIS_TYPES[m.type])} · <span class="s">${starStr(s)}</span>`}</p></button>`; }).join('')}</div></div>`).join('')}`;
    main.querySelectorAll('[data-pop]').forEach(b => b.onclick = () => { snd('tap'); const w = WMAP[b.dataset.pop]; popLocked(w) ? go('unlock') : go('pop', w.id); });
    main.querySelectorAll('[data-mini]').forEach(b => b.onclick = () => { snd('tap'); const l = LMAP[b.dataset.mini]; isLocked(l) ? go('unlock') : go('mini', { id: l.id }); });
  }
  function pop(wid) {
    const w = WMAP[wid]; main.style.setProperty('--wc', w.c);
    main.innerHTML = `<div class="lesson"><p class="eyebrow">Bubble Pop \u00b7 ${esc(w.n)}</p><div class="score"><span data-sc>Score 0</span><span data-tm>${POP_SECS}s</span></div>
<div data-start style="text-align:center;padding:30px 0"><p class="txt" data-read>Pop the right answer. Wrong bubbles turn red. Ready?</p><button class="btn go" type="button" data-go style="min-width:220px">Start</button></div>
<div data-game hidden><p class="pop-q" data-qt data-read></p><div class="pic mini" data-pic></div><div class="pond" data-pond><p class="popwhy" data-why hidden aria-live="polite"></p></div></div>
<div class="nav" style="grid-template-columns:1fr"><button class="btn ghost" type="button" data-quit>Leave</button></div></div>`;
    const pond = main.querySelector('[data-pond]'), sc = main.querySelector('[data-sc]'), tm = main.querySelector('[data-tm]');
    let score = 0, combo = 0, t0 = 0, raf = 0, q = null, bubs = [], live = false, answered = 0, right = 0;
    armLeave(main.querySelector('[data-quit]'), () => { live = false; go('arcade'); }, () => live);
    const why = main.querySelector('[data-why]'); let whyT = 0;
    const tell = (t, ms) => { clearTimeout(whyT); why.hidden = !t; why.innerHTML = t || ''; if (ms) whyT = setTimeout(() => { why.hidden = true; }, ms); };
    const newQ = () => {
      if (!live) return;
      const l = w.levels[Math.random() * 4 | 0]; q = ask(l);
      main.querySelector('[data-qt]').innerHTML = q.q; setPic(main.querySelector('[data-pic]'), l.id === 'w1l3' ? null : q.pic); /* the bars would give "Which is bigger?" away */
      bubs.forEach(b => b.el.remove()); bubs = [];
      const H = pond.clientHeight, Wd = pond.clientWidth, lane = Wd / q.ch.length;
      const order = q.ch.map((_, i) => i).sort(() => Math.random() - .5), v = (H + 300) / (13 + Math.random() * 2);
      q.ch.forEach((c, i) => {
        const el = document.createElement('button'); el.type = 'button'; el.className = 'bub'; el.innerHTML = c; if (c.replace(/<[^>]+>/g, '').length > 7) el.style.fontSize = '17px'; pond.appendChild(el);
        const bw = el.offsetWidth;
        const b = { el, i, x: Math.max(4, Math.min(Wd - bw - 4, lane * order[i] + (lane - bw) / 2)), y: H - 90 + order[i] * 75, v, ph: Math.random() * 6 };
        el.style.transform = `translate(${b.x}px,${b.y}px)`;
        el.onclick = () => hit(b); bubs.push(b);
      });
    };
    const hit = b => {
      if (!live || b.dead) return;
      if (b.i === q.a) {
        combo++; const pts = 10 * Math.min(5, combo); score += pts; answered++; right++;
        b.el.classList.add('pop'); b.dead = true; snd(combo >= 3 ? 'combo' : 'pop', combo);
        sc.textContent = `Score ${score}` + (combo >= 2 ? ` \u00b7 \u00d7${Math.min(5, combo)}` : '');
        setTimeout(() => { tell(''); newQ(); }, FX.fast ? 0 : 250);
      } else { combo = 0; b.dead = true; b.el.classList.add('no'); snd('bad'); sc.textContent = `Score ${score}`; tell(`Not ${q.ch[b.i]}. It is ${q.right}. ${esc(q.why)}`); }
    };
    let last = 0;
    const frame = t => {
      if (!live) return;
      if (document.querySelector('.wsm-ov') || last && t - last > 1000) { if (last) t0 += t - last; last = t; raf = requestAnimationFrame(frame); return; } /* paused: More apps is open, or the app was in the background */
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      const left = Math.max(0, POP_SECS - (t - t0) / 1000); tm.textContent = Math.ceil(left) + 's';
      let gone = 0;
      bubs.forEach(b => { b.y -= b.v * dt; b.ph += dt * 2; b.el.style.transform = `translate(${b.x + Math.sin(b.ph) * 6}px,${b.y}px)`; if (b.y < -b.el.offsetHeight) gone++; });
      if (bubs.length && gone === bubs.length) { combo = 0; answered++; sc.textContent = `Score ${score}`; tell(`Too slow. The last answer was ${q.right}. ${esc(q.why)}`, 3500); newQ(); }
      if (left <= 0) return end();
      raf = requestAnimationFrame(frame);
    };
    const end = () => {
      live = false; cancelAnimationFrame(raf); WSK.stats.finish('pop-' + wid); WSK.daily.done();
      const nb = score > (P.best[wid] || 0); if (nb) P.best[wid] = score; save(); setTimeout(() => { P.best[wid + '_had'] = 1; save(); }, 0);
      results({ title: nb && score && P.best[wid + '_had'] ? 'New best!' : 'Time!', stars: null, wc: w.c, sub: `Score ${score}. ${right} right ${right === 1 ? 'answer' : 'answers'} popped.` + (nb ? '' : ` Best: ${P.best[wid] || 0}.`),
        acts: [['Play again', 'go', () => go('pop', wid)], ['All games', 'ghost', () => go('arcade')]] });
    };
    main.querySelector('[data-go]').onclick = () => {
      FX.unlockAudio && FX.unlockAudio(); snd('tap'); WSK.stats.start('pop-' + wid);
      main.querySelector('[data-start]').hidden = true; main.querySelector('[data-game]').hidden = false;
      live = true; newQ(); last = 0; t0 = performance.now(); raf = requestAnimationFrame(frame);
    };
    cur = { stop: () => { live = false; cancelAnimationFrame(raf); }, tapRight: () => { const b = bubs.find(x => x.i === q.a); b && hit(b); }, tapWrong: () => { const b = bubs.find(x => x.i !== q.a && !x.dead); b && hit(b); }, end: () => end(), q: () => q };
  }

  /* ---------- legends ---------- */
  function legendCard(L, got, w) {
    w = w || WMAP[L.w];
    const ini = L.n.split(/[ &]+/).map(s => s[0]).join('').slice(0, 2);
    if (!got) return `<div class="card leg lockd"><h3>${esc(L.n)}</h3><p>${L.w === 'all' ? 'Beat every boss round' : `Beat the ${esc(w.n)} boss round`}</p></div>`;
    return `<div class="card leg" style="--wc:${w ? w.c : '#2f5bff'}"><span class="bigl" aria-hidden="true">${esc(ini)}</span><h3>${esc(L.n)}</h3><p>${esc(L.y)}</p><p>${esc(L.t)}</p></div>`;
  }
  /* ---------- real-life training: exercises done away from the phone ---------- */
  function train(wid) {
    const done = Object.keys(P.train).length;
    main.innerHTML = `<h1 class="sec" data-read>Training</h1><p class="cap" data-read>Real-life exercises that use the math, away from the screen. Each one takes a few minutes and has a goal to beat.${done ? ` You\u2019ve done ${done} of ${TR.drills.length}.` : ''}</p>
<details class="trtips"><summary>How to train well</summary><div class="trrules">${TR.rules.map(r => `<div><b>${esc(r[0])}</b>${esc(r[1])}</div>`).join('')}</div></details>
${WORLDS.map(w => { const ds = TR.drills.filter(d => d.w === w.id); return ds.length ? `<div class="mrow" id="tr-${w.id}" style="--wc:${w.c}"><h3 style="color:var(--wt)">World ${w.i + 1}: ${esc(w.n)}</h3><div class="grid g2">${ds.map(d => { const lk = trainLocked(d), n = P.train[d.id] || 0; return `<button type="button" class="card cardw" data-drill="${d.id}" style="--wc:${w.c}"><h3>${esc(d.name)}</h3><p>${lk ? 'Unlock to open' : `${esc(d.time)}${n ? ` \u00b7 <span class="trd">Done${n > 1 ? ' \u00d7' + n : ''} \u2713</span>` : ''}`}</p></button>`; }).join('')}</div></div>` : ''; }).join('')}`;
    main.querySelectorAll('[data-drill]').forEach(b => b.onclick = () => { snd('tap'); const d = TR.drills.find(x => x.id === b.dataset.drill); trainLocked(d) ? go('unlock') : go('drill', d.id); });
    if (wid) { const el = main.querySelector('#tr-' + wid); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 0); }
  }
  function drill(id) {
    const d = TR.drills.find(x => x.id === id), w = WMAP[d.w], n = P.train[d.id] || 0;
    main.style.setProperty('--wc', w.c);
    main.innerHTML = `<div class="drill"><p class="eyebrow" data-read>World ${w.i + 1}: ${esc(w.n)} \u00b7 real-life training</p><h1 data-read>${esc(d.name)}</h1>
<div class="meta"><span>${esc(d.time)}</span><span>You need: ${esc(d.need)}</span></div>
<p class="lead" data-read>${esc(d.why)}</p>
<div class="dbox"><h2 data-read>How to do it</h2><ol>${d.steps.map(s => `<li data-read>${esc(s)}</li>`).join('')}</ol></div>
<div class="dbox chk"><h2 data-read>Check your work</h2><p data-read>${esc(d.check)}</p></div>
<div class="dgoal"><h2 data-read>Goal to beat</h2><p data-read>${esc(d.goal)}</p></div>
<p class="cap" data-dn>${n ? `You\u2019ve done this ${n === 1 ? 'once' : n + ' times'}.` : 'Tap the button when you\u2019ve tried it for real.'}</p>
<div class="nav"><button class="btn ghost" type="button" data-back>All training</button><button class="btn go" type="button" data-did>I did it</button></div></div>`;
    main.querySelector('[data-back]').onclick = () => { snd('tap'); go('train', d.w); };
    main.querySelector('[data-did]').onclick = e => {
      P.train[d.id] = (P.train[d.id] || 0) + 1; save(); WSK.stats.finish('train-' + d.id);
      snd('win'); FX.confetti && FX.confetti(); const k = P.train[d.id];
      main.querySelector('[data-dn]').textContent = `Nice work. You\u2019ve done this ${k === 1 ? 'once' : k + ' times'}.`;
      e.currentTarget.textContent = 'Did it again'; };
    WSK.stats.start('train-' + d.id);
  }

  function legends() {
    const all = WORLDS.every(x => P.tests[x.id]);
    main.innerHTML = `<h1 class="sec" data-read>Legends</h1><p class="cap" data-read>Famous people who shaped this math. Beat a world\u2019s boss round to win its card.</p>
<div class="grid">${LEGENDS.map(L => legendCard(L, L.w === 'all' ? all : !!P.tests[L.w])).join('')}</div>`;
  }

  /* ---------- unlock ---------- */
  function unlock() {
    WSK.stats.unlockView();
    main.innerHTML = `<div class="unl"><h1 style="font-size:34px" data-read>Unlock every world</h1><div class="price">${esc(PRICE_NOW())}</div><p class="cap" data-read>One payment. Yours for good. No ads, no subscription.</p>
<ul data-read><li>All ${WORLDS.length} worlds, fractions to calculus (${ALL.length} levels)</li><li>Every boss round and legend card</li><li>Bubble Pop for every world</li><li>All ${TR.drills.length} real-life training exercises</li><li>Free forever: Worlds 1 and 2, the first level of every world, 2 Bubble Pop games and ${TR.drills.filter(d => d.free).length} training exercises</li></ul>
<button class="btn sun" style="width:100%;max-width:380px" type="button" data-buy>${P.unlocked ? (REVIEW ? 'Unlocked (tap to undo in the review build)' : 'Unlocked: back to the worlds') : `Unlock everything: ${esc(PRICE_NOW())}`}</button>
<p class="cap" data-umsg role="status" aria-live="polite" style="min-height:1.4em;margin-top:10px"></p>
${REVIEW ? '<p class="cap" style="margin-top:12px">Review build: the button turns the unlock on and off for testing. The store build uses the store\u2019s own one-time purchase.</p>' : ''}
<p><button class="btn ghost" type="button" data-back style="margin-top:10px">Not now</button></p>
<p><button class="link" type="button" data-restore>Restore purchase</button></p>
${STORE ? `<p><button class="link" type="button" data-rc style="font-size:14px;opacity:.75">Have a review code?</button></p><div data-rcbox hidden><input data-rcin autocomplete="off" autocapitalize="characters" aria-label="Review code" style="font-size:16px;padding:10px;border-radius:8px;width:12em;border:2px solid var(--line)"> <button class="btn ghost" type="button" data-rcgo style="min-height:44px">Use code</button></div>` : ''}</div>`;
    const msg = main.querySelector('[data-umsg]');
    main.querySelector('[data-buy]').onclick = e => { WSK.stats.unlockTap(); buy(e.currentTarget, msg); };
    main.querySelector('[data-back]').onclick = () => go('home');
    main.querySelector('[data-restore]').onclick = () => restore(msg);
    if (STORE) {
      main.querySelector('[data-rc]').onclick = () => { main.querySelector('[data-rcbox]').hidden = false; main.querySelector('[data-rcin]').focus(); };
      main.querySelector('[data-rcgo]').onclick = () => { const v = (main.querySelector('[data-rcin]').value || '').trim().toUpperCase(); if (!v) return; WSHA(v).then(x => { if (x === RC) gotIt('Review code accepted. Every world is unlocked.'); else msg.textContent = 'That code did not work.'; }); };
    }
  }
  function gotIt(m) { P.unlocked = true; P.bought = true; save(); FX.confetti && FX.confetti(); snd('win'); toast(m); go('home'); }
  function restore(msg) {
    if (!PAY()) { msg.textContent = P.unlocked ? 'Your purchase is already active.' : STORE ? 'The store is not available right now. Try again in a moment.' : 'No purchase found. In the store version, this checks your store account.'; return; }
    msg.textContent = 'Checking with the store\u2026';
    PAY().restore().then(ok => { if (ok) gotIt('Purchase restored.'); else msg.textContent = P.unlocked ? 'Your purchase is already active.' : 'No earlier purchase was found for this store account.'; }).catch(() => { msg.textContent = 'Could not reach the store. Try again.'; });
  }
  function buy(el, msg) {
    if (STORE && P.unlocked) return go('home');
    if (STORE) {
      if (!PAY()) { if (msg) msg.textContent = 'The store is not available right now. Try again in a moment.'; return; }
      if (el && el.disabled) return; if (el) el.disabled = true; if (msg) msg.textContent = '';
      return PAY().buy().then(ok => { if (ok) gotIt('Every world is unlocked. Enjoy!'); else if (el) el.disabled = false; })
        .catch(er => { if (el) el.disabled = false; if (msg) msg.textContent = (er && er.userMessage) || 'The purchase did not go through. You have not been charged.'; });
    }
    P.unlocked = !P.unlocked; save(); if (P.unlocked) { FX.confetti && FX.confetti(); snd('win'); } go(P.unlocked ? 'home' : 'unlock');
  }
  /* store build: a purchase made on another phone (or before a reinstall) unlocks on launch. Never relocks: a review-code unlock stays. */
  if (STORE) setTimeout(() => { const p = PAY(); if (p && !P.unlocked) p.owned().then(o => { if (o) { P.unlocked = true; P.bought = true; save(); } }).catch(() => {}); }, 600);


  /* ---------- title: bubbles float up, tap to pop ---------- */
  function titleScreen() {
    const T = $('#title'); let raf = 0, last = 0, popped = 0; const bs = [], lim = T.querySelector('.tx').getBoundingClientRect().bottom; /* bubbles fade out before they reach the words */
    const syms = ['\u00bd', 'x', '\u03c0', '\u221a', '%', '7', 'x\u00b2', '\u22123', '\u00be', '='];
    const add = () => { const e = document.createElement('button'); e.type = 'button'; e.className = 'bub'; e.tabIndex = -1; e.setAttribute('aria-hidden', 'true'); const s = 56 + Math.random() * 40; e.style.width = e.style.height = s + 'px'; e.style.left = (Math.random() * (innerWidth - s)) + 'px'; e.textContent = syms[Math.random() * syms.length | 0]; T.appendChild(e); const b = { e, y: innerHeight + s, v: 40 + Math.random() * 50, ph: Math.random() * 6 }; e.onpointerdown = () => { if (b.dead) return; b.dead = true; FX.unlockAudio && FX.unlockAudio(); snd('pop', popped); popped++; e.classList.add('pop'); $('#thint').textContent = popped > 2 ? `${popped} popped! Now tap Play.` : 'Pop!'; setTimeout(() => e.remove(), 220); }; bs.push(b); };
    for (let i = 0; i < 6; i++) { add(); bs[i].y = Math.max(lim + 20, innerHeight * (.3 + Math.random() * .7)); }
    const frame = t => { const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      for (let i = bs.length - 1; i >= 0; i--) { const b = bs[i]; b.y -= b.v * dt; b.ph += dt; b.e.style.top = b.y + 'px'; b.e.style.transform = `translateX(${Math.sin(b.ph) * 10}px)`; b.e.style.opacity = Math.min(1, Math.max(0, (b.y - lim) / 60)); if (b.y < lim || b.dead) { if (!b.dead) b.e.remove(); bs.splice(i, 1); } }
      if (bs.length < 7 && Math.random() < .03) add(); raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame);
    $('#start').onclick = () => { FX.unlockAudio && FX.unlockAudio(); snd('tap'); cancelAnimationFrame(raf); T.remove(); $('#topbar').hidden = false; go('home'); };
  }

  window.__G = { go, P, WORLDS, LMAP, ALL, REVIEW, save, cur: () => cur, buy, ask };
  if (window.MATH_SKIP_TITLE) { $('#title').remove(); $('#topbar').hidden = false; go('home'); } else titleScreen();
})();
