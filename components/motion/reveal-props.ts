import type { CSSProperties } from "react";
import styles from "./content-motion.module.css";

export const contentMotionRoot = styles.root;

export type RevealDirection = "up" | "left" | "right" | "none";

type RevealKind = "eyebrow" | "heading" | "copy" | "action" | "image" | "card";

export function reveal(
  kind: RevealKind,
  delay = 0,
  arrival = false,
  direction: RevealDirection = "up",
) {
  return {
    "data-content-reveal": kind,
    "data-reveal-direction": direction === "up" ? undefined : direction,
    "data-reveal-state": arrival ? "arrival" : undefined,
    style: { "--reveal-delay": `${delay}ms` } as CSSProperties,
  };
}
