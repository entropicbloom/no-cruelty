"""research/sources.json: the day each source address was last read, one place for all of them.

  python3 scripts/source_dates.py                      check only: every address has a date or is named as undated
  python3 scripts/source_dates.py --write              take over the dates the research files state, drop unused addresses
  python3 scripts/source_dates.py --write 2026-12-22   the same, and new addresses without a stated date were read on that day

A date comes from the research (`checked`, `accessed`, `retrieved`, `read` next to the address, or the header of the
.md file), never from a guess. Addresses whose day is not known stay under `undated`. Not shown in the app.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "research" / "sources.json"
URL = re.compile(r"https?://[^\s\"'`«»<>\\{}|]+")
DAY = re.compile(r"\d{4}-\d\d-\d\d")
KEYS = ("checked", "accessed", "retrieved", "read", "dateRead")


def clean(u):
    u = u.rstrip(".,;:")
    while u.endswith(")") and u.count("(") < u.count(")"):
        u = u[:-1].rstrip(".,;:")
    return u


def collect():
    """address -> latest day stated for it in the research, or None"""
    found = {}

    def add(text, day):
        for u in map(clean, URL.findall(text)):
            found[u] = max(filter(None, (found.get(u), day)), default=None)

    def walk(o, day):
        if isinstance(o, dict):
            day = next((o[k][:10] for k in KEYS if isinstance(o.get(k), str) and DAY.match(o[k])), day)
            for v in o.values():
                walk(v, day)
        elif isinstance(o, list):
            for v in o:
                walk(v, day)
        elif isinstance(o, str):
            add(o, day)

    for f in sorted((ROOT / "research").glob("*.json")):
        if f == OUT:
            continue
        md = f.with_suffix(".md")
        head = re.search(r"\(abgerufen (\d{4}-\d\d-\d\d)", md.read_text().split("\n", 1)[0]) if md.exists() else None
        walk(json.loads(f.read_text()), head and head[1])
    walk(json.loads((ROOT / "data/shop-catalog.json").read_text())["items"], None)  # adds those of scripts/corrections.py
    return found


def main():
    args = sys.argv[1:]
    write, today = "--write" in args, next((a for a in args if DAY.fullmatch(a)), None)
    old = json.loads(OUT.read_text()) if OUT.exists() else {"accessed": {}, "undated": []}
    known = {u: d for d, us in old["accessed"].items() for u in us}
    undated, found = set(old["undated"]), collect()
    dates, missing = {}, []
    for u, day in found.items():
        day = max(filter(None, (day, known.get(u))), default=None)
        if day is None and u not in undated:
            day = today
            if day is None:
                missing.append(u)
        dates[u] = day
    if missing:
        sys.exit(f"{len(missing)} addresses without a date of access, e.g. {missing[:5]}")
    by_day = {d: sorted(u for u, x in dates.items() if x == d) for d in sorted({x for x in dates.values() if x}, reverse=True)}
    new = {"about": old.get("about", ""), "accessed": by_day, "undated": sorted(u for u, x in dates.items() if x is None)}
    if write:
        OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1) + "\n")
    elif new != old:
        sys.exit("research/sources.json is out of date: run python3 scripts/source_dates.py --write")
    print(f"{len(dates)} addresses:", ", ".join(f"{d}: {len(us)}" for d, us in by_day.items()), f"| undated: {len(new['undated'])}")


if __name__ == "__main__":
    main()
