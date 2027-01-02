"""Build data/shop-catalog.json from the research files.

Inputs (research/):
  mapping.json               store entries mapped to a rating (one per store+category+label)
  label-kompass-2026-11.json current STS-Label-Kompass ratings (verified 2026-11-29)
  label-overrides.json       {id: [displayLabel, examples]}: short German names for the app

Grades and points for anything rated via the Label-Kompass are always taken from
label-kompass-2026-11.json, never from mapping.json, so a typo in the mapping
cannot change a rating. Mismatches are printed.

Run: python3 scripts/build_shop_catalog.py
"""

import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
R = ROOT / "research"

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ast  # noqa: E402

# A duplicated id in a dict literal silently drops the earlier correction; refuse to build.
for _n in ast.walk(ast.parse((Path(__file__).resolve().parent / "corrections.py").read_text())):
    if isinstance(_n, ast.Dict):
        _ks = [k.value for k in _n.keys if isinstance(k, ast.Constant)]
        _d = sorted({k for k in _ks if _ks.count(k) > 1})
        if _d:
            sys.exit(f"duplicate keys in corrections.py: {_d}")

import corrections as C  # noqa: E402
import sorts as SORTS  # noqa: E402

mapping = json.loads((R / "mapping.json").read_text())
matrix = json.loads((R / "coop-tierwohlmatrix-2023.json").read_text())
M = {(r["category"], r["label"]): r["points"] for r in matrix["ratings"]}
# last values of the STS on its former page Essen mit Herz, same points, rows by product type and label
EMH = {(r["productType"], r["label"]): r["metrics"]["steps"] for r in json.loads((R / "emh-snapshot-2026-05.json").read_text())["entries"]}
EMH_PAGE = {"beef": "rindfleisch", "veal": "kalbfleisch", "pork": "schweinefleisch", "chicken": "poulet", "eggs": "eier", "milk": "milch"}  # the points stand on the page of the animal
EMH_URL = "https://web.archive.org/web/20260515155254/https://essenmitherz.ch/label-und-marken/"  # the page itself is gone
# Labels used in mapping.json for matrix rows -> row names in coop-tierwohlmatrix-2023.json
MX_ALIAS = {
    "CH-Gesetz (Schweizer Tierschutzverordnung)": "Schweizer Tierschutzverordnung",
    "IP-SUISSE": "IP-Suisse",
    "Coop Naturaplan / Bio Suisse": "Bio Suisse (Knospe) / Coop Naturaplan",
}
# Short names shown in the app
MX_DISPLAY = {
    "Schweizer Tierschutzverordnung": "Schweizer Gesetz",
    "EU Tierschutzverordnung": "EU-Gesetz",
    "Bio Suisse (Knospe) / Coop Naturaplan": "Knospe",
}
kompass = json.loads((R / "label-kompass-2026-11.json").read_text())
overrides_path = R / "label-overrides.json"
overrides = json.loads(overrides_path.read_text()) if overrides_path.exists() else {}

GRADE_KEY = {"Sehr gut": "SEHR_GUT", "Gut": "GUT", "Ausreichend": "AUSREICHEND", "Unbefriedigend": "UNBEFRIEDIGEND"}
CAT_DE = {"beef": "Rind", "veal": "Kalb", "pork": "Schwein", "chicken": "Poulet", "eggs": "Eier", "milk": "Milch",
          "turkey": "Truthahn", "lamb": "Lamm", "fish_seafood": "Fisch"}

K = {(r["category"], r["label"]): r for r in kompass["ratings"]}

SOURCES = [
    {
        "id": "sts-label-kompass",
        "name": "STS-Label-Kompass",
        "publisher": "Schweizer Tierschutz STS",
        "url": "https://sts-label-kompass.ch/label-produkt-suchen/",
        "year": "abgerufen am 29.11.2026",
        "scale": "Vier Stufen von Sehr gut bis Unbefriedigend, dazu Punkte bis zur Bestwertung (0 ist am besten). Rind, Kalb, Schwein, Poulet, Eier, Milch.",
    },
    {
        "id": "coop-tierwohlmatrix-2023",
        "name": "Coop Tierwohlmatrix",
        "publisher": "Coop, Punkte vom Schweizer Tierschutz STS",
        "url": "https://www.transgourmet.de/sites/default/files/2023-11/Tierwohlmatrix%20COOP.pdf",
        "year": "2023",
        "scale": "STS-Punkte bis zum Optimum, 0 bis 54, weniger ist besser, nach der Methode von Essen mit Herz. Verwendet für Truthahn und Lamm sowie für Standards, die der Label-Kompass nicht bewertet: Bio ohne Knospe (RAUS), EU-Bio, BTS- und Suisse-Garantie-Poulet, EU-Freilandeier. Ohne Stufe, weil die Farbskala der Matrix von Coop stammt.",
    },
    {
        "id": "essen-mit-herz-2026",
        "name": "Essen mit Herz",
        "publisher": "Schweizer Tierschutz STS",
        "url": EMH_URL,
        "year": "Stand Mai 2026",
        "scale": "STS-Punkte bis zum Optimum, 0 bis 54, weniger ist besser. Vorgänger des Label-Kompass. Nur für Labels, die der Label-Kompass nicht mehr bewertet, zum Beispiel Retour aux Sources, Optigal und Coop Freiland.",
    },
    {
        "id": "ali-benchmark-2026",
        "name": "Aquaculture Certification Schemes Benchmark",
        "publisher": "Aquatic Life Institute",
        "url": "https://www.ali.fish/resource-library/benchmark-2026",
        "year": "2026",
        "scale": "0 bis 10 Punkte für die Tierwohl-Vorgaben von Zertifikaten für Zuchtfisch, mehr ist besser. Bewertet die Richtlinien, nicht die Farmen.",
    },
    {
        "id": "fair-fish-catch",
        "name": "fair-fish database, WelfareCheck catch",
        "publisher": "fair-fish international association, CC BY 4.0",
        "url": "https://fair-fish-database.net/",
        "year": "abgerufen am 17.12.2026",
        "scale": "0 bis 10 Punkte für eine Fischart mit einer Fangmethode, mehr ist besser. Zählt, wie viele von 10 Schritten vom Suchen der Fische bis zum Töten gut abschneiden. Erst wenige Kombinationen geprüft, mit den anderen Skalen nicht vergleichbar.",
    },
]

# Assortment date of the groups researched later than the rest (`meta.date`)
CATEGORY_STAND = {**dict.fromkeys(("salad", "snack", "soup_sauce"), "2026-12-16"),
                  **dict.fromkeys(("cheese", "charcuterie", "asia", "ready_meal", "breaded", "baby", "milk_drinks", "yogurt_quark", "ice_cream",
                                   "chocolate", "sweets", "bakery"), "2026-12-17"),
                  **dict.fromkeys(("protein",), "2026-12-22")}

