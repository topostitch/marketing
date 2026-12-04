"use client";

import { inView } from "motion/react";
import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import styles from "./section-reveal.module.css";

export default function SectionReveal({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = ref.current;
    if (!section) return;

    // Leave server-rendered content visible. Only arm sections that have not reached the fold.
    // This also prevents a flash on deep links or after the browser restores the scroll position.
    const first = section.firstElementChild;
    if (!window.IntersectionObserver ||
        !first ||
        first.getBoundingClientRect().top < window.innerHeight) {
      section.dataset.sectionReveal = "visible";
      return;
    }

    section.dataset.sectionReveal = "pending";
    // Start just before the first visible content crosses the fold, not deeper in the section.
    return inView(first, () => {
      section.dataset.sectionReveal = "entered";
    }, { margin: "0px 0px 24px 0px" });
  }, []);

  return (
    <section
      {...props}
      ref={ref}
      className={className ? `${className} ${styles.sectionReveal}` : styles.sectionReveal}
      data-section-reveal="idle"
    >
      {children}
    </section>
  );
}
