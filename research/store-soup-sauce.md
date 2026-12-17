# Suppen und Saucen nach Shop (abgerufen 2026-12-16)

Daten: `store-soup-sauce.json`, 83 Einträge (Migros 26, Coop 32, Aldi 12, Lidl 10, Denner 3), Stand nach der zweiten Prüfung. In der App die Gruppe «Suppen und Saucen» unter «Fertigprodukte», 83 Linien, davon 20 bewertet. Feld `subcategory`: soup (Suppen frisch, im Beutel, instant), bouillon (Bouillon, Fond, Bratensauce), pasta_sauce (Pastasaucen und Pesto), warm_sauce (warme Saucen wie Hollandaise oder Rahmsauce).

## Methode

- Drei Hilfsagenten (Migros, Coop, Aldi/Lidl/Denner): Suppen mit Fleisch, Brühe, Rahm, Käse, Butter oder Ei; Bouillon, Fond und Bratensauce mit Fleisch, Fleischextrakt oder tierischem Fett; Pastasaucen mit Fleisch, Käse, Rahm oder Ei (Bolognese, Ragù, Carbonara, Pesto); warme Saucen und Saucenpulver. Nicht erfasst: Dosensuppen (bei den Fertiggerichten, `store-ready-meals.md` und `store-canned.md`), Mayonnaise und kalte Saucen auf Mayonnaise-Basis (`store-mayonnaise.md`), Ketchup, Senf, Dressings, Dips, vegane Saucen.
- Quellen: Migipedia (wörtliche Migros-Produktdaten, über die Artikelnummer), Suchsnippets von coop.ch (403), aldi-suisse.ch und der Bildserver von Aldi (Packungsbilder), sortiment.lidl.ch (ohne Zutaten), denner.ch (nur Aktionen), Open Food Facts (Packungsfotos ab 2022), Herstellerseiten (maggi.ch, thomy.ch).
- Das Kontingent der Websuche war nach etwa der Hälfte der Recherche aufgebraucht; danach nur direkte Seitenabrufe.
- Gleiche Regeln wie bei den Salaten (`store-salad.md`). Fleischextrakt oder Fett zählt nur bei Bouillon und Bratensauce, wo es die tierische Hauptzutat ist; als Würze neben Fleisch oder Rahm wird es nicht aufgeführt (wie bei den Fertiggerichten). «Geflügel» ohne Tierart gilt als Fleisch ohne klare Tierart. Pecorino gilt als «andere Milch»; Grana Padano und Parmigiano nur mit genanntem Land als EU.
- Bewertung in der App (`_mix_entry`): nach dem Fleisch, ohne Fleisch nach Rahm, Käse oder Butter; bei mehreren Zutaten die schlechteste.
- Feld `products`: je Packung Name, EAN, URL, was gesehen wurde und das Prüfdatum.

## Ergebnis

- Bei Suppen und Saucen ist die Herkunft der tierischen Zutat selten angegeben: Fleisch, Käse oder Rahm machen meist weniger als 20 Prozent aus (LIV Art. 16). Bouillons und Saucenpulver der Markenhersteller (Knorr, Maggi, Thomy, Oswald, Barilla) nennen keine Herkunft.
- Bewertet sind vor allem Eigenmarken: bei Coop Betty-Bossi- und Fine-Food-Saucen mit Schweizer Fleisch oder Rahm (Schweizer Gesetz), Naturaplan Bio als Schweizer Bio ohne Knospe (Mindestwert RAUS); bei Migros zwei Migros-Bio-Suppen mit Knospe auf der Packung und italienische Bolognese-Saucen mit Fleisch aus der EU. Bei Aldi nur die Le-Gusto-Hühnersuppenwürfel (Huhn aus der EU), bei Lidl und Denner keine Linie.

## Zweite Prüfung (2026-12-16)

Zwei Agenten haben alle Einträge gegen die Quellen geprüft. Ihre Berichte:

### Migros und Coop

