/* Woolsey Studios kit (v2.1, Dec 17 2026: phone voice plugin, tour/coach fixes). One copy goes in every learning game, loaded before the game's engine.
   It holds the parts every game must share, so a fix here is a fix everywhere:
   1. VOICE   One Read to me rule. The button shows only when a natural voice exists:
              Claude's voice (the page's tts capability) or a natural female device voice. Otherwise it is hidden.
              Never a robotic voice. Games call WSK.voice.onAvail(fn), WSK.voice.speak(text), WSK.voice.stop().
   2. DAILY   A reason to come back tomorrow: a day streak, a 3-minute daily challenge drawn from levels already
              played, and missed questions that come back on later days until answered right.
              Games call WSK.daily.done() / .miss(ref) / .right(ref) / .pick(refs) / .homeHTML() / .finish(right,total).
   3. NO GATE The apps are for adults: no age checks or parental gates. WSK.gate(fn) just calls fn.
   5. ORIENT  Easy to start: a once-only spotlight tour per app, and a coach (moving hand + one practice try) per
              game. WSK.tour(key, steps) / WSK.coach(key, opts) / WSK.practice / WSK.helpBtn.
   6. STATS   On-device counts only (starts, finishes, quiz fails, unlock views and taps) and a hidden
              Studio stats screen. WSK.stats.start(id) / .finish(id) / .fail(id) / .unlockView() / .unlockTap() / .open().
   4. STORE   Settings for store builds: REVIEW (all levels open, test tools) is set per game.
   Nothing here talks to a server, collects personal data or shows ads. Progress stays on the device. */
