# Snacks und Apéro nach Shop (abgerufen 2026-12-16)

Daten: `store-snack.json`, 71 Einträge (Migros 25, Coop 20, Aldi 9, Lidl 12, Denner 5), Stand nach der zweiten Prüfung. In der App die Gruppe «Snacks und Apéro» unter «Fertigprodukte», 71 Linien, davon 19 bewertet. Feld `subcategory`: pastry (Schinkengipfeli, Wurstweggen, Blätterteig- und Plundergebäck), quiche (Chäs-Chüechli, Quiches, Ramequins, Pastetli), apero (Apéro-Gebäck, Frühlingsrollen, Dim Sum, Canapés, Fingerfood).

## Methode

- Drei Hilfsagenten (Migros, Coop, Aldi/Lidl/Denner): Gebäck und Apéro-Snacks mit Fleisch, Wurst, Schinken, Käse, Ei, Fisch oder Crevetten, gekühlt, tiefgekühlt oder aus dem Backshop. Nicht erfasst: Sandwiches und Wraps (`store-sandwich.md`), Pizza (bei den Fertiggerichten), Wurst und Trockenfleisch als Apéro (Gruppen Wurst und Fleisch), Chips und Salzgebäck ohne tierische Hauptzutat, Süssgebäck.
- Quellen: Migipedia (wörtliche Migros-Produktdaten, über die Artikelnummer), Suchsnippets von coop.ch (403), kadi.ch, findus.ch, aldi-suisse.ch, sortiment.lidl.ch (Backshop mit Zutaten), denner.ch, Open Food Facts (Packungsfotos ab 2022).
- Das Kontingent der Websuche war nach etwa der Hälfte der Recherche aufgebraucht; danach nur direkte Seitenabrufe. Mehrere Coop-Angaben stützen sich deshalb auf Suchsnippets; die Notiz sagt das jeweils («Nur Suchsnippet von coop.ch»).
- Gleiche Regeln wie bei den Salaten (`store-salad.md`). Ein Label auf der Packung zählt für eine Zutat nur, wenn es sie sicher abdeckt: bei Suisse Garantie gilt die 90-Prozent-Regel des Dachreglements, kleinere Zutaten wie Schmalz, Gelatine oder Butter bleiben ohne Angabe unbekannt.
- Bewertung in der App (`_mix_entry`): nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten; bei mehreren Zutaten die schlechteste. Fisch und Crevetten sind nicht bewertet, die Notiz nennt Art, Herkunft und Zertifikat.
- Feld `products`: je Packung Name, EAN, URL, was gesehen wurde und das Prüfdatum.

## Ergebnis

- Bewertet sind Linien mit Schweizer Fleisch oder Schweizer Milch ohne Label: bei Migros Schinkengipfeli, Wurstweggen, Apéro-Rollen, Quiches und Poulet-Frühlingsrollen, bei Coop Schinkengipfeli, Chäs-Chüechli, Empanadas und Frühlingsrollen (Betty Bossi, Kadi), Naturaplan Bio Käseküchlein als Schweizer Bio ohne Knospe (Mindestwert RAUS). Bei Aldi nur das Plundergebäck mit Schweizer Pouletwienerli.
- Bei Lidl und Denner nennt kein Snack die Herkunft der tierischen Hauptzutat, ausser Denner Chäs-Chüechli («mit Schweizer Käse», aber Magermilch ohne Herkunft) und Denner Suter Waadtländer Pastetli (Zeichen Suisse Garantie, aber Schmalz und Gelatine ohne Angabe); beide bleiben ohne Bewertung.

## Zweite Prüfung (2026-12-16)

Zwei Agenten haben alle Einträge gegen die Quellen geprüft. Ihre Berichte:

### Migros und Coop

Ein zweiter Agent hat alle 39 Migipedia-Seiten der Migros-Linien neu abgerufen (Zutaten, Feld Herkunft, Labels, M-Check, Preis, Packungsgrösse), die zitierten Open-Food-Facts-Packungen samt Fotos, kadi.ch, findus.ch und die Migros-Tierwohl-Policy geprüft. coop.ch und das PDF der Coop-Richtlinie antworteten mit 403. Vorher 44 Linien (Migros 25, Coop 19), jetzt 45 (Migros 25, Coop 20). Korrigiert:

