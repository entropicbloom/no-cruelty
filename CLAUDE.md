# CLAUDE.md

Context for working on this project in future sessions. Keep this file updated when load-bearing things change.

## What this is

Mobile web app «Tierwohl im Laden». Entry point: choose a store (Migros, Coop, Aldi, Lidl, Denner), then a product group (icons or search), then see the labels and brands sold there ranked by animal welfare. The older photo scanner lives at `/scan` (optional feature). Built solo, no commercial intent.

## Live + infra

- **URL**: https://tierwohl.flaessig.com (alias of `no-cruelty.pages.dev`)
- **Repo**: https://github.com/entropicbloom/no-cruelty (auto-deploys on push to `main`)
- **Hosting**: Cloudflare Pages via `@cloudflare/next-on-pages` adapter
- **DNS for flaessig.com**: Netlify. CNAME `tierwohl` → `no-cruelty.pages.dev`
- **Required Cloudflare compatibility flag**: `nodejs_compat` on Production + Preview. Without it the Anthropic SDK crashes at runtime.

## Architecture

Static frontend + serverless edge backend:

- Static (CDN): `/`, all JS/CSS bundles
- Edge Workers (`runtime = "edge"`): `/api/catalog`, `/api/identify`, `/api/lookup`, `/api/research`

No Node.js filesystem at runtime. JSON data is imported via ESM (`import x from "../data/sources/foo.json"`) so it gets bundled into the worker at build time.

Cloudflare Workers free tier: 30 s wall time per request, 100 k req/day. Anthropic calls are I/O so CPU limit isn't the constraint, wall time is.

## Store view (main app)

- Routes: `/` (store list), `/[store]` (`CategoryPicker.tsx`: search + category tiles), `/[store]/[category]` (ranking, 75 static routes, `dynamicParams = false`), `/quellen` (method and all sources).
- Data: `data/shop-catalog.json`, **generated**, never edit by hand. Build with `python3 scripts/build_shop_catalog.py`.
- Inputs of the build: `research/mapping.json` (store assortment mapped to ratings), `research/label-kompass-2026-11.json` (STS-Label-Kompass, grade + points), `research/coop-tierwohlmatrix-2023.json` (older STS points for standards the Kompass does not rate: EU-Bio, BTS, Truthahn, Lamm), `research/label-overrides.json` (display names), `scripts/corrections.py` (all audit corrections keyed by item id; the build aborts on duplicate dict keys).
- Item ids: store prefix + sha1 of `store|category|brandLabel|fishType` from the original mapping entry. Corrections reference these ids.
- Rating kinds (`lib/shop.ts`): `direct`, `mapped` (retailer brand via certified label, basis + Beleg link), `derived` (milk for dairy, meat species for sausage, worst species for mixes, eggs for egg pasta), `floor` (unrated label shown at what the origin guarantees: CH/EU law, RAUS for Swiss Bio without Knospe; dashed rail, «≤», «mind.»), `none`.
- One list per page sorted by STS points (fewer = better); farmed fish in a separate ALI list (0 to 10); unrated last.
- Grade colour bands use derived thresholds (14.5/24.5/38.5/54); STS does not publish them. A grade word is shown only when the Kompass assigns it.
- Matrix 2023 points are only roughly comparable with current Kompass points (method changed); /quellen says so.
- Design: Familjen Grotesk, paper #edf0e8, ink #1e2b23, hand-drawn animal SVGs in `components/Animals.tsx`, rail with animal in `components/Rail.tsx`. Avoid generic UI elements (pills, pulsing dots).
- Audit history: `research/audit-2026-11-29.md`.

## Data layer (scanner, `/scan`)

- Curated sources in `data/sources/*.json`. Files starting with `_` are ignored (e.g. `_template.example.json`).
- Each source is self-describing: tier system (rank 1 = best), optional secondary metric, product types, entries with `{productType, label, tier, metrics, ...}`.
- `lib/sources.ts` loads curated sources at module init via explicit ESM imports.
- The LLM-research source is registered dynamically by `lib/llm-db.ts` via `registerExtraSource()`.
- Lookup fuzzy-matches labels (`similarity()` in `lib/sources.ts`, threshold 0.55) and sorts results: non-AI first, then best tier, then highest match score.
- Current curated source: `essenmitherz.ch.json` (164 entries across beef, veal, pork, chicken, eggs, milk).

