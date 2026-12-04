import Link from "next/link";
import Image from "next/image";
import styles from "@/app/marketing-layout.module.css";

export default function Footer() {
  return (
    <footer className={styles.siteFooter}>
      <div className={styles.footerInner}>
        <div className={styles.footerBar}>
          <div className={styles.footerIdentity}>
            <Link href="/" aria-label="TopoStitch home">
              <Image src="/brand/topostitch-mark-dark.svg" alt="" width={145} height={27} />
            </Link>
            <p>TopoStitch LLC · Richmond, Virginia</p>
          </div>
          <nav aria-label="Footer navigation">
            <Link href="/services">Services</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
