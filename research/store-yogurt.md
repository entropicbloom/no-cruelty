# Joghurt und Quark: Milch nach Shop (abgerufen 2026-11-30)

Daten: `store-yogurt.json`, 94 Einträge (Migros 21, Coop 36, Aldi 9, Lidl 15, Denner 13), Stand nach der zweiten Prüfung. **Wo der Text unten von der JSON-Datei abweicht, gilt der Abschnitt «Zweite Prüfung (2026-11-30)» am Ende und die JSON-Datei.**

Erfasst sind Joghurt, Trinkjoghurt, Quark, Skyr, Kefir, Bifidus- und L.-casei-Drinks sowie Milchdesserts (Crème, Flan, Coupe, Griess, Milchreis, Mousse). Frischkäse, pflanzliche Produkte und Milchgetränke (Müllermilch, Caffè Latte) sind nicht erfasst. Die Einträge ergänzen die Joghurt-Einträge in `store-*.json`; diese sind nur dann wiederholt, wenn sie ersetzt werden sollen (siehe «Ersatz für bestehende Einträge»).

Verteilung `milkStandard` nach der zweiten Prüfung: unbekannt 42, CH ohne Label 32, EU ohne Label 7, Suisse Garantie 4, IP-Suisse 3, Demeter 2, andere Milch 2, Knospe 1, EU-Bio 1.

## Methode

- Open Food Facts: Suche über search.openfoodfacts.org nach den Kategorien yogurts, quarks, skyrs, creamy-puddings, yogurt-drinks, fermented-milk-drinks, fromages-blancs-petit-suisses-and-skyr und dairy-desserts mit Land Schweiz (rund 2800 Produkte nach Abzug von Käse und Glace), danach Einzelabfragen über die API v2. Open Food Facts ist von Nutzern erfasst. Das Feld «last_modified» steht wegen Bot-Bearbeitungen fast überall auf 2026; das Alter einer Packung ist deshalb nach dem Erfassungsdatum (created_t) angegeben.
- coop.ch und migros.ch antworteten mit 403, produkte.migros.ch und m-classic.migros.ch waren nicht erreichbar, Migipedia-Seiten lieferten beim Abruf keinen Produktinhalt. Für diese Shops stammen die Angaben aus Suchergebnissen mit Domain-Filter. Diese Snippets sind Zusammenfassungen der Suchmaschine, keine wörtlichen Seitentexte.
- sortiment.lidl.ch: alle 117 Artikel der Kategorie gelesen, Packungsfotos der Eigenmarken angesehen. aldi-suisse.ch: Kategorie «Joghurts, Quark & Desserts» (17 Artikel) und Packungsfotos. denner.ch zeigt online nur Aktionen; Denner-Eigenmarken stützen sich auf Open-Food-Facts-Fotos.
- Hersteller: Emmi (FAQ Milchprodukte), Danone (Medienmitteilung zur Schliessung des Werks Ochsenfurt, Presseartikel zur Milchbeschaffung), Lactalis Nestlé (Hirz, LC1, Yaos), Isey, Fage, Yoplait, Cremo, Milco.
- Coop und Aldi/Lidl/Denner wurden von je einem Hilfsagenten recherchiert; deren Einträge sind unverändert übernommen. Migros und die Markenartikel sind selbst recherchiert.
- Regeln wie bei Frischkäse: ein Eintrag pro Gruppe mit gleichem Label und gleicher Milchherkunft; «(CH)» oder «Schweizer Milch» in der Zutatenliste gilt als Schweizer Milch, «CH:» als Textvariante nicht; Betriebsnummer oder Herstellungsort allein ergibt «unbekannt» mit `milkOrigin` «nicht angegeben (hergestellt in …)».

## Ergebnisse pro Shop

