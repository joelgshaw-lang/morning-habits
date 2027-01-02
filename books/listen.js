// 🎤 "I'll read" (30 Dec 2026, Joel): she reads the page out loud, the iPad follows along word by word, and a word she can't get after
// TRIES goes is read to her in the Heart voice. Shared by every book in books/.
// 👥 Take turns: the iPad reads some words, then she reads the next ones. A grown-up sets how many (js/reading.js).
// follow() decides what has been read. It is plain sums with no screen or microphone, so it can be tested with node.
import { HOMOPHONES } from '../js/ask-words.js';

import { sounds } from './sounds.js';
import { SAY_PARTS } from './sound-says.js';

export const TRIES = 4;
// 🔍 Sounding out (30 Dec 2026, Joel). Stuck on a word for PAUSE ms, or one wrong go: the word pops up big, cut into its sounds, and
// each sound lights up in turn. The iPad keeps listening and says nothing, so she gets to work it out. A second wrong go, or SLOW ms more
// with no reading: Heart says each sound on its own, then the whole word (31 Dec 2026, Joel: "sound each section out first"). After TRIES goes she is told the word and moves on, as before.
export const PAUSE = 3500, FIRST = 6000, SLOW = 5000, TALKING = 10000;

export const pageText = (s) => [s.c, ...(s.t || []), s.big, ...(s.t2 || [])].filter(Boolean).join(' ');
/** A word with no capitals, marks or stretched letters: “Meeeow.” -> meow, Uh-oh -> uhoh. */
export const key = (w) => String(w).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/([a-z])\1{2,}/g, '$1');

const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ALSO = { mister: 'mr', mom: 'mum', ma: 'mum', okay: 'ok', miaow: 'meow', ohoh: 'uhoh', ohno: 'uhoh', uhuh: 'uhoh', oho: 'uhoh', mew: 'meow', mayow: 'meow', miao: 'meow', wack: 'whack' };
const plain = (w) => { const k = key(w); return /^\d+$/.test(k) && NUMBERS[+k] ? NUMBERS[+k] : ALSO[k] || k; };
// Little words speech listening often drops. If the next word is right, they count as read.
const SMALL = new Set('a an the of to in on at is it i he she we and or as was his her him had has my up so be me if but did are for'.split(' '));
const FILLERS = new Set(['um', 'umm', 'uh', 'er', 'erm', 'ah', 'hmm', 'mm']);
const LONG = { im: ['i', 'am'], its: ['it', 'is'], wont: ['will', 'not'], theyre: ['they', 'are'], youre: ['you', 'are'] };

// More words that sound the same to the iPad (the spelling list has the rest). Some only match in an Australian accent.
const SOUND_SAME = 'uhoh oh|meow meeow|ate eight|knew new|no know|hole whole|by buy bye|son sun|see sea|paw poor pour pore|our are hour|blue blew|threw through|wait weight|one won|red read|been bean bin|be bee|tail tale|dug doug|ducked duct|ball bawl|bell belle|plum plumb|sam psalm|god gods|need knead|not knot|so sew|right write|side sighed|made maid|would wood|for four|too two to|i eye|oh owe|clay klay|let lets|sauce source|caught court|sort sought|saw sore|fort fought|law lore|flaw floor|father farther|stalk stork|feet feat|great grate|night knight|nose knows|hair hare|pair pear|bear bare|stair stare|mail male|sail sale|pail pale|week weak|meet meat|steel steal|flower flour|road rode|toe tow|morning mourning|board bored|piece peace|pieces peaces|rowed road|rolled rold'.split('|').map((g) => g.split(' '));
const alike = new Map();
for (const g of [...HOMOPHONES.map((x) => x.map(([w]) => w)), ...SOUND_SAME]) { const ks = g.map(plain); for (const k of ks) alike.set(k, new Set([...(alike.get(k) || []), ...ks])); }
const bones = (k) => k.replace(/ph/g, 'f').replace(/ck|c|q/g, 'k').replace(/z/g, 's').replace(/(.)\1/g, '$1').replace(/(?!^)[aeiouyh]/g, '');
function oneApart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