CATEGORY_NOTES = {
    "sandwich": "Bewertet nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten und bei Eiergerichten nach dem Ei; bei mehreren Zutaten zählt die schlechteste. Enthält ein Produkt Fleisch, zählt nur das Fleisch, Käse und Ei nennt der Hinweis. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "ready_meal": "Bewertet nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten und bei Eiergerichten nach dem Ei; bei mehreren Zutaten zählt die schlechteste. Enthält ein Produkt Fleisch, zählt nur das Fleisch, Käse und Ei nennt der Hinweis. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "salad": "Bewertet nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten und bei Eiersalaten nach dem Ei; bei mehreren Zutaten zählt die schlechteste. Das Ei in der Mayonnaise zählt, wenn es die einzige tierische Zutat ist. Fisch hat keinen Tierwohl-Wert (siehe Fisch und Meeresfrüchte). Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "snack": "Bewertet nach dem Fleisch, ohne Fleisch nach Käse oder anderen Milchprodukten; bei mehreren Zutaten zählt die schlechteste. Enthält ein Produkt Fleisch, zählt nur das Fleisch, Käse und Ei nennt der Hinweis. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "soup_sauce": "Bewertet nach dem Fleisch, bei Bouillon und Bratensauce nach Fleischextrakt oder Fett, ohne Fleisch nach Rahm, Käse oder Butter; bei mehreren Zutaten zählt die schlechteste. Fleischextrakt als Würze neben Fleisch oder Rahm zählt nicht. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), bei Suppen und Saucen ist sie deshalb selten angegeben.",
    "asia": "Bewertet nach dem Fleisch, ohne Fleisch nach Ei oder Milchprodukten; bei mehreren Zutaten zählt die schlechteste. Fisch und Crevetten haben keinen Tierwohl-Wert, bei Zuchtfisch steht, was für die Zucht vorgeschrieben ist. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "breaded": "Bewertet nur nach dem Fleisch. Käse oder Milch in Füllung und Panade zählen nicht. Fisch hat keinen Tierwohl-Wert (siehe Fisch und Meeresfrüchte). Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "baby": "Bewertet nach dem Fleisch, ohne Fleisch nach der Milch; bei mehreren Zutaten zählt die schlechteste.",
    "milk_drinks": "Milchgetränke übernehmen die Milch-Bewertung des Labels, ohne Label gilt das Gesetz des Landes, aus dem die Milch kommt.",
    "protein": "Hier stehen auch Produkte aus anderen Gruppen, zum Beispiel Joghurt, Drinks und Käse mit viel Protein. Bewertet nach der Milch, beim Fleisch nach dem Fleisch. «High Protein» sagt nichts über das Tierwohl.",
    "ice_cream": "Bewertet nach Milch und Rahm. Ei zählt nur, wenn seine Herkunft angegeben ist. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "chocolate": "Bewertet nach der Milch. Dunkle Schokolade ohne Milch ist nicht aufgeführt. «Hergestellt in der Schweiz» sagt nichts über die Herkunft der Milch. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "sweets": "Bewertet nach der Gelatine (meist vom Schwein) oder der Milch. Sorten ohne Gelatine sind nicht aufgeführt. Die Herkunft der Gelatine steht fast nie auf der Packung.",
    "bakery": "Bewertet nach Butter, Milch oder Rahm, ohne Milchprodukte nach dem Ei; bei mehreren Zutaten zählt die schlechteste. Ei neben Butter zählt nur, wenn seine Herkunft angegeben ist. Die Herkunft einer Zutat muss erst ab 20 Prozent Anteil deklariert werden (LIV Art. 16), deshalb fehlt sie oft.",
    "turkey": "Die Werte für Truthahn beruhen auf STS-Punkten von 2023 (Coop-Tierwohlmatrix), deshalb ohne Stufe.",
    "lamb": "Die Werte für Lamm beruhen auf dem STS-Wert von 2023 für Schweizer Lamm (Coop-Tierwohlmatrix), deshalb ohne Stufe.",
    "other_meat": "Für Kaninchen, Wild, Ziege, Pferd und Ente gibt es keine Tierwohl-Bewertung von Labels.",
    "fish_seafood": "Für Wildfang gibt es kaum Tierwohl-Bewertungen: fair-fish hat erst einzelne Arten mit einer Fangmethode geprüft, und MSC bewertet Bestände und Fischerei, nicht das Tierwohl. Zuchtfisch hat keinen Wert, sondern zwei Angaben: ob die Betäubung vorgeschrieben ist und ob das Label eine feste Höchstdichte nennt.",
    "cheese": "Käse, Butter und Joghurt übernehmen die Milch-Bewertung des Labels. Das gilt nur für Kuhmilch. Enthält ein Produkt Fleisch, etwa Speck, zählt nur das Fleisch.",
    "cream_butter": "Butter und Rahm übernehmen die Milch-Bewertung des Labels.",
    "yogurt_quark": "Joghurt und Quark übernehmen die Milch-Bewertung des Labels.",
    "cream_cheese": "Frischkäse übernimmt die Milch-Bewertung des Labels, bei Marken ohne Label die Herkunft der Milch, die der Hersteller angibt.",
    "charcuterie": "Wurst und Aufschnitt übernehmen die Fleisch-Bewertung der enthaltenen Tierart, bei Mischungen die schlechteste. Milchpulver oder Käse in der Wurst zählen nicht.",
    "egg_products": "Bewertet nach den Eiern, die der Hersteller angibt.",
    "mayonnaise": "Bewertet nach den Eiern, die der Hersteller angibt.",
}

# English helper text the research agents put in brackets; not part of the pack name.
EN_PAREN = re.compile(
    r"\s*\((?=[^)]*\b(no|incl|import|likely|variants|label|only|per|unclear|via|mixed|origin|brand|e\.g|various|several|whole|range|own|not|without|from|with|and|or)\b)[^)]*\)",
    re.I,
)


def clean_label(s: str) -> str:
    s = EN_PAREN.sub("", s).strip()
    s = re.sub(r"\s+", " ", s)
    return s


COUNTRY = {"CH": "Schweiz", "HU": "Ungarn", "NO": "Norwegen", "IE": "Irland", "DE": "Deutschland", "FR": "Frankreich",
           "UY": "Uruguay", "BR": "Brasilien", "IT": "Italien", "GR": "Griechenland", "ES": "Spanien", "AT": "Österreich",
           "NZ": "Neuseeland", "AU": "Australien", "NL": "Niederlande", "SI": "Slowenien", "PL": "Polen", "AR": "Argentinien",
           "EU": "EU", "VN": "Vietnam", "EC": "Ecuador", "CL": "Chile", "GB": "Grossbritannien", "UK": "Grossbritannien",
           "DK": "Dänemark", "BE": "Belgien", "US": "USA", "CA": "Kanada", "TR": "Türkei", "IS": "Island", "IN": "Indien"}


