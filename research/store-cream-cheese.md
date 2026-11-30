# Frischkäse: Milch nach Shop (abgerufen 2026-11-29)

Daten: `store-cream-cheese.json`, 65 Einträge (Migros 23, Coop 23, Aldi 5, Lidl 7, Denner 7). Nach der zweiten Prüfung am 2026-11-30 wurden fünf Linien aufgeteilt, weil ihre Packungen unterschiedliche Labels tragen (siehe unten).

Erfasst sind Doppelrahm-Frischkäse, Frischkäse nature und mit Kräutern, Cottage Cheese/Hüttenkäse, Mascarpone und Ricotta. Quark und Mozzarella sind nicht erfasst. Kiri ist dabei, weil Migros und Coop es in der Frischkäse-Kategorie führen, obwohl es eher eine Schmelzkäse-Zubereitung ist. Drei Einträge mit Ziegen- oder Schafmilch stehen auf «andere Milch». Vegane Frischkäse-Alternativen sind nicht erfasst.

Verteilung `milkStandard`: EU ohne Label 28, CH ohne Label 13, Suisse Garantie 8, unbekannt 8, andere Milch 3, Knospe 2, CH-Bio ohne Knospe 1, IP-Suisse 1, EU-Bio 1. «CH-Bio ohne Knospe» wird wie die anderen Schweizer Bio-Milchprodukte ohne Knospe als Mindestwert RAUS bewertet (`_cc_entry` in `scripts/corrections.py`). KAGfreiland, Demeter und swissmilk green kommen in keinem Eintrag als belegtes Label vor.

## Methode

