/* Tests for world-rules.js (Rock World, slice 1). Run: node world-rules.test.js */
'use strict';
var assert = require('assert');
var R = require('./world-rules.js');
var C = R.CONFIG, key = R.key;
var passed = 0;
C.practiceFirstFire = false;   // the practice fire has its own test
var LAND = C.land; C.land = [];   // new land has its own tests at the end
C.rock.start = 12;   // the older tests below were written for a rock that starts 2 in from every edge (x and z 2 to 25)
function test(name, fn) {
  try { fn(); passed++; console.log('ok   ' + name); }
  catch (e) { console.log('FAIL ' + name + '\n     ' + (e.stack || e.message).split('\n').slice(0, 3).join('\n     ')); process.exitCode = 1; }
}
function rng(seed) { var x = seed >>> 0 || 1; return function () { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
function kid(age) { return R.fresh(age || 8, 1); }
function put(s, t, x, y, z, f) { s.b[key(x, y, z)] = { t: t, d: s.day }; if (f) s.b[key(x, y, z)].f = f; if (t === 'D') s.b[key(x, y + 1, z)] = { t: 'd', d: s.day }; }
function give(s, t, n) { if (t === 'M') { for (var i = 0; i < n; i++) s.tray.M.push('l'); } else s.tray[t] = (s.tray[t] || 0) + n; }
/* a snug home: a 6 x 6 ring of walls 2 high (x 4-9, z 4-9), a door in the front, a roof over the lot */
var RING = []; for (var x = 4; x <= 9; x++) for (var z = 4; z <= 9; z++) if (x === 4 || x === 9 || z === 4 || z === 9) RING.push([x, z]);
var DOOR = [6, 4];
function walls(s, t, skipDoor) { RING.forEach(function (c) { if (skipDoor && c[0] === DOOR[0] && c[1] === DOOR[1]) return; put(s, t || 'S', c[0], 0, c[1]); put(s, t || 'S', c[0], 1, c[1]); }); }
function roof(s, t) { for (var x = 4; x <= 9; x++) for (var z = 4; z <= 9; z++) put(s, t || 'S', x, 2, z); }
function home(s) { walls(s, 'S', true); put(s, 'D', DOOR[0], 0, DOOR[1]); roof(s); }
function kinds(ev) { return (ev || []).map(function (e) { return e.kind + (e.id ? ':' + e.id : ''); }); }
function keys(o) { return Object.keys(o).sort(); }

/* ---------- ground and placing ---------- */
test('the plot: a sand ring round the rock, the middle locked until a home is done', function () {
  var s = kid();
  var P = C.plot, m = P >> 1; assert.equal(P, 28, 'the wider plot');
  assert.equal(R.ground(s, 0, 0), 'sand'); assert.equal(R.ground(s, 1, 7), 'sand'); assert.equal(R.ground(s, P - 2, 7), 'sand');
  assert.equal(R.ground(s, 2, 2), 'rock'); assert.equal(R.ground(s, P - 3, P - 3), 'rock');
  assert.equal(R.ground(s, P + 1, m), null, 'no bridge yet'); assert.equal(R.ground(s, P + 6, m - 2), 'locked');
  s.unlocked = true; assert.equal(R.ground(s, P + 1, m), 'bridge'); assert.equal(R.ground(s, P + 6, m - 2), 'mid');
  assert.equal(R.ground(s, -1, 3), null);
});
test('placing uses a piece from the tray, and only where there is room', function () {
  var s = kid(); assert.equal(R.place(s, 'G', 5, 0, 5).why, 'none');
  give(s, 'G', 2); var r = R.place(s, 'G', 5, 0, 5); assert(r.ok); assert.equal(s.tray.G, 1); assert.equal(s.b['5,0,5'].t, 'G');
  assert.equal(R.place(s, 'G', 5, 0, 5).why, 'taken');
  assert.equal(R.place(s, 'G', C.plot + 6, 0, C.plot >> 1).why, 'locked');
  assert.equal(R.place(s, 'G', C.plot + 20, 0, 2).why, 'noGround');
  assert.equal(R.place(s, 'G', 5, C.maxY, 5).why, 'tooHigh');
});
test('a block must touch another block: nothing hangs in the air', function () {
  var s = kid(); give(s, 'S', 3);
  assert.equal(R.place(s, 'S', 5, 2, 5).why, 'floating');
  assert(R.place(s, 'S', 5, 0, 5).ok); assert(R.place(s, 'S', 5, 1, 5).ok); assert(R.place(s, 'S', 6, 1, 5).ok, 'beside a block is fine');
});
test('gems keep their fruit colour, and a chosen fruit is laid first', function () {
  var s = kid(); s.tray.M = ['l', 'k', 'p'];
  R.place(s, 'M', 4, 0, 4); assert.equal(s.b['4,0,4'].f, 'l');
  R.place(s, 'M', 5, 0, 4, { fruit: 'p' }); assert.equal(s.b['5,0,4'].f, 'p'); assert.deepEqual(s.tray.M, ['k']);
});
test('a door takes two spaces; furniture needs something under it; nothing sits on furniture', function () {
  var s = kid(); give(s, 'D', 3); give(s, 'T', 1); give(s, 'S', 2);
  assert(R.place(s, 'D', 5, 0, 5).ok); assert.equal(s.b['5,1,5'].t, 'd');
  give(s, 'S', 1); R.place(s, 'S', 7, 0, 7); R.place(s, 'S', 7, 1, 7); assert.equal(R.place(s, 'D', 7, 2, 7).ok, true, 'a door can stand on a block');
  give(s, 'S', 1); put(s, 'S', 8, 1, 8); put(s, 'S', 8, 0, 8); put(s, 'S', 8, 3, 8);
  assert.equal(R.canPlace(s, 'D', 8, 2, 8).why, 'doorSpace');
  assert(R.place(s, 'T', 3, 0, 3).ok); assert.equal(R.place(s, 'S', 3, 1, 3).why, 'nothingOnTop');
  give(s, 'L', 1); put(s, 'S', 2, 0, 9); assert.equal(R.canPlace(s, 'L', 3, 1, 9).why, 'needsBelow');
});
test('picking up gives the piece back; hay and pearls stay; a door comes up whole', function () {
  var s = kid(); put(s, 'M', 4, 0, 4, 'k'); put(s, 'H', 10, 0, 10); put(s, 'P', 6, 0, 4); put(s, 'D', 8, 0, 8);
  assert(R.pickUp(s, '4,0,4').ok); assert.deepEqual(s.tray.M, ['k']); assert(!s.b['4,0,4']);
  assert.equal(R.pickUp(s, '10,0,10').why, 'hay'); assert.equal(R.pickUp(s, '6,0,4').why, 'pearl');
  assert(R.pickUp(s, '8,1,8').ok); assert(!s.b['8,0,8'] && !s.b['8,1,8']); assert.equal(s.tray.D, 1);
});
test('picking up never leaves a block hanging in the air', function () {
  var s = kid(); put(s, 'S', 5, 0, 5); put(s, 'S', 5, 1, 5); put(s, 'D', 5, 2, 5);
  assert.equal(R.pickUp(s, '5,1,5').why, 'holding', 'a door sits on it'); assert(s.b['5,1,5']);
  var t = kid(); put(t, 'S', 2, 0, 5); put(t, 'S', 2, 1, 5); put(t, 'S', 3, 1, 5); put(t, 'S', 4, 1, 5);
  assert.equal(R.pickUp(t, '3,1,5').why, 'holding', 'the block beside it would hang in the air');
  assert(R.pickUp(t, '4,1,5').ok, 'the end of a ledge can come off'); assert(R.pickUp(t, '3,1,5').ok);
  var u = kid(); put(u, 'S', 6, 0, 6); put(u, 'T', 6, 1, 6); assert.equal(R.pickUp(u, '6,0,6').why, 'holding', 'furniture sits on it');
});
test('15 Dec 2026: a block under wood, hay, stubble or chaff stays until the weak block is put right', function () {
  ['wood', 'hay', 'stubble', 'chaff'].forEach(function (m) {
    var s = kid(); put(s, 'S', 5, 0, 5); put(s, 'G', 5, 1, 5); put(s, 'H', 5, 2, 5); s.b['5,2,5'].m = m;
    assert.equal(R.pickUp(s, '5,2,5').why, 'hay', m + ' itself cannot be picked up');
    assert.equal(R.pickUp(s, '5,1,5').why, 'underWeak', 'the block right under the ' + m);
    assert.equal(R.pickUp(s, '5,0,5').why, 'underWeak', 'the block at the bottom of the stack');
    assert(s.b['5,0,5'] && s.b['5,1,5'], 'nothing moved');
  });
  var t = kid(); put(t, 'S', 2, 0, 5); put(t, 'S', 2, 1, 5); put(t, 'H', 3, 1, 5);
  assert.equal(R.pickUp(t, '2,1,5').why, 'underWeak', 'a weak block hanging off its side');
  var u = kid(); put(u, 'S', 7, 0, 7); put(u, 'H', 7, 1, 7); u.b['7,1,7'] = { t: 'G', d: u.day };
  assert(R.pickUp(u, '7,1,7').ok, 'once put right (a good block in its place) it comes off'); assert(R.pickUp(u, '7,0,7').ok, 'and so does the one under it');
  var v = kid(); put(v, 'S', 9, 0, 9); put(v, 'S', 12, 0, 12); put(v, 'H', 14, 0, 14); assert(R.pickUp(v, '9,0,9').ok, 'a block away from weak blocks is free'); assert.equal(R.pickUp(v, '12,0,12').ok, true);
});
test('15 Dec 2026: picking up in the morning minute puts the piece back in today\'s hand', function () {
  var s = kid(); R.addItem(s, { kind: 'gold' }); var n = R.todayLeft(s);
  R.place(s, 'G', 5, 0, 5, { minute: true }); assert.equal(R.todayLeft(s), n - 1);
  assert(R.pickUp(s, '5,0,5', { minute: true }).ok); assert.equal(R.todayLeft(s), n, 'the gold can be laid again');
  put(s, 'S', 8, 0, 8); assert(R.pickUp(s, '8,0,8', { minute: true }).ok); assert.equal(R.todayLeftKind(s, 'S'), 1, 'an older block picked up in the minute can be laid again in it');
  assert.equal(R.todayLeft(s), n + 1);
  R.place(s, 'S', 9, 0, 9, { minute: true }); assert.equal(R.todayLeftKind(s, 'S'), 0, 'and only once');
});
test('the morning minute counts only today\'s pieces', function () {
  var s = kid(); s.tray.S = 10; assert.equal(R.todayLeft(s), 0, 'leftovers from other days do not count');
  R.addItem(s, { kind: 'gold' }); assert.equal(R.todayLeft(s), 4);
  R.place(s, 'S', 5, 0, 5); assert.equal(R.todayLeft(s), 4, 'an old silver laid outside the minute keeps today\'s gold');
  R.place(s, 'G', 6, 0, 6, { minute: true }); assert.equal(R.todayLeft(s), 3, 'a gold laid in the minute uses one of today\'s');
  R.nextDay(s); assert.equal(R.todayLeft(s), 0);
});
test('29 Nov: blocks carried over from Build on the Rock never use up today\'s gold, silver and gems (Joel: "they lose the ability ... to pick it up")', function () {
  var s = kid(); s.tray.G = 10; for (var i = 0; i < 6; i++) s.tray.M.push('k');   // the carried-over pile
  R.addItem(s, { kind: 'gold', label: 'Prayer time' }); R.addItem(s, { kind: 'gem', fruit: 'p' });
  for (var x = 2; x < 10; x++) assert(R.place(s, 'G', x, 0, 3).ok);   // 8 gold laid in the ordinary building first
  assert.equal(R.todayLeftKind(s, 'M'), 4, 'today\'s 4 peace gems are still there for the morning minute');
  assert.equal(R.todayLeftKind(s, 'G'), 4, 'today\'s 4 gold too (6 gold are still in the tray)');
  assert.equal(R.todayLeft(s), 8);
  for (var g = 0; g < 4; g++) assert(R.place(s, 'G', 2 + g, 1, 3, { minute: true }).ok);
  assert.equal(R.todayLeftKind(s, 'G'), 0, 'laid in the minute: used'); assert.equal(R.todayLeft(s), 4);
  var t = kid(); R.addItem(t, { kind: 'silver' }); for (var j = 0; j < 4; j++) R.place(t, 'S', 2 + j, 0, 5);
  assert.equal(R.todayLeftKind(t, 'S'), 0, 'today\'s pieces laid in the ordinary building are not offered twice');
});
test('29 Nov: three minutes of building a day, kept through closing and opening, fresh each new day', function () {
  var s = kid(); assert.equal(C.buildSecs, 180); assert.equal(R.buildLeft(s), 180);
  R.spendBuild(s, 20); R.spendBuild(s, 25); assert.equal(R.buildLeft(s), 135);
  var saved = JSON.parse(JSON.stringify(s)); assert.equal(R.buildLeft(saved), 135, 'a reopened game carries on where it was');
  R.spendBuild(saved, 600); assert.equal(R.buildLeft(saved), 105, 'one long gap (a sleeping iPad) counts at most 30 seconds');
  for (var i = 0; i < 10; i++) R.spendBuild(saved, 15); assert.equal(R.buildLeft(saved), 0); assert.equal(saved.today.buildSec, 180, 'never more than 3 minutes');
  R.spendBuild(saved, -5); R.spendBuild(saved, NaN); assert.equal(R.buildLeft(saved), 0);
  R.nextDay(saved); assert.equal(R.buildLeft(saved), 180, 'a new day: 3 fresh minutes');
});
test('the rock grows with gold, silver and gems; the sand creeps in with wood, hay and stubble; putting it right pushes it back', function () {
  C.rock.start = 9; var s = kid(8), c = C.plot >> 1;
  try {
    assert.equal(R.rockHalf(s), 9); assert.equal(R.ground(s, c - 9, c), 'rock'); assert.equal(R.ground(s, c - 10, c), 'sand');
    s.tray.G = 200; var ev = [], x = c - 6, z = c - 6;
    for (var i = 0; i < C.rock.per; i++) ev = ev.concat(R.place(s, 'G', x + (i % 12), Math.floor(i / 144), z + Math.floor((i % 144) / 12)).events);
    assert(ev.some(function (e) { return e.kind === 'rockGrew' && e.half === 10; }), C.rock.per + ' good blocks grow the rock one ring');
    assert.equal(R.ground(s, c - 10, c), 'rock');
    var r = rng(5), got = [];
    for (var d = 0; d < 4; d++) { R.nextDay(s); for (var j = 0; j < 3; j++) { var a = R.addItem(s, { kind: 'straw', material: 'wood' }, r); if (a.events) got = got.concat(a.events); } }
    assert(got.some(function (e) { return e.kind === 'sandCame'; }), 'wood brings the sand in');
    assert(R.rockHalf(s) < 10);
    var low = R.rockHalf(s), hay = Object.keys(s.b).filter(function (k) { return s.b[k].t === 'H'; });
    assert.equal(s.b[hay[0]].m, 'wood');
    for (var dd = 0; dd < 6; dd++) { R.nextDay(s); hay.forEach(function (k) { R.forgive(s, k); }); }
    assert(R.rockHalf(s) > low, 'putting it all right pushes the sand back');
    var t = kid(8); for (var q = 0; q < 40; q++) { R.nextDay(t); R.addItem(t, { kind: 'straw', material: 'wood' }, r); }
    assert.equal(R.rockHalf(t), C.rock.min, 'never smaller than the smallest rock');
    var u = kid(8); u.tray.S = 600; for (var g = 0; g < 480; g++) R.place(u, 'S', g % 20 + 4, Math.floor(g / 400), Math.floor((g % 400) / 20) + 4);
    assert.equal(R.rockHalf(u), C.rock.max); R.addItem(u, { kind: 'straw', material: 'wood' }, r); R.addItem(u, { kind: 'straw', material: 'wood' }, r);
    assert(R.rockHalf(u) < C.rock.max, 'a big store of good blocks cannot hide new wood');
    var u2 = kid(8); u2.rockPts = (C.rock.max - C.rock.start) * C.rock.per; u2.tray.G = 5; R.place(u2, 'G', 6, 0, 6); var full = R.rockHalf(u2); R.pickUp(u2, '6,0,6'); assert.equal(R.rockHalf(u2), full, 'a pick-up never shrinks the rock');
  } finally { C.rock.start = 12; }
});
test('picking up a good block takes its point back (no growing the rock by laying and lifting)', function () {
  C.rock.start = 9; try { var s = kid(), c = C.plot >> 1; s.tray.G = 5;
    for (var i = 0; i < 200; i++) { R.place(s, 'G', c, 0, c); R.pickUp(s, R.key(c, 0, c)); }
    assert.equal(s.rockPts, C.rock.per >> 1, 'back where it started'); } finally { C.rock.start = 12; }
});
test('a door or window goes into a wall, and the wall blocks come back', function () {
  var s = kid(); put(s, 'S', 6, 0, 4); put(s, 'G', 6, 1, 4); put(s, 'S', 6, 2, 4); s.tray.D = 1; s.tray.W = 1;
  var r = R.swapIn(s, 'D', 6, 0, 4); assert(r.ok); assert.equal(s.b['6,0,4'].t, 'D'); assert.equal(s.b['6,1,4'].t, 'd'); assert.equal(s.b['6,2,4'].t, 'S', 'the block above stays, held by the door');
  assert.equal(s.tray.S, 1); assert.equal(s.tray.G, 1); assert.equal(s.tray.D, 0);
  put(s, 'M', 8, 1, 4, 'k'); assert(R.swapIn(s, 'W', 8, 1, 4).ok); assert.equal(s.b['8,1,4'].t, 'W'); assert.deepEqual(s.tray.M, ['k']);
  put(s, 'H', 9, 0, 4); s.tray.W = 1; assert.equal(R.swapIn(s, 'W', 9, 0, 4).why, 'hay', 'hay is put right, not swapped out');
  put(s, 'S', 10, 1, 4); s.tray.D = 1; assert.equal(R.swapIn(s, 'D', 10, 1, 4).why, 'needsBelow');
});
test('round 1 fixes: no block beyond 4 steps of a post, a weak piece still closes a wall (heart round 1), a home needs 4 squares, leaning blocks stay put', function () {
  var s = kid(); put(s, 'S', 4, 0, 4); put(s, 'S', 4, 1, 4); s.tray.S = 10;
  for (var x = 5; x <= 8; x++) assert(R.place(s, 'S', x, 1, 4).ok, 'step ' + (x - 4));
  assert.equal(R.place(s, 'S', 9, 1, 4).why, 'noPost', 'a 5th step needs a post under it');
  var t = kid(); walls(t, 'S'); delete t.b['4,0,6']; delete t.b['4,1,6']; put(t, 'H', 4, 0, 6); put(t, 'H', 4, 1, 6);
  assert(R.house(t).room, 'a weak piece in the wall still closes it (it burns in the fire, then there is a gap)');
  var u = kid(); for (var a = 4; a <= 7; a++) for (var b = 4; b <= 6; b++) if (a === 4 || a === 7 || b === 4 || b === 6) { put(u, 'S', a, 0, b); put(u, 'S', a, 1, b); }
  delete u.b['5,0,4']; delete u.b['5,1,4']; put(u, 'D', 5, 0, 4); for (a = 4; a <= 7; a++) for (b = 4; b <= 6; b++) put(u, 'S', a, 2, b);
  assert(!R.house(u).room.home, 'a 2-square room is not yet a home');
  var v = kid(); put(v, 'S', 5, 0, 5); put(v, 'H', 5, 1, 5); put(v, 'G', 5, 2, 5);
  assert.equal(R.pickUp(v, '5,2,5').why, 'leaning', 'put the hay right first');
});
test('mould spreading into a wall keeps the room; when that piece is gone the gap is real (heart round 1)', function () {
  var t = kid(8); walls(t, 'S'); assert(R.house(t).room, 'walls closed');
  t.b['4,1,6'] = { t: 'H', m: 'hay', mo: 'rude', d: t.day, inf: { t: 'S' } }; assert(R.house(t).room, 'a mouldy wall block still closes the wall');
  delete t.b['4,1,6']; assert.equal(R.house(t).room, null, 'once it burns there is a gap');
});
test('getting-better pieces keep their own row when a new one of the same kind lands (heart round 1)', function () {
  var s = kid(8); put(s, 'S', 4, 0, 4); put(s, 'S', 9, 0, 9); s.tray.S = 5;
  s.b['4,1,4'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day, n: 2 }; R.sorryArea(s, 'rude', 'jesus'); R.sorryArea(s, 'rude', 'them');
  var st0 = R.weakState(s, '4,1,4'); R.nextDay(s); R.nextDay(s);
  var st = R.weakState(s, '4,1,4'); s.b['9,1,9'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day };
  var rows = R.heartList(s).filter(function (r) { return r.area === 'rude'; });
  assert.equal(st, 'better', 'no rude yesterday: getting better'); if (st === 'better') { assert.equal(rows.length, 2, 'two rows: the better one and the new one'); assert(rows.some(function (r) { return r.state === 'better' && r.jesus && r.them; }));
    var f = R.forgiveArea(s, 'rude', ['4,1,4']); assert.equal(f.n, 1, 'made right only for that row'); assert.equal(s.b['9,1,9'].t, 'H'); }
  else assert.equal(rows.length, 1);
});
test('a burned piece leaves sorry-to-them waiting, and spoiled gold comes through the fire (heart round 2)', function () {
  var s = kid(12); s.fires = 5; put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'unkind', d: s.day - 3, so: s.day - 3 };
  s.b['8,0,8'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day - 3, inf: { t: 'G' } };
  var nf = s.fallen.length, f = R.fire(s); assert(f.burned.indexOf('5,1,5') >= 0, 'the hay burned');
  assert(s.owed && s.owed.unkind === 1, 'sorry to them still owed');
  var row = R.heartList(s).filter(function (r) { return r.state === 'owed' && r.area === 'unkind'; })[0]; assert(row && !row.them, 'an owed row in the heart list');
  if (f.burned.indexOf('8,0,8') >= 0) assert.equal(s.fallen.length - nf >= 1, true, 'the spoiled gold went to Put back');
  assert(R.sorryArea(s, 'unkind', 'them').ok, 'sorry to them clears it'); assert(!s.owed.unkind);
  var t2 = kid(8); t2.b['5,0,5'] = { t: 'H', m: 'hay', mo: 'rude', d: t2.day, inf: { t: 'G' } }; assert.equal(R.weakState(t2, '5,0,5'), 'new', 'spoiled blocks get a grace day');
});
test('doing better is noticed from the day log, even with no weak piece left (heart round 2)', function () {
  var s = kid(8); s.log = {}; s.log[s.day - 1] = { rude: 2 }; s.log[s.day] = { rude: 1 };
  assert.deepEqual(R.nextDay(s).better, ['rude'], 'fewer rude moments than the day before');
  s.log[s.day] = { rude: 1 }; assert.deepEqual(R.nextDay(s).better, [], 'the same again is not better');
});
test('a window high in a wall counts (heart round 2)', function () {
  var s = kid(8); walls(s, 'S'); for (var y = 2; y <= 3; y++) [[4,4],[4,5],[4,6],[5,4],[6,4],[7,4],[7,5],[7,6],[5,6],[6,6]].forEach(function (c) { put(s, 'S', c[0], y, c[1]); });
  var r0 = R.house(s).room; if (!r0) return; var c = r0.cells[0], k = null;
  [[1,0],[-1,0],[0,1],[0,-1]].some(function (d) { var kk = (c[0] + d[0]) + ',3,' + (c[1] + d[1]); if (s.b[kk]) { k = kk; return true; } });
  assert(k, 'a wall block at row 3'); s.b[k] = { t: 'W' }; assert(R.house(s).room.window, 'the row-3 window counts');
});
test('the fire never does what sorry to Jesus does: the row keeps 🙏 and the sand stays (heart round 3)', function () {
  var s = kid(12); s.fires = 5; put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'chaff', mo: 'listen', d: s.day - 3 };
  var h0 = R.summary(s).rockHalf; var f = R.fire(s); assert(f.burned.indexOf('5,1,5') >= 0);
  var row = R.heartList(s).filter(function (r) { return r.area === 'listen'; })[0]; assert(row && !row.jesus && !row.them, 'both sorries still waiting');
  assert.equal(R.summary(s).rockHalf, h0, 'the sand stays until sorry to Jesus');
  R.sorryArea(s, 'listen', 'jesus'); row = R.heartList(s).filter(function (r) { return r.area === 'listen'; })[0]; assert(row.jesus && !row.them);
  R.sorryArea(s, 'listen', 'them'); var rr = R.heartList(s).filter(function (r) { return r.area === 'listen'; }); assert(rr.length === 1 && rr[0].jesus && rr[0].them && rr[0].right, 'both said; only made right is left (Joel, 27 Nov)');
});
test('a fire with sorry-to-them said but not sorry-to-Jesus does not crash (heart round 4)', function () {
  var s = kid(12); s.fires = 5; put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day - 3, sp: s.day - 2 };
  var f = R.fire(s); assert(f.ok, 'the fire ran'); assert(s.today.fired); assert(s.owedJ && s.owedJ.rude, 'sorry to Jesus still waiting');
  assert(!(s.owed && s.owed.rude), 'sorry to them was said');
});
test('a burned hard moment can still be made right: after sorry to Jesus, a pearl to build with (Joel, 27 Nov)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day - 3 };
  R.fire(s); var row = R.heartList(s).filter(function (r) { return r.area === 'rude'; })[0]; assert(row && row.right, 'made right is offered');
  assert.equal(R.rightOwed(s, 'rude').why, 'sorryFirst', 'sorry to Jesus first');
  R.sorryArea(s, 'rude', 'jesus'); R.sorryArea(s, 'rude', 'them');
  assert(R.heartList(s).some(function (r) { return r.area === 'rude' && r.right; }), 'the row stays until made right');
  var p0 = s.tray.P || 0, r = R.rightOwed(s, 'rude'); assert(r.ok); assert.equal(s.tray.P, p0 + 1, 'a pearl to build with');
  assert.equal(R.heartList(s).filter(function (r) { return r.area === 'rude'; }).length, 0, 'done');
  var t = kid(8); t.fires = 5; put(t, 'S', 5, 0, 5); t.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'fight', d: t.day - 3, so: t.day - 3, sp: t.day - 3 }; R.fire(t);
  for (var i = 0; i < 4; i++) R.nextDay(t); assert.equal(R.heartList(t).filter(function (r) { return r.area === 'fight'; }).length, 0, 'after 3 days the row goes quietly');
});
test('repentance: both sorries and a plan put in a platform; doing less the next day lets it be filled, best with a pearl (Joel, 27 Nov)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); put(s, 'G', 5, 2, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day }; s.log = {}; s.log[s.day] = { rude: 2 };
  assert.equal(R.planMake(s, 'rude', 0).why, 'sorryFirst', 'sorry first');
  R.sorryArea(s, 'rude', 'jesus'); R.sorryArea(s, 'rude', 'them');
  var p = R.planMake(s, 'rude', 1); assert(p.ok && s.b['5,1,5'].pf === s.day, 'a platform goes in'); assert.equal(R.platformState(s, '5,1,5'), 'waiting');
  s.b['6,1,6'] = { t: 'H', m: 'hay', mo: 'fight', d: s.day, so: s.day, sp: s.day }; assert.equal(R.planMake(s, 'fight', 0).why, 'oneToday', 'one plan a day');
  var r = R.rightArea(s, 'rude'); assert(r.ok && s.tray.P >= 1, 'made right: a pearl, the fruit of repentance');
  R.nextDay(s); s.log[s.day] = { rude: 1 }; assert.equal(R.platformState(s, '5,1,5'), 'waiting', 'the day after the plan is the practice day');
  R.nextDay(s); assert.equal(R.platformState(s, '5,1,5'), 'less', 'less than before');
  var f = R.fillArea(s, 'rude', 'S'); assert(f.ok && f.pearls === 1 && s.b['5,1,5'].t === 'P', 'filled with the pearl'); assert(s.stickers.some(function (x) { return x.id === 'changed'; }) && f.events.some(function (e) { return e.kind === 'sticker' && e.id === 'changed'; }), 'a changed-heart sticker for filling it in (round 7)');
  assert(R.planMake(s, 'fight', 0).ok, 'a new day, a new plan');
});
test('the same again: the platform gives way at the fire, past any limit, and the plan can be tried again (Joel, 27 Nov)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); put(s, 'G', 5, 2, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'listen', d: s.day, so: s.day, sp: s.day }; s.log = {}; s.log[s.day] = { listen: 1 };
  assert(R.planMake(s, 'listen', 2).ok); R.nextDay(s); s.log[s.day] = { listen: 1 }; R.nextDay(s);
  assert.equal(R.platformState(s, '5,1,5'), 'again', 'the same again');
  var s2 = JSON.parse(JSON.stringify(s)); assert(R.planMake(s2, 'listen', 0).ok, 'try the plan again'); assert.equal(R.platformState(s2, '5,1,5'), 'waiting', 'a new plan: it holds again until its day shows');
  var fr = R.fire(s); assert(fr.burned.indexOf('5,1,5') >= 0, 'it gives way at the fire'); assert(kinds(fr.events).indexOf('platformGone') >= 0);
});
test('the focus habit: a grown-up\'s "nailed it" gives a fruit stone; 7 nailed days (slips never reset) give a big island feature (Joel, 27 Nov)', function () {
  var s = kid(8); assert.equal(R.nailDay(s).why, 'noFocus'); assert(R.setFocus(s, 'obey').ok);
  var y0 = s.tray.Y || 0, r = R.nailDay(s); assert(r.ok && s.tray.Y === y0 + 1, 'a fruit stone'); assert.equal(R.nailDay(s).why, 'already', 'once a day');
  for (var d = 0; d < 9; d++) { R.nextDay(s); if (d % 3 !== 1) R.nailDay(s); }   // some days were not nailed: the count still grows
  assert(s.focus.n >= 7 && s.features && s.features.length === 1 && s.features[0].id === 'bell', 'a whole week: the bell tower');
  put(s, 'S', 5, 0, 5); s.tray.Y = 3; var p = R.place(s, 'Y', 6, 0, 5); assert(p.ok && s.b['6,0,5'].f === 'p', 'a fruit stone glows in its habit colour');
  assert(R.make(s, 'V').ok, 'two fruit stones make a stained-glass window');
});
test('a platform holds at a fire until its day has shown the change; made right heals a spoiled block (heart round 5)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); put(s, 'G', 5, 2, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day, so: s.day, sp: s.day }; s.log = {}; s.log[s.day] = { rude: 1 };
  assert(R.planMake(s, 'rude', 0).ok); var f = R.fire(s); assert(f.burned.indexOf('5,1,5') < 0 && s.b['5,1,5'], 'still holding the night it was made');
  s.today.fired = false; R.nextDay(s); s.today.fired = false; var f2 = R.fire(s); assert(s.b['5,1,5'] && s.b['5,1,5'].pf != null, 'still holding on the practice day');
  var t = kid(8); put(t, 'S', 4, 0, 4); t.b['5,0,4'] = { t: 'H', m: 'hay', mo: 'unkind', d: t.day, so: t.day, sp: t.day, inf: { t: 'S' } };
  var r = R.rightArea(t, 'unkind'); assert(r.ok && r.healed === 1 && t.b['5,0,4'].t === 'S', 'the spoiled silver is silver again');
});
test('gem cuts unlock as the child grows; every 3rd gift brings gold coins (Joel, 27 Nov)', function () {
  var s = kid(8); assert.deepEqual(R.cutsOpen(s), ['set']); s.miles.home = 1; s.filled = 1; s.features = [{ id: 'bell' }];
  assert.deepEqual(R.cutsOpen(s), ['set', 'bril', 'fire', 'rain']);
  var t = kid(8); for (var i = 0; i < 3; i++) R.addItem(t, { kind: 'treasure' }); assert.equal(t.tray.N, 1, 'a pile of gold coins on the 3rd gift');
});
test('a platform where the child did less holds at the fire until it is filled in (heart round 6)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); put(s, 'G', 5, 2, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day, so: s.day, sp: s.day }; s.log = {}; s.log[s.day] = { rude: 2 };
  R.planMake(s, 'rude', 0); R.nextDay(s); s.log[s.day] = { rude: 1 }; R.nextDay(s); assert.equal(R.platformState(s, '5,1,5'), 'less');
  var f = R.fire(s); assert(s.b['5,1,5'] && f.burned.indexOf('5,1,5') < 0, 'it holds while waiting to be filled in');
});
test('same again: a new unsorried piece never blocks a new plan for the platform; held platforms never smoke (heart round 7)', function () {
  var s = kid(8); s.fires = 5; put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'listen', d: s.day, so: s.day, sp: s.day }; s.log = {}; s.log[s.day] = { listen: 1 };
  R.planMake(s, 'listen', 0); R.nextDay(s); s.log[s.day] = { listen: 1 }; s.b['9,0,9'] = { t: 'H', m: 'hay', mo: 'listen', d: s.day }; R.nextDay(s);
  assert.equal(R.platformState(s, '5,1,5'), 'again'); assert.equal(R.canPlan(s, 'listen'), null, 'the platform can be planned again'); assert(R.planMake(s, 'listen', 1).ok);
  assert.equal(s.b['9,0,9'].pf, undefined, 'the new piece waits for its own sorries');
  R.fire(s); assert(!(s.b['5,1,5'].sm), 'a held platform never smokes');
});
test('the first fire is practice: hay burns, nothing falls', function () {
  C.practiceFirstFire = true; try { var s = kid(); put(s, 'S', 5, 0, 5); put(s, 'H', 5, 1, 5); put(s, 'G', 5, 2, 5);
    var r = R.fire(s); assert.equal(r.fell.length, 0); assert(kinds(r.events).indexOf('practice') >= 0); assert(s.b['5,2,5'] && s.b['5,1,5'].t === 'H', 'the hay only smoked');
    s.today.fired = false; put(s, 'H', 5, 3, 5); put(s, 'G', 5, 4, 5); assert.equal(R.fire(s).fell.length, 2, 'the second fire is real');
  } finally { C.practiceFirstFire = false; }
});
test('chaff lands like hay, brings the sand in a little, and burns on a fire night', function () {
  var s = kid(8); s.fires = 1; var a = R.addItem(s, { kind: 'straw', material: 'chaff' }, rng(5));
  assert(a.ok && a.material === 'chaff' && a.hay.length === 1, 'one chaff block landed');
  var k = a.hay[0]; assert.equal(s.b[k].t, 'H'); assert.equal(s.b[k].m, 'chaff');
  assert.equal(R.MATERIALS.indexOf('chaff') >= 0, true);
  var r = R.fire(s); assert(r.fell.indexOf(k) >= 0 || !s.b[k], 'the chaff burned');
});
test('at most 8 blocks fall in one fire at age 6, and (age 6 only) the next fire cannot break the home again', function () {
  var s = kid(6); for (var z = 3; z <= 10; z++) { put(s, 'S', 5, 0, z); put(s, 'H', 5, 1, z); put(s, 'G', 5, 2, z); }
  assert(R.fire(s).fell.length <= 8);
  var t = kid(6); home(t); R.checkMiles(t); put(t, 'H', 3, 0, 6);
  var f1 = R.fire(t); assert(f1.fell.length > 0 && t.homeBroken && t.mercy, 'the first fire broke the home');
  put(t, 'S', 4, 0, 6); put(t, 'S', 4, 1, 6); R.checkMiles(t); assert(!t.homeBroken, 'mended');
  t.today.fired = false; put(t, 'H', 3, 0, 7); var f2 = R.fire(t);
  assert.equal(f2.fell.length, 0); assert(kinds(f2.events).indexOf('mercy') >= 0); assert(!t.homeBroken);
});
test('a fire never leaves blocks hanging in the air, even when it is limited', function () {
  var s = kid(6); for (var x = 4; x <= 12; x++) { put(s, 'S', x, 0, 5); put(s, 'S', x, 1, 5); }
  [5, 8, 11].forEach(function (x) { put(s, 'H', x, 2, 5); for (var y = 3; y < 8; y++) put(s, 'G', x, y, 5); });
  var r = R.fire(s); assert(r.fell.length <= 8, 'limit kept: ' + r.fell.length); assert(r.smoked >= 1);
  var held = R.stands(s, function () { return true; });
  Object.keys(s.b).forEach(function (k) { assert(held[k] != null, k + ' is hanging in the air'); });
  assert.equal(R.summary(s).onSand, 0, 'nothing counted as on sand');
});
test('the next day decides: the same hard moment again (or more) puts its pieces in danger; fewer lets them be propped up', function () {
  var s = kid(8); s.fires = 1; put(s, 'S', 5, 0, 5); put(s, 'S', 6, 0, 5);
  var a = R.addItem(s, { kind: 'straw', moment: 'disobeyed', material: 'wood' }, rng(1)), k = a.hay[0];
  assert.equal(s.b[k].mo, 'disobeyed'); assert.equal(R.weakState(s, k), 'new');
  R.nextDay(s); assert.equal(R.weakState(s, k), 'new', 'still waiting for how today goes');
  R.addItem(s, { kind: 'straw', moment: 'disobeyed', material: 'wood' }, rng(2));   // disobeyed again the next day
  R.nextDay(s); assert.equal(R.weakState(s, k), 'danger', 'same again: danger');
  assert.equal(R.crackLevel(s, k), 3);
  var t = kid(8); put(t, 'S', 5, 0, 5); var b = R.addItem(t, { kind: 'straw', moment: 'disobeyed', material: 'wood' }, rng(1)), q = b.hay[0];
  R.nextDay(t); R.addItem(t, { kind: 'straw', moment: 'grumpy', material: 'stubble' }, rng(3));   // a different area does not count against it
  R.nextDay(t); assert.equal(R.weakState(t, q), 'better', 'less of it: getting better');
});
test('sorry stops the sand; sorry plus getting better lets the child prop it up with silver; a propped piece leaves a brace and nothing falls', function () {
  C.rock.start = 9; try {
    var s = kid(8), c = C.plot >> 1; s.fires = 1; s.tray.S = 1; var h0 = R.rockHalf(s);
    put(s, 'S', c, 0, c); var a = R.addItem(s, { kind: 'straw', moment: 'rude', material: 'hay' }, rng(1)), k = a.hay[0];
    assert.equal(R.rockHalf(s), h0 - 1, 'sand while it waits');
    assert.equal(R.canProp(s, k), 'sorryFirst');
    assert(R.sorry(s, k).ok); assert.equal(R.rockHalf(s), h0, 'sorry to Jesus: the sand blows away');
    assert.equal(R.canProp(s, k), 'sorryFirst', 'sorry to the person too');
    assert(R.sorry(s, k, 'them').ok);
    assert.equal(R.canProp(s, k), 'wait', 'wait and see how tomorrow goes');
    R.nextDay(s); R.nextDay(s); assert.equal(R.weakState(s, k), 'better');
    var p = R.un(k); put(s, 'G', p[0], p[1] + 1, p[2]); put(s, 'G', p[0], p[1] + 2, p[2]);
    assert(R.prop(s, k).ok); assert.equal(s.tray.S, 0, 'the brace cost one silver');
    assert.equal(Object.keys(R.fallSets(s).fire).length, 0, 'nothing leans on a propped piece');
    var f = R.fire(s); assert.equal(f.fell.length, 0, 'nothing fell'); assert.equal(s.b[k].t, 'Q', 'a silver brace is left');
    s.tray.M = ['p']; var fb = R.fillBrace(s, 'M', k); assert(fb.ok && s.b[k].t === 'M', 'the brace is filled with a gem');
  } finally { C.rock.start = 12; }
});
test('mould spreads from a piece left a whole day with no sorry to Jesus, one good block a night; sorry stops it; made right heals it', function () {
  var s = kid(8); put(s, 'S', 5, 0, 5); put(s, 'S', 6, 0, 5); put(s, 'G', 6, 1, 5); s.b['5,1,5'] = { t: 'H', m: 'chaff', mo: 'rude', d: s.day };
  assert.equal(R.nextDay(s).spread.length, 0, 'a whole day to say sorry first'); var a = R.nextDay(s); assert.equal(a.spread.length, 1, 'one good block caught it'); assert.equal(a.spread[0], '5,0,5', 'the block under it first');
  var k = a.spread[0]; assert.equal(s.b[k].t, 'H'); assert.equal(s.b[k].mo, 'rude'); assert.deepEqual(s.b[k].inf, { t: 'S' });
  var b2 = R.nextDay(s); assert.equal(b2.spread.length, 1, 'still no sorry: it spreads again'); assert(b2.spread.indexOf(k) < 0);
  var rows = R.heartList(s).filter(function (r) { return r.area === 'rude'; }); assert.equal(rows.reduce(function (n, r) { return n + r.keys.length; }, 0), 3); assert.equal(rows.reduce(function (n, r) { return n + r.spread; }, 0), 2);
  assert.equal(R.sorryArea(s, 'rude', 'jesus').n, 3); var c = R.nextDay(s); assert.equal(c.spread.length, 0, 'sorry to Jesus stops the spread');
  assert(R.heartList(s).every(function (r) { return r.jesus && !r.them; }));
  var f = R.forgive(s, k); assert(f.ok && f.healed && s.b[k].t === 'S', 'made right: the silver is silver again');
  var t = kid(8); put(t, 'P', 5, 0, 5); put(t, 'X', 6, 0, 5); t.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'fight', d: t.day };
  assert.equal(R.nextDay(t).spread.length, 0, 'pearls and treasure never take it');
});
test('mould is gentler at age 6 (two whole days) and every age is warned the day it will spread (heart round 1)', function () {
  var s = kid(6); put(s, 'S', 5, 0, 5); s.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: s.day };
  assert.equal(R.mouldSoon(s).length, 0, 'no warning on the day it lands');
  assert.equal(R.nextDay(s).spread.length, 0); assert.equal(R.mouldSoon(s).length, 0, 'age 6: still no warning after one day');
  assert.equal(R.nextDay(s).spread.length, 0, 'age 6: no spread after one whole day'); assert.equal(R.mouldSoon(s).length, 1, 'warned the day it will spread');
  assert.equal(R.nextDay(s).spread.length, 1, 'age 6: spreads after two whole days');
  var e = kid(8); put(e, 'S', 5, 0, 5); e.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: e.day };
  R.nextDay(e); assert.equal(R.mouldSoon(e).length, 1, 'age 8: warned on the next day'); R.sorryArea(e, 'rude', 'jesus');
  assert.equal(R.mouldSoon(e).length, 0, 'sorry to Jesus clears the warning'); assert.equal(R.nextDay(e).spread.length, 0);
  var n = kid(8); put(n, 'P', 5, 0, 5); n.b['5,1,5'] = { t: 'H', m: 'hay', mo: 'rude', d: n.day }; R.nextDay(n);
  assert.equal(R.mouldSoon(n).length, 0, 'no warning when nothing good is touching');
});
test('the heart list puts danger first and ticks each sorry for the whole moment', function () {
  var s = kid(8); put(s, 'S', 4, 0, 4); put(s, 'S', 9, 0, 9);
  s.b['4,1,4'] = { t: 'H', m: 'wood', mo: 'fight', d: s.day - 3 }; s.b['9,1,9'] = { t: 'H', m: 'hay', mo: 'listen', d: s.day - 3 };
  s.log = {}; s.log[s.day - 1] = { fight: 1 }; s.log[s.day - 2] = { fight: 1, listen: 1 };
  var rows = R.heartList(s); assert.deepEqual(rows.map(function (r) { return r.area + ':' + r.state; }), ['fight:danger', 'listen:better']);
  R.sorryArea(s, 'listen', 'jesus'); R.sorryArea(s, 'listen', 'them'); s.tray.S = 3;
  assert.equal(R.propArea(s, 'listen').n, 1); assert.equal(R.propArea(s, 'fight').why, 'sorryFirst');
  var m = R.forgiveArea(s, 'fight'); assert(m.ok && s.b['4,1,4'].t === 'P');
});
test('danger pieces burn past the limit, and part of what falls is lost for good', function () {
  var s = kid(8); s.fires = 1; var c = 8;
  for (var x = c; x < c + 3; x++) { put(s, 'S', x, 0, 5); }
  put(s, 'H', c + 1, 1, 5); s.b[R.key(c + 1, 1, 5)].mo = 'fight'; s.b[R.key(c + 1, 1, 5)].d = s.day - 3;
  for (var y = 2; y < 8; y++) put(s, 'G', c + 1, y, 5);
  s.log = {}; s.log[s.day - 1] = { fight: 2 }; s.log[s.day - 2] = { fight: 1 };
  assert.equal(R.weakState(s, R.key(c + 1, 1, 5)), 'danger');
  C.maxFall[8] = 2; try { var f = R.fire(s); assert(f.burned.length === 1 && f.fell.length >= 6, 'it burned past the limit'); } finally { C.maxFall[8] = 20; }
  assert.equal(f.lost, Math.floor(f.fell.length / 2), 'every second fallen block is lost at age 8');
  assert.equal(s.fallen.length, f.fell.length - f.lost);
});
test('picking up never leaves a beam without a post', function () {
  var t = kid(); put(t, 'S', 4, 0, 5); put(t, 'S', 4, 1, 5); put(t, 'S', 9, 0, 5); put(t, 'S', 9, 1, 5);
  for (var x = 5; x <= 8; x++) put(t, 'S', x, 1, 5);
  assert(R.pickUp(t, '6,1,5').ok, 'the middle of a beam held at both ends can come out');
  assert.equal(R.pickUp(t, '9,1,5').why, 'holding', 'the post holds the rest of the beam');
});
test('fallen good blocks give their rock point back, so laying them again does not count twice', function () {
  C.rock.start = 9; try { var s = kid(8), c = C.plot >> 1; s.tray.G = 20; for (var i = 0; i < 5; i++) R.place(s, 'G', c, i, c);
    var p0 = s.rockPts; put(s, 'H', c + 1, 0, c); s.b[R.key(c, 0, c)].t = 'S';
    s.b[R.key(c, 1, c)] = { t: 'H', d: 1 }; var lost = R.fire(s).fell.length; assert(lost > 0);
    assert.equal(s.rockPts, p0 - lost - 0, 'one point back for each fallen good block'); } finally { C.rock.start = 12; }
});
test('a finished plan is built again somewhere new; an unknown plan in a save is put away', function () {
  var s = kid(); s.plans.owned.push('cottage'); R.usePlan(s, 'cottage', 6, 6);
  R.planCells('cottage').forEach(function (q) { if (q[3] === 'd') return; put(s, q[3] || 'S', 6 + q[0], q[1], 6 + q[2]); }); R.checkMiles(s);
  var sp = R.planSpot(s, 'cottage', 8, 8); assert(sp.x0 !== 6 || sp.z0 !== 6, 'not on top of the finished one');
  s.plans.active = { id: 'palace', x0: 1, z0: 1 }; assert.equal(R.planStatus(s), null); assert.equal(s.plans.active, null);
});
test('28 Dec 2026: a weak block lands on top of a wall that was built, never on the ground, and they spread out', function () {
  for (var seed = 1; seed <= 20; seed++) {
    var s = kid(12); home(s); R.checkMiles(s); put(s, 'G', 15, 0, 15); put(s, 'H', 20, 0, 20); var r = rng(seed), at = [];
    for (var i = 0; i < 6; i++) { var k = R.landHay(s, 1, r, 'wood')[0], p = R.un(k); assert(R.isWall(s, p[0], p[2]) && p[1] === 3, 'on top of a wall: ' + k); at.push(p); }
    at.slice(0, 4).forEach(function (a, i) { at.slice(0, i).forEach(function (b) { assert(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[2] - b[2])) >= 2, 'spread out'); }); });
  }
});
test('28 Dec 2026: when every wall has a weak block, the next goes on another good block, never on a weak one', function () {
  var s = kid(); put(s, 'S', 6, 0, 6); put(s, 'S', 6, 1, 6); put(s, 'G', 10, 0, 10); var r = rng(3);
  assert.equal(R.landHay(s, 1, r)[0], '6,2,6'); assert.equal(R.landHay(s, 1, r)[0], '10,1,10');
  var p = R.un(R.landHay(s, 1, r)[0]); assert.equal(p[1], 0, 'then the bare rock');
});
test('28 Dec 2026: an old pile moves up onto the walls once; good blocks stay, nothing is lost or falls', function () {
  var s = kid(12); home(s); R.checkMiles(s); var r = rng(2);
  [[15, 0, 15], [15, 1, 15], [15, 2, 15], [16, 0, 15], [18, 0, 18]].forEach(function (p, i) { put(s, 'H', p[0], p[1], p[2]); s.b[key(p[0], p[1], p[2])].mo = 'rude'; s.b[key(p[0], p[1], p[2])].so = i + 1; });
  put(s, 'G', 18, 1, 18);   // a good block rests on this weak one: it stays
  s.b['4,1,5'].t = 'H'; s.b['4,1,5'].inf = { t: 'S' };   // the mould spread to this one: it is part of the wall
  var good = Object.keys(s.b).filter(function (k) { return s.b[k].t !== 'H'; }).sort().join(), n = Object.keys(s.b).length;
  var moved = R.respreadHay(s, r); assert.equal(moved.length, 4);
  assert.equal(Object.keys(s.b).filter(function (k) { return s.b[k].t !== 'H'; }).sort().join(), good, 'good blocks stay put'); assert.equal(Object.keys(s.b).length, n);
  moved.forEach(function (m) { var p = R.un(m[1]); assert(R.isWall(s, p[0], p[2])); assert(s.b[m[1]].so && s.b[m[1]].mo === 'rude', 'its sorry comes too'); });
  assert(s.b['18,0,18'] && s.b['4,1,5'].inf); assert.equal(R.respreadHay(s, r).length, 0, 'only once');
  var e = kid(); put(e, 'H', 9, 0, 9); assert.equal(R.respreadHay(e, r).length, 0); assert(e.b['9,0,9'], 'no walls: left alone');
});
test('28 Dec 2026: weak blocks side by side on one wall spread along the walls, and a closed home stays closed', function () {
  var s = kid(), r = rng(3); walls(s, 'S', true); put(s, 'D', DOOR[0], 0, DOOR[1]);
  [4, 5, 6, 7, 8, 9].forEach(function (z) { put(s, 'H', 4, 2, z); });
  var pairs = function () { var h = Object.keys(s.b).filter(function (k) { return s.b[k].t === 'H'; }).map(R.un), n = 0; h.forEach(function (a, i) { h.slice(i + 1).forEach(function (b) { if (Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[2] - b[2]) <= 1) n++; }); }); return n; };
  assert.equal(pairs(), 5); R.respreadHay(s, r); assert(pairs() <= 1, 'spread out: ' + pairs()); assert.equal(Object.keys(s.b).filter(function (k) { return s.b[k].t === 'H'; }).length, 6);
  var c = kid(); home(c); c.b['4,1,5'].t = 'H'; delete c.b['4,2,5']; put(c, 'H', 4, 2, 5); put(c, 'H', 5, 3, 5); var hn = function () { var h = R.house(c); return !!(h.room && h.room.home); }; assert(hn()); R.respreadHay(c, r); assert(hn(), 'still a home');
});
test('28 Dec 2026: each building visit has its own minutes', function () {
  var s = kid(), was = C.buildSecs; try {
    assert.equal(R.startVisit(s, 'a-1', 3), 180); for (var i = 0; i < 20; i++) R.spendBuild(s, 10); assert.equal(R.buildLeft(s), 0);
    assert.equal(R.startVisit(s, 'a-1', 3), 0, 'the same visit does not start again'); assert.equal(R.startVisit(s, 'a-2', 5), 300, 'the next visit does');
  } finally { C.buildSecs = was; }
});
test('plans: bought with gold, silver and gems, put on the plot, and finished by filling the outline', function () {
  var s = kid(); assert.equal(R.buyPlan(s, 'cottage').why, 'cost'); s.tray.S = 6;
  assert(R.buyPlan(s, 'cottage').ok); assert.equal(s.tray.S, 2); assert.equal(R.buyPlan(s, 'cottage').why, 'owned');
  assert.equal(R.usePlan(s, 'tower', 5, 5).why, 'notOwned'); assert.equal(R.usePlan(s, 'cottage', C.plot - 2, 5).why, 'noFit');
  assert(R.usePlan(s, 'cottage', 6, 6).ok); var st = R.planStatus(s); assert.equal(st.total, 76, '74 blocks and a door (2 cells)'); assert.equal(st.filled, 0);
  R.planCells('cottage').forEach(function (q) { if (q[3] === 'd') return; put(s, q[3] || 'S', 6 + q[0], q[1], 6 + q[2]); });
  var ev = kinds(R.checkMiles(s)); assert(ev.indexOf('planDone:cottage') >= 0, ev.join()); assert(ev.indexOf('mile:home') >= 0, 'a finished cottage is a home');
  assert(R.planStatus(s).done); assert.deepEqual(kinds(R.checkMiles(s)).filter(function (e) { return /plan/.test(e); }), [], 'celebrated once');
  // 9 Dec 2026: a second round counts again (sticker and chest), and only once
  var st0 = s.stickers.length; assert(R.usePlan(s, 'cottage', 16, 6).ok, 'build it again'); assert.equal(s.plans.active.round, 2);
  R.planCells('cottage').forEach(function (q) { if (q[3] === 'd') return; put(s, q[3] || 'S', 16 + q[0], q[1], 6 + q[2]); });
  var ev2 = R.checkMiles(s).filter(function (e) { return e.kind === 'planDone'; }); assert(ev2.length === 1 && ev2[0].round === 2, 'second round finished');
  assert.equal(s.stickers.length, st0 + 1); assert.deepEqual(kinds(R.checkMiles(s)).filter(function (e) { return /plan/.test(e); }), [], 'round 2 celebrated once');
  delete s.plans.active.fin; delete s.plans.active.round; assert.deepEqual(kinds(R.checkMiles(s)).filter(function (e) { return /plan/.test(e); }), [], 'a plan finished before the update is not counted twice');
  R.CONFIG.plans.forEach(function (p) { var cs = R.planCells(p.id); assert(cs.length > 50, p.id); assert(cs.every(function (q) { return q[1] < C.maxY; }), p.id + ' fits under the sky');
    var t = kid(); t.plans.owned.push(p.id); var sp = R.planSpot(t, p.id, C.plot >> 1, C.plot >> 1); assert(R.usePlan(t, p.id, sp.x0, sp.z0).ok, p.id + ' fits on the plot');
    cs.forEach(function (q) { if (q[3] === 'd') return; put(t, q[3] || 'S', sp.x0 + q[0], q[1], sp.z0 + q[2]); });
    assert(R.planStatus(t).done, p.id + ' can be finished'); var f = R.fallSets(t).fire; assert.equal(Object.keys(f).length, 0, p.id + ' stands by itself');
    var held = R.stands(t, function () { return true; }); assert(Object.keys(t.b).every(function (k) { return held[k] != null; }), p.id + ': every block within reach of a post'); });
});
test('round 2: a door made from any 2 pieces; a door tapped high on a wall goes to its foot', function () {
  var s = kid(); s.tray.M = ['k', 'j']; assert(R.make(s, 'D').ok, 'two gems make a door'); assert.equal(s.tray.M.length, 0);
  s.tray.S = 1; s.tray.G = 1; assert(R.make(s, 'D').ok, 'silver and gold'); assert.equal(s.tray.S + s.tray.G, 0);
  put(s, 'S', 7, 0, 4); put(s, 'S', 7, 1, 4); put(s, 'S', 7, 2, 4);
  assert(R.swapIn(s, 'D', 7, 1, 4).ok); assert.equal(s.b['7,0,4'].t, 'D'); assert.equal(s.b['7,1,4'].t, 'd'); assert.equal(s.b['7,2,4'].t, 'S');
});
test('round 2: a plan never puts its door where a block already is; a pearl can make way for a door', function () {
  var s = kid(); s.plans.owned.push('cottage'); var c = C.plot >> 1;
  for (var x = 0; x < C.plot; x++) for (var z = 0; z < C.plot; z++) if ((x + z) % 2 === 0 && z % 6 === 0) put(s, 'P', x, 0, z);
  var sp = R.planSpot(s, 'cottage', c, c); R.usePlan(s, 'cottage', sp.x0, sp.z0);
  var door = R.planStatus(s).missing.filter(function (m) { return m.door; }); assert.equal(door.length, 2);
  door.forEach(function (m) { assert(!s.b[m.key], 'door square is free'); });
  var t = kid(); put(t, 'P', 5, 0, 5); put(t, 'S', 5, 1, 5); t.tray.D = 1; assert(R.swapIn(t, 'D', 5, 0, 5).ok); assert.equal(t.tray.P, 1);
});
test('round 3: a piece that smoked twice burns at the next fire; the practice fire waits for hay; sand stays while hay waits', function () {
  var s = kid(6); for (var x = 4; x <= 12; x++) put(s, 'S', x, 0, 5);
  put(s, 'H', 8, 1, 5); for (var y = 2; y < 8; y++) put(s, 'G', 8, y, 5);   // 6 on one hay: within the age-6 limit
  put(s, 'G', 8, 2, 6); put(s, 'G', 8, 2, 4); put(s, 'G', 7, 2, 5); put(s, 'G', 9, 2, 5);   // ...and more resting beside it: over the limit
  var r1 = R.fire(s); assert.equal(r1.smoked, 1, 'first smoke'); s.today.fired = false; var r2 = R.fire(s); assert.equal(r2.smoked, 1, 'second smoke');
  s.today.fired = false; var r3 = R.fire(s); assert.equal(r3.smoked, 0, 'third time it burns'); assert(r3.fell.length > 6);
  var t = kid(8); assert.equal(R.fire(t).fell.length, 0); assert(!t.fires, 'a fire with no hay is not the practice one');
  C.rock.start = 9; try { var u = kid(8), h0 = R.rockHalf(u); var a = R.addItem(u, { kind: 'straw', material: 'stubble' }, rng(2));
    assert.equal(R.rockHalf(u), h0 - 1, 'a strip of sand while it waits'); assert(a.events.some(function (e) { return e.kind === 'sandCame'; }));
    var f = R.forgive(u, a.hay[0]); assert.equal(R.rockHalf(u), h0, 'put right: the sand blows away'); assert(f.events.some(function (e) { return e.kind === 'rockGrew'; }));
  } finally { C.rock.start = 12; }
});
test('round 3: the morning minute counts each kind of piece from today', function () {
  var s = kid(); s.tray.G = 30; R.addItem(s, { kind: 'silver' }); assert.equal(R.todayLeftKind(s, 'S'), 4); assert.equal(R.todayLeftKind(s, 'G'), 0, 'old gold is not today\'s');
  R.place(s, 'S', 6, 0, 6); assert.equal(R.todayLeftKind(s, 'S'), 3);
});
test('round 4: a pick-up or door swap never shrinks the rock, even while hay waits; the sand story is never lost', function () {
  C.rock.start = 9; try {
    var s = kid(8); s.rockPts = 124; s.tray.S = 5; R.place(s, 'S', 8, 0, 8); R.addItem(s, { kind: 'straw', material: 'stubble' }, rng(1));
    var h = R.rockHalf(s); R.pickUp(s, '8,0,8'); assert.equal(R.rockHalf(s), h, 'pick-up while hay waits');
    var t = kid(8); t.rockPts = 120; put(t, 'S', 8, 0, 8); put(t, 'S', 8, 1, 8); t.tray.D = 1; var h2 = R.rockHalf(t);
    var r = R.swapIn(t, 'D', 8, 0, 8); assert(r.ok); assert.equal(R.rockHalf(t), h2, 'door swap'); assert(!r.events.some(function (e) { return e.kind === 'sandCame'; }));
    var u = kid(8); u.rockPts = 0; put(u, 'S', C.plot >> 1, 0, 6); var a = R.addItem(u, { kind: 'straw', material: 'wood' }, rng(3));
    if (u.toldSand) assert(a.events.some(function (e) { return e.kind === 'sandLesson'; }), 'the story is told when it is used up');
  } finally { C.rock.start = 12; }
});
test('round 4: blocks laid on the rock stay on the rock when sand drifts over; hay never lands under a roof', function () {
  C.rock.start = 9; try { var s = kid(8), c = C.plot >> 1, e = c - 9; s.tray.S = 20;
    assert.equal(R.ground(s, e, c), 'rock'); assert(R.place(s, 'S', e, 0, c).ok); assert(R.place(s, 'S', e, 1, c).ok);
    R.addItem(s, { kind: 'straw', material: 'wood' }, rng(4)); assert.equal(R.ground(s, e, c), 'sand', 'sand drifted over');
    s.toldSand = 1; var st = R.storm(s); assert.equal(st.fell.length, 0, 'what stood on the rock is still here');
  } finally { C.rock.start = 12; }
  var t = kid(8); home(t); R.checkMiles(t); var r = rng(8);
  for (var i = 0; i < 60; i++) { var k = R.landHay(t, 1, r, 'hay')[0]; var p = R.un(k); assert(!(p[0] > 4 && p[0] < 9 && p[2] > 4 && p[2] < 9 && p[1] < 2), 'not inside the room: ' + k); delete t.b[k]; }
});
test('plans never cost gold (Joel, 27 Nov): gold is kept for building', function () {
  R.CONFIG.plans.forEach(function (p) { assert(!p.cost.G, p.id + ' costs gold'); assert(Object.keys(p.cost).every(function (k) { return k === 'S' || k === 'M'; }), p.id); });
  var s = kid(); s.tray.G = 50; assert.equal(R.buyPlan(s, 'castle').why, 'cost', 'gold alone buys nothing');
});
test('the first block on sand brings the rock-and-sand lesson, once', function () {
  var s = kid(); give(s, 'S', 2);
  assert.deepEqual(kinds(R.place(s, 'S', 0, 0, 0).events), ['sandLesson']); assert.equal(s.toldSand, 1);
  assert.deepEqual(kinds(R.place(s, 'S', 1, 0, 0).events), []);
});
test('make: a door from 2 silver, a window from a gem, a bed from 2 silver and a gem, a lamp from gold', function () {
  var s = kid(); give(s, 'S', 4); s.tray.M = ['j', 'p']; give(s, 'G', 1);
  assert(R.make(s, 'D').ok); assert.equal(s.tray.S, 2); assert.equal(s.tray.D, 1);
  assert(R.make(s, 'B').ok); assert.equal(s.tray.S, 0); assert.deepEqual(s.tray.M, ['p']);
  assert(R.make(s, 'W').ok); assert(R.make(s, 'L').ok); assert.equal(R.make(s, 'T').why, 'cost');
});

