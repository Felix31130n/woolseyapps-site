/* Learn Pool: the table's physics and the referee. No drawing in here.
   Inches and seconds. The table is a 7-foot bar table: 39 wide (x), 78 long (y). y = 0 is the far (foot) end,
   where the balls are racked; y = 78 is the near (head) end, where you break.
   A ball: { n, x, y, vx, vy, rx, ry, s, on }. (rx, ry) is how fast the ball's surface is turning, as the speed it
   would roll at, so a ball rolls when r = v, slides when r = 0, and backs up when r points the other way.
   s is side spin, as the speed of the ball's side. n: 0 cue ball, 1-7 solids, 8, 9-15 stripes. */
(function (root) {
'use strict';
const W = 39, H = 78, R = 1.125, D = 2 * R, G = 386;
const MU_S = .2 * G, MU_R = 7.2, E_BB = .98, E_C = .76, MU_C = .16, SPIN_DOWN = 26;
const DT = 1 / 400;
const CM = 3.55, SM = 2.75;                     /* half-mouths, measured along the rail */
/* pockets: where a ball drops. tx, ty = the point to aim at */
const POCKETS = [
  { id: 'fl', name: 'far left corner', x: -.7, y: -.7, r: 2.3, tx: .85, ty: .85 },
  { id: 'fr', name: 'far right corner', x: W + .7, y: -.7, r: 2.3, tx: W - .85, ty: .85 },
  { id: 'sl', name: 'left side', x: -1.75, y: H / 2, r: 2.05, tx: -.1, ty: H / 2, side: 1 },
  { id: 'sr', name: 'right side', x: W + 1.75, y: H / 2, r: 2.05, tx: W + .1, ty: H / 2, side: 1 },
  { id: 'nl', name: 'near left corner', x: -.7, y: H + .7, r: 2.3, tx: .85, ty: H - .85 },
  { id: 'nr', name: 'near right corner', x: W + .7, y: H + .7, r: 2.3, tx: W - .85, ty: H - .85 }
];
/* cushion noses, then the short slanted jaws that lead into each pocket */
const SEG = [];
const seg = (x1, y1, x2, y2, rail) => { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy); let nx = -dy / l, ny = dx / l; if ((W / 2 - x1) * nx + (H / 2 - y1) * ny < 0) { nx = -nx; ny = -ny; } SEG.push({ x1, y1, x2, y2, dx: dx / l, dy: dy / l, l, nx, ny, rail }); };
seg(CM, 0, W - CM, 0, 'far'); seg(CM, H, W - CM, H, 'near');
seg(0, CM, 0, H / 2 - SM, 'left'); seg(0, H / 2 + SM, 0, H - CM, 'left');
seg(W, CM, W, H / 2 - SM, 'right'); seg(W, H / 2 + SM, W, H - CM, 'right');
const J = 2.2;
[[CM, 0, -.8, -1], [W - CM, 0, .8, -1], [CM, H, -.8, 1], [W - CM, H, .8, 1], [0, CM, -1, -.8], [W, CM, 1, -.8], [0, H - CM, -1, .8], [W, H - CM, 1, .8],
 [0, H / 2 - SM, -1, .28], [0, H / 2 + SM, -1, -.28], [W, H / 2 - SM, 1, .28], [W, H / 2 + SM, 1, -.28]].forEach(([x, y, a, b]) => { const l = Math.hypot(a, b); seg(x, y, x + a / l * J, y + b / l * J, ''); });

const ball = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, rx: 0, ry: 0, s: 0, on: true });
const kind = n => n === 0 ? 'cue' : n === 8 ? 'eight' : n < 8 ? 'solid' : 'stripe';
const clone = bs => bs.map(b => Object.assign({}, b));
const cue = bs => bs.find(b => b.n === 0);