- Open Food Facts: Suche über search.openfoodfacts.org nach den Kategorien cream-cheeses, cottage-cheeses, mascarpone, ricotta und fresh-cheeses mit Land Schweiz (377 Produkte), danach Einzelabfrage per Barcode über die API v2 für rund 110 Produkte (Zutaten, Herkunft, Labels, Betriebscode). Open Food Facts ist von Nutzern erfasst und hat weniger Gewicht als Händler- und Herstellerangaben.
- coop.ch und migros.ch antworteten mit 403, produkte.migros.ch war nicht erreichbar. Für diese Shops stammen Angaben aus Suchergebnissen mit Domain-Filter (Snippets der Produktseiten) und aus Migipedia (M-Infoline-Antworten direkt gelesen).
- sortiment.lidl.ch: Markenlisten und Produktseiten direkt gelesen. Die Seiten zeigen keine Herkunft und keine Zutaten. Zwei Packungsfotos selbst angesehen (Qualité Suisse Cottage Cheese, Milbona Frischkäse Balance).
- aldi-suisse.ch: Kategorie Käse (2 Seiten) und Produktseiten über WebFetch gelesen, zwei Packungsfotos angesehen. Die Seiten zeigen Label-Embleme, aber keine Zutaten.
- denner.ch: nur Suchsnippets und Aktionsseiten, keine Herkunftsangaben.
- Hersteller: Emmi (Gala, Toni's), Mondelez (Produktdatenblatt Philadelphia Natur Balance über den österreichischen Grossisten Wedl, PDF ausgewertet), Bel (Kiri), Savencia (St Môret), Züger/Filona (Fachartikel organisator.ch).
- Ein Milchstandard ist nur gesetzt, wenn eine Quelle Land oder Label nennt. «CH ohne Label» nur bei genannter Schweizer Milch ohne Label, «EU ohne Label» bei genanntem EU-Milchland; wo nur der Herstellungsort bekannt ist, steht das im Feld `note` und die Konfidenz ist low.
- Wichtig für alle Mondelez- und Lidl-Packungen: «Frischkäse (CH: Vollmilch, Rahm)» ist keine Herkunftsangabe. «CH:» leitet die Schweizer Deklarationsvariante ein. Dieselbe Schreibweise steht auf Philadelphia-Packungen für Österreich (Open Food Facts 7622300318109, Läden Billa, Hofer, Spar) und bei Lidl-Crefée als «Paprika (CH: Peperoni)». Ein Such-Assistent hatte das als Schweizer Milch gelesen.

## Ergebnisse pro Shop

### Migros
- **Migros Bio** (Frischkäse nature, Streichfrischkäse, Cottage, Mascarpone): Schweizer Bio-Milch, Knospe auf Open Food Facts für Cottage, Streichfrischkäse und Mascarpone. Beim Frischkäse nature 120 g ist nur CH-BIO-006 erfasst. `Knospe`, medium.
- **M-Classic** (Cottage in mehreren Sorten, Mascarpone, Ricotta): Cottage mit «Magermilch (CH)», Mascarpone nur «Elaboré en Suisse», Ricotta ohne Angabe. `CH ohne Label`.
- **M-Budget Frischkäse Nature**: dänischer Doppelrahmfrischkäse. M-Infoline vor 7 Monaten: keine Umstellung auf Schweizer Milch geplant. `EU ohne Label`.
- **M-Budget Frischkäse Kräuter & Knoblauch**: M-Infoline vor 12 Monaten: neuer Lieferant, «Neu beziehen wir den Frischkäse aus der Schweiz», wegen der «Rohstoffkosten in der Schweiz» Milch statt Rahm. Schweizer Milch ist daraus geschlossen, nicht wörtlich gesagt. `CH ohne Label`, low.
- **M-Budget Cottage und Mascarpone**: «Lait écrémé (CH)», «Rahm (CH)». `CH ohne Label`.
- **Aus der Region**: Bergkräuter-Frischkäse aus Schweizer Bergmilch und Bergrahm. `CH ohne Label`. Regionalprogramm, kein Tierwohl-Label.
- **aha!** (laktosefrei): nur Herstellung Schweiz belegt. `unbekannt`.
- **Oh!/YOU Cottage**: Oh! mit Schweizer Magermilch. `CH ohne Label`.
- **Alfredo Mascarpone**: «Double-crème (CH)». `CH ohne Label`.
- **Alnatura**: österreichische EU-Bio-Milch. `EU-Bio`.
- **Philadelphia, Cantadou, Tartare, St Môret, Boursin, Kiri, Galbani**: alle `EU ohne Label` (Deutschland, Frankreich, EU/Italien). Tartare hat die stärkste Quelle: migros.ch nennt «MILCH und RAHM, pasteurisiert (Herkunft: Frankreich)».
- **Emmi Gala**: «der Schweizer Frischkäse», hergestellt in Langnau. `CH ohne Label`.
- **Hirz Cottage**: hergestellt in der Schweiz, Milchland nicht genannt. `unbekannt`.

### Coop
- **Naturaplan** (Frischkäse Nature/Kräuter/Meerrettich, Hüttenkäse, Mascarpone): Schweizer Milch und Rahm, Knospe. `Knospe`, high.
- **Qualité & Prix Cottage Cheese** (nature, High Protein): Schweizer Milch, Suisse Garantie für High Protein belegt. `Suisse Garantie`.
- **Qualité & Prix Mascarpone 500 g**: Rahm aus Italien, Deutschland, Belgien. `EU ohne Label`.
- **Coop Mascarpone 200 g und Free From Mascarpone**: Schweizer Vollrahm, Suisse Garantie. `Suisse Garantie`.
- **Prix Garantie Frischkäse Nature 300 g**: coop.ch nennt Milch aus Deutschland (DE BY 30006 EU). Ein Open-Food-Facts-Eintrag mit anderem Barcode nennt Schweizer Milch und Suisse Garantie. `EU ohne Label`, medium, Widerspruch im Feld `note`.
- **Prix Garantie Frischkäse Kräuter & Knoblauch**: Frankreich, Rahm teils aus Grossbritannien. `EU ohne Label`.
- **Prix Garantie Hüttenkäse und Ricotta**: Schweizer Milch und Molke. `Suisse Garantie` (Logo nur für Hüttenkäse belegt).
- **Prix Garantie Mascarpone**: Rahm aus Italien. `EU ohne Label`.
- **Free From** (Doppelrahm-Frischkäse, Bio-Frischkäse, Hüttenkäse, laktosefrei): Schweizer Milch und Rahm. `CH ohne Label`.
- **Filona** (Züger): siehe unten. `Suisse Garantie`, medium.
- **Toni's** (Emmi): 100 % Schweizer Milch. **Emmi Gala**: Schweizer Frischkäse. Beide `CH ohne Label`.
- **Philadelphia, Cantadou, Tartare, St Môret, Boursin, Kiri, Galbani**: `EU ohne Label`. Philadelphia Trüffel hat bei Coop Spanien als Produktionsland.
- **Hirz**: Produktionsland Schweiz, Milchland nicht genannt. `unbekannt`.

### Aldi Suisse
- **Milsani Hüttenkäse**: Suisse-Garantie-Emblem auf aldi-suisse.ch. `Suisse Garantie`, high.
- **BIO / Nature Suisse Bio** (Cottage laktosefrei, Frischkäse Kräuter, Mascarpone): Schweizer Bio mit Suisse Garantie laut Open Food Facts, keine Knospe. `Suisse Garantie`, low (Verfügbarkeit von Frischkäse und Mascarpone nicht bestätigt).
- **Milsani Frischkäsering** (Schnittlauch, Ananas, Paprika): keine Angaben. `unbekannt`.
- **Milfina/Milsani Doppelrahm-Frischkäse**: Open Food Facts nennt Dänemark. Im aktuellen Onlinesortiment nicht gefunden. `EU ohne Label`, low.
- **Emmi Gala**: nur eine ältere Aldi-Seite. `CH ohne Label`, low.
- Philadelphia ist bei Aldi Suisse nicht belegt (nur «Philadelphia Pflanzlich», nicht mehr erhältlich). Cucina Nobile Mascarpone (Italien) ist laut Aldi nicht mehr erhältlich und nicht erfasst. Der «Bio-Rahmkäse» in der Käse-Kategorie ist laut Packungsfoto ein Schnittkäse und nicht erfasst.

### Lidl Schweiz
- **Milbona Frischkäse / Goldessa / Frischkäse Spezialitäten**: keine Herkunft, kein Label. `unbekannt`.
- **Milbona Crefée**: hergestellt in Deutschland, Milchland nicht genannt. `EU ohne Label`, low.
- **Qualité Suisse Cottage Cheese** (Nature, High Protein, XXL): Suisse-Garantie-Logo auf der Packung, Betrieb CH 5767 (Oberbüren). `Suisse Garantie`, high.
- **Milbona Mascarpone, Italiamo Ricotta**: keine Angaben. `unbekannt`.
- **Milbona Ziegenfrischkäse**: `andere Milch`.
- **Philadelphia** (Original, Kräuter, Balance) und **Tartare**: `EU ohne Label`.

### Denner
- **Denner Cottage Cheese**: Schweiz, Suisse Garantie (Open Food Facts). `Suisse Garantie`.
- **Philadelphia** (Original, Kräuter, Balance), **Galbani Mascarpone**, **Cantadou**, **Tartare**: `EU ohne Label`. Cantadou und Tartare nur über Aktionen 2025 belegt.
- **Hirz Hüttenkäse**: `unbekannt`.
- **Naturella Frischkäse Kräuter**: nur ein Open-Food-Facts-Eintrag, hergestellt in Deutschland. `EU ohne Label`, low.
- Eine Denner-Eigenmarke für Doppelrahm-Frischkäse wurde nicht gefunden.

## Philadelphia

Philadelphia steht in vier Shops (Migros, Coop, Lidl, Denner). coop.ch nennt für Nature, Kräuter, XL und Balance Produktionsland Deutschland, Open Food Facts für eine Migros-Packung das Werk Bad Fallingbostel (DE NI-12060 EG). Keine Schweizer Quelle nennt das Milchland. Ein Produktdatenblatt von Mondelez Austria für Philadelphia Natur Balance 175 g (Stand September 2026) nennt «Ursprung: DEUTSCHLAND» und «Herkunft Primärzutat: Milch aus Deutschland». Das gilt für die österreichische Packung; da die Schweizer Ware aus demselben Werk kommt, ist «EU ohne Label» mit Konfidenz medium gesetzt. «(CH: Vollmilch, Rahm)» auf der Packung ist keine Herkunftsangabe (siehe Methode).

## Filona

Filona gibt es. Züger Frischkäse AG (Oberbüren SG) hat die Marke im Herbst 2020 mit Coop unter Qualité & Prix lanciert und führt sie seit April 2023 als eigene Marke mit unveränderter Rezeptur weiter, erhältlich bei Coop, Spar und Volg (organisator.ch, 20.03.2023). coop.ch listet Filona Frischkäse Nature 330 g (Milch, Rahm, Milchprotein, Salz, Johannisbrotkernmehl; hergestellt in der Schweiz). Open Food Facts zeigt für die Qualité-&-Prix-Filona Kräuter 200 g das Suisse-Garantie-Label und den Züger-Betriebscode CH-5767. Das Milchland steht nirgends wörtlich, Suisse Garantie setzt aber Schweizer Milch voraus. Ob die heutige Züger-Packung das Logo noch trägt, ist nicht geprüft. In Deutschland verkauft Züger unter «Filona» vegane Frischecreme auf Mandel- und Sojabasis; das ist ein anderes Produkt.

## Nicht bestätigt

1. **Milchherkunft der Markenartikel für die Schweiz.** Philadelphia, Cantadou, Boursin, St Môret und Kiri stützen sich auf Herstellerangaben für andere Länder oder auf alte M-Infoline-Antworten (Cantadou: etwa 7 Jahre alt). Die Schweizer Packungen wurden nicht selbst gesehen.
2. **Prix Garantie Frischkäse Nature:** Open Food Facts (Schweiz, Suisse Garantie) zeigt die ältere Packung bis 2025, coop.ch die aktuelle mit Milch aus Deutschland.
3. **M-Budget Frischkäse Kräuter & Knoblauch:** Schweizer Milch ist aus «Rohstoffkosten in der Schweiz» geschlossen.
4. **Hirz, aha!:** nur Herstellung in der Schweiz belegt. Mit Schweizer Milch wäre es «CH ohne Label».
5. **Eigenmarken von Lidl und Aldi:** Milbona Frischkäse, Goldessa, Frischkäse Spezialitäten, Mascarpone und Milsani Frischkäsering ohne jede Herkunftsangabe. Aldi Suisse zeigt online nur einen Teil des Sortiments; ein Doppelrahm-Frischkäse der Eigenmarke war nicht auffindbar.
6. **Labels:** IP-SUISSE ist nur für den Aus-der-Region-Mascarpone belegt (Migipedia). Kein Eintrag mit belegtem KAGfreiland-, Demeter- oder swissmilk-green-Label. Emmi nennt swissmilk green nur allgemein für den Grossteil seiner Schweizer Milch, nicht pro Produkt. Bio-Produkte von Aldi und Lidl sind Schweizer Bio ohne belegte Knospe.
7. **Aktuelle Verfügbarkeit:** Snippets und Open-Food-Facts-Einträge können alte Packungen zeigen. Unsicher sind besonders Aus der Region Bergkräuter-Frischkäse, Hirz bei Migros, Alnatura Frischkäse bei Migros, Toni's bei Coop, Cantadou und Tartare bei Denner (nur Aktionen) und die Aldi-Bio-Produkte.
8. **Nicht gefunden:** Leerdammer, Le Petit und Exquisa als Frischkäse in den fünf Shops (Exquisa bei Denner nur als Skyr erfasst). Eine Filona-Listung bei Migros, Aldi, Lidl oder Denner wurde nicht gefunden.

## Zweite Prüfung (2026-11-30)

Ein zweiter Agent hat die bewerteten Einträge gegen die Quellen geprüft. Korrigiert:

- Migros Bio: Frischkäse nature 120 g trägt keine Knospe (Open Food Facts 7613269741398), eigener Eintrag «CH-Bio ohne Knospe». Cottage, Streichfrischkäse und Mascarpone bleiben Knospe.
- Aus der Region: Mascarpone ist IP-SUISSE (Migipedia), eigener Eintrag.
- Qualité & Prix Cottage: nur High Protein mit Suisse Garantie belegt; nature ohne Logo, «CH ohne Label».
- Prix Garantie: Ricotta ohne belegtes Logo, eigener Eintrag «CH ohne Label»; Hüttenkäse bleibt Suisse Garantie.
- M-Classic: Mascarpone und Ricotta ohne Milchherkunft, eigener Eintrag «unbekannt».
- Filona: Suisse-Garantie-Logo nur auf der Packung von 2020 belegt, Konfidenz tief.
- Lidl Qualité Suisse Cottage: XXL 500 g ohne Logo, nicht mehr enthalten. Oh!/YOU auf Oh! beschränkt (YOU ohne Herkunftsangabe).
- Prix Garantie Frischkäse Nature: Open Food Facts zeigt die ältere Schweizer Version (bis 2025), coop.ch die aktuelle mit Milch aus Deutschland.
