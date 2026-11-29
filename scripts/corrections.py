"""Corrections from the audit of 2026-11-29 (research/audit-2026-11-29.md).

mapping.json stays the untouched research record. Every change the audit
confirmed is applied here, keyed by catalog id, so each one can be traced
back to its finding.

Field names follow mapping.json. Extra field:
  matrix: {"category", "label"}  rate via research/coop-tierwohlmatrix-2023.json
                                 (older STS points, no grade)
"""

KN = "sts-label-kompass"


def kompass(category, label):
    return {"category": category, "label": label, "source": KN}


# Last ratings by Essen mit Herz (STS) before it was replaced, from research/emh-snapshot-2026-05.json
EMH_RAS = "Essen mit Herz (STS) bewertete Retour aux Sources bis Mai 2026 mit TOP"
EMH_LIDL_BIO = "Essen mit Herz (STS) bewertete Lidl Bio Organic (CH) bis Mai 2026 mit"
BIO_RAUS = (
    "Bio ohne Knospe: Der STS-Label-Kompass bewertet die Linie nicht. Die Schweizer Bio-Verordnung verlangt "
    "regelmässigen Auslauf, gezeigt sind die STS-Punkte für RAUS (2023) als Mindestwert."
)
EU_BIO = "EU-Bio ist im aktuellen Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte für EU-Bio von 2023."

