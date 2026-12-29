"""Is an Open Food Facts product confirmed vegan? Used by off_names.py; test: python3 scripts/test_vegan.py

Confirmed takes two signs that agree (decided 2026-12-29): the vegan label tag of the database, which users
enter and which is sometimes wrong, and the word «vegan» in the name. Never with an ingredient from an animal,
and only where the answer helps: alternatives to meat, fish, cheese, milk, yoghurt, cream and egg, spreads and
ready meals. «Vegetarisch» and «pflanzlich» are not enough.
"""
import re
import unicodedata


def norm(s):
    return unicodedata.normalize("NFKD", (s or "").lower()).encode("ascii", "ignore").decode()


GROUPS = [
    (r"meat-analogues|meat-alternatives|meat-substitutes", r"burger|schnitzel|hack|geschnetz|wurst|salami|schinken|aufschnitt|mortadella|nugget|chicken|poulet|filet|steak|kebab|falafel|tofu|seitan|quorn|bacon|meatball|balls|wienerli|cervelat|lyoner"),
    (r"cheese-(substitutes|analogues)|vegan-cheeses", r"kase|cheese|fromage|mozzarella|feta|camembert|frischkase|raclette|fondue"),
    (r"plant-based-milk|plant-milks|milk-substitutes|non-dairy|dairy-substitutes|yogurt-substitutes", r"(soja|hafer|mandel|reis|kokos|soy|oat|almond|rice|coconut)[ -]?drink|jogurt|joghurt|yogh?urt|yaourt|rahm|cream|creme|quark|skyr|milk|milch"),
    (r"egg-substitutes", r"egg|ei\b|eier\b|eiersatz|mayo"),
    (r"fish-analogues|fish-substitutes", r"fisch|fish|thon|tuna|lachs|salmon|crevette|shrimp"),
    (r"spreads|hummus|sandwich-spread", r"aufstrich|hummus|pate|streich|tartinade|margarine"),
    (r"meals|pizzas|sandwiches|soups|prepared", r"pizza|lasagne|ravioli|curry|bowl|sandwich|wrap|suppe|gnocchi|tortellini|menu"),
]
# sweets and drinks: vegan or not, the card would not help
OTHER_CATEGORIES = r"chocolate|confectioner|candies|biscuits|sodas|lemonade|fruit-juices|spices|alcoholic|ice-creams|frozen-desserts"
OTHER_NAMES = r"limonade|schokolade|chocolat|spice mix|glace|\beis\b|\bice\b|sorbet|kugeln|lolly|lutscher|gummi|bonbon|protein ?(pulver|powder|shake)|proteinpulver|isolat|\bprotein\b(?!.*(burger|drink|joghurt|jogurt|nugget|geschnetz|hack))"
# names that hold the word of an animal product and are none: taken out before the ingredients are read
PLANT = r"(kokos|mandel|soja|hafer|reis|cashew|hasel|erdnuss|kakao|shea|nuss|coconut|almond|soy|oat|rice|cocoa|peanut)[- ]?(milch|butter|drink|milk|rahm|sahne|cream)|beurre de cacao|beurre de karite|lait de (coco|soja|amande|avoine|riz)|latte di (cocco|soia|mandorla|riso|avena)|butter ?beans|milchsaur\w*|acide lactique|lactic acid|acido lattico|eiweiss aus \w+|pflanzliches eiweiss|kartoffeleiweiss|erbseneiweiss|sojaeiweiss|weizeneiweiss|plant.based \w+|vegan\w* (kase|cheese|frischkase|sahne|schmalz|speck|mozzarella|mayo\w*|wurst|salami|chicken|fish|thon|lachs|butter)"
ANIMAL = r"\b(milch(?!saur)\w*|\w+milch(?!saur)\w*|\w*rahm|butter|butterfett|\w*molke\w*|\w*sahne|\w*schmalz|\w*speck|\w*frischkase|emmentaler|mozzarella|parmesan|huhnerei|kasein\w*|casein\w*|lactose|laktose|joghurt|quark|kase|cheese|milk|whey|cream|lait|beurre|lactoserum|creme fraiche|fromage|latte|burro|siero|formaggio|eier|ei|volleier|freilandeier|huhnereier|eigelb|vollei|huhnereiweiss|egg\w*|oeufs?|uova?|honig|honey|miel|miele|gelatine|gelatin\w*|fleisch|(?:schweine|rind|rinds|kalb|poulet|gefluegel|geflugel|huhner|lamm|truten)\w*fleisch|meat|viande|carne|schwein\w*|rind\w*|poulet|chicken|porc|pork|beef|boeuf|fisch\w*|fish|poisson|pesce|thunfisch|lachs|salmon|anchov\w*|sardell\w*|karmin|cochenill\w*|e120)\b"
TRACES = r"(kann|peut contenir|may contain|puo contenere|spuren|traces|tracce)[^.]*"


def confirmed(x):
    name, cats = norm(x.get("product_name")), x.get("categories_tags") or ""
    if not re.search(r"en:vegan\b|v-label-vegan|vegetarian-union-vegan", x.get("labels_tags") or "") or not re.search(r"\bvegan", name):
        return False
    if re.search(OTHER_CATEGORIES, cats) or re.search(OTHER_NAMES, name):
        return False
    ingredients = re.sub(PLANT, " ", re.sub(TRACES, " ", norm(x.get("ingredients_text"))))
    if re.search(ANIMAL, ingredients):
        return False
    return any(re.search(c, cats) or re.search(rf"\b({w})", name) for c, w in GROUPS)