/* hit the cue ball. ang: direction. sp: speed. hit: up/down on the ball, -.5 (low) to .5 (high). side: -.5 left to .5 right */
function strike(b, ang, sp, hit, side) {
  const c = Math.cos(ang), s = Math.sin(ang); b.vx = c * sp; b.vy = s * sp;
  const k = 2.5 * (hit || 0); b.rx = c * sp * k; b.ry = s * sp * k; b.s = 2.5 * (side || 0) * sp;
}
/* one small step. ev collects what a referee needs: first ball hit, rails, drops. */
function step(bs, dt, ev, t) {
  let moving = false; const n = bs.length;
  for (let i = 0; i < n; i++) {
    const b = bs[i]; if (!b.on) continue; const sp = Math.hypot(b.vx, b.vy), ux = b.vx - b.rx, uy = b.vy - b.ry, u = Math.hypot(ux, uy);
    if (sp === 0 && u === 0) { b.s = 0; continue; }
    moving = true;
    if (u > MU_S * dt * 3.5) { const a = MU_S * dt / u; b.vx -= ux * a; b.vy -= uy * a; b.rx += 2.5 * ux * a; b.ry += 2.5 * uy * a; }
    else { /* rolling */
      const m = (5 * b.vx + 2 * b.rx) / 7, q = (5 * b.vy + 2 * b.ry) / 7, w = Math.hypot(m, q);
      if (w <= MU_R * dt * 1.5 || w < .35) { b.vx = b.vy = b.rx = b.ry = 0; b.s = 0; } else { const f = 1 - MU_R * dt / w; b.vx = b.rx = m * f; b.vy = b.ry = q * f; }
    }
    if (b.s) b.s = Math.abs(b.s) < SPIN_DOWN * dt ? 0 : b.s - Math.sign(b.s) * SPIN_DOWN * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
  }
  if (!moving) return false;
  /* ball on ball: step back to the exact touch, trade speed along the line of centers, step on */
  for (let i = 0; i < n; i++) {
    const a = bs[i]; if (!a.on) continue;
    for (let j = i + 1; j < n; j++) {
      const b = bs[j]; if (!b.on) continue; const dx = b.x - a.x; if (dx > D || dx < -D) continue; const dy = b.y - a.y; if (dy > D || dy < -D) continue; const d2 = dx * dx + dy * dy; if (d2 >= D * D) continue;
      const wx = b.vx - a.vx, wy = b.vy - a.vy, vv = wx * wx + wy * wy, dv = dx * wx + dy * wy; let back = 0;
      if (dv < 0 && vv > 0) { const disc = dv * dv - vv * (d2 - D * D); back = Math.min(dt, (dv + Math.sqrt(Math.max(0, disc))) / vv); if (!(back > 0)) back = 0; }
      a.x -= a.vx * back; a.y -= a.vy * back; b.x -= b.vx * back; b.y -= b.vy * back;
      let nx = b.x - a.x, ny = b.y - a.y; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (l < D - 1e-6) { const p = (D - l) / 2 + 1e-7; a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p; }
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel > 0) {
        const im = rel * (1 + E_BB) / 2; a.vx -= im * nx; a.vy -= im * ny; b.vx += im * nx; b.vy += im * ny;
        if (ev) { ev.hits.push({ a: a.n, b: b.n, t, v: rel, ax: a.x, ay: a.y, bx: b.x, by: b.y }); if (ev.first == null && (a.n === 0 || b.n === 0)) { ev.first = a.n === 0 ? b.n : a.n; ev.firstT = t; ev.ghost = a.n === 0 ? [a.x, a.y] : [b.x, b.y]; } }
      }
      a.x += a.vx * back; a.y += a.vy * back; b.x += b.vx * back; b.y += b.vy * back;
    }
  }
  /* pockets, then cushions */
  for (let i = 0; i < n; i++) {
    const b = bs[i]; if (!b.on || (b.x > R && b.x < W - R && b.y > R && b.y < H - R)) continue;
    let gone = false;
    for (let k = 0; k < 6; k++) { const p = POCKETS[k], dx = b.x - p.x, dy = b.y - p.y; if (dx * dx + dy * dy < p.r * p.r || b.x < -2.6 || b.x > W + 2.6 || b.y < -2.6 || b.y > H + 2.6 && near(b, k)) { const q = near(b); b.on = false; gone = true; b.vx = b.vy = b.rx = b.ry = b.s = 0; if (ev) { ev.drops.push({ n: b.n, p: q.id, t }); } b.px = q.x; b.py = q.y; break; } }
    if (gone) continue;
    for (const s of SEG) {
      const px = b.x - s.x1, py = b.y - s.y1; let u = px * s.dx + py * s.dy; u = u < 0 ? 0 : u > s.l ? s.l : u;
      let nx = b.x - (s.x1 + s.dx * u), ny = b.y - (s.y1 + s.dy * u), d = Math.hypot(nx, ny);
      if (d >= R) continue; if (d < 1e-6) { nx = s.nx; ny = s.ny; d = 1; } else { nx /= d; ny /= d; }
      if (s.rail && nx * s.nx + ny * s.ny < 0) { nx = s.nx; ny = s.ny; d = 0; }
      b.x += nx * (R - d); b.y += ny * (R - d);
      const vn = b.vx * nx + b.vy * ny; if (vn >= 0) continue;
      const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty, slip = vt - b.s, lim = MU_C * (1 + E_C) * -vn, j = Math.max(-lim, Math.min(lim, slip * 2 / 7));
      const vt2 = vt - j, vn2 = -vn * E_C; b.s += 2.5 * j; b.vx = nx * vn2 + tx * vt2; b.vy = ny * vn2 + ty * vt2;
      const rn = b.rx * nx + b.ry * ny; const rt = b.rx * tx + b.ry * ty; b.rx = nx * -rn * .35 + tx * rt; b.ry = ny * -rn * .35 + ty * rt;
      if (ev) ev.rails.push({ n: b.n, t, v: -vn, rail: s.rail || 'jaw', x: b.x, y: b.y });
    }
  }
  return true;
}
function near(b) { let m = null, bd = 1e9; for (const p of POCKETS) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; m = p; } } return m; }
const newEv = () => ({ first: null, firstT: 0, ghost: null, hits: [], rails: [], drops: [] });

