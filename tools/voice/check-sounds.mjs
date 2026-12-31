// Checks every word of every book has one sound for each of its parts (books/sound-says.js). Run from the Family folder.
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { sounds } from '../../books/sounds.js';
import { SAY_PARTS } from '../../books/sound-says.js';
import { pageText, key } from '../../books/listen.js';
const have = existsSync('books/sounds.json') ? JSON.parse(readFileSync('books/sounds.json')) : null;
let bad = 0;
for (const dir of readdirSync('books', { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const S = await import(`../../books/${dir.name}/story.js`), done = new Set();
  for (const p of S.STORY || S.default.STORY) for (const w of pageText(p).split(/\s+/)) {
    const k = key(w); if (!k || done.has(k)) continue; done.add(k);
    const parts = sounds(w), says = SAY_PARTS.get(k);
    if (!says) { console.log('no sounds:', k); bad++; continue; }
    if (says.length !== parts.length) { console.log('wrong number:', k, parts.map((x) => x.t).join('·'), says.join(' ')); bad++; }
    for (const s of says.flatMap((x) => x.split('+'))) if (have && s !== '-' && !have[s]) { console.log('no recording:', s, k); bad++; }
  }
  console.log(dir.name, done.size, 'words checked');
}
process.exit(bad ? 1 : 0);