### Migros (21)
- **M-Classic Joghurt**: «Yogourt (lait (CH))», Estavayer Lait (Elsa). `CH ohne Label`. Ein Snippet zu M-Classic Joghurt Nature sagt, das Migros-Rating sei «anhand von Branchenstandard-Milch» gemacht worden.
- **M-Classic Magerquark IP-SUISSE**: Labels Swissness und IP-SUISSE (Migipedia). `IP-Suisse`. **Halbfett- und Rahmquark** nur «Swissness», ohne Milchland: `unbekannt`. **Fruchtquark** «Séré quart-gras (CH)»: `CH ohne Label`.
- **M-Classic Crème Dessert, Coupe, Griess; Léger; Excellence (Vanille, Mille-Feuille); Oh! High Protein und Whey; YOU Skyr; aha!; Bifidus; Yogos; Passion**: Zutaten mit «(CH)». Alle `CH ohne Label`.
- **Oh! Greek Style**: CH-2410 (Emmi), Milchland nicht angegeben. `unbekannt`.
- **Elsa Joghurt IP-SUISSE** (Waldbeeren, Apfel, Rhabarber, Mango …): `IP-Suisse`, low; laut Forum sind einzelne Sorten aus dem Sortiment genommen.
- **Aus der Region ohne IP-SUISSE** (Schwyzer Milchhuus, Züribieter, De la région): `CH ohne Label`, low. Wörtlich belegt nur beim Moléson-Joghurt «* de la région (CH)».
- **Migros Demeter Joghurt**: Label Demeter auf drei Open-Food-Facts-Einträgen, Migros-Filter «2 Produkte mit dem Label Demeter». `Demeter`, low.
- **Emmi Kefir und Jogurtpur**: `CH ohne Label`. **LC1**: `unbekannt`. **Migros Sélection Desserts**: `unbekannt`. **Schaf- und Büffelmilchjoghurt**: `andere Milch`.
- Nicht aufgenommen: M-Classic Skyr Heidelbeere/Pfirsich (mit Sucralose); laut einer neueren Migipedia-Antwort gibt es bei Migros keinen Skyr ohne Zuckerzusatz mehr. M-Classic L. Casei Drink: keine Angaben gefunden. Migros führt laut Migipedia kein Isey Skyr. Danone, Müller und Zott wurden bei Migros nicht gefunden.

### Coop (37)
- **Eigenmarken (22)**: Naturaplan Demeter Bio Jogurt (`Demeter`), Free From Bio Jogurt laktosefrei (`Knospe`, low, Knospe nur auf einer Packung von 2017), Coop/Qualité & Prix Magerquark und Rahmquark IP-SUISSE (`IP-Suisse`, «IP-SUISSE Magermilch (Schweiz)», Mengenausgleich). Schweizer Milch ohne Label: Skyr, Bifidus, High Protein Desserts, Coop-, Qualité-&-Prix- und Prix-Garantie-Desserts, Prix Garantie Jogurt mit swissmilk green, Betty Bossi Birchermüesli und Joghurts, JaMaDu, Miini Region (Natürli Zürioberland, Engiadina Pura), Fine Food Crème double de la Gruyère.
- **Milch aus der EU**: Prix Garantie Coupe Chantilly Chocolat («lait écrémé (France)», hergestellt in Frankreich), Coop Fine Food Crèmes Vanille/Mocca (Milch und Rahm aus Frankreich).
- **unbekannt**: Coop/Q&P High Protein Jogurt und Drink, Prix Garantie Griess (hergestellt in Deutschland), Sapori d'Italia Tiramisu und Panna Cotta, Baselbiet Jogurt.
- **Markenartikel (15)**: Emmi (Jogurtpur, Toni, YoQua, Aktifit, Benecol, Energy Milk, Kefir, Milchreis) `CH ohne Label`; Yoplait Perle de lait «lait et crème (Suisse)» `CH ohne Label`; Cremo: zwei Sorten mit Suisse-Garantie-Logo auf Open Food Facts (`Suisse Garantie`, low), übrige `CH ohne Label`; Milco `CH ohne Label`; Danone Activia aus Deutschland und Oikos `EU ohne Label`, low (siehe Danone); Fage `EU ohne Label`, low; übrige Danone-Produkte, Hirz/LC1/Yaos, Isey, Siggi's, I love Kefir, Fuchs, Chiefs, französische Markendesserts `unbekannt`; Le petit chevrier `andere Milch`.
- Auf coop.ch nicht gefunden: Zott, Müller, Ehrmann, Arla, Lindahls, Molkerei Forster, Le Petit Gervais, Emmi Swiss Premium. Andros nur pflanzlich, Dr. Oetker nur Pulver.