Ein zweiter Agent hat alle Migipedia-Seiten der Migros-Zeilen neu abgerufen (Zutaten, Preis, Verfügbarkeit, GTIN, Produktbilder), die Migros Tierwohl-Policy und den Forumsbeitrag von 2016 nachgelesen und für Migros und Coop die Packungen auf Open Food Facts über die API abgefragt und die Fotos ab 2022 gelesen. Die coop.ch-Seiten antworten weiterhin mit 403; Angaben, die nur aus Suchsnippets stammen, sind jetzt in jeder Notiz so bezeichnet und haben höchstens Vertrauen «medium». Jede Zeile hat jetzt eine Produktliste (`products`). 57 Zeilen vorher, 58 nachher (Migros 25 auf 26, Coop 32 auf 32). Zeilen mit angegebener Herkunft der Hauptzutat: 22 vorher, 23 nachher.

Korrigiert:

- migros: Agnesi Sugo alla Bolognese: Tierart Rind stammt nur von der Packung 2017; auf dem Rückseitenfoto vom März 2026 ist nur «… UE) (16%)» lesbar, der Zutatenname ist abgeschnitten, und die Rezeptur hat gewechselt. Bleibt EU ohne Label, Vertrauen von «medium» auf «low», Notiz neu.
- migros: La Reinese: Das Produktbild auf Migipedia zeigt «Il Ragù Classico» mit dem Siegel «Pomodoro e carne 100% italiani»; OFF-Fotos 2024 und 2025 derselben GTIN nennen Rindfleisch 18,4 % und Schweinefleisch 8,3 %. Jetzt Rind und Schwein EU ohne Label (Italien), Vertrauen «medium». Die zweite GTIN (Sugo con carne marchigiana, nur Packungen bis 2020) ist nicht übernommen.
- migros: Migros Bio Kürbissuppe und Rüeblisuppe (gekühlt): aufgeteilt. Kürbissuppe 500 ml und Rüeblisuppe tragen auf OFF-Packungsfotos von 2023 und 2025 das Knospe-Logo und stehen jetzt unter Knospe (Vertrauen «medium», weil die Migipedia-Bilder kein Logo zeigen). Kürbissuppe 300 ml bleibt CH-Bio ohne Knospe (kein Packungsfoto ab 2022). Die Forumsantwort von 2016 ist nachgelesen, aber zu alt und keine Packungsangabe; sie ist nicht mehr als Händlerregel eingetragen.
- migros: Knospe-Suppen (Art. 157001700000, 157001800000): Marke laut den strukturierten Daten der Seite «Migros Bio»; Zeilenname und Notiz angepasst.
- migros: Pesto aus Italien: Agnesi Pesto Genovese entfernt (Migipedia ohne Zutaten, Zutatenliste nur auf einer Packung von 2018). Il Pesto di Prà mit OFF-Zutatenfotos 2024 und 2025 belegt.
- migros: Bon Chef Saucenpulver: Rindfleischextrakt der Senfsauce gestrichen (Würzzutat neben Schmelzkäsepulver, nach der Regel für Fleischextrakt).
- migros: Thomy warme Saucen: Hollandaise laktosefrei 250 ml mit Migipedia-Seite als Beispiel und Beleg ergänzt (stand bisher nur in der Notiz).
- migros: Knorr Bouillon und Bratensauce: Herstellungsland des Töpfli Rind ist laut Migipedia Italien, nicht Schweiz.
- migros: Alnatura Bio Bolognese: Widerspruch auf Migipedia vermerkt (Beschreibung 14 % Rind und 6 % Schwein, Zutatenliste je 10 %).
- migros: Hühnerbouillon, Salsa all'Italiana, Fideli: Hinweis ergänzt, dass «Tierwohl n/5» auf Migipedia die Migros-eigene M-Check-Bewertung ist und kein Label.
- coop: Coop Bratensauce 150 g: Brasilien stand nur in einem Snippet einer Seite mit fehlerhaftem Titel, die Packungen bis 2021 nennen Italien. Jetzt «unbekannt», Vertrauen «low», Herkunft aus dem Zeilennamen entfernt.
- coop: Betty Bossi Cinque P: OFF-Zutatenfoto vom März 2022 bestätigt «Rahm 22% (Schweiz, Liechtenstein)», Grana Padano und Mascarpone; Vertrauen «high», EAN ergänzt.
- coop: Betty Bossi Bolognese Rind: OFF-Frontfoto November 2022 zeigt «CH Fleisch» und 500 g; Vertrauen «high», EAN ergänzt. Der Anteil 35 % stammt weiter nur aus dem Snippet.
- coop: Prix Garantie Pesto Rosso: OFF-Zutatenfoto Februar 2023 bestätigt Grana Padano DOP [Italien]; Vertrauen «high», EAN ergänzt.
- coop: Betty Bossi Salsa Calabrese: Schweizer Schweinefleisch durch die OFF-Zutatenfotos vom März 2022 bestätigt; Verkauf 2026 weiter nicht belegt, Notiz entsprechend.
- coop: Naturaplan Pesto Rosso: ältere Rezeptur auf OFF (Pecorino Schweiz, bis 2021) vermerkt und nicht übernommen.
- coop: Bio 365 Sugo Bolognese: unbelegte Aussage zur Bio-365-Linie gestrichen.
- coop: Schwarzwurzelsuppe, Rieslingsuppen, Wildrahmsauce: «Zweifelsfall, bitte prüfen» ersetzt; «Schweiz, Liechtenstein» gilt nach den bestehenden Regeln als CH ohne Label.
- coop: Naturaplan-Zeilen: Die Knospe-Aussage von Coop ist nur ein Snippet und wird nicht als Knospe-Beleg verwendet; auf OFF gibt es für Naturaplan-Bratensauce, -Bolognese und -Kürbissuppe keine Packungsfotos ab 2022. Bleiben CH-Bio ohne Knospe.
- coop: Knorr Suppen: Zuordnung der Mascarpone zum Waldpilz-Beutel als nicht nachlesbar vermerkt.
- coop: neue Zeile Prix Garantie Pesto Verde 190 g: OFF-Zutatenfoto Oktober 2022 (Coop-Packung) mit «Grana Padano DOP [Italien]» und Pecorino Romano; Grana Padano EU ohne Label, Pecorino andere Milch, Vertrauen «medium», weil auf coop.ch nicht geprüft.