ORIGIN_FIX = {
    "mostly NZ": "meist Neuseeland, nicht belegt", "mostly CH": "meist Schweiz", "CH for Geflügel-Cervelas": "teils Schweiz",
    "made in CH": "verarbeitet in der Schweiz", "Norway": "Norwegen", "USA, Alaska": "USA (Alaska)",
    "NW Pacific FAO 61, Russia per user forum post": "Nordwestpazifik", "Atlantic, country not verified": "Atlantik",
    "Western Indian Ocean catch, processed in Thailand": "Indischer Ozean, verarbeitet in Thailand",
    "mostly import per user forum post": "meist Import, nicht belegt", "CH presumed": "vermutlich Schweiz",
    "made in Basel": "verarbeitet in der Schweiz", "NO u.a.": "Norwegen und andere", "diverse": "verschiedene",
    "Eier aus CH, Deutschland, Österreich, Italien": "Schweiz, Deutschland, Österreich, Italien",
    "EU, import": "EU", "Schweiz, LI": "Schweiz, Liechtenstein", "Niederlande, Italien, FR u.a.": "Niederlande, Italien, Frankreich und andere",
    "Italien, Frankreich, Grossbritannien, GR-style, Niederlande": "Italien, Frankreich, Grossbritannien, Niederlande",
    "Norwegen, Vietnam, Griechenland, Asia etc.": "Norwegen, Vietnam, Griechenland und andere", "wild catch": "Wildfang",
    "TH": "Thailand", "Nordostpazifik": "Nordostpazifik",
}


def origin_de(o):
    out = _origin_de(o)
    return ORIGIN_FIX.get(out, out)


def _origin_de(o):
    """Short German origin for display. Uncertain origins say so instead of guessing."""
    if not o:
        return None
    low = o.lower()
    head = re.split(r"\s*[(;]", o)[0].strip()
    if re.search(r"unknown|unbekannt|not stated|unclear|unverified|nicht angegeben", head.lower()) or not head:
        return "Herkunft unklar"
    if re.match(r"^(import|imported)\b", head, re.I):
        return "Import"
    parts = re.split(r"\s*[/,]\s*|\s+and\s+", head)
    names = [COUNTRY.get(p.upper(), p) for p in parts if p]
    out = ", ".join(dict.fromkeys(names))
    if out == "Schweiz" and re.search(r"assumed|partly|swissness|unclear|mostly", low):
        return "Schweiz, nicht für alle Produkte belegt"
    return out


make_id = C.entry_id


def corrected_entries():
    """mapping.json entries with the audit corrections applied. Ids are computed from the original entry."""
    by_id = {}
    for e in mapping["entries"]:
        by_id[make_id(e)] = dict(e)
    added = [(make_id(a), dict(a)) for a in C.ADD]
    entry = {**dict(added), **by_id}  # corrections reach the entries made from the research lines too
    unknown = [i for i in [*C.SET, *C.APPEND] if i not in entry] + [i for i in [*C.REMOVE, *C.LABELS, *C.MERGE_EVIDENCE] if i not in by_id]
    if unknown:
        sys.exit(f"corrections reference unknown ids: {unknown}")
    for i, src in C.MERGE_EVIDENCE.items():
        by_id[i]["evidence"] = list(dict.fromkeys(by_id[i].get("evidence", []) + by_id[src].get("evidence", [])))
    for i, fields in C.SET.items():
        entry[i].update(fields)
    for i, (extra, urls) in C.APPEND.items():
        if extra:
            entry[i]["noteDe"] = f"{entry[i].get('noteDe') or ''} {extra}".strip()
        entry[i]["evidence"] = list(dict.fromkeys(entry[i].get("evidence", []) + urls))
    unknown = C.REPLACED - set(by_id) - {i for i, _ in added}
    if unknown:
        sys.exit(f"replaced ids that do not exist: {sorted(unknown)}")
    for i in C.REMOVE:
        del by_id[i]
    out = [(i, e, C.LABELS.get(i)) for i, e in by_id.items() if i not in C.REPLACED | C.RENEWED]
    for i, a in added:
        if i in C.REPLACED:
            continue
        label = a.pop("_label", None)
        if isinstance(a.get("evidence"), str) and a["evidence"].startswith("@"):
            a["evidence"] = list(by_id[a["evidence"][1:]].get("evidence", []))
        out.append((i, a, label))
    for i, e, _ in out:
        C.estimate_entry(i, e)
    return out


