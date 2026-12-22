"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface RevealOnScrollProps {
  children: ReactNode;
  delayMs?: number;
  yOffset?: number;
  className?: string;
}

/**
 * Once-only IntersectionObserver reveal using GPU-composited transform and opacity
 * with Apple's smooth ease-out deceleration curve cubic-bezier(0.22, 1, 0.36, 1).
 */
export function RevealOnScroll({
  children,
  delayMs = 0,
  yOffset = 24,
  className = "",
}: RevealOnScrollProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;

    const el = containerRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(() => setIsVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(el);
            break;
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  const shown = reducedMotion || isVisible;

  return (
    <div
      ref={containerRef}
      className={className}
      style={
        reducedMotion
          ? { opacity: 1, transform: "none" }
          : {
              opacity: shown ? 1 : 0,
              transform: shown
                ? "translate3d(0, 0, 0)"
                : `translate3d(0, ${yOffset}px, 0)`,
              transitionProperty: "opacity, transform",
              transitionDuration: "650ms",
              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              transitionDelay: `${delayMs}ms`,
              willChange: shown ? "auto" : "opacity, transform",
            }
      }
    >
      {children}
    </div>
  );
}
