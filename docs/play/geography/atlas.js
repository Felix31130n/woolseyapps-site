/* The map itself: draws real borders on a canvas, flies around, finds what was tapped.
   One Atlas per screen. Coordinates are map units from mapdata.js; view = {x, y, s}: centre and pixels per unit. */
(function () {
  'use strict';
  const C = { sea: '#2a7cc0', sea2: '#1d5f9c', halo: 'rgba(255,255,255,.13)', land: '#7db4dc', landEdge: '#5e9bc9', paper: '#fbf6e9', paperD: '#cfc4a8', ink: '#0f2a44', off: '#c3d9ea', offD: '#93b7d3', river: '#4f9fd8', good: '#159a5b', bad: '#d8342b', sun: '#ffc421' };
  const HUES = [['#f4694c', '#b63f28'], ['#ffc040', '#c98a12'], ['#5cbd72', '#33834a'], ['#9b7be0', '#6a4bb0'], ['#ff93b4', '#cc5c81'], ['#f08c3a', '#b45f18']];
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ringPath = (p, r, close) => { p.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) p.lineTo(r[i], r[i + 1]); if (close) p.closePath(); };
  const cache = {};
  function world(key) { // paths, boxes and colours, made once per map
    if (cache[key]) return cache[key];
    const D = MAPDATA[key], w = cache[key] = { key, mi: D.mi, lat: D.lat, P: {}, ids: Object.keys(D.places) };
    const mk = (rs, close) => { const p = new Path2D(); rs.forEach(r => ringPath(p, r, close)); return p; };
    w.ids.forEach(id => {
      const d = D.places[id], b = [1e9, 1e9, -1e9, -1e9]; d.r.forEach(r => { for (let i = 0; i < r.length; i += 2) { b[0] = Math.min(b[0], r[i]); b[1] = Math.min(b[1], r[i + 1]); b[2] = Math.max(b[2], r[i]); b[3] = Math.max(b[3], r[i + 1]); } });
      w.P[id] = { id, name: d.n, rings: d.r, near: d.t, spot: d.spot, box: BOXES[key + id] || b, full: b, path: mk(d.r, true), c: (LABELS[key] || {})[id] || inner(d.r[0]) };
    });
    w.ids.slice().sort((a, b) => w.P[b].near.length - w.P[a].near.length).forEach(id => { const used = w.P[id].near.map(n => w.P[n].hue); let k = 0; while (used.includes(k)) k++; w.P[id].hue = k % HUES.length; });
    /* a country all inside another one (Lesotho): it comes after its neighbor when drawn, and its ground is not the neighbor's */
    w.ids.forEach(id => { const P = w.P[id]; P.holes = P.near.filter(n => w.P[n].near.length === 1 && P.rings.some(r => inside(r, ...w.P[n].c))).map(n => w.P[n].rings[0]); }); w.ids.sort((a, b) => (w.P[a].near.length === 1) - (w.P[b].near.length === 1));
    w.land = mk(D.land, true); w.lakes = mk(D.lakes, true); w.rivers = {}; for (const r in D.rivers) w.rivers[r] = mk(D.rivers[r], false);
    if (D.equator) w.equator = mk([D.equator], false);
    return w;
  }
  function edge(r, x, y) { let m = 1e9; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const ax = r[j], ay = r[j + 1], dx = r[i] - ax, dy = r[i + 1] - ay, q = dx * dx + dy * dy, t = q ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / q)) : 0; m = Math.min(m, Math.hypot(ax + dx * t - x, ay + dy * t - y)); } return m; }
  function inside(r, x, y) { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > y) !== (r[j + 1] > y) && x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; }
  function inner(r) { let b = [0, 0, -1], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) { const x = x0 + (x1 - x0) * i / 16, y = y0 + (y1 - y0) * j / 16; if (inside(r, x, y)) { const d = edge(r, x, y); if (d > b[2]) b = [x, y, d]; } } return [b[0], b[1]]; }
  /* Russia runs far off the map: views use only the part beside its neighbours */
  const BOXES = { euRU: [640, 40, 975, 470], naCA: [0, -330, 1000, 400], naUS: [-200, -200, 890, 782], naMX: [230, 690, 613, 1029], naTT: [1130, 985, 1250, 1062] };
  /* where names sit best; the rest are worked out */
  const LABELS = { us: { MI: [688, 188], LA: [566, 480], KY: [694, 322], IL: [611, 296], OH: [721, 279], MS: [616, 462], AL: [677, 461], IN: [666, 293], TN: [680, 361], MN: [527, 128], IA: [541, 229], MO: [555, 306], AR: [565, 392], WI: [595, 165],
    FL: [781, 503], GA: [736, 456], SC: [785, 412], NC: [815, 363], VA: [813, 318], WV: [762, 309], MD: [830, 276], DE: [856, 270], PA: [805, 226], NJ: [864, 250], NY: [838, 172], CT: [884, 194], RI: [905, 185], MA: [893, 178], VT: [873, 155], NH: [893, 156], ME: [923, 118],
    ND: [430, 118], SD: [430, 186], NE: [440, 262], KS: [445, 332], OK: [475, 404], TX: [450, 560], MT: [316, 138], ID: [198, 180], WY: [306, 225], UT: [222, 262], CO: [330, 284], NV: [140, 255], AZ: [205, 402], NM: [312, 424], WA: [134, 86], OR: [100, 165], CA: [82, 315], AK: [98, 552], HI: [317, 596] }, sa: { CL: [167, 700], AR: [215, 760], BR: [440, 445], PE: [105, 330], VE: [212, 65] }, eu: {} };
  /* where a name is written so that it does not hide the picture (map units) */
  const TAGS = { naCA: [265, 190], naUS: [380, 350], naMX: [262, 868], naGT: [530, 985], naBZ: [592, 942], naHN: [628, 1040], naSV: [556, 1068], naNI: [722, 1062], naCR: [646, 1158], naPA: [776, 1164], naCU: [705, 820], naJM: [821, 962], naHT: [888, 926], naDO: [985, 922], naBS: [806, 722], naTT: [1170, 1062], ocAU: [290, 772], ocNZ: [735, 985], ocPG: [480, 262], ocSB: [640, 426], ocVU: [740, 534], ocFJ: [878, 564], ocPW: [280, 138], ocFM: [600, 148], ocMH: [780, 148], ocNR: [780, 258], ocKI: [900, 238], ocTV: [960, 368], ocWS: [1090, 468], ocTO: [1040, 618],
    usDE: [856, 279], euCH: [404, 641], euNL: [385, 466], euBE: [357, 547], euLU: [396, 533], euEE: [642, 313], euLV: [615, 395], euLT: [634, 447], euBY: [735, 472], euUA: [765, 592], euRU: [850, 340], euSI: [512, 659], euHR: [532, 632], euBA: [566, 716], euHU: [587, 645], euSK: [590, 600], euRO: [690, 673], euMD: [735, 614], euBG: [695, 737], euRS: [615, 721], euME: [588, 740], euXK: [620, 733], euAL: [604, 781], euMK: [637, 759], euGR: [641, 802], euIE: [193, 451], euGB: [275, 502], euFR: [318, 706], euES: [204, 822], euPT: [104, 770], euDE: [442, 574], euDK: [440, 433], euPL: [577, 564], euCZ: [520, 580], euAT: [500, 632], euIS: [190, 150], euNO: [430, 338], euSE: [515, 362], euFI: [628, 292],
    afMA: [40, 20], afDZ: [280, 200], afTN: [455, 0], afLY: [500, 184], afEG: [690, 190], afMR: [70, 283], afML: [215, 298], afNE: [330, 326], afTD: [510, 384], afSD: [690, 330], afDJ: [905, 308], afER: [860, 262], afET: [850, 460], afSO: [985, 450], afSS: [675, 392], afSN: [32, 295], afGM: [-45, 308], afGW: [-40, 345], afGN: [60, 322], afSL: [0, 412], afLR: [45, 455], afCI: [140, 454], afGH: [205, 466], afTG: [238, 440], afBJ: [262, 428], afNG: [345, 442], afBF: [190, 296], afCM: [415, 500], afCF: [545, 462], afGQ: [350, 526], afGA: [352, 580], afCG: [470, 598], afCD: [590, 724], afUG: [735, 552], afKE: [812, 590], afRW: [645, 566], afBI: [652, 586], afTZ: [760, 712], afAO: [500, 785], afZM: [698, 738], afZW: [670, 876], afMW: [756, 832], afMZ: [815, 812], afBW: [590, 922], afNA: [482, 926], afZA: [560, 1058], afLS: [645, 992], afSZ: [672, 952], afMG: [925, 922],
    asTR: [-100, 45], asSY: [70, 125], asIQ: [125, 150], asIR: [330, 40], asSA: [95, 375], asCY: [-42, 100], asLB: [24, 96], asIL: [-26, 186], asPS: [-26, 140], asJO: [28, 190], asKW: [221, 207], asQA: [268, 262], asAE: [292, 334], asOM: [335, 433], asYE: [200, 506], asGE: [124, -28], asAM: [118, 6], asAZ: [214, 2], asKZ: [520, -112], asUZ: [480, 2], asTM: [364, 48], asKG: [690, -8], asTJ: [580, 48], asAF: [500, 176], asPK: [515, 276], asIN: [692, 422], asNP: [772, 258], asBT: [896, 258], asBD: [900, 336], asLK: [732, 654], asCN: [1080, 285], asMN: [1090, -66], asKP: [1582, -6], asKR: [1582, 70], asJP: [1690, 112], asTW: [1418, 336], asMM: [990, 418], asTH: [1066, 488], asLA: [1090, 414], asKH: [1124, 562], asVN: [1196, 556], asMY: [1190, 768], asBN: [1262, 656], asID: [1262, 828], asPH: [1448, 440], asMV: [552, 654], asTL: [1466, 897] };
  /* distance in units from a point to a place: 0 when inside */
  const has = (P, x, y) => P.rings.some(r => inside(r, x, y)) && !P.holes.some(r => inside(r, x, y));
  const away = (P, x, y) => has(P, x, y) ? 0 : Math.min(...P.rings.concat(P.holes).map(r => edge(r, x, y)));

  function Atlas(host, key, o = {}) {
    const w = world(key), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'atlas'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.label || 'Map'); host.appendChild(cv);
    const A = { w, cv, host, view: { x: 0, y: 0, s: 1 }, st: {}, art: {}, pins: [], route: [], borders: 1, names: true, rivers: 0, live: true, only: null, over: null, W: 0, H: 0, pad: Object.assign({ t: 14, b: 14, l: 14, r: 14 }, o.pad), ghost: null, hot: null };
    let raf = 0, fly = null, dead = false, last = null;
    /* st[id] = {on: coloured, name: show name, pop: 0..1 anim, ring: colour, dim, art: 0..1} */
    A.set = (id, v) => { const s = A.st[id] = Object.assign(A.st[id] || { lift: 0, a: 0 }, v); if (v.pop) s.t0 = performance.now(); A.draw(); return A; };
    A.clear = () => { A.st = {}; A.pins = []; A.route = []; A.ghost = null; A.draw(); return A; };
    A.box = ids => ids.map(i => w.P[i].box).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
    A.fit = b => { const p = A.pad, W = Math.max(40, A.W - p.l - p.r), H = Math.max(40, A.H - p.t - p.b), s = Math.min(W / (b[2] - b[0]), H / (b[3] - b[1])); return { s, x: (b[0] + b[2]) / 2 - (p.l - p.r) / 2 / s, y: (b[1] + b[3]) / 2 - (p.t - p.b) / 2 / s }; };
    A.go = (b, ms) => { last = b; const to = A.fit(b); if (!ms || calm()) { A.view = to; fly = null; A.draw(); } else { fly = { a: Object.assign({}, A.view), b: to, t: performance.now(), ms }; A.draw(); } return A; };
    A.px = (x, y) => [(x - A.view.x) * A.view.s + A.W / 2, (y - A.view.y) * A.view.s + A.H / 2];
    A.un = (x, y) => [(x - A.W / 2) / A.view.s + A.view.x, (y - A.H / 2) / A.view.s + A.view.y];
    /* what is under a finger: exact first, then the closest one within a fingertip */
    A.dot = (px, py, ids) => { let b = null, d = 15; for (const id of ids) { const q = w.P[id].spot; if (!q) continue; const [x, y] = A.px(q[0], q[1]), e = Math.hypot(px - x, py - y); if (e < d) { d = e; b = id; } } return b; };
    /* want: the place being asked for. Its dot counts as well as its round window, and a thumb that lands beside it still counts, unless it is nearer the middle of another place */
    A.at = (px, py, ids, slop = 16, want) => { if (!want) return A.under(px, py, ids, slop); if (A.dot(px, py, [want])) return want; const got = A.under(px, py, ids, slop); if (got === want) return got; const far = away(w.P[want], ...A.un(px, py)) * A.view.s, mid = id => { const q = A.px(...w.P[id].c); return Math.hypot(q[0] - px, q[1] - py); }; return far <= 26 && (!got || mid(want) < mid(got)) ? want : got; };
    A.under = (px, py, ids, slop) => { const [x, y] = A.un(px, py); let best = null, d = slop / A.view.s; const t = (ids || w.ids).filter(id => !w.P[id].spot || !A.only || A.only.includes(id)).sort((a, b) => !!w.P[b].spot - !!w.P[a].spot); for (const id of t) if (has(w.P[id], x, y)) return id; if (ids !== null && w.ids.some(id => !t.includes(id) && !w.P[id].spot && has(w.P[id], x, y) && A.borders)) return null; for (const id of t) { const e = away(w.P[id], x, y); if (e < d) { d = e; best = id; } } return best || A.dot(px, py, t); };
    A.miles = (id, x, y) => { const P = w.P[id], q = w.lat; if (!q) return away(P, x, y) * w.mi; /* Asia: a step sideways is fewer miles the farther it is from the equator */ const k = Math.cos((q[0] - y) / q[1]) / q[2], f = r => r.map((v, i) => i % 2 ? v : v * k); return away({ rings: P.rings.map(f), holes: P.holes.map(f) }, x * k, y) * w.mi; };
    A.draw = () => { if (!raf && !dead) raf = requestAnimationFrame(paint); };
    A.kill = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); };
    A.size = () => { const b = host.getBoundingClientRect(), r = Math.min(3, devicePixelRatio || 1); if (!b.width || !b.height) return; A.W = b.width; A.H = b.height; cv.width = Math.round(b.width * r); cv.height = Math.round(b.height * r); cv.style.width = b.width + 'px'; cv.style.height = b.height + 'px'; A.r = r; if (last) { A.view = A.fit(last); fly = null; } paint(); };
    const ro = new ResizeObserver(() => A.size()); ro.observe(host);
    /* sea, coast and neighbours never change while the view stands still: painted once, then copied */
    const bg = document.createElement('canvas'); let bgKey = '';
    function ground(seen, s, px, r) {
      const k = [A.view.x, A.view.y, s, A.W, A.H, r].join(); if (k === bgKey) return; bgKey = k; bg.width = cv.width; bg.height = cv.height; const g = bg.getContext('2d');
      g.setTransform(r, 0, 0, r, 0, 0); const sk = g.createLinearGradient(0, 0, 0, A.H); sk.addColorStop(0, C.sea); sk.addColorStop(1, C.sea2); g.fillStyle = sk; g.fillRect(0, 0, A.W, A.H);
      g.setTransform(r * s, 0, 0, r * s, r * (A.W / 2 - A.view.x * s), r * (A.H / 2 - A.view.y * s)); g.lineJoin = g.lineCap = 'round';
      /* waves around the coast, like an old wall map */
      g.strokeStyle = C.halo; for (const k of [26, 15, 6]) { g.lineWidth = k * px; g.stroke(w.land); seen.forEach(id => g.stroke(w.P[id].path)); }
      if (w.equator) { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.6 * px; g.setLineDash([7 * px, 6 * px]); g.stroke(w.equator); g.setLineDash([]); }
      g.fillStyle = C.land; g.fill(w.land); g.strokeStyle = C.landEdge; g.lineWidth = px; g.stroke(w.land);
      /* Alaska and Hawaii sit in their own boxes, as on any wall map */
      if (key === 'us') for (const [x, y, a, b] of [[-72, 461, 276, 153], [212, 523, 128, 91]]) { g.beginPath(); g.roundRect(x, y, a, b, 6); g.fillStyle = C.sea; g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6 * px; g.stroke(); g.save(); g.clip(); g.strokeStyle = C.halo; for (const k of [15, 6]) { g.lineWidth = k * px; g.stroke(w.P[x < 0 ? 'AK' : 'HI'].path); } g.restore(); }
      g.fillStyle = C.sea; g.fill(w.lakes); g.strokeStyle = C.halo; g.lineWidth = 6 * px; g.stroke(w.lakes);
      if (w.equator) { g.strokeStyle = 'rgba(15,42,68,.35)'; g.lineWidth = 1.6 * px; g.setLineDash([7 * px, 6 * px]); g.stroke(w.equator); g.setLineDash([]); }
    }
    function paint() {
      raf = 0; if (dead || !A.W) return; const now = performance.now(); let again = false;
      if (fly) { const t = Math.min(1, (now - fly.t) / fly.ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; A.view = { x: fly.a.x + (fly.b.x - fly.a.x) * e, y: fly.a.y + (fly.b.y - fly.a.y) * e, s: fly.a.s * Math.pow(fly.b.s / fly.a.s, e) }; if (t < 1) again = true; else fly = null; }
      const s = A.view.s, px = 1 / s, r = A.r;
      const T = (dx = 0, dy = 0) => g.setTransform(r * s, 0, 0, r * s, r * (A.W / 2 - A.view.x * s + dx), r * (A.H / 2 - A.view.y * s + dy));
      g.lineJoin = g.lineCap = 'round';
      const seen = w.ids.filter(id => { if (w.P[id].spot && A.only && !A.only.includes(id)) return false; const b = w.P[id].box, a = A.px(b[0], b[1]), z = A.px(b[2], b[3]); return z[0] > -40 && z[1] > -40 && a[0] < A.W + 40 && a[1] < A.H + 40; });
      ground(seen, s, px, r); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); T();
      const inP = id => !A.only || A.only.includes(id), col = id => { const q = A.st[id] || {}, P = w.P[id]; return q.fill ? q.fill : q.on ? HUES[P.hue] : inP(id) ? [C.paper, C.paperD] : [C.off, C.offD]; };
      /* pieces have a thickness: a darker side below, then the top */
      const th = Math.min(5, Math.max(2, s * 1.4)); T(0, th); seen.forEach(id => { g.fillStyle = A.borders ? col(id)[1] : C.paperD; g.fill(w.P[id].path); if (!A.borders) { g.strokeStyle = C.paperD; g.lineWidth = 1.5 * px; g.stroke(w.P[id].path); } }); T();
      seen.forEach(id => { const P = w.P[id], q = A.st[id]; g.fillStyle = A.borders || q && (q.on || q.fill) ? col(id)[0] : C.paper; g.fill(P.path); if (!A.borders && !(q && (q.on || q.fill))) { g.strokeStyle = C.paper; g.lineWidth = 1.5 * px; g.stroke(P.path); } });
      if (A.rivers) { g.globalAlpha = A.rivers; g.strokeStyle = C.river; for (const k in w.rivers) { g.lineWidth = (k === 'Mississippi' || k === 'Amazonas' ? 3.2 : 2) * px; g.stroke(w.rivers[k]); } g.globalAlpha = 1; }
      if (A.borders) { g.globalAlpha = A.borders; g.lineWidth = 1.3 * px; seen.forEach(id => { g.strokeStyle = A.st[id] && A.st[id].on ? 'rgba(15,42,68,.55)' : inP(id) ? 'rgba(15,42,68,.4)' : 'rgba(255,255,255,.75)'; g.stroke(w.P[id].path); }); g.globalAlpha = 1; }
      /* the hidden pictures (no steam once Indiana, right above, is in play) */
      ART.steam = !(A.st.IN && (A.st.IN.want || A.st.IN.a)) && !(A.only && A.only.includes('IN'));
      for (const id of (ART.order[key] || seen)) { const q = A.st[id]; if (!q || !q.want && !q.a) continue; const to = q.want || 0; if (calm()) q.a = to; else if (Math.abs(q.a - to) > .01) { q.a += Math.sign(to - q.a) * Math.min(.07, Math.abs(q.a - to)); again = true; } else q.a = to; if (q.a > 0 && ART[key][id]) { g.save(); g.globalAlpha = q.a; ART.draw(g, w.P[id], ART[key][id], q.a, now); g.restore(); } }
      /* tiny countries sit in round bubbles: a line leads to the real spot */
      seen.forEach(id => { const P = w.P[id]; if (!P.spot) return; const [x, y] = P.spot, [cx, cy] = P.c, r = (P.box[2] - P.box[0]) / 2, k = r / Math.hypot(x - cx, y - cy); g.strokeStyle = C.ink; g.lineWidth = 1.6 * px; g.beginPath(); g.moveTo(cx + (x - cx) * k, cy + (y - cy) * k); g.lineTo(x, y); g.stroke(); g.fillStyle = C.ink; g.beginPath(); g.arc(x, y, 3.4 * px, 0, 7); g.fill(); g.fillStyle = C.sun; g.beginPath(); g.arc(x, y, 1.9 * px, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5 * px; g.stroke(P.path); const q = A.st[id]; if (!(q && (q.want || q.a > .05)) && inP(id)) { g.fillStyle = 'rgba(15,42,68,.42)'; g.font = `800 ${r * 1.15}px Overpass, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx, cy + r * .1); } });
      /* rings and pops */
      seen.forEach(id => { const q = A.st[id]; if (!q) return; const P = w.P[id];
        if (q.ring) { const pul = q.pulse && !calm() ? 1 + Math.sin(now / 220) * .5 : 1; if (q.pulse && !calm()) again = true; g.strokeStyle = '#fff'; g.lineWidth = (5.5 + pul) * px; g.stroke(P.path); g.strokeStyle = q.ring; g.lineWidth = (2.2 + pul) * px; g.stroke(P.path); }
        if (q.pop) { const t = (now - q.t0) / 520; if (t < 1 && !calm()) { g.globalAlpha = 1 - t; g.strokeStyle = q.pop === 'bad' ? C.bad : '#fff'; g.lineWidth = (3 + 16 * t) * px; g.stroke(P.path); g.globalAlpha = 1; again = true; } else q.pop = 0; } });
      if (A.ghost) { const G = A.ghost, P = w.P[G.id], [x, y] = A.un(G.x, G.y); g.save(); g.translate(x - P.c[0], y - P.c[1]); g.save(); g.translate(3 * px, 9 * px); g.fillStyle = 'rgba(8,24,40,.35)'; g.fill(P.path); g.restore(); g.translate(0, 0); g.fillStyle = HUES[P.hue][1]; g.save(); g.translate(0, 4 * px); g.fill(P.path); g.restore(); g.fillStyle = HUES[P.hue][0]; g.fill(P.path); g.strokeStyle = C.ink; g.lineWidth = 2 * px; g.stroke(P.path); g.restore(); }
      /* names, in screen pixels */
      g.setTransform(r, 0, 0, r, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; const big = document.documentElement.classList.contains('big') ? 1.18 : 1;
      if (A.route.length) { const pts = A.route.map(id => A.px(...w.P[id].c)); g.strokeStyle = C.ink; g.lineWidth = 9; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.strokeStyle = C.sun; g.lineWidth = 3; g.setLineDash([9, 8]); g.stroke(); g.setLineDash([]); }
      const lab = (t, x, y, sz, pill) => { g.font = `800 ${sz}px Overpass, "Arial Narrow", sans-serif`; const wd = g.measureText(t).width; if (pill) { g.fillStyle = C.ink; g.beginPath(); g.roundRect(x - wd / 2 - 6, y - sz * .72, wd + 12, sz * 1.36, 6); g.fill(); g.fillStyle = '#fff'; } else { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.5; g.strokeText(t, x, y + 1); g.fillStyle = C.ink; } g.fillText(t, x, y + 1); };
      if (A.keep) names(lab, seen, s, big); else { const taken = A.keep ? seen.filter(id => w.P[id].spot && A.st[id] && A.st[id].want).map(id => { const b = w.P[id].box, p = A.px(b[0], b[1]), z = A.px(b[2], b[3]); return [p[0] + 3, p[1] + 3, z[0] - 3, z[1] - 3]; }) : []; seen.filter(id => A.st[id] && A.st[id].name).sort((a, b) => (A.st[b].pill ? 1 : 0) - (A.st[a].pill ? 1 : 0) || (w.P[b].box[2] - w.P[b].box[0]) - (w.P[a].box[2] - w.P[a].box[0])).forEach(id => {
        const q = A.st[id], P = w.P[id], [x, y] = A.px(...(TAGS[key + id] || (P.spot ? [P.c[0], P.c[1] + 36] : P.c))), room = (P.box[2] - P.box[0]) * s, n = q.name === true ? P.name : q.name; let sz = (q.sz || 15) * big; g.font = `800 ${sz}px Overpass, sans-serif`; let wd = g.measureText(n).width; if (!q.sz && wd > room * 1.25) { const z = Math.max(13, sz * room * 1.25 / wd); wd *= z / sz; sz = z; }
        const X = Math.max(wd / 2 + 8, Math.min(A.W - wd / 2 - 8, x)); const side = P.spot ? room / 2 + wd / 2 + 6 : 0, [qx, qy] = P.spot ? A.px(...P.c) : [0, 0]; for (const [dx, dy] of [[0, 0], ...(P.spot ? [[qx + side - X, qy - y], [qx - side - X, qy - y], [0, qy - y - room / 2 - sz * .8]] : []), [0, sz * 1.1], [0, -sz * 1.1], [0, sz * 2], [0, -sz * 2]]) { const b = [X + dx - wd / 2 - 2, y + dy - sz * .6, X + dx + wd / 2 + 2, y + dy + sz * .6]; if (dx && (b[0] < 0 || b[2] > A.W)) continue; if (taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue; taken.push(b); lab(n, X + dx, y + dy, sz, q.pill); break; } }); }
      A.pins.forEach(p => { const [x, y] = A.px(p.x, p.y); if (p.to) { const [a, b] = A.px(...p.to); g.strokeStyle = C.ink; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(a, b); g.stroke(); g.setLineDash([]); } g.fillStyle = 'rgba(8,24,40,.35)'; g.beginPath(); g.ellipse(x + 3, y + 1, 9, 4, 0, 0, 7); g.fill(); g.fillStyle = p.c || C.bad; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 4, y - 12, x - 13, y - 16, x - 13, y - 27); g.arc(x, y - 27, 13, Math.PI, 0); g.bezierCurveTo(x + 13, y - 16, x + 4, y - 12, x, y); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y - 27, 4.5, 0, 7); g.fill(); });
      if (A.over) { if (A.over(g, A, now)) again = true; }
      if (again) A.draw();
    }
    /* the end-of-lesson map: every name gets a free spot, smaller if it must, with a line back to its place when it had to move */
    function names(lab, seen, s, big) {
      const on = seen.filter(id => A.st[id] && A.st[id].name), many = on.length > 20, wins = seen.filter(id => w.P[id].spot && A.st[id] && A.st[id].want).map(id => { const b = w.P[id].box, p = A.px(b[0], b[1]), z = A.px(b[2], b[3]); return [p[0] + 2, p[1] + 2, z[0] - 2, z[1] - 2]; });
      const own = id => { const b = w.P[id].box; return (b[2] - b[0]) * s; }, order = on.slice().sort((a, b) => (w.P[b].spot ? 1 : 0) - (w.P[a].spot ? 1 : 0) || own(a) - own(b)); if (many) order.sort((a, b) => own(b) - own(a)); let best = null;
      for (const k of many ? [.8] : [1, .9, .8, .7]) {
        const sz = 15 * big * k, taken = wins.slice(), put = [], lost = []; g.font = `800 ${sz}px Overpass, sans-serif`;
        for (const id of order) {
          const P = w.P[id], wd = g.measureText(P.name).width, room = own(id), [bx, by] = A.px(...(P.spot ? P.c : TAGS[key + id] || P.c)), c = [];
          if (P.spot) { const r = room / 2; c.push([0, r + sz * .62], [r + wd / 2 + 4, 0], [-r - wd / 2 - 4, 0], [0, -r - sz * .62]); } else c.push([0, 0]);
          const r0 = P.spot ? room / 2 : 0; for (const d of many ? [1.1] : [.6, 1.1, 1.7, 2.4, 3.2, 4.2, 5.2]) for (const [ux, uy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) c.push([ux * (wd / 2 + r0 + d * sz * .6), uy * (r0 + d * sz)]);
          let ok = 0; for (const [dx, dy] of c) { const x = bx + dx, y = by + dy, b = [x - wd / 2 - 2, y - sz * .55, x + wd / 2 + 2, y + sz * .55]; if (b[0] < 2 || b[2] > A.W - 2 || b[1] < 2 || b[3] > A.H - 2 || taken.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1])) continue; taken.push(b); put.push([P.name, x, y, bx, by, b, r0]); ok = 1; break; }
          if (!ok) lost.push(id);
        }
        if (!best || lost.length < best.lost.length) best = { sz, put, lost }; if (!lost.length) break;
      }
      A.lost = best.lost; for (const [, , , bx, by, b, r0] of best.put) { const x = Math.max(b[0], Math.min(b[2], bx)), y = Math.max(b[1], Math.min(b[3], by)), d = Math.hypot(x - bx, y - by); if (d - r0 < best.sz * .75) continue; const ex = bx + (x - bx) * r0 / d, ey = by + (y - by) * r0 / d; for (const [c, l] of [['#fff', 4], [C.ink, 1.8]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); } g.fillStyle = C.ink; g.beginPath(); g.arc(ex, ey, 2.6, 0, 7); g.fill(); }
      for (const [n, x, y] of best.put) lab(n, x, y, best.sz);
    }
    A.paint = paint; A.size(); return A;
  }
  window.ATLAS = { Atlas, world, C, HUES, away, inside, inner, calm };
})();
