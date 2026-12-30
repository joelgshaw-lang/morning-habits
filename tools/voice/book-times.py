"""Finds when each word is spoken in a book's page recordings, for "Take turns" (books/listen.js): books/<dir>/audio/times.json, { page: [start of each word..., end] } in seconds.
Uses the Whisper already on this Mac. Run from the Family folder:
    T="/Users/joelshawgmail.com/Documents/Claude Code/Video/DMI/DMI Testimonies 2026/tools"; PATH="$T:$PATH" HF_HUB_OFFLINE=1 "$T/venv/bin/python" tools/voice/book-times.py <book dir>"""
import json, subprocess, sys
from difflib import SequenceMatcher
from pathlib import Path
import mlx_whisper, numpy as np

book = Path("books") / sys.argv[1]
js = """Promise.all([import(process.argv[1]), import(process.argv[2])]).then(([l, s]) => console.log(JSON.stringify((s.STORY || s.default.STORY).map((p) => l.pageText(p).split(/\\s+/).filter((w) => l.key(w)).map((w) => [w, l.key(w)])))))"""
pages = json.loads(subprocess.run(["node", "-e", js, (Path.cwd() / "books/listen.js").as_uri(), (Path.cwd() / book / "story.js").as_uri()], check=True, capture_output=True, text=True).stdout)
key = lambda w: "".join(c for c in w.lower() if c.isalnum())
times, heard = {}, {}
for n, page in enumerate(pages, 1):
    f = str(book / f"audio/p{n}.mp3")
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], check=True, capture_output=True).stdout, np.int16).astype(float)
    want, best = [k for _, k in page], None
    for hint in (" ".join(w for w, _ in page)[:400], None):   # the hint helps with names, but now and then makes it lose its place
        r = mlx_whisper.transcribe(f, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language="en", word_timestamps=True, initial_prompt=hint, condition_on_previous_text=False)
        got = [(key(w["word"]), w["start"], w["end"]) for s in r["segments"] for w in s["words"] if key(w["word"])]
        at = [None] * len(want)
        for a, b, size in SequenceMatcher(None, want, [g[0] for g in got], autojunk=False).get_matching_blocks():
            for i in range(size): at[a + i] = got[b + i][1]
        if best is None or at.count(None) < best[0].count(None): best = at, " ".join(s["text"].strip() for s in r["segments"])
        if at.count(None) <= 2: break
    at, heard[n] = best
    lost = [page[i][0] for i, t in enumerate(at) if t is None]
    total = len(pcm) / 16000
    known = [(i, t) for i, t in enumerate(at) if t is not None] + [(len(at), total)]
    if known[0][0]: known.insert(0, (0, 0.0))
    at = list(np.interp(range(len(at)), [k for k, _ in known], [t for _, t in known]))
    # Cut in the quietest spot near each word's start, so no word is clipped.
    hop = 80; loud = np.array([np.sqrt(np.mean(pcm[i:i + 320] ** 2)) for i in range(0, max(1, len(pcm) - 320), hop)])
    out = [0.0]
    for t in at[1:]:
        lo = max(int((max(out[-1] + 0.05, t - 0.14)) * 16000 / hop), 0); hi = max(lo + 1, min(len(loud), int((t + 0.07) * 16000 / hop)))
        out.append(round((lo + int(np.argmin(loud[lo:hi]))) * hop / 16000 + 0.01, 3) if lo < len(loud) else round(t, 3))
    times[n] = out + [round(total, 3)]
    print(n, len(page), "words; not heard:", lost, flush=True)
(book / "audio/times.json").write_text(json.dumps(times, separators=(",", ":")))
if len(sys.argv) > 2: Path(sys.argv[2]).write_text(json.dumps(heard))
