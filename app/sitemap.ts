import type { MetadataRoute } from "next";
import { CATEGORIES, MIN_INDEXED, STORES, catalog, getView, itemsOf, sortsWithItems, standDate } from "../lib/shop";
import { SITE } from "../lib/seo";

/** Every page with content; ranking pages of a store without entries in that group are left out (they are noindex),
 * as are sorts with fewer than MIN_INDEXED entries. */
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (d: string) => new Date(d);
  const latest = at([catalog.generated, ...Object.values(catalog.categoryStand ?? {}), ...Object.values(catalog.listings ?? {})].sort().at(-1)!);
  return [
    { url: `${SITE}/`, lastModified: latest, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE}/quellen`, lastModified: latest, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE}/scan`, changeFrequency: "yearly", priority: 0.3 },
    ...STORES.map((s) => ({ url: `${SITE}/${s.id}`, lastModified: latest, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...STORES.flatMap((s) =>
      CATEGORIES.filter((c) => itemsOf(s.id, getView(c.id)!).length > 0).flatMap((c) => {
        const page = { lastModified: at(standDate(s.id, c.id)), changeFrequency: "monthly" as const };
        return [
          { url: `${SITE}/${s.id}/${c.id}`, ...page, priority: 0.7 },
          ...sortsWithItems(s.id, c.id)
            .filter((x) => x.count >= MIN_INDEXED)
            .map((x) => ({ url: `${SITE}/${s.id}/${x.view.id}`, ...page, priority: 0.6 })),
        ];
      }),
    ),
  ];
}
