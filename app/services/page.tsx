import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import Link from "next/link";
import ServicesContactLink from "@/components/services-contact-link";
import { audiences } from "@/lib/contact-options";
import JsonLd from "@/components/json-ld";
import { servicesFaqs } from "@/lib/segment-pages";
import { faqSchema, pageMetadata } from "@/lib/seo";
import styles from "../marketing-layout.module.css";

export const metadata = pageMetadata({
  title: "3D Product Modeling, CAD to GLB and USDZ Services",
  description: "3D product modeling for ecommerce, CAD to GLB and USDZ preparation, and specialized 3D production for brands, agencies, manufacturers and developers.",
  path: "/services",
});

const teamLinkLabels: Record<string, string> = {
  brands: "3D product modeling for online stores",
  agencies: "See services for agencies",
  manufacturers: "See services for manufacturers",
  developers: "See services for developers",
};

export default function ServicesPage() {
  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <header className={styles.salesIntro}>
        <h1 {...reveal("heading", 0, true)}>3D product modeling and asset preparation</h1>
        <p {...reveal("copy", 75, true)}>Get a 3D model shoppers can explore, prepare a file you already have for a new sales channel, or hand off part of your team’s production work.</p>
        <Link {...reveal("action", 135, true)} className={styles.button} href="/contact">Discuss a project</Link>
      </header>
      <section className={styles.section} id="production" aria-labelledby="production-heading">
        <div className={styles.sectionIntro}><h2 {...reveal("heading")} id="production-heading">Choose the help you need</h2></div>
        <div className={styles.grid}>
          <article {...reveal("card", 45)} className={styles.card}>
            <p className={styles.salesLabel}>FORM</p>
            <h3>Create a model</h3>
            <p>Help shoppers see the shape and details that still photos can miss. We can work from a suitable sample or review your photos and video first.</p>
          </article>
          <article {...reveal("card", 85)} className={styles.card}>
            <p className={styles.salesLabel}>FORMAT</p>
            <h3>Prepare an asset for delivery</h3>
            <p>Use the work you already have. We review your model or CAD export and prepare it for the storefront, catalog, or viewer where it needs to work.</p>
          </article>
          <article {...reveal("card", 125)} className={styles.card}>
            <p className={styles.salesLabel}>ASSEMBLY</p>
            <h3>Specialized 3D production</h3>
            <p>Know what it will take before committing to production. We’ll discuss how to represent complex materials, shapes, or parts shoppers need to see.</p>
          </article>
        </div>
        <p {...reveal("copy", 60)} className={styles.note}>Not sure what to capture or send? We can help plan photography or scanning, define file requirements, and prepare assets for your storefront or catalog.</p>
      </section>
      <section className={`${styles.section} ${styles.audienceSection}`} data-audience-section="" aria-labelledby="teams-heading">
        <div className={styles.sectionIntro}>
          <p {...reveal("eyebrow")} className={styles.salesLabel}>SERVICES BY TEAM</p>
          <h2 {...reveal("heading", 40)} id="teams-heading">How we can help your team</h2>
        </div>
        <div className={styles.audienceList}>
          {audiences.map(({ id, title, details }, index) => (
            <article
              {...reveal("card", 45 + index * 35)}
              className={styles.audienceRow}
              data-audience-destination=""
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              tabIndex={-1}
            >
              <h3 id={`${id}-title`} data-audience-part="title">{title}</h3>
              <div className={styles.audienceCopy} data-audience-part="copy">
                <p>{details}</p>
                <Link className={`${styles.button} ${styles.buttonSecondary}`} href={`/for/${id}`}>{teamLinkLabels[id]}</Link>
              </div>
            </article>
          ))}
        </div>
        <div {...reveal("action", 80)} className={`${styles.audienceAction} flex-col items-start gap-3`}>
          <p>Don’t see your industry here? Tell us what you’re working on.</p>
          <ServicesContactLink className={styles.button} />
        </div>
      </section>
      <section className={styles.section} id="questions" aria-labelledby="services-questions">
        <JsonLd data={faqSchema(servicesFaqs)} />
        <div className={styles.sectionIntro}><h2 {...reveal("heading")} id="services-questions">Common questions</h2></div>
        <div {...reveal("copy", 60)} className={styles.faqList}>
          {servicesFaqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <ContentMotion />
    </main>
  );
}
