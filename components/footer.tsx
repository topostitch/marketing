import Link from "next/link";
import Image from "next/image";
import FooterUpdatesForm from "@/components/footer-updates-form";
import styles from "@/app/marketing-layout.module.css";

export default function Footer() {
  return (
    <footer className={styles.siteFooter}>
      <div className={styles.footerInner}>
        <section className={styles.footerSignup} aria-labelledby="footer-updates-heading">
          <div>
            <h2 id="footer-updates-heading">Get TopoStitch updates</h2>
            <p>Occasional updates on new 3D examples, services, and pilot openings.</p>
          </div>
          <FooterUpdatesForm />
        </section>
        <div className={styles.footerBar}>
          <div className={styles.footerIdentity}>
            <Link href="/" aria-label="TopoStitch home">
              <Image src="/brand/topostitch-mark-dark.svg" alt="" width={145} height={27} />
            </Link>
            <p>TopoStitch LLC · Richmond, Virginia</p>
          </div>
          <nav aria-label="Services by team">
            <Link href="/for/brands">For brands</Link>
            <Link href="/for/agencies">For agencies</Link>
            <Link href="/for/manufacturers">For manufacturers</Link>
            <Link href="/for/developers">For developers</Link>
          </nav>
          <nav aria-label="Footer navigation">
            <Link href="/services">Services</Link>
            <Link href="/about">About</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
