import { fileURLToPath } from "node:url";
/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  typescript: {
    ignoreBuildErrors: false,
  },
  async headers() {
    const indexingHeaders =
      process.env.VERCEL_ENV === "production"
        ? [
            "/api/:path*",
            "/order/:path*",
            "/cart",
            "/checkout/:path*",
            "/request",
            "/updates",
            "/unsubscribe",
          ].map((source) => ({
            source,
            headers: [{ key: "X-Robots-Tag", value: "noindex" }],
          }))
        : [
            {
              source: "/:path*",
              headers: [{ key: "X-Robots-Tag", value: "noindex" }],
            },
          ];
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      ...indexingHeaders,
      {
        source: "/order/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      ...["/cart/:path*", "/checkout/:path*", "/order/:path*", "/request", "/updates", "/partnerships"].map((source) => ({
        source,
        destination: "/contact",
        permanent: false,
      })),
      ...["/compare", "/learn/:path*", "/insights/:path*", "/stories", "/platform", "/developers", "/services/:service"].map((source) => ({
        source,
        destination: "/services",
        permanent: false,
      })),
    ];
  },
  images: {
    formats: ["image/webp"],
    qualities: [75],
  },
};

export default nextConfig;
