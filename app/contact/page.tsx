import ContactForm from "@/components/contact-form";
import ContentMotion from "@/components/motion/content-motion";
import { contentMotionRoot, reveal } from "@/components/motion/reveal-props";
import { audiences, contactEmail } from "@/lib/contact-options";
import { pageMetadata } from "@/lib/seo";
import styles from "../marketing-layout.module.css";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Tell TopoStitch about your product, 3D assets, or production needs.",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const selected = audiences.find(({ id }) => id === category)?.id ?? "";
  return (
    <main id="main-content" className={`${styles.page} ${contentMotionRoot}`}>
      <div className={styles.requestLayout}>
        <header className={styles.requestIntro}>
          <h1 {...reveal("heading", 0, true)}>Tell us about your project</h1>
          <p {...reveal("copy", 65, true)}>Tell us what you sell, what shoppers need to see, and where the model will go. A short description is enough, even if you don’t have 3D files. We’ll reply by email to discuss what you can use and what you might need next.</p>
          <a {...reveal("action", 125, true)} href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </header>
        <div>
          <noscript><p>Enable JavaScript to use the form, or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> directly.</p></noscript>
          <ContactForm initialCategory={selected} />
        </div>
      </div>
      <ContentMotion />
    </main>
  );
}
