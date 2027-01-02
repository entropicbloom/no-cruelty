#!/usr/bin/env python3
"""What the scanner did not find, most frequent first, and the photos visitors sent.

  python3 scripts/misses.py                    the lists
  python3 scripts/misses.py --photos           also look at the sent photos (a person at a terminal only)
  python3 scripts/misses.py --delete <number>  delete one photo (a visitor asks with this number)
  --local <dir>                                the local database of `wrangler pages dev --persist-to <dir>`

Reads the D1 database with wrangler (sign in once: npx wrangler login). Deletes photos older than 90 days first.
To add a product: research it by the rules in CLAUDE.md and add a line in the fitting research/store-*.json with its
barcode in `products`; after the catalog build it leaves this list by itself.
Barcodes proposed with «Strichcode ergänzen» are claims of visitors: check each one (the pack, the names below), then
add it to research/pack-codes.json or the research line. Nothing takes them over by itself.
"""
import json
import subprocess
import sys
import tempfile
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATABASE = "tierwohl"
PHOTO_DAYS = 90  # as in lib/misses.ts

args = sys.argv[1:]


def opt(name):
    return args[args.index(name) + 1] if name in args else None


LOCAL = opt("--local")


def query(sql):
    where = ["--local", "--persist-to", LOCAL] if LOCAL else ["--remote"]
    out = subprocess.run(["npx", "--yes", "wrangler", "d1", "execute", DATABASE, *where, "--json", "--command", sql], capture_output=True, text=True, cwd=LOCAL or ROOT)
    if out.returncode:
        if "no such table" in out.stdout + out.stderr:
            return []  # nothing was reported yet
        sys.exit(f"wrangler failed:\n{out.stdout}{out.stderr}")
    return json.loads(out.stdout[out.stdout.index("["):])[0]["results"]


def names_for(key):
    """The Open Food Facts names of one code, or of all codes of one weighed article (seven digits)"""
    files = ROOT / "public" / "strichcodes"
    if len(key) == 7 and key[0] == "2":
        found = [v for f in sorted(files.glob("*.json")) for c, v in json.loads(f.read_text()).items() if len(c) == 13 and c.startswith(key)]
    else:
        f = files / f"{key[-2:].zfill(2)}.json"
        found = [v for c, v in (json.loads(f.read_text()).items() if f.exists() else []) if c == key]
    return list(dict.fromkeys(f"{name} ({brand})" if brand else name for name, brand in found))


def main():
    cutoff = (date.today() - timedelta(days=PHOTO_DAYS)).isoformat()
    query(f"DELETE FROM photos WHERE day <= '{cutoff}'")
    number = opt("--delete")
    if number:
        if not (number.isalnum() and len(number) == 6):
            sys.exit("a number has six letters and digits")
        gone = query(f"DELETE FROM photos WHERE number = '{number.upper()}' RETURNING number")
        print("deleted" if gone else "no photo with this number")
        return

    index = json.loads((ROOT / "data" / "scan-products.json").read_text())
    known = {e for p in index for e in p.get("e", [])}
    weighed = {e[:7] for e in known if len(e) == 13 and e[0] == "2"}

    codes = {}
    for r in query("SELECT key, shop, code, answered, first, last, n FROM codes"):
        c = codes.setdefault(r["key"], {"n": 0, "shops": set(), "first": r["first"], "last": r["last"], "answered": 0, "code": r["code"]})
        c["n"] += r["n"]
        c["shops"] |= {r["shop"]} - {""}
        c["first"], c["last"] = min(c["first"], r["first"]), max(c["last"], r["last"])
        c["answered"] |= r["answered"]
    open_codes = {k: c for k, c in codes.items() if k not in known and k not in weighed}
    print(f"Barcodes without an entry: {len(open_codes)} (added since they were reported: {len(codes) - len(open_codes)})")
    for key, c in sorted(open_codes.items(), key=lambda x: (-x[1]["n"], x[0])):
        names = names_for(key)
        state = "answered by its name" if c["answered"] else "no answer" if names else "entirely unknown"
        code = f"{key} (weighed, e.g. {c['code']})" if len(key) == 7 and key[0] == "2" else key
        print(f"{c['n']:>4}x  {code}  {', '.join(sorted(c['shops'])) or 'no shop chosen'}  {c['first']}..{c['last']}  {state}")
        if names:
            print(f"       {'; '.join(names[:4])}" + (f"; {len(names) - 4} more" if len(names) > 4 else ""))

    entries = {p["id"]: p for p in index}
    links = query("SELECT code, product, shop, first, last, n FROM links ORDER BY n DESC, last DESC, code")
    waiting = [r for r in links if r["code"] not in known]
    print(f"\nProposed by visitors, to be checked: {len(waiting)} (added since: {len(links) - len(waiting)})")
    for r in waiting:
        p = entries.get(r["product"])
        several = "  ! proposed for more than one product" if len({x["product"] for x in waiting if x["code"] == r["code"]}) > 1 else ""
        print(f"{r['n']:>4}x  {r['code']} -> {r['product']}  {p['s'] + ': ' + p['l'] if p else 'no such entry any more'}  {r['shop'] or 'no shop chosen'}  {r['first']}..{r['last']}{several}")
        if p and p.get("n"):
            print(f"       its articles: {'; '.join(p['n'][:3])}" + (f"; {len(p['n']) - 3} more" if len(p["n"]) > 3 else ""))
        names = names_for(r["code"])
        if names:
            print(f"       Open Food Facts on the code: {'; '.join(names[:4])}")

    rows = query("SELECT shop, brand, name, first, last, n FROM names ORDER BY n DESC, last DESC")
    print(f"\nPhotographed, no entry to offer: {len(rows)}")
    for r in rows:
        print(f"{r['n']:>4}x  {' '.join(filter(None, [r['brand'], r['name']]))}  {r['shop'] or 'no shop chosen'}  {r['first']}..{r['last']}")

    photos = query("SELECT id, day, shop, code, brand, name, number, length(image) AS size FROM photos ORDER BY id")
    print(f"\nSent photos: {len(photos)}")
    show = "--photos" in args
    # a visitor's photo is for a person's eyes: never for a tool that runs this script (see CLAUDE.md)
    if show and not (sys.stdin.isatty() and sys.stdout.isatty()):
        sys.exit("--photos only in a terminal with a person in front of it")
    # outside iCloud, and gone when the script ends
    folder = tempfile.TemporaryDirectory(prefix="tierwohl-fotos-") if show else None
    for p in photos:
        print(f"  {p['number']}  {p['day']}  {p['shop'] or '-'}  {p['code'] or '-'}  {' '.join(filter(None, [p['brand'], p['name']])) or '-'}  {p['size'] // 1000} kB")
        if folder:
            data = query(f"SELECT hex(image) AS h FROM photos WHERE id = {int(p['id'])}")[0]["h"]
            (Path(folder.name) / f"{p['day']}-{p['number']}.jpg").write_bytes(bytes.fromhex(data))
    if folder:
        try:
            subprocess.run(["open", folder.name])
            input("The photos are open. Press Enter to delete the copies.")
        finally:
            folder.cleanup()


if __name__ == "__main__":
    main()