/* ---------- pieces from real life ---------- */
test('each good act gives 4 blocks, inside the daily caps (gold 1, silver 2, gems 6)', function () {
  var s = kid();
  assert(R.addItem(s, { kind: 'gold' }).ok); assert.equal(R.addItem(s, { kind: 'gold' }).why, 'cap'); assert.equal(s.tray.G, 4);
  assert(R.addItem(s, { kind: 'gold', practice: true }).ok, 'practice gold is already limited by the app');
  assert(R.addItem(s, { kind: 'gold', from: 'prayer' }).ok); assert.equal(s.tray.G, 12);
  R.addItem(s, { kind: 'silver' }); R.addItem(s, { kind: 'silver' }); assert.equal(R.addItem(s, { kind: 'silver' }).why, 'cap'); assert.equal(s.tray.S, 8);
  for (var i = 0; i < 6; i++) assert(R.addItem(s, { kind: 'gem', fruit: 'k' }).ok);
  assert.equal(R.addItem(s, { kind: 'gem', fruit: 'k' }).why, 'cap'); assert.equal(s.tray.M.length, 24); assert.equal(s.tray.M[0], 'k');
  assert(R.addItem(s, { kind: 'gem', from: 'goal', fruit: 'zz' }).ok); assert.equal(s.tray.M[24], 'l', 'an unknown fruit becomes love');
  R.nextDay(s); assert(R.addItem(s, { kind: 'gold' }).ok, 'caps reset next day');
  assert.equal(R.addItem(s, { kind: 'night' }).why, 'ignored');
});
test('hay a day is capped by age (2 at 6, 3 at 8 and 12)', function () {
  [[6, 2], [8, 3], [12, 3]].forEach(function (p) {
    var s = kid(p[0]), r = rng(3), n = 0;
    for (var i = 0; i < 5; i++) if (R.addItem(s, { kind: 'straw' }, r).ok) n++;
    assert.equal(n, p[1], 'age ' + p[0]);
  });
});
test('treasure stones (giving): game gift 1, real-life 2; a rebuild pack brings fallen blocks back', function () {
  var s = kid(); R.addItem(s, { kind: 'treasure', n: 1 }); R.addItem(s, { kind: 'treasure', n: 2 }); assert.equal(s.tray.X, 3);
  s.fallen = [{ t: 'G' }, { t: 'M', f: 'j' }, { t: 'S' }];
  assert.equal(R.addItem(s, { kind: 'rebuild', n: 2 }).moved, 2); assert.equal(s.tray.G, 1); assert.deepEqual(s.tray.M, ['j']); assert.equal(s.fallen.length, 1);
});

