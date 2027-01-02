// Lists every line the app can say, cut into sentences, for record.py to record.
//   node tools/voice/lines.mjs <out.json>     (run from the Family folder)
// Words come straight from the app's own files. Lines written inside code are repeated in LINES below: change both together.
// It ends with a check of every speak(...) in the app, and prints any wording that has no recording.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import vm from 'node:vm'; import { pathToFileURL } from 'node:url';

const root = process.cwd(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'voice-'));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const open = { 'app.js': null, 'farm.js': 'STORM_HITS,LEVELS,byeWords', 'quick.js': '', 'grow.js': '', 'town.js': '' };
globalThis.location = { hostname: 'localhost' };
for (const f of fs.readdirSync('js')) {
  let s = fs.readFileSync(`js/${f}`, 'utf8');
  if (open[f]) s += `\nexport { ${open[f]} };`;
  s = s.replaceAll('../docs/rock-world/bible.js', pathToFileURL(path.join(root, 'docs/rock-world/bible.js')).href);
  fs.writeFileSync(path.join(tmp, f), s);
}
const load = (f) => import(pathToFileURL(path.join(tmp, f)));
const { sentences, voiceKey, clipsFor } = await load('voice.js');
const { DEFAULT_SETTINGS } = await load('config.js');
const { FRUITS } = await load('fruits.js');
const { STORIES } = await load('stories.js');
const { KINDS, GOODS, STORM_HITS, LEVELS, SHOP, byeWords } = await load('farm.js');
const { CROPS, CROP_GOODS } = await load('farm-world.js');
const { PROJECTS, RECIPES, STALL, VERSE } = await load('town.js');
const { VERSES } = await load('grow.js');
const { OUTFITS, HATS } = await load('avatar.js');
const { GOOD, HARD } = await load('quick.js');
const src = (f) => fs.readFileSync(f, 'utf8');
const grab = (f, name) => vm.runInNewContext(`(${src(f).match(new RegExp(`const ${name} = ([\\[{][\\s\\S]*?[\\]}]);\\n`))[1]})`);
const PRAISE = grab('js/app.js', 'PRAISE'), BREATH = grab('js/app.js', 'BREATH_LINES'), STEP = grab('js/grow.js', 'STEP_SAY'),
  PICTURE = grab('js/grow.js', 'PICTURE_SAY'), NEXT = grab('js/grow.js', 'NEXT_TIME');

const bank = new Map();   // key -> what to say
const put = (key, say) => { if (key && !bank.has(key)) bank.set(key, say); };
const line = (...t) => t.flat(9).filter(Boolean).forEach((x) => sentences(x).forEach((s) => put(voiceKey(s), s)));
const piece = (...t) => t.flat(9).forEach((x) => put(voiceKey(x), x));   // part of a sentence, for joining
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const s1 = (n) => (n === 1 ? '' : 's');
const lc = (x) => x.toLowerCase();

const kids = DEFAULT_SETTINGS.kids.map((k) => k.name), K = (f) => kids.map(f);
const jobs = [...new Set([...DEFAULT_SETTINGS.kids.flatMap((k) => k.habits), ...DEFAULT_SETTINGS.houseJobs, ...DEFAULT_SETTINGS.extraChores].map((h) => h.name))];
const timed = DEFAULT_SETTINGS.kids.flatMap((k) => k.habits).filter((h) => h.minutes);
const pairs = (list) => list.flatMap((a) => list.filter((b) => b !== a).map((b) => [a, b]));
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));

// ---- numbers, for joining ----
piece(range(0, 100).map(String), range(1, 20).map((n) => `${n}00`), 'or', range(1, 9).map((n) => `${n}00 and`));
put('and', 'And,');
for (const n of range(0, 9)) put(`0${n}`, n ? `oh ${n}` : "o'clock");
piece('am', 'pm');
for (const n of [...range(1, 100), ...range(2, 20).map((x) => x * 100)]) piece(`${n} coin${s1(n)}`);
for (const n of range(1, 100)) piece(`${n} more coin${s1(n)}`);
for (const n of range(1, 60)) piece(`${n} block${s1(n)}`);

