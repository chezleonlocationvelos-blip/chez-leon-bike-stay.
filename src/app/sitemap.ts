import type { MetadataRoute } from "next";
import { headers } from "next/headers";

const SHOP = "https://reserver.chezleonlocation.com";

/** Plan du site selon l'adresse : la boutique (réservation) ou Bike & Stay. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = ((await headers()).get("host") ?? "").toLowerCase();
  if (host === "reserver.chezleonlocation.com") {
    return [
      { url: `${SHOP}/`, changeFrequency: "weekly", alternates: { languages: { fr: `${SHOP}/`, en: `${SHOP}/?lang=en` } } },
      { url: `${SHOP}/?lang=en`, changeFrequency: "weekly", alternates: { languages: { fr: `${SHOP}/`, en: `${SHOP}/?lang=en` } } },
      { url: `${SHOP}/carte-cadeau` },
    ];
  }
  const base = `https://${host || "bike.chezleonlocation.com"}`;
  return [{ url: `${base}/` }, { url: `${base}/hebergeurs` }];
}
