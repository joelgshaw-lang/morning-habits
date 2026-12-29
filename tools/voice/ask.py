"""Records the Heart voice for "How do you spell…?" (js/ask-words.js) into audio/ask/. Only makes what is missing.
    python3 tools/voice/ask.py     (run from the Family folder; needs the Voicebox app and node)"""
import json, subprocess, sys
from pathlib import Path
sys.path.insert(0, "/Users/joelshawgmail.com/Documents/Claude Code/Business/Channel Launch/tutor")
from voice import say

js = """import('%s').then((m) => console.log(JSON.stringify({ words: [...m.RECORDED.values()], lines: m.LINES })))""" % (Path.cwd() / "js/ask-words.js").as_uri()
data = json.loads(subprocess.run(["node", "-e", js], check=True, capture_output=True, text=True).stdout)
# Letter names spelled so the voice says them the Australian way.
letters = {c: c.upper() + "." for c in "abcdefghijklmnopqrstuvwxyz"} | {"a": "Eh.", "e": "Ee.", "h": "Aitch.", "z": "Zed.", "apostrophe": "Apostrophe.", "space": "Space."}
jobs = {f"s-{k}": v for k, v in data["lines"].items()} | {f"l-{k}": v for k, v in letters.items()}
jobs |= {"w-" + w.lower().replace("'", "_").replace(" ", "-"): w[0].upper() + w[1:] + "." for w in data["words"]}
out, made = Path("audio/ask"), 0
for name, text in jobs.items():
    f = out / f"{name}.mp3"
    if not f.exists():
        say(text, "af_heart", f); made += 1
        if made % 50 == 0: print(made, flush=True)
print(f"{made} recorded, {len(jobs)} in all")
