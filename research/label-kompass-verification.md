# Verifikation label-kompass-2026-11.json gegen sts-label-kompass.ch

Geprüft am 2026-11-29 durch Abruf der Live-Seiten (curl, deutsche Version). Geprüfte Datei: `research/label-kompass-2026-11.json` (66 Einträge).

## Ergebnis in Kürze

- 66 von 66 Einträgen CORRECT (Labelname, Note und Punkte stimmen mit der jeweiligen Produktseite überein, alle URLs liefern HTTP 200 ohne Weiterleitung).
- 0 WRONG, 0 COULD NOT CHECK.
- Keine fehlenden Einträge: Die Website führt genau 66 Label-Produkte in 6 Produkttypen und 21 Labels; alle sind in der Datei.
- Die Website nennt keine Punkteschwellen für die Notenstufen.
- Die Website äussert sich nicht zu Detailhändler-Eigenmarken wie Naturaplan, Migros Bio, M-Budget oder Prix Garantie.

## Was "points" bedeutet

Auf jeder Produktseite steht unter der Note der Satz "Noch N Punkte bis zur Bestwertung". Der Wert `points` in der Datei ist dieses N. Laut Methodik gilt: "Je kleiner die Zahl, desto besser." 0 bedeutet, alle STS-Anforderungen sind erfüllt.
Quelle: https://sts-label-kompass.ch/ueber-sts-label-kompass/methodik/

## Prüfung pro Eintrag

Spalte "Seite" = Produkttitel, Note und Punkte, wie sie auf der Produktseite stehen. Der Produkttitel auf der Seite trägt jeweils den Produkttyp als Präfix (z. B. "Milch Demeter"); der Labelteil stimmt in allen Fällen exakt mit `label` in der Datei überein.

