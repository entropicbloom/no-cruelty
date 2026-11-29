# Mayonnaise: Eier nach Shop (abgerufen 2026-11-29)

Daten: `store-mayonnaise.json`, 27 Einträge (Migros 7, Coop 9, Aldi 5, Lidl 3, Denner 3). Vegane Mayonnaise ist nicht erfasst.

Zusätzlich zum geforderten Schema hat jeder Eintrag das Feld `eggHousing` (Freiland, Boden, Bio, unbekannt). Viele Quellen nennen die Haltung, aber nicht das Land der Eier. Diese Einträge stehen bei `eggStandard` auf «unbekannt», damit kein Land erfunden wird. `eggHousing` hält fest, was belegt ist.

## Methode

- Herstellerseiten thomy.ch (Produktliste, Produktseiten, PLANETHOMY) direkt gelesen.
- migros.ch und coop.ch antworteten mit 403, m-classic.migros.ch und produkte.migros.ch waren nicht erreichbar. Für diese Shops stammen die Angaben aus Suchergebnissen mit Domain-Filter (Snippets der Produktseiten), aus Open Food Facts (Abfrage per Barcode), Codecheck und Migipedia.
- aldi-suisse.ch und sortiment.lidl.ch liessen sich lesen, zeigen aber keine Zutatenlisten. Die Sortimente stammen von dort, die Eierangaben aus Open Food Facts und Codecheck.
- denner.ch: Produktseiten lieferten 404; Sortiment aus Such-Snippets.
- Zwei technische Datenblätter des Grossisten Pomona (Schweiz) als PDF ausgewertet.
- Ein Eierstandard ist nur gesetzt, wenn eine Quelle ihn nennt. Open Food Facts und Codecheck sind von Nutzern erfasst und haben weniger Gewicht als Händler- oder Herstellerseiten.

## Ergebnisse pro Shop

### Migros
- **Thomy** (Mayonnaise à la Française, Thomynaise Light/Extra Light, Varianten): Thomy schreibt «Eier aus kontrollierter Freilandhaltung». Das Land nennt Thomy nicht. Darum `unbekannt`, Haltung Freiland. Der bestehende Katalogeintrag (floor EU Gesetzgebung) ist damit nicht widerlegt. Ist die EU-Herkunft belegt, wäre EU Freilandhaltung (38) passend.
- **Thomy Bio Mayo**: thomy.ch sagt, alle Zutaten erfüllen die Knospe-Auflagen. Darum `Knospe`, Land der Eier nicht genannt.
- **Migros Bio Mayonnaise**: Eigelb aus Freilandhaltung, «aus ausländischer Bio-Produktion», FR-BIO-01. Darum `EU-Bio`, passend zum bestehenden Eintrag.
- **Migros Mayo / M-Classic** (mit Zitrone, Original): Eigelb aus Freilandhaltung, hergestellt in der Schweiz oder Frankreich. Land der Eier fehlt, darum `unbekannt`.
- **M-Budget Mayonnaise**: Eigelb aus Bodenhaltung (Open Food Facts), Land fehlt, darum `unbekannt`.
- **Migros Bio Tartare**: Freiland, Schweizer Bio-Zertifizierer, Knospe nicht genannt, darum `unbekannt`.
- **Hugo Reitzel Schweizer Mayonnaise**: siehe Coop. Bei Migros nur über Migipedia belegt.