// (2 Jan 2027, Joel: "it gets stuck on certain words even when she is saying it correctly", such as THAT.) Little words are the hardest for the
// iPad to hear, most of all said alone or in an Australian accent. They used to need a perfect match. Now:
// SURE: not another word she could have read, so it counts straight away ("dat" for that).
// NEAR: what the iPad often hears instead. It counts if the next word is right too, or on her second go. Never "shed" for that.
const table = (rows) => new Map(rows.split('|').map((row) => { const [w, list] = row.split(':'); return [w, new Set(list.split(' '))]; }));
const SURE = table('that:dat vat thats thad thatd|this:dis|then:den|them:dem|they:dey|there:dere|with:wif wiv width|what:wot wat watt whats|said:sed|get:git|just:jus|you:ya ewe yew|have:ave|when:wen|very:vewy|into:intwo|over:ova|from:fwom frum|back:bak|like:lik|down:dahn');
const NEAR = table('that:the than at it hat|this:his is these the thus|them:then him the|they:day the there|there:the they dare where|these:this the ease|those:dose doze toes the|than:then that van the|with:if which whiff|what:want one|when:went win one|will:wheel|well:while|have:half of has|from:form|can:ken and cant|just:jest dust gist|not:nut no|do:to due dew|said:set says side|very:vary berry ferry|over:offer other|you:your u|your:you yaw|got:gut god|like:lake light|all:or oil hall|no:nah nor|now:nah|us:as is|out:ow|back:beck bag|more:moor maw|down:don darn|some:son|into:in to|were:where wear we|who:how whose|she:see|went:when want|could:good cook|come:calm cum|came:come cane|then:than them the');
// A short word with an Australian vowel: bed/bid, bad/bed, day/die. Or a last "er" heard as "a". Only on her second go.
const vowels = (k) => {
  if (/a[lrw]/.test(k)) return null;
  const m = k.replace(/ck|c|q/g, 'k').replace(/([^aeiou])\1/g, '$1').match(/^([^aeiouy]*)(a|e|i|ai|ay|igh|ie|y)([^aeiouy]*)(e?)$/);
  if (!m || (m[4] && m[2].length > 1)) return null;
  const long = m[4] || m[2].length > 1 || m[2] === 'y';
  return { rest: `${m[1]}-${m[3]}`, v: long ? (m[2][0] === 'a' ? 'A' : 'I') : m[2] };
};
const SHIFTS = new Set(['ae', 'ea', 'ei', 'ie', 'AI', 'IA']);
function accent(a, b) {
  const x = vowels(a), y = vowels(b);
  if (x && y && x.rest === y.rest && SHIFTS.has(x.v + y.v)) return true;
  return a.length > 3 && a.replace(/er$/, 'a') === b.replace(/er$/, 'a');
}
const nearLittle = (word, heard) => !!NEAR.get(word.k)?.has(heard);
/** Close enough to count on her second go. */
export const near = (word, heard) => !!heard && (nearLittle(word, heard) || accent(word.k, heard));

