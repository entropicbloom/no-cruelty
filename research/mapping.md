> **Hinweis (29.11.2026):** Diese Datei dokumentiert die ursprüngliche Zuordnung. Nach zwei Prüfungen (siehe `audit-2026-11-29.md`) gelten die Korrekturen in `scripts/corrections.py`. Überholt sind insbesondere die Aussagen zu Bio ohne Knospe (Mindestwert jetzt RAUS, STS 2023), EU-Bio, BTS- und Suisse-Garantie-Poulet (STS 2023), zu Bio-Fisch (Naturland ist im ALI-Benchmark bewertet), die Naturafarm-Würste (Mindestwert Schweizer Gesetz Rind, weil Naturafarm-Rind nicht belegt ist) und der Satz, Aldi und Lidl «dürften» die Knospe nicht verwenden (belegt ist nur, dass ihre Bio-Linien die Bio-Suisse-Voraussetzungen nicht erfüllen, Stand 2020).

# Mapping der Shop-Einträge auf Tierwohl-Ratings: Ermessensentscheide

Stand: 2026-11-29. Daten: `mapping.json` (389 Einträge aus 386 Shop-Einträgen; 1 Eintrag entfernt, 4 Einträge aufgeteilt). Quellen: `label-kompass-2026-11.json`, `ratings-beyond-emh.json`, die Store-Dateien und die unten verlinkten Webseiten.

Verteilung: direct 103, derived 102, floor 56, mapped 15, none 113.

## Allgemeine Regeln, die ich angewendet habe

