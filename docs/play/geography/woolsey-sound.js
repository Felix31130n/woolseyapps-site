/* Woolsey Studios shared sound button (v1, Dec 25 2026). Matt, Dec 25 2026: "There is no "sound off" button for World
   Stage. All apps need this."
   One speaker button in the app's top bar, on every screen and during play. One tap silences the app, the next brings
   it back. It draws itself again whenever the app draws a new screen, like woolsey-more.js.
   Apps built on woolsey-kit.js with their own #snd button (Basketball, Football, Baseball, Bowling, AI, Math) and
   Learn to Draw already have one and do not need this file.
   How an app uses it: before this file, or any time after,
     WSSound.setup({ get, set, mounts, css, cls, sync, note })
     get()      true when sound is on                 set(on)    turn it on or off AND save the choice
     mounts     [{ sel, where: append | prepend | before | after, pre }]   pre: inside sel, go in front of this one
     cls        the app's own class for a round top bar button            css   anything the app's bar needs
     sync       the Settings checkbox that means "sounds off", kept in step   note  short line shown when sound goes off
     off()      optional: extra things to stop at once (a voice, a song)
   WSSound.make() returns one more button for an odd place. WSSound.paint() redraws after sound changed elsewhere. */
(function () {
  const C = { get: () => true, set() {}, mounts: [], css: '', cls: '', sync: '', note: '' };
  const st = document.createElement('style'); st.id = 'wss-css'; document.head.appendChild(st);
  const svg = on => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="width:22px;height:22px;display:block;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 9v6h4l5 4V5L8 9z" style="fill:currentColor"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
  function draw(b) {
    const on = !!C.get(), v = on ? '1' : '0'; if (b.dataset.on === v) return;
    b.dataset.on = v; b.innerHTML = svg(on); b.title = on ? 'Sound on' : 'Sound off';
    b.setAttribute('aria-label', on ? 'Sound is on. Tap to turn it off.' : 'Sound is off. Tap to turn it on.');
  }
  function toggle() {
    const on = !C.get(); C.set(on);
    if (!on) { try { if (window.WSK && WSK.voice && WSK.voice.stop) WSK.voice.stop(); } catch (e) {} if (C.off) C.off(); }
    const c = C.sync && document.querySelector(C.sync); if (c) c.checked = !on;
    if (!on && C.note) say(C.note); paint();
  }
  function say(t) { if (window.WSK && WSK.toast) WSK.toast(t); }
  function make(cls) {
    const b = document.createElement('button'); b.type = 'button'; b.className = ('wss ' + (cls == null ? C.cls : cls)).trim();
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); toggle(); });
    draw(b); return b;
  }
  function place() {
    C.mounts.forEach(m => document.querySelectorAll(m.sel).forEach(el => {
      const inside = m.where !== 'before' && m.where !== 'after', host = inside ? el : el.parentNode;
      if (!host || [...host.children].some(x => x.classList.contains('wss'))) return;
      const b = make(m.cls), pre = m.pre && [...host.children].find(x => x.matches(m.pre));
      if (pre) pre.before(b); else if (m.where === 'prepend') el.prepend(b); else if (m.where === 'before') el.before(b); else if (m.where === 'after') el.after(b); else el.append(b);
    }));
  }
  function paint() { document.querySelectorAll('.wss').forEach(draw); }
  let q = 0; const mo = new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; place(); }); });
  function setup(o) {
    Object.assign(C, o);
    st.textContent = `.wss{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.wss[data-on="0"] svg{opacity:.75}\n${C.css}`;
    const go = () => { place(); mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }
  /* sound can also be changed on a Settings page: keep the button honest */
  ['click', 'change'].forEach(t => document.addEventListener(t, () => setTimeout(paint, 0)));
  window.WSSound = { setup, make, paint, toggle, place };
})();
