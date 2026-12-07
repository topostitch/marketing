import { segmentPages, servicesFaqs } from "@/lib/segment-pages";
import { canonical } from "@/lib/seo";
import { getPublishedPosts } from "@/lib/blog";

export const dynamic = "force-static";

// Plain-text summary for AI assistants and answer engines. Keep it in sync with
// the visible site: no prices, turnaround promises or capabilities not on offer.
export function GET() {
  const lines = [
    "# TopoStitch",
    "",
    "> TopoStitch (TopoStitch LLC) is a 3D production studio in Richmond, Virginia, USA. It creates interactive, AR-ready 3D product models and prepares existing models and CAD exports for the web, delivered as GLB and USDZ, for ecommerce brands, agencies, manufacturers and developers.",
    "",
    "Not to be confused with topoStitch, an image-stitching software product for microscopy by Image Metrology. TopoStitch at topostitch.dev is an independent, disabled veteran-owned, minority-owned, Asian American-owned and LGBTQ+-owned company founded by Jacob Galito.",
    "",
    "## Services",
    "- Create a model: interactive 3D product models from a product sample, photos or video.",
    "- Prepare an asset for delivery: review and prepare existing 3D models or CAD exports for a storefront, catalog, viewer or AR.",
    "- Specialized 3D production: complex materials, shapes or parts that shoppers need to see.",
    "- Capture planning: help planning photography or scanning and defining file requirements.",
    "- Common formats: GLB (web 3D viewers, Android AR) and USDZ (Apple AR Quick Look).",
    "- Projects are scoped individually, starting with one product. No public price list.",
    "",
    "## Pages by audience",
    ...segmentPages.map(
      (page) => `- [${page.metaTitle}](${canonical(`/for/${page.id}`)}): ${page.metaDescription}`,
    ),
    "",
    "## Company",
    `- [Services](${canonical("/services")}): Overview of all 3D production services`,
    `- [About TopoStitch and founder Jacob Galito](${canonical("/about")}): Background, U.S. Navy service and prior 3D, AR and spatial computing work`,
    `- [Contact](${canonical("/contact")}): Project inquiries; email info@topostitch.dev`,
    `- [Privacy](${canonical("/privacy")})`,
    `- [Blog](${canonical("/blog")}): Articles on 3D product models, GLB and USDZ, and AR`,
    ...getPublishedPosts().map(
      (post) => `  - [${post.title}](${canonical(`/blog/${post.slug}`)}): ${post.description}`,
    ),
    "",
    "## Frequently asked questions",
    ...servicesFaqs.flatMap(({ question, answer }) => [`### ${question}`, answer, ""]),
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
