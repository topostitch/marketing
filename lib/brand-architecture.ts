// Display nomenclature only. Never substitute these labels for persisted commercial keys.
export const practiceOfferings = [
  { name: "Survey", descriptor: "Readiness and capability assessment", detail: "Review your products, assets, team and production workflow. Agree on the evidence needed for a practical next step." },
  { name: "Direction", descriptor: "Strategy, branding and adoption planning", detail: "Define the customer problem, intended experience and adoption sequence before expanding production." },
  { name: "Framework", descriptor: "Technical architecture and production standards", detail: "Specify asset requirements, ownership, handoffs and acceptance criteria for your workflow." },
  { name: "Integration", descriptor: "Collaborative implementation", detail: "Work with your team on an agreed implementation, from asset handoff to the intended experience." },
  { name: "Measure", descriptor: "Analytics and measurement strategy", detail: "Define useful signals, a baseline and a measurement plan. Results depend on your data and implementation." },
  { name: "Embedded", descriptor: "Ongoing advisory and fractional leadership", detail: "Discuss a recurring advisory scope, decision responsibilities and available capacity." },
] as const;
export const disciplines = [
  { name: "TopoStitch Studio", description: "Production and asset development", detail: "Create, optimize and prepare 3D assets against an agreed scope." },
  { name: "TopoStitch Practice", description: "Strategy, design, engineering and integration", detail: "Establish and improve your team’s 3D capabilities through scoped professional services." },
  { name: "TopoStitch Systems", description: "Software, automation and infrastructure", detail: "Internal tooling and future developer capabilities. Public availability is stated per capability." },
  { name: "TopoStitch Lab", description: "Research and applied experimentation", detail: "A framework for documented production and application studies. Published evidence must distinguish experiments from customer results." },
  { name: "TopoStitch Index", description: "Education, specifications and reference material", detail: "The knowledge architecture connecting our existing Learn guides, Insights and future supported developer documentation." },
] as const;