- migros: Anna's Best Gyoza Shrimp und Dim Sum Shrimps & Gemüse: Migipedia zeigt jetzt die Zutatenliste mit «Crevetten (Penaeus vannamei), in Aquakultur gewonnen, Vietnam»; Herkunft Vietnam übernommen, Pangasius aus Vietnam (Dim Sum) ergänzt, Konfidenz high.
- migros: M-Classic Apéro Rollen assortiert: Migipedia zeigt jetzt die Zutatenliste mit «Schweinefleisch (Schweiz)» und «Speck (Schweiz)» in Brät, Schinken und Speck; Schweinefleisch jetzt Schweiz ohne Label statt unbekannt (vorher nur Foto 2019), Eigelb ergänzt, Konfidenz high.
- migros: Sélection mini Brioches: Comté AOP ohne ausgeschriebenes Land gilt als unbekannt, nicht als EU ohne Label.
- migros: Asia Snacks: Migipedia nennt für alle Crevetten Penaeus vannamei, das Packungsfoto April 2026 für die panierten Crevetten Penaeus monodon; beide Angaben stehen jetzt in der Herkunft, Land und Zucht (Vietnam) unverändert.
- migros: M-Budget und Migros Schinkengipfeli: Schinkenanteile 17 %, 27 % und 24 % stammten nur aus Suchsnippets und stehen nicht auf Migipedia; aus den Zutaten entfernt. «Schweinefleisch (Schweiz)» bestätigt.
- migros: Anna's Best Frühlingsrollen Mini Poulet: «Schweizer Fleisch» im Feld Produktionsverfahren gilt für die Packung (Poulet ist das einzige Fleisch) und wird durch das Logo «CH Fleisch Viande Carne» auf der Packung 2023 (Open Food Facts) gestützt; Beleg ergänzt. Das Zutatenfoto 2025 nennt kein Land.
- migros: Dim Sum Sea Treasure, M-Budget Mozzarella Sticks, Crispy & Cheesy Mozzarella Sticks: Notizen berichtigt (Migipedia zeigt die Zutatenliste, das Feld Herkunft lautet «Hergestellt in den Niederlanden», «Abgepackt in der Schweiz»). M-Budget Mozzarella Sticks Konfidenz high, Verweis auf ein nicht nachgeprüftes Foto entfernt.
- coop: Prix Garantie Chäs-Chüechli: Magermilch aus der Schweiz nur bei Art. 6706831; Linie nach Artikelnummer geteilt, Art. 6551324 mit Magermilch ohne Herkunft.
- coop: Qualité & Prix Quiche Lorraine-Chüechli: Magermilch unbekannt, Schweiz stand nur in einer von drei Suchzusammenfassungen.
- coop: Prix Garantie Mini Party Gipfeli: Speck und Schwarten als eigene Zutat ohne Herkunft; das Snippet ist abgeschnitten und nennt nur beim Schweinefleisch ein Land.
- coop: Mini Quiches 260 g: Konfidenz low; Snippets widersprechen sich beim Frischkäse, der Artikel ist vermutlich durch die Mini-Chüechli Gourmet 260 g ersetzt, Verfügbarkeit offen.
- coop: BBQ Mozzarella Sticks und Qualité & Prix Apéro Mini Gourmet Snack: nicht belegte Angaben (Schweizer Milch aus einer Suchzusammenfassung, Länder der Packung 2017) aus dem Feld Herkunft entfernt, nur noch in der Notiz.
- coop: Dr. Oetker Bistro Apéro: Zitat nach dem Packungsfoto 2019 berichtigt («11% Speck (Schweinefleisch CH, …)»); Gelatine in der Tomatenfüllung der Packung 2019 in der Notiz vermerkt, für die aktuelle Packung nicht belegt.
- coop: Qualité & Prix Schinkengipfeli (beide Linien): welche Rezeptur heute verkauft wird, bleibt offen; Hinweis ergänzt, dass die 2026 fotografierte Packung die Marke «Coop» trägt.
- coop: Coop Schinkengipfeli: die 12er-Packung (504 g, Open Food Facts 2026) zeigt nur das Logo «CH Fleisch Viande Carne», Zutatenliste nicht gesehen; vermerkt.
- coop: alle Linien, die nur auf coop.ch-Suchsnippets beruhen: Notiz beginnt mit «Nur Suchsnippet von coop.ch», Konfidenz höchstens medium. Kadi Frühlingsrollen (kadi.ch wörtlich, Coop als Verkaufsstelle verlinkt) und Findus Springrolls (findus.ch wörtlich) bestätigt.
- Alle Linien: Feld `products` mit Packung, GTIN (Migros aus Migipedia), Artikelnummer und gesehener Quelle ergänzt.

Bestätigt ohne Änderung: alle übrigen Migros-Linien gegen Migipedia (Zutaten, Zitate, M-Check, Packungsgrössen, Preise), Betty Bossi Empanadas (Zutatenfoto 2023 mit «viande de bœuf hachée 16% (Suisse)», Vorderseite 2025 mit Logo «CH Fleisch»), Migros-Tierwohl-Policy (Zitat auf corporate.migros.ch).

Entfernt: keine Linie.

