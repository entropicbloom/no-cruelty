"""The links to points of sale in research/elsewhere.json still work and still say what we quote: python3 scripts/check_links.py"""
import html
import json
import re
import sys
from pathlib import Path

from fetch import Refused, get

bad = 0
for lab in json.loads((Path(__file__).resolve().parent.parent / "research" / "elsewhere.json").read_text())["labels"]:
    if not lab["url"]:
        continue
    try:
        text = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", get(lab["url"]).decode("utf-8", "replace"))))
        ok = lab["quote"] in text
        print(f"{'ok' if ok else 'QUOTE GONE'}: {lab['name']} {lab['url']}")
    except (Refused, OSError) as e:
        ok = False
        print(f"NOT READ: {lab['name']} {lab['url']}: {e}")
    bad += not ok
sys.exit(1 if bad else 0)
