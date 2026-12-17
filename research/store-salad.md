# Salate nach Shop (abgerufen 2026-12-16)

Daten: `store-salad.json`, 58 Einträge (Migros 23, Coop 16, Aldi 2, Lidl 10, Denner 7), Stand nach der zweiten Prüfung. In der App die Gruppe «Salate» unter «Fertigprodukte», 58 Linien, davon 17 bewertet. Feld `subcategory`: bowl (Salate und Bowls aus dem Kühlregal), deli (Feinkostsalate im Becher), canned (Salatkonserven).

## Methode

- Drei Hilfsagenten (Migros, Coop, Aldi/Lidl/Denner): gekühlte Salate und Bowls mit Fleisch, Fisch, Ei oder Käse, Feinkostsalate (Fleisch-, Wurst-, Eier-, Thon-, Poulet-Curry-, Kartoffel- und Teigwarensalat mit Mayonnaise, Joghurt oder Schinken) und Salatkonserven. Nicht erfasst: Salate ohne tierische Zutat, Dressings, Salatkäse, Sandwiches und Wraps, reiner Thunfisch (siehe `store-fish-brands.md`).
- Quellen: Migipedia (wörtliche Migros-Produktdaten, abgerufen über die Artikelnummer `migipedia.migros.ch/de/<Nummer>`), Suchsnippets von coop.ch (die Seite antwortet mit 403), aldi-suisse.ch, sortiment.lidl.ch (ohne Zutaten), denner.ch (nur Aktionen), Open Food Facts (API und Packungsfotos ab 2022).
- Das Kontingent der Websuche war nach etwa der Hälfte der Recherche aufgebraucht; danach nur direkte Seitenabrufe. Deshalb stützen sich mehrere Coop-Angaben auf Suchsnippets, die sich nicht mehr nachlesen lassen, und das Denner-Sortiment ist nur teilweise erfasst.
- Gleiche Regeln wie bei den Sandwiches (`store-sandwich.md`), dazu: Schaf-, Ziegen- und Büffelmilch (Feta, Pecorino, Büffelmozzarella) gelten als «andere Milch» und werden nicht bewertet. Schweizer AOP-Käse (Le Gruyère AOP) gilt als Schweizer Herkunft, ausländische geschützte Ursprungsbezeichnungen (Grana Padano, Parmigiano, Comté) nur, wenn ein Land genannt ist. Nichts wird aus dem Produktnamen oder dem Packungsbild abgeleitet: wer keine Zutatenliste gesehen hat, schreibt «Zutatenliste nicht gesehen» in die Notiz. Bilder, die erkennbar künstlich erzeugt oder bearbeitet sind (sortiment.lidl.ch, Dateinamen mit «_KI_»), gelten nicht als Beleg für eine Herkunft.
- Bewertung in der App (`_mix_entry` in `scripts/corrections.py`): nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten, bei Eiersalaten nach dem Ei (auch «Eiersalat» in einem Wort); bei mehreren Zutaten die schlechteste. Fisch ist in dieser Gruppe nicht bewertet, die Notiz nennt Art, Fanggebiet und Zertifikat.
- Feld `products`: je Packung Name, EAN, URL, was gesehen wurde und das Prüfdatum. Grundlage für spätere Verfügbarkeitsprüfungen.

## Ergebnis

- Kein Salat nennt ein Tierwohl-Label. Bewertet ist überall die Herkunft ohne Label: Schweizer Poulet, Schweinefleisch, Eier oder Milch (Schweizer Gesetz), Poulet aus Polen und Hartkäse aus Italien bei Coop (EU-Gesetz).
- Migros: die Migros-Daily-Salate und Anna's-Best-Salate mit Poulet nennen Schweizer Poulet; Eier in den Feinkostsalaten nur mit Haltungsform («Freilandhaltung»), nie mit Land. Coop: die frisch zubereiteten Bowls (Mischsalat & Ei, Protein Salad, Niçoise) nennen Schweizer Eier. Aldi, Lidl, Denner: Herkunft fast nie angegeben; bewertet sind nur Lidl Wurst-Käse-Salat (Schweizer Fleisch) und Denner Mmmh Poulet-Curry-Salat (Schweizer Poulet).

## Zweite Prüfung (2026-12-16)

Zwei Agenten haben alle Einträge gegen die Quellen geprüft. Ihre Berichte:

### Migros und Coop

