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

## Billigeres Modell geprüft: Sonnet bleibt (24. Dezember 2026)

Das Lesen der Packung mit Claude Haiku 5.5 statt Claude Sonnet 5.5, gleiche Bilder, gleicher Prompt. Die Grenzen standen vor dem ersten Aufruf fest: höchstens eine falsche Bewertung mehr als Sonnet je Laden-Fall, «nicht erkannt» und «falsch, gleiche Bewertung» höchstens 2 Prozentpunkte mehr.

Falsche Bewertungen bei 319 Bildern mit bekannter Antwort (ohne Laden / richtiger Laden / falscher Laden):

| Modell | falsche Bewertung | Kosten pro Scan |
|---|---|---|
| Sonnet | 1 / 1 / 2 | $0.018 |
| Haiku ohne Nachdenken | 8 / 8 / 8 | $0.0008 |
| Haiku mit wenig Nachdenken | 4 / 4 / 6 | $0.0009 |
| zuerst Haiku ohne Nachdenken, bei Unsicherheit Sonnet | 8 / 8 / 9 | etwa $0.008 |
| zuerst Haiku mit wenig Nachdenken, bei Unsicherheit Sonnet | 4 / 4 / 6 | etwa $0.008 |

Der gemischte Weg hilft nicht, weil Haiku sich bei diesen Fehlern sicher ist. Sonnet, auf den Handyfotos ein zweites Mal gefragt, wich bei der falschen Bewertung um höchstens ein Bild ab. Die Kosten von Sonnet sind auf 103 Handyfotos gemessen.

**Regel:** Neue bezahlte Bildaufrufe nur, wenn Prompt, Modell oder Bild sich ändern. Alles danach (Suche, zweiter Blick, Entscheidung) rechnet auf den gespeicherten Antworten.
