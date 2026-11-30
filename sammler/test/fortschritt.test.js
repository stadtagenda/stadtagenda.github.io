'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { fortschritt } = require('../fortschritt.js');
test('Fortschritt: fertige Quellen sofort, laufende gedrosselt, keine Wiederholungen, immer einzeilig', () => {
  let t = 0; const z = [], state = { progress: { A: 'Details 1/9', B: 'lade' }, errors: {} };
  const f = fortschritt(state, { schreibe: (x) => z.push(x), jetzt: () => t });
  f.zeige(); assert.equal(z.length, 2);
  t = 5000; state.progress.A = 'Details 3/9'; f.zeige(); assert.equal(z.length, 2, 'gedrosselt');
  t = 6000; state.progress.B = '✓ 4'; f.zeige(); assert.equal(z.at(-1), '00:06  B: ✓ 4  (1/2 Quellen fertig)');
  t = 16000; f.zeige(); assert.equal(z.at(-1), '00:16  A: Details 3/9');
  f.zeige(); assert.equal(z.length, 4);
  t = 65000; state.progress.A = '✗ Fehler'; state.errors.A = 'kaputt\n::error::x'; f.ende(4);
  assert.deepEqual(z.slice(4), ['01:05  A: ✗ Fehler  (2/2 Quellen fertig)', '--- Ergebnis nach 01:05: 4 Termine ---', '✗ Fehler       A  – kaputt ::error::x', '✓ 4            B']);
});