/* ---------- hay ---------- */
test('hay lands on a wall (two high or more), never on a door or window', function () {
  var s = kid(); put(s, 'S', 4, 0, 4); put(s, 'S', 4, 1, 4); put(s, 'S', 5, 0, 4); put(s, 'W', 6, 0, 4); put(s, 'D', 7, 0, 4);
  var k = R.landHay(s, 1, rng(9))[0]; assert.equal(k, '4,2,4');
  var s2 = kid(); var k2 = R.landHay(s2, 1, rng(1))[0]; var p = R.un(k2);
  assert.equal(p[1], 0); assert.equal(R.ground(s2, p[0], p[2]), 'rock', 'with nothing built it lands on the bare rock');
});
test('hay put right becomes a pearl in the same place; a few a day; one fallen block comes back', function () {
  var s = kid(6); ['1', '2', '3'].forEach(function (z) { put(s, 'H', 4, 0, +z + 3); }); s.fallen = [{ t: 'G' }];
  var r = R.forgive(s, '4,0,4'); assert(r.ok); assert.equal(r.back, 1); assert.equal(s.b['4,0,4'].t, 'P'); assert.equal(s.tray.G, 1);
  assert(R.forgive(s, '4,0,5').ok); assert.equal(R.forgive(s, '4,0,6').why, 'cap', 'age 6: 2 a day');
  assert.equal(R.forgive(s, '4,0,4').why, 'notHay');
  R.nextDay(s); assert(R.forgive(s, '4,0,6').ok);
});

