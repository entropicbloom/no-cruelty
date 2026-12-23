# Messungen des Foto-Scanners

Von `scripts/scan_report.mjs` geschrieben, Einleitung in `about.md`.

Vor jeder Änderung am Scanner läuft der ganze Satz, und keine Fehlerquote darf ohne genannten Grund steigen. Zwei Arten von Fehlern, nie zusammengezählt:

- **nicht erkannt:** Der Artikel steht in den Daten, die App nennt ihn nicht und zeigt ihn auch nicht als Vorschlag.
- **falsch erkannt:** Die App nennt einen anderen Artikel, mit gleicher oder mit falscher Bewertung. Die falsche Bewertung ist der schlimmste Fehler.

«Unsicher, richtiger dabei» heisst: Die App fragt nach, und der richtige Artikel ist unter den höchstens drei Vorschlägen. Artikel, die in den Daten fehlen, zählen getrennt: Dort ist «nicht erkannt» richtig.

Wie gemessen wird: Jedes Bild ging einmal an die Schnittstelle der Live-Seite (`/api/identify`, 23. Dezember 2026). Die Antworten sind zwischengespeichert, die Suche, der zweite Blick und die Entscheidung laufen danach mit dem Code des jeweiligen Stands. Der Strichcode-Leser im Browser ist nicht Teil dieser Messung. «Falscher Laden» heisst, dass absichtlich ein anderer Laden gewählt ist. Rund ein Drittel der Bilder dient zum Einstellen (`half: tune`), die Tabellen zeigen nur die übrigen.

Die erwartete Antwort kommt vom Strichcode des Bildes (Open Food Facts, Open Prices) oder von der Artikelseite. Wo das Bild sichtbar etwas anderes zeigt, ist sie von Hand korrigiert (`note` in `pictures.json`). Derselbe Markenartikel im Eintrag eines anderen Ladens gilt als richtig, wenn Name und Bewertung gleich sind. Bilder liegen nicht im Repository, nur Quelle und Prüfsumme.

Bekannte Lücken des Satzes: wenig Frischfleisch ausserhalb der Migros, wenige Eier bei Aldi, Lidl und Denner, und echte Handyfotos aus dem Laden vor allem von Migros und Coop.

Wiederholen: `node scripts/scan_measure.mjs <Ordner>` je Laden-Fall (`MODE=0`, `1`, `2`, mit `OUT=<Datei>`), danach `node scripts/scan_report.mjs`.

## Läufe im Vergleich, nur Bilder zum Messen

### ohne Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 320 | 258 (80.6 %) | 6 (1.9 %) | 10 (3.1 %) | 24 (7.5 %) | 22 (6.9 %) |
| 2026-12-23-2-rueckfrage | 320 | 222 (69.4 %) | 58 (18.1 %) | 23 (7.2 %) | 14 (4.4 %) | 3 (0.9 %) |

### richtiger Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 320 | 276 (86.3 %) | 2 (0.6 %) | 10 (3.1 %) | 10 (3.1 %) | 22 (6.9 %) |
| 2026-12-23-2-rueckfrage | 320 | 236 (73.8 %) | 56 (17.5 %) | 19 (5.9 %) | 6 (1.9 %) | 3 (0.9 %) |

### falscher Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 321 | 161 (50.2 %) | 33 (10.3 %) | 26 (8.1 %) | 60 (18.7 %) | 41 (12.8 %) |
| 2026-12-23-2-rueckfrage | 320 | 196 (61.3 %) | 64 (20 %) | 39 (12.2 %) | 17 (5.3 %) | 4 (1.3 %) |

## Echte Handyfotos und Produktbilder getrennt, ohne Laden

### Handyfoto im Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 46 | 31 (67.4 %) | 2 (4.3 %) | 3 (6.5 %) | 6 (13 %) | 4 (8.7 %) |
| 2026-12-23-2-rueckfrage | 46 | 29 (63 %) | 5 (10.9 %) | 6 (13 %) | 4 (8.7 %) | 2 (4.3 %) |

### Nutzerfoto

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 253 | 213 (84.2 %) | 3 (1.2 %) | 5 (2 %) | 18 (7.1 %) | 14 (5.5 %) |
| 2026-12-23-2-rueckfrage | 253 | 183 (72.3 %) | 44 (17.4 %) | 15 (5.9 %) | 10 (4 %) | 1 (0.4 %) |

### Nutzerfoto, künstlich verschlechtert

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 6 | 3 (50 %) | 1 (16.7 %) | 2 (33.3 %) | 0 (0 %) | 0 (0 %) |
| 2026-12-23-2-rueckfrage | 6 | 3 (50 %) | 1 (16.7 %) | 2 (33.3 %) | 0 (0 %) | 0 (0 %) |

### Produktbild

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 15 | 11 (73.3 %) | 0 (0 %) | 0 (0 %) | 0 (0 %) | 4 (26.7 %) |
| 2026-12-23-2-rueckfrage | 15 | 7 (46.7 %) | 8 (53.3 %) | 0 (0 %) | 0 (0 %) | 0 (0 %) |

## Bilder ohne richtige Antwort (Artikel fehlt in den Daten, Rückseite ohne Namen, Kassenzettel), ohne Laden

| | Bilder | richtig nicht erkannt | nur als Frage | falsch bewertet |
|---|---|---|---|---|
| 2026-12-23-1-vorher | 67 | 40 | 16 | 11 |
| 2026-12-23-2-rueckfrage | 67 | 39 | 23 | 5 |

## Bilder je Laden und Gruppe

| | migros | coop | aldi | lidl | denner | ? |
|---|---|---|---|---|---|---|
| Joghurt | 14 | 8 | 16 | 13 | 11 | 0 |
| Süsses und Backwaren | 30 | 15 | 16 | 14 | 11 | 0 |
| Wurst | 7 | 10 | 8 | 15 | 18 | 0 |
| Milch | 8 | 15 | 6 | 9 | 6 | 0 |
| Käse | 16 | 11 | 14 | 8 | 7 | 0 |
| Fisch | 6 | 8 | 6 | 6 | 6 | 0 |
| Fertiggericht | 15 | 23 | 11 | 13 | 15 | 0 |
| Geflügel | 5 | 6 | 3 | 3 | 6 | 0 |
| Fleisch | 34 | 4 | 2 | 0 | 0 | 0 |
| ohne Eintrag | 35 | 13 | 26 | 6 | 10 | 4 |
| Eier | 6 | 6 | 2 | 1 | 1 | 0 |
