# no-cruelty

Mobile web app «Tierwohl-Check» (until December 2026 «Tierwohl im Laden»): photograph a pack or its barcode and see its animal welfare score, search by name, or choose a Swiss store (Migros, Coop, Aldi, Lidl, Denner) and a product group to see the products sold there ranked. A text version for AI agents starts at `/llms.txt`.

Live: https://tierwohlcheck.ch

## Data

Ratings come mainly from the [STS-Label-Kompass](https://sts-label-kompass.ch/) of Schweizer Tierschutz STS. Method, all sources and their limits: https://tierwohlcheck.ch/quellen. Every result names its source, estimates are marked as such.

- `research/`: the researched assortment per product group, with evidence links, plus the rating tables. The `.md` next to a file says how it was made.
- `scripts/build_shop_catalog.py`: turns it into `data/shop-catalog.json` (generated, never edited by hand) and the scanner source in `data/sources/`.

## Stack

Next.js 14 (App Router, edge runtime), TypeScript, Tailwind, Anthropic SDK. Deployed to Cloudflare Pages via `@cloudflare/next-on-pages`.

## Run locally

```bash
cp .env.example .env.local      # add ANTHROPIC_API_KEY (only the scanner needs it)
npm install
npm run dev
```

## Build the catalog and test

```bash
python3 scripts/build_shop_catalog.py
python3 -m unittest scripts/test_mix_entry.py scripts/test_fetch.py
node scripts/test_search.mjs
node scripts/test_products.mjs
node scripts/test_middleware.mjs
npm run typecheck && npm run build
node scripts/test_seo_output.mjs    # after npm run build
```

`CLAUDE.md` documents the architecture and the rating rules in detail.

## User stories

`stories/` holds short stories of people using the app, played in Chrome with real pack photos: `node stories/run.mjs` (free). See `stories/README.md`.

## License

Code: MIT. Welfare ratings: owned by the respective source organisation, shown here with attribution.
