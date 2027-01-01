// The grown-up PIN (6 digits) for the portal, reminders and confirming jobs.
export const GROWN_PIN = '040910';
// After the PIN, grown-up screens stay open this long, then ask for the PIN again.
export const GROWN_MINUTES = 3;

// Default family setup. Saved to IndexedDB on first run; grown-ups change it in the Grown-ups portal.

// 28 Dec 2026 (Joel's dictated notes of 27 Dec): "five minutes of reading with a parent" for Annabelle and "five minutes of spelling
// drills" for Eliana. Timed morning jobs like Singing: tap to start, the job ticks itself at 5 minutes. app.js (addNewJobs) puts them
// on a saved list once, so a grown-up who takes one off in Grown-ups keeps it off. say: what the child hears when it starts.
// 30 Dec 2026: Eliana's spelling job opens its own practice screen in this app (js/spelling.js).
export const NEW_JOBS = {
  annabelle: [{ id: 'readparent', name: 'Read with a parent', icon: '📚', type: 'practice', minutes: 5, say: 'Find Mum or Dad and a good book.' }],
  eliana: [{ id: 'spelling', name: 'Spelling drills', icon: '🔤', type: 'practice', minutes: 5, say: '' }],
};

// 🧺 Washing and folding (1 Jan 2027, Joel, from the family talk): one child a day, taking turns. A usual morning job.
export const FOLDING_JOB = { id: 'folding', name: 'Washing and folding', icon: '🧺' };
export const FOLDING_ORDER = ['eliana', 'annabelle', 'judah'];
// 🥣 Breakfast question (1 Jan 2027, Joel): jobs come first. Asked when the morning jobs are done, then "Are you being honest?".
// The first 3 "yes, I ate first" answers are warnings; from the 4th on, no coins that day.
export const BREAKFAST_WARNINGS = 3;

const baseHabits = (chore) => [
  { id: 'bed', name: 'Make bed', icon: '🛏️' },
  { id: 'pray', name: 'Pray', icon: '🙏', type: 'timer' },
  { id: 'bible', name: 'Bible', icon: '📖' },
  // Timed practice (18 Nov 2026): tap to start the iPad timer; the job ticks itself at 7 minutes.
  // Keyboard keeps counting: +1 coin a minute from 8 to 15 minutes (bonusTo), morning session only.
  // 24 Nov 2026 (Joel): Singing is now "Singing lesson"; Keyboard is longer (10 minutes, bonus coins up to 20).
  { id: 'singing', name: 'Singing lesson', icon: '🎤', type: 'practice', minutes: 7 },
  { id: 'keyboard', name: 'Keyboard', icon: '🎹', type: 'practice', minutes: 10, bonusTo: 20 },
  chore,
];

// Night = the after-dinner house jobs only (allocated per child in the portal, timed by "Start night chores").
// Bath, pyjamas, teeth, toilet and bed happen upstairs, after the child taps "🌙 Going up!" on the iPad.
// Next morning a grown-up says how bedtime went ("Last night 🛏️"), which pays the bedtime bonus.
const nightHabits = () => [];

