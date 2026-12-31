"""Records each single sound for sounding words out (books/listen.js), in the Heart voice, into books/sounds.json. Shared by every book.
    python3 tools/voice/book-sounds.py [sound to record again ...]     (run from the Family folder; needs the Voicebox app)"""
import base64, json, subprocess, sys, tempfile
from array import array
from pathlib import Path
sys.path.insert(0, str(Path.cwd().parent / "Business/Channel Launch/tutor"))
import voice

# name in books/sound-says.js -> what the voice is told to say (its phoneme spelling). A stop needs a very short "uh" after it.
SOUNDS = {
    "b": "bə", "d": "də", "g": "ɡə", "p": "pə", "t": "tə", "k": "kə", "j": "ʤə", "ch": "ʧə", "w": "wə", "y": "jə", "h": "hə",
    "f": "fː", "s": "sː", "sh": "ʃː", "th": "θː", "dh": "ðː", "v": "vː", "z": "zː", "m": "mː", "n": "nː", "ng": "ŋː", "l": "əl", "r": "ɹː",
    "a": "ˈæː", "e": "ˈɛː", "i": "ˈɪː", "o": "ˈɑː", "u": "ˈʌː", "uh": "ə", "ee": "ˈiː", "oo": "ˈuː", "uu": "ˈʊː",
    "ay": "ˈA", "eye": "ˈI", "oh": "ˈO", "ow": "ˈW", "ar": "ˈɑɹ", "or": "ˈɔɹ", "er": "ˈɜɹ", "air": "ˈɛɹ", "ear": "ˈɪɹ", "aw": "ˈɔː",
}
out = Path("books/sounds.json")
have = json.loads(out.read_text()) if out.exists() else {}
for s in sys.argv[1:]: have.pop(s, None)
voice.ensure_up()
for name, ph in SOUNDS.items():
    if name in have: continue
    with tempfile.TemporaryDirectory() as d:
        a = Path(d) / "a.mp3"
        voice.say(f"[x](/{ph}/)", "af_heart", a)
        x = array("h", subprocess.run([voice.FFMPEG, "-v", "error", "-i", str(a), "-ac", "1", "-ar", "24000", "-f", "s16le", "-"], check=True, capture_output=True).stdout)
    loud = [(sum(v * v for v in x[i:i + 240]) / 240) ** 0.5 for i in range(0, len(x) - 239, 240)]   # every 10 ms
    top = max(loud, default=0)
    on = [i for i, v in enumerate(loud) if v > top * 0.04]
    part = x[max(0, on[0] - 1) * 240:(on[-1] + 3) * 240] if on else x
    mp3 = subprocess.run([voice.FFMPEG, "-v", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-", "-af", "afade=t=in:d=0.008,areverse,afade=t=in:d=0.03,areverse", "-c:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", "-f", "mp3", "-"], input=part.tobytes(), check=True, capture_output=True).stdout
    have[name] = base64.b64encode(mp3).decode()
    print(f"{name:4} {len(part) / 24000:.2f}s loud {top:.0f}", flush=True)
out.write_text(json.dumps({k: have[k] for k in SOUNDS}, separators=(",", ":")))
print(f"{len(have)} sounds, {out.stat().st_size // 1024} KB")
