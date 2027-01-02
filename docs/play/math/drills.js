/* Learn Math: real-life training. Exercises done away from the phone, two per world.
   free:true = in the free version (all of Worlds 1-2, plus the first exercise of every world). */
window.MATH_TRAIN = {
  rules: [
    ['Pencil first, phone last', 'Work it out on paper or in your head. Use a calculator only to check.'],
    ['Guess before you work', 'Say a rough answer out loud first. Then see how close you got. That is how number sense grows.'],
    ['Ten minutes a day', 'A short exercise every day beats a long one every Sunday.'],
    ['Write your numbers down', 'Keep a small notebook. Seeing last week\u2019s numbers shows you how far you\u2019ve come.']
  ],
  drills: [
    /* World 1: Fractions */
    { id: 'recipe', w: 'w1', free: true, name: 'Half the Recipe', time: '10 min', need: 'A recipe, measuring cups',
      why: 'Cooking is fractions you can eat. Halving and doubling a recipe uses every fraction skill at once.',
      steps: ['Pick any recipe with at least 5 ingredients.', 'Write a new list with every amount cut in half. For example, 3/4 cup becomes 3/8 cup.', 'For amounts with no cup for them, find a way with the cups you have: 3/8 cup is 1/4 cup plus 1/8 cup (2 tablespoons).', 'Now write the list again for a double batch.'],
      check: 'Half of a fraction: double the bottom number (3/4 \u2192 3/8). Double: double the top number, then simplify (3/4 \u2192 6/4 = 1 1/2).',
      goal: 'Every amount halved and doubled correctly, with no calculator.' },
    { id: 'pizza', w: 'w1', free: true, name: 'Fair Shares', time: '5 min', need: 'Paper, scissors (or a real pizza)',
      why: 'Splitting things fairly is where fractions came from. Folding paper shows why 2/4 and 1/2 are the same.',
      steps: ['Cut out 3 paper circles the same size.', 'Fold the first into halves, the second into quarters, the third into eighths. Mark the fold lines.', 'Shade 1/2 of the first, 2/4 of the second and 4/8 of the third. Lay them on top of each other.', 'Now shade 3/8 and 1/4 on fresh circles and guess which is bigger before you compare.'],
      check: 'The three shaded parts match exactly: 1/2 = 2/4 = 4/8. And 3/8 is bigger than 1/4, because 1/4 = 2/8.',
      goal: 'Name 3 fractions equal to 1/2 and explain why, using your circles.' },

    /* World 2: Negatives & Decimals */
    { id: 'thermo', w: 'w2', free: true, name: 'Temperature Swing', time: '7 days, 1 min a day', need: 'A weather app or thermometer',
      why: 'Temperature is the number line you already live on. The change from a low to a high is subtraction with negatives.',
      steps: ['Each morning, write today\u2019s low and high temperature.', 'Work out the swing: high minus low. If the low is below zero, subtracting a negative means adding.', 'Pick a very cold city in winter, like Fairbanks, and do the same for its numbers.', 'At the end of the week, find the biggest swing and the smallest.'],
      check: 'High 5, low \u22128: swing = 5 \u2212 (\u22128) = 13 degrees. Count it on a number line to be sure.',
      goal: '7 days of swings, each one right when you count it on a number line.' },
    { id: 'receipt', w: 'w2', free: true, name: 'Receipt Check', time: '10 min', need: 'A grocery receipt, pencil',
      why: 'Adding decimals without lining up the dot is the most common money mistake there is. Receipts give you free practice.',
      steps: ['Take a receipt with at least 6 items. Cover the total with your thumb.', 'Guess the total by rounding each price to the nearest dollar.', 'Now add the exact prices on paper. Line up the decimal points first.', 'Uncover the total and compare (tax may explain a small gap).'],
      check: 'Your exact sum should match the receipt\u2019s subtotal to the penny. Your rounded guess should be within a few dollars.',
      goal: 'Exact sum matches to the penny, and your guess lands within $3.' },

    /* World 3: Ratios & Percents */
    { id: 'tip', w: 'w3', free: true, name: 'Tip in Your Head', time: '5 min', need: 'Any bill or menu',
      why: 'Ten percent is just moving the decimal one place. From there, every tip is a quick step away.',
      steps: ['Pick a bill or 5 menu prices.', 'Find 10% by moving the decimal one place left: $46.00 \u2192 $4.60.', 'For 20%, double it. For 15%, add half of the 10%.', 'Do all 5 in your head, then check with a calculator.'],
      check: '$46 bill: 10% = $4.60, 20% = $9.20, 15% = $4.60 + $2.30 = $6.90.',
      goal: 'Five tips in your head, each within 25 cents.' },
    { id: 'unitprice', w: 'w3', name: 'Best Deal Hunt', time: '15 min', need: 'A store aisle or shopping site',
      why: 'Unit price is a ratio: cost per one ounce. Stores bet you won\u2019t work it out. Big packs are not always cheaper.',
      steps: ['Pick one product sold in 3 sizes (cereal, coffee, detergent).', 'For each size, divide price by amount to get the price per ounce (or per item).', 'Rank them from best to worst deal.', 'Compare with the store\u2019s shelf tag unit price, if it shows one.'],
      check: '$4.50 for 15 oz = $0.30 an ounce. $7.20 for 30 oz = $0.24 an ounce. The bigger box wins here, but not always.',
      goal: 'Find one case where the bigger size is NOT the better deal.' },

    /* World 4: Order & Powers */
    { id: 'calcorder', w: 'w4', free: true, name: 'Two Calculators', time: '5 min', need: 'A basic calculator and a phone calculator',
      why: 'Cheap calculators work left to right. Phone and science calculators follow the order of operations. Seeing them disagree makes the rule stick.',
      steps: ['On paper, work out 2 + 3 \u00d7 4 using the order of operations.', 'Type it into both calculators exactly as written, one key at a time.', 'If they disagree, figure out which one did it in order.', 'Try 3 more: 10 \u2212 6 \u00f7 2, 5 + 2\u00b2, and 8 \u2212 2 \u00d7 3 + 1.'],
      check: '2 + 3 \u00d7 4 = 14 (times first). A left-to-right calculator says 20. Others: 7, 9, 3.',
      goal: 'Predict all 4 answers before you type them.' },
    { id: 'double', w: 'w4', name: 'Doubling Grains', time: '10 min', need: 'Rice or coins, a chessboard (or a grid)',
      why: 'Powers of 2 grow so fast that people refuse to believe it. Counting it out shows why.',
      steps: ['Put 1 grain on square one, 2 on square two, 4 on square three, doubling each time.', 'Keep going until you run out or give up. Write each square\u2019s number as a power of 2.', 'Guess how many grains square 64 would need.', 'Work out square 11 by hand: 2 to the 10th.'],
      check: 'Square n holds 2 to the (n \u2212 1). Square 11 = 2\u00b9\u2070 = 1,024. Square 64 is over 9 quintillion grains.',
      goal: 'Say the powers of 2 up to 2\u00b9\u2070 = 1,024 from memory.' },

    /* World 5: Equations */
    { id: 'mystery', w: 'w5', free: true, name: 'Mystery Bag', time: '10 min', need: 'A kitchen scale, a bag, some identical items (coins, batteries)',
      why: 'An equation is a balance. Here you can actually weigh the unknown and see the algebra work.',
      steps: ['Weigh one item. Write it down.', 'Have someone put a secret number of items in a bag (weigh the empty bag first).', 'Weigh the full bag and write an equation: bag + n \u00d7 item = total.', 'Solve for n on paper. Then open the bag and count.'],
      check: 'Bag 20 g, item 5 g, total 65 g: 20 + 5n = 65, so 5n = 45, n = 9.',
      goal: 'Three rounds in a row where your n matches the count.' },
    { id: 'plan', w: 'w5', name: 'Save for It', time: '10 min', need: 'Pencil, something you want to buy',
      why: 'Every savings plan is an equation with one missing number: how many weeks.',
      steps: ['Pick something you want and its price.', 'Write how much you have now and how much you can save each week.', 'Set up: have + weekly \u00d7 w = price. Solve for w.', 'Try a second plan: what weekly amount gets you there in 8 weeks?'],
      check: '$40 saved, $15 a week, $160 goal: 40 + 15w = 160, 15w = 120, w = 8 weeks.',
      goal: 'Solve both versions and check by plugging your answer back in.' },

    /* World 6: Graphs & Lines */
    { id: 'stairs', w: 'w6', free: true, name: 'Measure a Slope', time: '10 min', need: 'Tape measure, stairs or a ramp',
      why: 'Slope is rise over run. Stairs are a slope you can measure with your hands.',
      steps: ['Measure how tall one step is (rise) and how deep it is (run).', 'Work out the slope: rise \u00f7 run.', 'Do the same for a ramp: its height at the top, and how far it runs along the ground.', 'Building codes say a wheelchair ramp can rise at most 1 inch for every 12 inches. Is yours steeper?'],
      check: 'A 7-inch rise on an 11-inch run is a slope of 7/11, about 0.64. A legal ramp is 1/12, about 0.08: far gentler.',
      goal: 'Measure 3 slopes and rank them from gentlest to steepest.' },
    { id: 'trip', w: 'w6', name: 'Graph a Trip', time: '20 min', need: 'Graph paper, a car or bus ride',
      why: 'A distance-time graph turns a trip into a line. Its steepness is your speed.',
      steps: ['On a trip, write the time and the distance traveled every 5 minutes (a passenger reads the map).', 'Plot the points: time across, distance up.', 'Connect them. Find the steepest part and the flattest part.', 'Work out your speed on the steepest part: distance \u00f7 time.'],
      check: '6 miles in 10 minutes is 0.6 miles a minute, or 36 miles per hour. A flat part means you were stopped.',
      goal: 'A graph with 6 or more points, and the fastest stretch labeled with its speed.' },

    /* World 7: Shapes */
    { id: 'room', w: 'w7', free: true, name: 'Floor a Room', time: '15 min', need: 'Tape measure, pencil',
      why: 'Area is what you pay for when you buy flooring or paint. Getting it right saves real money.',
      steps: ['Measure the length and width of a room in feet.', 'Area = length \u00d7 width. If the room is L-shaped, split it into two rectangles and add.', 'Flooring is sold by the square foot. Add 10% for cuts and waste.', 'Look up a real price per square foot and find the cost.'],
      check: '12 ft by 14 ft = 168 square feet. Plus 10% = 184.8, so buy about 185. At $3 a square foot: $555.',
      goal: 'One full flooring quote for a real room, waste included.' },
    { id: 'circle', w: 'w7', name: 'Find Pi', time: '10 min', need: 'String, a ruler, 4 round things',
      why: 'Pi is not a made-up number. It is what you get every time you divide a circle\u2019s distance around by its width.',
      steps: ['Pick 4 round things: a can, a plate, a cup, a lid.', 'Wrap string around each one and measure the string (the circumference).', 'Measure straight across through the middle (the diameter).', 'Divide circumference by diameter for each one.'],
      check: 'Every answer should land near 3.14. Anything between 3.0 and 3.3 is good measuring.',
      goal: 'All 4 within 0.1 of 3.14.' },

    /* World 8: Chance & Data */
    { id: 'dice', w: 'w8', free: true, name: 'Two-Dice Race', time: '15 min', need: '2 dice, paper',
      why: 'With two dice, 7 comes up most and 2 or 12 the least. Rolling it yourself makes probability real.',
      steps: ['Write the numbers 2 to 12 across a page.', 'Guess which total will win a race to 10 tallies.', 'Roll both dice, add them, and make a tally mark. Keep going until one total reaches 10.', 'List the ways to make 7 (1+6, 2+5...) and the ways to make 2.'],
      check: '7 can be made 6 ways out of 36, so its chance is 6/36 = 1/6. 2 and 12 have only 1 way each: 1/36.',
      goal: 'Run the race 3 times and explain why 7 wins most often.' },
    { id: 'survey', w: 'w8', name: 'Mini Survey', time: '20 min', need: 'Paper, 10 or more people (or a family chat)',
      why: 'Mean, median and range tell different stories about the same people. Real data shows when they disagree.',
      steps: ['Ask 10 people one number question: how many hours did you sleep last night?', 'Write the answers in order from smallest to largest.', 'Find the mean (add and divide by 10), the median (middle of the list) and the range (largest minus smallest).', 'If one answer is very high or low, see which of the three it changes most.'],
      check: 'For 5, 6, 6, 7, 7, 7, 8, 8, 9, 12: mean 7.5, median 7, range 7. The 12 pulls the mean up but not the median.',
      goal: 'All three numbers found, and one sentence on which one is fairest for your data.' },

    /* World 9: Functions & Curves */
    { id: 'bounce', w: 'w9', free: true, name: 'Bounce Test', time: '15 min', need: 'A ball, tape measure, a wall',
      why: 'Each bounce keeps about the same fraction of the last height. That repeated multiplying is an exponential function.',
      steps: ['Tape a tape measure to a wall. Drop a ball from 200 cm.', 'Watch (or film in slow motion) how high it bounces. Do 4 bounces.', 'Divide each height by the one before it. Is it about the same each time?', 'Write a rule: height = 200 \u00d7 r to the power n. Use it to predict bounce 6.'],
      check: 'Heights 200, 140, 98, 69 keep about 0.7 each time: h = 200 \u00d7 0.7\u207f. Bounce 6 would be about 24 cm.',
      goal: 'A rule that predicts bounce 4 within 10 cm.' },
    { id: 'savings', w: 'w9', name: 'Interest Race', time: '15 min', need: 'Pencil, calculator to check',
      why: 'Simple interest adds the same amount each year (a line). Compound interest multiplies (a curve). Racing them shows why starting early matters.',
      steps: ['Start with $1,000 in two pretend accounts.', 'Account A adds $70 every year. Account B grows 7% every year (\u00d7 1.07).', 'Make a table for years 0 to 10 for both.', 'Find the year B pulls ahead, and how far ahead it is at year 10.'],
      check: 'Year 10: A = $1,700. B = 1,000 \u00d7 1.07\u00b9\u2070 \u2248 $1,967. B is ahead from year 2 on.',
      goal: 'A full 10-year table, and B\u2019s lead at year 10 within $5.' },

    /* World 10: Trig & Calculus */
    { id: 'tree', w: 'w10', free: true, name: 'Measure a Tree', time: '15 min', need: 'A phone angle app or protractor, tape measure',
      why: 'Surveyors find the height of things they can\u2019t climb with one angle and one distance. That is the tangent ratio.',
      steps: ['Stand a measured distance from a tree or a building, say 20 meters.', 'Measure the angle from your eye up to the top.', 'Height above your eye = distance \u00d7 tan(angle). Then add your eye height.', 'Try again from a different distance. Your two answers should agree.'],
      check: '20 m away at 35\u00b0: 20 \u00d7 tan 35\u00b0 \u2248 14 m, plus 1.6 m eye height \u2248 15.6 m.',
      goal: 'Two measurements from different spots within 1 meter of each other.' },
    { id: 'speedo', w: 'w10', name: 'Speed from Distance', time: '20 min', need: 'A walk or run, a phone stopwatch, graph paper',
      why: 'Speed is the slope of distance over time at one instant. That idea is the heart of calculus.',
      steps: ['Walk, then jog, then sprint along a measured path. Mark the distance every 10 seconds.', 'Plot distance against time. The curve gets steeper as you speed up.', 'Pick two points close together on the steep part. Speed \u2248 change in distance \u00f7 change in time.', 'Pick two points even closer. See how the answer settles down.'],
      check: 'If you went from 60 m to 100 m between 30 s and 40 s, your speed was about 40 \u00f7 10 = 4 m per second.',
      goal: 'Find your top speed, and show it on the graph as the steepest slope.' }
  ]
};
