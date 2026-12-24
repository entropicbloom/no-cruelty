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
# Migros organic own brands, with or without the Knospe on the pack: Swiss raw materials come from farms certified by Bio Suisse
MIGROS_BIO = "Schweizer Bio, Migros-Richtlinie"
MIGROS_BIO_BASIS = {
    "text": "Migros verlangt für Schweizer Rohstoffe ihrer Bio-Eigenmarken Betriebe, die nach den Richtlinien der Bio Suisse zertifiziert sind (Bio Richtlinien Migros vom Juli 2026, 3.3.2). Auf den Packungen, die wir kennen, ist keine Knospe sicher zu sehen.",
    "url": "https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2026/deutsch/3_Weitere_Label/Migros_Bio_Richtlinien_2026_de.pdf",
}
# no origin read for all of it: stays a minimum
MIGROS_BIO_OPEN = ("Aus der Region Bio Cervelas", "Migros Bio Nuss-Stängeli Vollkorn, Choco Cookies und Zwieback")
BIO_RAUS = (
    "Bio ohne Knospe: Der STS-Label-Kompass bewertet die Linie nicht. Die Schweizer Bio-Verordnung verlangt "
    "regelmässigen Auslauf, gezeigt sind die STS-Punkte für RAUS (2023) als Mindestwert."
)
# STS values of May 2026, shown only where today's Label-Kompass rates neither the label nor one it is mapped to
# (decision of 2026-12-24, research/score-audit-2026-12-24.md, question 1)
EARLIER = "Der heutige Label-Kompass des STS bewertet «{}» nicht. Gezeigt ist die Bewertung des STS vom Mai 2026 (Essen mit Herz)."


def sts2026(category, label, name, kind="direct", more=""):
    return {"ratingKind": kind, "matrix": {"category": category, "label": label, "year": "2026"}, "kompassLabel": None, "derivedFrom": None,
            "noteDe": f"{EARLIER.format(name)} {more}".strip()}


EU_BIO = "EU-Bio ist im aktuellen Label-Kompass nicht bewertet. Gezeigt sind die STS-Punkte für EU-Bio von 2023."

BIO_FISH = (
    "Bio-Fischzucht ist im Tierwohl-Benchmark des Aquatic Life Institute nicht bewertet. Laut Albert Schweitzer Stiftung (2026) "
    "erfüllt EU-Bio wie ASC die grundlegenden Tierschutz-Empfehlungen für Zuchtfische. Eine Punktzahl gibt es dafür nicht."
)
LIDL_C = (
    "Lidl gibt an, dass alles frische Geflügel, auch aus Import, seit 2023 mindestens das STS-Tierwohlrating C erreicht. "
    "Gezeigt ist deshalb das Schweizer Gesetz als Mindestwert. Das ist eine Angabe von Lidl, vom STS nicht geprüft."
)
LIDL_C_BASIS = {"text": "Lidl Schweiz, Medienmitteilung vom 16.03.2023: Frischgeflügel inklusive Import mindestens STS-Tierwohlrating C.",
                "url": "https://www.presseportal.ch/de/pm/100016795/100904467"}
WILD = "Laut fair-fish garantiert derzeit kein Label ein gutes Fischwohl; beim Fang werden Fische meist nicht betäubt."
STS_IMPORT = "Laut STS (Blick, 2019) stammen rund zwei Drittel des importierten {what} aus Haltungen, die in der Schweiz verboten wären."
DUCK = ("In der Schweiz sind Stopfen und Lebendrupf verboten, und Enten und Gänse brauchen eine Schwimmgelegenheit. "
        "Die EU hat keine eigenen Haltungsvorschriften für Enten und Gänse.")