/* ---------- what falls ---------- */
test('fire: everything stacked on hay falls, and hay knocks the block beside it', function () {
  var s = kid(); put(s, 'S', 5, 0, 5); put(s, 'H', 5, 1, 5); put(s, 'G', 5, 2, 5); put(s, 'G', 5, 3, 5); put(s, 'S', 6, 1, 5); put(s, 'S', 6, 0, 5);
  var f = R.fallSets(s).fire;
  assert(f['5,2,5'] && f['5,3,5'], 'above the hay'); assert(f['6,1,5'], 'beside the hay'); assert(!f['5,0,5'] && !f['6,0,5'], 'below stands');
});
test('fire: pearls, treasure and furniture beside hay stand firm', function () {
  var s = kid(); put(s, 'H', 5, 0, 5); put(s, 'P', 6, 0, 5); put(s, 'X', 4, 0, 5); put(s, 'T', 5, 0, 6);
  assert.deepEqual(keys(R.fallSets(s).fire), []);
});
test('fire: the cave-in rule (3 steps from a block that sits on the ground)', function () {
  var s = kid(); put(s, 'S', 2, 0, 5); put(s, 'S', 2, 1, 5);
  for (var x = 3; x <= 5; x++) put(s, 'S', x, 1, 5);   // reaches 3 steps out from the post at x=2
  assert.deepEqual(keys(R.fallSets(s).fire), [], 'stands with no hay');
  put(s, 'S', 6, 0, 5); put(s, 'H', 6, 1, 5); put(s, 'S', 6, 2, 5);   // hay under the far end
  var f = R.fallSets(s).fire;
  assert(f['6,2,5'], 'on the hay'); assert(f['5,1,5'], 'knocked beside the hay');
  assert(!f['3,1,5'] && !f['4,1,5'], 'still within 3 steps of the post');
});
test('fire: a roof wider than 4 steps caves in when its wall burns', function () {
  var s = kid(); for (var x = 2; x <= 9; x++) put(s, 'S', x, 2, 5);
  put(s, 'S', 2, 0, 5); put(s, 'S', 2, 1, 5); put(s, 'S', 9, 0, 5); put(s, 'H', 9, 1, 5);
  var f = R.fallSets(s).fire;
  assert(f['9,2,5'] && f['8,2,5'] && f['7,2,5'], 'more than 4 steps from the good post');
  assert(!f['6,2,5'] && !f['5,2,5'] && !f['3,2,5'], 'within 4 steps it holds');
});
test('a door falls whole', function () {
  var s = kid(); put(s, 'H', 5, 0, 5); put(s, 'D', 6, 0, 5);
  var f = R.fallSets(s).fire; assert(f['6,0,5'] && f['6,1,5']);
});
test('storm: what stands only on sand washes away; what is joined to the rock stays', function () {
  var s = kid(); put(s, 'S', 0, 0, 5); put(s, 'S', 0, 1, 5); put(s, 'S', 1, 0, 7); put(s, 'S', 2, 0, 7);
  var st = R.fallSets(s).storm;
  assert(st['0,0,5'] && st['0,1,5']); assert(!st['1,0,7'], 'joined to a block on the rock');
});
test('treasure stones never burn, never fall, never wash away, and hold up what is on them', function () {
  var s = kid(); put(s, 'X', 0, 0, 5); put(s, 'S', 0, 1, 5); put(s, 'H', 5, 0, 5); put(s, 'X', 5, 1, 5); put(s, 'G', 5, 2, 5);
  var f = R.fallSets(s);
  assert(!f.storm['0,0,5'] && !f.storm['0,1,5'], 'a treasure stone holds up even on sand');
  assert(!f.fire['5,1,5'] && !f.fire['5,2,5'], 'treasure on hay stands, and so does what is on it');
  R.fire(s); R.storm(s); assert.equal(s.b['5,1,5'].t, 'X'); assert.equal(s.b['0,0,5'].t, 'X');
});
test('fire(): hay burns away, fallen blocks go to the fallen pile, the night is marked', function () {
  var s = kid(); put(s, 'S', 5, 0, 5); put(s, 'H', 5, 1, 5); put(s, 'M', 5, 2, 5, 'j');
  var r = R.fire(s); assert.deepEqual(r.burned, ['5,1,5']); assert.deepEqual(r.fell, ['5,2,5']);
  assert.deepEqual(s.fallen, [{ t: 'M', f: 'j' }]); assert(s.today.fired); assert(!s.b['5,1,5']); assert(s.b['5,0,5']);
  assert.equal(R.fire(kid()).fell.length, 0);
});

