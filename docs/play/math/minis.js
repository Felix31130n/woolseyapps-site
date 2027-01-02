/* Level games: one hands-on game after every level, about every 2-3 minutes of play.
   "Touch the math": you set the answer with your finger, the picture shows how close you were.
   Round kinds (one gesture each: touch, slide, Check):
     line = tap where the number goes on a line          arc  = aim an angle on a half circle
     plot = tap a point on a grid                         dial = slide to change a picture (fill a bar, tilt a line...)
     mc   = (tests and daily only) tap one of 3 answers
   Every round has a "why" shown after it, so a miss still teaches.
   Four levels keep the memory game "Match it" (players liked it): w5l3, w9l1, w9l3, w10l1.
   MINIS[levelId] = {type:'touch', n, verb, rule, round()} or {type:'match', n, rule, pairs()}. A pair is [card, card, why they go together]. */
(function () {
  'use strict';
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const f = x => { x = Math.round(x * 1e6) / 1e6; return String(x).replace('-', '\u2212'); };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const neg = v => v < 0 ? `(${f(v)})` : f(v);
  const plus = v => v === 0 ? '' : v < 0 ? ` \u2212 ${f(-v)}` : ` + ${f(v)}`;
  const mx = m => m === 1 ? 'x' : m === -1 ? '\u2212x' : f(m) + 'x';
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const same = ([a, b]) => { const k = b.split('/')[0] / a.split('/')[0]; return [a, b, `top and bottom both times ${k}.`]; };
  const M = (n, rule, pairs, k) => ({ type: 'match', n, rule, pairs: () => { const out = [], seen = new Set(); for (const p of shuffle(pairs.slice())) { if (seen.has(p[0]) || seen.has(p[1])) continue; seen.add(p[0]); seen.add(p[1]); out.push(p); if (out.length >= (k || 5)) break; } return out; } });
  const T = (n, verb, rule, round) => ({ type: 'touch', n, verb, rule, round });
  const line01 = (o) => Object.assign({ kind: 'line', min: 0, max: 1, ends: ['0', '1'] }, o);

  const MINIS = {
    /* ---- World 1: fractions ---- */
    w1l1: T('Fill It', 'Fill it', 'Slide along the bar to color the fraction, then tap Check.', () => {
      const b = R(2, 8), a = R(1, b - 1);
      return { kind: 'dial', ask: `Color <b>${a}/${b}</b> of the bar`, min: 0, max: b, step: 1, start: 0, v: a,
        pic: v => ({ k: 'bar', bars: [{ n: b, k: v, lab: `${b} equal pieces` }] }), fmt: v => `${v}/${b}`,
        why: `${a}/${b} means ${a} of the ${b} equal pieces.` };
    }),
    w1l2: M('Same Twins', 'Find the fractions that are the same amount.', [['1/2', '2/4'], ['1/3', '2/6'], ['3/4', '6/8'], ['2/5', '4/10'], ['1/4', '2/8'], ['2/3', '4/6'], ['1/5', '2/10'], ['3/5', '6/10'], ['1/2', '5/10'], ['3/4', '9/12'], ['2/3', '8/12'], ['1/3', '4/12']].map(same)),
    w1l3: T('Fraction Line', 'Place it', 'Tap where each fraction goes on the line from 0 to 1.', () => {
      const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 8], [5, 8], [7, 8], [1, 6], [5, 6]]);
      return line01({ label: `${a}/${b}`, v: a / b, ticks: b, why: `Cut the line into ${b} equal steps and count ${a} from 0.` });
    }),
    w1l4: T('Add It Up', 'Fill it', 'Color the bar to show the two fractions added together.', () => {
      for (let t = 0; t < 50; t++) {
        const n = pick([4, 6, 8]), ds = { 4: [2, 4], 6: [2, 3, 6], 8: [2, 4, 8] }[n], q1 = pick(ds), q2 = pick(ds), p = R(1, q1 - 1), r = R(1, q2 - 1);
        if (gcd(p, q1) !== 1 || gcd(r, q2) !== 1) continue;
        const v = p * n / q1 + r * n / q2; if (v > n || (v === n && Math.random() < .8)) continue;
        return { kind: 'dial', ask: `Color <b>${p}/${q1} + ${r}/${q2}</b>`, min: 0, max: n, step: 1, start: 0, v,
          pic: x => ({ k: 'bar', bars: [{ n, k: x, lab: `${n} equal pieces` }] }), fmt: x => `${x}/${n}`,
          why: q1 === q2 ? `Same bottoms: add the tops. ${p} + ${r} = ${p + r}, so ${p + r}/${q1}${q1 !== n ? `, which is ${v}/${n} of this bar` : ''}.` : `Make the bottoms match: ${[[p, q1], [r, q2]].filter(z => z[1] !== n).map(z => `${z[0]}/${z[1]} = ${z[0] * n / z[1]}/${n}`).join(' and ')}. Then ${p * n / q1}/${n} + ${r * n / q2}/${n} = ${v}/${n}.` };
      }
      return { kind: 'dial', ask: 'Color <b>1/2 + 1/4</b>', min: 0, max: 4, step: 1, start: 0, v: 3, pic: x => ({ k: 'bar', bars: [{ n: 4, k: x, lab: '4 equal pieces' }] }), fmt: x => `${x}/4`, why: '1/2 = 2/4. 2/4 + 1/4 = 3/4.' };
    }),
    /* ---- World 2: negatives and decimals ---- */
    w2l1: T('Number Line Drop', 'Place it', 'Tap where each number goes on the line.', () => {
      let v; do v = Math.random() < .75 ? R(-9, -1) : R(1, 9); while (!v);
      return { kind: 'line', min: -10, max: 10, ends: ['\u221210', '10'], mid: '0', ticks: 20, exact: true, label: f(v), ask: `Tap where <b>${f(v)}</b> goes`, v, why: `${f(v)} is ${Math.abs(v)} ${Math.abs(v) === 1 ? 'step' : 'steps'} ${v < 0 ? 'LEFT' : 'right'} of 0.` };
    }),
    w2l2: T('Hop It', 'Slide it', 'Slide to where you land after the hop, then tap Check.', () => {
      for (;;) {
        const a = R(-6, 6), b = R(-6, 6), sub = Math.random() < .5; if (!b) continue; const e = sub ? -b : b, res = a + e; if (res < -10 || res > 10 || !res) continue;
        return { kind: 'line', min: -10, max: 10, ends: ['\u221210', '10'], mid: '0', ticks: 20, exact: true, readout: true, ask: `Start at ${f(a)}. Find <b>${f(a)} ${sub ? '\u2212' : '+'} ${neg(b)}</b>`, v: res, mark: a,
          why: `${sub && b < 0 ? 'Minus a negative moves right. ' : !sub && b < 0 ? 'Adding a negative moves left. ' : ''}Start at ${f(a)}, hop ${Math.abs(e)} ${e < 0 ? 'left' : 'right'}: ${f(res)}.` };
      }
    }),
    w2l3: T('Decimal Drop', 'Place it', 'Tap where each decimal goes on the line from 0 to 1.', () => {
      const v = pick([.1, .2, .25, .3, .4, .5, .6, .7, .75, .8, .9, .05, .45, .95]);
      return line01({ mid: '0.5', label: f(v), v, ticks: 10, why: `${f(v)} = ${Math.round(v * 100)} hundredths: ${Math.round(v * 100)}% of the way from 0 to 1.` });
    }),
    w2l4: T('Sign Drop', 'Slide it', 'Slide to the answer. Tap Check. Watch the signs!', () => {
      const a = R(2, 6), b = R(2, 6), na = Math.random() < .6, nb = Math.random() < .5, div = Math.random() < .3;
      const A = na ? -a : a, B = nb ? -b : b, res = div ? A : A * B, expr = div ? `${f(A * B)} \u00f7 ${neg(B)}` : `${f(A)} \u00d7 ${neg(B)}`;
      const nn = (div ? (A * B < 0) + (B < 0) : (A < 0) + (B < 0));
      return { kind: 'line', min: -40, max: 40, ends: ['\u221240', '40'], mid: '0', ticks: 8, exact: true, readout: true, ask: `Find <b>${expr}</b>`, v: res, traps: [[-res, 'Check the sign!']],
        why: `${nn === 1 ? 'One negative: the answer is negative.' : nn === 2 ? `Two negatives ${div ? 'divided' : 'multiplied'} make a positive.` : 'No negatives: positive.'} ${expr} = ${f(res)}.` };
    }),
    /* ---- World 3: ratios and percents ---- */
    w3l1: T('Mix It', 'Fill it', 'Slide to add enough yellow to keep the recipe the same.', () => {
      let a, b; do { a = R(1, 4); b = R(1, 4); } while (a === b || gcd(a, b) !== 1); const k = R(2, 3);
      return { kind: 'dial', ask: `Recipe: <b>${a} blue for every ${b} yellow</b>. You have ${a * k} blue.`, min: 0, max: 12, step: 1, start: 0, v: b * k,
        pic: v => ({ k: 'bar', bars: [{ n: 12, k: a * k, lab: `blue: ${a * k}` }, { n: 12, k: 0, k2: v, lab: `yellow: ${v}` }] }), fmt: v => `${v} yellow`,
        why: `${a * k} blue is ${k} times ${a}, so you need ${k} \u00d7 ${b} = ${b * k} yellow.` };
    }),
    w3l2: T('Price Line', 'Slide it', 'Find the price of one first. Then slide to the answer.', () => {
      let u, n1, n2; do { u = R(2, 9); n1 = R(2, 5); n2 = R(2, 6); } while (n1 === n2 || n2 * u > 58);
      return { kind: 'line', min: 0, max: 60, ends: ['$0', '$60'], mid: '$30', ticks: 12, exact: true, readout: true, ask: `${n1} cost $${n1 * u}. Find the price of <b>${n2}</b>`, v: n2 * u,
        why: `One costs $${n1 * u} \u00f7 ${n1} = $${u}. So ${n2} cost ${n2} \u00d7 $${u} = $${n2 * u}.` };
    }),
    w3l3: T('Percent Fill', 'Fill it', 'Slide to color that percent of the 100 squares.', () => {
      const p = pick([10, 20, 25, 30, 40, 45, 50, 60, 65, 70, 75, 80, 90, 15, 35]);
      return { kind: 'dial', ask: `Color <b>${p}%</b> of the squares`, min: 0, max: 100, step: 5, start: 0, v: p,
        pic: v => ({ k: 'grid', on: v }), fmt: v => `${v}%`, why: `Percent means out of 100: ${p}% is ${p} of the 100 squares (${Math.floor(p / 10)} full ${p < 20 ? 'row' : 'rows'}${p % 10 ? ' and a half' : ''}).` };
    }),
    w3l4: T('Sale Line', 'Slide it', 'Work out the new price, then slide to it.', () => {
      for (;;) {
        const P = pick([20, 40, 60, 80]), pct = pick([10, 20, 25, 50, 75]), d = P * pct / 100, off = Math.random() < .6; const res = off ? P - d : P + d;
        if (res > 100 || d % 1) continue;
        return { kind: 'line', min: 0, max: 100, ends: ['$0', '$100'], mid: '$50', ticks: 10, exact: true, readout: true, ask: off ? `$${P} item, <b>${pct}% off</b>. Find the new price` : `$${P} meal plus a <b>${pct}% tip</b>. Find the total`, v: res,
          why: `${pct}% of $${P} is $${d}. $${P} ${off ? '\u2212' : '+'} $${d} = $${res}.` };
      }
    }),
    /* ---- World 4: order and powers ---- */
    w4l1: T('Order Drop', 'Slide it', 'Do times before plus and minus, then slide to the answer.', () => {
      for (;;) {
        const a = R(2, 9), b = R(2, 6), c = R(2, 6), form = R(0, 2);
        const [e, v, why] = form === 0 ? [`${a} + ${b} \u00d7 ${c}`, a + b * c, `\u00d7 first: ${b} \u00d7 ${c} = ${b * c}. Then ${a} + ${b * c} = ${a + b * c}.`]
          : form === 1 ? [`${b} \u00d7 ${c} + ${a}`, b * c + a, `\u00d7 first: ${b} \u00d7 ${c} = ${b * c}. Then + ${a} = ${b * c + a}.`]
            : [`${b * c + a} \u2212 ${b} \u00d7 ${c}`, a, `\u00d7 first: ${b} \u00d7 ${c} = ${b * c}. Then ${b * c + a} \u2212 ${b * c} = ${a}.`];
        if (v > 50) continue;
        return { kind: 'line', min: 0, max: 50, ends: ['0', '50'], mid: '25', ticks: 10, exact: true, readout: true, ask: `Find <b>${e}</b>`, v, why, traps: form === 2 ? [[(b * c + a - b) * c, `Going left to right gives ${(b * c + a - b) * c}. Times comes first!`]] : [[(a + b) * c, `Adding first gives ${(a + b) * c}. Times comes first!`]] };
      }
    }),
    w4l2: T('Bracket Drop', 'Slide it', 'Do the brackets first, then slide to the answer.', () => {
      for (;;) {
        const a = R(1, 8), b = R(1, 8), c = R(2, 6), sub = Math.random() < .3; if (sub && a < 2) continue;
        const s = sub ? a : a + b, inner = sub ? `${a + b} \u2212 ${b}` : `${a} + ${b}`, v = s * c; if (v > 60) continue;
        return { kind: 'line', min: 0, max: 60, ends: ['0', '60'], mid: '30', ticks: 12, exact: true, readout: true, ask: `Find <b>(${inner}) \u00d7 ${c}</b>`, v,
          why: `Brackets first: ${inner} = ${s}. Then ${s} \u00d7 ${c} = ${v}.` };
      }
    }),
    w4l3: T('Power Drop', 'Slide it', 'Work out the power, then slide to it.', () => {
      const [b, e] = pick([[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2]]), sup = { 2: '\u00b2', 3: '\u00b3', 4: '\u2074', 5: '\u2075', 6: '\u2076' }[e];
      return { kind: 'line', min: 0, max: 100, ends: ['0', '100'], mid: '50', ticks: 10, exact: true, readout: true, ask: `Find <b>${b}${sup}</b>`, v: b ** e, traps: b * e === b ** e ? [] : [[b * e, `${b * e} is ${b} \u00d7 ${e}.`]], why: `${b}${sup} = ${Array(e).fill(b).join(' \u00d7 ')} = ${b ** e}.${b * e === b ** e ? '' : ` Not ${b} \u00d7 ${e}!`}` }; /* Dec 21: 2\u00b2 = 2 \u00d7 2, so no 'Not 2 \u00d7 2' there */
    }),
    w4l4: T('Square Builder', 'Build it', 'Slide to grow the square. Area = how many small squares inside.', () => {
      const s = R(2, 9);
      return { kind: 'dial', ask: `Build a square with area <b>${s * s}</b>`, min: 1, max: 10, step: 1, start: 1, v: s,
        pic: v => ({ k: 'rect', w: v, h: v }), fmt: v => `side ${v}`, why: `${s} \u00d7 ${s} = ${s * s}, so \u221a${s * s} = ${s}.` };
    }),
    /* ---- World 5: equations ---- */
    w5l1: T('Balance Drop', 'Slide it', 'Find x so both sides balance, then slide to it.', () => {
      const x = R(1, 11), a = R(1, 9);
      return { kind: 'line', min: 0, max: 12, ends: ['0', '12'], mid: '6', ticks: 12, exact: true, readout: true, ask: `<b>x + ${a} = ${x + a}</b>. Find x`, v: x, pic: x + a <= 20 ? { k: 'scale', L: [1, a], R: [0, x + a] } : undefined,
        why: `Take ${a} off both sides: x = ${x + a} \u2212 ${a} = ${x}.` };
    }),
    w5l2: T('Two-Step Drop', 'Slide it', 'Undo the plus, share out, then slide to x.', () => {
      const x = R(1, 11), a = R(2, 5), b = R(1, 9);
      return { kind: 'line', min: 0, max: 12, ends: ['0', '12'], mid: '6', ticks: 12, exact: true, readout: true, ask: `<b>${a}x + ${b} = ${a * x + b}</b>. Find x`, v: x,
        why: `Take ${b} off both sides: ${a}x = ${a * x}. Share by ${a}: x = ${x}.` };
    }),
    w5l3: M('Words to Math', 'Match the words with the equation.', [['double it is 10', '2x = 10', 'double means 2 times x.'], ['add 3, get 8', 'x + 3 = 8', 'add 3 means + 3.'], ['take 2, get 5', 'x \u2212 2 = 5', 'take 2 means \u2212 2.'], ['half is 4', 'x \u00f7 2 = 4', 'half means \u00f7 2.'], ['triple is 9', '3x = 9', 'triple means 3 times x.'], ['add 7, get 9', 'x + 7 = 9', 'add 7 means + 7.']]),
    w5l4: T('Both Sides Drop', 'Slide it', 'Get the x\u2019s on one side, solve, then slide to x.', () => {
      const x = R(1, 11), a = R(3, 6), c = R(1, a - 1), b = R(1, 9), d = (a - c) * x + b;
      return { kind: 'line', min: 0, max: 12, ends: ['0', '12'], mid: '6', ticks: 12, exact: true, readout: true, ask: `<b>${mx(a)} + ${b} = ${mx(c)} + ${d}</b>. Find x`, v: x,
        why: `Take ${mx(c)} off both sides: ${mx(a - c)} + ${b} = ${d}. Then ${a - c === 1 ? '' : `${mx(a - c)} = ${d - b}, so `}x = ${x}.` };
    }),
    /* ---- World 6: graphs and lines ---- */
    w6l1: T('Point Drop', 'Plot it', 'Tap the point: across first, then up or down.', () => {
      let x, y; do { x = R(-5, 5); y = R(-5, 5); } while (!x || !y);
      return { kind: 'plot', ask: `Tap the point <b>(${f(x)}, ${f(y)})</b>`, plane: { r: 6 }, x, y, why: `Go ${Math.abs(x)} ${x < 0 ? 'LEFT' : 'right'}, then ${Math.abs(y)} ${y < 0 ? 'DOWN' : 'up'}.` };
    }),
    w6l2: T('Tilt It', 'Tilt it', 'Slide to tilt the line. Slope = steps up for every 1 across.', () => {
      const m = pick([-3, -2, -1, -0.5, 0.5, 1, 2, 3]);
      return { kind: 'dial', ask: `Tilt the line to <b>slope ${f(m)}</b>`, min: -4, max: 4, step: .5, start: 0, v: m,
        pic: v => ({ k: 'plane', r: 6, lines: [{ m: v, b: 0 }] }), partial: true, fmt: v => `slope ${f(v)}`,
        why: `Slope ${f(m)}: for every 1 across it goes ${m > 0 ? 'up' : 'down'} ${f(Math.abs(m))}${m % 1 ? ` (${m > 0 ? 'up' : 'down'} 1 for every 2 across)` : ''}.` };
    }),
    w6l3: T('On the Line', 'Plot it', 'Put x into the rule to get y. Tap that point.', () => {
      for (;;) {
        const m = pick([-2, -1, 1, 2, 3]), b = R(-3, 3), x = R(-4, 4), y = m * x + b; if (Math.abs(y) > 5) continue;
        const eq = `y = ${mx(m)}${plus(b)}`;
        return { kind: 'plot', ask: `Tap the point on <b>${eq}</b> where x = ${f(x)}`, plane: { r: 6 }, after: { r: 6, lines: [{ m, b }] }, x, y,
          why: `y = ${f(m)} \u00d7 ${neg(x)}${plus(b)} = ${f(y)}. The point is (${f(x)}, ${f(y)}).` };
      }
    }),
    w6l4: T('Crossing', 'Plot it', 'Tap the point where the two lines meet.', () => {
      for (;;) {
        const x0 = R(-4, 4), y0 = R(-4, 4), m1 = pick([-2, -1, 1, 2, 3, 0.5]), m2 = pick([-3, -2, -1, 1, 2, -0.5]); if (m1 === m2) continue;
        const b1 = y0 - m1 * x0, b2 = y0 - m2 * x0; if (b1 % 1 || b2 % 1 || Math.abs(b1) > 8 || Math.abs(b2) > 8) continue;
        return { kind: 'plot', ask: `Where do <b>y = ${mx(m1)}${plus(b1)}</b> and <b>y = ${mx(m2)}${plus(b2)}</b> meet?`, plane: { r: 6, lines: [{ m: m1, b: b1 }, { m: m2, b: b2, c: '#e3357a' }] }, x: x0, y: y0,
          why: `(${f(x0)}, ${f(y0)}) works in both: ${f(m1)} \u00d7 ${neg(x0)}${plus(b1)} = ${f(y0)} and ${f(m2)} \u00d7 ${neg(x0)}${plus(b2)} = ${f(y0)}.` };
      }
    }),
    /* ---- World 7: shapes ---- */
    w7l1: T('Angle Aim', 'Aim it', 'Tap the half circle to aim the angle.', () => {
      if (Math.random() < .5) { const v = pick([30, 45, 60, 90, 120, 135, 150]); return { kind: 'arc', min: 0, max: 180, ends: ['0\u00b0', '180\u00b0'], label: v + '\u00b0', v, why: v === 90 ? '90\u00b0 is straight up.' : `90\u00b0 is straight up. ${v}\u00b0 is ${v < 90 ? 'less' : 'more'} than that.` }; }
      const a = pick([30, 40, 50, 60, 70]), b = pick([20, 30, 40, 50, 60, 80]); if (a + b >= 170) return MINIS.w7l1.round();
      return { kind: 'arc', min: 0, max: 180, ends: ['0\u00b0', '180\u00b0'], ask: `A triangle has angles <b>${a}\u00b0 and ${b}\u00b0</b>. Aim the third angle`, v: 180 - a - b, why: `A triangle\u2019s angles add to 180\u00b0: 180\u00b0 \u2212 ${a}\u00b0 \u2212 ${b}\u00b0 = ${180 - a - b}\u00b0.` };
    }),
    w7l2: T('Rectangle Builder', 'Build it', 'Slide to change the width. Area = squares inside. Perimeter = the way around.', () => {
      const h = R(2, 4), w = R(2, 8), ar = Math.random() < .55;
      return ar ? { kind: 'dial', ask: `Make the <b>area ${h * w}</b> (height is ${h})`, min: 1, max: 10, step: 1, start: 1, v: w, pic: v => ({ k: 'rect', w: v, h }), fmt: v => `width ${v}`, why: `${h} \u00d7 ${w} = ${h * w} squares inside.` }
        : { kind: 'dial', ask: `Make the <b>perimeter ${2 * (w + h)}</b> (height is ${h})`, min: 1, max: 10, step: 1, start: 1, v: w, pic: v => ({ k: 'rect', w: v, h, fill: false, edge: true }), fmt: v => `width ${v}`, why: `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} all the way around.` };
    }),
    w7l3: T('Circle Drop', 'Place it', 'Use \u03c0 \u2248 3.14. Tap the answer on the line.', () => {
      const r = R(1, 5), ar = Math.random() < .5, v = Math.round((ar ? 3.14 * r * r : 2 * 3.14 * r) * 100) / 100;
      return ar ? { kind: 'line', min: 0, max: 80, ends: ['0', '80'], mid: '40', ticks: 8, tol: 5, traps: [[Math.round(2 * 3.14 * r * 100) / 100, `The distance around is ${f(Math.round(2 * 3.14 * r * 100) / 100)}. Area is \u03c0 \u00d7 r \u00d7 r.`]], ask: `Radius ${r}. Tap the <b>area</b>`, v, pic: { k: 'circle', r, fill: true }, why: `\u03c0 \u00d7 r \u00d7 r = 3.14 \u00d7 ${r} \u00d7 ${r} \u2248 ${f(v)} square units.` }
        : { kind: 'line', min: 0, max: 40, ends: ['0', '40'], mid: '20', ticks: 8, tol: 2, traps: [[Math.round(3.14 * r * 100) / 100, `\u03c0 \u00d7 r is ${f(Math.round(3.14 * r * 100) / 100)}. Around is 2 \u00d7 \u03c0 \u00d7 r.`]], ask: `Radius ${r}. Tap the <b>distance around</b>`, v, pic: { k: 'circle', r, edge: true }, why: `2 \u00d7 \u03c0 \u00d7 r = 2 \u00d7 3.14 \u00d7 ${r} \u2248 ${f(v)}.` };
    }),
    w7l4: T('Long Side', 'Slide it', 'Square the short sides, add, find the square root, then slide.', () => {
      const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [12, 5, 13], [4, 3, 5], [12, 9, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20], [16, 12, 20]]);
      return { kind: 'line', min: 0, max: 20, ends: ['0', '20'], mid: '10', ticks: 20, exact: true, readout: true, traps: [[a + b, `Just adding the sides gives ${a + b}. Square them first!`]], ask: `Short sides <b>${a} and ${b}</b>. How long is the long side?`, v: c, pic: { k: 'right', a, b, c, lc: '?' },
        why: `${a}\u00b2 + ${b}\u00b2 = ${a * a} + ${b * b} = ${c * c}, and \u221a${c * c} = ${c}.` };
    }),
    /* ---- World 8: chance and data ---- */
    w8l1: T('Chance Line', 'Place it', 'Tap how likely it is: never (left) to always (right).', () => {
      const o = pick([{ label: 'heads on a coin', v: .5, why: '1 of 2 sides: 1/2.' }, { label: 'rolling a 6', v: 1 / 6, why: '1 of 6 sides: 1/6.' }, { label: '3 red, 1 blue: pick red', v: .75, why: '3 of 4 are red: 3/4.' }, { label: '1 red, 3 blue: pick red', v: .25, why: '1 of 4 is red: 1/4.' }, { label: 'the sun rises tomorrow', v: 1, why: 'It always happens: 1.' }, { label: 'rolling a 7 on one die', v: 0, why: 'A die only goes to 6: never, 0.' }, { label: '2 red, 3 blue: pick red', v: .4, why: '2 of 5 are red: 2/5.' }, { label: 'rolling an even number', v: .5, why: '2, 4, 6: 3 of 6 = 1/2.' }, { label: '1 red, 4 blue: pick blue', v: .8, why: '4 of 5 are blue: 4/5.' }]);
      return line01({ ends: ['never', 'always'], mid: '1/2', ticks: 4, label: o.label, v: o.v, why: o.why });
    }),
    w8l2: T('Dice Ways', 'Slide it', 'Count the ways, then slide to that number.', () => {
      const t = pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), ways = 6 - Math.abs(t - 7), hi = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === t) hi.push([a, b]);
      return { kind: 'line', min: 0, max: 6, ends: ['0', '6'], mid: '3', ticks: 6, exact: true, readout: true, ask: `How many ways can two dice add to <b>${t}</b>?`, v: ways, pic: { k: 'dice' }, after: { k: 'dice', hi },
        why: `${ways} of the 36 squares add to ${t}, so the chance is ${ways}/36.` };
    }),
    w8l3: T('Balance Point', 'Slide it', 'Slide the red triangle to the average: where the dots would balance.', () => {
      for (;;) {
        const n = pick([4, 5]), vals = Array.from({ length: n }, () => R(0, 10)), s = vals.reduce((a, b) => a + b, 0); if (s % n || new Set(vals).size < 3) continue;
        return { kind: 'dial', ask: 'Slide to the <b>average</b> (the balance point)', min: 0, max: 10, step: 1, start: 0, v: s / n,
          pic: v => ({ k: 'dots', vals, mark: v, markT: 'average?' }), fmt: v => f(v), why: `Add them: ${vals.join(' + ')} = ${s}. Share by ${n}: ${s / n}.` };
      }
    }),
    w8l4: T('Middle Finder', 'Slide it', 'Slide the red triangle to the median (middle) or the mode (most).', () => {
      for (;;) {
        const n = pick([5, 7]), vals = Array.from({ length: n }, () => R(0, 10)), srt = vals.slice().sort((a, b) => a - b), cnt = {}; vals.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
        const top = Math.max(...Object.values(cnt)), modes = Object.keys(cnt).filter(k => cnt[k] === top);
        if (Math.random() < .5 && top >= 2 && modes.length === 1) { const mo = +modes[0]; return { kind: 'dial', ask: 'Slide to the <b>mode</b> (the number that shows up most)', min: 0, max: 10, step: 1, start: 0, v: mo, pic: v => ({ k: 'dots', vals, mark: v, markT: 'mode?' }), fmt: v => f(v), why: `${mo} shows up ${top} times, more than any other.` }; }
        const md = srt[(n - 1) / 2];
        return { kind: 'dial', ask: 'Slide to the <b>median</b> (the middle one)', min: 0, max: 10, step: 1, start: 0, v: md, pic: v => ({ k: 'dots', vals, mark: v, markT: 'median?' }), fmt: v => f(v), why: `In order: ${srt.join(', ')}. The middle one is ${md}.` };
      }
    }),
    /* ---- World 9: functions and curves ---- */
    w9l1: M('Machine Pairs', 'Match in with out. The machine does \u00d7 2 + 1.', [['in 1', 'out 3'], ['in 2', 'out 5'], ['in 3', 'out 7'], ['in 4', 'out 9'], ['in 5', 'out 11'], ['in 10', 'out 21']].map(([a, b]) => [a, b, `${a.slice(3)} \u00d7 2 + 1 = ${b.slice(4)}.`])),
    w9l2: T('Find the Bottom', 'Plot it', 'Read the rule and tap the lowest point of the U.', () => {
      const h = R(-3, 3), k = R(-4, 3), eq = `y = ${h ? `(x ${h > 0 ? '\u2212' : '+'} ${Math.abs(h)})\u00b2` : 'x\u00b2'}${plus(k)}`;
      return { kind: 'plot', ask: `Tap the bottom of <b>${eq}</b>`, plane: { r: 6 }, after: { r: 6, fns: [{ fn: x => (x - h) * (x - h) + k }] }, x: h, y: k,
        why: `The bracket is 0 when x = ${f(h)}, so the bottom is (${f(h)}, ${f(k)}).${h ? ` x ${h > 0 ? '\u2212' : '+'} ${Math.abs(h)} moves the U ${h > 0 ? 'right' : 'left'}.` : ''}` };
    }),
    w9l3: M('Factor Pairs', 'Match each one with its brackets.', [['x\u00b2 + 3x + 2', '(x + 1)(x + 2)'], ['x\u00b2 + 5x + 6', '(x + 2)(x + 3)'], ['x\u00b2 + 4x + 3', '(x + 1)(x + 3)'], ['x\u00b2 + 7x + 12', '(x + 3)(x + 4)'], ['x\u00b2 + 6x + 5', '(x + 1)(x + 5)'], ['x\u00b2 + 6x + 8', '(x + 2)(x + 4)']].map(([a, b]) => { const [p, q] = b.match(/\d+/g).map(Number); return [a, b, `${p} + ${q} = ${p + q} and ${p} \u00d7 ${q} = ${p * q}.`]; }), 4),
    w9l4: T('Growth Drop', 'Slide it', 'Keep multiplying, then slide to the answer.', () => {
      for (;;) {
        const a = R(1, 5), m = pick([2, 2, 3]), k = R(2, 5), v = a * m ** k; if (v > 100) continue;
        return { kind: 'line', min: 0, max: 100, ends: ['0', '100'], mid: '50', ticks: 10, exact: true, readout: true, traps: [[a * m * k, `${a * m * k} is ${a} \u00d7 ${m} \u00d7 ${k}. Multiply by ${m} again each step.`]], ask: `Start with ${a}. <b>${m === 2 ? 'Double' : 'Triple'} it ${k} times</b>. Find where you end up`, v,
          why: `${a}${Array(k).fill(` \u00d7 ${m}`).join('')} = ${v}. Each step multiplies: that is exponential growth.` };
      }
    }),
    /* ---- World 10: trig and calculus ---- */
    w10l1: M('SOH CAH TOA', 'Match each side or ratio with its name.', [['opposite \u00f7 hypotenuse', 'sin', 'SOH: Sin, Opposite, Hypotenuse.'], ['adjacent \u00f7 hypotenuse', 'cos', 'CAH: Cos, Adjacent, Hypotenuse.'], ['opposite \u00f7 adjacent', 'tan', 'TOA: Tan, Opposite, Adjacent.'], ['the longest side', 'hypotenuse', 'it is across from the square corner.']], 4),
    w10l2: T('Wave Maker', 'Stretch it', 'Slide to stretch the wave to the right height (amplitude).', () => {
      const A = pick([1, 1.5, 2, 2.5, 3, 3.5]);
      return { kind: 'dial', ask: `Stretch the wave to <b>amplitude ${f(A)}</b>`, min: .5, max: 4, step: .5, start: A === 1 ? 2.5 : .5, v: A,
        pic: v => ({ k: 'plane', r: 4, wide: true, lab: 1, deg: true, fns: [{ fn: x => v * Math.sin(x * Math.PI / 2) }] }), partial: true, fmt: v => `amplitude ${f(v)}`,
        why: `Amplitude ${f(A)}: the wave goes ${f(A)} above the middle line and ${f(A)} below.` };
    }),
    w10l3: T('Tangent Tilt', 'Tilt it', 'Slide to tilt the dashed line until it just touches the curve.', () => {
      const k = 1, x0 = pick([-2, -1, 1, 2, 0]), c = pick([0, 0, -2, 1]), eq = `y = ${k === 1 ? '' : '\u00bd'}x\u00b2${plus(c)}`, m = 2 * k * x0;
      return { kind: 'dial', ask: `Tilt the line to just touch <b>${eq}</b> at x = ${f(x0)}`, min: -6, max: 6, step: 1, start: x0 >= 0 ? -2 : 2, v: m,
        pic: v => ({ k: 'plane', r: 6, fns: [{ fn: x => k * x * x + c }], tan: { x: x0, y: k * x0 * x0 + c, m: v }, pts: [{ x: x0, y: k * x0 * x0 + c }] }), partial: true, fmt: v => `slope ${f(v)}`,
        why: `For ${eq} the slope at x is ${k === 1 ? '2x' : 'x'}${c ? ' (moving it up or down changes nothing)' : ''}: ${k === 1 ? `2 \u00d7 ${neg(x0)} = ` : ''}${f(m)}. That slope is the derivative.` };
    }),
    w10l4: T('Trip Meter', 'Slide it', 'Slide the time until the yellow area is the right distance.', () => {
      if (Math.random() < .6) { const s = R(1, 4), t = pick([1, 1.5, 2, 2.5, 3, 4, 5, 6].filter(t => s * t <= 20)); const D = s * t; return { kind: 'dial', ask: `Speed ${s} m/s. Slide the time to make <b>${f(D)} meters</b>`, min: 0, max: 6, step: .5, start: 0, v: t, pic: v => ({ k: 'speed', m: 0, b: s, to: v }), partial: true, fmt: v => `${f(v)} seconds (${f(s * v)} meters)`, why: `${s} m/s \u00d7 ${f(t)} s = ${f(D)} meters: the yellow rectangle.` }; }
      const t = pick([2, 3, 4, 5, 6]), D = t * t / 2;
      return { kind: 'dial', ask: `Speeding up: after t seconds the speed is t m/s. Slide to make <b>${f(D)} meters</b>`, min: 0, max: 6, step: .5, start: 0, v: t, pic: v => ({ k: 'speed', m: 1, b: 0, to: v }), partial: true, fmt: v => `${f(v)} seconds (${f(v * v / 2)} meters)`, why: `The yellow triangle: half \u00d7 ${t} \u00d7 ${t} = ${f(D)} meters.` };
    })
  };
  window.MINIS = MINIS;
  window.MINIS_TYPES = { touch: 'Play it', match: 'Match it' };
})();
