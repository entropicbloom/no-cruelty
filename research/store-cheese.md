# Käse nach Sorte und Shop (abgerufen 2026-12-17)

Daten: `store-cheese.json`, 419 Einträge (Migros 133, Coop 134, Aldi 46, Lidl 77, Denner 29), 896 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: CH ohne Label 142, unbekannt 74, andere Milch 66, EU ohne Label 63, Suisse Garantie 28, Knospe 23, CH-Bio ohne Knospe 20, IP-Suisse 9, Import ohne Label 9, EU-Bio 6, Demeter 3, swissmilk green 2.
- Vertrauen: 267 high, 117 medium, 35 low.

## Zweite Prüfung (2026-12-17)

### Migros

**Geprüft**
- Alle 133 Zeilen. 224 Migipedia-Seiten neu geladen, Titel, Preis, Herkunft, Label und Strichcode verglichen, dazu 222 aktuelle Packungsbilder und die Fotos auf Open Food Facts.
- 102 Zeilen mit Standard: alle geprüft. Knospe, Demeter und Suisse Garantie sind auf der Packung zu sehen, das EU-Bio-Logo bei der Burrata; der Bio-Parmigiano zeigt Migros Bio und g.U. «Bio ohne Knospe» stimmt: Seite und Bild zeigen dort keine Knospe.
- 31 Zeilen mit unbekannter Milchherkunft: alle geprüft, 7 waren falsch oder teilweise falsch.

**Falsch, jetzt korrigiert**
- Herkunft ist doch belegt: M-Classic Mozzarella gerieben, High Protein Käsescheiben (Schweiz), Murgella Scamorza (Italien), British Heritage Cheddar (g.U.), Taverna Halloumi (g.U.), Fol Epi und Mini Babybel (Frankreich, laut Hersteller).
- Zwei Käse mit IP-Suisse-Marienkäfer ohne Massenbilanz sind eigene Zeilen: Raccard Röstzwiebeln und Stark wie de Wicki. Die übrigen Raccard-Sorten, auch die Nature Platte, haben Massenbilanz.
- Leerdammer: Siegel entfernt, die heutigen Packungen zeigen «Weidemilch», nicht das Kuh-Piktogramm.
- Migros Bio Feta: falscher zweiter Strichcode entfernt.
- `hartkaese` durch `halbhartkaese` ersetzt (3 Zeilen).
- Zusammengelegt: M-Budget Fontal mit Hartkäse und Swiss Cheese, Tilsiter mit Léger, Mini Babybel mit High Protein.

**Alte Einträge**
- mi13ee5d28, mi4d7c2029 und mi1270563f können weg. Taleggio Peghero hat auf Migipedia keinen Preis mehr.
- mi5e11eed4 (Le Maréchal) bleibt. IP-Suisse ist für das Stück bei der Migros zurzeit nicht belegt, nur für das Raclette (Foto 2023).

**Bleibt zweifelhaft**
- Raccard Röstzwiebeln und Wicki: nur das Fehlen des Hinweises spricht gegen Massenbilanz, die Rückseiten waren nicht zu sehen.
- Bio Paneer (Züger): Schweizerkreuz nur auf Fotos von 2019 und 2022, darum weiter unbekannt.
- Nur alte Fotos, Sortiment nicht belegt: Demeter-Hartkäse, Bio L'Etivaz, Bio Burrata, Reblochon de Moudon (alle 2022), Blue Stilton, Le Maréchal Raclette (beide 2023).

### Coop

128 Zeilen geprüft, 30 korrigiert, 1 gestrichen, 7 ergänzt, Ergebnis 134 Zeilen. Validierung ohne BAD.

**Geprüft**
- Alle 113 Zeilen mit bekanntem Standard: Packungsfotos (Open Food Facts) angesehen, sonst Websuche auf coop.ch. Coop.ch-Seiten selbst wurden nicht geöffnet (automatische Abrufe gesperrt).
- Alle 15 Zeilen mit Kuhmilch unbekannter Herkunft: 1 Fehler (High Protein Schmelzkäsescheiben, «Hergestellt in der Schweiz» übersehen).
- Prix Garantie Brie: Suisse-Garantie-Logo und «Milch (Schweiz)» auf Fotos von 2020 und 2021, bei Coop gelistet. Ersetzt neu die Sammelzeile cof296ffe8.
- Prix Garantie Gorgonzola: «Milch (Italien)», g.U., hergestellt in Italien, Packung haltbar bis März 2026. Unverändert.

