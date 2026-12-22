"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface StickyHeroStageProps {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string; external?: boolean };
  metaNote: string;
  imageSrc: string;
  imageAlt: string;
  captionTitle: string;
  captionSub: string;
  stats: ReadonlyArray<{ value: string; label: string }>;
}

const PHASES = [
  { num: "01", label: "Zero setup cost" },
  { num: "02", label: "6-tray chilled + snack" },
  { num: "03", label: "100% cashless & managed" },
] as const;

const TRAYS = [
  { id: "T1", kind: "snack", title: "Healthier bites", slots: 6, threshold: 0.14 },
  { id: "T2", kind: "snack", title: "Local favourites", slots: 6, threshold: 0.24 },
  { id: "T3", kind: "snack", title: "Protein & classics", slots: 6, threshold: 0.34 },
  { id: "T4", kind: "drink", title: "Chilled cans · 4°C", slots: 6, threshold: 0.44 },
  { id: "T5", kind: "drink", title: "Less-sugar & tea · 4°C", slots: 6, threshold: 0.54 },
  { id: "T6", kind: "drink", title: "Coffee & hydration · 4°C", slots: 6, threshold: 0.64 },
] as const;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function rangeProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Apple keynote scroll-scrubbed dark hero stage (`#000000`).
 * Desktop (lg >= 1024px): sticky 195vh 3-phase choreography driven via passive scroll + rAF refs.
 * Mobile (<1024px) & prefers-reduced-motion: immediate full-visibility flow with zero sticky traps.
 */
