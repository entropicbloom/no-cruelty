"""Which articles does Migipedia's search show that our Migros data does not know? Run by hand, changes nothing.

  python3 scripts/migipedia_gaps.py                    regional articles (label «Aus der Region»)
  python3 scripts/migipedia_gaps.py --all              every article with an animal product in its name
  python3 scripts/migipedia_gaps.py --json out.json    also writes the full list, for the research that follows
  python3 scripts/migipedia_gaps.py --max 100          at most 100 search pages (default 1000; the regional ones took 880, about 20 minutes)

Why: the listing on migros.ch shows the regional articles of one region only (research/round-2026-12-23.md). A search
page shows at most 24 articles, so the script starts with TERMS and goes on with the words of the names it finds, until
no new word is left. «Schweizer» finds nearly every regional article (1405 on 2026-12-23, 1401 were read through the
other words): compare its number of hits with the articles found. The search does not know every page: seasonal articles can be missing in it, e.g.
220660525011 «Grill mi Aus der Region Schweins Nierstück». An article counts as known when its number stands anywhere
in research/, so also with the articles left open. A page that does not load is tried once more and
then left out. When the site refuses, the script stops and reports what it has read so far.
"""
import argparse
import http.client
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
REGIONAL = "L28"  # Migipedia's label «Aus der Region»
TERMS = """Schweizer Rindfleisch Kalbfleisch Schweinefleisch Poulet Trute Lamm Hackfleisch Plätzli Braten Geschnetzeltes Burger Spiess
Grill Theke Bratwurst Cervelas Wienerli Cipollata Saucisson Saucisse Salsiz Landjäger Salami Salametti Mortadella Lyoner
Fleischkäse Aufschnitt Schinken Rohschinken Speck Coppa Trockenfleisch Mostbröckli Pastete Eier Freilandeier Milch Vollmilch
Milchdrink Buttermilch Ziegenmilch Schafmilch Rahm Butter Käse Raclette Fondue Gruyère Emmentaler Appenzeller Tilsiter
Bergkäse Alpkäse Mutschli Weichkäse Reibkäse Tomme Vacherin Sbrinz Ziegenkäse Schafkäse Frischkäse Formaggio Formaggella
Büscion Mozzarella Hüttenkäse Mascarpone Ziger Joghurt Quark Creme Flan Forelle Saibling Egli Zander Felchen Lachs Crevetten
Ravioli Spätzli Lasagne Pizza Quiche Wurstsalat Glace""".split()
FOOD = "supermarkt/lebensmittel"
# groups that may hold animal products; drinks, fruit, bread and so on are left to the name
ANIMAL = re.compile(r"fleisch(?!konserven)|milchprodukte|fisch|fertiggerichte|spaetzli|glace")
DRINKS = re.compile(r"getraenke-heiss-kalt|apero-getraenke")
NAME = re.compile(r"fleisch|wurst|schinken|speck|käse|chäs|milch|rahm|butter|joghurt|quark|\beier|picknickei|poulet|lachs|thon|crevett|glace|ravioli|tortell", re.I)
# words that say nothing about the sort
SKIP = set("aus der region die und mit ohne für von vom den des das im in am an ca stück gramm prozent fett migros classic".split())


def known_numbers():
    """Article numbers that stand in research/, as an address of migros.ch or Migipedia"""
    out = set()
    for f in (ROOT / "research").glob("*.json"):
        out |= set(re.findall(r"(?:migros\.ch/(?:\w\w/)?(?:product/)?(?:[a-z0-9-]*-)?)(\d{12})(?!\d)", f.read_text()))
    return out


class Refused(Exception):
    """The site refuses or shows something else: no further page is read, what was read is still reported"""


