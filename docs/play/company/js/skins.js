// The rival's moves, told for each kind of business. Order of the six attacks: price cut, big ads, new product, selling at a loss, a superstar, a newer thing.
// Each one: headline, what happened, then the three answers.
(function (root) {
'use strict';
const G = root.CO;
G.SKIN = {
  drinks: { atk: [
    ['{R} is two for one in {P}', 'Shops there have stacked it up to the ceiling.', 'Match them, can for can', 'Fill the fridges in their home market', 'Whisper that theirs goes flat'],
    ['{R} painted a whole street in {P}', 'The houses, the buses, one very patient dog.', 'Paint a bigger street', 'Give every fan a free glass', 'Pay kids to sing a rude song about it'],
    ['{R} made a drink that changes color in {P}', 'Children shake it on the bus. Nobody drinks ours.', 'Rush out one that glows', 'Drop our price there this summer', 'Send their can to our lab'],
    ['{R} is nearly free in {P}', 'They lose money on every bottle and smile about it.', 'Sign the stores up for two years', 'Put a prize under every cap', 'Let them pour money away, and grow in {weak}'],
    ['{R} signed a pop star in {P}', 'She drinks it on stage between songs.', 'Sign the rest of her band', 'Pay for 500 school music rooms', 'Leak a photo of her drinking ours'],
    ['Fridges in {P} are filling up with {R}', 'The store owners say theirs has less sugar and more bubbles.', 'Hire the person who made it', 'Put our own fridge in every shop', 'Say we had the bubbles first']],
    boss: ['A truck driver saw something', 'The driver parks behind {R} every Tuesday.'] },
  tech: { atk: [
    ['{R} just cut prices in {P}', 'People are standing in line with their old one in a bag.', 'Cut ours the same night', 'Go after their biggest customers', 'Whisper that theirs gets hot'],
    ['{R} bought every screen in {P}', 'Even the one at the dentist.', 'Buy the sky. Use drones', 'Give our users a free year', 'Pay people to post about their bugs'],
    ['{R} has a new trick in {P}', 'It finishes your sentences. Quite well.', 'Ship our own in 90 days', 'Drop our price there for now', 'Take it apart and copy it'],
    ['{R} is giving it away in {P}', 'Free for two years. Nobody knows how they pay for it.', 'Lock our users in for two years', 'Show what free really costs you', 'Let them burn cash, and grow in {weak}'],
    ['{R} hired the biggest gamer in {P}', 'Forty million people watch him open a box.', 'Hire the three behind him', 'Give free laptops to schools', 'Leak that he uses ours at home'],
    ['Offices in {P} are moving to {R}', 'It takes one click. Coming back takes nine.', 'Hire the person who built the click', 'Make moving to us just as easy', 'Say we invented the click']],
    boss: ['One of their coders likes to talk', 'She sits beside our people at the coffee shop near {R}.'] },
  cars: { atk: [
    ['{R} took $4,000 off every car in {P}', 'The balloons on their lots are bigger than ours.', 'Take off $4,000 too', 'Open lots in their home town', 'Spread a story about their brakes'],
    ['{R} parked a car on a mountain in {P}', 'The film of it is on every screen. Nobody asks how it got there.', 'Park ours on two mountains', 'Free oil changes for our drivers', 'Pay a comedian to push it off'],
    ['{R} has a car that parks itself in {P}', 'People go to car parks just to watch.', 'Finish ours early', 'Cut our price there for now', 'Buy one and take it apart'],
    ['{R} sells cars below cost in {P}', 'They hope our dealers close first.', 'Promise our owners a good trade-in', 'Race theirs, live on TV', 'Let them bleed, and grow in {weak}'],
    ['A racing champion drives {R} in {P}', 'She waved at our pit. It was not a nice wave.', 'Sign her sister. She is faster', 'Build a track for young drivers', 'Leak what her own garage looks like'],
    ['Drivers in {P} are trading ours for {R}', 'Theirs goes 90 miles further on one charge.', 'Hire their battery chief', 'Put chargers at every grocery store', 'Say the battery was our idea']],
    boss: ['A dealer sells both our cars and theirs', 'He hears everything {R} says before lunch.'] },
  stores: { atk: [
    ['{R} dropped 5,000 prices in {P}', 'Milk is cheaper than water there this week.', 'Drop 5,000 of ours', 'Run a sale outside their home base', 'Spread a story about old fish'],
    ['{R} is on every bus in {P}', 'So is their jingle. Our own staff hum it.', 'Write a better jingle', 'Give regulars money off', 'Pay people to sing it badly'],
    ['{R} opens at midnight in {P}', 'Robots stock the shelves. Bakers come at two.', 'Open all night too', 'Cut our prices there for now', 'Send someone to copy the robots'],
    ['{R} loses money on every basket in {P}', 'They want our shoppers and do not care what it costs.', 'Sign shoppers up for a year', 'Show that our food is fresher', 'Let them lose it, and grow in {weak}'],
    ['A famous cook shops at {R} in {P}', 'He cried over their tomatoes on TV.', 'Get our own cook, with a bigger hat', 'Feed 300 schools for free', 'Leak that he orders pizza'],
    ['Shoppers in {P} like the {R} app better', 'It knows what they forgot.', 'Hire the person who made it', 'Bring the shopping out to the car', 'Say the idea was stolen from us']],
    boss: ['A baker works mornings for us, nights for them', 'She knows which boxes {R} opened last week.'] },
  air: { atk: [
    ['{R} sells $49 seats in {P}', 'You pay extra for a seat belt with padding. People love it.', 'Sell $49 seats too', 'Fly into their home airport', 'Spread a story about lost bags'],
    ['{R} painted a whale on its planes in {P}', 'Children wave at it. Ours are gray.', 'Paint ours too, all of them', 'Give our flyers free bags', 'Pay people to draw the whale crying'],
    ['{R} has real beds in {P}', 'A man slept through his own landing and wrote a poem about it.', 'Put beds in ours, quickly', 'Cut our fares there for now', 'Fly with them and copy it all'],
    ['{R} flies half empty in {P} to hurt us', 'Every seat loses money. They added more flights.', 'Give our flyers double points for two years', 'Be on time, and tell everyone', 'Let them fly empty, and grow in {weak}'],
    ['{R} flies the winning team in {P}', 'The whole country watched them land.', 'Fly the next champions', 'Fly sick children for free', 'Leak how the team left the plane'],
    ['Flyers in {P} say {R} has better food', 'It comes on a plate. A real one.', 'Hire their cook', 'Let people order before they fly', 'Say the plate was our idea']],
    boss: ['A pilot heard it in the lounge', '{R} crews drink the same bad coffee as ours.'] },
  shows: { atk: [
    ['{R} is half price in {P}', 'For a year. People cancel ours to pay for it.', 'Go half price too', 'Steal the show in their home market', 'Spread a story about how they pay actors'],
    ['{R} put a dragon on a tower in {P}', 'It breathes real smoke. The fire service has complained twice.', 'Get a bigger dragon', 'Send our fans a free month', 'Pay critics to yawn at theirs'],
    ['{R} has the show everyone talks about in {P}', 'Offices are empty the morning after.', 'Rush out our own big one', 'Cut our price there for now', 'Copy the whole story, but on a boat'],
    ['{R} is free in {P} this year', 'They show it on the side of buildings.', 'Sign our members up for two years', 'Show our best film in every town square', 'Let them pay for it, and grow in {weak}'],
    ['{R} signed a star from {P}', 'She waved from a balcony. Traffic stopped for a day.', 'Sign the star she is afraid of', 'Open film schools there', 'Leak her first commercial'],
    ['Families in {P} are switching to {R}', 'It has one button for the kids. Ours has eleven.', 'Hire the person with one button', 'Put us on every TV sold there', 'Say we had one button in 1998']],
    boss: ['An extra worked on both sets', 'He played a tree at {R} and heard a lot.'] } };
})(typeof window !== 'undefined' ? window : globalThis);
