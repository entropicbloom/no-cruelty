# Wurst, Schinken und Aufschnitt nach Sorte und Shop (abgerufen 2026-12-17)

Daten: `store-charcuterie.json`, 454 Einträge (Migros 141, Coop 143, Aldi 37, Lidl 85, Denner 48), 826 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: CH ohne Label 230, EU ohne Label 80, Suisse Garantie 78, unbekannt 76, IP-Suisse 34, Naturafarm 26, Knospe 22, Import ohne Label 10, CH-Bio ohne Knospe 9, Lidl Cura Porc 6, EU-Bio 4, BTS 1.
- Vertrauen: 235 high, 207 medium, 12 low.

## Zweite Prüfung (2026-12-17)

### Migros

- Geprüft: alle 112 Einträge mit bekanntem Standard und alle 20 unbekannten. Alle Migipedia-Seiten neu geladen, alle Packungsfotos von Open Food Facts gelesen (Texterkennung, wichtige Fotos angesehen).
- Ergebnis: 33 Korrekturen, 0 gestrichen, 9 neu (8 Lücken, 1 durch Teilen von Beretta).
- Bestätigt: alle Zeilen mit Knospe, CH-Bio ohne Knospe und IP-Suisse für jedes Fleisch; einzige Ausnahme siehe St. Galler Kalbsbratwurst.

#### Was falsch war
- 8 von 20 unbekannten hatten eine lesbare Herkunft: Citterio Riserva 1878 und Gentile, Beretta Salami Milano, Bresaola della Valtellina (Frankreich), Campofrio (Spanien), Justin Bridou (EU), Malbuner Poulet-Sticks (Schweiz), M-Budget Aufschnitt-Trio, M-Budget Trockenfleisch und Bresaola (mögliche Länder einzeln genannt, darum Import wie bei den Nuggets).
- M-Budget Geflügelbratwurst: Brasilien steht auf einer Packung von 2016, die jüngste (2022) nennt nur die Schweiz.
- Citterio Salami Milano: EAN 2181303004105 ist die Coop-Packung. Citterio Mortadella: Siegel nur auf einer Packung von 2022, darum kein Feld `seal`.
- `producedIn` ergänzt bei 15 Einträgen, darunter M-Budget Lyoner, Speckwürfel und Poulet Hot Dog, Bündnerfleisch, Le Gaulois, Schwarzwälder Schinken.
- Optigal Pouletbrust: neu `BTS`. Quelle: Migipedia 241103300000 («Optigal, besonders tierfreundliche Stallungen»), M-Infoline vom 18.06.2024, Packung Optigal Poulet Salami 2019. Auf der Seite der Pouletbrust selbst steht es nicht, darum «medium».
- `replaces` neu: mi934d547c, mi99d587c1, mia41a1717. Die vier vorhandenen stimmen. mi694bb865 (Wiesenschwein) bleibt.

#### Zweifelhaft
- M-Budget Cervelas, Wienerli, Bratwurst: hergestellt in der Schweiz ist belegt. Herkunft des Fleischs nur auf Packungen von 2016 bis 2020 gelesen (meist Schweiz, Cervelas-Rind auch Frankreich), darum weiter unbekannt.
- IP-SUISSE St. Galler Kalbsbratwurst: Label beim Schwein nur abgeleitet, «low».
- Nur über die Markenseite bei der Migros: Le Gaulois, Alnatura Salami Snack, Del Maître essentiel. Campofrio und Justin Bridou: Migros-Etikette nur von 2016.
- Nur Schweizer Kreuz oder «Aus der Region» gesehen: M-Budget Poulet-Fleischkäse, Appenzeller Gewürzschinken, Schweinscipollata, Gourmet-Aufschnitt, Kalbsfleischkäse, Bio Coppa.
- Noch ohne Eintrag (IP-SUISSE, Packungen 2022 und 2023): Kalbfleischwurst, Bündner Rohschinken.

### Coop

