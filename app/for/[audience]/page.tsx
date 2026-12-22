import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import Breadcrumbs from "@/components/breadcrumbs";
import JsonLd from "@/components/json-ld";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSegmentPage, segmentPages } from "@/lib/segment-pages";
import { faqSchema, pageMetadata, serviceSchema } from "@/lib/seo";
import styles from "../../marketing-layout.module.css";

type Params = { params: Promise<{ audience: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return segmentPages.map(({ id }) => ({ audience: id }));
}

export async function generateMetadata({ params }: Params) {
  const { audience } = await params;
  const page = getSegmentPage(audience);
  if (!page) return {};
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/for/${page.id}`,
  });
}

export default async function SegmentPage({ params }: Params) {
  const { audience } = await params;
  const page = getSegmentPage(audience);
  if (!page) notFound();
  const path = `/for/${page.id}`;
  const isBrands = page.id === "brands";
  const projectLabel = isBrands ? "Discuss a one-product pilot" : "Discuss a project";
  const others = segmentPages.filter(({ id }) => id !== page.id);

  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <JsonLd
        data={serviceSchema({
          name: page.metaTitle,
          serviceType: page.serviceType,
          description: page.answer,
          audienceType: page.audienceType,
          path,
        })}
      />
      <JsonLd data={faqSchema(page.faqs)} />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: page.navTitle, path },
        ]}
      />
      <header className={styles.salesIntro}>
        <p {...reveal("eyebrow", 45, true)} className={styles.salesLabel}>{page.eyebrow}</p>
        <h1 {...reveal("heading", 0, true)}>{page.h1}</h1>
        <p {...reveal("copy", 75, true)}>{page.answer}</p>
        <div {...reveal("action", 135, true)} className={styles.actionLinks}>
          <Link className={styles.button} href={`/contact?category=${page.id}`}>{projectLabel}</Link>
          <Link className={`${styles.button} ${styles.buttonSecondary}`} href="#questions">Read common questions</Link>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="send-receive">
        <div className={styles.sectionIntro}>
          <h2 {...reveal("heading")} id="send-receive">What you send and what you get</h2>
        </div>
        <div className={`${styles.grid} ${styles.two}`}>
          <article {...reveal("card", 45)} className={styles.card}>
            <h3>What you can send</h3>
            <ul>{page.send.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
          <article {...reveal("card", 85)} className={styles.card}>
            <h3>What you get</h3>
            <ul>{page.receive.map((item) => <li key={item}>{item}</li>)}</ul>
          </article>
        </div>
      </section>

      {isBrands && (
        <section className={styles.section} aria-labelledby="shopify-pilot">
          <div className={styles.sectionIntro}>
            <h2 {...reveal("heading")} id="shopify-pilot">Start with one Shopify product</h2>
          </div>
          <p {...reveal("copy", 60)} className={styles.note}>
            Say customers keep asking whether a chair will fit under their dining table. We check the model against approved dimensions and finish references, prepare an upload-ready file, and agree on what to verify in your storefront preview: whether the gallery opens the model, it rotates on a phone, and product photos are still easy to find. If AR is in scope, test that separately on a supported device.
          </p>
          <Link className={`${styles.button} ${styles.buttonSecondary}`} href="/blog/shopify-3d-product-models">See how Shopify displays and tests 3D product models</Link>
        </section>
      )}

      <section className={styles.section} aria-labelledby="how-it-works">
        <div className={styles.sectionIntro}>
          <h2 {...reveal("heading")} id="how-it-works">How a project works</h2>
        </div>
        <ol className={`${styles.grid} ${styles.two} ${styles.stepList}`}>
          {page.steps.map(({ title, body }, index) => (
            <li {...reveal("card", 45 + index * 35)} key={title}>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.section} id="questions" aria-labelledby="questions-heading">
        <div className={styles.sectionIntro}>
          <h2 {...reveal("heading")} id="questions-heading">Common questions</h2>
        </div>
        <div {...reveal("copy", 60)} className={styles.faqList}>
          {page.faqs.map(({ question, answer }) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.action}`} aria-labelledby="start-heading">
        <h2 {...reveal("heading")} id="start-heading">Start with one product</h2>
        <p {...reveal("copy", 65)}>Tell us what you’re working on. A short description is enough, even if you don’t have 3D files yet.</p>
        <div {...reveal("action", 115)} className={styles.actionLinks}>
          <Link className={styles.button} href={`/contact?category=${page.id}`}>{projectLabel}</Link>
          <Link className={`${styles.button} ${styles.buttonSecondary}`} href="/about">Meet the founder</Link>
        </div>
      </section>

      <nav className={styles.section} aria-labelledby="other-teams">
        <h2 {...reveal("heading")} id="other-teams">Services for other teams</h2>
        <ul className={styles.teamLinks}>
          {others.map(({ id, metaTitle }) => (
            <li key={id}><Link href={`/for/${id}`}>{metaTitle}</Link></li>
          ))}
        </ul>
      </nav>
      <ContentMotion />
    </main>
  );
}
