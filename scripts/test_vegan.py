#!/usr/bin/env python3
"""python3 scripts/test_vegan.py"""
from vegan import confirmed

VEGAN = "en:vegan,en:vegetarian"


def p(name, labels=VEGAN, cats="en:meat-analogues", ingredients="Wasser, Sojaprotein, Rapsöl, Salz"):
    return {"product_name": name, "labels_tags": labels, "categories_tags": cats, "ingredients_text": ingredients}


assert confirmed(p("Vegan Nuggets"))
assert confirmed(p("Veganer Aufschnitt", ingredients=""))
assert confirmed(p("Kokos Natur vegan", cats="en:dairy-substitutes", ingredients="coconut milk, yoghurt cultures, Milchsäurebakterienkulturen"))
assert confirmed(p("Vegan Burger", ingredients="Erbsenprotein, Salz. Kann Spuren von Milch und Ei enthalten."))
# one sign only
assert not confirmed(p("Nuggets"))
assert not confirmed(p("Vegan Nuggets", labels="en:vegetarian"))
# the database is wrong: an ingredient from an animal
assert not confirmed(p("Vegan Burger", ingredients="Wasser, Sojaprotein, Hühnereiweiss"))
assert not confirmed(p("Vegan Drink", cats="en:dairy-substitutes", ingredients="ultrafiltered milk, cocoa"))
assert not confirmed(p("Vegan Wurst", ingredients="Weizen, Butter, Salz"))
# the card would not help
assert not confirmed(p("Limonade vegan", cats="en:beverages"))
assert not confirmed(p("Vegan Kugeln Creme", cats="en:chocolate-candies"))
assert not confirmed(p("Vegan Apfelmus", cats="en:fruit-purees"))
print("ok: vegan rule")
