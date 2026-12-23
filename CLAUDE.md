# CLAUDE.md

Context for working on this project in future sessions. Keep this file updated when load-bearing things change.

## What this is

Mobile web app «Tierwohl im Laden». The start page opens with the photo scanner (user decision 2026-12-23), below it a text search over all shops and the stores (Migros, Coop, Aldi, Lidl, Denner): there a product group (icons or search), then the labels and brands sold there ranked by animal welfare, as tiles. `/scan` shows the same scanner alone. A text version for AI agents starts at `/llms.txt`. Built solo, no commercial intent.

## Live + infra

- **URL**: https://tierwohl.flaessig.com (alias of `no-cruelty.pages.dev`)
- **Repo**: https://github.com/entropicbloom/no-cruelty (auto-deploys on push to `main`)
- **Hosting**: Cloudflare Pages via `@cloudflare/next-on-pages` adapter
- **DNS for flaessig.com**: Netlify. CNAME `tierwohl` → `no-cruelty.pages.dev`
- **Required Cloudflare compatibility flag**: `nodejs_compat` on Production + Preview. Without it the Anthropic SDK crashes at runtime.

## Architecture

Static frontend + serverless edge backend:

- Static (CDN): `/`, all JS/CSS bundles, the product index of the scanner
- Edge Workers (`runtime = "edge"`): `/api/identify`, `/api/choose`

No Node.js filesystem at runtime. JSON data is imported via ESM (`import x from "../data/sources/foo.json"`) so it gets bundled into the worker at build time.

Cloudflare Workers free tier: 30 s wall time per request, 100 k req/day. Anthropic calls are I/O so CPU limit isn't the constraint, wall time is.

## Store view (main app)

