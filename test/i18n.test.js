'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../i18n.js');

const forms = (s) => (typeof s === 'object' ? Object.values(s) : [s]);
const placeholders = (s) => [...new Set(forms(s).join(' ').match(/\{\w+\}/g) || [])].sort();

test('every language has every English string, with the same placeholders', () => {
  for (const lang of Object.keys(I.STRINGS)) {
    for (const [key, en] of Object.entries(I.STRINGS.en)) {
      const s = I.STRINGS[lang][key];
      assert.ok(s !== undefined && s !== '', `${lang} is missing "${key}"`);
      assert.equal(typeof s, typeof en, `${lang}.${key} plural shape differs`);
      if (typeof s === 'object') assert.ok(s.other && s.one, `${lang}.${key} needs one and other`);
      assert.deepEqual(placeholders(s), placeholders(en), `${lang}.${key} placeholders differ`);
    }
    assert.deepEqual(Object.keys(I.STRINGS[lang]).sort(), Object.keys(I.STRINGS.en).sort(), `${lang} has extra keys`);
  }
});

test('the three languages are offered, Arabic right-to-left', () => {
  assert.deepEqual(I.LANGS.map((l) => l.code), ['en', 'fr', 'ar']);
  assert.equal(I.langInfo('ar').dir, 'rtl');
  assert.equal(I.langInfo('fr').dir, 'ltr');
  assert.equal(I.langInfo('xx').code, 'en');
  I.LANGS.forEach((l) => assert.ok([0, 1].includes(l.weekStart)));
});

test('plural rules follow each language', () => {
  assert.equal(I.translate('en', 'days', { n: 1 }), '1 day');
  assert.equal(I.translate('en', 'days', { n: 0 }), '0 days');
  assert.equal(I.translate('fr', 'days', { n: 0 }), '0 jour');
  assert.equal(I.translate('fr', 'days', { n: 1 }), '1 jour');
  assert.equal(I.translate('fr', 'days', { n: 5 }), '5 jours');
  assert.equal(I.translate('ar', 'days', { n: 1 }), 'يوم واحد');
  assert.equal(I.translate('ar', 'days', { n: 2 }), 'يومان');
  assert.equal(I.translate('ar', 'days', { n: 7 }), '7 أيام');
  assert.equal(I.translate('ar', 'days', { n: 12 }), '12 يومًا');
  assert.equal(I.translate('ar', 'days', { n: 100 }), '100 يوم');
  assert.equal(I.translate('ar', 'days', { n: 103 }), '103 أيام');
});

test('translate fills placeholders and falls back to English', () => {
  assert.equal(I.translate('en', 'todayProgress', { done: 2, total: 3 }), '2 of 3 done today');
  assert.equal(I.translate('fr', 'confirmDelete', { name: 'Lire' }), 'Supprimer « Lire » et tout son historique ?');
  assert.equal(I.translate('ar', 'since', { date: 'x' }), 'منذ x');
  assert.equal(I.translate('de', 'add'), 'Add');
  assert.equal(I.translate('en', 'noSuchKey'), 'noSuchKey');
});

test('detect picks the first supported browser language', () => {
  assert.equal(I.detect(['ar-DZ', 'fr-FR']), 'ar');
  assert.equal(I.detect(['de-DE', 'FR-ca']), 'fr');
  assert.equal(I.detect(['de-DE']), 'en');
  assert.equal(I.detect([]), 'en');
  assert.equal(I.detect(undefined), 'en');
});
