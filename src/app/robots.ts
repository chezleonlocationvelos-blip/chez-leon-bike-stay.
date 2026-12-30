import type { MetadataRoute } from "next";
import { headers } from "next/headers";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = ((await headers()).get("host") ?? "reserver.chezleonlocation.com").toLowerCase();
  return {
    rules: { userAgent: "*", allow: ["/hebergeurs", "/h/", "/conditions", "/confidentialite", "/mentions-legales"], disallow: ["/admin", "/partner", "/r/", "/api/", "/account", "/login"] },
    sitemap: `https://${host}/sitemap.xml`,
  };
}
