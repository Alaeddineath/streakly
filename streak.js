/*
 * Streakly core logic: dates, streaks, heatmap grid, stats and data checks.
 * Days are plain local-date strings "YYYY-MM-DD", so time zones and
 * daylight saving never shift a tick to the wrong day.
 * Works in the browser (window.Streak) and in Node (require).
 */
(function (root) {
  'use strict';

  var KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /** Local calendar day of a Date as "YYYY-MM-DD". */
  function dateKey(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /** True when s is a real calendar day in "YYYY-MM-DD" form. */
  function isKey(s) {
    if (typeof s !== 'string') return false;
    var m = KEY_RE.exec(s);
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d;
  }

  // Day arithmetic runs in UTC so it is never affected by DST.
  function toUTC(key) {
    var m = KEY_RE.exec(key);
    return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }
  function fromUTC(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  var DAY = 86400000;

  function addDays(key, n) { return fromUTC(toUTC(key) + n * DAY); }
  function daysBetween(a, b) { return Math.round((toUTC(b) - toUTC(a)) / DAY); }

  /** 0 = Sunday ... 6 = Saturday, for a day key. */
  function weekday(key) { return new Date(toUTC(key)).getUTCDay(); }

  function toSet(days) {
    if (days instanceof Set) return days;
    var s = new Set();
    (days || []).forEach(function (k) { s.add(k); });
    return s;
  }

  /**
   * Current streak: consecutive done days ending today. If today is not
   * ticked yet, the streak is still alive when yesterday was done, so we
   * count back from yesterday.
   */
  function currentStreak(days, today) {
    var set = toSet(days);
    var start = set.has(today) ? today : addDays(today, -1);
    var n = 0;
    while (set.has(addDays(start, -n))) n++;
    return n;
  }

  /** Longest run of consecutive done days ever. */
  function bestStreak(days) {
    var sorted = Array.from(toSet(days)).filter(isKey).sort();
    var best = 0, run = 0, prev = null;
    sorted.forEach(function (k) {
      run = prev !== null && daysBetween(prev, k) === 1 ? run + 1 : 1;
      if (run > best) best = run;
      prev = k;
    });
    return best;
  }

  /** Returns a new sorted array with `day` added or removed. */
  function toggleDay(days, day) {
    var set = new Set(days || []);
    if (set.has(day)) set.delete(day); else set.add(day);
    return Array.from(set).sort();
  }

  /**
   * Share of the last `n` days (ending today) that were done, 0..1.
   * Days before `since` (the habit's first day) are not counted, so a new
   * habit is not punished for days before it existed.
   */
  function completionRate(days, today, n, since) {
    var set = toSet(days);
    var total = 0, done = 0;
    for (var i = 0; i < n; i++) {
      var k = addDays(today, -i);
      if (since && k < since) break;
      total++;
      if (set.has(k)) done++;
    }
    return total ? done / total : 0;
  }

  /**
   * Heatmap grid: `weeks` columns, each a list of 7 day keys starting on
   * `weekStart` (0 Sunday, 1 Monday, 6 Saturday). The last column holds
   * `today`; days after today are null.
   */
  function buildGrid(today, weeks, weekStart) {
    weekStart = weekStart || 0;
    var offset = (weekday(today) - weekStart + 7) % 7;
    var first = addDays(today, -offset - (weeks - 1) * 7);
    var grid = [];
    for (var w = 0; w < weeks; w++) {
      var col = [];
      for (var d = 0; d < 7; d++) {
        var k = addDays(first, w * 7 + d);
        col.push(k > today ? null : k);
      }
      grid.push(col);
    }
    return grid;
  }

  var COLORS = ['#22a06b', '#1d7afc', '#e2483d', '#d97008', '#8f7ee7', '#c9372c', '#0e8a8a', '#ae4787'];

  /**
   * Checks imported or stored data and returns a clean copy.
   * Throws an Error with a short code when the data is not usable.
   */
  function sanitize(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.habits)) {
      throw new Error('bad-format');
    }
    var seen = new Set();
    var habits = data.habits.map(function (h, i) {
      if (!h || typeof h !== 'object') throw new Error('bad-habit');
      var name = typeof h.name === 'string' ? h.name.trim().slice(0, 80) : '';
      if (!name) throw new Error('bad-habit');
      var id = typeof h.id === 'string' && h.id && !seen.has(h.id) ? h.id.slice(0, 40) : 'h' + Date.now().toString(36) + i;
      seen.add(id);
      var color = typeof h.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(h.color) ? h.color : COLORS[i % COLORS.length];
      var done = Array.isArray(h.done) ? Array.from(new Set(h.done.filter(isKey))).sort() : [];
      var created = isKey(h.created) ? h.created : (done[0] || null);
      if (created && done[0] && done[0] < created) created = done[0];
      return { id: id, name: name, color: color, created: created, done: done };
    });
    return { version: 1, habits: habits };
  }

  var api = {
    dateKey: dateKey, isKey: isKey, addDays: addDays, daysBetween: daysBetween,
    weekday: weekday, currentStreak: currentStreak, bestStreak: bestStreak,
    toggleDay: toggleDay, completionRate: completionRate, buildGrid: buildGrid,
    sanitize: sanitize, COLORS: COLORS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Streak = api;
})(this);
