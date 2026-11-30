'use strict';
const SPORT = { Basketball: 'Basketball', Soccer: 'Fußball' };
module.exports = {
  beschreibung: 'TheSportsDB (freie API): nächstes Heimspiel einer Mannschaft',
  optionen: { id: { type: 'string', pattern: '^\\d{1,10}$' }, mannschaft: { type: 'string', maxLength: 80 }, ort: { type: 'string', maxLength: 160 } },
  pflicht: ['id', 'mannschaft', 'ort'],
  erstelle: ({ get }) => async (win, progress, q) => {
    progress('lade');
    const j = JSON.parse(await get(`https://www.thesportsdb.com/api/v1/json/123/eventsnext.php?id=${q.optionen.id}`));
    return (j.events || []).filter((e) => String(e.strHomeTeam || '').includes(q.optionen.mannschaft)).map((e) => {
      const start = Date.parse(`${e.strTimestamp || `${e.dateEvent}T${e.strTime}`}Z`); // UTC
      return { source: q.anzeige || q.name, title: `${e.strHomeTeam} – ${e.strAwayTeam} (${e.strLeague})`, url: q.url, start, end: start + 2 * 3600000, location: q.optionen.ort, tags: [SPORT[e.strSport] || e.strSport].filter(Boolean), topics: ['Sport & Bewegung'] };
    }).filter((ev) => ev.start > win.start - 3 * 3600000 && ev.start < win.end);
  },
};