### Coop
- **Thomy** (viele Formate, Squeeze-Flasche aus Polen): wie bei Migros, Freiland ohne Land.
- **Thomy Bio Mayo**: `Knospe`.
- **Naturaplan Bio Mayonnaise**: Knospe, Eigelb «Schweiz, Europa». Darum `Knospe`.
- **Coop Mayonnaise 265 g und Mayo -50% Fett**: Eigelb aus Bodenhaltung aus den Niederlanden, Belgien und Deutschland. Darum `EU Boden`. Ob die Linie Qualité & Prix heisst, ist nicht bestätigt.
- **Prix Garantie Mayonnaise**: Bodenhaltung, Niederlande, Belgien, Deutschland. Darum `EU Boden`. Ein zweites Snippet nannte Freiland, darum Konfidenz medium.
- **Hugo Reitzel Schweizer Mayonnaise**: Coop-Snippet nennt Eier aus Freilandhaltung, das Pomona-Datenblatt «jaune d'œufs suisse (œufs d'élevage en plein air)». Darum `CH Freiland`, der einzige belegte Fall von Schweizer Freilandeiern.
- **Betty Bossi**: Keine reine Mayonnaise gefunden. Die Curry Sauce hat Freilandeier aus Europa (`EU Freiland`). Die Cocktail-Sauce im Gemüse-&-Dip-Set hat Bodenhaltung aus der Schweiz und Europa. Die Linie ist uneinheitlich.
- **Heinz** (Freiland ohne Land) und **Hellmann's** (keine Angabe): `unbekannt`.

### Aldi Suisse
- **Thomy** (französische Art, Thomynaise): wie oben.
- **Le Gusto Mayonnaise Light**: Bodenhaltung laut Codecheck und Open Food Facts. Für Classic fehlt eine Angabe. Land fehlt bei beiden, darum `unbekannt`.
- **Le Gusto Mayonnaise-Spezialitäten** (Thunfisch, Tartare, Knoblauch, Senf): keine Angabe.
- **BIO Mayonnaise**: Die Produktseite zeigt das EU-Bio-Logo und keine Knospe. Darum `EU-Bio`.
- **Heinz Feinkostsaucen**: keine Angabe. Dass sie Mayonnaise-basiert sind, ist aus dem Namen geschlossen.

### Lidl Schweiz
- **Thomy** (Mayonnaise, Mayonnaise Senf): wie oben.
- **Kania Mayonnaise classic/light, Squeezer**: keine Angabe auf sortiment.lidl.ch.
- **Kania Mayonnaise-Spezialitäten**: Die Knoblauch-Sorte nennt Freilandeier und «Produit en Suisse» (Open Food Facts, Text per OCR erfasst). Das Land der Eier fehlt.

### Denner
- **Thomy** (à la française, mit Senf): wie oben.
- **Denner Mayonnaise 265 g und Light**: keine Angabe zur Haltung.
- **Hero Saucen** (Tartare, Cocktail, Knoblauch, Curry): keine Angabe.

## Nicht bestätigt

1. **Herkunft der Thomy-Eier.** Das ist für die Bewertung am wichtigsten, weil Thomy in allen fünf Shops steht. Belegt ist nur Freilandhaltung. Eine Migipedia-Antwort aus der Community spricht von mehreren europäischen Ländern, ein österreichisches Gastro-Datenblatt (anderes Produkt) von «EU und Nicht-EU». Keine der beiden Quellen gilt für das Schweizer Produkt. M-Infoline schrieb vor etwa vier Jahren, die Freiland-Deklaration sei wegen Vogelgrippe-Stallpflicht angepasst worden.
2. **Eigenmarken von Aldi, Lidl und Denner:** Für Le Gusto Classic, Kania classic/light und Denner Mayonnaise gibt es keine Angabe zu den Eiern. Das muss auf der Packung geprüft werden.
3. **Aktuelle Verfügbarkeit:** Snippets und Open-Food-Facts-Einträge können alte Packungen zeigen. Besonders unsicher sind M-Budget Mayonnaise, M-Classic-Varianten (Migipedia meldet eine als nicht mehr erhältlich) und Hugo Reitzel bei Migros.
4. **Widersprüche:** Prix Garantie (Boden oder Freiland), Naturaplan (6 % oder 7 % Eigelb) und Le Gusto Light (OFF-Name «mit Freilandeiern», Zutaten «élevage au sol»).
5. **Qualité & Prix:** Keine Mayonnaise unter diesem Namen gefunden. Die Coop-Mayonnaise 265 g ist möglicherweise diese Linie.
6. **Hellmann's** wird bei Coop geführt. Zu den Eiern wurde keine Angabe gefunden.
