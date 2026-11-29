# Lidl Schweiz – label inventory (accessed 2026-11-29)

Data: `store-lidl.json` (60 entries). EMH reference: `emh-snapshot-2026-05.json`.

## Method

- **Permanent range:** sortiment.lidl.ch (Magento). I crawled every listing page for Fleisch (Rind, Schwein, Lamm, Wurst & Aufschnitt), Fisch, Milchprodukte & Eier (Milch, Butter, Joghurt/Quark, Käse, Eier), Butter/Margarine, Tiefkühl Fleisch & Fisch, Pasta and the Qualité Suisse tag. That gave 784 product pages. The product pages carry only a name, a short description field and images. The description field contains "Cura Porc", "Terra Natura", "Import" or "Freilandhaltung" on some items. I also downloaded about 470 pack shots and read the labels on about 80 of them (meat, eggs, milk, butter, yogurt, cheese, fish, pasta).
- **Weekly and seasonal offers:** www.lidl.ch product pages, plus the flyer JSON from the Schwarz leaflets API (KW48, KW49, Advent, Festliche Spezialitäten, regional). These show "Herkunft: …".
- **Lidl's own label definitions:** gesagt-getan.lidl.ch (Cura Porc, Terra Natura, Bio Organic, Bio Weiderind, Schweizer Milch) and the lidl.ch Qualité Suisse page.

## Key findings

- **Lidl's own labels:**
  - **Bio Weiderind** (beef): now printed under Qualité Suisse. The older pack shows Bio Organic Weiderind and the Silvestri Bio-Weiderind logo.
  - **Cura Porc** (pork): the former Terra Natura pork programme, renamed in Feb 2026. EMH still lists it as "Terra Natura".
  - **Terra Natura** (eggs, milk, cream, some cheese): IP-SUISSE.
  - **Bio Organic / Qualité Suisse Bio** (Swiss items): Bio Suisse rules.
  - **Carnesi** (import meat): Uruguay beef, chicken from Germany and Austria, turkey from Germany.
  - **Milbona** (dairy): mostly import, plus Swiss Bio items.
  - **Qualité Suisse:** an origin brand only (≥80% Swiss raw material), with no welfare standard.
- **STS Tierwohl-Rating (A–D) on packs:**

  | Line | Rating |
  |---|---|
  | Bio Weiderind | A |
  | Bio Pic-Nic eggs | A |
  | Terra Natura pork | B |
  | Terra Natura eggs | B |
  | Import free-range eggs | B |
  | Carnesi Black Angus | C |

  The rating could serve as a cross-check. The Lidl story page about it is deactivated, so it is unclear whether new packs still carry it.
- **Lidl labels in EMH under another name:**
  - Cura Porc is listed as "Terra Natura" (pork).
  - Bio Weiderind is listed as "Bio Organic Weiderind", and also overlaps with "Silvestri Bio-Weiderind" (TOP 7 vs 11).
  - The Terra Natura dairy line is presumably "IP-SUISSE Wiesenmilch". The pack only says "IP-SUISSE mit Mengenausgleich", so this mapping is unconfirmed.
- **Not in EMH:** Henne & Hahn (bio eggs, rooster rearing), "ohne Kükentöten" (import eggs), swissmilk green (Die Butter), MSC/ASC (fish), and anything for turkey, lamb, goose/duck or charcuterie.
- **Agri Natura** is not sold at Lidl. It is the Landi/Volg label, and no Lidl source mentions it. The brief's "Ländle" and "Pilos" were not found in the categories checked. Pilos is a Lidl dairy brand in other countries; in CH, Milbona and Qualité Suisse cover dairy.

## Gaps and doubts

1. **Bio Poulet origin is unknown.** It could be Swiss (EMH Bio Organic (CH), TOP) or EU (EU-Bio, UNCOOL). EMH lists Bio Organic (CH) for chicken, which suggests Swiss, but no pack or page confirms it. Needs a store visit.
2. **Qualité Suisse fresh meat and poultry:** no Suisse Garantie logo is visible on the front of the packs. I mapped these to CH-Gesetz. If the back of the pack carries Suisse Garantie, the poultry rating moves from NO GO (40) to UNCOOL (32); beef and pork stay the same.
3. **Qualité Suisse pork without the Cura Porc mark:** whether it is conventional is inferred only from the Sortiment description field.
4. **Unbranded poultry, lamb and turkey cuts:** no origin is given anywhere online. I marked them as import, low confidence.
5. **Import eggs:** a KAT mark is not visible on the pack shot, so the KAT mapping is low confidence. The country of origin is not stated.
6. **Dairy welfare labels:** Suisse Garantie was checked on milk and cream only. For butter, yogurt and cheese it is assumed.
7. **Coverage of the online data:**
   - The Sortiment site has pack shots for only some products (64 of about 230 meat items).
   - Lidl CH has no online shop, so I could not see back-of-pack text or ingredient origin.
   - Availability is "permanent range per Sortiment site" and was not checked per branch. Some items are regional offers ("nur im Tessin" etc.).
8. **Egg-containing products:** only Bschüssig pasta states its egg standard (100% Swiss free-range). Baked goods were not checked in detail.
9. **Successor rating:** STS now promotes a "STS-Label-Kompass" (sts-psa.ch). Label names may have changed since the 2026-05 EMH snapshot.
