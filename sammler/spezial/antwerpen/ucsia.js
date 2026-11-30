'use strict';
const nl = require('./_nl.js');
module.exports = {
  beschreibung: 'UCSIA: Veranstaltungsliste der Website (Vorträge, Studientage, Ausstellungen; Datum und Zeit stehen in getrennten Feldern)',
  optionen: {},
  erstelle: (h) => async (win, progress, q) => {
    const { get, pick, stripTags } = h, { themen, ortszeit, draussen } = nl(h), { MONATE } = nl, out = [];
    const p2 = (n) => String(n).padStart(2, '0'), monat = (s) => MONATE[String(s).slice(0, 3).toLowerCase()];
    progress('lade');
    for (const it of (await get(q.url)).split(/<div class="jet-listing-grid__item /).slice(1)) {
      const url = pick(it, /href="(https:\/\/www\.ucsia\.org\/evenementen\/[^"\/]+\/)"/);
      const titel = stripTags(pick(it, /<h3[^>]*jet-listing-dynamic-field__content[^>]*>([\s\S]*?)<\/h3>/));
      if (!url || !titel) continue;
      const [kopf, rest] = it.split(/<h3[^>]*jet-listing-dynamic-field__content/);
      const felder = [...kopf.matchAll(/<(\w+)[^>]*jet-listing-dynamic-field__content"\s*>([\s\S]*?)<\/\1>/g)].map((m) => stripTags(m[2])).filter(Boolean);
      const zeile = felder.join(' ');
      // "1 december 2026" · "14- 15 januari 2027" · "2 oktober 2026- 29 januari 2027"
      const d = zeile.match(/(?:(\d{1,2})(?:\s+([a-z]+))?(?:\s+(20\d\d))?\s*-\s*)?(\d{1,2})\s+([a-z]+)\s+(20\d\d)/i);
      if (!d || !monat(d[5])) continue;
      const bis = `${d[6]}-${p2(monat(d[5]))}-${p2(d[4])}`;
      const von = d[1] ? `${d[3] || d[6]}-${p2(monat(d[2] || d[5]))}-${p2(d[1])}` : bis;
      const z = zeile.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
      const ort = felder.find((f) => !/\d{1,2}:\d{2}|20\d\d\s*-?$|^\d{1,2}\s*-?$/.test(f)) || '';
      const ev = { source: q.anzeige || q.name, title: titel, url, start: ortszeit(von, z?.[1]), end: z ? ortszeit(bis, z[2]) : von !== bis ? ortszeit(bis, '23:59') : null, allDay: !z, location: ort, desc: stripTags('<h3' + rest).replace(titel, '').trim().slice(0, 600), tags: [] };
      if (draussen(ev, win)) continue;
      themen(ev, { fest: ['Wissenschaft', 'Gesellschaft'], erlaubt: ['Politik', 'Kultur'], text: ev.desc });
      if (z && !ev.topics.includes('Vorträge & Diskussionen')) ev.topics.push('Vorträge & Diskussionen');
      out.push(ev);
    }
    return out;
  },
};
