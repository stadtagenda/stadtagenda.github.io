# Kandidaten für weitere Quellen

Geprüft am 30.11.2026. **Noch nicht eingebaut**; eingebaute Quellen stehen in `staedte/<kennung>.yml`.
Wer eine Quelle einbaut, streicht sie hier und prüft vorher die Nutzungsbedingungen der Seite.

- *Termine*: Zahl der **Datumsangaben** auf der Seite für die nächsten 21 Tage, also ein Richtwert. „exakt“ = über eine Schnittstelle gezählt.
- *GitHub*: Antwortete die Seite auf einem Rechner von GitHub mit HTTP 200? „?“ = nicht getestet.
- Alle Kandidaten in den Tabellen: `robots.txt` erlaubt den Abruf oder es gibt keine gültige (Troubleyn, Elcker-Ik, Junges Theater, Neue Filmbühne, Beethoven Orchester). Nutzungsbedingungen wurden nicht gelesen.

## Antwerpen

| Quelle | Was | Termine | GitHub | Aufwand, Hinweise |
|---|---|---|---|---|
| [Trix](https://www.trixonline.be/nl/programma) | Konzerte | 25 | ✓ | eigenes Modul; teils in inAntwerpen |
| [Het Bos](https://www.hetbos.be/programma) | Konzerte, Bücher, Alternatives | 23 | ✓ | eigenes Modul |
| [De Cinema](https://decinema.be/) | Arthouse-Kino | 21 | ✓ | eigenes Modul |
| [Fakkeltheater](https://www.fakkeltheater.be/programma/) | Theater, Musical | 18 | ✓ | eigenes Modul |
| [De Studio](https://destudio.com/nl/programma/grid/all) | Theater, Jugend, Musik | 15 | ✓ | eigenes Modul |
| [Arenberg](https://www.arenbergschouwburg.be/nl/programma) | Comedy, Theater, Konzerte | 15 | ✓ | eigenes Modul |
| [Rataplan](https://www.rataplanvzw.be/kalender) | Konzerte, Film, Familie | 14 | ✓ | eigenes Modul |
| [HETPALEIS](https://www.hetpaleis.be/nl/programma) | Kinder- und Jugendtheater | 13 | ✓ | eigenes Modul |
| [Troubleyn](https://www.troubleyn.be/) | Tanz, Performance | 12 | ✓ | eigenes Modul |
| [Peperfabriek](https://www.peperfabriek.be/nl/programma), [Elcker-Ik](https://www.elcker-ik.be/nl/programma) | Workshops, Kurse, Bildung | 12 | ✓ | vermutlich ein Modul für beide |
| [M HKA](https://www.muhka.be/programma/activiteiten/) | Museum, Führungen | 8 | ✓ | eigenes Modul |
| [FOMU](https://fomu.be/kalender) | Fotomuseum | 6 | ✓ | eigenes Modul |
| [MAS](https://mas.be/nl/kalender), [Red Star Line](https://redstarline.be/nl/kalender), [Letterenhuis](https://letterenhuis.be/nl/kalender) | städtische Museen | 9 | ✓ | vermutlich ein Modul für alle |
| [Het Perron](https://hetperron.be/programma/podium) | Kulturzentrum | 6 | ✓ | eigenes Modul |
| [AMUZ](https://amuz.be/) | Alte Musik | 2 | ✓ | eigenes Modul |
| [wattedoen.be](https://www.wattedoen.be/antwerpen) | Sammelkalender | etwa 27 | ? | schema.org-Daten (53 Events auf der Seite), Bedingungen prüfen |
| [Podiuminfo](https://www.podiuminfo.nl/concertagenda/antwerpen/antwerpen/) | Konzert-Sammelkalender | etwa 46 | ? | schema.org-Daten; `Crawl-delay: 1`, Bedingungen prüfen |
| [evenitto](https://evenitto.com/be/nl/antwerpen) | Sammelkalender | 18 | ? | Bedingungen prüfen |

**Termine vorhanden, Aufbau noch ungeklärt** (GitHub ✓): [Hannah Arendt Instituut](https://hannah-arendt.institute/agenda/),
[deBuren](https://www.deburen.eu/programma), [Toneelhuis](https://toneelhuis.be/nl/programma/), [Kavka](https://kavka.be/),
[Zuiderpershuis](https://www.zuiderpershuis.be/nl/agenda), [Uni Antwerpen](https://www.uantwerpen.be/nl/activiteiten/),
[Monty](https://monty.be/programma/), [Plantin-Moretus](https://museumplantinmoretus.be/nl/kalender),
[Vredescentrum](https://www.vredescentrum.be/publieksactiviteiten).
GitHub nicht getestet: [Stadsmagazijn](https://stadsmagazijn.antwerpen.be/programma) (städtisch, Termine nicht ausgelesen).

**Offizieller Stadtkalender:** Es gibt keinen abrufbaren. `antwerpen.be` und `visit.antwerpen.be` weisen automatische Abrufe ab (HTTP 403),
`uitinvlaanderen.be` verlangt eine Prüfung als Mensch (HTTP 405). Solche Sperren umgehen wir nicht. Das Open-Data-Portal
der Stadt lieferte bei der Suche nach „evenementen“ keinen Veranstaltungsdatensatz.

**UiTdatabank** (die flämische Veranstaltungsdatenbank von publiq) wäre der große Kalender; Stand der Bedingungen 2024:
- Zugang zur Search API [ab 125 € im Jahr](https://www.publiq.be/nl/projecten/publiq-platform/prijzen) je Website, Testumgebung kostenlos,
  für Mitglieder des UiTnetwerk eventuell gratis. Eine kostenlose Stufe für Ehrenamtliche ist nicht beschrieben.
- [Pflicht](https://www.publiq.be/nl/projecten/publiq-platform/gebruiksvoorwaarden): Quelle nennen, in Übersichten mit Link auf uitinvlaanderen.be.
  Schlüssel sind persönlich und dürfen nicht weitergegeben werden; nur nichtkommerziell.
- Ob die öffentliche Wiederveröffentlichung als statische Datei erlaubt ist, steht dort nicht. Vorher bei publiq nachfragen.
- Ein Schlüssel gehört in ein GitHub-Secret. Der Sammler gibt Stadtprozessen keine Geheimnisse weiter; das müsste bewusst ergänzt werden.

**Geht nicht:** Antwerp Symphony Orchestra (412), DIVA, Bibliothek Permeke (403), Songkick (406), Resident Advisor, gva.be, TicketSwap (403),
Eventbrite (HTTP 405 von GitHub).

**Vor dem Einbau Nutzungsbedingungen lesen:** allevents.in, Meetup und Bandsintown liefern Daten; Ticketmaster hat eine
Entwickler-Schnittstelle, die einen Schlüssel verlangt. Masereelfonds (43 Datumsangaben) müsste auf Antwerpen gefiltert werden.

## Bonn

| Quelle | Was | Termine | GitHub | Aufwand, Hinweise |
|---|---|---|---|---|
| [Evangelisches Forum](https://www.evforum-bonn.de/) | Vorträge, Kurse, Kreise | 79 exakt | ? | `wordpress-tribe`; 78 davon fehlen bisher, auch viele Gymnastik- und Seniorentermine |
| [bonn.jetzt](https://bonn.jetzt/) | freier Kalender | 56 exakt | ? | `gancio`; 27 fehlen bisher (Telegram-Kanal ist schon dabei), teils doppelte Einträge |
| [Beethoven-Haus](https://www.beethoven.de/de/veranstaltungen) | Konzerte, Führungen | 40 | ? | eigenes Modul |
| [Junges Theater](https://www.jt-bonn.de/) | Theater | 11 | ? | eigenes Modul |
| [Bonner Kinemathek](https://www.bonnerkinemathek.de/) | Kino | 11 | ? | eigenes Modul |
| [Beethoven Orchester](https://www.beethoven-orchester.de/) | Konzerte | 11 | ? | eigenes Modul |
| [Neue Filmbühne/Rex](https://www.rex-filmbuehne.de/) | Kino | 8 | ? | eigenes Modul |
| [Frauenmuseum](https://frauenmuseum.de/) | Museum, Treffen | 7 exakt | ? | `wordpress-tribe`; 2 fehlen bisher |
| [Bundeszentrale für politische Bildung](https://www.bpb.de/veranstaltungen/) | Politik | 7 | ? | bundesweit, filtern |
| [Haus der Geschichte](https://www.hdg.de/haus-der-geschichte/veranstaltungen) | Museum | 4 | ? | eigenes Modul |
| [Kult41](https://www.kult41.de/) | Musik, Alternatives | 4 | ? | eigenes Modul |
| [WOKI](https://www.woki.de/) | Kino | 4 | ? | eigenes Modul |
| [Literaturhaus](https://www.literaturhaus-bonn.de/) | Lesungen | 3 exakt | ? | `wordpress-tribe`; 2 fehlen bisher |
| [Contra-Kreis](https://www.contra-kreis-theater.de/) | Theater | 3 | ? | eigenes Modul |
| [Brotfabrik](https://www.brotfabrik-bonn.de/) | Bühne | 3 | ? | eigenes Modul |

Termine auf der geprüften Seite nicht lesbar (andere Unterseite nötig): Bundeskunsthalle, Pantheon, Springmaus, VHS, BICC,
Rosa-Luxemburg-Stiftung NRW, Heinrich-Böll-Stiftung NRW, Oscar-Romero-Haus, MIGRApolis, Bonn im Wandel, bonn.digital, HCM, Evangelische Akademie.
Nicht nutzbar: Konrad-Adenauer-Stiftung (HTTP 403).
