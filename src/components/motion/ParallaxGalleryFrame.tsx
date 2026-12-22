"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface ParallaxGalleryFrameProps {
  children: ReactNode;
  speed?: number;
  scaleFrom?: number;
  className?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Smooth scroll-linked gallery parallax frame.
 * Mutates GPU transform (translate3d + scale) directly via ref inside requestAnimationFrame.
 */
export function ParallaxGalleryFrame({
  children,
  speed = 24,
  scaleFrom = 0.97,
  className = "",
}: ParallaxGalleryFrameProps) {
  const reducedMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    if (reducedMotion) {
      inner.style.transform = "none";
      return;
    }

    const outer = outerRef.current;
    if (!outer) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const rect = outer.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const effectiveSpeed = window.innerWidth < 768 ? speed * 0.45 : speed;

      const elementCenter = rect.top + rect.height * 0.5;
      const viewportCenter = vh * 0.5;
      const travelSpan = vh * 0.5 + rect.height * 0.5;
      const normalized = clamp((elementCenter - viewportCenter) / travelSpan, -1, 1);

      const translateY = normalized * effectiveSpeed;
      const proximity = clamp(1 - Math.abs(normalized), 0, 1);
      const scale = scaleFrom + (1 - scaleFrom) * easeOutCubic(proximity);

      inner.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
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
  }, [reducedMotion, speed, scaleFrom]);

  return (
    <div ref={outerRef} className={`relative ${className}`.trim()}>
      <div
        ref={innerRef}
        className="will-change-transform"
        style={reducedMotion ? { transform: "none" } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