/* ---------- is it a house? ---------- */
test('the game notices a wall, a room, a door, a roof, a home, then a window and furniture', function () {
  var s = kid(); put(s, 'S', 4, 0, 4); put(s, 'S', 4, 1, 4);
  assert.deepEqual(kinds(R.checkMiles(s)), []);
  [5, 7, 8].forEach(function (x) { put(s, 'S', x, 0, 4); put(s, 'S', x, 1, 4); });
  assert.deepEqual(kinds(R.checkMiles(s)), ['mile:wall']);
  walls(s, 'S', true); assert.deepEqual(kinds(R.checkMiles(s)), [], 'a gap in the ring is not a room');
  walls(s, 'S'); assert.deepEqual(kinds(R.checkMiles(s)), ['mile:room']);
  delete s.b['6,0,4']; delete s.b['6,1,4']; put(s, 'D', 6, 0, 4); assert.deepEqual(kinds(R.checkMiles(s)), ['mile:door']);
  roof(s); assert.deepEqual(kinds(R.checkMiles(s)), ['mile:roof', 'mile:home', 'unlocked']); assert(s.unlocked);
  delete s.b['4,1,6']; put(s, 'W', 4, 1, 6); assert.deepEqual(kinds(R.checkMiles(s)), ['mile:window']);
  put(s, 'T', 5, 0, 5); put(s, 'B', 7, 0, 7); assert.deepEqual(kinds(R.checkMiles(s)), ['mile:furn']);
  assert.equal(R.level(s), 'homemaker'); assert.equal(R.nextStep(s).id, null);
});
test('a home that breaks is noticed, and mending it writes a "Mended" story', function () {
  var s = kid(); home(s); R.checkMiles(s);
  delete s.b['4,0,6']; delete s.b['4,1,6']; assert.deepEqual(kinds(R.checkMiles(s)), ['broken']);
  assert.deepEqual(kinds(R.checkMiles(s)), [], 'said once');
  put(s, 'S', 4, 0, 6); put(s, 'S', 4, 1, 6); assert.deepEqual(kinds(R.checkMiles(s)), ['mended']); assert.equal(s.mended.length, 1);
});
test('a home that stands through a fire earns a sticker (only when hay really burned)', function () {
  var s = kid(); home(s); R.checkMiles(s);
  assert.deepEqual(kinds(R.fire(s).events).filter(function (k) { return /sticker/.test(k); }), ['sticker:clean'], 'nothing to burn: the clean-fire sticker (heart round 2)'); s.stickers = [];
  s.today.fired = false; put(s, 'H', 5, 3, 5);
  assert.deepEqual(kinds(R.fire(s).events).filter(function (k) { return /sticker/.test(k); }), ['sticker:stood']); assert.equal(s.stickers.length, 1);
});

