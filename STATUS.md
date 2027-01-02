# Morning Habits app: status

Older history (before 28 Dec 2026) is in `docs/STATUS-history.md`. Working on Rock World? Read `docs/rock-world/README.md` first: it says which small file to open.

Updated 2 Jan 2027 (app v118, put live the same day: Joel's standing "just put it live").

### ✋ "Was there anything else?" before building (2 Jan 2027, v118, live)
- **Joel (30 Dec note, then "Add it, then build" on the board):** each time a child opens their own building (a visit, or the 1-minute morning pieces), the app asks "Was there anything else?" and shows what is already in for today. Yes: the Good / Hard moment sheet, then "Done, now build". No: straight to building. The visit is only used once the building opens.
- **What they add** is the same as the 🪙± button: the piece goes on the building at once, the coins wait for the grown-up's night check. Not asked when a grown-up opens the building with the PIN.
- **Left out:** the "don't lie, Jesus is watching you" words and the "for Eliana" part of his note (it cuts off): Joel to say.
- **Code:** `anythingElse` in js/quick.js, called from `rockVisit` and `rockTouch` in js/app.js.
- **Tested** on localhost with a pretend child: No, Yes with a hard moment, double taps, the code, after 3pm with the plan first, both ways up. **Not tried:** the real iPad, the new recording by ear.

Updated 2 Jan 2027 (app v117, put live the same day: both asked for by Joel).

### 🌀🚪 A rare cyclone, and an escaped animal they win back with jobs (2 Jan 2027, v117, live)
- **Cyclone (Joel: "Yes, add a rare disaster"):** about once every two months it takes every coin a child has. Animals, buildings and stars are safe. Never in the first 30 days on a farm after this update (so none before about 1 Feb 2027), never twice within 30 days, only with 100 coins or more, never while another repair is waiting. All three children get it. `rollCyclone` and the `CYCLONE_` numbers in farm.js.
- **Escape (Joel: "an animal has escaped. But they have to do some chores to get them back"):** the animal is gone from the farm until the child does 2 more extra jobs (Claude's number, `ESCAPE_JOBS`), then it is home the next time they open the farm. Replaces the old "pay 10 coins" escape, and comes up a little more often. Any healthy grown animal except the named friends and the dinosaur, and only if at least 2 animals stay behind. It is kept safe inside `f.trouble` (`away`) and keeps its place. Morning and night jobs don't count, only extra jobs (`extras` in `summarize`, family.js).
- **Tested** on localhost: thousands of pretend days for how often and how much, and both on the farm screen. **Not tried:** the real iPad, the new recordings by ear.

Updated 2 Jan 2027 (app v116, put live the same day: Joel said yes to the numbers).

### 🔥 Fires, storms and the vet cost a share of their coins (2 Jan 2027, v116, live)
- **Joel (1 Jan note, then "Yes, use those"):** a fire takes 40% of the child's coins, a storm 20%, the vet 10%, rounded to 5 and never less than the old cost. With 600 coins: 240, 120, 60.
- **How:** worked out once, when the farm is opened after it happens, so spending first doesn't make it cheaper (`TROUBLE_SHARE`, `priceTrouble` in farm.js). Troubles already waiting keep their old price.
- **Not changed:** flood 15, heatwave 10, fence repair 10.
- **Tested** on localhost: 20,000 pretend days at four coin amounts, and paying for a fire and a vet on the farm screen. **Not tried:** the real iPad.

Updated 2 Jan 2027 (app v115, put live the same day: Joel's standing "just put it live").

### 🦎 Frill-neck lizard on the farm (2 Jan 2027, v115, live)
- **Asked for by one of the kids, through Joel.** Ruffles the frill-neck lizard: tap and the big orange frill pops open for about 2.6 seconds, with a sound. Baby and grown-up pictures. The green lizard and the Komodo dragon are unchanged.
- **How they get one:** its own "Frill-neck egg" in the shop, 150 coins + 15 stars (same as a bush egg), from Barnyard (stage 2), always Ruffles, one per farm, sells for 75, eats free, makes nothing to sell. Claude's choice: Joel to say if the price is wrong. The chances in every other egg are unchanged.
- **How it is drawn:** in code (free), `docs/farm-mockup/source-art/frilly.py` (on Joel's Mac only, not online). Three pictures on top of each other (body, frill, head) so the frill can open: `paintArt` in farm-world.js, `.pa-frilly` in styles.css, `openFrill` in farm.js.
- **Also:** animals on the "hatched!" and "goodbye" cards are now in the middle (they sat to the left).
- **Tested** on localhost with pretend farms, both ways up: locked at stage 1, buying, hatching, tapping, hungry, sick, sleepy, growing up, one only, selling and bringing back, old animals kept. **Not tried:** the real iPad, the new recordings by ear.

### 📝 Joel's dictated notes, 20 Dec to 2 Jan: what is left (checked 2 Jan)
- **Farm costs (1 Jan note):** done in v116, and "sometimes down to 0" in v117.
- **Motivation and coins (24 Dec note), big:** look at why they don't do extra jobs, too many coins, longer-term goals. Only the 3 stars for an extra job (v107) has been done.
- **"Was there anything else?" (30 Dec note):** done in v118. Still unknown: the "for Eliana" part (the note cuts off).
- **To confirm:** 2 building visits a day (27 Dec note) was Claude's guess.

Updated 2 Jan 2027 (app v114, put live the same day: Joel's standing "just put it live"; Joel to check on the iPad with Annabelle).

### ✓ "I said it right", and kinder listening (2 Jan 2027, v114, live)
- **Joel:** "it gets stuck on certain words even when she is saying it correctly ... for instance THAT", and maybe the Australian accent.
- **Cause (shown by replaying it):** listening was already set to Australian English (`en-AU`, the iPad's own speech service). The fault was our matching. Tiny words (the, a, is) were forgiven and words of 5+ letters could be one letter off, but 116 of the book's short words, "that" among them, needed a perfect match. Worse: if the iPad heard "the" for "that" and "the" was just read, the app took it as going back over the line, so no go was counted and help never came. What the iPad really hears from Annabelle is not known yet: the new list will show it.
- **New button:** a green "✓ I said it right" under the word card, only while she is stuck. One tap and she carries on, even while the sounds are playing. No PIN.
- **Kinder:** "dat" or "vat" counts as "that" at once. A close mishearing ("the" for "that") counts if the next word is right, or on her second go. Australian vowels (day/die, bed/bid) count on the second go. If she keeps talking and the word hasn't moved for 10 seconds, the card and button show.
- **Trade-off:** reading "the" for "that" can now pass. Clearly wrong words don't: of about 125,000 swapped-word tries, 84 more pass than before, all close sound-alikes.
- **Stuck words list:** Grown-ups → ⚙️ Settings → Morning jobs → Annabelle → under 📚 books in the app. Most often first, with taps of the button and what the iPad heard. kv `stuckWords`, so it is in the online backup.
- **Code:** `SURE`, `NEAR`, `accent`, `near` and the `right` button in books/listen.js; `addStuck`, `stuckList` in js/reading.js.
- **Tested** on localhost with a pretend child and a pretend microphone, Chrome's and Safari's engines, both ways up, and take turns. **Not tried:** the real iPad, Annabelle's real voice, the list on the real settings screen (only its contents were checked).

Updated 1 Jan 2027 (app v113, put live the same day: Joel's standing "just put it live").

### 🥣🧺 Breakfast question and folding turns (1 Jan 2027, v113, live)
- **Breakfast (Joel):** when a child's morning jobs are all done, their column asks "Did you eat breakfast before your jobs were finished?", then "Are you being honest?". "Yes" 1 to 3 times is a warning; from the 4th on, no coins that day (stars still count). The count never resets (Claude's reading: Joel to say if it should). Farm stays shut until answered. Not asked on the night screen. Grown-ups see a yes on the portal card. `d.breakfast`, `BREAKFAST_WARNINGS`.
- **Washing and folding:** one child a day in turn (Eliana, Annabelle, Judah), a hold-to-tick morning job. `morningJobs()` in family.js, `settings.folding`. Starts on the first day nobody has begun. Not shown in the portal's job list.
- **Tested** on localhost with pretend data: the question, answering again, warning 1, the 4th time taking the day to 0 coins, the turns. Not tried: the real iPad, the new recordings by ear, the portal line.

Updated 1 Jan 2027 (app v112, built 31 Dec, pushed 1 Jan after Joel's "yes"; Joel to check on the iPad).

### ⏳🐢 Joel's voice notes of 31 Dec (v112, live)
- **Screen time holds:** a farm or building visit now starts the hour's break for BOTH games (before, closing one let a child open the other straight away). Claude's reading of "they can get straight back into it": Joel to confirm. Earned extra visits still open straight away.
- **Building:** when time is up they can walk for 1 more minute, then it closes by itself (also the morning minute and grown-up visits). `WALK_SECS` in world-touch.js.
- **Sounding out:** Heart now says each sound on its own, then the whole word. Sounds: `books/sounds.json` (`tools/voice/book-sounds.py`); which sounds each word uses: `books/sound-says.js`; check with `node tools/voice/check-sounds.mjs` (**a new book needs its words added there**). The old slow whole-word recordings are gone. **Not checked by ear:** sample in `docs/sounding-out-sample.mp3` (shed, big, plum, spaghetti, Josie, grass).
- **Speed, honestly:** the app already lit a correct word within about 2 ms of the iPad reporting it. The rest of the delay is the iPad's own listening, which the app can't speed up, so 500% was not reached. Shorter waits: help card 5 → 3.5 s (first word 8 → 6 s), sounds said 7 → 5 s, last little word 0.9 → 0.5 s, page turn 1.1 → 0.6 s, microphone restart 0.2 → 0.04 s.
- **Missed words:** fixed a bug that could throw away a word said just after listening restarted; a longer word with one letter off now counts (test: 196 of 196 such guesses accepted, was 75); the iPad's other guesses are all checked. Trade-off: a slightly wrong reading of a long word can pass.
- **Full screen note (30 Dec, cut off):** taken to be what v111 already did (⛶ Full screen, 🎛️ My screen, old game removed). Old design try-outs (docs/concept-art, docs/rock-test, try-out pages, mic-test) are still in the folder; the app never loads them.
- **Tested** on localhost with pretend children and a pretend microphone: walk-out and closing, the break across both games, all 698 book words, sounding-out order, 97 rule checks, 26 page checks. **Not tried:** the real iPad, a child's real voice.

Updated 30 Dec 2026 (app v111, pushed 30 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### ⛶ More room to build, and a clean-up (30 Dec 2026, v111, live)
- **⛶ Full screen (Joel):** one tap hides the buttons and boxes in Rock World. The pieces, walk stick, Jump and the building clock stay. "✕ Buttons" brings the rest back. Each visit starts on the usual screen.
- **🎛️ My screen (Joel: "toggle things on and off"):** each child chooses what shows, once for the usual screen and once for full screen. Kept for each child (pref `screen`). "In the sky / In the sea" moved in here. Helper words that are hidden still show for a few seconds, so no warning is missed.
- **Taken out (Joel: "previous iteration need to be taken out"):** the old Build on the Rock game (`docs/rock/`), its switch-back button, its two test pages in Settings, dead code, and recordings nothing uses. **Children's old saves are not touched** (`rock-live.<kid>`), and a child new to Rock World still gets their old blocks. Now only one game gets each piece.
- **Fewer tokens:** Rock World was one file of 295 KB. It is now a page, a style file and 9 small parts of 2 to 55 KB, so a change reads one part. This file was cut the same way.
- **Tested (30 Dec):** two pretend players (ages 6 and 9), 97 rule checks, 26 page checks, whole verses, Safari's engine, both ways up, and offline for the main app. Bugs they found are fixed (the pieces vanishing when time ran out; Home, the heart list and "Put one for me" hidden in full screen). An old save still brings its blocks across, once.
- **Not tried:** the real iPad. Rock World still needs the internet to start.
- **Only on Joel's Mac, not in the app:** about 184 MB of old farm design pictures in `docs/farm-mockup/`. Left alone; there is no other copy.
- **Joel's next idea, not built:** see "Joel's next idea" under v110 (joining brothers' and sisters' worlds).

Updated 30 Dec 2026 (app v110, pushed 30 Dec after Joel's "Once you're done, put it live"; Joel to check on the iPad).

### 🌉 Five changes from Joel's voice notes (30 Dec 2026, v110)
- **1. A long bridge to a whole new world (Rock World).** Joel: "the side island is still too small", then "it would be awesome if the whole other world opens up, but they have to build a significant bridge to it ... it's further".
  - The family middle is 4 times bigger (16 by 16). Nothing already built there moves.
  - When the home is done and has a window and 2 things inside, a bridge of 48 good blocks can start (gold, silver, gems or treasure stones; tap the blue squares). Lamps light every 12 blocks.
  - When it is finished the mist lifts: a new world of 48 by 48 with a lake, a blossom wood, giant crystals and a city on a hill (Matthew 5:14). Also a treasure chest and 3 new plans: garden house, fishing boat, tall watchtower.
  - 📐 Plans has "Go there" buttons at the top, so nobody has to walk the whole way. Fire never harms good blocks there, and hay never lands there.
- **2. No height limit.** Single stacks of 4 or more sway and say "That is wobbly!". On the next day the wind can bring down lone stacks, and thin towers. Blocks joined to a wall are safe. Fallen blocks are never lost: they wait under "Put back". (The computer's own limit is 300 blocks high.)
- **3. Whole Bible verses, New King James Version**, everywhere: memory verses, the 9 fruits, the town church, and Rock World's focus, plans and key. They are all in one file, `docs/rock-world/bible.js`. Hard old words get a short "means" line. Learned verses stay learned. The publisher allows up to 500 verses without asking, if its credit line shows: Grown-ups → Settings → 🔄 App.
- **4. Everything sells for half its price** (animals were 70%, buildings 20%). A dinosaur is always worth at least 750, however it came. Special eggs keep their bonus (Joel, 29 Nov). Not for sale: land, eggs, outfits, and the shears and milk bottles.
- **5. Sounding out in "I'll read".** After 5 quiet seconds, or one wrong go, the word pops up big, cut into its sounds (sh·e·d, spa·ghet·ti), and each part lights up. Orange letters are tricky ones to learn by heart. A second wrong go, 7 more quiet seconds, or a tap: Heart says it slowly. After 4 wrong goes Heart says it and she moves on, as before.
- **Code:** `CONFIG.isles`, `layBridge`, `wobbly`, `wind` in world-rules.js; `drawIsles` in world.html; `SELL_SHARE`, `BUILD_SHARE`, `SELL` in js/farm.js; `books/sounds.js` and the card in `books/listen.js` (`PAUSE`, `FIRST`, `SLOW`).
- **A new book also needs:** `tools/voice/book-slow.py <dir>` after book-words.py (audio/words-slow.json, also in `ART`), and a look over how `books/sounds.js` cuts its new words.
- **Tested (30 Dec):** 97 rule checks, 26 page checks, and whole-verse and word-sound checks all pass. Two pretend players (ages 6 and 8) and a code check went through it; the real bugs they found are fixed (signs too big, loose blocks on the bridge, blank screen near the mist, the wind's message getting lost, the pop-up jumping to a little word). Chrome's and Safari's engines, both ways up, sky and sea. Saved for offline: the board and the book open with no internet. Rock World still needs the internet to start, as before.
- **Not tried:** the real iPad, Annabelle's real voice, take-turns with the pop-up card, a child's real save (none was opened).
- **Joel's next idea (30 Dec), not built:** "actually get their worlds to connect ... after a longer period of time, if they build enough houses ... they can actually connect to their other siblings' worlds." All the children's worlds are saved on the same iPad, so it can work without the internet.

Updated 30 Dec 2026 (app v109, pushed 30 Dec after Joel's "Yes, go live"; Joel to check on the iPad with Annabelle).

### 🎤 She reads to the iPad (30 Dec 2026, v109)
- **What (Joel):** in our own books, "🎤 I'll read": the iPad listens and lights up the word she is up to. A wrong word goes orange. After 4 wrong goes (`TRIES`; Joel said 4 or 5) Heart reads that word and she carries on. Pages turn by themselves. Tapping a word while she reads says it, with no limit.
- **👥 Take turns (Joel):** the iPad reads some words, then she reads the next ones. Off to start with; 5 and 5 when switched on.
- **Limit on "Read to me" (Joel):** 3 different pages a day (Claude's pick); hearing the same page again is free. Taking turns doesn't use it up.
- **Grown-ups:** ⚙️ Settings → Morning jobs → Annabelle → 📚 books in the app (`settings.readAloud[kid]` = { pages, turns, ipad, hers }). Pages heard today: `d.readTo` on the day.
- **Forgiving on purpose:** sound-alikes, names, a missing "the", stutters and going back all count as fine. The microphone is off whenever the iPad talks, when the book closes, and after 90 seconds of quiet. Listening uses the iPad's own speech service, which may need the internet.
- **Code:** books/listen.js (all books; `follow()` works out what was read), the host part of js/reading.js. "The iPad" is a new choice under "Who are you reading to?".
- **A new book also needs:** `tools/voice/book-words.py <dir>` (each word in Heart, audio/words.json) and `tools/voice/book-times.py <dir>` (when each word is said, audio/times.json), both files in `ART` in sw.js, and an index.html copied from Josie Plum's.
- **Tested** on localhost with a pretend voice in Chrome's and Safari's engines, both ways up; saved for offline. **Not tried:** the real iPad with Annabelle's voice. Watch for: right words marked wrong, and a slow start to listening at each of her turns.

Updated 30 Dec 2026 (app v108, pushed 30 Dec after Joel's "Yes, go live"; Joel checked it on the iPad: works).

### 📖 Our own books, right in the app (30 Dec 2026, v108)
- **What (Joel):** books must open in the app, not in Libby. My reading now has a shelf: tap a cover and the book opens full screen, with the clock along the top. No Libby button (library books are locked to Libby). Paper books still count: type the name, then Start reading.
- **Clock:** runs while a book is open, pauses when it is closed. After 5 minutes the book stays open so she can finish her page.
- **Books so far:** Josie Plum and the Big Blue Pot. Kept in `books/`; the originals are in `Family and Personal/Annabelle's Books/`.
- **To add a book:** a folder in `books/` (index.html, cover.svg, audio/), a line in `BOOKS` in js/reading.js, its files in `ART` in sw.js, and a new version.
- **Tested** in Chrome's and Safari's engines, both ways up, with sound and offline. **On the real iPad (30 Dec):** Joel says it works, after Grown-ups → Settings → 🔄 App → Update now (it was still showing the old Libby screen).
- **Next:** three more Josie books, if Joel says yes.

Updated 30 Dec 2026 (app v107, pushed 30 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### ⭐ More job stars (30 Dec 2026, v107)
- **What (Joel):** an extra job now gives 3 job stars (3 times a usual job, which stays 1). Every 5 extra minutes of reading a grown-up checks off gives 1 (Claude's pick for "reasonable"), on top of the 2 coins. Grown-ups can give job stars.
- **Giving stars:** 👨‍👩‍👧 Grown-ups (PIN) → the child → "⭐ Give job stars": +1, +3, +5, and −1 to fix a wrong tap. The child's star total shows beside their coins there.
- **Past days don't change:** `plan.extraStars` is saved with each day; older days keep 1 star for an extra job. All of today counts at the new rate.
- **Code:** `STARS`, `dayStars` in js/family.js; `adjustStars` in js/portal.js; kv `starAdjust` (so it is in the online backup).
- **Voice:** new lines recorded in Heart, plus "4 coins for Judah" style lines that had been missing.
- **Tested** on localhost with pretend data. **Not tried:** the real iPad.

Updated 30 Dec 2026 (app v106, pushed 30 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### 📚 My reading (30 Dec 2026, v106)
- **What (Joel):** Annabelle opens the iPad whenever she wants, reads a chapter book to somebody, and a grown-up checks it off. A "📚 My reading" button is in her column all day: pick the book and who she reads to, open Libby (free library books) or use a paper book, then a grown-up's PIN.
- **Morning job:** her reading job now only ticks after the grown-up check. Its time is when the 5 minutes finished, so waiting for a grown-up never costs coins.
- **Extra reading:** every 5 more minutes checked off = 2 coins (`COINS.readMore`, Claude's guess) plus an extra farm or building visit, until the day's limit. After that, coins only. Coins have no limit.
- **6 game plays a day:** for every child, farm and building together, extra visits included (`settings.visits.plays`, Grown-ups → Settings → ⏳ Visits). The 1-minute morning building doesn't count.
- **Code:** js/reading.js; `readClock`, `reading`, `visitToWin`, `playsLeft`, `capped` in js/app.js; `d.won` on the day; kv `reading` (the list of books, so it is in the online backup).
- **Tested** with pretend data in Chrome's and Safari's engines, with the update from v103 and offline. **Not tried:** the real iPad, Libby opening from the app. Needs a Gold Coast Libraries card in Libby.

Updated 30 Dec 2026 (app v105, pushed 30 Dec after Joel's "Yes, put it live"; Joel to check on the iPad).

### 💛 The whole app speaks in the Heart voice (30 Dec 2026, v105)
- **What (Joel):** "rerecord all of the voice over with the new voice". Every line the app and Rock World can say is now a recording in Heart (Kokoro `af_heart`, free, made on the Mac): 4,710 clips, 46 MB, in `audio/voice/`. The 48 spelling words already were.
- **How:** `js/voice.js` cuts a line into sentences and plays the matching clips, joining pieces for big numbers ("You need" + "37 more coins"). Words nobody could record ahead (a job or spelling word a grown-up types) use the iPad's voice, and are listed on that iPad in `localStorage['app.voiceMissing']`.
- **Choosing:** Grown-ups → ⚙️ Settings → 🔊 Voice. Heart is on by default, even where an iPad voice was picked before. Speed only changes the iPad's own voices.
- **Offline:** the iPad fetches the clips by itself in the background after the update and keeps them through later updates (`voice-heart` store in sw.js).
- **Changing any spoken words:** follow `tools/voice/README.md`, or that line falls back to the iPad's voice.
- **Checked by ear (computer):** the Mac's speech checker listened to every clip; mumbled ones were redone (see `CLEARER` and the Elliana spelling in tools/voice/lines.mjs).
- **Tested** on localhost with pretend data: board, Rock World, voice chooser, server off. **Not tried:** the real iPad.

Updated 30 Dec 2026 (app v104, pushed 30 Dec after Joel's "Yes, put it live" and "put it up"; Joel to check on the iPad).

### 🎤 "How do you spell…?" (30 Dec 2026, v104)
- **What (Joel):** Eliana asks how a word is spelled by saying or typing it. A pink button in her column (all day) and "🎤 Ask a word" inside the spelling practice (its clock waits). She picks "Have a go" or "Just show me"; right on her own go doesn't count. After 10 counted words, asking locks until she spells 5 of them. Only asking locks. The words join her 5 minutes of spelling, first in line.
- **Grown-ups:** ⚙️ Settings → Morning jobs → each child: on/off, both numbers, the words asked, what she wrote, 🗑 for misheard ones (`settings.askSpell`).
- **Code:** js/ask-spell.js, js/ask-words.js; kv `asked` (so it is in the online backup); Australian dictionary in vendor/, loaded when she first asks. Voice: audio/ask/, made by tools/voice/ask.py; other words use the iPad's voice.
- **Tested** on localhost with a pretend family and a pretend voice. **On the real iPad:** Joel says the 🎤 hears him (30 Dec). Not yet checked there: the lock and test. The app's 'playback' sound setting can block the microphone, so `setListening` in js/voice.js switches it while she talks. Backup: the 🎤 on the iPad's keyboard.
- mic-test/ was only for testing the iPad's microphone. Delete it once this works there.

Updated 30 Dec 2026 (app v103, pushed 30 Dec after Joel's "Yes, do it"; Joel to check on the iPad).

### 🌟 5 more minutes = an extra visit (30 Dec 2026, v103)
- **What (Joel):** Eliana's spelling opens again after it is done (🔤 More spelling button, also afternoon and evening). 5 more minutes of spelling (Eliana) or reading (Annabelle, 📚 Read more) earn one extra farm or building visit; she picks which.
- **Rules I chose, Joel to confirm:** the first 5-minute job must be done; once a day each; the extra visit is the normal length, skips the hour's wait and the after-lunch rule, and must be used the same day before night. No extra coins. Joel also said "7 minutes", unclear.
- **Code:** `d.more` on the day, `MORE_JOBS`, `openMore`, `pickPrize`, `moreBtnHTML`, `useBonus` in js/app.js.
- **Tested** on localhost with pretend data and a pretend clock: morning, afternoon, night, upright. **Not tried:** the real iPad.

Updated 30 Dec 2026 (app v102, pushed 30 Dec after Joel's "yes go"; Joel to check on the iPad).

### 🔤 Eliana's 5 minutes of spelling (30 Dec 2026, v102)
- **What:** the "Spelling drills" job was only a timer (v98). Now it opens a practice screen: look, cover, spell; then hear it and spell it. A miss shows the tricky part in yellow, she types it once, and it comes back. Right on 3 different days = learned; check-up 3 weeks later. The job ticks itself at 5 minutes; the clock only runs while the screen is open.
- **Her words:** Grown-ups → ⚙️ Settings → Morning jobs → Eliana (`settings.spellWords`). They come first; 48 starter words fill up. Progress is kv `spelling`, so it is in the online backup.
- **Not linked to Spelling Quest:** her tricky words live only on her iPad there (no FAMILY_CODE in Netlify, online store empty on 30 Dec). Copy them across by hand from the tricky-word list on its home screen.
- **Voice:** starter words recorded in Heart (audio/spelling/); words grown-ups add use the iPad's voice.
- **Code:** js/spelling.js, js/spelling-words.js. Own letter keys, so the iPad can't suggest answers.
- **Tested** on localhost with pretend data, sideways and upright. **Not tried:** the real iPad (sound, key size).

Updated 28 Dec 2026 (app v101, pushed 28 Dec after Joel's yes; Joel to check on the iPad).

### 🏝️ Bigger island (28 Dec 2026, v101)
- **How:** when the rock is full size, the next good block opens new land on the three sides away from the bridge. Twice: 28 x 28, then 32 x 36, then 36 x 44. New land starts as sand; good blocks turn it to rock. Waiting wood, hay or stubble holds it back; land is never taken away.
- **Safe saves:** nothing built moves. New squares count below 0 and past 27 (`s.land`, `CONFIG.land` in world-rules.js). Do not go back to v100 once a child has built on new land: it does not know those squares.
- **Checked:** 89 rules tests, the game's self-check, an older-style save with a house, sky and sea, upright and sideways, the morning minute. **Not tried:** the real iPad (watch for slowness).

Updated 28 Dec 2026 (app v100, pushed 28 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### 📱 Upright iPad and the fountain's words (28 Dec 2026, v100)
- **Upright:** the job card was squashed flat; it now keeps its full height and the page scrolls (last block of styles.css). Checked morning, afternoon and night upright, and the morning board sideways.
- **Fountain:** says "Splash! You found 2 coins!" ("lucky" is gone from the app). Same 2 coins or small surprise. Words not seen on screen.
- **Not tried:** the real iPad.

Updated 28 Dec 2026 (app v99, pushed 28 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### 🚦 No hard start time for Judah (28 Dec 2026, v99)
- Joel's note said "cheetah"; he confirmed it is Judah. Judah earns morning coins whatever time he starts, and gets no "it's go time!" calls. Eliana and Annabelle keep 7:15.
- Switch for each child: Grown-ups → ⚙️ Settings → ☀️ Morning jobs → "Who has a start time?" (`settings.noStart`; saved on each day's plan, so past coins never change; `startByMs` in js/family.js).
- Left alone: jobs after 7:30 still pay 1 coin instead of 2, with no on-time bonus.
- **Tested** in a copy with a pretend family at 7:20. **Not tried:** the real iPad.

Updated 28 Dec 2026 (app v98, pushed 28 Dec after Joel's "Yes, go live"; Joel to check on the iPad).

### 🏷️⏳ Joel's dictated notes, 26 to 28 Dec 2026 (v98)
- **Sell a building:** 20% back, no stars, "are you sure?", hold, 10 seconds to bring it back. Blocked with a reason when something depends on it or a friend lives there. `f.level` never drops. js/farm.js (`BUILD_SHARE`, `buildingsOf`, `sellBuilding`).
- **Visits:** Grown-ups → ⚙️ Settings → ⏳ Visits, for all children together (`settings.visits`). Default 2 farm (was 3) and 2 building visits, 3 minutes each. 🏗️ Build more on the board is new (`rockVisit`). An hour apart, last one after lunch; the 1-minute morning building uses no visit. **2 building visits is a guess** at an unclear note: Joel to confirm.
- **New morning jobs, 5 minutes each:** Annabelle "Read with a parent", Eliana "Spelling drills" (a timer only; she opens Spelling Quest herself). Added once per child, never on a day already started (`addNewJobs`).
- **Wood and chaff:** land on top of the walls, spread out; old piles spread once (`landHay`, `respreadHay`). Fires now knock down fewer blocks than before. Files ?v=37.
- **Tested** in a copy with a pretend family at iPad size; 84 rules tests pass. **Not tried:** the real iPad.
- **Waiting on Joel:** which later ideas to build (child-built bridges, new Bible worlds, weekly or family challenge; bigger island done in v101).
- **Found here, fixed in v100:** the squashed upright job card and the fountain's "lucky coins".

## Where it's up to
- Live on GitHub Pages: Fruit time (3 fruits a day, this/not pictures, stars, quiz, pick your own fruit), Going up! night with the stay-in-bed bonus next morning, start by 7:15, −20 if asked, fair board, PIN every time, 3-minute grown-up cutoff, 🔊 voice chooser, kinder farm selling. Rules summary: README.md "Current rules".
- Not yet checked on the real iPad. Joel is checking the next morning (open the app twice so the update loads).
- Farm animals are now Sticker Plus (babies, happy/hungry/sleepy moods), plus 12 new friends live: Aussie Island Mates (bush egg, wombat burrow, gum tree, bush paddock) and Rock Pool Crew (rock pool, rock pool egg, jetty). They make no money. Preview: docs/farm-art-preview.html. Watch for slowness on the iPad farm (each animal uses a white-edge filter).

## Next
1. Joel's iPad check of Ready, set, go → Fruit time, and Going up! at night. Fix what he finds.
2. Joel to decide (docs/review-round3.md "For Joel to decide"): −20 for under-7s, 3-minute timer restarting on taps, farm money, farm visits per day, mine time, daily fire, speed bonuses, hand actions (Peace, Gentleness, Goodness "Thumbs up"), adding a 5-year-old.
3. LATER list in docs/review-round3.md: only the right child can tick their column, redraw Peace and Faithfulness pictures, rebuild animals in Sticker Plus (3 first as a test), hide the PIN from the public code.