## LLM-DB persistence

**Currently in-memory only**, per worker instance, via a `Map` in `lib/llm-db.ts`. Wiped on every deploy and on worker eviction. Not shared across edge instances. The user has accepted this for now; KV swap is on the roadmap.

When you do swap to KV: keep the `findCached`/`persist` API signatures identical, just replace the Map ops with `await env.LLM_DB.get/put`. The lookup glue (`lookupAi`) and `registerExtraSource` plumbing should not need to change.

## Models

Defaults set in code:

- Vision: `claude-sonnet-4-6` (override with `VISION_MODEL`)
- Research: `claude-sonnet-4-6` (override with `RESEARCH_MODEL`)

Both use `tool_choice` to force structured output.

- Vision (`lib/vision.ts`) uses the `identify_product` tool with `productType` enum and free-form `labels` array; downstream fuzzy match catches variants. System prompt embeds the full catalog (~1.3 k tokens).
- Research (`lib/research.ts`) uses Anthropic `web_search_20250305` (beta tool) plus a `report_research` tool. Multi-turn loop, default 6 turns and 8 searches. Wall-time-sensitive on Cloudflare free tier.

Cost ballpark: vision ~$0.01 per scan, research ~$0.02–0.05 per unknown combo (cached afterwards within the worker instance).

## Scanner UI (`/scan`)

- `app/scan/page.tsx` + interactive `app/Scanner.tsx` (client component). Still uses the old EMH data, not the shop catalog.
- Tabs: Foto / Manuell
- Camera uses `<input type="file" accept="image/*" capture="environment">` (no `getUserMedia`, maximises mobile compatibility)
- Client-side resize to max 1280 px before upload
- Manual tab: product-type grid with emoji icons in `PRODUCT_ICONS`, then label tile list with tier dots
- Result card: color-coded tier header (TOP/OK/UNCOOL/NO_GO → green/yellow/orange/red), label, "Schritte zum Optimum", source attribution with link
- AI source matches get a "KI-Recherche" chip in the header and show `notes` + `citations`

The "KI-Tiefenrecherche starten" button in the empty-match panel is currently **commented out** in `app/Scanner.tsx` (search for "Tiefenrecherche temporär deaktiviert"). The `/api/research` endpoint is still mounted; flip the comment to re-enable.

## Env vars (Cloudflare Pages → Settings → Variables and Secrets)

| Name | Type | Notes |
|------|------|-------|
| `ANTHROPIC_API_KEY` | **Secret** (not Plaintext) | Required |
| `NODE_VERSION` | Plaintext | `20` |
| `VISION_MODEL` | Plaintext (optional) | Defaults to `claude-sonnet-4-6` |
| `RESEARCH_MODEL` | Plaintext (optional) | Defaults to `claude-sonnet-4-6` |
| `RESEARCH_MAX_TURNS` | Plaintext (optional) | Defaults to `6` |
| `RESEARCH_MAX_SEARCHES` | Plaintext (optional) | Defaults to `8` |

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

- Persistence for the research cache (KV)
- Whether to re-enable the KI-Tiefenrecherche button in the UI
- Scanner still on EMH data; could switch to the shop catalog / Label-Kompass
- Label logos in manual-mode tiles (would need to scrape per-label pages on EMH and store image URLs in entries)

## Things to NOT do without asking

- Don't push a commit that changes the user-facing data semantics (tier values, scoring) without confirming with the user. The data is sourced from a real organisation; misrepresentation matters.
- Don't enable the research feature in the UI without confirming, since it incurs per-use API cost and surfaces AI-generated tiers that look similar to curated ones.
- Don't add tracking/analytics scripts to the frontend. This is a privacy-friendly hobby project.