// ---- the board (js/app.js) ----
const BF = ['Did you eat breakfast before your jobs were finished?', 'Are you being honest? God loves the truth.'];
line(BF, 'Great job! Jobs first. Thank you for telling the truth.', 'Thank you for telling the truth. No coins today. Tomorrow is a fresh start.',
  range(1, 3).map((n) => `Thank you for being honest. That is warning ${n} of 3. Next time, jobs first.`), 'Washing and folding, done!', 'Washing and folding');
line('Reading paused.', 'Happy reading! 5 more minutes for an extra visit.', '30 seconds left.', 'Read aloud is on.', 'Voice on.', 'Amen!', 'Try again, you can do it.',
  'Amen! Prayer done. Well done.', 'Hold your finger down to finish.', 'Ready', 'Set', 'GO!', 'Every job still earns a star.', 'Now do your jobs before anyone has to ask!',
  "Dinner's finished! Race to your night jobs. Start quickly for more coins!", 'A grown-up can open it again with the PIN.', 'You have one more farm visit today.', 'See your animals tomorrow!',
  "That's OK. Tomorrow is a fresh start.", 'Great! A grown-up will check it soon.', 'Up you go. Sleep well. God is with you.', 'Do your jobs before anyone has to ask!', 'You started in time.',
  'Make a secret code with 4 numbers.', 'Your last farm visit is after lunch.', 'Prayer time. Tap start when you are ready.', 'Thank you for helping!', 'Off you go!', 'You finished everything. Amazing!',
  "When you're ready for bed, tap Going up!", 'Family win! New family record!', 'Faster than last time!', 'Everyone finished their night jobs!', 'Great practice!', 'Well done!', 'Did you finish it?',
  'Keep talking to God any time!', PRAISE, range(2, 9).map((n) => `You have ${n} more farm visits today.`));
line('Pick your book, and who you are reading to. Then open your books.', 'Ask a grown-up to check it off.', 'Tap the book you are reading first.', 'Tap who you are reading to first.', K((k) => `Great reading, ${k}!`));
line(K((k) => [`${k}, you earned an extra visit!`, `Finish your jobs first, ${k}, then you can build.`, `That's your building visits for today, ${k}. Build again tomorrow!`,
  `Your last building visit is after lunch, ${k}.`, `Farm time's up, ${k}!`, `Hi ${k}!`, `Finish your jobs first, ${k}, then your farm opens.`, `That's your farm visits for today, ${k}.`,
  `Your last farm visit is after lunch, ${k}.`, `${k}'s farm!`, `${k}, which job did you do?`, `Ten prayers today, ${k}.`, `What did you pray, ${k}?`, `Goodnight, ${k}!`, `Go ${k}!`,
  `Let's go, ${k}!`, `Night jobs finished, ${k}.`, `${k}, it's go time!`, `${k}, Dad had to ask.`, `${k}, Mum had to ask.`]));
