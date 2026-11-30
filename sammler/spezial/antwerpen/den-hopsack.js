'use strict';
const nl = require('./_nl.js');
const RUBRIK = { muziek: ['Musik'], expo: ['Kultur'], film: ['Kultur'], lezing: ['Wissenschaft'] };
module.exports = {
  beschreibung: 'Den Hopsack: Programmliste über mehrere Seiten, Beschreibung von der Seite des Termins',
  optionen: { ort: { type: 'string', maxLength: 160 } },
  erstelle: (h) => async (win, progress, q) => {
    const { get, pick, stripTags, pool } = h, { themen, ortszeit, draussen } = nl(h), { MONATE } = nl, out = [];
    const p2 = (n) => String(n).padStart(2, '0'), RE = /(\d{1,2})\s+([a-z]+),?\s+(20\d\d)\s*-\s*(\d{1,2}:\d{2})/gi;
    const tag = (m) => `${m[3]}-${p2(MONATE[m[2].slice(0, 3).toLowerCase()] || 1)}-${p2(m[1])}`;
    for (let s = 0; s < 6; s++) {
      progress(`Seite ${s + 1}`);
      const teile = (await get(s ? `${q.url}?page=${s}` : q.url)).split(/<article class="hs-event">/).slice(1);
      let spaet = false;
      for (const it of teile) {
        const meta = stripTags(pick(it, /class="hs-event-meta">([\s\S]*?)<\/p>/)), z = [...meta.matchAll(RE)];
        const link = it.match(/<h2 class="hs-event-title">\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        if (!z.length || !link) continue;
        const start = ortszeit(tag(z[0]), z[0][4]), nurZeit = meta.match(/tot\s+(\d{1,2}:\d{2})/);
        const end = z[1] ? ortszeit(tag(z[1]), z[1][4]) : nurZeit ? ortszeit(tag(z[0]), nurZeit[1]) : null;
        if (start > win.end) spaet = true;
        const rubrik = (meta.split('/').pop() || '').trim().toLowerCase(), roh = stripTags(link[2]);
        const titel = roh.replace(/\s*(is\s+)?(volzet|uitverkocht)\s*!?\s*$/i, '');
        const ev = { source: q.anzeige || q.name, title: titel.charAt(0).toUpperCase() + titel.slice(1), url: new URL(link[1], q.url).href, start, end: end && end > start ? end : null, allDay: !!(end && end - start > 2 * h.DAY), location: q.optionen?.ort || '', desc: '', tags: [], soldOut: titel !== roh, rubrik };
        if (!draussen(ev, win)) out.push(ev);
      }
      if (!teile.length || spaet) break;
    }
    await pool(out, 2, async (ev) => { ev.desc = stripTags(pick(await get(ev.url, { tries: 1 }), /<div class="hs-body">([\s\S]*?)<\/article>/)).slice(0, 600); });
    for (const ev of out) { themen(ev, { fest: RUBRIK[ev.rubrik] || [], erlaubt: RUBRIK[ev.rubrik] ? [] : null, sonst: ['Kultur'], text: ev.desc }); delete ev.rubrik; }
    return out;
  },
};