### Aldi Suisse (10)
- **Milsani Joghurt stichfest Mokka, Chocolat, Caramel**: Suisse-Garantie-Logo und swissmilk green auf allen drei Packungsfotos. `Suisse Garantie`, high. Ersetzt den alten Eintrag «Milsani Joghurt» (unbekannt).
- **Milsani Joghurt und Quark mit Suisse Garantie** (Magerquark, Joghurt nature, Cremo-Fruchtjoghurts): nur Open Food Facts 2019 bis 2022, nicht im aktuellen Onlinesortiment. low.
- **Saveurs Suisses Magerquark laktosefrei**: «Gärn Lozärn», «regio.garantie», «Aus der Zentralschweiz», kein Suisse-Garantie-Logo. `CH ohne Label`.
- **Lyttos griechischer Art**: polnische Herkunftszeile «Pochodzenie mleka … z UE» auf der Sorte Kirsche. `EU ohne Label`.
- **Milsani Skyr, High Protein Mousse, Trinkjoghurt**: `unbekannt`.
- **Markenartikel**: Actimel `unbekannt`; Activia Frucht-Mix `EU ohne Label`, low (gleiche Packung wie bei Coop angenommen); Emmi Jogurt Pur und Toni nur als Aktionen 2024/2025, `CH ohne Label`.

### Lidl Schweiz (15)
- **Milbona** in neun Gruppen statt einem Sammeleintrag: Skyr, Quark-Traum/Fruchtquark, Importjoghurt (Fruchtjoghurt 0.1 %, Rahmjoghurt, Cremiges, Greek Style, Crunchy), Bio Crunchy, High Protein, Drinks (Joghurt Drink, L. Casei, Ayran), Fruit King, Desserts: alle `unbekannt`, hergestellt in Deutschland (Bechtel DE BY 303, Huber DE BY 706 u. a.), Österreich oder Frankreich, ohne Milchland auf der Packung. **Milbona Bio Skyr Natur**: «DE-ÖKO-001 … Deutschland Landwirtschaft», `EU-Bio`, high.
- **Markenartikel**: Emmi (Jogurt Pur, Toni, Aktifit, Kefir, Mix it, Griess Töpfli, Energy Milk) `CH ohne Label`; Danone, Müller Milchreis, Hirz/Yaos, Molkerei Lanz und Forster Naturjoghurt, Dr. Oetker und Italiamo Desserts `unbekannt`.
- Nicht gefunden: Pilos, Deluxe-Joghurt oder -Desserts, Eridanous.

### Denner (15)
- **Denner Quark** (Mager-, Rahmquark, Petit Suisse) und **Joghurt laktosefrei** (Erdbeere, Mokka): Suisse Garantie nur auf Open Food Facts, low. **Denner Greek Style Nature**: Logo auf Foto von 2024, `Suisse Garantie`, medium.
- **Denner Skyr** und **Denner Flan**: «Hergestellt in der Schweiz aus Schweizer Milch» auf Packungsfotos von 2019/2020, kein Logo. `CH ohne Label`.
- **Denner Coupe Chantilly / Dessert lacté, Crème brûlée (Frankreich), Joghurt cremig (CH-2410)**: `unbekannt`.
- **Markenartikel**: Danone Oikos `EU ohne Label`, low; Danone Actimel `unbekannt` (beide ersetzen den alten Eintrag); Activia und Danette `unbekannt`; Emmi Aktifit und Jogurt pur `CH ohne Label`; Hirz, LC1, La Laitière `unbekannt`; Exquisa Skyr `unbekannt` (DE-BY-77706); Lanz Süzme `Suisse Garantie`, low (nur Open Food Facts).
- Nicht gefunden: Müller, Ehrmann, Zott, Yoplait, Isey, Siggi's, Arla, Fage, Andros, Lindahls.

## Markenartikel: Milchherkunft

