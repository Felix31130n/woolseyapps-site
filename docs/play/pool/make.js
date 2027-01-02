/* Learn Pool: makes fresh shots and situations for the lessons. Every one is played through the physics first, so the
   answer a lesson marks right is what the table really does. */
(function (root) {
'use strict';
const P = root.PH, { W, H, R, D, ball, kind } = P;
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)], shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SOL = [1, 2, 3, 4, 5, 6, 7], STR = [9, 10, 11, 12, 13, 14, 15];
const seen = [];
/* one makeable shot. o: { n, pockets, cut:[lo,hi] degrees, d1, d2, y1 (keep every ball above this line), others: numbers to scatter, scratchOk } */
function shot(o) {
  o = Object.assign({ n: pick(SOL), pockets: ['fl', 'fr'], cut: [0, 8], d1: [12, 20], d2: [9, 18], y1: 42, others: [] }, o);
  for (let k = 0; k < 900; k++) {
    const p = P.pocket(pick(o.pockets)), dir = p.side ? (p.id === 'sl' ? 0 : Math.PI) + rnd(-.45, .45) : Math.atan2(H / 2 - p.ty, W / 2 - p.tx) + rnd(-.42, .42) * (p.id[1] === 'l' ? 1 : 1), d2 = rnd(...o.d2), b = ball(o.n, p.tx + Math.cos(dir) * d2, p.ty + Math.sin(dir) * d2);
    if (b.x < 3 || b.x > W - 3 || b.y < 3 || b.y > H - 3 || b.y > o.y1) continue; const g = P.ghost(b, p.tx, p.ty), cut = rnd(...o.cut) * Math.PI / 180 * (Math.random() < .5 ? -1 : 1), a = dir + cut, d1 = rnd(...o.d1), c = ball(0, g[0] + Math.cos(a) * d1, g[1] + Math.sin(a) * d1);
    if (c.x < 3 || c.x > W - 3 || c.y < 3 || c.y > H - 3 || c.y > o.y1) continue; const key = [p.id, Math.round(b.x / 4), Math.round(b.y / 4)].join(); if (k < 300 && seen.includes(key)) continue;
    const bs = [c, b]; let bad = false; for (const n of o.others) { let ok = false; for (let t = 0; t < 60; t++) { const q = ball(n, rnd(3, W - 3), rnd(3, Math.min(H - 3, o.y1))); if (bs.some(z => Math.hypot(z.x - q.x, z.y - q.y) < D * 2.2)) continue; const all = bs.concat(q); if (!P.clear(all, c, g, [0, o.n], 1.4) || !P.clear(all, b, [p.tx, p.ty], [0, o.n], 1.4)) continue; bs.push(q); ok = true; break; } if (!ok) { bad = true; break; } } if (bad) continue;
    const s = P.shots(bs, [o.n]).find(q => q.p === p.id); if (!s) continue; const sp = P.needSpeed(s), r = P.run(bs, { ang: s.ang, sp, hit: o.hit || 0 }), dr = r.ev.drops; if (!dr.some(d => d.n === o.n && d.p === p.id) || (!o.scratchOk && dr.some(d => d.n === 0)) || dr.some(d => d.n === 8 && o.n !== 8)) continue;
    if (o.test && !o.test(bs, s, r)) continue;
    seen.push(key); if (seen.length > 10) seen.shift(); return { bs, n: o.n, p: p.id, s, sp };
  }
  return null;
}
/* scatter balls with room round each */
function scatter(ns, o) { o = Object.assign({ y0: 3.5, y1: 42, gap: 4.6 }, o); for (let k = 0; k < 200; k++) { const bs = []; for (const n of ns) { for (let t = 0; t < 80; t++) { const q = ball(n, rnd(3.5, W - 3.5), rnd(o.y0, o.y1)); if (P.POCKETS.some(p => Math.hypot(p.x - q.x, p.y - q.y) < 5) || bs.some(z => Math.hypot(z.x - q.x, z.y - q.y) < o.gap)) continue; bs.push(q); break; } } if (bs.length === ns.length && (!o.test || o.test(bs))) return bs; } return null; }

/* what the referee would say about one shot on a table where the shooter's group is known */
function verdict(bs, sh, st) { const r = P.run(bs, sh), j = P.judge(Object.assign({ game: '8', groups: { 0: 'solid', 1: 'stripe' }, turn: 0, bs }, st), r.ev, r.bs); j.t = r.t; j.ev = r.ev; j.after = r.bs; return j; }
/* find a natural-looking shot with the ruling we want. want(j, bs) is true for a keeper */
function find(want, o) {
  o = Object.assign({ solids: [1, 3], stripes: [1, 3], eight: true, y1: 42, tries: 1500, sp: [40, 110] }, o);
  for (let k = 0; k < o.tries; k++) {
    const ns = [0].concat(shuffle(SOL).slice(0, ri(...o.solids)), shuffle(STR).slice(0, ri(...o.stripes)), o.eight ? [8] : []), bs = scatter(ns, { y1: o.y1 }); if (!bs) continue;
    const c = bs[0], st = o.st || {}, me = st.groups === null ? null : 'solid', mine = bs.filter(b => b.n && (me ? kind(b.n) === me : b.n !== 8)), aimAt = o.aim === 'other' ? bs.filter(b => kind(b.n) === 'stripe') : o.aim === 8 || !mine.length ? bs.filter(b => b.n === 8) : mine; if (!aimAt.length) continue;
    const all = P.shots(bs, aimAt.map(b => b.n)); let ang, t; if (all.length && Math.random() < .8) { t = pick(all.slice(0, 3)); ang = t.ang + (o.jit ? rnd(-o.jit, o.jit) : 0); } else { t = null; const b = pick(aimAt); ang = P.angTo(c, [b.x, b.y]) + rnd(-.1, .1); }
    const sh = { ang, sp: o.need && t ? P.needSpeed(t) * rnd(1, 1.4) : rnd(...o.sp), hit: rnd(-.25, .4) }, call = t ? { n: t.n, p: t.p } : null, j = verdict(bs, sh, Object.assign({}, st, st.usecall ? { call } : {}));
    if (j.t > (o.long || 7) || j.ev.hits.length > 7) continue; if (want(j, bs, t)) return { bs, sh, call, aim: t ? t.n : null };
  }
  return null;
}
root.MK = { rnd, ri, pick, shuffle, SOL, STR, shot, scatter, find, verdict };
if (typeof module !== 'undefined') module.exports = root.MK;
})(typeof window !== 'undefined' ? window : globalThis);
