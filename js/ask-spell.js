// 🎤 "How do you spell…?" (30 Dec 2026, Joel): a child says or types a word and the app shows how it is spelled.
// First she chooses "Have a go" or "Just show me". Right on her own go = it doesn't count. Shown, or a wrong go = it counts.
// After `every` counted asks, asking locks until she spells `test` of those words from memory. Only asking locks, nothing else.
// Counted words also join her 5 minutes of spelling (js/spelling.js).
// Saved as kv 'asked': { [kid]: { words: { key: { w, n, tries, at } }, count, since: { key: { n, wrong, at } }, test: [keys left] | null } }
// Grown-ups: settings.askSpell[kid] = { on, every, test }. Voice: audio/ask/ (js/ask-words.js).
import { sayAloud, hush, setListening } from './voice.js';
import { mark, missedPart, clipName, keysHTML, keyOf } from './spelling.js';
import { HOMOPHONES, RECORDED, LINES } from './ask-words.js';

const SR = typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const RUDE = /\b(f+u+c+k\w*|sh[ia]t\w*|bitch\w*|bastard\w*|cunt\w*|dick\w*|cock|cocks|pussy|porn\w*|slut\w*|whore\w*|wank\w*|arse\w*|piss\w*|penis\w*|vagina\w*|sex\w*|rape\w*|nigg\w*|fag\w*|tits?|boob\w*)\b/i;

