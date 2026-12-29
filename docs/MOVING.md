# Moving away from Cloudflare

Nobody has decided to move. Francesco's wish (2026-12-29): keep it relatively easy, for example to a Swiss provider. So Cloudflare specifics stay in one thin place, no further Cloudflare service is added without need, the daily caps and the deleting of old photos stay in our own code, and no second adapter is built in advance.

## What runs at Cloudflare today

| Part | Used for | Replacement |
|---|---|---|
| Pages with `@cloudflare/next-on-pages` | static pages and the routes under `/api/`, deploy on push to `main` | `next start` on a Node server or in a container, behind a reverse proxy with TLS; a deploy step of its own |
| D1 (database `tierwohl`, EU, binding `DB`) | what the scanner did not find, sent photos, daily counts | a SQLite file |
| DNS of tierwohlcheck.ch | the domain, registered at Hostpoint | DNS at Hostpoint |
| Email Routing | kontakt@ forwarded to a mailbox | forwarding at the registrar or mail host |
| Bot and abuse protection that comes with the proxy | nothing we configured | rate limiting at the reverse proxy |

flaessig.com (old address) has its DNS at Netlify; its CNAME would point to the new server.

Variables, names only: `ANTHROPIC_API_KEY` (secret), `VISION_MODEL` (optional), `NODE_VERSION`. Flag `nodejs_compat`.

## In the code

- `lib/miss-route.ts`: the only place that reads Cloudflare's request context (`DB`, `waitUntil`). Elsewhere: open the SQLite file, and run the promise without waiting.
- `lib/misses-db.ts`: plain SQLite SQL. It expects `prepare().bind().run()/first()` and `batch()`: a few lines over a Node SQLite library.
- `export const runtime = "edge"` in the routes: remove.
- `scripts/misses.py`: calls `npx wrangler d1 execute`; point it at the file (`sqlite3`).
- `middleware.ts`: the redirect of the old address can stay or move to the proxy. Deleting photos after 90 days hangs on page requests there; a cron job could do it instead.

## Export of the data

    npx wrangler d1 export tierwohl --remote --output tierwohl.sql
    sqlite3 tierwohl.db < tierwohl.sql

The export contains visitors' photos: keep it out of the repository and cloud folders, delete it after the import, never open the pictures in Claude Code.

## /datenschutz

Change the sections «Cloudflare» and «Ins Ausland», the place of the database and the time backups are kept, and who forwards the mail. Check the new provider's contract for processing personal data first.
