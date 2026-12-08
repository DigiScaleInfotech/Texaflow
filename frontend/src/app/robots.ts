import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://texaflowtextile.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/contact", "/privacy", "/terms", "/cookies"],
        disallow: [
          "/dashboard",
          "/billing",
          "/challans",
          "/orders",
          "/customers",
          "/inventory",
          "/ledger",
          "/expenses",
          "/employees",
          "/vendors",
          "/settings",
          "/profile",
          "/subscription",
          "/support",
          "/auth",
          "/api",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
