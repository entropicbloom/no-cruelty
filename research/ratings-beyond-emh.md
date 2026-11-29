# Tierwohl-Ratings über Essen mit Herz hinaus

Stand der Recherche: 2026-11-29. Alle Quellen wurden an diesem Tag abgerufen (Zugriff 2026-11-29), sofern nicht anders vermerkt. Maschinenlesbare Daten: `ratings-beyond-emh.json` im selben Ordner.

## Kurzfassung

- **Essen mit Herz gibt es nicht mehr als eigene Seite.** `essenmitherz.ch` leitet per HTTP 301 auf `sts-label-kompass.ch` weiter. Der STS-Label-Kompass deckt dieselben sechs Produkttypen ab (Poulet, Rind, Kalb, Schwein, Eier, Milch), hat eine neue Skala (Sehr gut / Gut / Ausreichend / Unbefriedigend) und bewertet nur noch 21 Labels statt der Detailhändler-Eigenmarken. Fast alle Punktzahlen haben sich gegenüber dem Snapshot vom Mai 2026 verschoben, zwei Stufen haben sich geändert.
- **Lamm, Truten:** Es gibt keine aktuelle STS-Bewertung im Label-Kompass. Die einzigen STS-Punktwerte stehen in der Coop-Tierwohlmatrix von 2023: Truten für 7 Standards, Lamm nur für das Schweizer Gesetz.
- **Ziege, Kaninchen, Wild, Honig:** Ich habe keine labelbezogene Tierwohl-Bewertung gefunden. Labelinfo.ch vergibt einen Tierwohl-Wert pro Label, der aber nicht nach Tierart unterscheidet.
- **Milchprodukte und Verarbeitetes:** Die Milch-Bewertung lässt sich auf Käse, Butter, Joghurt usw. desselben Labels übertragen, wenn das Label die Milch auf Hofebene regelt (Bio Suisse: ja, belegt). Bei Fleischwaren gilt das nur pro Tierart. Details in Abschnitt 4.
- **Fisch:** Für Zuchtfisch gibt es mit dem Aquatic Life Institute Benchmark 2026 ein glaubwürdiges Welfare-Rating der Standards (ASC 7.95/10, Naturland 7.15/10 usw.). Für Wildfisch und MSC gibt es keines; MSC enthält laut ALI keine Tierwohl-Kriterien. Bio Suisse Fisch wurde von keiner Welfare-Quelle eigens bewertet.

## 1. Essen mit Herz: Änderungen seit dem Snapshot 2026-05

### 1.1 Plattform

- `https://essenmitherz.ch/label-und-marken/` antwortet mit 301 auf `https://sts-label-kompass.ch/label-suchen/`, `https://essenmitherz.ch/` mit 301 auf `https://sts-label-kompass.ch/` (geprüft mit curl, 2026-11-29).
- Laut Wayback Machine lieferte `essenmitherz.ch/label-und-marken/` am 2026-05-15 noch HTTP 200 mit der alten Navigation (Rindfleisch, Kalbfleisch, Poulet, Schweinefleisch, Eier, Milch und Labels wie Migros Bio, Naturaplan, M-Budget). Quelle: https://web.archive.org/web/20260515155254/https://essenmitherz.ch/label-und-marken/ (Zugriff 2026-11-29). Ab 2026-05-15 zeigt die Wayback-CDX für die Startseite 301-Antworten. Der Snapshot gibt also den Stand der alten Seite wieder.
- Die Bewertungsseiten des Label-Kompass wurden laut WordPress-API zwischen 2025-06-13 und 2025-11-06 angelegt und bis 2026-07-08 geändert: https://sts-label-kompass.ch/wp-json/wp/v2/sts_label_product?per_page=100 (Zugriff 2026-11-29). Beide Seiten liefen also eine Zeit lang parallel.
- STS kündigte den Label-Kompass mit einer Medienmitteilung an (Dateiname `2026-05-MM-Labelkompass-D-final.pdf`, laut Suchergebnis datiert 8. Juli 2026). Die Datei lieferte beim Abruf HTTP 404, Inhalt nicht geprüft: https://tierschutz.com/app/uploads/2026/07/2026-05-MM-Labelkompass-D-final.pdf (Zugriff 2026-11-29).

### 1.2 Skala

