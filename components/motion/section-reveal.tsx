"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";
import styles from "./section-reveal.module.css";

const entryInset = 56;

type SectionRevealProps = ComponentPropsWithoutRef<"section"> & {
  animateIfInitiallyVisible?: boolean;
};

export default function SectionReveal({
  children,
  className,
  animateIfInitiallyVisible = false,
  ...props
}: SectionRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = ref.current;
    const first = section?.firstElementChild;
    if (!section || !first) return;

    const viewport = window.visualViewport;
    const viewportTop = () => viewport?.offsetTop ?? 0;
    const viewportBottom = () => viewportTop() + (viewport?.height ?? window.innerHeight);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startScroll = window.scrollY;
    const startWidth = window.innerWidth;

    // Already-visible content must not disappear on history restores or deep links.
    if (reduced.matches || first.getBoundingClientRect().top <= viewportBottom() - entryInset) {
      section.dataset.sectionReveal =
        !reduced.matches && animateIfInitiallyVisible && startScroll === 0 && !window.location.hash
          ? "load"
          : "visible";
      return;
    }

    section.dataset.sectionReveal = "pending";
    let raf = 0;
    const cleanup = () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", showImmediately);
      section.removeEventListener("focusin", showImmediately);
    };
    const showImmediately = () => {
      cleanup();
      section.dataset.sectionReveal = "visible";
    };
    const check = () => {
      raf = 0;
      const bounds = first.getBoundingClientRect();
      if (bounds.top > viewportBottom() - entryInset || bounds.bottom < viewportTop()) return;
      if (window.scrollY <= startScroll) {
        if (window.innerWidth !== startWidth) showImmediately();
        return;
      }
      cleanup();
      section.dataset.sectionReveal = "entered";
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(check);
    };

    // A real scroll, not the mobile toolbar resizing, should start the entrance.
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    reduced.addEventListener("change", showImmediately);
    section.addEventListener("focusin", showImmediately);
    return cleanup;
  }, [animateIfInitiallyVisible]);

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
