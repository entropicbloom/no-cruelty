# Denner: Labels und Eigenmarken nach Kategorie

Stand: 2026-11-29. Daten: `store-denner.json` (62 Einträge).

## Methode

- denner.ch hat keinen vollständigen Online-Katalog. Die Seite zeigt nur Produkte, die in einer "Publikation" stehen: Wochenaktionen, Saisonlisten ("2026 Herbst Fleisch", "Festtagsangebote ... 25") und Dauer-Teilsortimente ("2026 Teilsortiment IP-SUISSE Fleisch", "... Frische-Molke", "Teilsortiment Bio-Produkte", "Teilsortiment Viande Romande").
- Ausgewertet wurden die öffentlichen Seiten (nur GET): über 130 Abfragen der Produktsuche (`/de/search/products?q=...`), die Seite `/de/entdecken/ip-suisse-produkte`, Aktionen, Entdecken-Seiten und 284 Produktseiten. Aus jeder Produktseite wurden Titel, Untertitel (enthält oft das Herkunftsland), Öko-Label-Tags (IP-Suisse, Suisse Garantie, Bio, Bio EU, MSC, ASC) und der Publikationsname gelesen.
- Bei unklaren Fällen wurden Packungsbilder geprüft: Bio-Eier und Emmi Bio-Milch tragen die Bio-Suisse-Knospe, Angus trägt IP-SUISSE, Schweinshackfleisch trägt Suisse Garantie.
- Weitere Quellen: Denner-Nachhaltigkeitsberichte 2022 und 2024 (Swiss Black Angus, IP-SUISSE Poulet, keine Käfigeier, Kaninchen, MSC/ASC-Anteil). Zusätzlich Open Food Facts (Crowd-Daten von bei Denner gescannten Produkten), dort nur mit Konfidenz "low", weil daraus nicht hervorgeht, ob das Produkt heute noch verkauft wird.
- Ein Versuch, die interne Such-API von denner.ch direkt abzufragen, wurde von der Berechtigungsprüfung blockiert und nicht weiterverfolgt.
- "Nicht lieferbar" auf denner.ch heisst nur "nicht online bestellbar", nicht "nicht in der Filiale".

## Zuordnung zu EMH

- EMH bewertet nur beef, veal, pork, chicken, eggs und milk. Käse, Butter und Joghurt wurden über das Milch-Label zugeordnet, Wurstwaren über die Tierart. Truten, Lamm, Wild, Fisch und Eierprodukte haben `emhLabel: null`.
- Suisse Garantie beim Schwein: EMH führt dafür keinen Eintrag. Weil Suisse Garantie beim Schwein dem gesetzlichen Mindeststandard entspricht, wurde es als "CH-Gesetz" eingetragen. Das ist eine abgeleitete Zuordnung.
- Fleisch ohne Label mit Herkunft CH steht als "CH-Gesetz", EU-Herkunft als "EU-Gesetz" (beim Schwein "EU-Gesetzgebung"), Südamerika als "weltweit".

## Labels, die EMH einem anderen Geschäft zuordnet oder gar nicht führt

- **Swiss Black Angus** ist bei EMH ein Label ohne Geschäft im Namen und wird meist mit Migros verbunden. Denner verkauft eine "Finest Beef ANGUS"-Linie mit IP-SUISSE-Logo. Laut Denner-Bericht 2024 sind das Produkte "des Labels Swiss Black Angus" nach IP-SUISSE-Standards. Zugeordnet zu "Swiss Black Angus" (TOP) mit Konfidenz "medium". Das Swiss-Black-Angus-Logo steht nicht auf der Packung. Falls das nicht genügt, wäre "IP-SUISSE" (OK) die vorsichtige Alternative.
- **IP-SUISSE Poulet** passt zu EMH "IP-SUISSE BTS und Weidegang". Laut Denner-Bericht seit Mai 2024 im Sortiment, mit langsamer wachsender Rasse und Weidegang.
- **Nicht bei EMH:** Denner IMPACT (Sterne-Bewertung von Tierwohl und Klima auf Eigenmarken, seit 2022, Methode M-Check der Migros; auf den heutigen Produktseiten nicht mehr zu sehen), MSC, ASC, EU-Bio bei Fisch, AOP/AOC bei Käse.
- **Keine Belege gefunden** für Migros-Linien wie M-Budget, Optigal oder Migros Bio, ebenso wenig für Coop-, Aldi- oder Lidl-Labels. Denners Budget-Linie ist die Eigenmarke "Denner" selbst: mit Suisse Garantie, wenn Schweizer Herkunft, sonst ohne Label und importiert.

## Lücken

- **Rahm:** kein Produkt gefunden, weder Marke noch Label.
- **Quark:** kein Produkt gefunden.
- **Kaninchen:** kein Produkt gefunden, nur die Aussage aus dem Bericht 2022, dass Kaninchen von Betrieben nach Schweizer Tierschutzstandard stammt.
- **Pferd:** nur ein Open-Food-Facts-Eintrag von 2023.
- **Gitzi:** nichts gefunden.
- **Kalb:** kein frisches Schweizer Kalbfleisch mit Label gefunden. Belegt sind nur Kalbsmedaillons aus Belgien/Italien (Aktion) und Kalbscipollata mit Suisse Garantie. Ob Denner IP-SUISSE- oder Suisse-Garantie-Kalbfleisch führt, ist offen.
- **Frisches Schweizer Denner-Poulet und Denner-Joghurts mit Suisse Garantie:** nur über Open Food Facts belegt (low).
- **Eier aus Bodenhaltung:** nur ein älterer Beobachter-Artikel. Ob es eine Bodenhaltungs-Box gibt und welches Label sie trägt, ist ungeklärt.
- **Fisch:** Ob Zucht oder Wildfang, steht nur bei einem Teil der Produkte fest. Viele Fischbelege stammen nur von Open Food Facts.
- **Regionale Sortimente:** "Viande Romande" (Suter, Suisse Garantie) und "Westschweizer Freilandeier" gibt es wahrscheinlich nur in Filialen der Romandie. Das Sortiment kann je nach Filiale abweichen.

## Zweifel und Widersprüche in den Denner-Daten

- Denner Schweinshackfleisch: Untertitel "Deutschland", die Packung zeigt aber Suisse Garantie. Vermutlich ein Datenfehler.
- Denner Vollmilch hochpasteurisiert (1003153) ist auf der Seite mit "IP-Suisse" getaggt, das Packungsbild zeigt nur Suisse Garantie. Daneben gibt es einen eigenen Artikel "Denner Vollmilch IP-Suisse Past" (1003914).
- IP-SUISSE Schweinsbraten trägt im Namen und auf der Packung IP-SUISSE, ist auf der Seite aber mit Suisse Garantie getaggt.
- "Swiss Black Angus Salami am Stück IP-SUISSE" hat auf der Seite kein Label-Tag, das IP-SUISSE-Logo ist aber auf der Packung.
- Produkte aus "Festtagsangebote ... 25" (Lamm, Argentine Beef, Rindsfiletmedaillon Irland, Fondue Chinoise) stammen aus der Festtagssaison 2025. Ob sie im Dezember 2026 wieder angeboten werden, ist nicht bestätigt.
- Fondue Chinoise Pouletfleisch: keine Herkunft angegeben. Die Einstufung als Import ist eine Vermutung.
