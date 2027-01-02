/* Also by Woolsey Studios: shared cross-promotion button and page (v3, Dec 14 2026; names updated Dec 15 2026 to the new store titles).
   v4: opens straight away, no parental gate (the apps are for adults, Matt Dec 14 2026);
       button raised to 44px (tap-target rule); the store links stay hidden until review is off.
   One copy of this block goes in every Woolsey Studios app except TWC Cost per SF.
   Each app sets window.WS_MORE = {self, theme, mounts, review} before this script.
   A small "More apps" button sits in the app's top bar, beside Read to me, on every screen.
   Review mode (REVIEW, or WS_MORE.review): the button always shows and lists every app by its web link.
   Store builds (review off): only apps with a store link (play / ios) are listed, and the button stays
   hidden until at least MIN_LIVE other apps are live (Matt, Dec 14 2026: 3).
   To add an app: add one row to APPS. At store launch: fill play / ios with store links. */
(function () {
  const REVIEW = true;   // flip to false in store builds (or set WS_MORE.review = false)
  const MIN_LIVE = 3;    // other apps that must be live in the stores before the button appears
  const APPS = [
    { id: 'basketball', n: 'Learn Basketball Rules & Plays', d: 'Rules, plays, defense and the legends. Shoot, pass and play D as you learn.', c: '#ff7a1a', c2: '#1d1440',
      web: 'https://claude.ai/artifact/WzC4dfK64STKirRsaF1T7q', play: '', ios: '',
      i: '<circle cx="24" cy="24" r="15" fill="#ff7a1a" stroke="#1d1440" stroke-width="2.5"/><path d="M9 24h30M24 9v30M14 13c5 6 5 16 0 22M34 13c-5 6-5 16 0 22" fill="none" stroke="#1d1440" stroke-width="2.2"/>' },
    { id: 'bowling', n: 'Learn to Bowl: Tips & Scoring', d: 'Aim, spin, spares and scoring on a neon lane, plus the pros and the history.', c: '#ff3d8b', c2: '#0a0920',
      web: 'https://claude.ai/artifact/9AHrCSFEVHswFPgz1H2MYt', play: '', ios: '',
      i: '<path d="M18 8c-3 0-4 3-3 6 1 2 1 3-1 6-3 5-2 13 1 19h6c3-6 4-14 1-19-2-3-2-4-1-6 1-3 0-6-3-6z" fill="#fff"/><path d="M15 15h6" stroke="#ff3d8b" stroke-width="2.5"/><circle cx="32" cy="33" r="9" fill="#3de0ff"/><circle cx="30" cy="30" r="1.4" fill="#0a0920"/><circle cx="34" cy="30" r="1.4" fill="#0a0920"/><circle cx="32" cy="34" r="1.4" fill="#0a0920"/>' },
    { id: 'football', n: 'Learn Football Rules & Plays', d: 'Downs, positions, plays, penalties and the legends. Throw, kick and juke as you learn.', c: '#ff8a1f', c2: '#0b2a1d',
      web: 'https://claude.ai/artifact/VeRLhEGD5TrCPGDYVWZ8DL', play: '', ios: '',
      i: '<ellipse cx="24" cy="24" rx="16" ry="10" transform="rotate(-35 24 24)" fill="#9a5225" stroke="#0b2a1d" stroke-width="2.5"/><path d="M17 31L31 17M20 23.5l3.5 3.5M23 20.5l3.5 3.5M26 17.5l3.5 3.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
    { id: 'baseball', n: 'Learn Baseball Rules & Plays', d: 'Balls and strikes, outs, pitching, base running and the legends. Swing in a real ballpark as you learn.', c: '#e8343f', c2: '#07142a',
      web: 'https://claude.ai/artifact/8YwHXGxjmqNX9RiFYDEdFa', play: '', ios: '',
      i: '<circle cx="24" cy="24" r="15" fill="#fffaf0" stroke="#07142a" stroke-width="2.5"/><path d="M15 13c5 6 5 16 0 22M33 13c-5 6-5 16 0 22" fill="none" stroke="#e8343f" stroke-width="2" stroke-dasharray="2.5 2"/>' },
    { id: 'morse', n: 'Learn Morse Code: Tap & Hear', d: 'Learn Morse code for good. Take a short test and learn the way that fits you.', c: '#ffd338', c2: '#0b1b4d',
      web: 'https://claude.ai/artifact/FTXW9raq5Lzc4AtZy4MU1v', play: '', ios: '',
      i: '<circle cx="11" cy="24" r="4" fill="#ffd338"/><rect x="18" y="20.5" width="13" height="7" rx="3.5" fill="#ffd338"/><circle cx="38" cy="24" r="4" fill="#ffd338"/><path d="M8 36h32" stroke="#7df0ff" stroke-width="2"/>' },
    { id: 'market', n: 'Learn to Invest: Stock Game', d: 'Stocks, charts, bonds and crypto, taught with games and a play-money market.', c: '#ffc53d', c2: '#0a1226',
      web: 'https://claude.ai/artifact/Q4z1TBpxJ377LDNs5h4Khs', play: '', ios: '',
      i: '<path d="M12 12v24M24 8v30M36 14v20" stroke="#a9b6de" stroke-width="2"/><rect x="9" y="18" width="6" height="12" fill="#ff6b7a"/><rect x="21" y="14" width="6" height="16" fill="#3ddc97"/><rect x="33" y="17" width="6" height="11" fill="#3ddc97"/>' },
    { id: 'songcraft', n: 'Learn Songwriting & Chords', d: 'Music theory for writing songs: keys, chords and progressions on piano and guitar.', c: '#ff4fa3', c2: '#0d0b1a',
      web: 'https://claude.ai/artifact/Bb2C41QfYcNFiShM4wZWNf', play: '', ios: '',
      i: '<rect x="8" y="14" width="32" height="22" rx="2" fill="#fffdf7"/><path d="M16 14v22M24 14v22M32 14v22" stroke="#0d0b1a" stroke-width="1.5"/><rect x="13.5" y="14" width="5" height="13" fill="#0d0b1a"/><rect x="21.5" y="14" width="5" height="13" fill="#ff4fa3"/><rect x="29.5" y="14" width="5" height="13" fill="#0d0b1a"/>' },
    { id: 'pencil', n: 'Learn to Draw: Stylus Lessons', d: 'A drawing course you play with a stylus. Draw along, and get scored on every line.', c: '#2452e0', c2: '#fffefa',
      web: 'https://claude.ai/artifact/MZEsLUezGxtnnwBt8uSfdJ', play: '', ios: '',
      i: '<path d="M10 38c6-2 10-8 16-8s6 6 12 2" fill="none" stroke="#d93a22" stroke-width="2.5" stroke-linecap="round"/><path d="M30 8l8 8-16 16-9 2 2-9z" fill="#2452e0"/><path d="M15 25l8 8" stroke="#fffefa" stroke-width="1.5"/>' },
    { id: 'ai', n: 'Learn AI: Use It, Earn With It', d: 'How AI works, better prompts, everyday uses, spotting fakes, AI at work and side income. Practice with a built-in assistant.', c: '#e8251a', c2: '#121518',
      web: 'https://claude.ai/artifact/TP6MQ1Wz5y9zoZRWQg87Jn', play: '', ios: '',
      i: '<path d="M11 13h26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H22l-7 6v-6h-4a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z" fill="#fff"/><circle cx="17" cy="22" r="2.6" fill="#121518"/><circle cx="24" cy="22" r="2.6" fill="#121518"/><circle cx="31" cy="22" r="2.6" fill="#e8251a"/>' },
    { id: 'math', n: 'Learn Math: Fractions to Calc', d: 'School math from fractions to calculus, learned by touch: slide, aim and plot your answers, with real-life exercises for every world.', c: '#2f5bff', c2: '#141824',
      web: 'https://claude.ai/artifact/CBRvCBt1DhS5KTpvjPyBzF', play: '', ios: '',
      i: '<rect x="4" y="4" width="40" height="40" rx="11" fill="#2f5bff"/><path d="M10 34c6-16 12-22 28-24" fill="none" stroke="#ffc928" stroke-width="4" stroke-linecap="round"/><circle cx="37" cy="10" r="4.5" fill="#ff4f3d"/><path d="M11 14h8M15 10v8M28 34h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' },
    { id: 'beatlab', n: 'Learn to Make Beats: Beat Lab', d: 'Tap drum pads in time, build beats in a step sequencer and arrange whole songs. Unlock new sounds as you learn.', c: '#ff5b3a', c2: '#2235c8',
      web: 'https://claude.ai/artifact/UpfZHsB6k9Y57YDw1uT8sg', play: '', ios: '',
      i: '<rect x="7" y="9" width="34" height="30" rx="5" fill="#eceae4"/><rect x="11" y="13" width="11" height="10" rx="3" fill="#ff5b3a"/><rect x="26" y="13" width="11" height="10" rx="3" fill="#ffd23f"/><rect x="11" y="26" width="11" height="10" rx="3" fill="#47e5bc"/><rect x="26" y="26" width="11" height="10" rx="3" fill="#ff7ad9"/>' },
    { id: 'planet', n: 'Learn Ecology: Pocket Planet', d: 'Spin a tiny 3D planet: pour oceans, plant forests, add animals and keep the ecosystem alive.', c: '#9be15d', c2: '#06161d',
      web: 'https://claude.ai/artifact/37q5cARaSL87Fq2kWSvTpD', play: '', ios: '',
      i: '<circle cx="24" cy="24" r="15" fill="#2a7fd0"/><path d="M11 21c5-6 10 2 14-3s9 1 11 5c-3 4-8 1-11 5s-8 4-11 0-5-2-3-7z" fill="#56c26a"/><circle cx="24" cy="24" r="18" fill="none" stroke="#9be15d" stroke-width="1.5" opacity=".7"/>' },
    { id: 'ink', n: '10-Minute Sketch: Pen & Ink', d: 'Pen-and-ink sketching in ten-minute sessions, from trees and faces to cities.', c: '#e2412a', c2: '#1c2c66', listed: false,
      web: 'https://claude.ai/artifact/9gcrkdkXxnV6ru2VoUvENC', play: '', ios: '',
      i: '<path d="M24 6l8 14-8 20-8-20z" fill="#f6f5f0"/><path d="M24 20v12" stroke="#1c2c66" stroke-width="2"/><circle cx="24" cy="20" r="2.2" fill="#1c2c66"/><path d="M8 42c5-3 9 1 14-2s9 1 18-2" fill="none" stroke="#e2412a" stroke-width="2"/>' }
  ];
  const C = Object.assign({ self: '', theme: {}, mounts: [], review: REVIEW }, window.WS_MORE || {});
  const t = Object.assign({ bg: '#111', panel: '#1d1d22', ink: '#fff', dim: '#bbb', line: '#333', accent: '#ffd23f', accentInk: '#111', fd: 'system-ui,sans-serif', fb: 'system-ui,sans-serif' }, C.theme);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const link = a => (isIOS ? a.ios : a.play) || a.play || a.ios || a.web;
  const live = a => !!(a.play || a.ios);
  const list = () => APPS.filter(a => a.id !== C.self && a.listed !== false && (C.review || live(a)));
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
${C.css || ''}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let ov = null, back = null;
  function close() { if (!ov) return; ov.remove(); ov = null; document.documentElement.style.overflow = ''; if (back && back.isConnected) back.focus(); }
  function open(from) {
    if (ov) return; back = from;
    ov = document.createElement('div'); ov.className = 'wsm-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Also by Woolsey Studios');
    ov.innerHTML = `<div class="wsm-in"><div class="wsm-top"><h2>Also by Woolsey Studios</h2><button class="wsm-x" type="button" aria-label="Close">✕</button></div>
<p class="wsm-lead">More games that teach one thing well. Each one is free to start.</p>
<div class="wsm-grid">${list().map(a => `<div class="wsm-c"><svg class="wsm-ic" viewBox="0 0 48 48" aria-hidden="true" style="background:${a.c2}">${a.i}</svg><h3>${a.n}</h3><p>${a.d}</p><a class="wsm-go" href="${link(a)}" target="_blank" rel="noopener">Play</a></div>`).join('')}</div>
<p class="wsm-foot">Woolsey Studios. No ads. No sign-in.</p></div>`;
    ov.querySelector('.wsm-x').onclick = close;
    ov.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
    ov.querySelector('.wsm-x').focus();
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
