"use client";

import { useInView } from "motion/react";
import { useRef, type ComponentPropsWithoutRef } from "react";
import styles from "./section-reveal.module.css";

export default function SectionReveal({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);
  const entered = useInView(ref, { once: true, amount: "some" });

  return (
    <section
      {...props}
      ref={ref}
      className={className ? `${className} ${styles.sectionReveal}` : styles.sectionReveal}
      data-section-reveal={entered ? "entered" : "pending"}
    >
      {children}
    </section>
  );
}