Nicht geprüft: coop.ch-Produktseiten und Suchsnippets (403; alle Coop-Angaben ausser Kadi, Findus und Betty Bossi Empanadas beruhen nur darauf), das PDF der Coop-Richtlinie Nachhaltige Beschaffung (403), welche der parallelen Coop-Artikel heute verkauft werden (Qualité & Prix Schinkengipfeli, Mini Quiches, Prix Garantie Chäs-Chüechli, Apéro Mini Gourmet Snack), Knospe-Logo der Naturaplan Käseküchlein, Verfügbarkeit der regionalen Migros-Artikel (Wurstweggen, Chäschüechli, Börek) in den einzelnen Genossenschaften, Packungen im Laden. Nicht aufgenommen: Coop Prix Garantie Schinkengipfeli 12 Stück, 504 g (Open Food Facts 7627538175807, Vorderseite 2026 mit Logo «CH Fleisch»), weil keine Zutatenliste vorliegt.

### Aldi, Lidl, Denner

Ein zweiter Agent hat alle 26 Linien gegen die Quellen geprüft: aldi-suisse.ch (WebFetch, auch die Seiten der weiteren Snackbox-Sorten), sortiment.lidl.ch (Seiten, Preise, Zutatenlisten, Bildernamen und Packungsbilder), denner.ch (Produktseiten, Produktbilder, Suche), Open-Food-Facts-API mit allen zitierten Fotos ab 2022, das Pomona-Datenblatt zum Pâté vaudois und das Suisse-Garantie-Dachreglement 2024. Ergebnis: 26 Linien (Aldi 9, Lidl 12, Denner 5), davon 3 mit belegter Herkunft oder belegtem Label der tierischen Hauptzutat (vorher 2). Keine Wiederholung aus den bestehenden Dateien. Feld `products` für jede Linie ergänzt.

Korrigiert:

- denner: Suter Waadtländer Pastetli: Das Packungsbild auf denner.ch (Datei vom 7.10.2026) zeigt das Zeichen «SUISSE GARANTIE» mit «ProCert»; die Notiz sagte, Suisse Garantie gelte nicht für dieses Produkt. Schweinefleisch und Speck der Füllung (27%) jetzt `Suisse Garantie`: nach Dachreglement Ziff. 3.1.2 müssen mindestens 90% der landwirtschaftlichen Zutaten die Anforderungen erfüllen, das Füllungsfleisch ist weit mehr als 10% davon. Schweineschmalz und Gelatine als eigene Zutat «unbekannt», ebenso Eier und Butter, weil sie unter die 10-%-Ausnahme fallen können. Ermessensentscheid: wer das Zeichen nur für eine Zutat mit eigener Angabe gelten lassen will, setzt die erste Zutat auf «unbekannt» zurück. Vertrauen bleibt low (Zutaten nur aus dem Pomona-Datenblatt 2023, nicht von der Denner-Packung).
- aldi: Blätterteig-Minis Spinat & Käse: Die Eier haben eine Haltungsangabe. Das Zutatenfoto vom 25.3.2026 (deutsche Packung) zeigt «Vollei¹⁾» mit «¹⁾Aus Bodenhaltung»; die Notiz sagte «nicht angegeben». Foto als Beleg ergänzt.
- aldi: Blätterteig-Minis Käse & Schinken: Notiz präzisiert. Das Bild der Aldi-Seite ist eine ältere deutsche Aufmachung ohne Nutri-Score, das Zutatenfoto stammt von der deutschen Packung 2026 (Nutri-Score D); die Schweizer Zutatenliste ist nicht gesehen.
- denner: Bigler Canapés Lachs und Thon: Vertrauen medium auf low, weil niemand die Zutatenliste gelesen hat (Regel 4). «Norwegen/Thailand» bleibt als Herkunft, wie die Denner-Seite es schreibt.
- aldi: Blätterteig-Minis Lachs & Spinat, Primana Käse-Snacks, Mini Burek Käse, Primana Chäs Chüechli; lidl: Culinea Finger Food, Culinea Spring Rolls with Chicken, Vitasia Dim Sum, Vitasia Frühlingsrollen mit Schwein, Vitasia Gyoza, Culinea Burek, Schinkengipfeli; denner: Bigler Canapés, take & taste Chili Cheese Nuggets, Mlinar Burek: Herkunft «unbekannt (Zutatenliste nicht gesehen)» und «Zutatenliste nicht gesehen» in der Notiz. Die tierische Zutat steht bei allen im Namen oder in der Sachbezeichnung der Packung.
- lidl: Vitasia Dim Sum: Die beiden Bilder sind gerenderte Packungsansichten (gleiche Schale, wechselnde Etikette), keine Fotos; ASC- und MSC-Logo nur als Hinweis in der Herkunft, nicht als belegter Fang oder Zucht.
- lidl: Culinea Finger Food: Beispiele auf die vier Packungsbilder des Artikels 110739 gebracht (Mozzarella Sticks, Mozzarella «in Crispy Breadcrumb Coating», «Cream cheese Jalapeños», Paprinos «with a fresh cheese filling, breaded»).
- lidl: Culinea Burek: Open Food Facts 4056489606741 aus den Belegen genommen; die zwei Fotos von 2023 zeigen nur einen Frontausschnitt (Los «L17 03 2023») ohne lesbare Sorte und Nährwerte. Nur noch in Notiz und `products`.
- denner: take & taste Chili Cheese Nuggets: im Umfang bestätigt, das Packungsbild sagt «processed cheese with green chili in crispy batter» (Käse, kein paniertes Fleisch). Zutat jetzt «Schmelzkäse mit grünem Chili». Denner-Produktbild und OFF-Frontfoto vom 6.1.2026 (Denner-Preisetikette «Special» 3.50) als Belege ergänzt.
- denner: Mlinar Burek: Frontfoto vom 30.11.2022 angesehen: Denner-Preisetikette «Burek mit Fleischfüllung», «600g (100g = 0.99)», 5.95, Packung «BUREK MIT RINDFLEISCHFÜLLUNG», Halal-Zeichen; das zweite Foto zeigt nur Nährwerte. Bleibt mit «unbekannt», die Notiz sagt, dass die Etikette von 2022 der jüngste Beleg ist und die denner.ch-Suche nichts findet.
- denner: Chäs-Chüechli (Ramequins): beide Fotos geprüft (Front 10.5.2022 mit «mit Schweizer Käse / au fromage suisse / con formaggio svizzero», Zutaten 29.4.2023), Käse bleibt `CH ohne Label`, medium. Notiz um die erfolglose denner.ch-Suche ergänzt.
- aldi: Mini Burek Käse: «NO BRAND» aus dem Beispiel genommen (die Seite nennt keine Marke); die OFF-Einträge 4099200434704 und 4099200434698 haben weder Fotos noch Zutaten und sind dem Produkt nicht sicher zuzuordnen.
- aldi: Primana Käse-Snacks: Seiten der Sorten Frischkäse Jalapenos (397684001) und Chilli Cheese Nuggets (397684003, vegetarisch, Käse) als Belege ergänzt.