| # | Kategorie | Label (Datei) | Note | Punkte | Seite (Titel, Note, Punkte) | Ergebnis | URL |
|---|---|---|---|---|---|---|---|
| 0 | beef | Silvestri Weiderind | Sehr gut | 11 | Rindfleisch Silvestri Weiderind, Sehr gut, 11 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-silvestri-weiderind/ |
| 1 | pork | Silvestri Alpschwein | Sehr gut | 12 | Schweinefleisch Silvestri Alpschwein, Sehr gut, 12 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-silvestri-alpschwein/ |
| 2 | pork | Coop Naturafarm | Gut | 23 | Schweinefleisch Coop Naturafarm, Gut, 23 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-coop-naturafarm/ |
| 3 | milk | Weltweit ohne geprüfte Standards | Unbefriedigend | 51 | Milch Weltweit ohne geprüfte Standards, Unbefriedigend, 51 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-weltweit-ohne-gepruefte-standards/ |
| 4 | eggs | Weltweit ohne geprüfte Standards | Unbefriedigend | 54 | Hühnereier Weltweit ohne geprüfte Standards, Unbefriedigend, 54 | CORRECT | https://sts-label-kompass.ch/label-produkt/huehnereier-weltweit-ohne-gepruefte-standards/ |
| 5 | pork | Weltweit ohne geprüfte Standards | Unbefriedigend | 51 | Schweinefleisch Weltweit ohne geprüfte Standards, Unbefriedigend, 51 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-weltweit-ohne-gepruefte-standards/ |
| 6 | veal | Weltweit ohne geprüfte Standards | Unbefriedigend | 51 | Kalbfleisch Weltweit ohne geprüfte Standards, Unbefriedigend, 51 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-weltweit-ohne-gepruefte-standards/ |
| 7 | beef | Silvestri Weiderind Bio | Sehr gut | 11 | Rindfleisch Silvestri Weiderind Bio, Sehr gut, 11 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-silvestri-weiderind-bio/ |
| 8 | beef | Weltweit ohne geprüfte Standards | Unbefriedigend | 51 | Rindfleisch Weltweit ohne geprüfte Standards, Unbefriedigend, 51 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-weltweit-ohne-gepruefte-standards/ |
| 9 | chicken | Weltweit ohne geprüfte Standards | Unbefriedigend | 54 | Pouletfleisch Weltweit ohne geprüfte Standards, Unbefriedigend, 54 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-weltweit-ohne-gepruefte-standards/ |
| 10 | milk | Demeter | Gut | 16 | Milch Demeter, Gut, 16 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-demeter/ |
| 11 | milk | KAGfreiland | Sehr gut | 13 | Milch KAGfreiland, Sehr gut, 13 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-kag-freiland/ |
| 12 | milk | Knospe (Bio-Suisse) | Gut | 19 | Milch Knospe (Bio-Suisse), Gut, 19 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-knospe-bio-suisse/ |
| 13 | milk | IP-Suisse Wiesenmilch | Gut | 18 | Milch IP-Suisse Wiesenmilch, Gut, 18 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-ip-suisse/ |
| 14 | milk | BTS + RAUS (CH-Tierwohlprogramm) | Gut | 23 | Milch BTS + RAUS (CH-Tierwohlprogramm), Gut, 23 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-bts-raus-ch-tierwohlprogramm/ |
| 15 | milk | Suisse Garantie | Ausreichend | 38 | Milch Suisse Garantie, Ausreichend, 38 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-suisse-garantie/ |
| 16 | milk | CH-Gesetzgebung | Unbefriedigend | 39 | Milch CH-Gesetzgebung, Unbefriedigend, 39 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-ch-gesetzgebung/ |
| 17 | milk | EU Gesetzgebung | Unbefriedigend | 47 | Milch EU Gesetzgebung, Unbefriedigend, 47 | CORRECT | https://sts-label-kompass.ch/label-produkt/milch-eu-gesetzgebung/ |
| 18 | chicken | Coop Naturafarm | Sehr gut | 8 | Pouletfleisch Coop Naturafarm, Sehr gut, 8 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-coop-naturafarm/ |
| 19 | chicken | Demeter | Sehr gut | 6 | Pouletfleisch Demeter, Sehr gut, 6 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-demeter/ |
| 20 | chicken | KAGfreiland | Sehr gut | 7 | Pouletfleisch KAGfreiland, Sehr gut, 7 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-kag-freiland/ |
| 21 | chicken | Knospe (Bio-Suisse) | Sehr gut | 8 | Pouletfleisch Knospe (Bio-Suisse), Sehr gut, 8 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-knospe-bio-suisse/ |
| 22 | chicken | IP-Suisse Freilandpoulet | Gut | 19 | Pouletfleisch IP-Suisse Freilandpoulet, Gut, 19 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-ip-suisse-freilandpoulet/ |
| 23 | chicken | BTS + RAUS (CH-Tierwohlprogramm) | Ausreichend | 26 | Pouletfleisch BTS + RAUS (CH-Tierwohlprogramm), Ausreichend, 26 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-bts-raus-ch-tierwohlprogramm/ |
| 24 | chicken | CH-Gesetzgebung | Unbefriedigend | 42 | Pouletfleisch CH-Gesetzgebung, Unbefriedigend, 42 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-ch-gesetzgebung/ |
| 25 | chicken | EU Gesetzgebung | Unbefriedigend | 51 | Pouletfleisch EU Gesetzgebung, Unbefriedigend, 51 | CORRECT | https://sts-label-kompass.ch/label-produkt/pouletfleisch-eu-gesetzgebung/ |
| 26 | veal | Silvestri Milchkalb | Gut | 18 | Kalbfleisch Silvestri Milchkalb, Gut, 18 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-silvestri-milchkalb/ |
| 27 | veal | Natura-Veal | Sehr gut | 11 | Kalbfleisch Natura-Veal, Sehr gut, 11 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-natura-veal/ |
| 28 | veal | KAGfreiland | Sehr gut | 11 | Kalbfleisch KAGfreiland, Sehr gut, 11 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-kag-freiland/ |
| 29 | veal | Demeter | Gut | 20 | Kalbfleisch Demeter, Gut, 20 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-demeter/ |
| 30 | veal | Knospe (Bio-Suisse) | Gut | 22 | Kalbfleisch Knospe (Bio-Suisse), Gut, 22 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-knospe-bio-suisse/ |
| 31 | veal | IP-Suisse | Gut | 23 | Kalbfleisch IP-Suisse, Gut, 23 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-ip-suisse/ |
| 32 | veal | BTS + RAUS (CH-Tierwohlprogramm) | Ausreichend | 32 | Kalbfleisch BTS + RAUS (CH-Tierwohlprogramm), Ausreichend, 32 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-bts-raus-ch-tierwohlprogramm/ |
| 33 | veal | Suisse Garantie | Ausreichend | 36 | Kalbfleisch Suisse Garantie, Ausreichend, 36 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-suisse-garantie/ |
| 34 | veal | CH-Gesetzgebung | Ausreichend | 36 | Kalbfleisch CH-Gesetzgebung, Ausreichend, 36 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-ch-gesetzgebung/ |
| 35 | veal | EU Gesetzgebung | Unbefriedigend | 45 | Kalbfleisch EU Gesetzgebung, Unbefriedigend, 45 | CORRECT | https://sts-label-kompass.ch/label-produkt/kalbfleisch-eu-gesetzgebung/ |
| 36 | eggs | Coop Naturafarm | Sehr gut | 13 | Hühnereier Coop Naturafarm, Sehr gut, 13 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-coop-naturafarm/ |
| 37 | eggs | Demeter (Hahn im Glück) | Sehr gut | 8 | Hühnereier Demeter (Hahn im Glück), Sehr gut, 8 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-demeter/ |
| 38 | eggs | KAGfreiland | Sehr gut | 5 | Hühnereier KAGfreiland, Sehr gut, 5 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-kag-freiland/ |
| 39 | eggs | Knospe (Bio-Suisse) | Sehr gut | 6 | Hühnereier Knospe (Bio-Suisse), Sehr gut, 6 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-knospe-bio-suisse/ |
| 40 | eggs | IP-Suisse | Gut | 21 | Hühnereier IP-Suisse, Gut, 21 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-ip-suisse/ |
| 41 | eggs | BTS + RAUS (CH-Tierwohlprogramm) | Ausreichend | 29 | Hühnereier BTS + RAUS (CH-Tierwohlprogramm), Ausreichend, 29 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-bts-raus-ch-tierwohlprogramm/ |
| 42 | eggs | Suisse Garantie Freilandhaltung | Ausreichend | 26 | Hühnereier Suisse Garantie Freilandhaltung, Ausreichend, 26 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-suisse-garantie-freilandhaltung/ |
| 43 | eggs | Suisse Garantie Bodenhaltung | Ausreichend | 34 | Hühnereier Suisse Garantie Bodenhaltung, Ausreichend, 34 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-suisse-garantie-bodenhaltung/ |
| 44 | eggs | CH-Gesetzgebung | Unbefriedigend | 40 | Hühnereier CH-Gesetzgebung, Unbefriedigend, 40 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-ch-gesetzgebung/ |
| 45 | eggs | EU Gesetzgebung | Unbefriedigend | 48 | Hühnereier EU Gesetzgebung, Unbefriedigend, 48 | CORRECT | https://sts-label-kompass.ch/label-produkt/huhnereier-eu-gesetzgebung/ |
| 46 | pork | Lidl Cura Porc | Gut | 21 | Schweinefleisch Lidl Cura Porc, Gut, 21 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-lidl-terra-natura/ |
| 47 | pork | Silvestri Freilandschwein | Sehr gut | 12 | Schweinefleisch Silvestri Freilandschwein, Sehr gut, 12 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-silvestri-freilandschwein/ |
| 48 | pork | Demeter | Gut | 16 | Schweinefleisch Demeter, Gut, 16 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-demeter-schweiz/ |
| 49 | pork | KAGfreiland | Sehr gut | 9 | Schweinefleisch KAGfreiland, Sehr gut, 9 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-kag-freiland/ |
| 50 | pork | Knospe (Bio-Suisse) | Gut | 17 | Schweinefleisch Knospe (Bio-Suisse), Gut, 17 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-knospe-bio-suisse/ |
| 51 | pork | IP-Suisse | Gut | 23 | Schweinefleisch IP-Suisse, Gut, 23 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-ip-suisse/ |
| 52 | pork | BTS + RAUS (CH- Tierwohlprogramm) | Ausreichend | 32 | Schweinefleisch BTS + RAUS (CH- Tierwohlprogramm), Ausreichend, 32 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-bts-raus-ch-tierwohlprogramm/ |
| 53 | pork | Suisse Garantie | Ausreichend | 34 | Schweinefleisch Suisse Garantie, Ausreichend, 34 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-suisse-garantie/ |
| 54 | pork | CH-Gesetzgebung | Ausreichend | 35 | Schweinefleisch CH-Gesetzgebung, Ausreichend, 35 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-ch-gesetzgebung/ |
| 55 | pork | EU Gesetzgebung | Unbefriedigend | 46 | Schweinefleisch EU Gesetzgebung, Unbefriedigend, 46 | CORRECT | https://sts-label-kompass.ch/label-produkt/schweinefleisch-eu-gesetzgebung/ |
| 56 | beef | Natura-Beef-Bio | Sehr gut | 13 | Rindfleisch Natura-Beef-Bio, Sehr gut, 13 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-natura-beef-bio/ |
| 57 | beef | Natura-Beef | Sehr gut | 13 | Rindfleisch Natura-Beef, Sehr gut, 13 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-natura-beef/ |
| 58 | beef | Demeter | Gut | 20 | Rindfleisch Demeter, Gut, 20 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-demeter/ |
| 59 | beef | KAGfreiland | Sehr gut | 8 | Rindfleisch KAGfreiland, Sehr gut, 8 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-kag-freiland/ |
| 60 | beef | Knospe (Bio-Suisse) | Gut | 22 | Rindfleisch Knospe (Bio-Suisse), Gut, 22 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-knospe-bio-suisse/ |
| 61 | beef | IP-Suisse | Gut | 22 | Rindfleisch IP-Suisse, Gut, 22 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-ip-suisse/ |
| 62 | beef | BTS + RAUS (CH-Tierwohlprogramm) | Ausreichend | 29 | Rindfleisch BTS + RAUS (CH-Tierwohlprogramm), Ausreichend, 29 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-bts-raus-ch-tierwohlprogramm/ |
| 63 | beef | Suisse Garantie | Ausreichend | 36 | Rindfleisch Suisse Garantie, Ausreichend, 36 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-suisse-garantie/ |
| 64 | beef | CH-Gesetzgebung | Ausreichend | 36 | Rindfleisch CH-Gesetzgebung, Ausreichend, 36 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-ch-gesetzgebung/ |
| 65 | beef | EU Gesetzgebung | Unbefriedigend | 47 | Rindfleisch EU Gesetzgebung, Unbefriedigend, 47 | CORRECT | https://sts-label-kompass.ch/label-produkt/rindfleisch-eu-gesetzgebung/ |

