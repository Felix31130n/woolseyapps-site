// King's Word: your turn. The map, the people at your table, and the cards in your hand.
(function () {
'use strict';
const K = window.K, A = K.App, snd = K.snd, main = document.getElementById('main'), P = K.P;
const n = v => Math.round(v).toLocaleString('en-US'), clone = K.clone;
Object.assign(K.COL, { stag: K.COL.alaric, rye: K.COL.maren, salt: K.COL.dario, pine: K.COL.sunniva, cross: ['#8a1f3d', '#ffd24a'], crown: K.COL.you });

// ---- the sixteen people a card can bring to your table
const person = (from, o) => Object.assign({}, P[from], { ear: 0, freck: 0, scar: 0, specs: 0, old: 0, flour: 0, hat: '', beard: '' }, o), ST = { robe: '#5b23a0', r2: '#3d1573' }, RY = { robe: '#2f8f3f', r2: '#1f6a2d' }, SA = { robe: '#0f78b8', r2: '#0a5688' }, PI = { robe: '#0b6b57', r2: '#074a3c' }, CR = { robe: '#8a1f3d', r2: '#64122a' };
Object.assign(P, {
  c_smith: person('soldier', { ...ST, skin: '#8a5534', sh: '#693b1f', hair: '#1c1418', hs: '#0f0a0c', w: 34, j: 28, front: 'crop', beard: 'big', brow: '#1c1418', collar: 'leather' }),
  c_drum: person('pim', { ...ST, skin: '#f3cdb0', sh: '#d6a582', hair: '#d8752a', hs: '#a8541a', brow: '#a8541a', front: 'mop', back: 'none', freck: 1, collar: 'plain' }),
  c_champ: person('ash', { ...ST, skin: '#c98d5e', sh: '#a56c40', hat: 'helm', collar: 'steel', scar: 1, back: 'braids', w: 30, j: 22 }),
  c_miller: person('crispin', { ...RY, skin: '#f2c9a8', sh: '#d6a27a', hat: 'cap', front: 'none', beard: 'short', hair: '#b98a4a', hs: '#8f6830', brow: '#8f6830', collar: 'apron' }),
  c_keeper: person('agnes', { ...RY, skin: '#e2b488', sh: '#bd875b', hair: '#e9e4da', hs: '#c3bcae', front: 'part', back: 'bob', brow: '#a8a090', specs: 1, old: 1, collar: 'lace' }),
  c_bee: person('maren', { ...RY, skin: '#a96b40', sh: '#844d28', hat: 'straw', hair: '#2a1a16', hs: '#1c100d', brow: '#2a1a16', back: 'curls', collar: 'plain' }),
  c_harbor: person('halvard', { ...SA, skin: '#d99a6c', sh: '#b5784b', hat: 'cap', front: 'none', back: 'none', hair: '#d9d4c8', hs: '#b3ac9c', brow: '#b3ac9c', beard: 'big', collar: 'plain', old: 1 }),
  c_lender: person('quill', { ...SA, skin: '#f3d3b8', sh: '#d7ab88', front: 'part', back: 'long', hair: '#4a2a52', hs: '#331b3a', brow: '#331b3a', specs: 1, collar: 'ruff', nose: 1 }),
  c_smug: person('dario', { ...SA, skin: '#c98d5e', sh: '#a56c40', hat: 'hood', front: 'none', back: 'none', beard: 'goatee', brow: '#1f1518', collar: 'leather', scar: 1 }),
  c_navi: person('wren', { ...SA, skin: '#6b4024', sh: '#4f2c15', hair: '#14100f', hs: '#0a0808', front: 'curls', back: 'curls', brow: '#14100f', ear: 1, collar: 'plain' }),
  c_ranger: person('sunniva', { ...PI, skin: '#9a5f38', sh: '#77431f', hat: 'hood', hair: '#1f1518', hs: '#0f0a0c', brow: '#1f1518', beard: 'short', back: 'none', front: 'none', w: 31, j: 23, collar: 'leather' }),
  c_oath: person('alaric', { ...PI, skin: '#f0c4a4', sh: '#cf9571', hat: 'circlet', hair: '#f3efe6', hs: '#c9c2b2', brow: '#a8a090', back: 'long', front: 'part', old: 1, collar: 'fur', w: 29, j: 19 }),
  c_trap: person('boy', { ...PI, skin: '#e3ae84', sh: '#bf855b', hair: '#7a4a24', hs: '#54300f', front: 'mop', back: 'none', big: 0, beard: 'short', brow: '#54300f', collar: 'fur' }),
  c_confess: person('crispin', { ...CR, skin: '#7d4a2c', sh: '#5e331b', front: 'tonsure', hair: '#2a1a16', hs: '#1c100d', brow: '#2a1a16', collar: 'cross', w: 31, j: 24 }),
  c_truth: person('heir', { ...CR, skin: '#f6d3bd', sh: '#dba98d', hair: '#1f1a24', hs: '#120f16', front: 'part', back: 'long', brow: '#1f1a24', collar: 'cross' }),
  c_choir: person('princess', { ...CR, skin: '#c98d5e', sh: '#a56c40', hair: '#3a1f12', hs: '#26130a', back: 'braid', front: 'part', brow: '#3a1f12', collar: 'ruff' })
});
// ---- the ten buildings, 64 x 64
const roof = (x, y, w, h, c, d) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#f3dfb6"/><path d="M${x + w / 2} ${y}h${w / 2}v${h}h-${w / 2}z" fill="#cfae76"/><path d="M${x - 4} ${y}L${x + w / 2} ${y - w * .5}L${x + w + 4} ${y}z" fill="${c}"/><path d="M${x + w / 2} ${y - w * .5}L${x + w + 4} ${y}h-${w / 2 + 4}z" fill="${d}"/>`, door = (x, y) => `<path d="M${x - 4} ${y}v-9a4 4 0 0 1 8 0v9z" fill="#5c2f1c"/>`;
const B = {
  forge: roof(12, 34, 34, 22, '#6b3a2a', '#4a2418') + '<path d="M40 8h9v24h-9z" fill="#8d7b74"/><path d="M42 6c-4-4 2-6 0-10M48 5c5-3 0-7 4-11" stroke="#cfd6e2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 56V44a9 9 0 0 1 18 0v12z" fill="#3a1410"/><path d="M29 38c4 6 7 8 7 13 0 3-3 5-7 5s-7-2-7-5c0-4 4-6 7-13z" fill="#ff8a1f"/><path d="M29 46c2 3 4 4 4 7 0 2-2 3-4 3s-4-1-4-3c0-2 2-4 4-7z" fill="#ffe25a"/>',
  mine: '<path d="M4 56L22 18l12 14 8-10 18 34z" fill="#9aa3b5"/><path d="M34 32l8-10 18 34H38z" fill="#6f788d"/><path d="M20 56V42h22v14z" fill="#2b1a22"/><path d="M17 40h28v5H17zM18 44h5v12h-5zM39 44h5v12h-5z" fill="#8a5226"/><path d="M24 50h13l-2 6h-9z" fill="#c5d3e6"/><path d="M26 47l4-3 4 3 1 3h-10z" fill="#5a6a86"/>',
  mill: '<path d="M23 56l4-30h11l4 30z" fill="#f3dfb6"/><path d="M33 26h5l4 30h-9z" fill="#cfae76"/><path d="M24 26l8-10 9 10z" fill="#e02c3f"/><g transform="rotate(20 32 25)"><path d="M31 25V2h9v18zM33 25h23v9H38zM33 25v23h-9V30zM31 25H8v-9h18z" fill="#fff" stroke="#8a5226" stroke-width="2"/></g><circle cx="32" cy="25" r="3.500" fill="#8a5226"/>' + door(32, 56),
  orchard: '<path d="M4 50q28-9 56 0v6H4z" fill="#6cbf3a"/><path d="M15 32h5v20h-5zM42 28h6v24h-6z" fill="#8a5226"/><circle cx="17" cy="26" r="13" fill="#3f9a3c"/><circle cx="45" cy="21" r="16" fill="#2f8f3f"/><path d="M45 5a16 16 0 0 1 0 32z" fill="#1f6a2d"/><g fill="#ff3b3b"><circle cx="12" cy="24" r="3"/><circle cx="21" cy="30" r="3"/><circle cx="20" cy="18" r="3"/><circle cx="38" cy="16" r="3"/><circle cx="50" cy="26" r="3"/><circle cx="39" cy="29" r="3"/><circle cx="50" cy="13" r="3"/></g>',
  docks: '<path d="M0 44h64v14H0z" fill="#37a5e6"/><path d="M2 50q8-5 15 0t15 0 15 0 15 0" stroke="#a5e2ff" stroke-width="3" fill="none"/>' + roof(6, 26, 24, 18, '#0f78b8', '#0a5688') + door(18, 44) + '<path d="M2 42h36v5H2zM6 46h4v10H6zM28 46h4v10h-4z" fill="#8a5226"/><path d="M40 44h20l-4 9H44z" fill="#e02c3f"/><path d="M49 18h2v26h-2z" fill="#5e2f12"/><path d="M52 20c8 4 9 13 8 20h-8z" fill="#fff"/>',
  tower: '<path d="M22 56l3-34h14l3 34z" fill="#b98a4a"/><path d="M32 22h7l3 34H32z" fill="#8a5f2c"/><path d="M18 12h28v12H18z" fill="#d8b06a"/><path d="M32 12h14v12H32z" fill="#a97e3e"/><path d="M14 13L32 1l18 12z" fill="#0b6b57"/><path d="M32 1l18 12H32z" fill="#074a3c"/><path d="M24 15h6v6h-6zM35 15h6v6h-6z" fill="#3a1410"/><path d="M25 36l14 12M39 36L25 48" stroke="#6b4420" stroke-width="3"/>',
  saw: roof(6, 34, 28, 22, '#0b6b57', '#074a3c') + door(18, 56) + '<circle cx="46" cy="42" r="13" fill="#c5d3e6"/><path d="M46 29a13 13 0 0 1 0 26z" fill="#93a9c4"/><path d="M46 26l4 5-8 0zM62 42l-5 4v-8zM30 42l5-4v8zM57 31l-1 6-5-5zM35 31l6 1-5 5z" fill="#93a9c4"/><circle cx="46" cy="42" r="3" fill="#5a6a86"/><path d="M32 52h28v6H32z" fill="#8a5226"/><circle cx="60" cy="55" r="3" fill="#e0b070"/>',
  wall: '<path d="M4 56V22l5-9 5 9v34zM15 56V18l5-9 5 9v38zM26 56V22l6-9 5 9v34zM38 56V18l6-9 5 9v38zM50 56V22l5-9 5 9v34z" fill="#c08a4a"/><path d="M10 14l4 8v34h-4zM21 10l4 8v38h-4zM33 14l4 8v34h-4zM45 10l4 8v38h-4zM56 14l4 8v34h-4z" fill="#8a5a26"/><path d="M2 30h60v5H2zM2 44h60v5H2z" fill="#6b4420"/>',
  school: roof(14, 34, 36, 22, '#8a1f3d', '#64122a') + door(32, 56) + '<path d="M18 40h7v8h-7zM39 40h7v8h-7z" fill="#37a5e6"/><path d="M27 6h10v12H27z" fill="#f3dfb6"/><path d="M25 7l7-7 7 7z" fill="#8a1f3d"/><path d="M32 8c3 1 3 4 4 7h-8c1-3 1-6 4-7z" fill="#ffc52e"/>',
  dome: '<path d="M14 28h36v28H14z" fill="#f3dfb6"/><path d="M32 28h18v28H32z" fill="#cfae76"/><path d="M16 28c0-20 32-20 32 0z" fill="#ffc52e"/><path d="M32 13c9 0 16 5 16 15H32z" fill="#c98a10"/><path d="M30 2h4v5h5v4h-5v5h-4v-5h-5V7h5z" fill="#fff"/><path d="M6 24h9v32H6zM49 24h9v32h-9z" fill="#e6cd99"/><path d="M5 24l5-12 6 12zM48 24l6-12 5 12z" fill="#8a1f3d"/><circle cx="32" cy="36" r="5" fill="#37a5e6"/>' + door(32, 56)
};
const MG = K.motif;
K.workPic = (id, s = 48) => `<svg class="mo" viewBox="0 -6 64 66" width="${s}" height="${s}" aria-hidden="true">${B[id]}</svg>`;
K.workG = (id, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="32" cy="30" r="37" fill="#fff4dc" stroke="#b3122d" stroke-width="4"/><g transform="translate(5 4) scale(.84)">${B[id]}</g></g>`;
const pic = (id, s) => { const c = K.DECK[id]; return c.ty === 'person' ? K.head('c_' + id, 1, s) : c.ty === 'work' ? K.workPic(id, s) : MG(c.art, s); };
K.cardPic = pic;
const cost = (o, s = 15) => Object.entries(o).map(([k, v]) => `<i>${K.ic(k, s)}${v}</i>`).join('') || '<i class="fr">Free</i>';
const words = o => Object.entries(o).map(([k, v]) => v + ' ' + k).join(', ');
const kd = c => `<em class="kd">${K.shield(c.h === 'crown' ? 'you' : K.HOUSE[c.h], 14)}${K.HNAME[c.h]} ${K.TYPE[c.ty].toLowerCase()}</em>`;
// a card you can hold: small in the hand, wide when you read it
K.cardMini = (g, id, i, on) => { const c = K.DECK[id], l = K.cardLock(g, id, 'now', 0), w = l && K.knows(g, 'word') && (!A.les || A.les.id === 'owe') ? K.cardLock(g, id, 'word', 0) : l, own = l.startsWith('Already'), st = own ? ' own no' : l ? (w ? ' no' : ' owe') : ''; return `<button class="kc h-${c.h} t-${c.ty}${on ? ' on' : ''}${st}" data-act="cd" data-v="${i}" aria-label="${c.n}. ${c.tx}"><span class="kp">${own ? '<i class="fr">Yours</i>' : cost(K.cost(g, id))}</span><span class="ka">${pic(id, c.ty === 'person' ? 54 : 46)}</span><b${/\S{10}/.test(c.n) ? ' class="nmL"' : ''}>${c.n}</b></button>`; };
K.cardWide = (id, extra = '', act = '', v = '', on) => { const c = K.DECK[id], T = act ? 'button' : 'div'; return `<${T} class="kw h-${c.h}${on ? ' on' : ''}" ${act ? `data-act="${act}" data-v="${v}"` : ''}><span class="kwa">${pic(id, c.ty === 'person' ? 76 : 66)}</span><span class="kwt"><b>${c.n}</b>${kd(c)}<span class="ktx">${c.tx}</span><span class="kp">${cost(K.cost(A.g, id), 17)}${K.isFree(id) ? '<i class="fr">Takes no play</i>' : ''}</span>${extra}</span></${T}>`; };

// ---- what happened, said fast and out of the way
K.toast = html => { const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = html; const f = document.getElementById('fx'); f.querySelectorAll('.toast').forEach(x => x.remove()); f.appendChild(d); setTimeout(() => d.remove(), 1700); };
const U = { pay: 'now', land: null, seat: null }, reset = () => { A.cd = null; U.land = U.seat = null; U.pay = 'now'; };
const opt = () => ({ pay: U.pay, land: U.land, seat: U.seat });
// who at the table does something because of this card
const helpers = (g, i, x) => { const id = g.hand[i], c = K.DECK[id], out = []; for (const m of g.council) { const d = K.DECK[m]; if (m === id) continue; if (d.onPlay && d.onPlay(g, c).length) out.push(m); if (x.pay === 'word' && d.onOwe) out.push(m); } return out; };
const plotBar = g => { if (!g.plot) return ''; const p = K.PLOTS[g.plot.id], h = K.plotHouse(p); return `<button class="plot${g.plot.off ? ' off' : ''}" data-act="plot">${K.head('ragna', g.plot.off ? -1 : 1, 34)}<span><b>${g.plot.off ? 'You stopped her this season' : p.t}</b>${g.plot.off ? '' : `<em>${p.k === 'foe' ? 'Stop it: a Blackpine card, or raid or talk to her' : `Stop it: ${h ? `any ${K.HNAME[h]} card, or ` : ''}a gift or ride to ${K.LORDS[p.k].land}`}</em>`}</span></button>`; };
const table = g => { const show = g.council.length || g.works.length || !g.first; if (!show) return ''; return `<button class="tbl" data-act="tb" aria-label="Your table">${[...Array(K.SEATS)].map((_, i) => { const id = g.council[i]; return id ? `<span class="st h-${K.DECK[id].h}">${K.head('c_' + id, 1, 38)}</span>` : '<span class="st em"></span>'; }).join('')}${g.works.length ? `<span class="wk">${g.works.slice(0, 5).map((w, _, a) => K.workPic(w.id, a.length < 4 ? 30 : a.length < 5 ? 23 : 18)).join('')}</span>` : ''}</button>`; };
const cheap = g => { const f = free(g); return f + Math.min(g.seals, g.hand.filter(id => !K.cardLock(g, id, 'now', 0)).length - f); };

// one play: a little card, so it never looks like the red seal of a promise
const PLAY = '<svg class="ic" viewBox="0 0 24 24" width="25" height="25" aria-hidden="true"><rect x="5" y="2" width="14" height="20" rx="3" fill="#ffc52e" stroke="#5c0720" stroke-width="2"/><path d="M8.500 15v-5l2 2 1.500-3 1.500 3 2-2v5z" fill="#5c0720"/></svg>';
const free = g => g.hand.filter(id => K.isFree(id) && !K.cardLock(g, id, 'now', 0)).length;
// what the end of the season will bring, worked out on a copy with the real rules
const ahead = (g, L) => { const q = clone(g); K.lessonTurn(L, q, A.turn); const d = K.diff(g, q).filter(x => L.nums.includes(x.k)); return d.length ? `<div class="fc"><b>When you end the season:</b>${K.chips(d, g)}</div>` : ''; };
const n0 = v => Math.round(v).toLocaleString('en-US');
// the same lands as buttons, for phones where the map would be too small to read or tap
const lands = g => `<div class="lnd">${[...K.IDS, 'redwater', ...(K.knows(g, 'foe') ? ['foe'] : [])].map(k => `<button data-act="land" data-v="${k}"${k === 'foe' ? ' class="fo"' : ''}>${k === 'redwater' ? MG('castle', 24) : k === 'foe' ? K.head('ragna', 0, 28) : K.shield(k, 24)}${k === 'redwater' ? 'Redwater' : k === 'foe' ? 'Vorland' : K.LORDS[k].land}${g.t >= 2 && K.knows(g, 'clues') && g.t < 9 && g.clues.length < 4 && !g.flags.caught && g.clueAt.includes(k) ? `<span class="gl">${K.ic('clue', 18)}</span>` : ''}</button>`).join('')}</div>`;
// ---- the screen
K.table = () => {
  const g = A.g, L = A.les; if (A.cd != null && !g.hand[A.cd]) reset(); if (A.land) return K.errand();
  const i = A.cd, id = i != null ? g.hand[i] : null, c = id && K.DECK[id], full = c && K.cardLock(g, id, U.pay, U.seat) === 'full', x = opt(), lNow = c && K.cardLock(g, id, 'now', U.seat == null && full ? 0 : U.seat), lWord = c && K.cardLock(g, id, 'word', 0), can = c && !(U.pay === 'word' ? lWord : lNow), ready = can && !(c.tgt && !U.land) && !full;
  let pv = null; if (ready) { pv = clone(g); K.playCard(pv, i, x); }
  const last = g.prom.filter(p => p.kind === 'red' && p.due <= g.t), ride = !g.errand && K.knows(g, 'ride') && (!L || L.ride);
  const tip = L ? '' : g.first ? firstTip(g, last) : !g.flags.tipk && g.t <= 1 ? '' : '';
  const head = c ? '' : `<div class="mh"><span class="sls" aria-label="${g.seals} plays left">${[...Array(Math.max(L && L.id === 'evening' ? 5 : 3, g.seals))].map((_, q) => `<i class="${q < g.seals ? '' : 'u'}">${PLAY}</i>`).join('')}</span><h2>${L ? L.turnName(g, A.turn) : g.t === 1 && g.first ? 'These are your cards' : 'Your turn'}</h2><p>${L ? L.turnText(g, A.turn) : g.t === 1 && g.first ? 'Tap one to read it. Each card you play takes one of your three plays.' : ride ? (g.seals ? `Play up to ${g.seals} card${g.seals > 1 ? 's' : ''}, and ride to one land.` : 'You can still ride to one land.') : g.seals && g.hand.length ? `Play up to ${g.seals} more card${g.seals > 1 ? 's' : ''}.` : 'Your plays are used. End the season.'}</p>${L ? ahead(g, L) : ''}</div>`;
  K.show('move', `${c ? '' : plotBar(g)}<div class="mapw${c ? ' sm' : ''}${c ? ' nt' : ''}">${K.map(g, c && c.tgt ? U.land : null, pv, c && c.tgt)}</div>${c || L ? '' : lands(g)}${head}${tip}
  ${c ? `<div class="sheet cdS">${K.cardWide(id)}<button class="ib x cx" data-act="uncd" aria-label="Put the card back">✕</button>
    ${c.tgt ? `<p class="ask">Which land?</p><div class="tg">${K.IDS.filter(k => !g.rev[k]).map(k => `<button class="${U.land === k ? 'on' : ''}" data-act="land" data-v="${k}">${K.shield(k, 24)}<span>${K.LORDS[k].land}${!g.first || g.flags.six ? `<em>${K.short(k)} ${g.loy[k]}</em>` : ''}</span></button>`).join('')}</div>` : ''}
    ${full ? `<p class="ask">Your table is full. Who gives up a chair?</p><div class="tg">${g.council.map((m, q) => `<button class="${U.seat === q ? 'on' : ''}" data-act="seat" data-v="${q}">${K.head('c_' + m, 0, 30)}<span>${K.DECK[m].n}</span></button>`).join('')}</div>` : ''}
    ${pv ? `<div class="res2">${helpers(g, i, x).map(m => `<span class="hp h-${K.DECK[m].h}">${K.head('c_' + m, 1, 28)}${K.DECK[m].n} helps</span>`).join('')}<span class="cs">${K.chips(K.diff(g, pv), g)}</span></div>` : ''}
    ${Object.keys(c.c).length && K.knows(g, 'word') && (!L || L.id === 'owe') ? `<div class="pays"><button class="${U.pay === 'now' && (!lNow || lNow === 'full') ? 'on' : ''}" data-act="pay" data-v="now"><b>Pay now</b><span>${lNow && lNow !== 'full' ? lNow : words(K.cost(g, id))}</span></button><button class="${U.pay === 'word' ? 'on' : ''}" data-act="pay" data-v="word"><b>Pay with your word</b><span>${lWord && lWord !== 'full' ? lWord : words(Object.fromEntries(K.owedCost(id, g))) + `, due when ${K.SEASONS[(g.t + 2) % 4].toLowerCase()} begins`}</span></button></div>` : ''}</div>`
    : `${table(g)}<div class="hand${g.hand.length > 5 ? ' many' : ''}" style="--n:${Math.max(5, g.hand.length)}">${g.hand.map((h, q) => K.cardMini(g, h, q)).join('') || '<p class="none">Your hand is empty.</p>'}</div>`}`,
  c ? K.btn(ready ? 'Play it' : !can ? (U.pay === 'word' ? 'You can’t promise this' : lNow && !lWord && (!L || L.id === 'owe') && K.knows(g, 'word') ? 'Tap how you will pay' : lNow || 'You can’t play this') : full ? 'Tap who leaves' : 'Tap a land', 'cplay', 'gold seal', '', !ready)
    : K.btn(`End the season${(() => { const p = [ride ? 'you can still ride' : '', cheap(g) ? `${cheap(g)} card${cheap(g) > 1 ? 's' : ''} you can play` : ''].filter(Boolean); return p.length && !(g.first && g.t < 2) ? `<small>${p.join(', ')}</small>` : ''; })()}`, 'rest', cheap(g) || ride ? 'line' : 'gold') + (L || (g.first && g.t < 2) ? '' : K.btn('Ask Tibbs', 'ask', 'line sm3')));
  if (pv) K.hud(pv);
};
function firstTip(g, last) {
  const T = (id, t) => { if (g.flags['tip' + id]) return ''; A.tip = id; return `<div class="tip">${K.head('tibbs', 1, 38)}<p>${t}</p></div>`; }; A.tip = '';
  if (last.length) return ''; if (g.t >= 7) g.flags.six = 1;
  return g.t === 2 ? T('r', '<b>New: ride out.</b> Tap a land on the map. You can ride to one land each season.') : g.t === 4 ? T('t', '<b>New: timber and iron.</b> The forest and the forges make them. Some cards cost them.') : g.t >= 5 && !g.flags.tipc ? (g.flags.six = 1, T('c', '<b>New: approval.</b> The six numbers up top are how much each lord likes you, out of 100. At 50 a lord sends every fighter, at 35 only half.')) : g.t >= 6 ? T('e', '<b>New: Queen Ragna’s plan.</b> Stop it, or tap Vorland to raid her or talk peace.') : '';
}
const tipped = () => { if (A.tip && !A.les) A.g.flags['tip' + A.tip] = 1; };
// a new card for the deck at the end of each season
K.offer = () => {
  const g = A.g, own = K.deckAll(g).length; if (!g.offer) { K.makeOffer(g); K.save(); } if (!g.offer.length) return done(null);
  K.show('offer', `<div class="say top"><h2>Take one new card</h2><p>It goes straight into your hand for this new season. A lord with more approval of you sends better cards.</p></div><div class="ofs">${g.offer.map(id => K.cardWide(id, '', 'of', id, A.sel === id)).join('')}</div>`, K.btn(A.sel ? `Take the ${K.DECK[A.sel].n}` : 'Tap a card', 'oftake', 'gold seal', '', !A.sel) + (own > 7 ? K.btn('Throw one out instead', 'ofburn', 'line sm2') : ''));
};
const done = id => { K.takeCard(A.g, id); A.sel = null; K.seasonGo(); };
const listed = g => { const all = K.deckAll(g), c = {}; all.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((a, b) => K.DECK[a[0]].h.localeCompare(K.DECK[b[0]].h)); };
Object.assign(K.ACT, {
  cd: v => { reset(); A.cd = +v; snd('pick'); tipped(); K.table(); }, uncd: () => { reset(); K.table(); }, seat: v => { U.seat = +v; snd('pick'); K.table(); },
  pay: v => { U.pay = v; snd('pick'); K.table(); },
  cplay: () => { const g = A.g, i = A.cd, id = g.hand[i]; if (!id) return; const c = K.DECK[id], b = clone(g), hp = helpers(g, i, opt()); K.playCard(g, i, opt()); snd(c.ty === 'deed' ? 'seal' : 'good'); reset(); A.played = Date.now(); K.save(); K.table(); K.toast(`<b>${c.n}</b><span class="cs">${K.chips(K.diff(b, g), g)}</span>${hp.length ? `<em>${hp.map(m => K.DECK[m].n).join(' and ')} helped</em>` : ''}`); },
  tb: () => { const g = A.g; K.pop(`<h2>Your table</h2><p>People here work for you every season. You have ${K.SEATS} chairs.</p>${g.council.map(id => K.cardWide(id)).join('') || '<p class="none">Nobody yet. Play a person card.</p>'}${g.works.length ? `<h3>Your buildings</h3>${g.works.map(w => K.cardWide(w.id)).join('')}` : ''}`); },
  plot: () => { const g = A.g, p = K.PLOTS[g.plot.id], h = K.plotHouse(p); K.pop(`<div class="hw">${K.head('ragna', 0, 80)}<p><b>${p.t}.</b> She says so out loud. She wants you to worry.</p></div><p>When the season ends:</p><span class="cs">${K.chips(K.preview(g, p.ops), g)}</span><p><b>${g.plot.off ? 'You already stopped it.' : 'Any one of these stops it:'}</b></p>${g.plot.off ? '' : `${h ? `<div class="wr">${K.shield(K.HOUSE[h], 26)}<span>Play any ${K.HNAME[h]} card</span></div>` : ''}<div class="wr">${MG('horse', 26)}<span>${p.k === 'foe' ? 'Raid or talk at' : 'Ride to'} ${p.k === 'foe' ? 'Vorland' : K.LORDS[p.k].land}</span></div>${p.k === 'foe' ? '' : `<div class="wr">${MG('cup', 26)}<span>Send a Royal Gift there</span></div>`}`}`); },
  deck: () => { const g = A.g; K.pop(`<h2>Your ${K.deckAll(g).length} cards</h2><p>You draw ${K.handSize(g)} every season. When the pile runs out, used cards are shuffled back in.</p>${listed(g).map(([id, q]) => K.cardWide(id, q > 1 ? `<em>You have ${q}</em>` : '')).join('')}`); },
  of: v => { A.sel = v; snd('pick'); const y = main.scrollTop; K.offer(); main.scrollTop = y; }, oftake: () => { if (!A.sel) return; snd('seal'); done(A.sel); },
  ofburn: () => K.pop(`<h2>Throw one card out</h2><p>Fewer weak cards means you see your best ones more often. You won’t get a new card this season.</p>${listed(A.g).map(([id, q]) => K.cardWide(id, q > 1 ? `<em>You have ${q}</em>` : '', 'burn', id, A.burn === id)).join('')}${A.burn ? K.btn(`Throw out ${K.DECK[A.burn].n}`, 'burn2', 'red') : ''}`, 'Keep them all'),
  burn: v => { A.burn = v; snd('pick'); const y = document.getElementById('popIn').scrollTop; K.ACT.ofburn(); document.getElementById('popIn').scrollTop = A.burn ? 1e6 : y; }, burn2: () => { const v = A.burn; A.burn = null; K.unpop(); K.dropCard(A.g, v); snd('bad'); A.sel = null; K.seasonGo(); }
});
const land0 = K.ACT.land; K.ACT.land = v => { if (A.scr !== 'move') return; if (A.cd != null) { const c = K.DECK[A.g.hand[A.cd]]; if (!c.tgt || !K.LORDS[v] || A.g.rev[v]) return; U.land = v; snd('pick'); return K.table(); } if (A.les && (!A.les.ride || !K.LORDS[v])) return; if (!K.knows(A.g, 'ride')) return K.toast('<b>You can ride to a land from autumn on</b>'); if (A.g.errand) { snd('bad'); return K.toast('<b>You already rode out this season</b>'); } tipped(); land0(v); };
K.tableBack = () => { if (A.scr === 'move' && A.cd != null) { reset(); K.table(); return true; } return false; };
K.tableReset = reset;
})();
