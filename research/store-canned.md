# Fleischkonserven und Fleischaufstriche nach Shop (abgerufen 2026-12-16)

Daten: `store-canned.json`, 24 Einträge (Migros 5, Coop 15, Aldi 1, Lidl 1, Denner 2), Stand nach der zweiten Prüfung. Ergänzung zu `store-ready-meals.json`: in der App in der Gruppe «Fertiggerichte», 24 Linien, davon 18 bewertet. Feld `subcategory`: canned (Fleischkonserven und Dosengerichte mit Fleisch), spread (Pasteten und Fleischaufstriche in Dose, Glas, Becher oder Tube).

## Methode

- Ein Hilfsagent für alle fünf Shops: Fleischkonserven (Corned Beef, Frühstücksfleisch, Fleisch in Gelee, Dosengerichte und Dosensuppen mit Fleisch), Pasteten und Fleischaufstriche (Leber- und Geflügelaufstrich, Fleischkäse in der Dose). Nicht erfasst: was schon in `store-ready-meals.json` steht (Ravioli und Eintöpfe der Markenhersteller), Fischkonserven (`store-fish-brands.md`), Wurstkonserven wie Wienerli im Glas (Gruppe Wurst).
- Quellen: Migipedia, Suchsnippets von coop.ch (403), leparfait.ch, hero.ch, aldi-suisse.ch, denner.ch, sortiment.lidl.ch, Open Food Facts (Packungsfotos ab 2022).
- Das Kontingent der Websuche war während der Recherche aufgebraucht; danach nur direkte Seitenabrufe.
- Gleiche Regeln wie bei den Fertiggerichten (`store-ready-meals.md`). Widersprechen sich zwei Quellen zur Herkunft (Migipedia gegen Packungsfoto, Suchzusammenfassung gegen Packung), gilt die Herkunft als unbekannt.
- Bewertung in der App (`_mix_entry`): nach dem Fleisch, bei mehreren Tierarten die schlechteste.
- Feld `products`: je Packung Name, EAN, URL, was gesehen wurde und das Prüfdatum.

## Ergebnis

- Bei Fleischkonserven und Aufstrichen ist das Fleisch die Hauptzutat, die Herkunft steht deshalb meist auf der Packung (LIV Art. 16, siehe `store-ready-meals.md`). Die meisten Linien sind Schweizer Fleisch ohne Label (Bell, Le Parfait, Hero, Betty Bossi, Coop-Eigenmarken); Coop Naturaplan Bio als Schweizer Bio ohne Knospe (Mindestwert RAUS), Bik Frühstücksfleisch mit Rindfleisch aus der EU.
- Ohne Bewertung: Malbuner Fleischkäse Truten und Prix Garantie Geflügelaufstrich 3 x 115 g (Quellen widersprechen sich), Simmenthal (Herkunft nur «Südamerika» aus einer Zusammenfassung), Migros Leberpains, Lidl Geflügelaufstrich und Denner Ravioli (Zutatenliste nicht gesehen oder ohne Herkunft).

## Zweite Prüfung (2026-12-16)

Ein zweiter Agent hat die 24 neuen Linien (Ergänzung «canned» und «spread») gegen die Quellen geprüft: Migipedia-Seiten neu abgerufen, Open-Food-Facts-Daten und Packungsfotos (Zutaten- und Frontfotos 2022 bis 2026) angesehen, leparfait.ch, hero.ch, aldi-suisse.ch, denner.ch und sortiment.lidl.ch gelesen. Ergebnis: 24 Linien (Migros 5, Coop 15, Aldi 1, Lidl 1, Denner 2), davon 19 mit belegter Herkunft der Hauptzutat (vorher 20 von 24).

Korrigiert:

