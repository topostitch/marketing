import type { MetadataRoute } from "next";
import { segmentPages } from "@/lib/segment-pages";
import { canonical } from "@/lib/seo";
import { getPublishedPosts } from "@/lib/blog";

// Update when page content materially changes.
const contentUpdated = new Date("2026-12-07");
const pageUpdated: Record<string, Date> = {
  "/services": new Date("2026-12-22"),
  "/for/brands": new Date("2026-12-22"),
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    ...segmentPages.map(({ id }) => `/for/${id}`),
    "/about",
    "/contact",
    "/privacy",
    "/blog",
  ]
    .map((path) => ({ url: canonical(path), lastModified: pageUpdated[path] ?? contentUpdated }))
    .concat(
      getPublishedPosts().map((post) => ({
        url: canonical(`/blog/${post.slug}`),
        lastModified: new Date(post.updated ?? post.date),
      })),
    );
}
