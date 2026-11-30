'use strict';
const nl = require('./_nl.js');
module.exports = {
  beschreibung: 'deSingel: Programmkarten der Website (nur Datum, keine Uhrzeit)',
  optionen: {},
  erstelle: (h) => async (win, progress, q) => {
    const { get, pick, stripTags } = h, { themen, zeitraum, draussen } = nl(h), out = [];
    progress('lade');
    for (const k of (await get(q.url)).split('<production-card').slice(1)) {
      const titel = stripTags(pick(k, /<h2>([\s\S]*?)<\/h2>/)), unter = stripTags(pick(k, /<h3>([\s\S]*?)<\/h3>/)), href = pick(k, /href="([^"]+)"/);
      const r = zeitraum(stripTags(pick(k, /class="date">([\s\S]*?)<\/div>/)));
      const knopf = stripTags(pick(k, /<book-tickets>([\s\S]*?)<\/book-tickets>/));
      if (!titel || !r || !href || /geannuleerd/i.test(knopf)) continue;
      const pillen = [...k.matchAll(/<dsl-pill[^>]*>([\s\S]*?)<\/dsl-pill>/g)].map((m) => stripTags(m[1]));
      const ev = { source: q.anzeige || q.name, title: unter ? `${titel} – ${unter}` : titel, url: new URL(href, q.url).href, ...r, allDay: true, noTime: true, location: 'deSingel, Desguinlei 25, Antwerpen', desc: '',
        tags: [...pillen.slice(0, 3), ...(/gratis/i.test(pillen.join(' ') + knopf) ? ['Kostenlos'] : [])], soldOut: /uitverkocht/i.test(knopf) };
      if (draussen(ev, win)) continue;
      const hat = (re) => pillen.some((x) => re.test(x));
      const fest = [...(hat(/muziek|music/i) ? ['Musik'] : []), ...(hat(/theater|dans|performance|architectuur|film|expo/i) ? ['Kultur'] : []), ...(hat(/workshop/i) ? ['Workshops'] : []), ...(hat(/think, talk/i) ? ['Gesellschaft'] : [])];
      out.push(themen(ev, { fest, erlaubt: ['Gesellschaft', 'Politik', 'Wissenschaft', 'Workshops'], sonst: ['Kultur'], text: pillen.join(' ') }));
      if (hat(/^theater$/i) && !ev.topics.includes('Schauspiel')) ev.topics.push('Schauspiel');
      if (hat(/think, talk/i) && !ev.topics.includes(h.TALK)) ev.topics.push(h.TALK);
    }
    return out;
  },
};
