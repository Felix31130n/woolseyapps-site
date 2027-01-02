// King's Word: what comes before the court. Choices are shuffled every time, and none is marked as best.
// ops are run by sim.js, and the labels on each choice are worked out from them.
(function (root) {
'use strict';
const K = root.K = root.K || {}, L = k => K.LORDS[k];
const pay = (to, res, n, q, loy, x) => ['promise', Object.assign({ to, res, n, in: q, loy }, x)];
const vow = (kind, to, q, loy) => ['promise', { kind, to, in: q, loy }];
const later = (q, p, a, at, b, bt) => ['later', q, p, a, at, b, bt];
const promisedRed = g => g.prom.find(p => p.kind === 'red');

// what the Queen says to your face depends on what you did about her castle
K.ragnaSays = g => { const d = (g.did || {}).letter; return `She walks in alone and looks at your father’s chair. ` + (g.red === 'ragna' ? '“You kept his word. I slept in my own room last night. My captains still want their war.”' : d === 2 ? '“You burned his letter. I have spies too, you know.”' : d === 1 ? '“You read his letter out loud. That was brave. I still do not have my castle.”' : d === 0 ? '“You paid me for the room I was born in. I counted it. It is all there.”' : '“He gave me his word about Redwater. Four days later he was dead.”'); };
K.CARDS = [
// ---- the opening: one castle, promised to everybody
{ id: 'red1', who: 'alaric', art: 'castle', title: 'The old king died last night', title1: 'Your uncle kneels first', chron: 'You took the crown',
  text: g => (g.first ? '' : 'Your uncle, Duke Alaric, is the first to kneel. ') + '“My brother promised me Redwater Castle. You will honor that. Won’t you?”',
  ch: g => [
    { t: 'Promise him Redwater', ops: [vow('red', 'alaric', 4, 12)], say: '“Good. I will wait one year. Not two.”', chron: 'You promised Redwater to Alaric' },
    { t: 'Pay him to forget it', ops: [['gold', -24], ['loy', 'alaric', 8]], say: 'He weighs the purse in his hand. “For now.”' }].concat(g.first ? [] : [
    { t: '“He never told me that”', ops: [['loy', 'alaric', -10], ['word', 5]], say: 'The hall goes quiet. Somebody at the back smiles.', mem: ['alaric', 'You called me a liar at your own crowning.'] }]) },
{ id: 'red2', who: g => g.claim2, art: 'castle', title: 'Redwater, again', chron: 'A second hand reached for Redwater',
  text: g => `${L(g.claim2).name} asks to see you alone. “Your father promised me Redwater Castle. He swore it on his sword.” ${promisedRed(g) ? 'You already promised it to Alaric.' : 'So the old king promised it to everybody.'}`,
  ch: g => [
    { t: promisedRed(g) ? 'Promise it here too' : 'Promise Redwater', ops: [vow('red', g.claim2, 5, 12)], say: '“I knew you would be fair.”', chron: 'You promised Redwater to ' + L(g.claim2).name },
    g.first ? { t: 'Pay to settle it', ops: [['gold', -20], ['loy', g.claim2, 8]], say: '“It is not a castle. But it spends.”' } : { t: 'Offer grain instead', ops: [['grain', -18], ['loy', g.claim2, 8]], say: '“It is not a castle. But my people can eat it.”' },
    { t: 'Tell the truth: he promised everyone', ops: [['loy', g.claim2, -9], ['loy', 'alaric', -4], ['word', 7]], say: 'A long breath. “At least you say it to my face.”' }] },
{ id: 'poison', who: 'quill', art: 'cup', title: 'It was not a fever', chron: 'The cup was poisoned',
  text: 'Doctor Quill puts your father’s cup on the table. “Poison. One of your five lords did this. When the Queen of Vorland comes, that lord will change sides.”',
  ch: [
    { t: 'Tell the whole hall', ops: [['clue'], ['word', 3], ['lords', -6], ['loy', 'agnes', 6]], say: 'Five lords look at each other. A servant steps forward with something to tell.' },
    { t: 'Search in secret', ops: [['gold', -20], ['clue'], later(2, .35, [['lords', -4], ['word', -4]], 'Your spies were caught. The lords know you suspect them.', [], '')], say: 'By morning Tibbs, your old steward, has found a maid who saw something.' },
    { t: 'Say it was a fever', ops: [['lords', 5], ['word', -6]], say: 'Doctor Quill looks at you for a long time, then puts the cup away.', mem: ['agnes', 'They say you hid how the old king died.'] }] },
{ id: 'judge', who: 'agnes', art: 'scales', title: 'Judge this case', mini: 'judge', chron: 'You sat in judgment', text: g => K.caseOf(g).intro },
{ id: 'envoy', who: 'ragna', art: 'axe', title: 'Queen Ragna comes in person', chron: 'Queen Ragna came to your hall',
  text: g => g.peace >= 100 ? `${K.ragnaSays(g).replace(/ My captains still want their war\.”$/, '”').slice(0, -1)} My captains ask me every week when we march. I tell them we do not. Do not make me look like a fool.”` : `${K.ragnaSays(g).slice(0, -1)} I have ${K.foeForce(g).toLocaleString('en-US')} soldiers, and in autumn I march. Tell me why I should not.”`,
  ch: g => [...(!g.red || g.red === 'crown' ? [{ t: 'Give her the key to Redwater', ops: [['red', 'ragna']], say: 'She turns it over twice, as if it might be a trick. “My mother’s,” she says. Then she leaves by the front door, and your guards forget to stop her.', chron: 'You gave Redwater back to Ragna' }] : []),
    g.peace >= 100 ? { t: 'Open the old road between you', ops: [['gold', 24], ['loy', 'dario', 6], ['loy', 'alaric', -6]], say: 'The first carts come through before supper. They sell cheese. Your soldiers buy most of it.', chron: 'You opened the road to Vorland' } :
    { t: 'Pay her captains to stay home', ops: [['gold', -44], ['foe', -330], ['loy', 'alaric', -8]], say: 'You do it after she leaves, one captain at a time. Halvard, her envoy, holds the door and takes a coin for himself.' },
    { t: 'Throw Halvard, her envoy, in the moat', ops: [['foe', 150], ['all', 3], ['men', 60], ['loy', 'crispin', -6]].concat(g.peace ? [['peace', -20]] : []), say: 'Halvard makes a very big splash. The Queen watches him swim. “I will remember that,” she says. By night, young people line up to join your guard.', chron: 'You threw the envoy in the moat' },
    { t: 'Free her captured soldiers', ops: [['loy', 'alaric', -8], g.peace >= 100 ? ['word', 5] : ['peace', 14], ['loy', 'crispin', 6]], say: 'They walk out into the light one by one. She knows every name. “That was well done,” she says, and it costs her something.' }] },
{ id: 'accuse', who: 'quill', art: 'cup', title: 'Name the poisoner', mini: 'accuse', chron: 'You named the poisoner', text: 'The war is one season away. If the traitor stays free, that lord’s whole army will change sides in battle. Whom do you accuse?' },

// ---- the pool. Four or five of these come up in one reign.
{ id: 'bread', pool: 1, who: 'agnes', art: 'bread', title: 'The price of bread doubled', w: 1.3,
  text: 'Agnes slams a loaf on your table. “Four coins! Last month it was two. Somebody in this city is hiding grain.”',
  ch: [
    { t: 'Open the royal barns', ops: [['grain', -22], ['loy', 'agnes', 13], ['loy', 'crispin', 3]], say: 'By noon there is bread on every step. By night there is singing.', mem: ['agnes', 'You opened your own barns when we were hungry.'] },
    { t: 'Search the rich merchants', ops: [['grain', 14], ['loy', 'agnes', 6], ['loy', 'dario', -13]], say: 'The guards find sacks behind a false wall. Count Dario owned the wall.' },
    { t: 'Promise her grain later', ops: [pay('agnes', 'grain', 26, 2, 12)], say: '“I will tell them. They will hold me to it, so I hold you to it.”' }] },
{ id: 'ship', pool: 1, who: 'dario', art: 'ship', title: 'A ship with no flag',
  text: '“It drifted into my harbor,” says Dario. “Full of silk, no crew. Finders keepers is the law of the sea. Your law may differ.”',
  ch: [
    { t: 'Split it with him', ops: [['gold', 20], ['loy', 'dario', 5], later(2, .4, [['gold', -22], ['word', -4]], 'The silk ship had an owner. She came for her money.', [], 'Nobody ever came for the silk ship.')], say: 'You both agree not to look for the owner very hard.' },
    { t: 'Find the owner', ops: [['gold', -5], ['word', 8], ['loy', 'dario', -7], later(2, .6, [['gold', 24]], 'The ship’s owner sent you a chest of gold as thanks.', [], '')], say: '“How noble,” says Dario. It does not sound like praise.' },
    { t: 'Give the silk to the church', ops: [['loy', 'crispin', 12], ['loy', 'dario', -4], ['tally', 'mercy']], say: 'The abbot has never seen so many colors at once.' }] },
{ id: 'draft', pool: 1, who: 'alaric', art: 'sword', title: 'Your uncle wants soldiers',
  text: '“Vorland is counting its spears and you are counting coins,” says Alaric. “Let me take one farmer in ten.”',
  ch: [
    { t: 'Let him take them', ops: [['men', 170], ['loy', 'alaric', 8], ['loy', 'maren', -13], ['grain', -8]], say: 'The fields of Goldenrye look very empty in the morning.', mem: ['maren', 'You let Alaric take my farmers.'] },
    { t: 'Hire sellswords instead', ops: [['gold', -28], ['men', 130], ['loy', 'alaric', 3]], say: 'They are ugly, loud and exactly on time.' },
    { t: 'Refuse. Farms first', ops: [['loy', 'maren', 10], ['loy', 'alaric', -9]], say: '“Then plant swords,” he says, and lets the door slam.' }] },
{ id: 'wolves', pool: 1, who: 'sunniva', art: 'wolf', title: 'Eyes in the forest',
  text: 'Lady Sunniva throws a Vorland arrow on the map. “They are testing my border. I need help before the snow does.”',
  ch: [
    { t: 'Send 90 of your guards', ops: [['men', -90], ['loy', 'sunniva', 13], ['foe', -60]], say: 'She counts them, nods once, and is gone before dinner.', mem: ['sunniva', 'You sent your own guards to my border.'] },
    { t: 'Promise her gold for walls', ops: [pay('sunniva', 'gold', 26, 3, 12)], say: '“I do not collect promises,” she says. “I collect on them.”' },
    { t: 'Tell her to hold alone', ops: [['loy', 'sunniva', -11], ['loy', 'agnes', 3]], say: 'She takes back the arrow. She will need it.' }] },
{ id: 'locusts', pool: 1, who: 'maren', art: 'wheat', title: 'The river ate the south field', when: g => g.t < 9,
  text: 'Maren’s boots are still wet. “The river took a third of my wheat. I can feed your castle or my villages. Not both.”',
  ch: [
    { t: 'Feed your villages', ops: [['grain', -16], ['loy', 'maren', 13], ['tally', 'mercy']], say: 'She did not expect that. She forgets to bow.', mem: ['maren', 'You fed my villages before your own table.'] },
    { t: 'The castle eats first', ops: [['grain', 12], ['loy', 'maren', -14], ['loy', 'agnes', 4]], say: '“As you say.” The two coldest words in the kingdom.' },
    { t: 'Pay to dig a new channel', ops: [['gold', -18], ['loy', 'maren', 6], later(2, .8, [['grain', 26]], 'The new channel in Goldenrye works. The south field came back.', [], 'The new channel broke in the first big rain.')], say: 'Two hundred shovels go south in one morning.' }] },
{ id: 'relic', pool: 1, who: 'crispin', art: 'bell', title: 'The abbot found a holy toe',
  text: '“A real saint’s toe!” says Abbot Crispin. You both know it is a chicken bone. “Pilgrims would pay to see it.”',
  ch: [
    { t: 'Bless it. Sell tickets', ops: [['gold', 22], ['loy', 'crispin', 6], ['word', -11]], say: 'The line goes twice around the church by Sunday.', chron: 'You blessed a chicken bone' },
    { t: 'Tell the truth kindly', ops: [['word', 6], ['loy', 'crispin', -7]], say: '“It is a very old chicken,” he says quietly.' },
    { t: 'Fund a school instead', ops: [['gold', -16], ['loy', 'crispin', 13], ['loy', 'agnes', 3]], say: 'He forgets the toe at once. It is never seen again.' }] },
{ id: 'feast', pool: 1, who: 'tibbs', art: 'cup', title: 'Your birthday is coming', w: .9,
  text: 'Tibbs, your steward, has a list as long as his arm. “The lords expect a feast. They will count the candles, and the empty chairs.”',
  ch: [
    { t: 'A feast for the lords', ops: [['gold', -26], ['grain', -8], ['lords', 6]], say: 'Alaric laughs once. People talk about it for a week.' },
    { t: 'Feed the city in the streets', ops: [['grain', -20], ['loy', 'agnes', 13], ['lords', -2]], say: 'You dance with a baker and lose a shoe.', chron: 'You danced in the streets' },
    { t: 'No feast. Save the money', ops: [['lords', -3], ['word', 3], ['gold', 6]], say: 'Tibbs crosses out the entire list. It takes a while.' }] },
{ id: 'tax', pool: 1, who: 'agnes', art: 'coin', title: 'The city wants a rest from taxes', w: 1.1,
  text: '“Swear there will be no extra taxes in Kingsholm for a year,” says Agnes, “and I will swear the city is yours.”',
  ch: [
    { t: 'Swear it', ops: [vow('notax', 'agnes', 4, 11)], say: 'She makes you say it twice, once for her and once for the crowd.' },
    { t: 'Lower the taxes today', ops: [['gold', -20], ['loy', 'agnes', 13], ['loy', 'dario', 3]], say: 'A cheer goes down the street like a wave.' },
    { t: 'War is coming. No', ops: [['loy', 'agnes', -9], ['word', 3], ['loy', 'alaric', 4]], say: '“Honest, at least,” she says, and takes her loaf with her.' }] },
{ id: 'bridge', pool: 1, who: 'maren', art: 'bridge', title: 'Two lands, one bridge',
  text: 'The bridge between Goldenrye and Saltmouth fell down. Maren says Dario’s carts broke it. Dario says it was her cows.',
  ch: [
    { t: 'Make Dario pay', ops: [['loy', 'maren', 10], ['loy', 'dario', -11], ['gold', 6]], say: 'Dario pays in very small coins. All of them.' },
    { t: 'Make Maren pay', ops: [['loy', 'dario', 10], ['loy', 'maren', -11], ['gold', 6]], say: 'Maren sends the money and one cow. The cow is not a gift.' },
    { t: 'Build it yourself', ops: [['gold', -22], ['loy', 'maren', 7], ['loy', 'dario', 7]], say: 'They both use it. They both wave. Not at each other.', chron: 'You rebuilt the bridge' }] },
{ id: 'thief', pool: 1, who: 'boy', art: 'ring', title: 'The boy who stole your ring',
  text: 'A guard drags in a boy of ten. He climbed four walls to steal your ring, then got lost looking for the kitchen.',
  ch: [
    { t: 'Give him a job as a scout', ops: [['gold', -6], ['loy', 'agnes', 4], ['tally', 'mercy'], later(3, .75, [['clue'], ['foe', -40]], 'The boy who stole your ring came back with a secret from the lords’ halls.', [['gold', -8]], 'The boy who stole your ring did it again.')], say: '“Do I get to keep the ring?” You laugh before you can stop.', mem: ['agnes', 'You gave a hungry boy a job.'] },
    { t: 'Send him to the abbot', ops: [['loy', 'crispin', 9]], say: 'Two weeks later the abbey is missing a candlestick.' },
    { t: 'Lock him up. Law is law', ops: [['loy', 'alaric', 6], ['word', 3], ['loy', 'crispin', -6], ['loy', 'agnes', -4]], say: 'He does not cry until the door is shut.' }] },
{ id: 'fever', pool: 1, who: 'quill', art: 'skull', title: 'Fever in the harbor',
  text: 'Doctor Quill does not sit down. “It came on a ship. Close Saltmouth now and it stays there. Wait, and it travels.”',
  ch: [
    { t: 'Close the harbor', ops: [['gold', -18], ['loy', 'dario', -9], ['loy', 'agnes', 6]], say: 'Forty ships sit at anchor. You can hear Dario from the castle.' },
    { t: 'Keep it open', ops: [['gold', 10], ['loy', 'dario', 7], later(1, .55, [['all', -7], ['men', -60]], 'The fever left the harbor and reached every land.', [], 'The harbor fever burned out by itself.')], say: 'The ships come in. Everyone watches the sailors’ faces.' },
    { t: 'Pay for doctors and clean wells', ops: [['gold', -30], ['all', 4], ['tally', 'mercy']], say: 'Quill almost smiles. It looks painful.' }] },
{ id: 'marry', pool: 1, who: 'dario', art: 'ring', title: 'A cousin worth her weight in gold',
  text: 'Dario slides a painting across the table. “My cousin. Rich, clever, single. Say you will think about it.”',
  ch: [
    { t: 'Say you will think about it', ops: [['gold', 18], ['loy', 'dario', 7], ['lords', -2], later(3, .5, [['loy', 'dario', -14], ['word', -6]], 'Dario’s cousin got tired of waiting. She married a duke in Vorland.', [], 'Dario’s cousin fell in love with a sailor. No hard feelings.')], say: 'A gift arrives before the paint is dry.' },
    { t: 'Refuse, and stay friends', ops: [['gold', -12], ['loy', 'dario', 4], ['word', 4]], say: 'You send flowers. She sends back a very good joke.' },
    { t: 'Ask him to match her with Alaric', ops: [['loy', 'alaric', 9], ['loy', 'dario', -6]], say: 'The two of them talk about swords until sunrise.' }] },
{ id: 'spy', pool: 1, who: 'sunniva', art: 'mask', title: 'She caught a Vorland spy',
  text: '“He knows how many spears you have,” says Sunniva. “I can send him home with a story, or not send him home.”',
  ch: [
    { t: 'Send him home with a lie', ops: [['foe', -130], ['word', -7], ['loy', 'sunniva', 4]], say: 'He leaves believing in four thousand knights.' },
    { t: 'Trade him for peace talks', ops: [['peace', 12], ['loy', 'sunniva', -7], ['loy', 'crispin', 5]], say: 'He is so surprised that he says thank you.' },
    { t: 'Ask him who poisoned the King', ops: [['gold', -16], ['clue'], ['loy', 'sunniva', 3]], say: 'Gold opens his mouth. He met the poisoner once, in the dark.', }], when: g => g.clues.length < 3 },
{ id: 'horses', pool: 1, who: 'alaric', art: 'horse', title: 'Ninety horses for sale',
  text: 'A trader from the south has ninety war horses. Alaric is already petting one. “Buy them before the Queen does.”',
  ch: [
    { t: 'Buy them for your guard', ops: [['gold', -30], ['men', 160], ['loy', 'alaric', 3]], say: 'The yard smells terrible and looks magnificent.' },
    { t: 'Promise Alaric will be paid back', ops: [pay('alaric', 'gold', 34, 3, 8), ['men', 130]], say: 'He pays the trader from his own purse and writes it down. He writes it down twice.' },
    { t: 'Buy them for the farms', ops: [['gold', -26], ['loy', 'maren', 11], later(2, 1, [['grain', 22]], 'The plow horses paid off: a bigger crop from Goldenrye.', [], '')], say: 'Alaric watches a war horse pull a turnip cart. He has to sit down.' }] },
{ id: 'bard', pool: 1, who: 'pim', art: 'mask', title: 'A rude song about you',
  text: g => `The whole city is singing it. Pim the bard kneels. ${g.tally.broke ? '“I only sang about the promise you broke, Your Grace.”' : g.tally.tax ? '“I only rhymed ‘crown’ with ‘shakes us down’, Your Grace.”' : '“I only rhymed ‘Your Grace’ with ‘funny face’.”'}`,
  ch: [
    { t: 'Sing it with him', ops: [['loy', 'agnes', 9], ['lords', -4]], say: 'You know all the words. That is what wins them over.', chron: 'You sang the rude song' },
    { t: 'Pay him to write a better one', ops: [['gold', -14], ['word', 5], ['loy', 'agnes', 3]], say: 'The new song has nine verses. Eight are even true.' },
    { t: 'Ban the song', ops: [['loy', 'alaric', 6], ['loy', 'agnes', -8], ['loy', 'crispin', 4]], say: 'Now they hum it.' }] },
{ id: 'books', pool: 1, who: 'crispin', art: 'letter', title: 'The abbey roof is falling in',
  text: '“Four hundred books,” says Crispin, “and rain on every one. The old king promised to fix the roof. Every year.”',
  ch: [
    { t: 'Swear to send timber for a school', ops: [pay('crispin', 'timber', 16, 2, 14)], say: '“People have sworn that before,” he says. He writes the date in a book.' },
    { t: 'Fix the roof today', ops: [['gold', -17], ['loy', 'crispin', 11]], say: 'He is up on the ladder himself, holding the nails.' },
    { t: 'Sell some of the books', ops: [['gold', 22], ['loy', 'crispin', -13], ['loy', 'dario', 4]], say: 'He carries them to the cart one at a time.' }] },
{ id: 'fires', pool: 1, who: 'sunniva', art: 'fire', title: 'Smoke on the border', when: g => g.t >= 5, w: 1.3,
  text: 'Raiders burned three villages in Blackpine last night. “I want to burn four of theirs,” says Sunniva. “Say yes.”',
  ch: [
    { t: 'Let her strike back', ops: [['foe', -120], ['loy', 'sunniva', 10], ['peace', -14], ['loy', 'crispin', -8]], say: 'You see the glow from your window. You do not ask how many.' },
    { t: 'Rebuild the villages', ops: [['gold', -22], ['loy', 'sunniva', 7], ['loy', 'crispin', 6], ['tally', 'mercy']], say: 'New roofs go up before the ash is cold.' },
    { t: 'Hold her back, keep talking', ops: [['peace', 12], ['loy', 'sunniva', -12]], say: 'She obeys. You can see what it costs her.' }] },
{ id: 'loan', pool: 1, who: 'dario', art: 'coin', title: 'Easy money', w: 1.2,
  text: '“Your vault echoes,” says Dario. “I can fill it tonight. You pay it back later, with a little extra. Friends do that.”',
  ch: [
    { t: 'Borrow 40 gold', ops: [['gold', 40], pay('dario', 'gold', 52, 4, 3)], say: 'The chests arrive in an hour. So does the paper to sign.' },
    { t: 'Borrow a little: 18 gold', ops: [['gold', 18], pay('dario', 'gold', 22, 3, 2)], say: '“Careful,” says Dario. “I like careful. I prefer the other kind.”' },
    { t: 'No, thank you', ops: [['loy', 'dario', -4], ['word', 3]], say: 'He leaves a very nice pen on your desk anyway.' }] },
{ id: 'deserter', pool: 1, who: 'soldier', art: 'sword', title: 'Thirty soldiers ran away', when: g => g.men > 250,
  text: 'Thirty of your soldiers went home without asking. The harvest, one says. A new baby, says another. Alaric wants them hanged.',
  ch: [
    { t: 'Forgive them all', ops: [['loy', 'crispin', 7], ['loy', 'maren', 6], ['loy', 'alaric', -8], ['tally', 'mercy'], later(2, .4, [['men', -70]], 'More soldiers heard that running is free. They ran.', [], '')], say: 'One of them kisses the floor. It is a dirty floor.' },
    { t: 'Make them serve one more year', ops: [['men', 30], ['loy', 'alaric', 3], ['loy', 'maren', -5], ['loy', 'crispin', -3]], say: 'They grumble all the way back to the camp.' },
    { t: 'Do it Alaric’s way', ops: [['loy', 'alaric', 12], ['men', 40], ['loy', 'agnes', -10], ['loy', 'crispin', -12]], say: 'The square is full and nobody speaks.', mem: ['crispin', 'You hanged thirty frightened farmers.'] }] }
];

// ---- cases. Two people, one truth. The player picks two of four tests, then decides.
// liar 0 or 1 is picked by chance; each test says what it shows for either answer. dull: a test that proves nothing.
K.CASES = [
{ id: 'goose', hard: 0, thing: 'goose', intro: 'Two farmers pull one goose into the hall. Each swears it is theirs. It bites them both.', a: { n: 'Hob', s: '“She is mine. I raised her in my yard by the pond. I feed her barley.”' }, b: { n: 'Wat', s: '“She is mine. She lives in my orchard. I feed her fallen apples.”' },
  tests: [
    { t: 'Let her go and watch', r: ['She runs straight for the pond road.', 'She runs straight for the orchard gate.'], why: 'An animal walks home.' },
    { t: 'See what she ate', r: ['Barley, still whole, on her beak.', 'Bits of apple skin on her beak.'], why: 'They told you two different dinners.' },
    { t: 'Ask who loves her more', r: ['They both cry. Hob cries louder.', 'They both cry. Wat cries louder.'], dull: 1, why: 'Anyone can cry.' },
    { t: 'Ask their friends', r: ['Hob’s friends say Hob. Wat’s friends say Wat.', 'Hob’s friends say Hob. Wat’s friends say Wat.'], dull: 1, why: 'Friends say what friends want.' }] },
{ id: 'will', hard: 1, thing: 'letter', intro: 'A rich miller died. His two children each hold a letter that says they get the mill. He taught them both to write.', a: { n: 'Tess', s: '“Father wrote mine last winter, by the fire. His own hand, his own ink.”' }, b: { n: 'Ned', s: '“Father wrote mine last summer, under the oak. Hers is a fake!”' },
  tests: [
    { t: 'Match the writing to his old bills', r: ['Both match. The miller taught both children to write.', 'Both match. The miller taught both children to write.'], dull: 1, why: 'Same teacher, same handwriting.' },
    { t: 'Ask who was in the room', r: ['The maid saw him write by the winter fire. She saw no summer letter.', 'The gardener saw him write under the oak. By winter he was too weak to hold a pen.'], why: 'They told you two different days.' },
    { t: 'Ask who needs the mill more', r: ['Tess has four children. Ned has debts.', 'Tess has four children. Ned has debts.'], dull: 1, why: 'Needing a thing does not make it yours.' },
    { t: 'Look at the seals', r: ['Both have the miller’s seal. It sat on an open desk.', 'Both have the miller’s seal. It sat on an open desk.'], dull: 1, why: 'Anyone could have used it.' }] },
{ id: 'purse', hard: 1, thing: 'coin', intro: 'One purse of gold was found on the road. Two travelers both say they dropped it.', a: { n: 'Mirel', s: '“It is mine. Thirty coins from selling fish at the harbor.”' }, b: { n: 'Osk', s: '“It is mine. Thirty coins from selling candles to the church.”' },
  tests: [
    { t: 'Look inside the purse', r: ['Thirty coins, a button and some road dust.', 'Thirty coins, a button and some road dust.'], dull: 1, why: 'Nobody had mentioned the button.' },
    { t: 'Drop the coins in hot water', r: ['Tiny silver scales float up.', 'A thin skin of wax floats up.'], why: 'Fish and candles leave different marks.' },
    { t: 'Count the coins', r: ['Thirty. They both said thirty.', 'Thirty. They both said thirty.'], dull: 1, why: 'Both already knew the number.' },
    { t: 'Make them swear on the crown', r: ['They both swear. Neither one blinks.', 'They both swear. Neither one blinks.'], dull: 1, why: 'A liar can swear too.' }] },
{ id: 'horse', hard: 0, thing: 'horse', intro: 'A gray horse stands in your hall. A soldier and a smith each say the other one stole it.', a: { n: 'Brannoc', s: '“I rode him to war. He knows the trumpet.”' }, b: { n: 'Ysolt', s: '“He pulls my cart. He knows the hammer, and no trumpet.”' },
  tests: [
    { t: 'Blow a trumpet behind him', r: ['He stamps and stands in line, ready.', 'He jumps and hides behind a bench.'], why: 'Only a war horse knows a trumpet.' },
    { t: 'Look for harness marks', r: ['Smooth shoulders. A saddle mark on his back.', 'Cart straps have worn lines on his shoulders.'], why: 'A cart and a saddle rub in different places.' },
    { t: 'Ask his name', r: ['“Thunder,” they both say. It is painted on his blanket.', '“Thunder,” they both say. It is painted on his blanket.'], dull: 1, why: 'The answer was on the blanket.' },
    { t: 'See who he walks to', r: ['He walks to the one holding an apple.', 'He walks to the one holding an apple.'], dull: 1, why: 'Horses like apples more than justice.' }] }
];
K.CASES.push(
{ id: 'sword', hard: 0, thing: 'sword', intro: 'Two knights claim the same fine sword. They have already ruined one of your tables.', a: { n: 'Sir Odo', s: '“Mine for twenty years! I fight with my left hand, and it knows me.”' }, b: { n: 'Dame Iva', s: '“Mine! I fight with my right hand. My mother gave it to me.”' },
  tests: [
    { t: 'Study the worn grip', r: ['The leather is worn for a left thumb.', 'The leather is worn for a right thumb.'], why: 'Twenty years in one hand leaves a mark.' },
    { t: 'Try their old scabbards', r: ['It slides into Odo’s. It sticks in Iva’s.', 'It slides into Iva’s. It sticks in Odo’s.'], why: 'A blade fits the sheath it lived in.' },
    { t: 'Ask what the sword is called', r: ['“Widow’s Kiss,” they both say. It is carved on the blade.', '“Widow’s Kiss,” they both say. It is carved on the blade.'], dull: 1, why: 'Anyone can read a blade.' },
    { t: 'Let them fight for it', r: ['Iva wins. Odo is sixty-one.', 'Iva wins. Odo is sixty-one.'], dull: 1, why: 'Winning a fight proves you can fight.' }] },
{ id: 'cake', hard: 1, thing: 'bread', intro: 'The city’s most famous honey bread. Two bakers each swear the other one stole the recipe.', a: { n: 'Ilse', s: '“It took me four years! The secret is what I do the night before.”' }, b: { n: 'Bram', s: '“It is my grandmother’s! The secret is in how you fold it.”' },
  tests: [
    { t: 'Lock both in your kitchen till noon', r: ['Bram’s loaf is a brick. Ilse asks for one more night, and then it is perfect.', 'Ilse’s loaf is a brick. Bram folds, bakes, and the guards start crying.'], why: 'Only the real owner can make it.' },
    { t: 'Ask for the list of ingredients', r: ['Two lists, exactly the same. Half the city knows it.', 'Two lists, exactly the same. Half the city knows it.'], dull: 1, why: 'The list was never the secret.' },
    { t: 'See who sells more of it', r: ['Bram sells twice as many. He has the better street.', 'Bram sells twice as many. He has the better street.'], dull: 1, why: 'Selling is not inventing.' },
    { t: 'Taste both loaves', r: ['Both are wonderful. You taste them again to be sure.', 'Both are wonderful. You taste them again to be sure.'], dull: 1, why: 'A good thief steals the taste too.' }] });
K.caseOf = g => K.CASES.find(c => c.id === g.cases[g.t < 6 ? 0 : 1]);
// the honest one is worked out from the save, so a reload shows the same case
K.honest = g => { let h = 7; for (const c of K.caseOf(g).id + g.t + g.traitor + g.claim2 + g.foePlan[0]) h = (h * 31 + c.charCodeAt(0)) | 0; return (h >>> 3) & 1; };
K.judged = (g, pick) => { const ok = pick === K.honest(g), c = K.caseOf(g), b = K.clone(g); K.apply(g, ok ? [['loy', 'agnes', 9], ['word', 4], ['loy', 'crispin', 3], ['tally', 'just']] : [['loy', 'agnes', -8], ['word', -6]]); K.remember(g, 'agnes', ok ? 'You judged a case and got it right.' : 'You gave the prize to a liar.'); g.chron.push({ t: g.t, art: 'scales', text: ok ? 'You judged well' : 'You believed a liar' }); g.phase = 'move'; return { ok, c, diff: K.diff(b, g) }; };
K.accuse = (g, k, early) => {
  const b = K.clone(g); let ok = false, off = []; if (k) g.flags.accused = g.t + 1;
  if (k) { ok = k === g.traitor; if (ok) { g.flags.caught = k; g.rev[k] = undefined; delete g.rev[k]; K.apply(g, [['word', 6], ['all', 4]]); off = g.prom.filter(p => p.to === k).map(K.promName); g.prom = g.prom.filter(p => p.to !== k); g.loy[k] = Math.max(g.loy[k], 55); K.remember(g, k, 'You arrested our lord. We follow you now.'); g.flags.fate = g.t + 1; } else { K.apply(g, [['loy', k, -34], ['word', -16], ['all', -4], ['foe', 100]]); K.remember(g, k, 'You called me a murderer. I was not.'); if (g.loy[k] <= 13) g.rev[k] = 1; } }
  g.chron.push({ t: g.t, art: k ? 'mask' : 'cup', text: !k ? 'You accused nobody' : ok ? 'You caught the poisoner' : 'You accused the wrong lord' }); g.phase = early && !g.hand ? 'end' : 'move'; if (early) g.errand = 1; return { ok, off, diff: K.diff(b, g) };
};
// what people say when you come to their land
K.VISIT = {
  agnes: ['Agnes walks you through the ovens at four in the morning. You leave with flour on your crown.', 'She introduces you to everyone by name. You remember eleven of them.', 'A boy asks if you are the real one. Agnes says, “We’ll see.”'],
  alaric: ['Alaric shows you where he taught your father to ride. For a minute he is only your uncle.', 'He makes you hold a pike until your arms shake. “Now you know what you are asking for.”', 'You eat with the soldiers. He watches who you sit beside.'],
  maren: ['Maren hands you a scythe. By sunset your hands bleed and nobody calls you Your Grace.', 'She shows you the good field and the drowned one. She does not say which one you are.', 'Supper is nine kinds of potato. You are told this is a compliment.'],
  dario: ['Dario’s table is forty feet long. The two of you sit at one end and talk about risk.', 'He shows you a map of every place that owes him money. It is a large map.', 'You drink something blue. He tells you two secrets. One might be true.'],
  sunniva: ['Sunniva takes you along the wall at night. Across the valley you count Vorland’s fires.', 'You split wood with her guards. She says nothing, which from her is a speech.', '“My mother died waiting for a king’s promise,” she says. Then she passes the bread.'],
  crispin: ['Crispin shows you a book with your own family in it. Some pages have been cut out.', 'You ring the evening bell yourself. It is much louder from below.', 'He feeds sixty people at his gate every night. Tonight you carry the soup.'] };
K.RED = { foe: 'She rides in without her army. She walks up to one small room at the top, and closes the door behind her.', alaric: '“My brother would have been proud of you,” he says. He rides there the same night.', maren: 'Maren looks at the towers and asks how much wheat the courtyard would hold.', dario: 'Dario has already ordered curtains.', sunniva: 'Sunniva walks every wall by hand before she says thank you.', crispin: '“Forty beds,” says the abbot, counting windows. “Forty beds for the sick.”', crown: 'You keep the key. In five castles, five lords hear about it over breakfast.' };

// ---- the scales: peace talks. Each thing you offer costs you something and is worth something to her.
K.TERMS = [
  { id: 'gold', name: '24 gold', art: 'coin', ops: [['gold', -24]], hint: ['Her army has not been paid since spring.', 'The Queen’s own vault is full. Gold bores her.'] },
  { id: 'grain', name: '24 grain', art: 'wheat', ops: [['grain', -24]], hint: ['Snow ruined the harvest in Vorland.', 'Vorland’s barns are full this year.'] },
  { id: 'fish', name: 'Fishing waters', art: 'ship', ops: [['loy', 'dario', -10]], hint: ['Her sailors sit at home with empty nets.', 'The Queen gets seasick. She hates boats.'] },
  { id: 'men', name: 'Release prisoners', art: 'sword', ops: [['loy', 'alaric', -9]], hint: ['Her nephew is in your prison.', 'She says caught soldiers can find their own way home.'] },
  { id: 'sorry', name: 'A public apology', art: 'letter', ops: [['word', -9]], hint: ['Your father insulted her at her own wedding.', 'She says words are wind.'] },
  { id: 'church', name: 'A bell for her church', art: 'bell', ops: [['gold', -10], ['loy', 'crispin', -5]], hint: ['She prays twice a day, for rain and for revenge.', 'She turned her last church into a stable.'] }];
K.talkSetup = g => { const w = g.worth, by = K.TERMS.map(t => t.id).sort((a, b) => w[b] - w[a]), ends = K.shuffle(g, [by[0], by[1], by[4], by[5]]).slice(0, g.ruler === 'trader' ? 4 : 2); return { worth: w, hints: ends.map(id => K.TERMS.find(t => t.id === id).hint[by.indexOf(id) < 2 ? 0 : 1]), need: 50 + g.tally.talk * 8, tries: 3 }; };
K.talkEnd = (g, s, on) => { const b = K.clone(g), sum = on.reduce((a, id) => a + s.worth[id], 0), ok = sum >= s.need; if (ok) { for (const id of on) K.apply(g, K.TERMS.find(t => t.id === id).ops); K.apply(g, [['peace', K.talkGain(g)], ['tally', 'talk']]); s.need0 = s.need; for (const t of K.TERMS) g.worth[t.id] = on.includes(t.id) ? Math.round(g.worth[t.id] * .5) : g.worth[t.id] + 7; g.chron.push({ t: g.t, art: 'scales', text: 'You bargained with Vorland', small: 1 }); } return { ok, diff: K.diff(b, g) }; };
})(typeof window !== 'undefined' ? window : globalThis);
