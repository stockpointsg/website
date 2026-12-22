"use client";

import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface KineticTextRevealProps {
  text: string;
  highlightWords?: ReadonlyArray<string>;
  tone?: "light" | "dark";
  eyebrow?: string;
  className?: string;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function normalizeToken(word: string): string {
  return word
    .toLowerCase()
    .replace(/^[^a-z0-9$%]+|[^a-z0-9$%]+$/gi, "");
}

/**
 * Apple keynote scroll-scrubbed word-by-word luminance reveal.
 * Mutates word opacities directly via DOM refs in requestAnimationFrame for 60fps smoothness.
 */
export function KineticTextReveal({
  text,
  highlightWords = [],
  tone = "light",
  eyebrow,
  className = "",
}: KineticTextRevealProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const words = useMemo(() => text.trim().split(/\s+/).filter(Boolean), [text]);

  const highlightSet = useMemo(() => {
    const normalized = new Set<string>();
    for (const entry of highlightWords) {
      for (const token of entry.trim().split(/\s+/)) {
        const clean = normalizeToken(token);
        if (clean) normalized.add(clean);
      }
    }
    return normalized;
  }, [highlightWords]);

  useEffect(() => {
    const spans = wordRefs.current;

    if (reducedMotion) {
      for (let i = 0; i < words.length; i += 1) {
        const span = spans[i];
        if (span) span.style.opacity = "1";
      }
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      const startY = vh * 0.88;
      const endY = vh * 0.28;
      const spanRange = Math.max(1, startY - endY);
      const progress = clamp01((startY - rect.top) / spanRange);

      const total = words.length || 1;
      const windowWidth = 0.28;
      const staggerSpan = 1 - windowWidth;

      for (let i = 0; i < words.length; i += 1) {
        const span = spans[i];
        if (!span) continue;

        const wordStart = total > 1 ? (i / (total - 1)) * staggerSpan : 0;
        const wordProgress = clamp01((progress - wordStart) / windowWidth);
        const opacity = 0.18 + wordProgress * 0.82;
        span.style.opacity = opacity.toFixed(3);
      }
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
  }, [reducedMotion, words]);

  const isDark = tone === "dark";
  const baseInkClass = isDark ? "text-[#ffffff]" : "text-[#1d1d1f]";
  const accentClass = isDark ? "text-[#2997ff]" : "text-[#0066cc]";

  return (
    <div ref={containerRef} className={className}>
      {eyebrow ? (
        <p
          className={`mb-4 text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] ${accentClass}`}
        >
          {eyebrow}
        </p>
      ) : null}
      <p
        className={`text-[28px] font-semibold leading-[1.14] tracking-[-0.024em] sm:text-[36px] lg:text-[48px] lg:leading-[1.1] ${baseInkClass}`}
      >
        {words.map((word, index) => {
          const isHighlighted = highlightSet.has(normalizeToken(word));
          return (
            <span
              key={`${word}-${index}`}
              ref={(el) => {
                wordRefs.current[index] = el;
              }}
              className={`inline-block will-change-[opacity] ${
                isHighlighted ? accentClass : ""
              }`}
              style={{ opacity: reducedMotion ? 1 : 0.18 }}
            >
              {word}
              {index < words.length - 1 ? "\u00A0" : ""}
            </span>
          );
        })}
      </p>
    </div>
  );
}
