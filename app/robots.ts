import type { MetadataRoute } from "next";
import { SITE } from "../lib/seo";

/**
 * Open to every crawler, search engines and AI agents alike (the text version for agents starts at /llms.txt).
 * Only the API routes of the scanner are excluded.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