export function StickyHeroStage({
  eyebrow,
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  metaNote,
  imageSrc,
  imageAlt,
  captionTitle,
  captionSub,
  stats,
}: StickyHeroStageProps) {
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const phaseBarRef = useRef<HTMLDivElement>(null);
  const trayRefs = useRef<Array<HTMLDivElement | null>>([]);
  const trayFillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cashlessRef = useRef<HTMLDivElement>(null);
  const plugRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [activePhase, setActivePhase] = useState<number>(0);
  const lastPhaseRef = useRef<number>(0);

  useEffect(() => {
    const resetFullVisible = () => {
      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = "none";
        heroCopyRef.current.style.opacity = "1";
      }
      if (stageRef.current) {
        stageRef.current.style.transform = "none";
      }
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = "0";
        scrollCueRef.current.style.transform = "none";
      }
      if (phaseBarRef.current) {
        phaseBarRef.current.style.transform = "scaleX(1)";
      }
      for (let i = 0; i < TRAYS.length; i += 1) {
        const trayEl = trayRefs.current[i];
        const fillEl = trayFillRefs.current[i];
        if (trayEl) {
          trayEl.style.opacity = "1";
          trayEl.style.transform = "none";
        }
        if (fillEl) {
          fillEl.style.transform = "scaleX(1)";
        }
      }
      if (cashlessRef.current) {
        cashlessRef.current.style.opacity = "1";
        cashlessRef.current.style.transform = "none";
      }
      if (plugRef.current) {
        plugRef.current.style.opacity = "1";
        plugRef.current.style.transform = "none";
      }
      for (let i = 0; i < stats.length; i += 1) {
        const statEl = statRefs.current[i];
        if (statEl) {
          statEl.style.opacity = "1";
          statEl.style.transform = "none";
        }
      }
      if (lastPhaseRef.current !== 2) {
        lastPhaseRef.current = 2;
        setActivePhase(2);
      }
    };

    if (reducedMotion) {
      resetFullVisible();
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;

      if (window.innerWidth < 1024) {
        resetFullVisible();
        return;
      }

      const rect = section.getBoundingClientRect();
      const stickyOffset = 52;
      const stickyHeight = Math.max(1, window.innerHeight - stickyOffset);
      const scrollTravel = Math.max(1, section.offsetHeight - stickyHeight);
      const progress = clamp01((stickyOffset - rect.top) / scrollTravel);

      // Phase 1 (0 -> 0.45): Headline & CTAs gently scale and lift
      const p1 = easeOutCubic(rangeProgress(progress, 0, 0.45));
      if (heroCopyRef.current) {
        const copyScale = 1 - p1 * 0.04;
        const copyY = -p1 * 18;
        heroCopyRef.current.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0) scale(${copyScale.toFixed(4)})`;
      }

      // Phase 2 (0 -> 0.35 elevation, 0.14 -> 0.85 hardware telemetry lighting)
      const pStage = easeOutCubic(rangeProgress(progress, 0, 0.35));
      if (stageRef.current) {
        const stageY = (1 - pStage) * 14;
        const stageScale = 0.975 + pStage * 0.025;
        stageRef.current.style.transform = `translate3d(0, ${stageY.toFixed(2)}px, 0) scale(${stageScale.toFixed(4)})`;
      }

      if (phaseBarRef.current) {
        const barScale = clamp01(0.14 + progress * 0.86);
        phaseBarRef.current.style.transform = `scaleX(${barScale.toFixed(4)})`;
      }

      for (let i = 0; i < TRAYS.length; i += 1) {
        const tray = TRAYS[i];
        const trayEl = trayRefs.current[i];
        const fillEl = trayFillRefs.current[i];
        const pTray = easeOutCubic(
          rangeProgress(progress, tray.threshold, tray.threshold + 0.14)
        );
        if (trayEl) {
          const opacity = 0.34 + pTray * 0.66;
          const y = (1 - pTray) * 4;
          trayEl.style.opacity = opacity.toFixed(3);
          trayEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        }
        if (fillEl) {
          const fillScale = 0.18 + pTray * 0.82;
          fillEl.style.transform = `scaleX(${fillScale.toFixed(4)})`;
        }
      }

      const pCashless = easeOutCubic(rangeProgress(progress, 0.6, 0.78));
      if (cashlessRef.current) {
        cashlessRef.current.style.opacity = (0.36 + pCashless * 0.64).toFixed(3);
        cashlessRef.current.style.transform = `translate3d(0, ${((1 - pCashless) * 5).toFixed(2)}px, 0)`;
      }

      const pPlug = easeOutCubic(rangeProgress(progress, 0.7, 0.86));
      if (plugRef.current) {
        plugRef.current.style.opacity = (0.36 + pPlug * 0.64).toFixed(3);
        plugRef.current.style.transform = `translate3d(0, ${((1 - pPlug) * 5).toFixed(2)}px, 0)`;
      }

      // Phase 3 (0.52 -> 0.96): Staggered 4-stat illumination along the bottom rail
      for (let i = 0; i < stats.length; i += 1) {
        const statEl = statRefs.current[i];
        if (!statEl) continue;
        const start = 0.52 + i * 0.08;
        const end = Math.min(0.98, start + 0.18);
        const pStat = easeOutCubic(rangeProgress(progress, start, end));
        statEl.style.opacity = (0.38 + pStat * 0.62).toFixed(3);
        statEl.style.transform = `translate3d(0, ${((1 - pStat) * 10).toFixed(2)}px, 0)`;
      }

      // Scroll cue fades cleanly once user starts scrolling
      if (scrollCueRef.current) {
        const cueOpacity = clamp01(1 - progress / 0.12);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
        scrollCueRef.current.style.transform = `translate3d(0, ${((1 - cueOpacity) * 8).toFixed(2)}px, 0)`;
      }

      const nextPhase = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      if (nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase;
        setActivePhase(nextPhase);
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
  }, [reducedMotion, stats.length]);

  const headlineLines = headline.split("\n");
  const currentPhase = PHASES[activePhase] ?? PHASES[0];

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`relative bg-[#000000] text-[#ffffff] ${
        reducedMotion ? "" : "lg:min-h-[195vh]"
      }`}
    >
      <div
        className={
          reducedMotion
            ? "relative"
            : "relative lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100vh-52px)] lg:flex-col lg:justify-between lg:overflow-hidden"
        }
      >
        {/* Main Hero Stage */}
        <div className="mx-auto flex w-full max-w-[1200px] flex-1 items-center px-[22px] pb-10 pt-12 sm:pt-16 lg:py-4 xl:py-6">
          <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12 xl:gap-16">
            {/* Phase 1: Editorial Monumental Copy & CTAs */}
            <div ref={heroCopyRef} className="min-w-0 origin-left will-change-transform">
              <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.014em] text-[#2997ff]">
                {eyebrow}
              </p>

              <h1 className="mt-3 text-[34px] font-semibold leading-[1.07] tracking-[-0.024em] text-[#ffffff] sm:text-[48px] lg:text-[56px] xl:text-[64px]">
                {headlineLines.map((line, index) => (
                  <span key={`${line}-${index}`} className="block">
                    {line}
                  </span>
                ))}
              </h1>

              <p className="mt-4 max-w-[520px] text-[17px] font-light leading-[1.47] tracking-[-0.012em] text-[#cccccc] lg:text-[20px] lg:leading-[1.4]">
                {subheadline}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <a
                  href={primaryCta.href}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] font-normal leading-none tracking-[-0.022em] text-[#ffffff] transition-[background-color,transform] duration-150 hover:bg-[#0071e3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:scale-95"
                >
                  {primaryCta.label}
                </a>

                <a
                  href={secondaryCta.href}
                  target={secondaryCta.external ? "_blank" : undefined}
                  rel={secondaryCta.external ? "noopener noreferrer" : undefined}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#2997ff] bg-transparent px-[22px] py-[11px] text-[17px] font-normal leading-none tracking-[-0.022em] text-[#2997ff] transition-[background-color,transform] duration-150 hover:bg-[#2997ff]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:scale-95"
                >
                  {secondaryCta.label}
                </a>
              </div>

              <p className="mt-4 text-[12px] font-normal leading-[1.3] tracking-[-0.01em] text-[#cccccc]/75">
                {metaNote}
              </p>
            </div>

            {/* Phase 2: Product Showcase + 6-Tray Hardware Telemetry Module */}
            <div ref={stageRef} className="min-w-0 will-change-transform">
              <div className="rounded-[18px] border border-white/[0.12] bg-[#1d1d1f] p-4 sm:p-5 lg:p-4">
                {/* Live Scroll-Phase Readout Header */}
                <div className="mb-3.5 flex items-center justify-between gap-3 border-b border-white/[0.12] pb-2.5">
                  <div
                    className="flex min-w-0 items-center gap-2.5"
                    aria-live="polite"
                  >
                    <span className="inline-flex h-6 items-center rounded-full bg-[#272729] px-2.5 text-[12px] font-semibold tabular-nums tracking-[-0.01em] text-[#2997ff]">
                      {currentPhase.num}
                    </span>
                    <span className="truncate text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#ffffff]">
                      {currentPhase.label}
                    </span>
                  </div>

                  <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                    {PHASES.map((phase, idx) => (
                      <span
                        key={phase.num}
                        className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                          idx <= activePhase
                            ? "w-5 bg-[#2997ff]"
                            : "w-2 bg-white/[0.18]"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Inner 2-column hardware showcase: Product Render + 6-Tray Matrix */}
                <div className="grid gap-3.5 sm:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] sm:items-stretch">
                  {/* Product Render Frame (ONLY permitted product shadow in system) */}
                  <figure className="flex flex-col justify-between rounded-[11px] border border-white/[0.12] bg-[#272729] p-3">
                    <div
                      className="overflow-hidden rounded-[18px] bg-[#000000]"
                      style={{
                        boxShadow: "3px 5px 30px 0 rgba(0, 0, 0, 0.22)",
                      }}
                    >
                      <Image
                        src={imageSrc}
                        alt={imageAlt}
                        width={1024}
                        height={1024}
                        priority
                        sizes="(max-width: 640px) 84vw, (max-width: 1024px) 40vw, 240px"
                        className="block aspect-square w-full object-cover"
                      />
                    </div>
                    <figcaption className="mt-2.5 px-0.5">
                      <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] text-[#ffffff]">
                        {captionTitle}
                      </p>
                      <p className="mt-0.5 text-[12px] font-normal leading-[1.3] tracking-[-0.01em] text-[#cccccc]">
                        {captionSub}
                      </p>
                    </figcaption>
                  </figure>

                  {/* 6-Tray Hardware Telemetry Matrix */}
                  <div className="flex flex-col justify-between rounded-[11px] border border-white/[0.12] bg-[#252527] p-3">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-[12px] font-normal tracking-[-0.01em] text-[#cccccc]">
                        <span>6-Tray Architecture</span>
                        <span className="font-semibold text-[#2997ff]">
                          3 Snack · 3 Chilled
                        </span>
                      </div>

                      <div className="space-y-1.5 lg:space-y-1">
                        {TRAYS.map((tray, index) => {
                          const isDrink = tray.kind === "drink";
                          return (
                            <div
                              key={tray.id}
                              ref={(el) => {
                                trayRefs.current[index] = el;
                              }}
                              className="rounded-[8px] border border-white/[0.12] bg-[#1d1d1f] px-2.5 py-1.5 will-change-transform lg:py-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={`text-[11px] font-semibold tabular-nums ${
                                      isDrink ? "text-[#2997ff]" : "text-[#ffffff]"
                                    }`}
                                  >
                                    {tray.id}
                                  </span>
                                  <span className="truncate text-[12px] font-normal text-[#cccccc]">
                                    {tray.title}
                                  </span>
                                </div>
                                <span className="shrink-0 text-[10px] font-normal uppercase tracking-[0.04em] text-[#cccccc]/75">
                                  {isDrink ? "Cold" : "Snack"}
                                </span>
                              </div>
                              <div className="mt-1 h-[3px] w-full overflow-hidden rounded-full bg-white/[0.12]">
                                <div
                                  ref={(el) => {
                                    trayFillRefs.current[index] = el;
                                  }}
                                  className={`h-full w-full origin-left will-change-transform ${
                                    isDrink ? "bg-[#2997ff]" : "bg-[#ffffff]"
                                  }`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cashless Reader + 13A Plug Hardware Badges */}
                    <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/[0.12] pt-2.5">
                      <div
                        ref={cashlessRef}
                        className="rounded-[8px] border border-white/[0.12] bg-[#1d1d1f] px-2.5 py-1.5 will-change-transform"
                      >
                        <div className="flex items-center gap-1.5">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0 text-[#2997ff]"
                          >
                            <rect
                              x="1.5"
                              y="3.5"
                              width="13"
                              height="9"
                              rx="2"
                              stroke="currentColor"
                              strokeWidth="1.4"
                            />
                            <path
                              d="M1.5 6.5H14.5"
                              stroke="currentColor"
                              strokeWidth="1.4"
                            />
                          </svg>
                          <span className="text-[12px] font-semibold text-[#ffffff]">
                            Cashless
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-normal leading-[1.25] text-[#cccccc]">
                          PayNow · Cards · Wallets
                        </p>
                      </div>

                      <div
                        ref={plugRef}
                        className="rounded-[8px] border border-white/[0.12] bg-[#1d1d1f] px-2.5 py-1.5 will-change-transform"
                      >
                        <div className="flex items-center gap-1.5">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                            className="shrink-0 text-[#2997ff]"
                          >
                            <rect
                              x="2"
                              y="2"
                              width="12"
                              height="12"
                              rx="2.5"
                              stroke="currentColor"
                              strokeWidth="1.4"
                            />
                            <path
                              d="M8 5V7M5.5 9.5H7M9 9.5H10.5"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="text-[12px] font-semibold text-[#ffffff]">
                            13A Plug
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] font-normal leading-[1.25] text-[#cccccc]">
                          Standard SG socket
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hairline Scrub Progress Rail inside Stage */}
                <div className="mt-3.5 h-[2px] w-full overflow-hidden bg-white/[0.12]">
                  <div
                    ref={phaseBarRef}
                    className="h-full w-full origin-left bg-[#2997ff] will-change-transform"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Phase 3: 4-Stat Strip + Desktop Scroll Cue */}
        <div className="border-t border-white/[0.12] bg-[#000000]">
          <div className="mx-auto max-w-[1200px] px-[22px] py-5 lg:pb-14 lg:pt-3.5">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  ref={(el) => {
                    statRefs.current[index] = el;
                  }}
                  className="min-w-0 will-change-transform"
                >
                  <dt className="text-[12px] font-normal leading-[1.3] tracking-[-0.01em] text-[#cccccc]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-[24px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#ffffff] sm:text-[26px]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            {!reducedMotion ? (
              <div
                ref={scrollCueRef}
                aria-hidden="true"
                className="mt-2 hidden items-center justify-center gap-1.5 text-[12px] font-normal tracking-[-0.01em] text-[#cccccc]/75 will-change-transform lg:flex"
              >
                <span>Scroll to explore</span>
                <span aria-hidden="true">↓</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