/* play a whole shot at once. Returns { bs, ev, t, path } ; path = the cue ball's track (and any ball in o.track) */
function run(start, shot, o) {
  o = o || {}; const bs = clone(start), c = cue(bs), ev = newEv(), path = {}; const tr = o.track || [];
  tr.forEach(n => path[n] = []);
  strike(c, shot.ang, shot.sp, shot.hit, shot.side); let t = 0, k = 0; const max = o.max || 20;
  while (t < max) { if (tr.length && k % 8 === 0) for (const n of tr) { const b = bs.find(q => q.n === n); if (b && b.on) path[n].push([b.x, b.y]); } if (!step(bs, DT, ev, t)) break; t += DT; k++; if (o.until && o.until(ev, bs, t)) break; }
  for (const n of tr) { const b = bs.find(q => q.n === n); if (b) path[n].push(b.on ? [b.x, b.y] : [b.px, b.py]); }
  return { bs, ev, t, path };
}

/* ---------- aiming ---------- */
const pocket = id => POCKETS.find(p => p.id === id);
/* where the middle of the cue ball must be to send ball b at point (tx, ty) */
const ghost = (b, tx, ty) => { const dx = tx - b.x, dy = ty - b.y, l = Math.hypot(dx, dy); return [b.x - dx / l * D, b.y - dy / l * D]; };
const angTo = (a, p) => Math.atan2(p[1] - a.y, p[0] - a.x);
/* first thing the cue ball meets along a line: { d, x, y, n } with n = ball number, or n null for a cushion */
function cast(bs, from, ang, skip) {
  const c = Math.cos(ang), s = Math.sin(ang); let best = { d: 1e9, n: null };
  for (const b of bs) { if (!b.on || b.n === 0 || b === from || (skip && skip.includes(b.n))) continue; const dx = b.x - from.x, dy = b.y - from.y, al = dx * c + dy * s; if (al <= 0) continue; const off = dx * dx + dy * dy - al * al; if (off >= D * D) continue; const d = al - Math.sqrt(D * D - off); if (d < best.d && d > -.5) best = { d: Math.max(0, d), n: b.n }; }
  let dr = 1e9, rail = '';
  if (c > 1e-9 && (W - R - from.x) / c < dr) { dr = (W - R - from.x) / c; rail = 'right'; } if (c < -1e-9 && (R - from.x) / c < dr) { dr = (R - from.x) / c; rail = 'left'; }
  if (s > 1e-9 && (H - R - from.y) / s < dr) { dr = (H - R - from.y) / s; rail = 'near'; } if (s < -1e-9 && (R - from.y) / s < dr) { dr = (R - from.y) / s; rail = 'far'; }
  if (dr < best.d) best = { d: Math.max(0, dr), n: null, rail };
  best.x = from.x + c * best.d; best.y = from.y + s * best.d; return best;
}
/* is the straight track from a to p clear of every ball except those in skip? */
function clear(bs, a, p, skip, pad) {
  const dx = p[0] - a.x, dy = p[1] - a.y, l = Math.hypot(dx, dy); if (l < 1e-6) return true; const c = dx / l, s = dy / l, w = D + (pad || 0);
  for (const b of bs) { if (!b.on || b === a || skip.includes(b.n)) continue; const ex = b.x - a.x, ey = b.y - a.y, al = ex * c + ey * s; if (al < 0 || al > l + .2) continue; if (ex * ex + ey * ey - al * al < w * w) return false; }
  return true;
}
/* every straight shot on the table for these ball numbers: { n, p, ang, cut (degrees), g, d1, d2, ease 0 to 1 } */
function shots(bs, legal, from) {
  const c = from || cue(bs), out = [];
  for (const b of bs) {
    if (!b.on || !legal.includes(b.n)) continue;
    for (const p of POCKETS) {
      const g = ghost(b, p.tx, p.ty); if (g[0] < R * .9 || g[0] > W - R * .9 || g[1] < R * .9 || g[1] > H - R * .9) continue;
      const a1 = angTo(c, g), a2 = Math.atan2(p.ty - b.y, p.tx - b.x); let cut = Math.abs(a1 - a2); if (cut > Math.PI) cut = 2 * Math.PI - cut; cut = cut * 180 / Math.PI; if (cut > 72) continue;
      if (p.side) { const into = Math.abs(Math.sin(a2)); if (into > .72) continue; }
      if (!clear(bs, c, g, [0, b.n], -.02) || !clear(bs, b, [p.tx, p.ty], [0, b.n], -.02)) continue;
      const d1 = Math.hypot(g[0] - c.x, g[1] - c.y), d2 = Math.hypot(p.tx - b.x, p.ty - b.y);
      /* how far off the aim may be: small for long shots and thin cuts */
      const room = (p.side ? 1.15 - Math.abs(Math.sin(a2)) * .9 : 1.35) / Math.max(d2, 3), tol = room * D * Math.cos(cut * Math.PI / 180) / Math.max(d1, 4);
      out.push({ n: b.n, p: p.id, ang: a1, cut, g, d1, d2, tol, ease: Math.max(0, Math.min(1, tol * 26)) });
    }
  }
  return out.sort((a, b) => b.tol - a.tol);
}
/* a sensible speed for a straight shot: enough to get there with some left over */
const needSpeed = (s, spare) => { const v2 = 1.4 * Math.sqrt(2 * MU_R * (s.d2 + (spare == null ? 16 : spare))), v1 = v2 / Math.max(.3, Math.cos(s.cut * Math.PI / 180)) / .98; return Math.min(190, Math.max(36, Math.min(1.4 * Math.sqrt(v1 * v1 + 2 * MU_R * s.d1), Math.sqrt(v1 * v1 + 2 * MU_S * s.d1)))); };

