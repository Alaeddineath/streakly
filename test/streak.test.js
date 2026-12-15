'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../streak.js');

test('dateKey uses the local calendar day', () => {
  assert.equal(S.dateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(S.dateKey(new Date(2026, 11, 31, 0, 1)), '2026-12-31');
});

test('isKey accepts only real days', () => {
  assert.ok(S.isKey('2024-02-29'));
  assert.ok(!S.isKey('2026-02-29'));
  assert.ok(!S.isKey('2026-13-01'));
  assert.ok(!S.isKey('2026-1-01'));
  assert.ok(!S.isKey(20260101));
  assert.ok(!S.isKey(null));
});

test('addDays crosses months, years, leap days and DST changes', () => {
  assert.equal(S.addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(S.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(S.addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(S.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(S.addDays('2026-03-28', 2), '2026-03-30'); // EU DST weekend
  assert.equal(S.addDays('2026-11-01', -7), '2026-10-25');
  assert.equal(S.daysBetween('2026-01-01', '2027-01-01'), 365);
});

test('weekday matches the calendar', () => {
  assert.equal(S.weekday('2026-12-15'), 2); // Tuesday
  assert.equal(S.weekday('2026-12-13'), 0); // Sunday
});

test('current streak counts back from today', () => {
  const t = '2026-12-15';
  assert.equal(S.currentStreak([], t), 0);
  assert.equal(S.currentStreak(['2026-12-13', '2026-12-14', '2026-12-15'], t), 3);
});

test('current streak stays alive when today is not ticked yet', () => {
  const t = '2026-12-15';
  assert.equal(S.currentStreak(['2026-12-13', '2026-12-14'], t), 2);
  assert.equal(S.currentStreak(['2026-12-12', '2026-12-13'], t), 0); // missed yesterday
});

test('current streak stops at a gap and crosses month ends', () => {
  assert.equal(S.currentStreak(['2026-12-10', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15'], '2026-12-15'), 4);
  assert.equal(S.currentStreak(['2026-02-27', '2026-02-28', '2026-03-01'], '2026-03-01'), 3);
  assert.equal(S.currentStreak(new Set(['2026-12-15']), '2026-12-15'), 1);
});

test('best streak finds the longest run in any order', () => {
  assert.equal(S.bestStreak([]), 0);
  assert.equal(S.bestStreak(['2026-12-01']), 1);
  assert.equal(S.bestStreak(['2026-12-05', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10', '2026-12-11']), 3);
  assert.equal(S.bestStreak(['2026-12-31', '2027-01-01', '2027-01-02', '2026-12-31']), 3);
  assert.equal(S.bestStreak(['2026-12-01', 'junk', '2026-12-02']), 2);
});

test('toggleDay adds and removes without changing the input', () => {
  const days = ['2026-12-14'];
  const added = S.toggleDay(days, '2026-12-13');
  assert.deepEqual(added, ['2026-12-13', '2026-12-14']);
  assert.deepEqual(days, ['2026-12-14']);
  assert.deepEqual(S.toggleDay(added, '2026-12-14'), ['2026-12-13']);
  assert.deepEqual(S.toggleDay(undefined, '2026-12-01'), ['2026-12-01']);
});

test('completion rate ignores days before the habit started', () => {
  const t = '2026-12-15';
  assert.equal(S.completionRate([], t, 30), 0);
  assert.equal(S.completionRate(['2026-12-15', '2026-12-14', '2026-12-13'], t, 30, '2026-12-13'), 1);
  assert.equal(S.completionRate(['2026-12-15', '2026-12-13'], t, 4, '2026-12-01'), 0.5);
  assert.equal(S.completionRate(['2026-12-15'], t, 10), 0.1);
});

test('heatmap grid ends on today and starts weeks on the chosen day', () => {
  const t = '2026-12-15'; // Tuesday
  const mon = S.buildGrid(t, 3, 1);
  assert.equal(mon.length, 3);
  mon.forEach((col) => assert.equal(col.length, 7));
  assert.equal(mon[2][0], '2026-12-14'); // Monday of this week
  assert.equal(mon[2][1], t);
  assert.equal(mon[2][2], null); // tomorrow is not shown
  assert.equal(mon[0][0], '2026-11-30');
  const sun = S.buildGrid(t, 1, 0);
  assert.deepEqual(sun[0], ['2026-12-13', '2026-12-14', '2026-12-15', null, null, null, null]);
  const satToday = S.buildGrid('2026-12-19', 1, 0);
  assert.equal(satToday[0][6], '2026-12-19');
});

test('heatmap grid has no gaps between weeks', () => {
  const flat = S.buildGrid('2026-12-15', 26, 1).flat().filter(Boolean);
  for (let i = 1; i < flat.length; i++) assert.equal(S.daysBetween(flat[i - 1], flat[i]), 1);
  assert.equal(flat[flat.length - 1], '2026-12-15');
});

test('sanitize cleans imported data', () => {
  const out = S.sanitize({
    habits: [
      { id: 'a', name: '  Read  ', color: '#123abc', created: '2026-12-10', done: ['2026-12-12', 'bad', '2026-12-09', '2026-12-12'] },
      { id: 'a', name: 'Walk', color: 'red' }
    ]
  });
  assert.equal(out.version, 1);
  assert.equal(out.habits[0].name, 'Read');
  assert.deepEqual(out.habits[0].done, ['2026-12-09', '2026-12-12']);
  assert.equal(out.habits[0].created, '2026-12-09'); // moved back to the first tick
  assert.notEqual(out.habits[1].id, 'a'); // duplicate id replaced
  assert.match(out.habits[1].color, /^#[0-9a-f]{6}$/i);
  assert.deepEqual(out.habits[1].done, []);
  assert.equal(out.habits[1].created, null);
});

test('sanitize refuses files that are not a backup', () => {
  assert.throws(() => S.sanitize(null), /bad-format/);
  assert.throws(() => S.sanitize({ foo: 1 }), /bad-format/);
  assert.throws(() => S.sanitize({ habits: [{ name: '' }] }), /bad-habit/);
  assert.throws(() => S.sanitize({ habits: ['x'] }), /bad-habit/);
  assert.deepEqual(S.sanitize({ habits: [] }), { version: 1, habits: [] });
});
