# Pizza, Teigwaren, Paniertes und Babynahrung nach Shop (abgerufen 2026-12-17)

Daten: `store-pizza-pasta-breaded.json`, 302 Einträge (Migros 130, Coop 80, Aldi 23, Lidl 51, Denner 18), 576 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: unbekannt 195, CH ohne Label 87, EU-Bio 55, Suisse Garantie 25, EU ohne Label 22, IP-Suisse 10, Knospe 10, Import ohne Label 9, andere Milch 8, BTS 7, CH-Bio ohne Knospe 2, ASC 2, Naturafarm 1, Lidl Cura Porc 1.
- Vertrauen: 178 high, 120 medium, 4 low.

## Zweite Prüfung (2026-12-17)

### Migros

**Geprüft:** alle 125 Zeilen mit allen 264 Artikelseiten auf Migipedia, dazu Holle, babybio, HiPP, Aptamil und einzelne Packungsfotos. 74 Zeilen mit bekanntem Standard, alle 51 mit «unbekannt». Ergebnis: 52 korrigiert, 2 zusammengelegt, 7 neu, total 130.

**Falsch oder zu ändern**
- Herkunft übersehen: The Frozen Butcher Angus Burger hat Fleisch aus den USA, jetzt «Import ohne Label». Der Parser der ersten Recherche las die Herkunft auf manchen Seiten nicht. Darum fehlte sie auch bei Alnatura Flammkuchen, Alnatura Huhn, XL Burger, Meatballs, Finest und Frozen Butcher, und mehrere Notizen sagten fälschlich «Angabe fehlt».
- Bio aus EU-Ländern ist nach der neuen Regel EU-Bio: 20 Zeilen (Migros Bio aus Deutschland und Italien, HiPP, Alnatura, Aptamil Bio, Yogolino Bio, Milupa Bio, Holle Milchbrei). Demeter von Holle und Alnatura: EU-Bio, 4 Zeilen, mit dem Satz aus dem Brief.
- Optigal: BTS in allen Zeilen. Auf der eigenen Seite steht es beim Délice, bei den Kebab-Spiessli und beim Pouletjägerschnitzel mit Gourmetspiess (neu), sonst gilt die Aussage zur Marke (confidence «medium»). Die Flügel mit IP-SUISSE-Zeichen stehen in derselben Zeile, das Zeichen ist in der Notiz genannt.
- Schweins-Cordon-bleu IP-SUISSE: Das Zeichen gilt für Fleisch und Schinken. Schweizer Käse steht nur bei einem von fünf Artikeln, der Käse ist jetzt «unbekannt».
- Sorten `milchbrei` und `baby-joghurt` sind jetzt `babybrei`.

