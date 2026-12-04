"use client";

import { useLayoutEffect, useRef } from "react";

const entryInset = 48;

export default function ContentMotion() {
  const anchor = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = anchor.current?.closest("main");
    if (!root) return;
    const viewport = window.visualViewport;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rise = parseFloat(getComputedStyle(root).getPropertyValue("--reveal-rise")) || 0;
    const items = [...root.querySelectorAll<HTMLElement>("[data-content-reveal]")];
    const pending = new Set<HTMLElement>();
    const audienceDestinations = [...root.querySelectorAll<HTMLElement>("[data-audience-destination]")];
    let frame = 0;

    // Client-side navigation can restore scroll before the reveal observer runs.
    // Give linked Services rows a separate arrival state without moving scroll.
    function syncAudienceDestination() {
      const id = window.location.hash.slice(1);
      for (const destination of audienceDestinations) {
        destination.toggleAttribute("data-audience-current", destination.id === id);
      }
    }

    if (audienceDestinations.length) syncAudienceDestination();

    function viewportEdges() {
      const top = viewport?.offsetTop ?? 0;
      return { top, bottom: top + (viewport?.height ?? window.innerHeight) };
    }

    const { top, bottom } = viewportEdges();
    const restored = window.scrollY > 0 || Boolean(window.location.hash);
    const visibleOnLoad = items.map((el) => {
      const bounds = el.getBoundingClientRect();
      return { el, visible: bounds.top <= bottom - entryInset, passed: bounds.bottom < top };
    });

    for (const { el, visible, passed } of visibleOnLoad) {
      if (reduced.matches || (restored && (visible || passed))) {
        el.dataset.revealState = "visible";
      } else if (el.dataset.revealState === "arrival") {
        continue; // The hero text starts at first paint, rather than waiting for hydration.
      } else if (visible && !passed) {
        el.dataset.revealState = "entered";
      } else {
        el.dataset.revealState = "pending";
        pending.add(el);
      }
    }

    function revealInView() {
      frame = 0;
      const { top, bottom } = viewportEdges();
      const ready: HTMLElement[] = [];
      for (const el of pending) {
        const bounds = el.getBoundingClientRect();
        // Use the item's resting position, not the temporary offset used for the fade.
        if (bounds.top - rise <= bottom - entryInset && bounds.bottom - rise > top) ready.push(el);
      }
      for (const el of ready) {
        el.dataset.revealState = "entered";
        pending.delete(el);
      }
    }

    function schedule() {
      if (pending.size && !frame) frame = window.requestAnimationFrame(revealInView);
    }

    function showForKeyboard(event: FocusEvent) {
      if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
      const item = event.target.closest<HTMLElement>("[data-content-reveal]");
      if (item) {
        item.dataset.revealState = "visible";
        pending.delete(item);
      }
    }

    function showForReducedMotion() {
      if (!reduced.matches) return;
      for (const el of items) el.dataset.revealState = "visible";
      pending.clear();
    }

    if (audienceDestinations.length) {
      window.addEventListener("hashchange", syncAudienceDestination);
      window.addEventListener("popstate", syncAudienceDestination);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    viewport?.addEventListener("scroll", schedule);
    viewport?.addEventListener("resize", schedule);
    reduced.addEventListener("change", showForReducedMotion);
    root.addEventListener("focusin", showForKeyboard);
    return () => {
      window.cancelAnimationFrame(frame);
      if (audienceDestinations.length) {
        window.removeEventListener("hashchange", syncAudienceDestination);
        window.removeEventListener("popstate", syncAudienceDestination);
      }
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      viewport?.removeEventListener("scroll", schedule);
      viewport?.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", showForReducedMotion);
      root.removeEventListener("focusin", showForKeyboard);
    };
  }, []);

  return <span ref={anchor} hidden />;
}
