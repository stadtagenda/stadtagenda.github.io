'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { baue, oeffentlich } = require('../bauen.js');
const { fuelle } = require('../seite.js');
const { datenOrdner, ladeStadt } = require('../stadt.js');
const { sammleAlle } = require('../sammeln.js');
const temp = (fn) => async () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'agenda-')); try { await fn(d); } finally { fs.rmSync(d, { recursive: true, force: true }); } };
const yml = (stadt, kennung, extra = '') => `stadt: ${stadt}\nkennung: ${kennung}\nzeitzone: Europe/Berlin\n${extra}quellen:\n  - { name: "Verein ${stadt}", typ: ical, url: "https://example.org/${kennung}.ics", website: "https://example.org/${kennung}" }\n`;

test('zwei Städte: eigene Ordner, Titel, Quellen und Daten', temp((d) => {
  const dir = path.join(d, 'staedte'), daten = path.join(d, 'data'), ziel = path.join(d, '_site');
  fs.mkdirSync(dir); fs.mkdirSync(path.join(daten, 'koeln'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'koeln.yml'), yml('Köln', 'koeln')); fs.writeFileSync(path.join(dir, 'aachen.yml'), yml('Aachen', 'aachen', 'titel: Öcher Agenda\n'));
  fs.writeFileSync(path.join(daten, 'koeln', 'events.json'), JSON.stringify({ updated: 1, events: [{ id: 'a', title: 'X', desc: 'ä'.repeat(500) }], posts: [{ text: 'geheim' }] }));
  baue({ ziel, dir, daten });
  const lies = (f) => fs.readFileSync(path.join(ziel, f), 'utf8');
  const k = lies('koeln/index.html'), a = lies('aachen/index.html');
  assert.match(k, /<title>Agenda Köln</); assert.match(a, /<title>Öcher Agenda</); assert.match(k, /agenda-mode" content="static"/); assert.match(k, /agenda-kennung" content="koeln"/);
  assert.match(k, /Fehlt eine Quelle für Köln\?.*issues\/new\?title=Neue%20Quelle%20f%C3%BCr%20K%C3%B6ln.*blob\/main\/staedte\/koeln\.yml/); assert.match(a, /staedte\/aachen\.yml/);
  assert.match(k, /Verein Köln/); assert.doesNotMatch(k, /Aachen|uni-bonn|bonn\.de/); assert.doesNotMatch(a, /Köln/);
  for (const f of ['koeln/index.html', 'koeln/manifest.webmanifest', 'index.html']) assert.doesNotMatch(lies(f), /\{\{/, f);
  assert.equal(JSON.parse(lies('koeln/manifest.webmanifest')).name, 'Agenda Köln');
  assert.match(lies('index.html'), /href="aachen\/">Aachen[\s\S]*href="koeln\/">Köln/);
  const e = JSON.parse(lies('koeln/events.json')); assert.equal(e.posts.length, 0); assert.equal([...e.events[0].desc].length, 300);
  assert.deepEqual(JSON.parse(lies('aachen/events.json')).events, []); // noch ohne Daten
}));
test('Angaben aus der Stadt-Datei können kein HTML einschleusen', () => {
  const s = { stadt: '"><script>x</script>', titel: '$& {{QUELLEN}} <b>"', kennung: 'x', quellen: [{ name: '<img src=x>', typ: 'ical', url: 'javascript:alert(1)' }] };
  const h = fuelle('index.html', '<title>{{TITEL}}</title>{{META}}<p>{{STADT}} {{QUELLEN}}</p>', s);
  assert.doesNotMatch(h, /<script>|<img|<b>|href=/); assert.match(h, /\$&amp; \{\{QUELLEN\}\} &lt;b&gt;/);
  assert.equal(JSON.parse(fuelle('manifest.webmanifest', '{"name":"{{TITEL}}"}', s)).name, s.titel);
});
test('alte Bonner Daten ziehen um, ohne andere Ordner anzufassen', temp((d) => {
  fs.writeFileSync(path.join(d, 'events.json'), '{"n":1}'); fs.writeFileSync(path.join(d, 'ics-cache.json'), '{}');
  assert.equal(datenOrdner('koeln', d), path.join(d, 'koeln')); assert.ok(fs.existsSync(path.join(d, 'events.json')));
  const b = datenOrdner('bonn', d); assert.equal(fs.readFileSync(path.join(b, 'events.json'), 'utf8'), '{"n":1}'); assert.ok(fs.existsSync(path.join(b, 'ics-cache.json'))); assert.ok(!fs.existsSync(path.join(d, 'events.json')));
  fs.writeFileSync(path.join(d, 'events.json'), '{"n":2}'); datenOrdner('bonn', d); assert.equal(fs.readFileSync(path.join(b, 'events.json'), 'utf8'), '{"n":1}');
  for (const k of ['..', 'a/b', '']) assert.throws(() => datenOrdner(k, d));
}));
test('sammeln: Absturz und Hänger einer Stadt betreffen andere nicht, keine Zugangsdaten in der Umgebung', temp(async (d) => {
  const f = path.join(d, 'x.js');
  fs.writeFileSync(f, `const k=process.env.STADT; if(k==='kaputt')process.exit(3); else if(k==='haengt')setInterval(()=>{},1e3); else require('fs').writeFileSync(${JSON.stringify(d)}+'/'+k, Object.keys(process.env).join());`);
  process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN = 'geheim';
  const r = await sammleAlle(['kaputt', 'haengt', 'gut'], { befehl: [f], hartMs: 1500, gleichzeitig: 2 });
  delete process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  assert.deepEqual(Object.keys(r).sort(), ['haengt', 'kaputt']); assert.doesNotMatch(fs.readFileSync(path.join(d, 'gut'), 'utf8'), /TOKEN/);
}));
test('die echten Stadt-Dateien lassen sich bauen', temp((d) => { assert.ok(baue({ ziel: path.join(d, 's'), daten: path.join(d, 'leer') }).some((s) => s.kennung === 'bonn')); assert.equal(ladeStadt('bonn').titel, 'Bonner Agenda'); }));
test('veröffentlicht werden nur vorgesehene Felder', () => assert.deepEqual(Object.keys(oeffentlich({ events: [], speicher: 1, favorites: 2 })).sort(), ['errors', 'events', 'posts', 'updated', 'window']));
