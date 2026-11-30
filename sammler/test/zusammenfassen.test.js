'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const createCore = require('../../core.js');
const DAY = 864e5;
async function sammle(liste) {
  let d; const log = console.log; console.log = () => {};
  const core = createCore({ config: { stadt: 'X', quellen: [{ name: 'Q', typ: 'x', url: 'https://example.org' }] }, quelle: () => async () => JSON.parse(JSON.stringify(liste)), adapter: () => {}, load: (k, f) => f, save: (k, v) => { if (k === 'events') d = v; }, fetchText: async () => '' });
  await core.refresh(); console.log = log; return d.events;
}
const ev = (i, title, extra = {}) => ({ source: 'Q', title, url: 'https://example.org/programm', start: Date.now() + (i + 1) * DAY, end: null, location: '', desc: '', tags: [], topics: [], ...extra });
test('Wochenprogramm unter einem Link bleibt in einzelnen Terminen erhalten', async () => {
  const e = await sammle(['Jamsession', 'Kneipenquiz', 'Plenum', 'Punksalon', 'Verheddert', 'Rave'].map((t, i) => ev(i, t)));
  assert.deepEqual(e.map((x) => x.title), ['Jamsession', 'Kneipenquiz', 'Plenum', 'Punksalon', 'Verheddert', 'Rave']); assert.ok(e.every((x) => !x.ongoing));
});
test('tägliche Wiederholungen und Ausstellungen werden weiterhin zusammengefasst', async () => {
  const taeglich = await sammle([0, 1, 2, 3, 4].map((i) => ev(i, 'Adventsmarkt'))); assert.equal(taeglich.length, 1); assert.equal(taeglich[0].occurrences, 5);
  const expo = await sammle([0, 1].map((i) => ev(i, `Ausstellung ${i}`, { tags: ['Ausstellung'] }))); assert.equal(expo.length, 1);
});
