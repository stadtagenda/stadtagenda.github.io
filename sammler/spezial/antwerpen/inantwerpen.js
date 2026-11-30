'use strict';
const nl = require('./_nl.js');
// Häuser, deren Programm eindeutig ist
const HAUS = [[/^(trix|kavka|corso|ampere|de roma|amuz|lotto arena|afas dome|koningin elisabethzaal)\b/i, ['Musik']], [/museum|kmska|fomu|muhka|m hka|momu|diva\b|\bmas\b/i, ['Kultur']], [/theater|schouwburg|hetpaleis|toneelhuis|monty|arenberg|singel|studio/i, ['Kultur']]];
module.exports = {
  beschreibung: 'inAntwerpen.be: gemeinschaftlicher Stadtkalender als iCal; die redaktionellen Texte dienen nur der Themenerkennung und werden nicht übernommen',
  optionen: { ohne_orte: { type: 'array', items: { type: 'string', maxLength: 60 } } }, // Häuser mit eigener Quelle
  erstelle: (h) => async (win, progress, q) => {
    const { themen } = nl(h), out = [], ohne = (q.optionen?.ohne_orte || []).map((o) => o.toLowerCase());
    for (const ev of await h.adapter('ical')(win, progress, q)) {
      if (ohne.some((o) => (ev.location || '').toLowerCase().startsWith(o))) continue;
      const text = ev.desc.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*#_]/g, '').split(/(?<=[.!?])\s/).slice(0, 2).join(' ').slice(0, 300);
      const fest = (HAUS.find(([re]) => re.test(ev.location || '')) || [0, []])[1];
      // „Kingfishr in De Roma“ → „Kingfishr“, damit die Dublette zur Quelle des Hauses erkannt wird
      const haus = (ev.location || '').split(',')[0].trim(), title = haus && ev.title.toLowerCase().endsWith(` in ${haus.toLowerCase()}`) ? ev.title.slice(0, -(haus.length + 4)).trim() : ev.title;
      const neu = { ...ev, title, desc: '', tags: /\bgratis\b|\bkosteloos\b|vrije toegang/i.test(text) ? ['Kostenlos'] : [] };
      if (neu.end && neu.end - neu.start > 2 * h.DAY) neu.allDay = true;
      out.push(themen(neu, { fest, erlaubt: fest.length && fest[0] === 'Musik' ? [] : null, sonst: ['Kultur'], text: fest.length ? '' : text }));
    }
    return out;
  },
};