problems = []
items = []
for iid, e, label_fix in corrected_entries():
    kind = e["ratingKind"]
    ov = C.RENAMED.get(iid) or label_fix or overrides.get(iid)
    it = {
        "id": iid,
        "store": e["store"],
        "category": e["category"],
        "fishType": e.get("fishType"),
        "label": (ov or [None])[0] or clean_label(e["brandLabel"]),
        "examples": (ov or [None, None])[1],
        "packName": e["brandLabel"],
        "origin": origin_de(e.get("origin")),
        "kind": kind,
        "grade": None,
        "points": None,
        "aliScore": None,
        "ratedAs": None,
        "sourceId": None,
        "sourceUrl": None,
        "basis": None,
        "basisUrl": None,
        "note": e.get("noteDe"),
        "evidence": [u for u in e.get("evidence", []) if "sts-label-kompass.ch" not in u],
        "confidence": e.get("confidence", "low"),
    }
    it["sorts"] = SORTS.sorts_of(it, e.get("sorts"))
    # every recorded product name, for the search; label and examples are searched anyway
    shown = f"{it['label']} {it['examples'] or ''}".lower()
    names = dict.fromkeys(re.sub(r"\s*\((?:Open Food Facts|OFF)[^)]*\)", "", str(n)).strip() for n in [*(e.get("names") or []), *(p.get("name") for p in e.get("products") or [])] if n)
    it["search"] = " | ".join(n for n in names if n.lower() not in shown) or None
    mb = e.get("mappingBasis")
    if isinstance(mb, dict):
        it["basis"], it["basisUrl"] = mb.get("text"), mb.get("url")
    elif isinstance(mb, str):
        it["basis"] = mb

    d = e.get("derivedFrom") or {}
    mx = e.get("matrix")
    if not mx and d.get("source") == "coop-tierwohlmatrix-2023":
        # one code path for all matrix rows, so points are checked against the transcribed matrix
        mx = {"category": d.get("category"), "label": MX_ALIAS.get(d.get("label"), d.get("label"))}
    if mx and kind != "none":
        # older STS points from the Coop matrix 2023: points only, never a grade
        old = mx.get("year") == "2026"  # Essen mit Herz, May 2026
        pts = (EMH if old else M).get((mx["category"], mx["label"]))
        if pts is None:
            problems.append(f"{iid} matrix value missing for {mx}")
            it["kind"] = "none"
        else:
            suffix = "" if mx["category"] == e["category"] else f", {CAT_DE[mx['category']]}"
            if e.get("points") is not None and e["points"] != pts and iid not in C.SET:
                problems.append(f"{iid} points in mapping {e['points']} != matrix {pts} ({mx})")
            name = MX_DISPLAY.get(mx["label"], mx["label"])
            it.update(points=pts, sourceId="essen-mit-herz-2026" if old else "coop-tierwohlmatrix-2023", sourceUrl=EMH_URL.replace("label-und-marken", f"labels-{EMH_PAGE[mx['category']]}") if old else matrix["url"],
                      ratedAs=f"{name}{suffix}, STS 2026 (frühere Bewertung)" if old else f"{name}{suffix}, STS 2023")
    elif kind == "floor" and d.get("source") == "coop-tierwohlmatrix-2023":
        # floor from the 2023 matrix (lamb): points only, no grade
        it.update(points=e["points"], sourceId=d["source"], sourceUrl=d.get("url"), ratedAs=d.get("label"))
    elif kind in ("mapped", "floor") and d.get("source") == "ali-benchmark-2026":
        # farmed fish rated via the certificate a label requires (e.g. Knospe shrimp must be Naturland)
        if e.get("aliScore") is None:
            problems.append(f"{iid} ALI {kind} without score")
            it["kind"] = "none"
        else:
            it.update(aliScore=e["aliScore"], sourceId="ali-benchmark-2026", sourceUrl=d.get("url"), ratedAs=d.get("label"))
    elif kind in ("direct", "mapped", "floor"):
        kcat = e["category"] if e["category"] in ("beef", "veal", "pork", "chicken", "eggs", "milk") else d.get("category")
        key = (kcat, e["kompassLabel"])
        r = K.get(key)
        if not r:
            problems.append(f"{it['id']} {e['store']}/{e['category']} {kind}: kompassLabel {e['kompassLabel']!r} not in Kompass for this category")
            it["kind"] = "none"
        else:
            rated_as = r["label"] if kcat == e["category"] else f"{r['label']}, {CAT_DE[kcat]}"
            it.update(grade=GRADE_KEY[r["grade"]], points=r["points"], ratedAs=rated_as, sourceId="sts-label-kompass", sourceUrl=r["url"])
            if e.get("points") is not None and e["points"] != r["points"] and iid not in C.SET:
                problems.append(f"{it['id']} points in mapping {e['points']} != Kompass {r['points']} ({r['label']})")

    elif kind in ("derived", "estimate"):
        src = d.get("source")
        if src == "sts-label-kompass":
            r = K.get((d.get("category"), d.get("label")))
            if not r:
                problems.append(f"{it['id']} derived: {d} not in Kompass")
                it["kind"] = "none"
            else:
                it.update(grade=GRADE_KEY[r["grade"]], points=r["points"], sourceId="sts-label-kompass", sourceUrl=r["url"],
                          ratedAs=f"{r['label']}, {CAT_DE[r['category']]}")
                if e.get("points") is not None and e["points"] != r["points"] and iid not in C.SET:
                    problems.append(f"{it['id']} derived points {e['points']} != Kompass {r['points']}")
        elif src == "coop-tierwohlmatrix-2023":
            if e.get("points") is None:
                problems.append(f"{it['id']} matrix derived without points")
                it["kind"] = "none"
            else:
                it.update(points=e["points"], sourceId=src, sourceUrl=d.get("url"), ratedAs=d.get("label"))
        elif src == "ali-benchmark-2026":
            if e.get("aliScore") is None:
                problems.append(f"{it['id']} ALI derived without score")
                it["kind"] = "none"
            else:
                it.update(aliScore=e["aliScore"], sourceId=src, sourceUrl=d.get("url"), ratedAs=d.get("label"))
        else:
            problems.append(f"{it['id']} derived with unknown source {src}")
            it["kind"] = "none"
    if it["kind"] == "estimate":
        it["grade"] = None  # an assumption, not a rating of this product
        if e.get("assigned"):
            it["assigned"] = True  # stated way of keeping, value of the nearest rated standard (C.FREE_RANGE_CH)
    items.append(it)

# Wild fish: catch method and what is known about it (research/wild-fish.json). No points on our scales;
# the fair-fish score is shown only where it exists for that species and the stated method.
_by_id = {i["id"]: i for i in items}
for iid, (label, examples) in C.NAMES.items():
    if iid in _by_id:
        _by_id[iid].update(label=label, examples=examples)
    elif iid not in C.REPLACED:
        problems.append(f"corrections.NAMES: {iid} is not in the catalog")
for w in json.loads((R / "wild-fish.json").read_text()):
    it = _by_id.get(w["id"])
    if it is None:
        if w["id"] not in C.REPLACED:
            problems.append(f"wild-fish.json: {w['id']} {w['label']} is not in the catalog")
        continue
    old = it["note"] or ""
    for s in (C._WILD_BASE, C.WILD):
        old = old.replace(s, "")
    it["note"] = re.sub(r"\s+", " ", f"{w['note']} {old}").strip()
    it["catch"] = w["catch"]
    if w["url"] and not w["fairFish"]:
        it["catchUrl"] = w["url"]
    if w["fairFish"]:
        it.update(fairFish=w["fairFish"], sourceId="fair-fish-catch", sourceUrl=w["fairFish"]["url"])

# Fishing gear read on packs and producer pages (research/fish-facts-2026-12-24.json), and one sourced sentence on what it
# means for the fish (research/fish-gear.json). Rows for another article or for one species of a mixed entry do not count.
_gear = json.loads((R / "fish-gear.json").read_text())
GEAR, GEAR_BY_HAND = _gear["gears"], _gear["entries"]
_gear_words = {"trawl": r"schleppnetz", "gillnet": r"kiemennetz", "longline": r"langleine", "purse_seine": r"ringwade", "dredge": r"dredge"}
_no_fish = re.compile(r"muschel|crevett|garnel|krebs|hummer|langust|krabb|tintenfisch|kalmar|calamar|o[ck]topus|pulpo|sepia|vongole|auster|jakobs|shrimp|scampi|surimi|krake", re.I)
_facts = {}
for r in json.loads((R / "fish-facts-2026-12-24.json").read_text())["rows"]:
    if r.get("gearClass") and r["appliesTo"] == "entry":
        said = re.sub(r"Haken und Langleinen|\(.*?\)", "", r["gear"] or "")
        for c, word in _gear_words.items():
            if re.search(word, said, re.I) and c not in r["gearClass"]:
                problems.append(f"fish-facts: {r['id']} {r['article']} says {r['gear']}, gearClass lacks {c}")
        _facts.setdefault(r["id"], []).append(r)