- Vier Stufen: «Sehr gut», «Gut», «Ausreichend», «Unbefriedigend», dazu «Punkte bis zur Bestwertung» («Je kleiner die Zahl, desto besser»; 0 = alle STS-Anforderungen erfüllt). 14 Kriteriengruppen, bis zu 100 Kriterien pro Tierart. Quelle: https://sts-label-kompass.ch/ueber-sts-label-kompass/methodik/ (Zugriff 2026-11-29).
- Ob «Sehr gut» genau dem früheren «TOP» entspricht usw., sagt STS nicht. In der JSON-Datei ordne ich die Stufen nach Rang zu (TOP=Sehr gut, OK=Gut, UNCOOL=Ausreichend, NO_GO=Unbefriedigend). Diese Zuordnung ist eine Annahme von mir.

### 1.3 Abdeckung

- Produkttypen im Filter: Pouletfleisch, Rindfleisch, Kalbfleisch, Schweinefleisch, Hühnereier, Milch. Kein Lamm, keine Truten, keine Ziege, kein Fisch, kein Käse, keine Butter, kein Joghurt. Quelle: https://sts-label-kompass.ch/label-produkt-suchen/ (Zugriff 2026-11-29). Die Empfehlungsseite nennt ebenfalls nur diese sechs Typen: https://sts-label-kompass.ch/einkaufshilfe-uebersicht/empfehlungen-tierschutzsicht/ (Zugriff 2026-11-29).
- Die Milch-Bewertung betrifft Milchkühe; die Kriterien nennen u. a. «Kuh-Kalb-Kontakt» und «Langlebigkeit der Milchkühe»: https://sts-label-kompass.ch/label-produkt/milch-knospe-bio-suisse/ (Zugriff 2026-11-29). Ziegen- und Schafmilch fallen nicht darunter.
- 21 Labels: BTS + RAUS, CH-Gesetzgebung, Coop Naturafarm, Cura Porc (Lidl), Demeter, EU Gesetzgebung, IP-Suisse, KAGfreiland, Knospe (Bio Suisse), Natura-Beef, Natura-Beef-Bio, Natura-Veal, Silvestri Weiderind, Silvestri Weiderind Bio, Silvestri Milchkalb, Silvestri Alpschwein, Silvestri Freilandschwein, Suisse Garantie, Suisse Garantie Freilandhaltung, Suisse Garantie Bodenhaltung, Weltweit ohne geprüfte Standards. Quelle: https://sts-label-kompass.ch/wp-json/wp/v2/sts_label?per_page=100 (Zugriff 2026-11-29).
- 66 Label-Produkt-Bewertungen statt 164 Einträgen im Snapshot.

### 1.4 Entfernte Einträge

105 Einträge aus dem Snapshot gibt es im Label-Kompass nicht mehr. Betroffen sind vor allem Detailhändler-Marken: Coop Naturaplan, Migros Bio (CH/EU), Bio Organic, Bio natur plus, Nature Suisse und Nature Suisse Bio, Agri Natura, M-Budget, M-Classic, Prix Garantie, Coop Qualité & Prix, Optigal, Don Pollo, Migros Weide-Beef und Bio-Weide-Beef, Retour aux Sources, Swiss Black Angus, Piya Premium Beef, Coop Zweinutzungshuhn, Wiesenschwein, Kräuterschwein, Bündner Puurachalb, Qualivo, alle Milch-Programme ausser KAGfreiland, Demeter, Knospe, IP-Suisse Wiesenmilch und Suisse Garantie (z. B. Cowpassion, Fairmilk, Heumilch, Faireswiss, Grüner Teppich, Migros nachhaltige Milch, Coop Milch-Programm), ausserdem EU-Bio und die KAT-Eierlabels. Die vollständige Liste steht in der JSON-Datei (`emhChanges`, `type: "removed"`).

Folge für die App: Eigenmarken wie Naturaplan oder Migros Bio (CH) haben keine eigene STS-Bewertung mehr. Sie lassen sich nur über das zugrunde liegende Label (meist Knospe) zuordnen. Diese Zuordnung macht STS auf dem Label-Kompass nicht selbst.

### 1.5 Neue Einträge

- «BTS + RAUS (CH-Tierwohlprogramm)» für Rind (Ausreichend, 29), Kalb (Ausreichend, 32), Schwein (Ausreichend, 32), Poulet (Ausreichend, 26), Eier (Ausreichend, 29), Milch (Gut, 23).
- Schweinefleisch Suisse Garantie (Ausreichend, 34); im Snapshot fehlte dieser Eintrag.