### Anmerkungen zu einzelnen Einträgen

- #46 Schweinefleisch "Lidl Cura Porc": Werte korrekt. Die URL enthält den alten Slug `schweinefleisch-lidl-terra-natura`, die Seite heisst aber "Schweinefleisch Lidl Cura Porc"; die zugehörige Labelseite ist https://sts-label-kompass.ch/label/lidl-cura-porc/ ("Cura Porc ist das Tierhaltungslabel von Lidl Schweiz"). Die Empfehlungsseite des STS verwendet weiterhin den alten Namen "Lidl Terra Natura" (https://sts-label-kompass.ch/empfehlungen-tierschutzsicht/). Die Inkonsistenz liegt auf der STS-Seite, nicht in der Datei.
- #52 Schweinefleisch "BTS + RAUS (CH- Tierwohlprogramm)": Das Leerzeichen nach "CH-" steht so auch auf der Website (Tippfehler bei STS). Für die App eventuell auf die Schreibweise der anderen Produkttypen vereinheitlichen.
- #22 Poulet "IP-Suisse Freilandpoulet" und #46 "Lidl Cura Porc" sind in der Datei mit `matchUncertain: true` markiert. Das betrifft nur die Zuordnung zu einem alten EMH-Labelnamen (`oldEmhLabel`), nicht die Live-Werte; die Live-Werte stimmen. Die Zuordnung zu den alten Namen habe ich nicht geprüft.
- Inhaltlicher Widerspruch auf der STS-Website: Die Empfehlungsseite schreibt "In unserer Bewertung schneidet Silvestri Freilandschweine am besten ab, gefolgt von KAG Freiland ...". Nach den Punkten ist es umgekehrt: KAGfreiland Schwein 9 Punkte, Silvestri Freilandschwein 12 Punkte. Ebenso nennt die Seite bei Rind "KAG Freiland, gefolgt von Silvestri Weiderind und Bio Weiderind" (8 bzw. 11/11, das passt) und erwähnt Silvestri Alpschwein (12) nicht. Wer in der App Texte der Empfehlungsseite zitiert, sollte das wissen.
  Quelle: https://sts-label-kompass.ch/empfehlungen-tierschutzsicht/

