import { pageMetadata, siteSchema, siteUrl } from "@/lib/seo";
import JsonLd from "@/components/json-ld";
import Footer from "@/components/footer";
import Header from "@/components/header";
import SitePageviews from "@/components/site-pageviews";
import { getPublishedPosts } from "@/lib/blog";
import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  ...pageMetadata({
    title: "3D Product Models for Ecommerce",
    description:
      "Interactive, AR-ready 3D product models (GLB and USDZ) for ecommerce brands, agencies, manufacturers and developers.",
    path: "/",
  }),
  metadataBase: new URL(siteUrl),
  applicationName: "TopoStitch",
  icons: {
    icon: { url: "/favicon.svg?v=3", type: "image/svg+xml", sizes: "any" },
    apple: { url: "/apple-icon.png?v=4", sizes: "180x180", type: "image/png" },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          ...(process.env.GOOGLE_SITE_VERIFICATION
            ? { google: process.env.GOOGLE_SITE_VERIFICATION }
            : {}),
          ...(process.env.BING_SITE_VERIFICATION
            ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
            : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#fafaf8" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <body className="antialiased bg-background text-foreground">
        <JsonLd data={siteSchema} />
        <SitePageviews publishedBlogPaths={getPublishedPosts().map(({ slug }) => `/blog/${slug}`)} />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:shadow-lg"
        >
          Skip to main content
        </a>
        <noscript>
          <style>{`.scroll-reveal { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