**Alte Einträge**
- `mifc67d68e` (Mezzelune): durch eine neue Zeile ersetzt. Nur das Black-Angus-Fleisch (8%) ist aus der Schweiz, das andere Rindfleisch (8%) ist ohne Herkunft. Es bleibt eine Schätzung. Quelle: Migipedia 130162700000.
- `mi7f8850be` (Flammkuchen): Wert bleibt. Notiz ergänzen: Beim Tradition Flammkuchen 240 g nennt die Packung Schweinebrust aus der EU (Open Food Facts 7613269497363, Foto 2025-04).
- `mi91446b93` (Pizza mit Truten): «M-Classic Toscana» in «Migros Toscana» umbenennen. Trutenfleisch aus Ungarn bestätigt (Migipedia 160153800000, 130271200000).
- `mia2f3a022` (Anna's Best Lasagne): «Hergestellt in Belgien» steht heute auf der Seite (130500800000, 900 g). Die 400-g-Packung gibt es dort nicht mehr, aus den Beispielen streichen.
- `mi22fa6ac5` (Daily Sandwiches): Sorte `kebab` wäre möglich. Die Seite des Chicken Kebab (131411401500) nennt Schweiz als Herstellungsland, aber keine Zutaten, die Fleischherkunft ist dort also nicht belegt.
- `mib0f16158` (Pao de queijo): hergestellt in der Schweiz, vorher «kein Land». Der Käse ist Appenzeller, also Schweizer Milch.

**produced-Datei:** alle 114 Einträge mit den Seiten verglichen, 110 mit Land. Neu: `mib0f16158` Schweiz, `mibbf06bd4` Frankreich oder Schweiz, `mie492e997` Deutschland oder Italien. Gestrichen: `mi33a30094` (Garofalo, nur abgeleitet, der Wert bleibt EU). `mi1eb1b8f1` steht nur auf einem alten Snippet.

**Zweifel:** Die Kebab-Spiessli heissen heute Migros statt Optigal, die BTS-Angabe könnte veraltet sein. Bei Don Pollo Délice kann die Herkunft wechseln. Giovanni Rana wurde bei Migros nicht gefunden (Suche auf Migipedia leer).

### Coop, Aldi, Lidl, Denner

**Geprüft:** alle 91 Zeilen mit bekanntem Standard (Packungsfoto, Lidl-Seite, Suchsnippet coop.ch oder Migipedia) und 49 der 68 Zeilen mit nur «unbekannt». Davon 2 falsch, beide ohne Folge für den Wert: Rana Lasagne (Tierart, Land), Prix Garantie Mini Pizza (Herkunft «Europa» übersehen). Ergebnis: 71 korrigiert, 5 weg (4 zusammengelegt, 1 gestrichen), 11 neu (4 aus Trennungen, 7 Lücken), total 172.

**Standard geändert**
- Royal Döner (Lidl): unbekannt. Belegt ist nur ein Schweizer Kreuz auf der Lidl-Seite, bei drei Fleischarten im Mix reicht das nicht. Trattoria Alfredo Hawaii: Schinken unbekannt, «EU» steht nur im schwedischen Text. Naturaplan Demeter Pizza: unbekannt, weder Zutaten noch Land gesehen.
- Holle (Rind, Kalb, Säuglingsmilch): EU-Bio mit dem Satz aus dem Brief. HiPP bleibt EU-Bio, Namen und Wortlaut wie in der Migros-Datei.
- Suisse Garantie gilt nicht für alles in der Zeile: Pouletflügel (nur Bell) und Cevapcici (nur 350 g) getrennt. Getrennt auch Meatballs/Hackbällchen und Fondue Chinoise, wegen verschiedener Tierarten.
- `producedIn` gestrichen, weil nur Tag, Markensitz oder andere Packung: Rana Spinat-Gnocchi, Cucina Tortelli, Trattoria Alfredo ohne Fleisch, Italpizza, Steinhaus, Fini, Huber's. Aptamil 1.2 kg bei Lidl kommt aus Polen, nicht aus Irland.

**Giovanni Rana bei Coop:** 9 Zeilen, dazu bleibt der alte Eintrag `cof89a76c6`. Neu: Pollo Asado, Kalbfleischfüllung, Prosciutto, Saumon Fumé. Ravioli Brasato gestrichen, kein Beleg für Coop. Nirgends eine Herkunft von Fleisch, Milch oder Eiern.

**Alte Einträge** (`replaces` stimmt bei `alfdbda86e`, `co8f5c4d02`, `coe4a6e6a0`; neu `li8b48ef16`, aufgeteilt in zwei Zeilen)
- `li516a4859` (Lanz, Forster): neu Suisse Garantie statt EU-Schätzung. Das Zeichen steht auf beiden Lidl-Seiten (17866, 13065), bei Forster auch auf der Packung.
- `de3e641323`: aufteilen oder «Schweiz oder Frankreich». La Laitière kommt aus Frankreich (FR 44.212.001), das Schweizer Gesetz ist dafür zu gut.
- `co36fee5df`: «Italien oder Schweiz». Himbeer kommt aus Italien (coop.ch p/7233855), «Schweiz» allein wäre zu gut.
- `li664731c3` (Schinkengipfeli): Lidl-Seite 16211 mit Qualité Suisse, also Schwein CH ohne Label wie bei den neuen Zeilen dieser Linie. Gleich bei `libaeb32fe` (Geflügelaufstrich, Artikel 5113361).
- `li66ae093c`: Packung «Mit Schweinefleisch», Tierart Schwein statt offen. `lie7f02b57`: Schwein und Crème fraîche Frankreich laut französischer Packung 20085018 (2025), Wert bleibt.
- `co50a90a9a`: Etikett 7627538466325 (Ende 2026): Schwein und Speck Schweiz, Rind ohne Herkunft, hergestellt in der Schweiz. Wert bleibt.

**produced-Datei:** 133 Einträge mit Land, über 40 am Foto oder auf der Seite geprüft. 11 neu gefüllt, 1 geändert, 11 gestrichen (nur Tag oder Schwesterprodukt: `alcd6ee359`, `alc1068bfa`, `li401a49fe`, `ale9f012b8`, `life23e355`, `li71967c57`, `liec36a831`, `ded68703ee`, `lid7c6004d`, `al7eced828`, `lieb92d008`). Folge nur bei `ale9f012b8` (Frischkäse): Es bleibt beim EU-Gesetz, «Schweiz» hätte den Wert ohne Beleg verbessert.

**Zweifel:** Alte Packungen: Black Angus Burger (2020), Charolais Burger (2020), Denner Fleischkäse-Cordon-bleu (2019), Fini (2022). Coop nur über Suchsnippets, Seiten nicht selbst gesehen. Sorte `wrap` fehlt in sorts.json für `ready_meal` (2 CHECK bei Piadina). 19 Zeilen mit «unbekannt» nicht nachgeprüft.

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### Migros

#### Lücken, nicht geprüft

- Nicht erfasst, weil Angaben fehlen: Subito Meatballs (Kartoffelstock mit 9% Rindfleisch ohne Herkunft, «UE» steht nur auf einer Packung mit älterem Rezept), Roberto Cannelloni, Pizza alla pala, Mini Cordon bleu vom Kalb, Schweinsplätzli und Brätschnitzel von der Theke, Plin Eringerfleisch, Demeter Ravioli, Holle Kürbis mit Huhn.
- Nicht erfasst, weil ohne Kuhmilch: Säuglingsmilch aus Ziegenmilch (Holle, HiPP, babybio).
- Nicht erfasst: HiPP-Menüs mit Fisch, Alnatura Brei mit Lachs, regionale Lasagne von der Theke, Migros Bio Nuggets (nur Foto von 2022, heute nicht auf Migipedia).
- Geprüft wurde das Sortiment online, nicht in einer Filiale. Einige Artikel stehen auf Migipedia ohne Preis.

### Coop, Aldi, Lidl, Denner

#### Lücken, nicht geprüft
- Babynahrung: bei Denner nichts belegt, bei Aldi nur Aktionsware (Nestlé) und Mamia-Brei ohne gesehene Zutaten.
- Weggelassen, weil nur Vorderseite, alt oder Aktion: Betty Bossi Cannelloni und Lasagne Verdure, Coop Poulet Döner, Coop Fondue Chinoise mit Truten, Sapori Pinsa, Buitoni Tonno, Cucina Nobile Cannelloni, Jack's Farm, Mantua-Pizza, Mmmh Gnocchi, Denner Beef-Burger, Buitoni La Classica (Lidl), Döner-Pizza, Duc De Coeur Gemüse, Chef Select Hamburger Patties.
- coop.ch und aldi-suisse.ch nicht geöffnet, Angaben von dort sind Suchsnippets. Die Websuche war am Schluss aufgebraucht (19 Suchen genutzt, 2 abgelehnt); offen blieben Hero Ravioli, Hellmann's, Betty Bossi Pesto.
