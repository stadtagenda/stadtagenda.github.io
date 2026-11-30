# Agenda – lokale Termine als Web-App

**Bonn:** https://stadtagenda.github.io/bonn/ · **Antwerpen:** https://stadtagenda.github.io/antwerpen/

Die Agenda sammelt Vorträge, Lesungen, Diskussionen, Konzerte, Theater und offene Treffen aus vielen
lokalen Quellen – Stadt, Uni, Kulturorte und Initiativen – und zeigt sie übersichtlich auf einer Seite.
Du legst fest, was dich interessiert; gemerkt wird das nur auf deinem Gerät.

🔒 **Datenschutz:** Interessen, Stichwörter und Favoriten werden ausschließlich lokal im Browser
gespeichert. Es gibt kein Konto, keinen eigenen Server und kein Tracking – die Seite lädt nur die
öffentliche Terminliste.

💚 **Spenden:** Gefällt dir die Agenda? Dann unterstütze die [Datenburg e.V.](https://datenburg.org/) –
Bonner Hackspace und Chaostreff, gemeinnützig – mit einer
[Spende über Betterplace](https://www.betterplace.org/de/projects/157862).

## Funktionen

- Termine der nächsten 3 Wochen aus über zehn Quellen je Stadt, Dubletten werden zusammengeführt
- Themen mit 👍 / – / 🚫 bewerten, Stichwörter immer zeigen oder ausblenden, Orte und Quellen ausblenden
- „Für mich“ und „Alle“, Suche, Filter „Neu“ (seit < 24 h entdeckt)
- ⭐ Favoriten, 📅 „In Kalender“ (`.ics`-Datei mit Erinnerung am Vortag), Teilen
- Offline nutzbar (PWA mit Service Worker), auf dem Handy zum Homescreen hinzufügbar

## So funktioniert es

Eine Webseite darf fremde Seiten nicht direkt abrufen (CORS). Deshalb sammelt ein
[GitHub-Actions-Workflow](.github/workflows/pages.yml) einmal täglich (früh morgens) die Termine
aller Städte (`sammler/sammeln.js`), baut die Seite (`sammler/bauen.js`) und veröffentlicht sie auf
GitHub Pages. Der Browser lädt nur die fertige `events.json`.

Die Quellen einer Stadt stehen in [`staedte/<kennung>.yml`](staedte/bonn.yml). Aufbau des Projekts:
[ARCHITEKTUR.md](ARCHITEKTUR.md).

## Deine Stadt oder weitere Quellen hinzufügen

Meist reicht eine YAML-Datei mit den Quellen. Die Anleitung steht in **[CONTRIBUTING.md](CONTRIBUTING.md)**.
Nach dem Übernehmen erscheint die Stadt automatisch auf der Seite. Für eine vorhandene Stadt reicht ein
[Eintrag in ihrer Stadt-Datei](CONTRIBUTING.md#eine-quelle-zu-einer-vorhandenen-stadt-hinzufügen) oder ein Issue mit dem Link.

## Quellen

Jede Stadt-Datei nennt ihre Quellen: [Bonn](staedte/bonn.yml), [Antwerpen](staedte/antwerpen.yml).

### Bonn

| Quelle | Abruf |
|---|---|
| Veranstaltungskalender der Stadt Bonn (bonn.de) | RSS je Tag + iCal je Termin |
| Uni Bonn – Veranstaltungen | HTML-Liste |
| Institut für Philosophie, Uni Bonn | Plone-Liste |
| Systematische Theologie & Ethik (Sozialethik), Uni Bonn | Plone-Liste |
| IMPULSE, Uni Bonn | HTML |
| CST Uni Bonn | HTML, Datumsangaben aus Fließtext |
| Flying High Bonn | Gancio-API |
| bonn.jetzt (freier Kalender für Bonn) | Gancio-API |
| Harmonie Bonn (Konzerte) | WordPress/Tribe-REST-API |
| Theater Bonn | CultureBase-JSON |
| SDS – bundesweite Bildungsreihe | linke-sds.org/mitmachen |
| Datenburg (Hackspace) | feste Termine aus `staedte/bonn.yml` |
| Telegram-Kanäle (Flying High, Alte VHS, Bündnis gegen Rechts, Bonn.jetzt) | öffentliche Vorschau `t.me/s/<kanal>` |

Übernommen werden nur Titel, Zeit, Ort, Link und ein Auszug – für Details führt jeder Termin zur Quelle.

### Antwerpen

| Quelle | Abruf |
|---|---|
| De Roma, deSingel, Koningin Elisabethzaal, Den Hopsack, UCSIA | HTML-Programmlisten |
| Filmhuis Klappei | WordPress/Tribe-REST-API |
| inAntwerpen.be (Sammelkalender, unabhängig, nicht die Stadtverwaltung) | iCal, ohne redaktionelle Texte |
| Royal Antwerp FC, K Beerschot VA | Spielpläne der Vereine, nur Heimspiele |
| Antwerp Giants | TheSportsDB |
| Vogeltjesmarkt, Exotische Markt | feste Termine aus `staedte/antwerpen.yml` |

Geprüfte, noch nicht eingebaute Quellen für beide Städte: [QUELLEN.md](QUELLEN.md).

## Lokal entwickeln

Node.js ab Version 22:

```sh
npm ci --ignore-scripts                   # einmalig: yaml, ical.js, ajv
npm test                                  # Stadt-Dateien prüfen und Tests ausführen
PORT=8790 node server.js                  # Server mit Live-Abruf unter http://127.0.0.1:8790/
node sammler/sammeln.js                   # Termine aller Städte sammeln (nach data/<stadt>/)
node server.js --test-source "Uni Bonn"   # einzelne Quelle testen
node sammler/bauen.js                     # statische Seite nach _site/ bauen (wie auf GitHub Pages)
```

| Pfad | Inhalt |
|---|---|
| `staedte/` | eine Datei je Stadt: Quellen und Einstellungen |
| `schema/` | Format der Stadt-Dateien |
| `sammler/adapter/` | allgemeine Quellen-Typen |
| `sammler/spezial/` | Sonderfälle je Stadt, Vorlage in `_vorlage.js` |
| `core.js` | Erkennung, Klassifikation, Zusammenführung, Favoriten (läuft in Node und im Browser) |
| `server.js` | Sammeln per Kommandozeile und lokaler Entwicklungsserver |
| `public/` | Web-Oberfläche (HTML/CSS/JS, Service Worker, Icons) |
| `site-index.html` | Vorlage der Städte-Übersicht |
| `sammler/sammeln.js`, `bauen.js`, `seite.js` | alle Städte sammeln, Seite bauen, Vorlagen füllen |
| `android/`, `start.sh`, `serve.sh`, `remind.sh`, `setup-reminders.sh` | frühere Android-/Termux-Variante, nicht mehr lauffähig (letzter passender Stand: Commit `7832677`) |

## Lizenz

[AGPL-3.0](LICENSE): Wer eine veränderte Fassung online anbietet, muss deren Quellcode ebenfalls offenlegen.