// Bump version when adding fields; app.js fills missing fields into saved settings.
export const DEFAULT_SETTINGS = {
  version: 15,
  // 28 Dec 2026 (Joel): how many farm and Build on the Rock visits each child gets a day, and the minutes in each.
  // Grown-ups change them in Grown-ups → Settings → ⏳ Visits.
  visits: { farm: 2, farmMin: 3, rock: 2, rockMin: 3, plays: 6 },
  reviewDay: 0,   // 🗓️ weekly review day (0 = Sunday … 6 = Saturday), first thing that morning (24 Nov 2026)
  windowOpen: '06:30',
  noStart: ['judah'], // (28 Dec 2026, Joel) children with no start-by time: their morning coins never depend on when they start
  startBy: '07:15', // start the morning by this time, or that morning's job coins are lost (job stars still count)
  windowClose: '07:30',
  nightOpen: '18:00',
  nightClose: '20:00', // bedtime for everyone
  dayStartHour: 3, // a new day starts at 3:00am
  // After-dinner house jobs. A grown-up allocates them to children in the Grown-ups portal (nightAlloc).
  houseJobs: [
    { id: 'h-table', name: 'Clean the table', icon: '🧽', coins: 2 },
    { id: 'h-dishes', name: 'Do the dishes', icon: '🫧', coins: 3 },
    { id: 'h-counters', name: 'Wipe the counters', icon: '🧼', coins: 2 },
    { id: 'h-kitchen', name: 'Kitchen floor', icon: '🧹', coins: 3 },
    { id: 'h-dining', name: 'Dining room floor', icon: '🧹', coins: 3 },
    { id: 'h-sunroom', name: 'Sunroom floor', icon: '🧹', coins: 3 },
    { id: 'h-rumpus', name: 'Rumpus room floor', icon: '🧹', coins: 3 },
    { id: 'h-trash', name: 'Take out the trash', icon: '🗑️', coins: 2 },
  ],
  nightAlloc: {
    eliana: ['h-dishes', 'h-counters', 'h-kitchen'],
    annabelle: ['h-dining', 'h-sunroom', 'h-trash'],
    judah: ['h-table', 'h-rumpus'],
  },
  // Extra chores any child can do any time of day, once each per day. coins = price, by effort.
  // A child claims one; a grown-up confirms it with the PIN. Grown-ups can add their own in the portal.
  extraChores: [
    { id: 'floor', name: 'Clean the floor', icon: '🧹', coins: 4 },
    { id: 'trash', name: 'Take out the trash', icon: '🗑️', coins: 3 },
    { id: 'table', name: 'Wipe the table', icon: '🧽', coins: 2 },
    { id: 'washing', name: 'Fold washing', icon: '👚', coins: 3 },
    { id: 'plants', name: 'Water the plants', icon: '🪴', coins: 2 },
    { id: 'cook', name: 'Help with dinner', icon: '🍳', coins: 4 },
    { id: 'toys', name: 'Pack away toys', icon: '🧸', coins: 2 },
    { id: 'dishes', name: 'Do the dishes', icon: '🫧', coins: 4 },
    { id: 'settable', name: 'Set the table', icon: '🍴', coins: 2 },
    { id: 'clothes', name: 'Put clothes away', icon: '🧦', coins: 2 },
    { id: 'shoes', name: 'Line up the shoes', icon: '👟', coins: 1 },
    { id: 'shopping', name: 'Unpack the shopping', icon: '🛍️', coins: 3 },
    { id: 'sink', name: 'Wipe the bathroom sink', icon: '🧼', coins: 3 },
    { id: 'yard', name: 'Help in the yard', icon: '🍂', coins: 5 },
    { id: 'sibling', name: 'Help a brother or sister', icon: '🤗', coins: 3 },
    { id: 'vacuum', name: 'Vacuum', icon: '🌀', coins: 5 },
    { id: 'bathfloor', name: 'Pick up clothes and towels from the bathroom floor', icon: '🩳', coins: 2 },
    // Several "another helpful job" tiles, so kids can log a few jobs that aren't on the list.
    { id: 'other2', name: 'Another helpful job', icon: '💪', coins: 2 },
    { id: 'other3', name: 'Another helpful job', icon: '🌟', coins: 2 },
    { id: 'other4', name: 'Another helpful job', icon: '👐', coins: 2 },
    { id: 'other', name: 'Another helpful job', icon: '🙌', coins: 2 },
  ],
  kids: [
    {
      id: 'eliana', name: 'Eliana', age: 12, avatar: '🦋', color: '#7c3aed', prayerMinutes: 10,
      habits: [...baseHabits({ id: 'trash', name: 'Take out trash', icon: '🗑️' }), ...NEW_JOBS.eliana],
      nightHabits: nightHabits(),
    },
    {
      id: 'annabelle', name: 'Annabelle', age: 8, avatar: '🌸', color: '#db2777', prayerMinutes: 5,
      habits: [...baseHabits({ id: 'dishwasher', name: 'Dishwasher', icon: '🍽️' }), ...NEW_JOBS.annabelle],
      nightHabits: nightHabits(),
    },
    {
      id: 'judah', name: 'Judah', age: 6, avatar: '🚀', color: '#2563eb', prayerMinutes: 3,
      habits: baseHabits({ id: 'utensils', name: 'Utensils', icon: '🥄' }),
      nightHabits: nightHabits(),
    },
  ],
};

// Breath prayers: a child holds 🙏 on the board for one guided breath (about 5 seconds).
// Up to 3 a day. They are time with God, so they give no coins.
export const BREATHS_PER_DAY = 3;
export const BREATH_MS = 5000;

// ☁️ Online backup (4 Dec 2026, after Judah deleted the app and every save went with it). The app saves everything online
// by itself (Supabase project "family-app-backup"). Anyone with this family id can ADD a save, but reading one back needs
// the 8-number restore code, which is not in this code (Joel has it; Claude can reset it). Test copies on localhost use a
// separate test family, so they never mix with the real saves.
const LOCAL_TEST = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const ONLINE_BACKUP = {
  url: 'https://hodhbjwuqzalgovvzagk.supabase.co/rest/v1/rpc/',
  key: 'sb_publishable_L7tWFm9XejQuc_6xzpfQ-Q_5nxuG2Wn',
  family: LOCAL_TEST ? 'test-localhost' : 'fam-77af445852129eae',
};
