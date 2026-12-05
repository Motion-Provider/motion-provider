import type { MetadataRoute } from "next";
import { SEO } from "@/constants/seo.config";
import { islandIds, islandPath } from "@/features/islands/island-config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...islandIds.map(islandPath)].map((path) => ({
    url: new URL(path, SEO.siteUrl).href,
  }));
}