for iid, rows in _facts.items():
    it = _by_id.get(iid)
    if it is None or it.get("fishType") != "wild" or it["kind"] != "none":
        continue
    classes = list(dict.fromkeys(c for r in rows for c in r["gearClass"]))
    one = classes[0] if len(classes) == 1 else None
    names = [GEAR[c]["name"] for c in classes]
    fish = not _no_fish.search(" ".join([it["label"], *(str(r.get("species") or "") for r in rows)]))
    hand = GEAR_BY_HAND.get(iid)
    # a fair-fish score is for a method and species of its own, the general sentence could contradict it
    if one and fish and "text" in GEAR[one] and not hand and not it.get("fairFish"):
        it["gear"] = one
    said = it.get("catch")
    if said and (it.get("fairFish") or one and GEAR[one]["name"].lower() in said.lower()):
        continue  # written by hand in December and still right
    # what else the note says about the product stays
    rest = re.sub(r"Keine Bewertung: .*?\(siehe Fisch und Meeresfrüchte\)\.", "", it.get("note") or "")
    for b in (C._WILD_BASE, C.WILD):
        rest = rest.replace(b, "")
    if "Punktzahl" in rest or "Fangmethode" in rest:
        rest = ""
    it["catch"] = names[0] if one else f"{', '.join(names[:-1])} oder {names[-1]}, je nach Packung"
    it["evidence"] = list(dict.fromkeys([*it["evidence"], *(r["source"] for r in rows if r.get("source"))]))
    what = GEAR[one]["text"] if it.get("gear") else ""
    it["note"] = re.sub(r"\s+", " ", f"Für Wildfang gibt es keinen Tierwohl-Wert. Fangmethode laut {' und '.join(dict.fromkeys('Migipedia' if r['sourceType'] == 'Migipedia' else 'Packung' if 'Open Food Facts' in r['sourceType'] or r['sourceType'].startswith('Packung') else 'Hersteller' for r in rows))}: {it['catch']}. {what} {rest}").strip()
    if hand:
        it.update(catch=hand["catch"], note=f"{hand['note']} {rest}".strip())
    if it.get("gear"):
        it["catchUrl"] = GEAR[one]["sources"][-1]["url"]
    else:
        it.pop("catchUrl", None)
(ROOT / "data" / "gear.json").write_text(json.dumps({k: {"text": v["text"], "url": v["sources"][-1]["url"]} for k, v in GEAR.items() if "text" in v}, ensure_ascii=False, indent=1) + "\n")

# Farmed fish and shrimp: no welfare value, but two questions (user, 2026-12-24): is stunning prescribed, does the label
# set a fixed maximum density? Signs and sentences with their sources: research/fish-stunning-2026-12-24.json and
# research/fish-density-2026-12-24.json. The rule is proven, not what happens on the farm. Every entry must be listed
# there, so that a new one is decided and not guessed; mussels have no signs.
_stun, _dens = (json.loads((R / f"fish-{n}-2026-12-24.json").read_text()) for n in ("stunning", "density"))
_SIGN = {"ja": "+", "nein": "-", "unbekannt": "?"}
_stun_of, _dens_of = ({p["id"]: p for p in f["products"]} for f in (_stun, _dens))
_stun_url = {r["id"]: r["url"] for r in _stun["rules"]}
_dens_rule, _dens_law = ({r["id"]: r for r in _dens[k]} for k in ("rules", "laws"))
_FISH_OLD = re.compile(
    r"Bewertung des Aquatic Life Institute \(0 bis 10, höher ist besser\)[^.]*\.|Eine Punktzahl gibt es dafür nicht\.|Keine Bewertung: .*?\(siehe Fisch und Meeresfrüchte\)\."
    r"|Ohne Zertifizierung gibt es für Zuchtfisch keine Tierwohl-Bewertung\.|Bio-Fischzucht ist im Tierwohl-Benchmark des Aquatic Life Institute nicht bewertet\."
    r"|Für Knospe-(?:Lachs|Forellen)[^.]*\.|In Norwegen erlaubt das Gesetz höchstens 25 kg Lachs pro m³\.|Gezeigt ist der Naturland-Wert.*?kaum\.")
for iid in [*_stun_of, *_dens_of]:
    if iid not in _by_id and iid not in C.REPLACED:
        problems.append(f"fish signs: {iid} is not in the catalog")
for it in items:
    ali = it.get("aliScore")
    if it.get("fishType") != "farmed" and ali is None and it["id"] not in _stun_of:
        # a line whose fish is all farmed, by its own note, needs the signs too
        if it["kind"] == "none" and re.search(r"Laut Produktangaben:.*(Zucht|Aquakultur)", it.get("note") or "") and not re.search(r"Wildfang|Fang |Thon|uschel|Zucht oder|Land und Haltung nicht|Masago", it["note"]):
            problems.append(f"fish signs: {it['id']} {it['label']} holds farmed fish only, add it to both research files")
        continue
    st, d = _stun_of.get(it["id"]), _dens_of.get(it["id"])
    if st and st["sign"] is None:
        continue
    if not st or not d:
        sys.exit(f"farmed fish {it['id']} {it['label']}: add it to research/fish-stunning-2026-12-24.json and research/fish-density-2026-12-24.json")
    if it.get("points") is not None:
        sys.exit(f"farmed fish {it['id']} {it['label']} has STS points too")
    rule, law = _dens_rule[d["rule"]], _dens_law.get(d.get("law"))
    links = lambda *xs: [{"text": x["text"], **({"url": x["url"]} if x["url"] else {})} for x in xs if x]
    it["fish"] = {
        "code": _SIGN[st["sign"]] + _SIGN[rule["sign"]],
        "stunning": links({"text": st["text"], "url": _stun_url.get(st["rule"])}),
        "density": links(rule, law),
    }
    it["kind"] = "fish"
    # what the two sentences, or the one on the ALI benchmark, say now
    it["note"] = re.sub(r"\s+", " ", _FISH_OLD.sub("", it.get("note") or "")).strip() or None

# Availability (research/availability.json, matched entry by entry against the shops' own listings): the listing is the
# authority for what a shop sells. Listed entries get the links; entries it does not contain are kept in the research
# data but left out of the catalog. `store_only` (sandwiches, sushi: the online shop does not carry the group) and
# `unsure` stay visible. Only groups whose listing was read completely may hide anything.
# `regional`: Migros articles of the range «Aus der Region», read on Migipedia, because the listing shows those of one
# region only. As a status: every article of the entry on sale is such a one. As a list: these articles, with a price on
# Migipedia; `unsure` ones have none, that is no proof of sale: only the photo scanner knows them.
AVAIL = json.loads((R / "availability.json").read_text())
_DOUBT = re.compile(r"(Verfügbarkeit nicht bestätigt|Nur alte Belege; aktuelle Verfügbarkeit unklar|(Aktuelle )?Verfügbarkeit unklar)\.")
REGIONAL = "Regionale Artikel, auf Migipedia mit Preis geführt: nur in einem Teil der Migros-Filialen erhältlich."
REGIONAL_TOO = "Die Artikel «Aus der Region» gibt es nur in einem Teil der Migros-Filialen."
unsold = {}  # entry id -> names and addresses of regional articles without a price
hidden = []
for sid, a in AVAIL["stores"].items():
    complete = set(a["completeCategories"])
    for iid, x in a["entries"].items():
        it = _by_id.get(iid)
        if it is None:
            if iid not in C.REPLACED:
                problems.append(f"availability.json: {iid} is not in the catalog")
            continue
        if it["store"] != sid:
            sys.exit(f"availability.json: {iid} belongs to {it['store']}, not {sid}")
        if x["status"] not in ("listed", "regional", "not_listed", "store_only", "unsure"):
            sys.exit(f"availability.json: unknown status {x['status']} of {iid}")
        # next to the articles of the listing, a regional one says so in its name
        sold = [{"name": l["name"] if x["status"] == "regional" or "region" in l["name"].lower() else f"{l['name']} (Aus der Region)", "url": l["url"]}
                for l in x.get("regional", []) if not l.get("unsure")]
        unsold[iid] = [l for l in x.get("regional", []) if l.get("unsure")]
        if (x["status"] == "regional") != bool(sold) and x["status"] != "listed":
            sys.exit(f"availability.json: {iid} is regional exactly when a regional article with a price is named")
        if x["status"] in ("listed", "regional"):
            it["links"] = x["links"] + sold if x["status"] == "listed" else sold
            if it.get("note"):  # written before the listing was read
                it["note"] = _DOUBT.sub("", it["note"]).strip() or None
            if sold:
                it["note"] = " ".join(filter(None, [it.get("note"), REGIONAL if x["status"] == "regional" else REGIONAL_TOO]))
                # the search reads the names, not the links
                have = f"{it['label']} {it['examples'] or ''} {it['search'] or ''}".lower()
                it["search"] = " | ".join(filter(None, [it["search"], *dict.fromkeys(l["name"] for l in sold if l["name"].lower() not in have)])) or None
        elif x["status"] == "not_listed":
            if it["category"] not in complete:
                problems.append(f"{iid} {it['label']}: not listed, but the {sid} listing of {it['category']} is incomplete; still shown")
            else:
                hidden.append(iid)