line(pairs(kids).map(([a, b]) => `${a} and ${b}, it's go time!`), perms(kids).map(([a, b, c]) => `${a}, ${b}, and ${c}, it's go time!`));
for (const k of kids) for (const v of ['You can build again', 'Your farm opens again']) {
  for (const n of range(1, 59).filter((x) => x <= 5 || x % 5 === 0)) put(voiceKey(`${v} in ${n} min ${k}`), `${v} in ${n} minute${s1(n)}, ${k}.`);
  piece(k);
}
piece('You can build again at', 'Your farm opens again at', 'You can build again in', 'Your farm opens again in', 'You can tell me again at');
for (const n of range(1, 59)) put(`${n} min`, `${n} minute${s1(n)}`);   // the app writes min and hr
for (const n of range(1, 12)) put(`${n} hr`, `${n} hour${s1(n)}`);
line(['to open your farm', 'to open your building', ...kids.map((k) => `to say yes to ${k}'s trade`)].map((w) => `Type your secret code ${w}.`));
line(range(1, 20).map((n) => [`You have ${n} minute${s1(n)}.`, `Your ${n} coins are waiting.`, `${n} minutes.`, `${n} extra coin${s1(n)}!`, `${n} coins for a quick start!`, `Finish in 20 minutes for ${n} coins.`]));
line(jobs.map((j) => [`${j}.`, `${j}, done!`, `Next is ${j}.`, `${j} is already done.`]), 'Nice!');
line(kids.flatMap((k) => ['Dad', 'Mum'].flatMap((w) => jobs.map((j) => `${k}, ${w} had to ask about ${j}.`))).filter(() => false));   // too many to record whole: joined from the next line
piece(kids.flatMap((k) => ['Dad', 'Mum'].map((w) => `${k}, ${w} had to ask about`)));
line(timed.map((h) => [`${h.name} timer started.`, `${h.name} paused.`, `${h.name} finished.`, h.say, h.bonusTo && `Keep going for bonus coins, up to ${h.bonusTo} minutes!`]));
line(BREATH.map(([a, b]) => [`Breathe in slowly. ${a}`, `Breathe out. ${b}`]), ['Gold', 'Silver', 'A precious stone'].map((p) => `${p} for your building.`));
for (const s of ['Breathe in', 'Jesus loves me', 'Breathe out']) { line(`${s}.`); put(`slow ${voiceKey(s)}`, `${s}.`); }
line('Hi Judah! Make your bed next. Hold the picture to tick it. Well done, 5 coins!');

// ---- fruit (js/fruit.js) ----
line('Was there anything else?', 'Thank you for being honest. God loves you, and he’s still growing you.', 'Tap the stars.', 'Yes! Well done!', 'You have met all 9 Fruit Friends! Which fruit would you like the Holy Spirit to grow in you? Tap any one.',
  'The Holy Spirit will help you grow it, as you stay close to Jesus.', 'Tomorrow morning you can meet the Fruit Friends!');
for (const f of FRUITS) {
  line(`Hi, I'm ${f.friend}! I'm ${f.lower}: ${f.word}.`, `The Holy Spirit grows ${f.lower} in me as I stay close to Jesus, like a branch on a vine.`, `This is ${f.lower}. ${f.yes}.`, `This is not ${f.lower}. ${f.no}.`,
    `How much did I see God growing ${f.lower} in me?`, `Which one is ${f.name}?`, `Which picture shows ${f.lower}?`, `Yes! That's ${f.friend}. ${f.name}! ${f.hand}!`, `That is ${f.lower}.`, `I'm ${f.friend}. I'm ${f.lower}!`,
    `This is ${f.friend}. ${f.friend.split(' ')[0]} is ${f.lower}.`, `That one is not ${f.lower}.`, `This one is ${f.lower}.`, `Let's do ${f.lower}'s hand action together.`, f.practice,
    `A whole week growing ${f.lower}! Keep growing ${f.lower}, or choose a new one.`, `${f.friend}. ${f.hand}.`, `${f.name} is your fruit this week.`, `How did ${f.lower} go today?`, `You grew in ${f.lower}!`,
    `Your goal today is ${f.name}.`, `I will: ${f.practice}`, `Dear Jesus, please grow ${f.lower} in me this week. Amen.`,
    K((k) => [`Well done, ${k}! Ask the Holy Spirit to help you grow ${f.lower} today.`, `${k}'s fruit is ${f.lower}.`]));
}

// ---- growing, moments, stories (js/grow.js, js/quick.js) ----
line(STEP, PICTURE, 'Open your eyes. You can do it today!', 'A precious stone for your building.', 'Ask a grown-up to hear you say it all.', 'Nearly there! Keep practising.', 'Which fruit will you grow tomorrow?', 'Which fruit will you grow next week?',
  'Your wins this week.', 'This week is a fresh start!', "You're growing!", 'No hard moments to talk about. Wonderful!', "Let's pray.", 'Dear Jesus, thank you for this week. Amen.', 'Have a great week.', "Yes! That's right.", 'A gem for your building!',
  range(1, 40).map((n) => `${n} good moments this week.`), K((k) => [`Well done, ${k}!`, `Go for it, ${k}!`, `Amen! Well done, ${k}!`, `Wow, ${k}!`]));
