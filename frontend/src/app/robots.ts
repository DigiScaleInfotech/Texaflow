import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = SITE_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/pricing",
          "/contact",
          "/auth/vendor/register",
          "/privacy",
          "/terms",
          "/cookies",
          "/favicon.ico",
          "/favicon-48x48.png",
          "/favicon-96x96.png",
          "/apple-touch-icon.png",
          "/web-app-manifest-192x192.png",
          "/web-app-manifest-512x512.png",
          "/site.webmanifest",
        ],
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
          "/auth/login",
          "/auth/admin",
          "/auth/register",
          "/auth/forgot-password",
          "/auth/reset-password",
          "/api",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
