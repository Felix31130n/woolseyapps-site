// Run the Team: a one-minute school. How to read the way a team lines up, then a few tries. It uses the same field and the same names as the game.
(function (root) {
'use strict';
const F = root.FO, st = (us, form) => ({ us, y: us ? 60 : 40, to: 10, down: 1, form: form || 'even' });
// show: [title, words, what is drawn]. ask: [what is drawn, right answer, wrong answer, why]. The answers are the names on the play sheet
F.SCHOOL = {
  off: { name: 'How to read a defense',
    show: [
      ['Your men and the ball', 'The blue line is the ball. You get four tries to reach the yellow line. Reach it and you get four more. Now look at the other team.', st(1), { def: 'man', mark: 'who' }],
      ['They crowd the line', 'Count the men close to the ball. Seven is a crowd. They expect a run, so nobody is left far back. Throw it deep, over them.', st(1), { def: 'stack', mark: 'stack' }],
      ['They sit back deep', 'Now two men wait far back for a long throw. That leaves room up front. Run the ball.', st(1), { def: 'zone', mark: 'zone' }],
      ['Three men creep up to rush', 'They will run at your quarterback. A long throw takes too long. Get rid of the ball fast with a quick throw or a short toss.', st(1), { def: 'blitz', mark: 'blitz' }],
      ['A man on every receiver', 'One man sticks to each receiver, so a short toss is covered at once. That leaves fewer men in the middle. Run there.', st(1), { def: 'man', mark: 'man' }],
      ['What the big number means', '67% means it works 67 times in 100, so it still fails 33 times. Below it are the yards it gets on average. A long throw fails more often, but gains far more.', st(1), { def: 'zone', play: 'inside' }]],
    ask: [['zone', 'inside', 'deep', 'Two men were waiting far back, so the long throw was covered and the middle was open.'], ['stack', 'deep', 'inside', 'Seven men were up close to stop a run, and nobody was far back.'], ['blitz', 'screen', 'deep', 'Three men came running. A short toss goes right past them.'], ['man', 'inside', 'screen', 'Every receiver had a man next to him, so the short toss was covered. The middle had fewer men.']] },
  def: { name: 'How to read an offense',
    show: [
      ['They spread out wide', 'Now they have the ball. Four men stand apart, ready to catch. That is mostly a throw. Put a man on each one, or stay deep.', st(0, 'wide'), { def: 'none', mark: 'wide' }],
      ['They squeeze in tight', 'Extra men stand close to block. That is mostly a run. Crowd the line and stop it.', st(0, 'big'), { def: 'none', mark: 'big' }],
      ['Look at the yards they need', 'If they line up like normal, look at the yellow line. When it is far away and they are running out of tries, they have to throw.', st(0, 'even'), { def: 'none' }]],
    ask: [['big', 'stack', 'zone', 'They squeezed in tight to block for a run.'], ['wide', 'man', 'stack', 'Four men were ready to catch. A crowd at the line leaves them open.']] } };
F.schoolState = (k, i) => { const a = F.SCHOOL[k].ask[i], S = st(k === 'off' ? 1 : 0, k === 'off' ? 'even' : a[0]); return [S, k === 'off' ? { def: a[0] } : { def: 'none' }, a[0]]; };
})(typeof window !== 'undefined' ? window : globalThis);
