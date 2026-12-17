# Sushi, Ramen und Asia nach Shop (abgerufen 2026-12-17)

Daten: `store-asia.json`, 141 Einträge (Migros 57, Coop 51, Aldi 8, Lidl 19, Denner 6), 244 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: unbekannt 140, ASC 22, CH ohne Label 15, Knospe 2.
- Vertrauen: 51 high, 77 medium, 13 low.

## Zweite Prüfung (2026-12-17)

Geprüft: alle 37 Zutaten mit bekanntem Standard, 62 der Zeilen mit nur «unbekannt» (Migipedia, sushimania.ch, zenbu.ch, Packungsfotos), alle 17 Produkte ohne tierische Zutat mit ganzer Zutatenliste. Bei «unbekannt» war keine Herkunft übersehen, bei zwei Produkten fehlte die Artangabe von Migipedia.

Korrigiert:
- Sushi Mania: Toyama, Yokohama und Kamakura enthalten Masago (Fischrogen) und stehen jetzt in eigenen Zeilen. Lachs der übrigen Corner-Sushi: ASC, weil der Hersteller das für die Sushi Corners ausdrücklich sagt (mittlere Sicherheit). Für das Kühlregal sagt er es nicht.
- Sushi Mania bei Migros: 20 Zeilen mit gleichen Angaben zu 9 zusammengefasst.
- Zenbu: «Zucht, ASC (laut Hersteller)» war gefolgert und ist überall ersetzt. ASC bleibt beim Sushi Snack (Logo auf der Packung) und Onigiri Shrimp (Produktseite), bei der Platte Klassik ist es entfernt. Nigiri & Maki: Packung von 2021 als Beleg gestrichen.
- Lidl Tokyo-Style: ASC und MSC stehen nur für die ganze Box. Sushi4You Manami von Sora getrennt.
- Coop Udon Chicken Bowl heisst nicht Betty Bossi. Prix Garantie Nasi Goreng und Red Thai Curry gestrichen (Packungen von 2020).
- Nongshim Shin Ramyun Black und Spicy Chicken Big Cup: nur Suchauszug von coop.ch, Sicherheit tief.

Ergänzt: Tiger Kitchen Ramen (Migros, Eigelbpulver Freiland), Zenbu Bio Ramen Noodles, Nissin Soba im Beutel, Nongshim Shin Toomba und Tuna Poké Bowl (Coop), Saitaku Ramen (Migros), House of Momos Rind (100 % Schweizer Fleisch), Sushi4You Satoru und Nissin Demae Chicken (Denner).

Zweifelhaft:
- Saitaku Ramen, Tenz Beef Momo, Umami-Produkte: Verkauf bei Migros nur über die Marke belegt.
- Zenbu Sushiplatten: Angaben nur aus Suchauszügen von coop.ch. Das Poulet der Platte Premium hat keine Herkunft.
- Naturaplan Bio Sushi und Bio Onigiri Salmon: Lachs mit Bio-Knospe (Irland), dafür gibt es keinen Standard in der Liste, deshalb «unbekannt».
- Nicht aufgenommen, weil die Zutaten fehlen: Namdong K-Noodles und Maggi Saucy Noodles Poulet Sesam (Denner), Kania Udon Ramen (Lidl), Miso Ramen Soup (Coop).
- Retag: mif4bc5413 gestrichen (zwei von drei Menüs nicht asiatisch), mi865b584b nur Frühlingsrollen. mif4bc5413 bekommt «asia-gerichte» trotzdem über «Butter Chicken» in scripts/sorts.py.

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### alle fünf Läden

#### Koreanische Ramyun: fast alle ohne deklarierte tierische Zutat

- **Samyang Buldak** (Migros: Original, Carbonara, Cheese; Coop: Carbonara, Cheese): Die Zutatenlisten nennen nur Aroma mit Huhngeschmack, keine Milch und kein Fleisch. Zeilen dazu stehen in `asia-plant.json`.
- **Nongshim** Shin Ramyun, Shin Red, Veggie und Kimchi (Migros): keine deklarierte tierische Zutat. Zeilen dazu stehen in `asia-plant.json`. Bei Coop gibt es in `asia-all.json` zwei Zeilen mit Fisch oder Crevetten: Shin Ramyun Black und Spicy Chicken Big Cup. Die Sorten ohne tierische Zutat stehen dort in der Notiz.
- «Vegan» steht in keiner Notiz, weil die Aromen nicht aufgeschlüsselt sind und ein Vegan-Label nicht gesehen wurde.
- Ebenfalls ohne tierische Zutat und deshalb nicht in `asia-all.json`: Knorr Asia Noodles Beef (Foto gelesen), Vegetable, Thai; Nissin Demae Sesame, Soba-Beutel Classic und Chili; Prix Garantie Instant Noodles (laut Auszug von coop.ch nur Aroma); Ippin Ramen Chicken.
- Yum Yum, Reeva, Indomie, Aroi und Mama mit Fleisch: kein Beleg gefunden, dass einer der fünf Läden sie verkauft. Aldi führt Mama Instant-Nudeln Gemüse.

#### Nicht aufgenommen, weil der Inhalt unbekannt ist

- Lidl: Hosomaki Sushi, NINIGI Koneko und Fumiko, Asia Gerichte 330 g, Kania Ramen Kit, Kania Instant Noodles, Nissin Soba Sukiyaki Beef und Yakitori Chicken.
- Aldi: Edogawa-Sushi-Box 330 g, Family Box Sushi, Xiaolongbao (4069365853290), Asia Instant Nudeln Hühnerfleischgeschmack.
- Coop: Betty Bossi Asia Snack Selection 600 g, Zenbu Onigiri Chicken Teriyaki (2023, Herkunft nur halb lesbar), Zenbu Sushi Tube.
- Migros: Poke Bowl Smoked, Knorr Asia Noodles Spicy Chicken, ältere Sushi-Sorten mit Fotos vor 2022.
- Denner: Findus Mini-Frühlingsrollen Poulet (nur Aktion 2022 belegt).
