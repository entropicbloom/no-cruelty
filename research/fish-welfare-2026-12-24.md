# Fisch: Kann mehr Recherche eine Tierwohl-Bewertung geben?

Stand 2026-12-24, alle Quellen an diesem Tag gelesen. Daten je Produkt: `research/fish-facts-2026-12-24.json`. Am Katalog und an den Bewertungen wurde nichts geändert.

## Ergebnis

- **Eine Bewertung für die meisten Wildfische gibt es nicht.** Nur die fair-fish database vergibt Punkte für Wildfang. Es sind dieselben 8 Profile wie am 17. Dezember, keines für Schleppnetz, Kiemennetz bei Lachs oder Langleine.
- **Die Fangmethode ist dagegen meistens auffindbar.** Von 139 Einträgen haben jetzt 90 eine Fangmethode mit Quelle (vorher 11), 103 ein Fanggebiet, 113 eine Art (106 mit lateinischem Namen).
- **6 Einträge passen zu einem fair-fish-Profil (vorher 3).** Nur 2 der 3 neuen haben ein fertiges Profil, alle 3 haben 0 von 10.
- **Pro Fangmethode gibt es belegte Aussagen zum Leiden der Tiere** (fishcount, Eurogroup for Animals), aber keine Punktzahl und keine vollständige Rangfolge.

## Teil 1: Quellen

### Was Wildfang bewertet

