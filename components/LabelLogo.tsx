import type { ShopItem } from "../lib/shop";

// Logos in public/labels: from the STS-Label-Kompass (the image it shows per label) and, for MSC,
// GLOBALG.A.P. and EU-Bio, from Wikimedia Commons (public domain). Shown only to recognise the label.
const RULES: [RegExp, string, string][] = [
  [/silvestri weiderind bio/i, "silvestri-bio-weiderind.svg", "Silvestri Weiderind Bio"],
  [/silvestri weiderind/i, "silvestri-weiderind.svg", "Silvestri Weiderind"],
  [/silvestri milchkalb/i, "silvestri-milchkalb.svg", "Silvestri Milchkalb"],
  [/silvestri alpschwein/i, "silvestri-alpschwein.svg", "Silvestri Alpschwein"],
  [/silvestri freilandschwein/i, "silvestri-freilandschwein.svg", "Silvestri Freilandschwein"],
  [/natura-beef-bio|natura-beef bio|bio natura-beef/i, "natura-beef-bio.svg", "Natura-Beef Bio"],
  [/natura-beef/i, "natura-beef.svg", "Natura-Beef"],
  [/natura-veal/i, "natura-veal.svg", "Natura-Veal"],
  [/cura porc/i, "cura-porc.png", "Cura Porc"],
  [/naturafarm/i, "naturafarm.png", "Naturafarm"],
  [/kag ?freiland/i, "kagfreiland.svg", "KAGfreiland"],
  [/demeter/i, "demeter.png", "Demeter"],
  [/knospe|bio suisse|bio-suisse/i, "knospe.png", "Knospe"],
  [/ip-? ?suisse/i, "ip-suisse.png", "IP-Suisse"],
  [/suisse garantie/i, "suisse-garantie.png", "Suisse Garantie"],
  [/eu-bio/i, "eu-bio.svg", "EU-Bio"],
  [/\bmsc\b/i, "msc.svg", "MSC"],
  [/global ?g\.?a\.?p/i, "globalgap.svg", "GLOBALG.A.P."],
];

/**
 * The logo of a label named in the product name, i.e. one the pack carries. The rating basis
 * (ratedAs) is not used: a mapped or derived rating does not mean the pack shows that label.
 */
export function labelLogoFor(it: Pick<ShopItem, "label">): { src: string; alt: string } | null {
  const hit = RULES.find(([re]) => re.test(it.label));
  return hit ? { src: `/labels/${hit[1]}`, alt: hit[2] } : null;
}

export function LabelLogo({ item, size = 40 }: { item: Pick<ShopItem, "label">; size?: number }) {
  const logo = labelLogoFor(item);
  if (!logo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo.src} alt={`Label ${logo.alt}`} title={logo.alt} className="shrink-0 object-contain" style={{ height: size, width: size * 1.9 }} />
  );
}
