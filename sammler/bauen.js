// Baut die statische Seite nach _site/: Übersicht aller Städte und je Stadt ein Ordner
'use strict';
const fs = require('fs');
const path = require('path');
const { ladeStadt, staedte, datenOrdner, DIR, DATEN } = require('./stadt.js');
const { fuelle, uebersicht } = require('./seite.js');
const ROOT = path.join(__dirname, '..');

// Veröffentlicht werden nur Termine mit kurzem Auszug – keine Telegram-Beiträge, keine Volltexte
function oeffentlich(d) {
  const events = (d.events || []).map((e) => {
    const c = [...(e.desc || '')];
    return c.length > 300 ? { ...e, desc: `${c.slice(0, 299).join('').trimEnd()}…` } : e;
  });
  return { updated: d.updated || null, window: d.window, events, posts: [], errors: d.errors || {} };
}
function baue({ ziel = path.join(ROOT, '_site'), dir = DIR, daten = DATEN } = {}) {
  fs.rmSync(ziel, { recursive: true, force: true });
  const pub = path.join(ROOT, 'public'), liste = [];
  for (const k of staedte(dir)) {
    const stadt = ladeStadt(k, dir), out = path.join(ziel, k);
    fs.mkdirSync(out, { recursive: true });
    for (const f of fs.readdirSync(pub)) fs.writeFileSync(path.join(out, f), fuelle(f, fs.readFileSync(path.join(pub, f)), stadt, { statisch: true }));
    fs.copyFileSync(path.join(ROOT, 'core.js'), path.join(out, 'core.js'));
    let d = {};
    try { d = JSON.parse(fs.readFileSync(path.join(datenOrdner(k, daten), 'events.json'), 'utf8')); } catch { console.log(`Hinweis: ${k} hat noch keine Termine`); }
    const o = oeffentlich(d);
    fs.writeFileSync(path.join(out, 'events.json'), JSON.stringify(o));
    liste.push(stadt);
    console.log(`${stadt.stadt}: ${o.events.length} Termine → /${k}/`);
  }
  if (!liste.length) throw new Error('Keine Stadt-Dateien gefunden');
  fs.writeFileSync(path.join(ziel, 'index.html'), uebersicht(fs.readFileSync(path.join(ROOT, 'site-index.html')), liste));
  fs.copyFileSync(path.join(pub, 'icon.svg'), path.join(ziel, 'icon.svg'));
  fs.writeFileSync(path.join(ziel, '.nojekyll'), '');
  return liste;
}
module.exports = { baue, oeffentlich };
if (require.main === module) baue();
