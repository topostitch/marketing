export const contactEmail = "info@topostitch.dev";

export const audiences = [
  {
    id: "brands",
    title: "Brands and ecommerce sellers",
    summary: "Help shoppers judge shape, finish, and details before they buy.",
    details: "Start with one product. Tell us what shoppers can’t tell from your photos. We’ll review what you have and scope a model for where you sell.",
  },
  {
    id: "agencies",
    title: "Agencies and 3D providers",
    summary: "Hand off model creation or cleanup while keeping your client’s asset standards.",
    details: "Keep creative direction with your team. We can take on model creation, cleanup, or delivery to your file requirements. Start with one product or a small batch before committing to more.",
  },
  {
    id: "manufacturers",
    title: "Manufacturers and enterprise",
    summary: "Give your catalog team a model it can adapt without starting from scratch.",
    details: "Use one SKU to agree on dimensions, finishes, and file formats. Your team can review a real example before deciding how to handle the rest of the catalog.",
  },
  {
    id: "developers",
    title: "Developers and integrators",
    summary: "Get models prepared for your viewer and file size limits.",
    details: "Agree on scale, materials, file size, and export formats before production. We can prepare GLB or USDZ when needed and document the handoff so your team knows what it’s integrating.",
  },
] as const;

export const inquiryCategories: ReadonlyArray<{ id: string; title: string }> = [
  ...audiences,
  { id: "general", title: "General inquiry" },
];
