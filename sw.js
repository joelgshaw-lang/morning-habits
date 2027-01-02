// Offline support: serve from cache first, refresh the cache in the background.
// Bump VERSION when you deploy a change so old files are cleared.
const VERSION = 'v118';   // (2 Jan 2027) "Was there anything else?" before building; a rare cyclone; an escaped animal comes home after 2 extra jobs; fires, storms and the vet cost a share of their coins; frill-neck lizard on the farm; books: “I said it right” button, kinder to little words; (1 Jan 2027) breakfast question, washing and folding turns; (31 Dec) screen time limits that hold; sounding out sound by sound; quicker, kinder listening; full screen keeps what they are building
const CACHE = `morning-${VERSION}`;
// The Heart voice recordings (audio/voice/, about 4,750 small files). A changed line gets a new file name, so a recording never goes
// out of date: they stay in their own store through updates, and only new ones are fetched.
const VOICE = 'voice-heart';
const isVoice = (url) => /\/audio\/voice\/[0-9a-f]+\.mp3$/.test(url);
// The app itself. An update only installs if every one of these downloads, so keep this list short.
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/clock.js',
  './js/config.js',
  './js/db.js',
  './js/backup.js',
  './js/family.js',
  './js/pinpad.js',
  './js/farm.js',
  './js/farm-art.js',
  './js/farm-world.js',
  './js/town.js',
  './js/avatar.js',
  './js/portal.js',
  './js/quick.js',
  './js/grow.js',
  './js/stories.js',
  './js/voice.js',
  './audio/voice/index.json',
  './js/spelling.js',
  './js/reading.js',
  './js/spelling-words.js',
  './js/ask-spell.js',
  './js/ask-words.js',
  './js/fruit.js',
  './js/fruits.js',
  './docs/rock-world/bible.js',
  './docs/rock-world/world.html', './docs/rock-world/world.css', './docs/rock-world/world-rules.js', './docs/rock-world/world-content.js',
  './docs/rock-world/world-save.js', './docs/rock-world/world-draw.js', './docs/rock-world/world-blocks.js', './docs/rock-world/world-play.js', './docs/rock-world/world-touch.js', './docs/rock-world/world-tests.js', './docs/rock-world/world-screen.js', './docs/rock-world/world-focus.js', './docs/rock-world/world-lands.js',
  './js/fruit-art.js',
  './fruit.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];
