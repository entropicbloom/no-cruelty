# Sandwiches und Wraps nach Shop (abgerufen 2026-11-30)

Daten: `store-sandwich.json`, 44 Einträge (Migros 14, Coop 13, Aldi 3, Lidl 7, Denner 7), Stand nach der zweiten Prüfung. In der App 44 Linien, davon 23 bewertet.

## Methode

- Drei Hilfsagenten (Migros, Coop, Aldi/Lidl/Denner) mit demselben Auftrag: Linien mit gleichem Label und gleicher Herkunft der tierischen Zutaten zusammenfassen, für jede Zutat Tierart, Standard und Herkunft so, wie die Quelle sie für diese Packung nennt.
- Quellen: Open Food Facts (search.openfoodfacts.org und API v2), sortiment.lidl.ch, aldi-suisse.ch, denner.ch, Packungsfotos der Händler. coop.ch und migros.ch antworteten mit 403; deren Angaben stammen aus Suchergebnissen mit Domain-Filter (Zusammenfassungen der Suchmaschine, keine wörtlichen Seitentexte).
- Regeln: «CH:» als Sprachmarke ist keine Schweizer Herkunft; Betriebsnummer oder Herstellungsort allein ergibt keine Herkunft; Belege und Notizen nur zu den eigenen Packungen des Eintrags.
- LIV (SR 817.022.16) Art. 16, Fassung vom 1.7.2025: Die Herkunft einer Zutat ist anzugeben, wenn sie 50 Massenprozent oder mehr ausmacht und die Aufmachung eine falsche Herkunft nahelegen könnte (Abs. 1). Für Zutaten tierischer Herkunft nach Art. 1 VLtH gilt die Schwelle schon ab 20 Massenprozent (Abs. 3); die Bedingung zur Aufmachung bleibt. Fleisch, Käse und Eier mit kleinerem Anteil tragen deshalb oft kein Land. Quelle: https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2017/158/20250701/de/html/fedlex-data-admin-ch-eli-cc-2017-158-20250701-de-html-2.html
- Bewertung in der App (`_mix_entry` in `scripts/corrections.py`): nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten, bei Eiergerichten nach dem Ei; bei mehreren Zutaten die schlechteste. Jede Hauptzutat braucht einen belegten Standard, sonst keine Bewertung. Ei und Milchprodukte neben Fleisch zählen nur, wenn ihr Standard belegt und schlechter ist; sonst sagt die Notiz, dass ihre Herkunft fehlt. «CH ohne Label» ergibt das Schweizer Gesetz, «EU ohne Label» das EU-Gesetz (STS-Label-Kompass), «Europa» ohne Land gilt als unbekannt, Import ausserhalb der EU und Tierarten ohne Bewertung (z. B. Hirsch) ergeben keine Bewertung.

## Ergebnis

- Kein Sandwich nennt ein Tierwohl-Label für das Fleisch. Bewertet ist fast überall «Schweizer Fleisch ohne Label», also das Schweizer Gesetz. Ausnahmen: Coop Naturaplan Ei und Gruyère (Schweizer Bio, Mindestwert RAUS), Poulet aus Polen bei Coop und Sodebo (EU-Gesetz), Prix Garantie Cheese Burger mit Käse aus der EU.
- Regeln der Händler: Migros schliesst Käfighaltung «für sämtliche Produkte tierischen Ursprungs» aus (Tierwohl-Policy). Coop schliesst laut Richtlinie Nachhaltige Beschaffung (2026, nur über Suchsnippet gelesen) Käfigeier im ganzen Sortiment aus; eine Regel für Fleisch in Sandwiches gibt es nicht. Aldi nennt Eier als Zutat in der Eier-Politik (nur Suchsnippet). Lidl und Denner: keine Regel gefunden.

## Zweite Prüfung (2026-11-30)

Ein zweiter Agent hat alle 81 zitierten Open-Food-Facts-Packungen über die API abgerufen, LIV/VLtH auf fedlex, die Migros-Policy und Packungsfotos geprüft. Korrigiert:

- Anna's Best Schinken-Käse: Schweizer Schinken stammte nur von der M-Classic-Packung 2018; jetzt «unbekannt».
- Coop Baguette Roastbeef: nur noch die Packung 2023 mit Schweizer Rind.
- Migros Eier-Sandwiches: Satz zum Eieranteil über 20 % gestrichen (die Quelle nennt 58 % der Füllung).
- Aldi Tramezzino: Eier-Regel entfernt (kein Ei in der Zutatenliste).
- Coop Poulet aus Polen: Chicken Caesar Wrap 2019 (Speck, Frischkäse) entfernt, Jogurt des Prix Garantie Chicken Curry ergänzt.
- Coop Betty Bossi Burger: Raclette Burger 2021 entfernt.
- 23 Einträge entfernt, die nur auf Packungen vor 2022 beruhten oder nicht belegt waren: migros: Polar Sandwich Salami Mozzarella; migros: Migros Bio Sandwich au fromage (Packung 2016); migros: M-Classic Sandwich Poulet au Curry / Chicken Ketchup (Packungen 2017); coop: Coop Betty Bossi Sandwich Vorderschinken (Naturafarm); coop: Coop Swiss Style XXL Sandwich (Vorderschinken Naturafarm, Käse); coop: Coop Betty Bossi Sandwich XXL (Fleischkäse, Vorderschinken, Salami); coop: Coop Betty Bossi Rustico Zigeuner-Vorderschinken mit Ei; coop: Coop Betty Bossi Sandwich Schinken und Salami (Schweizer Fleisch ohne Label); coop: Coop Betty Bossi Sandwich Schinken und Käse (Käse aus Deutschland); coop: Coop Betty Bossi Sandwich und Wrap Poulet (Poulet aus Brasilien); coop: Coop Betty Bossi Sandwich Poulet paniert (Schweizer Poulet); coop: Coop Naturaplan Bio Sandwich Ei und Le Gruyère AOP (Eier Schweiz, Europa); coop: Coop Naturaplan Bio Sandwich Vorderschinken und Ei; coop: Coop Egg & Spinach Sandwich (Eier aus Belgien, Deutschland, Niederlande); coop: Coop Betty Bossi Nussbrot Le Gruyère AOP mit Ei; coop: Coop Sandwich Le Gruyère AOP; coop: Coop Betty Bossi Ciabatta Caprese; coop: Coop Betty Bossi Sandwich Lachs (Zuchtlachs Norwegen); coop: Coop Betty Bossi und Prix Garantie Sandwich Thunfisch (MSC); coop: Coop Prix Garantie Saucisse de Lyon; denner: Denner Mmmh Poulet Curry-Sandwich; denner: Denner Mmmh Sandwich Ei Emmentaler; denner: Denner Mmmh Sandwich Thon.

Nicht geprüft: Packungen im Laden, wörtliche coop.ch- und migros.ch-Seiten, das PDF der Coop-Richtlinie.
