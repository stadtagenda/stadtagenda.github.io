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
test('Klappei: Themen aus Kategorien, Rückfall auf den Titel, Gratis', async () => {
  const ev = (t, k, cost) => ({ title: t, url: 'https://klappei.be/event/x', start_date: `${tag(3).iso} 19:30:00`, end_date: `${tag(3).iso} 21:30:00`, categories: k.map((name) => ({ name })), cost, venue: [] });
  const e = await lies('Klappei', JSON.stringify({ total_pages: 1, events: [ev('Toy Story 5', ['Familie', 'Film'], 'Gratis'), ev('Jazz Matinee', ['Concert'], '€2,00'), ev('Kaarsen maken – workshop', [], 'Gratis')] }));
  assert.deepEqual(e[0].topics, ['Kultur & Literatur', 'Familie & Kinder']); assert.ok(e[0].tags.includes('Kostenlos'));
  assert.ok(e[1].topics.includes('Konzerte & Musik')); assert.ok(!e[1].tags.includes('Kostenlos')); assert.ok(e[2].topics.length);
});
test('UCSIA: getrennte Datums- und Zeitfelder, Zeitraum, nur Veranstaltungen', async () => {
  const f = (s) => `<div class="jet-listing-dynamic-field__content" >${s}</div>`;
  const it = (pfad, titel, ...felder) => `<div class="jet-listing-grid__item x"><a href="https://www.ucsia.org/${pfad}/"></a>${felder.map(f).join('')}<h3 class="jet-listing-dynamic-field__content" >${titel}</h3>${f('Text over muziek')}</div>`;
  const [a, b] = [tag(4).nl, tag(9).nl];
  const e = await lies('UCSIA', it('evenementen/lezing', 'Lezing', a, '19:30-', '21:00', 'Koningstraat 2, 2000 Antwerpen') + it('evenementen/expo', 'Expo', `${a}-`, b, 'Bibliotheek') + it('nieuws/x', 'Nieuws', a));
  assert.deepEqual(e.map((x) => [x.title, x.location, !!x.allDay]), [['Lezing', 'Koningstraat 2, 2000 Antwerpen', false], ['Expo', 'Bibliotheek', true]]);
  assert.equal(e[0].end - e[0].start, 90 * 60000); assert.ok(e[1].end > e[1].start + 4 * DAY);
  assert.ok(e[0].topics.includes('Vorträge & Diskussionen') && !e[0].topics.includes('Konzerte & Musik'));
});
test('Den Hopsack: mehrere Seiten, Endzeit, ausverkauft', async () => {
  const d = (n) => { const x = new Date(Date.now() + n * DAY); return `${x.getDate()} ${MON[x.getMonth()]}, ${x.getFullYear()}`; };
  const it = (slug, titel, meta) => `<article class="hs-event"><p class="hs-event-meta">${meta}</p><h2 class="hs-event-title"><a href="/content/${slug}" rel="bookmark"><span>${titel}</span></a></h2></article>`;
  const e = await lies('Den Hopsack', (u) => (/agenda/.test(u) ? (/page=/.test(u) ? (/page=1$/.test(u) ? it('b', 'wetenschapscafé', `x, ${d(5)} - 20:00 / <i>derden</i>`) : '') : it('a', 'bluegrass jam', `x, ${d(2)} - 15:00 tot 18:30 / <i>muziek</i>`) + it('c', 'bierproeverij is volzet!', `x, ${d(3)} - 20:00 tot 22:30 / <i>derden</i>`)) : '<div class="hs-body">Een workshop</div></article>'));
  assert.deepEqual(e.map((x) => [x.title, !!x.soldOut]), [['Bluegrass jam', false], ['Bierproeverij', true], ['Wetenschapscafé', false]]);
  assert.equal(e[0].end - e[0].start, 210 * 60000); assert.deepEqual(e[0].topics, ['Konzerte & Musik']); assert.ok(e[2].topics.includes('Wissenschaft'));
});
test('inAntwerpen: Themen nach Haus, kein Fremdtext, Ausstellung ganztägig', async () => {
  const z = (n) => tag(n).iso.replace(/-/g, '');
  const ev = (uid, t, ort, desc, a, b) => `BEGIN:VEVENT\r\nUID:${uid}\r\nDTSTART;TZID=Europe/Brussels:${z(a)}T193000\r\nDTEND;TZID=Europe/Brussels:${z(b)}T213000\r\nSUMMARY:${t}\r\nLOCATION:${ort}\r\nDESCRIPTION:${desc}\r\nURL:https://inantwerpen.be/e/${uid}\r\nEND:VEVENT\r\n`;
  const e = await lies('inAntwerpen', 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\n' + ev('a', 'horsegiirL in Trix', 'Trix\\, Noordersingel 28', 'Een film', 3, 3) + ev('b', 'Zadkine', 'KMSKA\\, Antwerpen', 'Tot [KMSKA](/x)', 2, 12) + ev('c', 'Kerstmarkt', 'Grote Markt', 'De toegang is gratis.', 4, 4) + 'END:VCALENDAR');
  assert.deepEqual(e.map((x) => [x.title, x.desc, !!x.allDay, x.url]), [['horsegiirL', '', false, 'https://inantwerpen.be/e/a'], ['Zadkine', '', true, 'https://inantwerpen.be/e/b'], ['Kerstmarkt', '', false, 'https://inantwerpen.be/e/c']]);
  assert.ok(e[0].topics.includes('Konzerte & Musik') && !e[0].topics.includes('Kultur & Literatur')); assert.ok(e[1].topics.includes('Kultur & Literatur')); assert.ok(e[2].tags.includes('Kostenlos'));
});
