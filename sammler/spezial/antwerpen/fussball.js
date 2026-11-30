'use strict';
const nl = require('./_nl.js');
const VEREINE = {
  rafc: { ort: 'Bosuilstadion, Fred. Oscar Bosuil 1, Deurne', lies(html, { ortszeit }) {
    const re = /"date_default":"(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}):\d{2}","league":"([^"]+)"[^{}]*?"home":\{"name":"([^"]+)"[^}]*\},"away":\{"name":"([^"]+)"/g;
    return [...html.replace(/\\"/g, '"').matchAll(re)].filter(([, , , , heim]) => /antwerp/i.test(heim))
      .map(([, tag, zeit, liga, , gast]) => ({ title: `Royal Antwerp FC – ${gast} (${liga})`, start: ortszeit(tag, zeit), noTime: zeit === '00:00' }));
  } },
  beerschot: { ort: 'Olympisch Stadion, Atletenstraat 1, Antwerpen-Kiel', lies(html, { jahr }, { pick, stripTags, berlinToUtc }) {
    return html.split("class='calendar'>").slice(1).flatMap((b) => {
      const dm = stripTags(pick(b, /class='calendar--date'>([\s\S]*?)<br>/)).match(/(\d{1,2}) ([a-z]{3}) om (\d{1,2}):(\d{2})/), mo = dm && nl.MONATE[dm[2]];
      const liga = stripTags(pick(b, /class='calendar--competition'>([\s\S]*?)<\/font>/));
      const [heim, gast] = [...b.matchAll(/class='calendar--name(?: taLeft)?'[^>]*>([\s\S]*?)<\/div>/g)].map((m) => stripTags(m[1]));
      if (!mo || !gast || !/Beerschot/i.test(heim)) return [];
      return [{ title: `Beerschot – ${gast}${liga ? ` (${liga})` : ''}`, start: berlinToUtc(jahr(mo, +dm[1]), mo, +dm[1], +dm[3], +dm[4]), noTime: +dm[3] === 0 && +dm[4] === 0 }];
    });
  } },
};
module.exports = {
  beschreibung: 'Heimspiele: Royal Antwerp FC und K Beerschot VA',
  optionen: { verein: { enum: Object.keys(VEREINE) } },
  pflicht: ['verein'],
  erstelle: (h) => async (win, progress, q) => {
    const n = nl(h), v = VEREINE[q.optionen.verein];
    progress('lade');
    return v.lies(await h.get(q.url), n, h).map((s) => ({ source: q.anzeige || q.name, ...s, url: q.url, end: s.noTime ? null : s.start + 2 * 3600000, allDay: s.noTime, location: v.ort, desc: s.noTime ? 'Anstoßzeit noch nicht festgelegt.' : '', tags: ['Fußball'], topics: ['Sport & Bewegung'] })).filter((ev) => !n.draussen(ev, win));
  },
};
