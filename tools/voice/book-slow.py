"""The slow, stretched-out words for sounding out (books/listen.js), made from the Heart recordings book-words.py already made: books/<dir>/audio/words-slow.json.
    python3 tools/voice/book-slow.py <book dir>     (run from the Family folder after book-words.py; needs only ffmpeg)"""
import base64, json, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path.cwd().parent / "Business/Channel Launch/tutor"))
import voice

audio = Path("books") / sys.argv[1] / "audio"
words = json.loads((audio / "words.json").read_text())


def slow(b64):   # half speed, same pitch
    return base64.b64encode(subprocess.run([voice.FFMPEG, "-v", "error", "-f", "mp3", "-i", "-", "-af", "atempo=0.71,atempo=0.71", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "24k", "-map_metadata", "-1", "-f", "mp3", "-"],
        input=base64.b64decode(b64), check=True, capture_output=True).stdout).decode()


out = audio / "words-slow.json"
out.write_text(json.dumps({k: slow(v) for k, v in words.items()}, separators=(",", ":")))
print(f"{len(words)} slow words, {out.stat().st_size // 1024} KB")
