/* Pictures: every lesson card and question shows one of these. PIC(spec) returns an SVG string.
   One look everywhere: graph paper, blue ink, sunny yellow for "yours", coral for the thing to find. */
(function () {
  'use strict';
  const B = '#2f5bff', SUN = '#ffc928', COR = '#ff4f3d', MINT = '#14b886', VIO = '#8a5cff';
  const W = 360, H = 220;
  const fmt = x => { x = Math.round(x * 1e6) / 1e6; return String(x).replace('-', '\u2212'); };
  const at = o => Object.entries(o).map(([k, v]) => `${k}="${v}"`).join(' ');
  const el = (t, o, inner) => `<${t} ${at(o)}>${inner == null ? '' : inner}</${t}>`;
  const tx = (x, y, s, o) => el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'font-family': 'Space Grotesk,sans-serif', 'font-weight': 700, 'font-size': 18, fill: 'currentColor', stroke: 'var(--paper)', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, o || {}, o && o['font-size'] < 15 ? { 'font-size': 15 } : {}, o && (o.fill === '#fff' || o.fill === '#141824') ? { stroke: 'none' } : {} /* text inside a coloured box: no outline */), String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'));
  const wrap = (inner, h, label) => `<svg viewBox="0 0 ${W} ${h || H}" role="img" aria-label="${(label || 'Picture').replace(/"/g, '')}">${inner}</svg>`;
  const P = {}; let PN = 0;

  /* fraction bars: bars:[{n, k, c, lab, k2, c2}] */
  P.bar = o => {
    const bars = o.bars, bh = bars.length > 2 ? 36 : 48, gap = 26, top = (H - bars.length * (bh + gap)) / 2 + 18;
    let s = '';
    bars.forEach((b, i) => {
      const y = top + i * (bh + gap), pw = 300 / b.n;
      for (let j = 0; j < b.n; j++) { const f = j < b.k ? (b.c || B) : j < b.k + (b.k2 || 0) ? (b.c2 || SUN) : 'var(--paper)'; s += el('rect', { x: 30 + j * pw, y, width: pw, height: bh, fill: f, stroke: 'currentColor', 'stroke-width': 2.5 }); }
      if (b.lab) s += tx(30, y - 7, b.lab, { 'text-anchor': 'start', 'font-size': 16 });
    });
    return wrap(s, H, o.label);
  };
  /* number line: min, max, step, lab (label every), dots:[{v,c,t}], jump:{a,b} */
  P.line = o => {
    const X = v => 24 + (v - o.min) / (o.max - o.min) * 312, Y = 140, st = o.step || 1, lab = o.lab || st;
    let s = el('line', { x1: 14, y1: Y, x2: 346, y2: Y, stroke: 'currentColor', 'stroke-width': 3 });
    for (let v = o.min; v <= o.max + 1e-9; v = Math.round((v + st) * 1e6) / 1e6) {
      const big = Math.abs(v / lab - Math.round(v / lab)) < 1e-6;
      s += el('line', { x1: X(v), y1: Y - (big ? 10 : 5), x2: X(v), y2: Y + (big ? 10 : 5), stroke: Math.abs(v) < 1e-9 ? B : 'currentColor', 'stroke-width': Math.abs(v) < 1e-9 ? 3.5 : 1.6 });
      if (big && !o.nolab) s += tx(X(v), Y + 32, fmt(v), { 'font-size': 15, fill: Math.abs(v) < 1e-9 ? B : 'currentColor' });
    }
    if (o.jump) { const a = X(o.jump.a), b = X(o.jump.b), h = Math.min(70, 24 + Math.abs(b - a) * .35); s += el('path', { d: `M${a} ${Y - 12}Q${(a + b) / 2} ${Y - 12 - h * 2} ${b} ${Y - 12}`, fill: 'none', stroke: o.jump.c || COR, 'stroke-width': 3.5, 'stroke-dasharray': '7 5' }); s += el('path', { d: `M${b} ${Y - 10}l${b > a ? -10 : 10} -8l${b > a ? -2 : 2} 10z`, fill: o.jump.c || COR }); if (o.jump.t) s += tx((a + b) / 2, Y - 18 - h, o.jump.t, { fill: o.jump.c || COR, 'font-size': 17 }); }
    (o.dots || []).forEach(d => { s += el('circle', { cx: X(d.v), cy: Y, r: 11, fill: d.c || COR, stroke: 'currentColor', 'stroke-width': 2 }); if (d.t != null) s += tx(X(d.v), Y - 22, d.t, { fill: d.c || COR, 'font-size': 18, 'text-anchor': X(d.v) > 300 ? 'end' : X(d.v) < 60 ? 'start' : 'middle' }); });
    return wrap(s, H, o.label);
  };
  /* 10 x 10 grid: k colored blue, k2 more in yellow */
  P.grid = o => {
    if (o.extra) { let s = ''; const c = 15, y0 = 22; [[30, 100, B], [200, o.extra, SUN]].forEach(([x0, k, col]) => { for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), q = i % 10; s += el('rect', { x: x0 + q * c, y: y0 + r * c, width: c - 2, height: c - 2, rx: 2, fill: i < k ? col : 'var(--paper)', stroke: 'currentColor', 'stroke-width': .8 }); } }); s += tx(105, 16, '100%', { 'font-size': 15 }) + tx(275, 16, '+' + o.extra + '%', { 'font-size': 15, fill: '#b07a00' }); if (o.t) s += tx(W / 2, 208, o.t, { 'font-size': 16 }); return wrap(s, H, o.label); }
    let s = ''; const c = 17, x0 = (W - c * 10) / 2, y0 = 14;
    for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), q = i % 10; const f = i < o.on ? (o.c || B) : i < o.on + (o.on2 || 0) ? SUN : 'var(--paper)'; s += el('rect', { x: x0 + q * c, y: y0 + r * c, width: c - 2, height: c - 2, rx: 2, fill: f, stroke: 'currentColor', 'stroke-width': .8 }); }
    if (o.t) s += tx(W / 2, 208, o.t, { 'font-size': 16 });
    return wrap(s, H, o.label);
  };
  /* rows of things: rows:[{n, c, lab, shape}] ; shapes: dot, sq, coin */
  P.groups = o => {
    let s = ''; const rows = o.rows, rh = Math.min(60, 190 / rows.length);
    rows.forEach((r, i) => {
      const y = 20 + i * rh + rh / 2, per = Math.min(r.n, 12), sz = Math.min(24, ((r.lab ? 254 : 320) / per) - 4);
      if (r.lab) s += tx(8, y + 6, r.lab, { 'text-anchor': 'start', 'font-size': 15, fill: r.c || 'currentColor' });
      for (let j = 0; j < r.n; j++) {
        const x = (r.lab ? 96 : 30) + (j % 12) * (sz + 4) + sz / 2, yy = y + Math.floor(j / 12) * (sz + 3) - (r.n > 12 ? sz / 2 : 0);
        s += r.shape === 'sq' ? el('rect', { x: x - sz / 2, y: yy - sz / 2, width: sz, height: sz, rx: 4, fill: r.c || B, stroke: 'currentColor', 'stroke-width': 1.2 }) : el('circle', { cx: x, cy: yy, r: sz / 2, fill: r.c || B, stroke: 'currentColor', 'stroke-width': 1.2 });
        if (r.mark && j < r.mark) s += el('path', { d: `M${x - sz / 2 + 2} ${yy + sz / 2 - 2}L${x + sz / 2 - 2} ${yy - sz / 2 + 2}`, stroke: 'currentColor', 'stroke-width': 3 });
      }
    });
    if (o.t) s += tx(W / 2, 212, o.t, { 'font-size': 16 });
    return wrap(s, H, o.label);
  };
  /* a math sentence, big, with one part highlighted; lines: [ {t, hi:[from,to]} ] each a row */
  P.expr = o => {
    let s = ''; const rows = o.rows; const rh = Math.min(64, 190 / rows.length);
    rows.forEach((r, i) => {
      const y = 30 + i * rh + rh / 2, fs = Math.min(r.fs || (rows.length > 2 ? 28 : 36), 336 / (r.t.length * .62));
      const t = r.t, cw = fs * .58, x0 = W / 2 - t.length * cw / 2;
      if (r.hi) s += el('rect', { x: x0 + r.hi[0] * cw - 4, y: y - fs * .85, width: (r.hi[1] - r.hi[0]) * cw + 8, height: fs * 1.15, rx: 8, fill: SUN });
      s += tx(W / 2, y, t, { 'font-size': fs, 'font-family': 'Space Mono,ui-monospace,Menlo,Consolas,monospace', fill: r.c || 'currentColor' });
    });
    return wrap(s, H, o.label);
  };
  /* balance scale: L:[x,u] R:[x,u] (u may be negative: red balloons) */
  P.scale = o => {
    let s = el('path', { d: 'M180 210l-18 0 18-22 18 22z', fill: 'currentColor' }) + el('line', { x1: 180, y1: 46, x2: 180, y2: 200, stroke: 'currentColor', 'stroke-width': 5 }) + el('line', { x1: 60, y1: 46, x2: 300, y2: 46, stroke: 'currentColor', 'stroke-width': 7, 'stroke-linecap': 'round' }) + el('circle', { cx: 180, cy: 46, r: 8, fill: SUN, stroke: 'currentColor', 'stroke-width': 2 });
    const pan = (cx, [x, u]) => {
      let p = el('line', { x1: cx, y1: 46, x2: cx, y2: 66, stroke: 'currentColor', 'stroke-width': 2 }) + el('path', { d: `M${cx - 66} 170h132l-12 18h-108z`, fill: 'var(--grid)', stroke: 'currentColor', 'stroke-width': 2.5 }) + el('path', { d: `M${cx - 60} 170L${cx} 66L${cx + 60} 170`, fill: 'none', stroke: 'currentColor', opacity: .35 });
      let k = 0; const slot = () => { const r = Math.floor(k / 5), c = k % 5; k++; return [cx - 55 + c * 23, 146 - r * 23]; };
      for (let i = 0; i < x; i++) { const [px, py] = slot(); p += el('rect', { x: px, y: py, width: 21, height: 21, rx: 5, fill: B, stroke: 'currentColor' }) + tx(px + 10.5, py + 16, 'x', { fill: '#fff', 'font-size': 15, 'font-style': 'italic' }); }
      for (let i = 0; i < Math.max(0, u); i++) { const [px, py] = slot(); p += el('rect', { x: px + 2, y: py + 3, width: 17, height: 18, rx: 3, fill: SUN, stroke: 'currentColor' }) + tx(px + 10.5, py + 17, '1', { 'font-size': 12, fill: '#141824' }); }
      for (let i = 0; i < Math.max(0, -u); i++) { const bx = cx - 50 + (i % 5) * 22, by = 74 + Math.floor(i / 5) * 24; p += el('ellipse', { cx: bx, cy: by, rx: 9, ry: 11, fill: COR, stroke: 'currentColor' }) + tx(bx, by + 4, '\u22121', { 'font-size': 9, fill: '#fff' }); }
      return p;
    };
    s += pan(80, o.L) + pan(280, o.R);
    return wrap(s, H, o.label);
  };
  /* coordinate plane: r (half range), pts:[{x,y,c,t}], lines:[{m,b,c}], fns:[{f:'x2'|'exp'|'sin'|fn, c, ...}], tan:{x,m}, area:{to, h} */
  P.plane = o => {
    const r = o.r || 6, X = x => 180 + x / r * 100 * (o.wide ? 1.6 : 1), Y = y => 110 - (y - (o.cy || 0)) / r * 100;
    let s = ''; const xr = o.wide ? r * 1.06 : r;
    for (let i = -r; i <= r; i++) { s += el('line', { x1: X(i), y1: Y(r + (o.cy || 0)), x2: X(i), y2: Y(-r + (o.cy || 0)), stroke: 'var(--grid2)', 'stroke-width': 1 }); s += el('line', { x1: X(-xr), y1: Y(i + (o.cy || 0)), x2: X(xr), y2: Y(i + (o.cy || 0)), stroke: 'var(--grid2)', 'stroke-width': 1 }); }
    s += el('line', { x1: X(-xr), y1: Y(0), x2: X(xr), y2: Y(0), stroke: 'currentColor', 'stroke-width': 2 }) + el('line', { x1: X(0), y1: Y(r + (o.cy || 0)), x2: X(0), y2: Y(-r + (o.cy || 0)), stroke: 'currentColor', 'stroke-width': 2 });
    for (let i = -r; i <= r; i += (o.lab || 2)) if (i) { if ((!o.deg || i % 2 === 0) && !(o.wide && Math.abs(i) === r)) s += tx(X(i), Y(0) + 15, o.deg ? (i * 90) + '\u00b0' : fmt(i), { 'font-size': o.deg ? 9 : 10, fill: 'var(--dim)' }); if (Math.abs(i + (o.cy || 0)) <= r) s += tx(X(0) - 9, Y(i) + 4, fmt(i), { 'font-size': 10, fill: 'var(--dim)' }); }
    const cid = 'pc' + (++PN); const clip = `<clipPath id="${cid}"><rect x="${X(-xr)}" y="${Y(r + (o.cy || 0))}" width="${X(xr) - X(-xr)}" height="${Y(-r + (o.cy || 0)) - Y(r + (o.cy || 0))}"/></clipPath>`;
    let g = '';
    const curve = (f, c, w, dash) => { let d = ''; for (let i = 0; i <= 120; i++) { const x = -xr + 2 * xr * i / 120, y = f(x); if (!isFinite(y)) continue; d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(-50, Math.min(50, y))).toFixed(1); } return el('path', { d, fill: 'none', stroke: c, 'stroke-width': w || 3.5, 'stroke-dasharray': dash || '' }); };
    if (o.area) { const f = o.area.f; let d = `M${X(0)} ${Y(0)}`; for (let i = 0; i <= 40; i++) { const x = o.area.to * i / 40; d += `L${X(x)} ${Y(f(x))}`; } d += `L${X(o.area.to)} ${Y(0)}Z`; g += el('path', { d, fill: SUN, opacity: .7 }); }
    (o.fns || []).forEach(F => g += curve(F.fn, F.c || B, F.w, F.dash));
    (o.lines || []).forEach(L => g += curve(x => L.m * x + L.b, L.c || B, 3.5, L.dash));
    if (o.tan) g += curve(x => o.tan.y + o.tan.m * (x - o.tan.x), COR, 3, '7 5');
    if (o.steps) o.steps.forEach(st => { g += el('path', { d: `M${X(st.x)} ${Y(st.y)}h${X(st.x + st.run) - X(st.x)}v${Y(st.y + st.rise) - Y(st.y)}`, fill: 'none', stroke: COR, 'stroke-width': 3 }); g += tx((X(st.x) + X(st.x + st.run)) / 2, st.rise < 0 ? Y(st.y) - 9 : Y(st.y) + 18, `across ${st.run}`, { 'font-size': 12, fill: COR }); g += tx(X(st.x + st.run) + 30, (Y(st.y) + Y(st.y + st.rise)) / 2, (st.rise < 0 ? `down ${fmt(-st.rise)}` : `up ${fmt(st.rise)}`), { 'font-size': 12, fill: COR }); });
    s += clip + `<g clip-path="url(#${cid})">${g}</g>`;
    (o.pts || []).forEach(p => { s += el('circle', { cx: X(p.x), cy: Y(p.y), r: 8, fill: p.c || COR, stroke: 'currentColor', 'stroke-width': 2 }); if (p.t) s += tx(X(p.x) + (p.x > r * .6 ? -30 : 30), Y(p.y) - 10 + (p.dy || 0), p.t, { 'font-size': 14, fill: p.c || COR }); });
    return wrap(s, H, o.label);
  };
  /* shapes */
  P.tri = o => {
    const A = [70, 180], Bp = [300, 180], a = o.a * Math.PI / 180, b = o.b * Math.PI / 180;
    const t = 230 * Math.sin(b) / Math.sin(a + b), C = [A[0] + t * Math.cos(a), A[1] - t * Math.sin(a)];
    const sc = Math.min(1, 150 / (A[1] - C[1])); const Cy = A[1] - (A[1] - C[1]) * sc;
    let s = el('path', { d: `M${A}L${Bp}L${C[0]} ${Cy}Z`, fill: 'color-mix(in srgb,#2f5bff 14%,transparent)', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' });
    s += tx(A[0] + 38, A[1] - 10, o.la || o.a + '\u00b0', { fill: B }) + tx(Bp[0] - 38, Bp[1] - 10, o.lb || o.b + '\u00b0', { fill: B }) + tx(C[0], Cy + 32, o.lc || '?', { fill: COR, 'font-size': 20 });
    return wrap(s, H, o.label);
  };
  P.angles = o => { /* angles on a straight line: parts [a, b,...] last may be '?' */
    let s = el('line', { x1: 20, y1: 180, x2: 340, y2: 180, stroke: 'currentColor', 'stroke-width': 4 }); let a0 = 0; const cols = [B, MINT, VIO];
    o.parts.forEach((p, i) => { const v = typeof p === 'number' ? p : 180 - o.parts.filter(q => typeof q === 'number').reduce((x, y) => x + y, 0); const a1 = a0 + v, r = 120; const x0 = 180 + r * Math.cos(a0 * Math.PI / 180), y0 = 180 - r * Math.sin(a0 * Math.PI / 180), x1 = 180 + r * Math.cos(a1 * Math.PI / 180), y1 = 180 - r * Math.sin(a1 * Math.PI / 180);
      s += el('path', { d: `M180 180L${x0} ${y0}A${r} ${r} 0 0 0 ${x1} ${y1}Z`, fill: typeof p === 'number' ? cols[i % 3] : SUN, opacity: .9, stroke: 'var(--paper)', 'stroke-width': 2 });
      const m = (a0 + v / 2) * Math.PI / 180; s += tx(180 + 78 * Math.cos(m), 186 - 78 * Math.sin(m), typeof p === 'number' ? p + '\u00b0' : p, { fill: typeof p === 'number' ? '#fff' : '#141824', 'font-size': 18 }); a0 = a1; });
    return wrap(s, H, o.label);
  };
  P.rect = o => {
    const c = Math.min(26, 300 / o.w, 160 / o.h), x0 = (W - o.w * c) / 2, y0 = (H - o.h * c) / 2 - 4; let s = '';
    for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) s += el('rect', { x: x0 + i * c + 1.5, y: y0 + j * c + 1.5, width: c - 3, height: c - 3, rx: 3, fill: o.fill === false ? 'var(--paper)' : B, opacity: o.fill === false ? 1 : .75 });
    s += el('rect', { x: x0, y: y0, width: o.w * c, height: o.h * c, fill: 'none', stroke: o.edge ? COR : 'currentColor', 'stroke-width': o.edge ? 5 : 3 });
    s += tx(W / 2, y0 + o.h * c + 22, o.lw || o.w, { 'font-size': 17 }) + tx(x0 - 18, y0 + o.h * c / 2 + 6, o.lh || o.h, { 'font-size': 17 });
    return wrap(s, H, o.label);
  };
  P.circle = o => {
    let s = el('circle', { cx: 180, cy: 110, r: 88, fill: o.fill ? 'color-mix(in srgb,#ffc928 60%,transparent)' : 'var(--paper)', stroke: o.edge ? COR : 'currentColor', 'stroke-width': o.edge ? 6 : 3 });
    s += el('line', { x1: 180, y1: 110, x2: 268, y2: 110, stroke: B, 'stroke-width': 4 }) + el('circle', { cx: 180, cy: 110, r: 5, fill: 'currentColor' }) + tx(224, 100, o.lr || `r = ${o.r}`, { fill: B });
    return wrap(s, H, o.label);
  };
  P.right = o => { /* right triangle: legs a (up), b (across), hyp c; labels la, lb, lc; ang shows angle at left */
    const sc = Math.min(240 / o.b, 150 / o.a), x0 = 60, y0 = 190, x1 = x0 + o.b * sc, y1 = y0 - o.a * sc;
    let s = el('path', { d: `M${x0} ${y0}L${x1} ${y0}L${x1} ${y1}Z`, fill: 'color-mix(in srgb,#2f5bff 14%,transparent)', stroke: 'currentColor', 'stroke-width': 3, 'stroke-linejoin': 'round' }) + el('path', { d: `M${x1 - 14} ${y0}v-14h14`, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.5 });
    s += tx((x0 + x1) / 2, y0 + 22, o.lb != null ? o.lb : o.b, { fill: o.hb ? COR : 'currentColor' }) + tx(x1 + 26, (y0 + y1) / 2 + 6, o.la != null ? o.la : o.a, { fill: o.ha ? COR : 'currentColor' }) + tx((x0 + x1) / 2 - 18, (y0 + y1) / 2 - 8, o.lc != null ? o.lc : o.c, { fill: o.hc ? COR : 'currentColor' });
    if (o.ang) { const t = Math.atan2(o.a, o.b); s += el('path', { d: `M${x0 + 34} ${y0}A34 34 0 0 0 ${x0 + 34 * Math.cos(t)} ${y0 - 34 * Math.sin(t)}`, fill: 'none', stroke: COR, 'stroke-width': 3 }) + tx(x0 + 54 * Math.cos(t / 2), y0 - 54 * Math.sin(t / 2) + 6, o.ang, { fill: COR, 'font-size': 16 }); }
    if (o.names) { s += tx(x1 + 26, (y0 + y1) / 2 + 24, 'opposite', { 'font-size': 11, fill: 'var(--dim)' }) + tx((x0 + x1) / 2, y0 + 38, 'adjacent', { 'font-size': 11, fill: 'var(--dim)' }) + tx((x0 + x1) / 2 - 40, (y0 + y1) / 2 + 10, 'hypotenuse', { 'font-size': 11, fill: 'var(--dim)' }); }
    return wrap(s, H + 20, o.label);
  };
  P.dice = o => {
    const c = 27, x0 = 120, y0 = 30; let s = tx(x0 + 3 * c, 11, 'first die', { 'font-size': 12, fill: B }) + tx(58, y0 + 3 * c, 'second', { 'font-size': 12, fill: COR }) + tx(58, y0 + 3 * c + 17, 'die', { 'font-size': 12, fill: COR });
    const hi = new Set((o.hi || []).map(p => p.join(',')));
    for (let i = 1; i <= 6; i++) { s += tx(x0 + (i - .5) * c, y0 - 3, i, { 'font-size': 11, fill: B }); s += tx(x0 - 10, y0 + (i - .5) * c + 4, i, { 'font-size': 11, fill: COR }); }
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const on = hi.has(b + ',' + a); s += el('rect', { x: x0 + (b - 1) * c + 1.5, y: y0 + (a - 1) * c + 1.5, width: c - 3, height: c - 3, rx: 4, fill: on ? SUN : 'var(--grid)', stroke: 'currentColor', 'stroke-width': on ? 1.5 : .6 }); if (o.sums || on) s += tx(x0 + (b - .5) * c, y0 + (a - .5) * c + 4, a + b, { 'font-size': 10, fill: on ? '#141824' : 'var(--dim)' }); }
    return wrap(s, H, o.label);
  };
  P.dots = o => { /* data as stacked dots on a 0-10 line; mark = balance point (mean) or middle (median) */
    const X = v => 30 + v / (o.max || 10) * 300, Y = 170; let s = el('line', { x1: 20, y1: Y, x2: 340, y2: Y, stroke: 'currentColor', 'stroke-width': 3 });
    for (let i = 0; i <= (o.max || 10); i++) s += tx(X(i), Y + 22, i, { 'font-size': 12, fill: 'var(--dim)' });
    const st = {}; o.vals.forEach((v, i) => { const k = st[v] = (st[v] || 0) + 1; s += el('circle', { cx: X(v), cy: Y - 13 - (k - 1) * 24, r: 11, fill: (o.hi || []).includes(i) ? SUN : B, stroke: 'currentColor', 'stroke-width': 1.5 }); });
    if (o.mark != null) s += el('path', { d: `M${X(o.mark)} ${Y + 4}l-11 20h22z`, fill: COR }) + tx(X(o.mark), Y + 44, o.markT || '', { 'font-size': 13, fill: COR, 'text-anchor': o.mark <= 1 ? 'start' : o.mark >= (o.max || 10) - 1 ? 'end' : 'middle' });
    return wrap(s, H + 28, o.label);
  };
  P.machine = o => {
    let s = el('rect', { x: 110, y: 60, width: 140, height: 100, rx: 18, fill: B, stroke: 'currentColor', 'stroke-width': 3 }) + tx(180, 118, o.rule, { fill: '#fff', 'font-size': 22 });
    s += el('rect', { x: 14, y: 85, width: 74, height: 50, rx: 12, fill: SUN, stroke: 'currentColor', 'stroke-width': 2 }) + tx(51, 118, o.inp, { 'font-size': 24, fill: '#141824' }) + el('path', { d: 'M90 110h16l-8-7m8 7l-8 7', stroke: 'currentColor', 'stroke-width': 3, fill: 'none' });
    s += el('rect', { x: 272, y: 85, width: 74, height: 50, rx: 12, fill: o.out === '?' ? 'var(--paper)' : MINT, stroke: 'currentColor', 'stroke-width': 2 }) + tx(309, 118, o.out, { 'font-size': 24, fill: o.out === '?' ? COR : '#141824' }) + el('path', { d: 'M252 110h16l-8-7m8 7l-8 7', stroke: 'currentColor', 'stroke-width': 3, fill: 'none' });
    s += tx(51, 72, 'in', { 'font-size': 13, fill: 'var(--dim)' }) + tx(309, 72, 'out', { 'font-size': 13, fill: 'var(--dim)' });
    return wrap(s, H, o.label);
  };
  P.big = o => wrap(tx(W / 2, H / 2 + 14, o.t, { 'font-size': o.fs || 44, fill: o.c || 'currentColor' }) + (o.sub ? tx(W / 2, H / 2 + 54, o.sub, { 'font-size': 16, fill: 'var(--dim)' }) : ''), H, o.label);
  /* speed-time graph, first quadrant only: m, b (speed = m*t + b), to (shade up to this time) */
  P.speed = o => {
    const X = t => 60 + t * 44, Y = v => 180 - v * 25; let s = '';
    for (let i = 0; i <= 6; i++) { s += el('line', { x1: X(i), y1: Y(0), x2: X(i), y2: Y(6.4), stroke: 'var(--grid2)', 'stroke-width': 1 }) + el('line', { x1: X(0), y1: Y(i), x2: X(6.4), y2: Y(i), stroke: 'var(--grid2)', 'stroke-width': 1 }); if (i) s += tx(X(i), Y(0) + 18, i, { 'font-size': 15, fill: 'var(--dim)' }) + tx(X(0) - 12, Y(i) + 5, i, { 'font-size': 15, fill: 'var(--dim)' }); }
    s += el('line', { x1: X(0), y1: Y(0), x2: X(6.4), y2: Y(0), stroke: 'currentColor', 'stroke-width': 2.5 }) + el('line', { x1: X(0), y1: Y(0), x2: X(0), y2: Y(6.4), stroke: 'currentColor', 'stroke-width': 2.5 });
    const f = t => o.m * t + o.b;
    s += el('path', { d: `M${X(0)} ${Y(0)}L${X(0)} ${Y(f(0))}L${X(o.to)} ${Y(f(o.to))}L${X(o.to)} ${Y(0)}Z`, fill: SUN, opacity: .75 });
    let t1 = 6.2; if (o.m > 0) t1 = Math.min(6.2, (6.2 - o.b) / o.m);
    s += el('path', { d: `M${X(0)} ${Y(f(0))}L${X(t1)} ${Y(f(t1))}`, fill: 'none', stroke: B, 'stroke-width': 3.5 });
    s += tx(X(6.4), Y(0) + 36, 'time (seconds)', { 'font-size': 14, 'text-anchor': 'end', fill: 'var(--dim)' }) + tx(X(0) - 4, 14, 'speed (meters per second)', { 'font-size': 14, 'text-anchor': 'start', fill: 'var(--dim)' });
    return wrap(s, 220, o.label);
  };
  window.PIC = spec => spec && P[spec.k] ? P[spec.k](spec) : '';
  window.PIC.fmt = fmt;
  window.PIC.C = { B, SUN, COR, MINT, VIO };
})();
