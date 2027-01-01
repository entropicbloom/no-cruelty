// Only for the version on the home screen (components/Offline.tsx registers it). Lets it start and scan without a network.
// Rule: with a network the page always comes fresh from it, the copy is only for no network or one that does not answer in time.
// The copies are made by the page itself, one cache per build; a build counts once its "/" is in it, which is stored last.
// To get rid of this worker: publish a sw.js that only unregisters itself and deletes the caches.
const WAIT = 4000;
const PIXEL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const late = () => new Promise((done) => setTimeout(done, WAIT));
async function startCopy() {
  for (const name of (await caches.keys()).filter((n) => n.startsWith("tw-")).reverse()) {
    const hit = await (await caches.open(name)).match("/");
    if (hit) return hit;
  }
}
const noNet = () =>
  new Response(
    `<!doctype html><html lang="de-CH"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Ohne Verbindung</title>
<body style="margin:0;padding:48px 24px;font:18px/1.45 system-ui;color:#1b2130"><h1 style="font-size:30px;line-height:1.1;margin:0 0 12px">Ohne Verbindung geht diese Seite nicht</h1>
<p style="margin:0 0 28px">Strichcodes scannen und die Suche gehen weiter.</p>
<a href="/" style="display:block;background:#1b2130;color:#fff;text-align:center;text-decoration:none;font-weight:700;border-radius:99px;padding:20px">Zum Scanner</a>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );

async function page(url) {
  const net = fetch(url.href, { cache: "no-cache", redirect: "manual" });
  const copy = url.pathname === "/" ? await startCopy() : undefined;
  try {
    const answer = await (copy ? Promise.race([net, late()]) : net);
    if (answer && !(copy && answer.status >= 500)) return answer;
  } catch {}
  net.catch(() => {});
  return copy ?? noNet();
}
async function part(req, url) {
  const copy = await caches.match(req, { ignoreVary: true });
  // the name of parts changes with the content; pictures are stored anew with every build and must not hold up a slow page
  if (copy && !url.pathname.startsWith("/strichcodes/")) return copy;
  const net = fetch(req);
  try {
    const answer = await (copy ? Promise.race([net, late()]) : net);
    if (answer && !(copy && answer.status >= 500)) return answer;
  } catch (e) {
    if (!copy) {
      if (req.destination === "image") return fetch(PIXEL);
      throw e;
    }
  }
  net.catch(() => {});
  return copy;
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate") return e.respondWith(page(url));
  if (/^\/(_next\/static|strichcodes|products)\//.test(url.pathname) || e.request.destination === "image") e.respondWith(part(e.request, url));
});