// The painted farm's pictures. These are fetched after the update is in, one small batch at a time, and a failed
// picture never blocks an update (it is simply fetched when it's first shown). On an iPad, one big all-or-nothing
// download (v46, v47) could stop the whole update from arriving.
const ART = [
  './books/listen.js',
  './books/sounds.js',
  './books/sound-says.js',
  './books/josie-plum-big-blue-pot/audio/words.json',
  './books/josie-plum-big-blue-pot/audio/times.json',
  './books/sounds.json',
  './books/josie-plum-big-blue-pot/art.js',
  './books/josie-plum-big-blue-pot/audio/p0.mp3',
  './books/josie-plum-big-blue-pot/audio/p1.mp3',
  './books/josie-plum-big-blue-pot/audio/p10.mp3',
  './books/josie-plum-big-blue-pot/audio/p11.mp3',
  './books/josie-plum-big-blue-pot/audio/p12.mp3',
  './books/josie-plum-big-blue-pot/audio/p13.mp3',
  './books/josie-plum-big-blue-pot/audio/p2.mp3',
  './books/josie-plum-big-blue-pot/audio/p3.mp3',
  './books/josie-plum-big-blue-pot/audio/p4.mp3',
  './books/josie-plum-big-blue-pot/audio/p5.mp3',
  './books/josie-plum-big-blue-pot/audio/p6.mp3',
  './books/josie-plum-big-blue-pot/audio/p7.mp3',
  './books/josie-plum-big-blue-pot/audio/p8.mp3',
  './books/josie-plum-big-blue-pot/audio/p9.mp3',
  './books/josie-plum-big-blue-pot/cover.svg',
  './books/josie-plum-big-blue-pot/index.html',
  './books/josie-plum-big-blue-pot/story.js',
  './audio/spelling/because.mp3',
  './audio/spelling/friend.mp3',
  './audio/spelling/their.mp3',
  './audio/spelling/there.mp3',
  './audio/spelling/they_re.mp3',
  './audio/spelling/your.mp3',
  './audio/spelling/you_re.mp3',
  './audio/spelling/too.mp3',
  './audio/spelling/which.mp3',
  './audio/spelling/where.mp3',
  './audio/spelling/were.mp3',
  './audio/spelling/people.mp3',
  './audio/spelling/favourite.mp3',
  './audio/spelling/colour.mp3',
  './audio/spelling/beautiful.mp3',
  './audio/spelling/believe.mp3',
  './audio/spelling/receive.mp3',
  './audio/spelling/different.mp3',
  './audio/spelling/tomorrow.mp3',
  './audio/spelling/definitely.mp3',
  './audio/spelling/separate.mp3',
  './audio/spelling/necessary.mp3',
  './audio/spelling/surprise.mp3',
  './audio/spelling/really.mp3',
  './audio/spelling/finally.mp3',
  './audio/spelling/until.mp3',
  './audio/spelling/beginning.mp3',
  './audio/spelling/thought.mp3',
  './audio/spelling/through.mp3',
  './audio/spelling/enough.mp3',
  './audio/spelling/caught.mp3',
  './audio/spelling/neighbour.mp3',
  './audio/spelling/weird.mp3',
  './audio/spelling/sentence.mp3',
  './audio/spelling/calendar.mp3',
  './audio/spelling/library.mp3',
  './audio/spelling/february.mp3',
  './audio/spelling/wednesday.mp3',
  './audio/spelling/question.mp3',
  './audio/spelling/whether.mp3',
  './audio/spelling/heard.mp3',
  './audio/spelling/practise.mp3',
  './audio/spelling/probably.mp3',
  './audio/spelling/usually.mp3',
  './audio/spelling/a-lot.mp3',
  './audio/spelling/disappear.mp3',
  './audio/spelling/embarrass.mp3',
  './audio/spelling/knowledge.mp3',
  './farm-art/f-judah-1.webp',
  './farm-art/f-judah-2.webp',
  './farm-art/f-judah-3.webp',
  './farm-art/f-judah-4.webp',
  './farm-art/f-annabelle-1.webp',
  './farm-art/f-annabelle-2.webp',
  './farm-art/f-annabelle-3.webp',
  './farm-art/f-annabelle-4.webp',
  './farm-art/f-eliana-1.webp',
  './farm-art/f-eliana-2.webp',
  './farm-art/f-eliana-3.webp',
  './farm-art/f-eliana-4.webp',
  './farm-art/a-calf.webp',
  './farm-art/a-chick.webp',
  './farm-art/a-cow.webp',
  './farm-art/a-crab.webp',
  './farm-art/a-croc.webp',
  './farm-art/a-crocbaby.webp',
  './farm-art/a-dino.webp',
  './farm-art/a-dinobaby.webp',
  './farm-art/a-duck.webp',
  './farm-art/a-duckling.webp',
  './farm-art/a-echidna.webp',
  './farm-art/a-egg.webp',
  './farm-art/a-goldhen.webp',
  './farm-art/a-hen.webp',
  './farm-art/a-koala.webp',
  './farm-art/a-kookaburra.webp',
  './farm-art/a-lamb.webp',
  './farm-art/a-lizard.webp',
  './farm-art/a-lizardbaby.webp',
  './farm-art/a-manta.webp',
  './farm-art/a-octopus.webp',
  './farm-art/a-pig.webp',
  './farm-art/a-piglet.webp',
  './farm-art/a-platypus.webp',
  './farm-art/a-puffer.webp',
  './farm-art/a-rainbowsheep.webp',
  './farm-art/a-roo.webp',
  './farm-art/a-roojoey.webp',
  './farm-art/a-sheep.webp',
  './farm-art/a-snake.webp',
  './farm-art/a-snakebaby.webp',
  './farm-art/a-squid.webp',
  './farm-art/a-turtle.webp',
  './farm-art/a-wombat.webp',
  './farm-art/barn.webp',
  './farm-art/a-turkey.webp',
  './farm-art/a-poult.webp',
  './farm-art/ground-town.jpg',
  './farm-art/t-stall.webp',
  './farm-art/t-dress.webp',
  './farm-art/t-bakery.webp',
  './farm-art/t-church.webp',
  './farm-art/t-bandstand.webp',
  './farm-art/t-clock.webp',
  './farm-art/t-site.webp',
  './farm-art/t-frame.webp',
  './farm-art/t-gate.webp',
  './farm-art/t-board.webp',
  './farm-art/burrow.webp',
  './farm-art/carrots.webp',
  './farm-art/coop.webp',
  './farm-art/dog.webp',
  './farm-art/fountain.webp',
  './farm-art/fox.webp',
  './farm-art/ground.jpg',
  './farm-art/ground-meadow.jpg',
  './farm-art/ground-river.jpg',
  './farm-art/ground-hills.jpg',
  './farm-art/beach.webp',
  './farm-art/a-komodo.webp',
  './farm-art/a-komodobaby.webp',
  './farm-art/a-frilly.webp',
  './farm-art/a-frilly-frill.webp',
  './farm-art/a-frilly-head.webp',
  './farm-art/a-frillybaby.webp',
  './farm-art/a-frillybaby-frill.webp',
  './farm-art/a-frillybaby-head.webp',
  './farm-art/hill.webp',
  './farm-art/wildflowers.webp',
  './farm-art/bush.webp',
  './farm-art/gumtree.webp',
  './farm-art/hay.webp',
  './farm-art/hive.webp',
  './farm-art/house.webp',
  './farm-art/hut.webp',
  './farm-art/jetty.webp',
  './farm-art/kite.webp',
  './farm-art/leafytree.webp',
  './farm-art/manor.webp',
  './farm-art/mushroom.webp',
  './farm-art/nest.webp',
  './farm-art/paddock.webp',
  './farm-art/pond.webp',
  './farm-art/pony.webp',
  './farm-art/pumpkin.webp',
  './farm-art/rockpool.webp',
  './farm-art/scarecrow.webp',
  './farm-art/soil.webp',
  './farm-art/sprouts.webp',
  './farm-art/stall.webp',
  './farm-art/sunflowerclump.webp',
  './farm-art/sunflowers.webp',
  './farm-art/tree.webp',
  './farm-art/trough.webp',
  './farm-art/tulips.webp',
  './farm-art/well.webp',
  './farm-art/wheat.webp',
  './farm-art/wheelbarrow.webp',
  './farm-art/windmill.webp',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

async function warmArt() {
  const cache = await caches.open(CACHE);
  for (let i = 0; i < ART.length; i += 6) {
    await Promise.all(ART.slice(i, i + 6).map(async (u) => {
      try {
        if (await cache.match(u)) return;
        const res = await fetch(u, { cache: 'no-cache' });
        if (res.ok) await cache.put(u, res);
      } catch {}
    }));
  }
}

async function warmVoice() {
  try {
    const list = await (await fetch('./audio/voice/index.json', { cache: 'no-cache' })).json();
    const want = new Set(Object.values(list).map((n) => new URL(`./audio/voice/${n}.mp3`, location.href).href));
    const cache = await caches.open(VOICE), have = new Set((await cache.keys()).map((r) => r.url));
    for (const u of have) if (!want.has(u)) await cache.delete(u);
    const todo = [...want].filter((u) => !have.has(u));
    for (let i = 0; i < todo.length; i += 6) {
      await Promise.all(todo.slice(i, i + 6).map(async (u) => { const res = await fetch(u); if (res.ok) await cache.put(u, res); }));
    }
  } catch {}   // no internet, or the iPad stopped it: the page asks again next time it opens
}
let warming = null;
self.addEventListener('message', (e) => {
  if (e.data === 'warm-voice') e.waitUntil(warming ||= warmVoice().finally(() => { warming = null; }));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => warmArt()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (isVoice(req.url)) {
    e.respondWith(caches.open(VOICE).then(async (cache) => {
      const kept = await cache.match(req.url);
      if (kept) return kept;
      const res = await fetch(req.url);
      if (res.ok) e.waitUntil(cache.put(req.url, res.clone()));
      return res;
    }));
    return;
  }
  let refresh;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      // no-cache: skip the browser's HTTP cache so updates arrive on the next launch.
      const network = fetch(req.url, { cache: 'no-cache' })
        .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
        .catch(() => cached);
      refresh?.(network);
      return cached || network;
    }),
  );
  // Keep the worker alive until the background refresh has finished (Safari may stop it as soon as the page has its answer).
  e.waitUntil(new Promise((done) => { refresh = (p) => p.then(done, done); setTimeout(done, 20000); }));
});