/* ---------- the referee ----------
   st = { game: '8' | '9', groups: null | { me: 'solid' | 'stripe', other }, turn: 0 | 1, call: { n, p } | null, brk, bs (before the shot), safe }
   Rules: World Pool Association, 8-ball and 9-ball, edition of September 2025. Returns
   { foul: '' | 'scratch' | 'nohit' | 'wrong' | 'norail', end: null | 'win' | 'lose', why, keep, group, spot8, made: [..], badbreak } */
const left = (bs, k) => bs.filter(b => b.on && kind(b.n) === k).length;
function judge(st, ev, after) {
  const before = st.bs, made = ev.drops.filter(d => d.n !== 0).map(d => d.n), scratch = ev.drops.some(d => d.n === 0), k1 = ev.first == null ? null : kind(ev.first);
  const railAfter = ev.first != null && ev.rails.some(r => r.t >= ev.firstT - 1e-9), behind = st.hand === 'line' && !st.brk && ev.first != null && before.find(b => b.n === ev.first).y >= H * .75 && !ev.rails.some(r => r.n === 0 && r.t < ev.firstT && r.y < H * .75), out = { foul: '', end: null, keep: false, made, group: null, spot8: false, badbreak: false, why: '' };
  const mine = st.groups ? st.groups[st.turn] : null, eight = made.includes(8);
  if (st.game === '9') {
    const low = Math.min(...before.filter(b => b.on && b.n > 0).map(b => b.n));
    if (scratch) out.foul = 'scratch'; else if (ev.first == null) out.foul = 'nohit'; else if (ev.first !== low) out.foul = 'wrong';
    else if (!made.length && st.brk) { out.railed = new Set(ev.rails.filter(r => r.n > 0).map(r => r.n)).size; if (out.railed < 4) out.foul = 'weak'; } else if (!made.length && !railAfter) out.foul = 'norail';
    if (made.includes(9)) { if (out.foul) out.spot9 = true; else out.end = 'win'; }
    out.keep = !out.foul && made.length > 0; return out;
  }
  if (st.brk) {
    const railed = new Set(ev.rails.filter(r => r.n > 0).map(r => r.n)).size;
    if (scratch) out.foul = 'scratch'; else if (ev.first == null) out.foul = 'nohit';
    else if (!made.length && railed < 4) out.badbreak = true;
    out.railed = railed; out.spot8 = eight; out.keep = !out.foul && made.length > 0; return out;
  }
  const mineLeft = mine ? left(before, mine) : 1, on8 = mine && mineLeft === 0;
  if (scratch) out.foul = 'scratch'; else if (ev.first == null) out.foul = 'nohit';
  else if (!mine ? k1 === 'eight' : on8 ? k1 !== 'eight' : k1 !== mine) out.foul = 'wrong';
  else if (behind) out.foul = 'line'; /* ball in hand behind the line: the cue ball must cross the line before it hits a ball that is behind it (WPA 3.11) */
  else if (!made.length && !railAfter) out.foul = 'norail';
  if (eight) {
    const d = ev.drops.find(q => q.n === 8);
    if (!on8) { out.end = 'lose'; out.why = 'early'; } else if (out.foul) { out.end = 'lose'; out.why = 'foul'; } else if (st.call ? st.call.p !== d.p : st.mustCall) { out.end = 'lose'; out.why = 'pocket'; } else out.end = 'win';
    return out;
  }
  if (out.foul || st.safe) return out;
  const c = st.call, good = c ? ev.drops.some(d => d.n === c.n && d.p === c.p) : made.some(n => !mine || kind(n) === mine);
  if (good) { out.keep = true; if (!mine) out.group = kind(c ? c.n : made[0]); }
  return out;
}

