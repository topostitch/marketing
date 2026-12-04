import SectionReveal from "@/components/motion/section-reveal";
import motionStyles from "@/components/motion/section-reveal.module.css";
import Image from "next/image";
import Link from "next/link";
import { audiences } from "@/lib/contact-options";
import { pageMetadata } from "@/lib/seo";
import styles from "./marketing-layout.module.css";

export const metadata = pageMetadata({
  title: "3D Product Models for Ecommerce",
  description: "TopoStitch creates and prepares 3D product models for online stores, digital catalogs, and augmented reality.",
  path: "/",
});

export default function HomePage() {
  return (
    <main id="main-content" className={styles.page}>
      <section className={`${styles.hero} ${motionStyles.heroReveal}`}>
        <div className={styles.heroCopy}>
          <p className={styles.salesLabel}>FOR PRODUCTS WORTH A CLOSER LOOK.</p>
          <h1>Your products deserve more than pictures.</h1>
          <p>
            TopoStitch creates and prepares 3D product models for online stores,
            digital catalogs, and augmented reality.
          </p>
          <div className={styles.actionLinks}>
            <Link className={styles.button} href="/contact">Discuss a project</Link>
            <Link className={`${styles.button} ${styles.buttonSecondary}`} href="/services">Explore services</Link>
          </div>
        </div>
        <figure className={styles.figure}>
          <Image
            className={styles.heroImage}
            src="/hero_graphic.webp"
            alt="Illustration of a lamp shown in a product viewer and other ecommerce media."
            width={800}
            height={800}
            sizes="(max-width: 850px) 100vw, 650px"
            priority
          />
          <figcaption>
            Illustration of how a product model can be used across ecommerce.
          </figcaption>
        </figure>
      </section>
      <SectionReveal className={styles.section} aria-labelledby="what-we-do" animateIfInitiallyVisible>
        <div className={styles.sectionIntro}>
          <h2 id="what-we-do">From product to usable 3D</h2>
          <p>Send a suitable product sample, share your capture images, or bring an existing 3D file. We’ll review what you have and agree on what the asset needs to do.</p>
          <Link className={`${styles.button} ${styles.buttonSecondary}`} href="/services#production">Learn more about production</Link>
        </div>
      </SectionReveal>
      <SectionReveal className={styles.section} aria-labelledby="who-we-help">
        <div className={styles.sectionIntro}><h2 id="who-we-help">Who we work with</h2></div>
        <div className={`${styles.grid} ${styles.two}`}>
          {audiences.map(({ id, title, summary }) => (
            <article key={id} className={styles.card}>
              <h3>{title}</h3>
              <p>{summary}</p>
              <Link className={`${styles.button} ${styles.buttonSecondary}`} href={`/services#${id}`} aria-label={`Learn more about services for ${title.toLowerCase()}`}>Learn more</Link>
            </article>
          ))}
        </div>
      </SectionReveal>
      <SectionReveal className={`${styles.section} ${styles.action}`}>
        <h2>Start with one product</h2>
        <p>Tell us what you need to show and where customers will see it.</p>
        <div className={styles.actionLinks}>
          <Link className={styles.button} href="/contact">Discuss a project</Link>
          <Link className={`${styles.button} ${styles.buttonSecondary}`} href="/about">Meet the founder</Link>
        </div>
      </SectionReveal>
    </main>
  );
}
