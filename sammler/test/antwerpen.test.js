'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const createCore = require('../../core.js');
const { quelle, adapter } = require('../adapter');
const { ladeStadt } = require('../stadt.js');
const DAY = 864e5, stadt = ladeStadt('antwerpen'), MON = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const p2 = (n) => String(n).padStart(2, '0');
async function lies(name, antwort, optionen) {
  const speicher = {};
  const core = createCore({ config: { ...stadt, quellen: stadt.quellen.filter((q) => q.name === name).map((q) => (optionen ? { ...q, optionen } : q)) }, quelle, adapter, load: (n, f) => speicher[n] ?? f, save: (n, o) => { speicher[n] = o; }, fetchText: async (u) => (typeof antwort === 'function' ? antwort(u) : antwort) });
  const jetzt = core.berlinMidnight(Date.now());
  return core.SOURCES[0][1]({ start: jetzt, end: jetzt + 21 * DAY }, () => {}, () => {});
}
const tag = (n) => { const d = new Date(Date.now() + n * DAY); return { iso: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, nl: `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`, kurz: `${d.getDate()} ${MON[d.getMonth()]}` }; };

test('Elisabethzaal: findet Einträge mit und ohne Leerzeichen in der Klasse', async () => {
  const eintrag = (k, t) => `<div class="${k}"><a class="item__title">${t}</a><span class="item__date">${tag(5).nl}</span><a href="https://www.koninginelisabethzaal.be/x/${t}"></a></div>`;
  const e = await lies('Koningin Elisabethzaal', eintrag('item', 'Natalia') + eintrag('item ', 'Mahler') + '<div class="item -ghost"></div>');
  assert.deepEqual(e.map((x) => x.title), ['Natalia', 'Mahler']); assert.ok(e.every((x) => x.topics.includes('Konzerte & Musik') && x.allDay));
});
test('deSingel: Zeitraum, Ausverkauftes und Absagen', async () => {
  const karte = (t, knopf) => `<production-card><a href="/nl/p/${t}"></a><h2>${t}</h2><div class="date">ma ${tag(2).kurz} - di ${tag(3).kurz}</div><dsl-pill>Theater</dsl-pill><book-tickets>${knopf}</book-tickets></production-card>`;
  const e = await lies('deSingel', karte('Bunker', 'Tickets') + karte('Voll', 'Uitverkocht') + karte('Weg', 'Geannuleerd'));
  assert.deepEqual(e.map((x) => [x.title, !!x.soldOut]), [['Bunker', false], ['Voll', true]]); assert.ok(e[0].end > e[0].start + DAY / 2); assert.ok(e[0].topics.includes('Schauspiel'));
});
test('De Roma: Rubriken werden zusammengeführt, Termine nur einmal', async () => {
  const k = `<article class="event-tile"><a href="/nl/e/1"></a><time datetime="${tag(4).iso}">x • 20:30</time><h3 class="event-tile__title">Band</h3></article>`;
  const e = await lies('De Roma', (u) => (/page=1$/.test(u) && !/spreken|cinema/.test(u) ? k : ''));
  assert.equal(e.length, 1); assert.deepEqual(e[0].topics, ['Konzerte & Musik']); assert.equal(e[0].url, 'https://www.deroma.be/nl/e/1');
});
test('Eventbrite: nur Antwerpen, kostenlos, Geschäftliches ohne Thema, hört bei 429 auf', async () => {
  const ev = (id, name, plz, x = {}) => ({ id, name, url: `https://www.eventbrite.be/e/${id}`, start_date: tag(3).iso, start_time: '19:00', end_date: tag(3).iso, end_time: '22:00', primary_venue: { name: 'Zaal', address: { postal_code: plz, localized_address_display: 'Straat 1, Antwerpen' } }, tags: [], ...x });
  const liste = [ev('1', 'Wijnproeverij {"x"}', '2000'), ev('2', 'In Mechelen', '2800'), ev('3', 'Startup networking', '2018'), ev('4', 'CoderDojo Wijnegem', '2060'), ev('5', 'Online', '2000', { is_online_event: true })];
  let n = 0;
  const e = await lies('Eventbrite', (u) => { if (++n > 1) throw new Error(`HTTP 429 ${u}`); return `<script>window.__SERVER_DATA__ = ${JSON.stringify({ search_data: { events: { results: liste, pagination: { page_count: 5 } } } })};</script>`; }, { seiten: { 'free--events': 3 } });
  assert.deepEqual(e.map((x) => x.title), ['Wijnproeverij {"x"}', 'Startup networking', 'CoderDojo Wijnegem']); assert.equal(n, 2);
  assert.ok(e[0].topics.includes('Essen & Trinken') && e[0].tags.includes('Kostenlos')); assert.deepEqual(e[1].topics, []); assert.ok(!e[2].topics.includes('Essen & Trinken'));
  assert.ok(e.partial && /429/.test(e.note));
});
test('Fußball und Basketball: nur Heimspiele', async () => {
  const rafc = (h, a) => `{"date_default":"${tag(6).iso} 18:30:00","league":"Pro League","home":{"name":"${h}"},"away":{"name":"${a}"}}`;
  assert.deepEqual((await lies('Royal Antwerp FC', (rafc('Royal Antwerp FC', 'Genk') + rafc('Genk', 'Royal Antwerp FC')).replace(/"/g, '\\"'))).map((x) => x.title), ['Royal Antwerp FC – Genk (Pro League)']);
  const sdb = (h, a) => ({ strHomeTeam: h, strAwayTeam: a, strLeague: 'BNXT', strSport: 'Basketball', strTimestamp: `${tag(6).iso}T19:30:00` });
  const e = await lies('Antwerp Giants', JSON.stringify({ events: [sdb('Antwerp Giants', 'Leuven'), sdb('Leuven', 'Antwerp Giants')] }));
  assert.equal(e.length, 1); assert.equal(new Date(e[0].start).toISOString().slice(11, 16), '19:30');
});
test('Märkte: Endzeit und Themen', async () => {
  const e = await lies('Märkte', ''); assert.equal(e.length, 6);
  assert.ok(e.every((x) => x.end > x.start && x.topics.includes('Essen & Trinken') && x.topics.includes('Märkte & Feste') && x.tags.includes('Kostenlos')));
});