- Geprüft: alle 121 Zeilen mit bekannter Herkunft und alle 18 unbekannten. Quellen: Packungsfotos (OCR und Augenschein) von rund 240 EAN, 74 Coop-Angebote auf aktionis.ch, 20 Websuchen mit Auszügen von coop.ch. Ergebnis: 139 Zeilen, 53 geändert, 7 durch Zusammenlegen entfallen, 11 neu (8 Lücken, 3 aus Teilungen) = 143.
- Unbekannte: 11 von 18 falsch oder unvollständig. Herkunft gefunden: Panzeri Bresaola (Frankreich), Prix Garantie Trockenfleisch (Irland), Bell Label Rouge (Frankreich), Citterio Citterino und Bio Mortadella (Italien), Malbunerli, Ticinella Salami Milano und Salsiccia Ticinese, Coop Speckwürfeli (Schweiz), Pferde-Mostbröckli (Frankreich, Spanien). Den Truten-Salametti fehlte das Schweinefleisch.
- Citterio: 18 Zeilen auf 13 zusammengelegt. Siegel bleibt bei Milano/Strafino/Rustico (Milano-Packung 2025, die beiden anderen 2023) und Parma (2026). Entfernt bei crudo fumé und cotto di Vignola (nur Packungen von 2021/2022 belegt).
- Zu gut eingestuft waren: Prix Garantie Speckwürfeli (Deutschland, Österreich oder Schweiz statt Schweiz), Kalbs-Cipollata (kein Beleg für Suisse Garantie nach 2016), Bündner Rohschinken, Prosciutto crudo und Geflügellandjäger (Herkunft nur auf Packungen von 2016 bis 2019, jetzt unbekannt).
- Knospe auf Naturaplan Wienerli und Cervelas: auf Packungen von 2020 zu sehen, bleibt mit Sicherheit «medium».
- Prix Garantie Wienerli bestätigt (Coop-Seite, Auszug vom 17.12.2026): Schwein Schweiz/Deutschland, Rind Argentinien/Uruguay. Pouletbrust Brasilien: Packung Prix Garantie 2026, Coop 2023 und Coop-Seite.
- Schüblig: Suisse Garantie auf der Packung von 2022 bestätigt, Sorte jetzt `cervelat`.
- `replaces`: alle fünf passen. Neu dazu co937644d4 (Bell / Coop Charcuterie Schweiz ohne Label). co28c33a8f: das österreichische Produkt dort war eine allgemeine Angabe zu Truten, kein Aufschnitt. Nicht ersetzt: co19817c1d (Prix Garantie Cervelas), co636575fa (Pro Montagna), coca0ecb9a (Demeter Landjäger). Der alte Eintrag co6bbf118a nennt als Beleg auch Bell Naturafarm Kalbs-Lyoner, dafür gibt es keine neue Zeile.
- Neu: Naturafarm Rollschinkli/Schüfeli, Naturafarm Kalbs-Cipollata, Malbuner Bauernspeck, Malbuner Schinken, Malbuner Party-Sticks, Fine Food Culatello, Coop Salami Milano, Pro Montagna Landjäger.

