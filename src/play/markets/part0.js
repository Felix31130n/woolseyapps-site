/* Short names for the pages used again and again in Parts 6 to 18. Page formats are in ../README.md. */
window.Z = {
  L: (part, id, t, word, scene, ask, idea, mk, pages, terms = {}, cards = [], x = {}) => BIZ.lesson({ id, part, t, word, scene, ask, idea, mk, pages, terms, cards, ...(ask ? {} : { cold: 1 }), arts: [...new Set([scene, ...pages.map(p => p.art || p.scene).filter(Boolean)])].slice(0, 3), ...x }),
  Q: (q, a, o, x = {}) => ({ k: 'pick', q, a, o, ...x }),
  TI: (q, rows, ans, ansName, why, hint, wrong = {}, x = {}) => ({ k: 'till', q, rows, ans, ansName, why, hint, wrong, ...x }),
  SO: (as, q, box, items, done, x = {}) => ({ k: 'sort', as, q, box, items, done, ...x }),
  LI: (h, t, ask, o, end, x = {}) => ({ k: 'line', h, t, ask, next: 'And then?', o, end, ...x }),
  NA: (h, r, x = {}) => ({ k: 'names', all: 1, h, r, ...x }),
  DI: (h, t, lab, vp, [from, min, max, step], f, good, at, task, end, x = {}) => ({ k: 'dial', h, t, lab, vp, from, min, max, step, f, good, at, task, end, ...x }),
  ST: (scene, h, t, x = {}) => ({ k: 'story', scene, h, t, ...x }),
  CH: (t, who, turns, end, x = {}) => ({ k: 'chat', t, who, turns, end, ...x }),
  GU: (q, o, end, x = {}) => ({ k: 'gut', q, o, end, ...x }),
  GE: (q, from, max, step, ans, near, real, hit, end, x = {}) => ({ k: 'guess', q, from, max, step, ans, near, real, hit, end, pre: '', ...x }),
  SP: (docs, asks, end, x = {}) => ({ k: 'spot', docs, asks, end, ...x }),
  TA: (asks, x) => ({ k: 'tapc', asks, ...x }),
  LV: (q, t, from, ans, near, why, end, x) => ({ k: 'level', q, t, from, ans, near, why, end, ...x }),
  RA: (q, t, top, bot, o, end, x = {}) => ({ k: 'rank', q, t, top, bot, o, end, ...x }),
  MI: (q, t, items, at, f, bad, end, x = {}) => ({ k: 'mix', q, t, items, at, f, bad, end, ...x }),
  DR: (q, t, lab, v, max, end, x = {}) => ({ k: 'draw', q, t, lab, v, max, end, ...x }),
  TK: (q, co, bid, ask, n0, ns, p0, ps, want, no, why, end, x = {}) => ({ k: 'ticket', q, co, bid, ask, n0, ns, p0, ps, want, no, why, end, ...x }),
  PA: (d, t, name, asks, end, x = {}) => ({ k: 'past', d, t, name, asks, end, ...x }),
  SE: (h, b, end, x = {}) => ({ k: 'steps', h, b, end, ...x }),
  PL: (t, asks, done, end) => ({ k: 'plan', t, asks, done, end }),
  TE: (h, t, t2, x = {}) => ({ k: 'tell', h, t, t2, go: 'Next', ...x }),
  RE: (yes, l) => ({ k: 'result', yes, l }),
  KE: (t, next, x = {}) => ({ k: 'keep', card: 1, t, next: next && '**Next:** ' + next, ...x }),
  usd: n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'), pct: (n, d = 1) => (n < 0 ? '−' : '') + Math.abs(+n.toFixed(d)) + '%'
};
/* small charts shown under a question: CF a line, KF candles. o.lv [[price, label, color]] level lines, o.x more lines [[values, color]], o.vol bars, o.lb [[index, text]], o.alt words for screen readers */
{ const F = (o, lo, hi, n, body) => { const v = o.vol, H = v ? 104 : 146, x = i => 14 + i * (302 / (n - 1 || 1)), y = q => 10 + (hi - q) / (hi - lo) * H; return `<svg class="fgx" viewBox="0 0 330 ${v ? 160 : 168}" role="img" aria-label="${o.alt || 'A price chart'}">${(o.lv || []).map(l => `<path d="M8 ${y(l[0])}H322" stroke="${l[2] || '#2f6bff'}" stroke-width="3" stroke-dasharray="8 6"/>`).join('')}${body(x, y)}${v ? v.map((q, i) => `<rect x="${x(i) - 4}" y="${154 - q * 34}" width="8" height="${q * 34}" fill="${o.vc && o.vc.includes(i) ? '#ff3d1f' : '#111'}"/>`).join('') : ''}${(o.lv || []).map(l => l[1] ? A.tx(318, y(l[0]) - 5, l[1], 16, l[2] || '#2f6bff', 'end') : '').join('')}${(o.lb || []).map(([i, t, q]) => A.tx(x(i), y(q), t, 17)).join('')}</svg>` };
  const R = (a, o) => { const z = [...a, ...(o.lv || []).map(l => l[0]), ...(o.x || []).flatMap(l => l[0].filter(v => v != null))], lo = Math.min(...z), hi = Math.max(...z), d = (hi - lo) * .09 || 1; return [lo - d, hi + d] }, P = (a, c, w, x, y) => { let on = 0; return `<path d="${a.map((v, i) => v == null ? (on = 0, '') : `${on ? 'L' : (on = 1, 'M')}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` };
  Z.CF = (a, o = {}) => () => F(o, ...R(a, o), o.n || a.length, (x, y) => P(a, '#111', 4.5, x, y) + (o.x || []).map(l => P(l[0], l[1], 4, x, y)).join(''));
  Z.KF = (a, o = {}) => () => F(o, ...R(a.flatMap(c => [c[1], c[2]]), o), a.length + 1, (x, y) => a.map(([op, h, l, c], i) => { const X = x(i + .5), w = Math.min(34, 200 / a.length), up = c >= op; return `<path d="M${X} ${y(h)}V${y(l)}" stroke="#111" stroke-width="4"/><rect x="${X - w / 2}" y="${y(Math.max(op, c))}" width="${w}" height="${Math.max(5, Math.abs(y(op) - y(c)))}" fill="${up ? '#1fbf5b' : '#ff3d1f'}" stroke="#111" stroke-width="3.5"/>` }).join(''));
  Z.avg = (a, n) => a.map((_, i) => i < n - 1 ? null : a.slice(i - n + 1, i + 1).reduce((x, y) => x + y, 0) / n);
}
/* gain or loss of an option trade against the share price: Z.PF(f, from, to, {k: strikes, u: other line}) gives a picture for a price v */
Z.PF = (f, a, b, o = {}) => v => { const n = 80, X = i => a + (b - a) * i / n, ys = [...Array(n + 1)].map((_, i) => f(X(i))), z = o.u ? [...ys, ...[...Array(n + 1)].map((_, i) => o.u(X(i)))] : ys, lo = Math.min(0, ...z), hi = Math.max(0, ...z), x = q => 14 + (q - a) / (b - a) * 302, y = q => 16 + (hi - q) / (hi - lo || 1) * 104, z0 = y(0), ln = (g, c, w, d = '') => `<path d="${[...Array(n + 1)].map((_, i) => (i ? 'L' : 'M') + x(X(i)).toFixed(1) + ' ' + y(g(X(i))).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${d}/>`, area = (s, c) => `<path d="M${x(a)} ${z0}${[...Array(n + 1)].map((_, i) => `L${x(X(i)).toFixed(1)} ${y(s > 0 ? Math.max(0, ys[i]) : Math.min(0, ys[i])).toFixed(1)}`).join('')}L${x(b)} ${z0}z" fill="${c}"/>`;
  return `<svg class="fgx" viewBox="0 0 330 150" role="img" aria-label="Gain or loss at each share price">${area(1, '#a8f0c0')}${area(-1, '#ffc2b8')}<path d="M8 ${z0}H322" stroke="#111" stroke-width="2.5"/>${(o.k || []).map(k => `<path d="M${x(k)} 12V128" stroke="#111" stroke-width="2" stroke-dasharray="5 5"/>`).join('')}${o.u ? ln(o.u, '#2f6bff', 3, 'stroke-dasharray="8 6"') : ''}${ln(f, '#111', 5)}${v == null ? '' : `<circle cx="${x(v)}" cy="${y(f(v))}" r="8" fill="${f(v) >= 0 ? '#1fbf5b' : '#ff3d1f'}" stroke="#111" stroke-width="3"/>`}${[a, ...(o.k || []), b].map((q, i, l) => i == 0 && o.k && x(o.k[0]) - x(a) < 46 ? '' : A.tx(x(q), 145, '$' + q, 16, '#111', i ? i == l.length - 1 ? 'end' : 'middle' : 'start')).join('')}</svg>` };
