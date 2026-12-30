"""Records every line in lines.json in the Heart voice (Kokoro af_heart, free, on this Mac through the Voicebox app).
    python3 tools/voice/record.py <lines.json> [how many]
Only records what is missing, so it can be stopped and started. Writes audio/voice/<name>.mp3 and audio/voice/index.json."""
import hashlib, json, os, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

FAMILY = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(FAMILY.parent / "Business/Channel Launch/tutor"))
import voice  # noqa: E402

OUT = FAMILY / "audio/voice"; OUT.mkdir(parents=True, exist_ok=True)
lines = json.load(open(sys.argv[1]))
# The name comes from the words and how they are said, so changed words get a new file and old copies never play by mistake.
name = lambda o: hashlib.sha1(f"heart1|{o['say']}|{o['slow']}".encode()).hexdigest()[:12]


def record(o):
    out = OUT / f"{name(o)}.mp3"
    if out.exists(): return
    for attempt in range(3):
        try:
            g = voice.call("/generate", {"profile_id": voice.profile("af_heart"), "text": o["say"], "language": "en", "engine": "kokoro"}, timeout=600)
            for _ in range(1500):   # it may be busy with another chat’s recordings. Ask gently (every 2 s): asking faster froze Voicebox on 30 Dec 2026
                if g.get("status") in ("completed", "failed"): break
                time.sleep(2); g = voice.call(f"/history/{g['id']}")
            if g.get("status") != "completed": raise RuntimeError(g.get("error") or g.get("status"))
            wav = voice.call(f"/history/{g['id']}/export-audio", timeout=120)
            break
        except Exception as e:
            if attempt == 2: print("FAILED", o["say"], e, flush=True); return
            time.sleep(2)
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        t.write(wav); t.flush()
        trim = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.03"
        tmp = out.with_suffix(".part")
        subprocess.run([voice.FFMPEG, "-v", "error", "-y", "-i", t.name, "-af", f"{trim},areverse,{trim.replace('0.03', '0.08')},areverse" + (",atempo=0.8" if o["slow"] else ""),
                        "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "32k", "-map_metadata", "-1", "-f", "mp3", str(tmp)], check=True)
        tmp.rename(out)
    try:  # tidy this recording (only this one) out of Voicebox's own list
        urllib.request.urlopen(urllib.request.Request(f"{voice.API}/history/{g['id']}", method="DELETE"), timeout=30)
    except Exception: pass


voice.ensure_up(); voice.profile("af_heart")
todo = [o for o in lines if not (OUT / f"{name(o)}.mp3").exists()][: int(sys.argv[2]) if len(sys.argv) > 2 else None]
start = time.time()
with ThreadPoolExecutor(int(os.environ.get("AT_ONCE", 3))) as pool:
    for i, _ in enumerate(pool.map(record, todo), 1):
        if i % 100 == 0: print(f"{i} of {len(todo)}, {time.time() - start:.0f}s", flush=True)
json.dump({o["key"]: name(o) for o in lines if (OUT / f"{name(o)}.mp3").exists()}, open(OUT / "index.json", "w"), separators=(",", ":"))
print(f"done: {len(todo)} in {time.time() - start:.0f}s, {sum(1 for o in lines if not (OUT / f'{name(o)}.mp3').exists())} still missing")
