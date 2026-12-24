"""Tests for the rating of mixed products (_mix_entry in corrections.py).

Run: python3 scripts/test_mix_entry.py
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import corrections as C  # noqa: E402


def line(label, *ingredients, made=None):
    return {"store": "migros", "brandLabel": label, "examples": [], "evidence": ["https://example.org/p"],
            "confidence": "medium", "retailerRule": None, "producedIn": made,
            "ingredients": [{"ingredient": n, "species": sp, "standard": std, "origin": o} for n, sp, std, o in ingredients]}


class MigrosBio(unittest.TestCase):
    """Bio Richtlinien Migros, 3.3.2: Swiss raw materials of the organic own brands come from farms certified by Bio Suisse."""

    def of(self, name, store="migros", note="", *more):
        r = {**line(name, ("Schweinefleisch", "pork", "CH-Bio ohne Knospe", "Schweiz"), *more), "store": store, "note": note}
        return C._mix_entry(r, "charcuterie")

    def test_own_brand_counts_as_bio_suisse(self):
        for e in (self.of("Migros Bio Salami"), self.of("Aus der Region Bio Salami", note="Zeichen «Bio Richtlinien Migros», keine Knospe.")):
            self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"], e["origin"]), ("derived", "Knospe (Bio-Suisse)", "CH"))
            self.assertEqual(e["mappingBasis"], C.MIGROS_BIO_BASIS)

    def test_other_shops_and_brands_stay_a_minimum(self):
        for e in (self.of("Qualité Suisse Bio Salami", "lidl"), self.of("Bio Rahmchäsli", note="Knospe nicht belegt")):
            self.assertEqual(e["ratingKind"], "floor")

    def test_a_worse_ingredient_still_decides(self):
        e = self.of("Migros Bio Salami", "migros", "", ("Rindfleisch", "beef", "EU-Bio", "EU"))
        self.assertEqual(e["matrix"]["label"], "EU-Bio")


class FreeRangeWithoutLabel(unittest.TestCase):
    """Decided 2026-12-24: the STS value of the nearest rated standard that asks for no more than the pack states."""

    def test_swiss_free_range_eggs_take_bts_raus(self):
        for ing in (("Freilandeier", "eggs", "CH ohne Label", "Schweiz"), ("Eier", "eggs", "CH ohne Label", "Schweiz (Freilandhaltung)")):
            e = C._mix_entry(line("Spätzli", ing), "egg_products")
            self.assertEqual((e["ratingKind"], e.get("assigned"), e["derivedFrom"]["label"], e["origin"]), ("estimate", True, C.FREE_RANGE_CH, "CH"))
            self.assertIn("kein bewertetes Label", e["noteDe"])
            self.assertTrue(e["mappingBasis"]["url"])

    def test_the_law_stays_without_a_statement_and_for_barn_eggs(self):
        for origin in ("Schweiz", "Schweiz (Bodenhaltung)", "Schweiz (Boden- oder Freilandhaltung)"):
            e = C._mix_entry(line("Spätzli", ("Eier", "eggs", "CH ohne Label", origin)), "egg_products")
            self.assertEqual((e["ratingKind"], e.get("assigned"), e["derivedFrom"]["label"]), ("derived", None, "CH-Gesetzgebung"))

    def test_a_worse_ingredient_still_decides(self):
        e = C._mix_entry(line("Zopf", ("Freilandeier", "eggs", "CH ohne Label", "Schweiz"), ("Butter", "milk", "CH ohne Label", "Schweiz")), "bakery")
        self.assertEqual((e["ratingKind"], e.get("assigned"), e["derivedFrom"]["category"]), ("derived", None, "milk"))

    def test_marked_too_beside_an_ingredient_nobody_rates(self):
        r = line("Eiersalat", ("Freilandeier", "eggs", "CH ohne Label", "Schweiz"), ("Ziegenkäse", "milk", C._OTHER_MILK, "Schweiz"))
        e = C._mix_entry(r, "salad")
        self.assertEqual((e["ratingKind"], e.get("assigned"), e["derivedFrom"]["label"]), ("estimate", True, C.FREE_RANGE_CH))
        self.assertIn("Nicht bewertet", e["noteDe"])
        self.assertIn(C.FREE_RANGE_WHY, e["noteDe"])

    def test_suisse_garantie_free_range_is_rated_itself(self):
        e = C._mix_entry(line("Spätzli", ("Eier", "eggs", "Suisse Garantie", "Schweiz (Freilandhaltung)")), "egg_products")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("derived", "Suisse Garantie Freilandhaltung"))


class MixEntry(unittest.TestCase):
    def test_eu_eggs_with_a_stated_housing_use_its_own_row(self):
        # EU eggs whose housing is stated have their own STS value of 2023, better than the bare EU law for free-range
        free = C._mix_entry(line("Tagliatelle", ("Freilandeier", "eggs", "EU ohne Label", "Frankreich, Freilandhaltung")), "egg_products")
        self.assertEqual((free["ratingKind"], free["matrix"]), ("derived", {"category": "eggs", "label": "EU Freilandhaltung"}))
        barn = C._mix_entry(line("Tagliatelle", ("Eier aus Bodenhaltung", "eggs", "EU ohne Label", "Italien")), "egg_products")
        self.assertEqual(barn["matrix"], {"category": "eggs", "label": "EU Bodenhaltung"})
        self.assertIn("Bodenhaltung", barn["noteDe"])
        bare = C._mix_entry(line("Tagliatelle", ("Eier", "eggs", "EU ohne Label", "Italien")), "egg_products")
        self.assertEqual(bare["derivedFrom"]["label"], "EU Gesetzgebung")

    def test_fish_kind_reaches_the_catalog(self):
        r = {**line("Lachsfilet", ("Lachs", "fish", "unbekannt", "Alaska")), "fishKind": "wild"}
        self.assertEqual(C._mix_entry(r, "fish_seafood")["fishType"], "wild")

    def test_egg_salad_needs_the_egg_origin(self):
        # «Eiersalat» is one word: it is an egg dish, so a yogurt dressing of known origin must not
        # rate it while the origin of the eggs is unknown; it is estimated by the eggs
        e = C._mix_entry(line("Anna's Best Eiersalat", ("Eier 60%", "eggs", "unbekannt", "nicht angegeben"),
                              ("Joghurt", "milk", "CH ohne Label", "Milch [Schweiz]")), "salad")
        self.assertEqual(e["ratingKind"], "estimate")
        self.assertEqual((e["derivedFrom"]["category"], e["derivedFrom"]["label"]), ("eggs", "EU Gesetzgebung"))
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

    # ---- estimates: origin of the raw material not stated ----

    def law(self, e):
        self.assertEqual(e["ratingKind"], "estimate", e["noteDe"])
        return e["derivedFrom"]["category"], e["derivedFrom"]["label"]

    def test_estimate_follows_the_producing_country(self):
        unknown = lambda sp: ("Zutat", sp, "unbekannt", "nicht angegeben")
        e = C._mix_entry(line("Rana Tortellini", unknown("pork"), made="Italien"), "ready_meal")
        self.assertEqual(self.law(e), ("pork", "EU Gesetzgebung"))
        self.assertIn("Italien", e["noteDe"])
        e = C._mix_entry(line("Samyang Buldak", unknown("chicken"), made="Südkorea"), "asia")
        self.assertEqual(self.law(e), ("chicken", "Weltweit ohne geprüfte Standards"))
        e = C._mix_entry(line("Pizza ohne Angabe", unknown("milk")), "ready_meal")
        self.assertEqual(self.law(e), ("milk", "EU Gesetzgebung"))

    def test_swiss_made_is_swiss_milk_only_for_dairy(self):
        milk = ("Milch", "milk", "unbekannt", "nicht angegeben")
        self.assertEqual(self.law(C._mix_entry(line("Glace", milk, made="Schweiz"), "ice_cream")), ("milk", "CH-Gesetzgebung"))
        # cheese on a Swiss-made pizza and meat in a Swiss-made sausage may well be imported
        self.assertEqual(self.law(C._mix_entry(line("Pizza", milk, made="Schweiz"), "ready_meal")), ("milk", "EU Gesetzgebung"))
        pork = ("Schweinefleisch", "pork", "unbekannt", "nicht angegeben")
        self.assertEqual(self.law(C._mix_entry(line("Cervelat", pork, made="Schweiz"), "charcuterie")), ("pork", "EU Gesetzgebung"))

    def test_estimate_takes_the_worst_main_ingredient(self):
        e = C._mix_entry(line("Pizza Prosciutto", ("Schinken", "pork", "CH ohne Label", "Schweiz"),
                              ("Poulet", "chicken", "unbekannt", "nicht angegeben"), made="Deutschland"), "ready_meal")
        self.assertEqual(self.law(e), ("chicken", "EU Gesetzgebung"))
        self.assertIn("Schweinefleisch (Schweiz, ohne Label)", e["noteDe"])

    def test_stated_import_is_rated_not_estimated(self):
        e = C._mix_entry(line("Gulaschsuppe", ("Rindfleisch", "beef", "Import ohne Label", "Brasilien")), "soup_sauce")
        self.assertEqual(e["ratingKind"], "derived")
        self.assertEqual(e["derivedFrom"]["label"], "Weltweit ohne geprüfte Standards")

    def test_turkey_is_estimated_like_chicken(self):
        e = C._mix_entry(line("Trutenaufschnitt", ("Trutenfleisch", "turkey", "EU ohne Label", "Ungarn")), "charcuterie")
        self.assertEqual(self.law(e), ("chicken", "EU Gesetzgebung"))
        self.assertIn("wie Poulet", e["noteDe"])

    def test_no_number_for_animals_without_any_rating(self):
        for name, std in (("Hirschfleisch", "unbekannt"), ("Entenfleisch", "unbekannt"), ("Pferdefleisch", "EU ohne Label")):
            self.assertEqual(C._mix_entry(line(name, (name, "other", std, "nicht angegeben")), "ready_meal")["ratingKind"], "none", name)
        goat = C._mix_entry(line("Chèvre", ("Ziegenmilch", "milk", "andere Milch", "Frankreich"), made="Frankreich"), "cheese")
        self.assertEqual(goat["ratingKind"], "none")

    def test_label_without_a_row_for_the_animal_is_a_minimum_the_build_can_look_up(self):
        e = C._mix_entry(line("Naturafarm Cervelas", ("Schweinefleisch", "pork", "Naturafarm", "Schweiz"), ("Rindfleisch", "beef", "Naturafarm", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["kompassLabel"], e["derivedFrom"]["category"]), ("floor", "CH-Gesetzgebung", "beef"))

    def test_certified_farmed_fish_gets_the_ali_score_of_its_certificate(self):
        asc = ("Lachs", "fish", "ASC", "Lachs (Salmo salar), Zucht, Norwegen, ASC")
        e = C._mix_entry(line("Sushi Wraps Lachs", asc), "asia")
        self.assertEqual((e["ratingKind"], e["aliScore"], e["derivedFrom"]["label"]), ("derived", 7.95, "ASC"))
        self.assertIn("Norwegen", e["noteDe"])
        # two certificates: the weaker one counts
        e = C._mix_entry(line("Sushi", asc, ("Crevetten", "fish", "GLOBALG.A.P.", "Zucht, Vietnam")), "asia")
        self.assertEqual((e["aliScore"], e["derivedFrom"]["label"]), (6.9, "GLOBALG.A.P."))
        # wild tuna in the same box has no score, so the box has none
        e = C._mix_entry(line("Sushi Mix", asc, ("Thon", "fish", "unbekannt", "Wildfang, MSC")), "asia")
        self.assertEqual(e["ratingKind"], "none")
        # chicken next to fish: rated by the chicken, the note says that the fish is left out
        e = C._mix_entry(line("Roll Mix", ("Poulet", "chicken", "CH ohne Label", "Schweiz"), asc), "asia")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["category"]), ("derived", "chicken"))
        self.assertIn("Enthält auch Fisch oder Meeresfrüchte, nicht in der Bewertung.", e["noteDe"])

    def test_product_without_animal_ingredient(self):
        e = C._mix_entry({**line("Samyang Buldak"), "noAnimal": True, "note": "x"}, "asia")
        self.assertEqual(e["ratingKind"], "plant")
        self.assertIn("keine tierische Zutat", e["noteDe"])

    def test_lidl_cura_porc(self):
        e = C._mix_entry(line("Cervelas", ("Schweinefleisch", "pork", "Lidl Cura Porc", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("derived", "Lidl Cura Porc"))

    def test_gelatine_is_not_called_meat(self):
        e = C._mix_entry(line("Goldbären", ("Schweinegelatine", "pork", "unbekannt", "nicht angegeben")), "sweets")
        self.assertIn("Herkunft nicht angegeben für: Gelatine vom Schwein.", e["noteDe"])
        e = C._mix_entry(line("Bio Gummibärli", ("Gelatine (Schwein)", "pork", "EU-Bio", "nicht angegeben")), "sweets")
        self.assertIn("Gelatine vom Schwein (EU-Bio)", e["noteDe"])
        e = C._mix_entry(line("Sülze", ("Schweinefleisch, Gelatine", "pork", "CH ohne Label", "Schweiz")), "snack")
        self.assertIn("Schweinefleisch (Schweiz, ohne Label)", e["noteDe"])

    def test_gelatine_of_unstated_species(self):
        e = C._mix_entry(line("Gummibärli", ("Gelatine", "other", "unbekannt", "nicht angegeben"), made="Deutschland"), "sweets")
        self.assertEqual(self.law(e), ("beef", "EU Gesetzgebung"))
        self.assertIn("Tierart", e["noteDe"])

    def test_swiss_label_without_a_row_for_the_species_is_a_floor(self):
        e = C._mix_entry(line("Eier-Nudeln", ("Eier", "eggs", "Suisse Garantie", "Schweiz")), "egg_products")
        self.assertEqual(e["ratingKind"], "floor")
        e = C._mix_entry(line("Truten", ("Trutenfleisch", "turkey", "Suisse Garantie", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["matrix"]["label"]), ("floor", "Schweizer Tierschutzverordnung"))

    def test_organic_product_is_at_least_eu_organic(self):
        e = C._mix_entry(line("Migros Bio Kürbissuppe", ("Rahm", "milk", "unbekannt", "nicht angegeben")), "soup_sauce")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("estimate", {"category": "milk", "label": "EU-Bio"}))
        self.assertIn("EU-Bio", e["noteDe"])

    def test_worst_value_is_only_named_when_there_are_several(self):
        e = C._mix_entry(line("Käseküchlein", ("Käse", "milk", "unbekannt", "nicht angegeben"), ("Rahm", "milk", "unbekannt", "nicht angegeben")), "snack")
        self.assertNotIn("schlechteste", e["noteDe"])

    def test_swissmilk_green_uses_the_sts_value_of_2023(self):
        e = C._mix_entry(line("Jogurt mit swissmilk green", ("Milch", "milk", "swissmilk green", "Schweiz")), "yogurt_quark")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("derived", {"category": "milk", "label": "Swiss Milk Green"}))
        e = C._cc_entry({"store": "coop", "brandLabel": "Jogurt", "examples": [], "milkStandard": "swissmilk green", "milkOrigin": "Schweiz",
                         "evidence": [], "confidence": "medium"}, "yogurt_quark")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("derived", {"category": "milk", "label": "Swiss Milk Green"}))

    def test_bts_poultry_uses_the_sts_value_of_2023(self):
        e = C._mix_entry(line("Irgendwelche Poulet Nuggets", ("Pouletfleisch", "chicken", "BTS", "Schweiz")), "breaded")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("derived", {"category": "chicken", "label": "BTS"}))
        self.assertIn("BTS", e["noteDe"])

    def test_sausage_and_breaded_meat_are_rated_by_the_meat(self):
        # milk powder in a veal sausage or the cheese in a cordon bleu must not decide the value
        r = line("Naturafarm Kalbsbratwurst", ("Kalbfleisch", "veal", "CH ohne Label", "Schweiz"), ("Milchpulver", "milk", "CH ohne Label", "Schweiz"))
        e = C._mix_entry(r, "charcuterie")
        self.assertEqual(e["derivedFrom"]["category"], "veal")
        self.assertIn("Enthält auch Milchprodukte, nicht in der Bewertung.", e["noteDe"])
        e = C._mix_entry(line("Cordon bleu IP-SUISSE", ("Schweinefleisch", "pork", "IP-Suisse", "Schweiz"), ("Käse", "milk", "CH ohne Label", "Schweiz")), "breaded")
        self.assertEqual(e["derivedFrom"]["category"], "pork")
        # the same in every group (decision of 2026-12-24): a dish that states its cheese must not look worse than one that says nothing
        burger = line("Cheese Burger", ("Rindfleisch", "beef", "CH ohne Label", "Schweiz"), ("Käse", "milk", "EU ohne Label", "Deutschland"), ("Ei", "eggs", "EU ohne Label", "Italien"))
        for group in ("ready_meal", "sandwich", "salad", "snack", "asia"):
            e = C._mix_entry(burger, group)
            self.assertEqual((e["ratingKind"], e["derivedFrom"]["category"], e["derivedFrom"]["label"]), ("derived", "beef", "CH-Gesetzgebung"))
            self.assertIn("Enthält auch Eier und Milchprodukte, nicht in der Bewertung.", e["noteDe"])

    def test_build_step_leaves_decided_lines_alone(self):
        # horse meat has no rating: the build must not turn the «none» of _mix_entry into a number afterwards
        e = C._mix_entry(line("Pferdetrockenfleisch", ("Pferdefleisch", "other", "unbekannt", "nicht angegeben")), "charcuterie")
        C.estimate_entry("xx1", e)
        self.assertEqual(e["ratingKind"], "none")
        self.assertNotIn("derivedFrom", {k for k, v in e.items() if v})

    def test_swiss_meat_of_unstated_species_gets_the_swiss_law(self):
        for std in ("CH ohne Label", "Suisse Garantie"):
            e = C._mix_entry(line("Cipollata", ("Fleisch", "other", std, "Schweiz"), made="Schweiz"), "charcuterie")
            self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("estimate", "CH-Gesetzgebung"))
            self.assertNotIn("importiert", e["noteDe"])
            self.assertIn("Schweizer Gesetz", e["noteDe"])

    def test_swiss_organic_meat_of_unstated_species_is_a_minimum(self):
        # outdoor access is required for every species: the worse RAUS value of pork and beef, not the bare law
        e = C._mix_entry(line("Bio Lyoner", ("Fleisch", "other", "CH-Bio ohne Knospe", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("floor", {"category": "beef", "label": "RAUS"}))
        self.assertIn("Die Tierart ist nicht angegeben", e["noteDe"])
        self.assertNotIn("Rindfleisch", e["noteDe"])
        horse = C._mix_entry(line("Bio Trockenwurst", ("Pferdefleisch", "other", "CH-Bio ohne Knospe", "Schweiz")), "charcuterie")
        self.assertEqual(horse["ratingKind"], "none")

    def test_ip_suisse_meat_of_unstated_species_keeps_the_label(self):
        # the label is stated, the species is assumed: the worse IP-Suisse value of pork and beef, as an estimate
        e = C._mix_entry(line("Lyoner IP-SUISSE", ("Fleisch", "other", "IP-Suisse", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"], e["derivedFrom"]["category"]), ("estimate", "IP-Suisse", "pork"))
        self.assertIn("Die Tierart ist nicht angegeben", e["noteDe"])
        horse = C._mix_entry(line("Pferdewurst", ("Pferdefleisch", "other", "IP-Suisse", "Schweiz")), "charcuterie")
        self.assertEqual(horse["ratingKind"], "none")

    def test_estimate_of_meat_ignores_the_cheese(self):
        e = C._mix_entry(line("Tortellini mit Rohschinken", ("Rohschinken", "pork", "unbekannt", "nicht angegeben"), ("Grana Padano", "milk", "EU ohne Label", "Italien"), made="Italien"), "ready_meal")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["category"]), ("estimate", "pork"))
        self.assertIn("Enthält auch Milchprodukte, nicht in der Bewertung.", e["noteDe"])

    def test_country_names_read_well_in_the_note(self):
        for made, text in (("Liechtenstein", "Hergestellt in Liechtenstein"), ("Niederlande", "Hergestellt in den Niederlanden"),
                           ("Schweiz", "Hergestellt in der Schweiz"), ("Frankreich oder Schweiz", "Hergestellt in Frankreich oder der Schweiz"), ("USA", "Hergestellt in den USA")):
            e = C._mix_entry(line("Ravioli", ("Fleisch", "pork", "unbekannt", "nicht angegeben"), made=made), "ready_meal")
            self.assertIn(text, e["noteDe"])

    def test_egg_housing_is_read_from_name_and_origin(self):
        a = C._mix_entry(line("Kartoffelsalat mit Ei", ("Eier aus Freilandhaltung", "eggs", "unbekannt", "nicht angegeben")), "salad")
        b = C._mix_entry(line("Kartoffelsalat mit Ei", ("Eier", "eggs", "unbekannt", "nicht angegeben (aus Freilandhaltung)")), "salad")
        self.assertEqual(a["matrix"], {"category": "eggs", "label": "EU Freilandhaltung"})
        self.assertEqual(a["matrix"], b["matrix"])
        both = C._mix_entry(line("Eiersalat", ("Eier", "eggs", "unbekannt", "nicht angegeben (aus Freiland- oder Bodenhaltung)")), "salad")
        self.assertEqual(both["matrix"]["label"], "EU Bodenhaltung")

    def test_bts_turkey_uses_the_matrix(self):
        e = C._mix_entry(line("Trutenschnitzel", ("Trutenfleisch", "turkey", "BTS", "Schweiz")), "breaded")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("derived", {"category": "turkey", "label": "BTS"}))

    def test_retag_adds_and_removes_sorts(self):
        import sorts as S
        item = {"id": "xx1", "category": "ready_meal", "label": "Warme Menüs", "examples": "Butter Chicken, Carbonara"}
        self.assertEqual(S.sorts_of(item), ["asia-gerichte"])
        S._RETAG["xx1"] = ["-asia-gerichte", "pizza"]
        self.assertEqual(S.sorts_of(item), ["pizza"])
        del S._RETAG["xx1"]

    def test_brand_seal_makes_the_law_a_minimum(self):
        # a brand's own welfare seal that STS does not rate: the law stays the value, shown as a minimum with the seal named
        seal = {"name": "Citterio Animal Welfare", "text": "Trägt das Siegel Citterio Animal Welfare.", "url": "https://example.org/seal"}
        r = line("Citterio Prosciutto di Parma", ("Schweinefleisch", "pork", "EU ohne Label", "Italien (g.U.)"))
        e = C._mix_entry({**r, "seal": seal}, "charcuterie")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("floor", "EU Gesetzgebung"))
        self.assertEqual(e["kompassLabel"], "EU Gesetzgebung")  # the build looks a minimum up by this field
        self.assertIn("Siegel Citterio Animal Welfare", e["noteDe"])
        self.assertIn("was das Gesetz am Herkunftsort mindestens verlangt", e["noteDe"])
        self.assertNotIn("ohne Label", e["noteDe"])
        self.assertIn("https://example.org/seal", e["evidence"])
        # origin not stated: still an estimate, but the seal is named
        r = line("Citterio Salami Milano", ("Schweinefleisch", "pork", "unbekannt", "nicht angegeben"), made="Italien")
        e = C._mix_entry({**r, "seal": seal}, "charcuterie")
        self.assertEqual(e["ratingKind"], "estimate")
        self.assertIn("Siegel Citterio Animal Welfare", e["noteDe"])

    def test_organic_logo_is_no_eu_origin(self):
        # the EU organic logo also stands on meat from Uruguay
        e = C._mix_entry(line("Bio Bresaola", ("Rindfleisch", "beef", "EU-Bio", "Uruguay")), "charcuterie")
        self.assertIsNone(e["origin"])
        e = C._mix_entry(line("Bresaola", ("Rindfleisch", "beef", "EU ohne Label", "Italien")), "charcuterie")
        self.assertEqual(e["origin"], "EU")

    def test_dairy_with_possible_import_gets_eu_law(self):
        r = line("Glace", ("Rahm", "milk", "unbekannt", "nicht angegeben"), made="Schweiz")
        self.assertEqual(C._mix_entry(r, "ice_cream")["derivedFrom"]["label"], "CH-Gesetzgebung")
        e = C._mix_entry({**r, "importPossible": True}, "ice_cream")
        self.assertEqual(e["derivedFrom"]["label"], "EU Gesetzgebung")
        self.assertIn("kann aber importiert sein", e["noteDe"])

    def test_possible_import_also_holds_for_the_older_lines(self):
        e = {"store": "coop", "category": "yogurt_quark", "brandLabel": "Fuchs Joghurt", "ratingKind": "none", "noteDe": "Herkunft der Milch nicht angegeben, daher keine Bewertung.", "origin": None}
        C._PRODUCED["xx2"], C._IMPORT_POSSIBLE["xx2"] = "Schweiz", True
        C.estimate_entry("xx2", e)
        del C._PRODUCED["xx2"], C._IMPORT_POSSIBLE["xx2"]
        self.assertEqual(e["derivedFrom"]["label"], "EU Gesetzgebung")

    def test_buffalo_milk_is_named(self):
        e = C._mix_entry(line("Mozzarella di Bufala", ("Büffelmilch", "milk", "andere Milch", "Italien")), "cheese")
        self.assertIn("Büffelmilch", e["noteDe"])
        self.assertNotIn("Ziegenmilch", e["noteDe"])
        e = C._mix_entry(line("Feta", ("Schafmilch", "milk", "andere Milch", "Griechenland")), "cheese")
        self.assertIn("Für Schaf- oder Ziegenmilch", e["noteDe"])
        self.assertNotIn("Büffel", e["noteDe"])

    def test_the_same_ingredient_is_not_both_stated_and_not_stated(self):
        e = C._mix_entry(line("Käsekuchen", ("Rahm", "milk", "unbekannt", "nicht angegeben"), ("Gruyère", "milk", "CH ohne Label", "Schweiz"), made="Schweiz"), "snack")
        self.assertIn("nicht angegeben für: Milchprodukte (teilweise).", e["noteDe"])
        e = C._mix_entry(line("Schinkenpizza", ("Schinken", "pork", "CH ohne Label", "Schweiz"), ("Käse", "milk", "unbekannt", "nicht angegeben"), ("Mozzarella", "milk", "EU ohne Label", "Italien")), "ready_meal")
        self.assertIn("Milchprodukte (teilweise)", e["noteDe"])

    def test_a_vague_origin_is_not_called_missing(self):
        e = C._mix_entry(line("Guetzli", ("Butter", "milk", "unbekannt", "«Europa», kein Land")), "bakery")
        self.assertIn("Herkunft nicht genau angegeben für: Milchprodukte.", e["noteDe"])
        self.assertNotIn("Herkunft nicht angegeben", e["noteDe"])

    def test_a_mixed_origin_is_not_called_outside_the_eu(self):
        for origin, text in (("EU oder Nicht-EU, kein Land", "Import, auch von ausserhalb der EU möglich, ohne Label"), ("Brasilien oder Ungarn", "auch von ausserhalb der EU möglich"),
                             ("Schweiz, teils Brasilien", "auch von ausserhalb der EU möglich"), ("Brasilien", "Import von ausserhalb der EU, ohne Label"),
                             ("Import von ausserhalb der EU", "Import von ausserhalb der EU, ohne Label"), ("Nicht-EU", "Import von ausserhalb der EU, ohne Label")):
            e = C._mix_entry(line("Suppe", ("Rindfleisch", "beef", "Import ohne Label", origin)), "soup_sauce")
            self.assertIn(text, e["noteDe"], origin)

    def test_note_says_every_sentence_once(self):
        e = C._mix_entry(line("Poulet Hot Dog", ("Poulet", "chicken", "unbekannt", "nicht angegeben"), ("Truten", "turkey", "unbekannt", "nicht angegeben"), made="Schweiz"), "charcuterie")
        self.assertEqual(e["noteDe"].count("Hergestellt in der Schweiz"), 1)
        self.assertEqual(e["noteDe"].count("Angenommen ist vorsichtig das EU-Gesetz."), 1)
        self.assertIn("wie Poulet", e["noteDe"])

    def test_only_one_organic_ingredient(self):
        e = C._mix_entry(line("Lasagne Bolognese", ("Rindfleisch (aus biologischer Landwirtschaft)", "beef", "unbekannt", "nicht angegeben")), "ready_meal")
        self.assertEqual(e["matrix"]["label"], "EU-Bio")
        self.assertIn("Bio-Zutaten erfüllen", e["noteDe"])
        self.assertNotIn("Bio-Produkte", e["noteDe"])

    def test_brand_promise_and_assumptions_are_named(self):
        e = C._mix_entry(line("Qualité Suisse Salami", ("Schweinefleisch", "pork", "CH ohne Label", "Schweiz (Lidl-Marke Qualité Suisse)")), "charcuterie")
        self.assertIn("80 Prozent", e["noteDe"])
        e = C._mix_entry({**line("Knoblauchwurst", ("Schweinefleisch", "pork", "IP-Suisse", "Schweiz")), "caveat": "Die Tierart ist angenommen."}, "charcuterie")
        self.assertTrue(e["noteDe"].endswith("Die Tierart ist angenommen."))

    def test_natura_veal_keeps_its_own_rating(self):
        e = C._mix_entry(line("Natura-Veal Kalbsplätzli paniert", ("Kalbfleisch", "veal", "Natura-Veal", "Schweiz")), "breaded")
        self.assertEqual(e["derivedFrom"]["label"], "Natura-Veal")
        self.assertFalse(e.get("floor"))
        e = C._mix_entry(line("Bell Natura-Beef Bacon", ("Rindfleisch", "beef", "Natura-Beef", "Schweiz")), "charcuterie")
        self.assertEqual(e["derivedFrom"]["label"], "Natura-Beef")

    def test_examples_are_listed_once(self):
        e = C._mix_entry({**line("Cervelas", ("Schweinefleisch", "pork", "CH ohne Label", "Schweiz")), "examples": ["Alpina Cervelas (200 g)", "Alpina Cervelas (400 g)", "Bell Cervelas"]}, "charcuterie")
        self.assertEqual(e["_label"][1], "Alpina Cervelas, Bell Cervelas")

    def test_zone(self):
        self.assertEqual([C._zone(x) for x in ("Schweiz", "Italien", "Deutschland oder Polen", "EU", "Südkorea", "Grossbritannien", None, "Schweiz oder Deutschland",
                                                "Irland, Grossbritannien", "Grossbritannien oder Brasilien", "Vereinigtes Königreich", "Island")],
                         ["CH", "EU", "EU", "EU", "WORLD", "GB", None, "EU", "GB", "WORLD", "GB", "WORLD"])

    def test_british_goods_are_estimated_with_the_eu_law(self):
        # the STS has no value for Great Britain: never a rating, also when the origin is stated
        e = C._mix_entry(line("Cheddar", ("Milch", "milk", "Import ohne Label", "Grossbritannien (West Country)")), "cheese")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("estimate", "EU Gesetzgebung"))
        self.assertIn("Der STS bewertet Grossbritannien nicht", e["noteDe"])
        e = C._mix_entry(line("Quorn", ("Eier aus Freilandhaltung", "eggs", "unbekannt", "nicht angegeben"), made="Vereinigtes Königreich"), "protein")
        self.assertEqual(e["matrix"], {"category": "eggs", "label": "EU Freilandhaltung"})
        self.assertIn("Hergestellt in Grossbritannien.", e["noteDe"])
        self.assertIn("Der STS bewertet Grossbritannien nicht", e["noteDe"])
        e = C._mix_entry(line("Trockenfleisch", ("Rind", "beef", "Import ohne Label", "Argentinien oder Grossbritannien")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("derived", "Weltweit ohne geprüfte Standards"))

    def test_labels_the_sts_rated_until_may_2026(self):
        r = {**line("Retour aux Sources Bio Butter", ("Milch", "milk", "CH-Bio ohne Knospe", "Schweiz")), "store": "aldi"}
        e = C._mix_entry(r, "cream_butter")
        self.assertEqual((e["ratingKind"], e["matrix"]), ("derived", {"category": "milk", "label": "Retour aux Sources Aldi", "year": "2026"}))
        self.assertIn("Bewertung des STS vom Mai 2026", e["noteDe"])
        self.assertNotIn("Mindestwert", e["noteDe"])
        # another organic line, another shop, imported meat of the same brand: not that label
        self.assertEqual(C._mix_entry({**r, "brandLabel": "Bio Natura Butter"}, "cream_butter")["matrix"]["label"], "RAUS")
        self.assertEqual(C._mix_entry({**r, "store": "migros"}, "cream_butter")["matrix"]["label"], "RAUS")
        pg = {**line("Prix Garantie Poulet", ("Poulet", "chicken", "EU ohne Label", "Ungarn")), "store": "coop"}
        self.assertEqual(C._mix_entry(pg, "charcuterie")["derivedFrom"]["label"], "EU Gesetzgebung")
        # Naturafarm beef would stand above Natura-Beef: stays a minimum
        nf = {**line("Naturafarm Roastbeef", ("Rind", "beef", "Naturafarm", "Schweiz")), "store": "coop"}
        self.assertEqual(C._mix_entry(nf, "charcuterie")["ratingKind"], "floor")


    def test_snails_get_no_meat_estimate(self):
        # found on 2026-12-22: snails were taken for meat of an unstated species
        e = C._mix_entry(line("Weinbergschnecken", ("Weinbergschnecken 50 %", "other", "unbekannt", None), ("Butter", "milk", "unbekannt", None), made="Frankreich"), "ready_meal")
        C.estimate_entry("x", e)
        self.assertEqual(e["ratingKind"], "none")

    def test_a_line_that_replaces_its_own_older_version_stays(self):
        # found on 2026-12-22: a new line with the same label has the same id as the line it replaces, and both were dropped
        import collections, json
        ids = collections.Counter(C.entry_id(e) for e in C.ADD)
        replaced_by, lines = {}, {}
        for f in C.PER_SORT:
            for r in json.loads((C._R / f).read_text()) if (C._R / f).exists() else []:
                i = C.line_id(r)
                lines[i] = r["brandLabel"]
                for x in r.get("replaces") or []:
                    replaced_by.setdefault(x, set()).add(i)
        merged = set(C.DOUBLES)
        lost = [f"{i} {n}" for i, n in lines.items() if ids[i] != 1 or (i in C.REPLACED and i not in merged and replaced_by.get(i, set()) <= {i})]
        self.assertEqual(lost, [])


class ScoreAudit(unittest.TestCase):
    """Findings of research/score-audit-2026-12-24.md."""

    def test_french_housing_words_count(self):
        # «d'élevage au sol» on a pack is Bodenhaltung
        e = C._mix_entry(line("Eier-Sandwiches", ("Oeufs", "eggs", "unbekannt", "nicht angegeben (d'élevage au sol)")), "sandwich")
        self.assertEqual(e["matrix"], {"category": "eggs", "label": "EU Bodenhaltung"})
        e = C._mix_entry(line("Eier-Sandwiches", ("Oeufs d'élevage en plein air", "eggs", "EU ohne Label", "France")), "sandwich")
        self.assertEqual(e["matrix"], {"category": "eggs", "label": "EU Freilandhaltung"})

    def test_suisse_garantie_barn_eggs_are_rated(self):
        # the Kompass has a row for them: a value, not a minimum
        e = C._mix_entry(line("Schweizer Eier", ("Eier aus Bodenhaltung", "eggs", "Suisse Garantie", "Schweiz")), "eggs")
        self.assertEqual((e["ratingKind"], e["derivedFrom"]["label"]), ("derived", "Suisse Garantie Bodenhaltung"))
        self.assertNotIn("nicht bewertet", e["noteDe"])
        e = C._mix_entry(line("Schweizer Eier", ("Eier", "eggs", "Suisse Garantie", "Schweiz")), "eggs")
        self.assertEqual(e["ratingKind"], "floor")
        self.assertIn("Freilandhaltung, ist nicht angegeben", e["noteDe"])

    def test_an_unread_pack_is_not_called_silent(self):
        # «nicht angegeben» is a claim about the pack: only when somebody has read it
        r = {**line("Irgendein Käse", ("Milch", "milk", "unbekannt", "nicht angegeben")), "note": "Zutaten und Herkunft nicht gelesen."}
        e = C._mix_entry(r, "cheese")
        self.assertNotIn("nicht angegeben", e["noteDe"])
        self.assertIn("Herkunft kennen wir nicht für: Milchprodukte.", e["noteDe"])
        meat = {**line("Irgendeine Wurst", ("Fleisch", "other", "unbekannt", "nicht angegeben")), "note": "Zutatenliste nicht gelesen."}
        self.assertIn("Die Tierart kennen wir nicht,", C._mix_entry(meat, "charcuterie")["noteDe"])
        for n in ("Nur Produktname, keine Zutatenliste online.", "Onlinesortiment Aldi Suisse ohne Zutaten und Herkunft.", "Nur die Vorderseite gelesen, Herkunft nicht angegeben.",
                  "Herkunft auf dem Foto nicht zu sehen.", "Zutatenliste und Herkunft fehlen.", "Nur der Name ist belegt."):
            self.assertIn("kennen wir nicht", C._mix_entry({**r, "note": n}, "cheese")["noteDe"], n)
        for n in ("Migipedia-Seite gelesen, Herkunft fehlt.", "Zutatenliste gelesen, das Logo der letzten Packung fehlt."):  # read, and the pack is silent
            self.assertIn("nicht angegeben", C._mix_entry({**r, "note": n}, "cheese")["noteDe"], n)
        r["note"] = "Migipedia: «Milch» ohne Land."
        self.assertIn("Herkunft nicht angegeben für: Milchprodukte.", C._mix_entry(r, "cheese")["noteDe"])

    def test_naturafarm_beef_is_a_minimum(self):
        # the programme is on the pack, only not rated for beef: the Swiss law is what it meets at least
        e = C._mix_entry(line("Naturafarm Roastbeef", ("Rindfleisch", "beef", "Naturafarm", "Schweiz")), "charcuterie")
        self.assertEqual((e["ratingKind"], e["kompassLabel"]), ("floor", "CH-Gesetzgebung"))
        # the STS did rate it in 2023: only today's table has no row
        self.assertIn("Der heutige Label-Kompass bewertet das Label für diese Tierart nicht", e["noteDe"])
        self.assertIn("2023 hatte der STS es mit 85 von 100 bewertet.", e["noteDe"])

    def test_organic_from_eu_or_switzerland_is_at_least_eu_organic(self):
        e = C.SET["li1051bfac"]
        self.assertEqual((e["ratingKind"], e["matrix"]), ("floor", {"category": "chicken", "label": "EU-Bio"}))

    def test_no_line_names_swiss_naturaplan_as_without_bud(self):
        # Coop's fact sheet: Naturaplan products of Swiss origin are Knospe-certified
        import json
        for f in sorted(C._R.glob("store-*.json")):
            for r in json.loads(f.read_text()):
                if "naturaplan" in r["brandLabel"].lower() and "Vollrahm UHT" not in r["brandLabel"]:
                    for i in r.get("ingredients") or []:
                        self.assertNotEqual(i["standard"], "CH-Bio ohne Knospe", (f.name, r["brandLabel"]))


class Published(unittest.TestCase):
    """The built files: run scripts/build_shop_catalog.py first."""
    data = __import__("pathlib").Path(__file__).resolve().parent.parent / "data"

    def test_other_fish_has_both_signs_in_the_same_shop(self):
        import json
        items = {i["id"]: i for i in json.loads((self.data / "shop-catalog.json").read_text())["items"]}
        named = [(i, o) for i in items.values() for o in (i.get("fish") or {}).get("others", {}).get("items", [])]
        self.assertGreater(len(named), 20)
        for i, o in named:
            to = items[o["id"]]
            self.assertEqual((to["category"], to["fishType"], to["fish"]["code"]), (i["category"], "farmed", "++"), (i["label"], o["name"]))
            # another shop only where the own one has none
            if to["store"] != i["store"]:
                self.assertIn(i["id"], json.loads((self.data.parent / "research" / "fish-alternatives.json").read_text())["elsewhere"])
            self.assertNotEqual(i["fish"]["code"], "++")
            self.assertTrue(set(i["sorts"]) & set(to["sorts"]), (i["label"], o["name"]))
            self.assertNotIn("crevetten", i["sorts"] + to["sorts"])

    def test_labels_elsewhere_do_not_contradict_the_list(self):
        import json
        items = json.loads((self.data / "shop-catalog.json").read_text())["items"]
        for cat, labels in json.loads((self.data / "elsewhere.json").read_text()).items():
            best = min(i["points"] for i in items if i["category"] == cat and i.get("points") is not None and i["kind"] in ("direct", "mapped", "derived", "floor"))
            for e in labels:
                self.assertEqual((e["better"], e.get("lower", False)), (e["points"] < best, e["points"] > best), (cat, e["name"]))

    def test_assigned_values_are_marked_and_below_the_labels(self):
        import json
        items = json.loads((self.data / "shop-catalog.json").read_text())["items"]
        assigned = {i["id"]: i for i in items if i.get("assigned")}
        self.assertIn("co080d457c", assigned)
        self.assertIn("coe684c9fe", assigned)
        # Suisse Garantie free-range is better than free-range without a label, imported free-range is worse
        suisse, imported = (next(i["points"] for i in items if i["id"] == x) for x in ("ale5801598", "cof0a0b070"))
        for i in assigned.values():
            self.assertEqual((i["kind"], i["grade"], i["points"]), ("estimate", None, 29), i["label"])
            self.assertTrue(suisse < i["points"] < imported and i["basisUrl"], i["label"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