Entfernt:

- coop: Betty Bossi und Coop Bündner Gerstensuppe (Schweizer Speck), 415 g, Art. 6644643 und 4634681: Dosensuppe, gehört zu den Fertiggerichten (Konserven).
- migros: Agnesi Pesto Genovese (aus der Pesto-Zeile): Migipedia ohne Zutaten, Zutatenliste nur auf einer Packung von 2018.

Nicht geprüft: die coop.ch-Seiten selbst (403) und damit alle Coop-Angaben, die nur aus Suchsnippets stammen; ob Betty Bossi Salsa Calabrese und Prix Garantie Pesto Verde 2026 noch bei Coop verkauft werden; Knospe-Logos auf den heutigen Naturaplan-Packungen und auf der Migros Bio Kürbissuppe 300 ml; Packungen im Laden. Fine Food Pesto, Thomy Béarnaise und Oswald Ochsenbouillon bei Coop sind nicht aufgenommen: Ohne coop.ch gibt es keinen Beleg, dass Coop sie führt, und auf Open Food Facts fehlen Zutatenfotos ab 2022 (Oswald Ochsenbouillon nur 2019 und 2021, Fine Food Pesto nicht gefunden).

### Aldi, Lidl, Denner

Ein zweiter Agent hat alle 28 Linien gegen die Quellen geprüft: aldi-suisse.ch-Produkt- und Aktionsseiten (WebFetch) und die Packungsbilder des Aldi-Bildservers (Ausschnitte in voller Auflösung), sortiment.lidl.ch, Open Food Facts (API und Fotos mit Datum), thomy.ch und die Suche auf denner.ch. Vorher 28 Linien (Aldi 13, Lidl 11, Denner 4), davon 2 mit belegtem Standard der Hauptzutat; nachher 25 Linien (Aldi 12, Lidl 10, Denner 3), davon 1. Jede Linie hat jetzt das Feld `products`.

Korrigiert:

- aldi: Le Gusto Klare Hühnersuppe, Suppenwürfel: bestätigt. Das Bild auf der Produktseite zeigt die dreisprachige Schweizer Packung (12 Würfel), die Fussnote zu «Hergestellt in Österreich*» lautet «*Mit Hühnerfleisch aus EU / avec du poulet de l'UE / con il pollo dell'UE». `EU ohne Label` bleibt; die Notiz sagt jetzt, dass keine Zutatenliste zu sehen ist und weitere tierische Zutaten offen sind.
- aldi: Aldi BIO Pesto Genovese: Käse von `EU-Bio` auf `unbekannt`. Das EU-Bio-Logo steht mit «EU-/Nicht-EU-Landwirtschaft», die Packung sagt also nicht, dass die Milch aus der EU stammt. Die Analogie zur Aldi BIO Mayonnaise trägt nicht: dort setzt `_mayo_entry` in `scripts/corrections.py` das EU-Bio-Logo ohne Herkunftsangabe um, `_mix_entry` setzt bei `EU-Bio` aber die Herkunft «EU». Das Bild auf aldi-suisse.ch zeigt zudem ein Glas mit deutschem und ungarischem Text (AT-BIO-301), keine Schweizer Packung. Name ohne «(EU-Bio)».
- aldi: Le Gusto Bratensauce: nur noch die Paste 400 g. Das Zutatenfoto 2026-10 mit «Rindfleischextrakt» liegt auf Open Food Facts unter der EAN 4099200402857, deren Vorderseite (2020) die Paste zeigt. Für Granulat und Tube wurde keine Zutatenliste gelesen, und «Bratensauce» nennt keine tierische Zutat.
- aldi: Knorr Bouillon Huhn und Fleisch: Fleisch-Sorte als Rind (`beef`) mit «Rindfleischextrakt»: Die Aldi-Packung heisst «Fleisch Suppe / Bouillon de Bœuf / Brodo di Manzo», dieselbe Packung (EAN 7611100055086) hat eine Zutatenliste nur von 2018, darum weiter `unbekannt`. Stangen-Trios als Aktion ab 21.12.2026 vermerkt. Huhn: «Zutatenliste nicht gesehen».
- aldi: Le Gusto Brühen im Glas: «Zutatenliste nicht gesehen» ergänzt; auch die Huhn-Seite zeigt ein EU-Bio-Logo zu einem Le-Gusto-Glas (Vermischung auf der Website).
- aldi: Barilla Pesto: Zitat der Genovese korrigiert (es stammte aus dem Open-Food-Facts-Textfeld, nicht aus dem Foto; jetzt nach Packungsfoto 2024-11), Belege der Fotos ergänzt, Aktionsseite der 570-g-Packung ergänzt. Barilla führt die Sorten unter mehreren EAN; welche Aldi verkauft, ist nicht belegt, die Milchzutaten stimmen überein.
- aldi: Barilla Sauce Bolognese: Zitat nach dem Packungsfoto 2024-11 («Rindfleisch 8%, Schweinefleisch 8%») statt Textfeld; zweite Schweizer EAN 8076809545266 mit gleichen Anteilen vermerkt; 1,2 kg ist ein 3er-Pack (Aktion ab 21.12.2026).
- aldi: Knorr Sauce Rahm, Saucen Trio: Konfidenz von medium auf low (Zutatenliste einer Packung ab 2022 nicht gesehen). Die Aldi-Abbildung zeigt die Gestaltung, die Open Food Facts 2022-06 fotografiert hat, ohne Herkunft; «Mit Schweizer Rahm» steht erst auf der Gestaltung von 2024-07. `unbekannt` bleibt. Aktion ab 21.12.2026.
- aldi: Barilla Sauce Ricotta, Cucina Sugo Frischkäse: «Zutatenliste nicht gesehen» ergänzt; die Gläser auf den Aldi-Bildern sind ausländische Packungen (DE/NL/PL bzw. HU/SI), die Zutaten darauf nicht lesbar.
- aldi: Gourmet Finest Cuisine Pesto Spinat-Fetakäse: bestätigt (Zutatenfoto 2025-02); das Aldi-Bild (AT/CH-Packung) zeigt denselben Beginn der Liste.
- lidl: Knorr Bouillon Huhn, Rind und Fleischsuppe: Zitat korrigiert («2,4% poudre de viande de poule»); dass Lidl das Hühner-Granulat 240 g führt, ist nicht belegt (Artikel «Paste/Granulat», 200 bis 250 g); Rind-Grösse 228 oder 240 g offen; Fleisch-Suppe-Würfel als Rindfleischextrakt (Liste 2018); nicht genannte 113-g-Würfelsorte aus den Beispielen genommen; Konfidenz low.
- lidl: Knorr Bratensauce: Zutaten des Granulats stammen aus einem Bildschirmfoto eines Textes (2025-05), kein Packungsfoto; die Tube ist die «s'Wunder»-Tube (Vorderseiten 2023 und 2026), ihre Zutatenliste nur von 2018. Fettreduzierte Sorte aus den Beispielen genommen (Zutaten nicht gesehen).
- lidl: Barilla Pesto: nur noch Calabrese (einzige gezeigte Sorte, Zutaten gelten nur für sie); Name «Barilla Pesto alla Calabrese (bei Lidl)».
- lidl: Thomy: nur noch Béarnaise (Zutaten von thomy.ch bestätigt); andere Sorten nicht belegt. Name «Thomy Sauce Béarnaise (bei Lidl)».
- lidl: Knorr Fidelisuppe mit Fleischkügeli: Fleisch als Rind und Eier der Teigwaren ergänzt, beides `unbekannt`, aus der Zutatenliste von 2017 (dieselbe Packung 2023 fotografiert); Hinweis auf das Alter der Liste.
- lidl: Kania Hühner- und Rinder-Bouillon: bleiben mit `unbekannt`; Zutatenlisten nur vor 2022, Notiz entsprechend.
- lidl: Kania Fideli mit Fleischkügeli, Barilla Sauce Ricotta: «Zutatenliste nicht gesehen» ergänzt.
- denner: Denner Bouillon Rind: Zutatenliste jetzt nach Packungsfoto 2024-12 (Denner-Packung, 120 g, 12 Würfel, «fettarm», «Hergestellt in Deutschland»), nicht mehr nach 2018; Konfidenz von low auf high. Lactose gestrichen (Nebenbestandteil). Name «Denner Bouillon Rind fettarm».
- denner: Maggi Bouillon Rind fettarm: «Zutatenliste nicht gesehen» ergänzt.