/* ---------- nights and days ---------- */
test('fire nights by age, and none before day 4 for a new child', function () {
  var s = kid(8); s.weekday = 1; assert(!R.isFireNight(s), 'day 1 is too soon');
  s.day = 4; s.weekday = 1; assert(R.isFireNight(s)); s.weekday = 2; assert(!R.isFireNight(s));
  var s6 = kid(6); s6.day = 5; s6.weekday = 2; assert(R.isFireNight(s6));
  var s12 = kid(12); s12.day = 5; s12.weekday = 0; assert(R.isFireNight(s12)); s12.weekday = 1; assert(!R.isFireNight(s12));
  var t = kid(8); t.weekday = 0; assert.equal(R.nightsToFire(t), 3, 'Sunday day 1 -> Wednesday day 4 (Monday day 2 is too soon)');
});
test('a missed fire is owed once, however many days go by', function () {
  var s = kid(8); s.day = 4; s.weekday = 1;
  for (var i = 0; i < 10; i++) R.nextDay(s);
  assert.strictEqual(s.fireOwed, true); assert(R.fireReady(s)); assert.equal(R.nightsToFire(s), 0);
  R.night(s); assert.strictEqual(s.fireOwed, false); assert(!R.fireReady(s), 'one fire, then done for the day');
});
test('storms come only after the rock-and-sand lesson, about once a fortnight, before the fire', function () {
  var s = kid(8); s.day = 4; s.weekday = 1; put(s, 'S', 0, 0, 5);
  assert(!R.stormDue(s), 'not told yet');
  s.toldSand = 4; s.day = 17; assert(!R.stormDue(s)); s.day = 18; assert(R.stormDue(s));
  s.weekday = 1; var n = R.night(s); assert(n.storm && n.fire); assert.equal(n.storm.fell.length, 1); assert.equal(s.lastStorm, 18);
  R.nextDay(s); assert(!R.stormDue(s));
});
test('put back: 12 a day, 20 when the pile is big', function () {
  var s = kid(); for (var i = 0; i < 14; i++) s.fallen.push({ t: 'S' });
  assert.equal(R.putBack(s, 99).moved, 12); assert.equal(R.putBack(s, 5).moved, 0, 'that is today\'s');
  var b = kid(); for (i = 0; i < 30; i++) b.fallen.push({ t: 'G' });
  assert.equal(R.putBack(b, 10).moved, 10); assert.equal(R.putBack(b, 99).moved, 10, '20 a day with a big pile');
});
test('state is plain JSON and survives a save', function () {
  var s = kid(); home(s); R.checkMiles(s); R.addItem(s, { kind: 'gem', fruit: 'p' });
  var t = JSON.parse(JSON.stringify(s)); assert.deepEqual(R.summary(t), R.summary(s));
});

