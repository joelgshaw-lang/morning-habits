// The read-aloud voice. A grown-up picks it in Grown-ups → 🔊 Voice.
// Saved in localStorage as { uri, rate } under 'app.voice'.

const KEY = 'app.voice';
// Apple's joke voices (singing, robots, whispers) are left out of the list.
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Kathy|Fred|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;

export function voiceSettings() {
  try { return Object.assign({ uri: '', rate: 0.95 }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { uri: '', rate: 0.95 }; }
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

// ---------- recorded words for "How do you spell…?" (js/ask-spell.js) ----------
const CLIPS = new URL('../audio/voice/', import.meta.url).href;   // clip names are relative to this folder ('../ask/w-because')
let ac = null, turn = 0, playing = null, listening = false;
function wake() {
  try {
    if (navigator.audioSession && !listening) navigator.audioSession.type = 'playback';   // play even with the silent switch on
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {}
}
/** While a child is talking to the app: 'playback' keeps the iPad's microphone shut. */
export function setListening(on) {
  wake();
  listening = on;
  try { if (navigator.audioSession) navigator.audioSession.type = on ? 'play-and-record' : 'playback'; } catch {}
}
/** Stops whatever is being said. */
export function hush() {
  turn++;
  try { playing?.stop(); } catch {}
  playing = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
/** Says a list of { text, clip }: the recording if there is one ('' = none), otherwise the iPad's voice. */
export async function sayAloud(items) {
  hush(); wake();
  const mine = turn;
  if (ac && ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
  if (mine !== turn) return;
  const load = (name) => fetch(`${CLIPS}${name}.mp3`).then((r) => { if (!r.ok) throw new Error('no clip'); return r.arrayBuffer(); }).then((b) => ac.decodeAudioData(b)).catch(() => null);
  const parts = items.map(({ text, clip }) => ({ text, buf: clip && ac?.state === 'running' ? load(clip) : null }));
  for (const p of parts) {
    const buf = await p.buf;
    if (mine !== turn) return;
    await new Promise((done) => {
      if (buf) {
        playing = ac.createBufferSource();
        playing.buffer = buf; playing.connect(ac.destination); playing.onended = done; playing.start();
      } else if ('speechSynthesis' in window) {
        const u = utterance(p.text, 0.85);
        u.onend = u.onerror = done;
        setTimeout(done, 3000 + p.text.length * 150);   // some iPads forget to say they have finished
        speechSynthesis.speak(u);
      } else done();
    });
    if (mine !== turn) return;
    await new Promise((r) => setTimeout(r, 180));
    if (mine !== turn) return;
  }
}
