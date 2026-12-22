"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface ScrollScrubTimelineProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  steps: ReadonlyArray<{ title: string; body: string }>;
  tone?: "dark" | "light";
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function formatStepNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

interface StageGraphicProps {
  activeIndex: number;
  isDark: boolean;
}

/**
 * Flat geometric Apple architectural schematic for each rollout step.
 * Zero gradients, zero drop-shadows — pure vector strokes & solid fills.
 */
function StepArchitecturalStage({ activeIndex, isDark }: StageGraphicProps) {
  const accent = isDark ? "#2997ff" : "#0066cc";
  const ink = isDark ? "#ffffff" : "#1d1d1f";
  const muted = isDark ? "#cccccc" : "#7a7a7a";
  const surface = isDark ? "#1d1d1f" : "#ffffff";
  const subSurface = isDark ? "#272729" : "#f5f5f7";
  const hairline = isDark ? "rgba(255,255,255,0.14)" : "#e0e0e0";

  const visualIndex = activeIndex % 4;

  return (
    <div
      className={`relative mt-6 overflow-hidden rounded-[18px] border p-5 ${
        isDark
          ? "border-white/[0.12] bg-[#1d1d1f]"
          : "border-[#e0e0e0] bg-[#f5f5f7]"
      }`}
    >
      <div className="mb-3 flex items-center justify-between text-[12px] font-normal tracking-[-0.01em]">
        <span className={isDark ? "text-[#cccccc]" : "text-[#7a7a7a]"}>
          Rollout blueprint
        </span>
        <span
          className={`font-semibold tabular-nums ${
            isDark ? "text-[#2997ff]" : "text-[#0066cc]"
          }`}
        >
          Stage {formatStepNumber(activeIndex)}
        </span>
      </div>

      <div className="relative h-[188px] w-full">
        {/* 01 Chat: Minimal geometric dialogue & pulse nodes */}
        <div
          aria-hidden={visualIndex !== 0}
          className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visualIndex === 0
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <svg
            viewBox="0 0 360 188"
            className="h-full w-full"
            fill="none"
            role="img"
            aria-label="Step 1 chat consultation schematic"
          >
            <rect
              x="12"
              y="14"
              width="216"
              height="44"
              rx="14"
              fill={subSurface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            <rect x="28" y="28" width="118" height="6" rx="3" fill={ink} />
            <rect x="28" y="40" width="164" height="5" rx="2.5" fill={muted} opacity="0.55" />

            <rect
              x="126"
              y="72"
              width="222"
              height="46"
              rx="14"
              fill={accent}
            />
            <rect x="144" y="87" width="136" height="6" rx="3" fill="#ffffff" />
            <rect x="144" y="99" width="170" height="5" rx="2.5" fill="#ffffff" opacity="0.72" />

            {/* Telemetry tags */}
            <rect
              x="12"
              y="138"
              width="98"
              height="32"
              rx="16"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            <circle cx="30" cy="154" r="4" fill={accent} />
            <text
              x="42"
              y="158"
              fill={ink}
              fontSize="11"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Site type
            </text>

            <rect
              x="122"
              y="138"
              width="102"
              height="32"
              rx="16"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            <circle cx="140" cy="154" r="4" fill={accent} />
            <text
              x="152"
              y="158"
              fill={ink}
              fontSize="11"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Footfall
            </text>

            <rect
              x="236"
              y="138"
              width="112"
              height="32"
              rx="16"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            <circle cx="254" cy="154" r="4" fill={accent} />
            <text
              x="266"
              y="158"
              fill={ink}
              fontSize="11"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Menu mix
            </text>
          </svg>
        </div>

        {/* 02 Site check: 13A floorplan footprint schematic */}
        <div
          aria-hidden={visualIndex !== 1}
          className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visualIndex === 1
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <svg
            viewBox="0 0 360 188"
            className="h-full w-full"
            fill="none"
            role="img"
            aria-label="Step 2 site check footprint and 13A power schematic"
          >
            {/* Floorplan wall & grid lines */}
            <line x1="20" y1="26" x2="340" y2="26" stroke={ink} strokeWidth="2" />
            <line x1="20" y1="70" x2="340" y2="70" stroke={hairline} strokeDasharray="4 4" />
            <line x1="20" y1="118" x2="340" y2="118" stroke={hairline} strokeDasharray="4 4" />
            <line x1="20" y1="166" x2="340" y2="166" stroke={hairline} strokeDasharray="4 4" />

            {/* Machine compact footprint */}
            <rect
              x="64"
              y="40"
              width="124"
              height="96"
              rx="10"
              fill={subSurface}
              stroke={accent}
              strokeWidth="1.8"
            />
            <rect
              x="76"
              y="52"
              width="100"
              height="72"
              rx="6"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            <text
              x="126"
              y="86"
              textAnchor="middle"
              fill={ink}
              fontSize="12"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Compact Bay
            </text>
            <text
              x="126"
              y="104"
              textAnchor="middle"
              fill={muted}
              fontSize="11"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              6-tray footprint
            </text>

            {/* Dimension callout */}
            <line x1="64" y1="152" x2="188" y2="152" stroke={muted} strokeWidth="1.2" />
            <line x1="64" y1="147" x2="64" y2="157" stroke={muted} strokeWidth="1.2" />
            <line x1="188" y1="147" x2="188" y2="157" stroke={muted} strokeWidth="1.2" />
            <text
              x="126"
              y="170"
              textAnchor="middle"
              fill={muted}
              fontSize="11"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Door swing &amp; walkway clear
            </text>

            {/* 13A Power Point Connection */}
            <path
              d="M188 84 H246 V54"
              stroke={accent}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="188" cy="84" r="3.5" fill={accent} />
            <rect
              x="228"
              y="28"
              width="108"
              height="48"
              rx="10"
              fill={surface}
              stroke={accent}
              strokeWidth="1.6"
            />
            <text
              x="282"
              y="50"
              textAnchor="middle"
              fill={accent}
              fontSize="13"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              13A Socket
            </text>
            <text
              x="282"
              y="66"
              textAnchor="middle"
              fill={muted}
              fontSize="10"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Standard SG plug
            </text>
          </svg>
        </div>

        {/* 03 Install: Vending unit placement frame */}
        <div
          aria-hidden={visualIndex !== 2}
          className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visualIndex === 2
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <svg
            viewBox="0 0 360 188"
            className="h-full w-full"
            fill="none"
            role="img"
            aria-label="Step 3 installation elevation schematic"
          >
            {/* Floor datum */}
            <line x1="28" y1="168" x2="332" y2="168" stroke={hairline} strokeWidth="1.5" />

            {/* Vending chassis */}
            <rect
              x="60"
              y="16"
              width="132"
              height="152"
              rx="12"
              fill={subSurface}
              stroke={ink}
              strokeWidth="1.5"
            />
            {/* Glass showcase window with 6 trays */}
            <rect
              x="72"
              y="28"
              width="78"
              height="104"
              rx="6"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />
            {[42, 58, 74].map((y) => (
              <line
                key={`snack-${y}`}
                x1="80"
                y1={y}
                x2="142"
                y2={y}
                stroke={ink}
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
            {[92, 108, 124].map((y) => (
              <line
                key={`drink-${y}`}
                x1="80"
                y1={y}
                x2="142"
                y2={y}
                stroke={accent}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            ))}

            {/* Side cashless terminal */}
            <rect
              x="158"
              y="46"
              width="24"
              height="38"
              rx="5"
              fill={accent}
            />
            <rect x="163" y="54" width="14" height="10" rx="2" fill="#ffffff" />
            <circle cx="170" cy="74" r="3" fill="#ffffff" />

            {/* Delivery bin */}
            <rect
              x="72"
              y="140"
              width="108"
              height="18"
              rx="4"
              fill={surface}
              stroke={hairline}
              strokeWidth="1.2"
            />

            {/* Callout checklist on right */}
            <g>
              <circle cx="222" cy="48" r="4.5" fill={accent} />
              <text
                x="236"
                y="52"
                fill={ink}
                fontSize="12"
                fontWeight="600"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                Delivered &amp; levelled
              </text>

              <circle cx="222" cy="86" r="4.5" fill={accent} />
              <text
                x="236"
                y="90"
                fill={ink}
                fontSize="12"
                fontWeight="600"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                6 trays stocked
              </text>

              <circle cx="222" cy="124" r="4.5" fill={accent} />
              <text
                x="236"
                y="128"
                fill={ink}
                fontSize="12"
                fontWeight="600"
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                Cashless tested
              </text>
            </g>
          </svg>
        </div>

        {/* 04 We manage it: Live telemetry & restock bars */}
        <div
          aria-hidden={visualIndex !== 3}
          className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            visualIndex === 3
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <svg
            viewBox="0 0 360 188"
            className="h-full w-full"
            fill="none"
            role="img"
            aria-label="Step 4 live telemetry and restock management schematic"
          >
            {/* Restock threshold hairline */}
            <line
              x1="20"
              y1="96"
              x2="340"
              y2="96"
              stroke={accent}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text
              x="336"
              y="88"
              textAnchor="end"
              fill={accent}
              fontSize="10"
              fontWeight="600"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              Auto-restock trigger
            </text>

            {/* 6 tray telemetry bars */}
            {[
              { label: "T1", height: 92, active: false },
              { label: "T2", height: 74, active: false },
              { label: "T3", height: 104, active: false },
              { label: "T4", height: 84, active: true },
              { label: "T5", height: 112, active: true },
              { label: "T6", height: 98, active: true },
            ].map((bar, idx) => {
              const x = 32 + idx * 50;
              const y = 148 - bar.height;
              return (
                <g key={bar.label}>
                  <rect
                    x={x}
                    y="28"
                    width="30"
                    height="120"
                    rx="7"
                    fill={subSurface}
                    stroke={hairline}
                    strokeWidth="1"
                  />
                  <rect
                    x={x}
                    y={y}
                    width="30"
                    height={bar.height}
                    rx="7"
                    fill={bar.active ? accent : ink}
                    opacity={bar.active ? "1" : "0.85"}
                  />
                  <text
                    x={x + 15}
                    y="168"
                    textAnchor="middle"
                    fill={muted}
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="system-ui, -apple-system, sans-serif"
                  >
                    {bar.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}

/**
 * Apple sticky split-screen scroll story.
 * Desktop (lg >= 1024px): sticky left editorial column + vertical progress rail + geometric stage,
 * paired with generous right-hand editorial cards that transition smoothly between active & inactive.
 * Mobile (<1024px) & prefers-reduced-motion: clean vertical timeline at full opacity.
 */
export function ScrollScrubTimeline({
  eyebrow,
  title,
  subtitle,
  steps,
  tone = "dark",
}: ScrollScrubTimelineProps) {
  const reducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const lastIndexRef = useRef<number>(0);

  useEffect(() => {
    if (reducedMotion || steps.length === 0) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleY(1)";
      }
      return;
    }

    let rafId: number | null = null;

    const update = () => {
      rafId = null;

      if (window.innerWidth < 1024) {
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = "scaleY(1)";
        }
        return;
      }

      const viewportAnchor = window.innerHeight * 0.45;
      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;

      for (let i = 0; i < steps.length; i += 1) {
        const el = stepRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const dist = Math.abs(center - viewportAnchor);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      if (closestIdx !== lastIndexRef.current) {
        lastIndexRef.current = closestIdx;
        setActiveIndex(closestIdx);
      }

      const firstEl = stepRefs.current[0];
      const lastEl = stepRefs.current[steps.length - 1];
      if (firstEl && lastEl && progressBarRef.current) {
        const firstCenter =
          firstEl.getBoundingClientRect().top + firstEl.offsetHeight * 0.5;
        const lastCenter =
          lastEl.getBoundingClientRect().top + lastEl.offsetHeight * 0.5;
        const span = Math.max(1, lastCenter - firstCenter);
        const progress = clamp01((viewportAnchor - firstCenter) / span);
        const minFill = steps.length > 0 ? 1 / steps.length : 0.25;
        const scaleY = minFill + progress * (1 - minFill);
        progressBarRef.current.style.transform = `scaleY(${scaleY.toFixed(4)})`;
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
  }, [reducedMotion, steps.length]);

  const scrollToStep = (index: number) => {
    const el = stepRefs.current[index];
    if (!el) return;
    el.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  const isDark = tone === "dark";
  const accentText = isDark ? "text-[#2997ff]" : "text-[#0066cc]";
  const accentBg = isDark ? "bg-[#2997ff]" : "bg-[#0066cc]";
  const primaryText = isDark ? "text-[#ffffff]" : "text-[#1d1d1f]";
  const secondaryText = isDark ? "text-[#cccccc]" : "text-[#333333]";
  const mutedText = isDark ? "text-[#cccccc]/70" : "text-[#7a7a7a]";
  const trackBg = isDark ? "bg-white/[0.12]" : "bg-[#e0e0e0]";

  return (
    <div ref={containerRef} className="w-full">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-16 xl:gap-20">
        {/* Left Column: Sticky on desktop, static header on mobile / reduced motion */}
        <div className={reducedMotion ? "" : "lg:sticky lg:top-[112px]"}>
          <p
            className={`text-[14px] font-semibold leading-[1.29] tracking-[-0.016em] ${accentText}`}
          >
            {eyebrow}
          </p>
          <h2
            className={`mt-2 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[40px] ${primaryText}`}
          >
            {title}
          </h2>
          {subtitle ? (
            <p
              className={`mt-3 max-w-[440px] text-[17px] font-normal leading-[1.47] tracking-[-0.022em] ${secondaryText}`}
            >
              {subtitle}
            </p>
          ) : null}

          {/* Desktop Monumental Counter + Vertical Progress Rail + Stage */}
          <div className="mt-8 hidden lg:block">
            <div className="flex items-stretch gap-5">
              {/* Continuous vertical scroll-linked hairline rail */}
              <div
                aria-hidden="true"
                className={`relative w-[2px] shrink-0 overflow-hidden rounded-full ${trackBg}`}
              >
                <div
                  ref={progressBarRef}
                  className={`h-full w-full origin-top will-change-transform ${accentBg}`}
                  style={{
                    transform: reducedMotion
                      ? "scaleY(1)"
                      : `scaleY(${(1 / Math.max(1, steps.length)).toFixed(4)})`,
                  }}
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2.5">
                  <span
                    className={`text-[56px] font-semibold leading-none tabular-nums tracking-[-0.03em] ${primaryText}`}
                  >
                    {formatStepNumber(activeIndex)}
                  </span>
                  <span
                    className={`text-[17px] font-normal tabular-nums ${mutedText}`}
                  >
                    / {formatStepNumber(Math.max(0, steps.length - 1))}
                  </span>
                </div>

                {/* Quick step navigation pills */}
                <nav
                  aria-label="Timeline steps"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {steps.map((step, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={step.title}
                        type="button"
                        onClick={() => scrollToStep(index)}
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-normal tracking-[-0.012em] transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:scale-95 ${
                          isActive
                            ? isDark
                              ? "border-[#2997ff] bg-[#2997ff]/15 font-semibold text-[#ffffff]"
                              : "border-[#0066cc] bg-[#0066cc] font-semibold text-[#ffffff]"
                            : isDark
                              ? "border-white/[0.12] bg-transparent text-[#cccccc] hover:border-white/30"
                              : "border-[#e0e0e0] bg-[#ffffff] text-[#333333] hover:border-[#1d1d1f]/30"
                        }`}
                      >
                        <span className="tabular-nums">
                          {formatStepNumber(index)}
                        </span>
                        <span>{step.title}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            <StepArchitecturalStage activeIndex={activeIndex} isDark={isDark} />
          </div>
        </div>

        {/* Right Column: Editorial Step Cards */}
        <ol className="space-y-5 lg:space-y-8 lg:pb-16">
          {steps.map((step, index) => {
            const isActive = reducedMotion || index === activeIndex;

            const cardClasses = isDark
              ? isActive
                ? "border-[#2997ff]/50 bg-[#1d1d1f]"
                : "border-white/[0.12] bg-[#1d1d1f]"
              : isActive
                ? "border-[#0066cc]/45 bg-[#ffffff]"
                : "border-[#e0e0e0] bg-[#ffffff]";

            const desktopStateClasses = reducedMotion
              ? "opacity-100 scale-100"
              : isActive
                ? "opacity-100 scale-100 lg:opacity-100 lg:scale-100"
                : "opacity-100 scale-100 lg:opacity-35 lg:scale-[0.98]";

            return (
              <li
                key={step.title}
                ref={(el) => {
                  stepRefs.current[index] = el;
                }}
                className={`rounded-[18px] border p-6 transition-[opacity,transform,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:p-8 lg:min-h-[240px] lg:p-10 ${cardClasses} ${desktopStateClasses}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`inline-flex h-8 items-center rounded-full px-3 text-[13px] font-semibold tabular-nums tracking-[-0.01em] ${
                      isDark
                        ? "bg-[#272729] text-[#2997ff]"
                        : "bg-[#f5f5f7] text-[#0066cc]"
                    }`}
                  >
                    {formatStepNumber(index)}
                  </span>
                  <span
                    className={`text-[12px] font-normal tracking-[-0.01em] ${mutedText}`}
                  >
                    Step {index + 1} of {steps.length}
                  </span>
                </div>

                <h3
                  className={`mt-5 text-[24px] font-semibold leading-[1.18] tracking-[-0.02em] sm:text-[28px] ${primaryText}`}
                >
                  {step.title}
                </h3>

                <p
                  className={`mt-3 text-[17px] font-normal leading-[1.47] tracking-[-0.022em] ${secondaryText}`}
                >
                  {step.body}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
