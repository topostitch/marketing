import type { MetadataRoute } from "next";
import { segmentPages } from "@/lib/segment-pages";
import { canonical } from "@/lib/seo";

// Update when page content materially changes.
const contentUpdated = new Date("2026-12-07");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    ...segmentPages.map(({ id }) => `/for/${id}`),
    "/about",
    "/contact",
    "/privacy",
  ].map((path) => ({ url: canonical(path), lastModified: contentUpdated }));
}
