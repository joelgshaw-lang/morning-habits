# The Heart voice recordings

The app speaks with recordings made on Joel's Mac (Voicebox app, Kokoro voice `af_heart`, free). `js/voice.js` cuts each line into
sentences and plays `audio/voice/<name>.mp3`; `audio/voice/index.json` says which file holds which words.

When any spoken words in the app change:

1. `node tools/voice/lines.mjs /tmp/lines.json` lists every line and prints wording that isn't covered. Lines written inside the code
   (not in a list) are repeated in `lines.mjs`: add the new ones there.
2. `python3 tools/voice/record.py /tmp/lines.json` records only what is new.
3. Raise the version in `sw.js`.

A line with no recording is still said, in the iPad's own voice, and is written down in that device's `localStorage['app.voiceMissing']`.
