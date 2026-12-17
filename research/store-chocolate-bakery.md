# Schokolade, Süssigkeiten und Backwaren nach Shop (abgerufen 2026-12-17)

Daten: `store-chocolate-bakery.json`, 135 Einträge (Migros 40, Coop 40, Aldi 15, Lidl 25, Denner 15), 214 Packungen mit Name, EAN und Quelle. Stand nach der zweiten Prüfung.

## Methode

- Ein Eintrag je Produkt oder Sortengruppe mit gleichen Fakten. Felder: `sorts` (Sorte für die Unterseiten), `ingredients` (tierische Zutaten mit Tierart, Standard, Herkunft), `producedIn` (Herstellungsland, nur für die Schätzung), `products` (je Packung Name, EAN, URL, was gesehen wurde, Prüfdatum), `replaces` (ältere Sammeleinträge, die wegfallen), `seal` (eigenes Tierwohl-Siegel einer Marke, vom STS nicht bewertet), `noAnimal` (vollständige Zutatenliste ohne tierische Zutat).
- Quellen: Migipedia (Migros), Packungsfotos auf Open Food Facts, sortiment.lidl.ch, denner.ch, aktionis.ch, Herstellerseiten, Suchsnippets von coop.ch und aldi-suisse.ch. Diese beiden Seiten sperren automatische Abrufe und wurden nicht geöffnet; was nur darauf beruht, ist höchstens «medium».
- Ein Standard steht nur, wo Packung oder Produktseite ihn für diese Zutat nennt, sonst «unbekannt». Ein Label mit Mengenausgleich zählt als Schweizer Ware ohne Label. Käse mit geschütztem Ursprung (AOP, DOP) zählt als Milch aus dem Ursprungsland.
- Jeder Eintrag wurde von einem zweiten Agenten gegen die Quellen geprüft; seine Berichte stehen unten.

## Ergebnis

- Standards der Zutaten: unbekannt 128, CH ohne Label 27, Knospe 19, EU-Bio 4, EU ohne Label 4, CH-Bio ohne Knospe 1.
- Vertrauen: 77 high, 48 medium, 10 low.

## Zweite Prüfung (2026-12-17)

Ergebnis: 131 Zeilen, 36 ersetzt, 0 gestrichen, 4 ergänzt, jetzt 135. `apply_check.py`: 0 BAD, 2 CHECK (zwei EAN nicht im Auszug, beide schon in `out/`).

### Geprüft
- Alle 42 Zeilen mit bekanntem Standard, an Packungsfoto, Hersteller- oder Ladenseite.
- 71 der 89 Zeilen nur mit «unbekannt» am Packungsfoto. 2 falsch: Silser Buttergipfeli (Coop, «beurre 20% (Suisse)») und Duc de Cœur Madeleines (Lidl, Butterfett «alkuperä: EU»). Bei den übrigen 18 nur Text oder Ladenseite, kein Foto angesehen.
- Alle gesetzten `producedIn`; leere nur dort, wo Milch im Spiel und die Schweiz wahrscheinlich ist.

### Korrigiert
- Knospe: bei Naturaplan Brioche, Meringues und Bio Buttergipfeli auf der Packung belegt, nicht mehr nur über Open Food Facts.
- Cailler (3 Läden): bleibt CH ohne Label. IP-SUISSE gilt auf den Packungen 2024 bis 2026 nur als Massenbilanz.
- Haribo Happy Easter (Coop) und Color-Rado (Denner): Tierart der Gelatine nicht belegt, Haribo Schweiz nennt Schwein nur für Goldbären und Quaxi.
- `producedIn` gelöscht: Toblerone (Migros, Lidl), Crêpes Mix (Migros), Lindt Les Grandes (Denner).
- `producedIn` fehlte, obwohl belegt: 11 Zeilen Schweiz (Frey Weisse Schokolade, M-Budget, Spitzbuben, Petit Beurre mit Milchschokolade, Engadiner Nusstorte, San Antonio, Halba, Lebkuchen Sankt Nikolaus, Saveurs Suisses, Bärli-Biber bei Lidl und Denner), dazu Alnatura Butterkeks (Deutschland), Coop Panettone und Naturaplan Meringues (Schweiz), Madeleines Lidl (Frankreich).
- Migros Bio Milchschokolade: Osterei (mit Knospe) von der Tafel (ohne) getrennt.

### Bleibt unsicher
- Verkauf bei Coop nur durch alte Einträge belegt: Cailler (2022), Haribo (2021).
- Alte Packungsfotos (2022, 2023): Meringues, Silser und Bio Buttergipfeli. Madeleines Lidl: Packung für Finnland.
- Saveurs Suisses (Aldi): «Schweizer Alpenmilchschokolade», Zutatenliste nicht gesehen, Milch bleibt unbekannt.
- Lidl Butterzopf: Schweiz nur aus der Lidl-Rubrik «Qualité Suisse». Wernli: Schweizer Butter laut HUG allgemein, nicht pro Sorte.
- Kein Herstellungsland auf den Fotos: Bündner Nusstorte, Bärentatzen (Coop), Milchbrötchen, Japonais (Denner), St. Galler Biber (Migros).

## Aus der ersten Recherche

Notizen vor der zweiten Prüfung. Wo sie ihr widersprechen, gilt die zweite Prüfung.

### alle fünf Läden

#### Gelatine in bekannten Gummibärchen

- Schwein: Haribo Goldbären und Quaxi (FAQ Haribo Schweiz), klassische Haribo-Produkte für Deutschland (FAQ Haribo Deutschland), Migros Bio Gummibärli, Alnatura Fruchtgummi Himbeer, Prix Garantie Fruchtgummi Frösche, SugarLand Crazy Grapes (Lidl, Packung 2022).
- Rind: halal-zertifizierte Haribo-Produkte, Halal-Linie von Trolli, Bebeto.
- Schwein und Rind, pro Sorte nicht angegeben: Trolli (FAQ Trolli).
- Keine: Katjes, Haribo Pico-Balla, Balla Balla und Lakritz-Schnecken, vegane Sorten von Lidl, Sweet Land (Aldi) und Trolli, einzelne Sorten von Red Band (Stärke).
- Tierart nicht genannt: nimm2 Lachgummi, Maoam, Sugus, Sweet Land (Aldi), Lidl Gummy Bears.
- Marshmallows: Schwein bei Belbake (Lidl), BBQ und Back Family (Aldi). Nicht genannt bei M-Budget.

#### Nicht geprüft

- Aktuelles Sortiment von Coop und Aldi: Die Websites weisen automatische Abfragen ab. Der Laden ist dort durch die Eigenmarke oder das Ladenfeld bei Open Food Facts belegt.
- Migros-Markenseiten belegen die Marke, nicht jeden Artikel.
- Cailler.ch (403) und die FAQ von Lindt (404) waren nicht lesbar. Die Aussage von Cailler zur Milch stammt aus einem Artikel von nau.ch (2018).
- Lidl-Seiten zeigen keine Zutaten. Zeilen nur mit Name und Preis haben confidence `low`.
- Weggelassen, weil die tierische Zutat nicht belegt war: Mr Mallo (Coop), Mallow Cocktail und Brioche-Brötchen (Lidl), Bio Nuss-Nougat-Creme (Aldi). Minor: Rezeptur unklar, neue Sorten ohne Milch.