/* ---------- racks ---------- */
const FOOT = [W / 2, H / 4], HEAD = [W / 2, H * 3 / 4];
/* 8-ball: 8 in the middle of the third row, one solid and one stripe in the back corners */
function rack8(rnd) {
  rnd = rnd || Math.random; const sol = [1, 2, 3, 4, 5, 6, 7], str = [9, 10, 11, 12, 13, 14, 15], sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; sh(sol); sh(str);
  const spots = Array(15).fill(0); spots[4] = 8; const f = rnd() < .5; spots[10] = f ? sol.pop() : str.pop(); spots[14] = f ? str.pop() : sol.pop(); const rest = sh(sol.concat(str)); for (let i = 0; i < 15; i++) if (!spots[i]) spots[i] = rest.pop();
  return rackAt(spots, 5, rnd);
}
function rackAt(nums, rows, rnd) { const out = [ball(0, HEAD[0], HEAD[1])]; let i = 0; const g = D + .012; for (let r = 0; r < rows; r++) for (let c = 0; c <= r; c++) { const n = nums[i++]; if (n) out.push(ball(n, FOOT[0] + (c - r / 2) * g + (rnd ? (rnd() - .5) * .006 : 0), FOOT[1] - r * g * .866 + (rnd ? (rnd() - .5) * .006 : 0))); } return out; }
function rack9(rnd) { rnd = rnd || Math.random; const rest = [2, 3, 4, 5, 6, 7, 8].sort(() => rnd() - .5), pos = [[0, 0], [1, -.5], [1, .5], [2, -1], [2, 0], [2, 1], [3, -.5], [3, .5], [4, 0]], g = D + .012, out = [ball(0, HEAD[0], HEAD[1])]; pos.forEach(([r, c], i) => out.push(ball(i === 0 ? 1 : i === 4 ? 9 : rest.pop(), FOOT[0] + c * g + (rnd() - .5) * .006, FOOT[1] + (2 - r) * g * .866 + (rnd() - .5) * .006))); return out; }
/* a free spot for a ball that comes back up: on the foot spot, or as near behind it as fits */
function spotBall(bs, n) { const b = bs.find(q => q.n === n); let y = FOOT[1]; const hit = () => bs.some(q => q.on && q !== b && Math.hypot(q.x - FOOT[0], q.y - y) < D); while (hit() && y > R) y -= .1; b.x = FOOT[0]; b.y = y; b.on = true; b.vx = b.vy = b.rx = b.ry = b.s = 0; return b; }
const free = (bs, x, y, skip) => x >= R && x <= W - R && y >= R && y <= H - R && !bs.some(b => b.on && b.n !== skip && Math.hypot(b.x - x, b.y - y) < D + .02);

root.PH = { W, H, R, D, DT, MU_R, POCKETS, SEG, CM, SM, FOOT, HEAD, ball, kind, clone, cue, strike, step, newEv, run, pocket, ghost, angTo, cast, clear, shots, needSpeed, judge, left, rack8, rackAt, rack9, spotBall, free, near };
if (typeof module !== 'undefined') module.exports = root.PH;
})(typeof window !== 'undefined' ? window : globalThis);
