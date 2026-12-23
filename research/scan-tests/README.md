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

## Was sich mit den Läufen geändert hat

- **1-vorher:** Entscheidung der App bis zum 23. Dezember 2026, gerechnet mit den Daten von Lauf 2, damit nur der Code verschieden ist. Diese App zeigte den besten Treffer immer als Antwort.
- **2-rueckfrage:** Sicher heisst nur noch, was Marke, Name und Zeichen auf der Packung tragen. Dadurch sinkt die falsche Bewertung stark, und die App fragt öfter nach. «Nicht erkannt» steigt aus demselben Grund: Ein Teil der früheren falschen und zufällig richtigen Antworten ist jetzt eine Frage, bei der der richtige Artikel nicht unter den Vorschlägen ist. Schwellen auf den Bildern zum Messen verglichen (früherer Stand desselben Tages, 320 Bilder, ohne Laden): streng 3 falsche Bewertungen und 84 Rückfragen mit dem richtigen Artikel, mittel 3 und 58, locker 8 und 45. Gewählt ist mittel.
- **3-regional:** gleicher Code, dazu die übrigen regionalen Migros-Artikel (Milch, Käse, Eier, Fisch und weitere).

Nach dem ersten Durchgang wurden Erwartungen auf neun Bildern zum Messen korrigiert, weil sie sichtbar etwas anderes zeigen (Kassenzettel, mehrere Preisschilder). Alle Läufe sind mit den korrigierten Erwartungen gerechnet.

## Läufe im Vergleich, nur Bilder zum Messen

### ohne Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 319 | 261 (81.8 %) | 6 (1.9 %) | 11 (3.4 %) | 23 (7.2 %) | 18 (5.6 %) |
| 2026-12-23-2-rueckfrage | 319 | 226 (70.8 %) | 56 (17.6 %) | 20 (6.3 %) | 15 (4.7 %) | 2 (0.6 %) |
| 2026-12-23-3-regional | 319 | 226 (70.8 %) | 55 (17.2 %) | 21 (6.6 %) | 16 (5 %) | 1 (0.3 %) |

### richtiger Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 319 | 281 (88.1 %) | 3 (0.9 %) | 9 (2.8 %) | 9 (2.8 %) | 17 (5.3 %) |
| 2026-12-23-2-rueckfrage | 319 | 241 (75.5 %) | 52 (16.3 %) | 17 (5.3 %) | 7 (2.2 %) | 2 (0.6 %) |
| 2026-12-23-3-regional | 319 | 241 (75.5 %) | 52 (16.3 %) | 17 (5.3 %) | 8 (2.5 %) | 1 (0.3 %) |

### falscher Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 319 | 169 (53 %) | 28 (8.8 %) | 21 (6.6 %) | 60 (18.8 %) | 41 (12.9 %) |
| 2026-12-23-2-rueckfrage | 319 | 200 (62.7 %) | 62 (19.4 %) | 35 (11 %) | 19 (6 %) | 3 (0.9 %) |
| 2026-12-23-3-regional | 319 | 198 (62.1 %) | 62 (19.4 %) | 36 (11.3 %) | 21 (6.6 %) | 2 (0.6 %) |

## Echte Handyfotos und Produktbilder getrennt, ohne Laden

### Handyfoto im Laden

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 44 | 34 (77.3 %) | 2 (4.5 %) | 2 (4.5 %) | 5 (11.4 %) | 1 (2.3 %) |
| 2026-12-23-2-rueckfrage | 44 | 31 (70.5 %) | 7 (15.9 %) | 2 (4.5 %) | 4 (9.1 %) | 0 (0 %) |
| 2026-12-23-3-regional | 44 | 31 (70.5 %) | 6 (13.6 %) | 3 (6.8 %) | 4 (9.1 %) | 0 (0 %) |

### Nutzerfoto

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 253 | 210 (83 %) | 4 (1.6 %) | 7 (2.8 %) | 18 (7.1 %) | 14 (5.5 %) |
| 2026-12-23-2-rueckfrage | 253 | 184 (72.7 %) | 42 (16.6 %) | 15 (5.9 %) | 11 (4.3 %) | 1 (0.4 %) |
| 2026-12-23-3-regional | 253 | 184 (72.7 %) | 41 (16.2 %) | 15 (5.9 %) | 12 (4.7 %) | 1 (0.4 %) |

### Nutzerfoto, künstlich verschlechtert

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 6 | 4 (66.7 %) | 0 (0 %) | 2 (33.3 %) | 0 (0 %) | 0 (0 %) |
| 2026-12-23-2-rueckfrage | 6 | 3 (50 %) | 1 (16.7 %) | 2 (33.3 %) | 0 (0 %) | 0 (0 %) |
| 2026-12-23-3-regional | 6 | 3 (50 %) | 1 (16.7 %) | 2 (33.3 %) | 0 (0 %) | 0 (0 %) |

### Produktbild

| | Bilder | richtig | unsicher, richtiger dabei | nicht erkannt | falsch, gleiche Bewertung | falsche Bewertung |
|---|---|---|---|---|---|---|
| 2026-12-23-1-vorher | 16 | 13 (81.3 %) | 0 (0 %) | 0 (0 %) | 0 (0 %) | 3 (18.8 %) |
| 2026-12-23-2-rueckfrage | 16 | 8 (50 %) | 6 (37.5 %) | 1 (6.3 %) | 0 (0 %) | 1 (6.3 %) |
| 2026-12-23-3-regional | 16 | 8 (50 %) | 7 (43.8 %) | 1 (6.3 %) | 0 (0 %) | 0 (0 %) |

## Bilder ohne richtige Antwort (Artikel fehlt in den Daten, Rückseite ohne Namen, Kassenzettel), ohne Laden

| | Bilder | richtig nicht erkannt | nur als Frage | falsch bewertet |
|---|---|---|---|---|
| 2026-12-23-1-vorher | 68 | 39 | 12 | 17 |
| 2026-12-23-2-rueckfrage | 68 | 38 | 25 | 5 |
| 2026-12-23-3-regional | 68 | 38 | 25 | 5 |

## Bilder je Laden und Gruppe

| | migros | coop | aldi | lidl | denner | ? |
|---|---|---|---|---|---|---|
| Joghurt | 14 | 8 | 16 | 13 | 11 | 0 |
| Süsses und Backwaren | 29 | 14 | 16 | 14 | 11 | 0 |
| Wurst | 7 | 10 | 8 | 14 | 18 | 0 |
| Milch | 8 | 15 | 6 | 9 | 6 | 0 |
| Käse | 16 | 9 | 14 | 8 | 7 | 0 |
| Fisch | 6 | 8 | 6 | 6 | 6 | 0 |
| Fertiggericht | 15 | 23 | 11 | 13 | 15 | 0 |
| Geflügel | 5 | 6 | 3 | 3 | 6 | 0 |
| Fleisch | 34 | 4 | 2 | 0 | 0 | 0 |
| ohne Eintrag | 36 | 16 | 26 | 7 | 10 | 4 |
| Eier | 6 | 6 | 2 | 1 | 1 | 0 |