line(VERSES.map((v) => [`${v.text} ${v.ref}.`, v.mean, K((k) => `${k} learned ${v.ref}! 10 coins!`)]));
line([...GOOD, ...HARD].map((m) => [`${m.label}!`, `One hard thing: ${m.label}.`]), Object.values(NEXT).map((t) => `Next time I can: ${t}`), 'Next time I can: ask Jesus for help.');
line(['wood', 'hay', 'stubble', 'chaff', 'hay and stubble'].map((m) => `Oh no. That one is ${m}. Let's make it right.`), "That one won't last in the fire.", 'Hmm. That was a hard moment.', 'Hey, that is stinky and sad.');
for (const st of STORIES) {
  line(`${st.title}. ${st.lines.join(' ')}`);
  for (const q of st.qs) { for (const p of perms(q.a)) line(`${q.q} ${p.join('. Or, ')}?`); line(q.a.map((a) => `It was: ${a}`)); }
}
line(range(0, 3).map((n) => `${n} out of 3.`));

// ---- the farm (js/farm.js) ----
const animals = Object.values(KINDS), an = (k) => lc(k.name);
line('All finished setting up? You get this big set-up once. After this it is a few moves a day.', 'Set-up time! Tap something, then tap a glowing square to move it. Move as many things as you like. Tap Done when your farm is just how you want it.',
  range(1, 12).map((n) => `Build time! You have ${n} move${s1(n)} today.`), 'Tap something to move it, or pick seeds to plant.', 'No moves left today. More tomorrow, when your jobs are done!', 'Now tap a glowing garden bed.', 'Now tap a glowing square.',
  Object.values(CROPS).map((c) => `${c.name} planted!`), 'They grow on days your jobs are done.', 'A new garden bed! Pick some seeds to plant in it.', 'That was your last move today. See you tomorrow!', 'Sell them from your basket.', 'Do some jobs to earn them!',
  'All fixed!', 'The vet came.', animals.map((k) => `${k.who || `Your ${an(k)}`} is all better!`), 'Fixed! One more thing to fix.', 'Your animals can get back to work.', 'Tap it three times to crack it open!',
  ['A mystery egg!', 'A mystery egg was inside!', 'A rainbow egg!', 'A sparkly rare egg!', 'A bush egg!', 'A frill-neck egg!', 'A rock pool egg!', 'A rare egg!', 'A dinosaur egg!', 'A gift to start your farm!'], 'Wow! A very special one!', 'A special one!', "That's more than the egg cost!",
  'A baby snake!', "It's staying on your farm.", 'A bag of feed! 5 free feeds.', 'Golden corn!', 'A baby lamb!', 'Super rare! A baby calf!', 'Something pretty for your farm!', 'A cute piglet!', 'Two rainbow eggs! Something rare is inside each one. Tap Hatch by your basket.',
  'Golden corn for everyone!', range(1, 16).map((n) => `${n} ${n === 1 ? 'baby' : 'babies'} grew up straight away!`), LEVELS.filter(Boolean).map((l) => `New farm stage: ${l.name}!`));
put(voiceKey('Sssssurprise!'), 'Surprise!');
for (const k of animals) line(`It's a ${lc(k.baby)}!`, k.rare, k.perk, k.about, k.fact, k.arrive, `Your ${lc(k.baby)} grew up straight away!`, `Oh no, ${k.who || `your ${an(k)}`} is sick!`,
  `Your ${an(k)} pushed the gate open and wandered next door!`, `A fox sneaked through the broken fence and took a ${an(k)}.`, k.full && [`It's ${k.full}!`, `Feed ${k.who} every day and watch ${k.who} grow.`],
  k.full && ['gum tree', 'bush paddock', 'wombat burrow', 'rock pool', 'jetty', 'burrow'].map((h) => `${k.full} came back to the ${h}!`));
