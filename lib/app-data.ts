// Only in the app: the data the pages are drawn from, and newer data from the server without a new version in the stores.
// Data only, never code. scripts/app_data.mjs writes the files and a manifest with every build, of the website and of the
// app. The manifest built in says what the app has; is the server's newer, the files that differ are loaded, checked and
// stored in one step, else nothing changes. A newer version of the app outweighs what was stored before it.
// What the app is made of stays as installed: pages, product groups, sorts, logos, and with them the code.
import { SERVER } from "./app";
import { CATEGORIES, STORES } from "./base";

/** Raise it, and DATA_FORMAT in scripts/app_data.mjs, when older code cannot read the data any more (scripts/test_app.mjs) */
export const DATA_FORMAT = 1;
export interface Manifest {
  format: number;
  /** when it was built */
  made: string;
  /** name -> [address, hash] */
  files: Record<string, [string, string]>;
}

const done = <T>(request: IDBRequest<T>) => new Promise<T>((ok, no) => ((request.onsuccess = () => ok(request.result)), (request.onerror = () => no(request.error))));
let opened: Promise<IDBDatabase> | null = null;
function database() {
  if (!opened) {
    const open = indexedDB.open("tierwohl-daten", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    opened = done(open);
    opened.catch(() => (opened = null));
  }
  return opened;
}
const files = async (mode: IDBTransactionMode) => (await database()).transaction("files", mode).objectStore("files");

/** FNV-1a, as in scripts/app_data.mjs: enough to tell files apart and to notice a half loaded one */
export function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}

let own: Promise<Manifest> | null = null;
const builtIn = () => (own ??= fetch("/daten/app/manifest.json").then((r) => r.json() as Promise<Manifest>));
const counts = (kept: Manifest | undefined, built: Manifest): kept is Manifest => !!kept && kept.format === DATA_FORMAT && kept.made > built.made;

/** The stored newer file, undefined: the built in one is current */
export async function stored(name: string): Promise<string | undefined> {
  try {
    const built = await builtIn(), store = await files("readonly");
    const [kept, text] = await Promise.all([done<Manifest | undefined>(store.get("manifest")), done<string | undefined>(store.get(name))]);
    return counts(kept, built) ? text : undefined;
  } catch {
    return undefined; // without the database the app has its own data
  }
}

/** "new": other data than before is in place now. "old": the server's data needs a newer app. */
export async function update(): Promise<"new" | "old" | "same"> {
  const load = async (path: string) => {
    const res = await fetch(SERVER + path, { cache: "no-store", signal: AbortSignal.timeout?.(30000) });
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    return res.text();
  };
  const built = await builtIn();
  const live = JSON.parse(await load("/daten/app/manifest.json")) as Manifest;
  if (live.format > DATA_FORMAT) return "old";
  const kept = await done<Manifest | undefined>((await files("readonly")).get("manifest"));
  const now = counts(kept, built) ? kept : built;
  if (live.format !== DATA_FORMAT || live.made <= now.made) return "same";
  const todo = Object.entries(live.files).filter(([name, [, h]]) => built.files[name]?.[1] !== h);
  const loaded: [string, string][] = [];
  for (const [name, [path, h]] of todo) {
    const text = now.files[name]?.[1] === h ? await stored(name) : undefined;
    const got = text ?? (await load(path));
    // another build went live in between: the next check takes it
    if (hash(got) !== h) throw new Error(`changed ${path}`);
    loaded.push([name, got]);
  }
  const store = await files("readwrite");
  store.clear();
  for (const [name, text] of loaded) store.put(text, name);
  await done(store.put(live, "manifest"));
  await new Promise<void>((ok, no) => ((store.transaction.oncomplete = () => ok()), (store.transaction.onabort = () => no(store.transaction.error))));
  return Object.keys(live.files).some((name) => live.files[name][1] !== now.files[name]?.[1]) ? "new" : "same";
}

/** The files the pages are made of, as in scripts/app_data.mjs; the barcode names are read when needed */
const PAGE_DATA = ["shop-catalog.json", "scan-products.json", "scan-others.json", "elsewhere.json", "gear.json", "moved.json", "fish-gear.json"];

/** Loads the data the pages are drawn from, before any of them is: the stored newer files, else the built in ones. */
export async function ready() {
  const loaded = await Promise.all(
    PAGE_DATA.map(async (name) => {
      const newer = await stored(name);
      return [name, newer ? JSON.parse(newer) : await (await fetch(`/daten/app/${name}`)).json()] as const;
    }),
  );
  const data = Object.fromEntries(loaded);
  // an older app cannot show a shop or group added since: such entries are left out of scanner and search
  data["scan-products.json"] = (data["scan-products.json"] as { s: string; c: string }[]).filter((p) => STORES.some((s) => s.id === p.s) && CATEGORIES.some((c) => c.id === p.c));
  (globalThis as { __tierwohl?: object }).__tierwohl = data;
}
