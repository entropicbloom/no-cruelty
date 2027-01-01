// The name of this build, for the home screen version: public/version.json says which one is live, the page knows its own (next.config.js).
import { writeFileSync } from "node:fs";

const build = (process.env.TW_BUILD || process.env.CF_PAGES_COMMIT_SHA || String(Date.now())).slice(0, 12);
writeFileSync(new URL("../public/version.json", import.meta.url), JSON.stringify({ build, date: new Date().toISOString().slice(0, 10) }) + "\n");
