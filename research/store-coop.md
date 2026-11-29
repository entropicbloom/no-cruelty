# Coop: label inventory (accessed 2026-11-29)

Data: `store-coop.json` (102 entries). EMH names come from `emh-snapshot-2026-05.json`. A script checked every non-null `emhLabel` against that file.

## Method

- coop.ch, taten-statt-worte and the Naturafarm/Naturaplan pages all return HTTP 403 to automated fetches (WebFetch and curl). The Chrome extension was not connected. Fetching archived copies through the Wayback Machine was blocked by the permission system, so I did not pursue it.
- So all evidence comes from web-search results restricted to coop.ch. For each indexed product page they give the URL, the title and extracts (origin, ingredients, label). I ran about 70 searches across all categories, with several product pages per label and category.
- Other sources: Mutterkuh Schweiz (Natura-Beef/Veal sold only at Coop), Tages-Anzeiger via tierimrecht.org ("Mit Wintergarten"), Blick (Bio 365), horizont.net (Demeter Hahn im Glück), and Coop's Tierwohl-Report 2023 as quoted in search extracts.
- "Sold now" means the product page is indexed. Some pages say "currently unavailable online". The index date is unknown, so prices and availability can be weeks or months old.

## Mapping rules used

- EMH rates only beef, veal, pork, chicken, eggs and milk. For lamb, other meat, charcuterie, dairy products and egg products, `emhLabel` is the label's name as it appears in EMH. The score must come from the matching species, or from milk for dairy.
- Unlabelled Swiss products map to `CH-Gesetz`, and unlabelled imports to `EU-Gesetz`/`EU-Gesetzgebung` or `weltweit`. Wording follows the per-species spelling in EMH, e.g. pork uses `EU-Gesetzgebung`.
- `null` means EMH has no fitting entry (fish, turkey, game, most egg products).

## Labels sold at Coop that EMH does not list

- **Bio 365**: Coop's budget organic line since Feb 2024, not Bio Suisse Knospe. Sold for eggs and at least one milk product; origin unknown. I used `EU-Bio` as a placeholder.
- **"Mit Wintergarten"**: claim on Coop's standard chicken breast since Oct 2025.
- **Ojo de Agua**: Argentinian beef brand.
- **Fine Food** (gourmet line: Angus CH, Irish lamb, Iberico) and **Sapori d'Italia**: no welfare standard.
- **Pro Montagna** meat, lamb and goat: EMH lists Pro Montagna only for milk. It also lists "Alpschwein Pro Montagna" for pork, but I found no Alpschwein product at Coop.
- **Heumilch** as a Coop brand: EMH has "Heumilch Schweiz" for milk, which I used as the mapping.
- **Naturaplan Demeter**: milk, eggs, Landjäger and meat packets. EMH has no generic Demeter egg entry, so the eggs map to `Demeter Hahn im Glück` (medium confidence).
- **Coop Freiland eggs, Coop Bodenhaltung eggs, Coop Milch-Programm**: these are in EMH and were found at Coop. Whether Coop Milch-Programm is still applied as such is unclear.

## Labels EMH links to Coop or lists generally that I did not find at Coop

KAGfreiland (mentioned only in the Tierwohl-Report), Swiss Black Angus, Bündner Puurachalb, Silvestri, Wiesenschwein, Alpschwein, Cowpassion. I found no Coop Zweinutzungshuhn meat product, only the eggs. Coop says the poultry meat is sold in "selected outlets".

## Gaps and doubts

1. **Standard chicken mapped to "Coop Qualité & Prix".** Packs mostly no longer say Q&P. I assumed EMH's entry means Coop's standard Swiss BTS chicken (medium confidence). Q&P itself shows up on yogurt and possibly on frozen imported chicken; the brand on the chicken pages is not confirmed.
2. **Imported chicken.** Coop says own-brand imports meet BTS, except Prix Garantie. EMH has no entry for that, so `EU-Gesetz` may understate those products.
3. **Origin of some Prix Garantie lines is unclear.** This applies to the Prix Garantie Rinds-Filetsteak, the chicken breast 500 g and the turkey schnitzel. The 15-pack of Prix Garantie barn eggs says "EU", while the 10-pack is Swiss.
4. **Naturafarm vs Natura-Beef/Natura-Veal.** For veal, Coop says Natura-Veal fully replaced Naturafarm-Kalb by 2021. For beef, plain "Naturafarm" packs may or may not be Natura-Beef animals. EMH gives both the same score, so the ranking is not affected.
5. **Naturaplan Bio Kalb.** It could be Natura-Veal Bio (TOP/9) instead of Coop Naturaplan (OK/23). Not verified.
6. **Milk.** Coop's standard milk now appears to be mostly IP-Suisse. One ingredient list says "Wiesenmilch", which supports the mapping to `IP-SUISSE Wiesenmilch`, but not every SKU was checked. I found no current Heumilch drinking-milk product.
7. **Turkey.** There are no welfare labels on turkey, and most of it is from Germany or Austria. I found only one Swiss turkey product.
8. **Fish.** The split into farmed and wild is in the entries. EMH does not rate fish.
9. **Egg products.** Coop's own pasta states the egg housing (free-range); bakery products do not. I left out baked goods because no egg standard was stated.
10. **Pro Montagna** has both organic and non-organic items. Map per product, not per brand.
11. **Not covered:** in-store only items such as counter meat and regional "Miini Region" products, and seasonal ranges such as game and Pro Montagna lamb.
