"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface FloatingStickyBarProps {
  label: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string; external?: boolean };
  showAfterPx?: number;
}

/**
 * Apple frosted-parchment floating sticky CTA bar.
 * Slides cleanly into view after scrolling past the hero (`showAfterPx`)
 * and automatically hides whenever `#contact` enters the viewport so it never overlaps the form.
 */
export function FloatingStickyBar({
  label,
  primaryCta,
  secondaryCta,
  showAfterPx = 520,
}: FloatingStickyBarProps) {
  const reducedMotion = useReducedMotion();
  const [pastHero, setPastHero] = useState(false);
  const [contactInView, setContactInView] = useState(false);

  const pastHeroRef = useRef(false);

  useEffect(() => {
    let rafId: number | null = null;

    const updateScroll = () => {
      rafId = null;
      const pastThreshold = window.scrollY >= showAfterPx;
      const topEl = document.getElementById("top");
      const pastHeroSection = topEl
        ? topEl.getBoundingClientRect().bottom <= window.innerHeight * 0.65
        : true;
      const isPast = pastThreshold && pastHeroSection;
      if (isPast !== pastHeroRef.current) {
        pastHeroRef.current = isPast;
        setPastHero(isPast);
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    let observer: IntersectionObserver | null = null;
    const contactEl = document.getElementById("contact");

    if (contactEl && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) {
            setContactInView(entry.isIntersecting);
          }
        },
        {
          threshold: 0.04,
          rootMargin: "0px 0px 80px 0px",
        }
      );
      observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [showAfterPx]);

  const isVisible = pastHero && !contactInView;

  return (
    <aside
      aria-label="Quick action bar"
      aria-hidden={!isVisible}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 lg:bottom-5 lg:px-6"
    >
      <div
        className={`mx-auto flex w-full items-center justify-between gap-3 border-t border-black/[0.08] px-4 py-3 lg:max-w-[760px] lg:rounded-full lg:border lg:border-black/[0.08] lg:px-6 lg:py-2.5 ${
          reducedMotion
            ? ""
            : "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        } ${
          isVisible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
        style={{
          backgroundColor: "rgba(245, 245, 247, 0.86)",
          backdropFilter: "saturate(180%) blur(20px)",
          WebkitBackdropFilter: "saturate(180%) blur(20px)",
        }}
      >
        <p className="min-w-0 truncate text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#1d1d1f] sm:text-[15px]">
          {label}
        </p>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {secondaryCta ? (
            <a
              href={secondaryCta.href}
              target={secondaryCta.external ? "_blank" : undefined}
              rel={secondaryCta.external ? "noopener noreferrer" : undefined}
              tabIndex={isVisible ? undefined : -1}
              className="hidden min-h-[44px] items-center justify-center rounded-full border border-[#0066cc] bg-transparent px-4 py-2 text-[14px] font-normal leading-none tracking-[-0.016em] text-[#0066cc] transition-[background-color,transform] duration-150 hover:bg-[#0066cc]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:scale-95 sm:inline-flex"
            >
              {secondaryCta.label}
            </a>
          ) : null}

          <a
            href={primaryCta.href}
            tabIndex={isVisible ? undefined : -1}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0066cc] px-5 py-2 text-[14px] font-normal leading-none tracking-[-0.016em] text-[#ffffff] transition-[background-color,transform] duration-150 hover:bg-[#0071e3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:scale-95 sm:text-[15px]"
          >
            {primaryCta.label}
          </a>
        </div>
      </div>
    </aside>
  );
}
