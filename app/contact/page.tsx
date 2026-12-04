import ContactForm from "@/components/contact-form";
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
    <main id="main-content" className={styles.page}>
      <div className={styles.requestLayout}>
        <header className={styles.requestIntro}>
          <h1>Tell us about your project</h1>
          <p>Share what you have, what you need to show, and where the asset needs to work. We’ll reply by email to discuss the next step.</p>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
        </header>
        <div>
          <noscript><p>Enable JavaScript to use the form, or email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> directly.</p></noscript>
          <ContactForm initialCategory={selected} />
        </div>
      </div>
    </main>
  );
}