#### Zweifelhaft
- 27 Zeilen stützen sich nur auf Suchauszüge von coop.ch (Negroni, Beretta, Baldo, Sapori d'Italia, Künzli, Suter u. a.), Packung nicht gesehen. Künzli Üetliberger: Tierart weiter offen.
- Naturafarm Fleischkäse und Aufschnitt enthalten je 1% Rindfleisch. Es steht nur in der Notiz, sonst würde die ganze Zeile nach dem Rind eingestuft.
- Citterio Bio Bresaola: Bio-Rind aus Uruguay, als EU-Bio geführt (Grenzfall). Coop Bratspeck: Herkunft nirgends lesbar.
- Ticinella Salsiccia steht unter `cipollata`, die Rapelli Salsiccia der Migros unter `bratwurst`.

### Aldi, Lidl, Denner

175 Zeilen geprüft, 69 korrigiert, 9 entfernt, 4 ergänzt, jetzt 170. `apply_check.py`: 0 BAD, 5 CHECK (drei Namen wie alte Einträge, die ersetzt werden, ein EAN ausserhalb des OFF-Auszugs, eine Zeile ohne Sorte).

#### Geprüft
- Alle 171 Zutaten mit Standard an Packungsfotos, Lidl-, Denner- und Herstellerseiten; alle 44 Zeilen mit nur «unbekannt» (5 falsch).
- aldi-suisse.ch und blick.ch verweigern den Abruf. Angaben zur Aldi-Seite stammen aus `research/store-aldi.json` (29.11.2026) und sind nicht nachgeprüft.

#### Falsch oder zu hoch
- Cura Porc: fünf Zeilen auf «Lidl Cura Porc»; Zeichen auf den Packungen und Cura Porc auf jeder Lidl-Seite. Rollschinkli und Streichleberwurst/Mettwurst ergänzt (nur Lidl-Seite, kein Packungsbild).
- Herkunft übersehen: Minipic, Chickpic (minipic.ch: 100 % Suisse Garantie), Rapelli Salame und Bresaola (rapelli.ch: nur Schweizer Fleisch). Bresaola della Valtellina nennt auch Südamerika, jetzt Import.
- Suisse Garantie zu Unrecht: Dulano Krustenschinken (falsche Packung), Qualité Suisse Rindssalami und Chorizo (nur alte Packung).
- Dulano Trutenbrust: Polen/Ungarn steht nur auf einer Packung von 2019, jetzt unbekannt.
- Namen: Frauentaler statt Loidl Salanettis, Freiburger Möckli, Südtiroler Speck (Senfter).
- Entfernt: Aldi Prosciutto Crudo Dolce und Südtiroler Coppa (Packungen für andere Länder), Rauchmöckli (nur Presseartikel), Poulet-Cotto (2021, abgelöst); fünf Doppel zusammengelegt.
- Aldi-Packungen von 2019 bis 2021: sechs Zeilen auf «low».

#### Alte Einträge
- Ersetzt: li3807de73, li62f5c044, li33ed434f, li21066c00, li119dd30d, liaa8874b9, lif0777616, lic02529a8, de69568118, de27989eee, deb587d519, de1b68fd8b, de16f97514, al64aacead, al4996ce39.
- Bleiben: alb42f19db (Alpina ohne Suisse Garantie, z. B. Country Beef, Lyoner), al55e1605b (Il Tagliere del Re, Arlberger nicht gedeckt).

#### Zweifelhaft
- Qualité Suisse ohne gesehene Rückseite: Lidl verspricht nur «mind. 80 % der Rohstoffe» aus der Schweiz, darum «medium». Bündnerfleisch bleibt unbekannt.
- de16f97514 nannte auch Rippli und Brustspitz: keine Wurstwaren, Denner-Seiten weg (404), keine neue Zeile. Tierart bei der Knoblauchwurst und beim Angus-Salami ohne Zutatenliste.

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### Migros

#### Citterio bei der Migros
- Herkunft Italien belegt: Salami Milano, Citterino, Irresistibili, Mortadella, Bresaola, Rohschinken geräuchert, Guanciale.
- Herkunft offen: Salame Riserva 1878, Salame Gentile, Bresaola di Fassona.
- Feld `seal` (Citterio Animal Welfare) nur bei Salami Milano (Foto Dezember 2026) und Mortadella (Foto 2022). Beim Rohschinken geräuchert zeigt nur eine ältere Packung mit anderer EAN (2021) das Siegel, darum ohne Feld.
- Nicht im Online-Sortiment gefunden: Coppa, Pancetta, Prosciutto cotto, Ventricina. Die Salami Bindone (Artikel 232300183600) erscheint nur im Suchindex.

#### So wurde entschieden
- **Schweizer Kreuz** auf der Migros-Etikette oder «Swissness» auf der Produktseite zählt als Schweizer Fleisch. Ist das der einzige Beleg, steht die Sicherheit auf mittel und die Notiz sagt es.
- **Mehrere mögliche Länder** auf der Seite: bewertet nach der tiefsten Vorgabe (M-Budget Rohschinken, Mostmöckli, Beef Jerky, Geflügelbratwurst, Don Pollo Pouletbrust mit Bratrand).
- **M-Budget Trockenfleisch und Bresaola**: elf mögliche Länder in und ausserhalb der EU, darum unbekannt. `producedIn` ist leer, damit die App nicht das Schweizer Gesetz schätzt. Gleich bei Poulet Hot Dog und beim Bündnerfleisch ohne Schweizer Kreuz.
- **M-Budget Cervelas, Wienerli, Bratwurst**: Herkunft steht nur auf der Packung, die Seite nennt Schweiz als Produktionsland. Hier würde die App das Schweizer Gesetz schätzen.
- **Migros Bio**: Knospe nur bei Landjäger, Bratwurst, Schinken und Bratspeck belegt. Salami, Bündnerfleisch, Kräuterspeck, Coppa, Rohschinken und Cervelas ohne Knospe.

#### Nicht geprüft oder unsicher
- Malbuner Landrauchschinken, Fürstenschinken, Bauernspeck, Krustenschinken: Fotos ohne Migros-Etikette, Verkauf bei der Migros nicht belegt, darum ohne Zeile.
- Le Gaulois, Justin Bridou, Alnatura, Del Maître essentiel, Rapelli Prosciutto cotto: nur die Markenseite der Migros belegt den Verkauf. Campofrio nur nach Open Food Facts.
- Open Food Facts datiert Fotos nach dem Hochladen. Mehrere Packungen waren laut Haltbarkeit von 2018 bis 2021 und wurden weggelassen. Nicht bei jeder Packung ist ein Datum zu sehen, zum Beispiel bei Weisswürsten und M-Classic Schweinscipollata.
- «Nicht gefunden» heisst: nicht unter den geprüften Namen im Online-Katalog. In einzelnen Filialen kann das Produkt noch stehen.
- Neue Sorte: `roastbeef` (Roastbeef gebraten, geschnitten).

### Coop

#### Woher die Angaben kommen

- **Coop-Seiten:** coop.ch weist automatische Abfragen ab. Die Angaben stammen aus den Zusammenfassungen der Websuche zu diesen Seiten, nicht aus den Seiten selbst. Im Feld `seen` steht das bei jedem Produkt. Zeilen, die nur darauf beruhen, haben höchstens `medium`.
- **Packungsfotos:** Das Datum in `seen` ist das neuere von Vorderseite und Zutatenfoto bei Open Food Facts. Wo auf der Packung ein klar früheres Datum stand, ist es dazu genannt. Alte Zutatenlisten (2012 bis 2019) sind in den Notizen erwähnt, wenn die Angabe davon abhängt.

#### Citterio

18 Zeilen.

- Schwein aus Italien: Salame Milano, Strafino, Rustico, Gentile, Bindone, Salami-Stäbchen, Prosciutto di Parma, crudo fumé, cotto di Vignola, Mortadella, Coppa, Guanciale.
- Rind: Bresaola Tagliofresco Italien, Bresaola Snack Frankreich, Bio Bresaola Uruguay.
- Herkunft nicht lesbar: Citterino, Prosciutto arrosto alle erbe, Bio Mortadella.
- Siegel «Citterio Animal Welfare» auf dem Foto gesehen und als `seal` eingetragen: Milano, Strafino, Rustico, Parma, crudo fumé, cotto di Vignola. Bei der Mortadella Bologna IGP war nur das SGS-Zeichen zu sehen, darum kein `seal`.

#### Nicht aufgenommen

- **Rapelli:** keine Seite bei Coop gefunden. Die Marke Ticinella aus demselben Haus ist drin.
- **Negroni:** Salame Cacciatore (160 g) steht auf der Markenseite von Coop, Zutaten nicht gelesen. Mortadella Stella, Parma und Pancetta ohne Beleg für Coop. Die Markenseite nennt 6 Artikel, 4 Namen sind bekannt.
- **Citterio ohne Beleg für Coop:** Ventricina, Citterino 60 g, Campagnolo.
- **Nur der Name gelesen:** Prix Garantie Chorizo, Fine Food Culatello di Zibello, Ticinella Rindssalami, Prosciutto cotto und Piora, Bell Naturafarm Kalbs-Lyoner, Salumi von Slow Food (Mora Romagnola, Mariola, Mortadella), Wildschwein-Salsiz, Emmentaler Wurst.
- **Bell ohne Beleg für Coop:** Olma Bratwurst, Speckstäbli, Serrano Gran Reserva, Parma, Weisswurst, Frankfurterli.
- **Nur alte Packungen:** Prix Garantie Rauchbröckli (2019), Alpstein Salami (2021).

#### Nicht geprüft

- Ob jedes Produkt heute im Regal liegt. Belegt ist die Coop-Seite in der Websuche oder die Packung am Datum des Fotos.
- Ob bei Produkten mit «Herkunft: siehe Datierungsfeld» (Truten, Poulet) das Land wechselt.

### Aldi, Lidl, Denner

#### Lücken, nicht geprüft
- Aldi: Fleischkäse (nur die Dose bekannt, liegt bei den Fertiggerichten), Mortadella, Lyoner und Cipollata ohne neue Zeile; Saveurs Suisses kaum mit Fotos.
- Weggelassen, weil alt und nicht mehr online: Nature Suisse Bio, Nature Suisse Cervelas/Vorderschinken/Rohessspeck, Retour aux Sources Geflügelbratwurst (Bruderhahn), New Lifestyle Trutenbrust.
- Weggelassen, weil das Lidl-Bild nur ein Platzhalter oder ohne Beschriftung ist: Truten Cotto, Deluxe Chorizo extra sarta, Prosciutto Crudo light, Salami Gran Fetta, Maestade High Protein Sticks, Salami Perlen; Quick Schüfeli, Quick Nuss-Schinkli und Rollschinkli.
- Keine neuen Sorten verwendet. Vorschlag: `schueblig` (2 Zeilen, jetzt bei Cervelas).
