import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "@/app/blog/blog.module.css";

function SmartLink({ href = "", ...props }: ComponentPropsWithoutRef<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return <Link href={href} {...props} />;
  }
  if (href.startsWith("mailto:")) return <a href={href} {...props} />;
  return <a href={href} target="_blank" rel="noreferrer" {...props} />;
}

function Table(props: ComponentPropsWithoutRef<"table">) {
  return (
    <div className={styles.tableWrap}>
      <table {...props} />
    </div>
  );
}

/** Highlighted aside. Usage in MDX: <Callout title="Tip">...</Callout> */
function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className={styles.callout}>
      {title && <strong>{title}</strong>}
      {children}
    </aside>
  );
}

export const mdxComponents = { a: SmartLink, table: Table, Callout };