**Korrigiert**
- Prix Garantie Mozzarella geteilt: Logo Suisse Garantie nur auf Mini und 2 Kugeln, Block und 4 Kugeln neu CH ohne Label.
- Raclette Mazot: IP-Suisse nur mit Mengenausgleich, darum CH ohne Label.
- Salakis Feta: Ziegenmilch (höchstens 30%) ergänzt. Galbani Burrata: auf die 150-g-Packung eingeengt, Produktionsland entfernt.
- Prix Garantie Fondue: die vermeintliche Vorgängerpackung ist die 1,2-kg-Packung.
- Coop-Belege ergänzt: Fontal, Paneer, Bio Brie, Bio Bufala, Bio Sbrinz, Demeter Raclette, Bio Fondue, Bio Vacherin Mont-d'Or, Saint Albray, Alpina Fondue.
- Gestrichen: Qualité & Prix Schmelzkäse mit Baumnüssen (Etikett von 2016, nicht mehr gefunden).
- Ergänzt: Prix Garantie Mozzarella Block, Prix Garantie Le Carré, Société Roquefort, Val d'Arve Brie de Romandie, Coeur de Lion Camembert, Raclette du Valais AOP, Kaltbach Raclette.

**Bleibt zweifelhaft**
- Verkauf heute nicht bestätigt, confidence low: Brat-Mozzarella, Manchego, Schmelzkäse Scheiben und Portionen (alle Prix Garantie), High Protein Salatkäse, Halloumi Fries, Appenzellerziegen-Weichkäse, Bio Tomme du Valais, Demeter Weichkäse und Schaf-Weichkäse, Koch 8 Blumen, Appenzeller Ziegenprodukte.
- Prix Garantie Raclette: Suisse-Garantie-Logo nur auf einem Foto von 2020. Pecorino Romano: nur Suchsnippets der ersten Prüfung. Qualité & Prix Fondue mit Vacherin: Zutaten nur als Text bei Open Food Facts.
- 4 der 7 neuen Zeilen (Le Carré, Roquefort, Brie de Romandie, Raclette du Valais) stützen sich nur auf Suchsnippets von coop.ch.

### Aldi, Lidl, Denner

**Umfang:** alle 172 Zeilen, 125 mit bekanntem Standard und 47 mit «unbekannt». Gelesen: Packungsbilder der Lidl- und Denner-Seiten und Fotos bei Open Food Facts, bei allen Zeilen ohne Label oder Herkunft auch die Rückseiten, sofern vorhanden (die erste Recherche sah meist nur Vorderseite und Zutaten). Ergebnis: 53 Zeilen korrigiert, 22 gestrichen (19 davon zusammengelegt), 2 neu, jetzt 152.

**Falsch war (bekannt):**
- Suisse Garantie auf der Rückseite übersehen: Lustenberger 1862 (Aldi), Savogniner Bergkäse und High-Protein-Scheiben (Lidl).
- Le Maréchal bei Lidl: jetzt IP-Suisse (medium) wie bei Denner. Derselbe Käse einer Käserei, das Denner-Etikett nennt keinen Mengenausgleich. Anders Terra Natura Salatkäse («mit Massenbilanz»), der bleibt CH ohne Label.
- Namen: Gourmet Aletsch Grand Cru (nicht Walker), Qualité Suisse Bio Alpstein (nicht Fromani), Rahmweichkäse ohne Qualité Suisse.
- Leerdammer Lightlife (Denner): Siegel entfernt, das Piktogramm zeigt nur das Foto von 2023.

**Falsch war (unbekannt), 5 von 47 beim Standard:** Denner Mozzarella (Suisse Garantie), Milsani Hirtenkäse («Milch aus der EU»), Fol Epi (Lidl) und Mini Babybel (Lidl, Aldi), beide laut Hersteller französische Milch. Dazu Herstellungsland ergänzt oder präzisiert: La Vache qui rit, Denner Toast, Milsani Gouda und Edamer, Milbona Mozzarella light.

**Bestätigt:** swissmilk green auf Milsani High Protein Mozzarella und Milfina Reibkäse, beide mit Suisse Garantie. Schweizerkreuz bei allen Lidl-Zeilen auf der Packung selbst gesehen, ausser dort, wo die Seite noch kein Bild zeigt (steht in der Notiz). Leerdammer Original bei Lidl: «Weidemilch» auf der Packung, niederländische Weiden laut Hersteller.

**Gestrichen, weil sehr wahrscheinlich nicht mehr im Verkauf (nur Foto von 2022):** Milfina Sbrinz Rollen, Bio Natura Grill- und Bratkäse (Aldi), Denner IP-SUISSE Raclette Surchoix.

