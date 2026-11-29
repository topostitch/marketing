"use client";
import { Analytics } from "@vercel/analytics/next";
export default function PrivacySafeAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        if (
          url.pathname.startsWith("/order/") ||
          url.pathname.startsWith("/checkout/") ||
          url.pathname === "/unsubscribe"
        )
          return null;
        url.search = "";
        url.hash = "";
        return { ...event, url: url.href };
      }}
    />
  );
}