- Routes: `/` (scanner, `app/StartSearch.tsx`, store list), `/[store]` (`CategoryPicker.tsx`: search + category tiles), `/[store]/[category]` (ranking; the last segment is a category id like `cheese` or a sort slug like `brie`, `getView()` resolves both; static, `dynamicParams = false`: all categories plus the sorts with entries in that store), `/quellen` (method and all sources).
- Modules: `lib/base.ts` (types, taxonomy, scale, `norm()`; no catalog, safe for client components), `lib/shop.ts` (re-exports base, adds the catalog, over 1 MB: server components only), `lib/search.ts` (pure search). The store page passes the client only `searchIndex(store)`.
- Ranking page: products in a row with the same value share one card (`Items`/`Group` in `app/[store]/[category]/page.tsx`), every product keeps its own `id` for deep links. Sort links follow the order in the taxonomy (best-known first).
- Sorts (Brie, Pizza, Ramen ...): `sorts` per category in `lib/taxonomy.json` (id = URL slug, unique across categories and sorts; `keywords` for the search). Items carry `sorts: [ids]`, possibly of another category (burgers under beef). New research lines name them, older ones are tagged by name in `scripts/sorts.py`, exceptions in `research/retag.json`. Sort pages with fewer than `MIN_INDEXED` (3) entries are noindex and not in the sitemap.
- Search: label, examples, all recorded product names (`search` field) and sort names; typo tolerance (edit distance 1 from 4 letters, 2 from 9) only when the typed words match nothing; against the start of a longer word only from 6 letters. Tests on the real catalog: `node scripts/test_search.mjs`.
- Data: `data/shop-catalog.json`, **generated**, never edit by hand. Build with `python3 scripts/build_shop_catalog.py`.
- Inputs of the build: `research/mapping.json` (store assortment mapped to ratings), `research/label-kompass-2026-11.json` (STS-Label-Kompass, grade + points), `research/coop-tierwohlmatrix-2023.json` (older STS points for standards the Kompass does not rate: EU-Bio, BTS, Truthahn, Lamm), `research/label-overrides.json` (display names), `research/store-mayonnaise.json`, `research/store-cream-cheese.json` and `research/store-yogurt.json` (mayonnaise, Frischkäse and Joghurt/Quark incl. manufacturer brands like Philadelphia, Emmi, Danone; each checked by a second agent, see the «Zweite Prüfung» section of the .md; turned into entries at the end of `scripts/corrections.py`; milk/egg standard only when a source states it, production site alone gives no rating), `research/store-sandwich.json` and `research/store-ready-meals.json` (group «Fertigprodukte»: per line the animal ingredients with standard and origin; `_mix_entry` rates by the meat, else dairy, egg only in egg dishes (by name, incl. «Eiersalat»), worst of them; in sausage and breaded meat only the meat counts; every main ingredient needs a known standard; «Europa» without a country counts as unknown; sheep's, goat's or buffalo milk is standard «andere Milch», never rated; fish in a mix is not rated, the note names species, area and certificate; tests: `python3 scripts/test_mix_entry.py`), `research/store-salad.json`, `research/store-snack.json` and `research/store-soup-sauce.json` (groups «Salate», «Snacks und Apéro», «Suppen und Saucen» in «Fertigprodukte», same format and `_mix_entry` rule; field `subcategory`; optional field `products` per pack: name, ean, url, seen, checked, the basis for later availability checks; researched 2026-12-16, so `categoryStand` in the build gives these groups their own assortment date), `research/store-canned.json` (canned meat and meat spreads, a top-up of «Fertiggerichte»), `research/store-fish-brands.json` (canned and chilled fish brands like Rio Mare: wild fish, no score, species/area/method/certificate/brand policy as a sourced note), `research/wild-fish.json` (per wild fish entry the catch method, shown as verdict; a fair-fish catch score only where species and method are both stated), the files per sort of 2026-12-17 (`PER_SORT` in `scripts/corrections.py`): `research/store-cheese.json`, `store-charcuterie.json`, `store-asia.json`, `store-pizza-pasta-breaded.json`, `store-dairy-sweet.json`, `store-chocolate-bakery.json` (one line per product or variety group: `category`, `sorts`, `ingredients` with standard and origin, `producedIn`, `products`, `replaces` = ids of older collective entries that go; each checked by a second agent, see the .md), `research/brand-labels.json` (welfare claims of brands like Citterio and foreign labels, with a recommendation each), `research/retag.json` and `research/produced-in.json`, the files of 2026-12-22 (same format, also in `PER_SORT`; how they were made: `research/round-2026-12-22.md`): `store-fresh-dairy.json`, `store-protein.json`, `store-eggs-pasta.json`, `store-organic.json`, `store-meat-fish.json` and `store-listing-<shop>.json` (products found in the shop's own listing; Coop, Aldi, Lidl, Migros), `store-regional-migros.json` (2026-12-23: regional Migros articles from Migipedia no older entry covers), `scripts/corrections.py` (all audit corrections keyed by item id, also of entries made from research lines; the build aborts on duplicate dict keys). Stores and categories live in `lib/taxonomy.json` (read by the app and by the agent-docs script).
- Availability (user decision 2026-12-22): the shop's own online listing, read in a browser or crawled where the shop allows it, is the authority for **what is shown**. `research/availability.json` holds per entry `listed` (with the product links, shown in the app) or `not_listed` (kept in the research data, left out of the catalog by the build). An entry is hidden only when the listing of its group was read completely (`completeCategories`). Everything else about a product (ingredients, origin, label, rating basis) may come from other sources: Open Food Facts photos, producer pages, Migipedia. `store_only`: groups the online shop does not carry (sandwiches, sushi), `unsure`: both stay visible. **The migros.ch listing shows the «Aus der Region» articles of one region only**, so it is no proof that a regional article is not sold. Those come from Migipedia (`research/round-2026-12-23.md`): list `regional` of an entry, status `regional` when all its articles on sale are such ones. The build links them to Migipedia, puts their names into the search and says in the note that only some branches sell them. `unsure: true` on such an article: Migipedia shows no price («Aktueller Tagespreis» is only its text for a missing price), no proof of sale, only the photo scanner knows it. Denner has no full online assortment, so nothing is hidden there. coop.ch showed a bot check after 30 product pages and refuses this server like migros.ch and aldi-suisse.ch: do not read their product pages by script or by another route. Offers of outside merchants on migros.ch (address with `/mo/`) are not the assortment of the shop: never `listed`, no entries of their own. Not read at migros.ch: drinks except wellness and protein drinks, special diets. Listing products no entry covers: `research/open-2026-12-22.json`. The build writes `listings` (shop, date) into the catalog for the text on /quellen (`listingText()`).
- Date of access (user decision 2026-12-22): `research/sources.json` lists every source address under the day it was last read, `undated` where the day was not written down (never guess one). Not shown in the app and not published. After new research run `python3 scripts/source_dates.py --write [day]`; rows read in the browser carry `read_at`, take its day over as `checked`. Without `--write` it checks and fails when an address has no date.
- Photos: `research/images.json` maps an entry to one pack photo from Open Food Facts, stored small in `public/products/<ean>.webp` (CC BY-SA 3.0: credit and link stand under each photo and on /quellen). Each was looked at before use. Never use the shops' own product photos, they are protected.
- Item ids: store prefix + sha1 of `store|category|brandLabel|fishType` from the original mapping entry. Corrections reference these ids.
- Rating kinds (`lib/shop.ts`): `direct`, `mapped` (retailer brand via certified label, basis + Beleg link), `derived` (milk for dairy, meat species for sausage, worst species for mixes, sandwiches and ready meals, eggs for pasta and mayonnaise; also farmed fish via ALI and turkey/lamb via the Matrix 2023), `estimate` (origin or standard of the raw material not stated: the minimum rules of the producing country stand in, see below), `floor` (unrated label shown at what the origin guarantees: CH/EU law, RAUS for Swiss Bio without Knospe, a retailer's own stated minimum (Lidl fresh poultry, marked as Lidl's claim), or for fish the ALI score of a certificate the label requires (Knospe shrimp → Naturland); dashed trail to the right, «≥», «mindestens»), `none`.
- `replaces` in a research line removes older entries. A new line with the same store, category and label has the same id as the old one: it takes its place (`RENEWED`), it must not remove itself. `DOUBLES` lists entries dropped because another entry covers the same article.
- Assortment date per page: `standDate(store, category)`, the day the shop's listing was read, else the research date.
- Ingredient standards known to `_rate()`: the labels (incl. `Natura-Veal`, `Natura-Beef`), plus `swissmilk green` (STS points 2023, only with the logo on the pack), `BTS` (STS points 2023, Optigal poultry), `Lidl Cura Porc`, and for farmed fish `ASC`, `GLOBALG.A.P.`, `Naturland` (ALI score, only when every fish in the product has one). Demeter from abroad counts as `EU-Bio` (STS rates it for Switzerland only), organic products made in an EU country too (the EU logo is mandatory there). A label with mass balance («mit Mengenausgleich», «Massenbilanz», «Massenausgleich») counts as `CH ohne Label`. IP-SUISSE on Migipedia counts for milk only when the page shows the sign and the ingredient list names it without mass balance; for meat the sign is enough. «Aus der Region» without another label is `CH ohne Label`. Swiss cheese («Schweizer ...käse» or the Swiss cross) is `CH ohne Label` because the cross requires Swiss milk; «Hergestellt in der Schweiz» alone is not. EU PDO cheese is `EU ohne Label`.
- `caveat` in a research line: what the rating assumes (e.g. species not seen), added to the note. Swiss origin that rests only on Lidl's brand Qualité Suisse (`origin` names it) is said in the note. `origin: "EU"` is never set from the organic logo, it also stands on imports.
- A brand's own welfare seal that STS has not rated (`seal` in a research line, e.g. «Citterio Animal Welfare», Leerdammer cow): the law of the stated origin is shown as a minimum (`floor`), the note names the seal.
- Products whose full ingredient list names nothing from an animal (`noAnimal`, kind `plant`, e.g. Samyang Buldak): own section without a score, so the search finds them. Never called vegan, the aroma is not broken down.
- Wild fish: no welfare score, MSC has no welfare rules. Own section «Wildfang» with the catch method. Decided 2026-12-17 against an own scale.
- Estimates (asked for by the user on 2026-12-17; `_estimate()` and `estimate_entry()` in `scripts/corrections.py`): law of the country in `producedIn`; Swiss law only for dairy made in Switzerland (not with `importPossible: true` in the research line or in `produced-in.json`: the source points to imported milk, e.g. no Swiss cross where the brand uses one), else EU law for Swiss-made products (imported meat, eggs or cheese are possible) and when no country is known; outside the EU «Weltweit ohne geprüfte Standards»; organic products EU-Bio; turkey like chicken; unstated species the worse of pork and beef. No number for game, horse, duck, rabbit, imported lamb, sheep's, goat's or buffalo milk. Eggs with a stated housing but no country get the EU rule for it (barn when both are named). Swiss meat of unstated species gets the Swiss law, worse of pork and beef; with IP-SUISSE the worse IP-Suisse value; Swiss organic without Knospe the worse RAUS value as a minimum (`floor`). A known worse side ingredient counts too. Never a grade, never the best choice, own section, shown as «≈» on a hollow dashed box. `research/produced-in.json` holds the producing country for lines older than the field.
- Ranking is by STS points (`rank()` in `lib/shop.ts`; `ranking()` splits a page into best choice, rest, farmed fish, estimates and unrated, used by the page and its metadata). Display is a welfare score 0 to 100, more is better: `welfareScore = round(100 × (1 − points/54))`. Ranking page: «Beste Wahl» tiles (all tied with the best; «Höchster belegter Wert» when that value lies in the lowest band, `bestTitle()`), then the rest, farmed fish (ALI 0 to 10) separately, unrated last; notes and method small at the bottom. The rail runs worse (left) to better (right); `Scale` legend marks the Swiss law (`CH_LAW_POINTS`).
- Grade colour bands use derived thresholds (14.5/24.5/38.5/54); STS does not publish them. A grade word is shown only when the Kompass assigns it.
- Matrix 2023 points are only roughly comparable with current Kompass points (method changed); /quellen says so.
- Design: tiles and buttons with symbols, little running text (user wants it visual). Familjen Grotesk, paper #edf0e8, ink #1e2b23, hand-drawn animal and product SVGs in `components/Animals.tsx` (one `...Big` product icon per category without an animal, and for sorts with a `product`), rail in `components/Rail.tsx`. Score boxes use the dark `GRADE_TEXT` shades for white-text contrast. Avoid generic UI elements (pills, pulsing dots).
- Logos: stores in `public/stores` (Wikimedia Commons, public domain/CC0; `coop.svg` is the Swiss orange logo, Commons «Coop.svg», viewBox added), labels in `public/labels` (from the STS-Label-Kompass site; MSC, GLOBALG.A.P., EU-Bio from Commons). `components/LabelLogo.tsx` shows a logo only when the label is named in the product name, never from the rating basis. Sources named on /quellen.
- Agent text: `scripts/build_agent_docs.mjs` (runs as `prebuild`/`predev`) writes `public/llms.txt`, `public/quellen.md`, `public/<store>.md`, `public/<store>/<category>.md` and `public/<store>/<sort>.md`, `public/daten/katalog.json`, `public/recherche/*`. Generated, gitignored.
- SEO/GEO: `lib/seo.ts` (`SITE`, `pageMetadata()` for title, description, canonical, markdown alternate, link preview `public/og-image.png`, noindex), `components/JsonLd.tsx`. JSON-LD: WebSite on `/`, ItemList per ranking (deep links `#<item id>`, citations), Dataset on `/quellen`. `app/sitemap.ts` (pages with entries, `lastModified` from `standDate()`), `app/robots.ts` (all crawlers, not `/api/`). Ranking pages without entries are noindex and not in the sitemap. A page's `openGraph` replaces the layout's, so `pageMetadata()` always sets the image. Icons: `public/icon.svg`, `public/apple-icon.png` (hen glyph), linked via `metadata.icons` in `app/layout.tsx`; do not put icon files in `app/`, they become routes without the edge runtime and the Cloudflare build fails (plain `npm run build` does not show it, `npx @cloudflare/next-on-pages` does). Before every deploy run both `npm run build` and `npx @cloudflare/next-on-pages`. The 27 MB `nop-build-log.json` in `_worker.js` is fine: Pages skips that folder in its 25 MiB check (verified with `wrangler pages project validate .vercel/output/static`). Check after `npm run build`: `node scripts/test_seo_output.mjs` (JSON-LD parses, list positions, no doubled words, every assortment date named on /quellen, in quellen.md and llms.txt).
- Audit history: `research/audit-2026-11-29.md`. Research for unrated items (fish, imports, other species, unknown origin) with verifier verdicts: `research/missing-ratings-2026-11-29.json`; used findings are in `scripts/corrections.py` (`APPEND` adds sourced notes and evidence without changing the rating).