# id -> fields to set
SET = {
    # --- Swiss organic without Knospe: floor at RAUS (matrix 2023) instead of CH law ---
    "al35f797d8": {"ratingKind": "floor", "matrix": {"category": "beef", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} {EMH_RAS} (6 Schritte)."},
    "al076cc31e": {"ratingKind": "floor", "matrix": {"category": "eggs", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} {EMH_RAS} (10 Schritte)."},
    "al8ac95f1f": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} {EMH_RAS} (13 Schritte)."},
    "al5a100bd4": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. {EMH_RAS} (Milch, 13 Schritte)."},
    "al16dba023": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. {EMH_RAS} (Milch, 13 Schritte)."},
    "al1ebbce0b": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. {EMH_RAS} (Milch, 13 Schritte)."},
    "alabe8ce2c": {"ratingKind": "floor", "matrix": {"category": "beef", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen vom Rindfleisch. {EMH_RAS} (Rind, 6 Schritte)."},
    "lia1e26589": {"ratingKind": "floor", "matrix": {"category": "eggs", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} {EMH_LIDL_BIO} TOP (12 Schritte)."},
    "libae6b633": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Essen mit Herz (STS) bewertete Bio Organic Milch bis Mai 2026 mit OK (17 Schritte)."},
    "lid9acce47": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. Essen mit Herz (STS) bewertete Bio Organic Milch bis Mai 2026 mit OK."},
    "li081942e5": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. Essen mit Herz (STS) bewertete Bio Organic Milch bis Mai 2026 mit OK."},
    "li0c7c21a0": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. Essen mit Herz (STS) bewertete Bio Organic Milch bis Mai 2026 mit OK."},

    # --- Lidl Bio Weiderind is the Silvestri Bio-Weiderind programme ---
    "li57282e6f": {"ratingKind": "mapped", "kompassLabel": "Silvestri Weiderind Bio", "matrix": None, "derivedFrom": None, "confidence": "medium",
                   "mappingBasis": {"text": "Bio Suisse führt Lidl Bio-Weiderind als Silvestri-Programm; ältere Packungen zeigen das Silvestri-Logo.",
                                    "url": "https://bioaktuell.ch/fileadmin/documents/ba/Markt/Fleisch/Bio_Rindfleisch_Absatzmoeglichkeiten_2023_def.pdf"},
                   "noteDe": "Neuere Packungen zeigen das Silvestri-Logo vorne nicht mehr. Bitte Packung prüfen."},

    # --- EU-Bio: STS points 2023 instead of the EU-law floor ---
    "mibc4f5c22": {"ratingKind": "direct", "matrix": {"category": "eggs", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None, "noteDe": EU_BIO},
    "li1b1409db": {"ratingKind": "direct", "matrix": {"category": "eggs", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None, "noteDe": EU_BIO},
    "al12fd7cb6": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None, "noteDe": EU_BIO},
    "miaa95ae9b": {"ratingKind": "derived", "matrix": {"category": "eggs", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"Übernommen von den Bio-Eiern. {EU_BIO}"},
    "co23fca831": {"ratingKind": "derived", "matrix": {"category": "eggs", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"Bio-Eier aus Import, übernommen von den Eiern. {EU_BIO}"},
    "li9326f6ba": {"ratingKind": "derived", "matrix": {"category": "milk", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"Übernommen von der Milch. {EU_BIO}"},
    "mi1360241a": {"ratingKind": "derived", "matrix": {"category": "beef", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Teils importiertes EU-Bio-Fleisch, gemischt Schwein und Rind. Gezeigt ist der schlechteste Wert (EU-Bio Rind, STS 2023). Schweizer Artikel mit Knospe wären Gut."},

    # --- BTS and Suisse Garantie poultry: STS points 2023 (32) ---
    "mi48836b80": {"ratingKind": "mapped", "matrix": {"category": "chicken", "label": "BTS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Optigal erfüllt BTS. Der Label-Kompass bewertet BTS-Poulet nicht, gezeigt sind die STS-Punkte für BTS von 2023. Umstellung auf IP-Suisse bis Ende 2027 angekündigt."},
    "co735b8102": {"ratingKind": "mapped", "matrix": {"category": "chicken", "label": "BTS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Coop-Standardpoulet erfüllt BTS. Der Label-Kompass bewertet BTS-Poulet nicht, gezeigt sind die STS-Punkte für BTS von 2023. «Mit Wintergarten» ist nicht separat bewertet."},
    "al45e19e5c": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "Suisse Garantie"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Suisse Garantie ist für Poulet im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023."},
    "al9eec7f31": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "Suisse Garantie"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Suisse Garantie ist für Poulet im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023."},
    "dee775cc8e": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "Suisse Garantie"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Suisse Garantie ist für Poulet im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023."},
    "de401a3dc6": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "Suisse Garantie"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Suisse Garantie ist für Poulet im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023."},
    "lid7ab07b6": {"ratingKind": "direct", "matrix": {"category": "chicken", "label": "Suisse Garantie"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Trägt laut lidl.ch Suisse Garantie, für Poulet im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023. Lidl garantiert für Frischgeflügel mindestens STS-Tierwohlrating C."},
    "li14226590": {"ratingKind": "floor", "origin": "DE, AT",
                   "noteDe": "Ohne Tierwohl-Label, Mindeststandard EU-Gesetz. Lidl garantiert für Frischgeflügel inklusive Import mindestens STS-Tierwohlrating C."},
    "lif319f1f6": {"noteDe": "Für Truten aus Import gibt es keine Bewertung. Lidl garantiert für Frischgeflügel inklusive Import mindestens STS-Tierwohlrating C."},

    # --- Coop Naturafarm beef without Natura-Beef mark: programme not proven, floor at CH law ---
    "cod5044302": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None,
                   "noteDe": "Ohne Natura-Beef-Aufschrift ist das Programm nicht belegt, gezeigt ist das Schweizer Gesetz als Mindestwert. STS bewertete Naturafarm-Rind 2023 mit 8 Punkten, damals gleich wie Natura-Beef. Packung prüfen."},
    # Naturafarm sausages contain beef; Naturafarm beef is unproven (see cod5044302), so the worst species is CH-law beef
    "co6bbf118a": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": kompass("beef", "CH-Gesetzgebung"),
                   "noteDe": "Mischprodukte mit Schwein, Rind und Poulet. Naturafarm-Rind ist im Label-Kompass nicht bewertet, gezeigt ist das Schweizer Gesetz für Rind als Mindestwert. Naturafarm-Schwein allein wäre Gut (23 Punkte)."},

    # --- EU free-range eggs: STS points 2023 where the EU origin is known; unknown country stays none ---
    "cof0a0b070": {"ratingKind": "direct", "matrix": {"category": "eggs", "label": "EU Freilandhaltung"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Freilandhaltung nach EU-Recht, im Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte von 2023."},
    "li68534507": {"ratingKind": "none", "kompassLabel": None, "matrix": None, "derivedFrom": None,
                   "noteDe": "Herkunftsland nicht angegeben. Aus der EU wären es 38 STS-Punkte (EU-Freilandhaltung, 2023). «Ohne Kükentöten» ist nicht bewertet."},

    # --- Suisse Garantie dairy at Lidl (milk Suisse Garantie, Ausreichend 38) ---
    "libff3c827": {"ratingKind": "derived", "kompassLabel": None, "matrix": None, "derivedFrom": kompass("milk", "Suisse Garantie"),
                   "noteDe": "Packungen tragen Suisse Garantie. Übernommen von der Milch."},
    "li79332b36": {"ratingKind": "derived", "kompassLabel": None, "matrix": None, "derivedFrom": kompass("milk", "Suisse Garantie"),
                   "noteDe": "Packungen tragen Suisse Garantie. Übernommen von der Milch.",
                   "evidence": ["https://sortiment.lidl.ch/de/catalog/product/view/id/13059/", "https://sortiment.lidl.ch/de/catalog/product/view/id/16247/",
                                "https://sortiment.lidl.ch/de/catalog/product/view/id/14867/"]},
    "li9ae8ccca": {"brandLabel": "Floralp / Züger Butter", "ratingKind": "derived", "kompassLabel": None, "matrix": None,
                   "derivedFrom": kompass("milk", "Suisse Garantie"), "noteDe": "Packungen tragen Suisse Garantie. Übernommen von der Milch.",
                   "evidence": ["https://sortiment.lidl.ch/de/catalog/product/view/id/11309/", "https://sortiment.lidl.ch/de/catalog/product/view/id/11312/"]},

    # --- Valflora: Kaffeerahm stays, Halbrahm split off below ---
    "mi505ce9c7": {"brandLabel": "Valflora Kaffeerahm", "noteDe": "Milchstandard nicht angegeben, gezeigt ist das Schweizer Gesetz.",
                   "evidence": ["https://migipedia.migros.ch/en/valflora-kaffeerahm-204126100000"]},
    # Pro Montagna cheese: the floor entry covers only non-organic cheese
    "coab730f9c": {"brandLabel": "Pro Montagna Bergkäse / Alpkäse", "noteDe": "Pro Montagna ist kein Tierwohl-Label. Gezeigt ist das Schweizer Gesetz.",
                   "evidence": ["https://www.coop.ch/en/food/dairy-products-eggs/packaged-cheese/hard-semi-hard-cheese/alpine-cheese/pro-montagna-glarus-mountain-cheese/p/3447917"]},
    # Aldi: Rohschinken Anschnitte (Suisse Garantie) split off below
    "al4996ce39": {"brandLabel": "Charcuterie ohne Marke, Import (Schwarzwälder Schinken, Mostbröckli)"},

    # --- Cura Porc: STS's own label page confirms the mapping ---
    "li1e2e6a6f": {"confidence": "high", "noteDe": "Früher Terra Natura. Der STS führt Cura Porc im Label-Kompass."},
    "lif0777616": {"noteDe": "Früher Terra Natura. Übernommen von Cura Porc Schwein."},

    # --- Fish notes ---
    **{i: {"noteDe": "Bio Suisse und EU-Bio sind im Tierwohl-Benchmark des Aquatic Life Institute nicht bewertet (Naturland schon). Für Wildfang gibt es keine Tierwohl-Bewertung."}
       for i in ["miaa8acc6a", "mi749f88d7", "miab945758", "co9b19760b", "cof075b51b", "co88ca57b5", "al8c970d48", "li7a8c380c", "lib03b60de", "de65e1d7e8"]},

    # --- second review (2026-11-29) ---
    "liaa8874b9": {"ratingKind": "floor", "matrix": {"category": "beef", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen vom Fleisch, bei Mischungen der schlechtere Wert (Rind)."},
    "al920b0196": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. Trägt auch Suisse Garantie (Label-Kompass: Ausreichend, 38 Punkte)."},
    "al950bcfb5": {"ratingKind": "derived", "matrix": {"category": "turkey", "label": "Schweizer Tierschutzverordnung"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Poulet und Truten mit Suisse Garantie. Für Suisse-Garantie-Poulet gibt es 32 STS-Punkte (2023), für Truten nur das Schweizer Gesetz (42). Gezeigt ist der schlechtere Wert."},
    "de1b68fd8b": {"ratingKind": "derived", "matrix": {"category": "turkey", "label": "Schweizer Tierschutzverordnung"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Poulet und Truten mit Suisse Garantie. Für Suisse-Garantie-Poulet gibt es 32 STS-Punkte (2023), für Truten nur das Schweizer Gesetz (42). Gezeigt ist der schlechtere Wert."},
    "mia63ffddb": {"noteDe": "Herkunftsland nicht angegeben. Aus der EU wären es 38 STS-Punkte (EU-Freilandhaltung, 2023)."},
    "al53a26c42": {"noteDe": "Herkunftsland nicht angegeben. Aus der EU wären es 38 STS-Punkte (EU-Freilandhaltung, 2023)."},
    "co4ab8ac50": {"noteDe": "Ohne Tierwohl-Label gilt das Schweizer Gesetz, übernommen von der Milch. swissmilk green ist im Label-Kompass nicht bewertet (STS 2023: 28 Punkte), auf diesen Packungen aber nicht belegt."},
}

# Display-label fixes that belong to the overrides
LABELS = {
    "mi24096f95": ["Migros Bio Rind", "Knospe, Schweiz"],
    "mi505ce9c7": ["Valflora Kaffeerahm", None],
    "coab730f9c": ["Pro Montagna Bergkäse / Alpkäse", "ohne Bio"],
    "al4996ce39": ["Charcuterie ohne Marke, Import", "Schwarzwälder Schinken, Mostbröckli"],
    "li9ae8ccca": ["Floralp / Züger Butter", "Suisse Garantie"],
    "co636575fa": ["Pro Montagna Wurst und Trockenfleisch", "Salsiz, Saucisson, Mostbröckli, Charcuterie"],
    # mayonnaise now has its own category (see MAYO below)
    "miaa95ae9b": ["Migros Bio Teigwaren", "Bio-Eier aus Import"],
}

# Not sold by the store (audit: Migros sells only free-range Swiss eggs since 2020, IP-Suisse milk minimum since 2022,
# no fresh Migros Bio pork from the EU), Aldi Fairmilk (brand page lists no products), duplicate Pro Montagna entry.
# Not added: Migros Bio Knospe cheese. The audit gave no product page as evidence (2026-11-29).
REMOVE = {"mie5d2df89", "mic45fbe70", "mia6c8dae2", "alc12b81a0", "codba6ec0e",
          # 2026-11-29: egg products split into Teigwaren and Mayonnaise. Thomy (Migros) is now in the
          # mayonnaise research; egg white and bakery goods are neither and carry no rating.
          "mi9c346474", "mi59c06b52", "mi7e0de697"}

# Evidence merged from removed duplicates: target id -> source id
MERGE_EVIDENCE = {"co636575fa": "codba6ec0e"}

ADD = [
    {"store": "migros", "category": "cream_butter", "fishType": None, "brandLabel": "Valflora Halbrahm IP-SUISSE", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("milk", "IP-Suisse Wiesenmilch"),
     "noteDe": "IP-SUISSE-Logo laut Produktseite. Übernommen von der Milch.", "confidence": "medium",
     "evidence": ["https://migipedia.migros.ch/en/valflora-half-cream-25-milk-fat-uht-204115100000",
                  "https://migipedia.migros.ch/en/valflora-halbrahm-uht-ip-suisse-204115000000"],
     "_label": ["Valflora Halbrahm IP-SUISSE", None]},
    {"store": "migros", "category": "cheese", "fishType": None, "brandLabel": "Le Maréchal IP-SUISSE", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("milk", "IP-Suisse Wiesenmilch"),
     "noteDe": "IP-SUISSE-Logo laut Produktseite. Übernommen von der Milch.", "confidence": "medium",
     "evidence": ["https://migipedia.migros.ch/en/le-marechal-ip-suisse"], "_label": ["Le Maréchal IP-SUISSE", None]},
    {"store": "migros", "category": "cream_butter", "fishType": None, "brandLabel": "Valflora Vorzugsbutter", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("milk", "CH-Gesetzgebung"),
     "noteDe": "Kein Tierwohl-Label gefunden, gezeigt ist das Schweizer Gesetz.", "confidence": "low",
     "evidence": ["https://migipedia.migros.ch/en/valflora-vorzugsbutter"], "_label": ["Valflora Vorzugsbutter", None]},
    {"store": "coop", "category": "cheese", "fishType": None, "brandLabel": "Pro Montagna Bio Bergkäse (Knospe)", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("milk", "Knospe (Bio-Suisse)"),
     "noteDe": "Trägt die Knospe. Übernommen von der Milch.", "confidence": "medium",
     "evidence": ["https://www.coop.ch/de/lebensmittel/milchprodukte-eier/abgepackter-kaese/hartkaese-halbhartkaese/bergkaese/pro-montagna-bio-buendner-bergkaese-extra-reif-ca/p/3615782"],
     "_label": ["Pro Montagna Bio Bergkäse", "Knospe"]},
    {"store": "aldi", "category": "charcuterie", "fishType": None, "brandLabel": "Rohschinken Anschnitte (Suisse Garantie)", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("pork", "Suisse Garantie"),
     "noteDe": "Suisse-Garantie-Emblem laut Produktseite. Übernommen vom Schweinefleisch.", "confidence": "medium",
     "evidence": ["https://www.aldi-suisse.ch/de/produkt/no-brand-rohschinken-anschnitte-000000000000288506"],
     "_label": ["Rohschinken Anschnitte", "ohne Marke, Suisse Garantie"]},
    {"store": "lidl", "category": "cream_butter", "fishType": None, "brandLabel": "Die Butter (Suisse Garantie)", "origin": "CH",
     "ratingKind": "derived", "kompassLabel": None, "derivedFrom": kompass("milk", "Suisse Garantie"),
     "noteDe": "Trägt Suisse Garantie. Übernommen von der Milch.", "confidence": "medium",
     "evidence": ["https://sortiment.lidl.ch/de/catalog/product/view/id/13681/"], "_label": ["Die Butter", "Suisse Garantie"]},
]


# ---------------------------------------------------------------------------
# Mayonnaise (research/store-mayonnaise.json, 2026-11-29). Rated by the eggs the
# manufacturer states, like egg pasta.
# ---------------------------------------------------------------------------
import json as _json
import re
from pathlib import Path as _Path

_MAYO = _json.loads((_Path(__file__).resolve().parent.parent / "research" / "store-mayonnaise.json").read_text())
_MX = "coop-tierwohlmatrix-2023"
_HOUSING = {"Freiland": "Freilandeier", "Boden": "Eier aus Bodenhaltung"}


def _mayo_entry(r):
    std, housing = r["eggStandard"], (r.get("eggHousing") or "").split(" ")[0]
    e = {"store": r["store"], "category": "mayonnaise", "fishType": None, "brandLabel": r["brandLabel"],
         "origin": None, "kompassLabel": None, "derivedFrom": None, "confidence": r["confidence"],
         "evidence": r["evidence"]}
    if std == "Knospe":
        e.update(ratingKind="derived", derivedFrom=kompass("eggs", "Knospe (Bio-Suisse)"),
                 noteDe="Bio-Eier nach Knospe-Richtlinien laut Produktangaben. Übernommen von den Eiern.")
    elif std == "EU-Bio":
        e.update(ratingKind="derived", matrix={"category": "eggs", "label": "EU-Bio"},
                 noteDe=f"Bio ohne Knospe: EU-Bio-Logo oder Bio-Eier aus dem Ausland laut Produktangaben. Übernommen von den Eiern. {EU_BIO}")
    elif std == "EU Boden":
        e.update(ratingKind="derived", matrix={"category": "eggs", "label": "EU Bodenhaltung"}, origin="NL/BE/DE",
                 noteDe="Eier aus Bodenhaltung aus den Niederlanden, Belgien und Deutschland laut Produktangaben. Gezeigt sind die STS-Punkte für EU-Bodenhaltung von 2023.")
    elif std == "EU Freiland":
        # Betty Bossi: curry sauce free-range, cocktail sauce barn eggs; the line takes the worse
        e.update(ratingKind="derived", matrix={"category": "eggs", "label": "EU Bodenhaltung"}, origin="Europa",
                 noteDe="Je nach Sauce Freiland- oder Bodenhaltungseier aus Europa. Gezeigt ist die schlechtere Haltung, EU-Bodenhaltung (STS-Punkte von 2023).")
    elif std == "CH Freiland":
        e.update(ratingKind="floor", kompassLabel="CH-Gesetzgebung", derivedFrom=kompass("eggs", "CH-Gesetzgebung"), origin="CH",
                 noteDe="Schweizer Freilandeier laut Produktangaben, ohne bewertetes Label. Gezeigt ist das Schweizer Gesetz als Mindestwert.")
    else:
        # housing only when stated for the whole line (no per-variant qualifier) and not from a weak source
        h = r.get("eggHousing") or ""
        what = _HOUSING.get(housing) if not re.search(r"[(;]", h) and r["confidence"] != "low" else None
        e.update(ratingKind="none",
                 noteDe=(f"{what} laut Produktangaben, Herkunft nicht angegeben, daher keine Bewertung." if what
                         else "Haltung oder Herkunft der Eier nicht für die ganze Linie angegeben, daher keine Bewertung."))
    name = r["brandLabel"].split(" (")[0]
    ex = ", ".join(x.split(" (")[0] for x in (r.get("examples") or [])[:3])
    e["_label"] = [name, ex or None]
    return e


ADD += [_mayo_entry(r) for r in _MAYO]
