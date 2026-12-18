import type { MetadataRoute } from "next"

import { getSiteUrl } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    // Every page already declares `index, follow` in its own robots meta tag,
    // so nothing here may narrow what can be crawled. `noimageindex` has no
    // robots.txt equivalent and stays a per-page directive.
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  }
}
