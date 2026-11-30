'use strict';
const nl = require('./_nl.js');
module.exports = {
  beschreibung: 'Koningin Elisabethzaal: Programmliste der Website (nur Datum, keine Uhrzeit)',
  optionen: {},
  erstelle: (h) => async (win, progress, q) => {
    const { get, pick, stripTags } = h, { themen, zeitraum, draussen } = nl(h), out = [];
    progress('lade');
    for (const it of (await get(q.url)).split(/<div class="item ?">/).slice(1)) {
      const titel = stripTags(pick(it, /class="item__title">([\s\S]*?)<\/a>/)), unter = stripTags(pick(it, /class="item__subtitle">([\s\S]*?)<\/a>/)), href = pick(it, /href="([^"]+)"/);
      const r = zeitraum(stripTags(pick(it, /class="item__date">([\s\S]*?)<\/span>/)));
      if (!titel || !r || !href) continue;
      const ev = { source: q.anzeige || q.name, title: unter ? `${titel} – ${unter}` : titel, url: new URL(href, q.url).href, ...r, allDay: true, noTime: true, location: 'Koningin Elisabethzaal, Koningin Astridplein 26, Antwerpen', desc: '', tags: [] };
      if (!draussen(ev, win)) out.push(themen(ev, { fest: ['Musik'], erlaubt: [] }));
    }
    return out;
  },
};
