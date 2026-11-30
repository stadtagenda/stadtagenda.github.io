// Fortschritt je Quelle fürs Protokoll: Quellen, die fertig sind, sofort; laufende nur in Abständen und nur bei Änderung
'use strict';
const FERTIG = /^[✓✗⏱]/u;
function fortschritt(state, { schreibe = console.log, jetzt = Date.now, takt = 15000 } = {}) {
  const start = jetzt(), alt = {}, zuletzt = {};
  const zeit = () => { const s = Math.round((jetzt() - start) / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const einzeilig = (t) => String(t).replace(/\s+/g, ' ').slice(0, 160);
  const zeige = () => {
    const eintraege = Object.entries(state.progress), fertig = eintraege.filter(([, v]) => FERTIG.test(v)).length;
    for (const [k, v] of eintraege) {
      if (alt[k] === v || (!FERTIG.test(v) && jetzt() - (zuletzt[k] ?? -Infinity) < takt)) continue;
      alt[k] = v; zuletzt[k] = jetzt();
      schreibe(`${zeit()}  ${einzeilig(k)}: ${einzeilig(v)}${FERTIG.test(v) ? `  (${fertig}/${eintraege.length} Quellen fertig)` : ''}`);
    }
  };
  const ende = (anzahl) => {
    zeige();
    schreibe(`--- Ergebnis nach ${zeit()}: ${anzahl} Termine ---`);
    for (const [k, v] of Object.entries(state.progress)) schreibe(`${einzeilig(v).padEnd(14)} ${einzeilig(k)}${state.errors[k] ? `  – ${einzeilig(state.errors[k])}` : ''}`);
  };
  return { zeige, ende };
}
module.exports = { fortschritt };