_h = set(hidden)
researched = items  # the photo scanner also knows packs that a shop no longer lists
items = [i for i in items if i["id"] not in _h]
print(f"{len(hidden)} entries hidden: not in the shop's listing")

# Farmed fish: the same kind of fish in the same shop with both rules prescribed (research/fish-alternatives.json)
_alt = json.loads((R / "fish-alternatives.json").read_text())
_shown = {i["id"]: i for i in items}
for iid, g, far in [(*x, False) for x in _alt["entries"].items()] + [(*x, True) for x in _alt["elsewhere"].items()]:
    it, g = _shown.get(iid), _alt["groups"][g]
    if it is None:
        problems.append(f"fish-alternatives.json: {iid} is not shown")
        continue
    if it["fish"]["code"] == "++" or not 1 <= len(g["to"]) <= 2:
        sys.exit(f"fish-alternatives.json: {iid} has both signs itself, or not one or two others")
    for t in g["to"]:
        to = _shown.get(t["id"])
        # Denner has no listing to compare with
        sold = to and (to["store"] == "denner" or t["article"] in [l["name"] for l in to.get("links") or []])
        if not sold or (to["store"] != it["store"]) != far or to["category"] != it["category"] or to["fishType"] != "farmed" or to["fish"]["code"] != "++":
            sys.exit(f"fish-alternatives.json: {iid} -> {t['id']} {t['article']}: other shop, not on sale or without both signs")
    it["fish"]["others"] = {"form": g["form"], "items": [{"id": t["id"], "name": t["name"]} for t in g["to"]]}

# Pack photos (research/images.json, made by hand-checked selection): entry id -> photo in public/products, from Open Food Facts
if (R / "images.json").exists():
    _img = json.loads((R / "images.json").read_text())["entries"]
    for i in items:
        if g := _img.get(i["id"]):
            if not (ROOT / "public" / "products" / f"{g['ean']}.webp").exists():
                sys.exit(f"images.json: public/products/{g['ean']}.webp is missing")
            i["image"] = {k: g[k] for k in ("ean", "name", "w", "h")}

ids = Counter(i["id"] for i in items)
dupes = [k for k, v in ids.items() if v > 1]
if dupes:
    sys.exit(f"duplicate ids: {dupes}")