/** Names in a book: words that only ever have a capital, also in the middle of a sentence. Listening spells those all sorts of ways (Josie, Josey). */
export function namesIn(list) {
  const small = new Set(list.filter((w) => /^[^A-Za-z]*[a-z]/.test(w)).map(plain));
  return new Set(list.filter((w, i) => i && /^[A-Z][a-z]/.test(w) && !/[.!?:”]$/.test(list[i - 1])).map((w) => plain(w.replace(/[’']s\b/, ''))).filter((k) => !small.has(k)));
}
/** The words of a page, ready to follow. */
export const pageWords = (list, names = namesIn(list)) => list.map((w) => ({ k: plain(w), small: SMALL.has(plain(w)), name: names.has(plain(w.replace(/[’']s\b/, ''))) }));
/** Did she say this word? */
export function same(word, heard) {
  const a = word.k, b = heard;
  if (a === b || alike.get(a)?.has(b) || SURE.get(a)?.has(b)) return true;
  if (a.length > 2 && b.length > 2 && (a === `${b}s` || b === `${a}s`)) return true;
  if (word.name && a[0] === b[0] && (bones(a) === bones(b) || (b.length > 2 && oneApart(bones(a), bones(b))))) return true;
  // (31 Dec 2026) a longer word with one letter off in the middle counts: listening often gets one sound of a child's word wrong.
  return a.length >= 5 && b.length >= 5 && a[0] === b[0] && a.at(-1) === b.at(-1) && oneApart(a, b) || a.length >= 7 && b.length >= 6 && oneApart(a, b);
}

/** Did listening throw away what it had and start again? It is shorter now, and mostly different words. */
export function restarted(was, now) {
  if (!was.length || !now.length || now.length >= was.length) return false;
  const kept = now.filter((w, i) => w === was[i]).length;
  return kept * 2 < now.length || now.length * 2 < was.length;
}

/** Every way what she said could be read: the best guess, then the same with one stretch swapped for another of its guesses. */
export function guesses(results) {
  const best = results.map((r) => r[0].transcript), out = [heardWords(best.join(' '))];
  for (let i = results.length - 1; i >= 0 && out.length < 12; i--)
    for (let a = 1; a < results[i].length && out.length < 12; a++) out.push(heardWords(best.map((t, j) => (j === i ? results[i][a].transcript : t)).join(' ')));
  return out;
}

/** What she said, cut into words. */
export const heardWords = (text) => String(text).replace(/[-–—]/g, ' ').split(/\s+/).map(plain).filter(Boolean);

/**
 * Follows what she said through the page.
 * words: pageWords. read: which are already read. said: heardWords. sure: how many of those won't change any more.
 * before: the end of the last page (she may still be finishing it).
 * Gives { read, at, misses, wrongs }: `at` is the word she is up to, `misses` how many goes at it were wrong, `wrongs` what was heard instead.
 */
export function follow(words, readSoFar, said, sure = said.length, before = []) {
  const read = [...readSoFar];
  const next = (i) => { while (i < words.length && read[i]) i++; return i; };
  let at = next(0), misses = 0, ahead = null, counted = false, i = 0, wrongs = [], junk = false;   // junk: something was said here that is nothing like the word
  const moved = () => { at = next(at); misses = 0; ahead = null; counted = false; wrongs = []; junk = false; };
  // How many heard words make up word j, or 0. "did not" is didn't, "uh oh" is uh-oh.
  const hit = (j) => {
    const w = words[j], a = said[i], b = said[i + 1];
    if (!w) return 0;
    if (same(w, a)) return 1;
    if (b && (a + b === w.k || (LONG[w.k] && LONG[w.k][0] === a && LONG[w.k][1] === b) || (b === 'not' && `${a}nt` === w.k))) return 2;
    return 0;
  };
  while (i < said.length && at < words.length) {
    const t = said[i];
    let n = hit(at), upTo = at;
    if (!n && !ahead) for (let j = at; j < at + 2 && words[j]?.small && !n; j++) { n = hit(j + 1); upTo = j + 1; }
    if (n) {
      for (let j = at; j <= upTo; j++) read[j] = true;
      moved(); i += n; continue;
    }
    if (words[at + 1] && words[at].k + words[at + 1].k === t) { read[at] = read[at + 1] = true; moved(); i++; continue; }
    // A little word the iPad didn't quite catch, and the next word is right: she read it.
    const close = nearLittle(words[at], t);
    if (close && !ahead && i + 1 < said.length && words[at + 1]) { const was = i++; n = hit(at + 1); i = was; if (n) { read[at] = true; moved(); i++; continue; } }
    // She has gone past the word and is reading on. That is one go, and what she reads there still counts.
    const from = ahead ? ahead.to : at + 1;
    let j = from; while (j < from + 3 && !(n = hit(j))) j++;
    if (n && close && !ahead && !(words[j + 1] && said[i + n] && same(words[j + 1], said[i + n]))) n = 0;   // "the" for that, not the next "the" in the line
    if (n) {
      ahead ||= { run: 0, seen: [], lost: 0 };
      ahead.run++; ahead.lost = 0; ahead.to = j + 1; ahead.seen.push(j); i += n;
      // Two right words after a little word that wasn't heard at all, or only nearly: she read that too. A wrong word there still needs another go.
      if (ahead.run >= 2 && ahead.seen[0] === at + 1 && NEAR.has(words[at].k) && !junk) { read[at] = true; for (const s of ahead.seen) read[s] = true; moved(); continue; }
      if (ahead.run >= 2) { for (const s of ahead.seen) read[s] = true; if (!counted) { misses++; counted = true; } }
      continue;
    }
    if (!close && !FILLERS.has(t)) junk = true;
    if (ahead?.run >= 2 && ahead.lost < 2) { ahead.lost++; i++; continue; }
    ahead = null;
    if (FILLERS.has(t)) { i++; continue; }
    // Going back over words she has already read is fine. So is the first half of a word still being said.
    const back = [...before, ...words.slice(Math.max(0, at - 14), at)];
    // But "the" on its own, again and again, when she is stuck on "that", is the iPad mishearing her. It has to count as a go, or help never comes.
    const again = back.some((w, b) => same(w, t) && (!close || (back[b + 1] && said[i + 1] && same(back[b + 1], said[i + 1])) || (b && i && same(back[b - 1], said[i - 1]))));
    if (again) { counted = false; i++; continue; }
    if (i === said.length - 1 && (i >= sure || (t.length > 1 && words[at].k.startsWith(t) && LONG[words[at].k]))) break;
    misses++; counted = true; wrongs.push(t); i++;
  }
  return { read, at, misses, wrongs };
}

// ---------- the screen and the microphone ----------

const CSS = `.w{border-radius:.22em;transition:background .05s,color .05s}.listening .w{cursor:pointer}
.w.read{color:var(--teal)}.w.now{background:var(--lemon);box-shadow:0 0 0 .1em var(--lemon);color:var(--ink)}
.w.again{background:#ffc078;box-shadow:0 0 0 .1em #ffc078}.w.helped{text-decoration:underline dotted 3px #c2570c;text-underline-offset:.16em}
.turns .w.theirs:not(.read){color:#6b4bb8}.w.saying{background:#cdb9ff;box-shadow:0 0 0 .1em #cdb9ff}
/* over the picture, never over the words */
#ear{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:5;width:max-content;max-width:92vw;padding:10px 20px;border-radius:24px;background:var(--ink);color:#fff;font:700 19px/1.3 Grandstander,"Comic Sans MS",sans-serif;text-align:center;pointer-events:none}
#ear:empty{display:none}button#mic[aria-pressed=true]{background:#ffb8a8}
#stuck{position:fixed;z-index:4;left:50%;top:22%;transform:translate(-50%,-50%);max-width:94vw;display:flex;flex-direction:column;align-items:center;gap:12px;pointer-events:none}#stuck button{pointer-events:auto}
#right{min-height:60px;padding:0 26px;background:#2b8a3e;color:#fff;font-size:22px;box-shadow:0 6px 18px #22304a40}#right[hidden]{display:none}
#sound{max-width:100%;padding:18px 26px 14px;border:4px solid var(--lemon);border-radius:28px;background:#fff;color:var(--ink);box-shadow:0 10px 30px #22304a40;text-align:center;font:700 17px/1.3 Grandstander,"Comic Sans MS",sans-serif;height:auto}
#sound[hidden]{display:none}#sound b{display:flex;justify-content:center;gap:.14em;margin-bottom:8px;font:700 var(--big,84px)/1.15 Andika,"Comic Sans MS",sans-serif}
#sound i{font-style:normal;padding:0 .06em;border-bottom:.09em solid #9fd3cf;border-radius:.1em;transition:background .15s,transform .15s}#sound i.tricky{color:#b4500b;border-color:#ffb066}
#sound i.lit{background:var(--lemon);transform:translateY(-.05em)}#sound i.tricky.lit{background:#ffd9b0}
@media(max-width:700px){nav{flex-wrap:wrap;justify-content:center}}
@media(min-aspect-ratio:1/1){#ear{left:21.5%;max-width:40vw}#stuck{left:21.5%;top:46%;max-width:41vw}}`;

/** Adds "I'll read" to a book. pages: the .txt of each page. page(): which is showing. go(i): turn to it. first, last: the story pages. quiet(): stop "Read to me". */
export function addListening({ pages, page, go, first, last, button, quiet, audio }) {
  // Inside the family app the app's own page does the listening: that is what is known to work on the iPad.
  let top = window; try { if (parent.readingHost) top = parent; } catch {}
  const host = top.readingHost || {}, SR = top.SpeechRecognition || top.webkitSpeechRecognition;
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const ear = Object.assign(document.createElement('div'), { id: 'ear' }); ear.setAttribute('role', 'status'); document.body.append(ear);
  const card = Object.assign(document.createElement('button'), { id: 'sound', type: 'button', hidden: true });
  // ✓ (2 Jan 2027, Joel) She said it right but the iPad didn't hear it: one tap and the reading carries on. Only there while she is stuck on a word.
  const right = Object.assign(document.createElement('button'), { id: 'right', type: 'button', hidden: true, textContent: '✓ I said it right' });
  const box = Object.assign(document.createElement('div'), { id: 'stuck' }); box.append(card, right); document.body.append(box);
  let noteTimer = 0;
  const note = (t, ms = 0) => { clearTimeout(noteTimer); ear.textContent = t; if (ms) noteTimer = setTimeout(() => { ear.textContent = ''; }, ms); };
  if (!SR) { button.remove(); return { note, stop() {}, turned() {} }; }

  // Every word gets its own span, so it can light up.
  const spans = pages.map((el, n) => {
    if (n < first || n > last) return [];
    const texts = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = [];
    while (walk.nextNode()) texts.push(walk.currentNode);
    for (const t of texts) t.replaceWith(...t.data.split(/(\s+)/).filter(Boolean).map((x) => {
      if (!key(x)) return x;
      const s = document.createElement('span'); s.className = 'w'; s.textContent = x; out.push(s); return s;
    }));
    return out;
  });

  const names = namesIn(spans.flat().map((s) => s.textContent));

  let on = false, sr = null, n = -1, words = [], read = [], before = [], start = null, said = [], skip = 0, at = 0;
  let goes = 0, counted = 0, goAt = 0, busy = false, settle = 0, lastHeard = 0, was0 = 0, quick = 0, turning = 0, ac = null, job = 0;
  let turns = null, live = false, playing = null;
  let shown = -1, slowed = false, still = 0, cardAt = 0, lighting = 0;   // the sounding-out card: which word, was it said slowly yet, since when has nothing happened
  let trouble = null;   // the word the iPad keeps getting wrong: { i, heard }
  // Kept for the grown-ups (js/reading.js). how: 'right' she tapped ✓, 'told' Heart had to say it, 'got' it was heard in the end, 'left' she went away.
  const wrongGo = (heard) => { if (trouble?.i !== at) trouble = { i: at, heard: [] }; trouble.heard.push(...heard.slice(-2)); };
  const unstuck = (how) => { if (trouble) try { host.stuck?.(key(spans[n][trouble.i].textContent), how, trouble.heard); } catch {} trouble = null; };
  const files = {};
  const load = (f) => (files[f] ||= fetch(audio + f).then((r) => { if (!r.ok) throw 0; return f.endsWith('.json') ? r.json() : r.arrayBuffer(); }).catch(() => { delete files[f]; return null; }));
  // Take turns: whose word is it? Counted through the whole story, so the numbers carry on over the page.
  const theirs = (i) => !!turns && (spans.slice(0, n).reduce((t, p) => t + p.length, 0) + i) % (turns.ipad + turns.hers) < turns.ipad;
  const turnEnd = (i) => { const who = theirs(i); let e = i; while (e < words.length && !read[e] && theirs(e) === who) e++; return e; };

  const showRight = () => { right.hidden = !(on && at < words.length && !theirs(at) && (shown === at || goes > 0)); };
  function paint() {
    showRight();
    spans[n]?.forEach((s, i) => {
      s.classList.toggle('read', !!read[i]);
      s.classList.toggle('now', on && live && i === at && !busy);
      s.classList.toggle('theirs', theirs(i));
      s.classList.toggle('again', on && i === at && !busy && goes > 0 && (!words[i].small || goes > 1));
    });
  }
  // ---------- 🔍 the sounding-out card ----------
  const lightUp = (k) => [...card.querySelectorAll('i')].forEach((el, i) => el.classList.toggle('lit', i === k));
  function showCard(i) {
    clearInterval(lighting);
    const text = spans[n][i].textContent, bits = sounds(text), word = bits.map((b) => b.t).join('');
    if (shown !== i) { slowed = false; cardAt = Date.now(); }
    shown = i; card.replaceChildren();
    const b = document.createElement('b');
    b.append(...bits.map((x) => { const el = document.createElement('i'); el.textContent = x.t; if (x.tricky) el.className = 'tricky'; return el; }));
    const say = document.createElement('span'); say.textContent = '🔊 Tap to hear the sounds';
    card.append(b, say); card.setAttribute('aria-label', `${word}. Tap to hear the sounds`); card.hidden = false; showRight();
    // As big as fits over the picture.
    let size = 104; do card.style.setProperty('--big', `${size}px`); while (b.scrollWidth > b.clientWidth + 1 && (size -= 6) > 30);
    if (bits.length > 1) { let k = 0; lighting = setInterval(() => { lightUp(k < bits.length ? k : -1); if (++k > bits.length + 2) k = 0; }, 650); }
  }
  const hideCard = () => { clearInterval(lighting); card.hidden = true; shown = -1; slowed = false; showRight(); };
  // Heart says each sound on its own while its part lights up, then puts them together: the whole word. The microphone is off meanwhile.
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
  const loadSounds = () => (files.sounds ||= fetch(new URL('./sounds.json', import.meta.url)).then((r) => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete files.sounds; return null; }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function slowly() {
    if (busy || shown < 0) return;
    busy = true; slowed = true; const mine = ++job, i = shown, bits = [...card.querySelectorAll('i')];
    quietMic(); paint(); clearInterval(lighting); lightUp(-1); note('👂 Listen to the sounds');
    const parts = SAY_PARTS.get(key(spans[n][i].textContent)), clips = await loadSounds();
    if (mine !== job) return;
    if (parts?.length === bits.length && clips) {
      for (let k = 0; k < parts.length && mine === job; k++) {
        if (parts[k] === '-') continue;   // a silent letter
        lightUp(k);
        for (const s of parts[k].split('+')) if (mine === job) await play(bytes(clips[s]));
        await wait(200);
      }
      if (mine !== job) return;
      await wait(150);
    }
    bits.forEach((el) => el.classList.add('lit'));
    if (mine === job) await say(i);   // now all together
    if (mine !== job) return;
    busy = false; live = false; lastHeard = still = cardAt = Date.now(); note('🎤 Now you say it', 2500);
    showCard(i); carryOn();
  }
  right.onclick = (e) => {
    e.stopPropagation();
    if (!on || at >= words.length || theirs(at)) return;
    if (trouble?.i !== at) trouble = { i: at, heard: [] };
    unstuck('right');
    if (busy) { job++; busy = false; live = false; try { playing?.stop(); } catch {} playing = null; window.speechSynthesis?.cancel(); }   // she needn't wait for the sounds to finish
    spans[n][at].classList.remove('saying');
    read[at] = true; at = read.indexOf(false); if (at < 0) at = words.length;
    goes = counted = goAt = 0; start = [...read]; skip = said.length; still = lastHeard = Date.now();
    hideCard(); note('👍 Keep going!', 1500); carryOn();
  };
  card.onclick = (e) => { e.stopPropagation(); if (on) slowly(); };
  // She has stopped. If the iPad is waiting for a little word ("a"), the one after it is what she is stuck on.
  function stuckOn() {
    if (words[at].small && words[at + 1] && !words[at + 1].small && !read[at + 1] && !theirs(at + 1)) { read[at] = true; at++; goes = counted = 0; start = [...read]; skip = said.length; paint(); }
    return at;
  }
  setInterval(() => {
    if (!on || busy || !live || at >= words.length || theirs(at) || document.hidden) return;
    const quietFor = Date.now() - Math.max(still, lastHeard);
    // Or she is talking away and the yellow word hasn't moved: then the iPad is the one that is stuck.
    if (shown < 0) { if (quietFor > (at ? PAUSE : FIRST) || Date.now() - still > TALKING) showCard(stuckOn()); }
    else if (!slowed && Date.now() - Math.max(cardAt, lastHeard) > SLOW) slowly();
  }, 250);

  function openPage(i) {
    unstuck('left'); hideCard(); still = Date.now();
    if (n >= 0) spans[n].forEach((s) => s.classList.remove('now', 'again', 'saying'));
    before = n >= 0 && i === n + 1 ? words.slice(-6) : [];
    n = i; words = pageWords(spans[n].map((s) => s.textContent), names); read = words.map(() => false);
    at = was0 = 0; goes = counted = 0; start = [...read]; skip = said.length; paint();
  }
  // From here on, only new words count (after a restart, or when the iPad throws away what it had).
  const fresh = () => { start = [...read]; skip = 0; said = []; counted = 0; was0 = at; };

  function hear(options, final) {
    // Some iPads drop the earlier words after a pause and begin again. Then everything they send now is new.
    // (31 Dec 2026: a short restart after a page turn was being thrown away, so a word she had just said was never seen.)
    if (restarted(said, options[0])) fresh();
    else if (options[0].length < skip) skip = options[0].length;
    said = options[0];
    let best = null; const all = [];
    for (const o of options) {
      const mine = o.slice(skip), r = follow(words, start, mine, final ? mine.length : mine.length - 1, before);
      all.push(r);
      if (!best || r.at > best.at || (r.at === best.at && r.misses < best.misses)) best = r;
    }
    const was = at;
    best.read.forEach((v, i) => { if (v) read[i] = true; });
    at = read.indexOf(false); if (at < 0) at = words.length;
    // Listening often misses a last little word ("on the"). There is nothing after it to show she said it, so let it go.
    if (final && at > was0 && at < words.length && !theirs(at)) {
      const end = turnEnd(at);
      if (end - at <= 2 && words.slice(at, end).every((w) => w.small) && !best.misses) { for (let i = at; i < end; i++) read[i] = true; at = read.indexOf(false); if (at < 0) at = words.length; }
    }
    if (at !== was) { unstuck('got'); goes = counted = 0; still = Date.now(); note(''); if (shown < at || read[shown]) hideCard(); }
    if (at === words.length || theirs(at)) return carryOn();
    // Bits of one wrong go often arrive as two or three words, so what comes together counts once.
    if (best.at === at && best.misses > counted) {
      const heard = best.wrongs.slice(counted);
      counted = best.misses; wrongGo(heard);
      if (Date.now() - goAt > 1000) { goes++; goAt = Date.now(); }
      if (goes > 1 && goes < TRIES && words[at].small) { const g = goes; if (stuckOn() !== was) goes = g; }   // "the" was right, the word after it is the hard one
      // Her second go, and the iPad heard something very close both times or just now: that is her accent or a word it can't hear. Let her carry on.
      if (goes > 1 && all.some((r) => r.at === best.at && near(words[at], r.wrongs.at(-1)))) {
        unstuck('got'); read[at] = true; at = read.indexOf(false); if (at < 0) at = words.length;
        goes = counted = 0; start = [...read]; skip = said.length; still = Date.now(); note(''); hideCard(); return carryOn();
      }
      if (goes >= TRIES) return help(at, true);
      if (!words[at].small || goes > 1) {
        note('Try the orange word again');
        if (shown !== at) showCard(at);
        else if (goes > 1 && !slowed) { paint(); return slowly(); }
      }
    }
    paint();
  }

  function donePage() {
    const from = n;
    note('⭐ Great reading!', 1600);
    clearTimeout(turning);
    turning = setTimeout(() => {
      if (!on || n !== from) return;
      if (n === last) { stop(); note('⭐ You read the whole story!', 5000); }
      go(from + 1);
    }, 600);
  }

  // What happens next: the page is finished, the iPad's turn, or her turn.
  function carryOn() {
    paint();
    if (!on) return;
    if (at === words.length) return donePage();
    if (theirs(at)) return ipadReads();
    if (!sr) listen();
  }

  /** Plays part of a recording. each(seconds) runs as it plays. Gives false if it can't. */
  async function play(data, from = 0, to = 0, each = null) {
    if (!data || !ac) return false;
    if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    if (ac.state !== 'running') return false;
    const mine = job;
    try {
      const sound = await ac.decodeAudioData(data.slice(0));
      if (mine !== job) return true;
      const long = (to || sound.duration) - from, src = playing = ac.createBufferSource(), edge = ac.createGain(), t = ac.currentTime + 0.03;
      src.buffer = sound; src.connect(edge); edge.connect(ac.destination);
      edge.gain.setValueAtTime(0, t); edge.gain.linearRampToValueAtTime(1, t + 0.01); edge.gain.setValueAtTime(1, t + long - 0.02); edge.gain.linearRampToValueAtTime(0, t + long);   // no click at the cut
      const tick = each && setInterval(() => each(from + ac.currentTime - t, sound.duration), 40);
      await new Promise((done) => { src.onended = done; setTimeout(done, long * 1000 + 800); src.start(t, from, long); });
      clearInterval(tick); playing = null;
      return true;
    } catch { return false; }
  }
  async function say(i) {
    const span = spans[n][i], b64 = (await load('words.json'))?.[key(span.textContent)];
    if (b64 && await play(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer)) return;
    await new Promise((done) => {   // no recording: the iPad's own voice
      if (!window.speechSynthesis) return done();
      const u = new SpeechSynthesisUtterance(span.textContent.replace(/[“”"]/g, '')); u.lang = 'en-AU'; u.rate = 0.85; u.onend = u.onerror = done;
      setTimeout(done, 3000); speechSynthesis.speak(u);
    });
  }
  // Take turns: the iPad reads its words from the page's own recording, each word lighting up as it is said.
  async function ipadReads() {
    if (busy) return;
    busy = true; const mine = ++job, from = at, end = turnEnd(at), row = spans[n];
    hideCard(); quietMic(); paint(); note('👂 My turn. Listen…');
    const [times, sound] = await Promise.all([load('times.json'), load(`p${n}.mp3`)]);
    if (mine !== job) return;
    const t = times?.[n], light = (k) => row.forEach((s, i) => { s.classList.toggle('saying', i === k); if (i >= from && i < k) s.classList.add('read'); });
    const done = t?.length === row.length + 1 && await play(sound, t[from], t[end], (now) => { if (mine !== job) return; let k = from; while (k < end - 1 && now >= t[k + 1]) k++; light(k); });
    if (!done) for (let i = from; i < end && mine === job; i++) { light(i); await say(i); }
    if (mine !== job) return;
    row.forEach((s) => s.classList.remove('saying'));
    for (let i = from; i < end; i++) read[i] = true;
    at = read.indexOf(false); if (at < 0) at = words.length;
    goes = 0; busy = false; lastHeard = still = Date.now(); live = false;
    note(at < words.length && !theirs(at) ? '🎤 Your turn!' : '', 2500);
    carryOn();
  }
  // Reads one word to her. The microphone is off meanwhile, so the iPad doesn't hear itself.
  async function help(i, moveOn) {
    if (busy) return;
    busy = true; const mine = ++job, span = spans[n][i];
    quietMic(); paint(); span.classList.add('saying'); showCard(i); clearInterval(lighting); lightUp(-1);
    note(`This word is “${span.textContent.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '')}”`);
    await new Promise((r) => setTimeout(r, 100));
    if (mine === job) await say(i);
    span.classList.remove('saying');
    if (mine !== job) return;
    busy = false; lastHeard = still = Date.now(); live = false;
    if (moveOn || i !== at) hideCard(); else showCard(i);
    if (moveOn) { unstuck('told'); read[i] = true; span.classList.add('helped'); goes = 0; at = read.indexOf(false); if (at < 0) at = words.length; }
    note('');
    carryOn();
  }

  setInterval(() => { if (on && !busy && Date.now() - lastHeard > 90000) { stop(); note('I stopped listening. Tap 🎤 to keep going.', 7000); } }, 5000);   // nobody is reading: microphone off
  const quietMic = () => { clearTimeout(settle); const r = sr; sr = null; if (r) { r.onresult = r.onend = r.onerror = null; try { r.abort(); } catch {} } };
  function listen() {
    quietMic(); fresh();
    const r = sr = new SR(), began = Date.now();
    setTimeout(() => { if (sr === r && !live) { live = true; paint(); } }, 1500);
    r.lang = 'en-AU'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 5;
    r.onstart = () => { if (sr === r) { live = true; paint(); } };   // the yellow word shows once it can hear her
    r.onresult = (e) => {
      if (sr !== r || busy) return;
      lastHeard = Date.now(); quick = 0; host.touch?.();
      const all = [...e.results], end = all.at(-1), options = guesses(all);
      clearTimeout(settle);
      hear(options, end.isFinal);
      // The last word may still change. If nothing more comes for a moment, that is what she said.
      if (!end.isFinal && sr === r) settle = setTimeout(() => { if (sr === r && !busy) hear(options, true); }, 500);
    };
    r.onerror = (e) => {
      if (sr !== r) return;
      if (/not-allowed|audio-capture/.test(e.error)) { stop(); note('The microphone is turned off. Ask a grown-up to allow it.', 7000); }
      else if (e.error === 'network') { stop(); note('Listening needs the internet.', 6000); }
    };
    r.onend = () => {   // the iPad stops by itself now and then: start again
      if (sr !== r) return;
      sr = null; quick = Date.now() - began < 1500 ? quick + 1 : 0;
      if (quick > 4) { stop(); return note('Listening isn’t working just now. Try again soon.', 6000); }
      setTimeout(() => { if (on && !sr && !busy && at < words.length && !theirs(at)) listen(); }, 40);
    };
    try { r.start(); } catch { stop(); note('Listening isn’t working just now. Try again soon.', 6000); }
  }

  function begin() {
    quiet(); host.hush?.();
    const i = page() < first || page() > last ? first : page();
    on = true; quick = 0; lastHeard = still = Date.now(); said = [];
    try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume().catch(() => {}); } catch {}   // must happen in her tap, or the iPad stays silent
    host.listening?.(true); load('words.json'); loadSounds();
    turns = host.turns?.() || null; live = false; document.body.classList.toggle('turns', !!turns);
    button.textContent = '⏹ Stop'; button.setAttribute('aria-pressed', 'true'); document.body.classList.add('listening');
    if (i !== n || at >= words.length) openPage(i); else paint();   // same page: carry on where she was
    if (i !== page()) go(i);
    if (!turns) note('👂 Read the yellow word', 3000);
    carryOn();
  }
  function stop() {
    if (!on) return;
    unstuck('left'); hideCard(); on = false; busy = false; job++; clearTimeout(turning); quietMic(); try { playing?.stop(); } catch {} playing = null; host.listening?.(false);
    spans[n]?.forEach((s, i) => { s.classList.remove('saying'); s.classList.toggle('read', !!read[i]); });
    button.textContent = label(); button.setAttribute('aria-pressed', 'false'); document.body.classList.remove('listening');
    note(''); paint();
  }
  const label = () => (host.turns?.() ? '👥 Take turns' : '🎤 I’ll read');
  button.textContent = label(); button.setAttribute('aria-pressed', 'false');
  button.onclick = () => (on ? stop() : begin());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  addEventListener('pagehide', stop);
  document.addEventListener('click', (e) => {   // tap any word to hear it
    const i = on && !busy ? spans[n].indexOf(e.target.closest?.('.w')) : -1;
    if (i >= 0) help(i, false);
  });
  window.stopReading = stop; window.isReading = () => on;
  return {
    note, stop, listening: () => on,
    turned(i) {   // the page was turned, by her or by us
      if (!on || i === n) return;
      if (i < first || i > last) return stop();
      job++; busy = false; try { playing?.stop(); } catch {} playing = null;
      openPage(i); carryOn();
    },
  };
}
