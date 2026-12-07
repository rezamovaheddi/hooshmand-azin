import type { MetadataRoute } from "next";

// robots — admin panel never indexed (12.2-8); DEMO build stays unindexed
// until the owner approves production publishing.

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/fa/search/", "/en/search/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
