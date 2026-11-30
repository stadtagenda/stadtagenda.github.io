'use strict';
const nl = require('./_nl.js');
// Rubriken: Konzert, „Spreken is goud“ (Gespräche), Cinema Roma; zuletzt alles Übrige
const RUBRIKEN = { concert: ['Musik'], 'spreken-is-goud': ['Gesellschaft'], 'cinema-roma': ['Kultur'], '': [] };
module.exports = {
  beschreibung: 'De Roma (Borgerhout): Agenda der Website, Rubriken als Themen',
  optionen: {},
  erstelle: (h) => async (win, progress, q) => {
    const { get, pick, stripTags, sleep } = h, { themen, ortszeit, draussen } = nl(h), gefunden = new Map();
    for (const [rubrik, fest] of Object.entries(RUBRIKEN)) {
      for (let seite = 1; seite <= 4; seite++) {
        progress(`${rubrik || 'alle'} ${seite}`);
        const kacheln = (await get(`${q.url}?type%5B0%5D=event${rubrik ? `&genres%5B%5D=${rubrik}` : ''}&page=${seite}`)).split('<article class="event-tile').slice(1);
        let weiter = kacheln.length > 0;
        for (const t of kacheln) {
          const tag = pick(t, /<time datetime="(\d{4}-\d{2}-\d{2})"/), zeit = pick(t, /<time[^>]*>[\s\S]*?•\s*(\d{1,2}:\d{2})/);
          const title = stripTags(pick(t, /class="event-tile__title">([\s\S]*?)<\/h3>/)), href = pick(t, /href="([^"]+)"/);
          if (!tag || !title || !href) continue;
          const start = ortszeit(tag, zeit);
          if (start > win.end) { weiter = false; continue; }
          const url = new URL(href, q.url).href, key = `${url}|${start}`;
          const ev = gefunden.get(key)?.ev || { source: q.anzeige || q.name, title, url, start, end: null, allDay: !zeit, noTime: !zeit, location: 'De Roma, Turnhoutsebaan 286, Borgerhout', desc: stripTags(pick(t, /class="event-tile__teaser">([\s\S]*?)<\/div>/)).slice(0, 600), tags: [] };
          if (draussen(ev, win)) continue;
          const status = stripTags(pick(t, /class="event-tile__status">([\s\S]*?)<\/span>/));
          if (/uitverkocht/i.test(status)) ev.soldOut = true;
          if (/geannuleerd|afgelast/i.test(status)) { gefunden.delete(key); continue; }
          const alle = [...new Set([...(gefunden.get(key)?.fest || []), ...fest])];
          gefunden.set(key, { ev, fest: alle });
        }
        if (!weiter) break;
        await sleep(400);
      }
    }
    return [...gefunden.values()].map(({ ev, fest }) => {
      if (/\bgratis\b|vrije toegang|free entry/i.test(`${ev.title} ${ev.desc}`)) ev.tags.push('Kostenlos');
      return themen(ev, { fest, erlaubt: fest.includes('Gesellschaft') ? ['Politik', 'Wissenschaft', 'Workshops'] : ['Politik'], sonst: ['Kultur'], text: ev.desc });
    });
  },
};