/* ---------- a simulated child, 180 days ----------
   A simple builder: walls first (round the ring, bottom row then top), then a door, then the roof from the edges in,
   then a window, a table and a bed. Hay in the way is put right (pearl). Fallen blocks are put back each day.
   typical: gold, 2 jobs, 2 good moments a day, a hard moment about every third day, 70% of hay put right the same day.
   rough: 1 job, a good moment every second day, 2 hard moments a day, 40% put right. */
function plan() {
  var p = [];
  [0, 1].forEach(function (y) { RING.forEach(function (c) { if (c[0] === DOOR[0] && c[1] === DOOR[1]) return; p.push(['wall', c[0], y, c[1]]); }); });
  p.push(['D', DOOR[0], 0, DOOR[1]]);
  var roofC = []; for (var x = 4; x <= 9; x++) for (var z = 4; z <= 9; z++) roofC.push([x, z, Math.min(x - 4, 9 - x, z - 4, 9 - z)]);
  roofC.sort(function (a, b) { return a[2] - b[2]; }).forEach(function (c) { p.push(['wall', c[0], 2, c[1]]); });
  return p;
}
function simulate(age, kind, seed, days) {
  var s = R.fresh(age, 1), r = rng(seed), P = plan(), firstHome = null, worst = { fallen: 0 }, fires = 0, fell = 0;
  for (var d = 0; d < days; d++) {
    var items = [{ kind: 'gold' }, { kind: 'silver' }];
    if (kind === 'typical') { items.push({ kind: 'silver' }, { kind: 'gem', fruit: 'k' }, { kind: 'gem', fruit: 'j' }); if (r() < 0.33) items.push({ kind: 'straw' }); }
    else { if (r() < 0.5) items.push({ kind: 'gem', fruit: 'p' }); items.push({ kind: 'straw' }, { kind: 'straw' }); items.shift(); }
    items.forEach(function (it) { R.addItem(s, it, r); });
    R.putBack(s, 99);
    Object.keys(s.b).forEach(function (k) { if (s.b[k].t === 'H' && r() < (kind === 'typical' ? 0.7 : 0.4)) R.forgive(s, k); });   // children don't always say sorry the same day
    for (var i = 0; i < P.length; i++) {
      var t = P[i], k = key(t[1], t[2], t[3]); if (s.b[k]) continue;
      if (t[0] === 'D') { if (!s.tray.D && !R.make(s, 'D').ok) continue; R.place(s, 'D', t[1], t[2], t[3]); continue; }
      var kindToLay = ['G', 'P', 'X', 'M'].filter(function (q) { return R.count(s, q) > 0; })[0] || (s.tray.S > (s.tray.D || s.b[key(DOOR[0], 0, DOOR[1])] ? 0 : 2) ? 'S' : null);
      if (!kindToLay) break;
      R.place(s, kindToLay, t[1], t[2], t[3]);
    }
    if (firstHome == null && s.miles.home) firstHome = s.day;
    if (s.miles.home) {   // furnish once the home is there
      if (!s.miles.window && (R.count(s, 'M') || R.count(s, 'W'))) { if (!s.tray.W) R.make(s, 'W'); var wk = key(4, 1, 6); if (s.b[wk] && s.b[wk].t !== 'W' && s.b[wk].t !== 'H' && s.b[wk].t !== 'P') { R.pickUp(s, wk); R.place(s, 'W', 4, 1, 6); } }
      if (!s.miles.furn) { if (R.make(s, 'T').ok) R.place(s, 'T', 5, 0, 5); if (R.make(s, 'B').ok) R.place(s, 'B', 7, 0, 7); }
    }
    if (R.fireReady(s)) { var n = R.night(s); fires++; fell += n.fire.fell.length + (n.storm ? n.storm.fell.length : 0); }
    worst.fallen = Math.max(worst.fallen, s.fallen.length);
    R.nextDay(s);
  }
  return { s: s, firstHome: firstHome, fires: fires, fell: fell, worst: worst };
}
test('9 Dec 2026: a moment sent straight away can be taken back (✕ Not quite)', function () {
  var s = R.fresh(8, 1); s.rockPts = (R.CONFIG.rock.max - R.CONFIG.rock.start) * R.CONFIG.rock.per / 2;   // middle, so nothing is clamped
  var g = R.addItem(s, { kind: 'gem', fruit: 'k', q: 'qa' }); assert(g.ok && R.count(s, 'M') === g.gave.M);
  var u = R.addItem(s, { kind: 'unsend', q: 'qa' }); assert(u.unsent === g.gave.M && R.count(s, 'M') === 0, 'gems taken back');
  var pts = s.rockPts, h = R.addItem(s, { kind: 'straw', material: 'chaff', moment: 'rude', q: 'qb' }, function () { return 0.3; });
  assert(h.ok && h.hay.length === 1 && s.b[h.hay[0]].m === 'chaff' && s.b[h.hay[0]].q === 'qb');
  assert(s.log[s.day].rude === 1 && s.today.straw === 1);
  var u2 = R.addItem(s, { kind: 'unsend', q: 'qb' }); assert(u2.unsent === 1 && !s.b[h.hay[0]], 'chaff block taken away');
  assert(s.log[s.day].rude === 0 && s.today.straw === 0, 'the day counts go back down');
  assert(s.rockPts === pts, 'the sand it brought goes too');
  var h2 = R.addItem(s, { kind: 'straw', material: 'wood', moment: 'fight', q: 'qc' }, function () { return 0.3; }), p = R.un(h2.hay[0]);
  s.b[R.key(p[0], p[1] + 1, p[2])] = { t: 'G', d: s.day };   // something built on top of it
  var u3 = R.addItem(s, { kind: 'unsend', q: 'qc' }); assert(!u3.ok && s.b[h2.hay[0]], 'built on: it stays, nothing falls');
  assert(!R.addItem(s, { kind: 'unsend', q: 'nothing' }).ok);
});
test('180 days, typical child: the first home comes in about a week, and stays', function () {
  var homes = [];
  for (var seed = 1; seed <= 20; seed++) { var o = simulate(8, 'typical', seed, 180); homes.push(o.firstHome); assert(o.s.miles.home, 'seed ' + seed); }
  homes.sort(function (a, b) { return a - b; }); var mid = homes[10];
  console.log('     typical age 8, first home on day: median ' + mid + ', range ' + homes[0] + ' to ' + homes[homes.length - 1]);
  assert(mid >= 3 && mid <= 9, 'median first home day ' + mid);
});
test('180 days, every age, typical and rough: no stuck children, no lost blocks', function () {
  [6, 8, 12].forEach(function (age) {
    ['typical', 'rough'].forEach(function (k) {
      var o = simulate(age, k, age * 7 + k.length, 180);
      var total = Object.keys(o.s.b).length + R.trayTotal(o.s) + o.s.fallen.length;
      assert(total > 0); assert(o.s.fallen.every(function (p) { return p && p.t; }));
      assert(o.firstHome != null, 'age ' + age + ' ' + k + ' never finished a home');
      console.log('     age ' + age + ' ' + k + ': first home day ' + o.firstHome + ', fires ' + o.fires + ', blocks fallen ' + o.fell + ', biggest fallen pile ' + o.worst.fallen);
    });
  });
});

test('9 Dec 2026: gentle, normal or strong sand and rock per child', function () {
  var s = R.fresh(8, 1), h0 = R.rockHalf ? R.rockHalf(s) : null;
  s.rockPts = 300; R.setPull(s, 'strong'); assert.equal(s.rockPts, 150, 'points scaled so the rock keeps its size'); assert.equal(R.CONFIG.rock.per, 60);
  R.setPull(s, 'gentle'); assert.equal(s.rockPts, 600); assert.equal(R.CONFIG.rock.per, 240);
  R.setPull(s, 'normal'); assert.equal(s.rockPts, 300); assert.equal(R.CONFIG.rock.per, 120);
  R.setPull(s, 'nonsense'); assert.equal(R.CONFIG.rock.per, 120, 'anything else is normal');
});

function landKid(age, land) { var s = kid(age || 8); s.land = land || 0; s.rockPts = (C.rock.max + s.land - C.rock.start) * C.rock.per; return s; }
function withLand(fn) { return function () { C.land = LAND; C.rock.start = 9; try { fn(); } finally { C.land = []; C.rock.start = 12; } }; }
test('28 Dec 2026: the island grows when the rock is full size, and nothing built moves', withLand(function () {
  var s = kid(8), c = C.plot >> 1; s.tray.G = 9;
  R.place(s, 'G', c, 0, c); assert.equal(R.landOf(s), 0, 'a small rock opens nothing'); assert.equal(R.onPlot(s, -1, 5), null);
  s.rockPts = (C.rock.max - C.rock.start) * C.rock.per - 1;
  var before = JSON.stringify(s.b), r = R.place(s, 'G', c + 1, 0, c); assert.deepEqual(kinds(r.events).filter(function (k) { return /Grew/.test(k); }), ['rockGrew', 'landGrew']);
  assert.equal(R.landOf(s), 4); Object.keys(JSON.parse(before)).forEach(function (k) { assert(s.b[k], 'still there: ' + k); });
  [[-4, -4], [-4, 31], [27, -4], [27, 31]].forEach(function (q) { assert.equal(R.ground(s, q[0], q[1]), 'sand', q.join()); });
  [[-5, 5], [5, -5], [5, 32], [28, 5], [28, -2]].forEach(function (q) { assert.equal(R.onPlot(s, q[0], q[1]), null, q.join()); });
  assert.equal(R.onPlot(s, 28, c), s.unlocked ? 'bridge' : null, 'the bridge stays put');
}));
test('28 Dec 2026: a child already at full size gets the land with the next good block; a second step follows; then it stops', withLand(function () {
  var s = landKid(8, 0), c = C.plot >> 1; s.rockPts += C.rock.spare; s.tray.S = 9; assert.equal(R.summary(s).toGrow, 1); assert(R.summary(s).toLand);
  assert.deepEqual(kinds(R.place(s, 'S', c, 0, c).events).filter(function (k) { return /Grew/.test(k); }), ['landGrew']); assert.equal(s.land, 4);
  R.place(s, 'S', c, 1, c); assert.equal(s.land, 4, 'one step at a time');
  s.rockPts = (16 - C.rock.start) * C.rock.per - 1; R.place(s, 'S', c, 2, c); assert.equal(s.land, 8);
  s.rockPts = (20 - C.rock.start) * C.rock.per - 1; R.place(s, 'S', c, 3, c); assert.equal(s.land, 8); assert.equal(R.rockHalf(s), 20); assert.equal(R.summary(s).toGrow, null); assert.equal(R.summary(s).toLand, false);
  var b = R.bounds(s), n = 0, sand = 0; for (var x = b.x0; x < b.x1; x++) for (var z = b.z0; z < b.z1; z++) { n++; if (R.ground(s, x, z) === 'sand') sand++; }
  assert.equal(n, 36 * 44); [[b.x0, 5], [b.x1 - 1, 5], [5, b.z0], [5, b.z1 - 1]].forEach(function (q) { assert.equal(R.ground(s, q[0], q[1]), 'sand', 'a sand edge all round'); }); assert(sand < n / 4);
}));
test('28 Dec 2026: waiting wood or hay opens no land, and land is never taken back', withLand(function () {
  var s = landKid(8, 0), c = C.plot >> 1; s.tray.S = 5; put(s, 'S', c, 0, c); put(s, 'S', c, 1, c);
  R.addItem(s, { kind: 'straw', material: 'stubble' }, rng(4)); s.rockPts = (C.rock.max - C.rock.start) * C.rock.per; R.place(s, 'S', c + 1, 0, c); assert.equal(R.landOf(s), 0);
  var t = landKid(8, 8); t.rockPts = -9999; R.addItem(t, { kind: 'straw', material: 'wood' }, rng(4)); assert.equal(R.landOf(t), 8); assert.equal(R.onPlot(t, -8, 35), 'plot');
}));
test('28 Dec 2026: a home, a plan, the fire and pick-up all work on the new land', withLand(function () {
  var s = landKid(8, 8), i; for (var x = -7; x <= -2; x++) for (var z = -7; z <= -2; z++) { if (x === -7 || x === -2 || z === -7 || z === -2) { if (x === -5 && z === -7) put(s, 'D', x, 0, z); else { put(s, 'S', x, 0, z); put(s, 'S', x, 1, z); } } put(s, 'S', x, 2, z); }
  var h = R.house(s); assert(h.room && h.room.home, 'a home in the far corner'); assert.equal(h.room.cells.length, 16);
  s.unlocked = true; s.miles.home = 1; s.fires = 1; s.fireOwed = true; var n = Object.keys(s.b).length; R.fire(s); assert.equal(Object.keys(s.b).length, n, 'nothing burns or falls in a good home');
  C.plans.forEach(function (p) { var t = landKid(8, 8); t.plans.owned.push(p.id); var sp = R.planSpot(t, p.id, -4, 32); assert(sp.x0 >= -8 && sp.z0 >= -8 && R.usePlan(t, p.id, sp.x0, sp.z0).ok, p.id); });
  var u = landKid(8, 4); u.tray.G = 2; assert(R.place(u, 'G', -3, 0, -3).ok); assert(R.pickUp(u, '-3,0,-3').ok);
}));
test('28 Dec 2026: odd or missing land in a save is safe', withLand(function () {
  [undefined, null, 'x', -3, NaN].forEach(function (v) { var s = kid(8); s.land = v; assert.equal(R.landOf(s), 0); assert.equal(R.ground(s, 14, 14), 'rock'); });
  var s = kid(8); s.land = 99; assert.equal(R.landOf(s), 8);
}));

