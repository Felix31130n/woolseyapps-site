// Run the Kingdom: the story. Why the Queen marches, what your old choices bring back to your door,
// and the ending that tells your own reign back to you. No screen code: the robots play it too.
(function (root) {
'use strict';
const K = root.K = root.K || {}, L = k => K.LORDS[k];
const pay = (to, res, n, q, loy, x) => ['promise', Object.assign({ to, res, n, in: q, loy }, x)];
const later = (q, p, a, at, b, bt) => ['later', q, p, a, at, b, bt];
const did = (g, id) => (g.did || {})[id], reds = g => g.prom.filter(p => p.kind === 'red');
const holder = g => g.red && L(g.red) ? g.red : null;

K.CARDS.push(
// ---- the turning point of year 2: the old king's own word
{ id: 'letter', who: 'tibbs', art: 'letter', title: 'A letter in your father’s hand', chron: 'You read your father’s last letter',
  text: g => `Tibbs, your old steward, locks the door first. “He wrote this four days before he died.” It says: “Redwater was taken from Queen Ragna’s family. I have given her my word that I will give it back.” ${g.flags.caught ? `So that is why ${L(g.flags.caught).name} killed him. And it is why she marches.` : 'So that is why she marches. And one of your lords killed him to stop it.'}`,
  ch: g => [
    g.red ? { t: 'Write to her and pay for the castle', ops: [['gold', -24], ['peace', 16]], say: `${g.red === 'crown' ? 'You' : L(g.red).name} will keep the towers. She will have the price, in gold, with your name under it. “It is a start,” her answer says.`, chron: 'You paid Ragna for Redwater' }
      : { t: 'Keep his word. Give Redwater back', ops: [['red', 'ragna']], say: 'You send the key north with your fastest rider. In the morning five lords want to know what you have done.', chron: 'You gave Redwater back to Ragna' },
    { t: 'Read it aloud to all the lords', ops: (g.flags.caught ? [] : [['clue']]).concat([['word', 7], ['peace', 8], ['lords', -5]]), say: g.flags.caught ? 'Nobody speaks for a long time. Then the abbot says, “He was a better man than we knew.”' : 'You watch their faces as you read. Four of them are shocked. One is not, and somebody else sees it too.', chron: 'You read the letter to the hall' },
    { t: 'Burn it and tell nobody', ops: [['loy', 'alaric', 8], ['men', 70], later(2, .4, [['word', -10], ['loy', 'sunniva', -8]], 'A servant saved a corner of the burnt letter. Now everybody knows what you hid.', [], 'Nobody ever asked about the letter you burned.')], say: g.flags.caught === 'alaric' ? 'It burns quickly. You tell your new captain in Stagmoor only that Vorland must be fought, and he sends you men the same day.' : 'It burns quickly. You tell your uncle only that Vorland must be fought, and he sends you men the same day.', chron: 'You burned the letter' }] },

// ---- what your own choices bring back. "why" says which choice opened this door
{ id: 'e_both', echo: 1, w: 6, who: 'alaric', art: 'castle', when: g => reds(g).length >= 2, why: 'Because you promised Redwater twice', title: 'They have compared notes', chron: 'Two lords, one castle, one lie',
  text: g => `Your uncle walks in with ${L(reds(g).find(p => p.to !== 'alaric').to).name} beside him. They have never agreed on anything before. “One castle,” says Alaric. “Two promises. We would both like to hear this.”`,
  ch: g => { const o = reds(g).find(p => p.to !== 'alaric').to; return [
    { t: 'Say sorry, and pay them both', ops: [['gold', -26], ['loy', 'alaric', 4], ['loy', o, 4]], say: 'They split the purse on your own table, coin by coin. The promises still stand.' },
    { t: '“You were testing me. So was I”', ops: [['word', -9], ['loy', 'alaric', 5], ['loy', o, 5]], say: 'Nobody believes it. But it is said so calmly that they leave to think it over.' },
    { t: '“Yes. I lied. Shout if you must”', ops: [['loy', 'alaric', -8], ['loy', o, -8], ['word', 9]], say: 'They shout. It takes an hour. Tibbs says he has never heard a ruler admit it before.' }]; } },
{ id: 'e_chair', echo: 1, w: 4, who: 'tibbs', art: 'sword', when: g => did(g, 'red1') === 2 && g.red !== 'alaric' && !g.rev.alaric && g.flags.caught !== 'alaric', why: 'Because you called your uncle a liar at your crowning', title: 'Your uncle’s empty chair', chron: 'Your uncle stayed away from court',
  text: 'Duke Alaric has not come to court for a month. “He eats with the soldiers,” says Tibbs. “He tells them about your father. He never says a bad word about you. He just stops talking when they ask.”',
  ch: [
    { t: 'Ride out and say you were wrong', ops: [['loy', 'alaric', 15], ['word', -4]], say: 'He lets you finish. Then he moves over on the bench. “Sit. The soup is terrible.”', mem: ['alaric', 'You came to my camp and said you were wrong.'] },
    { t: 'Give him command of the army', ops: [['loy', 'alaric', 11], ['men', 60], ['loy', 'sunniva', -5], ['loy', 'maren', -5]], say: 'He is back in his chair by supper. Two other lords look at theirs.' },
    { t: 'Leave the chair empty', ops: [['word', 4], ['loy', 'alaric', -9], ['loy', 'agnes', 4]], say: 'The city likes a ruler who does not beg. The soldiers are less sure.' }] },
{ id: 'e_cups', echo: 1, w: 2, who: 'crispin', art: 'cup', when: g => did(g, 'poison') === 0 && !g.flags.caught, why: 'Because you told the whole hall about the poison', title: 'Nobody will drink', chron: 'The lords brought their own cups',
  text: 'Five lords came to supper with five cups of their own and five servants to taste the soup. “They are watching each other,” says the abbot. “It cannot go on until autumn.”',
  ch: [
    { t: 'Drink from every cup yourself', ops: [['lords', 5], ['word', 4], later(1, .25, [['men', -50], ['all', -4]], 'You were ill for a week after you drank from every cup. People whispered.', [], 'You drank from every cup, and nothing happened.')], say: 'You go around the table, one cup after another. Nobody breathes until you sit down.', chron: 'You drank from every cup' },
    { t: 'Have the servants questioned', ops: [['gold', -16], ['clue'], ['lords', -3]], say: 'A kitchen boy remembers which servant asked for the King’s cup, and whose badge he wore.' },
    { t: 'Let them watch each other', ops: [['lords', -4], ['men', 80]], say: 'Frightened lords stay close to your guard. Some of them even pay for it.' }] },
{ id: 'e_maid', echo: 1, w: 2, who: 'quill', art: 'eye', when: g => did(g, 'poison') === 1 && !g.flags.caught, why: 'Because you searched for the poisoner in secret', title: 'The maid is gone', chron: 'Your witness disappeared',
  text: 'The maid who talked to your spies did not come to work. Her bed is cold. “Either she ran,” says Doctor Quill, “or somebody knows what she told you.”',
  ch: [
    { t: 'Send riders to find her', ops: [['gold', -15], ['clue'], ['loy', 'agnes', 5]], say: 'They find her in a barn, alive and furious. She remembers one more thing.', mem: ['agnes', 'You sent riders to find a maid.'] },
    { t: 'Announce that she told you all', ops: [['word', -5], ['lords', 3], ['foe', -90]], say: 'It is a lie, but somebody in the north stops writing letters. Vorland loses its eyes in your castle for a while.' },
    { t: 'Say nothing. It was a risk', ops: [['loy', 'agnes', -8], ['word', 3]], say: 'You write to her mother yourself. It is a short letter and it takes you all night.' }] },
{ id: 'e_wall', echo: 1, w: 2, who: 'agnes', art: 'skull', when: g => did(g, 'poison') === 2 && !g.flags.caught, why: 'Because you said the old king died of a fever', title: 'Five words on the castle wall', chron: 'The city learned about the poison',
  text: 'Somebody painted it in red, as high as a house: IT WAS NOT A FEVER. Agnes folds her arms. “They are asking me what else you are not telling them.”',
  ch: [
    { t: 'Stand under it and tell the truth', ops: [['word', 8], ['loy', 'agnes', 7], ['lords', -5]], say: 'You leave the paint where it is. By evening there are flowers under it.', chron: 'You told the city the truth', mem: ['agnes', 'You stood under the wall and told us the truth.'] },
    { t: 'Pay to find the painter', ops: [['gold', -14], ['clue'], ['loy', 'agnes', -6]], say: 'It was a cook. He was in the kitchen that night, and he saw a hand over the cup.' },
    { t: 'Paint over it', ops: [['loy', 'agnes', -9], ['lords', 4]], say: 'It takes three coats. You can still read it when it rains.' }] },
{ id: 'e_list', echo: 1, w: 5, who: 'crispin', art: 'skull', when: g => g.tally.broke > 0, why: g => `Because you broke ${g.tally.broke === 1 ? 'a promise' : g.tally.broke + ' promises'}`, title: 'The list on the church door', chron: 'They nailed up a list of your promises',
  text: g => `Somebody nailed it up in the night: every promise you ever made, with a line through ${g.tally.broke === 1 ? 'the one' : 'each one'} you broke. “I could take it down,” says the abbot. “They would only write a longer one.”`,
  ch: [
    { t: 'Sign your name under it', ops: [['word', 11], ['lords', -3]], say: 'You ask for a pen, and sign. The crowd goes very quiet. It is not a bad kind of quiet.', chron: 'You signed the list of your broken promises' },
    { t: 'Pay the ones you let down', ops: [['gold', -26], ['word', 7], ['all', 3]], say: 'It costs more than keeping the promise would have. That is the lesson, says Tibbs.' },
    { t: 'Tear it down', ops: [['word', -4], ['lords', 5], ['loy', 'crispin', -5]], say: 'The lords like a firm hand. The nail is still in the door.' }] },
{ id: 'e_bread', echo: 1, w: 3, who: 'agnes', art: 'bread', when: g => did(g, 'bread') === 0, why: 'Because you opened the royal barns', title: 'The city pays you back', chron: 'The city remembered the bread',
  text: '“Two hundred people are outside,” says Agnes. “Bakers, mostly. You fed them when it cost you. They want to know what you need.”',
  ch: [
    { t: '“Stand on the walls with me”', ops: [['men', 190], ['loy', 'agnes', 3]], say: 'They bring rolling pins and bread shovels. Alaric shows them which end of a spear is which.', chron: 'The bakers joined your army' },
    { t: '“Fill the barns again”', ops: [['grain', 34], ['loy', 'agnes', 3]], say: 'A line of carts from every street, one sack each. It takes until dark.' },
    { t: '“Nothing. Go home and bake”', ops: [['loy', 'agnes', 12], ['word', 6]], say: 'They go home. The next morning there is a warm loaf on every step of the castle.' }] },
{ id: 'e_wheat', echo: 1, w: 3, who: 'maren', art: 'wheat', when: g => did(g, 'draft') === 0, why: 'Because you let Alaric take one farmer in ten', title: 'Nobody left to cut the wheat', chron: 'Goldenrye had no hands for the fields',
  text: 'Lady Maren puts a dry stalk on your table. “This one fell over by itself. The rest are waiting for the men you took. Wheat does not wait.”',
  ch: [
    { t: 'Send the farmers home', ops: [['men', -120], ['loy', 'maren', 15], ['grain', 14]], say: 'They sing all the way down the road. Your uncle watches from the wall and says nothing.', mem: ['maren', 'You sent my farmers home.'] },
    { t: 'Send the lords to cut it', ops: [['grain', 18], ['loy', 'maren', 8], ['loy', 'dario', -7], ['loy', 'alaric', -5]], say: 'Count Dario cuts wheat in silk gloves. People come from three villages to watch.', chron: 'You sent the lords to cut wheat' },
    { t: 'Leave it. We need soldiers', ops: [['grain', -14], ['loy', 'maren', -8], ['men', 40]], say: '“Then feed them speeches,” says Maren.' }] },
{ id: 'e_hang', echo: 1, w: 5, who: 'boy', art: 'skull', when: g => did(g, 'deserter') === 2, why: 'Because you hanged the soldiers who ran', title: 'A boy at the gate', chron: 'A hanged man’s son came to the gate',
  text: 'He is nine. He has walked for four days. “My father was one of the thirty,” he says. “I want to see what you look like.”',
  ch: [
    { t: 'Kneel, and tell him why', ops: [['loy', 'agnes', 8], ['loy', 'crispin', 8], ['loy', 'alaric', -6]], say: 'You talk for an hour. He does not forgive you. He does eat the soup.' },
    { t: 'Pay all thirty families', ops: [['gold', -30], ['loy', 'agnes', 9], ['loy', 'maren', 8], ['loy', 'crispin', 9]], say: 'It does not fix it. Every family takes the money, and nobody says thank you.' },
    { t: 'Have him sent home', ops: [['loy', 'crispin', -7], ['loy', 'alaric', 6], ['word', 3]], say: 'A guard gives him a ride. The guard asks to be moved to other duties.' }] },
{ id: 'e_toe', echo: 1, w: 3, who: 'crispin', art: 'bell', when: g => did(g, 'relic') === 0, why: 'Because you blessed a chicken bone', title: 'The bone has healed somebody', chron: 'The chicken bone worked a miracle',
  text: 'Abbot Crispin is white. “A blind woman touched the toe and now she can see. They are walking here from every land. What do I tell them? What do I tell her?”',
  ch: [
    { t: '“Tell them to bring gold”', ops: [['gold', 34], ['word', -8]], say: 'By Sunday there is a market. You can buy small wooden toes.' },
    { t: '“Feed them. Ask for nothing”', ops: [['grain', -14], ['all', 4], ['loy', 'crispin', 6]], say: 'Six thousand people sleep in the fields. In the morning they pick up their own rubbish.' },
    { t: '“Tell her the truth”', ops: [['word', 9], ['loy', 'crispin', -6]], say: 'She laughs until she cries. “I know what a chicken looks like now,” she says. “Thank you.”' }] },
{ id: 'e_cousin', echo: 1, w: 4, who: 'dario', art: 'ring', when: g => did(g, 'marry') === 0, why: 'Because you said you would think about his cousin', title: 'The cousin has arrived', chron: 'Dario’s cousin came to visit',
  text: 'Eleven carts, two cooks and a parrot. Dario beams. His cousin does not. “I was told you had thought about it,” she says. “For two years I have been hearing about your thinking.”',
  ch: [
    { t: 'Marry her', ops: [['gold', 40], ['loy', 'dario', 14], ['lords', -5]], say: 'It is a good wedding. The parrot learns one word, and it is not a nice one.', chron: 'You married Dario’s cousin' },
    { t: 'Ask her to run your treasury', ops: [['gold', 16], ['loy', 'dario', -6], ['word', 4]], say: 'She finds four mistakes before lunch. “This,” she says, “I would have come for in one year.”', chron: 'Dario’s cousin took over the treasury' },
    { t: 'Say no at last', ops: [['gold', -12], ['loy', 'dario', -8], ['word', 8]], say: '“Good,” she says. “I like a clear answer.” She leaves you the parrot.' }] },
{ id: 'e_lie', echo: 1, w: 4, who: 'halvard', art: 'mask', when: g => did(g, 'spy') === 0, why: 'Because you sent her spy home with a lie', title: 'Four thousand knights', chron: 'Vorland asked about your four thousand knights',
  text: 'Halvard, the Queen’s envoy, looks around your yard. He counts six horses and a goat. “My Queen heard you have four thousand knights. She asks me to admire them.”',
  ch: [
    { t: 'Dress up the farmers', ops: [['gold', -16], ['foe', -170], ['loy', 'maren', -5]], say: 'Four hundred farmers in borrowed helmets walk past the same window ten times. He counts them all.', chron: 'Four hundred farmers played four thousand knights' },
    { t: '“They are asleep. Do not wake them”', ops: [['word', -4], ['foe', -70], ['loy', 'agnes', 4]], say: 'He almost laughs. He will tell her he heard snoring.' },
    { t: 'Admit it. Talk about peace', ops: [['peace', 15], ['foe', 60], ['word', 5]], say: '“She will be angry,” he says. “Then she will be curious. Curious is better.”' }] },
{ id: 'e_nephew', echo: 1, w: 5, who: 'alaric', art: 'axe', when: g => g.tally.raid > 0, why: 'Because you raided her camps', title: 'A prisoner with a famous name', chron: 'You captured the Queen’s nephew',
  text: 'Your raiders brought back a boy of sixteen with silver on his boots. “That is Ragna’s nephew,” says Alaric. “She raised him. He bites.”',
  ch: [
    { t: 'Send him home with a horse', ops: [['peace', 18], ['loy', 'alaric', -9]], say: 'He is so surprised that he forgets to bite. He takes a letter from you to his aunt.', chron: 'You sent the Queen’s nephew home' },
    { t: 'Ask her for gold', ops: [['gold', 42], ['peace', -8], ['loy', 'dario', 4]], say: 'The gold comes in one week. So does a note with only one word on it.' },
    { t: 'Keep him until the war is over', ops: [['foe', -160], ['loy', 'crispin', -8], ['loy', 'alaric', 5]], say: 'Some of her captains will not march while he is in your tower. He writes his name on every wall.' }] },
{ id: 'e_cradle', echo: 1, w: 3, who: g => holder(g), art: 'castle', when: g => holder(g) && !g.rev[g.red] && g.flags.caught !== g.red, why: g => `Because you gave Redwater to ${L(g.red).name}`, title: 'The locked room at Redwater', chron: 'A cradle was found at Redwater',
  text: g => `${L(g.red).name} does not look pleased for somebody with a new castle. “There was a locked room. A small bed, a wooden wolf, and a name cut into the wall: RAGNA. Did you know she was born there?”`,
  ch: g => [
    { t: 'Send the wooden wolf to her', ops: [['peace', 16], ['loy', 'alaric', -5]], say: 'No answer comes. But her scouts stop burning farms for a while.', chron: 'You sent Ragna her wooden wolf' },
    { t: 'Show it to the soldiers', ops: [['men', 90], ['loy', 'crispin', -5]], say: '“She thinks this land is hers,” you tell them. That is all it takes.' },
    { t: 'Lock the room again', ops: [['loy', g.red, 9], ['word', -3]], say: `${L(g.red).name} puts the key in your hand. “I would rather not own that one.”` }] },
{ id: 'e_fate', echo: 1, w: 60, fate: 1, who: 'tibbs', art: 'mask', when: g => g.flags.caught && g.flags.fate && g.t >= g.flags.fate, why: g => `Because you caught ${L(g.flags.caught).name}`, title: 'The poisoner asks to speak', chron: 'You decided what to do with the poisoner',
  text: g => `Tibbs brings ${L(g.flags.caught).name} up from the tower. There is no begging. ${K.MOTIVE[g.flags.caught]} Everyone waits for you to say what happens now.`,
  ch: [
    { t: 'The tower, for life', ops: [['word', 6], ['lords', -2]], say: 'The key makes a small sound. Four lords look at the floor and think about their own letters.', chron: 'The poisoner went to the tower for life' },
    { t: 'Send the poisoner to Queen Ragna', ops: [['peace', 14], ['loy', 'alaric', -5], ['loy', 'sunniva', -5]], say: '“You killed the one man who would have paid me back,” the Queen says at the gate. She does not raise her voice.', chron: 'You sent the poisoner to Queen Ragna' },
    { t: 'Home, under guard, for good', ops: [['all', 4], ['word', -6]], say: 'Some call it mercy and some call it weakness. The villages light candles either way.', chron: 'You let the poisoner live at home, under guard' }] },
{ id: 'e_saying', echo: 1, w: 3, who: 'dario', art: 'seal', when: g => g.tally.kept >= 3 && !g.tally.broke && g.word >= 74, why: g => `Because you have kept all ${g.tally.kept} of your promises`, title: 'A new saying in the harbor', chron: 'Merchants began to swear by your word',
  text: g => `“When two merchants shake hands now, do you know what they say?” asks Dario. “‘As good as the ${g.title}’s word.’ It is very bad for business. Everybody has to be honest.”`,
  ch: g => [
    { t: 'Borrow against it', ops: [['gold', 46], pay('dario', 'gold', 50, 2, 2)], say: 'He does not even ask you to sign. “If I cannot trust that,” he says, “I should sell the ships.”' },
    { t: 'Ask who wants to serve', ops: [['men', 140], ['loy', 'sunniva', 4]], say: 'They come from towns you have never heard of. One of them has walked past two other kings.' },
    { t: 'Send the saying to Vorland', ops: [['peace', 14], ['loy', 'sunniva', 3]], say: `Queen Ragna writes back one line. ${g.red === 'ragna' ? '“Your father gave me his word, and you kept it. I tell people that too.”' : did(g, 'letter') === 0 ? '“You paid what you said you would. I have met worse.”' : '“Your father had a good word too. I am still waiting for my castle.”'}` }] }
);

// pick the consequence that fits this reign best; null when nothing you did has come back yet
const NAME = { alaric: /Alaric|uncle/, maren: /Maren/, dario: /Dario/, sunniva: /Sunniva/, crispin: /Crispin|abbot/i };
K.echoes = g => K.CARDS.filter(c => { if (!c.echo || g.seen.includes(c.id) || !c.when(g)) return false; const w = K.val(c.who, g), x = g.flags.caught; if (g.rev[w] || w === x) return false; return !(x && !c.fate && NAME[x].test(K.val(c.text, g) + JSON.stringify(K.val(c.ch, g).map(y => y.t + y.say)))); });
K.echo = g => { const a = K.echoes(g); if (!a.length) return null; let tot = a.reduce((s, c) => s + c.w, 0) * K.rnd(g); for (const c of a) if ((tot -= c.w) <= 0) return c; return a[0]; };

// what the person in front of you remembers best, for the line under their words
const DULL = /came to visit|You promised|asked me to wait/;
K.recall = (g, w) => (g.mem[w] || []).find(m => m[0] < g.t && !DULL.test(m[1])) || null;

// why each of them did it. All five knew about the letter
K.MOTIVE = {
  alaric: '“I lost four hundred men taking Redwater. He was going to give it back with a letter.”',
  maren: '“My two sons died for that castle. Then he was going to hand it back as if they had not.”',
  dario: '“He borrowed my money against that castle. He was giving away what he owed me.”',
  sunniva: '“My mother died holding that border. He was going to make it all for nothing.”',
  crispin: '“Redwater’s rents feed sixty people at my gate every night. He was going to give them to her.”'
};

// ---- your reign, told back to you. Every sentence comes from something you did
K.tale = (g, whole) => {
  const o = [], d = id => did(g, id), c2 = L(g.claim2).name, T = g.tally, on = id => g.seen.includes(id) && d(id) != null;
  if (on('red1')) o.push('You took the crown the night the old king died. ' + ['Before breakfast you had promised Redwater Castle to Duke Alaric.', 'Duke Alaric wanted Redwater Castle, and you paid him to forget it.', 'You called the first man who knelt a liar. Duke Alaric did not forget it.'][Math.max(0, d('red1'))]);
  const red = () => {
    if (g.red) o.push(g.red === 'ragna' ? 'You gave Redwater, the castle everyone wanted, back to the Queen it was taken from.' : g.red === 'crown' ? 'You kept Redwater, the castle everyone wanted.' : `You gave Redwater, the castle everyone wanted, to ${L(g.red).name}.` + (g.red !== 'alaric' && g.red !== g.claim2 ? ` Alaric and ${c2} had to hear it from somebody else.` : ''));
    else if (whole && (d('red1') === 0 || d('red2') === 0)) o.push('You had promised Redwater, and you never gave it.');
  }; if (g.red !== 'ragna') red();
  if (on('letter')) o.push('Then you found your father’s letter. He had given his word to the Queen of Vorland. ' + [g.red === 'ragna' ? 'You kept it for him.' : 'You paid her for the castle instead.', 'You read it out loud, to everyone.', 'You burned it.'][Math.max(0, d('letter'))]);
  if (g.red === 'ragna' && d('letter') !== 0) red();
  for (const c of K.CARDS.filter(c => c.echo && !c.fate && g.seen.includes(c.id) && d(c.id) != null).slice(0, 2)) { const x = g.chron.find(z => z.id === c.id), t = x && x.text; if (t) o.push(`${K.val(c.why, g)}, ${/^(Dario|Goldenrye|Vorland)/.test(t) ? t : t[0].toLowerCase() + t.slice(1)}.`); }
  if (T.kept + T.broke) o.push(!T.kept ? (T.broke === 1 ? 'You broke the one promise that came due.' : `You broke all ${T.broke} promises that came due.`) : T.broke ? `You kept ${T.kept} ${T.kept === 1 ? 'promise' : 'promises'} and broke ${T.broke}.` : T.kept === 1 ? 'One promise came due, and you kept it.' : `${T.kept} promises came due, and you kept them all.`);
  if (g.flags.caught) o.push(`You caught ${L(g.flags.caught).name}, who poisoned your father. ${K.MOTIVE[g.flags.caught]}${['', ' You chose the tower.', ' You sent the poisoner to the Queen.', ' You let the poisoner live.'][(did(g, 'e_fate') == null ? -1 : did(g, 'e_fate')) + 1] || ''}`); else if (whole) o.push(`You never found out who poisoned your father. It was ${L(g.traitor).name}. ${K.MOTIVE[g.traitor]}`);
  if (whole) o.push({ won: 'In autumn of year 3 the armies met, and Vorland went home.', peace: g.red === 'ragna' ? `In ${K.when(g.t).toLowerCase().replace(',', ' of')} Queen Ragna came with no army. She slept in the room where she was born, and signed in the morning.` : `In ${K.when(g.t).toLowerCase().replace(',', ' of')} Queen Ragna signed. The two armies ate supper together, badly.`, lost: `In autumn of year 3 the armies met, and ${g.flags.fell === 3 ? 'all three of your' : 'two of your three'} fields fell.`, deposed: 'Three lands turned away, one after another. One morning the castle doors would not open for you.' }[g.over]);
  return o;
};
// what became of the six, by how you left them: true to you, unsure, or lost to you
const FATE = {
  agnes: ['Agnes named a loaf after you. It is small, plain, and always sold out.', 'Agnes still says, “We’ll see.”', 'Agnes tells the story of your reign in four words, and none of them are kind.'],
  alaric: ['Alaric teaches your children to ride. He pretends it is a duty.', 'Alaric went home to Stagmoor. He sends one letter a year, about horses.', 'Alaric never came back to court. His chair is still there.'],
  maren: ['Maren planted a tree at your gate and told nobody. You found out from the apples.', 'Maren pays what she owes on the day it is due, and not one day before.', 'Maren feeds her own villages first now. She learned that from you.'],
  dario: ['Dario named his biggest ship after you. He charges people to look at it.', 'Dario kept every paper you ever signed, just in case.', 'Dario sails for other kings now. He says they pay better.'],
  sunniva: ['Sunniva hung your flag on her wall. In Blackpine they do that only for family.', 'Sunniva still counts the fires across the valley, and still counts on nobody.', 'Sunniva took down your flag. She folded it neatly and sent it back.'],
  crispin: ['The abbot wrote your name in his book, and cut no pages out.', 'The abbot prays for you. He will not say what he asks for.', 'The abbot has a page about you. He has not decided if he will keep it.']
};
K.fates = g => K.IDS.map(k => ({ k, v: g.loy[k], s: g.flags.caught === k ? 'g' : g.rev[k] || g.loy[k] < 35 ? 'b' : g.loy[k] >= 55 ? 'g' : '', t: g.flags.caught === k ? `${[`${L(k).name} sits in the tower.`, `${L(k).name} died in Vorland, far from ${L(k).land}.`, `${L(k).name} grows roses behind a locked gate.`][did(g, 'e_fate') || 0]} ${L(k).land} is run by your captain, and runs well.` : g.rev[k] ? `${L(k).land} turned against you and never came back.` : FATE[k][g.loy[k] >= 55 ? 0 : g.loy[k] >= 35 ? 1 : 2] }));
if (typeof module !== 'undefined') module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