- **Emmi**: Emmi-FAQ: «Only raw milk from Switzerland is used to make the milk and dairy products sold under the Emmi brand.» Die Lieferanten verpflichten sich schriftlich, die Anforderungen von SUISSE GARANTIE oder Bio zu erfüllen. Das ist eine Lieferbedingung, kein Logo auf der Packung; auf Open Food Facts trägt kein Emmi-Joghurt das Suisse-Garantie-Label. Deshalb `CH ohne Label`. swissmilk green nennt die FAQ nicht.
- **Danone**: Kein Händler und keine Packung nennt das Milchland. coop.ch nennt als Produktionsland je nach Produkt Deutschland, Spanien, Polen, Belgien, Frankreich oder «Europäische Union». Die deutschen Packungen kommen aus Ochsenfurt (DE-BY-601); laut infranken.de (31.05.2020) bezieht das Werk Milch von «mehr als 100 regionalen Höfen» mit «knapp 7000 Kühen» «im Umkreis von circa 70 Kilometern». Danone hat am 2. April 2025 angekündigt, Ochsenfurt im 4. Quartal 2026 zu schliessen. Packungen aus Ochsenfurt sind darum `EU ohne Label` mit Konfidenz low; alle anderen Danone-Produkte (Actimel, Danette, Danonino, Activia aus Spanien oder Polen) sind `unbekannt`.
- **Lactalis Nestlé (Hirz, LC1, Yaos, La Laitière)**: hergestellt in der Schweiz (CH-2406, CH-2410, CH-5893) bzw. in Frankreich; keine Quelle nennt das Milchland. `unbekannt`.
- **Isey Skyr**: hergestellt in Island. Für Milch aus einem Nicht-EU-Land gibt es in der Liste der Milchstandards keinen Wert; der Eintrag steht deshalb auf `unbekannt` mit `milkOrigin` «Island». Das muss beim Einbau entschieden werden.
- **Fage**: Griechenland laut coop.ch (Produktionsland) und Open Food Facts (Herkunft Griechenland bzw. EU). `EU ohne Label`, low.
- **Yoplait Perle de lait**: in der Schweiz hergestellt (CH-2430), «lait et crème (Suisse)». Petit Yoplait und Yoplait Skyr ohne Herkunftsangabe, nicht erfasst.
- **Elsa** ist der Migros-Industriebetrieb in Estavayer-le-Lac (CH-2434). Seine Produkte erscheinen als M-Classic, Excellence, Léger, Passion, Yogos, Bifidus, YOU, aha!, Oh!, Migros Bio und für Denner als Denner-Eigenmarke; nur die «Elsa Joghurt IP-SUISSE» tragen den Namen Elsa.

## Ersatz für bestehende Einträge

- Aldi «Milsani Joghurt (Mokka, Chocolat, Caramel)» (unbekannt) wird ersetzt durch «Milsani Joghurt stichfest» (`Suisse Garantie`, high).
- Lidl «Milbona» (unbekannt) wird ersetzt durch die neun Milbona-Einträge. Die alten Evidenz-IDs stimmen nicht mehr: 13047 ist heute Cremiges Joghurt 5 %, 13021 Quark 0.2 % nature.
- Denner «Danone Oikos / Actimel» wird ersetzt durch «Danone Oikos» (`EU ohne Label`, low) und «Danone Actimel» (`unbekannt`).

## Bestehende Einträge mit falscher oder unsicherer Grundlage

1. **Aldi «Saveurs Suisses (Naturejoghurt, Magerquark laktosefrei, Suisse Garantie)»**: Der Magerquark laktosefrei trägt kein Suisse-Garantie-Logo, sondern die Regionalmarke Gärn Lozärn / regio.garantie. Er ist hier ein eigener Eintrag (`CH ohne Label`) und sollte aus dem bestehenden Eintrag entfernt werden. Die Naturejoghurts zeigen das Logo.
2. **Coop «Qualité & Prix Joghurt»** (Herkunft «CH (vermutet)»): Schweizer Milch ist belegt (Open Food Facts 2016, 2018, 2022: «Milch (Schweiz)»). Kein Suisse-Garantie-Logo gefunden. Kann `CH ohne Label` mit Konfidenz medium werden. Qualité & Prix Magerquark ist IP-SUISSE und sollte nicht mit dem Joghurt zusammen bewertet werden.
3. **Coop «Prix Garantie Joghurt/Quark»**: für Joghurt und Quark richtig; neuere Joghurtbecher tragen swissmilk green. Falls die App diese Bewertung auch auf Prix-Garantie-Desserts anwendet, ist das für Coupe Chantilly Chocolat (Frankreich/EU) und Griess (hergestellt in Deutschland) falsch.
4. **Coop «Joghurt/Quark ohne Label»**: Ältere Packungen von Coop Halbfett- und Magerquark und Q&P Rahmquark tragen auf Open Food Facts Suisse Garantie (2017, 2021). Das heutige coop.ch-Snippet zeigt kein Label. Ob «ohne Label» zu tief ist, braucht ein aktuelles Packungsfoto.
5. **Lidl «Qualité Suisse Joghurt/Quark»**: Suisse Garantie ist nur bei etwa einem Drittel der Artikel belegt (Free From Fruchtjoghurt Erdbeer, DUO Fruchtquark, Free From Magerquark auf Lidl-Fotos; dazu ältere Open-Food-Facts-Packungen). Keine Packung ohne Logo gefunden, deshalb keine Aufteilung.
6. **Migros Bio Joghurt**: Open-Food-Facts-Packungen von 2021 zeigen nur CH-BIO-006, Packungen von 2023 die Knospe. Der bestehende Eintrag (Knospe) passt zu den neueren Packungen; für Fruchtjoghurts ist die Knospe nicht einzeln geprüft.

