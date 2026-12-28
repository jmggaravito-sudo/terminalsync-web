import type { MetadataRoute } from "next";
import { listSlugs as listConnectorSlugs } from "@/lib/connectors";
import { LEGAL_ES_PUBLIC } from "@/lib/launchFlags";

const BASE = "https://terminalsync.ai";
const LANGS = ["es", "en"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  const STATIC_PATHS = [
    "casos-de-uso",
    "connectors",
    "legal/affiliates",
    "legal/privacy",
    "legal/extension-privacy",
    "legal/terms",
    "legal/cookies",
    // Borrador pendiente de abogado: fuera del sitemap hasta LEGAL_ES_PUBLIC.
    ...(LEGAL_ES_PUBLIC ? ["legal/aviso-legal", "legal/subprocessors"] : []),
    "legal/security",
    "support",
    "contact",
  ];
  const connectorSlugs = await listConnectorSlugs();

  for (const lang of LANGS) {
    entries.push({
      url: `${BASE}/${lang}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    });
    for (const p of STATIC_PATHS) {
      entries.push({
        url: `${BASE}/${lang}/${p}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: p === "legal/affiliates" ? 0.4 : 0.8,
      });
    }
    for (const slug of connectorSlugs) {
      entries.push({
        url: `${BASE}/${lang}/connectors/${slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
