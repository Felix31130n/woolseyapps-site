/* Playing: lesson cards, the kinds of rounds, feedback, results. Uses A = window.APP (screens, saving) from app.js.
   A round is "kind:place" or "trip:from:to". Kinds: find (tap it), gap and name (choose its name), place (drag it), pin (tap it on a map with no lines), trip (drive there).
   The first round of every new kind is a free try with the moving hand. A miss comes back before the level ends. */
(function () {
  'use strict';
  const { Atlas, C, calm } = ATLAS, $ = (t, a, ...k) => { const e = document.createElement(t); for (const x in a || {}) x === 'html' ? e.innerHTML = a[x] : x.startsWith('on') ? e.addEventListener(x.slice(2), a[x]) : a[x] === true ? e.setAttribute(x, '') : a[x] !== false && a[x] != null && e.setAttribute(x, a[x]); k.flat().forEach(c => c != null && c !== false && e.append(c)); return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const HAND = '<svg viewBox="0 0 54 54" width="54" height="54" aria-hidden="true"><path d="M17 5c3 0 5 2 5 5v14l2-1c2-2 6-1 7 1 2-1 5 0 6 2 3-1 6 1 6 4v8c0 8-5 13-12 13h-3c-5 0-8-2-11-6l-9-13c-2-3 2-7 5-5l4 4V10c0-3 0-5 0-5z" fill="#fff" stroke="#0f2a44" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  const TICK = '<svg viewBox="0 0 20 20"><path d="M3.500 10.500l4.500 4.500 8.500-10"/></svg>', CROSS = '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>', DASH = '<svg viewBox="0 0 20 20"><path d="M4 10h12"/></svg>';
  /* plain name for buttons, and the name as a sentence needs it: the Netherlands */
  const PN = (m, id) => MAPDATA[m].places[id].n, THE = /^(United (K|A|S)|Netherlands|Philippines|Bahamas|Gambia|Maldives|Seychelles|Comoros|Solomon|Marshall|Central African|DR Congo|Ivory|Dominican R|Democratic|Republic|Czech R|Federated)/, N = (m, id) => (THE.test(PN(m, id)) ? 'the ' : '') + PN(m, id), cap = t => t[0].toUpperCase() + t.slice(1), near = (m, id) => MAPDATA[m].places[id].t;
  /* shortest drive using only the places in ids */
  function way(m, a, b, ids) { const from = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) { const p = []; for (let y = b; y; y = from[y]) p.unshift(y); return p; } near(m, x).forEach(y => { if ((!ids || ids.includes(y)) && !(y in from)) { from[y] = x; q.push(y); } }); } return null; }
  /* trips where no unlearned place would have been a shorter way, so "shortest" is true on the real map */
  const fair = (m, a, b, ids) => { const p = way(m, a, b, ids), f = way(m, a, b); return p && f.length === p.length ? p : null; };

  function Play(o) { // o: {id, t, map, ids, with, cards, rounds, final, game, onEnd(result)}
    const A = window.APP, M = MAPS[o.map], scope = [...new Set([...(o.with || []), ...o.ids])], Snd = A.Snd;
    const bar = $('i'), sign = $('div', { class: 'sign' }, $('span')), host = $('div', { class: 'map' }), body = $('div'), pan = $('section', { class: 'pan', 'aria-live': 'polite' }, body);
    const scr = $('main', { class: 'full play' }, A.topbar(o.t), $('div', { class: 'bar' }, bar), sign, host, pan);
    A.show(scr, { key: 'play:' + o.id, once: true, redo: () => A.start(o.id) });
    const near_ = o.close || M.close, map = Atlas(host, o.map, { label: 'Map of the ' + M.n }); map.only = scope; const look = (all, id) => map.go(map.box(all || !o.view ? o.base || scope : o.spots && o.spots[id] || (id && !o.view.includes(id) ? [...o.view, id] : o.view))); look(); /* a small place on a big map: move in while it is being taught, with its neighbors still in view */
    const closer = id => { const z = map.w.P[id].box, v = map.fit(map.box(o.view || o.base || scope)), W = z[2] - z[0], H = z[3] - z[1], k = Math.min(2.4, Math.min(map.W * .5 / (W * v.s), map.H * .5 / (H * v.s))); if (k < 1.25) return; const hw = map.W / (v.s * k) / 2 - 14 / (v.s * k), hh = map.H / (v.s * k) / 2 - 14 / (v.s * k), x = (z[0] + z[2]) / 2, y = (z[1] + z[3]) / 2; map.go([x - hw, y - hh, x + hw, y + hh], 450); };
    let gone = false, off = []; A.onLeave(() => { gone = true; map.kill(); off.forEach(f => f()); });
    const T = { screen: 'busy', next: '#nx', kind: '', phase: 'play', id: '', instruction: '', gesture: [], hand: false, feedback: '' }; let act = {}; A.test = { T, act: () => act };
    const say = (t, sm) => { const s = sign.firstChild; s.innerHTML = bold(t) + (sm ? `<small>${esc(sm)}</small>` : ''); sign.classList.remove('pop'); void sign.offsetWidth; sign.classList.add('pop'); T.instruction = t; };
    const fill = (...k) => { body.innerHTML = ''; body.classList.remove('tall'); body.scrollTop = 0; body.append(...k.filter(Boolean)); if (body.scrollHeight > body.clientHeight + 1) body.classList.add('tall'); };
    const wait = (f, ms) => { const t = setTimeout(() => !gone && f(), ms); off.push(() => clearTimeout(t)); };
    window.__map = id => map.px(...map.w.P[id].c); // for the finger test
    let toastEl; const toast = t => { toastEl && toastEl.remove(); toastEl = $('div', { class: 'toast', role: 'status' }, t); host.append(toastEl); const e = toastEl; wait(() => e.remove(), 2600); };
    let hand = null; const noHand = () => { if (hand) { cancelAnimationFrame(hand.raf); hand.el.remove(); hand = null; } T.hand = false; };
    /* the moving hand: path() gives points in map-box pixels; it taps at the last one */
    const showHand = path => { noHand(); const el = $('div', { class: 'hand', html: HAND }); host.append(el); hand = { el }; T.hand = true; const t0 = performance.now(); const step = now => { const ps = path(), n = ps.length, t = calm() ? 1 : ((now - t0) / 1700) % 1; let p; if (n === 1) p = ps[0]; else { const k = Math.min(1, Math.max(0, (t - .15) / .6)); p = [ps[0][0] + (ps[1][0] - ps[0][0]) * k, ps[0][1] + (ps[1][1] - ps[0][1]) * k]; } const dip = n === 1 ? Math.abs(Math.sin(t * Math.PI * 2)) * 10 : 0; el.style.transform = `translate(${p[0] - 18}px,${p[1] - 4 + dip}px)`; if (hand && hand.el === el) hand.raf = requestAnimationFrame(step); }; hand.raf = requestAnimationFrame(step); };
    const wipe = () => { noHand(); toastEl && toastEl.remove(); scope.forEach(id => { const s = map.st[id]; if (s) Object.assign(s, { ring: null, name: false, on: false, fill: null, want: 0, pulse: false, sz: 0, pill: false }); }); map.pins = []; map.route = []; map.ghost = null; map.over = null; map.borders = 1; map.draw(); };
    const pics = (v, ids = scope) => ids.forEach(id => map.set(id, { want: v }));
    const px = id => map.px(...map.w.P[id].c);
    let onTap = null, down = null;
    host.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; }); host.addEventListener('pointerup', e => { if (!down || !onTap) return; const d = Math.hypot(e.clientX - down[0], e.clientY - down[1]); down = null; if (d > 14) return; const b = host.getBoundingClientRect(); onTap(e.clientX - b.left, e.clientY - b.top); });

    /* ---------- cards ---------- */
    const cards = o.cards || []; let ci = o.keep && A.S.part[o.id] ? cards.length : o.keep && A.S.card && A.S.card[0] === o.id ? Math.min(A.S.card[1], cards.length - 1) : 0;
    function card() {
      const c = cards[ci]; if (o.keep) { A.S.card = c && ci ? [o.id, ci] : null; A.save(); } if (!c) return begin(); wipe(); look(o.spots && !c.tap, c.tap); if (c.tap && o.map !== 'us' && !(o.spots && o.spots[c.tap]) && !map.w.P[c.tap].spot) closer(c.tap); onTap = null; T.screen = 'busy'; T.kind = 'card'; bar.style.width = ci / (cards.length + 1) * 30 + '%';
      say(c.sign); const nx = $('button', { class: 'btn', id: 'nx', type: 'button', onclick: () => { Snd.play('tap'); ci++; card(); } }, ci === cards.length - 1 ? 'Let me try' : 'Next'), old = scope.filter(x => !o.ids.includes(x));
      pics(1, old); T.next = '#nx';
      if (c.show) { pics(1); if (c.letters) o.ids.forEach(id => map.set(id, { name: PN(o.map, id)[0], sz: Math.min(40, host.clientHeight / (document.documentElement.classList.contains('big') ? 12.5 : 8.6)), pill: true })); else if (ci) o.ids.forEach(id => map.set(id, { name: ci === cards.length - 1 && !c.letters })); fill($('p', { html: bold(c.p) }), nx); T.screen = 'card'; return; }
      if (c.demo) { fill($('p', { html: bold(c.p) }), nx); drive(c.demo); T.screen = 'card'; return; }
      const done = o.ids.filter(id => cards.slice(0, ci).some(k => k.tap === id)); pics(1, done); pics(.38, o.ids.filter(id => !done.includes(id) && id !== c.tap)); pics(.8, [c.tap]); map.set(c.tap, { ring: C.sun, pulse: true });
      if (ci === cards.findIndex(k => k.tap) && !o.with) showHand(() => [px(c.tap)]);
      const got = () => { if (onTap === null) return; onTap = null; noHand(); toastEl && toastEl.remove(); Snd.play('good'); map.set(c.tap, { want: 1, ring: null, pulse: false, name: true, pill: true, pop: 1 }); fill($('p', { html: bold(c.p) }), nx); T.next = '#nx'; T.screen = 'card'; };
      onTap = (x, y) => { const id = map.at(x, y, o.ids, 16, c.tap); if (id === c.tap) got(); else { Snd.play('tap'); toast('Not that one. Tap the part with the yellow ring.'); } };
      fill($('div', { class: 'tray' }, $('p', null, 'Tap it on the map.')), $('button', { class: 'btn ghost sm', id: 'sh', type: 'button', onclick: got }, 'Tap it for me')); T.next = '#sh'; T.screen = 'card';
    }
    function car(at) { map.over = g => { const [x, y] = map.px(...at()); g.save(); g.translate(x, y - 24); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.fillStyle = 'rgba(8,24,40,.3)'; g.beginPath(); g.ellipse(0, 10, 19, 4, 0, 0, 7); g.fill(); g.fillStyle = '#d8342b'; g.beginPath(); g.moveTo(-18, 8); g.lineTo(-18, -1); g.quadraticCurveTo(-11, -3, -9, -4); g.quadraticCurveTo(-5, -13, 2, -13); g.quadraticCurveTo(9, -13, 11, -3); g.quadraticCurveTo(18, -2, 18, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#cfe9fa'; g.beginPath(); g.moveTo(-6, -3); g.quadraticCurveTo(-3, -10, 1, -10); g.quadraticCurveTo(6, -10, 8, -3); g.closePath(); g.fill(); g.stroke(); [-10, 10].forEach(k => { g.fillStyle = C.ink; g.beginPath(); g.arc(k, 8, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(k, 8, 1.8, 0, 7); g.fill(); }); g.restore(); return false; }; map.draw(); }
    function roll(a, b, then) { const P = map.w.P, t0 = performance.now(), ms = calm() ? 1 : 520; Snd.play('drive'); let pos = P[a].c; car(() => pos); const st = now => { if (gone) return; const t = Math.min(1, (now - t0) / ms), e = t * t * (3 - 2 * t); pos = [P[a].c[0] + (P[b].c[0] - P[a].c[0]) * e, P[a].c[1] + (P[b].c[1] - P[a].c[1]) * e]; map.draw(); t < 1 ? requestAnimationFrame(st) : then && then(); }; requestAnimationFrame(st); }
    function drive(path) { const my = ci; let i = 0; car(() => map.w.P[path[0]].c); map.set(path[0], { on: true, name: true }); const go = () => { if (my !== ci || T.kind !== 'card') return; if (++i >= path.length) { Snd.play('good'); return; } roll(path[i - 1], path[i], () => { if (my !== ci || T.kind !== 'card') return; map.route = path.slice(0, i + 1); map.set(path[i], { on: true, name: true, pop: 1 }); wait(go, 450); }); }; wait(go, 700); }

    /* ---------- rounds ---------- */
    let queue = [], n = 0, total = 0, first = 0, hits = {}, missed = [], still = [], peeked = [], miles = 0, end = 0, perfect = 0;
    function begin() { const v = o.keep && A.S.part[o.id]; if (v) { queue = v.q.map(([r, back]) => ({ r, back })); ({ total, first, missed, still, peeked = [], perfect, n, hits } = JSON.parse(JSON.stringify(v))); return next(); } queue = o.rounds.map(r => ({ r })); total = queue.length; if (o.game === 'rush') { end = Date.now() + 60000; tick(); } next(); }
    function tick() { if (gone) return; const l = end - Date.now(); bar.style.width = Math.max(0, l / 600) + '%'; if (l <= 0) { if (T.screen !== 'answered') return finish(); } wait(tick, 200); }
    function next() {
      if (gone) return; if (o.game === 'rush' && Date.now() >= end) return finish(); if (o.game === 'rush' && !queue.length) queue = shuffle(o.rounds).map(r => ({ r })); if (!queue.length) return finish();
      if (o.keep && n) { A.S.part[o.id] = { q: queue.map(q => [q.r, q.back]), total, first, missed, still, peeked, perfect, n, hits }; A.save(); }
      const Q = queue.shift(), [kind, id, to] = Q.r.split(':'), K = kind === 'gap' || kind === 'name' ? 'choose' : kind; wipe(); if (o.zones) { const R = Object.values(REGIONS).find(r => r.map === o.map && r.ids.includes(id)); map.go(map.box(R ? R.ids : scope), 500); } else look(kind === 'pin' || kind === 'trip', id); onTap = null; n++;
      const S = A.S, free = !S.tried[K] && !Q.back; const help = Q.back || !o.final && !o.review && !o.game && n <= 4;
      Object.assign(T, { screen: 'ask', kind: K, phase: Q.back ? 'fix' : free ? 'try' : 'play', id: n + Q.r, feedback: '', hand: false, next: '#nx' }); if (o.game !== 'rush') bar.style.width = (o.cards && o.cards.length ? 30 : 0) + (o.cards && o.cards.length ? 70 : 100) * (n - 1) / (n + queue.length) + '%';
      if (free) { S.tried[K] = 1; A.save(); }
      let helped = false, over = false; const name = id && N(o.map, id), P = PLACES[o.map][id], started = Date.now();
      if (help && kind !== 'pin' && kind !== 'trip') pics(1);
      if (o.final) scope.forEach(x => { if (hits[x]) map.set(x, { want: 1, name: true }); });
      const hint = (note, extra) => { const b = !help && kind !== 'gap' && (!o.game || kind === 'trip') && $('button', { class: 'btn ghost sm', type: 'button', onclick: () => { helped = true; Snd.play('tap'); pics(kind === 'pin' ? .55 : 1, scope.filter(x => !hits[x] || !o.final)); b.remove(); } }, 'Show pictures'); return $('div', { class: 'foot' }, $('span', { class: 'note' }, free ? $('span', { class: 'free' }, 'Free try, no score') : note || ''), extra || b || null); };

      /* finish a round: res = {ok, mid, h, p, picked} */
      const answer = res => {
        if (over) return; over = true; onTap = null; noHand(); off = off.filter(f => !f.drag || f()); T.screen = 'busy'; const ok = res.ok; Snd.play(ok ? 'good' : 'bad');
        if (kind !== 'trip') { if (!free) { if (!Q.back) { if (ok && !helped) { first++; if (o.final) S.heart[o.map + id] = 1; } else if (ok) { if (!peeked.includes(id)) peeked.push(id); } else if (!missed.includes(id)) missed.push(id); } A.remember && o.mem && A.remember(o.map, id, ok && !helped); } if (ok) hits[id] = 1; if (!ok && !o.game && !Q.back) queue.push({ r: Q.r, back: 1 }); if (!ok && Q.back) still.push(id); } else if (!free && !Q.back) { if (ok) first++; else missed.push(id); }
        if (kind !== 'trip') { if (kind !== 'pin' || !ok) { map.borders = 1; pics(1, scope); } map.set(id, { name: true, pill: true, ring: ok ? C.good : C.bad, pop: ok ? 1 : 'bad', want: 1 }); if (res.pickedId && res.pickedId !== id) map.set(res.pickedId, { name: true }); }
        if (o.game === 'rush') { if (!ok) end -= 3000; T.feedback = res.h + ' ' + res.p; if (ok) { wait(next, 260); return; } toast(res.p); wait(next, 1500); return; }
        const nx = $('button', { class: 'btn', id: 'nx', type: 'button', onclick: () => { Snd.play('tap'); next(); } }, queue.length ? 'Next' : 'See how you did');
        fill($('div', { class: 'fbk ' + (ok ? '' : res.mid ? 'mid' : 'no') }, $('i', { html: ok ? TICK : res.mid ? DASH : CROSS }), $('h2', null, res.h), $('p', { html: bold(res.p) })), nx);
        T.feedback = body.innerText.replace(/\s+/g, ' '); wait(() => { T.screen = 'answered'; if (Date.now() - started > 300) nx.focus({ preventScroll: true }); }, 120);
      };
      const other = map.w.ids.length > scope.length ? `Tap one of the white ${M.nouns}.` : '';

      if (kind === 'find') {
        say(`Tap ${name}.`, o.look && o.look.includes(id) && 'A quick look back'); fill($('div', { class: 'tray' }, $('p', null, help ? `Look for ${P.pic}.`.replace(/([!?])\.$/, '$1') : o.game === 'rush' ? `${first} right. A wrong tap costs 3 seconds.` : 'Think of its picture.')), hint(''));
        T.gesture = ['tap']; if (free) showHand(() => [px(id)]);
        const pick = got => got === id ? answer({ ok: true, h: `Yes, ${name}.`, p: P.why }) : answer({ h: 'Not quite.', p: `You tapped ${N(o.map, got)}. The ring shows ${name}. ${P.why}`, pickedId: got });
        onTap = (x, y) => { const got = map.at(x, y, scope, 16, id); if (!got) return toast(help ? `Tap right on ${P.pic}.`.replace(/([!?])\.$/, '$1') : other || 'Tap a ' + M.noun + '.'); pick(got); };
        act = { ok: () => { pick(id); return { picked: name, answer: name }; }, no: () => { const w = shuffle(scope.filter(x => x !== id))[0]; pick(w); return { picked: N(o.map, w), answer: name }; } };
      }
      if (kind === 'gap' || kind === 'name') {
        if (kind === 'gap') { pics(1); map.set(id, { want: 0, ring: C.sun, pulse: true, fill: ['#fff3c4', '#d9c27a'] }); } else map.set(id, { ring: C.sun, pulse: true, fill: help ? null : ['#ffe08a', '#c79b22'] });
        say(kind === 'gap' ? `Tap the name of the missing piece.` : `Tap the name of the ${M.noun} with the ring.`, kind === 'name' && o.look && o.look.includes(id) && 'A quick look back');
        const wr = shuffle(scope.filter(x => x !== id && (o.ids.includes(x) || Math.random() < .4))).slice(0, 2), op = shuffle([id, ...(wr.length === 2 ? wr : shuffle(scope.filter(x => x !== id)).slice(0, 2))]);
        const pick = got => { map.set(id, { fill: null, pulse: false }); got === id ? answer({ ok: true, h: `Yes, ${name}.`, p: P.why }) : answer({ h: 'Not quite.', p: `You tapped ${N(o.map, got)}. This is ${name}. ${P.why}`, pickedId: got }); };
        const bs = op.map(x => $('button', { class: 'btn ghost', type: 'button', onclick: () => pick(x) }, PN(o.map, x))); fill($('div', { class: 'opts' }, bs), free && hint('')); T.gesture = ['tap'];
        if (free) { const b = bs[op.indexOf(id)]; showHand(() => { const r = b.getBoundingClientRect(), h = host.getBoundingClientRect(); return [[r.left - h.left + r.width * .8, r.top - h.top + 26]]; }); }
        act = { ok: () => { pick(id); return { picked: name, answer: name }; }, no: () => { const w = op.find(x => x !== id); pick(w); return { picked: N(o.map, w), answer: name }; } };
      }
      if (kind === 'place') {
        say(`Drag ${name} to its spot on the map.`); if (help) map.set(id, { want: 0 }); T.gesture = ['drag'];
        const PR = map.w.P[id].rings, bx = r => { const b = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); } return b; }, m0 = bx(PR[0]), mw = (m0[2] - m0[0]) * .5, mh = (m0[3] - m0[1]) * .5, rs = PR.filter(r => { const b = bx(r); return b[2] > m0[0] - mw && b[0] < m0[2] + mw && b[3] > m0[1] - mh && b[1] < m0[3] + mh; }), B = rs.map(bx).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]), w = B[2] - B[0], h = B[3] - B[1], hue = ATLAS.HUES[map.w.P[id].hue][0];
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `${B[0]} ${B[1]} ${w} ${h}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'The shape of ' + name); svg.innerHTML = `<path d="${rs.map(r => 'M' + r.reduce((a, v, i) => a + (i ? i % 2 ? ',' : 'L' : '') + v, '') + 'Z').join('')}" fill="${hue}" stroke="${C.ink}" stroke-width="${2.4 * Math.max(h / 92, w / 340)}" stroke-linejoin="round"/>`;
        const tray = $('div', { class: 'tray' }, svg); fill(tray, hint('Drag the piece onto the map.'));
        let slip = false;
        const land = (x, y, fy = y) => { /* the piece floats above the finger: when only the finger is on the spot, that is a slip, so one more go */ if (fy !== y && !slip && map.at(x, y, scope, 16, id) !== id && map.at(x, fy, scope, 16, id) === id) { slip = true; map.ghost = null; tray.classList.remove('up'); map.draw(); return toast('Watch the piece, not your finger. Drop it once more.'); } map.ghost = null; tray.classList.remove('up'); map.draw(); const c = px(id), P2 = map.w.P[id], tol = Math.max(24, Math.min(P2.box[2] - P2.box[0], P2.box[3] - P2.box[1]) * map.view.s * .42); const got = map.at(x, y, scope, 16, id); if (got === id || Math.hypot(x - c[0], y - c[1]) <= tol) return answer({ ok: true, h: `Yes, ${name} fits.`, p: P.why }); if (!got) { toast(y < 0 || y > map.H ? 'Let go over the map.' : 'Drop it on one of the white ' + M.nouns + '.'); if (free) startHand(); return; } answer({ h: 'Not quite.', p: `You put it on ${N(o.map, got)}. The ring shows ${name}. ${P.why}`, pickedId: got }); };
        const startHand = () => showHand(() => { const r = svg.getBoundingClientRect(), q = host.getBoundingClientRect(); return [[r.left - q.left + r.width / 2, r.top - q.top + r.height / 2], px(id)]; });
        tray.addEventListener('pointerdown', e => { if (over) return; e.preventDefault(); noHand(); const b = host.getBoundingClientRect(), up = e.pointerType === 'touch' ? 34 : 0, at = v => [v.clientX - b.left, v.clientY - b.top - up]; const mv = v => { const [x, y] = at(v); map.ghost = { id, x, y }; map.draw(); }; tray.classList.add('up'); Snd.play('tap'); mv(e); const fin = v => { rm(); if (!over) { if (v.type === 'pointercancel') { map.ghost = null; tray.classList.remove('up'); map.draw(); } else land(...at(v), at(v)[1] + up); } }; const rm = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); }; addEventListener('pointermove', mv); addEventListener('pointerup', fin); addEventListener('pointercancel', fin); off.push(rm); });
        onTap = () => toast('Drag the piece from the white panel.'); if (free) startHand();
        act = { ok: () => { land(...px(id)); return { picked: name, answer: name }; }, no: () => { const w2 = scope.filter(x => x !== id && px(x)[1] > 5 && px(x)[1] < map.H - 5 && px(x)[0] > 5 && px(x)[0] < map.W - 5).map(x => [x, Math.hypot(px(x)[0] - px(id)[0], px(x)[1] - px(id)[1])]).sort((a, b) => b[1] - a[1])[0][0]; land(...px(w2)); return { picked: N(o.map, w2), answer: name }; } };
      }
      if (kind === 'pin') {
        /* on a big map the limit in miles can be thinner than a thumb: then a thumb's width counts, unless the tap is nearer the middle of another place */
        const Z = o.zones && Object.values(REGIONS).find(r => r.map === o.map && r.ids.includes(id)), thumb = Math.floor(24 / map.fit(map.box(Z ? Z.ids : o.base || scope)).s * map.w.mi / 10) * 10, lim = Math.max(near_, Math.min(thumb, near_ * 3));
        map.borders = 0; say(`Tap where ${name} belongs.`); T.gesture = ['tap']; fill($('div', { class: 'tray' }, $('p', null, o.game ? `Round ${n} of ${o.rounds.length}. So far you are ${miles.toLocaleString()} miles off.` : free ? 'The borders are gone. Use the faint pictures this once.' : 'Picture it first. Then tap.')), hint(o.game ? 'Lower is better.' : `Within ${lim} miles counts.`));
        if (Q.back) pics(.4); if (free) { pics(.4); showHand(() => [px(id)]); }
        const drop = (x, y, u) => { const mi = Math.round(map.miles(id, u[0], u[1]) / 10) * 10, mid = k => Math.hypot(map.w.P[k].c[0] - u[0], map.w.P[k].c[1] - u[1]), on = scope.find(k => map.w.P[k].rings.some(r => ATLAS.inside(r, u[0], u[1]))), ok = o.game ? mi === 0 : mi <= near_ || mi <= lim && (!on || mid(id) < mid(on)); if (!free) miles += mi; map.pins = [{ x: u[0], y: u[1], c: ok ? C.good : C.bad, to: mi > 0 ? map.w.P[id].c : null }]; const got = map.w.ids.find(k => map.w.P[k].rings.some(r => ATLAS.inside(r, u[0], u[1]))), g = got && got !== id ? N(o.map, got) : ''; if (mi === 0) perfect++;
          answer(mi === 0 ? { ok: true, h: `Yes, right on ${name}.`, p: P.why } : ok ? { ok: true, h: `Close enough. ${mi} miles off.`, p: P.why } : { mid: o.game && mi <= near_ * 2, h: mi.toLocaleString() + ' miles off.', p: `You tapped ${g || 'too far away'}. The ring shows ${name}. ${P.why}`, pickedId: got && scope.includes(got) ? got : null }); };
        onTap = (x, y) => { const u = map.un(x, y); drop(x, y, u); };
        act = { ok: () => { drop(0, 0, map.w.P[id].c); return { picked: name, answer: name }; }, no: () => { const w = scope.filter(x => x !== id).map(x => [x, map.miles(id, ...map.w.P[x].c)]).sort((a, b) => b[1] - a[1])[0][0]; drop(0, 0, map.w.P[w].c); return { picked: N(o.map, w), answer: name }; } };
      }
      if (kind === 'trip') {
        const best = fair(o.map, id, to, scope) || way(o.map, id, to, scope), par = best.length - 1, A1 = name, B1 = N(o.map, to); let at = id, path = [id], bad = 0, moving = false; const flag = free || n <= 3;
        const where = () => { map.set(at, { on: true, name: true }); if (flag) map.set(to, { name: true, ring: C.sun, pulse: true, pill: true }); };
        const text = () => fill($('div', { class: 'tray' }, $('p', { html: `You are in <b>${esc(N(o.map, at))}</b>. Shortest way: <b>${par} ${par === 1 ? 'move' : 'moves'}</b>. You have made ${path.length - 1}.` })), hint(''));
        say(`Drive to ${B1}. Tap the next ${M.noun}.`); T.gesture = ['tap']; where(); car(() => map.w.P[at].c); text(); if (free) showHand(() => [px(way(o.map, at, to, scope)[1])]);
        const list = p => p.slice(1).map(x => N(o.map, x)).join(', '), stop = res => { map.set(to, { pulse: false }); map.route = best; best.forEach(x => map.set(x, { on: true, name: true })); answer(res); };
        const tap = got => { if (moving || over) return; if (got === at) return toast('You are here. Tap one next to it.');
          if (!near(o.map, at).includes(got)) { bad++; Snd.play('bad'); map.set(got, { pop: 'bad', name: true }); if (bad >= 3) return stop({ h: 'Out of gas.', p: `You tapped ${N(o.map, got)}, which does not touch ${N(o.map, at)}. The shortest way was ${list(best)}.` }); toast(`${cap(N(o.map, got))} does not touch ${N(o.map, at)}. ${3 - bad} ${bad === 2 ? 'try' : 'tries'} left.`); return; }
          moving = true; noHand(); const was = at; at = got; path.push(got); roll(was, got, () => { moving = false; map.route = path.slice(); where(); map.set(got, { pop: 1 }); if (got === to) { const m = path.length - 1; if (m === par) { perfect += free ? 0 : 1; stop({ ok: true, h: `You made it in ${m}. That is the shortest way.`, p: `You drove ${list(path)}.` }); } else stop({ mid: true, h: `You made it in ${m}.`, p: `You drove ${list(path)}. The shortest way was ${list(best)}.` }); } else { text(); if (path.length > par + 5) stop({ h: 'Out of gas.', p: `You drove ${list(path)}. The shortest way was ${list(best)}.` }); } }); };
        onTap = (x, y) => { const g = map.at(x, y, scope, 16, way(o.map, at, to, scope)[1]); g ? tap(g) : toast(other); };
        act = { ok: () => { const p = way(o.map, at, to, scope); tap(p[1]); T.id = n + Q.r + path.length; return { picked: '', answer: B1, filler: at !== to, pickedOptional: true }; }, no: () => { const w = scope.find(x => x !== at && !near(o.map, at).includes(x)); tap(w); T.id = n + Q.r + 'x' + bad; return { picked: N(o.map, w), answer: list(best), filler: !over, said: null }; } };
      }
      scope.forEach(x => { const q = map.st[x]; if (q && !q.want) q.a = 0; }); map.draw();
    }
    function finish() { if (gone) return; T.screen = 'busy'; bar.style.width = '100%'; o.onEnd({ first, total: Math.max(1, total - (o.rounds.length - o.rounds.length)), missed: [...new Set(missed)], still: [...new Set(still)], peeked: peeked.filter(x => !missed.includes(x)), miles, perfect, hits: Object.keys(hits), rounds: n }); }
    card();
  }
  window.PLAY = { Play, $, esc, bold, shuffle, way, fair, N, near };
})();
