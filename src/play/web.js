/* Browser version of a store app. Loaded inside the app in place of store.js. It sells nothing: where the app
   would ask for a purchase, this shows the store buttons instead. Which store has the app comes from stores.js. */
(function () {
  var me = (location.pathname.split('/play/')[1] || '').split('/')[0], info = (window.WS_STORES || {})[me] || {};
  var BUY = /^\s*(unlock|open|get)\b.*\$\s?\d/i,
      HIDE = /^\s*(restore( a)? purchase|review code|have a review code\??|enter a store code|use code|save an offline copy|save (it )?for offline)\s*$/i;
  function links() {
    var u = navigator.userAgent, droid = /Android/i.test(u), ios = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
    var box = document.createElement('div'); box.className = 'wsw-gate';
    function add(href, t) { var a = document.createElement('a'); a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t; box.append(a); }
    if (info.ios && !(droid && info.play)) add(info.ios, droid ? 'Get it for iPhone' : 'Download on the App Store');
    if (info.play && !ios) add(info.play, 'Get it on Google Play');
    var note = !info.ios && !info.play ? 'This is the free part. The full app is coming soon to the App Store and Google Play.'
      : droid && !info.play ? 'This is the free part. The Android app is coming soon.' 
      : ios && !info.ios ? 'This is the free part. The iPhone app is coming soon.': 'This is the free part. The rest is in the app.';
    var p = document.createElement('p'); p.textContent = note; box.prepend(p); return box;
  }
  function fix() {
    document.querySelectorAll('button:not([data-wsw])').forEach(function (b) {
      var t = b.textContent;
      if (HIDE.test(t)) { b.setAttribute('data-wsw', 'off'); b.style.setProperty('display', 'none', 'important'); return; }
      if (!BUY.test(t)) return;
      if (b.id === 'ul-open') { b.textContent = 'See what the full app adds'; return; } /* only leads to the unlock page */
      b.setAttribute('data-wsw', 'buy'); b.style.setProperty('display', 'none', 'important'); b.before(links());
    });
  }
  var s = document.createElement('style');
  s.textContent = '.wsw-gate{display:grid;gap:10px;justify-items:center;width:100%;margin:10px auto;box-sizing:border-box}' +
    '.wsw-gate p{margin:0;font:600 16px/1.35 system-ui,sans-serif;text-align:center;color:inherit}' +
    '.wsw-gate a{display:block;width:100%;max-width:360px;box-sizing:border-box;padding:14px 18px;border-radius:999px;background:#111;color:#fff!important;border:2px solid #fff;font:700 17px/1.2 system-ui,sans-serif;text-align:center;text-decoration:none}' +
    '#foot:has(>.wsw-gate){flex-wrap:wrap}#foot .wsw-gate{flex:1 0 100%;margin:0}#foot .wsw-gate p{color:#fff}#foot:has(>.wsw-gate)>.btn{flex:1 0 100%}';
  (document.head || document.documentElement).append(s);
  function boot() { fix(); new MutationObserver(fix).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
