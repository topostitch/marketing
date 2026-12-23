import { AnalyticsPrivacyControl } from "@/components/analytics-privacy-control";
import { pageMetadata } from "@/lib/seo";
import styles from "../marketing-layout.module.css";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "How TopoStitch handles information you share through this website.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main id="main-content" className={styles.page}>
      <article className={styles.editorial}>
        <header className={styles.editorialHeader}>
          <h1>Privacy notice</h1>
        </header>
        <section>
          <h2>Information you share</h2>
          <p>TopoStitch LLC uses your name, email address, inquiry category, project description, and any company or website information you provide to respond and discuss your project. Please keep confidential files and sensitive personal information out of the contact form.</p>
        </section>
        <section>
          <h2>How the site handles your inquiry</h2>
          <p>Vercel hosts the site, Airtable stores contact and project details so we can manage your inquiry, and Resend delivers inquiries to our business inbox. We retain inquiry records and correspondence as needed to respond, manage the business relationship, and meet applicable obligations. We do not sell inquiry information.</p>
        </section>
        <section>
          <h2>Optional email updates</h2>
          <p>If you sign up for updates, we store your email address and a record of your signup in Airtable to manage the mailing list. Sending a project inquiry does not sign you up. To stop receiving updates, use the unsubscribe link in an update or contact us at the address below.</p>
        </section>
        <section id="analytics">
          <h2>Website analytics</h2>
          <p>We use PostHog to count page visits, understand where visits come from, and count completed inquiries and email signups. We do not send form contents to PostHog, use tracking cookies for analytics, or record browsing sessions. Referral labels and the first published article visited may be kept in the browser tab during your visit so we can understand where inquiries came from. The site honors Global Privacy Control and Do Not Track browser signals for analytics.</p>
          <AnalyticsPrivacyControl />
        </section>
        <section>
          <h2>Questions and requests</h2>
          <p>Email <a href="mailto:info@topostitch.dev">info@topostitch.dev</a> to ask about, correct, or request deletion of your information.</p>
        </section>
      </article>
    </main>
  );
}