- **Stufengrenzen:** STS veröffentlicht keine Punktgrenzen. Die Methodik-Seite beschreibt die vier Stufen nur in Worten (https://sts-label-kompass.ch/ueber-sts-label-kompass/methodik/, abgerufen 2026-11-29). Ich habe die Grenzen aus den 66 Bewertungen abgeleitet: Sehr gut 5 bis 13, Gut 16 bis 23, Ausreichend 26 bis 38, Unbefriedigend 39 bis 54. Die Bereiche überschneiden sich nicht und gelten in allen sechs Kategorien gleich. Wo genau die Grenzen bei 14/15 und 24/25 liegen, ist offen. In `mapping.json` ist das als `"source": "inferred"` vermerkt.
- **Knospe nur, wenn belegt:** Aldi und Lidl dürfen die Knospe auf Eigenmarken nicht verwenden (Blick: https://www.blick.ch/wirtschaft/discounter-machen-druck-billig-bio-bei-migros-und-coop-leidet-jetzt-die-qualitaet-id20788136.html; SonntagsZeitung 2024: https://aldi-suisse.ch/content/dam/aldi/ch/2024/sortiment/2405_sonntagszeitung/Sonntagszeitung.pdf; nau.ch: https://www.nau.ch/news/schweiz/lidl-und-aldi-weit-entfernt-von-bio-suisse-knospe-65761793). Ihr Schweizer Bio (Retour aux Sources, Bio Organic, Qualité Suisse Bio) bekommt deshalb nur einen **floor** und nicht die Knospe-Bewertung, obwohl die Händler sagen, sie hielten Bio-Suisse-Regeln ein. Das ist der wichtigste Ermessensentscheid: Er stuft diese Produkte bei Milch, Eiern und Fleisch auf «Unbefriedigend» bzw. «Ausreichend» (Gesetz) zurück.
- **Migros Bio CH = Knospe:** Migros sagt, dass in der Schweiz verarbeitete Migros-Bio-Produkte die Knospe tragen (https://corporate.migros.ch/en/news/migros-focuses-on-swiss-organic-farming, 15.08.2024). Wo Migipedia die Knospe zeigt, steht `direct`, sonst `mapped`.
- **Coop Naturaplan = Knospe:** `mapped` über das Coop-Faktenblatt (https://bioaktuell.ch/fileadmin/documents/ba/Aktuell/20230130_Faktenblatt_30_Jahre_Naturaplan_DE.pdf).
- **Preis- und Herkunftslinien** (M-Budget, Prix Garantie, Qualité & Prix, Migros/M-Classic, Qualité Suisse, Pro Montagna, Fine Food) haben keinen eigenen Tierwohlstandard. Schweizer Fleisch ohne Label steht als `direct` CH-Gesetzgebung, Import als EU Gesetzgebung oder Weltweit.
- **Suisse Garantie bei Poulet:** Der Label-Kompass bewertet Suisse Garantie für Poulet nicht. Solche Packungen stehen als `floor` CH-Gesetzgebung (Unbefriedigend, 42).
- **BTS-Poulet** (Optigal, Coop-Standardpoulet «Mit Wintergarten»): Der Kompass bewertet BTS allein nicht, nur «BTS + RAUS». Floor CH-Gesetzgebung.
- **Unbekannte Herkunft** ergibt immer `none`, auch bei «Import» ohne Land. Nur EU-Bio-zertifizierte Importe ohne Land bekamen einen floor EU Gesetzgebung, weil das EU-Bio-Logo die Einhaltung der EU-Bio-Verordnung voraussetzt.
- **KAT** ist nicht bewertet. KAT-Eier wurden wie EU-Eier ohne Label behandelt, sofern die EU-Herkunft feststand.
- **Milchprodukte:** abgeleitet aus dem Milch-Label desselben Produkts. Wenn Suisse Garantie auf dem Produkt nicht bestätigt war, habe ich CH-Gesetzgebung (Unbefriedigend, 39) statt Suisse Garantie (Ausreichend, 38) genommen. Der Unterschied ist 1 Punkt, wechselt aber die Stufe. Ableitungen für IP-Suisse, Demeter und KAG sind laut `ratings-beyond-emh.md` plausibel, aber nicht belegt. Das steht in den Notes.
- **Charcuterie:** Bei Linien mit mehreren Tierarten gilt der schlechteste Wert. Meist ist das Rind, weil Rind bei Knospe (22) und Demeter (20) schlechter abschneidet als Schwein. Wo eine Linie Geflügel und Schwein/Rind mischt, habe ich sie aufgeteilt (Aldi Saveurs Suisses, Lidl Cura Porc, Lidl Kalbswürste).
- **Truten:** STS-Punkte aus der Coop-Tierwohlmatrix 2023, `kompassLabel: null`, Matrix-Label in `derivedFrom`. Für Import-Truten gibt es keinen Matrixwert, also `none`.
- **Lamm:** Die Matrix nennt nur das Schweizer Gesetz (35). Schweizer Lamm ohne Label ist `derived`. IP-Suisse- und Knospe-Lamm sind `floor` mit 35, weil kein Label-Wert existiert.
- **Zuchtfisch:** Nur ASC (7.95) und GLOBALG.A.P./GGN (6.90) haben ALI-Werte. Bio-Fisch (EU-Bio, Naturaplan, Migros Bio) ist von keiner Quelle bewertet, also `none`.
- **Eierprodukte:** «Freilandeier» ohne Herkunft ergibt `none`. Mit Schweizer Herkunft ist es ein floor CH-Gesetzgebung, mit EU-Herkunft ein floor EU Gesetzgebung. Kein Eierprodukt nennt ein bewertetes Label.
- **Duplikate:** Innerhalb eines Shops und einer Kategorie gab es keine zwei Einträge mit gleichem `brandLabel`, gleicher Art und gleichem Label. Es wurde nichts zusammengeführt.
- **Kategorie verschoben:** Würste, die in `veal` oder `beef` standen, habe ich nach `charcuterie` verschoben (Aldi Kalbs-Cipollata, Lidl Kalbswürste, Denner Kalbscipollata, Lidl Bresaola, Coop Pro Montagna Trockenfleisch). Das Aldi-Pferde-Mostbröckli steht unter `other_meat`.

## Migros

- **Weide-Beef (ohne Bio)** ist `mapped` auf IP-Suisse Rind (Gut, 22). Grundlage: Laut Migros Luzern ist IP-SUISSE Voraussetzung für Weide-Beef-Betriebe. Die Weide-Zusatzregeln sind nicht bewertet, daher ist die Bewertung eher zu tief.
- **Bio Weide-Beef** ist `direct` Knospe Rind (Gut, 22), nicht höher.
- **Swiss Black Angus** ist `mapped` auf IP-Suisse Rind. Migros nennt die IP-Suisse- und Swiss-Black-Angus-Richtlinien als Grundlage (https://corporate.migros.ch/en/story/swiss-black-angus).
- **Optigal** ist `floor` CH-Gesetzgebung (Unbefriedigend, 42). Grund: Optigal ist BTS (Beobachter). Einzelne Packungen tragen das IP-SUISSE-Logo. Das neue Optigal-IP-Suisse-Programm verlangt aber keine Weide, und der Kompass-Eintrag «IP-Suisse Freilandpoulet» setzt Weide voraus. Bitte prüfen, ob Packungen mit IP-SUISSE-Logo das Weide-Programm sind.
- **M-Classic-Poulet aus der Schweiz** ist `direct` CH-Gesetzgebung, obwohl es wahrscheinlich BTS ist (nicht belegt).
- **IP-SUISSE Wiesenschwein** ist `mapped` auf IP-Suisse Schwein. Die Verfügbarkeit ist unklar.
- **M-Budget- und Heidi-Milch** sind `direct` IP-Suisse Wiesenmilch (Gut, 18), weil das Logo auf der Packung ist. Die alten EMH-Einstufungen («UNCOOL») sind damit überholt.
- **Migros-Freilandeier mit IP-SUISSE** sind `direct` IP-Suisse Eier (Gut, 21).
- **Demeter-Eier und Alnatura-Demeter-Eier** sind `direct` «Demeter (Hahn im Glück)». Bei Alnatura sind Herkunft und Verfügbarkeit nicht geprüft.
- **Migros Bio Import-Eier** sind `floor` EU Gesetzgebung. **M-Budget Import-Bodenhaltung** ist `direct` EU Gesetzgebung. Die Herkunft «EU» stammt aus der Store-Datei, auf der Packung steht kein Land.
- **Migros Bio Charcuterie** ist `floor` EU Gesetzgebung (Schwein, 46), weil die Linie teils importiertes EU-Bio-Fleisch enthält. Schweizer Artikel mit Knospe wären «Gut». Die Bewertung pro Artikel wäre genauer.
- **Bündnerfleisch, M-Budget-Charcuterie** sind `none`, weil die Herkunft des Fleisches unbekannt ist.
- **Heidi-Butter, Valflora Halbrahm** sind `derived` CH-Gesetzgebung. Dass IP-Suisse auch für diese Produkte gilt, ist nicht bestätigt. **M-Budget-Butter** ist `none`, weil die Quellen zur Rahmherkunft (CH oder FR) sich widersprechen.
- **MSC/ASC Mixed Seafood** ist `none` (`fishType: null`). Der Zuchtanteil hätte ASC 7.95, der Wildanteil hat keine Bewertung.
- **Negativeintrag** «Heumilch / Faireswiss / Valflora / Pro Montagna» (nicht bei Migros gefunden) ist nicht im Mapping.

## Coop

- **Naturafarm-Rind ohne Natura-Beef-Zusatz** ist `floor` CH-Gesetzgebung (Ausreichend, 36). Der Kompass bewertet Naturafarm für Rind nicht. Falls diese Packungen Natura-Beef sind, wären sie «Sehr gut» (13). Das ist ein grosser Unterschied, der sich nur auf der Packung oder bei Coop klären lässt.
- **Naturafarm-Kalb** ist `mapped` auf Natura-Veal (Sehr gut, 11), weil Natura-Veal das Naturafarm-Kalb laut Coop ersetzt hat.
- **Naturaplan Bio Kalb** ist `mapped` Knospe Kalb (Gut, 22). Die Variante Natura-Veal Bio ist im Kompass nicht bewertet.
- **Coop-Standardpoulet (Qualité & Prix, «Mit Wintergarten»)** ist `floor` CH-Gesetzgebung (BTS nicht bewertet).
- **Import-Poulet mit Coop-BTS-Vorgabe** ist `floor` EU Gesetzgebung. **Prix Garantie Import** ist `direct` EU Gesetzgebung, weil Prix Garantie von der Vorgabe ausgenommen ist.
- **Naturafarm-Charcuterie** ist `floor` CH-Gesetzgebung über Rind (36). Die Würste enthalten Rind, und für Naturafarm-Rind gibt es keinen Wert. Reine Schweinewürste wären Naturafarm Schwein (Gut, 23). Ob das ganze Fleisch in Naturafarm-Wurst vom Label stammt, ist nicht belegt.
- **Naturaplan Bio Charcuterie** ist `derived` Knospe Rind (Gut, 22), der schlechteste Wert der Mischung.
- **Truten-/Poulet-Aufschnitt Import (DE/AT/BR)** ist `none`, weil der Trutenanteil keine Bewertung hat.
- **Coop Freiland- und Bodenhaltungseier (ohne Naturafarm)** sind `floor` CH-Gesetzgebung (40). Falls die Packungen Suisse Garantie tragen, wären sie «Ausreichend» (26 bzw. 34). Das wurde nicht geprüft.
- **Import-Freilandeier Frankreich** sind `direct` EU Gesetzgebung, denn KAT ist nicht bestätigt und auch nicht bewertet.
- **Bio 365 (Eier, Milch)** ist `none`. Bio 365 trägt keine Knospe (Blick), und die Herkunft ist unbekannt.
- **Coop Milch-Programm, Pro Montagna, Heumilch** (Milch und Milchprodukte) sind `floor` CH-Gesetzgebung. Bio-Käse von Pro Montagna mit Knospe wäre «Gut», ist in der Store-Datei aber nicht getrennt erfasst.
- **Prix-Garantie-Käse mit Import-Anteil** ist `derived` Weltweit (51), weil Cheddar aus Grossbritannien kommt (ausserhalb der EU).
- **Schweizer Käse ohne Label** ist `derived` CH-Gesetzgebung. Der Branchenstandard swissmilk green ist nicht bewertet.
- **Naturaplan Bio Lachs (IE)** ist `none`, weil Bio-Fischstandards von keiner Tierwohl-Quelle bewertet sind.
- **Kaninchen (IP-Suisse-Haltung)** und **Bio Gitzi** sind `none`.

## Aldi

- **Retour aux Sources** (Fleisch, Eier, Milch, Milchprodukte) bekommt nur einen floor. Aldi darf die Knospe nicht verwenden. Bei Rind steht `floor` Suisse Garantie (36), weil die Produktseiten das Suisse-Garantie-Zeichen zeigen. Bei Eiern, Milch und Milchprodukten steht `floor` CH-Gesetzgebung. Laut Aldi geht der Standard über Bio Suisse hinaus, aber STS bewertet ihn nicht. Das ist der Entscheid mit der grössten Wirkung bei Aldi.
- **Saveurs Suisses Poulet mit Suisse Garantie** ist `floor` CH-Gesetzgebung (42).
- **Saveurs Suisses Charcuterie** habe ich aufgeteilt: Schwein/Rind/Kalb ist `derived` CH-Gesetzgebung Rind (36, gleich viele Punkte wie Suisse Garantie Rind), Geflügel ist `floor` CH-Gesetzgebung Poulet (42).
- **Nature Suisse Hinterschinken** ist `derived` IP-Suisse Schwein (Gut, 23). Grundlage sind «Von IP-Suisse Bauernhöfen» auf der Produktseite und die Labelinfo-Angabe, dass Nature Suisse auf IP-SUISSE-Richtlinien beruht.
- **Milfina Vollmilch** «Von IP-Suisse-Bauernhöfen» ist `floor` CH-Gesetzgebung (39), weil Wiesenmilch nicht genannt ist. Falls es IP-Suisse Wiesenmilch ist, wäre sie «Gut» (18). Das muss auf der Packung geprüft werden.
- **Fairmilk** ist `floor` CH-Gesetzgebung. Es gibt kein Produkt mehr, das den Namen trägt.
- **Alpina-Charcuterie** ist `none`. Die Herkunft wechselt pro Artikel (CH/DE), und Blick meldete deutsches Fleisch unter Schweizer Fahne.
- **Import-/Markenkäse** ist `none`. Die Linie mischt Milcharten (z. B. Beyaz Peynir) und Herkünfte.
- **Golden Seafood Lachs mit GGN** ist `derived` GLOBALG.A.P. (6.90). Ich habe GGN mit GLOBALG.A.P. gleichgesetzt.
- **Import-Freilandeier, Bodenhaltungseier, BIO-Eier 660 g** sind `none`, weil die Herkunft unbekannt ist.

## Lidl

- **Bio Weiderind** ist `floor` CH-Gesetzgebung (36). Ältere Packungen zeigten das Logo Silvestri Bio-Weiderind (Sehr gut, 11), und Labelinfo nennt die Silvestri-Richtlinien als Grundlage. Die neuen Packungen («Qualité Suisse Bio Weiderind») zeigen das Logo nicht nachweislich. Wenn eine aktuelle Packung das Silvestri-Logo trägt, sollte der Eintrag `direct` «Silvestri Weiderind Bio» werden. Bitte prüfen.
- **Cura Porc** ist `direct` «Lidl Cura Porc» (Gut, 21). Die Zuordnung des Kompass-Eintrags (URL `...lidl-terra-natura`) zu Cura Porc ist aus `ratings-beyond-emh.md` übernommen und nicht bestätigt.
- **Cura-Porc-Charcuterie** habe ich aufgeteilt. Reine Schweineprodukte sind `derived` Cura Porc. Cervelas, Fleischkäse und Bauernbratwurst enthalten Rind, das nicht unter Cura Porc fällt. Sie sind `derived` CH-Gesetzgebung Rind (36), unter der Annahme, dass das Rindfleisch aus der Schweiz stammt.
- **Terra Natura Eier** sind `mapped` IP-Suisse (Gut, 21), weil die Packung sagt: «stammen von einem IP-SUISSE Bauernhof».
- **Terra Natura Milch, Rahm, Käse, Bifidus** sind `mapped`/`derived` IP-Suisse Wiesenmilch (Gut, 18). Einschränkung: Laut Packung gilt «IP-SUISSE mit Mengenausgleich». Die Milch in der Packung stammt also nicht zwingend von IP-Suisse-Höfen. Die vorsichtigere Alternative wäre CH-Gesetzgebung.
- **Bio Organic / Qualité Suisse Bio** (Eier inkl. Henne & Hahn, Milch, Milchprodukte, Aufschnitt) ist `floor` CH-Gesetzgebung, weil keine Knospe vorhanden ist.
- **Bio Poulet** ist `none`, weil unklar ist, ob es aus der Schweiz oder der EU stammt.
- **Qualité-Suisse-Milchprodukte ausser Milch** sind `derived` CH-Gesetzgebung, denn Suisse Garantie wurde nur auf Milch und Rahm gesehen. Die Milch selbst ist `direct` Suisse Garantie (38).
- **Milbona Import-Käse** ist `derived` Weltweit (51), weil Cheddar aus Grossbritannien kommt. Milbona Bio-Import habe ich aufgeteilt: Kuhmilchkäse sind `floor` EU Gesetzgebung, Feta und Büffelmozzarella sind `none`.
- **Unmarkiertes Import-Poulet, Chef Select/Findus, Import-Eier (Freiland, Boden)** sind `none`, weil das Land nicht angegeben ist. **Bio-Import-Eier** sind `floor` EU Gesetzgebung.
- **Qualité-Suisse-Charcuterie (Bündner Spezialitäten)** ist `derived` CH-Gesetzgebung mit Konfidenz low, weil Bündnerfleisch Importfleisch enthalten kann.

## Denner

- **Finest Beef Angus / Swiss Black Angus** ist `direct` IP-Suisse Rind (Gut, 22), weil das IP-SUISSE-Logo auf der Packung ist. Den alten EMH-Wert für Swiss Black Angus («TOP») gibt es nicht mehr.
- **IP-SUISSE Poulet** ist `direct` «IP-Suisse Freilandpoulet» (Gut, 19). Die Kompass-Seite bewertet Weide (französischer Name «SST et pâturage»), und das Denner-Poulet hat laut Nachhaltigkeitsbericht Weidegang. Die Zuordnung in `label-kompass-2026-11.json` ist als `matchUncertain` markiert.
- **Kräuterschwein** ist `direct` IP-Suisse Schwein (Gut, 23).
- **Suisse-Garantie-Schwein** ist `direct` Suisse Garantie Schwein (Ausreichend, 34). Der Kompass bewertet das inzwischen; die frühere Gleichsetzung mit CH-Gesetz fällt weg. Bei einem Artikel widersprechen sich Herkunftsangabe (DE) und Packung (Suisse Garantie).
- **Suisse-Garantie-Poulet und Geflügel-Cipollata** sind `floor` CH-Gesetzgebung.
- **IP-SUISSE Truten** sind `derived` aus der Matrix (IP-SUISSE 23 Punkte), aber nur über Open Food Facts belegt.
- **Denner Bodenhaltungseier CH** sind `direct` CH-Gesetzgebung. Der Beleg ist alt, und das Label ist unklar.
- **Seafood 4 You Bio Räucherlachs (EU-Bio)** ist `none`.
- **Angus-Charcuterie (IP-SUISSE)** ist `derived` IP-Suisse Rind. Falls Schwein enthalten ist, ändert das nichts an der Stufe (IP-Suisse Schwein: Gut, 23).

## Was ich nicht prüfen konnte

- Aktuelle Packungen: Silvestri-Logo bei Lidl Bio Weiderind, Suisse Garantie auf Coop-Eiern, Lidl-Milchprodukten und Aldi-Käse, Wiesenmilch bei Aldi Milfina, IP-SUISSE-Logo bei Optigal.
- Ob Coop Naturafarm-Rind ohne Zusatz von Natura-Beef-Tieren stammt.
- Die Herkunft von Bio-365-Eiern und -Milch.
- Ob STS die Stufen allein aus den Punkten vergibt. Die Methodik nennt stärker gewichtete Kriterien, aber keine Formel.
