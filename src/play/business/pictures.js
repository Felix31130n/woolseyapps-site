/* Which picture goes with which page. Set here after every picture was compared with its words (Dec 29 2026).
   "lesson:page" -> picture. A page that opens a lesson uses the lesson's scene. run:lesson lists the pictures of a run's turns. */
{ const T = {
  'giveup:5': 'watcht', 'value:5': 'deal', 'side:4': 'pay', 'chain:5': 'stops', 'move:6': 'aisle', 'income:0': 'shops2', 'income:5': 'reports', 'loan:4': 'flobike', 'loan:5': 'bank', 'own:4': 'vanp', 'own:5': 'book', 'balance:4': 'bakes2', 'balance:5': 'book', 'paid:2': 'lunchb', 'paid:5': 'mail', 'final3:3': 'vansign', 'odds:4': 'toss',
  'house:0': 'closed', 'side4:0': 'closed', 'share:3': 'ship', 'share:5': 'share', 'fixed:4': 'cars',
  'even:5': 'onestore', 'pins:5': 'sale', 'stay:5': 'months', 'side5:5': 'yoga', 'final5:5': 'vanclean',
  'pricewar:5': 'onestore', 'cutprice:5': 'aisle', 'dilemma:0': 'pizza2', 'dilemma:1': 'pizza2', 'dilemma:2': 'pizza2', 'dilemma:4': 'pizza2', 'ratios:4': 'loaf', 'side6:3': 'pizza2',
  'ton:4': 'dinner', 'scale:3': 'yoga', 'scale:4': 'bigstore', 'slump:4': 'closed', 'slump:5': 'safe', 'makebuy:4': 'vanp', 'makebuy:5': 'vanp', 'rivals4:4': 'tapw', 'rivals4:5': 'onestore', 'cheat:3': 'cofcheap', 'whorules:5': 'check', 'giving:4': 'library', 'final7:2': 'shelf',
  'whofor:4': 'onestore', 'need:2': 'counter', 'need:5': 'bag', 'decide:0': 'toss', 'decide:4': 'counter', 'askthem:0': 'lunchb', 'askthem:1': 'lunchb', 'askthem:4': 'talk2', 'fourps:3': 'shopm', 'fourps:4': 'counter', 'brand:1': 'pills', 'monthly:2': 'sew', 'monthly:3': 'sew', 'mailorder:5': 'parcel', 'threeprices:0': 'marks', 'threeprices:2': 'lunchb', 'threeprices:4': 'counter', 'adwork:3': 'coupon', 'adwork:4': 'crowd', 'hearabout:3': 'phonemsg', 'hearabout:4': 'phonemsg', 'lifetime:5': 'counter', 'walkerco:3': 'jars', 'walkerco:5': 'crowd', 'honest:1': 'winclean', 'whopays:5': 'check', 'side8:0': 'paylater', 'side8:2': 'paylater', 'side8:4': 'counter',
  'fivedollars:0': 'line', 'fivedollars:2': 'plant', 'roi:5': 'cars',
  'bankrun:3': 'phonemsg', 'measure:5': 'country', 'cutback:4': 'house', 'realraise:4': 'cbankp', 'realraise:5': 'prices', 'twoinflations:2': 'cbankp', 'twoinflations:4': 'aisle', 'yen:2': 'yen', 'tariff:2': 'washer', 'tariff:3': 'washer',
  'motivation:4': 'headset', 'handover:5': 'kitchen', 'payandpart:0': 'hire', 'change:0': 'dept', 'change:1': 'dept', 'change:2': 'counter',
  'normal:4': 'bell', 'normal:5': 'watcht', 'sample:4': 'crowd', 'jit:1': 'aisle', 'jit:3': 'chip', 'waste:4': 'kitchen', 'stock:4': 'aisle', 'box:1': 'port', 'box:5': 'port',
  'disruption:0': 'copier', 'disruption:1': 'copier', 'abroad:2': 'globe',
  'diversify:2': 'down', 'diversify:4': 'umbrella', 'diversify:5': 'down', 'bonds:2': 'bond', 'bonds:3': 'bond', 'bonds:4': 'bond', 'costcapital:5': 'weigh', 'irr:1': 'weigh', 'irr:2': 'weigh', 'irr:3': 'talk2', 'irr:4': 'weigh', 'multiples:2': 'down', 'lbo:2': 'cookies', 'giveback:2': 'share', 'giveback:5': 'safe', 'workingcap:2': 'aisle', 'enron:4': 'reports', 'crash2008:3': 'domino',
  'network:4': 'net', 'churn:1': 'months', 'churn:3': 'phonemsg', 'churn:4': 'months', 'loseonpurpose:0': 'parcel', 'loseonpurpose:1': 'parcel', 'loseonpurpose:3': 'parcel', 'loseonpurpose:4': 'parcel', 'runway:1': 'down', 'mvp:0': 'shoes', 'mvp:1': 'shoes', 'mvp:2': 'counter', 'mvp:3': 'phonemsg', 'mvp:4': 'idea', 'venture:5': 'share', 'machine:2': 'phonemsg', 'ethics:2': 'cars', 'ethics:5': 'meet', 'side15:2': 'phonemsg',
  'findproblem:2': 'talk2', 'onesale:0': 'vangut', 'onesale:4': 'phonemsg', 'onesale:5': 'idea', 'permits:2': 'permit', 'firstyear:4': 'vangut', 'firstyear:5': 'months', 'premortem:0': 'mail', 'premortem:4': 'umbrella', 'buyone:1': 'washer',
}, R = {
  final6: { 5: 'cofup' }, disruption: { 0: 'copier', 1: 'copier' }, runway: { 1: 'deal', 2: 'down' }, final15: { 0: 'parcel' }, final10: {},
};
const L = BIZ.all, by = id => L.find(x => x.id == id);
for (const k in T) { const [id, i] = k.split(':'), x = by(id), q = x && x.pages[i]; if (!q) { continue } if (q.k == 'open') x.scene = T[k]; else if (q.scene) q.scene = T[k]; else q.art = T[k] }
for (const id in R) if (by(id) && by(id).pages.some(q => q.k == 'run')) for (const i in R[id]) by(id).pages.find(q => q.k == 'run').turns[i].pic = R[id][i] }
