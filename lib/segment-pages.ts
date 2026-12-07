// Audience landing pages. Copy stays within what TopoStitch currently offers:
// no published prices, turnaround promises, client names or results.
export type SegmentFaq = { question: string; answer: string };

export type SegmentPage = {
  id: "brands" | "agencies" | "manufacturers" | "developers";
  navTitle: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  answer: string;
  serviceType: string;
  audienceType: string;
  send: string[];
  receive: string[];
  steps: { title: string; body: string }[];
  faqs: SegmentFaq[];
};

const sharedSteps = (scopeLine: string) => [
  {
    title: "Tell us about the product",
    body: "Describe the product, what buyers need to see, and where the model will appear. A short description is enough to start.",
  },
  {
    title: "We review what you have",
    body: "We look at your sample, photos, video, CAD export or existing model and tell you what is usable and what is missing.",
  },
  { title: "Scope one product first", body: scopeLine },
  {
    title: "Production and handoff",
    body: "We produce or prepare the model for the agreed destination and document the files so your team knows what it received.",
  },
];

export const segmentPages: SegmentPage[] = [
  {
    id: "brands",
    navTitle: "Brands and ecommerce sellers",
    metaTitle: "3D Product Models for Shopify, Amazon and Online Stores",
    metaDescription:
      "Interactive 3D and AR-ready product models for ecommerce brands. Start with one product and get GLB and USDZ files prepared for where you sell.",
    eyebrow: "FOR BRANDS AND ECOMMERCE SELLERS",
    h1: "3D product models for your online store",
    answer:
      "TopoStitch creates interactive 3D product models for ecommerce brands so shoppers can judge a product’s size, shape and finish before they buy. We work from a product sample, photos, video or an existing file, and prepare GLB and USDZ files for storefronts such as Shopify and marketplaces such as Amazon.",
    serviceType: "3D product modeling for ecommerce",
    audienceType: "Ecommerce brands and online sellers",
    send: [
      "A product sample, if you have one available",
      "Product photos or a short video",
      "An existing 3D file or CAD export, if one exists",
      "Where the model will appear (your store, a marketplace, social or AR)",
    ],
    receive: [
      "An interactive 3D model of the product",
      "GLB for web viewers and USDZ for Apple AR Quick Look when needed",
      "Files prepared for the size and format limits of your sales channel",
      "Notes on what the model shows and how to reuse it",
    ],
    steps: sharedSteps(
      "We agree on one product, what the model needs to show, and the files you need before you commit to more of your catalog.",
    ),
    faqs: [
      {
        question: "Can I add a 3D model to my Shopify product page?",
        answer:
          "Yes. Shopify accepts 3D models as product media alongside photos. We prepare the model in a format and file size suited to your store, so you can upload it with your other product media.",
      },
      {
        question: "Can I add a 3D model to my Amazon listing?",
        answer:
          "Amazon lets brand-registered sellers upload 3D models in GLB or glTF format for supported product categories through Seller Central, and reviews each model against its quality standards. We prepare the model to Amazon’s technical requirements so you can submit it.",
      },
      {
        question: "Do you need the physical product?",
        answer:
          "Not always. We can work from a suitable sample, or review your photos and video first to see whether they are enough. If they are not, we will tell you what else is needed before any production starts.",
      },
      {
        question: "What file formats will I get?",
        answer:
          "Usually GLB, the common format for web 3D viewers, and USDZ when the model needs to open in augmented reality on iPhone and iPad. Other formats can be discussed during scoping.",
      },
      {
        question: "How much does a 3D product model cost?",
        answer:
          "Cost depends on the product’s shape and materials, what you already have, and where the model will be used. We scope one product with you and confirm the work before you commit.",
      },
      {
        question: "Can I start with just one product?",
        answer:
          "Yes. Starting with one product is the recommended first step. It lets you see a real result in your store before deciding how to handle the rest of your catalog.",
      },
    ],
  },
  {
    id: "agencies",
    navTitle: "Agencies and 3D providers",
    metaTitle: "Outsourced 3D Modeling and Cleanup for Agencies",
    metaDescription:
      "Hand off 3D product model creation, cleanup or delivery to TopoStitch while your agency keeps creative direction and your client’s asset standards.",
    eyebrow: "FOR AGENCIES AND 3D PROVIDERS",
    h1: "Outsourced 3D production for agencies",
    answer:
      "TopoStitch takes on 3D product model creation, cleanup and delivery for agencies and 3D providers, while your team keeps creative direction and the client relationship. We work to your client’s file requirements and can start with one product or a small batch before you commit to more.",
    serviceType: "Outsourced 3D modeling and asset preparation",
    audienceType: "Creative, digital and ecommerce agencies; 3D providers",
    send: [
      "Your client’s asset standards and file requirements",
      "Reference photos, samples, CAD exports or existing models",
      "The destination: storefront, viewer, AR or campaign",
      "Your review and approval process",
    ],
    receive: [
      "New models, or cleaned-up versions of models you already have",
      "Files delivered to your client’s format and size requirements",
      "A documented handoff your team can review and pass on",
      "Capacity for one product or a small batch to start",
    ],
    steps: sharedSteps(
      "We agree on one product or a small batch, your client’s standards and the review steps before production begins.",
    ),
    faqs: [
      {
        question: "Can agencies offer 3D services without an in-house 3D team?",
        answer:
          "Yes. Many agencies hand off production to a specialist partner and keep strategy, creative direction and client communication in-house. TopoStitch can take on the modeling, cleanup or delivery step.",
      },
      {
        question: "Can you clean up or optimize models we already have?",
        answer:
          "Yes. We review existing models and prepare them for the place they need to work, such as a storefront viewer or AR, within its file size and format limits.",
      },
      {
        question: "Do you work to our client’s asset standards?",
        answer:
          "Yes. Share the standards, naming rules and file requirements up front and we will scope the work against them.",
      },
      {
        question: "Can we start with a small batch?",
        answer:
          "Yes. Starting with one product or a small batch lets your team check quality and handoff before committing to a larger project.",
      },
    ],
  },
  {
    id: "manufacturers",
    navTitle: "Manufacturers and enterprise",
    metaTitle: "CAD to Web-Ready 3D Models for Manufacturers",
    metaDescription:
      "Turn CAD exports and physical products into web- and AR-ready 3D models for your catalog. Start with one SKU to agree on dimensions, finishes and formats.",
    eyebrow: "FOR MANUFACTURERS AND ENTERPRISE",
    h1: "Web-ready 3D models from your CAD files and products",
    answer:
      "TopoStitch helps manufacturers turn CAD exports and physical products into 3D models that work in online catalogs, dealer sites and AR. We start with one SKU so your team can agree on dimensions, finishes and file formats before deciding how to handle the rest of the catalog.",
    serviceType: "CAD to web 3D model preparation",
    audienceType: "Manufacturers and enterprise catalog teams",
    send: [
      "A CAD export (for example STEP) or existing 3D file",
      "Finish and material references for the product",
      "A product sample, if the CAD file does not show finishes",
      "Where the model will be used: catalog, dealer site, ecommerce or AR",
    ],
    receive: [
      "A lightweight model prepared from your CAD or product",
      "GLB for web viewers and USDZ for Apple AR when needed",
      "Agreed dimensions, materials and export settings for one SKU",
      "A reference example your team can use to plan the rest of the catalog",
    ],
    steps: sharedSteps(
      "We use one SKU to agree on dimensions, finishes and file formats, so your team can review a real example before planning the catalog.",
    ),
    faqs: [
      {
        question: "Can you convert CAD files into web-ready 3D models?",
        answer:
          "Yes. Engineering CAD files are usually too heavy and detailed for the web. We prepare a lighter model with the materials and level of detail buyers need to see, in formats such as GLB and USDZ.",
      },
      {
        question: "Why start with one SKU?",
        answer:
          "One SKU gives your team a real example to agree on dimensions, finishes and file formats. It is easier to plan the rest of the catalog once that standard is set.",
      },
      {
        question: "What if our CAD files don’t include finishes or materials?",
        answer:
          "That is common. We can work from finish references or a product sample to represent materials, and we will tell you up front what is needed.",
      },
      {
        question: "Can the model be reused across channels?",
        answer:
          "Yes. We agree on where the model needs to work at the start, so the same source can be adapted for another listing, catalog or AR experience instead of starting over.",
      },
    ],
  },
  {
    id: "developers",
    navTitle: "Developers and integrators",
    metaTitle: "GLB and USDZ Models Prepared for Your 3D Viewer",
    metaDescription:
      "Get product models prepared for your 3D viewer, AR experience and file size limits, with agreed scale, materials and export formats and a documented handoff.",
    eyebrow: "FOR DEVELOPERS AND INTEGRATORS",
    h1: "3D models prepared for your viewer and file size limits",
    answer:
      "TopoStitch prepares product models for developers and integrators building 3D viewers, configurators and AR experiences. We agree on scale, materials, file size and export formats before production, deliver GLB or USDZ as needed, and document the handoff so your team knows exactly what it is integrating.",
    serviceType: "GLB and USDZ model preparation for 3D viewers and AR",
    audienceType: "Software developers and systems integrators",
    send: [
      "Your viewer, engine or AR target and its constraints",
      "File size, polygon or texture limits",
      "Scale, orientation and naming conventions",
      "Source files, CAD exports or product references",
    ],
    receive: [
      "GLB and/or USDZ files exported to the agreed settings",
      "Models checked against your scale and size limits",
      "Consistent naming and orientation across files",
      "Handoff notes describing what each file contains",
    ],
    steps: sharedSteps(
      "We agree on scale, materials, file size and export formats for one model before producing more.",
    ),
    faqs: [
      {
        question: "What is the difference between GLB and USDZ?",
        answer:
          "GLB is the binary form of glTF, an open format widely used by web 3D viewers and Android AR. USDZ is the format Apple uses for AR Quick Look on iPhone and iPad. Many projects need both.",
      },
      {
        question: "Can you meet our file size and performance limits?",
        answer:
          "Yes. Share your limits before production and we prepare the model to meet them, balancing detail against size for your viewer.",
      },
      {
        question: "Do you document the files you deliver?",
        answer:
          "Yes. Each handoff includes notes on scale, materials, formats and what each file contains, so your team knows what it is integrating.",
      },
      {
        question: "Can you work with our existing models?",
        answer:
          "Yes. We can review and prepare models you already have for your viewer, instead of rebuilding them.",
      },
    ],
  },
];

export function getSegmentPage(id: string) {
  return segmentPages.find((page) => page.id === id);
}

export const servicesFaqs: SegmentFaq[] = [
  {
    question: "What does TopoStitch do?",
    answer:
      "TopoStitch is a 3D production studio in Richmond, Virginia. We create interactive 3D product models, prepare existing models and CAD exports for the web and AR, and help teams plan what to capture or send.",
  },
  {
    question: "Who does TopoStitch work with?",
    answer:
      "Ecommerce brands and sellers, agencies and 3D providers, manufacturers and enterprise catalog teams, and developers and integrators building 3D viewers or AR experiences.",
  },
  {
    question: "What file formats do you deliver?",
    answer:
      "Most projects use GLB for web 3D viewers and USDZ for Apple AR Quick Look. Other formats can be discussed during scoping.",
  },
  {
    question: "Do I need 3D files to get started?",
    answer:
      "No. A short description of the product and where it will appear is enough. We will help you figure out what you can use and what you might need next.",
  },
  {
    question: "How is a project priced?",
    answer:
      "Each project is scoped individually based on the product, what you already have and where the model will be used. We scope one product with you and confirm the work before you commit.",
  },
];
