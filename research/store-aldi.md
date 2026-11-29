# Aldi Suisse: label inventory (accessed 2026-11-29)

Data: `store-aldi.json` (54 entries).

## Method

- Read the online range on aldi-suisse.ch with WebFetch: Fleisch (all 4 pages, about 190 items) and its subcategories Rind & Kalb, Geflügel and Lamm & Wild, Tiefgekühlt Fleisch, Milchprodukte & Eier (2 pages) and its subcategories Eier and Butter/Milch/Rahm, Fisch, Tiefgekühlt Fisch, the Retour aux Sources category, and the brand pages BIO, FAIRMILK and NATURE SUISSE.
- Opened about 35 product pages to check origin ("Ursprungsland"/"Herkunft") and label badges (Suisse Garantie, ASC, MSC, GGN, EU-Bio).
- Read the Retour aux Sources FAQ and the antibiotic-free milk page. Used Blick, Open Food Facts and a labels guide as secondary sources.
- Direct HTTP/API access to aldi-suisse.ch was blocked (403, and the API probe was not permitted). Aldi's PDF policies (Tierwohl-Einkaufspolitik, Fairmilk-Reglement) returned HTTP 400 and could not be read.
- `emhLabel` uses only exact names from `emh-snapshot-2026-05.json`. Where EMH has no category (turkey, lamb, other meat, fish), it is null. For cream/butter, cheese and yogurt, `emhLabel` gives the **milk** rating of the same label. This mapping is ours, and EMH does not rate those products.

## Findings

- Swiss fresh meat comes from two lines. **Saveurs Suisses** (Suisse Garantie, CH) is the standard line, and **Retour aux Sources BIO-Weiderind** (beef only) is the premium line. The budget line **Country's Best** is imported: chicken DE/NL, turkey DE, minced beef DE/AT. "Black Angus" (Gourmet) comes from **Uruguay**. It is not Swiss Black Angus.
- No organic or IP-Suisse fresh pork, chicken or veal is sold. The only organic chicken is "BIO" from Austria (EU-Bio).
- Nature Suisse (EMH "OK") is an Aldi Suisse own label. Only one product carries it online: cooked ham, "Von IP-Suisse Bauernhöfen".
- Eggs: Retour aux Sources Bio, Saveurs Suisses Freiland (Suisse Garantie), plus a "BIO" 660 g pack, "Freilandeier, Import" and "Eier Bodenhaltung". The last three have no origin or standard on their product pages.

## Gaps and doubts

1. **Fairmilk** (EMH milk "OK"): the category text still mentions FAIRMILK with STS, but the brand page lists 0 products and no product card shows it. The Milfina Vollmilch page says "Von IP-Suisse-Bauernhöfen" and could be the Fairmilk milk or IP-SUISSE Wiesenmilch. Neither is confirmed. A pack check is needed.
2. **Aldi Bio-Weiderind vs Retour aux Sources Aldi** (both in EMH beef): nothing online uses the first name. I mapped the current Weiderind packs to "Retour aux Sources Aldi" (medium-high confidence).
3. **"BIO" vs Retour aux Sources dairy**: milk, butter, yogurt and quark show the brand "BIO" on the site but sit in the Retour aux Sources category. Open Food Facts shows one yogurt printed as Retour aux Sources. The other SKUs are not confirmed.
4. **Veal**: no fresh veal online. The only veal item is Saveurs Suisses Kalbs-Cipollata.
5. **Eggs**: origin and KAT status of the import Freiland and Bodenhaltung eggs are unknown, and so is the origin and standard of the BIO 660 g eggs. Nothing was found on male chicks.
6. **Egg-containing products**: no Aldi Suisse page states an egg standard for pasta or baked goods, so there are no entries.
7. **Frozen chicken** (Primana, American, Gourmet) without Suisse Garantie: origin is not stated.
8. **Lamb and venison** (Country's Best): origin is not stated. The lamb page says "Aus Weidehaltung".
9. **Alpina charcuterie** mixes Suisse Garantie and non-SG items. Blick reported German meat in an Alpina product with a Swiss flag. These items need a per-item check.
10. Product pages are thin (no ingredients, often no origin). Suisse Garantie is read from the badge alt text. The online range may differ from what branches stock ("vereinzelte Filialen ... abweichendes Sortiment"). Promotional items (e.g. from 30.11.2026) are included only where relevant.
11. Fish: EMH does not rate it. ASC, MSC, GGN and EU-Bio are recorded as found, but the country of origin is mostly missing.
