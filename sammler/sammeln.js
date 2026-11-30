// Sammelt die Termine aller Städte: node sammler/sammeln.js [--nur-fehlende] [kennung …]
// Jede Stadt läuft in einem eigenen Prozess: Fehler oder Hänger betreffen die anderen nicht.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { staedte, datenOrdner } = require('./stadt.js');
const ROOT = path.join(__dirname, '..');
const sek = Number(process.env.REFRESH_TIMEOUT_SEC || 90);

function sammle(kennung, { befehl = [path.join(ROOT, 'server.js'), '--refresh-only'], hartMs = (sek + 300) * 1000 } = {}) {
  return new Promise((ok) => {
    // nur das Nötigste weitergeben – Spezial-Module sollen keine Zugangsdaten aus der Umgebung sehen
    const env = { PATH: process.env.PATH, HOME: process.env.HOME, TZ: process.env.TZ || 'UTC', STADT: kennung, REFRESH_TIMEOUT_SEC: String(sek) };
    const p = spawn(process.execPath, befehl, { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
    for (const s of [p.stdout, p.stderr]) s.on('data', (d) => String(d).trimEnd().split('\n').forEach((z) => console.log(`[${kennung}] ${z}`)));
    let hart = false;
    const t = setTimeout(() => { hart = true; p.kill('SIGKILL'); }, hartMs);
    p.on('error', (e) => { clearTimeout(t); ok(String(e)); });
    p.on('close', (c) => { clearTimeout(t); ok(hart ? 'Zeitlimit überschritten, abgebrochen' : c ? `Fehlercode ${c}` : null); });
  });
}
async function sammleAlle(liste, { gleichzeitig = 4, ...opt } = {}) {
  const fehler = {}, rest = [...liste];
  await Promise.all(Array.from({ length: gleichzeitig }, async () => {
    for (let k; (k = rest.shift());) { const f = await sammle(k, opt); if (f) { fehler[k] = f; console.log(`::warning::Sammeln für ${k} fehlgeschlagen: ${f}`); } }
  }));
  return fehler;
}
module.exports = { sammle, sammleAlle };
if (require.main === module) {
  const args = process.argv.slice(2), namen = args.filter((a) => !a.startsWith('--'));
  let liste = namen.length ? namen : staedte();
  if (args.includes('--nur-fehlende')) liste = liste.filter((k) => !fs.existsSync(path.join(datenOrdner(k), 'events.json')));
  console.log(liste.length ? `Sammle: ${liste.join(', ')}` : 'Alle Städte haben bereits Daten');
  sammleAlle(liste).then((f) => process.exit(liste.length && Object.keys(f).length === liste.length ? 1 : 0)); // einzelne Ausfälle stoppen die übrigen nicht
}