(function () {
  'use strict';
  const K = window.WSK = window.WSK || {};
  const cfg = Object.assign({ app: 'app', theme: {} }, window.WS_KIT || {});
  const t = Object.assign({ bg: '#111', panel: '#1d1d22', ink: '#fff', dim: '#bbb', line: '#444', accent: '#ffd23f', accentInk: '#111', good: '#35d6a0', bad: '#ff6b6b', fd: 'system-ui,sans-serif', fb: 'system-ui,sans-serif' }, cfg.theme);
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- styles (take each game's colours and fonts) ---------- */
  const css = `
.wsk-ov{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:16px;font:17px/1.45 ${t.fb};color:${t.ink}}
.wsk-ov *{box-sizing:border-box;min-width:0}
.wsk-box{width:100%;max-width:400px;background:${t.panel};border:2px solid ${t.line};border-radius:18px;padding:20px 18px;box-shadow:0 18px 40px rgba(0,0,0,.5)}
.wsk-box h2{margin:0 0 6px;font:800 26px/1.1 ${t.fd};color:${t.ink}}
.wsk-box p{margin:0 0 12px;color:${t.dim}}
.wsk-q{font:800 30px/1.1 ${t.fd};color:${t.ink};margin:6px 0 10px}
.wsk-in{width:100%;font:700 24px/1 ${t.fb};padding:12px 14px;border-radius:12px;border:2px solid ${t.line};background:${t.bg};color:${t.ink};text-align:center}
.wsk-row{display:flex;gap:10px;margin-top:14px}
.wsk-b{flex:1;min-height:48px;border-radius:12px;border:2px solid ${t.line};background:${t.bg};color:${t.ink};font:800 18px/1 ${t.fd};cursor:pointer;padding:0 12px}
.wsk-b.go{background:${t.accent};border-color:${t.accent};color:${t.accentInk}}
.wsk-err{color:${t.bad};min-height:1.4em;margin:8px 0 0;font-weight:700}
.wsk-day{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;align-items:center;background:${t.panel};border:2px solid ${t.line};border-radius:16px;padding:12px 14px;margin:14px 0;font-family:${t.fb};color:${t.ink}}
.wsk-flame{grid-row:span 2;width:62px;height:62px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:${t.bg};border:2px solid ${t.accent};font:800 24px/1 ${t.fd};color:${t.accent}}
.wsk-flame small{font:700 13px/1.1 ${t.fb};color:${t.dim};margin-top:2px;letter-spacing:.02em}
.wsk-flame.cold{border-color:${t.line};color:${t.dim}}
.wsk-day h3{margin:0;font:800 20px/1.15 ${t.fd};color:${t.ink};text-transform:none;letter-spacing:0}
.wsk-day p{margin:0;font-size:15px;line-height:1.35;color:${t.dim}}
.wsk-day .wsk-b{grid-column:1/-1;margin-top:6px}
.wsk-day .wsk-b[disabled]{opacity:.55;cursor:default}
.rvw{display:inline-block;margin:0 8px 4px 0;padding:2px 9px;border-radius:8px;background:${t.accent};color:${t.accentInk};font:800 13px/1.5 ${t.fb};letter-spacing:.02em;text-transform:none;vertical-align:middle}
.wsk-tag{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:9px;background:${t.accent};color:${t.accentInk};font:800 13px/1.5 ${t.fb};vertical-align:2px}

.wsk-pic{width:46px!important;height:46px;min-width:46px!important;flex:none!important;padding:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center;justify-content:center;font-size:0!important;line-height:0!important;background:${t.bg}!important;border:2.5px solid ${t.accent}!important;color:${t.accent}!important;box-shadow:none!important;text-transform:none}
.wsk-pic svg{width:20px;height:20px;fill:currentColor}
.wsk-pic:disabled{opacity:.35}
.wsk-picbar{position:relative}
.wsk-picno{font:700 13px/1 ${t.fb};color:${t.dim};white-space:nowrap}
@media (prefers-reduced-motion:no-preference){.wsk-flame.hot{animation:wskp 1.6s ease-in-out infinite}@keyframes wskp{50%{transform:scale(1.06)}}}`;
  const addCss = () => { if (document.getElementById('wsk-css')) return; const s = document.createElement('style'); s.id = 'wsk-css'; s.textContent = css; document.head.appendChild(s); };
  addCss();

  /* ---------- 1. VOICE: one Read to me rule for every game ---------- */
  const V = K.voice = {};
  let cap = null, avail = false, speaking = false, tok = 0;
  const subs = [], stateSubs = [];
  const web = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  /* Natural female English voices only, best first. Novelty and robotic voices never match. */
  V.pickVoice = function () {
    if (!web) return null;
    let vs = []; try { vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); } catch (e) {}
    if (!vs.length) return null;
    const us = v => /en[-_]US/i.test(v.lang);
    for (const r of [/natural/i, /samantha/i, /google us english/i, /\b(aria|jenny|ava|allison|zira|susan|michelle|emma)\b/i, /\b(karen|victoria|moira|tessa|serena|libby|sonia|kate|nicky)\b/i, /female/i]) {
      const v = vs.find(v => r.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, '')) && us(v)) || vs.find(v => r.test(v.name) && !/\bmale\b/i.test(v.name.replace(/female/i, '')));
      if (v) return v;
    }
    return null;
  };
  const check = () => { const a = !!cap || !!V.pickVoice(); if (a !== avail) { avail = a; subs.forEach(f => { try { f(a); } catch (e) {} }); } };
  V.available = () => avail;
  V.speaking = () => speaking;
  V.onAvail = fn => { subs.push(fn); try { fn(avail); } catch (e) {} };
  V.onState = fn => stateSubs.push(fn);
  const setSpk = on => { if (speaking === on) return; speaking = on; stateSubs.forEach(f => { try { f(on); } catch (e) {} }); };
  /* Phone builds (Matt, Dec 17 2026): Android's in-app web view has no speech voice, so every phone app
     carries a native text-to-speech plugin (@capacitor-community/text-to-speech) and all speech goes
     through the phone's own voice. On the web this plugin is absent and nothing changes. */
  try {
    const nat = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TextToSpeech;
    if (nat) { cap = V.nativeCap = { speak: (t, o) => nat.speak({ text: t, lang: 'en-US', rate: Math.min(1, (o && o.rate) || .95), pitch: 1, volume: 1, category: 'playback' }), stop: () => nat.stop() }; }
  } catch (e) {}
  try {
    if (!cap && window.claude && window.claude.use) window.claude.use('tts').then(c => {
      cap = c || null; if (c && c.onState) c.onState(({ state }) => { if (state === 'idle') setSpk(false); }); check();
    }).catch(() => {});
  } catch (e) {}
  try { if (web) { speechSynthesis.getVoices(); speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', check) : (speechSynthesis.onvoiceschanged = check); } } catch (e) {}
  check(); setTimeout(check, 600); setTimeout(check, 2000);
  V.stop = function () { tok++; try { if (cap) cap.stop(); } catch (e) {} try { if (web) speechSynthesis.cancel(); } catch (e) {} setSpk(false); };
  /* Speak text (a string or a list of lines). Resolves true when a voice started. */
  V.speak = async function (text, opt) {
    opt = opt || {};
    const lines = (Array.isArray(text) ? text : [text]).map(s => String(s || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    V.stop(); if (!lines.length) return false;
    const my = ++tok; setSpk(true);
    if (cap) {
      try { await cap.speak(lines.join(' ').slice(0, 1950), { rate: opt.rate || .9, language: 'en' }); if (my === tok) setSpk(false); return true; }
      catch (e) { if (my !== tok) return true; if (e && e.code === 'not_granted') { cap = null; check(); } }
    }
    const v = V.pickVoice();
    if (!v) { setSpk(false); check(); return false; }
    return new Promise(res => {
      let started = false, i = 0;
      const next = () => {
        if (my !== tok) return;
        if (i >= lines.length) { setSpk(false); return; }
        const u = new SpeechSynthesisUtterance(lines[i++]); u.voice = v; u.lang = v.lang; u.rate = opt.rate || .95; u.pitch = 1.05;
        u.onstart = () => { if (!started) { started = true; res(true); } };
        u.onend = next; u.onerror = () => { if (!started) { setSpk(false); res(false); } else next(); };
        try { speechSynthesis.speak(u); } catch (e) { setSpk(false); res(false); }
      };
      next();
      /* If the device voice never starts, stop and say so instead of hanging. */
      setTimeout(() => { if (!started && my === tok) { V.stop(); res(false); } }, 4000);
    });
  };
  /* Text of an element as it should be spoken (Dec 17 2026): words in stacked or block parts keep a space
     between them, hidden parts and aria-hidden decoration are skipped, a picture title (role=img) reads its label,
     and the source letter case is kept (all-caps styling would make some phone voices spell words out). */
  V.textOf = function (el) {
    if (!el) return '';
    const out = [];
    const walk = (n, root) => {
      if (n.nodeType === 3) { out.push(n.nodeValue); return; }
      if (n.nodeType !== 1 || /^(STYLE|SCRIPT|TEMPLATE)$/.test(n.tagName)) return;
      if (!root && (n.getAttribute('aria-hidden') === 'true' || n.hidden || (n.isConnected && !n.getClientRects().length && n.tagName !== 'BR'))) return;
      const al = n.getAttribute('aria-label');
      if (al && n.getAttribute('role') === 'img') { out.push(' ' + al + ' '); return; }
      let gap = n.namespaceURI === 'http://www.w3.org/2000/svg' || n.tagName === 'BR';
      if (!gap && n.isConnected) { const d = getComputedStyle(n).display; gap = !(d === 'inline' || d === 'contents'); }
      if (gap) out.push(' ');
      for (const c of n.childNodes) walk(c, false);
      if (gap) out.push(' ');
    };
    walk(el, true);
    return out.join('').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
  };
  /* Fallback lines for a screen that marks nothing to read (game screens, arcades): its visible headings, text,
     hints and goals, top to bottom, each block once. root defaults to the topmost full-screen dialog or the page. */
  V.linesOf = function (root) {
    root = root || [...document.querySelectorAll('[role=dialog][aria-modal=true]')].filter(e => e.getClientRects().length).pop() || document.body;
    const sel = 'h1,h2,h3,h4,p,li,figcaption,[class*=hint],[class*=cap],[class*=title],[class*=goal],[class*=msg],[class*=lead],[class*=help],[class*=tip]';
    const picked = [...root.querySelectorAll(sel)].filter(e => e.getClientRects().length && !e.closest('button,svg,.wsk-tour,[aria-hidden=true]'));
    const top = picked.filter(e => !picked.some(o => o !== e && o.contains(e)));
    const out = [];
    top.forEach(e => { const t = V.textOf(e); if (t && out.indexOf(t) < 0) out.push(/[.!?:]$/.test(t) ? t : t + '.'); });
    return out;
  };
  /* Wire a standard Read to me button: hidden with no natural voice, shows Stop while speaking. */
  V.bindButton = function (btn, getLines, labels) {
    labels = labels || { read: 'Read to me', stop: 'Stop' };
    const b = typeof btn === 'string' ? $(btn) : btn; if (!b) return;
    V.onAvail(a => { b.hidden = !a; if (!a && speaking) V.stop(); });
    V.onState(on => { if (labels.set) labels.set(b, on); else { b.textContent = on ? labels.stop : labels.read; } b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    b.addEventListener('click', async e => {
      e.preventDefault(); e.stopPropagation();
      if (speaking) return V.stop();
      const lines = [].concat(getLines() || []).filter(x => String(x || '').trim());
      if (!lines.length) { if (K.toast) K.toast('Nothing to read on this screen.'); return; }
      const ok = await V.speak(lines);
      if (!ok && K.toast) K.toast('No natural reading voice on this device, so Read to me is off.');
    }, true);
  };

  /* ---------- 2. DAILY: streak, daily challenge, missed-question review ---------- */
  const D = K.daily = {};
  const DKEY = 'wsk-' + cfg.app;
  let st = { last: '', streak: 0, best: 0, dailyOn: '', dailyBest: 0, dailyCount: 0, miss: {}, played: 0 };
  try { const r = localStorage.getItem(DKEY); if (r) st = Object.assign(st, JSON.parse(r)); } catch (e) {}
  const dsave = () => { try { localStorage.setItem(DKEY, JSON.stringify(st)); } catch (e) {} };
  /* Local calendar day as a number, so "today" follows the player's clock, not UTC. */
  const dayNo = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  K._dayShift = 0; /* test tools: pretend it is N days later */
  const today = () => dayNo() + K._dayShift;
  const lastNo = () => st.last === '' ? -99 : +st.last;
  D.MINUTES = 3; D.SIZE = 8; D.MAX_REVIEW = 5;
  /* A day counts once the player finishes anything (a level, a drill, an arcade round or the daily challenge). */
  D.done = function () {
    const n = today(), l = lastNo();
    if (l === n) return st.streak;
    st.streak = (l === n - 1) ? st.streak + 1 : 1;
    st.best = Math.max(st.best, st.streak); st.last = n; st.played++; dsave(); return st.streak;
  };
  D.streak = () => { const n = today(), l = lastNo(); return (l === n || l === n - 1) ? st.streak : 0; };
  D.best = () => st.best;
  D.playedToday = () => lastNo() === today();
  D.dailyDoneToday = () => +st.dailyOn === today() && st.dailyOn !== '';
  /* Missed questions: ref is any stable id the game can turn back into a question (e.g. "w2l3:4"). */
  D.miss = function (ref) { ref = String(ref); const m = st.miss[ref]; st.miss[ref] = { d: m ? m.d : today(), n: (m ? m.n : 0) + 1, last: today() }; dsave(); };
  /* Right answers clear a miss only on a later day than the miss, so the question truly comes back first. */
  D.right = function (ref) { ref = String(ref); const m = st.miss[ref]; if (m && m.last < today()) { delete st.miss[ref]; dsave(); return true; } return false; };
  D.due = () => Object.keys(st.miss).filter(r => st.miss[r].last < today()).sort((a, b) => st.miss[b].n - st.miss[a].n);
  D.missCount = () => Object.keys(st.miss).length;
  D.drop = ref => { delete st.miss[String(ref)]; dsave(); };
  /* Pick the daily set: questions due for review first, then a mix from levels already played. */
  D.pick = function (playedRefs, n) {
    n = n || D.SIZE; const due = D.due().slice(0, D.MAX_REVIEW);
    const rest = (playedRefs || []).filter(r => due.indexOf(r) < 0);
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    return { review: due, fresh: rest.slice(0, Math.max(0, n - due.length)), all: due.concat(rest.slice(0, Math.max(0, n - due.length))) };
  };
  D.isReview = ref => !!st.miss[String(ref)];
  D.finish = function (right, total) {
    const first = !D.dailyDoneToday();
    st.dailyOn = today(); st.dailyCount++; st.dailyBest = Math.max(st.dailyBest, right || 0); dsave(); D.done();
    return { first, streak: D.streak(), best: st.best };
  };
  /* Home-screen card. opts: {ready: bool (anything played yet), label, noun:'questions'} */
  D.homeHTML = function (opts) {
    opts = opts || {}; const s = D.streak(), due = D.due().length, done = D.dailyDoneToday();
    const hot = D.playedToday();
    const flame = `<div class="wsk-flame ${s ? (hot ? 'hot' : '') : 'cold'}" aria-hidden="true">${s}<small>${s === 1 ? 'day' : 'days'}</small></div>`;
    const head = s ? `${s}-day streak${hot ? '' : ': play today to keep it'}` : 'Start a streak today';
    const noun = opts.noun || 'questions';
    let sub;
    if (!opts.ready) sub = `Finish your first level and a ${D.MINUTES}-minute daily challenge opens here.`;
    else if (done) { const mc = D.missCount(); sub = `Daily challenge done for today. Come back tomorrow${mc ? `. ${mc} missed ${mc === 1 ? noun.replace(/s$/, '') : noun} will be waiting` : ''}.`; }
    else sub = `Daily challenge, about ${D.MINUTES} minutes, from levels you have played.${due ? ` <span class="wsk-tag">${due} to review</span>` : ''}`;
    const best = st.best > 1 ? ` Best: ${st.best} days.` : '';
    return `<section class="wsk-day" aria-label="Daily challenge and day streak">${flame}<h3>${head}</h3><p>${sub}${best && s < st.best ? best : ''}</p>
<button class="wsk-b go" type="button" data-wsk="daily" ${opts.ready ? '' : 'disabled'}>${done ? 'Play it again' : (opts.label || 'Play the daily challenge')}</button></section>`;
  };
  D.onStart = null;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-wsk="daily"]'); if (!b || b.disabled) return; e.preventDefault(); e.stopPropagation(); if (D.onStart) D.onStart(); }, true);

  /* ---------- 3. NO GATE (Matt, Dec 14 2026) ----------
     The studio's apps are for adults (all levels of experience, written plainly). No age checks, no parental gates,
     no "ask a parent" lines, no Kids/Families store targeting. WSK.gate stays only so older calls still work: it
     goes straight on. */
  K.gate = function (onPass) { if (onPass) onPass(); return null; };

  /* ---------- Picture controls vs card controls (one look in every game) ----------
     A lesson card can hold a picture that steps with its own Back and Next. Those picture buttons become round
     arrow buttons under the picture, so a 10-year-old can tell them from the big "Previous card / Next card"
     buttons at the bottom of the card. Applies to Back/Next buttons inside any .pctl picture bar. */
  const ARW = { back: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13.5 3.5v13L4 10z"/></svg>', next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.5 3.5v13L16 10z"/></svg>' };
  function picify(root) {
    (root || document).querySelectorAll('.pctl button, .pctlbar button').forEach(b => {
      const txt = b.textContent.trim();
      const k = /^(‹\s*)?back$/i.test(txt) ? 'back' : /^next(\s*›)?$/i.test(txt) ? 'next' : (b.classList.contains('wsk-pic') && !txt ? b.dataset.wskPic : '');
      if (!k) { if (b.classList.contains('wsk-pic') && txt) b.classList.remove('wsk-pic'); return; }
      if (b.dataset.wskPic === k && b.classList.contains('wsk-pic') && b.querySelector('svg')) return;
      b.dataset.wskPic = k; b.classList.add('wsk-pic'); b.innerHTML = ARW[k];
      b.setAttribute('aria-label', k === 'back' ? 'Picture: step back' : 'Picture: next step'); b.title = k === 'back' ? 'Picture back' : 'Picture next';
    });
  }
  K.picify = picify;
  if (cfg.picNav !== false) {
    let q = 0; const mo = new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; picify(); }); });
    const start = () => { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); picify(); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }

  /* Small shared toast, used when a game has none. */
  K.toast = K.toast || function (msg) {
    let el = document.getElementById('wsk-toast');
    if (!el) { el = document.createElement('div'); el.id = 'wsk-toast'; el.setAttribute('role', 'status'); el.style.cssText = `position:fixed;left:16px;right:16px;bottom:96px;z-index:2147483200;margin:0 auto;max-width:420px;background:${t.ink};color:${t.bg};border-radius:12px;padding:12px 14px;font:16px/1.4 ${t.fb};text-align:center;transition:opacity .2s;pointer-events:none`; document.body.appendChild(el); }
    el.textContent = msg; el.style.opacity = '1'; clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = '0'; }, 3800);
  };
  /* Sound on/off as a 44px speaker icon, so the top bar fits beside the game name on a 390px phone. */
  K.soundIcon = function (btn, on) {
    const b = typeof btn === 'string' ? $(btn) : btn; if (!b) return;
    b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
    b.setAttribute('aria-label', on ? 'Sound is on. Tap to turn it off.' : 'Sound is off. Tap to turn it on.'); b.title = on ? 'Sound on' : 'Sound off';
    b.classList.add('snd'); b.classList.toggle('off', !on);
  };

  /* ---------- 5. ORIENT: a fast first-time tour, and a coach for each game (Dec 14 2026) ----------
     Matt's rule: easy to learn at first, hard to master. Every app opens once with a 3 or 4 tap spotlight tour,
     and every hands-on game first shows a moving hand doing the gesture, then gives one practice try that
     doesn't count. Everything can be skipped, and a "?" button replays it.
     WSK.tour(key, [{sel,title,text}], {force})          -> Promise, shown once per key unless force
     WSK.coach(key, {el,title,text,gesture,path,force,practice,live}) -> Promise<boolean practice>, gesture: drag|swipe|tap|hold
        practice:false = no free try (the line under the text then makes no promise); live: own wording for that line
        path: points as fractions of el's box, e.g. [[.5,.8],[.5,.95]] (pull back), [[.5,.9],[.52,.2]] (swipe up)
     WSK.practice.start(el) / .end(el)                    -> the "Practice try: doesn't count" chip
     WSK.helpBtn(onClick, label)                           -> a round 44px "?" button for the game to place */
  const SEEN = 'wsk-seen-' + cfg.app;
  const seenAll = () => { try { return JSON.parse(localStorage.getItem(SEEN)) || {}; } catch (e) { return {}; } };
  K.seen = key => !!window.WSK_NOTOUR || !!seenAll()[key]; /* WSK_NOTOUR: the studio's automated tests skip tours */
  K.markSeen = key => { const s = seenAll(); s[key] = 1; try { localStorage.setItem(SEEN, JSON.stringify(s)); } catch (e) {} };
  K.resetTours = () => { try { localStorage.removeItem(SEEN); } catch (e) {} };
  const RM = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Matt (Dec 14 2026): the tour must not look like part of the game. One neutral look in every app: white
     lettering on a dark glass card, system font, a white spotlight ring. Everything outside the spotlight is dimmed
     and blocked; the spotlight itself stays live, so the game inside it can be played during the tour. */
  const SYS = `-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif`;
  const ocss = `
.wsk-tour{position:fixed;inset:0;z-index:2147483150;font:16px/1.45 ${SYS};color:#fff;pointer-events:none}
.wsk-tour .wsk-hole{position:fixed;border-radius:14px;box-shadow:0 0 0 2px #fff,0 0 0 7px rgba(255,255,255,.16),0 0 0 9999px rgba(0,0,0,.74);transition:all .25s ease;pointer-events:none}
.wsk-tour .wsk-hole.none{box-shadow:0 0 0 9999px rgba(0,0,0,.74);width:0;height:0;left:50%;top:50%}
.wsk-tour .wsk-shd{position:fixed;pointer-events:auto;background:transparent}
.wsk-tip{position:fixed;left:12px;right:12px;margin:0 auto;max-width:380px;pointer-events:auto;background:rgba(18,18,22,.95);border:1px solid rgba(255,255,255,.24);border-radius:14px;padding:14px 16px 10px;box-shadow:0 12px 32px rgba(0,0,0,.5);color:#fff;font-family:${SYS};-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.wsk-tip h2{margin:0 0 4px;font:700 18px/1.25 ${SYS};color:#fff;text-transform:none;letter-spacing:0}
.wsk-tip p{margin:0;color:rgba(255,255,255,.88);font:400 16px/1.45 ${SYS}}
.wsk-tip .wsk-live{display:block;margin-top:6px;color:#fff;font:600 14px/1.35 ${SYS};opacity:.9}
.wsk-tip .wsk-live[hidden]{display:none}
.wsk-tip .wsk-live::before{content:"";display:inline-block;width:8px;height:8px;margin-right:7px;border-radius:50%;background:#fff;vertical-align:1px}
.wsk-tip .wsk-row{display:flex;gap:6px;margin-top:10px;align-items:center}
.wsk-tip .wsk-dots{flex:1;display:flex;gap:6px}
.wsk-tip .wsk-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3)}
.wsk-tip .wsk-dots i.on{background:#fff}
.wsk-tip .wsk-b,.wsk-tip .wsk-b.go{flex:none;min-width:92px;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:#fff;color:#111;font:700 16px/1 ${SYS};text-transform:none;letter-spacing:0;box-shadow:none;cursor:pointer}
.wsk-tip button:focus{outline:none}.wsk-tip button:focus-visible{outline:2px solid #fff;outline-offset:3px}
.wsk-tip .wsk-skip{background:none;border:0;color:rgba(255,255,255,.75);font:600 15px/1 ${SYS};min-height:44px;padding:0 10px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.wsk-hand{position:fixed;width:54px;height:54px;margin:-6px 0 0 -18px;pointer-events:none;z-index:2;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));transition:transform .12s}
.wsk-hand.down{transform:scale(.86)}
.wsk-trail{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
.wsk-prac{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:5;padding:5px 12px;border-radius:999px;background:rgba(18,18,22,.9);border:1px solid rgba(255,255,255,.5);color:#fff;font:600 14px/1.3 ${SYS};white-space:nowrap;pointer-events:none;box-shadow:0 3px 10px rgba(0,0,0,.35)}
.wsk-help{width:44px;height:44px;min-width:44px;border-radius:50%;border:2px solid ${t.line};background:${t.panel};color:${t.ink};font:800 20px/1 ${t.fd};cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}`;
  const addOcss = () => { if (document.getElementById('wsk-ocss')) return; const s = document.createElement('style'); s.id = 'wsk-ocss'; s.textContent = ocss; document.head.appendChild(s); };
  const HAND = `<svg class="wsk-hand" viewBox="0 0 48 48" aria-hidden="true"><path d="M17 4.5c2 0 3.5 1.6 3.5 3.6V21l1.1-.4V17c0-2 1.6-3.4 3.4-3.4s3.4 1.5 3.4 3.4v3.2l1-.2c.3-1.6 1.6-2.7 3.2-2.7 1.9 0 3.4 1.5 3.4 3.4v2.2c.3-.1.7-.2 1.1-.2 1.9 0 3.4 1.5 3.4 3.4V33c0 6.3-5.1 11.5-11.5 11.5h-3c-3.8 0-7.3-1.9-9.4-5L7.5 29.6c-1-1.6-.6-3.7 1-4.7 1.5-1 3.5-.7 4.6.7l.4.6V8.1c0-2 1.6-3.6 3.5-3.6z" fill="#fff" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
  /* on screen: still in the page and not hidden (display:none on it or a parent) */
  const vis = el => !!el && el.isConnected && el.getClientRects().length > 0;
  const boxOf = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; };
  const placeTip = (tip, r) => {
    const H = innerHeight, th = tip.offsetHeight;
    if (!r) { tip.style.top = Math.max(12, (H - th) / 2) + 'px'; return; }
    const below = r.bottom + 12, above = r.top - th - 12;
    tip.style.top = (below + th < H - 8 ? below : above > 8 ? above : 8) + 'px';
  };
  const hole = (h, r, pad = 6) => {
    const ov = h.parentNode; let sh = ov.querySelectorAll('.wsk-shd');
    if (!sh.length) { for (let k = 0; k < 4; k++) { const d = document.createElement('div'); d.className = 'wsk-shd'; ov.insertBefore(d, h.nextSibling); } sh = ov.querySelectorAll('.wsk-shd'); }
    const W = innerWidth, H = innerHeight;
    if (!r) { h.className = 'wsk-hole none'; Object.assign(sh[0].style, { left: 0, top: 0, width: W + 'px', height: H + 'px' }); for (let k = 1; k < 4; k++) sh[k].style.width = '0'; h.__r = null; return; }
    h.className = 'wsk-hole';
    const L = r.left - pad, T = r.top - pad, R = r.right + pad, B = r.bottom + pad;
    Object.assign(h.style, { left: L + 'px', top: T + 'px', width: R - L + 'px', height: B - T + 'px' });
    const put = (d, x, y, w, hh) => Object.assign(d.style, { left: x + 'px', top: y + 'px', width: Math.max(0, w) + 'px', height: Math.max(0, hh) + 'px' });
    put(sh[0], 0, 0, W, T); put(sh[1], 0, B, W, H - B); put(sh[2], 0, T, L, B - T); put(sh[3], R, T, W - R, B - T);
    h.__r = { L, T, R, B };
  };
  const inHole = (h, e) => { const q = h.__r; return !!q && e.clientX >= q.L && e.clientX <= q.R && e.clientY >= q.T && e.clientY <= q.B; };

  K.tour = function (key, steps, o = {}) {
    return new Promise(res => {
      if (!steps || !steps.length || (!o.force && K.seen(key)) || document.querySelector('.wsk-tour')) return res(false);
      const elOf = s => s.sel ? (typeof s.sel === 'string' ? document.querySelector(s.sel) : s.sel) : null;
      /* a tour started late (the player already left that screen) waits for next time instead of showing over another screen */
      if (steps.every(s => s.sel) && !steps.some(s => vis(elOf(s)))) return res(false);
      addCss(); addOcss();
      const ov = document.createElement('div'); ov.className = 'wsk-tour'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'false'); ov.setAttribute('aria-label', o.label || 'Quick tour');
      ov.innerHTML = `<div class="wsk-hole none"></div><div class="wsk-tip" role="document"><h2></h2><p></p><span class="wsk-live" hidden>Go ahead, try it now. Tap Next when you are ready.</span><div class="wsk-row"><div class="wsk-dots">${steps.map(() => '<i></i>').join('')}</div><button class="wsk-skip" type="button">Skip</button><button class="wsk-b go" type="button">Next</button></div></div>`;
      document.body.appendChild(ov);
      const h = ov.firstChild, tip = ov.querySelector('.wsk-tip'), nx = ov.querySelector('.wsk-b'); let i = -1;
      /* a step whose target is gone or hidden (the player tapped through to another screen) moves on by itself (Dec 17 2026) */
      const watch = setInterval(() => { if (!ov.isConnected) return clearInterval(watch); if (cur && !vis(cur)) next(); }, 300);
      const done = () => { if (!ov.isConnected) return; clearInterval(watch); K.markSeen(key); ov.remove(); removeEventListener('resize', show); removeEventListener('scroll', relay, true); removeEventListener('click', onTap, true); res(true); };
      /* Dec 17 2026: tapping the spotlighted button on an "explain" step means the player chose to go there,
         so the tour ends instead of staying on top of the next screen or the More apps page. "Try it" steps stay open. */
      const onTap = e => { if (!ov.isConnected || tip.contains(e.target)) return; /* a tap on the tour card itself is never a tap on the target under it (Dec 26 2026) */ const s = steps[i]; if (!s || s.play || !cur || !inHole(h, e)) return; setTimeout(done, 0); };
      addEventListener('click', onTap, true);
      function show() {
        const s = steps[i], el = elOf(s);
        if (el && el.scrollIntoView) { const r0 = boxOf(el); if (r0 && (r0.top < 60 || r0.bottom > innerHeight - 140)) el.scrollIntoView({ block: 'center' }); }
        const r = boxOf(el);
        tip.querySelector('h2').textContent = s.title || ''; tip.querySelector('p').textContent = s.text || ''; tip.querySelector('.wsk-live').hidden = !s.play;
        ov.querySelectorAll('.wsk-dots i').forEach((d, j) => d.classList.toggle('on', j === i));
        nx.textContent = i === steps.length - 1 ? (o.last || "Let's play") : 'Next';
        hole(h, r); placeTip(tip, r); nx.focus();
        /* the page may still be scrolling: settle the spotlight on the next frames */
        cur = el; requestAnimationFrame(relay); setTimeout(relay, 250);
      }
      let cur = null; /* a flick keeps the page gliding after the tour opens: bring the spotlight back instead of leaving a dark screen with no buttons */
      const relay = () => { if (!ov.isConnected) return; let rr = boxOf(cur); if (rr && cur.scrollIntoView && (rr.bottom < 60 || rr.top > innerHeight - 60)) { cur.scrollIntoView({ block: 'center' }); rr = boxOf(cur); } hole(h, rr); placeTip(tip, rr); };
      addEventListener('scroll', relay, true);
      const next = () => { i++; while (i < steps.length && steps[i].sel && !vis(elOf(steps[i]))) i++; if (i >= steps.length) return done(); show(); };
      nx.onclick = next; ov.querySelector('.wsk-skip').onclick = done;
      ov.addEventListener('keydown', e => { if (e.key === 'Escape') done(); });
      addEventListener('resize', show);
      next();
    });
  };

  /* coach: show the gesture with a moving hand over the play area, then hand over for one practice try */
  K.coach = function (key, o = {}) {
    return new Promise(res => {
      const el = typeof o.el === 'string' ? document.querySelector(o.el) : o.el;
      /* Dec 17 2026: never attach to a play area that is gone or hidden (the player already left that screen) */
      if ((!o.force && K.seen(key)) || !vis(el) || document.querySelector('.wsk-tour')) return res(false);
      addCss(); addOcss();
      /* bring the whole play area on screen, sitting just above a bottom tab bar */
      const r0 = boxOf(el); if (r0) { const want = Math.max(70, innerHeight - 86 - r0.height); scrollBy(0, r0.top - want); }
      const ov = document.createElement('div'); ov.className = 'wsk-tour'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'false'); ov.setAttribute('aria-label', 'How to play');
      ov.innerHTML = `<div class="wsk-hole"></div><svg class="wsk-trail"><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 9"/></svg>${HAND}