## Nicht bestätigt

1. **swissmilk green** (Branchenstandard Nachhaltige Schweizer Milch) steht auf Prix Garantie Jogurt und Milsani Joghurt stichfest, ist aber kein Wert in `milkStandard`. Prix Garantie steht deshalb auf «CH ohne Label», Milsani auf «Suisse Garantie» wegen des zusätzlichen Logos.
2. **Milchherkunft der Importmarken**: Für Danone (ausser Ochsenfurt), Milbona, Milsani Skyr, Exquisa, Chiefs, Dr. Oetker, Müller und französische Desserts sind nur Werke bekannt, kein Milchland.
3. **Schweizer Hersteller ohne Milchangabe**: Hirz, LC1, Yaos, Oh! Greek Style, Fuchs, Lanz und Forster Naturjoghurt bei Lidl, Coop High Protein Jogurt, Baselbiet. Mit Schweizer Milch wäre jeweils «CH ohne Label» richtig.
4. **Aktualität**: Viele Belege sind Open-Food-Facts-Einträge von 2016 bis 2022 oder abgelaufene Aktionen. Besonders unsicher: Elsa IP-SUISSE (Sortimentsbereinigung), Migros Demeter, Migros Sélection, Léger (Einträge 2016), alle Denner-Eigenmarken ausser Greek Style, Milsani Suisse-Garantie-Linien, Milsani Skyr und Trinkjoghurt, Emmi bei Aldi und Denner (nur Aktionen), Lyttos (Tiefpreisartikel), mehrere Coop-Artikel «zurzeit online nicht verfügbar» (Demeter Jogurt, JaMaDu Petit Suisse, Natürli, Engiadina Pura, Oikos, Siggi's).
5. **Aus der Region**: Schweizer Milch folgt für Schwyzer Milchhuus und Züribieter aus dem Regionalprogramm, nicht aus der Packung.
6. **Migros M-Classic Skyr**: vermutlich nicht mehr im Sortiment; nicht erfasst.
7. **Labels**: KAGfreiland in keinem Eintrag. Demeter nur bei Coop Naturaplan Demeter und Migros Demeter, beide mit unsicherer Verfügbarkeit.

## Zweite Prüfung (2026-11-30)

Ein zweiter Agent hat alle bewerteten Einträge gegen die Quellen geprüft. Korrigiert:

- Cremo (Coop): beide Einträge entfernt. Die Vollmilchjoghurts sind auf coop.ch nicht zu finden, und die Aufteilung nach Suisse-Garantie-Logo liess sich auf den Packungsfotos nicht bestätigen.
- Emmi Aktifit und Jogurt pur (Denner): entfernt, die denner.ch-Belege zeigen heute andere Produkte.
- Milsani Joghurt und Quark, ältere Packungen (Aldi) und Denner Quark: entfernt, nicht mehr im Sortiment belegt.
- Qualité & Prix Desserts: Tiramisù und Coupe Chantilly Vanille ohne Milchherkunft, eigener Eintrag «unbekannt».
- Milco Desserts: nur der Doppelrahm ist aus der Gruyère belegt, die Vollmilch nicht; jetzt «unbekannt».
- Migros Demeter Joghurt: Schweizer Demeter-Milch belegt (produkte.migros.ch).
- Denner Süzme: Marke ist yaz (Molkerei Lanz).
- Aldi Saveurs Suisses: der Magerquark laktosefrei trägt nicht Suisse Garantie, sondern regio.garantie; im bestehenden Eintrag (`scripts/corrections.py`, al4c9f727e) nicht mehr genannt.

Offen: Coop Magerquark und Rahmquark IP-SUISSE werden über Massenbilanz bezogen; die Milch in der einzelnen Packung muss nicht von IP-SUISSE-Höfen stammen. Bewertet wie die anderen IP-SUISSE-Milchprodukte, der Hinweis steht beim Eintrag.
