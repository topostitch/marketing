"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureSiteEvent } from "@/lib/site-analytics";

export default function SitePageviews({ publishedBlogPaths }: { publishedBlogPaths: string[] }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) captureSiteEvent("$pageview", pathname, publishedBlogPaths.includes(pathname));
  }, [pathname, publishedBlogPaths]);
  return null;
}
