import type { CSSProperties } from "react";
import styles from "./content-motion.module.css";

export const contentMotionRoot = styles.root;

type RevealKind = "eyebrow" | "heading" | "copy" | "action" | "image" | "card";

export function reveal(kind: RevealKind, delay = 0, arrival = false) {
  return {
    "data-content-reveal": kind,
    "data-reveal-state": arrival ? "arrival" : undefined,
    style: { "--reveal-delay": `${delay}ms` } as CSSProperties,
  };
}