### 1.6 Stufenänderungen

| Produkt | Label | Snapshot | Jetzt |
|---|---|---|---|
| Milch | CH-Gesetz(gebung) | UNCOOL, 37 | Unbefriedigend, 39 |
| Eier | Suisse Garantie Freiland(haltung) | OK, 22 | Ausreichend, 26 |

Quellen: https://sts-label-kompass.ch/label-produkt/milch-ch-gesetzgebung/ und https://sts-label-kompass.ch/label-produkt/huhnereier-suisse-garantie-freilandhaltung/ (Zugriff 2026-11-29).

### 1.7 Punktänderungen (gleiche Stufe)

41 weitere Einträge haben andere Punkte bei gleicher Stufe (nach Rang-Zuordnung). Die grössten Verschiebungen:

| Produkt | Label | Snapshot-Schritte | Jetzt Punkte |
|---|---|---|---|
| Eier | Knospe (Bio Suisse) | 12 | 6 |
| Eier | KAGfreiland | 9 | 5 |
| Eier | IP-Suisse | 16 | 21 |
| Rind | Natura-Beef / Natura-Beef-Bio | 8 | 13 |
| Rind | Knospe (Bio Suisse) | 17 | 22 |
| Rind | Demeter | 16 | 20 |
| Rind | Silvestri Weiderind Bio | 7 | 11 |
| Poulet | Coop Naturafarm | 4 | 8 |
| Kalb | Demeter | 23 | 20 |

Zwei Zuordnungen sind unsicher: «Lidl Cura Porc» habe ich «Terra Natura» gleichgesetzt, weil die URL `schweinefleisch-lidl-terra-natura` heisst und die Empfehlungsseite noch «Lidl Terra Natura» schreibt. «IP-Suisse Freilandpoulet» habe ich «IP-SUISSE BTS und Weidegang» gleichgesetzt; das ist nicht bestätigt. 16 Einträge sind unverändert. Alle Werte stehen in der JSON-Datei.

## 2. Quellen für Kategorien ausserhalb von EMH

### 2.1 Coop-Tierwohlmatrix (STS-Punkte, 2023)

- Herausgeber: Coop. Die Punkte stammen vom STS nach der essenmitherz.ch-Methode (0-54, tiefer ist besser). Die Farbskala hat Coop selbst festgelegt: «Die Skala-Einteilung wurde durch Coop definiert. Folglich unterscheidet sich die Einteilung von jener des Schweizer Tierschutz STS». PDF erstellt am 2023-05-25. Quelle: https://www.transgourmet.de/sites/default/files/2023-11/Tierwohlmatrix%20COOP.pdf (Zugriff 2026-11-29).
- Die Matrix hat Spalten für Truten und Lamm. Die Spalten habe ich über die x-Position im PDF zugeordnet, weil die Textextraktion allein mehrdeutig ist.
- **Truten:** Coop Naturaplan / Bio Suisse 12, IP Suisse 23, BTS & RAUS 25, RAUS 28, BTS 33, Haltungskompass 3 (DE) 37, Schweizer Tierschutzverordnung 42.
- **Lamm:** nur Schweizer Tierschutzverordnung 35. Für kein Label ist ein Lamm-Wert angegeben.
- Einschränkungen: Stand 2023, nicht auf dem aktuellen Label-Kompass, keine Stufen von STS. Sie lassen sich daher nicht direkt mit den Kompass-Stufen vergleichen. Es sind aber die einzigen STS-Werte für Truten und Lamm, die ich gefunden habe.

### 2.2 Labelinfo.ch (Pusch / ZHAW)