catalog = {
    "generated": "2026-11-29",
    "pointsMax": 54,
    # Observed ranges in the Label-Kompass data; STS does not publish thresholds.
    # Used only to draw the colour bands on the rail, never to assign a grade.
    "gradeThresholds": [
        {"grade": "SEHR_GUT", "maxPoints": 14.5},
        {"grade": "GUT", "maxPoints": 24.5},
        {"grade": "AUSREICHEND", "maxPoints": 38.5},
        {"grade": "UNBEFRIEDIGEND", "maxPoints": 54},
    ],
    "gradeThresholdsSource": "inferred from the 66 Label-Kompass ratings (Sehr gut 5-13, Gut 16-23, Ausreichend 26-38, Unbefriedigend 39-54)",
    "sources": SOURCES,
    "categoryNotes": CATEGORY_NOTES,
    # assortment checked later than `generated` (research/store-salad.md, store-snack.md, store-soup-sauce.md)
    "categoryStand": CATEGORY_STAND,
    # shops whose own online listing was compared entry by entry, with the date it was read
    "listings": {sid: a["read"] for sid, a in AVAIL["stores"].items()},
    "items": items,
}
(ROOT / "data" / "shop-catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=1) + "\n")

# Labels as good as the best of the five shops or better that none of them sells in this group (research/elsewhere.json)
_labels = json.loads((R / "elsewhere.json").read_text())["labels"]
elsewhere = {}
for t in ("beef", "veal", "pork", "chicken", "eggs", "milk"):
    rated = [i for i in catalog["items"] if i["category"] == t and i.get("points") is not None and i["kind"] in ("direct", "mapped", "derived", "floor")]
    shown = min(i["points"] for i in rated)
    # the earlier STS values are no yardstick for today's: KAGfreiland and Retour aux Sources beef both had 6 points in
    # May 2026. Such a label is named all the same, but only «better» when it beats everything in the list.
    top = min(i["points"] for i in rated if i["sourceId"] != "essen-mit-herz-2026")
    # by the names the label is rated under; one kind of a label on sale here counts for the label
    sold = {n for i in catalog["items"] if i["category"] == t for n in (i["label"], (i.get("ratedAs") or "").split(", ")[0])}
    sold |= {n for x in _labels if sold & set(x["kompass"]) for n in x["kompass"]}
    by_name = {}
    for e in kompass["ratings"]:
        if e["category"] != t or e["points"] > top or e["label"] in sold:
            continue
        lab = next((x for x in _labels if e["label"] in x["kompass"]), None)
        if lab is None:
            problems.append(f"elsewhere.json: {e['label']} ({t}, {e['points']} points) is missing")
        elif lab["name"] not in by_name or e["points"] < by_name[lab["name"]]["points"]:
            p = e["points"]
            by_name[lab["name"]] = {"name": lab["name"], "points": p, "grade": GRADE_KEY[e["grade"]], "better": p < shown, **({"lower": True} if p > shown else {}), "where": lab["where"], "url": lab["url"], "rating": e["url"]}
    if by_name:
        elsewhere[t] = sorted(by_name.values(), key=lambda x: x["points"])[:2]
(ROOT / "data" / "elsewhere.json").write_text(json.dumps(elsewhere, ensure_ascii=False, indent=1) + "\n")

print(f"{len(items)} items")
print(Counter(i["kind"] for i in items))
print(Counter(i["store"] for i in items))
if problems:
    print(f"\n{len(problems)} problems:")
    for p in problems:
        print("  " + p)

# ---------------------------------------------------------------------------
# Source file for the photo scanner (/scan): Label-Kompass ratings plus the
# retailer labels from the shop catalog that carry a Kompass grade, as aliases.
# ---------------------------------------------------------------------------
GRADE_KEY = {"Sehr gut": "SEHR_GUT", "Gut": "GUT", "Ausreichend": "AUSREICHEND", "Unbefriedigend": "UNBEFRIEDIGEND"}
SCAN_TYPES = {
    "beef": ("Rindfleisch", "Beef"), "veal": ("Kalbfleisch", "Veal"), "pork": ("Schweinefleisch", "Pork"),
    "chicken": ("Pouletfleisch", "Chicken"), "eggs": ("Eier", "Eggs"), "milk": ("Milch", "Milk"),
}
kompass_src = json.loads((ROOT / "research" / "label-kompass-2026-11.json").read_text())
scan_entries, seen_scan = [], set()

def add_scan(cat, label, grade_key, points, **extra):
    k = (cat, norm_key(label))
    if k in seen_scan:
        return
    seen_scan.add(k)
    scan_entries.append({"productType": cat, "label": label, "tier": grade_key, "metrics": {"points": points}, **extra})

def norm_key(s):
    return " ".join(s.lower().replace("-", " ").split())

for r in kompass_src["ratings"]:
    add_scan(r["category"], r["label"].replace("CH- Tierwohl", "CH-Tierwohl"), GRADE_KEY[r["grade"]], r["points"],
             citations=[{"title": f"STS-Label-Kompass: {r['label']}", "url": r["url"]}])
for i in researched:
    if i["category"] not in SCAN_TYPES or not i.get("grade") or i["kind"] not in ("direct", "mapped", "floor"):
        if not (i["kind"] == "derived" and i.get("grade") and i["category"] in ("milk", "eggs")):  # plain milk and eggs: the ingredient is the product
            continue
    if i["kind"] == "direct" and norm_key(i["label"]) == norm_key(i.get("ratedAs") or ""):
        continue
    notes = f"Bewertet als {i['ratedAs']}." if i.get("ratedAs") else None
    if i.get("basis"):
        notes = f"{notes} Zuordnung: {i['basis']}" if notes else f"Zuordnung: {i['basis']}"
    cites = [{"title": "STS-Label-Kompass", "url": i["sourceUrl"]}] if i.get("sourceUrl") else []
    if i.get("basisUrl"):
        cites.append({"title": "Beleg für die Zuordnung", "url": i["basisUrl"]})
    extra = {"notes": notes, "citations": cites}
    if i["kind"] == "floor":
        extra["floor"] = True
        extra["caveat"] = "Mindestwert: das Label selbst ist nicht bewertet, gezeigt ist, was die Herkunft mindestens garantiert. Kann besser sein."
    if note := (i.get("note") or "").replace(REGIONAL, "").replace(REGIONAL_TOO, "").strip():  # a label result names no shop's branches
        extra["caveat"] = f"{extra.get('caveat', '')} {note}".strip()
    add_scan(i["category"], i["label"], i["grade"], i["points"], **{k: v for k, v in extra.items() if v})

# Coop's organic line carries the Knospe (Bio Suisse) on Swiss products; a pack showing only "Naturaplan Bio"
# is rated as Knospe, not as one of its special lines (Natura-Beef, Demeter).
for cat in SCAN_TYPES:
    r = K.get((cat, "Knospe (Bio-Suisse)"))
    if r:
        add_scan(cat, "Naturaplan Bio", GRADE_KEY[r["grade"]], r["points"],
                 notes="Bewertet als Knospe (Bio-Suisse). Coop Naturaplan Bio trägt bei Schweizer Produkten die Knospe.",
                 citations=[{"title": "STS-Label-Kompass: Knospe (Bio-Suisse)", "url": r["url"]}])

scan_source = {
    "id": "sts-label-kompass",
    "name": "STS-Label-Kompass",
    "publisher": "Schweizer Tierschutz STS",
    "url": "https://sts-label-kompass.ch/label-produkt-suchen/",
    "language": "de",
    "region": "CH",
    "scoreSystem": {
        "type": "tiered",
        "tiers": [
            {"key": "SEHR_GUT", "rank": 1, "label": "Sehr gut", "color": "green", "description": "Stufe im STS-Label-Kompass"},
            {"key": "GUT", "rank": 2, "label": "Gut", "color": "yellow", "description": "Stufe im STS-Label-Kompass"},
            {"key": "AUSREICHEND", "rank": 3, "label": "Ausreichend", "color": "orange", "description": "Stufe im STS-Label-Kompass"},
            {"key": "UNBEFRIEDIGEND", "rank": 4, "label": "Unbefriedigend", "color": "red", "description": "Stufe im STS-Label-Kompass"},
        ],
        "secondaryMetric": {"key": "points", "name": "Punkte bis zur Bestwertung", "lowerIsBetter": True},
    },
    "productTypes": {k: {"de": v[0], "en": v[1]} for k, v in SCAN_TYPES.items()},
    "entries": scan_entries,
}
(ROOT / "data" / "sources" / "sts-label-kompass.json").write_text(json.dumps(scan_source, ensure_ascii=False, indent=1) + "\n")
print(f"scanner source: {len(scan_entries)} entries")

# ---------------------------------------------------------------------------
# Product index for the photo scanner: every article name and barcode we know per entry, also of entries a shop no
# longer lists (`gone`: a pack may still be at home). Barcodes: Open Food Facts pages cited as evidence, the pack
# photo, research/article-eans.json (shop article -> barcodes).
# ---------------------------------------------------------------------------
_eans = json.loads((R / "article-eans.json").read_text())["articles"]
# barcodes read on a pack itself, by entry
_packs = json.loads((R / "pack-codes.json").read_text())["entries"]
# weighing codes known from Open Food Facts only, matched to an entry by hand
_weighed = json.loads((R / "off-weighed.json").read_text())["entries"]
_fixed = json.loads((R / "off-fixed.json").read_text())["entries"]
_off = re.compile(r"openfoodfacts\.org/product/(\d{8,14})")
_status = {k: e["status"] for a in AVAIL["stores"].values() for k, e in a["entries"].items()}
_fresh = {"beef", "veal", "pork", "chicken", "turkey", "lamb"}
_meatless = {"milk", "cream_butter", "cheese", "cream_cheese", "yogurt_quark", "milk_drinks", "eggs", "egg_products", "mayonnaise", "ice_cream", "chocolate", "sweets"}
_meaty = re.compile(r"schinken|speck|wurst|fleisch|poulet|rind|kalb|lachs|thon|crevett|salami|prosciutto|jambon|lard", re.I)

def _meats(i):
    """Kinds of meat and fish in an entry, «-» for none, None when no source says."""
    if i["category"] in _fresh:
        return i["category"]
    if i["id"] in C.MEATS:
        return " ".join(C.MEATS[i["id"]]) or "-"
    return "-" if i["category"] in _meatless and not _meaty.search(i["label"]) else None

# The sign was seen on a photo of the pack itself (research lines of these entries)
_SEEN = {
    "co7f5d08a3": "Knospe",  # Betty Bossi Bio Buttergipfeli, 2023
    "mi4e24dde3": "Knospe",  # Migros Bio Fettuccine mit Ei, 2025
    "mi28383cc5": "Knospe",  # Migros Bio Joghurt griechisch, logo and licence line
}
def _logo(i, names):
    """The sign to look for on the shelf, shown with a suggestion that has no photo: only where the pack is known to carry it.
    That a shop's page names the label is not enough: Migros organic packs were seen without the Knospe their page shows,
    and Migros meat does not show the ladybird clearly."""
    rated, label = i.get("ratedAs") or "", i["label"]
    if i["id"] in _SEEN:
        return _SEEN[i["id"]]
    if i["kind"] in ("estimate", "none", "plant", "fish", "floor") or i["store"] == "migros":
        return None
    said = [x for x in ("IP-Suisse", "Demeter", "Naturafarm", "Natura-Beef", "Natura-Veal", "Cura Porc", "KAGfreiland") if x.lower() in label.lower()]
    # Denner's IP-SUISSE line has the ladybird on top of every pack photographed
    if said and (i["store"] == "denner" and said[0] == "IP-Suisse" or any(said[0].lower() in n.lower() for n in names)):
        return said[0]
    # Naturaplan of Swiss raw material: Bio Suisse says all but very few, and so do the packs photographed;
    # not where the card itself says that no pack of today was seen with it
    return "Knospe" if "Naturaplan" in label and rated.startswith("Knospe") and "haben wir sie hier nicht gesehen" not in (i.get("note") or "") else None

def _older(i):
    """What the STS gave the label itself in 2023, where today only a minimum is shown (named in the note)."""
    note = i.get("note") or ""
    if i["kind"] != "floor":
        return None
    if m := re.search(r"2023 hatte der STS es mit (\d+) von 100", note):
        return int(m.group(1))
    m = re.search(r"STS bewertete Naturafarm-Rind 2023 mit (\d+) Punkten", note)
    return round(100 * (1 - int(m.group(1)) / 54)) if m else None

products = []
for i in researched:
    arts = (i.get("links") or []) + unsold.get(i["id"], [])
    names = [l["name"] for l in arts] + re.split(r" \| |, ", i.get("examples") or "") + (i.get("search") or "").split(" | ")
    eans = _off.findall(" ".join(i["evidence"] or [])) + [e for l in arts for e in _eans.get(l["url"], [])] + [c["code"] for c in _packs.get(i["id"], []) + _weighed.get(i["id"], []) + _fixed.get(i["id"], [])]
    products.append({k: v for k, v in {
        "id": i["id"], "s": i["store"], "c": i["category"], "l": i["label"], "k": i["kind"], "g": i.get("grade"), "p": i.get("points"),
        "f": (i.get("fish") or {}).get("code"), "gone": i["id"] in _h, "n": sorted({n.strip() for n in names if n.strip() and n.strip() != i["label"]}),
        # sorts, to find a better one of the same kind (lib/better.ts)
        "o": i.get("sorts"),
        "m": _meats(i),
        "sp": next((x for x in (i.get("ratedAs") or "").split(", ") if x in ("Rind", "Kalb", "Schwein", "Poulet", "Truthahn", "Lamm", "Eier", "Milch")), None),
        "q": _older(i),
        # Naturaplan from Swiss raw material carries the Knospe but for very few products: its logo is what to look for
        "lg": _logo(i, names),
        # photo of the pack, shown with a suggestion: number in public/products, width, height, name of the photographed article
        "i": [i["image"][k] for k in ("ean", "w", "h", "name")] if i.get("image") and i["id"] not in _h and _img[i["id"]].get("taken", "") >= "2022" and _img[i["id"]].get("offer", True) else None,
        "fo": [[x["id"], x["name"]] for x in ((i.get("fish") or {}).get("others") or {}).get("items", [])],
        # shown to be sold in the shop now: in its own listing; Denner has none, there the proof of the research counts
        "v": 1 if _status.get(i["id"]) == "listed" or (i["store"] == "denner" and i["confidence"] != "low") else None,
        # wild fish has no welfare score: how it was caught, if known, and the fair-fish score
        **({"w": " · ".join(filter(None, [i.get("catch"), f"fair-fish: {i['fairFish']['score']} von 10" if i.get("fairFish") else None])) or "-"} if i.get("fishType") == "wild" and i["kind"] == "none" else {}),
        "x": i.get("gear"),
        # no page of its own to link to: the card shows basis, note and source itself
        **({"r": i.get("ratedAs"), "t": i.get("note") or i.get("basis"), "u": i.get("sourceUrl") or i.get("basisUrl")} if i["id"] in _h and not i.get("fish") else {}),
        # farmed fish: the reasons for both signs, the link belongs to the last sentence
        **({"t": " ".join(["Höchstdichte:", *(x["text"] for x in i["fish"]["density"]), "Betäubung:", i["fish"]["stunning"][0]["text"]]), "u": i["fish"]["stunning"][0].get("url")} if i["id"] in _h and i.get("fish") else {}),
        "e": sorted({e.lstrip("0") for e in eans}),
    }.items() if v})
# One barcode is one article: two entries must not rate it differently, not in two shops either (what one shop's page
# says about the pack holds for the other). Known cases, each with its reason; add none without one.
SAME_CODE = {
    "7627538438292",  # Coop: ready meals without a line, Pesto Pasta & Chicken
    "7613404906989",  # Migros: Bio Joghurt, Bio Birchermüesli
    "7623186672002",  # Migros: black tiger prawns from Vietnam, the M-Classic entry holds shrimp of unknown origin too
    "7610042061704",  # Stalden Choco-Lait: Suisse Garantie read at Migros only for this sort, the Coop entry holds others too
}
_codes = {}
for p in products:
    for e in p.get("e", []):
        _codes.setdefault(e, []).append(p)
_unknown = (set(_packs) | set(_weighed) | set(_fixed)) - {p["id"] for p in products}
if _unknown:
    sys.exit(f"pack-codes.json, off-weighed.json or off-fixed.json names entries that are not there: {_unknown}")
_clash = {k: v for k, v in _codes.items() if len({(p.get("p"), p.get("f")) for p in v}) > 1 and k not in SAME_CODE}
if _clash:
    sys.exit("one barcode, two ratings: " + "; ".join(f"{e}: " + ", ".join(f"{p['id']} {p['l']} ({p.get('p')})" for p in v) for e, v in _clash.items()))
(ROOT / "data" / "scan-products.json").write_text(json.dumps(products, ensure_ascii=False, separators=(",", ":")) + "\n")
# what /api/miss/link accepts as a product
(ROOT / "data" / "product-ids.json").write_text(json.dumps([p["id"] for p in products], separators=(",", ":")) + "\n")
(ROOT / "data" / "scan-others.json").write_text(json.dumps(json.loads((R / "other-articles.json").read_text())["articles"], ensure_ascii=False, separators=(",", ":")) + "\n")
print(f"scanner products: {len(products)} entries, {len({e for x in products for e in x.get('e', [])})} barcodes")