## Vollständigkeit (fehlende Labels oder Produkttypen)

Keine fehlenden Einträge gefunden. Geprüft über drei unabhängige Quellen:

1. Produkt-Sitemap https://sts-label-kompass.ch/sts_label_product-sitemap.xml: 66 URLs. Abgleich mit den 66 URLs der Datei: keine Differenz in beide Richtungen.
2. WordPress-REST-API https://sts-label-kompass.ch/wp-json/wp/v2/sts_label_product: Header `X-WP-Total: 66`; die 66 Links sind identisch mit der Sitemap.
3. Produktsuche https://sts-label-kompass.ch/label-produkt-suchen/: Der Filter bietet genau 6 Produkttypen an (chicken, beef, veal, pork, egg, milk). Die Datei deckt alle 6 ab (beef 13, pork 13, veal 11, chicken 9, eggs 11, milk 9 = 66). Die Seite zeigt ohne Filter nur die erste Seite der Ergebnisse (42 Einträge, Eier/Kalb/Milch/Poulet); Rind und Schwein erscheinen erst über Paginierung bzw. Filter. Die Unterseiten pro Produkttyp sind in https://sts-label-kompass.ch/page-sitemap.xml aufgeführt (poulet-labels, rindfleisch-labels, kalbfleisch-labels, schweinefleisch-labels, eier-label, milch-label).

