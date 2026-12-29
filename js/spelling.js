// 🔤 Eliana's 5 minutes of spelling (30 Dec 2026, Joel). The same idea as Spelling Quest's Daily Quest: look at a new word, cover it,
// spell it from memory; after that, hear it and spell it. Right on 3 different days = learned, with a check-up 3 weeks later.
// Her own words come first (Grown-ups → Settings → Morning jobs → Eliana, saved as settings.spellWords[kid]); the starter words fill up.
// The 5-minute clock is the ordinary practice timer in app.js. It only runs while this screen is open.
// The screen has its own letter keys, so the iPad's keyboard can't suggest the answer.
import { utterance } from './voice.js';
import { STARTER } from './spelling-words.js';

const LEARNED = 3, GAPS = [1, 3], CHECKUP = 21, SET = 8;
const START = new Map(STARTER.map(([w, line]) => [w.toLowerCase(), line]));
export const keyOf = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
export const clipName = (w) => keyOf(w).replace(/'/g, '_').replace(/ /g, '-');

/** Splits what a grown-up typed ("because, friend") into words. Returns { good, bad }. */
export function readWords(text) {
  const parts = String(text).replace(/[’‘]/g, "'").split(/[,;\n]+/).map((w) => w.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const ok = (w) => /^[a-z][a-z' ]*$/i.test(w) && w.length <= 24;
  return { good: parts.filter(ok), bad: parts.filter((w) => !ok(w)) };
}
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
/** Marks one first try on a word. rec = { days, due, miss }. */
export function mark(rec, right, today) {
  const r = { days: [], miss: 0, ...rec };
  if (!right) return { ...r, miss: r.miss + 1, due: addDays(today, 1) };
  if (r.days.includes(today)) return r;
  const days = [...r.days, today];
  return { ...r, days, due: addDays(today, days.length < LEARNED ? GAPS[days.length - 1] : CHECKUP * (days.length - LEARNED + 1)) };
}
/** Today's words: her own first, then starter words she has met, then new starter words. */
export function pickWords(own, recs, today, n = SET) {
  const due = (w) => !recs[keyOf(w)]?.due || recs[keyOf(w)].due <= today;
  const mine = new Set(own.map(keyOf));
  const rest = STARTER.map(([w]) => w).filter((w) => !mine.has(keyOf(w)));
  const met = (w) => !!recs[keyOf(w)];
  const list = [...own.filter(due), ...rest.filter((w) => met(w) && due(w)), ...rest.filter((w) => !met(w))].slice(0, n);
  return list.length ? list : [...own, ...rest].slice(0, n);   // everything is learned: go round again
}
/** The right word with the part she missed marked. */
export function missedPart(right, typed) {
  const a = right.toLowerCase(), b = typed.toLowerCase();
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  let from = i, to = a.length - j;
  if (from === to) { from = Math.max(0, from - 1); to = Math.min(a.length, to + 1); }   // an extra letter: mark either side
  return [right.slice(0, from), right.slice(from, to), right.slice(to)];
}

const ROWS = ['qwertyuiop', 'asdfghjkl', "zxcvbnm'"];
/** The app's own letter keys (also used by js/ask-spell.js). */
export const keysHTML = (esc) => `<div class="sp-keys">${ROWS.map((r, i) => `<div>${[...r].map((c) => `<button data-key="${esc(c)}">${esc(c)}</button>`).join('')}${i === 2 ? '<button class="wide" data-key="back" aria-label="Rub out">⌫</button>' : ''}</div>`).join('')}
    <div><button class="space" data-key=" ">space</button><button class="go" data-key="enter">✓ Check</button></div></div>`;

export function createSpelling(ctx) {
  const { state, esc } = ctx;
  let el = null, s = null, source = null, playing = 0;
  const today = () => ctx.todayKey();
  const recs = () => ((state.spelling ||= {})[s.id] ||= {});
  const own = (id) => state.settings.spellWords?.[id] || [];
  // Words she asked how to spell come first (js/ask-spell.js), then the grown-ups' list.
  const mine = (id) => { const asked = ctx.asked?.(id) || [], had = new Set(asked.map(keyOf)); return [...asked, ...own(id).filter((w) => !had.has(keyOf(w)))]; };
  const word = () => s.queue[0];

  function hush() {
    playing++;
    try { source?.stop(); } catch {}
    source = null;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  // Starter words are recorded in the Heart voice. Words a grown-up types use the iPad's own voice.
  async function sayWord() {
    hush();
    const w = word(), k = keyOf(w), mine = playing;
    if (START.has(k)) {
      try {
        const res = await fetch(`audio/spelling/${clipName(w)}.mp3`);
        if (!res.ok) throw new Error('no clip');
        const bytes = await res.arrayBuffer();
        if (mine !== playing) return;
        return ctx.tone(async (ac) => {
          const buf = await ac.decodeAudioData(bytes);
          if (mine !== playing) return;
          source = ac.createBufferSource();
          source.buffer = buf; source.connect(ac.destination); source.start();
        });
      } catch { if (mine !== playing) return; }
    }
    if (!('speechSynthesis' in window)) return;
    const line = START.get(k);
    for (const t of [w, line, line && w].filter(Boolean)) speechSynthesis.speak(utterance(t, 0.85));
  }

  function next() {
    s.typed = ''; s.wrong = '';
    if (!s.queue.length) {   // time left: the ones she missed, then a new set
      const again = [...s.missed]; s.missed = [];
      s.queue = again.length ? again : pickWords(mine(s.id), recs(), today());
      if (!again.length && s.queue.every((w) => s.seen.has(keyOf(w)))) s.queue.sort(() => Math.random() - 0.5);
    }
    s.phase = recs()[keyOf(word())] ? 'type' : 'look';
    draw(); sayWord();
  }

  async function check() {
    if (!s.typed.trim() || s.phase === 'right') return;
    const w = word(), k = keyOf(w), right = keyOf(s.typed) === k;
    if (s.phase === 'fix') {   // copying the right spelling once after a miss
      if (!right) { s.typed = ''; return draw(); }
    } else {
      s.seen.add(k); s.tries++;
      recs()[k] = mark(recs()[k], right, today());
      ctx.kvSet('spelling', state.spelling);
      if (!right) { s.wrong = s.typed; s.typed = ''; s.phase = 'fix'; if (!s.missed.includes(w)) s.missed.push(w); draw(); return sayWord(); }
      s.right++;
    }
    const now = s;
    s.phase = 'right'; draw(); hush(); ctx.chime();
    setTimeout(() => { if (s === now && s.phase === 'right') { s.queue.shift(); next(); } }, 1100);
  }

  const keys = () => keysHTML(esc);

  function draw() {
    if (!el) return;
    const w = word();
    const line = START.get(keyOf(w || ''));
    const blank = line && line.replace(new RegExp(`\\b${keyOf(w)}\\b`, 'i'), '_____');
    const box = `<div class="sp-box ${s.phase}">${esc(s.typed) || '<i>spell it here</i>'}</div>`;
    let body;
    if (s.phase === 'end') {
      const n = s.seen.size;
      body = `<div class="sp-big">🎉</div><h2>5 minutes of spelling done!</h2>
        ${n ? `<p>This time: ${n} word${n === 1 ? '' : 's'} practised, ${s.right} right from memory.</p>` : '<p>Well done for finishing.</p>'}
        ${ctx.prizeOpen(s.id) ? '<p>Want more? 5 more minutes earn an extra farm or building visit.</p><button class="btn calm-secondary" data-sp="more">🔤 5 more minutes</button>' : ''}
        <button class="btn big calm-primary" data-sp="close">✓ Back to my jobs</button>`;
    } else if (s.phase === 'look') {
      body = `<p>New word. Look at it, say it, and find the tricky part.</p><div class="sp-word">${esc(w)}</div>${line ? `<p class="sp-line">${esc(line)}</p>` : ''}
        <div class="pray-actions"><button class="btn calm-secondary" data-sp="say">🔊 Hear it</button><button class="btn big calm-primary" data-sp="cover">🙈 Cover it and spell it</button></div>`;
    } else if (s.phase === 'fix') {
      const [a, b, c] = missedPart(w, s.wrong);
      body = `<p>Nearly! You wrote “${esc(s.wrong)}”. Look at the yellow part, then type it once.</p>
        <div class="sp-word">${esc(a)}<mark>${esc(b)}</mark>${esc(c)}</div>${box}${keys()}`;
    } else {
      body = `<p>${s.phase === 'right' ? '⭐ Yes!' : 'Listen, then spell it.'} <button class="btn calm-secondary" data-sp="say">🔊 Hear it again</button></p>
        ${blank ? `<p class="sp-line">${esc(blank)}</p>` : ''}${box}${keys()}`;
    }
    el.innerHTML = `<div class="prayer-screen sp-screen"><header><b>🔤 Spelling</b>
      ${s.phase !== 'end' && ctx.askOn(s.id) ? '<button class="btn calm-secondary" data-sp="ask">🎤 Ask a word</button>' : ''}${s.phase === 'end' ? '' : s.extra ? `<span>${ctx.prizeOpen(s.id) ? `⏱ <span data-more="${s.id}">${ctx.moreText(s.id)}</span> of 5:00 for an extra visit` : '⭐ Extra practice'}</span><button class="btn calm-secondary" data-sp="pause">✓ Finish</button>` : `<span>⏱ <span data-practice="${s.id}:spelling">${ctx.clockText(s.id)}</span> of 5:00</span><button class="btn calm-secondary" data-sp="pause">⏸ Stop for now</button>`}</header>${body}</div>`;
  }

  function press(c) {
    if (!s || !['type', 'fix'].includes(s.phase)) return;
    ctx.touch();
    if (c === 'enter') return check();
    if (c === 'back') s.typed = s.typed.slice(0, -1);
    else if (s.typed.length < 26) s.typed += c;
    const box = el.querySelector('.sp-box');
    if (box) box.innerHTML = esc(s.typed) || '<i>spell it here</i>';
  }
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Enter') { e.preventDefault(); press('enter'); }
    else if (e.key === 'Backspace') press('back');
    else if (/^[a-z' ]$/i.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
  }
  function onClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    ctx.touch();
    if (b.dataset.key) return press(b.dataset.key);
    const a = b.dataset.sp;
    if (a === 'say') return sayWord();
    if (a === 'cover') { s.phase = 'type'; draw(); return hush(); }
    if (a === 'ask') return ctx.askWord(s.id, s.extra);   // the clock waits while she asks
    if (a === 'pause') return ctx.pause(s.id);
    if (a === 'more') { const id = s.id; close(); return ctx.more(id); }
    if (a === 'close') { close(); return ctx.done(); }
  }

  /** extra: more practice once the job is done. 5 more minutes earn a visit (app.js, openMore); after that there is no clock. */
  function open(id, extra = false) {
    close();
    s = { id, extra, queue: [], missed: [], seen: new Set(), right: 0, tries: 0, typed: '', wrong: '', phase: '' };
    s.queue = pickWords(mine(id), recs(), today());
    el = document.createElement('div');
    el.className = 'sp-ov';
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    next();
  }
  function close() {
    if (!el) return;
    hush();
    document.removeEventListener('keydown', onKey);
    el.remove(); el = null; s = null;
  }
  /** The 5 minutes are up. */
  function finish(id) { if (s?.id === id) { hush(); ctx.touch(); s.phase = 'end'; draw(); } }

  /** Grown-ups → Settings → Morning jobs: her own words, and how each is going. */
  function settingsHTML(k) {
    const r = state.spelling?.[k.id] || {}, list = own(k.id);
    const stars = (w) => { const n = Math.min(LEARNED, r[keyOf(w)]?.days?.length || 0); return n >= LEARNED ? '✅' : '●'.repeat(n) + '○'.repeat(LEARNED - n); };
    const hard = STARTER.map(([w]) => w).filter((w) => r[keyOf(w)]?.miss && !list.some((x) => keyOf(x) === keyOf(w)));
    return `<h3>🔤 ${esc(k.name)}'s spelling words</h3>
      <p>These come first in ${esc(k.name)}'s 5 minutes. Put commas between words. A word is learned (✅) when it is right on 3 different days.</p>
      <div class="sp-add"><input type="text" data-spell-in autocapitalize="off" autocomplete="off" placeholder="because, friend, definitely"><button class="farm-btn small" data-spell-add="${k.id}">Add</button></div>
      <div class="idea-list">${list.map((w, i) => `<button class="idea" data-spell-del="${k.id}:${i}" aria-label="Remove ${esc(w)}">${esc(w)} ${stars(w)} 🗑</button>`).join('') || '<p>None yet. Starter words are used until you add some.</p>'}</div>
      ${hard.length ? `<p>Starter words missed so far: ${hard.map(esc).join(', ')}</p>` : ''}`;
  }
  /** Handles the two buttons above. Returns what to tell the grown-up. */
  function settingsClick(ds, box) {
    const all = (state.settings.spellWords ||= {});
    if (ds.spellDel) {
      const [id, i] = ds.spellDel.split(':'), [gone] = all[id].splice(Number(i), 1);
      return `Removed “${esc(gone)}”`;
    }
    const list = (all[ds.spellAdd] ||= []), { good, bad } = readWords(box.value);
    let n = 0;
    for (const w of good) if (!list.some((x) => keyOf(x) === keyOf(w))) { list.push(w); n++; }
    return `${n} word${n === 1 ? '' : 's'} added${bad.length ? `. Letters only, so not: ${bad.map(esc).join(', ')}` : ''}`;
  }

  return { open, close, finish, isOpen: () => !!el, settingsHTML, settingsClick };
}
