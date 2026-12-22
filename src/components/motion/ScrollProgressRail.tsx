"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface ScrollProgressRailProps {
  className?: string;
}

/**
 * Fixed 2px Focus Blue (#0071e3) scroll progress hairline across the top of the viewport.
 * Driven via passive scroll listener + requestAnimationFrame + GPU scaleX on a ref.
 */
export function ScrollProgressRail({ className = "" }: ScrollProgressRailProps) {
  const reducedMotion = useReducedMotion();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const bar = barRef.current;
    if (!bar) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
      bar.style.opacity = progress > 0.002 ? "1" : "0";
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] ${className}`.trim()}
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[#0071e3] will-change-transform"
        style={{
          transform: "scaleX(0)",
          opacity: 0,
        }}
      />
    </div>
  );
}
