export const contactEmail = "info@topostitch.dev";

export const audiences = [
  {
    id: "brands",
    title: "Brands and ecommerce sellers",
    summary: "Help shoppers see the shape, finish, and details that still photos can miss.",
    details: "Start with a product you sell online. We can create a model from a suitable sample or review what you already have and prepare it for your storefront.",
  },
  {
    id: "agencies",
    title: "Agencies and 3D providers",
    summary: "Bring in production support for a client project.",
    details: "Work with us on model creation, asset cleanup, or delivery under your team’s asset standards. We can scope a small batch before you commit to more.",
  },
  {
    id: "manufacturers",
    title: "Manufacturers and enterprise",
    summary: "Turn product samples or existing files into assets your catalog team can use.",
    details: "Use one SKU to agree on dimensions, finish, file formats, and acceptance criteria. That gives your team a concrete example to review before planning a wider rollout.",
  },
  {
    id: "developers",
    title: "Developers and integrators",
    summary: "Get product models that fit your viewer, platform, and performance budget.",
    details: "Discuss scale, materials, file size, and export formats up front. We can prepare GLB or USDZ when the destination calls for it and document what your team needs to integrate the asset.",
  },
] as const;

export const inquiryCategories: ReadonlyArray<{ id: string; title: string }> = [
  ...audiences,
  { id: "general", title: "General inquiry" },
];