**Zweifelhaft:**
- Aldi-Zeilen, die nur auf dem Suchindex beruhen, und Zeilen mit einzigem Foto von 2022 oder 2023 stehen auf low.
- Viele Rückseiten der Marke Qualité Suisse sind nirgends abgebildet. Einige dieser Käse können Suisse Garantie tragen, ohne dass es hier steht (Unterschied 1 Punkt).
- High Protein Mozzarella und Salatkäse (Lidl): Suisse Garantie nur auf der früheren Milbona-Packung gesehen, darum medium.
- Der alte Eintrag «Aldi Bio Rahmkäse» (al920b0196) hat keinen neuen Beleg und wird von keiner Zeile ersetzt.

**Lücken (Lidl-Seite ohne Bild oder Angabe):** Valdor Raclette du Valais und Walliser Fondue, Starker Hans, Ziegenkäse im Offenverkauf, spanische Käsevariationen.

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### Migros

#### Nicht gefunden oder weggelassen

- swissmilk green: auf keinem der angesehenen Packungsfotos. Angesehen wurden aber nur rund 30 Packungen, nicht alle Schweizer Käse.
- Kaltbach und Heidi: bei der Migros nicht belegt. Baer Hohle Gasse, Taleggio, Bresse Bleu, Pecorino Sardo, Brigante, Camembert Le Rustique, Roquefort Maria Grimal, Petit Lardon und L'Affiné au Chablis: Seite ohne Preis, weggelassen.
- Sandrillon und Grillkäse Aare Vogellisi: keine Angaben zu Milch oder Herkunft, weggelassen.
- High Protein Bergkäse, Aus der Region Seelisberg, Simmentaler, Entlebucher, Röthenbach, Rustico, Holzmichl: nur über ein Foto bekannt, weggelassen.
- Frischkäse zum Streichen, Cottage Cheese, Ricotta, Mascarpone, Quark und Früchtekäse gehören nicht in diesen Teil.

#### Nicht geprüft

- Das Suchkontingent war nach etwa 12 Suchen aufgebraucht, offene Fälle wurden danach nicht mehr gesucht.
- Produktseiten auf migros.ch waren nicht lesbar.
- Das Sortiment der einzelnen Regionen («Aus der Region») ist nicht vollständig.

### Coop

#### Nicht geprüft und Lücken

- coop.ch sperrt automatische Abrufe. Alle Angaben von dort stammen aus Suchergebnissen, keine Seite wurde geöffnet. 10 Zeilen stützen sich nur darauf: Prix Garantie Pizza- und Gratin-Reibkäse und Grillkäse, Scamorza, Galbani Gorgonzola, Président Le Brie, Brie de Meaux, Bresse Bleu, Papillon Roquefort, Leerdammer Original, Salakis Feta.
- Codes, die mit 2 oder 05 beginnen, sind Waagencodes mit Gewicht oder Preis, keine festen EAN. Für spätere Verfügbarkeitsprüfungen taugen sie nicht.
- Weggelassen, weil Fakten oder ein Coop-Beleg fehlen: Qualité & Prix Brie paniert, Soignon, Etorki, Le Brebiou, Comté, Kaltbach Raclette und Gruyère, Toni's Mozzarella, Fine Food Raclette höhlengereift, Mazot Bergraclette, Riesling x Sylvaner Weichkäse.
- Nur Fotos vor 2022, darum nicht aufgenommen: Naturaplan Bio Burrata, Bio Appenzeller, Bio Ziegenkäse, Cheddar Engelberg, Glaubenberg Schafkäse.

### Aldi, Lidl, Denner

#### Lücken

- Kein Beleg gefunden: Feta, Manchego, Gorgonzola, Brie, Appenzeller, Tilsiter, Halloumi und Ziegenkäse bei Denner; Feta, Tête de Moine und Blauschimmelkäse bei Aldi; Manchego und Halloumi bei Lidl.
- Ohne Bild oder Angaben, darum weggelassen (Lidl): Starker Hans, Mini Soft Cheese, Ziegenkäse-Spezialitäten, Valdor Raclette du Valais und Walliser Fondue, Spanische Käsevariationen, ÖMÜR Böreklik (mit Palmfett), Reblochon de Moudon und St. Etienne (nur solange Vorrat).
- Weggelassen, weil alt oder Verkauf unklar: Denner Le Mousquetaire, Schweizer Halbhartkäse, Gstaader Bergkäse, St. Paulin, Pilion Feta (Packung von 2019), Bory Käseplättli. Aldi Scamorza, Dänischer Weichkäse, Bio-Weichkäse in Salzlake, Carloni Pizza & Gratin, Milfina Ziegenkäse, Trüffelfondue, Trio Sélection, Käse-Snack.
- Deutsche, österreichische oder französische Packungen sind ausgeschlossen (z. B. Heumilch Emmentaler, Roi de Trèfle Camembert).
