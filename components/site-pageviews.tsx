"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureSiteEvent } from "@/lib/site-analytics";

export default function SitePageviews() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) captureSiteEvent("$pageview", pathname);
  }, [pathname]);
  return null;
}
