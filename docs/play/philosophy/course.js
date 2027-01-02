/* Parts 7 on: lessons are plain data (data/*.js), pictures are small pieces of SVG with color words. This file turns both into
   the page types of book.js. Picture names: scene:x, flap:x, solo:person, bust:person. Color words: INK YEL CORAL TEAL ... below. */
{ const HEX = { INK: A.K, YEL: A.Y, CORAL: A.C, TEAL: A.T, WHITE: '#fff', PEACH: A.P, DTEAL: A.D, BRICK: A.B, PALE: A.L, CREAM: A.O, PLUM: A.V }, col = v => HEX[v] || v;
  const at = (t, k, d) => { const x = new RegExp('\\b' + k + '="([^"]*)"').exec(t); return x ? x[1] : d }, inner = h => h.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const colors = s => s.replace(/(fill|stroke)="([A-Z]+)"/g, (m, a, w) => HEX[w] ? `${a}="${HEX[w]}"` : m);
  const place = t => `transform="translate(${at(t, 'x', 0)} ${at(t, 'y', 0)}) scale(${at(t, 'k', 1)})"`;
  const draw = s => colors(s.replace(/<use-person [^>]*?\/>(<\/use-person>)?/g, t => A.stand({ ...A.WHO[at(t, 'key')], arm: at(t, 'arm', '') || undefined }, +at(t, 'x', 80), +at(t, 'y', 222), +at(t, 'k', 1), at(t, 'flip') == '1'))
    .replace(/<use-head [^>]*?\/>(<\/use-head>)?/g, t => `<g ${place(t)}>${inner(A.bust(A.WHO[at(t, 'key')]))}</g>`)
    .replace(/<use-(scene|flap) [^>]*?\/>(<\/use-\1>)?/g, (t, k) => `<g ${place(t)}>${inner((k == 'scene' ? A.X : A.fig)[at(t, 'name')]())}</g>`)
    .replace(/<words ([^>]*)>([^<]*)<\/words>/g, (m, t, w) => A.tx(+at(t, 'x', 0), +at(t, 'y', 0), w, +at(t, 'size', 18), col(at(t, 'fill', 'INK')))));
  BOOK.people = o => Object.keys(o).forEach(k => { const q = o[k]; ['robe', 'sash', 'bc', 'hc', 'skin'].forEach(f => { if (q[f]) q[f] = col(q[f]); else delete q[f] }); if (q.extra) q.extra = colors(q.extra); if (!q.hat) delete q.hat; A.WHO[k] = q });
  BOOK.pictures = o => Object.keys(o).forEach(n => { const [kind, label, svg] = o[n]; kind == 'scene' ? A.X[n] = () => A.S(draw(svg), label) : A.fig[n] = () => A.F(draw(svg), label) });
  const pic = n => { if (!n) return; const i = n.indexOf(':'), k = n.slice(0, i), v = n.slice(i + 1); const miss = () => { console.error('no picture ' + n); return A.X.lens() }; return k == 'scene' ? () => A.X[v] ? A.X[v]() : miss() : k == 'flap' ? () => A.fig[v] ? A.fig[v]() : miss() : !A.WHO[v] ? miss : k == 'solo' ? () => A.X.solo(v, 'out') : () => A.bust(A.WHO[v]) };
  const sc = b => [b.place, b.mood, pic(b.pic)];
  /* the same mixed-up order every time, so a page looks alike on every visit */
  const mix = (a, seed) => { let z = seed * 7919 % 2147483647 || 7; const o = a.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { z = z * 16807 % 2147483647; const j = z % (i + 1);[o[i], o[j]] = [o[j], o[i]] } return o };
  const VD = { good: 'ok', wrong: 'no', strong: 'hard', open: 'my' };
  const page = { tell: p => ({ k: 'tell', h: p.h, t: p.t, fig: pic(p.fig) }), scene: p => ({ k: 'tell', scene: sc(p.back), h: p.h, t: p.t }),
    flaps: p => ({ k: 'flaps', h: p.h, t: p.t, f: Object.fromEntries(p.f.map(f => [f.key, [pic(f.fig), f.t]])), end: p.end }),
    sort: (p, n) => ({ k: 'sort', q: p.q, box: p.box, items: p.items.map(i => [i.t, i.box, i.hint, i.short]), done: p.done }),
    pick: (p, n) => { const o = mix(p.o, n).map(x => x[0]); return { k: 'pick', q: p.q, lead: p.lead, a: o.findIndex(x => x.right), o: o.map(x => [x.t, x.reply]) } },
    line: p => ({ k: 'line', q: p.q, lead: p.lead, a: p.o.findIndex(x => x.right), l: p.o.map(x => [x.t, x.reply]) }),
    order: (p, n) => { let m = mix(p.l, n).map(x => x[1]); if (m.every((x, i) => x == i)) m = [...m.slice(1), m[0]]; return { k: 'order', q: p.q, l: p.l, mix: m, done: p.done, why: Object.fromEntries(p.hints.map((h, i) => [i, h])) } },
    quote: p => ({ k: 'quote', scene: sc(p.back), q: p.q, src: p.src, plain: p.plain }), read: p => ({ k: 'read', h: p.h, l: p.l.map(x => [x.orig, x.plain]), src: p.src }),
    split: p => ({ k: 'split', lead: p.lead, q: p.q, o: p.o.map(o => [o.title, pic(o.pic), o.ink, o.but]), end: p.end }),
    stair: p => ({ k: 'stair', q: p.q, p: p.p, c: p.c, r: p.r.map(r => r.t), v: p.r.map(r => VD[r.v]) }),
    debate: p => ({ k: 'debate', h: p.h, a: pic('bust:' + p.who), b: pic('bust:' + p.back_who), obj: p.obj, rep: p.rep, end: p.end }),
    steps: p => ({ k: 'toy', toy: 'steps', move: s => 'n:' + ((s.n || 0) + 1), scene: [p.back.place, p.back.mood], pics: p.s.map(x => pic(x.pic)), steps: p.s.map(x => [x.h, x.t, x.button]) }),
    choose: p => ({ k: 'toy', toy: 'choose', all: p.o.length, move: s => 'side:' + p.o.findIndex((_, i) => !s['x' + i]), scene: [p.back.place, p.back.mood], h: p.h, t: p.t, pic: pic(p.back.pic), pics: p.o.map(o => pic(o.pic)), o: p.o.map(o => [o.label, o.t, o.h]) }) };
  const near = BOOK.near = {};
  BOOK.write = d => { let n = 0; const num = d.n * 31; const pages = d.pages.map(p => { const q = page[p.k](p, num + ++n * 13); if (p.back_to) q.back = p.back_to; return q });
    if (d.final) return BOOK.lesson({ id: d.id, part: d.part, t: d.t, where: 1, sub: d.sub, scene: sc(d.scene), arts: d.arts.map(pic), pages: [...pages, { k: 'result', h: d.result.h, l: d.result.l, next: d.result.next }], cards: [] });
    near[d.id] = d.gut.o.map(o => o.near);
    BOOK.lesson({ id: d.id, part: d.part, t: d.t, ...(d.extra ? { where: `Part ${d.part}, lesson §${d.id}§. An extra lesson.` } : {}), scene: sc(d.scene), arts: d.arts.map(pic),
      pages: [{ k: 'gut', q: d.gut.q, note: d.gut.note || undefined, scene: sc(d.gut.back), o: d.gut.o.map(o => [o.label, o.saved]) }, ...pages, { k: 'write', h: d.write.h, q: d.write.q, stem: d.write.stem, good: d.write.good }, { k: 'mine', ask: d.mine.ask, next: d.mine.next }],
      terms: Object.fromEntries(d.terms.map(t => [t.key || t.word, t.meaning])), cards: d.cards.map(c => [c.q, c.a]) });
    BOOK.ideas({ [d.id]: [d.sub_question, d.idea] }) };
}
