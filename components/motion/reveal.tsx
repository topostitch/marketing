import type { ReactNode } from "react";
import { reveal, type RevealDirection } from "./reveal-props";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds, for compatibility with existing component calls. */
  delay?: number;
  direction?: RevealDirection;
};

/** Layout-preserving adapter for entrances inside a ContentMotion page. */
export default function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
}: RevealProps) {
  return (
    <div className={className} {...reveal("copy", Math.round(delay * 1000), false, direction)}>
      {children}
    </div>
  );
}
