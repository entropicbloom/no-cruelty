#!/usr/bin/env python3
"""Names for barcodes no catalog entry has: python3 scripts/off_names.py <off-ch.jsonl>

Input: the Swiss products of the Open Food Facts database export, one JSON object per line. Writes
public/strichcodes/<last two digits>.json, {barcode: [name, brand]}, with a third element 1 for a product
confirmed vegan (scripts/vegan.py). The photo scanner loads one of these small
files when it reads a barcode it does not know, and searches with the name. Data: Open Food Facts, ODbL 1.0.
"""
import html
import json
import re
import sys
from pathlib import Path

from vegan import confirmed

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "strichcodes"


def clean(s, n):
    return " ".join(re.sub(r"<[^>]*>", " ", html.unescape(html.unescape(s or ""))).split())[:n]


def valid(c):
    d = [int(x) for x in c[::-1]]
    return len(c) in (8, 12, 13) and (10 - sum(x * (3 if i % 2 else 1) for i, x in enumerate(d) if i) % 10) % 10 == d[0]


known = {e for p in json.loads((ROOT / "data" / "scan-products.json").read_text()) for e in p.get("e", [])}
files, n = {f"{i:02d}": {} for i in range(100)}, 0
with open(sys.argv[1]) as f:
    for line in f:
        x = json.loads(line)
        raw = str(x.get("code", ""))
        code, name = raw.lstrip("0"), clean(x.get("product_name"), 90)
        if code in known or len(name) < 3 or not valid(raw.lstrip("0").zfill(8 if len(code) <= 8 else 13)):
            continue
        files[code[-2:]][code] = [name, clean((x.get("brands") or "").split(",")[0], 40)] + ([1] if confirmed(x) else [])
        n += 1
OUT.mkdir(parents=True, exist_ok=True)
for k, v in files.items():
    (OUT / f"{k}.json").write_text(json.dumps(dict(sorted(v.items())), ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"{n} barcodes with a name in {len(files)} files")