- Herausgeber: Pusch, Methodik vom IUNR der ZHAW auf Basis der ITC-«Standards Map». Ergebnisse «Stand Oktober 2023», Methodikbericht April 2024. Quellen: https://www.labelinfo.ch/de/methodik und https://www.labelinfo.ch/fileadmin/user_upload/Dokumente/Methodikbericht_Kurzform_03.04.2024.pdf und https://www.labelinfo.ch/fileadmin/user_upload/Dokumente/labelinfo.ch-Bewertungsergebnisse-de.pdf (Zugriff 2026-11-29).
- Skala: vier Dimensionen, darunter «Tierwohl», je 0-4 Symbole. Gesamtbewertung in fünf Stufen von «Ausgezeichnet» bis «Kaum empfehlenswert». Bewertet wird, ob eine Anforderung in den Richtlinien steht und wie verbindlich sie ist («Ein Label kann pro Indikator maximal 2 Punkte erreichen»), nicht, wie es den Tieren auf dem Hof geht.
- Tierwohl-Themen: Artgerechte Haltung und Zugang zum Aussenbereich, Pflege und Stressminderung, Tierfütterung, Tiergesundheit, Stallhaltung, Züchtung und Ethik. Die Indikatoren mischen Tierarten (z. B. «Aquakultur: Analyse der Wasserqualität», «Imkerei: Bienengesundheit») und ergeben pro Label nur einen einzigen Wert. Daten: https://www.labelinfo.ch/de?type=1690529282 (JSON, Zugriff 2026-11-29).
- Tierwohl-Werte (Auswahl): KAGfreiland 4/4 (96 %), Bio Suisse Knospe 4/4 (89 %), Demeter (CH) 4/4 (99 %), IP-SUISSE 4/4 (83 %), Coop Naturafarm 4/4 (75 %), EU-Bio 4/4 (93 %), Weide-Beef 3/4, Suisse Garantie 1/4 (36 %), ASC 2/4 (47 %), Friend of the Sea 1/4 (18 %). Bei MSC ist die Dimension Tierwohl ausgeschlossen, also nicht bewertet.
- Bewertung der Quelle: Fast alle Tierhaltungslabels bekommen 4/4. EU-Bio erhält 4/4, während STS EU-Bio als «UNCOOL» einstufte. Die Skala trennt Labels also kaum und widerspricht der STS-Rangfolge. Für die App taugt sie höchstens als grober Hinweis bei Kategorien ohne andere Quelle, nicht für eine Rangliste.
- Kritik: fair-fish warf Labelinfo.ch 2014 vor, vielen Fischlabels zu Unrecht Tierwohl-Leistungen zuzuschreiben; damals hätten MSC, ASC, FOS, Coop Naturaplan, Naturland-Wildfisch und GlobalG.A.P. «nicht einen einzigen Satz» zum Leiden der Fische enthalten. Das betrifft die alte Labelinfo-Version, nicht die von 2023: https://bionetz.ch/images/stories/nachrichten/fragwuerdige_labelinfo.pdf (Zugriff 2026-11-29).

### 2.3 WWF Lebensmittel-Label-Ratgeber

- Herausgeber WWF Schweiz. Er beruht auf den Daten von Labelinfo.ch und zeigt pro Label nur eine Gesamtbewertung, ohne Werte nach Produktkategorie. Quelle: https://www.wwf.ch/lebensmittel-label-ratgeber (Zugriff 2026-11-29). Er liefert keine eigenen Tierwohl-Daten; in der JSON-Datei steht er deshalb nur als Quelle, ohne eigene Ratings.

### 2.4 Migros M-Check Tierwohl

- Migros bewertet eigene Produkte mit 1-5 Sternen; die Kriterien hat die BFH-HAFL festgelegt. Abgedeckt sind laut Migros u. a. Truten, Lamm und Kaninchen, seit 2024 auch Enten, Gänse und Wasserbüffel. Fisch läuft über einen separaten M-Check der Sustainable Fisheries Partnership. Quelle: https://corporate.migros.ch/en/responsibility/sustainability/reports-and-guidelines/animal-welfare (Zugriff 2026-11-29).
- Das ist eine Selbstbewertung des Detailhändlers und gilt nur für Migros-Produkte. Die Detailseite https://www.migros.ch/de/content/m-check-tierwohl lieferte HTTP 403. Wie Labels in Sterne übersetzt werden, konnte ich nicht prüfen. Laut blue News (2021) erhalten Schweizer Produkte nach gesetzlichem Minimum bei Migros eher drei von fünf Sternen, während sie bei STS meist schlecht abschneiden: https://www.bluewin.ch/de/news/schweiz/detailhaendler-lancieren-tierwohl-rating-ein-aber-nicht-alle-das-gleiche-705598.html (Zugriff 2026-11-29). Keine Ratings in der JSON-Datei.

### 2.5 Geprüft, nichts Verwertbares gefunden

