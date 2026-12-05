import type { MetadataRoute } from "next";
import { SEO } from "@/constants/seo.config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", SEO.siteUrl).href,
  };
}
