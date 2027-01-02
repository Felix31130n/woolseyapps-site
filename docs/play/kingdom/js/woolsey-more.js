/* Also by Woolsey Studios: shared cross-promotion button and page (v3, Dec 14 2026; names updated Dec 15 2026 to the new store titles).
   v4: opens straight away, no parental gate (the apps are for adults, Matt Dec 14 2026);
       button raised to 44px (tap-target rule); the store links stay hidden until review is off.
   v5 (Dec 23 2026): real App Store links, strictly per store (an iPhone build never shows a Google Play link, or
       the other way round). On an iPhone, opening the page also asks Apple's public app list which of our apps are
       live, so an app approved later appears without an update; with no connection the built-in links are used.
       Android: fill play once an app is public on Google Play (closed tests do not count).
   One copy of this block goes in every Woolsey Studios app except TWC Cost per SF.
   Each app sets window.WS_MORE = {self, theme, mounts, review} before this script.
   A small "More apps" button sits in the app's top bar, beside Read to me, on every screen.
   Review mode (REVIEW, or WS_MORE.review): the button always shows and lists every app by its web link.
   Store builds (review off): only apps with a store link (play / ios) are listed, and the button stays
   hidden until at least MIN_LIVE other apps are live (Matt, Dec 14 2026: 3).
   Dec 24 2026: Learn AI, Beat Lab and Pocket Planet rows taken out (apps Matt pulled or dropped).
   To add an app: add one row to APPS with its App Store id (asc). When it is live: ios: IOS(its asc), play: PLAY('<package>'). */