Geprüft: alle 43 zitierten Migipedia-Seiten (Zutatenliste, Grösse, GTIN, Labels, Preisdatum), die 14 Open-Food-Facts-Produkte der Coop-Linien über die API und deren Packungsfotos ab 2022, dazu eine Suche auf Open Food Facts nach weiteren Coop-Packungen (ohne neue Funde). Eingang 37 Linien (Migros 21, Coop 16), Ausgang 39 Linien (Migros 23, Coop 16). Alle Migros-Zutatenlisten, Anteile und Grössen stimmen mit Migipedia überein; jede Linie hat jetzt das Feld `products`.

Korrigiert:

- migros: Migros Daily Salate und Bowls mit Schweizer Poulet: in drei Linien aufgeteilt. Grana Padano steht nur in den beiden Caesar-Salaten, Feta AOP (andere Milch) nur in der Spicy Chicken Bowl; in der gemeinsamen Linie hätte die App für alle sechs Packungen fehlende Milchherkunft und Schaf- oder Ziegenmilch gemeldet. Neu: «Migros Daily Salate und Bowls mit Schweizer Poulet» (Saladbowl Poulet, Tandoori, Jerusalem Chicken, nur Poulet), «Migros Daily Caesar-Salate mit Schweizer Poulet und Grana Padano», «Migros Daily Spicy Chicken Bowl (Schweizer Poulet, Feta)». Schweizer Poulet ist in allen sechs Listen bestätigt.
- coop: Betty Bossi Hörnlisalat: Tierart nicht belegt. Die Zutatenliste der Packung 2026 («Neue Rezeptur») ist nicht gesehen, «Schinken» stammt nur aus einem Suchsnippet zu Art. 6638719, dessen Rezepturstand offen ist; die Abbildung zeigt eine Schinkenscheibe, das ist kein Beleg. Jetzt Fleisch ohne Tierart (`other`) mit «CH Fleisch / Viande / Carne» vom Packungsfoto 2026, Vertrauen low. Folge: keine Bewertung mehr statt Schweizer Gesetz für Schwein. Name ergänzt um «Tierart nicht belegt».
- coop: Betty Bossi Wurst-Käsesalat: Vertrauen high auf medium. Das Foto 2022 zeigt nur das Badge «CH Fleisch · Käse»; Tierarten, Anteile und Eier stehen nur im Suchsnippet von coop.ch.
- coop: Coop Salade Niçoise: Herkunftszitate auf das Lesbare des zerknitterten Etiketts 2025 gekürzt (französisch «ŒUFS* [Suisse]», «l'océan Indien Ouest Zone FAO n°51»); «Wildfang» aus der Herkunft gestrichen, das Wort steht nicht auf dem Etikett.
- coop: Betty Bossi Kartoffelsalat: die EAN 7624841867986 ist laut Frontfoto eine 190-g-Packung, nicht 330 g. Zuordnung zu coop.ch Art. 4119474 nur über das Snippet.
- coop: Betty Bossi Poulet-Curry Salat: die coop.ch-Seite der alten 330-g-Packung (Art. 4120169, Poulet aus Brasilien) aus Evidenz und Notiz entfernt, sie belegt nichts für die 335-g-Packung. Herkunft Polen bleibt, nur Suchsnippet von coop.ch, medium, kein Foto auf Open Food Facts.
- coop: Coop Insalata Thunfischsalate: «Skipjack» galt nur für die Mexican-Sorte; Herkunft jetzt «nicht angegeben (Zutatenliste nicht gesehen)», Skipjack nur in der Notiz. Verpackungsart (Dose oder gekühlt) offen.
- coop: Betty Bossi Caesar Salad: Hartkäse «Italien» auf das Packungsfoto 2025 gestützt; Frankreich steht nur im Suchsnippet von coop.ch, jetzt nur in der Notiz. Standard bleibt EU ohne Label.
- coop: Coop Greek Salad: das Bild vom 2024-06-02 ist dieselbe Aufnahme wie 2022 in kleiner Auflösung, kein zweites Etikett; Notiz und Evidenz angepasst.
- coop: Coop Crevettencocktail: «Wildfang» aus der Herkunft gestrichen (steht nicht auf dem Etikett), Schreibweise «Panadalus» als Zitat markiert.
- coop: Betty Bossi Caprese: bleibt CH ohne Label, medium; Notiz sagt jetzt, dass das Wort vor «[Suisse]» abgeschnitten ist (lesbar ist nur die Klammer mit Kochsalz und E 330 nach «Mozzarella 23 %»).
- coop: Coop Protein Salad: der Strichcode auf dem Etikettfoto 2025 ist abgerissen, die EAN stammt nur aus Open Food Facts (Notiz).
- coop: Naturaplan Bio Betty Bossi Kartoffelsalat, Coop Insalata, Betty Bossi Poulet-Curry: Notiz sagt «nur Suchsnippet von coop.ch» und «Packungsjahr nicht belegt».

Entfernt (Packungen aus Linien, keine ganze Linie):

- coop: Coop Salade Niçoise: Betty-Bossi-Packung 240 g (EAN 7624841799324, 2024), Zutatenliste auf keinem Foto lesbar; die Herkunft der 260-g-Packung gilt nicht automatisch für sie.
- coop: Betty Bossi Kartoffelsalat: 340-g-Packung (Art. 6638720), Zutaten nicht gesehen, auf coop.ch als vegetarisch beschrieben.
- coop: Betty Bossi Hörnlisalat: Betty Bossi Classic Macaroni Salad 325 g (Art. 6638719), nur Snippet, Herkunft und Rezepturstand nicht belegt.

Bestätigt und nicht geändert: Büffelmozzarella und alle Feta-Packungen als andere Milch; Gruyère AOP als CH ohne Label; Migros Deluxe Salad (Seite aktiv und online kaufbar, Preis seit 2018); Migros Daily Saladbowl Poulet und Tandoori (Preis seit 2019, Seiten aktiv); Coop «freshly made»-Bowls (Mischsalat & Ei, Niçoise, Protein Salad, Pesto Pasta & Chicken) mit Coop-Preisetikette 2025 oder 2026 und lesbarer Zutatenliste. Gemüse-Feinkostsalate mit Joghurt oder Sauerrahm (Anna's Best Mais-, Sellerie-, Coleslaw-, Gurkensalat) bleiben im Umfang, wie die Lidl-Linie Gurkensalat mit Joghurt; die Linie ist ohne Bewertung.

Nicht geprüft: Packungen im Laden und Verfügbarkeit in den Filialen (Deluxe Salad, «freshly made»-Bowls, Coop Kartoffelsalat 190 g, Greek Salad, Chicken Taboulé); wörtliche coop.ch-Seiten (403), daher bleiben Insalata, Poulet-Curry, Naturaplan-Kartoffelsalat, die Zutaten des Wurst-Käsesalats und die Frankreich-Angabe beim Caesar Salad ungeprüft; die vollständige Zutatenliste der Caprese; die Marke auf dem Chicken-Taboulé-Foto (nur Open Food Facts nennt Coop); das Herstellungsjahr hinter den Migipedia-Daten (als aktuelle Produktdaten gewertet).

### Aldi, Lidl, Denner

Ein zweiter Agent hat alle 26 Linien gegen die Quellen geprüft: Open-Food-Facts-API und Packungsfotos (alle zitierten Fotos angesehen), aldi-suisse.ch (WebFetch), sortiment.lidl.ch (Seiten, Preise, Bilder), Weiterleitungen von denner.ch. Ergebnis: 19 Linien (Aldi 2, Lidl 10, Denner 7), davon 2 mit belegter Herkunft der Hauptzutat (vorher 3). Feld `products` für jede Linie ergänzt.

Korrigiert:

- lidl: Salad Box Gruyère, Schinken & Ei: Schinken von «CH ohne Label» auf «unbekannt», Gruyère ebenfalls «unbekannt». Das Zeichen «CH FLEISCH WANDE CARNE» und «AOP» stehen nur auf einem digital erzeugten oder bearbeiteten Bild (Kleintext «WANDE», «jambon & reuf», «mlciereclzen»); die Seite nennt nur «Gruyère-Schinken». Keine echte Packung gefunden. «AOP» aus dem Namen der Linie gestrichen.
- lidl: Wurst-Käse-Salat: Herkunft «CH ohne Label» bleibt. Das Bild ist eine Studioaufnahme ohne «_KI_» im Dateinamen, der Kleintext ist sauber, das Zeichen «CH FLEISCH VIANDE CARNE» ist lesbar. Konfidenz auf «low», weil keine Zutatenliste gesehen wurde (Käse nur aus dem Namen).
- lidl: Salad Bowl Poulet, Niçoise, Greek und Hörnli Salat mit Trute: Bilder sind KI-bearbeitet (Dateiname «_KI_», verstümmelter Kleintext wie «Pertion», «consommet»); Zutaten nur aus der Sachbezeichnung, Notiz mit «Zutatenliste nicht gesehen». Bei Poulet den Artikel richtiggestellt (5114153 «Oriental / Poulet Salad Bowl», Bild nur bei 5109620) und Open Food Facts 4335619256422 (ohne Foto, ohne Laden) aus den Belegen genommen.
- lidl: Penne-Poulet: Zutatenliste bleibt, aber die Notiz sagt jetzt ausdrücklich, dass sie von der deutschen Etikette 2023 derselben EAN stammt und die Schweizer Liste nicht gesehen wurde.
- lidl: Gurkensalat mit Joghurt: Das Foto von 2025 zeigt eine deutsche Etikette («Sahnejoghurt», Heinrich Kühlmann); verwendet ist nur die dreisprachige Etikette vom 10.5.2026.
- lidl: Poulet Curry Salat, Zucchini-Pesto-Käse: Notizen um Seite, Preis und Fotodaten ergänzt, Inhalt bestätigt.
- aldi: Wurst-Käse-Salat: Die Seite beschränkt das Produkt nicht auf «vereinzelte Filialen»; der Satz «Bitte beachte, dass vereinzelte Filialen ein abweichendes Sortimentsangebot führen.» ist ein allgemeiner Hinweis. Wurst und Käse nur aus dem Namen, Notiz mit «Zutatenliste nicht gesehen».
- aldi: Urban Bites: OFF-Feld Labels heisst «Made in Swiss», nicht «Fabriqué en Suisse»; korrigiert.
- denner: Crevettensalat: Eigelbpulver entfernt, es steht nur in der Zutatenliste von 2020 (vor 2022); bleibt nur Crevetten mit MSC-Logo der Vorderseite 2023.
- denner: Mischsalat mit Poulet und Ei: Packung 270 g (7610029223446, OFF ohne Foto) aus den Beispielen genommen, nur noch in der Notiz.
- denner: Kartoffelsalat und Wurst-Käse-Salat: denner.ch-Seiten leiten auf die Aktionsübersicht um (nicht im regulären Sortiment); aus den Belegen genommen, in Notiz und `products` vermerkt. Beim Kartoffelsalat steht in der Notiz, dass die Marke Mmmh nur aus einem nicht nachlesbaren Suchsnippet stammt.
- denner: Poulet-Curry-Salat: «Pouletfleisch 85% [CH]» und «mit Schweizer Fleisch» bestätigt; in der Notiz das Zeichen «IMPACT» mit drei von fünf Sternen erwähnt (kein Label der Bewertungsliste).

Entfernt:

- aldi: Good Choice Hörnli-Salat: Fleisch nur als Würfel auf dem Packungsbild, Name nennt keine tierische Zutat, keine Zutatenliste (Regel 4).
- aldi: Good Choice Kartoffelsalat französische Mayonnaise: Eigelb nur aus dem Wort «Mayonnaise» geschlossen, keine Zutatenliste; das Packungsbild sagt nur «Kartoffelsalat» (Regel 4).
- aldi: Almare Seafood MSC Thunfischsalate (Dose): steht schon in `store-fish-brands.json` unter «Almare Seafood MSC Thunfisch und Heringsfilets» (Beispiel «Thunfischsalate Linse, Pasta, Mexikanisch, Couscous 160 g») (Regel 7).
- lidl: Chef Select Kartoffelsalat mit Mayonnaise: Eigelb nur aus «Mayo» geschlossen; die Seite sagt «Essig & Öl / Mayo», OFF hat nur Vorderseite und Nährwerte der 1-kg-Packung 2022 (Regel 4).
- denner: Mmmh Hörnlisalat mit Trute: nur Suchsnippets von denner.ch, nicht nachlesbar; die Seite leitet auf die Aktionsübersicht um; kein Foto, keine Zutatenliste.
- denner: Lachs Bowl: nur ein OFF-Eintrag mit Name und Nährwerten, ohne Foto und ohne Laden; kein Beleg, dass Denner sie verkauft (Regel 3).
- denner: Fusilli-Poulet-Curry-Salat: ebenso nur ein OFF-Eintrag ohne Foto und ohne Laden (Regel 3).

Nicht geprüft: Packungen im Laden; Zutatenlisten aller Lidl-Salate ausser Poulet Curry, Zucchini-Pesto-Käse und Gurkensalat (sortiment.lidl.ch zeigt keine Zutaten); die Schweizer Zutatenliste des Penne-Poulet; ob die Denner-Linien und Aldi Urban Bites noch verkauft werden (denner.ch zeigt nur Aktionen, Suchsnippets wegen aufgebrauchter Websuche nicht nachlesbar); Lidl «Caesar Salatbox» (Artikel 7716232, 280 g, «mit Dressing», ohne Bild) und Aldi Wonnemeyer «Orientalischer Salat» sind in der Recherche nicht erfasst und hier nicht geprüft.

Nachtrag 2026-12-17: Geschützte EU-Käse (Grana Padano, Parmigiano Reggiano, Comté) gelten jetzt als «EU ohne Label», auch wenn die Packung kein Land nennt. Das Pflichtenheft verlangt Milch aus dem Ursprungsgebiet. Vorher galten sie als unbekannt; betroffen sind Linien, deren Käse nur aus solchen Sorten besteht.
