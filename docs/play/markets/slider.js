/* Pages where the player slides until something happens (dial, market). Each one shows, in the same order:
   the question, lit up (p.q); what to do (p.how); the slider; a live line that says if they are there yet; and a way out ("Show me the answer").
   GOALS['lesson id:page index from 0'] = { q, how, t, lab, f, good, at, end } overrides the page. It loads after clear.js. Same fix as Tycoon's (business/book-clear-test). */
window.SLIDE = {
  ask: p => `<p class="ask1">${p.q}</p>`,
  q: p => SLIDE.ask(p) + `<p class="how">${p.how || 'Move the slider until you find it.'}</p>`,
  /* ok: this spot answers the question. at: a right spot. v: now. moved: has the player touched it yet? */
  live: (ok, v, at, moved) => `<p class="lv ${ok ? 'y' : ''}" id="lv" role="status">${ok ? '<b>That’s it!</b>' : !moved ? 'Not there yet.' : `Not there yet. Go <b>${v < at ? 'right →' : '← left'}</b>`}</p>`,
  /* a title that asks something would be a second question, and with large text there's no room for a title: the question matters more */
  h: h => /\?<\/h2>$/.test(h) || innerHeight < 700 && window.__test && __test.S().set.big ? '' : h,
  skip: '<button class="op skp" data-a="sk">Show me the answer</button>',
  paint: (el, ok, v, at) => { const n = el.querySelector('#lv'); if (n) n.outerHTML = SLIDE.live(ok, v, at, 1) }
};
window.GOALS = {"dilute:0":{"q":"How many new shares cut your slice in half?","how":"Slide until “Your slice” is 5%. It’s 10% now."},"early:1":{"q":"At what age must you start to end with over $500,000?","how":"Slide until “At 65 you have” is above $500,000.","good":v => v <= 25},"fifty:1":{"q":"After which loss must your money double to get back to $100?","how":"Slide until you need +100%."},"book:0":{"q":"At which price can the most shares be traded?","how":"Slide until no shares are left over."}};
window.GOALMISS = [];
for (const k in GOALS) { const [id, i] = k.split(':'), l = BIZ.all.find(l => l.id == id), p = l && l.pages[+i]; p && ['dial', 'market'].includes(p.k) ? Object.assign(p, GOALS[k]) : GOALMISS.push(k) }
BIZ.all.forEach(l => l.pages.forEach((p, i) => { if (['dial', 'market'].includes(p.k) && !p.q) GOALMISS.push('no question ' + l.id + ':' + i) }));
if (BIZ.all.find(l => l.id == 'melt').pages[0]) { /* the dot that follows the slider on the melting option was too small to see */ const p = BIZ.all.find(l => l.id == 'melt').pages[0], f = p.fig; p.fig = v => f(v).replace(/(<text[^>]*?)font-size="[^"]*"([^>]*>●)/, '$1font-size="44" fill="#c4200f" dominant-baseline="central"$2') }
