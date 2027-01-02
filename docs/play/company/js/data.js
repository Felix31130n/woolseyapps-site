// The 12 companies. Sales and profit by year, debt, cash, shares, spending and dividends come from the companies' own annual
// filings (SEC EDGAR, read Dec 25 2026). Stand-in names. Market shares by region, start scores and price multiples are game estimates.
(function (root) {
'use strict';
const G = root.CO = root.CO || {};
G.REGIONS = [
  { k: 'NA', n: 'North America', g: .020, lon: -100, lat: 46 }, { k: 'LA', n: 'Latin America', g: .035, lon: -62, lat: -14 }, { k: 'EU', n: 'Europe', g: .015, lon: 22, lat: 53 },
  { k: 'AM', n: 'Africa and Middle East', g: .045, lon: 20, lat: 9 }, { k: 'SA', n: 'India and South Asia', g: .070, lon: 76, lat: 24 }, { k: 'EA', n: 'East Asia', g: .030, lon: 112, lat: 38 }, { k: 'SP', n: 'Southeast Asia and Pacific', g: .045, lon: 130, lat: -18 }];
// market size by region in $ billions (rough), and yearly growth of the whole business
G.INDUSTRY = {
  drinks: { n: 'Drinks and snacks', g: .035, ms: [330, 130, 260, 90, 50, 210, 90], w: { goods: 'drinks', one: 'drink', site: 'bottling plant', sites: 'bottling plants', worker: 'drivers and plant workers', input: 'sugar and aluminum', next: 'a zero-sugar line' } },
  tech: { n: 'Phones and software', g: .085, ms: [900, 90, 620, 110, 90, 620, 160], w: { goods: 'devices and apps', one: 'device', site: 'data center', sites: 'data centers', worker: 'engineers', input: 'chips and memory', next: 'an AI helper' } },
  cars: { n: 'Cars', g: .030, ms: [900, 140, 700, 180, 120, 1100, 200], w: { goods: 'cars', one: 'car', site: 'car plant', sites: 'car plants', worker: 'auto workers', input: 'steel and batteries', next: 'a cheaper electric car' } },
  stores: { n: 'Stores and shopping', g: .050, ms: [5200, 900, 3600, 900, 1000, 4200, 900], w: { goods: 'products', one: 'order', site: 'warehouse', sites: 'warehouses', worker: 'store and warehouse workers', input: 'fuel and freight', next: 'one-hour delivery' } },
  air: { n: 'Airlines', g: .040, ms: [270, 45, 260, 95, 30, 230, 75], w: { goods: 'flights', one: 'seat', site: 'hub airport', sites: 'hub airports', worker: 'pilots and cabin crews', input: 'jet fuel', next: 'bigger front-row seats' } },
  shows: { n: 'Movies, shows and parks', g: .055, ms: [260, 40, 160, 25, 20, 130, 30], w: { goods: 'shows and films', one: 'show', site: 'studio', sites: 'studios', worker: 'writers and crews', input: 'cameras and film crews', next: 'live sports' } } };
const c = (id, o) => Object.assign({ id }, o);
// m: normal operating margin. sh: share of each region's market, percent (game estimate).
G.COMPANIES = [
  c('cola', { ind: 'drinks', name: 'Best Cola Company', short: 'Best Cola', col: '#c8102e', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [41.86, 36.21, 34.30, 37.27, 33.01, 38.66, 43.00, 45.75, 47.06, 47.94], ni: [6.53, 1.25, 6.43, 8.92, 7.75, 9.77, 9.54, 10.71, 10.63, 13.11],
    m: .290, cash: 10.3, debt: 45.4, sh0: 4.31, capex: .044, dep: .040, pay: .72, pe: 23, brand: 84, prod: 58, team: 58, sh: [6, 7, 5, 9, 7, 4, 8],
    tag: 'Sells one famous drink almost everywhere on Earth.', easy: 'Huge profit on every bottle.', hard: 'People are drinking less sugar, and debt is high.', diff: 1 }),
  c('zip', { ind: 'drinks', name: 'Zip Cola & Snacks', short: 'Zip', col: '#1c5fd4', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [62.80, 63.52, 64.66, 67.16, 70.37, 79.47, 86.39, 91.47, 91.85, 93.92], ni: [6.33, 4.86, 12.52, 7.31, 7.12, 7.62, 8.91, 9.07, 9.58, 8.24],
    m: .132, cash: 9.5, debt: 49.2, sh0: 1.37, capex: .047, dep: .036, pay: .85, pe: 21, brand: 72, prod: 57, team: 52, sh: [17, 8, 5, 8, 4, 2, 3],
    tag: 'Half drinks, half chips. Bigger sales, thinner profit.', easy: 'Snacks sell in good times and bad.', hard: 'Most sales come from one place: North America.', diff: 2 }),
  c('pomelo', { ind: 'tech', name: 'Pomelo Devices', short: 'Pomelo', col: '#f2792b', ink: '#201305', fy: 'Sep 2026', y0: 2017, rev: [229.23, 265.60, 260.17, 274.51, 365.82, 394.33, 383.29, 391.04, 416.16, 478.83], ni: [48.35, 59.53, 55.26, 57.41, 94.68, 99.80, 97.00, 93.74, 112.01, 132.18],
    m: .330, cash: 56.7, debt: 80.1, sh0: 14.72, capex: .021, dep: .021, pay: .77, pe: 30, brand: 88, prod: 66, team: 62, sh: [20, 14, 17, 14, 9, 14, 13],
    tag: 'Makes the phone half your friends carry.', easy: 'Mountains of cash and loyal buyers.', hard: 'So big that growing is hard, and watchdogs are watching.', diff: 1 }),
  c('blue', { ind: 'tech', name: 'Bluebird Software', short: 'Bluebird', col: '#2f7fd6', ink: '#fff', fy: 'Jun 2026', y0: 2017, rev: [96.57, 110.36, 125.84, 143.01, 168.09, 198.27, 211.91, 245.12, 281.72, 331.84], ni: [25.49, 16.57, 39.24, 44.28, 61.27, 72.74, 72.36, 88.14, 101.83, 133.75],
    m: .460, cash: 76.8, debt: 40.3, sh0: 7.45, capex: .260, dep: .160, pay: .36, pe: 28, brand: 72, prod: 74, team: 64, sh: [17, 10, 14, 11, 9, 5, 12],
    tag: 'Runs the software most offices live in.', w: { goods: 'software and cloud tools', one: 'program', input: 'power and memory' }, easy: 'Fast growth and rich profit.', hard: 'Pouring a fortune into data centers that must pay off.', diff: 1 }),
  c('trail', { ind: 'cars', name: 'Old Trail Motors', short: 'Old Trail', col: '#22477a', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [151.80, 156.78, 160.34, 155.90, 127.14, 136.34, 158.06, 176.19, 184.99, 187.27], ni: [4.60, 7.76, 3.69, .08, -1.28, 17.94, -1.98, 4.35, 5.88, -8.16],
    m: .036, cash: 38.5, debt: 21.9, sh0: 3.98, capex: .047, dep: .044, pay: .50, pe: 10.5, brand: 66, prod: 48, team: 48, sh: [12, 4, 5, 4, .5, 1.5, 4],
    tag: 'A century of trucks, and a painful move to electric.', easy: 'Plenty of cash and truck buyers who never leave.', hard: 'Tiny profit per car. Last year it lost billions.', diff: 3 }),
  c('zap', { ind: 'cars', name: 'Zapline Motors', short: 'Zapline', col: '#d61f4c', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [7.00, 11.76, 21.46, 24.58, 31.54, 53.82, 81.46, 96.77, 97.69, 94.83], ni: [-.67, -1.96, -.98, -.86, .72, 5.52, 12.56, 15.00, 7.09, 3.79],
    m: .048, cash: 44.1, debt: 8.2, sh0: 3.53, capex: .090, dep: .075, pay: 0, pe: 150, brand: 58, prod: 76, team: 54, sh: [4.4, .5, 2.2, .9, .3, 2.1, 2.2],
    tag: 'Electric cars with a stock price full of dreams.', easy: 'Almost no debt and exciting products.', hard: 'The stock is priced for miracles. You must deliver them.', diff: 3 }),
  c('barn', { ind: 'stores', name: 'Big Barn Stores', short: 'Big Barn', col: '#1769c2', ink: '#fff', fy: 'Jan 2026', y0: 2017, rev: [481.32, 495.76, 510.33, 519.93, 555.23, 567.76, 605.88, 642.64, 674.54, 706.41], ni: [13.64, 9.86, 6.67, 14.88, 13.51, 13.67, 11.68, 15.51, 19.44, 21.89],
    m: .042, cash: 10.7, debt: 44.8, sh0: 8.02, capex: .037, dep: .021, pay: .71, pe: 34, brand: 62, prod: 58, team: 46, sh: [10.8, 5, .2, 1.4, 2.2, .5, .2],
    tag: 'The biggest store chain there is.', easy: 'People buy groceries in any economy.', hard: 'Keeps about 3 cents of every dollar. Small slips hurt.', diff: 2 }),
  c('every', { ind: 'stores', name: 'Everything Now', short: 'Everything', col: '#f0a500', ink: '#201500', fy: 'Dec 2025', y0: 2016, rev: [135.99, 177.87, 232.89, 280.52, 386.06, 469.82, 513.98, 574.78, 637.96, 716.92], ni: [2.37, 3.03, 10.07, 11.59, 21.33, 33.36, -2.72, 30.43, 59.25, 77.67],
    m: .112, cash: 123.0, debt: 68.9, sh0: 10.83, capex: .184, dep: .108, pay: 0, pe: 30, brand: 70, prod: 74, team: 44, sh: [9.2, .8, 4, .9, 1.6, 1, .5],
    tag: 'The website that sells it all by tomorrow.', easy: 'Growing fast, with a rich computer-renting arm.', hard: 'Worn-out warehouse crews and huge building bills.', diff: 3 }),
  c('tri', { ind: 'air', name: 'Triangle Air', short: 'Triangle', col: '#a3173a', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [39.45, 41.14, 44.44, 47.01, 17.09, 29.90, 50.58, 58.05, 61.64, 63.36], ni: [4.20, 3.21, 3.94, 4.77, -12.38, .28, 1.32, 4.61, 3.46, 5.00],
    m: .092, cash: 4.3, debt: 14.1, sh0: .65, capex: .071, dep: .053, pay: .12, pe: 9.5, brand: 68, prod: 62, team: 64, sh: [17, 9, 3.2, 2, .4, 1.4, 1],
    tag: 'Flies the world and courts business travelers.', easy: 'The best profit of the big airlines here.', hard: 'One bad year can wipe out five good ones.', diff: 2 }),
  c('heart', { ind: 'air', name: 'Heartland Air', short: 'Heartland', col: '#e0671b', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [20.29, 21.15, 21.96, 22.43, 9.05, 15.79, 23.81, 26.09, 27.48, 28.06], ni: [2.18, 3.36, 2.46, 2.30, -3.07, .98, .54, .47, .47, .44],
    m: .034, cash: 3.2, debt: 4.9, sh0: .56, capex: .080, dep: .062, pay: .50, pe: 22, brand: 70, prod: 46, team: 60, sh: [10.2, 1.2, 0, 0, 0, 0, 0],
    tag: 'Friendly flights that never leave home.', easy: 'Loved by flyers, light on debt.', hard: 'Almost no profit left, and nothing outside North America.', diff: 3 }),
  c('castle', { ind: 'shows', name: 'Castle Pictures & Parks', short: 'Castle', col: '#5b3fb5', ink: '#fff', fy: 'Sep 2026', y0: 2017, rev: [55.14, 59.43, 69.61, 65.39, 67.42, 82.72, 88.90, 91.36, 94.42, 102.34], ni: [8.98, 12.60, 11.05, -2.86, 2.00, 3.15, 2.35, 4.97, 12.40, 9.90],
    m: .150, cash: 6.7, debt: 44.5, sh0: 1.76, capex: .085, dep: .070, pay: .55, pe: 18, brand: 82, prod: 60, team: 52, sh: [29, 8, 9, 5, 3, 5.5, 9],
    tag: 'Films, theme parks and a streaming app.', easy: 'Families trust the name.', hard: 'Costly parks and films, and old TV is fading.', diff: 2 }),
  c('movie', { ind: 'shows', name: 'Movie Night', short: 'Movie Night', col: '#b1060f', ink: '#fff', fy: 'Dec 2025', y0: 2016, rev: [8.83, 11.69, 15.79, 20.16, 25.00, 29.70, 31.62, 33.72, 39.00, 45.18], ni: [.19, .56, 1.21, 1.87, 2.76, 5.12, 4.49, 5.41, 8.71, 10.98],
    m: .295, cash: 9.1, debt: 14.5, sh0: 4.34, capex: .016, dep: .012, pay: .80, pe: 33, brand: 72, prod: 72, team: 62, sh: [7.5, 14, 9, 6, 4, 3.2, 9],
    tag: 'Streams shows into homes in most of the world.', easy: 'Rich profit and room to grow.', hard: 'Must keep making hits, or people cancel.', diff: 2 })];
G.byId = Object.fromEntries(G.COMPANIES.map(x => [x.id, x]));
G.rivalOf = id => G.COMPANIES.find(x => x.ind === G.byId[id].ind && x.id !== id);
})(typeof window !== 'undefined' ? window : globalThis);
