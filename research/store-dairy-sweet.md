# Glace, Milchgetränke und Desserts nach Shop (abgerufen 2026-12-17)

Daten: `store-dairy-sweet.json`, 227 Einträge (Migros 82, Coop 49, Aldi 33, Lidl 35, Denner 28), 495 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: unbekannt 149, CH ohne Label 68, EU ohne Label 8, Knospe 5, Suisse Garantie 4, EU-Bio 3, CH-Bio ohne Knospe 1, swissmilk green 1.
- Vertrauen: 119 high, 94 medium, 14 low.

## Zweite Prüfung (2026-12-17)

### Migros

Geprüft: alle 28 bekannten und alle 48 unbekannten Zeilen. Ergebnis: 43 korrigiert, 2 gestrichen, 8 ergänzt, 82 Zeilen. Keine Websuche, nur Fotos und Produktseiten.

**Neue Quelle:** Migipedia zeigt zu vielen Migros-Artikeln Zutaten mit Herkunft, Herstellungsland, EAN, Label und Tierwohl-Sterne. Adresse: `https://migipedia.migros.ch/de/<Artikelnummer ohne Punkt>00000`, z. B. 2045.025 wird zu `204502500000`. Die Artikelnummer steht auf der Packung. Ältere Artikel liefern keine Daten.

**Falsch unbekannt (5 von 48), jetzt Schweizer Milch ohne Label:** Léger Choco Drink, Milk Drink Erdbeer, Ice Coffee, M-Budget Vanilleflan (alle «(CH)» auf Migipedia), Buttermilch Erdbeer (Packungsfoto, Stern abgeschnitten, deshalb Vertrauen tief).

**Zu gut eingestuft:** High Protein Milk Drink Nature und Buttermilch Williams standen als IP-Suisse. Beide Logos gelten nur mit Mengenausgleich, deshalb «CH ohne Label».

**Herstellungsland ergänzt:** Ice Sandwich Deutschland, M-Budget Mini Mix Italien, Sélection Mousse Belgien, Sélection Tiramisù Italien, yfood Österreich; Schweiz für Glacetta, Sélection Pure, M-Budget Glace und Cornets, Mini Exotic, Milchreis, Griessköpfli, Dessert Tradition.

**Herstellungsland korrigiert oder belegt:** Chiefs Drink Österreich statt Deutschland (Packung 2026; die Zeile bei Coop lässt das Land offen), Alnatura Caffè Latte Österreich, Danette Mousse Frankreich oder Deutschland. Ben & Jerry's (Niederlande) und Starbucks (Dänemark) sind auf Packungsfotos belegt, gleich wie bei den anderen Läden.

**Getrennt:** Kondensmilch Dose (Niederlande) und Tube (Schweiz); M-Budget Strawberry & Vanilla ist eine Stengelglace.

**Gestrichen:** Chiefs Protein Ice Cream (kein Beleg für Migros, Zutaten unlesbar), M-Budget Coffee (frühere Packung von Migros Coffee, dort eingefügt).

**Migros Bio Glace Vanille Bourbon gibt es zweimal:** mit Knospe und «(Schweiz)» sowie ohne Knospe und ohne Herkunft (EAN 7613312511282). Welche Packung heute im Regal steht, ist offen.

**mid0312dcd:** Der alte Sammeleintrag nennt Crème brûlée, Mousse und Tiramisù von Sélection. Die drei neuen Zeilen decken ihn ganz ab, er kann weg.

**Offen:** La Fermière Milchreis ist bei Migros nicht belegt (nur die Marke mit Marroni-Mousse). aha! Choco, aha! Bio Choco, Lassi, Maxi Vanilla, Tiramisu im Becher: keine neuen Angaben, Fotos von 2022/2023.

### Coop, Aldi, Lidl, Denner

156 Zeilen geprüft, 50 korrigiert, 16 gestrichen (davon 13 zusammengelegt), 5 ergänzt, Ergebnis 145 Zeilen. Validierung ohne BAD.

**Geprüft**
- Alle 56 Zeilen mit bekanntem Standard und alle 100 mit unbekannter Herkunft: Packungsfotos (Open Food Facts), Lidl-Sortiment, Aktionsseiten, Hersteller. coop.ch und aldi-suisse.ch nicht geöffnet (automatische Abrufe gesperrt).
- Unbekannte: 6 falsch. Schweizer Milch übersehen bei Roulade Cappuccino und Prix Garantie Vanillearoma (Coop) und Emmi I'm your meal (Lidl); «EU» war zu wenig bei Cucina Nobile Nocciola (Aldi), Bon Gelati Pistazie und Gelatelli Bourbon-Vanille (Lidl).

