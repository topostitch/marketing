import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import Link from "next/link";
import { audiences } from "@/lib/contact-options";
import { pageMetadata } from "@/lib/seo";
import styles from "../marketing-layout.module.css";

export const metadata = pageMetadata({
  title: "3D Production and Workflow Services",
  description: "Create product models, prepare existing assets for the web, or get help with your 3D production workflow.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <header className={styles.salesIntro}>
        <h1 {...reveal("heading", 0, true)}>3D product services</h1>
        <p {...reveal("copy", 75, true)}>Get a product model made, prepare a file you already have, or work with us to improve how your team produces and delivers 3D.</p>
        <Link {...reveal("action", 135, true)} className={styles.button} href="/contact">Discuss a project</Link>
      </header>
      <section className={styles.section} id="production" aria-labelledby="production-heading">
        <div className={styles.sectionIntro}><h2 {...reveal("heading")} id="production-heading">Production and workflow support</h2></div>
        <div className={styles.grid}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>Form · Create a model</h3>
            <p>Capture a suitable physical sample or assess your photos and video as source material for a 3D model.</p>
          </article>
          <article {...reveal("card", 85)} className={styles.card}>
            <h3>Format · Prepare an asset for delivery</h3>
            <p>Review an existing model or CAD export and prepare it for the intended storefront, catalog, or viewer.</p>
          </article>
          <article {...reveal("card", 125)} className={styles.card}>
            <h3>Assembly · Specialized 3D production</h3>
            <p>Discuss a production approach for complex materials, geometry, or multiple components.</p>
          </article>
        </div>
        <p {...reveal("copy", 60)} className={styles.note}>Need help with your 3D workflow? We can help plan product photography or scanning, set file requirements, and get assets into your storefront or catalog.</p>
      </section>
      <section className={styles.section} aria-labelledby="teams-heading">
        <div className={styles.sectionIntro}><h2 {...reveal("heading")} id="teams-heading">How we can help your team</h2></div>
        <div className={`${styles.grid} ${styles.two}`}>
          {audiences.map(({ id, title, details }, index) => (
            <article {...reveal("card", 45 + index * 35)} className={styles.card} key={id} id={id}>
              <h3>{title}</h3>
              <p>{details}</p>
              <Link className={`${styles.button} ${styles.buttonSecondary}`} href={`/contact?category=${id}`} aria-label={`Discuss a project for ${title.toLowerCase()}`}>Discuss your project</Link>
            </article>
          ))}
        </div>
      </section>
      <ContentMotion />
    </main>
  );
}
