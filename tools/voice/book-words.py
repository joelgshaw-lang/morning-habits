"""Records every different word in a book in the Heart voice, for "I'll read" (books/listen.js), into one file: books/<dir>/audio/words.json.
    python3 tools/voice/book-words.py <book dir> [word to record again ...]     (run from the Family folder; needs the Voicebox app and node)"""
import base64, json, subprocess, sys, tempfile
from array import array
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
sys.path.insert(0, str(Path.cwd().parent / "Business/Channel Launch/tutor"))
import voice

book = Path("books") / sys.argv[1]
js = """Promise.all([import(process.argv[1]), import(process.argv[2])]).then(([l, s]) => { const o = {};
  for (const p of (s.STORY || s.default.STORY)) for (const w of l.pageText(p).split(/\\s+/)) { const k = l.key(w); if (k) o[k] ||= w; } console.log(JSON.stringify(o)); })"""
words = json.loads(subprocess.run(["node", "-e", js, (Path.cwd() / "books/listen.js").as_uri(), (Path.cwd() / book / "story.js").as_uri()], check=True, capture_output=True, text=True).stdout)
# Words the voice says wrongly on their own.
SAY = {"a": "Uh.", "mr": "Mister.", "meow": "Meow.", "uhoh": "Uh oh.", "1": "One.", "2": "Two.", "3": "Three.", "4": "Four."}
out = book / "audio/words.json"
have = json.loads(out.read_text()) if out.exists() else {}
for w in sys.argv[2:]: have.pop(w, None)


def make(item):
    """On its own a short word comes out slurred ("sick" like "zeke"), so it is said at the end of a sentence and cut out at the pause before it."""
    k, w = item
    clean = w.strip("“”\"‘,.!?:;—").replace("’", "'")
    with tempfile.TemporaryDirectory() as d:
        a = Path(d) / "a.mp3"
        voice.say("Here is the next word. " + SAY.get(k, clean[0].upper() + clean[1:].lower() + "."), "af_heart", a)
        x = array("h", subprocess.run([voice.FFMPEG, "-v", "error", "-i", str(a), "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], check=True, capture_output=True).stdout)
        loud = [(sum(v * v for v in x[i:i + 240]) / 240) ** 0.5 for i in range(0, len(x) - 240, 240)]   # every 10 ms
        end = len(loud)
        while end and loud[end - 1] < 60: end -= 1
        best = run = cut = 0
        for j in range(int(end * 0.5), end):
            run = run + 1 if loud[j] < 130 else 0
            if run > best: best, cut = run, j + 1
        if best < 6: print("no clear pause, listen to this one:", k, flush=True)
        part = x[max(0, cut - 5) * 240:(end + 8) * 240]
        mp3 = subprocess.run([voice.FFMPEG, "-v", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-af", "afade=t=in:d=0.01", "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", "-f", "mp3", "-"], input=part.tobytes(), check=True, capture_output=True).stdout
        return k, base64.b64encode(mp3).decode()


voice.ensure_up(); voice.profile("af_heart")
with ThreadPoolExecutor(3) as pool: have |= dict(pool.map(make, [x for x in words.items() if x[0] not in have]))
out.write_text(json.dumps({k: have[k] for k in sorted(words)}, separators=(",", ":")))
print(f"{len(words)} words, {out.stat().st_size // 1024} KB")
