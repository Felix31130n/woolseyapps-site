// Decisions only one kind of boss gets. Four a game, on fixed quarters, under a strip that says why you see them.
(function (root) {
'use strict';
const G = root.CO, L = (q, p, good, bad, gt, bt) => ['later', q, p, good, bad, gt, bt], bad = { shady: 1 };
G.PLANCARDS = {
  star: [
    ['s1', 'board', 'A famous investor wants lunch', '"Think like an owner and I will buy in big," they say. The news is waiting outside.', [
      ['Shake on it', [['sent', .32], ['team', -3]]], ['Sell them new shares today', [['issue', .07], ['sent', .22], ['brand', 1]]], ['Skip lunch and go back to work', [['prod', 3], ['team', 2]]]]],
    ['s2', 'money', 'Wall Street wants a show', 'Traders want one big day a year, all about us.', [
      ['Give them lights and music', [['pay', .07], ['sent', .3], ['brand', 2]]], ['Pay out more every year instead', [['buyback', .35], ['board', 5]]], ['Send them the numbers each month', [['sent', .12], ['heat', -6], ['team', -2]]]]],
    ['s3', 'mkt', 'Fans put your face on T-shirts', 'Small investors love you. Some of them bet the rent money on us.', [
      ['Send every fan a gift box', [['pay', .06], ['sent', .2], ['brand', 4]]], ['Sell the T-shirts yourself', [['eff', .02], ['brand', 2]]], ['Tell them to calm down', [['sent', -.1], ['board', 5], ['heat', -8]]]]],
    ['s4', 'money', 'A magazine wants to rank the best stocks', 'First place goes to whoever has the best next year. They ask for your number.', [
      ['Promise the best year ever', [['sent', .3], L(4, .55, [['sent', .35], ['board', 6]], [['sent', -.5], ['board', -5]], 'You kept your promise and won first place', 'You missed the number, on the front page')]], ['Give a number you can beat', [['sent', .1], ['board', 3]]], ['Say you do not do lists', [['brand', 2], ['team', 3]]]]]],
  map: [
    ['m1', 'ops', 'A king invites you to {weak}', 'He will open every door. He wants a {site} with his name on it.', [
      ['Build it as big as a palace', [['pay', .26], ['sh', 'weak', 3]]], ['Send a small team first', [['pay', .07], ['sh', 'weak', 1.1]]], ['Slip his cousin some money', [['pay', .04], ['sh', 'weak', 2], ['heat', 16]], bad]]],
    ['m2', 'mkt', 'One look everywhere, or a local twist?', 'What sells in one country can flop in the next.', [
      ['The same everywhere', [['eff', .06], ['shall', -.08]]], ['Change it for every country', [['eff', -.025], ['shall', .5]]], ['Let local teams decide', [['team', 5], ['shall', .2]]]]],
    ['m3', 'law', '{R} wants out of {weak}', 'They are tired of losing money there. The keys are on the table.', [
      ['Buy the whole thing', [['pay', .28], ['sh', 'weak', 2.8], ['rv', [['get', .3]]]]], ['Fight them for it instead', [['tmp', -.1], ['sh', 'weak', 1.7], ['rv', [['sent', -.25]]]]], ['Let them keep losing', [['eff', .02], ['rv', [['eff', -.04]]]]]]],
    ['m4', 'mkt', 'The world is watching one big game', 'Four billion people. One ad. Everyone wants that minute.', [
      ['Buy the whole minute', [['pay', .2], ['shall', .55], ['brand', 3]]], ['Give free {goods} at the gates', [['pay', .1], ['shall', .28], ['team', 2]]], ['Let {R} waste the money', [['board', 3], ['rv', [['pay', .2], ['brand', 3]]]]]]]],
  maker: [
    ['i1', 'ops', 'Your best inventor wants a secret lab', 'No visitors. No questions. They will not say what it is for.', [
      ['Give them the lab and the key', [['pay', .2], L(5, .6, [['prod', 13], ['sent', .25]], [['team', -4]], 'The secret lab opened its doors. Jaws dropped', 'The secret lab was full of nothing')]], ['Only with a report each month', [['pay', .12], ['prod', 5]]], ['No. Fix what we sell now', [['eff', .03], ['prod', 2]]]]],
    ['i2', 'law', 'Who had the idea first?', 'A 19-year-old built it in a garage. We built the same thing a year later.', [
      ['Pay her well and hire her', [['pay', .12], ['prod', 6], ['brand', 3]]], ['Share the idea with her', [['prod', 3], ['brand', 5]]], ['Race her to the patent office', [['prod', 6], ['heat', 14], ['brand', -2]], bad]]],
    ['i3', 'mkt', 'Show it now, or polish it?', 'It works most of the time. {R} would love to see it.', [
      ['Show it half finished', [['sent', .3], ['brand', 3], ['prod', -2]]], ['Polish it for a year', [['pay', .1], ['later', 4, 1, [['prod', 9]], [], 'The thing you polished for a year is the best in the world']]], ['Let 5,000 fans test it', [['pay', .05], ['prod', 4], ['team', 2]]]]],
    ['i4', 'ops', 'A robot artist beat our design team', 'It took nine seconds. The team took five months. They have seen it.', [
      ['Use the robot from now on', [['eff', .06], ['prod', 3], ['team', -7]]], ['Make them work together', [['pay', .1], ['prod', 6], ['team', 1]]], ['Hang the robot\'s work in the hall. Keep the team', [['team', 6], ['brand', 1]]]]]],
  rock: [
    ['r1', 'money', 'Loans are cheap today', 'They will not stay cheap. Three banks are on the phone.', [
      ['Swap our old loans for new ones', [['pay', .05], ['eff', .035]]], ['Sell a small part and pay debt off', [['get', .4], ['repay', .4], ['shall', -.25], ['board', 2]]], ['Borrow more and buy machines', [['borrow', .3], ['pay', .3], ['eff', .07], ['prod', 2]]]]],
    ['r2', 'money', 'How do we get ready for a bad year?', 'Nobody ever got fired for having too much cash. Almost nobody.', [
      ['Sell buildings we hardly use', [['get', .3], ['eff', -.035]]], ['Buy cover against disasters', [['pay', .08], ['board', 5], ['heat', -8]]], ['Train people to do two jobs', [['pay', .1], ['team', 7]]]]],
    ['r3', 'law', '{R}\'s lenders are nervous', 'They need cash by Friday. We have some.', [
      ['Buy their best {site} cheap', [['pay', .2], ['shall', .45], ['rv', [['shall', -.3], ['get', .2]]]]], ['Lend it, at a painful price', [['pay', .15], ['later', 6, 1, [['get', .34]], [], '{R} paid back your loan, with a lot on top']], { does: 'They pay back double in 18 months' }], ['Tell Wall Street how safe we are', [['sent', .16], ['board', 3]]]]],
    ['r4', 'board', 'Three rich families want to be our bank', 'Low cost, for 20 years. They want a say in how we run things.', [
      ['Take the money and the families', [['repay', .3], ['eff', .03], ['board', -5]]], ['Take half, with no say', [['eff', .015], ['board', 2]]], ['Stay free', [['team', 3], ['board', 4]]]]]] };
G.STRIP = { star: 'you chose to be a STOCK STAR', map: 'you chose to be a MARKET KING', maker: 'you chose to be an INVENTOR', rock: 'you chose to be a STEADY HAND' };
G.planCard = g => { if (![5, 12, 19, 27].includes(g.t) && !(g.lateP)) return null; const n = g.pc || 0, L = G.PLANCARDS[g.plan]; g.lateP = 0; if (!L || n >= L.length) return null; g.pc = n + 1; const c = L[(n + (g.seed0 = g.seed0 == null ? Math.floor(g.rnd() * 4) : g.seed0)) % 4]; return G.build(g, ...c, {}, G.STRIP[g.plan]); };
})(typeof window !== 'undefined' ? window : globalThis);