/* ---------- 30 Dec 2026: islands, bridges, no height limit, wobbly towers ---------- */
function openWorld(s) { s.unlocked = true; s.miles.home = 1; s.miles.window = 1; s.miles.furn = 1; s.tray.S = 99; for (var i = 0; i < 48; i++) assert(R.layBridge(s, 'S').ok); s.tray.S = 0; return s; }
test('30 Dec 2026: the bigger middle keeps every old square; the new world is far away and big', function () {
  var s = kid(); s.unlocked = true; for (var x = 32; x < 40; x++) for (var z = 10; z < 18; z++) assert.equal(R.ground(s, x, z), 'mid');
  openWorld(s); var n = 0, no = R.isleOf('world').no.reduce(function (t, r) { return t + r.w * r.d; }, 0); for (x = 70; x < 125; x++) for (z = -24; z < 60; z++) if (R.ground(s, x, z) === 'mid') n++;
  assert.equal(n, 48 * 48 - no); var cs = R.bridgeCells(R.isleOf('world')); assert.equal(cs.length, 48); assert.equal(cs[47][0] - cs[0][0], 23); cs.forEach(function (c) { assert.equal(R.ground(s, c[0], c[1]), 'bridge'); });
  assert.equal(R.ground(s, 80, 25), null, 'no building in the lake'); assert.equal(R.canPlace(s, 'S', 80, 0, 25).ok, false);
});
test('30 Dec 2026: the bridge: ready when the home is finished, 48 good blocks from the near end, a cheer every 12, then the world opens', function () {
  var s = kid(); s.tray.S = 60; assert.equal(R.bridgeSite(s), null); assert.equal(R.layBridge(s, 'S').why, 'noBridge'); assert.equal(R.isleNeeds(s, 'world'), 'locked');
  s.unlocked = true; assert.equal(R.isleNeeds(s, 'world'), 'home'); s.miles.window = 1; s.miles.furn = 1; assert.equal(R.bridgeSite(s).id, 'world');
  assert.equal(R.layBridge(s, 'T').why, 'bridgeKind'); assert.equal(R.layBridge(s, 'G').why, 'none'); assert.equal(s.tray.S, 60, 'nothing taken when it does not work');
  var parts = 0, r; for (var i = 0; i < 48; i++) { var c = R.bridgeCells(R.isleOf('world'))[i]; assert.equal(R.ground(s, c[0], c[1]), null); assert.equal(R.ground(s, 90, 10), null, 'still in the mist'); r = R.layBridge(s, 'S'); assert(r.ok); assert.equal(R.ground(s, c[0], c[1]), 'bridge', 'walk on each block as it is laid'); if (kinds(r.events).indexOf('bridgePart') >= 0) parts++; }
  assert.equal(parts, 3); assert(kinds(r.events).indexOf('isleOpen:world') >= 0); assert.equal(s.tray.S, 12); assert.equal(R.ground(s, 90, 10), 'mid'); assert.equal(s.tray.C, 1, 'a chest'); assert.equal(R.nextIsle(s), null);
  s.tray.G = 1; assert(R.place(s, 'G', 119, 0, 37).ok, 'build in the furthest corner');
});
test('30 Dec 2026: a home in the new world counts; fire leaves it standing; weak blocks never land there', function () {
  var s = openWorld(kid()); for (var x = 92; x <= 96; x++) for (var z = 8; z <= 12; z++) { if (x === 92 || x === 96 || z === 8 || z === 12) { if (x === 94 && z === 8) put(s, 'D', x, 0, z); else { put(s, 'S', x, 0, z); put(s, 'S', x, 1, z); } } put(s, 'S', x, 2, z); }
  var h = R.house(s); assert(h.room && h.room.home, 'a home'); var n = Object.keys(s.b).length; s.fires = 1; s.fireOwed = true; R.fire(s); assert.equal(Object.keys(s.b).length, n);
  for (var i = 0; i < 6; i++) R.addItem(s, { kind: 'straw', material: 'hay' }, rng(i + 1)); Object.keys(s.b).filter(function (k) { return s.b[k].t === 'H'; }).forEach(function (k) { assert(+k.split(',')[0] < C.plot, k); });
  var t = Date.now(); for (i = 0; i < 50; i++) R.house(s); var ms = (Date.now() - t) / 50; console.log('     house check: ' + ms + ' ms'); assert(ms < 8, 'quick enough for an iPad');
});
test('30 Dec 2026: old or odd saves are safe, and the new plans need the new world', function () {
  [undefined, null, {}, { world: null }, { world: { laid: 'x' } }, 7].forEach(function (v) { var s = kid(); s.unlocked = true; s.isl = v; assert.equal(R.isleOpen(s, 'world'), false); assert.equal(R.bridgeLaid(s, 'world'), 0); assert.equal(R.ground(s, 90, 10), null); });
  var s = kid(); s.tray.S = 50; for (var i = 0; i < 20; i++) s.tray.M.push('l'); assert.equal(R.buyPlan(s, 'watchtower').ok, false); openWorld(s); s.tray.S = 50; assert(R.buyPlan(s, 'watchtower').ok);
  [[74, 0], [82, 28], [110, 15], [119, 37], [95, 10]].forEach(function (c) { var sp = R.planSpot(s, 'watchtower', c[0], c[1]); assert(sp && sp.x0 >= 72 && R.usePlan(s, 'watchtower', sp.x0, sp.z0).ok, 'the plan goes in the world, clear of the lake: ' + c);
    R.planCells('watchtower').forEach(function (q) { assert.equal(R.ground(s, sp.x0 + q[0], sp.z0 + q[2]), 'mid'); }); });
  assert(Math.max.apply(null, R.planCells('watchtower').map(function (q) { return q[1]; })) >= 12);
});
test('30 Dec 2026: no height limit: a sound house goes up and up', function () {
  var s = kid(); s.tray.S = 999; for (var y = 0; y < 40; y++) for (var x = 10; x < 14; x++) for (var z = 10; z < 14; z++) if (x === 10 || x === 13 || z === 10 || z === 13) assert(R.place(s, 'S', x, y, z).ok, [x, y, z].join());
  assert.equal(R.topY(s), 40); assert.deepEqual(Object.keys(R.wobbly(s).all), []); assert.equal(Object.keys(s.b).length, 480);
});
test('30 Dec 2026: one block on one block wobbles; the bottom one never does; a wall, a doorway and posts under a roof are sound', function () {
  var s = kid(); put(s, 'S', 10, 0, 10); assert.deepEqual(keys(R.wobbly(s).all), []); s.tray.S = 9; var r = R.place(s, 'S', 10, 1, 10); assert(r.ok && r.wobbly); assert.deepEqual(kinds(r.events).filter(function (k) { return k === 'wobbly'; }), ['wobbly']);
  assert.deepEqual(keys(R.wobbly(s).all), ['10,1,10']);
  put(s, 'S', 11, 0, 10); put(s, 'S', 11, 1, 10); assert.deepEqual(keys(R.wobbly(s).all), [], 'a friend beside it makes it steady');
  var h = kid(); home(h); assert.deepEqual(keys(R.wobbly(h).all), [], 'a house');
  var p = kid(); [[5, 5], [8, 5]].forEach(function (c) { for (var y = 0; y < 4; y++) put(p, 'S', c[0], y, c[1]); }); assert.equal(keys(R.wobbly(p).all).length, 6); for (var x = 5; x <= 8; x++) put(p, 'S', x, 4, 5); assert.deepEqual(keys(R.wobbly(p).all), [], 'an arch holds its posts');
  var d = kid(); put(d, 'D', 6, 0, 6); assert.deepEqual(keys(R.wobbly(d).all), [], 'a door on its own');
  var f = kid(); put(f, 'S', 6, 0, 6); put(f, 'L', 6, 1, 6); assert.deepEqual(keys(R.wobbly(f).all), [], 'a lamp on a block');
  var g = kid(); for (var y = 0; y < 14; y++) { put(g, 'S', 5, y, 5); put(g, 'S', 6, y, 5); } var w = R.wobbly(g); assert.equal(keys(w.all).length, 12, 'two wide: steady up to 8 high'); assert(keys(w.now).length > 0);
  var hh = kid(); put(hh, 'S', 5, 0, 5); put(hh, 'S', 5, 1, 5); put(hh, 'H', 5, 2, 5); assert.deepEqual(keys(R.wobbly(hh).all), [], 'a weak piece waits for the fire');
});
test('30 Dec 2026: too tall and thin falls at once, and nothing is ever lost', function () {
  var s = kid(); s.tray.S = 9; for (var y = 0; y < 4; y++) assert(R.place(s, 'S', 10, y, 10).ok); var r = R.place(s, 'S', 10, 4, 10); assert(kinds(r.events).indexOf('toppled') >= 0);
  assert.deepEqual(keys(s.b), ['10,0,10']); assert.equal(s.fallen.length, 4); assert.equal(s.tray.S, 4); var pb = R.putBack(s, 9); assert.equal(pb.moved, 4); assert.equal(s.tray.S, 8);
});
test('30 Dec 2026: the wind only takes what the child was told about, some nights, and never leaves a block in the air', function () {
  var s = kid(); put(s, 'S', 10, 0, 10); put(s, 'S', 10, 1, 10); R.nextDay(s); assert.equal(keys(s.b).length, 2, 'not told yet'); assert(!s.blew);
  var fell = 0; for (var i = 0; i < 40; i++) { var t = kid(); t.day = i + 1; put(t, 'S', 10, 0, 10); put(t, 'S', 10, 1, 10); assert.equal(R.warnWobble(t).length, 1); R.nextDay(t); if (t.blew) { fell++; assert.equal(t.blew.n, 1); assert.equal(t.fallen.length, 1); assert(t.b['10,0,10']); } } assert(fell > 10 && fell < 30, 'about half: ' + fell);
  for (var q = 0; q < 300; q++) { var g = rng(q + 7), u = kid(); u.day = q; for (var n = 0; n < 40; n++) { var x = 10 + Math.floor(g() * 5), z = 10 + Math.floor(g() * 4), y = Math.floor(g() * 6); u.tray.S = 5; R.place(u, 'S', x, y, z); }
    var all = Object.keys(u.b).length + u.fallen.length; R.warnWobble(u); R.wind(u); assert.equal(Object.keys(u.b).length + u.fallen.length, all, 'every block is somewhere');
    var h = R.stands(u, function () { return true; }); Object.keys(u.b).forEach(function (k) { assert(h[k] != null, 'nothing in the air: ' + k + ' seed ' + q); }); }
});

console.log(passed + ' tests passed' + (process.exitCode ? ', SOME FAILED' : ''));
