const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE_URL =
  rawSiteUrl &&
  !rawSiteUrl.includes("vercel.app") &&
  !rawSiteUrl.includes("localhost")
    ? rawSiteUrl.replace(/\/+$/, "")
    : "https://www.texaflowtextile.in";
