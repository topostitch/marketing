import type { MetadataRoute } from "next";
import { canonical } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/services", "/about", "/contact", "/privacy"].map((path) => ({
    url: canonical(path),
  }));
}