def search(term, label):
    """(number of hits, the first 24 articles) of one search page, None when it did not load"""
    url = "https://migipedia.migros.ch/de/suche?term=" + quote(term) + (f"&label={label}" if label else "")
    req = urllib.request.Request(url, headers={"User-Agent": "tierwohl-research/1.0"})
    try:
        page = urllib.request.urlopen(req, timeout=40).read().decode()
    except urllib.error.HTTPError as e:
        if e.code < 500 or e.code == 503:
            raise Refused(f"Migipedia answered {e.code} for «{term}»: stopped, do not go around it")
        return None
    except (OSError, http.client.HTTPException):  # timeout, connection lost
        return None
    data = "".join(json.loads(f'"{m}"') for m in re.findall(r'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)', page))
    n = re.search(r'"tab":"products","count":(\d+)', data)
    if not n:
        raise Refused(f"no result count for «{term}»: the page changed or asks for a check, look at it in a browser")
    i = data.find('"products":[{"id"')
    return int(n[1]), json.JSONDecoder().raw_decode(data[i + len('"products":'):])[0] if i >= 0 else []


def row(x):
    price = x["price"] if isinstance(x.get("price"), dict) else None
    path = next((c["slug"] for c in x.get("categories") or [] if isinstance(c, dict)), "")
    return {"id": x["id"], "name": x["name"], "price": price and f"{price['amount']:.2f} / {price.get('displayQuantity')}",
            "until": price and str(price.get("validTo"))[:10], "path": path, "url": f"https://migipedia.migros.ch/de/{x['id']}"}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--all", action="store_true", help="not only regional articles")
    ap.add_argument("--max", type=int, default=1000, help="search pages to read")
    ap.add_argument("--json", type=Path)
    a = ap.parse_args()
    label = None if a.all else REGIONAL
    queue, done, found, cut = list(TERMS), set(), {}, {}
    failed, stopped, tried = [], None, []
    while queue and len(done) < a.max:
        term = queue.pop(0)
        if term.lower() in done:
            continue
        done.add(term.lower())
        try:
            result = search(term, label)
            if result is None:  # once more after a pause, then without this word
                time.sleep(10)
                result = search(term, label)
        except Refused as e:
            stopped = e
            break
        if result is None:
            failed.append(term)
            if len(failed) >= 5 and failed[-5:] == tried[-4:] + [term]:
                stopped = "five words in a row did not load"
                break
            tried.append(term)
            continue
        tried.append(term)
        n, items = result
        if n > len(items):
            cut[term] = n
        for x in items:
            if x["id"] in found:
                continue
            found[x["id"]] = r = row(x)
            if ANIMAL.search(r["path"]) or NAME.search(r["name"]):  # the words of a carrot juice lead nowhere
                queue += [w for w in re.findall(r"[^\W\d_]{4,}", r["name"]) if w.lower() not in SKIP | done]
        time.sleep(1)
    known = known_numbers()
    animal = [r for r in found.values() if r["path"].startswith(FOOD) and not DRINKS.search(r["path"]) and (ANIMAL.search(r["path"]) or NAME.search(r["name"]))]
    gaps = sorted((r for r in animal if r["id"] not in known), key=lambda r: (r["path"], r["name"]))
    path = None
    for r in gaps:
        if r["path"] != path:
            path = r["path"]
            print(f"\n{path.removeprefix(FOOD + '/')}")
        print(f"  {r['id']}  {r['name']}  {r['price'] or 'ohne Preis'}")
    print(f"\n{len(done)} search pages, {len(found)} articles, {len(animal)} with animal products, {len(gaps)} not in our data")
    if queue:
        print(f"{len({w.lower() for w in queue} - done)} words not searched: raise --max for a fuller list")
    print("more than 24 hits, the rest only seen through other words: " + ", ".join(f"{t} ({n})" for t, n in cut.items()))
    if failed:
        print("did not load, not searched: " + ", ".join(failed))
    if stopped:
        print(f"NOT COMPLETE: {stopped}")
    if a.json:
        a.json.write_text(json.dumps(gaps, ensure_ascii=False, indent=1) + "\n")
    if stopped:
        sys.exit(1)


if __name__ == "__main__":
    main()
