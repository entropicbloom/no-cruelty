"""Sorts (Brie, Pizza, Ramen ...): which catalog item belongs to which ranking page below its category.

Lines from the research of 2026-12-17 name their sorts themselves. Everything older is tagged here by its
name and examples; research/retag.json adds the cases the names do not show. Sort ids, names and search
words live in lib/taxonomy.json.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_TAX = json.loads((ROOT / "lib" / "taxonomy.json").read_text())["categories"]
CATEGORY_OF = {s["id"]: c["id"] for c in _TAX for s in c.get("sorts", [])}

# sort id -> regex on label and examples (lower case, umlauts kept). A sort applies to items of its own
# category; ALSO lists further categories whose items belong on the same page.
RX = {
    # Käse
    "brie": r"\bbrie\b", "camembert": r"camembert", "gorgonzola": r"gorgonzola|dolcelatte",
    "blauschimmel": r"gorgonzola|roquefort|stilton|\bbleu\b|blauschimmel|\bblue\b|cambozola", "mozzarella": r"mozzarella",
    "burrata": r"burrat|stracciatella di buf", "feta": r"\bfeta\b", "salatkaese": r"hirtenkäse|salatkäse",
    "weichkaese": r"caprice des dieux|reblochon|saint albray|münster|munster", "halbhartkaese": r"rahmkäse|fontal|leerdammer|fol epi|halbhartkäse", "parmesan": r"parmes|parmigiano|grana padano",
    "gruyere": r"gruy[eè]re|greyerzer", "emmentaler": r"emmental", "appenzeller": r"appenzeller", "tilsiter": r"tilsiter", "raclette": r"raclette",
    "fondue": r"(?<!chinoise )fondue(?! chinoise| bourg)|moitié", "gouda": r"gouda|edamer|maasdam", "cheddar": r"cheddar", "manchego": r"manchego",
    "halloumi": r"halloumi|grillkäse|grillk|bratkäse", "ziegenkaese": r"ziege|chèvre|geiss|\bchavroux", "pecorino": r"pecorino|schafkäse|schafskäse|schafmilch",
    "bergkaese": r"bergkäse|alpkäse|alpenkäse|mutschli|\balp\b", "sbrinz": r"sbrinz|hobelkäse", "tete-de-moine": r"t[eê]te de moine",
    "vacherin": r"vacherin(?! glac)", "tomme": r"\btomme", "reibkaese": r"reibkäse|gerieben|rapé|râpé|gratin",
    "schmelzkaese": r"schmelzk|toast|scheiblette|\bkiri\b|vache qui rit|toastscheiben", "snackkaese": r"babybel|snack|stick|cheestr",
    # Wurst und Aufschnitt
    "salami": r"salam|fuet|saucisson sec|salametti", "rohschinken": r"rohschinken|prosciutto crudo|parma|san daniele|serrano|jam[oó]n|jambon cru|iberico",
    "schinken": r"(?<!roh)(?<!bein)schinken(?!speck)|beinschinken|prosciutto cotto|jambon(?! cru)", "mortadella": r"mortadella",
    "trockenfleisch": r"trockenfleisch|bündnerfleisch|bresaola|mostbröckli|viande s[eé]ch", "speck": r"speck|pancetta|\bbacon|lardon|guanciale", "coppa": r"\bcoppa",
    "chorizo": r"chorizo", "cervelat": r"cervela", "bratwurst": r"bratwurst|bratwürst|olma|st\. ?galler", "cipollata": r"c(?:h)?ipollata|grillwurst|grillwürst|merguez|käsegriller",
    "wienerli": r"wienerli|frankfurter|hot ?dog|knacker|schweinswürst", "landjaeger": r"landjäger|salsiz|pantli|alpenklübler", "lyoner": r"lyoner|aufschnitt|fleischwurst",
    "fleischkaese": r"fleischkäse|leberkäse", "saucisson": r"saucisson(?! sec)|saucisse|waadtländer|\bvaudois",
    "poulet-aufschnitt": r"(?:poulet|truten|geflügel|puten)\w*[ -]?(?:aufschnitt|brust|schinken|cervela|lyoner|fleischkäse)",
    # Fertigprodukte
    "sushi": r"sushi|maki|nigiri|sashimi", "onigiri": r"onigiri", "ramen": r"ramen|ramyun|ramyeon|instant ?nudel|instant noodle|cup ?noodle|nudelsuppe asia|udon|yum yum",
    "gyoza": r"gyoza|dumpling|mandu|dim ?sum|wan ?tan|won ?ton", "poke": r"pok[eé]",
    "asia-gerichte": r"thai|goreng|chop suey|pad |sweet.?sour|süss.?sauer|teriyaki|szechuan|korma|tikka|masala|butter chicken|red curry|green curry|poulet curry|bibimbap|noodles",
    "fruehlingsrollen": r"frühlingsrolle|spring ?roll|samosa|springroll",
    "pizza": r"pizza|pinsa|calzone|piccolin", "flammkuchen": r"flamm(?:en)?kuchen|tarte flamb", "lasagne": r"lasagne(?!bl)", "tortellini": r"tortell|cappelletti|girasol",
    "ravioli": r"ravioli|raviolini", "gnocchi": r"gnocchi", "gulasch": r"gulasch|eintopf|chili con",
    "nuggets": r"nugget", "cordon-bleu": r"cordon.?bleu", "schnitzel": r"schnitzel", "burger": r"burger", "hackbaellchen": r"hackbällchen|fleischbällchen|köttbullar|meatball|frikadelle|adrio|polpett",
    "chicken-wings": r"wings|flügeli", "kebab": r"kebab|kebap|döner|gyros", "fondue-chinoise": r"chinoise|fondue bourg",
    "babybrei": r"brei|gläschen", "babymilch": r"milch|aptamil|bimbosan",
    # Salate, Snacks, Sandwiches, Suppen und Saucen
    "eiersalat": r"eiersalat|egg salad|ei-salat", "caesar-salat": r"caesar|cesar", "thonsalat": r"thon|thunfisch|tuna|insalatissime",
    "wurstsalat": r"wurst|fleischsalat|cervelat", "pouletsalat": r"poulet|chicken", "kartoffelsalat": r"kartoffelsalat|härdöpfel", "pastasalat": r"teigwaren|pasta|hörnli|nudelsalat|tortellini",
    "quiche": r"quiche|wähe|chäs?chüechli|käseküchlein|küchlein|tarte(?! flamb)", "schinkengipfeli": r"gipfel|pastetli|wurstweggen|weggen|blätterteig",
    "chips": r"\bchips|cracker|stängeli|flips|snips",
    "wrap": r"wrap|burrito|dürüm|tortilla|fajita|piadina", "schinkensandwich": r"schinken|jambon|prosciutto|\bham\b", "pouletsandwich": r"poulet|chicken", "thonsandwich": r"thon|thunfisch|tuna", "eiersandwich": r"\bei(?:er)?\b|\begg|oeuf",
    "bouillon": r"bouillon|brühe|\bfond\b", "bratensauce": r"bratensauce|\bjus\b|sauce brune|demi.?glace", "suppen": r"suppe|soup", "bolognese": r"bolognese|rag[uù]",
    "pesto": r"pesto", "carbonara": r"carbonara|rahmsauce|formaggi|cream ?sauce|sauce[^,]*cr[eè]me", "kaesesauce": r"käsesauce|cheddar|cheese|nacho",
    # Milchprodukte
    "joghurt": r"joghurt|jogurt|yog[h]?urt|activia|\blc1\b|hirz", "skyr": r"skyr", "quark": r"quark", "bifidus": r"bifidus|\blc1\b|activia", "kefir": r"kefir", "joghurt-griechisch": r"griech|greek|yaos|fage|oikos", "joghurt-schaf-ziege": r"schaf|ziege|büffel",
    "birchermuesli": r"bircherm", "petit-suisse": r"petit suisse|fruchtzwerge|jamadu", "joghurtdrink": r"actimel|trinkjog|jog[h]?urt ?drink|drink|yakult",
    "tiramisu": r"tiramis", "panna-cotta": r"panna ?cotta", "pudding": r"pudding|crème|creme|flan|danette|köpfli|dessert", "mousse": r"mousse", "creme-brulee": r"cr[eè]me br[uû]l[eé]e", "milchreis": r"milchreis|griess|reisdessert",
    "mascarpone": r"mascarpone|ricotta", "huettenkaese": r"hüttenkäse|cottage", "streichfrischkaese": r"philadelphia|cantadou|boursin|st\.? môret|gala\b|frischkäse", "butter": r"butter", "kaffeerahm": r"kaffeerahm", "sauerrahm": r"sauerrahm|sauerhalbrahm|crème fraîche|creme fraiche", "rahm": r"(?<!sauer)(?<!kaffee)rahm|sahne",
    "spaetzli": r"spätzl|spätzle|chnöpfli|knöpfli", "eierteigwaren": r"teigwaren|nudeln|eiernudel|hörnli|lasagneblätter|pasta",
    "vollmilch": r"vollmilch", "drinkmilch": r"milchdrink|drink|magermilch", "laktosefreie-milch": r"laktosefrei|free from|aha!", "buttermilch": r"buttermilch", "ziegenmilch": r"ziege|schaf",
    "gekochte-eier": r"gekocht|picknick", "freilandeier": r"freiland|free.?range", "bodenhaltung": r"boden",
    # Fisch
    "lachs": r"(?<!see)lachs(?!forelle)|salmon", "thunfisch": r"thunfisch|thon\b|tonno|tuna|rio mare", "crevetten": r"crevette|garnele|shrimp|scampi", "forelle": r"forelle",
    "fischstaebchen": r"stäbchen|knusperli|paniert|schlemmerfilet|filets? gourmet|fish ?&? ?chips", "kabeljau": r"kabeljau|dorsch|seelachs|pollock|\bcod\b",
    "sardinen": r"sardine|sardelle|anchovi|acciug|makrele", "hering": r"hering|rollmops|matjes|bismarck", "muscheln": r"muschel|tintenfisch|calamar|pulpo|meeresfrüchte|frutti di mare|vongole",
    "suesswasserfisch": r"\begli|zander|felchen|saibling",
}
ALSO = {
    "burger": ("beef", "chicken", "pork", "veal"), "fondue-chinoise": ("beef", "chicken", "turkey", "pork", "veal", "lamb"), "cordon-bleu": ("chicken", "pork", "ready_meal", "veal"),
    "nuggets": ("chicken", "snack", "ready_meal"), "schnitzel": ("ready_meal",), "chicken-wings": ("chicken", "snack"), "kebab": ("beef", "lamb", "chicken", "snack", "ready_meal", "sandwich"),
    "hackbaellchen": ("beef", "pork", "snack", "ready_meal"), "fruehlingsrollen": ("snack",), "gyoza": ("snack", "ready_meal"), "asia-gerichte": ("ready_meal",), "poke": ("salad",),
    "ramen": ("soup_sauce", "ready_meal"), "sushi": ("snack",), "pizza": ("snack",), "flammkuchen": ("snack",), "ravioli": (), "fleischkaese": (), "speck": ("pork",), "fondue": (),
    "feta": ("cream_cheese",), "ziegenkaese": ("cream_cheese",), "burrata": ("cream_cheese",), "mascarpone": ("cheese",), "caffe-latte": ("milk",), "schokodrink": ("milk",),
    "thunfisch": (), "eiersandwich": (),
}
# Kinds for what has no other one: tried in this order, the first that fits, only for items without any sort
FILL = [
    ("pasteten", ("ready_meal", "charcuterie"), r"pastete|p[âa]t[ée]\b|parfait|aufstrich|leberpain|leberwurst|terrine|geflügelmousse|crème sandwich"),
    ("fleischkonserven", ("ready_meal",), r"corned beef|fleischkäse|in gelee|frühstücksfleisch"),
    ("teigplaetzli", ("ready_meal", "snack"), r"plätzli"), ("risotto", ("ready_meal",), r"risotto|paella"),
    ("pastagerichte", ("ready_meal",), r"spaghett|hörnli|magronen|cannelloni|pasta|nudel|maultasche|tagliatelle|fiori|alfredo|spätz"),
    ("gemuesegerichte", ("ready_meal",), r"spinat|gemüse(?!bäll)|linsen|bohnen|beans|fagioli|sauerkraut"),
    ("fleischmenues", ("ready_meal",), r"^(?!.*(?:quorn|milchprodukt)).*(?:geschnetzel|men[üu]s|fertiggericht|köttbullar|pouletbrust|schweinsfilet|rehpfeffer|rinds|kalbs|tikka|butter chicken|oriental chicken|bratwurst-gericht|rahmschnitzel|fleischkügeli)"),
    ("quiche", ("snack",), r"ch[uü]e?chli"), ("kaesesnacks", ("snack",), r"mozzarella sticks|cheese nuggets|käse-snacks|jalape|pao de queijo|cheesy|rösti.snack"),
    ("riegel", ("snack",), r"riegel"), ("antipasti", ("snack",), r"antipasti|oliven"),
    ("lachssandwich", ("sandwich",), r"lachs|salmon"), ("fleischsandwich", ("sandwich",), r"rind|roastbeef|beef|pastrami|salami|fleischkäse|burger|hobelfleisch|lyoner"),
    ("kaesesandwich", ("sandwich",), r"käse|greyerzer|gruyère|mozzarella|bagel mit randen"),
    ("eiersalat", ("salad",), r"\bei\b|\beier\b|niçoise"), ("fischsalat", ("salad",), r"crevetten|salmon|lachs|hering"),
    ("kaesesalat", ("salad",), r"feta|mozzarella|griech|greek|frischkäse|hüttenkäse|käse|gruyère|caprese|tzatziki|protein salad"),
    ("dips", ("soup_sauce", "snack"), r"tzatziki|sour cream|dipsauce|meerrettich"), ("pastasauce", ("soup_sauce",), r"sugo|sughi|tomatensauce|ricotta|cinque|parmigiano"),
    ("fertigsauce", ("soup_sauce",), r"sauce"), ("butterteig", ("bakery",), r"butterteig|blätterteig|mürbteig|butterpastetli"),
    ("muesli", ("bakery",), r"müesli|kellogg|cereal"), ("brot", ("bakery",), r"brot|brötli|toast|zwieback|brezel|baguette|knusperscheiben"),
]
_fill = [(sid, cats, re.compile(rx, re.I)) for sid, cats, rx in FILL]
_rx = {k: re.compile(v, re.I) for k, v in RX.items()}
unknown = (set(RX) | {f[0] for f in FILL}) - set(CATEGORY_OF)
assert not unknown, f"sorts without a taxonomy entry: {unknown}"

_RETAG = {}
_p = ROOT / "research" / "retag.json"
if _p.exists():
    _RETAG = json.loads(_p.read_text())


def sorts_of(item, given=None):
    """Sort ids of one item, in the order of the taxonomy."""
    text = f"{item['label']} | {item.get('examples') or ''}"
    out = set(given or [])
    if not given:
        for sid, rx in _rx.items():
            if item["category"] in (CATEGORY_OF[sid], *ALSO.get(sid, ())) and rx.search(text):
                out.add(sid)
    for sid in _RETAG.get(item["id"], []):  # «-sort» takes one away that the name suggests wrongly
        out.discard(sid[1:]) if sid.startswith("-") else out.add(sid)
    if not out:
        gone = {x[1:] for x in _RETAG.get(item["id"], []) if x.startswith("-")}
        out.update(next(([sid] for sid, cats, rx in _fill if sid not in gone and item["category"] in cats and rx.search(item["label"])), []))
    bad = out - set(CATEGORY_OF)
    if bad:
        raise SystemExit(f"{item['id']} {item['label']}: unknown sorts {bad}")
    return [s for s in CATEGORY_OF if s in out]