- migros: Malbuner Fleischkäse Truten: Trutenfleisch jetzt «unbekannt» statt Import. Migipedia nennt «Trutenfleisch(Schweiz/Brasilien, Ungarn) 55%», das Frontfoto 2024 derselben Packung (GTIN 7610475602161) dagegen «Schweizer Fleisch / Viande Suisse / Carne Svizzera»; welche Angabe gilt, ist offen. Trutenfett und Pouletfett (je «Schweiz») getrennt erfasst. Der Satz «kein Hinweis Schweizer Fleisch» war falsch.
- migros: M-Classic Linsen mit Speck: Zutatenfoto April 2026 mit «Schweinefleisch [Schweiz]» bestätigt; Grössen ergänzt (440 g, 880 g); Hinweis auf den Artikel 157203500000 gestrichen (Seite existiert nicht mehr).
- migros: Le Parfait (bei Migros): Verkauf bleibt nur durch ein Suchsnippet von migros.ch belegt (Seite 403, kein Migipedia-Eintrag); im Text so vermerkt.
- coop: Bell Delikatess Pastete und Bell Fleischkäse: Bell Fleischkäse Pastete 115 g ist durch ein Zutatenfoto auf Open Food Facts vom Dezember 2022 belegt («viande de porc 28 % (Suisse) … viande de boeuf 13% (Suisse), lard (Suisse)», GTIN 7610011405195, Laden Coop), nicht nur durch eine Suchzusammenfassung; Delikatess Pastete Foto 2022 bestätigt. Zuverlässigkeit auf «high».
- coop: Betty Bossi Bündner Gerstensuppe: Zutatenfoto 2023 bestätigt («Speck» 3,5% mit «Schweinefleisch [Schweiz]», Rollgerste 10 %). Die Linie der Suppen-Recherche «Betty Bossi und Coop Bündner Gerstensuppe» ist hier aufgeteilt: die Coop-Eigenmarke 415 g (Art. 4634681) hat eine andere Rezeptur (Rollgerste 6 %) und ihr Schweizer Speck ist nur durch ein Suchsnippet von coop.ch belegt, kein Packungsfoto; sie steht deshalb als eigene Linie «Coop Bündner Gerstensuppe (Dose, Schweizer Speck)» mit Zuverlässigkeit «medium». Die Suppen-Linie soll beim Zusammenführen entfallen.
- coop: Prix Garantie Geflügelaufstrich 3 x 115 g: Pouletfleisch jetzt «unbekannt» statt Import. «Brasilien und Schweiz» stammt nur aus einer Suchzusammenfassung, ist nicht nachprüfbar und widerspricht der Einzelpackung.
- coop: Simmenthal (bei Coop): Zuverlässigkeit «low», weil «South America» nur aus einer Suchzusammenfassung stammt und kein Land nennt; die Packungsfotos auf Open Food Facts (2023 bis 2025) sind italienische Packungen ohne Herkunft.
- coop: Le Parfait (bei Coop): Grösse 100 g ist auf der Markenseite nicht aufgeführt, als unbestätigt vermerkt.
- coop: Bik, Brätkügeli, Naturaplan Bio Corned Beef, Hero Delikatess-Fleischkäse, Bell Geflügelpastete, Bell Pastete mit Kalbfleisch, Naturaplan Bio Kalbfleisch Pastete, Picknick Pastete, Prix Garantie Geflügelaufstrich 115 g: Vermerk «nur Suchsnippet von coop.ch» ergänzt, bei Open Food Facts kein Foto ab 2022 gefunden. Naturaplan: kein Packungsfoto ab 2022 mit Knospe oder «Bio Suisse», bleibt Schweizer Bio ohne Knospe.
- lidl: Qualité Suisse Geflügelaufstrich: «Zutatenliste nicht gesehen» ergänzt; das Bild auf sortiment.lidl.ch ist eine Packungsgrafik, keine Herkunftsangabe.
- denner: Denner Ravioli mit Fleischfüllung: Pouletfleisch 4 % und Eier aus der Zutatenliste 2019 entfernt; erfasst ist nur die Fleischfüllung aus dem Namen (Tierart offen), weil die aktuelle Zutatenliste niemand gelesen hat. Frontfoto Oktober 2024 bestätigt den Verkauf 2024, auf denner.ch ist die Dose nicht gelistet.
- denner: Le Parfait (bei Denner): Preis korrigiert (Léger 200 g in Aktion 3.15 statt 3.95; Original 2 x 200 g 5.90 statt 7.40, Aktion 17.12. bis 23.12.2026); die Adresse des Sortimentsartikels 033430 leitet auf 1023512 um.
- alle: Feld `products` ergänzt (Packungen mit Artikelnummer, GTIN, Quelle und was gesehen wurde).

Bestätigt ohne Änderung der Bewertung: Le Parfait (Markenseite leparfait.ch, gelesen 2026-12-16: «Für die Sorten Original, Léger und Poulet wird ausschliesslich Schweizer Fleisch verwendet», «Die Schweine- und Hühnerleber für le Parfait®-Produkte stammt ausschliesslich aus Schweizer Betrieben»; Verkauf bei Aldi und Denner auf deren Seiten gelesen), Hero Delikatess-Fleischkäse (hero.ch: «ausschliesslich mit Schweizer Fleisch hergestellt», «Suisse Garantie garantiert Schweizer Herkunft»), Migros Crème Sandwich («Pouletleber 12% (Schweiz)», beide Artikel), Migros Leberpains (ohne Herkunft).

Entfernt:

- denner: Argeta Aufstrich mit Poulet (bei Denner): Beide Denner-Adressen leiten heute auf die Aktionsübersicht um, die Denner-Suche findet «argeta» nicht; die einzige Archivkopie (Januar 2026) zeigt eine vergangene Aktion «Argeta Aufstrich mit Poulet 14 x 95 g» mit «Achtung, dieses Angebot ist nicht mehr aktuell». Kein Beleg für das Sortiment, keine Zutatenliste, keine Herkunft. Die Halal-Sorte (033099) ist gar nicht belegt.

Nicht geprüft: wörtliche coop.ch-Seiten (403; alle Coop-Angaben ausser Bell und Betty Bossi beruhen auf Suchsnippets oder Suchzusammenfassungen der Recherche), die Migros-Online-Seite von Le Parfait (403), Packungen im Laden, ob die Denner-Ravioli 1,2 kg heute noch verkauft werden, welche Le-Parfait-Sorte und -Grösse Coop und Migros führen, die Zutatenliste des Lidl-Geflügelaufstrichs. Tuben (Le Parfait, Crème Sandwich, Leberpains) sind als sterilisierte Fleischaufstriche im Umfang belassen.