Entfernt:

- aldi: Le Gusto Basis Sugo Bolognese: keine Zutatenliste gelesen, und «Sugo Bolognese» nennt keine tierische Zutat (Regel 4). Das Aldi-Bild zeigt eine Packung mit deutschem, ungarischem und slowenischem Text, lesbar sind nur Bruchstücke ohne Fleisch; bei CHF 0.99 für 500 g und dem Namen «Basis Sugo» ist auch eine fleischlose Grundsauce möglich.
- lidl: Italiamo Sugo alla bolognese: keine Zutatenliste der Schweizer Packung, «Sugo alla bolognese» nennt keine tierische Zutat (Regel 4); das Lidl-Bild ist ein KI-Bild (Dateiname «BologneseKI»).
- denner: Knorr Rinds Bouillon, Würfel: Verkauf bei Denner nur durch das Open-Food-Facts-Feld «Geschäft» belegt; kein Denner-Preisschild auf den Fotos, keine Denner-Seite (denner.ch zeigt nur Aktionen) (Regel 3).

Nicht geprüft:

- Packungen im Laden und die Rückseiten der Aldi-, Lidl- und Knorr-Packungen; für die meisten Linien gibt es keine Zutatenliste ab 2022.
- Welche EAN Aldi und Lidl bei Barilla führen.
- Das Alter des Packungsfotos der Le-Gusto-Suppenwürfel (das Bild liegt seit 2026-09 auf dem Aldi-Bildserver, das Fotodatum ist unbekannt).
- Ob die Knorr-Stangen-Trios dieselben Würfel wie die 10er-Packungen enthalten.
- Weitere Knorr-Artikel, die Aldi ab 21.12.2026 anbietet (Bratensauce «s'Wunder», Beutelsuppen-Trios, übrige Saucen-Trios), wurden nicht neu aufgenommen.

Nachtrag 2026-12-17: Geschützte EU-Käse (Grana Padano, Parmigiano Reggiano, Comté) gelten jetzt als «EU ohne Label», auch wenn die Packung kein Land nennt. Das Pflichtenheft verlangt Milch aus dem Ursprungsgebiet. Vorher galten sie als unbekannt; betroffen sind Linien, deren Käse nur aus solchen Sorten besteht.