piece('When it grows up, it sells for', 'You need', 'You picked', Object.entries(CROP_GOODS).flatMap(([g, c]) => range(1, 6).map((b) => { const y = Object.values(CROPS).find((x) => x.good === g).yield * b; return `${y} ${lc(c.name)}s`; })));
line(Object.values(STORM_HITS).map((h) => [`A big storm damaged your ${h}!`, `Lightning started a grass fire! The firefighters put it out and every animal is safe, but your ${h} got burnt.`]),
  'Rebuild it so your animals can settle down.', "Your animals are too unsettled to make anything until it's fixed.", 'Call the vet to make them better.', 'Call the vet to make it better.', 'A big storm blew your fence down! Fix the fence before the fox finds the gap.',
  'Heavy rain flooded the paddock!', 'Heavy rain flooded the paddock and washed away one garden bed!', 'Clean up the mud so your animals can get back to work.', range(1, 3).map((n) => [`Mice got into the feed shed and ate ${n} bags of feed!`, `A strong wind blew ${n} bags of feed away!`]),
  '(A snake on your farm would chase them away.)', 'Do 2 extra jobs to bring it home.', 'Do 2 more extra jobs to bring it home.', 'Do 1 more extra job to bring it home.', 'It is home the next time you open your farm!', 'Well done for doing your jobs.', animals.map((k) => `Your ${an(k)} came home!`), 'Fix the fence to keep your animals safe.');
