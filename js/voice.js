// The read-aloud voice. A grown-up picks it in Grown-ups → 🔊 Voice.
// Saved in localStorage as { uri, rate, heart } under 'app.voice'.
// 30 Dec 2026 (Joel): the app speaks in the recorded Heart voice (audio/voice/, made by tools/voice/). Each line is cut into
// sentences and every sentence has its own recording. Words nobody could record ahead (a job a grown-up typed in) use the
// iPad's voice. New or changed words in the app: run tools/voice/README.md's steps, or that line falls back to the iPad's voice.

const KEY = 'app.voice';
// Apple's joke voices (singing, robots, whispers) are left out of the list.
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Kathy|Fred|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;

export function voiceSettings() {
  try { return Object.assign({ uri: '', rate: 0.95, heart: true }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { uri: '', rate: 0.95, heart: true }; }
}

export function saveVoiceSettings(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

// English voices on this device, Australian first, then the more natural "Enhanced"/"Premium" ones.
export function englishVoices() {
  let list = [];
  try { list = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang) && !NOVELTY.test(v.name)); } catch {}
  const score = (v) => (/AU/i.test(v.lang) ? 0 : 2) + (/premium|enhanced/i.test(v.name) ? 0 : 1);
  return list.sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
}

// Make an utterance with the chosen voice and speed. rateScale lets calm moments go a little slower.
export function utterance(text, rateScale = 1) {
  const s = voiceSettings();
  const u = new SpeechSynthesisUtterance(text);
  const v = s.uri && englishVoices().find((x) => x.voiceURI === s.uri);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-AU';
  u.rate = (s.rate || 0.95) * rateScale;
  return u;
}

// iOS loads its voice list a moment after the page opens.
export function onVoicesReady(fn) {
  try { speechSynthesis.addEventListener('voiceschanged', fn); } catch {}
}

// ---------- the recorded Heart voice ----------