# id -> fields to set
SET = {
    "mi7d378b2f": {"origin": "Pazifik, Atlantik"},  # Migipedia 2026-12-17: Gadus macrocephalus
    # --- Swiss organic without Knospe: floor at RAUS (matrix 2023) instead of CH law ---
    "al35f797d8": sts2026("beef", "Retour aux Sources Aldi", "Retour aux Sources"),
    "al076cc31e": sts2026("eggs", "Retour aux Sources Aldi", "Retour aux Sources"),
    "al8ac95f1f": sts2026("milk", "Retour aux Sources Aldi", "Retour aux Sources"),
    "al5a100bd4": sts2026("milk", "Retour aux Sources Aldi", "Retour aux Sources", "derived", "Übernommen von der Milch."),
    "al16dba023": sts2026("milk", "Retour aux Sources Aldi", "Retour aux Sources", "derived", "Übernommen von der Milch."),
    "al1ebbce0b": sts2026("milk", "Retour aux Sources Aldi", "Retour aux Sources", "derived", "Übernommen von der Milch."),
    "alabe8ce2c": sts2026("beef", "Retour aux Sources Aldi", "Retour aux Sources", "derived", "Übernommen vom Rindfleisch."),
    "lia1e26589": sts2026("eggs", "Lidl Bio organic (CH)", "Lidl Bio Organic (CH)"),
    "libae6b633": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": BIO_RAUS},
    "lid9acce47": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch."},
    "li081942e5": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch."},
    "li0c7c21a0": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch."},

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
    "mi48836b80": sts2026("chicken", "Optigal", "Optigal", more="Umstellung auf IP-Suisse bis Ende 2027 angekündigt. Einzelne Artikel tragen das Zeichen schon. Bewertet ist unter IP-Suisse aber nur Freilandpoulet."),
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
    "li14226590": {"ratingKind": "floor", "origin": "DE, AT", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None,
                   "mappingBasis": LIDL_C_BASIS, "noteDe": f"Ohne Tierwohl-Label. {LIDL_C}"},
    "lif319f1f6": {"ratingKind": "floor", "matrix": {"category": "turkey", "label": "Schweizer Tierschutzverordnung"}, "kompassLabel": None, "derivedFrom": None,
                   "mappingBasis": LIDL_C_BASIS, "noteDe": f"Ohne Tierwohl-Label. {LIDL_C}"},

    # --- Coop Naturafarm beef without Natura-Beef mark: programme not proven, floor at CH law ---
    "cod5044302": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None,
                   "noteDe": "Ohne Natura-Beef-Aufschrift ist das Programm nicht belegt, gezeigt ist das Schweizer Gesetz als Mindestwert. STS bewertete Naturafarm-Rind 2023 mit 8 Punkten, damals gleich wie Natura-Beef. Packung prüfen."},
    # Naturafarm sausages contain beef; Naturafarm beef is unproven (see cod5044302), so the worst species is CH-law beef
    "co6bbf118a": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": kompass("beef", "CH-Gesetzgebung"),
                   "noteDe": "Mischprodukte mit Schwein, Rind und Poulet. Naturafarm-Rind ist im Label-Kompass nicht bewertet, gezeigt ist das Schweizer Gesetz für Rind als Mindestwert. Naturafarm-Schwein allein wäre Gut (23 Punkte)."},

    # --- EU free-range eggs: STS points 2023 where the EU origin is known; unknown country stays none ---
    "cof0a0b070": {"ratingKind": "direct", "origin": "EU",
                   "evidence": ["https://www.coop.ch/de/lebensmittel/milchprodukte-eier/eier/eier-roh/freilandeier-53g-10-stueck/p/7510474"],
                   "matrix": {"category": "eggs", "label": "EU Freilandhaltung"}, "kompassLabel": None, "derivedFrom": None,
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
    "coab730f9c": {"brandLabel": "Pro Montagna Bergkäse / Alpkäse", **sts2026("milk", "Pro Montagna", "Pro Montagna", "derived", "Übernommen von der Milch."),
                   "evidence": ["https://www.coop.ch/en/food/dairy-products-eggs/packaged-cheese/hard-semi-hard-cheese/alpine-cheese/pro-montagna-glarus-mountain-cheese/p/3447917"]},
    "coa911d7f2": sts2026("milk", "Pro Montagna", "Pro Montagna"),
    **{i: sts2026("milk", "Pro Montagna", "Pro Montagna", "derived", "Übernommen von der Milch.") for i in ("co6d102e2e", "co010ed6e2")},
    # Coop: eggs and Prix Garantie chicken
    "coe8047942": sts2026("eggs", "Coop Freiland", "Coop Freiland"),
    "co82773c19": sts2026("eggs", "Coop Bodenhaltung", "Coop Bodenhaltung"),
    "co3dcd9256": sts2026("eggs", "Prix Garantie (CH)", "Prix Garantie (CH)"),
    "co2507842a": sts2026("eggs", "Prix Garantie (CH)", "Prix Garantie (CH)", "floor", "Ob sie auch für Freilandeier galt, ist nicht angegeben, darum als Mindestwert."),
    "co56c0d071": sts2026("chicken", "Prix Garantie (CH)", "Prix Garantie (CH)"),
    # Aldi: Rohschinken Anschnitte (Suisse Garantie) split off below
    "al4996ce39": {"brandLabel": "Charcuterie ohne Marke, Import (Schwarzwälder Schinken, Mostbröckli)"},

    # --- Cura Porc: STS's own label page confirms the mapping ---
    "li1e2e6a6f": {"confidence": "high", "noteDe": "Früher Terra Natura. Der STS führt Cura Porc im Label-Kompass."},
    "lif0777616": {"noteDe": "Früher Terra Natura. Übernommen von Cura Porc Schwein."},

    # --- Organic farmed fish (research/missing-ratings-2026-11-29.json): no score anywhere, notes only ---
    **{i: {"noteDe": BIO_FISH} for i in ["mi749f88d7", "al8c970d48", "li7a8c380c", "lib03b60de", "de65e1d7e8"]},
    **{i: {"noteDe": f"{BIO_FISH} Migros Bio verlangt für Fisch aus dem Ausland mindestens EU-Bio."}
       for i in ["miaa8acc6a", "miab945758"]},
    **{i: {"noteDe": f"{BIO_FISH} Für Knospe-Lachs aus dem Ausland gelten höchstens 10 kg Fisch pro m³."} for i in ["co94a9f86a", "co6bc206be"]},
    "cod8781973": {"noteDe": "Bio-Fischzucht ist im Tierwohl-Benchmark des Aquatic Life Institute nicht bewertet. Für Knospe-Forellen gelten höchstens 20 kg Fisch pro m³ (im Durchfluss bis 30 kg), das Schweizer Gesetz erlaubt 80 kg."},
    # Knospe shrimp must be Naturland-certified (Bio Suisse Richtlinien 2026, Teil V 4.4.2); Coop: Naturaplan shrimp farms are Bio Suisse certified
    "cobc090106": {"ratingKind": "floor", "kompassLabel": None, "matrix": None, "aliScore": 7.15, "origin": "Vietnam", "confidence": "medium",
                   "derivedFrom": {"category": "fish_seafood", "label": "Naturland", "source": "ali-benchmark-2026", "url": "https://www.ali.fish/resource-library/benchmark-2026"},
                   "mappingBasis": {"text": "Laut Coop sind die Naturaplan-Crevettenzuchten in Vietnam nach Bio Suisse zertifiziert. Bio Suisse verlangt für Crevetten eine Naturland-Zertifizierung.",
                                    "url": "https://www.taten-statt-worte.ch/de/nachhaltigkeitsthemen/tierwohl/nachhaltiger-fisch/zucht.html"},
                   "noteDe": "Gezeigt ist der Naturland-Wert des Aquatic Life Institute als Mindestwert. Bio Suisse selbst ist dort nicht bewertet, ihre Zusatzregeln für Crevetten betreffen das Tierwohl kaum."},
    "liac3552d0": {"noteDe": "Ohne Zertifizierung gibt es für Zuchtfisch keine Tierwohl-Bewertung. In Norwegen erlaubt das Gesetz höchstens 25 kg Lachs pro m³. Packung auf ASC oder GGN prüfen."},

    # --- Lidl: fresh poultry incl. imports at least STS-Tierwohlrating C (Lidl's claim) -> floor at Swiss law ---
    "licb7963a8": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None, "noteDe": LIDL_C, "mappingBasis": LIDL_C_BASIS},
    "li1051bfac": {"ratingKind": "floor", "kompassLabel": None, "matrix": {"category": "chicken", "label": "EU-Bio"}, "derivedFrom": None,
                   "noteDe": "Herkunft Schweiz oder EU, Lidl-Bio trägt keine Knospe. Bio aus beiden erfüllt mindestens die Regeln von EU-Bio. Gezeigt sind die STS-Punkte für EU-Bio von 2023 als Mindestwert."},
    # eggs whose housing the origin or the name states: the EU row for it, not the law that allows cages (score audit, 2026-12-24)
    "cocaa5b0c1": {"ratingKind": "derived", "kompassLabel": None, "derivedFrom": None, "matrix": {"category": "eggs", "label": "EU Bodenhaltung"},
                   "noteDe": "Importierte Eier aus Bodenhaltung. Gezeigt sind die STS-Punkte für EU-Bodenhaltung von 2023."},
    "coa4997503": {"ratingKind": "derived", "kompassLabel": None, "derivedFrom": None, "matrix": {"category": "eggs", "label": "EU Freilandhaltung"},
                   "noteDe": "Freilandeier aus Italien, belegt für Tagliatelle und Pappardelle. Gezeigt sind die STS-Punkte für EU-Freilandhaltung von 2023."},
    # corn-fed chicken (fresh, so the same claim holds; the pack of the breast shows the rating C), 2026-12-22
    "lib898ab03": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None, "mappingBasis": LIDL_C_BASIS,
                   "noteDe": f"Fleisch aus Österreich laut Packung, die das STS-Tierwohlrating C zeigt. {LIDL_C}"},
    "lie7ac31a6": {"ratingKind": "floor", "kompassLabel": "CH-Gesetzgebung", "matrix": None, "derivedFrom": None, "mappingBasis": LIDL_C_BASIS,
                   "noteDe": f"Herkunft nicht gelesen. {LIDL_C}"},

    # --- origin found (research/missing-ratings-2026-11-29.json) ---
    "co0d5c8972": {"ratingKind": "direct", "matrix": {"category": "eggs", "label": "EU-Bio"}, "kompassLabel": None, "derivedFrom": None, "origin": "Frankreich",
                   "confidence": "medium",
                   "noteDe": f"Bio 365 trägt keine Knospe. Laut Presseberichten (2024) stammen die Eier aus Frankreich, der Eiercode zeigt das Land (zum Beispiel 0-FR). {EU_BIO}"},

    # --- second review (2026-11-29) ---
    "liaa8874b9": {"ratingKind": "floor", "matrix": {"category": "beef", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen vom Fleisch, bei Mischungen der schlechtere Wert (Rind)."},
    "al920b0196": {"ratingKind": "floor", "matrix": {"category": "milk", "label": "RAUS"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": f"{BIO_RAUS} Übernommen von der Milch. Trägt auch Suisse Garantie (Label-Kompass: Ausreichend, 38 Punkte)."},
    "al950bcfb5": {"ratingKind": "derived", "matrix": {"category": "turkey", "label": "Schweizer Tierschutzverordnung"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Poulet und Truten mit Suisse Garantie. Für Suisse-Garantie-Poulet gibt es 32 STS-Punkte (2023), für Truten nur das Schweizer Gesetz (42). Gezeigt ist der schlechtere Wert."},
    "de1b68fd8b": {"ratingKind": "derived", "matrix": {"category": "turkey", "label": "Schweizer Tierschutzverordnung"}, "kompassLabel": None, "derivedFrom": None,
                   "noteDe": "Poulet und Truten mit Suisse Garantie. Für Suisse-Garantie-Poulet gibt es 32 STS-Punkte (2023), für Truten nur das Schweizer Gesetz (42). Gezeigt ist der schlechtere Wert."},
    "mia63ffddb": {"ratingKind": "direct", "matrix": {"category": "eggs", "label": "EU Freilandhaltung"}, "kompassLabel": None, "derivedFrom": None,
                   "origin": "Deutschland, Niederlande", "confidence": "medium",
                   "noteDe": "Flüssiges Eiweiss aus Freilandeiern aus Deutschland und den Niederlanden laut Migros (2022). Freilandhaltung nach EU-Recht, gezeigt sind die STS-Punkte von 2023."},
    "al53a26c42": {"noteDe": "Herkunftsland nicht angegeben. Aus der EU wären es 38 STS-Punkte (EU-Freilandhaltung, 2023)."},
    "al4c9f727e": {"brandLabel": "Saveurs Suisses (Naturejoghurt, Suisse Garantie)",
                   "noteDe": "Abgeleitet aus der Milchbewertung von Suisse Garantie. Der Magerquark laktosefrei trägt regio.garantie statt Suisse Garantie und hat einen eigenen Eintrag."},
    "co4ab8ac50": {"noteDe": "Ohne Tierwohl-Label gilt das Schweizer Gesetz, übernommen von der Milch. swissmilk green ist im Label-Kompass nicht bewertet (STS 2023: 28 Punkte), auf diesen Packungen aber nicht belegt."},
}

# Display names of entries made from research lines (a new brandLabel there would change the id)
NAMES = {
    "mi4b514283": ("Anna's Best MSC Kliesche Müllerinnenart", "früher M-Classic Pazifische Kliesche Filets"),
    "mi5a1178bf": ("M-Budget Milch", None),
    "mi3defe843": ("Aus der Region Raclette mit Speck oder Schinken", "Raclette Speck, Raclette Speck-Lauch, Raclette Tösstaler Schinken"),
}

# Display-label fixes that belong to the overrides
LABELS = {
    # the whole organic chicken has an entry of its own (li36f38e1b)
    "li1051bfac": ["Lidl Bio Poulet", "Bio Pouletbrust, Bio Poulet Innenfilet, Bio Pouletschenkel"],
    "al4c9f727e": ["Saveurs Suisses Naturejoghurt", None],
    "mia63ffddb": ["Migros High Protein Eiweiss, Import", None],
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
REMOVE = {"de1cb96dc2",  # Denner Cottage Cheese: now in research/store-cream-cheese.json
          "al6afd0886", "libeef2c58", "de927a7a7e",  # Milsani, Milbona, Danone yoghurt: now in research/store-yogurt.json
          "mie5d2df89", "mic45fbe70", "mia6c8dae2", "alc12b81a0", "codba6ec0e",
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
import hashlib as _hashlib
import json as _json
import re
from pathlib import Path as _Path

_MAYO = _json.loads((_Path(__file__).resolve().parent.parent / "research" / "store-mayonnaise.json").read_text())
_MX = "coop-tierwohlmatrix-2023"
_HOUSING = {"Freiland": "Freilandeier", "Boden": "Eier aus Bodenhaltung"}

# Swiss products without a rated label whose pack states a way of keeping take the STS value of the nearest rated standard that
# asks for no more than what is stated (decided 2026-12-24). The number is the STS's, the assignment is ours: kind «estimate»,
# no grade, never the best choice. So far only free-range eggs state one. In Switzerland that means winter garden and pasture,
# as BTS and RAUS ask for; «Suisse Garantie Freilandhaltung» also asks for feed without genetic engineering, so it is too high.
FREE_RANGE_CH = "BTS + RAUS (CH-Tierwohlprogramm)"
FREE_RANGE_BASIS = {"text": "Freilandhaltung heisst bei Schweizer Eiern Wintergarten und Weide, wie es die Bundesprogramme BTS und RAUS verlangen.",
                    "url": "https://www.aviforum.ch/Portaldata/1/Resources/Wissen/Haltung/DE/FB_22_Haltungsformen_Eierproduktion_15.pdf"}
FREE_RANGE_WHY = "Dieses Produkt hat kein bewertetes Label. Angegeben ist Schweizer Freilandhaltung. Wir zeigen darum den Wert, den der STS für Eier nach BTS und RAUS vergeben hat."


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
        e.update(ratingKind="estimate", assigned=True, derivedFrom=kompass("eggs", FREE_RANGE_CH), origin="CH", mappingBasis=FREE_RANGE_BASIS,
                 noteDe=f"{FREE_RANGE_WHY} Übernommen von den Eiern.")
    else:
        # housing only when stated for the whole line (no per-variant qualifier) and not from a weak source
        h = r.get("eggHousing") or ""
        what = _HOUSING.get(housing) if not re.search(r"[(;]", h) and r["confidence"] != "low" else None
        e.update(ratingKind="none",
                 noteDe=(f"{what} laut Produktangaben, Herkunft nicht angegeben, daher keine Bewertung." if what
                         else "Haltung oder Herkunft der Eier nicht für die ganze Linie angegeben, daher keine Bewertung."))
    name = r["brandLabel"].split(" (")[0]
    ex = ", ".join(list(dict.fromkeys(x.split(" (")[0] for x in r.get("examples") or []))[:3])
    e["_label"] = [name, ex or None]
    return e


ADD += [_mayo_entry(r) for r in _MAYO]


# ---------------------------------------------------------------------------
# Notes appended to the existing note, with their sources added to the evidence
# (research/missing-ratings-2026-11-29.json, each claim checked by a second agent).
# ---------------------------------------------------------------------------
_ASS = "https://albert-schweitzer-stiftung.de/track/uploads/aquakultur-report_2026.pdf"
_FAIRFISH = "https://fair-fish.net/page/QK6/which-labels"
_EUROGROUP = "https://www.eurogroupforanimals.org/improving-catching-and-slaughter-wild-caught-fish"
_BLICK = "https://www.blick.ch/schweiz/ein-jahr-nach-fair-food-initiative-das-tierleid-geht-weiter-id15540338.html"
_AGRIDEA = "https://shop.agridea.ch/shop/resources/downloads/3364/3364_DE_2019_free.pdf"
_BS_RL = "https://www.bio-suisse.ch/dam/jcr%3Ab7287f32-078e-40c6-9c92-492687d90c9f/Bio_Suisse_Richtlinien_2026_DE_final.pdf"
_MIGROS_BIO = "https://www.bioaktuell.ch/fileadmin/documents/ba/Bioregelwerk-2026/deutsch/3_Weitere_Label/Migros_Bio_Richtlinien_2026_de.pdf"
_LIDL_PM = "https://www.presseportal.ch/de/pm/100016795/100904467"

# id -> (sentence appended to the note, or "", extra evidence urls)
APPEND = {
    "mi9fa9cf8c": ("IP-SUISSE steht hier nur mit Mengenausgleich oder nur als Zeichen: Die Milch in der Packung muss nicht von IP-SUISSE-Höfen stammen.", []),
    "mi8f435d6c": ("IP-SUISSE steht hier nur mit Mengenausgleich: Die Milch in der Packung muss nicht von IP-SUISSE-Höfen stammen.", []),
    "mi3bbc7018": ("Migipedia nennt IP-SUISSE im Text, zeigt aber das Zeichen nicht. Gezeigt ist darum vorsichtig das Schweizer Gesetz.", []),
    "mi2aff35a3": ("IP-SUISSE steht hier nur mit Mengenausgleich: Die Milch in der Packung muss nicht von IP-SUISSE-Höfen stammen.", []),
    **{i: (WILD, [_FAIRFISH, _EUROGROUP]) for i in [
        "mi506047d7", "mi9782b99a", "mi7d378b2f", "mi6fe98061", "mi69a6f1da", "co9d9533eb", "al0620a4bb", "al5d504932",
        "ale16e2263", "alc8ed2afe", "li69e5ee95", "liae45b8f8", "de64c5ba92", "de56dc28a8", "dec2c4694f", "mied1a3a1b"]},
    **{i: ("", [_ASS]) for i in ["mi749f88d7", "al8c970d48", "li7a8c380c", "lib03b60de", "de65e1d7e8"]},
    **{i: ("", [_ASS, _BS_RL]) for i in ["co94a9f86a", "co6bc206be"]},
    **{i: ("", [_ASS, _MIGROS_BIO]) for i in ["miaa8acc6a", "miab945758"]},
    "cod8781973": ("", [_BS_RL, "https://fedlex.data.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2008/416/20260201/de/html/fedlex-data-admin-ch-eli-cc-2008-416-20260201-de-html-2.html"]),
    "cobc090106": ("", [_BS_RL, "https://www.taten-statt-worte.ch/de/nachhaltigkeitsthemen/tierwohl/nachhaltiger-fisch/zucht.html"]),
    "liac3552d0": ("", ["https://lovdata.no/dokument/SF/forskrift/2006-10-30-1250", "https://lovdata.no/dokument/SF/forskrift/2008-06-17-822/KAPITTEL_7"]),
    **{i: ("", [_LIDL_PM]) for i in ["licb7963a8", "li14226590", "lif319f1f6"]},
    "co0d5c8972": ("", ["https://www.20min.ch/story/33-prozent-billiger-coop-gruendet-label-bio-365-103089685"]),
    "mia63ffddb": ("", ["https://migipedia.migros.ch/de/migros-high-protein-eiweiss-import-freiland?community=qanda"]),
    **{i: (STS_IMPORT.format(what="Lamm- und Schaffleischs"), [_BLICK]) for i in ["mi616751b6", "co110e0810", "co0f7944cf", "de5214def1"]},
    **{i: (STS_IMPORT.format(what="Pferdefleischs") + " Die EU kennt keine eigenen Haltungsvorschriften für Pferde.", [_BLICK, _AGRIDEA])
       for i in ["co03ee794c", "mi31f43446", "al438f5c06", "de3f6134fa"]},
    "mi22a2c3f0": ("Kaninchenfleisch aus einer in der Schweiz verbotenen Haltung muss den Hinweis «Aus in der Schweiz nicht zugelassener Haltungsform» tragen, "
                   "ausser der Importeur weist eine gleichwertige Haltung nach.", ["https://www.fedlex.admin.ch/eli/cc/2003/738/de", _BLICK]),
    **{i: (DUCK, ["https://www.fedlex.admin.ch/eli/cc/2008/416/de", _AGRIDEA]) for i in ["mic597eb0a", "de83c6c357", "alc38f4421", "li93b143e8"]},
    "lib2c1cadc": (f"Laut Lidl stammt die geräucherte Entenbrust von ungestopften Tieren. {DUCK}",
                   ["https://www.lidl.ch/p/de-CH/feyel-entenbrust-geraeuchert-aktion-nur-in-der-deutsch-und-westschweiz-gueltig/p10062650",
                    "https://www.fedlex.admin.ch/eli/cc/2008/416/de", _AGRIDEA]),
}


# ---------------------------------------------------------------------------
# Frischkäse (research/store-cream-cheese.json). Rated by the milk the
# manufacturer or retailer states, like the other dairy products.
# ---------------------------------------------------------------------------
_CC_PATH = _Path(__file__).resolve().parent.parent / "research" / "store-cream-cheese.json"
_CC_KOMPASS = {"Knospe": "Knospe (Bio-Suisse)", "Demeter": "Demeter", "KAGfreiland": "KAGfreiland",
               "IP-Suisse": "IP-Suisse Wiesenmilch", "Suisse Garantie": "Suisse Garantie"}


_OTHER_MILK = "andere Milch"  # sheep's, goat's or buffalo milk (feta, pecorino): the STS milk rating is for cow's milk only


def _other_milk(ings, label):
    """Name of the milk no source rates, for the notes."""
    text = " ".join(i["ingredient"] for i in ings if i["standard"] == _OTHER_MILK)
    if not re.search(r"büffel|bufala|schaf|ziege|geiss|chèvre|brebis", text, re.I):
        text = label
    buffalo, other = re.search(r"büffel|bufala", text, re.I), re.search(r"schaf|ziege|geiss|chèvre|brebis|feta|pecorino", text, re.I)
    return "Schaf-, Ziegen- oder Büffelmilch" if buffalo and other else "Büffelmilch" if buffalo else "Schaf- oder Ziegenmilch"


# display names where the default (text before the first bracket) would collide
_NAME = {
    "Danone Activia (hergestellt in Deutschland) und Oikos": "Danone Activia aus Deutschland, Oikos",
    "Danone Activia (hergestellt in Spanien oder Polen), Actimel, Danette, Danonino": "Danone Activia aus Spanien oder Polen, Actimel, Danette",
}


def _cc_entry(r, category="cream_cheese"):
    std = r["milkStandard"]
    origin = (r.get("milkOrigin") or "").lower()
    # only the production site is known, not the milk: no rating
    if std in ("EU ohne Label", "CH ohne Label") and origin.startswith("nicht angegeben"):
        std = "unbekannt"
    # M-Infoline says only that the product now comes from Switzerland, not the milk
    if r["brandLabel"].startswith("M-Budget / Migros Frischkäse Kräuter"):
        std = "unbekannt"
    e = {"store": r["store"], "category": category, "fishType": None, "brandLabel": r["brandLabel"],
         "origin": r.get("milkOrigin"), "kompassLabel": None, "derivedFrom": None, "confidence": r["confidence"],
         "evidence": r["evidence"]}
    if std == "CH-Bio ohne Knospe" and r["store"] == "migros" and r["brandLabel"].startswith("Migros Bio"):
        e.update(ratingKind="derived", derivedFrom=kompass("milk", "Knospe (Bio-Suisse)"), mappingBasis=MIGROS_BIO_BASIS, noteDe="Schweizer Bio-Milch laut Produktangaben. Übernommen von der Milch.")
    elif std == "CH-Bio ohne Knospe" or (std == "Suisse Garantie" and r["store"] == "aldi" and "bio" in r["brandLabel"].lower()):
        # Swiss organic without Knospe: same rule as the other Aldi Bio dairy (floor at RAUS)
        e.update(ratingKind="floor", matrix={"category": "milk", "label": "RAUS"}, noteDe=f"{BIO_RAUS} Übernommen von der Milch.")
    elif std in _CC_KOMPASS:
        e.update(ratingKind="derived", derivedFrom=kompass("milk", _CC_KOMPASS[std]),
                 noteDe=f"{std} laut Produktangaben. Übernommen von der Milch.")
    elif std == "swissmilk green":
        e.update(ratingKind="derived", matrix={"category": "milk", "label": "Swiss Milk Green"},
                 noteDe="Trägt das Logo swissmilk green: Die Höfe machen bei mindestens einem Tierwohlprogramm des Bundes mit. "
                        "Gezeigt sind die STS-Punkte für swissmilk green von 2023. Übernommen von der Milch.")
    elif std == "CH ohne Label":
        e.update(ratingKind="derived", derivedFrom=kompass("milk", "CH-Gesetzgebung"),
                 noteDe="Schweizer Milch ohne Tierwohl-Label laut Produktangaben, gezeigt ist das Schweizer Gesetz.")
    elif std == "EU-Bio":
        e.update(ratingKind="derived", matrix={"category": "milk", "label": "EU-Bio"},
                 noteDe=f"Bio ohne Knospe, Milch aus der EU laut Produktangaben. Übernommen von der Milch. {EU_BIO}")
    elif std == "EU ohne Label":
        e.update(ratingKind="derived", derivedFrom=kompass("milk", "EU Gesetzgebung"),
                 noteDe="Milch aus der EU ohne Tierwohl-Label laut Produktangaben, gezeigt ist das EU-Gesetz.")
    elif std == "andere Milch":
        e.update(ratingKind="none", noteDe=f"Die STS-Milchbewertung gilt nur für Kuhmilch. Für {_other_milk([], r['brandLabel'])} gibt es keine Bewertung.")
    else:
        made = r.get("milkOrigin") or ""
        e.update(ratingKind="none", noteDe="Herkunft der Milch nicht angegeben, daher keine Bewertung."
                 + (" Hergestellt in der Schweiz." if "schweiz" in made.lower() and "hergestellt" in made.lower() else ""))
    name = _NAME.get(r["brandLabel"]) or r["brandLabel"].split(" (")[0].replace(" / De la région", "")
    name = re.sub(r"\s+\d+\s?g\b", "", name).strip()
    ex = ", ".join(list(dict.fromkeys(x.split(" (")[0] for x in r.get("examples") or []))[:3])
    e["_label"] = [name, ex or None]
    return e


if _CC_PATH.exists():
    ADD += [_cc_entry(r) for r in _json.loads(_CC_PATH.read_text())]

# Joghurt und Quark (research/store-yogurt.json): manufacturer brands and missing own lines, same rules.
# It replaces the three old entries without origin (Aldi Milsani, Lidl Milbona, Denner Danone), see REMOVE.
_YO_PATH = _Path(__file__).resolve().parent.parent / "research" / "store-yogurt.json"
if _YO_PATH.exists():
    ADD += [_cc_entry(r, "yogurt_quark") for r in _json.loads(_YO_PATH.read_text())]


# ---------------------------------------------------------------------------
# Sandwiches und Wraps (research/store-sandwich.json, 2026-11-30, checked by a second agent).
# Each line lists its animal ingredients with the standard a source states for that pack.
# The line is rated by its main ingredients: the meat if there is any, else the egg and
# cheese. Every main ingredient needs a known standard, otherwise there is no rating.
# Egg or cheese next to meat counts only when its standard is known and it is worse;
# when its origin is not stated, the note says so.
# ---------------------------------------------------------------------------
_R = _Path(__file__).resolve().parent.parent / "research"
_KP = {(r["category"], r["label"]): r["points"] for r in _json.loads((_R / "label-kompass-2026-11.json").read_text())["ratings"]}
_MP = {(r["category"], r["label"]): r["points"] for r in _json.loads((_R / "coop-tierwohlmatrix-2023.json").read_text())["ratings"]}
_EP = {(r["productType"], r["label"]): r["metrics"]["steps"] for r in _json.loads((_R / "emh-snapshot-2026-05.json").read_text())["entries"]}
_MEAT = ("pork", "beef", "veal", "chicken", "turkey", "other")  # other: game, unclear species; never rated
_SP_DE = {"pork": "Schweinefleisch", "beef": "Rindfleisch", "veal": "Kalbfleisch", "chicken": "Poulet", "turkey": "Trutenfleisch",
          "eggs": "Eier", "milk": "Milchprodukte", "fish": "Fisch", "other": "anderes Fleisch"}
_STD_K = {
    "Knospe": {"eggs": "Knospe (Bio-Suisse)", "*": "Knospe (Bio-Suisse)"},
    MIGROS_BIO: {"*": "Knospe (Bio-Suisse)"},  # set by _migros_bio()
    "Demeter": {"eggs": "Demeter (Hahn im Glück)", "*": "Demeter"},
    "KAGfreiland": {"*": "KAGfreiland"},
    "IP-Suisse": {"chicken": "IP-Suisse Freilandpoulet", "milk": "IP-Suisse Wiesenmilch", "*": "IP-Suisse"},
    "Naturafarm": {"pork": "Coop Naturafarm", "chicken": "Coop Naturafarm", "eggs": "Coop Naturafarm"},
    "Natura-Veal": {"veal": "Natura-Veal"},
    "Natura-Beef": {"beef": "Natura-Beef"},
    "Lidl Cura Porc": {"pork": "Lidl Cura Porc"},
    "Suisse Garantie": {"beef": "Suisse Garantie", "pork": "Suisse Garantie", "veal": "Suisse Garantie", "milk": "Suisse Garantie"},
    "CH ohne Label": {"*": "CH-Gesetzgebung"},
    "CH Freilandhaltung": {"eggs": FREE_RANGE_CH},  # set by _egg_housing()
    "EU ohne Label": {"*": "EU Gesetzgebung"},
    "Import ohne Label": {"*": "Weltweit ohne geprüfte Standards"},
}
_STD_M = {"CH-Bio ohne Knospe": "RAUS", "EU-Bio": "EU-Bio", "swissmilk green": "Swiss Milk Green", "BTS": "BTS",
          "EU Freilandhaltung": "EU Freilandhaltung", "EU Bodenhaltung": "EU Bodenhaltung"}  # the last two: set by _egg_housing()
_SWISS = ("Knospe", "Demeter", "KAGfreiland", "IP-Suisse", "Naturafarm", "Natura-Veal", "Natura-Beef", "Suisse Garantie", "CH-Bio ohne Knospe", MIGROS_BIO, "CH ohne Label", "swissmilk green", "Lidl Cura Porc", "BTS")
_CH_MX = "Schweizer Tierschutzverordnung"
# farmed fish: score of the certificate in the ALI benchmark (0 to 10, more is better)
_STD_FISH = {"ASC": 7.95, "Naturland": 7.15, "GLOBALG.A.P.": 6.9}
_STD_TURKEY = {"CH ohne Label": "Schweizer Tierschutzverordnung", "Knospe": "Bio Suisse (Knospe) / Coop Naturaplan", "IP-Suisse": "IP-Suisse", "BTS": "BTS"}
_STD_DE = {"CH ohne Label": "Schweiz, ohne Label", "CH Freilandhaltung": "Schweiz, Freilandhaltung ohne Label", "BTS": "Schweizer Programm BTS", "EU ohne Label": "EU, ohne Label", "CH-Bio ohne Knospe": "Schweizer Bio ohne Knospe",
           "EU-Bio": "EU-Bio", "EU Freilandhaltung": "EU, Freilandhaltung", "EU Bodenhaltung": "EU, Bodenhaltung", "Naturafarm": "Coop Naturafarm", "Import ohne Label": "Import von ausserhalb der EU, ohne Label"}


# research lines whose own label the STS rated until May 2026 and today's Kompass does not:
# (store, start of the line's name, species, standard in the line, housing of the eggs) -> (label in that table, name for the note)
_STS26 = [
    ("aldi", "Retour aux Sources", ("beef", "eggs", "milk"), "CH-Bio ohne Knospe", None, "Retour aux Sources Aldi", "Retour aux Sources"),
    ("aldi", "Nature Suisse Bio", ("beef", "pork", "milk"), "CH-Bio ohne Knospe", None, "Nature Suisse Bio", "Nature Suisse Bio"),
    ("aldi", "Fairmilk", ("milk",), "swissmilk green", None, "Fairmilk Aldi", "Fairmilk"),
    ("migros", "Optigal", ("chicken",), "BTS", None, "Optigal", "Optigal"),
    ("migros", "Aus der Region Qualivo", ("veal",), "CH ohne Label", None, "Qualivo", "Qualivo"),
    ("coop", "Prix Garantie", ("chicken",), "CH ohne Label", None, "Prix Garantie (CH)", "Prix Garantie (CH)"),
    ("coop", "Pro Montagna", ("milk",), "CH ohne Label", None, "Pro Montagna", "Pro Montagna"),
    ("coop", "Coop Salat-Ei", ("eggs",), "CH ohne Label", {"boden"}, "Coop Bodenhaltung", "Coop Bodenhaltung"),
]


def _earlier(i, r):
    """The ingredient with the STS value of May 2026 of the line's own label, if it had one."""
    for store, start, species, std, housing, label, name in _STS26:
        if r["store"] == store and r["brandLabel"].startswith(start) and i["species"] in species and i["standard"] == std and housing in (None, _housing(i)):
            return {**i, "standard": name, "sts2026": label}
    return i


def _rate(sp, std, earlier=None):
    """(points, rating fields) for one ingredient, or None if the source gives no rating for it."""
    if earlier:
        return _EP[(sp, earlier)], {"matrix": {"category": sp, "label": earlier, "year": "2026"}}
    if sp == "turkey":
        lab = _STD_TURKEY.get(std)
        if not lab and std in _SWISS:  # Swiss label without a turkey row: the law is the floor
            return _MP[("turkey", _CH_MX)], {"matrix": {"category": "turkey", "label": _CH_MX}, "_floor": True}
        return (_MP[("turkey", lab)], {"matrix": {"category": "turkey", "label": lab}}) if lab else None
    if std == "Suisse Garantie" and sp == "chicken":
        return _MP[(sp, std)], {"matrix": {"category": sp, "label": std}}
    if std in ("Suisse Garantie Bodenhaltung", "Suisse Garantie Freilandhaltung"):  # set by _egg_housing()
        return _KP[(sp, std)], {"derivedFrom": kompass(sp, std)}
    if std == "Suisse Garantie" and sp == "eggs":  # barn or free-range not stated: the weaker of the two rated rows
        return _KP[(sp, "Suisse Garantie Bodenhaltung")], {"derivedFrom": kompass(sp, "Suisse Garantie Bodenhaltung"), "_floor": True}
    if std in _STD_M and (sp, _STD_M[std]) in _MP:
        return _MP[(sp, _STD_M[std])], {"matrix": {"category": sp, "label": _STD_M[std]}, "_floor": std == "CH-Bio ohne Knospe"}
    m = _STD_K.get(std) or {}
    lab = m.get(sp) or m.get("*")
    if lab and (sp, lab) in _KP:
        return _KP[(sp, lab)], {"derivedFrom": kompass(sp, lab)}
    if std in _SWISS and (sp, "CH-Gesetzgebung") in _KP:  # Swiss label without a row for this animal: the law is the floor
        return _KP[(sp, "CH-Gesetzgebung")], {"derivedFrom": kompass(sp, "CH-Gesetzgebung"), "_floor": True}
    return None


# ---------------------------------------------------------------------------
# Estimates (kind «estimate»), asked for on 2026-12-17: when the origin of an ingredient is not stated,
# the legal standard of the country where the product is made stands in for it. Without a country, or when a
# Swiss-made product may use imported meat, eggs or cheese, the EU law is assumed. Estimates never carry a
# grade, are never the best choice and are shown in their own section.
# ---------------------------------------------------------------------------
_DAIRY = {"milk", "cream_butter", "cheese", "cream_cheese", "yogurt_quark", "milk_drinks", "ice_cream"}
_EU = ("eu|belgien|bulgarien|dänemark|deutschland|estland|finnland|frankreich|griechenland|irland|italien|kroatien|lettland|litauen|"
       "luxemburg|malta|niederlande|österreich|polen|portugal|rumänien|schweden|slowakei|slowenien|spanien|tschechien|ungarn|zypern").split("|")
_GB = "grossbritannien|vereinigtes königreich|england|schottland|wales|nordirland".split("|")
# Great Britain kept the EU rules for farm animals in its own law (Welfare of Farmed Animals (England) Regulations 2007,
# legislation.gov.uk/uksi/2007/2078, in force as amended for the exit); the STS has no value for it, so this is always an estimate
_ZONE_LAW = {"CH": "CH-Gesetzgebung", "EU": "EU Gesetzgebung", "GB": "EU Gesetzgebung", "WORLD": "Weltweit ohne geprüfte Standards"}
_ZONE_DE = {"CH": "das Schweizer Gesetz", "EU": "das EU-Gesetz",
            "GB": "das EU-Gesetz: Der STS bewertet Grossbritannien nicht, die Regeln dort stammen aus der EU", "WORLD": "der STS-Wert für Länder ohne geprüfte Standards"}
_NO_RATING = re.compile(r"weinbergschneck|escargot|wild|hirsch|reh|pferd|lamm|schaf|ziege|gitzi|ente|gans|kaninchen|strauss|bison|büffel|insekt", re.I)


def _zone(made):
    """CH, EU, GB or WORLD for a country name («Deutschland oder Polen» counts as EU), None when unknown."""
    if not made:
        return None
    parts = [p for p in re.split(r"\s*(?:,|/|\bund\b|\boder\b|\bsowie\b)\s*", re.sub(r"\(.*?\)", "", made).strip().lower()) if p]
    zones = {"CH" if p in ("schweiz", "liechtenstein") else "EU" if p in _EU else "GB" if p in _GB else "WORLD" for p in parts}
    return "WORLD" if "WORLD" in zones else "GB" if "GB" in zones else "EU" if "EU" in zones else "CH" if zones else None


def _made_in(made):
    """«Frankreich oder Schweiz» -> «in Frankreich oder der Schweiz»."""
    art = {"schweiz": "der Schweiz", "slowakei": "der Slowakei", "türkei": "der Türkei", "niederlande": "den Niederlanden", "usa": "den USA"}
    made = re.sub("vereinigtes königreich", "Grossbritannien", made.strip(), flags=re.I)
    return "in " + "".join(art.get(w.lower(), w) for w in re.split(r"(\s+|,)", made))


def _estimate(ing, made, category, import_possible=False):
    """(points, rating fields, assumption) for an ingredient without a rating of its own, None if there is nothing to go by."""
    sp, std = ing["species"], ing["standard"]
    if std == _OTHER_MILK or sp == "fish":
        return None
    species, extra = [sp], ""
    if sp == "turkey":
        species, extra = ["chicken"], " Trutenfleisch ist gerechnet wie Poulet."
    elif sp == "other":
        what = ing["ingredient"]
        if _NO_RATING.search(what):
            return None
        if re.search(r"geflügel", what, re.I):
            species, extra = ["chicken"], " Geflügel ist gerechnet wie Poulet."
        else:
            species, extra = ["pork", "beef"], " Die Tierart ist nicht angegeben, gerechnet mit dem schlechteren Wert von Schwein und Rind."
    if std in _STD_M and _STD_M[std] == "EU-Bio":
        pts, sp2 = max((_MP[(x, "EU-Bio")], x) for x in species)
        return pts, {"matrix": {"category": sp2, "label": "EU-Bio"}}, \
            f"{'Bio-Zutaten' if ing.get('onlyIngredient') else 'Bio-Produkte'} erfüllen mindestens die Regeln von EU-Bio. Gezeigt sind die STS-Punkte für EU-Bio von 2023." + extra
    if std == "IP-Suisse" and sp == "other" and species != ["chicken"]:  # the label is stated, only the species is assumed
        pts, sp2 = max((_KP[(x, "IP-Suisse")], x) for x in species)
        return pts, {"derivedFrom": kompass(sp2, "IP-Suisse")}, f"Trägt IP-SUISSE.{extra}"
    if std in ("EU ohne Label", "GB ohne Label", "Import ohne Label") or std in _SWISS:
        zone, why = ("CH" if std in _SWISS else "GB" if std.startswith("GB") else "EU" if std.startswith("EU") else "WORLD"), f"Herkunft laut Produktangaben: {ing['origin']}. Angenommen ist"
    else:
        zone = _zone(made)
        if zone == "CH" and (import_possible or not (sp == "milk" and category in _DAIRY)):
            zone, why = "EU", f"Hergestellt {_made_in(made)}, der Rohstoff kann aber importiert sein. Angenommen ist vorsichtig"
        elif zone:
            why = f"Hergestellt {_made_in(made)}. Angenommen ist"
        else:
            zone, why = "EU", "Angenommen ist"
    # eggs with a stated housing but no country: the EU rule for it, barn when both are named
    housing = _housing(ing) if sp == "eggs" and zone in ("EU", "GB") else None
    if housing:
        row = "EU Freilandhaltung" if housing == {"freiland"} else "EU Bodenhaltung"
        return _MP[("eggs", row)], {"matrix": {"category": "eggs", "label": row}}, f"{why} die EU-Vorgabe für {row[3:]}." + (" Der STS bewertet Grossbritannien nicht, die Regeln dort stammen aus der EU." if zone == "GB" else "")
    lab = _ZONE_LAW[zone]
    pts, sp2 = max((_KP[(x, lab)], x) for x in species)
    return pts, {"derivedFrom": kompass(sp2, lab)}, f"{why} {_ZONE_DE[zone]}.{extra}"


def entry_id(e):
    """Catalog id, from the original entry's store, category, label and fish type."""
    raw = f"{e['store']}|{e['category']}|{e['brandLabel']}|{e.get('fishType')}"
    return e["store"][:2] + _hashlib.sha1(raw.encode()).hexdigest()[:8]


# Name shown for a research line whose content changed: the id comes from its first name and stays
RENAMED = {
    "mi22fa6ac5": ("Migros Daily Sandwiches mit Schweizer Poulet", "Migros Daily Wrap Poulet Caesar, Migros Daily Chicken Kebab, Migros Daily Schraubenbrot Poulet"),
    "miecbf0cc1": ("M-Budget Sandwiches mit Schweizer Poulet", "M-Budget Sandwich Chicken, M-Budget Sandwich Chicken Curry"),
    "al19d3bae2": ("Aldi Bio Frischkäse mit Kräutern und Mascarpone", "BIO Frischkäse mit Kräutern, BIO Mascarpone 250 g"),
}


def line_id(r):
    """Catalog id of a research line that names its category."""
    return entry_id({**r, "fishType": r["fishKind"] if r.get("fishKind") in ("wild", "farmed") else None})


# catalog id -> country of production for lines researched before the field existed (research/produced-in.json)
_PRODUCED_RAW = _json.loads((_R / "produced-in.json").read_text()) if (_R / "produced-in.json").exists() else {}
_PRODUCED = {k: v["producedIn"] for k, v in _PRODUCED_RAW.items()}
# dairy made in Switzerland whose source points to imported milk (no cross, Swiss claim dropped): EU law instead of Swiss law
_IMPORT_POSSIBLE = {k: True for k, v in _PRODUCED_RAW.items() if v.get("importPossible")}


def _once(text):
    """The text with every sentence once."""
    return " ".join(dict.fromkeys(re.split(r"(?<=\.)\s+(?=[A-ZÄÖÜ])", text)))


# an egg dish by its name; «Eiersalat» is one word, «Eierschwämmli» (chanterelles) is no egg dish
_EGG_LINE = re.compile(r"\b(?:Ei|Eier|Egg|oeufs?)(?:\b|salat)", re.I)


def _stated(o):
    return bool(o) and not str(o).lower().startswith(("nicht angegeben", "unbekannt"))


def _what(i):
    """Ingredient name for the notes: gelatine from pigs is not «Schweinefleisch»."""
    if i.get("unstated"):
        return "Geflügel" if i["species"] == "chicken" else "Fleisch"
    if i["species"] in ("pork", "beef") and re.search(r"gelatine", i["ingredient"], re.I) and not re.search(r"fleisch|schinken|speck|wurst|salami|brät", i["ingredient"], re.I):
        return "Gelatine vom Schwein" if i["species"] == "pork" else "Gelatine vom Rind"
    return _SP_DE[i["species"]]


def _std_de(i):
    """Standard of an ingredient for the notes; an import that may also be from the EU or Switzerland is not «outside the EU»."""
    places = re.findall(r"[\w-]+", re.split(r" \(|«", i.get("origin") or "")[0].lower())
    if i["standard"] == "Import ohne Label" and "ausserhalb" not in places and any(p in _EU or p in ("eu", "schweiz") for p in places):
        return "Import, auch von ausserhalb der EU möglich, ohne Label"
    return _STD_DE.get(i["standard"], i["standard"])


def _housing(i):
    """The housing an egg ingredient states: a set of «freiland» and «boden», also from French wording."""
    text = f"{i['ingredient']} {i.get('origin') or ''}".lower()
    return {h for h, words in (("freiland", r"freiland|plein air"), ("boden", r"boden|\bau sol\b")) if re.search(words, text)}


# the research has not seen the ingredient list or the origin: then «nicht angegeben» would be a claim about the pack
_UNREAD = re.compile(r"[^.;]*(?:zutat|herkunft|rückseite|packung|angaben|haltung|herstellland|zusammensetzung|bild)[^.;]*\bnicht (?:\w+ )?(?:gelesen|gesehen|belegt|lesbar|gefunden)\b"
                     r"|\bungelesen\b|\b(?:keine?|ohne) (?:zutaten|zutatenliste|packungsfoto|packungsbild|bild|packung)\b"
                     r"|\bnur (?:der |die )?(?:name|produktname|aktion|vorderseite)\b|nicht (?:zu sehen|sichtbar)|zutatenliste[^.;,]* fehl(?:t|en)\b", re.I)


def _egg_housing(i):
    """EU and Suisse Garantie eggs with a stated housing have a row of their own; barn when both are named.
    Swiss free-range eggs without a label: see FREE_RANGE_CH."""
    if i["species"] == "eggs" and i["standard"] == "Suisse Garantie" and len(_housing(i)) == 1:
        return {**i, "standard": "Suisse Garantie Bodenhaltung" if _housing(i) == {"boden"} else "Suisse Garantie Freilandhaltung"}
    if i["species"] == "eggs" and i["standard"] == "CH ohne Label" and _housing(i) == {"freiland"}:
        return {**i, "standard": "CH Freilandhaltung"}
    if i["species"] != "eggs" or i["standard"] != "EU ohne Label":
        return i
    housing = _housing(i)
    return {**i, "standard": "EU Freilandhaltung" if housing == {"freiland"} else "EU Bodenhaltung"} if housing else i


def _british(i):
    """British goods, alone or next to EU ones: no STS value fits, so they become an estimate."""
    british = i["standard"] == "Import ohne Label" and i["species"] != "fish" and _zone(i.get("origin")) == "GB"
    return {**i, "standard": "GB ohne Label"} if british else i


def _organic_meat(i):
    """Swiss organic meat of unstated species: outdoor access is required for every species, so the RAUS value is a
    minimum; the worse one of pork and beef counts, poultry like chicken. Never for game, horse and the like."""
    if i["species"] != "other" or i["standard"] != "CH-Bio ohne Knospe" or _NO_RATING.search(i["ingredient"]):
        return i
    options = ["chicken"] if re.search(r"geflügel", i["ingredient"], re.I) else ["pork", "beef"]
    return {**i, "species": max(options, key=lambda s: _MP[(s, "RAUS")]), "unstated": True}


def _migros_bio(i, r):
    """Swiss organic ingredient of a Migros organic own brand: the farm standard is that of the Knospe."""
    own = r["store"] == "migros" and r["brandLabel"] not in MIGROS_BIO_OPEN and (re.match(r"(Migros|aha!) Bio\b", r["brandLabel"]) or re.search(r"Bio Richtlinien Migros|Migros Bio mit", r.get("note") or ""))
    return {**i, "standard": MIGROS_BIO} if own and i["standard"] == "CH-Bio ohne Knospe" else i


# entry id -> kinds of meat and fish in it, as the research line names them; empty: none (for «Besser bei ...», lib/better.ts)
MEATS = {}

def _value(i):
    return _rate(i["species"], i["standard"], i.get("sts2026"))


def _mix_entry(r, category):
    ings = [_british(_earlier(_migros_bio(_organic_meat(_egg_housing(i)), r), r)) for i in r["ingredients"] if i["species"] in _MEAT + ("eggs", "milk", "fish")]
    meat = [i for i in ings if i["species"] in _MEAT]
    fish = [i for i in ings if i["species"] == "fish"]
    # without meat or fish: the dairy (cheese), and the egg only in egg sandwiches (else it is the egg yolk in the sauce)
    egg_line = _EGG_LINE.search(r["brandLabel"])
    main = meat or fish or [i for i in ings if i["species"] == "milk" or egg_line] or ings
    side = [i for i in ings if i not in main and i["species"] != "fish"]
    # with meat the meat alone decides: cheese or egg of a stated origin must not make a dish look worse than one that says nothing
    minor = [i for i in side if _value(i)] if meat else []
    side = [i for i in side if i not in minor]
    e = {"store": r["store"], "category": category, "fishType": r.get("fishKind") if r.get("fishKind") in ("wild", "farmed") else None, "brandLabel": r["brandLabel"],
         "origin": None, "kompassLabel": None, "derivedFrom": None, "confidence": r["confidence"],
         "evidence": r["evidence"] + ([r["retailerRule"]["url"]] if isinstance(r.get("retailerRule"), dict) and r["retailerRule"].get("url") else [])}
    # dairy can be listed twice, with and without an origin (e.g. Gruyère AOP and cream)
    stated_names = {_what(i) for i in ings if _value(i)}
    named = lambda i: _what(i) + (" (teilweise)" if _what(i) in stated_names else "")
    other_milk = _other_milk(ings, r["brandLabel"])
    unread = bool(_UNREAD.search(r.get("note") or ""))
    not_stated = "kennen wir nicht" if unread else "nicht angegeben"
    unknown_side = sorted({named(i) for i in side if _value(i) is None and i["standard"] != _OTHER_MILK})
    side_note = (f" Herkunft oder Haltung {not_stated} für: {', '.join(unknown_side)}; nicht in der Bewertung." if unknown_side else "") \
        + (f" Enthält {other_milk}, nicht in der Bewertung." if any(i["standard"] == _OTHER_MILK for i in side) else "") \
        + (f" Enthält auch {' und '.join(sorted({_what(i) for i in minor}))}, nicht in der Bewertung." if minor else "") \
        + (" Enthält auch Fisch oder Meeresfrüchte, nicht in der Bewertung." if fish and meat else "") \
        + (" «Schweiz» stützt sich auf die Lidl-Marke Qualité Suisse: Lidl verspricht dafür mindestens 80 Prozent Schweizer Rohstoffe."
           if any(i["standard"] == "CH ohne Label" and "Qualité Suisse" in (i.get("origin") or "") for i in ings) else "")
    MEATS[entry_id(e)] = sorted({i["species"] for i in r["ingredients"]} - {"milk", "eggs"})
    if r.get("noAnimal"):
        e.update(ratingKind="plant", noteDe="Die Zutatenliste nennt keine tierische Zutat. Ob ein Aroma tierischen Ursprungs ist, steht meist nicht dabei.")
    elif not main:
        e.update(ratingKind="none", noteDe="Keine tierische Hauptzutat mit Angaben.")
    elif main is fish and not meat and all(i["standard"] in _STD_FISH for i in fish):
        worst = min(fish, key=lambda i: _STD_FISH[i["standard"]])
        facts = "; ".join(dict.fromkeys(f"{i['ingredient']}: {i['origin']}" for i in fish))
        e.update(ratingKind="derived", aliScore=_STD_FISH[worst["standard"]],
                 derivedFrom={"category": "fish_seafood", "label": worst["standard"], "source": "ali-benchmark-2026", "url": "https://www.ali.fish/resource-library/benchmark-2026"},
                 noteDe="Bewertung des Aquatic Life Institute (0 bis 10, höher ist besser) für den Standard auf Papier, nicht für den Betrieb. "
                        f"Laut Produktangaben: {facts}." + side_note)
    elif main is fish and not meat:
        facts = "; ".join(f"{i['ingredient']}: {i['origin']}" for i in fish if _stated(i.get("origin")))
        e.update(ratingKind="none", noteDe="Keine Bewertung: Fisch hat hier keinen Tierwohl-Wert (siehe Fisch und Meeresfrüchte)."
                 + (f" Laut Produktangaben: {facts}." if facts else "") + side_note)
    else:
        made = r.get("producedIn") or _PRODUCED.get(entry_id(e))
        import_possible = r.get("importPossible") or _IMPORT_POSSIBLE.get(entry_id(e), False)
        known = [(i, x) for i in main if (x := _value(i))]
        # an organic product without a stated origin meets at least the EU organic rules
        bio = re.search(r"\bbio\b", r["brandLabel"].split(" (")[0], re.I)
        as_bio = lambda i: {**i, "standard": "EU-Bio", "onlyIngredient": not bio} if i["standard"] == "unbekannt" and (
            bio or re.search(r"\bbio\b|biologisch", i["ingredient"], re.I)) else i
        guess = [(i, x) for i in main if not _value(i) and (x := _estimate(as_bio(i), made, category, import_possible))]
        # sheep's or goat's milk, game, duck, horse: no source rates them
        never = [i for i in main if not any(i is k for k, _ in known + guess)]
        never_note = (f" Nicht bewertet: {', '.join(sorted({other_milk if i['standard'] == _OTHER_MILK else i['ingredient'] for i in never}))}."
                      if never and (known or guess) else "")
        known_side = [(i, x) for i in side if (x := _value(i))]
        facts = sorted({f"{_what(i)} ({_std_de(i)})" for i, _ in known + known_side})
        if not known and not guess:
            e.update(ratingKind="none", noteDe=(f"Die STS-Milchbewertung gilt nur für Kuhmilch. Für {other_milk} gibt es keine Bewertung." if any(i["standard"] == _OTHER_MILK for i in never)
                     else "Enthält Fleisch einer Tierart ohne Tierwohl-Bewertung. Daher keine Bewertung.") + side_note)
        elif guess or never:
            # at least one main ingredient without a stated origin (or without any rating): an estimate, never a grade
            open_names = lambda vague: ", ".join(sorted({named(i) if i["species"] != "other" else i["ingredient"] for i, _ in guess
                                                         if i["standard"] == "unbekannt" and _stated(i.get("origin")) == vague}))
            missing, vague = open_names(False), open_names(True)
            worst_i, (_, fields) = max([(i, x[:2]) for i, x in known + known_side + guess], key=lambda t: t[1][0])
            free_range = worst_i["standard"] == "CH Freilandhaltung"
            if free_range:
                e.update(assigned=True, mappingBasis=FREE_RANGE_BASIS)
            fields = {k: v for k, v in fields.items() if k != "_floor"}
            many = len({(i["species"], x[0]) for i, x in known + known_side + guess}) > 1
            e.update(ratingKind="estimate", **fields,
                     noteDe=" ".join(filter(None, [
                         f"Herkunft {not_stated} für: {missing}." if missing else "",
                         f"Herkunft nicht genau angegeben für: {vague}." if vague else "",
                         _once(" ".join(x[2] for _, x in guess)),
                         f"Laut Produktangaben: {', '.join(facts)}." if facts else "",
                         "Gezeigt ist der schlechteste dieser Werte." if many else "",
                         FREE_RANGE_WHY if free_range else ""])) + never_note + side_note)
        else:
            rated = known + known_side
            worst_i, (pts, fields) = max(rated, key=lambda t: t[1][0])
            floor = fields.pop("_floor", False)
            free_range = worst_i["standard"] == "CH Freilandhaltung"
            parts = sorted({f"{_what(i)} ({_std_de(i)})" for i, _ in rated})
            what = ", ".join(parts)
            why = f" {EARLIER.format(worst_i['standard'])}" if worst_i.get("sts2026") else \
                f" {FREE_RANGE_WHY}" if free_range else \
                "" if not floor else f" {BIO_RAUS}" if worst_i["standard"] == "CH-Bio ohne Knospe" else \
                " Ob Boden- oder Freilandhaltung, ist nicht angegeben, gezeigt ist der tiefere Wert als Mindestwert." if worst_i["standard"] == "Suisse Garantie" and worst_i["species"] == "eggs" else \
                " Der heutige Label-Kompass bewertet das Label für diese Tierart nicht, gezeigt ist der Mindestwert." + (
                    f" 2023 hatte der STS es mit {round(100 * (1 - old / 54))} von 100 bewertet." if worst_i["standard"] == "Naturafarm" and (old := _MP.get((worst_i["species"], "Coop Naturafarm"))) else "")
            if free_range:
                e.update(assigned=True, mappingBasis=FREE_RANGE_BASIS)
            if worst_i["standard"] == MIGROS_BIO:
                e["mappingBasis"] = MIGROS_BIO_BASIS
            e.update(ratingKind="estimate" if free_range else "floor" if floor else "derived", **fields,
                     # not for EU-Bio: its logo also stands on imports from outside the EU
                     origin="CH" if worst_i["standard"].startswith("CH") or worst_i["standard"] == MIGROS_BIO or worst_i.get("sts2026") else ("EU" if worst_i["standard"] == "EU ohne Label" else None),
                     noteDe=f"Laut Produktangaben: {what}. " + (f"Gezeigt ist die schlechteste dieser Zutaten ({_what(worst_i)})." if len(parts) > 1 else "Übernommen von dieser Zutat.")
                            + why + side_note)
    # a brand's own welfare seal that STS has not rated: named in the note; the law of a stated origin becomes a minimum
    if r.get("seal"):
        if e["ratingKind"] == "derived" and (e.get("derivedFrom") or {}).get("label") in _ZONE_LAW.values():
            e["ratingKind"] = "floor"
            e["noteDe"] = "Gezeigt ist deshalb, was das Gesetz am Herkunftsort mindestens verlangt. " + e["noteDe"].replace("ohne Label", "ohne bewertetes Label")
        e["noteDe"] = f"{r['seal']['text']} {e['noteDe']}"
        e["evidence"] = [*e["evidence"], r["seal"]["url"]]
    if any(i.get("unstated") and i["species"] != "chicken" for i in ings):
        e["noteDe"] += " Die Tierart ist nicht angegeben, gerechnet mit dem schlechteren Wert von Schwein und Rind."
    if unread:
        e["noteDe"] = e["noteDe"].replace("Die Tierart ist nicht angegeben,", "Die Tierart kennen wir nicht,")
    if r.get("caveat"):  # what the line assumes, in words for the reader
        e["noteDe"] += " " + r["caveat"]
    if e["ratingKind"] == "floor" and e.get("derivedFrom"):  # the build looks a minimum up by this field
        e["kompassLabel"] = e["derivedFrom"]["label"]
    name = r["brandLabel"].split(" (")[0]
    ex = ", ".join(list(dict.fromkeys(x.split(" (")[0] for x in r.get("examples") or []))[:3])
    e["_label"] = [name, ex or None]
    for k in ("sorts", "products"):
        if r.get(k):
            e[k] = r[k]
    e["names"] = r.get("examples") or []
    e["_decided"] = True  # also when the result is «none»: estimate_entry leaves it alone
    return e


_SW_PATH = _R / "store-sandwich.json"


def _mix_entries(path, category=None):
    """All lines of a research file; files without a fixed category name it per line."""
    out = [_mix_entry(r, category or r["category"]) for r in _json.loads(path.read_text())]
    # two lines with the same short name in one store keep their bracket (e.g. «deutsche Herstellung»)
    seen = {}
    for e in out:
        seen.setdefault((e["store"], e["category"], e["_label"][0]), []).append(e)
    for group in seen.values():
        if len(group) > 1:
            for e in group:
                e["_label"][0] = e["brandLabel"]
    return out


if _SW_PATH.exists():
    ADD += _mix_entries(_SW_PATH, "sandwich")


# ---------------------------------------------------------------------------
# Fish brands, canned and chilled (research/store-fish-brands.json, 2026-11-30, checked by a
# second agent). Wild fish get no welfare score; the entry shows species, catch area, method,
# certificate and the brand's sourcing policy as a sourced note.
# Three generic old entries are replaced by the more exact new ones; two Lidl entries only
# confirm li69e5ee95 and an expired Aldi promotion is left out.
# ---------------------------------------------------------------------------
_FB_PATH = _R / "store-fish-brands.json"
_FB_SKIP = ("Nixe MSC Thunfisch und Heringsfilets", "Cucina Nobile Antipasti di Mare (Aktion)",
            "Rio Mare Insalatissime MSC (Denner)")  # Denner: one-week promotion, expired
_WILD_BASE = "Für Wildfisch gibt es keine Tierwohl-Bewertung. MSC bewertet Bestände und Fischerei, nicht das Tierwohl."


def _known(v):
    return v and not str(v).lower().startswith(("nicht angegeben", "unbekannt"))


def _fish_brand_entry(r):
    facts = [f"{k}: {r[f]}." for k, f in (("Art", "species"), ("Fanggebiet", "catchArea"), ("Fangmethode", "fishingMethod"))
             if _known(r.get(f))]
    certs = [c for c in r.get("certifications") or [] if c]
    facts.append(f"Zertifikat: {', '.join(certs)}." if certs else "Kein Zertifikat belegt.")
    pol = r.get("brandPolicy") or {}
    urls = list(r["evidence"]) + list(pol.get("urls") or []) + list((r.get("retailerRule") or {}).get("urls") or [])
    head = (_WILD_BASE + " " + WILD) if r["wildOrFarmed"] == "wild" else \
        "Ob Zucht oder Wildfang, ist nicht angegeben, daher keine Bewertung."
    e = {"store": r["store"], "category": "fish_seafood", "fishType": "wild" if r["wildOrFarmed"] == "wild" else None,
         "brandLabel": r["brandLabel"],
         # one short area only; per-product areas stay in the note
         "origin": r["catchArea"] if _known(r.get("catchArea")) and ":" not in r["catchArea"] and len(r["catchArea"]) < 40 else None,
         "kompassLabel": None, "derivedFrom": None, "ratingKind": "none", "confidence": r["confidence"],
         "evidence": list(dict.fromkeys(urls)),
         "noteDe": " ".join([head] + facts + ([f"Marke: {pol['text']}"] if pol.get("text") else []))}
    ex = ", ".join(list(dict.fromkeys(x.split(" (")[0] for x in r.get("examples") or []))[:3])
    e["_label"] = [r["brandLabel"].split(" (")[0], ex or None]
    return e


if _FB_PATH.exists():
    ADD += [_fish_brand_entry(r) for r in _json.loads(_FB_PATH.read_text()) if r["brandLabel"] not in _FB_SKIP]
    REMOVE |= {"mi6fe98061", "de56dc28a8", "alc8ed2afe"}

# Fertiggerichte (research/store-ready-meals.json, 2026-11-30, checked by a second agent): same rule as sandwiches.
_RM_PATH = _R / "store-ready-meals.json"
if _RM_PATH.exists():
    ADD += _mix_entries(_RM_PATH, "ready_meal")
    # Hero Eier-Ravioli (Denner) was under Teigwaren, Hero Fleischkäse twice; both are ready meals rated by their meat
    REMOVE |= {"de94fc20de", "de58d6fb0e"}

# Salate, Snacks und Apéro, Suppen und Saucen, and a top-up of canned meat and meat spreads for the
# Fertiggerichte (research/store-*.json, 2026-12-16, checked by a second agent): same rule as sandwiches.
for _f, _cat in (("store-salad.json", "salad"), ("store-snack.json", "snack"),
                 ("store-soup-sauce.json", "soup_sauce"), ("store-canned.json", "ready_meal")):
    if (_R / _f).exists():
        ADD += _mix_entries(_R / _f, _cat)

# Products per sort (research/store-*.json, 2026-12-17, checked by a second agent): cheese, cold cuts, Asian food,
# pizza and pasta, breaded, baby food, ice cream, milk drinks, sweets and baked goods. Each line names its category
# and sorts; `replaces` lists older collective lines it makes superfluous (ids, also of lines added above).
PER_SORT = ("store-cheese.json", "store-charcuterie.json", "store-asia.json", "store-pizza-pasta-breaded.json",
            "store-dairy-sweet.json", "store-chocolate-bakery.json",
            # 2026-12-22: the groups the sweep of 12-17 left out, and products found in the shops' own listings
            "store-fresh-dairy.json", "store-protein.json", "store-eggs-pasta.json", "store-organic.json", "store-meat-fish.json",
            "store-listing-lidl.json", "store-listing-aldi.json", "store-listing-coop.json", "store-listing-migros.json",
            # 2026-12-23: regional articles the Migros listing does not show, from Migipedia
            "store-regional-migros.json")
REPLACED, RENEWED = set(), set()
for _f in PER_SORT:
    if (_R / _f).exists():
        _lines = _json.loads((_R / _f).read_text())
        # a new version of a line under the same label has the same id: the older one goes, the new one stays
        _new = {line_id(r) for r in _lines if line_id(r) in (r.get("replaces") or [])}
        ADD = [e for e in ADD if entry_id(e) not in _new] + _mix_entries(_R / _f)
        RENEWED |= _new
        REPLACED |= {i for r in _lines for i in r.get("replaces") or [] if i != line_id(r)}

# The same shop article in two entries, decided case by case on 2026-12-22 (the kept entry is named behind each id)
DOUBLES = {
    "li13d25c19",  # li09dc6c8a: Alle sechs Artikel haben eigene Einträge (li09dc6c8a, li18b29fab, li0be4a129, libfcdd0e7, lid546b4d9)
    "li382d5166",  # li80a84ffd: Frischkäse und Goldessa stehen bei li80a84ffd, Crefée bei lid7c6004d
    "li475c64da",  # li401a49fe: Gleiche Produkte und Bewertung
    "li0669e03b",  # lia81fcc3f: Gleicher Cheese Twist
    "licbdd49ae",  # li20ca558f: Gleiche Käse-Laugenstange
    "li1cc718ef",  # li12121fe4: Gleiches Croissant
    "al88ddd4e9",  # aldd63f3ed: Sammeleintrag: Thunfisch steht bei aldd63f3ed, Heringsfilets bei al78bccca8
    "co8cd30f25",  # coad1090e1: Gleiches Coop-Rinderpastrami
    # Migros, read on Migipedia on 2026-12-22: the article on sale today is described by the entry named
    "mi57d576ec",  # «Don Pollo» of unknown origin: nine articles, each with its own entry (e.g. mid1a00597) and stated origin
    "mi8ac88ac7",  # Alfredo Mozzarella di Bufala: mieb9b6270 (the DOP one)
    "miec6da8f2",  # Migros Trutenschnitzel as Swiss meat: comes from Hungary now, miaed041f9
    "mi36a2b184",  # M-Budget Burger Beef as Swiss meat: «Schweiz, Deutschland» now, mib4138730
    "mic353a867",  # Migros Kefir: the barcode is the one of mi5d91e9f3 (Bio Joghurt Kefir) today, the photo of the conventional pack is from 2022
    "mi105991a0",  # Migros Bio Rahmglace Vanille Bourbon as Knospe: the page shows Bio without Knospe, mi6043e7f3
}
REPLACED |= DOUBLES


# ---------------------------------------------------------------------------
# Estimates for the older lines that are not rated by _mix_entry: one raw material per category, its origin
# from the entry, else the producing country. Called by the build after all corrections.
# ---------------------------------------------------------------------------
_RAW = {"beef": ("Rindfleisch", "beef"), "veal": ("Kalbfleisch", "veal"), "pork": ("Schweinefleisch", "pork"), "chicken": ("Pouletfleisch", "chicken"),
        "turkey": ("Trutenfleisch", "turkey"), "eggs": ("Eier", "eggs"), "egg_products": ("Eier", "eggs"), "mayonnaise": ("Eier", "eggs"),
        "milk": ("Milch", "milk"), "cream_butter": ("Milch", "milk"), "cheese": ("Milch", "milk"), "cream_cheese": ("Milch", "milk"),
        "yogurt_quark": ("Milch", "milk"), "charcuterie": ("Fleisch", "other")}
_RAW_DE = {"Pouletfleisch": "Poulet", "Trutenfleisch": "Trutenfleisch"}


def estimate_entry(iid, e):
    """Turns a «none» entry into an estimate when its raw material allows one; changes nothing else."""
    raw = _RAW.get(e["category"])
    if e["ratingKind"] != "none" or e.get("_decided") or not raw or "nur für Kuhmilch" in (e.get("noteDe") or ""):
        return
    name, sp = raw
    text = f"{e['brandLabel']} {e.get('noteDe') or ''}"
    if e["category"] == "charcuterie":
        if re.search(r"bündnerfleisch|bresaola", text, re.I):
            name, sp = "Rindfleisch", "beef"
        elif re.search(r"truten|geflügel|poulet", text, re.I):
            name, sp = "Geflügel", "other"
    if sp == "eggs" and (h := re.search(r"freiland|bodenhaltung", text, re.I)):
        name = "Freilandeier" if h.group(0).lower() == "freiland" else "Eier aus Bodenhaltung"
    origin = re.sub(r"\s*\(.*", "", e.get("origin") or "")
    codes = {"HU": "Ungarn", "DE": "Deutschland", "AT": "Österreich", "FR": "Frankreich", "IT": "Italien", "PL": "Polen", "BR": "Brasilien", "ES": "Spanien"}
    origin = ", ".join(codes.get(x.strip().upper(), x.strip()) for x in re.split(r"[/,]", origin) if x.strip())
    stated = [x for x in origin.split(", ") if x.lower() in _EU or x in ("Brasilien",)]
    std = "unbekannt"
    if stated and len(stated) == len(origin.split(", ")):
        std = "Import ohne Label" if "Brasilien" in stated else "EU ohne Label"
    if re.search(r"\bbio\b", e["brandLabel"], re.I):
        std = "EU-Bio"
    made = _PRODUCED.get(iid) or ("Schweiz" if "Hergestellt in der Schweiz" in (e.get("noteDe") or "") else None)
    x = _estimate({"ingredient": name, "species": sp, "standard": std, "origin": origin}, made, e["category"], _IMPORT_POSSIBLE.get(iid, False))
    if not x:
        return
    _, fields, why = x
    old = re.sub(r"(?:,? daher keine Bewertung(?: möglich)?\.)|Für Trutenfleisch aus dem Ausland oder unbekannter Herkunft gibt es keine STS-Bewertung\.|Keine Bewertung\.$", ".",
                 e.get("noteDe") or "").replace("..", ".").strip(" .")
    if name in ("Freilandeier", "Eier aus Bodenhaltung") and old.startswith("Haltung oder Herkunft"):
        old = f"{name} laut Produktangaben, Herkunft nicht angegeben"
    if "Hergestellt in" in why:
        old = old.replace(" Hergestellt in der Schweiz", "").strip(" .")
    old = f"{old}. " if old else ""
    e.update(fields, ratingKind="estimate", noteDe=f"{old}{why}")
