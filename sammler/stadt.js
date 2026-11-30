// Stadt-Dateien (staedte/<kennung>.yml) und Daten-Ordner (data/<kennung>/)
'use strict';
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const DIR = path.join(__dirname, '..', 'staedte');
const DATEN = path.join(__dirname, '..', 'data');

const gueltig = (k) => /^[a-z][a-z0-9-]*$/.test(k);
const staedte = (dir = DIR) => fs.readdirSync(dir).filter((f) => /\.yml$/.test(f)).map((f) => f.slice(0, -4)).filter(gueltig).sort();
function ladeStadt(kennung, dir = DIR) {
  if (!gueltig(kennung)) throw new Error(`Ungültige Stadt-Kennung: ${kennung}`);
  return YAML.parse(fs.readFileSync(path.join(dir, `${kennung}.yml`), 'utf8'), { maxAliasCount: 0 });
}
function datenOrdner(kennung, daten = DATEN) {
  if (!gueltig(kennung)) throw new Error(`Ungültige Stadt-Kennung: ${kennung}`);
  const ziel = path.join(daten, kennung);
  // früher lagen die Bonner Daten direkt in data/
  if (kennung === 'bonn' && !fs.existsSync(ziel) && fs.existsSync(path.join(daten, 'events.json'))) {
    fs.mkdirSync(ziel, { recursive: true });
    for (const f of fs.readdirSync(daten).filter((x) => x.endsWith('.json'))) fs.renameSync(path.join(daten, f), path.join(ziel, f));
  }
  return ziel;
}
module.exports = { ladeStadt, staedte, datenOrdner, DIR, DATEN };