<div class="wsk-tip"><h2></h2><p></p><span class="wsk-live">Try it right in the bright area. Your first try doesn't count.</span><div class="wsk-row"><div class="wsk-dots"></div><button class="wsk-skip" type="button">Skip</button><button class="wsk-b go" type="button">Got it</button></div></div>`;
      document.body.appendChild(ov);
      const h = ov.querySelector('.wsk-hole'), tip = ov.querySelector('.wsk-tip'), hand = ov.querySelector('.wsk-hand'), trail = ov.querySelector('.wsk-trail path');
      tip.querySelector('h2').textContent = o.title || 'How to play'; tip.querySelector('p').textContent = o.text || '';
      /* Dec 17 2026: no "first try doesn't count" promise when the game gives no practice try */
      if (o.live || o.practice === false) tip.querySelector('.wsk-live').textContent = o.live || 'Try it right in the bright area.';
      let r = boxOf(el), live = true;
      const lay = () => { r = boxOf(el); hole(h, r, 4); placeTip(tip, r); };
      lay(); addEventListener('resize', lay);
      const path = (o.path && o.path.length ? o.path : [[.5, .5]]);
      const at = p => [r.left + p[0] * r.width, r.top + p[1] * r.height];
      trail.setAttribute('d', path.length > 1 ? 'M' + path.map(p => at(p).join(' ')).join(' L') : '');
      const put = q => { hand.style.left = q[0] + 'px'; hand.style.top = q[1] + 'px'; };
      const g = o.gesture || 'drag', ms = o.ms || (g === 'swipe' ? 650 : g === 'tap' ? 500 : 1300);
      const wait = n => new Promise(z => setTimeout(z, n));
      (async function loop() {
        if (RM()) { put(at(path[path.length - 1])); return; }
        while (live) {
          put(at(path[0])); hand.classList.remove('down'); await wait(450); if (!live) return;
          if (g === 'tap') { for (const p of path) { put(at(p)); await wait(250); hand.classList.add('down'); await wait(180); hand.classList.remove('down'); await wait(ms); if (!live) return; } await wait(500); continue; }
          hand.classList.add('down'); await wait(g === 'hold' ? 900 : 250);
          const s = performance.now(), seg = path.length - 1;
          await new Promise(z => { const f = n => { if (!live) return z(); const k = Math.min(1, (n - s) / ms), e = g === 'swipe' ? k * k : k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), u = e * seg, j = Math.min(seg - 1, Math.floor(u)), w = u - j;
            if (seg > 0) { const a = at(path[j]), b = at(path[j + 1]); put([a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]); } k < 1 ? requestAnimationFrame(f) : z(); }; requestAnimationFrame(f); });
          if (!live) return; await wait(g === 'hold' ? 500 : 120); hand.classList.remove('down'); await wait(900);
        }
      })();
      const close = practice => { if (!live) return; live = false; clearInterval(gone); K.markSeen(key); removeEventListener('resize', lay); ov.remove(); res(practice); };
      /* the player left the screen (or it was rebuilt): close quietly; it shows again next time, since it was never seen */
      const gone = setInterval(() => { if (!ov.isConnected) { live = false; return clearInterval(gone); } if (!vis(el)) { live = false; clearInterval(gone); removeEventListener('resize', lay); ov.remove(); res(false); } }, 300);
      ov.querySelector('.wsk-b').onclick = () => close(o.practice !== false);
      ov.querySelector('.wsk-skip').onclick = () => close(false);
      ov.addEventListener('keydown', e => { if (e.key === 'Escape') close(false); });
      /* the play area stays live: the first touch inside it closes the coach and becomes the practice try */
      const onTouch = e => { if (!ov.isConnected) return removeEventListener('pointerdown', onTouch, true); if (inHole(h, e)) { removeEventListener('pointerdown', onTouch, true); close(o.practice !== false); } };
      addEventListener('pointerdown', onTouch, true);
      setTimeout(() => { const b = ov.querySelector('.wsk-b'); b && b.focus(); }, 30);
    });
  };
  K.practice = {
    start(el, text, at) { el = typeof el === 'string' ? document.querySelector(el) : el; if (!el) return; addOcss(); K.practice.end(el); if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; const c = document.createElement('div'); c.className = 'wsk-prac'; c.textContent = text || "Practice try: this one doesn't count"; if (at) Object.assign(c.style, at); el.appendChild(c); },
    end(el) { el = typeof el === 'string' ? document.querySelector(el) : el; const c = el && el.querySelector(':scope > .wsk-prac'); if (c) c.remove(); }
  };
  K.helpBtn = function (onClick, label) { addOcss(); const b = document.createElement('button'); b.type = 'button'; b.className = 'wsk-help'; b.textContent = '?'; b.setAttribute('aria-label', label || 'How to play'); b.title = label || 'How to play'; b.onclick = e => { e.stopPropagation(); onClick && onClick(); }; return b; };

  /* WSK.skill: adaptive difficulty for each hands-on game. Starts at 0 (rookie: big help), goes up one step after
     3 good tries in a row, down one after 3 misses in a row. Games read level(key) 0..3 and scale their help. */
  const SK = 'wsk-skill-' + cfg.app;
  const skAll = () => { try { return JSON.parse(localStorage.getItem(SK)) || {}; } catch (e) { return {}; } };
  K.skill = {
    level(key) { return (skAll()[key] || {}).l || 0; },
    add(key, ok) { const a = skAll(), s = a[key] = a[key] || { l: 0, r: 0 }; if (ok) { s.r = s.r > 0 ? s.r + 1 : 1; if (s.r >= 3 && s.l < 3) { s.l++; s.r = 0; } } else { s.r = s.r < 0 ? s.r - 1 : -1; if (s.r <= -3 && s.l > 0) { s.l--; s.r = 0; } } try { localStorage.setItem(SK, JSON.stringify(a)); } catch (e) {} return s.l; },
    set(key, l) { const a = skAll(); a[key] = { l, r: 0 }; try { localStorage.setItem(SK, JSON.stringify(a)); } catch (e) {} },
    names: ['Rookie', 'Starter', 'Pro', 'All-Star']
  };

  K.esc = esc;
  /* ---------- 6. STATS: on-device counts only (Matt, Dec 14 2026) ----------
     Where do players stop? Counts level starts, level finishes, quiz fails, unlock-screen views and unlock taps.
     Numbers only, kept on this device. No names, no ids, nothing sent anywhere, no outside tool.
     Games call WSK.stats.start(id) / .finish(id) / .fail(id) / .unlockView() / .unlockTap().
     The hidden Studio stats screen: WSK.stats.open(), from the test tools box, or tap any [data-wsk-stats]
     element 7 times quickly. */
  const STK = 'wsk-stats-' + cfg.app;
  const sget = () => { try { return JSON.parse(localStorage.getItem(STK)) || {}; } catch (e) { return {}; } };
  const sput = o => { try { localStorage.setItem(STK, JSON.stringify(o)); } catch (e) {} };
  const bump = (kind, id) => { const o = sget(); o[kind] = o[kind] || {}; const k = id == null ? '-' : String(id).slice(0, 40); o[kind][k] = (o[kind][k] || 0) + 1; sput(o); };
  const ST2 = K.stats = {
    start: id => bump('start', id), finish: id => bump('finish', id), fail: id => bump('fail', id),
    unlockView: () => bump('unlockView'), unlockTap: () => bump('unlockTap'),
    all: sget, reset: () => sput({}),
    open() {
      const o = sget(), ids = new Set([...Object.keys(o.start || {}), ...Object.keys(o.finish || {}), ...Object.keys(o.fail || {})]);
      const n = (k, id) => (o[k] && o[k][id]) || 0, tot = k => Object.values(o[k] || {}).reduce((a, b) => a + b, 0);
      const rows = [...ids].map(id => [id, n('start', id), n('finish', id), n('fail', id)]).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
      const ov = document.createElement('div'); ov.className = 'wsk-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Studio stats');
      ov.innerHTML = `<div class="wsk-box" style="max-width:460px;max-height:86vh;overflow:auto"><h2>Studio stats</h2>
<p>Counts from this device only. Nothing leaves the phone. Sorted by where players stop most (starts minus finishes).</p>
<p><b>Unlock screen:</b> ${tot('unlockView')} views, ${tot('unlockTap')} taps on Unlock.</p>
<table style="width:100%;border-collapse:collapse;font-size:14px;color:${t.ink}"><thead><tr style="text-align:left"><th>Level</th><th>Starts</th><th>Finishes</th><th>Quiz fails</th></tr></thead>
<tbody>${rows.length ? rows.map(r => `<tr style="border-top:1px solid ${t.line}"><td>${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') : `<tr><td colspan="4">No plays yet.</td></tr>`}</tbody></table>
<div class="wsk-row" style="margin-top:14px"><button class="wsk-b" type="button" data-x="reset">Reset counts</button><button class="wsk-b go" type="button" data-x="close">Close</button></div></div>`;
      ov.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (e.target === ov || (b && b.dataset.x === 'close')) ov.remove(); else if (b && b.dataset.x === 'reset') { ST2.reset(); ov.remove(); ST2.open(); } });
      document.body.appendChild(ov); const c = ov.querySelector('[data-x=close]'); if (c) c.focus();
    }
  };
  let taps = [];
  document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('[data-wsk-stats]'))) return; const now = Date.now(); taps = taps.filter(x => now - x < 2500); taps.push(now); if (taps.length >= 7) { taps = []; ST2.open(); } }, true);

  /* ---------- 7. RATINGS PROMPT (Dec 19 2026, launch plan) ----------
     Store builds only (needs window.WSPay.review from store.js; the web version never asks).
     Uses only the stores' own prompts (Apple requestReview / Google In-App Review), which decide themselves
     whether to show anything. Asked only right after a win (Dec 23 2026 rule: once ever, from the 3rd open;
     replaced Dec 27 2026, see ready() below).
     No pre-question, no "5 stars" wording (both stores forbid steering ratings). Counts stay on this device. */
  const RK = 'wsk-rate-' + cfg.app;
  const rget = () => { try { return JSON.parse(localStorage.getItem(RK)) || {}; } catch (e) { return {}; } };
  const rput = o => { try { localStorage.setItem(RK, JSON.stringify(o)); } catch (e) {} };
  { const o = rget(); o.n = (o.n || 0) + 1; rput(o); } /* one app open */
  K.rate = {
    /* Matt, Dec 27 2026 (card "Sooner, up to Apple's limit"): from the 2nd app open, up to 3 asks in all,
       at least 30 days and 3 more opens apart. Apple and Google still decide whether anything shows. */
    ready() { const o = rget(), P = window.WSPay; if (!(P && P.review) || (o.n || 0) < 2 || (o.asks || 0) >= 3) return false;
      if (!o.asks) return true; return Date.now() - (o.last || 0) >= 30 * 864e5 && (o.n || 0) >= (o.nAt || 0) + 3; },
    /* call right after a good moment; waits `ms`, then asks only if still(): true (player is still on that screen) */
    good(ms, still) {
      if (!K.rate.ready()) return false;
      setTimeout(() => { if (still && !still()) return; if (!K.rate.ready()) return; const o = rget(); o.last = Date.now(); o.nAt = o.n || 0; o.asks = (o.asks || 0) + 1; rput(o); try { window.WSPay.review(); } catch (e) {} }, ms || 0);
      return true;
    },
    all: rget
  };

  K.version = 2;
})();