/** Cuts a line into sentences, the same way for recording and for playing. */
export function sentences(text) {
  const clean = String(text).replace(/[\u{1F000}-\u{1FFFF}\u{2190}-\u{21FF}\u{2300}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, ' ').replace(/\s+/g, ' ').trim();
  return (clean.match(/[^.!?]+(?:[.!?]+[”"’')]*(?=\s|$)|[.!?]+|$)/g) || []).map((x) => x.trim()).filter((x) => /[a-z0-9]/i.test(x));
}
/** The name a recording is filed under: plain words only. */
export function voiceKey(s) {
  return String(s).toLowerCase().replace(/[’‘'`]/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/(\d)([a-z])/g, '$1 $2').replace(/[^a-z0-9]+/g, ' ').trim();
}
/** The recordings that make up one sentence, or null. Whole sentence first; otherwise joined from recorded pieces ("You need" + "37 more coins"). */
export function clipsFor(sentence, index) {
  const key = voiceKey(sentence);
  if (index[key]) return [index[key]];
  const words = key.split(' ').flatMap((w) => (/^\d{3}$/.test(w) && +w > 100 && +w % 100 ? [`${w[0]}00`, 'and', String(+w % 100)] : [w]));
  // best[i]: the fewest recordings that say words i to the end
  const best = Array(words.length + 1).fill(null);
  best[words.length] = [];
  for (let i = words.length - 1; i >= 0; i--) {
    for (let j = i + 1; j <= words.length; j++) {
      const name = best[j] && index[words.slice(i, j).join(' ')];
      if (name && (!best[i] || best[j].length + 1 < best[i].length)) best[i] = [name, ...best[j]];
    }
  }
  return best[0];
}

const BASE = new URL('../audio/voice/', import.meta.url).href;
let indexP = null, ac = null, turn = 0, sources = [], listening = false;
const loadIndex = () => (indexP ||= fetch(`${BASE}index.json`).then((r) => { if (!r.ok) throw new Error('no index'); return r.json(); }).catch(() => { indexP = null; return {}; }));
const kept = new Map();   // the last few recordings, ready to play again

function wake() {
  try {
    if (navigator.audioSession && !listening) navigator.audioSession.type = 'playback';   // play even with the silent switch on
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {}
}
if (typeof document !== 'undefined') {   // an iPad only lets a page make sound after a touch
  for (const ev of ['pointerdown', 'touchend', 'click']) document.addEventListener(ev, wake, { capture: true, passive: true });
  loadIndex();
  // Ask for all the recordings to be kept on this device, a while after opening so the app itself comes first.
  if (window === window.top) setTimeout(() => navigator.serviceWorker?.ready.then((r) => r.active?.postMessage('warm-voice')).catch(() => {}), 15000);
}

async function clip(name) {
  if (kept.has(name)) return kept.get(name);
  const res = await fetch(`${BASE}${name}.mp3`);
  if (!res.ok) throw new Error('no clip');
  const buf = await ac.decodeAudioData(await res.arrayBuffer());
  kept.set(name, buf);
  if (kept.size > 60) kept.delete(kept.keys().next().value);
  return buf;
}
// Lines with no recording, kept on this device so Claude can record them later.
function noteMissing(s) {
  try {
    const list = JSON.parse(localStorage.getItem('app.voiceMissing') || '[]');
    if (!list.includes(s)) localStorage.setItem('app.voiceMissing', JSON.stringify([...list, s].slice(-60)));
  } catch {}
}
const deviceSay = (text, rate) => new Promise((done) => {
  if (!('speechSynthesis' in window)) return done();
  const u = utterance(text, rate);
  u.onend = u.onerror = done;
  setTimeout(done, 3000 + text.length * 150);   // some iPads forget to say they have finished
  speechSynthesis.speak(u);
});

/** While a child is talking to the app (js/ask-spell.js): 'playback' keeps the iPad's microphone shut. */
export function setListening(on) {
  listening = on;
  try { if (navigator.audioSession) navigator.audioSession.type = on ? 'play-and-record' : 'playback'; } catch {}
}

/** Stops whatever is being said. */
export function hush() {
  turn++;
  for (const s of sources) try { s.stop(); } catch {}
  sources = [];
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

/** Says a line, or several. A line can also be { text, clip }: a recording of its own ('' = none). slow: the calm breath prayer. device: use the iPad's voice whatever is chosen. */
export async function sayAloud(lines, { slow = false, device = false } = {}) {
  hush();
  const mine = turn, rate = slow ? 0.7 : 1;
  const all = [lines].flat(3).filter(Boolean).flatMap((x) => (x.text ? [x] : sentences(x).map((text) => ({ text }))));
  if (!all.length) return;
  if (device || !voiceSettings().heart) { if ('speechSynthesis' in window) all.forEach((t) => speechSynthesis.speak(utterance(t.text, rate))); return; }
  wake();
  const index = await loadIndex();
  if (mine !== turn) return;
  if (ac && ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  if (mine !== turn) return;
  const ready = ac && ac.state === 'running';
  const parts = all.map(({ text, clip: own }) => {
    if (own !== undefined) return { text, bufs: ready && own ? clip(own).then((b) => [b]).catch(() => null) : null };
    const slowClip = slow && index[`slow ${voiceKey(text)}`], names = slowClip ? [slowClip] : clipsFor(text, index);
    if (!names) noteMissing(text);
    return { text, bufs: ready && names ? Promise.all(names.map(clip)).catch(() => null) : null };
  });
  for (const p of parts) {
    const bufs = await p.bufs;
    if (mine !== turn) return;
    if (!bufs) { await deviceSay(p.text, rate); if (mine !== turn) return; continue; }
    await new Promise((done) => {
      let at = ac.currentTime + 0.02;
      sources = bufs.map((b) => { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(at); at += b.duration + 0.02; return s; });
      sources[sources.length - 1].onended = done;
    });
    if (mine !== turn) return;
    await new Promise((r) => setTimeout(r, 180));
    if (mine !== turn) return;
  }
}
