/* node docs/rock-world/bible.test.js  (from the Family folder): every verse the app points at is there, whole. */
const fs = require('fs'), assert = require('assert'); require('./bible.js'); global.self = global;
const app = require('path').join(__dirname, '../../'), read = (f) => fs.readFileSync(app + f, 'utf8'), refs = new Set();
for (const f of ['docs/rock-world/world-content.js', 'docs/rock-world/world.html', ...fs.readdirSync(__dirname).filter((f) => /^world-(?!rules|content).*\.js$/.test(f)).map((f) => 'docs/rock-world/' + f), 'js/fruits.js', 'js/grow.js', 'js/town.js'])
  for (const m of read(f).matchAll(/'((?:[123] )?[A-Z][a-z]+ \d+:\d+(?:[-–]\d+)?)'/g)) refs.add(m[1]);
for (const r of refs) { const t = BIBLE.text(r); assert(t, 'missing ' + r); assert(/^[A-Z“]/.test(t) && /[.”]$/.test(t), r); }
console.log(refs.size + ' verses, all whole');