| Quelle | Was bewertet wird | Skala | Anwendung auf ein Produkt | Nutzung |
|---|---|---|---|---|
| [fair-fish database, catch](https://fair-fish-database.net/db/species/) | Art und Fanggerät, 10 Schritte vom Suchen bis zum Töten | 0 bis 10 je für Li (Minimalbedingungen), Po (hoher Standard), Ce (Sicherheit) | nur wenn Art und Gerät belegt sind | CC BY 4.0, Quelle nennen |
| [fishcount, Worse things happen at sea, Tabelle 1](https://fishcount.org.uk/published/standard/fishcountsummaryrptSR.pdf) | jedes Gerät: Probleme, Dauer, Verbesserungen, Potenzial | nur Text | über das Gerät | Zitat mit Quelle, Lizenz nicht geprüft |
| [Eurogroup for Animals, Handle with care, 2020](https://www.eurogroupforanimals.org/files/eurogroupforanimals/2022-01/wild-fisheries-briefing-eurogroup-for-animals.pdf) | jedes Gerät: Folgen für die Fische, Empfehlungen | nur Text | über das Gerät | Zitat mit Quelle, Lizenz nicht geprüft |
| [Albert Schweitzer Stiftung, Fische (wild)](https://albert-schweitzer-stiftung.de/massentierhaltung/wassertiere/fische-wild) | die wichtigsten Geräte | nur Text, deutsch | über das Gerät | Zitat mit Quelle, Lizenz nicht geprüft |

fair-fish-Profile (aus der Sitemap, vollständig):

| Art und Gerät | Li | Po | Ce | Version |
|---|---|---|---|---|
| [Echter Bonito, Handleine und Angelrute](https://fair-fish-database.net/db/species/katsuwonus-pelamis/catch/welfarecheck/hand-lines-and-pole-lines/) | 1 | 3 | 1 | A 1.0, 2025-12-23 |
| [Sardine, Ringwade](https://fair-fish-database.net/db/species/sardina-pilchardus/catch/welfarecheck/purse-seines/) | 0 | 3 | 4 | A 1.0, 2026-07-03 |
| [Seehecht (Merluccius merluccius), Stellnetz](https://fair-fish-database.net/db/species/merluccius-merluccius/catch/welfarecheck/set-nets/) | 0 | 1 | 0 | A 1.0, 2026-03-03 |
| [Streifenbarbe, Stellnetz](https://fair-fish-database.net/db/species/mullus-surmuletus/catch/welfarecheck/set-nets/) | 0 | 0 | 0 | A 1.0, 2026-03-03 |
| [Peruanische Sardelle, Ringwade](https://fair-fish-database.net/db/species/engraulis-ringens/catch/welfarecheck/purse-seines/) | 1 | 1 | 0 | A 0.2, Vorabversion, 2024-12-31 |
| [Hering, Ringwade](https://fair-fish-database.net/db/species/clupea-harengus/catch/welfarecheck/purse-seines/) | 0 | 0 | 0 | A 0.2, Vorabversion, 2024-12-31 |
| [Thunmakrele, Ringwade](https://fair-fish-database.net/db/species/scomber-colias/catch/welfarecheck/purse-seines/) | 0 | 0 | 0 | A 0.2, Vorabversion, 2024-12-31 |
| [Makrele, Ringwade](https://fair-fish-database.net/db/species/scomber-scombrus/catch/welfarecheck/purse-seines/) | 0 | 0 | 0 | A 0.1, Vorabversion, 2025-01-21 |

### Zitate je Fanggerät

| Gerät | fishcount, Tabelle 1 | Eurogroup 2020 |
|---|---|---|
| Schleppnetz | "Suffering could be greatly reduced but injury and compression of fish will inevitably be caused." Dauer: "Several hours." | "Target species face exhaustion, injury, asphyxiation and crushing during towing and hauling" |
| Kiemennetz | "Constriction of gills by netting preventing breathing". Dauer: "Several hours or days." | "Suffocation, injury, exhaustion" |
| Ringwade | "Entire operation may be 2 hours or more." "Stress caused by crowding of fish in a tightened net" | "Target species are crowded and then crushed when they are lifted onto the deck alive (where they subsequently suffocate or are flash frozen)" |
| Langleine | "Many hours or even days." | "May swallow bait and remain hooked underwater for multiple hours or days" |
| Angelrute | "Very short." "Could be a relatively humane method." "Only as humane as the capture and killing of any bait fish used." | "Injuries resulting from hook" |
| Reusen und Fallen | "This may be potentially the most humane method of fishing." Nur mit den genannten Verbesserungen und humanem Töten. | nicht als Gerät behandelt |
| Dredge | nicht in der Tabelle | "Dredging should be forbidden" |

Die Aussagen zum Potenzial gelten bei fishcount nur zusammen mit Verbesserungen und humanem Töten ("with these measures (when combined with humane slaughter)"). Als Beschreibung des heutigen Zustands darf man sie nicht zitieren. fishcount behandelt Fische, nicht Tintenfische, Muscheln oder Krebstiere.

### Was gegen eine eigene Rangfolge spricht

- [Veldhuizen u. a. 2018](https://agris.fao.org/search/en/records/64746b9d79cbb2c2c1afcf61), Übersicht über 85 Artikel: "the influence of gear characteristics on injuries and mortality can by nature not be compared across gear types". Nur die Zusammenfassung gelesen.
- [Breen u. a. 2020](https://link.springer.com/chapter/10.1007/978-3-030-41675-1_17): ein Rahmen für Risikobewertungen mit vier Fallstudien (Schleppnetz, Ringwade, Kiemen- und Spiegelnetz, Korb). Nur die Zusammenfassung gelesen, darin keine Noten.
- [Aquatic Life Institute, Key Welfare Recommendations, 2022](https://www.ali.fish/resource-library/key-welfare-recommendations-for-marine-capture-fisheries): "Given the high degree of suffering that aquatic animals encounter with all types of fishing gear, this report focuses on phases of the fishing process, instead of breaking it down by gear type."
- [Carefish/catch über Angelruten](https://www.worldfishing.net/news/sustainability/new-report-points-to-animal-welfare-risks-in-pole-and-line-tuna-fisheries/): "many fish were left to die slowly, asphyxiating without effective stunning or killing". Auch die beste Methode ist also nicht gut. Der Bericht selbst wurde nicht gefunden, nur die Meldung.

### Was keine Tierwohl-Bewertung für Wildfang ist

- **MSC:** Stand, Ökosystem und Verwaltung der Fischerei. ALI-Benchmark 2026: "No criteria for individual animal welfare is addressed." Das [Umweltbundesamt](https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/tipps-fuer-einen-umweltbewussten-verzehr-von-fisch) sagt zu MSC und ASC, es gebe "weder Vorgaben zum Tierwohl beim Fang noch zu sozialen Belangen".
- **WWF-Ratgeber und VISwijzer:** Umwelt. [VISwijzer](https://www.goodfish.nl/en/how-the-viswijzer-works/): "currently does not consider animal welfare in fisheries". Die Catch Welfare Platform kündigt an, dass der VISwijzer die Betäubung anzeigen will.
- **ALI-Benchmark 2026:** nur Zucht. "In 2027, ALI plans to explore expansion of the Benchmark to wild-capture fisheries certifications, likely beginning with the Marine Stewardship Council (MSC)". ASC, GLOBALG.A.P. und BAP sind dort als Zuchtstandards bewertet.
- **Friend of the Sea:** nennt [fünf Tierwohl-Standards nach Fanggerät](https://friendofthesea.org/marine-conservation-projects-and-awareness/fish-welfare/), ohne Note und ohne verlinkten Text. Der öffentliche Wildfang-Standard v4 enthält das Wort welfare nicht. Kein Eintrag im Katalog trägt nach unseren Daten dieses Zeichen.
- **KRAV:** hat als einziges gelesenes Label Regeln für den Fang ([Ausgabe 2027](https://www.krav.se/en/standards/download-krav-standards/), J1.4): Netze und Leinen höchstens 24 Stunden, Körbe mindestens zweimal pro Woche leeren. Keine Betäubungspflicht in diesem Abschnitt, keine Note, in unseren Einträgen nicht vorhanden.
- **Naturland Wildfisch:** Text der Richtlinie nicht erhalten (404), ungeprüft. In unseren Einträgen nicht vorhanden.
- **Schweizer Tierschutz STS:** keine Bewertung von Speisefisch gefunden, der Label-Kompass (unsere Kopie vom November) enthält keinen Fisch.
- **Compassion in World Farming:** Seite zu Fischlabels verlangt eine Browserprüfung, dort abgebrochen. Eine Rangfolge der Geräte hat die Suche nicht gezeigt.

### Zuchtfisch ohne Wert (33 Einträge)

- **Zertifikat:** In den Texten von Migipedia und Open Food Facts steht bei keinem dieser Einträge ein Zertifikat, das ALI bewertet. 17 davon sind Bio; Bio Suisse und EU-Bio hat ALI nicht bewertet.
- **Gesetz:** Schweizer und norwegisches Recht regeln Dichte und Betäubung, aber keine gefundene Quelle gibt dem Gesetz für Fisch eine Punktzahl. Eine Zahl daraus wäre eine eigene Skala.
- **Coop Tierwohlmatrix 2023:** enthält keinen Fisch (`research/coop-tierwohlmatrix-2023.json`).
- **fair-fish, farm:** Punkte je Art, unabhängig von Betrieb und Label. Li und Po: [Lachs](https://fair-fish-database.net/db/species/salmo-salar/) 0 und 1, [Regenbogenforelle](https://fair-fish-database.net/db/species/oncorhynchus-mykiss/) 0 und 1, [Dorade](https://fair-fish-database.net/db/species/sparus-aurata/) 0 und 1, [Zander](https://fair-fish-database.net/db/species/sander-lucioperca/) 0 und 1, [Weissbeingarnele](https://fair-fish-database.net/db/species/litopenaeus-vannamei/) 0 und 3, [Miesmuschel (Mytilus edulis)](https://fair-fish-database.net/db/species/mytilus-edulis/) 3 und 8 (2026-12-23). Fast alle Einträge bekämen 0. Lachs mit ASC hat bei ALI 7.95, die beiden Zahlen messen Verschiedenes und würden sich auf der Seite widersprechen. Nur die Miesmuschel unterscheidet sich; bei uns ist die Art aber nicht Mytilus edulis (Migros: Mytilus galloprovincialis) oder nicht genannt (Coop).

## Teil 2: Angaben je Produkt

| | Einträge von 139 |
|---|---|
| Art | 113, davon 106 lateinisch |
| Fanggebiet | 103 |
| Fangmethode | 90, davon 3 nur für eine von mehreren Arten im Eintrag |
| eine Klasse von Gerät | 69 |
| mehrere Geräte, je nach Los oder Artikel | 21 |
| gar nichts | 26 |

Klassen bei den 69 Einträgen: Schleppnetz 28, "Haken und Langleinen" ohne Unterart 15, Kiemennetz 8, Ringwade 7, "Umschliessungsnetze und Hebenetze" ohne Unterart 5, Langleine 1, Reusen 2, Angelrute 1, Dredge 1, Wadennetz 1.

**"Haken und Langleinen" ist kein Angelfang.** Die amtliche Kategorie umfasst Angelrute und Langleine, also die beste und eine der schlechtesten Methoden. Coop-Packungen schreiben die Unterart teilweise dazu, etwa "Haken und Langleinen [Langleine [treibend]]". Die Albert Schweitzer Stiftung beschreibt dieselbe Zweideutigkeit.

### Einträge mit fair-fish-Profil

| id | Eintrag | Li | Po | Beleg |
|---|---|---|---|---|
| coea5c73b8 | Coop MSC Thunfisch rosa (schon auf der Seite) | 1 | 3 | frühere Packung: Handleinen und Angelleinen, handbetrieben. Heutige Packungen nennen nur die Kategorie. |
| miad0bb59b | M-Classic MSC Thon rosa (schon auf der Seite) | 1 | 3 | Angelrute nur laut Migros, Packung nennt nur die Kategorie |
| mi851305ca | Migros MSC Sardinen (schon auf der Seite) | 0 | 3 | Kategorie; ältere Packung: sennes |
| mi8d37061b | Connétable Sardinen (neu) | 0 | 3 | die [Marke](https://connetable.com/nos-engagements/) beschreibt für Sardinen nur die Bolinche, eine Ringwade; nicht je Dose belegt |
| mi1fe491e8 | Migros Sardinen ohne Haut (neu) | 0 | 3 | nur Kategorie |
| mi1b79c636 | Migros Makrelenfilets (neu) | 0 | 0 | nur Kategorie, Profil ist Vorabversion |

fair-fish ordnet die Ringwade selbst unter "Surrounding nets and lift nets" ein. Diese Kategorie enthält aber auch andere Netze.

Möglich, aber nicht belegt:

- **Bonito, Unterart offen:** cod3b5daf1, coe5820475, def52b242f, mi44a3a5db, mifd6b2289. Mit "Angelrute" oder "Handleine" auf der Packung hätten sie 1 von 10.
- **Almare Sardellen (al04a45a9f):** Die Packung für Österreich und Ungarn nennt Peruanische Sardelle und Umschliessungsnetze. Die Schweizer Packung wurde nicht gesehen.
- **Hering:** Alle gelesenen Packungen nennen Schleppnetz oder Ringwade, je nach Los, oder nur Schleppnetz. Das Profil passt deshalb nirgends sicher.

### Auffälliges

- **Rio Mare:** Migipedia sagt bei drei Artikeln "Mit der Angel gefangen". Packungen mit denselben Strichcodes zeigen den Aufdruck PS, laut Legende der Marke Ringwade (Fotos 2021 bis 2026). Die Angabe zur Angel stand auf Packungen von 2017. Kein Angel-Profil verwenden.
- **Nixe Sardinen (Lidl):** Die Packungen nennen auch Schleppnetze und Kiemennetze. Die Ableitung vom 17. Dezember, Sardinen aus dem Nordostatlantik kämen immer aus Ringwaden, stimmt also nicht. Für Coop Sardinen und Marie Elisabeth ist die Methode weiter unbekannt.
- **Albo Sardinen pikant:** Migipedia nennt "Schnurangeln". Für Sardinen unüblich, vermutlich ein Übersetzungsfehler, nicht als Gerät gezählt.
- **Alnatura Schlemmerfilet:** Pollachius virens aus der nördlichen Nordsee, Grundschleppnetz, kein Alaska-Seelachs.
- **Pelican Fischstäbchen paniert (165041300000):** Atlantischer Dorsch, steht aber im Eintrag Alaska-Seelachs (mi9782b99a).
- **Argeta:** Thunnus albacares bei der Migros, Thunnus alalunga auf einer anderen Packung.

## Optionen für die Seite

1. **fair-fish-Punktzahl, wo Art und Gerät passen:** 6 von 139 Einträgen, alle 0 oder 1 von 10. Fehlerquelle: Bei keinem nennt die heutige Packung das genaue Gerät. Belegt ist es über eine ältere Packung (2), eine Aussage von Marke oder Laden (2) oder nur über die Kategorie (2).
2. **Fangmethode mit einem zitierten Satz je Gerät, ohne Zahl:** 69 Einträge mit einer Klasse, davon 47 mit einem klar benannten Gerät, für das es einen Satz gibt (ohne die 20 mit reiner Kategorie, die Dredge und das Wadennetz). 40 dieser 47 sind Fische, 7 sind Krebstiere, Muscheln oder Kraken. Für die 15 mit "Haken und Langleinen" ein ehrlicher Satz zur Zweideutigkeit, für die 21 mit mehreren Geräten die Liste. Fehlerquelle: Der Satz gilt für das Gerät allgemein, die Quellen sind Tierschutzorganisationen, Packungen ändern sich, und für Tintenfische und Krebstiere passt er nicht.
3. **Nichts ausser Art und Gebiet:** 113 Einträge, kein Risiko, aber auch keine Auskunft zum Tierwohl.

**Empfehlung: Option 2 als Grundlage, Option 1 nur als Zusatz, wo die Methode ausdrücklich genannt ist.** Keine Rangfolge, keine Farben und keine Sortierung nach Gerät, das wäre die eigene Skala, gegen die im Dezember entschieden wurde. Der Satz muss sagen, dass er das Gerät beschreibt und nicht das Produkt.

## Methode

- **Migipedia:** 82 verknüpfte Artikel, teils aus dem Zwischenspeicher vom 22. und 23. Dezember, sonst mit einer Anfrage pro Sekunde.
- **Open Food Facts:** Texte und Fotos zu rund 300 Strichcodes, Texterkennung auf dem eigenen Rechner. Zitate von Fotos sind bereinigte Abschriften. Wo die Erkennung stark abwich, wurde das Foto angesehen. Das Feld `photoDate` nennt den Tag des Uploads, nicht den der Packung.
- **Hersteller:** Findus Schweiz (nennt Gebiet und Gerät je Produkt), Appel, Connétable, Rio Mare, Labeyrie, Riberalves, Albo, Serrats, HiPP. petitnavire.fr verweigerte den Abruf und wurde nicht weiter versucht.
- **Lidl:** Die Produktseiten nennen weder Gebiet noch Gerät.
- **Nicht geöffnet:** Produktseiten von migros.ch, coop.ch und aldi-suisse.ch.
- **Nachkontrolle:** 15 zufällige Zeilen mit Gerät gegen die Seite oder das Foto geprüft, alle stimmten. In einer Zeile wurde der lateinische Name ergänzt.
- **Felder:** `gearVaries` heisst, dass Packung oder Marke mehrere Geräte nennen. `appliesTo: other article` heisst, dass ein ähnlicher Artikel gelesen wurde; diese 4 Einträge zählen nicht mit.

## Was offen bleibt

49 Einträge ohne Fangmethode, Coop 21, Lidl 9, Migros 9, Aldi 6, Denner 4. Gründe: Es gibt kein lesbares Packungsfoto, oder die Packung verweist auf einen Aufdruck je Los. Bei Konserven und Mischprodukten fehlt die Angabe oft ganz. Am schnellsten hilft ein Foto der Rückseite im Laden.