## Product search by photo (`/scan`)

- The photo is matched to one of all known articles; the older label matching (next section) is the fallback when no article fits, and is shown next to an article without a rating.
- Order: (1) barcode, read on the phone (`lib/barcode.ts`: `BarcodeDetector`, else `zxing-wasm`, loaded on demand); a known one needs no request and costs nothing. (2) `/api/identify`: the vision model returns shop, brand, name, German name, variety words, printed barcode digits and labels. (3) `findProducts()` in `lib/products.ts` matches that on the phone: matching all names would exceed the CPU time of the free Worker, so the index never goes into the route. (4) The second look, only after a photo and only when `settled()` says the names leave it open: the phone sends the pack text and the closest articles (`candidates()`, at most 21) to `/api/choose` (`lib/choose.ts`), Claude Haiku 5.5 returns a number or 0 for none, `withChoice()` applies it. 0 falls back to the label result (or «Keine Bewertung gefunden»), with the closest articles, if any, as a question. No answer within 8 s, an error or an unusable answer: the names decide. A change of shop changes the list and asks again, an answer is kept per shop. Approved by the user on 2026-12-23.
- Index, both generated by the catalog build and loaded as a chunk with the first photo: `data/scan-products.json` (per entry all article names and barcodes, also hidden entries, `gone`) and `data/scan-others.json` from `research/other-articles.json` (names in the shops' listings that no entry covers, so rice is named as rice and not swapped for a neighbour). `research/article-eans.json`: barcodes per shop article (Migipedia, Coop product pages read in the browser). When the listings are read again, renew both research files. They and `sources.json` are not published under `/recherche`.
- Barcodes without an entry: `public/strichcodes/<last two digits>.json` (about 97,000 names from Open Food Facts, ODbL, made by `scripts/off_names.py`; run it again when the index gets new barcodes). Only the one part is loaded, the name is searched on the phone, and only a clear hit (`sureByName()`) is shown without a photo request.
- The visitor can name the shop («Ich bin bei», kept in localStorage `laden`; sent only with the second look, as the shop of the pack). It decides between equal products of several shops; the result is ranked again without reading the photo again (a second look may be asked for the new shop). An own brand printed on the pack (`OWN`, `packShop()`) outweighs it, and the page says so («Das sieht nach Migros aus, nicht nach Coop»). The model's own guess of the shop is often wrong for own brands (Milfina read as Denner), so it comes last.
- What is shown is decided by `verdict()`: an answer only when the score is high enough (`LEVELS`, in use: `mittel`), the pack's words carry the hit (`carried()`: brand and name, a brand alone is no product) and no close article is rated differently. Everything else is a question with at most three candidates. Signs that decide the rating (`SIGNS`: IP-SUISSE, Terra Natura, ASC, Cura Porc) count only when read on the pack; otherwise the page asks for the sign and shows its logo. With only a Swiss origin mark read (`CH-Gesetzgebung`), the same thing without the sign is the answer, never an import or an organic article. A wrong rating is worse than a question (user, 2026-12-23).
- Weighing labels: the first seven digits of a code starting with 2 name the article; `2000000` is a filler and names nothing.
- `SAME` in `lib/products.ts` maps French, Italian and English food words to the German ones. All weights are in `T`, set on the first test set. Keep the second set and half 1 of the barcode names for measuring, not for tuning.
- A pack showing bio, demeter, vegan, protein etc. is held against articles without the word, and the other way round.
- Tests: `node scripts/test_products.mjs`. Before every deploy that touches the scanner the whole picture set runs (`scripts/scan_measure.mjs`, kept with `scripts/scan_report.mjs`): runs side by side in `research/scan-tests/README.md`, two kinds of error never merged (not detected, wrongly detected), no rate may get worse without a reason named. Older tests: `node scripts/scan_eval.mjs <dir>`, `research/scan-test-2026-12-22.md`. The shops' pictures used for it stay out of the repository.

## Gaps at Migros

`python3 scripts/migipedia_gaps.py` lists the regional articles in Migipedia's search that our data do not know by number (`--all`: not only regional ones). Run it before each new round. It changes nothing, reads about one page per second and stops when the site refuses. The search does not know every page: seasonal articles can be missing (220660525011 was one).

## Data layer (scanner, `/scan`)

- Curated sources in `data/sources/*.json`.
- Each source is self-describing: tier system (rank 1 = best), optional secondary metric, product types, entries with `{productType, label, tier, metrics, ...}`.
- `lib/sources.ts` loads curated sources at module init via explicit ESM imports.
- Matching (`matchesIn` in `lib/sources.ts`), per detected label: (1) exact name; (2) otherwise every entry containing all its words (a word may be the start of an entry word, «Freiland» → «Freilandhaltung»), retried without a store name («Coop Naturaplan»); (3) only then fuzzy `similarity()` (threshold 0.55, substring on word boundaries). Labels of only generic words («Bio», «Eier Schweiz»; `GENERIC_WORDS`) never match, except label phrases like «Bio Suisse» and a store name plus a word («Migros Bio»); the retry without the store name needs a distinctive word too. An entry with qualifier words (bio, demeter, knospe, kagfreiland, naturafarm, natura, silvestri, qualite, ip) matches only if the pack shows all of them (Naturaplan and Knospe imply bio, «Bio Suisse» implies Knospe).
- Current curated source: `sts-label-kompass.json`, **generated** at the end of `scripts/build_shop_catalog.py`: the 66 Kompass ratings, catalog items with a Kompass grade as aliases (e.g. «Migros Bio Rind» → Knospe) and «Naturaplan Bio» → Knospe per product type (also hidden entries: a pack at home may still carry the label). Tiers SEHR_GUT/GUT/AUSREICHEND/UNBEFRIEDIGEND, metric `points`, `floor` flag.
- Sort (`sortMatches`): non-AI first, then match score, then the worse rating (grade, then points) first: among equally good matches the scanner shows the cautious one. Baselines (CH/EU-Gesetzgebung, Weltweit) are dropped when a rated label matched surely (score ≥ 0.7); the prompt asks for printed labels only, not implied ones (no «BTS + RAUS» for Naturafarm), and for the baseline when the pack shows only an origin mark. Labels sold only as unrated `floor` items without a grade (e.g. Retour aux Sources) are not in the scanner source and give no match.

## Models

Defaults set in code:

- Vision: `claude-sonnet-5-5` (override with `VISION_MODEL`)

Vision (Sonnet 5.5) cannot force a tool (`tool_choice` any/tool returns 400): it uses `tool_choice: auto`, a `strict` tool, `thinking: {type: "between_tools"}` (no reasoning, about 3 s per scan) and asks for the tool in the prompt. The installed SDK (0.32) lacks types for these fields, the body is passed through with a cast.

- Vision (`lib/vision.ts`) uses the `identify_product` tool with `productType` enum and free-form `labels` array; downstream fuzzy match catches variants. System prompt embeds the full catalog (all labels).

- Second look (`lib/choose.ts`): `claude-haiku-5-5`, effort `low`, answer as JSON schema (`output_config.format`).

Cost ballpark: vision about $0.01 per scan, the second look an estimated $0.0001 to $0.0003 per unsure photo. The deep research feature (agentic web search for unknown labels) was removed on 2026-12-01.

## Scanner UI (`/` and `/scan`)

- `app/page.tsx`, `app/scan/page.tsx` + interactive `app/Scanner.tsx` (client component). Uses the Label-Kompass source above.
- Photo only (the list mode was removed; the rankings per store cover that). Same `ScoreBox` (`components/ScoreBox.tsx`), rail and label logos as the rankings; the result scrolls into view.
- Camera uses `<input type="file" accept="image/*" capture="environment">` (no `getUserMedia`, maximises mobile compatibility)
- Client-side resize to max 1280 px before upload
- Photo field: one line that changes while waiting. Hint: barcode first, else the front. No mode to choose: a barcode in the picture decides.
- Sure: one card with score, shop and link to its place in the ranking, the others folded away. Not sure: a question with up to three cards, or the sign to look for with «Ja» and «Nein», and «Strichcode probieren». A barcode nobody knows: ask for the front; the brand from Open Food Facts is kept for that photo
- No match: links to the store rankings (`/`)
- Label result (fallback): tile with 0 to 100 score («≥» for floor entries, `entry.floor`), grade, rail, notes, caveat, citations as source links; other matches below as «Könnte auch sein»


## Env vars (Cloudflare Pages → Settings → Variables and Secrets)

| Name | Type | Notes |
|------|------|-------|
| `ANTHROPIC_API_KEY` | **Secret** (not Plaintext) | Required |
| `NODE_VERSION` | Plaintext | `20` |
| `VISION_MODEL` | Plaintext (optional) | Defaults to `claude-sonnet-5-5`; another model needs code changes (`between_tools` thinking is Sonnet 5.5 only) |

## Style preferences (user-stated)

- **No em-dashes** (`—`) in user-facing copy. Use commas, periods, colons, or middle dots.
- German UI copy, Swiss conventions (`Grüsse`, `ss` instead of `ß`).
- Sober tone, no emojis, minimalist design.
- Source attribution on every result, never hide where data came from.

## Commit style

- Short English imperative subject line (under ~70 chars)
- Body explains "why" if non-obvious
- Footer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Open questions / things to revisit

- Origin-country law note (no points) for imported turkey/lamb: offered to the user, not decided
- Logos for ASC, Naturaplan, Migros Bio are missing

## Things to NOT do without asking

- Don't push a commit that changes the user-facing data semantics (tier values, scoring) without confirming with the user. The data is sourced from a real organisation; misrepresentation matters.
- Don't add tracking/analytics scripts to the frontend. This is a privacy-friendly hobby project.
