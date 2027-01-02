// The things that follow you around: big projects, the rival's boss, and the four people who work for you.
(function (root) {
'use strict';
const G = root.CO, clamp = G.clamp, R = G.REGIONS, L = (q, p, good, bad, gt, bt) => ['later', q, p, good, bad, gt, bt];
// ---------- big projects. [id, name, what it is, what a success brings, the door it opens: title, text, choices]
const P = (id, n, what, gain, ...door) => ({ id, n, what, gain, door });
G.PROJ = {
  drinks: [
    P('sleep', 'a drink that helps you sleep', 'No caffeine, no sugar. People drink it at bedtime.', [['prod', 8], ['shall', .5]], 'Doctors have started to notice', 'Hospitals ask if patients can have our sleep drink.', [['Sell it to hospitals', [['pay', .12], ['brand', 5], ['eff', .03]]], ['Put it in every corner store', [['pay', .16], ['shall', .5]]]]),
    P('home', 'a home soda machine', 'A small machine on the kitchen counter. People buy the pods from us forever.', [['eff', .14], ['mom', .02]], 'Copies of our pods are everywhere', 'They fit our home machine and cost half as much.', [['Lock the machine to our pods', [['eff', .1], ['brand', -4]]], ['Let anyone make pods, for a fee', [['eff', .03], ['brand', 3], ['shall', .15]]]]),
    P('green', 'a bottle that melts into soil', 'It looks like plastic. A garden eats it in six weeks.', [['brand', 13], ['shall', .25]], 'Everyone wants our bottle', 'Eleven other companies want to buy the bottle that melts.', [['Sell it to all of them', [['get', .5], ['eff', .03]]], ['Keep it. Only we get to be clean', [['brand', 6], ['shall', .2]]]]),
    P('bars', 'our own chain of drink bars', 'Bright little shops on 3,000 corners.', [['mom', .035], ['brand', 5]], 'The drink bars are packed', 'Lines run out the door. Restaurants that sell our drinks are angry.', [['Open 3,000 more', [['pay', .35], ['mom', .03], ['shall', -.1]]], ['Let the restaurants run them', [['get', .3], ['eff', .03]]]]),
    P('energy', 'a drink for gamers', 'Fast, sour, bright blue. Kids will love it. Parents will not.', [['shall', .8]], 'A gamer passed out', 'Twelve of our gamer drinks in one night. It is on every screen.', [['Put a warning on the can', [['shall', -.15], ['brand', 5]]], ['Make a softer version', [['pay', .14], ['prod', 4], ['brand', 2]]]])],
  tech: [
    P('glasses', 'glasses with a screen in them', 'Maps, messages and faces, right in front of your eyes.', [['prod', 11], ['mom', .02]], 'People wear our glasses everywhere', 'Even in the bathroom. Some cafes have banned them.', [['Add a light that shows they are on', [['pay', .08], ['brand', 6]]], ['Open a store for glasses apps', [['pay', .12], ['eff', .07], ['brand', -2]]]]),
    P('robot', 'a robot for the home', 'It folds laundry. Slowly, but it folds laundry.', [['prod', 8], ['shall', .45]], 'The home robots want an upgrade', 'Owners would pay every month to teach their robot new tricks.', [['Sell new tricks every month', [['eff', .08], ['brand', -3]]], ['Give the tricks away', [['brand', 7], ['shall', .3]]]]),
    P('chip', 'our own computer chip', 'No more waiting in line for someone else\'s chips.', [['eff', .16], ['prod', 3]], '{R} wants to buy our chips', 'Ours are faster than theirs, and they know it.', [['Sell to them at a high price', [['get', .7], ['rv', [['prod', 4]]]]], ['Never. Keep the lead', [['prod', 5], ['shall', .2]]]]),
    P('ring', 'a ring that tracks your health', 'It can tell you are getting sick before you can.', [['brand', 9], ['shall', .35]], 'The ring knows too much', 'An insurance giant offers a fortune for what the rings know.', [['Sell the data', [['get', .9], ['heat', 14], ['brand', -6]], { shady: 1 }], ['Keep it private and say so', [['brand', 8]]]]),
    P('brain', 'an AI that runs a whole office', 'It books, writes, pays and plans. It never asks for a raise.', [['eff', .1], ['prod', 6]], 'Our AI is ready to run other companies', 'Half of Wall Street wants to rent it. Some say it is too smart.', [['Rent it to everyone', [['pay', .15], ['eff', .09], ['heat', 6]]], ['Rent it slowly, with rules', [['eff', .04], ['brand', 5]]]])],
  cars: [
    P('cheap', 'an electric car for $20,000', 'Small, plain, and cheaper than anything {R} makes.', [['shall', .9]], 'There is a year-long wait for the cheap car', 'People are selling their place in line.', [['Build a second factory', [['pay', .35], ['shall', .6], ['mom', .015]]], ['Raise the price a little', [['eff', .07], ['brand', -4]]]]),
    P('auto', 'a truck that drives itself', 'It hauls goods all night and never gets sleepy.', [['prod', 9], ['eff', .06]], 'Shipping companies want 40,000 of our trucks', 'The drivers they would replace are outside our gate.', [['Fill the whole order', [['get', .6], ['brand', -6], ['shall', .2]]], ['Sell trucks that still need a driver', [['brand', 6], ['shall', .25]]]]),
    P('cell', 'a battery that charges in five minutes', 'Our lab has one that works. Now make a million.', [['prod', 12]], 'The whole industry wants our battery', '{R} asks for it too, very politely.', [['Sell it to everyone', [['get', .8], ['eff', .04], ['rv', [['prod', 5]]]]], ['Keep it for our own cars', [['shall', .5], ['prod', 3]]]]),
    P('fly', 'a flying taxi', 'Four seats, eight fans, no road.', [['brand', 9], ['mom', .03]], 'A city wants flying taxis by summer', 'They will build the pads. We bring the taxis.', [['Say yes and rush', [['pay', .2], L(3, .6, [['mom', .03], ['brand', 5]], [['brand', -8]], 'Flying taxis cross the city every minute', 'A flying taxi landed on a bus')]], ['Start with one route', [['pay', .08], ['brand', 4]]]]),
    P('club', 'cars you rent by the month', 'One price for the car, the repairs and the insurance.', [['eff', .12], ['brand', 3]], 'Renters want to swap cars every season', 'A truck for winter, an open top for summer.', [['Let them swap', [['pay', .14], ['brand', 6], ['shall', .25]]], ['Charge a fee to swap', [['eff', .06], ['brand', -2]]]])],
  stores: [
    P('auto', 'stores with no checkout', 'Pick it up and walk out. The cameras do the rest.', [['eff', .15], ['brand', 2]], 'Other stores want our no-checkout cameras', 'They would pay us for every shopper who walks out.', [['Rent it to them', [['eff', .06], ['rv', [['eff', .02]]]]], ['Keep it and open more stores', [['pay', .22], ['shall', .45]]]]),
    P('bots', 'warehouses run by robots', 'Orders leave in nine minutes.', [['eff', .14], ['prod', 4]], 'The robots can pack for others too', 'Thousands of small shops would pay us to ship their boxes.', [['Ship for everyone', [['pay', .15], ['eff', .05], ['mom', .015]]], ['Only ship our own', [['prod', 5], ['brand', 3]]]]),
    P('clinic', 'health clinics in our stores', 'See a nurse, get your pills, buy your bread.', [['brand', 8], ['shall', .45]], 'Our clinics are saving small towns', 'In 200 towns, we are the only doctor left.', [['Open 500 more clinics', [['pay', .28], ['brand', 8], ['shall', .25]]], ['Charge a little more', [['eff', .06], ['brand', -5]]]]),
    P('drone', 'delivery by drone', 'Toothpaste from the sky in 12 minutes.', [['prod', 9], ['shall', .3]], 'The drones are loud', 'Whole streets sign a letter. Dogs are losing their minds.', [['Build quiet drones', [['pay', .18], ['brand', 5], ['prod', 3]]], ['Fly only at lunch', [['shall', -.08], ['brand', 4]]]]),
    P('farm', 'our own farms', 'Grow it, pick it, sell it. Nobody in the middle.', [['eff', .16]], 'A bad harvest is coming', 'Our own farms are safe. {R} will run short in weeks.', [['Sell them our food at a high price', [['get', .6], ['rv', [['eff', -.02]]]]], ['Keep shelves full and win their shoppers', [['shall', .55]]]])],
  air: [
    P('beds', 'beds in the cheap seats', 'Lie flat for the price of a normal ticket.', [['brand', 8], ['shall', .45]], 'Every flight with beds is full', 'People book our cheap beds a year ahead.', [['Put beds in every plane', [['pay', .3], ['shall', .5], ['brand', 3]]], ['Raise the price of a bed', [['eff', .07], ['brand', -3]]]]),
    P('fuel', 'fuel made from trash', 'It burns clean, and nobody else has it.', [['eff', .15], ['brand', 3]], 'Everyone wants our trash fuel', 'Oil just jumped. We are the only airline smiling.', [['Sell fuel to other airlines', [['get', .7], ['rv', [['eff', .02]]]]], ['Cut fares while they cannot', [['shall', .6], ['eff', -.01]]]]),
    P('fast', 'a plane faster than sound', 'New York to London in three hours.', [['prod', 11], ['brand', 5]], 'Kings and pop stars fly our fast plane', 'The towns under it hear a bang every morning.', [['Fly it only over the sea', [['brand', 5], ['eff', .02]]], ['Pay the towns and fly everywhere', [['pay', .16], ['shall', .4], ['brand', -2]]]]),
    P('app', 'one app for the whole trip', 'Flight, car, hotel, taxi. One tap.', [['eff', .1], ['mom', .02]], 'The trip app sells more hotels than flights', 'The hotels want better spots in our app, and they will pay.', [['Sell the top spots', [['eff', .08], ['brand', -4]]], ['Keep it honest', [['brand', 6], ['shall', .15]]]]),
    P('hub', 'our own giant airport', 'No more waiting for a gate.', [['shall', .6], ['prod', 3]], 'Our airport has room to spare', '{R} asks to rent ten gates.', [['Rent them the gates', [['get', .5], ['eff', .03], ['rv', [['shall', .2]]]]], ['Fill them with our own flights', [['pay', .18], ['shall', .45]]]])],
  shows: [
    P('choose', 'shows where you pick the ending', 'Did she open the door? You decide.', [['prod', 9], ['brand', 3]], 'Ten million people picked the same ending', 'Fans want the hero of the pick-the-ending show back.', [['Make a big film of it', [['pay', .25], L(3, .65, [['brand', 8], ['shall', .3]], [['brand', -3]], 'The film the fans picked is a smash', 'The fans hated the film they picked')]], ['Make a cheap second season', [['pay', .08], ['eff', .03], ['prod', 2]]]]),
    P('game', 'video games of our biggest hits', 'Play as the hero of the show you just watched.', [['eff', .12], ['shall', .3]], 'Our game is bigger than the show', 'Players will pay for new costumes, every week, forever.', [['Sell costumes', [['eff', .09], ['brand', -4]]], ['Sell the game once, at a fair price', [['brand', 6], ['eff', .02]]]]),
    P('park', 'a theme park that floats', 'A ship with a castle, a jungle and nine slides.', [['mom', .035], ['brand', 5]], 'The floating park is booked for two years', 'Three countries want one of their own.', [['Build three more', [['pay', .4], ['mom', .035]]], ['Raise the ticket price', [['eff', .07], ['brand', -3]]]]),
    P('live', 'live sports all year', 'Every big match, only here.', [['shall', .85]], 'The league wants more money for its matches', 'Our viewers would leave without them.', [['Pay up', [['pay', .24], ['shall', .25]]], ['Start our own league', [['pay', .2], L(4, .55, [['eff', .08], ['brand', 5]], [['shall', -.3]], 'Our own league is a hit', 'Nobody watched our own league')]]]),
    P('ai', 'an AI that draws whole films', 'A film a week, with a tiny crew.', [['eff', .17], ['team', -5]], 'An AI film won a big prize', 'The human directors walked out of the room.', [['Make 50 more', [['eff', .07], ['team', -8]]], ['Pair every AI with a real director', [['pay', .1], ['prod', 6], ['team', 4]]]])] };
G.projOf = (g, id) => G.PROJ[g.ind].find(p => p.id === id);
const COST = .032, SPEED = 9;
G.betCost = (g, b) => COST * G.unit(g.me) * (b && b.fast ? 1.7 : 1);
G.betSpeed = (g, b) => SPEED * (b && b.fast ? 1.6 : 1) * (g.staff.ops.good === 'fast' ? 1 + .35 * G.help(g.staff.ops) : 1) * (.8 + g.me.team / 250);
G.betGain = (g, b) => b.beat ? half(G.projOf(g, b.id).gain) : G.projOf(g, b.id).gain;
const half = ops => ops.map(x => [x[0], x[1] * .5]);
const grow = (ops, z) => ops.map(x => [x[0], x[1] * z]);
const FAIL = [['brand', -5], ['sent', -.18], ['team', -3]];
const left = g => G.PROJ[g.ind].filter(p => !g.gone.includes(p.id) && ((g.shown || {})[p.id] || 0) < 2).sort((a, b) => ((g.shown || {})[a.id] || 0) - ((g.shown || {})[b.id] || 0));
// size: 1 = the normal launch, bigger wins and loses more, smaller less
G.launchOps = (g, b, z = 1) => { const p = G.projOf(g, b.id), H = 4; return [['launch', b.id], ...(z > 1 ? [['pay', .16]] : []), L(1, Math.round(Math.min(b.r, 90) / 10) / 10, grow(G.capped(g, G.betGain(g, b), H, b.beat ? .06 : .13, .06), z).concat([['opened', b.id]]), grow(G.capped(g, FAIL, H, .1, .06), z > 1 ? z * 1.25 : z), `${cap(p.n)} is a hit`, `${cap(p.n)} flopped`)]; };
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- the rival's boss
G.BOSS = {
  slash: { n: 'The Price Cutter', s: 'Cuts prices anywhere to win.', beat: 'Give buyers a reason to stay', beatS: 'Works on a boss who cuts prices', c: 'loyal' },
  copy: { n: 'The Copycat', s: 'Waits for you to try something, then makes it cheaper.', beat: 'Keep our new ideas secret', beatS: 'Works on a boss who copies', c: 'secret' },
  buy: { n: 'The Collector', s: 'Buys up every small company in sight.', beat: 'Get to the small companies first', beatS: 'Works on a boss who buys companies', c: 'first' },
  dirty: { n: 'The Mudslinger', s: 'Spreads rumors and plays dirty.', beat: 'Catch them in the act', beatS: 'Works on a boss who plays dirty', c: 'watch' } };
const KIND = Object.keys(G.BOSS);
function bossMove(g, D) {
  const k = g.rnd() < .8 ? g.boss : KIND[Math.floor(g.rnd() * 4)], good = g.stance === k, dmg = D.rv * (good ? .25 : 1) * (g.staff.law.good === 'reads' ? 1 - .3 * G.help(g.staff.law) : 1), r = Math.max(0, R.map((x, i) => i).filter(i => g.me.sh[i] > 1)[Math.floor(g.rnd() * R.filter((x, i) => g.me.sh[i] > 1).length)] || g.best()), n = R[r].n, w = g.w, lost = a => { const x = g.me.sh[r] * a * dmg; g.me.sh[r] -= x; g.rv.sh[r] = Math.min(g.rv.sh[r] + x * .8, 60); }; let t;
  if (k === 'slash') { lost(.055); if (good) g.apply([['tmp', -.12]], g.rv); const v = Math.floor(g.rnd() * 3); t = good ? `{R} cut prices in ${n}. Our buyers stayed, and it only hurt them` : [`{R} cut its prices by a fifth in ${n}, and some of our buyers left`, `{R} is selling at a loss in ${n} just to beat us`, `Half price at {R} in ${n} this week. Our ${w.sites} are quiet`][v]; }
  else if (k === 'copy') { if (!good) { g.rv.prod = Math.min(g.rv.prod + 4 * D.rv, 95); lost(.03); } else g.apply([['brand', -4]], g.rv); t = good ? '{R} copied an idea we had already thrown away' : ['{R} just showed off a new product. It looks a lot like ours', '{R} launched the same idea as us, three weeks later', 'Even the box is the same. {R} is selling our idea for less'][Math.floor(g.rnd() * 3)]; for (const b of g.bets) if (!good && !b.beat && b.rv) b.rv += 8; }
  else if (k === 'buy') { lost(.045); if (good) g.apply([['sent', -.25]], g.rv); else g.rv.debt += .1 * G.unit(g.rv); t = good ? `{R} tried to buy a company in ${n}. We got there first` : [`{R} bought a well-loved local company in ${n}`, `{R} just bought a small rival of ours in ${n}`, `Another one gone. {R} bought up a family business in ${n}`][Math.floor(g.rnd() * 3)]; }
  else { if (good) g.apply([['brand', -7], ['sent', -.2]], g.rv); else g.apply([['brand', -3.5 * dmg], ['sent', -.06 * dmg]]); t = good ? 'We caught {R} spreading lies about us. It is front page news' : [`A nasty rumor about our ${w.goods} is going around. Nobody knows who started it`, 'Someone paid for 4,000 fake bad reviews of us', 'A private letter of ours was leaked to a newspaper'][Math.floor(g.rnd() * 3)]; }
  t = G.fill(g, t); if (g.clues.some(c => c.text === t)) t = { slash: `More price cuts from ${g.rvName} in ${n}`, copy: `${g.rvName} copied us again`, buy: `${g.rvName} bought one more company in ${n}`, dirty: 'Another ugly story about us is going around' }[k] + (good ? '. Our plan held' : ''); g.clues.push({ t: g.t, k, good, text: t }); if (g.clues.length > 6) g.clues.shift(); if (good) g.hits = (g.hits || 0) + 1; g.say(good ? 'win' : 'bad', t);
}

// ---------- your four people. good = what they bring every quarter, taste = what makes them happy or mad
const NAMES = { money: ['Dana', 'Ruth', 'Omar', 'Kei', 'Bruno'], ops: ['Marcus', 'Inez', 'Tom', 'Aisha', 'Viktor'], mkt: ['Priya', 'Leo', 'Camille', 'Dre', 'Sofia'], law: ['Lena', 'Hugo', 'Mei', 'Grant', 'Zara'] };
G.JOB = { money: 'Money', ops: 'Operations', mkt: 'Customers', law: 'Law' };
G.GOOD = {
  money: { tight: ['Finds waste everywhere', 'Costs shrink a little every quarter'], loans: ['Lenders love them', 'Your loans cost less'], street: ['Charms Wall Street', 'The stock gets a small lift every quarter'] },
  ops: { fast: ['Builds fast', 'Big projects get ready a third faster'], tight: ['Runs a tight ship', 'Costs shrink a little every quarter'], kind: ['Workers love them', 'Your people work better every quarter'] },
  mkt: { fame: ['Makes us famous', 'Your reputation grows every quarter'], taste: ['Knows what buyers want', 'Your products get better every quarter'], open: ['Opens new doors', 'You win a few buyers everywhere, every quarter'] },
  law: { clean: ['Keeps us out of trouble', 'The risk of a scandal fades faster'], wall: ['Stops attacks', 'Rival attacks do a third less harm'], reads: ['Reads the rival', 'The rival\'s boss does a third less harm'] } };
// happy people do half as much again, unhappy people do nothing
G.help = s => s.m >= 66 ? 1.5 : s.m >= 42 ? 1 : 0;
// what one person brings, in numbers. y = quarters
G.brings = (g, w, y = 4) => { const s = g.staff[w], h = G.help(s), u = g.me.rev * g.me.sc, n = x => Math.max(1, Math.round(x * y * h)); if (!h) return 'Too unhappy to help right now'; return { tight: `Cuts costs by about ${G.mon(u * .0045 * .9 * y * h)} a year, every year`, loans: `Saves about ${G.mon(g.me.debt * .01 * h)} a year on loans`, street: `Lifts the stock by about ${(.9 * h * 3).toFixed(0)}%`, fast: `Big projects get ready ${Math.round(35 * h)}% faster`, kind: `People +${n(.45)} a year`, fame: `Reputation +${n(.4)} a year`, taste: `Products +${n(.4)} a year`, open: 'Wins new buyers in every market', clean: 'Makes the risk of a scandal fade faster', wall: `Rival attacks do ${Math.round(33 * h)}% less harm`, reads: `The rival's boss does ${Math.round(30 * h)}% less harm` }[s.good]; };
G.TASTE = { careful: 'Hates big gambles', bold: 'Loves a big gamble', people: 'Puts workers first', profit: 'Only cares about profit', clean: 'Hates dirty tricks', fame: 'Wants everyone to love us' };
const pickOf = (g, a) => a[Math.floor(g.rnd() * a.length)];
G.newHire = (g, role, not = [], x = {}) => { const i = pickOf(g, NAMES[role].map((n, i) => i).filter(i => !not.includes(i))); const s = { i, name: NAMES[role][i], good: pickOf(g, Object.keys(G.GOOD[role]).filter(k => k !== x.good)), taste: pickOf(g, Object.keys(G.TASTE).filter(k => k !== x.taste)), m: 62 }; return fits(s); };
const fits = s => { if (s.good === 'tight' && s.taste === 'people') s.taste = 'profit'; if (s.good === 'kind' && s.taste === 'profit') s.taste = 'people'; return s; };
G.whoName = (g, w) => g && g.staff && g.staff[w] ? `${g.staff[w].name}, ${G.JOB[w]}` : G.WHO[w].n;
function setup(g) {
  if (g.staff) return g; g.staff = {}; const T = Object.keys(G.TASTE); for (const w of ['money', 'ops', 'mkt', 'law']) { const s = G.newHire(g, w); s.i = 0; s.name = NAMES[w][0]; s.taste = T.splice(Math.floor(g.rnd() * T.length), 1)[0]; g.staff[w] = fits(s); }
  g.bets = []; g.gone = []; g.wonP = []; g.taken = []; g.doors = []; g.clues = []; g.boss = pickOf(g, KIND); g.stance = null; g.bossOf = g.rvName; return g;
}
G.setup = setup;
// how much one person likes a choice. Worked out from what the choice really does
function taste(t, o, L, u) {
  const bet = (o.ops || []).some(x => x[0] === 'later' && x[2] < 1) || o.hold, a = L.a, b = L.b, spend = (L.n0.cash - L.n1.cash + L.n1.debt - L.n0.debt) / u;
  return t === 'careful' ? -(bet ? 3 : 0) - spend * 6 : t === 'bold' ? (bet ? 3 : 0) + spend * 5 : t === 'people' ? b.team - a.team : t === 'profit' ? (b.ni - a.ni) / u * 25 : t === 'clean' ? (o.shady ? -4 : 0) - (L.n1.heat - L.n0.heat) * .3 : (b.brand - a.brand) - (o.shady ? 4 : 0);
}
G.minds = (g, c, H) => { if (!g.staff || c.id === 'newq' || c.quit) return c; const ws = Object.keys(g.staff), me = ws.includes(c.who) ? c.who : pickOf(g, ws), oth = pickOf(g, ws.filter(w => w !== me)), u = G.unit(g.me); c.minds = [];
  const LK = c.opts.map(o => G.look(g, o.game ? o.game.out[1] : o.ops, true, H)); for (const w of [me, oth]) { const S = c.opts.map((o, i) => taste(g.staff[w].taste, o, LK[i], u)), hi = Math.max(...S), lo = Math.min(...S); if (hi - lo < 1.4) continue; c.minds.push({ w, like: S.indexOf(hi), hate: S.indexOf(lo) }); } return c; };
G.feel = (g, c, i) => { for (const m of c.minds || []) { const s = g.staff[m.w]; if (m.like === i) s.m = clamp(s.m + 11, 0, 100); else if (m.hate === i) s.m = clamp(s.m - 18, 0, 100); } };

// ---------- effects only this file knows
G.OPS = {
  bet: (g, id) => { g.bets.push({ id, r: 8, t: g.t, rv: 0, rs: 0 }); g.gone.push(id); const b = g.bets[g.bets.length - 1]; if (g.boss === 'copy' || g.rnd() < .65) { b.rv = 1 + g.rnd() * 14; b.rs = (8.5 + g.rnd() * 4.5) * G.DIFF[g.diff].rv; } },
  skip: (g, id) => { if (g.gone.includes(id)) return; g.gone.push(id); g.taken.push({ id, t: g.t + 9 + Math.floor(g.rnd() * 4) }); },
  launch: (g, id) => { g.bets = g.bets.filter(b => b.id !== id); }, opened: (g, id) => { g.wonP.push(id); g.doors.push({ id, t: g.t + 3 }); },
  drop: (g, id) => { g.bets = g.bets.filter(b => b.id !== id); g.apply([['get', .05], ['team', -2]]); },
  fast: (g, id, on) => { const b = g.bets.find(b => b.id === id); if (b) b.fast = on; },
  stance: (g, k) => { g.stance = k; g.stT = g.t; },
  mood: (g, w, a) => { g.staff[w].m = clamp(g.staff[w].m + a, 0, 100); },
  hire: (g, w, s, quit) => { const old = g.staff[w]; g.staff[w] = Object.assign({}, s); if (quit && g.rnd() < .5) { g.apply([[w === 'mkt' ? 'brand' : w === 'ops' ? 'prod' : 'team', 5]], g.rv); g.say('bad', `${old.name} now works for ${g.rvName}`); } },
  away: (g, w) => { g.staff[w] = G.newHire(g, w, [g.staff[w].i], g.staff[w]); },
  peace: g => { g.lastAtk = g.t + 6; g.calm = g.t + 6; } };
// ---------- every quarter. Also runs inside previews, where nothing random may happen
G.tick = (g, quiet) => {
  if (!g.staff) return; const s = g.staff, m = g.me, D = G.DIFF[g.diff];
  const f = w => G.help(s[w]), F = { a: f('money'), b: f('ops'), c: f('mkt'), d: f('law') }; if (s.money.good === 'tight') m.eff += .0045 * m.sc * F.a; if (s.ops.good === 'tight') m.eff += .0045 * m.sc * F.b; if (s.money.good === 'street') m.sent += .03 * F.a; if (s.ops.good === 'kind') m.team = Math.min(m.team + .45 * F.b, 97); if (s.mkt.good === 'fame') m.brand = Math.min(m.brand + .4 * F.c, 97); if (s.mkt.good === 'taste') m.prod = Math.min(m.prod + .4 * F.c, 97); if (s.mkt.good === 'open') g.apply([['shall', .022 * F.c]]); if (s.law.good === 'clean') m.heat = Math.max(m.heat - 1.5 * F.d, 0); m.cheap2 = s.money.good === 'loans' ? F.a : 0;
  for (const b of g.bets) { b.r = Math.min(b.r + G.betSpeed(g, b), 95); g.spend(m, G.betCost(g, b)); } if (g.stance) g.spend(m, .006 * G.unit(m));
  if (quiet) return; for (const w in s) s[w].m += (55 - s[w].m) * .025;
  for (const b of g.bets) if (b.rs && !b.beat) { b.rv += b.rs * (g.stance === 'copy' && g.boss === 'copy' ? .6 : 1); if (b.rv >= 82) { b.beat = 1; g.apply([['prod', 5]], g.rv); g.say('bad', `${g.rvName} beat us to ${G.projOf(g, b.id).n}. Ours can still win, but only half as much`); } }
  for (const x of g.taken) if (!x.done && x.t <= g.t) { x.done = 1; g.apply([['prod', 4], ['brand', 3]], g.rv); g.say('bad', `${g.rvName} made ${G.projOf(g, x.id).n}. It is the project you turned down`); }
  if (g.bossOf !== g.rvName || g.newBoss) { g.newBoss = 0; g.bossOf = g.rvName; g.boss = pickOf(g, KIND.filter(k => k !== g.boss)); g.stance = null; g.clues = []; g.hits = 0; g.struck = 0; g.askB = null; }
  if (g.t >= 2 && g.t % 3 === 2 && !(g.calm > g.t)) bossMove(g, D);
};
// ---------- decisions that come from all this
G.extra = g => {
  if (!g.staff) return null; const B = G.build, since = id => g.t - (g.seen[id] == null ? -99 : g.seen[id]);
  const q = Object.keys(g.staff).find(w => g.staff[w].m < 22); if (q && since('quit') > 2) { const s = g.staff[q], a = G.newHire(g, q, [s.i]), b = G.newHire(g, q, [s.i, a.i], a); const c = B(g, 'quit', q, `${s.name} wants to quit`, `"You never listen to me." ${s.name} is good at this job: ${G.GOOD[q][s.good][0].toLowerCase()}. If they leave, {R} may call them.`, [
    [`Pay ${s.name} more to stay`, [['pay', .09], ['mood', q, 38]], { does: `${s.name} stays, and feels better` }], [`Hire ${a.name} instead`, [['hire', q, a, 1]], { does: `${G.GOOD[q][a.good][0]}. ${G.TASTE[a.taste]}` }], [`Hire ${b.name} instead`, [['hire', q, b, 1]], { does: `${G.GOOD[q][b.good][0]}. ${G.TASTE[b.taste]}` }]], { bad: 1 }); c.quit = 1; return c; }
  const r = g.bets.find(b => b.r >= 58 && g.t - (b.ask == null ? -9 : b.ask) >= 3); if (r) { r.ask = g.t; const p = G.projOf(g, r.id), rd = Math.round(r.r), sp = G.betSpeed(g, r), nx = Math.round(Math.min(r.r + sp * 3, 90) / 10) * 10, hz = Math.min(90, Math.round((r.r + sp * 4.8) / 10) * 10), small = ['Try it in one country first', G.launchOps(g, r, .5)];
    const c = B(g, 'launch', 'ops', `Do we launch ${p.n}?`, `It is ${rd}% ready. ${r.beat ? '{R} already has one, so a win is worth half as much.' : r.rs ? `{R} is building one too. We think theirs is about ${Math.round(clamp(r.rv, 5, 95) / 10) * 10}% ready.` : 'Nobody else seems to be building one.'}`, [
      ['Launch it now', G.launchOps(g, r)], ...(r.r < 84 ? [['Keep building', [['mood', 'ops', 1]], { does: `About ${nx}% ready in 9 months. ${G.mon(G.betCost(g, r) * 3)} more` }], r.fast || hz <= nx ? small : ['Double the crew and hurry', [['fast', r.id, 1]], { does: `About ${hz}% ready in 9 months. ${G.mon(COST * G.unit(g.me) * 5.1)} more` }]] : [['Launch it everywhere at once', G.launchOps(g, r, 1.5)], small])]); c.free = 1; return c; }
  const d = g.doors.find(d => d.t <= g.t); if (d) { g.doors = g.doors.filter(x => x !== d); const p = G.projOf(g, d.id); return B(g, 'door_' + d.id, 'mkt', ...p.door, {}, `you built ${p.n}`); }
  if (g.t === 3 || g.t > 3 && g.t < 31 && since('bet') > 7 && g.bets.length < 2 && left(g).length && (g.bets.length === 0 || since('bet') > 9)) { const A = left(g), O = []; g.shown = g.shown || {}; while (A.length && O.length < 3) { const n = A.filter(p => (g.shown[p.id] || 0) === (g.shown[A[0].id] || 0)).length; O.push(A.splice(Math.floor(g.rnd() * n), 1)[0]); } for (const p of O) g.shown[p.id] = (g.shown[p.id] || 0) + 1; const two = O.length < 3, lose = i => O.filter((x, j) => j !== i)[0];
    const c = B(g, 'bet', 'ops', g.gone.length ? 'What is our next big project?' : 'Pick our first big project', `${g.gone.length ? '' : 'A big project takes about two years. You choose when to launch it. '}You can run two at once. {R} may grab one that you turn down. Each costs about ${G.money(+(G.betCost(g)).toPrecision(2))} a quarter. If it is a hit:`, O.map((p, i) => [`Build ${p.n}`, [['bet', p.id], ...(lose(i) ? [['skip', lose(i).id]] : [])], { proj: p.id }]).concat(two ? [['Nothing right now', [['sent', .03]]]] : [])); c.free = 1; return c; }
  const c2 = g.clues.slice(-2), wrong = c2.length === 2 && !c2.some(c => c.good), few = g.clues.length >= 2;
  if (few && (g.stance == null ? since('boss') > 3 : wrong && since('boss') > 6)) { const seen = [...new Set(g.clues.slice(-2).map(c => c.text))].join('. '), c = B(g, 'boss', 'law', g.stance ? 'Our plan against {R} is not working' : G.SKIN ? G.SKIN[g.ind].boss[0] : 'What is {R}\'s boss up to?', `${!g.stance && G.SKIN ? G.SKIN[g.ind].boss[1] + ' ' : ''}What we know: ${seen}. How do we stop their boss? Any plan costs ${G.money(+(.006 * G.unit(g.me)).toPrecision(2))} a quarter.`, KIND.filter(k => k !== (g.askB || (g.askB = pickOf(g, KIND.filter(k => k !== g.boss))))).map(k => [G.BOSS[k].beat, [['stance', k]], { does: G.BOSS[k].beatS }]), { bad: 1 }); c.free = 1; return c; }
  if ((g.hits || 0) >= 2 && !g.struck) { g.struck = 1; return B(g, 'strike2', 'board', '{R}\'s boss is on the ropes', `Their boss is ${G.BOSS[g.boss].n.toLowerCase().replace('the ', 'a ')}, and you read them right twice. They are losing money and friends. Now is the time to hit.`, [
    ['Go after all their buyers', [['pay', .18], ['shall', .9], ['rv', [['sent', -.3]]]]], ['Hire away their best people', [['pay', .12], ['prod', 6], ['team', 4], ['rv', [['prod', -8], ['team', -8]]]]], ['Offer them a truce', [['board', 4], ['eff', .05], ['peace']], { does: 'No attacks for 18 months' }]]); }
  return null; };
})(typeof window !== 'undefined' ? window : globalThis);