line([...src('js/farm.js').matchAll(/text: (?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, '$1')));

// selling, the shop and the little things to tap
line('Tap one.', 'Which animal will go to a happy new farm?', 'Which one do you want to sell?', 'Hold the button to sell.', 'Changed your mind? Tap bring it back.', 'Your egg is in the nest. It will hatch tomorrow!', 'Your turkey egg is in the nest.',
  'Your sheep is fluffy and ready! You need sheep shears from the shop.', 'Snip snip! You sheared the wool!', 'Tap again to choose which one.', 'Tap again to buy.', 'Tap again to buy it.', 'Every job you do gives you a star!', 'Fence fixed!', 'Your farm has lots more room now. Tap Build to spread things out.',
  'Crack! A fluffy baby turkey! Feed it and it grows into a turkey.', 'You built the big beautiful farmhouse! Your dream farm is complete!', 'Your fence is wobbly. Fix your fence!', 'Your fence is broken! Fix it before the fox comes.', 'Giddy up!', 'Neigh! Your pony loves you!', 'Off we go, around the farm!', 'Back to your farm!',
  'Fix it first.', 'Pick your crops first.', ['lamb', 'piglet', 'calf'].map((b) => `Welcome, little ${b}!`));
piece('Sold for', 'and you get', 'It cost', 'It costs', 'back', 'You need', 'costs', 'You sold your', 'more');
line(range(0, 10).map((n) => K((k) => `${n} coin${s1(n)} for ${k}!`)));   // Grown-ups: a checked job, or coins given by hand
line('And 3 job stars!', K((k) => [`1 job star for ${k}!`, `3 job stars for ${k}!`, `5 job stars for ${k}!`]));
for (const n of range(1, 100)) piece(`${n} job star${s1(n)}`, `${n} more job star${s1(n)}`);
for (const n of range(1, 9)) piece(`${n}00 job stars`, `${n}00 more job stars`, `${n}00 more coins`);
piece([1000, 1200, 1500, 2000, 2500, 3000, 6000].map((n) => `${n} coins`), 'do some jobs');
for (const type of Object.keys(KINDS)) {
  const b = byeWords(type);
  line(`Say goodbye to ${b.yours}?`, `Goodbye, ${b.short}!`, `${b.Yours} came back home!`); piece(`${b.It} ${b.goes} to a happy new ${b.place}, and you get`);
}
for (const it of [...SHOP, { name: 'Garden bed', price: 40, building: true }, { name: 'Market stall', price: STALL.price, building: true }]) {
  const n = lc(it.name), cost = `${it.price} coins`;
  line(`${it.name}.`, it.does, `It costs ${cost}.`, it.stars && `It costs ${cost} and ${it.stars} job stars.`, it.land && `You bought the ${n}!`);
  if (it.home) line(`Invite ${KINDS[it.home].full} back to the ${n}.`, `${KINDS[it.home].who} ${KINDS[it.home].plural ? 'live' : 'lives'} here.`);
  if (it.building) {
    const back = Math.max(1, Math.round(it.price * 0.5));
    line(it.tool ? `You got the ${n}!` : `You built the ${n}!`, `Are you sure you want to sell your ${n}?`, `Your ${n} is staying!`, `It cost ${cost}.`, `You get half, ${back} coins, back.`, `You sold your ${n} for ${back} coins.`, `Sell the ${n} first.`);
  }
}
line(animals.filter((k) => k.group === 'sea').map((k) => `${k.who} lives here.`));

// ---- the town and market stall (js/town.js) ----
line('To trade, build your own market stall first.', 'Choose what to give and what to get. Then they type their secret code to say yes.', 'First tap a green plus to choose something to swap.', 'No trade this time.', 'Something changed in a basket. Choose again.',
  'Thank you for sharing.', 'Your market stall! Make things from your basket, then sell them.', 'Your own market stall! Make apple juice, carrot juice, scarves and more, and sell them for extra coins.', `It costs ${STALL.price} coins and ${STALL.stars} job stars.`,
  range(1, STALL.stars).map((n) => `You need ${n} more job stars.`), 'You built your market stall! Tap it to make things and sell them.', 'Pick a painted farmer, or make your own face, hair and clothes.', 'Your farmer! Pick a painted farmer, or change anything you like.',
  "That's everything! The builders will work all night.", 'Hooray!', RECIPES.map((r) => `You made ${lc(r.name)}!`),
  PROJECTS.map((p) => [p.open, `The ${lc(p.name)} opens tomorrow!`, range(1, 16).flatMap((n) => [`${n} gold`, `${n} silver`, `${n} ${n === 1 ? 'gem' : 'gems'}`]).filter((_, i) => i < 3 * Math.max(...Object.values(p.need))).map((g) => `You gave ${g} to the ${lc(p.name)}!`)]),
  K((k) => [`${k} needs a market stall before you can trade.`, `${k} needs to build a market stall before you can trade.`, `Trade with ${k}!`, `You traded with ${k}!`, `Make your own farmer, ${k}!`]));
piece('Sold at your stall for');
line([...OUTFITS, ...HATS].map((o) => [`${o.name}.`, `${o.price} coins.`, `${o.name} costs ${o.price} coins.`, `You bought the ${lc(o.name)}!`]), range(1, 100).map((n) => `You need ${n} more.`), 'Things you make sell for more today.', "It's Market Day!",
  'The town noticeboard.', 'Town pieces come from finishing your morning and night jobs, praying, and kind moments.', `Ding dong! ${VERSE}`, 'La la la! On Saturdays it is Market Day.', PROJECTS.map((p) => [`Now building the ${lc(p.name)}.`, `We're building the ${lc(p.name)}!`]), 'Give your town pieces to help.',
  K((k) => [`Welcome to town, ${k}!`, `Visiting ${k}'s farm!`]));
line([...src('js/town.js').matchAll(/speak\((?:[^`'"()]*\? )?(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, '$1')));

// ---- Rock World (docs/rock-world/) ----
const win = {}; vm.runInNewContext(src('docs/rock-world/world-content.js'), { self: win });
const T = win.WorldWords.T, rules = src('docs/rock-world/world-rules.js');
const plans = [...rules.matchAll(/\{ id: '\w+', name: '([^']+)', icon: '[^']+', cost:/g)].map((m) => m[1]);
const areas = Object.values(T.area), whats = ['wood', 'hay', 'stubble', 'chaff'], focus = Object.keys(T.focus.name), pieceNames = [...Object.values(T.pieces).map(lc), 'piece', 'wood', 'stubble'];
const cards = [T.plan2.ownText, ...Object.values(T.planCards).flatMap((c) => [...c[6], ...c[8]])];
const silent = /^(goal|tomorrow|plan\.(left|doorLeft|note)|chip|pieces|pieceFrom|levels|make|practice\.(?!practised|drawn)|planCards|cuts\.(name|how|using|tap)|goodArea|area|touch\.(chip|head|done)|time\.(chip|moreBar|bar|home)|plan2\.(title|text|own|ownText|ownNote)|focus\.(name|desc|verse|pick|chip|title|choose|grace|nailBtn|left|change|feature)|heart\.(fire|empty|spread$|danger|prop|lessNeed|tomorrow|madeRight|prayJesus|sayThem|rightIdea|ideaLead|owedTag|makePlan|sorryThenPlan|planHelp|more|fewer|tag|pfWaiting|pfFill$|pfAgain|owedNote|rightYes|betterOther)|hay\.(yesSorry|propBtn|madeRight|yes|no|anyway|last)|fire\.(light|wait$|lookFirst)|rock\.(size|toGrow|toLand)|hello$|stickers)/;
const varsFor = (p, t) => {
  if (/\{plan\}/.test(t)) return cards.map((plan) => ({ plan }));
  if (p.startsWith('focus.') || p === 'morning.bestWeek') return focus.flatMap((f) => Object.values(T.focus.feature).map((feature) => ({ name: p === 'focus.morning' ? T.focus.name[f] : lc(T.focus.name[f]), desc: T.focus.desc[f], feature })));
  if (p.startsWith('cuts.')) return Object.values(T.cuts.name).map((name) => ({ name }));
  if (p === 'welcomeBack') return kids.map((name) => ({ name }));
  let sets = [{}];
  const by = (k, vals) => { if (t.includes(`{${k}}`)) sets = sets.flatMap((s) => vals.map((v) => ({ ...s, [k]: v }))); };
  by('name', plans); by('next', plans); by('piece', pieceNames); by('what', whats);
  by('area', p === 'heart.noneNews' || p === 'heart.lessNews' ? Object.values(T.goodArea) : p === 'morning.planWorked' ? [...areas, T.heart.betterOther] : areas);
  return sets;
};
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
const withNumbers = (t) => {   // sentences with a count: 1 to 6 recorded whole, and the parts, to join for bigger counts
  for (const s of sentences(t)) {
    if (!/\{\w+\}/.test(s)) { line(s); continue; }
    if (/\{(list|need|goal|when)\}/.test(s)) continue;
    for (const n of range(1, 6)) line(fill(s, { n: String(n), blocks: `${n} block${s1(n)}`, pieces: `${n} piece${s1(n)}`, total: '{total}' }).replace(/\{\w+\}/g, '9'));
    piece(s.split(/\{\w+\}/).map((x) => x.trim()).filter((x) => /[a-z]/i.test(x)));
  }
};
(function walk(o, p) {
  if (typeof o === 'string') { if (!silent.test(p)) for (const v of varsFor(p, o)) withNumbers(fill(o, v)); return; }
  for (const [k, v] of Object.entries(o)) walk(v, /^(6|8|12)$/.test(k) ? p : p ? `${p}.${k}` : k);
})(T, '');
for (const t of Object.values(T.hello)) line(kids.map((name) => fill(t, { name })));
piece(range(1, 60).map((n) => [`${n} piece${s1(n)}`]), 'New pieces', range(1, 12).flatMap((n) => [`${n} gold`, `${n} silver`, `${n} gem${s1(n)}`, `${n} pearl${s1(n)}`, `${n} lamp${s1(n)}`, `${n} fruit stone${s1(n)}`]));
piece([T.heart.noneNews, ...Object.values(T.heart.lessNews ? { a: T.heart.lessNews } : {}), ...Object.values(T.morning.planWorked)].flatMap((t) => sentences(t).filter((s) => s.includes('{area}')).flatMap((s) => s.split('{area}'))).map((x) => x.trim()).filter((x) => /[a-z]/i.test(x)), areas, Object.values(T.goodArea));
piece('My stickers', 'stood through the fire', 'nothing to burn', 'plans finished', 'big surprises from 7 nailed days', 'a changed heart (a platform filled in)');
line(T.stickers.none, 'The fire came.', 'That is the most for today (the daily limit).', 'They are in your tray, ready to build with.', K((k) => `Welcome to Rock World, ${k}!`));
piece('All', 'blocks from your old building came with you');
line(['Love (red)', 'Joy (orange)', 'Peace (blue)', 'Patience (teal)', 'Kindness (green)', 'Goodness (lime)', 'Faithfulness (purple)', 'Gentleness (pink)', 'Self-control (plum)'].map((g) => `${g} gem`));
line(src('docs/rock-world/world.html').match(/<div id="meanBox"[\s\S]*?<\/div>/)[0].replace(/<!--[\s\S]*?-->/g, '').replace(/<p class="ref" id="meanVerse(\d)"><\/p>/g, (_, n) => globalThis.BIBLE.quote(['John 15:5', '1 Corinthians 3:12-13'][n - 1]) + '.').replace(/<[^>]+>/g, ''));
// the heading and the words of the yes / no box are read together
for (const [t, x] of [[T.fire.title, T.fire.text], [T.focus.nailTitle, T.focus.nailAsk], [T.heart.rightTitle, T.heart.rightAsk]]) { void x; line(`${t.replace(/^\W+/, '')}. `); }
for (const [m, icon] of whats.map((m) => [m, ''])) line(fill(T.hay.title, { what: m, icon }).trim() + '.');

// ---- how a line is spoken (the file keeps the app's own words) ----
// Eliana is spelled Elliana for the voice: with one l, Heart says "Ileana".
// These came out mumbled as written, so they are said a clearer way.
const CLEARER = { 'Fixed!': "It's fixed!", 'Fix your fence!': 'Fix your fence.', 'Welcome, little lamb!': 'Welcome little lamb!' };
const spoken = (s) => CLEARER[s] ?? s.replace(/\bEliana\b/g, 'Elliana').replace(/^["“”(\s]+/, (m) => (m.includes('"') || m.includes('“') ? '"' : '')).replace(/\?\.$/, '?')
  .replace(/(\d+):(\d+)\s*[–-]\s*(\d+)/g, '$1, verses $2 to $3').replace(/(\d+):(\d+)/g, '$1, verse $2').replace(/\b1 (Corinthians|John|Thessalonians|Timothy|Peter)/g, 'First $1').replace(/\b2 (Corinthians|Timothy)/g, 'Second $1')
  .replace(/\bGO!/, 'Go!').replace(/[·×]/g, ',').replace(/\s+/g, ' ').trim();
const out = [...bank].map(([key, say]) => ({ key, say: spoken(say), slow: key.startsWith('slow ') }));
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 0));

// ---- the check: every wording inside speak(...) in the app must be somewhere in the list ----
const index = Object.fromEntries(out.map((o) => [o.key, 'x'])), all = ` ${out.map((o) => o.key).join(' | ')} `;
const gaps = [];
for (const f of [...fs.readdirSync('js').filter((x) => /^(app|fruit|farm|town|grow|quick)\.js$/.test(x)).map((x) => `js/${x}`)])
  src(f).split('\n').forEach((l, i) => {
    if (!/\b(speak|speakFor|speakSlow|say)\??\.?\(|\bsaid = |text = |text: /.test(l) || /^\s*(\/\/|function)/.test(l)) return;
    const from = l.search(/\b(speak|speakFor|speakSlow|say)\??\.?\(|\bsaid = |text = |text: /);
    for (const m of l.slice(from).matchAll(/`([^`]*)`|'((?:[^'\\]|\\.)*)'|"([^"]*)"/g))
      for (const part of (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1').split(/\$\{[^}]*\}/).flatMap(sentences)) {
        const k = voiceKey(part); if (k.split(' ').length > 1 && !all.includes(` ${k} `)) gaps.push(`${f}:${i + 1}  ${part}`);
      }
  });
console.log(`${out.length} recordings, ${out.reduce((a, o) => a + o.say.length, 0)} letters`);
console.log(gaps.length ? `Not covered (check by eye):\n${[...new Set(gaps)].join('\n')}` : 'Every spoken line in the app is covered.');
if (process.argv[3]) for (const s of process.argv.slice(3).flatMap(sentences)) console.log(clipsFor(s, index) ? 'ok  ' : 'NO  ', s);
