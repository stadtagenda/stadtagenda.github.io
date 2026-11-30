'use strict';
const nl = require('./_nl.js');
const EB = { 'Food & Drink': 'Essen', 'Sports & Fitness': 'Sport', Music: 'Musik', 'Performing & Visual Arts': 'Kultur', 'Film, Media & Entertainment': 'Kultur', Arts: 'Kultur', 'Science & Technology': 'Wissenschaft', 'Government & Politics': 'Politik', 'Charity & Causes': 'Gesellschaft', 'Class, Training, or Workshop': 'Workshops' };
// Stadt Antwerpen mit Bezirken (Berchem, Borgerhout, Deurne, Merksem, Ekeren, Wilrijk, Hoboken …)
const PLZ = /^(20[0-9]\d|21[0-8]\d|2600|2610|2660)$/;
// JSON-Objekt ab der ersten „{“ herausschneiden
function objekt(h, von) {
  let tiefe = 0, text = false, esc = false;
  for (let i = von; i < h.length; i++) {
    const c = h[i];
    if (text) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') text = false; continue; }
    if (c === '"') text = true; else if (c === '{') tiefe++; else if (c === '}' && --tiefe === 0) return JSON.parse(h.slice(von, i + 1));
  }
  throw new Error('keine Seitendaten');
}
module.exports = {
  beschreibung: 'Eventbrite-Suche Antwerpen: eingebettete Seitendaten, gefiltert nach Postleitzahl',
  optionen: { seiten: { type: 'object', minProperties: 1, maxProperties: 20, additionalProperties: { type: 'integer', minimum: 1, maximum: 20 }, propertyNames: { pattern: '^[a-z-]+$' } } },
  pflicht: ['seiten'],
  erstelle: (h) => async (win, progress, q) => {
    const { env, pool, sleep, speicher } = h, { themen, ortszeit, ymd, draussen } = nl(h);
    const seiten = q.optionen.seiten, jobs = [];
    // reihum über die Listen, damit bei Drosselung jede etwas abbekommt
    for (let p = 1; p <= Math.max(...Object.values(seiten)); p++) for (const [liste, n] of Object.entries(seiten)) if (p <= n) jobs.push([liste, p]);
    const alle = new Map(), letzte = {}, frei = new Set(speicher.frei || []);
    let n = 0, ok = 0, fehler = 0, stopp = '';
    await pool(jobs, 1, async ([liste, p]) => {
      n++;
      if (stopp || (letzte[liste] && p > letzte[liste])) return;
      try {
        const seite = await env.fetchText(`${q.url.replace(/\/+$/, '')}/${liste}/?start_date=${ymd(win.start)}&end_date=${ymd(win.end - h.DAY)}&page=${p}`, 25000);
        const i = seite.indexOf('window.__SERVER_DATA__');
        if (i < 0) throw new Error('keine Seitendaten');
        const evs = objekt(seite, seite.indexOf('{', i)).search_data?.events;
        if (evs?.pagination?.page_count) letzte[liste] = evs.pagination.page_count;
        for (const e of evs?.results || []) { if (liste.startsWith('free--')) frei.add(e.id); if (!alle.has(e.id)) alle.set(e.id, e); }
        ok++;
      } catch (e) {
        fehler++;
        // gedrosselt oder abgewiesen: nicht weiter anfragen
        if (/HTTP (403|405|429)/.test(e.message)) stopp = e.message.match(/HTTP \d+/)[0];
        else if (!ok && fehler >= 3) stopp = 'nicht erreichbar';
      }
      progress(`Seiten ${n}/${jobs.length}`);
      await sleep(4000); // bei schnelleren Abrufen antwortet Eventbrite mit 429
    });
    if (!ok) throw new Error(`Eventbrite: ${stopp || 'keine Seite geladen'}`);
    speicher.frei = [...frei].slice(-2000);
    const out = [];
    for (const e of alle.values()) {
      const v = e.primary_venue || {}, a = v.address || {};
      if (e.is_online_event || e.is_cancelled || /online/i.test(`${v.name} ${a.localized_address_display}`)) continue;
      if (!PLZ.test(String(a.postal_code || '').trim()) && !/^(antwerpen|antwerp|anvers)$/i.test(a.city || '')) continue;
      if (!e.start_date) continue;
      const start = ortszeit(e.start_date, e.start_time);
      const ende = e.end_date ? ortszeit(e.end_date, e.end_time) : null;
      const schild = (re) => (e.tags || []).filter((t) => re.test(t.prefix)).map((t) => t.display_name);
      // Ortsname weglassen, wenn er nur die Adresse wiederholt
      const worte = (s) => String(s || '').toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean), adr = new Set(worte(a.localized_address_display));
      const ort = v.name && !worte(v.name).every((w) => adr.has(w)) ? v.name : '';
      const ev = {
        source: q.anzeige || q.name, title: (e.name || '').trim(), url: e.url, start, end: ende > start ? ende : null, allDay: false,
        location: [ort, a.localized_address_display].filter(Boolean).join(', '), desc: (e.summary || '').slice(0, 600),
        tags: [...(frei.has(e.id) ? ['Kostenlos'] : []), ...new Set(schild(/^Eventbrite(Category|SubCategory)$/))].slice(0, 4),
      };
      if (draussen(ev, win)) continue;
      const rubrik = schild(/^Eventbrite(Category|SubCategory)$/).join(' ');
      if (nl.GESCHAEFTLICH.test(`${ev.title} ${rubrik}`) || /Auto, Boat/.test(rubrik)) ev.topics = [];
      else themen(ev, { fest: [...new Set(schild(/^Eventbrite(Category|Format)$/).map((t) => EB[t]).filter(Boolean))], rubrik: schild(/^EventbriteSubCategory$/).join(' ') });
      out.push(ev);
    }
    out.partial = fehler > 0;
    if (stopp) out.note = `Eventbrite bremst (${stopp}) – ältere Daten ergänzt`;
    return out;
  },
};