- **Greenpeace Schweiz, Vier Pfoten Schweiz:** keine schweizerische Label-Bewertung zum Tierwohl gefunden (Websuche 2026-11-29). Das Vier-Pfoten-Label «Tierschutz kontrolliert» (Österreich) ist in der Coop-Matrix mit STS-Punkten für Schwein, Rind, Eier, Milch und Poulet aufgeführt, nicht für Truten oder Lamm.
- **Compassion in World Farming:** CIWF betreibt eine Kampagne zu Fisch-Zertifizierungen (https://ciwf.org.uk/our-campaigns/rethink-fish/fish-certification-schemes). Die Seite lieferte HTTP 429; ob CIWF dort eine Bewertung pro Label veröffentlicht, konnte ich nicht prüfen.
- **BLV:** Das BLV veröffentlicht keine Label-Bewertung. Es wurde nur als gesetzliche Referenz gesucht.
- **STS Fleischreport / Labelbericht zu Lamm, Kaninchen, Truten:** Ich habe keinen aktuellen STS-Bericht mit Labelwerten für diese Tierarten gefunden.
- **Wild (Jagd), Honig:** keine Tierwohl-Bewertung von Labels gefunden. Labelinfo.ch enthält Imkerei-Indikatoren, rechnet sie aber in den Gesamtwert des Labels ein.

### 2.6 Übersicht nach Kategorie

| Kategorie | Beste verfügbare Tierwohl-Quelle | Bemerkung |
|---|---|---|
| Lamm | Coop-Tierwohlmatrix 2023 (STS-Punkte) | Nur CH-Gesetz = 35. Keine Label-Werte. |
| Truten | Coop-Tierwohlmatrix 2023 (STS-Punkte) | 7 Standards, Bio Suisse 12 bis CH-Gesetz 42. |
| Ziege (Fleisch, Milch) | keine | STS-Milchwert gilt nur für Kühe. |
| Kaninchen | keine öffentliche Label-Bewertung | M-Check (nur Migros, Werte nicht geprüft). |
| Wild | keine | |
| Fisch, Zucht | ALI Benchmark 2026 | Bewertet Standards auf Papier, kein Bio Suisse. |
| Fisch, Wild | keine | MSC enthält laut ALI keine Tierwohl-Kriterien. |
| Käse, Butter, Rahm, Joghurt, Quark | STS-Milchwert des Labels (Ableitung) | Siehe Abschnitt 4. |
| Wurst, Aufschnitt | STS-Fleischwert des Labels pro Tierart (Ableitung) | Siehe Abschnitt 4. |
| Honig | keine | |

## 3. Fisch

### 3.1 Zuchtfisch: ALI Aquaculture Certification Schemes Benchmark 2026

- Herausgeber: Aquatic Life Institute, 5. Ausgabe, veröffentlicht im September 2026 (The Fish Site: 9.9.2026; Perishable News: 10.9.2026). Quellen: https://www.ali.fish/resource-library/benchmark-2026 und der dort verlinkte Bericht https://drive.google.com/file/d/19WjG9syR8ykcnAyrZyXVB3ipmY_Dv9jX/view, https://thefishsite.com/articles/certified-humane-leads-2026-aquaculture-welfare-benchmark (Zugriff 2026-11-29).
- Skala 0-10: sechs Haupt-Tierwohlkriterien (Wasserqualität, Besatzdichte, Umweltanreicherung, Futterzusammensetzung, Transport & Handling, Betäubung & Schlachtung; je 0-1 in Schritten von 0.25) und Verbote (u. a. Oktopus-Zucht, Augenstielablation bei Garnelen, GVO für schnelleres Wachstum), zusammen höchstens 4 Punkte. Der Bericht sagt selbst: Er «does not assess animal welfare outcomes or implementation at the farm level».
- Gesamtwerte 2026: Certified Humane 9.50, RSPCA 8.45, ASC 7.95, Naturland 7.15, Global Animal Partnership 7.15, Soil Association 6.95, GLOBALG.A.P. 6.90, BAP 6.65, Friend of the Sea 5.35, Label Rouge 4.60, Acquacoltura Sostenibile 2.55, Marine Eco Label 1.00, Ocean Wise 0.75, Seafood Watch 0.75. Ocean Wise und Seafood Watch sind Rating-Agenturen, keine Labels.
- Naturland im Detail: Wasserqualität 0.50, Besatzdichte 1.00, Umweltanreicherung 0.50, Futter 1.00, Transport 0.75, Betäubung 0.75.
- Nicht bewertet: Bio Suisse (Knospe), EU-Bio, MSC.

### 3.2 Wildfisch und MSC

- Der ALI-Bericht 2026 schreibt zu MSC: «MSC assesses stock status, ecosystem impacts and fisheries management, including bycatch, and endangered, threatened and protected species from a conservation perspective. No criteria for individual animal welfare is addressed.» ALI will 2027 prüfen, den Benchmark auf Wildfang auszudehnen, «likely beginning with the Marine Stewardship Council (MSC)». Quelle: ALI-Bericht (Link oben), Zugriff 2026-11-29.
- Labelinfo.ch schliesst die Dimension Tierwohl bei MSC aus (nicht bewertet).
- Ergebnis: Es gibt keine glaubwürdige Tierwohl-Bewertung für MSC oder andere Wildfisch-Labels. MSC-Bewertungen (WWF-Fischratgeber, Labelinfo, Verbraucherzentralen) beurteilen Nachhaltigkeit, nicht Tierwohl.

### 3.3 Bio Suisse Fisch

- Die Bio-Suisse-Richtlinien 2026 enthalten Tierwohl-Vorgaben für Speisefische in Aquakultur, u. a.: «Fische dürfen nur unter Betäubung getötet werden. Die Betäubung der Fische hat im Wasser oder unverzüglich nach der Entnahme aus dem Wasser zu erfolgen.» (Teil II, Art. 5.7.7), Transport höchstens 10 Stunden und höchstens 200 kg Fisch pro 1000 Liter (Art. 5.7.6). Wildfang liegt ausdrücklich nicht im Geltungsbereich: «Vergleichbare Produkte aus Wildfang liegen nicht im Geltungsbereich dieser Richtlinie und der Bio-Verordnung.» (Teil III, Kap. 5). Quelle: https://www.bio-suisse.ch/dam/jcr%3Ab7287f32-078e-40c6-9c92-492687d90c9f/Bio_Suisse_Richtlinien_2026_DE_final.pdf (Zugriff 2026-11-29).
- Keine unabhängige Welfare-Bewertung von Bio Suisse Fisch gefunden. Labelinfo.ch gibt Bio Suisse Knospe 4/4 beim Tierwohl, aber für das ganze Label, nicht für Fisch.

### 3.4 Fazit Fisch

- Zuchtfisch: Der ALI-Benchmark ist eine echte Tierwohl-Bewertung, aber nur der Standards auf Papier. In der Schweiz sind davon v. a. ASC (7.95), Naturland (7.15), GLOBALG.A.P. (6.90), BAP (6.65) und Friend of the Sea (5.35) relevant.
- Wildfisch: Es gibt nur Nachhaltigkeitsbewertungen. Die App sollte Wildfisch nicht nach Tierwohl einstufen oder deutlich anzeigen, dass keine Bewertung existiert.
- Bio Suisse Fisch: Es gibt die Richtlinie (Betäubungspflicht, Transportgrenzen), aber keine externe Bewertung.

## 4. Übertragung von Milch- und Fleischwerten auf verarbeitete Produkte

### 4.1 Milchprodukte (Käse, Butter, Rahm, Joghurt, Quark)

Entscheid: **Übertragbar, wenn das Label die Herkunft der Milch auf Hofebene vorschreibt und das Produkt Kuhmilch enthält.**

Begründung:
- Die STS-Milchbewertung beurteilt die Haltung der Milchkühe (Weide, Auslauf, Kuh-Kalb-Kontakt, Transport, Schlachtung), nicht die Verarbeitung: https://sts-label-kompass.ch/label-produkt/milch-knospe-bio-suisse/ (Zugriff 2026-11-29). Für das Tierwohl zählt also, woher die Milch stammt.
- Bio Suisse schreibt das für Milchprodukte ausdrücklich vor. Allgemein gilt: «Ein Knospe-Produkt ist aus Knospe-Rohstoffen und Knospe-Zutaten hergestellt.» und «Namensgebende Rohstoffe oder Zutaten müssen immer Knospe-Qualität haben.» (Teil III, Kap. 1). Bei Konsummilch (Art. 2.2.2) ist die einzige Zutat in Knospe-Qualität «Milch». Bei Käse (Art. 2.8.4) müssen alle landwirtschaftlichen Zutaten in Knospe-Qualität sein, ausser den Bio-Zutaten auf der Liste und höchstens 5 % nicht biologischer Zutaten (Art. 2.8.6). Dieselbe Regel gilt in Art. 2.7.4, 2.9.5, 2.10.4, 2.11.4 und 2.12.4 für die übrigen Milchprodukte. Quelle: Bio Suisse Richtlinien 2026 (Link oben), Zugriff 2026-11-29.

Einschränkungen:
- Ziegen-, Schaf- und Büffelmilch: Die STS-Bewertung gilt nur für Kühe und ist nicht übertragbar.
- Für IP-SUISSE Wiesenmilch, KAGfreiland und Demeter habe ich die Regeln für Milchprodukte nicht geprüft. Die Übertragung ist plausibel, weil diese Labels Hofstandards sind, aber für diese Labels nicht belegt.
- Herkunfts- und Sortenzeichen ohne Haltungsvorgaben über dem Gesetz (z. B. AOP-Käse, «Schweizer Milch») gelten als «CH-Gesetzgebung» (Milch: Unbefriedigend, 39) oder höchstens als Suisse Garantie (Ausreichend, 38), falls das Zeichen getragen wird. Das ist meine Ableitung, keine STS-Aussage.
- Gemischte Produkte (z. B. Fruchtjoghurt mit Rahm aus anderer Quelle): Nach Bio-Suisse-Regeln ist das bei Knospe ausgeschlossen, bei anderen Labels nicht geprüft.

### 4.2 Fleischwaren (Wurst, Aufschnitt, Schinken)

Entscheid: **Übertragbar pro Tierart, wenn das Label auf der Packung für das Fleisch gilt. Bei Mischprodukten zählt der schlechteste Wert der enthaltenen Tierarten.**

Begründung:
- Die STS-Werte gelten pro Tierart (Rind, Kalb, Schwein, Poulet). Ein Cervelat aus Rind und Schwein unter Knospe hat also zwei relevante Werte (Rind: Gut, 22; Schwein: Gut, 17).
- Bio Suisse, Fleischerzeugnisse (Teil III, Art. 4.2.2): Alle landwirtschaftlichen Zutaten müssen Knospe-Qualität haben, ausser einer kurzen Liste von Bio-Zutaten (Laktose, Kaseinate, Gelatine, Rindsbouillon usw., Art. 4.2.3). Nicht biologische Zutaten: «Keine» (Art. 4.2.4). Schlachttiere brauchen eine Knospe-Tierverkehrsvignette (Art. 4.1.2), und Transporte müssen die STS-Transportrichtlinie erfüllen (Art. 4.1.1). Quelle: Bio Suisse Richtlinien 2026 (Link oben), Zugriff 2026-11-29.
- STS ordnet auf der Labelseite von Silvestri ausdrücklich «Fleisch- und Wurstwaren von Rind, Kalb und Schwein» dem Label zu: https://sts-label-kompass.ch/label/silvestri-weiderind/ (Zugriff 2026-11-29).

Einschränkungen:
- Für IP-SUISSE und Coop Naturafarm habe ich keine öffentliche Regel gefunden, welcher Anteil des Fleischs in Wurstwaren vom Label stammen muss. Für diese Labels ist die Übertragung unbelegt.
- Wurstwaren ohne Label enthalten oft Importfleisch oder Fleisch unbekannter Herkunft. Ohne Label gilt «CH-Gesetzgebung» (bei Schweizer Herkunft) oder «Weltweit ohne geprüfte Standards».
- Wursthüllen (Naturdarm) und Zutaten wie Gelatine stammen oft von anderen Tieren als das Hauptfleisch. Bei Knospe müssen sie Bio sein, bei anderen Labels ist das nicht geregelt. Die App sollte das vernachlässigen oder als Hinweis zeigen.

## 5. Was ich nicht prüfen konnte

- Den Inhalt der STS-Medienmitteilung zum Label-Kompass (PDF lieferte HTTP 404).
- Ob STS die neuen Stufen den alten (TOP/OK/UNCOOL/NO GO) gleichsetzt.
- Die Gleichsetzung von «Lidl Cura Porc» mit «Terra Natura» und von «IP-Suisse Freilandpoulet» mit «IP-SUISSE BTS und Weidegang».
- Ob es eine neuere Coop-Tierwohlmatrix als 2023 gibt.
- Die Sternvergabe im Migros M-Check (Seite lieferte HTTP 403).
- Die CIWF-Seite zu Fisch-Zertifizierungen (HTTP 429).
- Die Regeln für verarbeitete Produkte bei IP-SUISSE, KAGfreiland, Demeter und Coop Naturafarm.
- Eine Tierwohl-Bewertung für Ziege, Kaninchen, Wild und Honig: nicht gefunden.