(function () {
  const REVIEW = true;   // flip to false in store builds (or set WS_MORE.review = false)
  const MIN_LIVE = 3;    // other apps that must be live in the stores before the button appears
  const DEV = '6847827640';   // Woolsey Studios on the App Store
  const IOS = id => 'https://apps.apple.com/app/id' + id;
  const PLAY = pkg => 'https://play.google.com/store/apps/details?id=com.woolseystudios.' + pkg;   // for the rows below, once public
  const APPS = [
    { id: 'basketball', sport: true, n: 'Learn Basketball Rules & Plays', d: 'Rules, plays, defense and the legends. Shoot, pass and play D as you learn.', c: '#ff7a1a', c2: '#1d1440',
      web: 'https://claude.ai/artifact/WzC4dfK64STKirRsaF1T7q', asc: 6847992574, play: '', ios: IOS(6847992574),
      i: '<circle cx="24" cy="24" r="15" fill="#ff7a1a" stroke="#1d1440" stroke-width="2.5"/><path d="M9 24h30M24 9v30M14 13c5 6 5 16 0 22M34 13c-5 6-5 16 0 22" fill="none" stroke="#1d1440" stroke-width="2.2"/>' },
    { id: 'bowling', sport: true, n: 'Learn to Bowl: Tips & Scoring', d: 'Aim, spin, spares and scoring on a neon lane, plus the pros and the history.', c: '#ff3d8b', c2: '#0a0920',
      web: 'https://claude.ai/artifact/9AHrCSFEVHswFPgz1H2MYt', asc: 6848346865, play: '', ios: '',
      i: '<path d="M18 8c-3 0-4 3-3 6 1 2 1 3-1 6-3 5-2 13 1 19h6c3-6 4-14 1-19-2-3-2-4-1-6 1-3 0-6-3-6z" fill="#fff"/><path d="M15 15h6" stroke="#ff3d8b" stroke-width="2.5"/><circle cx="32" cy="33" r="9" fill="#3de0ff"/><circle cx="30" cy="30" r="1.4" fill="#0a0920"/><circle cx="34" cy="30" r="1.4" fill="#0a0920"/><circle cx="32" cy="34" r="1.4" fill="#0a0920"/>' },
    { id: 'football', sport: true, n: 'Learn Football Rules & Plays', d: 'Downs, positions, plays, penalties and the legends. Throw, kick and juke as you learn.', c: '#ff8a1f', c2: '#0b2a1d',
      web: 'https://claude.ai/artifact/VeRLhEGD5TrCPGDYVWZ8DL', asc: 6848522758, play: '', ios: '',
      i: '<ellipse cx="24" cy="24" rx="16" ry="10" transform="rotate(-35 24 24)" fill="#9a5225" stroke="#0b2a1d" stroke-width="2.5"/><path d="M17 31L31 17M20 23.5l3.5 3.5M23 20.5l3.5 3.5M26 17.5l3.5 3.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
    { id: 'baseball', sport: true, n: 'Learn Baseball Rules & Plays', d: 'Balls and strikes, outs, pitching, base running and the legends. Swing in a real ballpark as you learn.', c: '#e8343f', c2: '#07142a',
      web: 'https://claude.ai/artifact/8YwHXGxjmqNX9RiFYDEdFa', asc: 6848343873, play: '', ios: '',
      i: '<circle cx="24" cy="24" r="15" fill="#fffaf0" stroke="#07142a" stroke-width="2.5"/><path d="M15 13c5 6 5 16 0 22M33 13c-5 6-5 16 0 22" fill="none" stroke="#e8343f" stroke-width="2" stroke-dasharray="2.5 2"/>' },
    { id: 'morse', n: 'Learn Morse Code: Tap & Hear', d: 'Learn Morse code for good. Take a short test and learn the way that fits you.', c: '#ffd338', c2: '#0b1b4d',
      web: 'https://claude.ai/artifact/FTXW9raq5Lzc4AtZy4MU1v', asc: 6848541245, play: '', ios: '',
      i: '<circle cx="11" cy="24" r="4" fill="#ffd338"/><rect x="18" y="20.5" width="13" height="7" rx="3.5" fill="#ffd338"/><circle cx="38" cy="24" r="4" fill="#ffd338"/><path d="M8 36h32" stroke="#7df0ff" stroke-width="2"/>' },
    { id: 'market', n: 'Learn to Invest: Stock Game', d: 'Stocks, charts, bonds and crypto, taught with games and a play-money market.', c: '#ffc53d', c2: '#0a1226',
      web: 'https://claude.ai/artifact/Q4z1TBpxJ377LDNs5h4Khs', asc: 6848908037, play: '', ios: '',
      i: '<path d="M12 12v24M24 8v30M36 14v20" stroke="#a9b6de" stroke-width="2"/><rect x="9" y="18" width="6" height="12" fill="#ff6b7a"/><rect x="21" y="14" width="6" height="16" fill="#3ddc97"/><rect x="33" y="17" width="6" height="11" fill="#3ddc97"/>' },
    { id: 'songcraft', n: 'Learn Songwriting & Chords', d: 'Music theory for writing songs: keys, chords and progressions on piano and guitar.', c: '#ff4fa3', c2: '#0d0b1a',
      web: 'https://claude.ai/artifact/Bb2C41QfYcNFiShM4wZWNf', asc: 6848919087, play: '', ios: IOS(6848919087),
      i: '<rect x="8" y="14" width="32" height="22" rx="2" fill="#fffdf7"/><path d="M16 14v22M24 14v22M32 14v22" stroke="#0d0b1a" stroke-width="1.5"/><rect x="13.5" y="14" width="5" height="13" fill="#0d0b1a"/><rect x="21.5" y="14" width="5" height="13" fill="#ff4fa3"/><rect x="29.5" y="14" width="5" height="13" fill="#0d0b1a"/>' },
    { id: 'pencil', n: 'Learn to Draw: Stylus Lessons', d: 'A drawing course you play with a stylus. Draw along, and get scored on every line.', c: '#2452e0', c2: '#fffefa',
      web: 'https://claude.ai/artifact/MZEsLUezGxtnnwBt8uSfdJ', play: '', ios: '',
      i: '<path d="M10 38c6-2 10-8 16-8s6 6 12 2" fill="none" stroke="#d93a22" stroke-width="2.5" stroke-linecap="round"/><path d="M30 8l8 8-16 16-9 2 2-9z" fill="#2452e0"/><path d="M15 25l8 8" stroke="#fffefa" stroke-width="1.5"/>' },
    { id: 'math', n: 'Learn Math: Fractions to Calc', d: 'School math from fractions to calculus, learned by touch: slide, aim and plot your answers, with real-life exercises for every world.', c: '#2f5bff', c2: '#141824',
      web: 'https://claude.ai/artifact/CBRvCBt1DhS5KTpvjPyBzF', asc: 6852364523, play: '', ios: '',
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#2f5bff"/><path d="M10 34c6-16 12-22 28-24" fill="none" stroke="#ffc928" stroke-width="4" stroke-linecap="round"/><circle cx="37" cy="10" r="4.5" fill="#ff4f3d"/><path d="M11 14h8M15 10v8M28 34h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' },
    { id: 'pickleball', sport: true, n: 'Learn Pickleball: Rules & Scoring', d: 'The court, the serve, the kitchen and the score, learned by calling real plays on the court.', c: '#e4ff3c', c2: '#07152a',
      web: 'https://claude.ai/artifact/VNdh1R2v35GTpt8r3uGMzQ', asc: 6850498178, play: '', ios: IOS(6850498178),
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#07152a"/><ellipse cx="19" cy="20" rx="10" ry="12" transform="rotate(-30 19 20)" fill="#ff7a4d"/><path d="M24 29l8 10" stroke="#f3f7ff" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="14" r="6" fill="#e4ff3c"/><circle cx="32.5" cy="12.5" r="1" fill="#07152a"/><circle cx="35.5" cy="15.5" r="1" fill="#07152a"/>' },
    { id: 'corneroffice', strat: true, n: 'Run the Company: Business Game', d: 'Run a giant company for 10 years. One big decision at a time. Try not to get fired.', c: '#ffe14a', c2: '#150d38',
      web: 'https://claude.ai/artifact/VU1AZhRGfLb5JPNP6EDF29', asc: 6852334680, play: '', ios: '',
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#150d38"/><path d="M10 35l9-10 7 5 12-17" fill="none" stroke="#35f29a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 12h10v10" fill="none" stroke="#35f29a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' },
    { id: 'runthekingdom', strat: true, n: 'Run the Kingdom: Medieval Sim', d: 'Wear the crown for three years. Make promises, build a council and stop a queen who wants her castle back.', c: '#ffc52e', c2: '#5c0720',
      web: 'https://claude.ai/artifact/HJWxM6D2cTtSsTouwhVETE', play: '', ios: '',
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#a3142e"/><path d="M10 34l-3-20 9 8 8-13 8 13 9-8-3 20z" fill="#ffc52e" stroke="#3a0716" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="27" r="3" fill="#2546c8"/>' },
    { id: 'worldstage', strat: true, n: 'World Stage: Country Simulator', d: 'Lead any real country, one decision at a time. Trade, build alliances, fight wars on the map and race your rival.', c: '#ffc857', c2: '#0b1220',
      web: 'https://claude.ai/artifact/KEagi6BseddrQGnTt9c37b', asc: 6851037266, play: '', ios: IOS(6851037266),
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#0b1220"/><circle cx="24" cy="24" r="14" fill="#16345f" stroke="#35e0ff" stroke-width="2"/><path d="M12 22c4-6 8-2 10-6s6-2 8 1 4 3 6 2M14 31c5-2 7 2 11 0s6-4 9-2" fill="none" stroke="#2bd67b" stroke-width="3" stroke-linecap="round"/><path d="M24 15l2.2 4.6 5 .6-3.7 3.4 1 5-4.5-2.5-4.5 2.5 1-5-3.7-3.4 5-.6z" fill="#ffc857"/>' },
    { id: 'soccer', sport: true, n: 'Learn Soccer Rules & Positions', d: 'Offside, restarts, positions, fouls and youth rules. Make the calls on a live field as you learn.', c: '#d4ff3a', c2: '#07111f',
      web: 'https://claude.ai/artifact/NjkQoJEnzEdx6ZUB6KKQi3', asc: 6850484179, play: '', ios: IOS(6850484179),
      i: '<circle cx="24" cy="24" r="15" fill="#fff" stroke="#07111f" stroke-width="2.5"/><path d="M24 16l6 4.4-2.3 7.1h-7.4L18 20.4z" fill="#07111f"/><path d="M24 9v7M30 20.4l7-2M27.7 27.5l4.3 6M20.3 27.5l-4.3 6M18 20.4l-7-2" stroke="#07111f" stroke-width="1.8"/><path d="M6 40h36" stroke="#d4ff3a" stroke-width="2.5"/>' },
    { id: 'golf', sport: true, n: 'Learn Golf Rules & Scoring', d: 'Keep score, take the right drop and mind your manners. Swing, putt and rule on it as you play nine holes.', c: '#d63a2f', c2: '#f7f0df',
      web: 'https://claude.ai/artifact/BXDGmsFoYuWCmWJEnjBZes', asc: 6852216330, play: '', ios: IOS(6852216330),
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#f7f0df"/><path d="M4 30q20-7 40 0v3a11 11 0 0 1-11 11H15A11 11 0 0 1 4 33z" fill="#5fa052"/><ellipse cx="20" cy="33" rx="7" ry="4" fill="#1e2b23"/><path d="M20 33V11" stroke="#1e2b23" stroke-width="2.4" stroke-linecap="round"/><path d="M20 11l15 5.500-15 5.500z" fill="#d63a2f" stroke="#1e2b23" stroke-width="1.2" stroke-linejoin="round"/><circle cx="33" cy="35" r="3.400" fill="#fff" stroke="#1e2b23" stroke-width="1.200"/>' },
    { id: 'tennis', sport: true, n: 'Learn Tennis Rules & Scoring', d: 'Serves, ball marks, deuce, sets, tiebreaks and doubles. Play the point, then run the scoreboard.', c: '#c9572c', c2: '#3a1730',
      web: 'https://claude.ai/artifact/4fnFs6mCM4fyom3Jf2RMz7', asc: 6852042415, play: '', ios: IOS(6852042415),
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#c9572c"/><path d="M4 41L44 29v6L10 44z" fill="#fff8ec"/><circle cx="26" cy="19" r="10.5" fill="#d5e65a"/><path d="M18 12.5q7 5 4.500 16.300M30 9.500q-2 9 6 13" fill="none" stroke="#fffdf0" stroke-width="1.8" stroke-linecap="round"/>' },
    { id: 'hockey', sport: true, n: 'Learn Hockey Rules & Positions', d: 'Offside, icing, penalties and power plays. Freeze the play at the blue line, then make the call.', c: '#1557c0', c2: '#eef6fb',
      web: 'https://claude.ai/artifact/WnnghpA1HG34WrCWyKSBs5', asc: 6852010991, play: '', ios: IOS(6852010991),
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#eef6fb"/><path d="M4 33l40-9v7L4 40z" fill="#1557c0"/><path d="M12 19v7c0 3.6 5.6 6.5 12.5 6.5S37 29.6 37 26v-7z" fill="#0b1218"/><ellipse cx="24.5" cy="19" rx="12.5" ry="6" fill="#2b3641" stroke="#6b7987" stroke-width="1.2"/>' },
    { id: 'ink', n: '10-Minute Sketch: Pen & Ink', d: 'Pen-and-ink sketching in ten-minute sessions, from trees and faces to cities.', c: '#e2412a', c2: '#1c2c66', listed: false,
      web: 'https://claude.ai/artifact/9gcrkdkXxnV6ru2VoUvENC', play: '', ios: '',
      i: '<path d="M24 6l8 14-8 20-8-20z" fill="#f6f5f0"/><path d="M24 20v12" stroke="#1c2c66" stroke-width="2"/><circle cx="24" cy="20" r="2.2" fill="#1c2c66"/><path d="M8 42c5-3 9 1 14-2s9 1 18-2" fill="none" stroke="#e2412a" stroke-width="2"/>' }
  ];
  const C = Object.assign({ self: '', theme: {}, mounts: [], review: REVIEW }, window.WS_MORE || {});
  const t = Object.assign({ bg: '#111', panel: '#1d1d22', ink: '#fff', dim: '#bbb', line: '#333', accent: '#ffd23f', accentInk: '#111', fd: 'system-ui,sans-serif', fb: 'system-ui,sans-serif' }, C.theme);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const link = a => C.review ? a.web : isIOS ? a.ios : a.play;
  const live = a => !!(isIOS ? a.ios : a.play);
  /* this app's own copy: a strategy game leads with the other strategy games */
  const list = () => APPS.filter(a => a.id !== C.self && a.listed !== false && (C.review || live(a))).sort((a, b) => !!b.strat - !!a.strat);
  const goText = C.review ? 'Play' : isIOS ? 'Open App Store' : 'Open Google Play';
  /* Apple's public list of our live apps (no personal data is sent). Only apps in the rows above are ever shown. */
  let asked = false;
  function refresh() {
    if (C.review || !isIOS || asked || !window.fetch) return; asked = true;
    fetch('https://itunes.apple.com/lookup?id=' + DEV + '&entity=software').then(r => r.json()).then(j => {
      const ids = ((j && j.results) || []).map(x => x.trackId).filter(Boolean);
      if (!ids.length) return;
      const was = list().map(a => a.id).join();
      APPS.forEach(a => { if (a.asc) a.ios = ids.includes(a.asc) ? IOS(a.asc) : ''; });
      const g = ov && ov.querySelector('.wsm-grid');
      if (g && list().length && list().map(a => a.id).join() !== was) g.innerHTML = cards();
    }).catch(() => { asked = false; });
  }
  const showBtn = () => C.review || list().length >= MIN_LIVE;

  const css = `.wsm-ov{position:fixed;inset:0;z-index:2147483000;background:${t.bg};color:${t.ink};font:17px/1.5 ${t.fb};overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(16px,env(safe-area-inset-top)) 16px max(24px,env(safe-area-inset-bottom));animation:wsmIn .25s ease-out}
.wsm-ov *{box-sizing:border-box;min-width:0}
.wsm-in{max-width:760px;margin:0 auto}
.wsm-top{display:flex;align-items:center;gap:12px;margin-bottom:6px}
.wsm-top h2{flex:1;margin:0;font:800 clamp(28px,7vw,44px)/1.05 ${t.fd};color:${t.ink}}
.wsm-x{flex:none;width:48px;height:48px;border-radius:50%;border:2px solid ${t.line};background:${t.panel};color:${t.ink};font:700 24px/1 ${t.fb};cursor:pointer}
.wsm-lead{margin:0 0 18px;color:${t.dim}}
.wsm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.wsm-c{display:grid;grid-template-columns:72px minmax(0,1fr);gap:4px 14px;align-items:start;background:${t.panel};border:1.5px solid ${t.line};border-radius:18px;padding:14px}
.wsm-ic{grid-row:span 3;width:72px;height:72px;border-radius:18px;display:block;box-shadow:0 3px 0 rgba(0,0,0,.25)}
.wsm-c h3{margin:2px 0 0;font:800 21px/1.15 ${t.fd};color:${t.ink}}
.wsm-c p{margin:0;font-size:15.5px;line-height:1.4;color:${t.dim}}
.wsm-go{justify-self:start;margin-top:8px;display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:12px;background:${t.accent};color:${t.accentInk};font:800 17px/1 ${t.fd};text-decoration:none}
.wsm-go:focus-visible,.wsm-x:focus-visible{outline:3px solid ${t.ink};outline-offset:2px}
.wsm-foot{margin:22px 0 0;text-align:center;font-size:15px;color:${t.dim}}
.wsm-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:none;min-height:44px;min-width:44px;padding:0 12px;border-radius:999px;border:1.5px solid ${t.line};background:${t.panel};color:${t.ink};font:700 14px/1 ${t.fb};text-transform:none;letter-spacing:0;cursor:pointer;box-shadow:none;width:auto;margin:0}
.wsm-btn svg{width:16px;height:16px;flex:none}
.wsm-btn:focus-visible{outline:3px solid ${t.accent};outline-offset:2px}
.wsm-fl{position:absolute;top:12px;right:12px;z-index:5}
@media (max-width:560px){.wsm-btn{padding:0;width:44px}.wsm-btn .wsm-t{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}}
@keyframes wsmIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.wsm-ov{animation:none}}
.wsm-h{grid-column:1/-1;margin:6px 0 0;font:800 24px/1.1 ${t.fd};color:${t.accent}}
${C.css || ''}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let ov = null, back = null;
  const cards = () => list().map((a, i, L) => `${!i ? `<h3 class="wsm-h">${a.strat ? 'Strategy games' : 'Learning games'}</h3>` : L[i - 1].strat && !a.strat ? '<h3 class="wsm-h">Learning games</h3>' : ''}<div class="wsm-c"><svg class="wsm-ic" viewBox="0 0 48 48" aria-hidden="true" style="background:${a.c2}">${a.i}</svg><h3>${a.n}</h3><p>${a.d}</p><a class="wsm-go" href="${link(a)}" target="_blank" rel="noopener">${goText}</a></div>`).join('');
  function close() { if (!ov) return; ov.remove(); ov = null; document.documentElement.style.overflow = ''; if (back && back.isConnected) back.focus(); }
  function open(from) {
    if (ov) return; back = from;
    ov = document.createElement('div'); ov.className = 'wsm-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Also by Woolsey Studios');
    ov.innerHTML = `<div class="wsm-in"><div class="wsm-top"><h2>Also by Woolsey Studios</h2><button class="wsm-x" type="button" aria-label="Close">✕</button></div>
<p class="wsm-lead">More games to lose an evening to. Each one is free to start.</p>
<div class="wsm-grid">${cards()}</div>
<p class="wsm-foot">Woolsey Studios. No ads. No sign-in.</p></div>`;
    ov.querySelector('.wsm-x').onclick = close;
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    ov.querySelector('.wsm-x').focus();
    refresh();
  }
  const ICON = '<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg>';
  function place() {
    if (!showBtn()) return;
    C.mounts.forEach(m => document.querySelectorAll(m.sel).forEach(el => {
      const side = m.where === 'after' || m.where === 'before';
      const host = side ? el.parentNode : el;
      if (!host || host.querySelector(':scope > .wsm-btn')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'wsm-btn' + (m.float ? ' wsm-fl' : '');
      b.setAttribute('aria-label', 'Also by Woolsey Studios: more apps'); b.title = 'Also by Woolsey Studios';
      b.innerHTML = ICON + '<span class="wsm-t">More apps</span>';
      b.onclick = e => { e.stopPropagation(); open(b); };
      if (m.float && getComputedStyle(host).position === 'static') host.style.position = 'relative';
      if (m.where === 'after') el.after(b); else if (m.where === 'before') el.before(b); else if (m.where === 'prepend') el.prepend(b); else el.appendChild(b);
    }));
  }
  let q = 0; const mo = new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; place(); }); });
  mo.observe(document.body, { childList: true, subtree: true }); place();
  window.WS_MORE_API = { open, close, apps: APPS, list, showBtn };
})();
