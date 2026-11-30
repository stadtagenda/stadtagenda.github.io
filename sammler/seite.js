// Füllt die Vorlagen der Oberfläche (index.html, manifest.webmanifest) mit den Angaben einer Stadt
'use strict';
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const titel = (stadt) => stadt.titel || `Agenda ${stadt.stadt}`;
const link = (url, text) => (/^https:\/\//i.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text));

function quellenListe(stadt) {
  return stadt.quellen.map((q) => (q.typ === 'telegram'
    ? `Telegram: ${q.kanaele.map((k) => link(`https://t.me/s/${k.name}`, k.anzeige || k.name)).join(', ')}`
    : link(q.website || q.url, q.anzeige || q.name))).join(' ·\n      ');
}
// Hinweis, wie man für diese Stadt weitere Quellen vorschlägt oder selbst einträgt
const REPO = 'https://github.com/stadtagenda/stadtagenda.github.io';
function mitmachen(stadt) {
  const vorschlag = `${REPO}/issues/new?title=${encodeURIComponent(`Neue Quelle für ${stadt.stadt}`)}&body=${encodeURIComponent('Name der Quelle:\nLink zu den Terminen:\n')}`;
  return `➕ <b>Fehlt eine Quelle für ${esc(stadt.stadt)}?</b> ${link(vorschlag, 'Schlag sie auf GitHub vor')} (Konto nötig) oder trag sie selbst in ${link(`${REPO}/blob/main/staedte/${stadt.kennung}.yml`, `staedte/${stadt.kennung}.yml`)} ein – ${link(`${REPO}/blob/main/CONTRIBUTING.md#eine-quelle-zu-einer-vorhandenen-stadt-hinzufügen`, 'so geht’s')}.`;
}
function fuelle(datei, inhalt, stadt, { statisch = false } = {}) {
  if (datei !== 'index.html' && datei !== 'manifest.webmanifest') return inhalt;
  const json = (s) => JSON.stringify(String(s)).slice(1, -1);
  const html = {
    TITEL: esc(titel(stadt)), STADT: esc(stadt.stadt), QUELLEN: quellenListe(stadt), MITMACHEN: mitmachen(stadt),
    META: [...(statisch ? [['mode', 'static']] : []), ['kennung', stadt.kennung], ['stadt', stadt.stadt], ['titel', titel(stadt)]]
      .map(([n, v]) => `<meta name="agenda-${n}" content="${esc(v)}">`).join('\n  '),
    UEBERSICHT: statisch ? '<p><a href="../">Andere Städte</a></p>' : '',
  };
  const werte = datei === 'index.html' ? html : { TITEL: json(titel(stadt)), STADT: json(stadt.stadt) };
  return String(inhalt).replace(/\{\{([A-Z]+)\}\}/g, (m, k) => (Object.hasOwn(werte, k) ? werte[k] : m));
}
function uebersicht(inhalt, liste) {
  const karten = [...liste].sort((a, b) => a.stadt.localeCompare(b.stadt, 'de'))
    .map((s) => `<a class="city" href="${esc(s.kennung)}/">${esc(s.stadt)} <span>→</span></a>`).join('\n    ');
  return String(inhalt).replace('{{STAEDTE}}', () => karten);
}
module.exports = { fuelle, uebersicht, titel };
