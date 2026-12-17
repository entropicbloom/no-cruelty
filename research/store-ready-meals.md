# Fertiggerichte nach Shop (abgerufen 2026-11-30)

Daten: `store-ready-meals.json`, 145 Einträge (Migros 54, Coop 41, Aldi 16, Lidl 18, Denner 16), Stand nach der zweiten Prüfung. In der App 145 Linien, davon 48 bewertet. Feld `subcategory`: ready_meal, filled_pasta, pizza, canned.

## Methode

- Drei Hilfsagenten (Migros, Coop, Aldi/Lidl/Denner): Mikrowellen- und Ofengerichte, gefüllte Teigwaren, Pizza und Fleischkonserven, Eigenmarken und Markenartikel (Hero, Findus, Buitoni, Dr. Oetker, Bell, Malbuner, Bik u. a.). Fischgerichte und rein vegane Linien sind nicht erfasst.
- Quellen: Migipedia-Produktseiten (wörtliche Migros-Produktdaten), Suchsnippets von coop.ch (403), aldi-suisse.ch (Zutatenlisten in den Produktseiten), sortiment.lidl.ch (ohne Zutaten), denner.ch, hero.ch, findus.ch, Open Food Facts.
- Gleiche Regeln wie bei den Sandwiches (`store-sandwich.md`). Angaben wie «Schweizer Fleisch» in der Migipedia-Beschreibung oder im Feld «Produktionsverfahren» gelten als Herkunft, wenn sie für die Packung stehen; «Swissness», «Aus der Region» und «Pro Montagna» sind keine Tierwohl-Standards.
- LIV (SR 817.022.16) Art. 16, Fassung vom 1.7.2025: Die Herkunft einer Zutat ist anzugeben, wenn sie 50 Massenprozent oder mehr ausmacht und die Aufmachung eine falsche Herkunft nahelegen könnte (Abs. 1). Für Zutaten tierischer Herkunft nach Art. 1 VLtH gilt die Schwelle schon ab 20 Massenprozent (Abs. 3); die Bedingung zur Aufmachung bleibt. Fleisch, Käse und Eier mit kleinerem Anteil tragen deshalb oft kein Land. Quelle: https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2017/158/20250701/de/html/fedlex-data-admin-ch-eli-cc-2017-158-20250701-de-html-2.html
- Bewertung in der App (`_mix_entry` in `scripts/corrections.py`): nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten, bei Eiergerichten nach dem Ei; bei mehreren Zutaten die schlechteste. Jede Hauptzutat braucht einen belegten Standard, sonst keine Bewertung. Ei und Milchprodukte neben Fleisch zählen nur, wenn ihr Standard belegt und schlechter ist; sonst sagt die Notiz, dass ihre Herkunft fehlt. «CH ohne Label» ergibt das Schweizer Gesetz, «EU ohne Label» das EU-Gesetz (STS-Label-Kompass), «Europa» ohne Land gilt als unbekannt, Import ausserhalb der EU und Tierarten ohne Bewertung (z. B. Hirsch) ergeben keine Bewertung.

## Ergebnis

- Bei Migros und Coop deklarieren viele Eigenmarken Schweizer Fleisch (Schweizer Gesetz). Import: Betty Bossi Asia-Gerichte mit Poulet aus der EU, Bik Rindsgulasch, Cow Brand Corned Beef. Bio: Migros Bio Lasagne mit Knospe; weitere Bio-Linien als Schweizer Bio ohne Knospe (Mindestwert RAUS).
- Bei Aldi, Lidl und Denner fehlt die Fleischherkunft meistens. Bewertet sind dort nur Hero- und Findus-Produkte mit Schweizer Fleisch.
- Hero Eier-Ravioli (Denner) stand vorher unter Teigwaren (nur Eier); jetzt hier, bewertet nach dem Fleisch.

## Zweite Prüfung (2026-11-30)

Zwei Agenten haben die Einträge gegen die Quellen geprüft. Korrigiert:

- Migros: Anna's Best Köttbullar und Hörnli Gratin mit «Schweizer Fleisch» (Migipedia) abgetrennt, Piccata bleibt ohne Herkunft; Malbuner Fleischkäse mit «aus Schweizer Fleisch» abgetrennt von Pikant (ohne Angabe).
- Coop: «Europa» ohne Land gilt nicht als EU (Lasagne Coop, Prix Garantie Schwein, Betty Bossi Prosciutto Pizza); Käse der Betty Bossi Lasagne unbekannt; Penne pollo, Mah Mee, Zürcher Geschnetzeltes 2017, Bell Ragoût, Prix Garantie Sweet and Sour aus gemischten Einträgen entfernt; Pro Montagna und Hero Ravioli aufgeteilt; Coop Ravioli alla Bolognese: Rind aus der Packung 2017, für die aktuelle Packung nicht belegt, daher unbekannt; Betty Bossi Tortellini Prosciutto ohne Schinkenherkunft.
- Aldi/Lidl/Denner: Käse der Findus Cannelloni und Plätzli Käse ohne belegte Herkunft; Findus 600 g bei Lidl: Sorte nicht belegt; Lidl Flammkuchen nur Packung 2016, jetzt unbekannt.
- Entfernt (alte oder nicht belegte Packungen, falscher Laden): Roberto Ravioli, Naturaplan Bio Tortelloni di carne, Naturaplan Bio Ravioli alla Napoletana (Dose), Coop Pizza Prosciutto Naturafarm, Qualité & Prix Pizza Prosciutto; aldi: Good Choice Fertiggerichte gekühlt (Rind, Wildschwein, Poulet); aldi: Cucina Nobile Spaghetti Carbonara; lidl: Chef Select Ravioli ricotta & spinaci (La pasta del castello, Ticino); lidl: Combino Ravioli Napoli (Dose); lidl: Chef Select Bio Tortelloni; denner: Forster Rindsgulasch mit Teigwaren.

Nicht geprüft: Packungen im Laden, wörtliche coop.ch-Seiten, Packungsfotos bei Lidl, Verfügbarkeit in den Filialen.

Nachtrag 2026-12-17: Geschützte EU-Käse (Grana Padano, Parmigiano Reggiano, Comté) gelten jetzt als «EU ohne Label», auch wenn die Packung kein Land nennt. Das Pflichtenheft verlangt Milch aus dem Ursprungsgebiet. Vorher galten sie als unbekannt; betroffen sind Linien, deren Käse nur aus solchen Sorten besteht.
