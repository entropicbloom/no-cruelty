# Fischmarken, Konserven und gekühlt (abgerufen 2026-11-30)

Daten: `store-fish-brands.json`, 35 Einträge (Migros 15, Coop 8, Aldi 4, Lidl 4, Denner 4), Stand nach der zweiten Prüfung. Eingebaut in «Fisch und Meeresfrüchte» als Einträge ohne Bewertung (`_fish_brand_entry` in `scripts/corrections.py`).

## Methode

- Ein Hilfsagent: Herstellermarken (Rio Mare, Petit Navire, Saupiquet, Albo, Marie Elisabeth, Ramirez, Serrats, Rizzoli, Italiamo) und Eigenmarken-Konserven, die in der App fehlten. Felder: Art, Wildfang oder Zucht, Fanggebiet, Fangmethode, Zertifikate, Beschaffungsregel der Marke und des Händlers.
- Für Wildfisch gibt es keine Tierwohl-Bewertung. Die App zeigt die Angaben als Notiz mit Quellen.
- Beschaffungsregeln: Bolton (Rio Mare, Saupiquet) seit 2017 mit WWF, 2024 99,7 % des Gelbflossen- und Skipjack-Thuns aus MSC-Fischereien oder FIPs, Ziel 100 % MSC für Rio Mare bis 2030. Thai Union (Petit Navire): 99 % des Thunfischs aus MSC, MSC-Bewertung oder FIP (Bericht 2025).
- Ersetzt: die allgemeinen Einträge M-Classic MSC Thon (Migros), Denner MSC Thon und Aldi «Wildfisch ohne Label» (mehrere Almare-Konserven tragen laut aldi-suisse.ch MSC). Nicht übernommen: zwei Lidl-Einträge, die den bestehenden MSC-Eintrag nur bestätigen, eine abgelaufene Denner-Aktion (Rio Mare Insalatissime) und eine Aldi-Aktion.

## Zweite Prüfung (2026-11-30)

Ein zweiter Agent hat 42 EANs über Open Food Facts, aldi-suisse.ch, sortiment.lidl.ch, denner.ch und die Markenseiten geprüft. Korrigiert:

- Lidl Italiamo Miesmuscheln: ASC und MSC laut Produktseite; ob Zucht oder Wildfang, ist offen.
- Coop MSC Thunfisch geräuchert: Fangmethode wörtlich, Aussage zu Fischsammlern (FAD) gestrichen.
- Coop MSC Thunfisch rosa: «Haken und Langleinen» ist die amtliche Kategorie nach VO (EU) 1379/2013 Anhang III, kein Widerspruch zu Handleinen.
- Aldi: Fisch-Einkaufspolitik Stand November 2024 (MSC oder GSSI, FIP, ISSF für Thunfisch; Zucht ASC, BAP, GLOBALG.A.P., Bio).
- Petit Navire (Migros): falscher Link und französische Packung entfernt; M-Classic Sardellen: Mimare-Packung zum Mimare-Eintrag verschoben.
- Migros Makrelen und Rizzoli: Packungen mit und ohne MSC, daher kein Zertifikat eingetragen. Albo in Thon blanc (MSC) und Sardinen getrennt.

Nicht geprüft: coop.ch- und migros.ch-Seiten direkt (403), das Aldi-PDF, ob Rio Mare, Albo, Saupiquet, Serrats, Rizzoli und Marie Elisabeth noch geführt werden.
