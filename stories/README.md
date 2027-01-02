# User stories

Short stories of people using the app in a shop or at home. Each one is played in Chrome at the size of a phone, with real pack photos, and checked step by step. Play them before a change of the scanner, the search or the design goes live.

    node stories/run.mjs                               all stories on tierwohlcheck.ch
    node stories/run.mjs --base http://localhost:3000  on a local build
    node stories/run.mjs eier suche                    only stories with one of these words in their id

It needs Chrome on the computer. Pictures of every step are in `stories/out/` (not in git). Look at them too: the checks find missing words and wrong values, not everything that looks odd.

## Cost

Playing is free. What the model read on each photo is kept in `stories/readings/` and replayed, so the same photo always gives the same reading. The search for barcodes and products runs for real.

`--live` sends the photos to the model again, about 0.02 dollars each. `--record` does the same and keeps the new readings. Use them after a change of the model or its instructions (`lib/vision.ts`).

The runner answers `/api/miss` itself: nothing from a story gets into the database, no photo or barcode is stored.

## A new story

Add it to `stories/stories.json`: an `id`, the story in one or two sentences (`geschichte`) and its steps. Every fault someone reports is worth one, written so that it fails before the fix.

| Step | What it does |
| --- | --- |
| `{"laden": "coop"}` | tap a shop: migros, coop, aldi, lidl, denner |
| `{"foto": "eier-coop"}` | choose a photo, listed under `photos` with its address |
| `{"strichcode": "7610807125832"}` | choose a picture of this barcode (13 digits), drawn by the runner |
| `{"quadratcode": "[01]07627534906054[10]1019728712"}` | choose a picture of this square code (GS1 DataMatrix), drawn by the runner |
| `{"suche": "salami"}` | type into the search |
| `{"tippe": "Mehr zu diesem Produkt"}` | tap the first thing with this text |
| `{"zurueck": true}`, `{"oeffne": "/rangliste/eier"}` | back, open a page |
| `{"netz": "weg"}`, `{"netz": "ok"}` | sending a photo or a barcode fails, or works again |
| `{"sieht": ["..."]}`, `{"siehtNicht": ["..."]}` | these words are on the page, or are not |
| `{"reihenfolge": ["A", "B"]}` | A stands before B |
| `{"ueberTastatur": "..."}` | the text is in the upper half, where the phone's keyboard does not cover it |
| `{"untereinander": ["A", "B"]}` | part A of the page ends above part B (selectors) |
| `{"getrennt": ["h1", ".field-art"]}` | the title does not touch the drawing |
| `{"kamera": "Packung scannen"}` | tap this button: the camera opens, with the picture Chrome invents |
| `{"scrolle": 150}` | move the page to this place |
| `{"ganzImBild": "[aria-label=\"Kamera\"]"}` | this part of the page is fully on the screen |

For the whole story: `"leser": "haengt"` lets the phone's own barcode reader never answer, `"leser": "ohne-wasm"` the other one never load (the result must be there within 12 seconds), `"screen": "wide"` plays it on a computer screen, `"gelesen": {"nameDe": "Lachsfilet"}` as if this had been read on the photo, `"limit": true` as if the daily number of photos was used up. After a new photo run once with `--record` and its id. Errors in the page, failed requests and a page wider than the screen count as faults in every story.

A value in a story can change when the ratings are updated. Then check the new value and change the story.

## Photos

From Open Food Facts, taken by its contributors, CC BY-SA 3.0. They are not in git: the runner loads each one once into `~/.cache/tierwohl-stories`. Photos sent to us by visitors never belong here.

Photos listed as `lokal:<file>` are Francesco's own, taken in the shop. They are read from `~/Documents/repos/no-cruelty-testfotos` (or `TIERWOHL_TESTFOTOS`), stay outside git because the repository is public, and are never sent to the model: they have to be readable on the phone. Without the folder their stories are skipped.
