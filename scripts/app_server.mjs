// Serves the app's files in Chrome as the Android app's web view does: at https://localhost, and any address
// without a file ending gets the start page. For stories/run.mjs --app and scripts/test_app.mjs.
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

export const APP_URL = "https://localhost";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain", ".ico": "image/x-icon" };

export const serveApp = (context, dir) =>
  context.route(`${APP_URL}/**`, (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const file = join(dir, extname(path) ? path : "index.html");
    if (!existsSync(file) || !statSync(file).isFile()) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? "application/octet-stream", body: readFileSync(file) });
  });