**Korrigiert**
- Mövenpick (Coop, Lidl, Denner): neu unbekannt. Der Hersteller sagt Schweizer Milch nur bei Schweizerkreuz zu, auf den Packungen ist keines.
- «Schweizer Rahm» gilt nur für den Rahm: Milch getrennt als unbekannt bei Frisco Extrême, Qualité Suisse Becher, Denner Rahmglace und drei Coop-Glacen.
- Herstellungsland neu belegt: Ben & Jerry's Niederlande, Starbucks Dänemark, Mucci Sandwich und Milbona Protein-Kaffee Deutschland. Entfernt bei Bon Gelati Mini Mix (nur für Fruit belegt).
- Milbona Nougat von Cookies & Cream getrennt, Desira heisst auf der Packung Milsani, Schokoladebecher von Coop lag bei den Stängeln, Sorten nach Vorgabe.
- Gestrichen: Q&P High Protein Ice Coffee (Limited Edition 2022), Sensation Espresso (ist ein Rahmjogurt), Dolce Pasticceria Tiramisù (Packung von 2019).
- co576e622d wird durch Coop Tiramisu ersetzt; sein zweiter Beleg steht schon in co9a4cc330. cof8e96499 bleibt, weil es auch Joghurt abdeckt.

**Bleibt zweifelhaft**
- Nur ältere Fotos: Prix Garantie Vanillearoma (haltbar bis 2021), Knospe auf Naturaplan Chocolate, Vanille und Mini Almond (2020/2021), Denner Cornets (2020, Aussage 2026 im Regal gesehen).
- Verkauf schwach belegt: Schintbühl und Hochdorf (Coop), High Protein Coffee Zero (Denner), Mucci Caramel Love und Cucina Nobile Nocciola (Aldi).
- Schweizer Herstellung bei Qualité Suisse Cornet, Praliné Crunch und Schokocrème stützt sich auf die Markenaussage von Lidl. Chiefs: Deutschland nur für Strawberry belegt. Kinder Bueno Glace: keine Packung gesehen, keine Sorte.

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### Migros

#### Herkunft der Milch

| Kategorie | Zeilen | bekannt | teilweise | unbekannt | davon mit Herstellungsland |
|---|---|---|---|---|---|
| Glace | 24 | 5 | 1 | 18 | 9 |
| Milchgetränke | 28 | 13 | 0 | 15 | 9 |
| Desserts | 24 | 8 | 1 | 15 | 8 |

Standards: 21 x CH ohne Label, 2 x IP-Suisse, 2 x EU-Bio, je 1 x Knospe, CH-Bio ohne Knospe und EU ohne Label, 53 x unbekannt (gezählt pro Zutat).

#### Lücken

- Magnum, Mövenpick, Häagen-Dazs, Cornetto, Frisco, Milka-Glace: keine Markenseite bei Migros, nicht aufgenommen.
- Rapilait (Milchpulver): Markenseite vorhanden, kein Produkt bei Open Food Facts.
- Glacetorten: kein Produkt gefunden. Gasparini: nur ein Foto von 2021.
- Panna cotta: nur Migros Bio gefunden (Foto 2022).
- Nicht aufgenommen: Vermicelles Becher, Tartufo (2022, ohne Zutaten), Homemade-Pulver für Crème und Panna cotta, Caotina Blanc (Pulver, wenig Milch), Proteinpulver von ESN und More Nutrition, Barebells (nur Riegel belegt), Anna's Best Kalamansi Lassi (Milch nicht belegt).

#### Nicht geprüft

- Ob jede Sorte im Dezember 2026 im Regal steht, besonders Produkte mit Fotos von 2022 und 2023.
- Websuche: Das gemeinsame Kontingent war während der Arbeit aufgebraucht, Chiefs und Ben & Jerry's blieben deshalb ohne Herstellerangabe (beide Seiten lehnten den Abruf ab).

### Coop, Aldi, Lidl, Denner

#### Lücken

- Nicht aufgenommen, weil kein Beleg für einen der vier Läden: Häagen-Dazs, Cornetto; Frisco bei Coop.
- Nicht aufgenommen, weil zu alt oder widersprüchlich: Qualité & Prix Magermilchpulver (Foto 2020), Aldi Tartufo, Pudding mit Halbrahm und Griesspudding Desira (alte Packungen), Lidl Deluxe Crème brûlée (Text und Foto passen nicht zusammen), Lidl «Food in a bottle» (Milchanteil nicht belegt), Lidl «Mousse Dessert im Glas» (kein Bild, keine Marke).
- Vegane Glace (z. B. Aldi Enjoy Free) ausgelassen.

#### Nicht geprüft

- coop.ch, aldi-suisse.ch, aldi-now.ch und alte Produktseiten von denner.ch waren nicht lesbar; von dort stammen nur Treffer aus dem Suchindex.
- Bei Lidl war meist nur die Vorderseite der Packung zu sehen. Auf der Rückseite kann eine Herkunft stehen.
- Viele Aldi-Fotos sind von 2022 und 2023; ob die Sorten noch im Regal stehen, ist offen.
- 18 von 25 Websuchen verwendet, danach war das gemeinsame Suchkontingent der Sitzung aufgebraucht.