Labels: Die Label-Sitemap https://sts-label-kompass.ch/sts_label-sitemap.xml listet 21 Labels (BTS + RAUS, CH-Gesetzgebung, Coop Naturafarm, Demeter, EU-Gesetzgebung, IP-Suisse, KAGfreiland, Knospe Bio Suisse, Lidl Cura Porc, Natura-Beef Bio, Natura-Beef, Natura-Veal, Silvestri Alpschwein, Silvestri Freilandschwein, Silvestri Milchkalb, Silvestri Weiderind Bio, Silvestri Weiderind, Suisse Garantie Bodenhaltung, Suisse Garantie Freilandhaltung, Suisse Garantie, Weltweit). Jedes davon kommt in mindestens einem Eintrag der Datei vor. Die Seite https://sts-label-kompass.ch/label-suchen/ zeigt auf der ersten Seite nur 9 davon, der Rest ist paginiert.

Hinweis: Die REST-API kennt einen Post-Typ `sts_retailer` (Detailhändler), er ist aber leer (https://sts-label-kompass.ch/wp-json/wp/v2/sts_retailer liefert `[]`).

## Punkteschwellen für die Notenstufen

Die Methodikseite nennt keine Punkteschwellen. Sie beschreibt nur: bis zu 100 Kriterien pro Tierart in 14 Bereichen, vierstufige Skala pro Kriterium, höhere Gewichtung für wichtige Punkte wie Weidehaltung oder Licht, und die Bedeutung von "Punkte bis zur Bestwertung" (kleiner = besser, 0 = alle Anforderungen erfüllt). Auch die FAQ nennt keine Schwellen.
Quellen: https://sts-label-kompass.ch/ueber-sts-label-kompass/methodik/ und https://sts-label-kompass.ch/ueber-sts-label-kompass/faq/

Verbale Definition der Stufen (Methodikseite): "Sehr gut = Besonders hohe Tierwohlstandards – sehr empfehlenswert; Gut = Gute Tierwohlstandards – empfehlenswert; Ausreichend = Mindestanforderungen erfüllt – bedingt empfehlenswert; Unbefriedigend = Mindestanforderungen nicht erfüllt – davon raten wir ab".
Die FAQ formuliert es anders: "Sehr gut: Hohe Tierwohlstandards; Gut: Überdurchschnittliche Tierwohlstandards; Ausreichend: Erfüllt die gesetzlichen Mindestanforderungen in der Schweiz; Unbefriedigend: Tiefe Tierwohlstandards und mangelnde Transparenz, meist unter gesetzlichen Mindestanforderungen".

Eigene Beobachtung aus den 66 Werten (nicht von STS veröffentlicht, nur aus den Daten abgeleitet): Die Noten überlappen nicht. Sehr gut 5–13, Gut 16–23, Ausreichend 26–38, Unbefriedigend 39–54. Die Daten sind also mit festen Schwellen vereinbar (Grenzen irgendwo bei 14–15, 24–25 und 38/39), belegen aber nicht, dass STS feste Schwellen verwendet. Die App sollte die Note von der Website übernehmen und nicht aus den Punkten berechnen. Auffällig: CH-Gesetzgebung ist bei Rind (36), Kalb (36) und Schwein (35) "Ausreichend", bei Milch (39), Eiern (40) und Poulet (42) "Unbefriedigend", obwohl die FAQ "Ausreichend" als "Erfüllt die gesetzlichen Mindestanforderungen in der Schweiz" definiert.

## Aussagen zu Detailhändler-Eigenmarken

Die Website enthält keine Aussage zu Naturaplan, Migros Bio, M-Budget, Prix Garantie oder anderen Eigenmarken und keine Anleitung, wie Konsumenten solche Marken einordnen sollen. Gesucht habe ich (Begriffe: Naturaplan, Migros, M-Budget, Prix Garantie, Eigenmarke, Detailhändler, Denner, Aldi, Spar, Volg, Manor) in: Startseite, Über uns, Methodik, FAQ, Empfehlungen, den 6 Produkttyp-Seiten, allen 21 Labelseiten und allen 66 Produktseiten.

Gefunden habe ich nur:

- Startseite: "der Label-Kompass des Schweizer Tierschutz STS bewertet Label, Gütesiegel, Eigenmarken, Einzelprodukte und Detailhändlersortimente mit Hauptaugenmerk auf Tierwohl." Bewertet sind aktuell aber nur zwei Händler-Programme: Coop Naturafarm (Poulet, Schwein, Eier) und Lidl Cura Porc (Schwein). Weitere Eigenmarken oder Händlersortimente gibt es auf der Seite nicht.
  Quelle: https://sts-label-kompass.ch/
- Labelseiten Suisse Garantie, Suisse Garantie Freiland, Suisse Garantie Bodenhaltung: Produkte "sind bei den meisten Detailhändlern erhältlich" bzw. "finden sich bei den meisten Detailhändlern".
  Quellen: https://sts-label-kompass.ch/label/suisse-garantie/, https://sts-label-kompass.ch/label/suisse-garantie-freilandhaltung/, https://sts-label-kompass.ch/label/suisse-garantie-bodenhaltung/
- Labelseite Lidl Cura Porc: "im Handel bei Lidl erhältlich".
  Quelle: https://sts-label-kompass.ch/label/lidl-cura-porc/
- Labelseite CH-Gesetzgebung (indirekt relevant für Produkte ohne Tierwohllabel): "Die CH-Gesetzgebung ist kein eigenes Label, sondern die gesetzliche Mindestanforderung ... Entsprechend erfüllen sämtliche Label, welche ausschliesslich Produkte von Schweizer Tieren anbieten die Vorschriften der CH-Gesetzgebung." und "Produkte, welche ausschliesslich auf Grundlage der Schweizer Gesetzgebung produziert werden, können wir bedingt empfehlen. Bitte beachten Sie aber die Detailbewertung der unterschiedlichen Produkte-Gruppen". Das ist keine Aussage über Eigenmarken; wer Eigenmarken ohne Tierwohllabel in der App als "CH-Gesetzgebung" einstuft, tut das auf eigene Verantwortung und sollte es so kennzeichnen.
  Quelle: https://sts-label-kompass.ch/label/ch-gesetzgebung/
- FAQ zu Bio: "Ist Bio immer tierfreundlich? Nicht automatisch. ... Die Anforderungen an das Tierwohl unterscheiden sich je nach Label und Produkt teils deutlich". Kein Bezug auf Naturaplan oder Migros Bio.
  Quelle: https://sts-label-kompass.ch/ueber-sts-label-kompass/faq/

## Nicht geprüft

- Französische und italienische Sprachversion der Website.
- Die Zuordnung `oldEmhLabel` / `matchUncertain` zu den alten EMH-Bezeichnungen.
- Die Detailbewertungen der einzelnen Kriterien auf den Produktseiten (nur Gesamtnote und Punkte geprüft).
- Ob Bewertungen von Eigenmarken auf anderen STS-Seiten ausserhalb von sts-label-kompass.ch (z. B. tierschutz.com) stehen.
