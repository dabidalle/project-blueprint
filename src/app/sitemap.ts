import type { MetadataRoute } from "next";
import { NAV_SECTIONS } from "@/lib/blueprint-data";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ["", ...NAV_SECTIONS.map((s) => s.href)].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified,
    changeFrequency: "weekly",
    priority: route ? 0.8 : 1,
  }));
}
