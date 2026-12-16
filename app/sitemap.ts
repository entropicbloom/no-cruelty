import type { MetadataRoute } from "next";
import { CATEGORIES, STORES, catalog, itemsFor, standDate } from "../lib/shop";
import { SITE } from "../lib/seo";

/** Every page with content; ranking pages of a store without entries in that group are left out (they are noindex). */
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (d: string) => new Date(d);
  const latest = at([catalog.generated, ...Object.values(catalog.categoryStand ?? {})].sort().at(-1)!);
  return [
    { url: `${SITE}/`, lastModified: latest, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/quellen`, lastModified: latest, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/scan`, changeFrequency: "yearly", priority: 0.3 },
    ...STORES.map((s) => ({ url: `${SITE}/${s.id}`, lastModified: latest, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...STORES.flatMap((s) =>
      CATEGORIES.filter((c) => itemsFor(s.id, c.id).length > 0).map((c) => ({
        url: `${SITE}/${s.id}/${c.id}`,
        lastModified: at(standDate(c.id)),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ),
  ];
}
