"""Tests for the rating of mixed products (_mix_entry in corrections.py).

Run: python3 scripts/test_mix_entry.py
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import corrections as C  # noqa: E402


def line(label, *ingredients):
    return {"store": "migros", "brandLabel": label, "examples": [], "evidence": ["https://example.org/p"],
            "confidence": "medium", "retailerRule": None,
            "ingredients": [{"ingredient": n, "species": sp, "standard": std, "origin": o} for n, sp, std, o in ingredients]}


class MixEntry(unittest.TestCase):
    def test_egg_salad_needs_the_egg_origin(self):
        # «Eiersalat» is one word: it is an egg dish, so a yogurt dressing of known origin must not
        # rate it while the origin of the eggs is unknown
        e = C._mix_entry(line("Anna's Best Eiersalat", ("Eier 60%", "eggs", "unbekannt", "nicht angegeben"),
                              ("Joghurt", "milk", "CH ohne Label", "Milch [Schweiz]")), "salad")
        self.assertEqual(e["ratingKind"], "none")
        self.assertIn("Eier", e["noteDe"])

    def test_egg_salad_with_known_eggs_is_rated(self):
        e = C._mix_entry(line("Eiersalat", ("Eier 60%", "eggs", "CH ohne Label", "Eier [Schweiz]"),
                              ("Joghurt", "milk", "CH ohne Label", "Milch [Schweiz]")), "salad")
        self.assertEqual(e["ratingKind"], "derived")
        self.assertEqual((e["derivedFrom"]["category"], e["derivedFrom"]["label"]), ("eggs", "CH-Gesetzgebung"))

    def test_eierschwaemmli_is_not_an_egg_dish(self):
        # chanterelles («Eierschwämmli») contain no egg: the cream decides
        e = C._mix_entry(line("Rahmsauce mit Eierschwämmli", ("Rahm", "milk", "CH ohne Label", "Rahm [Schweiz]"),
                              ("Eigelb", "eggs", "unbekannt", "nicht angegeben")), "soup_sauce")
        self.assertEqual(e["ratingKind"], "derived")
        self.assertEqual(e["derivedFrom"]["category"], "milk")

    def test_sheep_milk_says_why_there_is_no_rating(self):
        e = C._mix_entry(line("Griechischer Salat mit Feta", ("Feta AOP", "milk", "andere Milch", "Schafmilch, Griechenland")),
                         "salad")
        self.assertEqual(e["ratingKind"], "none")
        self.assertIn("Schaf- oder Ziegenmilch", e["noteDe"])
        self.assertNotIn("Für die angegebene Herkunft", e["noteDe"])

    def test_fish_note_names_species_and_origin(self):
        e = C._mix_entry(line("Rio Mare Insalatissime", ("Thunfisch 25%", "fish", "unbekannt",
                                                        "Thunfisch Skipjack, Pazifik West Zentral (FAO 71), MSC")), "salad")
        self.assertEqual(e["ratingKind"], "none")
        self.assertIn("FAO 71", e["noteDe"])
        self.assertIn("MSC", e["noteDe"])

    def test_sandwich_with_meat_still_rated_by_meat(self):
        e = C._mix_entry(line("Anna's Best Schinken", ("Schinken", "pork", "CH ohne Label", "Schweiz"),
                              ("Eigelb", "eggs", "unbekannt", "nicht angegeben")), "sandwich")
        self.assertEqual(e["ratingKind"], "derived")
        self.assertEqual(e["derivedFrom"]["category"], "pork")


if __name__ == "__main__":
    unittest.main(verbosity=2)