/** "How do you spell because?" -> "because". Returns '' if it isn't a word or short phrase. */
export function wordFromSpeech(text) {
  let s = String(text).replace(/[’‘`]/g, "'").replace(/[?!.,"“”]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  const asks = /^(?:(?:hey|ok|okay|um|please)\s+)*(?:(?:how|can|could|would|do|does|to|you|i|we|is|the|spelling|of|tell|me|please|word)\s+)*(?:spell|spells|spelled|spelt|spelling of)\s+(?:the\s+word\s+|the\s+words\s+)?(?=\S)/i;
  s = s.replace(/^how (?:is|are|do you say) (.+) (?:spelled|spelt)$/i, '$1').replace(asks, '').replace(/^the word\s+(?=\S)/i, '').replace(/\s+(?:please|spelled|spelt)$/i, '').trim();
  if (/^\d+$/.test(s)) s = NUMBERS[+s] || '';
  return /^[a-z][a-z' ]*$/i.test(s) && s.length <= 24 && s.split(' ').length <= 3 ? s : '';
}
// How a word sounds, roughly: "frend" and "friend" both give "frnd".
const sound = (w) => { const t = w.toLowerCase().replace(/[^a-z]/g, '').replace(/(?:ough|augh)(?=t)/g, 'or').replace(/ough$/, 'f').replace(/sch/g, 'sk').replace(/ph/g, 'f').replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/wh/g, 'w').replace(/gh/g, '').replace(/tch/g, 'ch').replace(/dn(?=[aeiou]?s)/g, 'n')
  .replace(/c(?=[eiy])/g, 's').replace(/ck|q|c(?!h)/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's').replace(/(.)\1/g, '$1'); return (t[0] || '').replace(/[aeiou]/, 'a') + t.slice(1).replace(/[aeiouy]/g, ''); };
function apart(a, b) {   // how many letters differ
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}
/** The words she most likely meant by a wrong spelling, best first. */
export function guesses(typed, suggested, n = 5) {
  const g = typed.toLowerCase(), all = new Set([...RECORDED.values(), ...suggested]);
  const score = (w) => apart(g, w.toLowerCase()) + 2 * apart(sound(g), sound(w)) - (RECORDED.has(keyOf(w)) ? 1.5 : 0);
  return [...all].filter((w) => /^[a-z][a-z' ]*$/i.test(w) && !RUDE.test(w)).map((w) => [score(w), w]).filter(([x]) => x <= Math.max(4, g.length * 0.7)).sort((a, b) => a[0] - b[0]).slice(0, n).map(([, w]) => w);
}
export const soundAlikes = (w) => HOMOPHONES.find((g) => g.some(([x]) => x === keyOf(w))) || null;
export const blank = () => ({ words: {}, count: 0, since: {}, test: null });

/** One counted ask. wrong: what she wrote when she had a go ('' = just shown). */
export function count(rec, w, wrong, at) {
  const k = keyOf(w), was = rec.words[k] || { w, n: 0, tries: [] }, s = rec.since[k] || { n: 0, wrong: false };
  return {
    ...rec, count: rec.count + 1,
    words: { ...rec.words, [k]: { ...was, n: was.n + 1, at, tries: wrong ? [...was.tries.filter((t) => t !== wrong), wrong].slice(-5) : was.tries } },
    since: { ...rec.since, [k]: { n: s.n + 1, wrong: s.wrong || !!wrong, at } },
  };
}
/** The words for a test: ones she got wrong first, then asked most often, then newest. */
export function pickTest(since, n) {
  return Object.entries(since).sort(([, a], [, b]) => b.wrong - a.wrong || b.n - a.n || b.at - a.at).slice(0, n).map(([k]) => k);
}

let speller = null;
/** The Australian dictionary (vendor/dict), loaded the first time she asks. null if it can't load. */
function dictionary() {
  return (speller ||= (async () => {
    if (!window.NSpell) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/nspell.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
    const [aff, dic] = await Promise.all(['aff', 'dic'].map((x) => fetch(`vendor/dict/index.${x}`).then((r) => { if (!r.ok) throw new Error('no dictionary'); return r.text(); })));
    return new window.NSpell(aff, dic);
  })().catch(() => { speller = null; return null; }));
}

export function createAsk(ctx) {
  const { state, esc } = ctx;
  let el = null, s = null, heard = null;
  const rec = (id) => ((state.asked ||= {})[id] ||= blank());
  const cfg = (id) => ({ on: id === 'eliana', every: 10, test: 5, ...state.settings.askSpell?.[id] });
  const save = () => ctx.kvSet('asked', state.asked);
  const locked = (id) => !!rec(id).test?.length || (rec(id).count >= cfg(id).every && Object.keys(rec(id).since).length > 0);
  const words = (id) => Object.values(rec(id).words).sort((a, b) => b.at - a.at);

  // ---------- voice ----------
  const wordClip = (w) => ({ text: w, clip: RECORDED.has(keyOf(w)) ? `../ask/w-${clipName(w)}` : '' });
  const letterClip = (c) => ({ text: c === "'" ? 'apostrophe' : c === ' ' ? 'space' : c.toUpperCase(), clip: `../ask/l-${c === "'" ? 'apostrophe' : c === ' ' ? 'space' : c.toLowerCase()}` });
  const lineClip = (name) => ({ text: LINES[name], clip: `../ask/s-${name}` });
  const sayWord = () => sayAloud([wordClip(s.word)]);
  const spellOut = () => sayAloud([wordClip(s.word), ...[...s.word].map(letterClip), wordClip(s.word)]);

  // ---------- listening ----------
  function stopListening() {
    const r = heard; heard = null;
    if (!r) return;
    clearTimeout(r.timer);
    try { r.sr.abort(); } catch {}
    setListening(false);
  }
  function listen() {
    if (!SR) return trouble();
    hush(); stopListening();
    setListening(true);
    const sr = new SR(), me = { sr };
    heard = me;
    const end = (fn) => { if (heard !== me) return; stopListening(); if (s) fn(); };
    me.timer = setTimeout(() => end(() => trouble('I didn’t hear a word.')), 12000);
    sr.lang = 'en-AU'; sr.interimResults = false; sr.maxAlternatives = 5;
    sr.onresult = (e) => { const alts = [...e.results[0]].map((a) => a.transcript); end(() => gotSpeech(alts)); };
    sr.onerror = (e) => end(() => trouble(e.error === 'no-speech' ? 'I didn’t hear a word.' : e.error === 'network' ? 'Listening needs the internet.' : ''));
    sr.onend = () => end(() => trouble('I didn’t hear a word.'));
    s.phase = 'listening'; s.note = ''; draw();
    try { sr.start(); } catch { end(() => trouble()); }
  }
  function trouble(why = 'Listening didn’t work that time.') {
    s.phase = 'ask'; s.note = `${why || 'Listening didn’t work that time.'} Try again, or tap the box and use the 🎤 on the keyboard.`;
    draw();
  }

  // ---------- finding the word ----------
  function gotSpeech(alts) {
    ctx.touch();
    const found = [];
    for (const w of alts.map(wordFromSpeech)) if (w && !RUDE.test(w) && !found.some((x) => keyOf(x) === keyOf(w))) found.push(w);
    if (!found.length) return trouble('Say just the one word.');
    s.others = found.slice(1, 5); s.typed = '';
    meant(found[0]);
  }
  // Speech gives "Because"; keep a capital only when the word needs one (Wednesday).
  async function tidy(w) {
    const d = await dictionary();
    if (RECORDED.has(keyOf(w))) return RECORDED.get(keyOf(w));
    return !d || w.includes(' ') || d.correct(w.toLowerCase()) ? w.toLowerCase() : w;
  }
  async function meant(w) {
    const now = s;
    s.typed = '';
    const group = soundAlikes(w);
    if (group) { s.group = group; s.phase = 'which'; return draw(); }
    const nice = await tidy(w);
    if (s !== now) return;
    s.word = nice; s.phase = 'choose'; draw(); sayWord();
  }
  // Typed: a whole word that lands at once came from the keyboard's 🎤. Typed letter by letter, it is already her own go.
  async function gotTyped(text, spoken) {
    if (spoken) return gotSpeech([text]);
    const w = text.replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim(), now = s;
    if (!w) return;
    if (!/^[a-z][a-z' ]*$/i.test(w) || w.length > 24 || RUDE.test(w)) { s.note = 'Letters only, one word at a time.'; return draw(); }
    s.others = []; s.phase = 'wait'; draw();
    const d = await dictionary();
    if (s !== now) return;
    s.guess = w;
    const ok = !d || d.correct(w) || d.correct(w.toLowerCase());
    if (!d) { s.phase = 'ask'; s.note = 'I can’t check spelling without the internet. Tap 🎤 and say the word.'; return draw(); }
    if (ok || w.includes(' ') && w.split(' ').every((x) => d.correct(x))) {
      const group = soundAlikes(w);
      if (group) { s.group = group; s.phase = 'which'; return draw(); }
      s.word = await tidy(w);
      return knewIt();
    }
    s.others = guesses(w, d.suggest(w.toLowerCase()));
    if (!s.others.length) { s.phase = 'ask'; s.note = 'I’m not sure which word that is. Tap 🎤 and say it.'; return draw(); }
    s.phase = 'pick'; draw();
  }

  // ---------- counting ----------
  function knewIt() {
    const all = ((state.spelling ||= {})[s.id] ||= {}), k = keyOf(s.word);
    if (all[k]) { all[k] = mark(all[k], true, ctx.todayKey()); ctx.kvSet('spelling', state.spelling); }
    s.phase = 'knew'; draw(); ctx.chime(); sayAloud([lineClip('right')]);
  }
  function show(wrong = '') {
    const all = ((state.spelling ||= {})[s.id] ||= {}), k = keyOf(s.word);
    state.asked[s.id] = count(rec(s.id), s.word, wrong, Date.now());
    all[k] = { ...mark(all[k], false, ctx.todayKey()), days: [] };   // back to the start: she needed help with it
    save(); ctx.kvSet('spelling', state.spelling);
    s.wrong = wrong; s.typed = ''; s.phase = 'show'; draw(); spellOut();
  }

  // ---------- the test ----------
  function startTest() {
    const r = rec(s.id);
    if (!r.test?.length) r.test = pickTest(r.since, cfg(s.id).test);
    save();
    s.queue = [...r.test]; s.total = s.queue.length;
    nextTest();
  }
  function nextTest() {
    const r = rec(s.id);
    s.queue = s.queue.filter((k) => r.words[k]);
    s.typed = ''; s.wrong = '';
    if (!s.queue.length) {
      Object.assign(r, { count: 0, since: {}, test: null });
      save(); s.phase = 'pass'; draw(); ctx.chime(); return sayAloud([lineClip('pass')]);
    }
    s.word = r.words[s.queue[0]].w; s.phase = 'type'; draw(); sayWord();
  }
  function check() {
    if (!s.typed.trim()) return;
    const right = keyOf(s.typed) === keyOf(s.word), k = keyOf(s.word), r = rec(s.id);
    if (s.phase === 'go') return right ? knewIt() : show(s.typed.trim());
    if (s.phase === 'fix') {
      if (!right) { s.typed = ''; return draw(); }
      s.queue.push(s.queue.shift());   // it comes back at the end
      return nextTest();
    }
    if (s.phase !== 'type') return;
    const all = ((state.spelling ||= {})[s.id] ||= {});
    // Only her first try at a word in this test counts towards learning it.
    if (!s.tried.has(k)) { s.tried.add(k); all[k] = mark(all[k], right, ctx.todayKey()); ctx.kvSet('spelling', state.spelling); }
    if (!right) {
      const w = r.words[k]; w.tries = [...w.tries.filter((t) => t !== s.typed.trim()), s.typed.trim()].slice(-5);
      save(); s.wrong = s.typed.trim(); s.typed = ''; s.phase = 'fix'; draw(); return sayWord();
    }
    r.test = r.test.filter((x) => x !== k); save();
    s.phase = 'right'; draw(); hush(); ctx.chime();
    const now = s;
    setTimeout(() => { if (s === now && s.phase === 'right') { s.queue.shift(); nextTest(); } }, 1100);
  }

  // ---------- screens ----------
  const btn = (a, text, main) => `<button class="btn ${main ? 'big calm-primary' : 'calm-secondary'}" data-ask="${a}">${text}</button>`;
  const row = (...b) => `<div class="pray-actions ask-row">${b.filter(Boolean).join('')}</div>`;
  const box = () => `<div class="sp-box ${s.phase}">${esc(s.typed) || '<i>spell it here</i>'}</div>`;
  const finish = () => (s.back ? '↩ Back to spelling' : '✓ Finish');
  const again = (text) => btn('again', text, true);
  function body() {
    const c = cfg(s.id), left = Math.max(0, c.every - rec(s.id).count), typing = keysHTML(esc);
    switch (s.phase) {
      case 'ask': return `<h2>Which word do you need?</h2>
        <button class="ask-mic" data-ask="listen" aria-label="Say the word">🎤</button><p>Tap 🎤 and say the word.</p>
        ${s.note ? `<p class="ask-note" role="status">${esc(s.note)}</p>` : ''}
        <form class="ask-form"><input type="text" aria-label="Or type the word" placeholder="or type your best try" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="60"><button class="btn calm-primary">Go</button></form>
        <p class="small">${left} more word${left === 1 ? '' : 's'} until a test</p>`;
      case 'listening': return `<h2>I’m listening…</h2><button class="ask-mic on" data-ask="stop" aria-label="Stop listening">👂</button><p>Say the word.</p>`;
      case 'wait': return '<h2>Just a moment…</h2>';
      case 'which': return `<h2>Which one do you mean?</h2><p>These sound the same.</p>
        <div class="ask-list">${s.group.map(([, hint], i) => `<button class="btn calm-primary" data-ask="group" data-i="${i}">${esc(hint)}</button>`).join('')}</div>${row(btn('listen', '🎤 Not these'))}`;
      case 'pick': return `<h2>Which word did you mean?</h2><p>You wrote “${esc(s.guess)}”.</p>
        <div class="ask-list">${s.others.map((w, i) => `<button class="btn calm-primary" data-ask="other" data-i="${i}">${esc(w)}</button>`).join('')}</div>${row(btn('listen', '🎤 Not these'))}`;
      case 'choose': return `<h2>Got it!</h2><p>${s.hint ? `The one that means “${esc(s.hint)}”.` : 'Is this your word?'}</p>${row(btn('say', '🔊 Hear it'), btn('not', '✗ Not my word'))}
        ${row(btn('go', '✏️ Have a go', true), btn('show', '👀 Just show me', true))}<p class="small">If your go is right, it doesn’t count towards your test.</p>`;
      case 'go': return `<p>Have a go! ${btn('say', '🔊 Hear it')} ${btn('show', '👀 Show me')}</p>${box()}${typing}`;
      case 'knew': return `<div class="sp-big">⭐</div><h2>You knew it!</h2><div class="sp-word">${esc(s.word)}</div><p>That one doesn’t count towards your test.</p>${row(again('🎤 Ask another'), btn('close', finish()))}`;
      case 'show': {
        const [a, b, d] = s.wrong ? missedPart(s.word, s.wrong) : [s.word, '', ''];
        return `${s.wrong ? `<p>Good try! You wrote “${esc(s.wrong)}”. Look at the yellow part.</p>` : '<p>Here it is:</p>'}
          <div class="sp-word ask-word">${esc(a)}${b ? `<mark>${esc(b)}</mark>` : ''}${esc(d)}</div>
          ${row(btn('spell', '🔊 Hear the letters'), locked(s.id) ? btn('test', '✏️ Start my test', true) : again('🎤 Ask another'), btn('close', finish()))}
          <p class="small">${locked(s.id) ? 'Next time you ask, it’s test time.' : `${left} more word${left === 1 ? '' : 's'} until a test`}</p>`;
      }
      case 'locked': { const n = rec(s.id).test?.length || Math.min(c.test, Object.keys(rec(s.id).since).length);
        return `<div class="sp-big">✏️</div><h2>Test time!</h2><p>Spell ${n} word${n === 1 ? '' : 's'} you asked about, and then you can ask for more.</p>${row(btn('test', 'Start my test', true), btn('close', 'Not now'))}`; }
      case 'fix': { const [a, b, d] = missedPart(s.word, s.wrong);
        return `<p>Nearly! You wrote “${esc(s.wrong)}”. Look at the yellow part, then type it once.</p><div class="sp-word">${esc(a)}<mark>${esc(b)}</mark>${esc(d)}</div>${box()}${typing}`; }
      case 'pass': return `<div class="sp-big">🎉</div><h2>You did it!</h2><p>You can ask for more words now.</p>${row(again('🎤 Ask a word'), btn('close', finish()))}`;
      default: { const g = soundAlikes(s.word)?.find(([w]) => w === keyOf(s.word));
        return `<p>${s.phase === 'right' ? '⭐ Yes!' : 'Listen, then spell it.'} ${btn('say', '🔊 Hear it again')}</p>${g ? `<p class="sp-line">${esc(g[1])}</p>` : ''}${box()}${typing}`; }
    }
  }
  function draw() {
    if (!el) return;
    const testing = ['type', 'right', 'fix'].includes(s.phase);
    el.innerHTML = `<div class="prayer-screen sp-screen ask-screen"><header><b>${testing ? '✏️ Spelling test' : '🎤 How do you spell…?'}</b>
      ${testing ? `<span>${rec(s.id).test.length} to go</span>` : ''}<button class="btn calm-secondary" data-ask="close">✕ Close</button></header>${body()}</div>`;
  }

  function press(c) {
    if (!s || !['go', 'type', 'fix'].includes(s.phase)) return;
    ctx.touch();
    if (c === 'enter') return check();
    if (c === 'back') s.typed = s.typed.slice(0, -1);
    else if (s.typed.length < 26) s.typed += c;
    const b = el.querySelector('.sp-box');
    if (b) b.innerHTML = esc(s.typed) || '<i>spell it here</i>';
  }
  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !['go', 'type', 'fix'].includes(s?.phase)) return;
    if (e.key === 'Enter') { e.preventDefault(); press('enter'); }
    else if (e.key === 'Backspace') press('back');
    else if (/^[a-z' ]$/i.test(e.key)) { e.preventDefault(); press(e.key.toLowerCase()); }
  }
  function onInput(e) {
    ctx.touch();
    const n = e.target.value.length;
    if (n - s.len > 1) s.spoken = true;
    if (!n) s.spoken = false;
    s.len = n;
  }
  function onSubmit(e) {
    e.preventDefault();
    ctx.touch();
    const v = e.target.querySelector('input').value, spoken = s.spoken;
    s.len = 0; s.spoken = false; s.note = '';
    if (v.trim()) gotTyped(v, spoken);
  }
  function askAgain() {
    hush(); stopListening();
    Object.assign(s, { word: '', hint: '', typed: '', wrong: '', guess: '', others: [], group: null, note: '', len: 0, spoken: false });
    s.phase = locked(s.id) ? 'locked' : 'ask';
    draw();
    if (s.phase === 'locked') sayAloud([lineClip('test')]);
  }
  function onClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    ctx.touch();
    if (b.dataset.key) return press(b.dataset.key);
    const i = +b.dataset.i;
    switch (b.dataset.ask) {
      case 'close': { const back = s.back; close(); return back ? back() : ctx.done(); }
      case 'listen': s.guess = ''; return listen();
      case 'stop': stopListening(); return askAgain();
      case 'again': return askAgain();
      case 'say': return sayWord();
      case 'spell': return spellOut();
      case 'go': s.typed = ''; s.phase = 'go'; return draw();
      case 'show': return show();
      case 'test': return startTest();
      case 'not': hush(); s.guess = ''; if (!s.others.length) return askAgain(); s.phase = 'ask'; s.note = 'Sorry! Say it again, nice and clear.'; return draw();
      case 'other': s.word = s.others[i]; return show(s.guess);   // she had already had a go by typing it
      case 'group': {
        const [w, hint] = s.group[i];
        s.word = w; s.hint = hint;
        if (s.guess) return keyOf(s.guess) === w ? knewIt() : show(s.guess);
        s.phase = 'choose'; draw(); return sayWord();
      }
    }
  }

  /** back: where to go when she closes it (the spelling practice), instead of the board. */
  function open(id, back = null) {
    close();
    s = { id, back, tried: new Set() };
    el = document.createElement('div');
    el.className = 'sp-ov ask-ov';
    el.addEventListener('click', onClick);
    el.addEventListener('input', onInput);
    el.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(el);
    dictionary();   // ready by the time she needs it
    askAgain();
  }
  function close() {
    if (!el) return;
    stopListening(); hush();
    document.removeEventListener('keydown', onKey);
    el.remove(); el = null; s = null;
  }

  const btnHTML = (k) => (cfg(k.id).on ? `<button class="farm-open more-btn ask-btn" data-action="ask-spell"><span>🎤 How do you spell…?</span>${locked(k.id) ? '<small>✏️ test time</small>' : ''}</button>` : '');

  // ---------- Grown-ups → Settings → Morning jobs ----------
  function settingsHTML(k) {
    const c = cfg(k.id), list = words(k.id), sp = state.spelling?.[k.id] || {};
    const step = (what, label) => `<div class="job-row-edit"><b>${label}</b><span class="stepper"><button data-ask-step="${k.id}:${what}:-1" aria-label="Fewer">−</button><b>${c[what]}</b><button data-ask-step="${k.id}:${what}:1" aria-label="More">+</button></span></div>`;
    return `<h3>🎤 ${esc(k.name)}: “How do you spell…?”</h3>
      <div class="job-row-edit"><b>Ask button<small> A word counts when ${esc(k.name)} is shown it or gets it wrong</small></b><button class="farm-btn small" data-ask-on="${k.id}">${c.on ? 'On ✓' : 'Off'}</button></div>
      ${c.on ? `${step('every', 'Words before a test')}${step('test', 'Words in the test')}
      <p>${list.length ? 'Words asked about. They are practised in the 5 minutes of spelling too. ✅ = right on 3 different days. Tap 🗑 to remove one the iPad misheard.' : 'No words asked yet.'}</p>
      ${list.map((x) => { const n = Math.min(3, sp[keyOf(x.w)]?.days?.length || 0);
        return `<div class="job-row-edit"><b>${esc(x.w)} ${n >= 3 ? '✅' : '●'.repeat(n) + '○'.repeat(3 - n)}<small> asked ${x.n} time${x.n === 1 ? '' : 's'}${x.tries.length ? ` · wrote: ${x.tries.map(esc).join(', ')}` : ''}</small></b><button class="del" data-ask-del="${k.id}:${esc(keyOf(x.w))}" aria-label="Remove ${esc(x.w)}">🗑</button></div>`; }).join('')}` : ''}`;
  }
  /** Handles the buttons above. Returns what to tell the grown-up, or ''. The caller saves the settings. */
  function settingsClick(ds) {
    if (ds.askDel) {
      const at = ds.askDel.indexOf(':'), id = ds.askDel.slice(0, at), k = ds.askDel.slice(at + 1), r = rec(id), gone = r.words[k]?.w || k;
      r.count = Math.max(0, r.count - (r.since[k]?.n || 0));   // a misheard word doesn't bring the test closer
      delete r.words[k]; delete r.since[k];
      if (r.test) { r.test = r.test.filter((x) => x !== k); if (!r.test.length) Object.assign(r, { count: 0, since: {}, test: null }); }
      if (state.spelling?.[id]) { delete state.spelling[id][k]; ctx.kvSet('spelling', state.spelling); }
      save();
      return `Removed “${esc(gone)}”`;
    }
    const all = (state.settings.askSpell ||= {});
    if (ds.askOn) { const id = ds.askOn; all[id] = { ...cfg(id), on: !cfg(id).on }; return ''; }
    const [id, what, by] = ds.askStep.split(':'), c = cfg(id);
    c[what] = Math.max(what === 'every' ? 3 : 1, Math.min(what === 'every' ? 30 : 15, c[what] + Number(by)));
    c.test = Math.min(c.test, c.every);
    all[id] = c;
    return '';
  }

  return { open, close, isOpen: () => !!el, isOn: (id) => cfg(id).on, btnHTML, settingsHTML, settingsClick, words: (id) => words(id).map((x) => x.w) };
}
