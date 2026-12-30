# Rock World: which file to open

`world.html` is the page (buttons and boxes). It loads these in order. They are plain scripts that share their names, so order matters. After a change, raise every `?v=` in world.html and `VERSION` in sw.js.

| File | What is in it |
|---|---|
| `world.css` | all the looks of buttons, sheets and boxes |
| `bible.js` | every Bible verse (NKJV) and the publisher's credit line |
| `world-rules.js` | the rules, no pictures: placing, rooms, fire, wind, land, bridge, plans. `CONFIG` at the top has the numbers |
| `world-content.js` | every word the game says, by age (`T`) |
| `world-save.js` | who is building, saves, days, pieces from the app, reading aloud |
| `world-draw.js` | the 3-D scene, the builder, the sheep |
| `world-blocks.js` | hearts, acting out, how each block is drawn, walking |
| `world-play.js` | the goal, tray, building, heart list, plans, nights |
| `world-touch.js` | camera, taps, walk stick, drawing each frame, the building clock |
| `world-tests.js` | test tools, self-check, Show me |
| `world-screen.js` | full screen and "My screen" |
| `world-focus.js` | the focus habit, start-up |
| `world-lands.js` | sky or sea, islands, the long bridge, the new world, Heaven, `window.__rw` for tests |

Check: `node docs/rock-world/world-rules.test.js`, `node docs/rock-world/bible.test.js`, and `__rw.selfCheck()` in the test copy (`world.html?age=8`).
Saves: children `rock-world.<kid>`, test copy `rock-world-test.<age>`. New spoken words: `tools/voice/lines.mjs`, then `tools/voice/record.py`.
