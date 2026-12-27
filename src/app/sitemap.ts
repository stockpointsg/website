import type { MetadataRoute } from "next";
import { segmentLandings } from "@/lib/features";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: site.url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${site.url}/brands`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...segmentLandings.map((item) => ({
      url: `${site.url}/for/${item.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
