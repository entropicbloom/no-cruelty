# Migros: label inventory (accessed 2026-11-29)

Data: `store-migros.json`, 108 entries.

| Category | Entries |
|---|---|
| beef | 9 |
| veal | 3 |
| pork | 7 |
| chicken | 7 |
| turkey | 5 |
| lamb | 3 |
| other_meat | 5 |
| charcuterie | 8 |
| eggs | 10 |
| milk | 7 |
| cream_butter | 6 |
| cheese | 4 |
| yogurt_quark | 3 |
| fish_seafood | 21 |
| egg_products | 10 |

Confidence: 11 high, 55 medium, 42 low.

## Method

- The online shop (migros.ch) answered HTTP 403 to automated fetches. The Chrome extension was not connected. No live shop listing was read.
- The main source is migipedia.migros.ch, the Migros community site. It has one page per product, showing label badges (Swissness, IP-SUISSE, Bio Suisse Knospe, Weide-Beef, Aus der Region, MSC/ASC), price and ratings. It also has forum threads with replies from Migros staff (M-Infoline).
- Other sources: corporate.migros.ch (animal-welfare guidelines, stories), a Migros Luzern page, press (cash.ch, Berner Zeitung via tierimrecht.org, Beobachter), and openfoodfacts/codecheck (user-entered data, low weight).
- Many migipedia pages came back empty when fetched. In those cases the label comes from the search-result snippet of that page.
- `emhLabel` uses exact strings from `emh-snapshot-2026-05.json`. It is only set for EMH productTypes (beef, veal, pork, chicken, eggs, milk). The egg_products entries carry an eggs label as an analog for the stated egg standard.
- Categories without an EMH productType have `emhLabel: null`: turkey, lamb, other_meat, charcuterie, dairy products, fish. For these, the closest analog is in `notes`.
- Confidence:
  - high: a product page shows both the label and the origin.
  - medium: the label is from a product page or snippet, and the origin is inferred (mostly from Swissness).
  - low: forum posts, old statements, third-party databases, or an inferred mapping.

## Doubts and gaps

1. **Availability now is not proven for any entry.** Migipedia keeps pages for delisted products. Before release, check every entry against the live shop. That needs a browser session, or an allowed fetch of migros.ch.
2. **Possibly outdated EMH ratings:**
   - **Milk:** M-Budget and Heidi milk now carry IP-SUISSE. Migros has said that since 2021/22 all its drinking milk meets at least IP-SUISSE Wiesenmilch, Bio or Demeter. EMH still rates "M-Budget" and "Heidi Milch" as UNCOOL. "Migros nachhaltige Milch" no longer seems to apply to drinking milk.
   - **Optigal:** Optigal is switching to a slower-growing breed with IP-Suisse rules, from autumn 2026 until the end of 2027 (cash.ch, 03.09.2026). The EMH rating (UNCOOL) may become stale.
3. **Ambiguous mappings:**
   - Swiss free-range eggs: the pack shows IP-SUISSE, which fits both "Migros Freiland (CH)" and "IP-SUISSE".
   - Demeter eggs: mapped to "Demeter Hahn im Glück" because EMH has no plain Demeter egg entry.
   - M-Budget imported barn eggs: mapped to "KAT Bodenhaltung". KAT is not shown on the pack.
   - Swissness-only meat (Migros/M-Classic, M-Budget): mapped to "CH-Gesetz" or "M-Budget". It may in fact be unlabelled IP-SUISSE.
4. **Brand changes:** many former M-Classic and M-Budget fresh-meat items now appear as plain "Migros". It is unclear whether M-Budget fresh meat still exists as a line.
5. **Imports:** since January 2025, Migros no longer requires imported meat to meet Swiss standards (press reports). It also dropped the Bio Suisse standard for imported Bio. Import entries therefore map to "EU-Gesetz"/"EU-Gesetzgebung", "weltweit" or "EU-Bio". The countries of origin are weakly sourced:
   - Irish Sélection beef
   - Uruguay beef (promotions only)
   - lamb from IE/NZ
   - rabbit from HU
   - horse (origin unknown)
   - deer from NZ
   - chicken from HU/BR
   - turkey from HU/DE/FR
   - Bio eggs, M-Budget eggs
   - Italian and Spanish charcuterie
6. **Not found at Migros:** Natura-Beef, Natura-Veal, KAGfreiland, Alpschwein, Swiss rabbit, goat, Migros Bio veal and lamb, Heumilch, Faireswiss and Pro Montagna milk, and Swiss barn eggs from hens (probably phased out).
7. **Weak categories:**
   - Turkey: small range, origin mostly unknown.
   - Cheese: only 4 entries, and few imported cheeses checked.
   - Processed dairy: the milk standard behind yoghurt, cheese and cream is not documented.
   - Egg pasta (M-Classic): the egg standard was not found.
8. **Labels from EMH sold at Migros but listed by EMH for another store:** "Alnatura Demeter" (eggs; Alnatura is sold through Migros in CH, but it is not verified). "Swiss Black Angus" beef appears in EMH without a store; Migros sells it (one product found).
9. **Migros labels that EMH does not list:**
   - Aus der Region: a regional label, not an animal-welfare label.
   - Sélection, Spécialité Suisse, Malbuner, Valflora, Hors Line, Pelican, Le Gaulois: brands without a welfare standard of their own.
   - MSC and ASC for fish.