Entfernt: keine Linie.

Bestätigt und nicht geändert: Aldi Panetteria Laugenknopf (einzige tierische Zutat «Hartkäsemischung 5%»), Plundergebäck mit Pouletwienerli (Pouletfleisch, -haut und -fett je «[CH]», Eier «Freilandhaltung» ohne Land), Panetteria Chäschüechli («Schweizer Vollei*», «*aus Freilandhaltung», Käse ohne Herkunft); Lidl Backshop Börekstange (Feta «andere Milch», Mizithra ohne Tierart «unbekannt», «Hergestellt in Griechenland»), Cheese Twist, Käse-Laugenstange, Poulet Wienerli im Teig (keine Herkunft, nichts von Aldi übertragen) und Schinken-Käse-Croissant, alle Zutatenzitate wörtlich auf sortiment.lidl.ch; Lidl Frühlingsrollen 179946: Text Chef Select, Packungsbilder Culinea; Aldi Mini-Chäschüechli unter «La Finesse» mit Primana-Bild, gemeinsame Linie zulässig, weil beide Packungen ohne Herkunft sind. Keine Bilder mit «_KI_» im Dateinamen.

Nicht geprüft: Zutatenlisten der Schweizer Packungen der Aldi-Blätterteig-Minis (nur deutsche Packungen auf Open Food Facts) und der Packungen ohne Zutaten auf der Händlerseite (Aldi Primana-Snacks, Mini Burek, Chäs Chüechli; Lidl Culinea und Vitasia, Schinkengipfeli; Denner Bigler, take & taste, Mlinar); die Zutatenliste der Denner-Packung der Suter Pastetli und ob Suter das Schweinefleisch ganz nach Suisse Garantie bezieht; ob Denner Mlinar Burek und die Chäs-Chüechli noch führt (denner.ch-Suche zeigt nur Aktionen und ausgewählte Artikel); Packungen im Laden.

Nachtrag 2026-12-17: Geschützte EU-Käse (Grana Padano, Parmigiano Reggiano, Comté) gelten jetzt als «EU ohne Label», auch wenn die Packung kein Land nennt. Das Pflichtenheft verlangt Milch aus dem Ursprungsgebiet. Vorher galten sie als unbekannt; betroffen sind Linien, deren Käse nur aus solchen Sorten besteht.
