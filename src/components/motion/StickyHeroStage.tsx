"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";
import {
  VendingMachineCutaway,
  type CutawayFrameState,
  type VendingMachineCutawayHandle,
} from "./VendingMachineCutaway";

export interface StickyHeroStageProps {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string; external?: boolean };
  metaNote: string;
  imageSrc?: string;
  imageAlt?: string;
  captionTitle?: string;
  captionSub?: string;
  stats: ReadonlyArray<{ value: string; label: string }>;
}

const BEAT_CARDS = [
  {
    num: "01",
    title: "Zero setup cost",
    body: "Delivered, installed, and trialled free — only a standard 13A socket needed.",
    targetProgress: 0,
  },
  {
    num: "02",
    title: "6-tray chilled + snack",
    body: "3 trays of healthy snacks above 3 trays of 4°C chilled bottled drinks & cans.",
    targetProgress: 0.5,
  },
  {
    num: "03",
    title: "100% cashless & managed",
    body: "PayNow, cards & mobile wallets — restocked and maintained by our SG team.",
    targetProgress: 0.97,
  },
] as const;

const DAMPING_RATE = 10;
const CONVERGE_EPSILON = 0.00025;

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

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface ChoreographySample {
  frame: CutawayFrameState;
  pointerProgress: number;
}

/**
 * Hero choreography:
 * - 0.00 -> 0.04: closed 3/4 hero beat (ONLY Card 01 visible)
 * - 0.04 -> 0.14: machine turns to a straight frontal view
 * - 0.14 -> 0.40: camera zooms into the frontal snack and drink trays (Card 02 reveals 0.16 -> 0.30)
 * - 0.62 -> 0.76: camera pulls back to the full frontal machine
 * - 0.76 -> 0.82: machine returns to the closed 3/4 view (Card 03 reveals 0.70 -> 0.84)
 * - 0.82 -> 0.96: #2997ff sealed glass polygon, PayNow/NFC beacon & hairline elbow pointer
 */
function computeChoreography(progress: number): ChoreographySample {
  const p = clamp01(progress);

  const turnFrontal = easeInOutCubic(rangeProgress(p, 0.04, 0.14));
  const turnBack = easeInOutCubic(rangeProgress(p, 0.76, 0.82));
  const frontalAmount = turnFrontal * (1 - turnBack);

  const zoomIn = easeInOutCubic(rangeProgress(p, 0.14, 0.4));
  const zoomOut = easeInOutCubic(rangeProgress(p, 0.62, 0.76));
  const zoomAmount = zoomIn * (1 - zoomOut);

  const sealedRim = easeOutCubic(rangeProgress(p, 0.82, 0.93));
  const paymentBeacon = easeOutCubic(rangeProgress(p, 0.84, 0.95));
  const pointerProgress = easeOutCubic(rangeProgress(p, 0.85, 0.96));

  return {
    frame: {
      openAmount: 0,
      hoverDrift: 0,
      interiorGlow: zoomAmount,
      paymentBeacon,
      sealedRim,
      zoomAmount,
      frontalAmount,
    },
    pointerProgress,
  };
}

/**
 * Pure-black `#000000` Apple keynote hero stage with a pinned 2-layer 3/4 studio cutaway:
 * - Desktop (`>=1024px`, motion enabled): left copy, right machine + cards, and bottom 4-stat bar stay pinned across `280vh`.
 * - Mobile (`<1024px`, motion enabled): editorial intro scrolls naturally above a dedicated `260vh` sticky track that pins the machine + appearing message cards cleanly inside `calc(100svh - 52px)`.
 * - Messages 01 -> 02 -> 03 genuinely appear one by one from `opacity: 0` as the user scrolls.
 * - `prefers-reduced-motion: reduce`: zero sticky runways, all 3 cards visible, instant click-to-inspect states.
 */
export function StickyHeroStage({
  eyebrow,
  headline,
  subheadline,
  primaryCta,
  secondaryCta,
  metaNote,
  stats,
}: StickyHeroStageProps) {
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const cutawayRef = useRef<VendingMachineCutawayHandle>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const card3AnchorRef = useRef<HTMLSpanElement>(null);
  const phaseBarRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // SVG payment hairline pointer refs (measured on un-transformed wrapper anchor so zero reflow during scroll)
  const pointerGroupRef = useRef<SVGGElement>(null);
  const pointerPathRef = useRef<SVGPathElement>(null);
  const pointerStartGlowRef = useRef<SVGCircleElement>(null);
  const pointerStartDotRef = useRef<SVGCircleElement>(null);
  const pointerEndDotRef = useRef<SVGCircleElement>(null);
  const pointerLengthRef = useRef<number>(0);
  const pointerProgressRef = useRef<number>(0);
  const pointerNeedsMeasureRef = useRef<boolean>(true);

  // Unified rAF damping state refs
  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const hasPaintedRef = useRef<boolean>(false);
  const isClosedRef = useRef<boolean>(true);

  const [activePhase, setActivePhase] = useState<number>(0);
  const [manualPhase, setManualPhase] = useState<number | null>(null);

  const lastPhaseRef = useRef<number>(0);
  const manualPhaseRef = useRef<number | null>(null);
  const reducedMotionRef = useRef<boolean>(reducedMotion);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const applyPointerStyle = useCallback((progress: number) => {
    const p = clamp01(progress);
    pointerProgressRef.current = p;

    if (pointerGroupRef.current) {
      pointerGroupRef.current.style.opacity = p.toFixed(3);
    }
    if (pointerPathRef.current) {
      const len = pointerLengthRef.current;
      if (len > 0) {
        pointerPathRef.current.style.strokeDasharray = `${len.toFixed(2)}`;
        pointerPathRef.current.style.strokeDashoffset = (len * (1 - p)).toFixed(2);
      }
    }
    if (pointerEndDotRef.current) {
      const dotOpacity = clamp01((p - 0.72) / 0.28);
      pointerEndDotRef.current.style.opacity = dotOpacity.toFixed(3);
    }
  }, []);

  const measurePointer = useCallback(() => {
    const stageEl = stageContainerRef.current;
    const readerEl = cutawayRef.current?.getPaymentAnchorElement();
    const card3El = card3AnchorRef.current;
    const pathEl = pointerPathRef.current;

    if (!stageEl || !readerEl || !card3El || !pathEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    if (stageRect.width < 1 || stageRect.height < 1) return;

    const readerRect = readerEl.getBoundingClientRect();
    const card3Rect = card3El.getBoundingClientRect();

    const x1 = readerRect.left + readerRect.width / 2 - stageRect.left;
    const y1 = readerRect.top + readerRect.height / 2 - stageRect.top;
    const x2 = card3Rect.left + card3Rect.width / 2 - stageRect.left;
    const y2 = card3Rect.top + card3Rect.height / 2 - stageRect.top;

    if (x2 <= x1 + 6) {
      pathEl.setAttribute("d", "");
      pointerLengthRef.current = 0;
      pointerNeedsMeasureRef.current = false;
      return;
    }

    const dx = x2 - x1;
    const dy = y2 - y1;
    const elbowX = x1 + Math.max(18, dx * 0.56);
    const radius = Math.min(
      10,
      Math.abs(dy) / 2,
      Math.max(0, elbowX - x1),
      Math.max(0, x2 - elbowX)
    );
    const signY = dy >= 0 ? 1 : -1;

    const d =
      Math.abs(dy) < 2 || radius < 1
        ? `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`
        : [
            `M ${x1.toFixed(1)} ${y1.toFixed(1)}`,
            `L ${(elbowX - radius).toFixed(1)} ${y1.toFixed(1)}`,
            `Q ${elbowX.toFixed(1)} ${y1.toFixed(1)} ${elbowX.toFixed(1)} ${(y1 + signY * radius).toFixed(1)}`,
            `L ${elbowX.toFixed(1)} ${(y2 - signY * radius).toFixed(1)}`,
            `Q ${elbowX.toFixed(1)} ${y2.toFixed(1)} ${(elbowX + radius).toFixed(1)} ${y2.toFixed(1)}`,
            `L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          ].join(" ");

    pathEl.setAttribute("d", d);

    const cx1 = x1.toFixed(1);
    const cy1 = y1.toFixed(1);
    const cx2 = x2.toFixed(1);
    const cy2 = y2.toFixed(1);
    if (pointerStartGlowRef.current) {
      pointerStartGlowRef.current.setAttribute("cx", cx1);
      pointerStartGlowRef.current.setAttribute("cy", cy1);
    }
    if (pointerStartDotRef.current) {
      pointerStartDotRef.current.setAttribute("cx", cx1);
      pointerStartDotRef.current.setAttribute("cy", cy1);
    }
    if (pointerEndDotRef.current) {
      pointerEndDotRef.current.setAttribute("cx", cx2);
      pointerEndDotRef.current.setAttribute("cy", cy2);
    }

    try {
      pointerLengthRef.current = pathEl.getTotalLength();
    } catch {
      pointerLengthRef.current = Math.hypot(dx, dy);
    }
    pointerNeedsMeasureRef.current = false;
    applyPointerStyle(pointerProgressRef.current);
  }, [applyPointerStyle]);

  const renderProgress = useCallback(
    (progress: number) => {
      const p = clamp01(progress);
      const isReduced = reducedMotionRef.current;
      const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
      const { frame, pointerProgress } = computeChoreography(p);

      cutawayRef.current?.applyFrame(frame);

      const isClosedNow =
        frame.zoomAmount < 0.01 &&
        frame.openAmount < 0.01 &&
        frame.frontalAmount < 0.01;
      isClosedRef.current = isClosedNow;

      if (isClosedNow && pointerNeedsMeasureRef.current) {
        measurePointer();
      }
      applyPointerStyle(pointerProgress);

      if (phaseBarRef.current) {
        const barScale = clamp01(0.08 + p * 0.92);
        phaseBarRef.current.style.transform = `scaleX(${barScale.toFixed(4)})`;
      }

      if (isReduced) {
        if (heroCopyRef.current) {
          heroCopyRef.current.style.transform = "none";
        }
        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = "0";
        }
        for (let i = 0; i < BEAT_CARDS.length; i += 1) {
          const cardEl = cardRefs.current[i];
          if (!cardEl) continue;
          cardEl.style.opacity = "1";
          cardEl.style.transform = "translate3d(0, 0, 0)";
          cardEl.style.pointerEvents = "auto";
        }
        for (let i = 0; i < stats.length; i += 1) {
          const statEl = statRefs.current[i];
          if (!statEl) continue;
          statEl.style.opacity = "1";
          statEl.style.transform = "none";
        }
        return;
      }

      // Unified one-by-one message reveal (01 immediately visible -> 02 fades in on the tray zoom -> 03 fades in on the pull-back)
      const c0Open = rangeProgress(p, 0.16, 0.28);
      const c0Opacity = 1 - 0.24 * c0Open;

      const c1In = easeOutCubic(rangeProgress(p, 0.16, 0.3));
      const c1Out = rangeProgress(p, 0.72, 0.84);
      const c1Opacity = c1In * (1 - 0.24 * c1Out);
      const c1Y = (1 - c1In) * 16;

      const c2In = easeOutCubic(rangeProgress(p, 0.7, 0.84));
      const c2Opacity = c2In;
      const c2Y = (1 - c2In) * 16;

      const cardStyles = [
        { opacity: c0Opacity, y: 0, interactive: true },
        { opacity: c1Opacity, y: c1Y, interactive: c1In > 0.2 },
        { opacity: c2Opacity, y: c2Y, interactive: c2In > 0.2 },
      ];
      for (let i = 0; i < BEAT_CARDS.length; i += 1) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        cardEl.style.opacity = cardStyles[i].opacity.toFixed(3);
        cardEl.style.transform = `translate3d(0, ${cardStyles[i].y.toFixed(2)}px, 0)`;
        cardEl.style.pointerEvents = cardStyles[i].interactive ? "auto" : "none";
      }

      if (isMobile) {
        if (heroCopyRef.current) {
          heroCopyRef.current.style.transform = "none";
        }
        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = "0";
        }
        for (let i = 0; i < stats.length; i += 1) {
          const statEl = statRefs.current[i];
          if (!statEl) continue;
          statEl.style.opacity = "1";
          statEl.style.transform = "none";
        }
      } else {
        if (heroCopyRef.current) {
          const copyY = -p * 10;
          heroCopyRef.current.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0)`;
        }
        for (let i = 0; i < stats.length; i += 1) {
          const statEl = statRefs.current[i];
          if (!statEl) continue;
          const start = 0.12 + i * 0.16;
          const end = Math.min(0.88, start + 0.24);
          const pStat = easeOutCubic(rangeProgress(p, start, end));
          statEl.style.opacity = (0.55 + pStat * 0.45).toFixed(3);
          statEl.style.transform = `translate3d(0, ${((1 - pStat) * 4).toFixed(2)}px, 0)`;
        }
        if (scrollCueRef.current) {
          const cueOpacity = clamp01(1 - p / 0.1);
          scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
          scrollCueRef.current.style.transform = `translate3d(0, ${((1 - cueOpacity) * 6).toFixed(2)}px, 0)`;
        }
      }

      const nextPhase = p < 0.18 ? 0 : p < 0.72 ? 1 : 2;
      if (nextPhase !== lastPhaseRef.current) {
        lastPhaseRef.current = nextPhase;
        setActivePhase(nextPhase);
      }
    },
    [applyPointerStyle, measurePointer, stats.length]
  );

  const ensureAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;
    lastFrameTimeRef.current = 0;

    const tick = (now: number) => {
      const target = targetProgressRef.current;

      if (reducedMotionRef.current || !hasPaintedRef.current) {
        currentProgressRef.current = target;
        hasPaintedRef.current = true;
        renderProgress(target);
        rafIdRef.current = null;
        return;
      }

      const dt =
        lastFrameTimeRef.current === 0
          ? 1 / 60
          : Math.min(0.05, Math.max(0.001, (now - lastFrameTimeRef.current) / 1000));
      lastFrameTimeRef.current = now;

      const alpha = 1 - Math.exp(-DAMPING_RATE * dt);
      const next = currentProgressRef.current + (target - currentProgressRef.current) * alpha;

      if (Math.abs(target - next) <= CONVERGE_EPSILON) {
        currentProgressRef.current = target;
        renderProgress(target);
        rafIdRef.current = null;
        return;
      }

      currentProgressRef.current = next;
      renderProgress(next);
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [renderProgress]);

  const readScrollTarget = useCallback((): number => {
    if (reducedMotionRef.current) {
      const idx = manualPhaseRef.current ?? 1;
      return BEAT_CARDS[idx]?.targetProgress ?? 0.5;
    }

    const isMobile = window.innerWidth < 1024;
    const trackEl = isMobile ? mobileTrackRef.current : sectionRef.current;
    if (!trackEl) return 0;

    const rect = trackEl.getBoundingClientRect();
    const stickyOffset = 52;
    const stickyHeight = Math.max(1, window.innerHeight - stickyOffset);
    const scrollTravel = Math.max(1, trackEl.offsetHeight - stickyHeight);
    return clamp01((stickyOffset - rect.top) / scrollTravel);
  }, []);

  useEffect(() => {
    const syncAndKick = () => {
      targetProgressRef.current = readScrollTarget();
      ensureAnimationLoop();
    };

    const onResize = () => {
      if (manualPhaseRef.current !== null && !reducedMotionRef.current) {
        manualPhaseRef.current = null;
        setManualPhase(null);
      }
      pointerNeedsMeasureRef.current = true;
      if (isClosedRef.current) {
        measurePointer();
      }
      syncAndKick();
    };

    const stageEl = stageContainerRef.current;
    const ro =
      typeof ResizeObserver !== "undefined" && stageEl
        ? new ResizeObserver(() => {
            pointerNeedsMeasureRef.current = true;
            if (isClosedRef.current) {
              measurePointer();
            }
          })
        : null;
    if (ro && stageEl) {
      ro.observe(stageEl);
    }

    syncAndKick();
    const settleTimer = window.setTimeout(() => {
      if (isClosedRef.current) {
        measurePointer();
      }
    }, 140);

    window.addEventListener("scroll", syncAndKick, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", syncAndKick);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      window.clearTimeout(settleTimer);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [ensureAnimationLoop, measurePointer, readScrollTarget, reducedMotion]);

  const handleSelectPhase = (index: number) => {
    const beat = BEAT_CARDS[index];
    if (!beat) return;

    if (reducedMotion) {
      manualPhaseRef.current = index;
      setManualPhase(index);
      targetProgressRef.current = beat.targetProgress;
      ensureAnimationLoop();
      return;
    }

    const isMobile = typeof window !== "undefined" && window.innerWidth < 1024;
    const trackEl = isMobile ? mobileTrackRef.current : sectionRef.current;
    if (!trackEl) return;

    const rect = trackEl.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const stickyOffset = 52;
    const stickyHeight = Math.max(1, window.innerHeight - stickyOffset);
    const scrollTravel = Math.max(1, trackEl.offsetHeight - stickyHeight);
    const targetY = trackTop - stickyOffset + beat.targetProgress * scrollTravel;

    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const headlineLines = headline.split("\n");
  const effectivePhase = reducedMotion ? (manualPhase ?? 1) : (manualPhase ?? activePhase);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-x-clip bg-[#000000] text-[#ffffff]"
    >
      {/* Single-DOM Responsive 2-Column Layout: desktop pins both columns; mobile scrolls intro above pinned 260vh machine track */}
      <div
        className={`mx-auto max-w-[1200px] px-[22px] lg:grid lg:grid-cols-[minmax(0,0.76fr)_minmax(0,1.24fr)] lg:gap-8 xl:max-w-[1360px] xl:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] xl:gap-8 ${
          reducedMotion ? "py-10 sm:py-14 lg:py-12" : "lg:min-h-[calc(280vh-108px)]"
        }`}
      >
        {/* Column 1: Editorial Monumental Copy & CTAs (ONE h1) */}
        <div
          className={
            reducedMotion
              ? "pb-8 lg:flex lg:items-center lg:pb-0"
              : "pt-8 pb-5 sm:pt-12 lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100vh-160px)] lg:items-center lg:py-0"
          }
        >
          <div ref={heroCopyRef} className="min-w-0 origin-left will-change-transform">
            <p className="text-[14px] font-semibold leading-[1.29] tracking-[-0.014em] text-[#2997ff]">
              {eyebrow}
            </p>

            <h1 className="mt-3 text-[34px] font-semibold leading-[1.07] tracking-[-0.024em] text-[#ffffff] sm:text-[46px] lg:text-[44px] xl:text-[52px]">
              {headlineLines.map((line, index) => (
                <span key={`${line}-${index}`} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p className="mt-4 max-w-[440px] text-[17px] font-light leading-[1.47] tracking-[-0.012em] text-[#cccccc] lg:text-[19px] lg:leading-[1.42]">
              {subheadline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <a
                href={primaryCta.href}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#0066cc] px-[22px] py-[11px] text-[17px] font-normal leading-none tracking-[-0.022em] text-[#ffffff] transition-[background-color,transform] duration-150 hover:bg-[#0071e3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] active:scale-95"
              >
                {primaryCta.label}
              </a>

              <a
                href={secondaryCta.href}
                target={secondaryCta.external ? "_blank" : undefined}
                rel={secondaryCta.external ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#2997ff] bg-transparent px-[22px] py-[11px] text-[17px] font-normal leading-none tracking-[-0.022em] text-[#2997ff] transition-[background-color,transform] duration-150 hover:bg-[#2997ff]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] active:scale-95"
              >
                {secondaryCta.label}
              </a>
            </div>

            <p className="mt-4 text-[12px] font-normal leading-[1.3] tracking-[-0.01em] text-[#cccccc]/75">
              {metaNote}
            </p>
          </div>
        </div>

        {/* Column 2: Pinned Vending Machine + One-by-One Message Reveal Track */}
        <div
          ref={mobileTrackRef}
          className={reducedMotion ? "relative" : "relative min-h-[260vh] lg:min-h-0"}
        >
          <div
            className={
              reducedMotion
                ? "relative"
                : "sticky top-[52px] flex h-[calc(100svh-52px)] flex-col justify-center py-2 lg:h-[calc(100vh-160px)] lg:py-0"
            }
          >
            <div
              ref={stageContainerRef}
              className="relative grid min-w-0 items-center gap-3 sm:grid-cols-[minmax(0,1.16fr)_minmax(0,0.84fr)] sm:gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.72fr)] xl:gap-5"
            >
              {/* Left Sub-Column: Pinned 3/4 Vending Machine (stays fixed on screen while scrolling) */}
              <div className="relative z-10 min-w-0 overflow-visible">
                <VendingMachineCutaway ref={cutawayRef} />
              </div>

              {/* Right / Below Sub-Column: 3 Message Cards appearing one by one (01 -> 02 -> 03) */}
              <div className="relative z-10 flex min-w-0 flex-col gap-2 sm:gap-3">
                {BEAT_CARDS.map((beat, idx) => {
                  const isActive = effectivePhase === idx;
                  const initialOpacity = reducedMotion || idx === 0 ? 1 : 0;
                  const initialY = reducedMotion || idx === 0 ? 0 : 16;
                  const isClickableInitially = reducedMotion || idx === 0;
                  return (
                    <div key={beat.num} className="relative">
                      {/* Un-transformed anchor wrapper so SVG elbow pointer stays dead-center with zero scroll reflow */}
                      {idx === 2 ? (
                        <span
                          ref={card3AnchorRef}
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-[1px] top-1/2 h-0 w-0 -translate-y-1/2"
                        />
                      ) : null}

                      <button
                        ref={(el) => {
                          cardRefs.current[idx] = el;
                        }}
                        type="button"
                        onClick={() => handleSelectPhase(idx)}
                        aria-pressed={isActive}
                        className={`group relative w-full cursor-pointer rounded-[14px] border px-3.5 py-2.5 text-left transition-[border-color,background-color,box-shadow] duration-300 will-change-[transform,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] sm:px-4 sm:py-3.5 ${
                          isActive
                            ? "border-[#2997ff]/80 bg-[#1d1d1f]/95 shadow-[0_0_24px_rgba(41,151,255,0.12)]"
                            : "border-white/[0.12] bg-[#1d1d1f]/75 hover:border-white/[0.26]"
                        }`}
                        style={{
                          opacity: initialOpacity,
                          transform: `translate3d(0, ${initialY}px, 0)`,
                          pointerEvents: isClickableInitially ? "auto" : "none",
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-5 min-w-[26px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums tracking-[-0.01em] transition-colors duration-300 ${
                              isActive
                                ? "bg-[#2997ff] text-[#000000]"
                                : "bg-[#272729] text-[#2997ff]"
                            }`}
                          >
                            {beat.num}
                          </span>
                          <span className="text-[14px] font-semibold leading-[1.24] tracking-[-0.018em] text-[#ffffff] sm:text-[15px]">
                            {beat.title}
                          </span>
                        </div>
                        <p className="mt-1 text-[12px] font-normal leading-[1.38] tracking-[-0.01em] text-[#cccccc] sm:mt-1.5 sm:text-[13px] sm:leading-[1.42]">
                          {beat.body}
                        </p>
                      </button>
                    </div>
                  );
                })}

                {/* Compact Scrub Progress Rail + Subtle Clickable 01 / 02 / 03 Step Pills */}
                <div className="mt-1 flex items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/[0.12]"
                  >
                    <div
                      ref={phaseBarRef}
                      className="h-full w-full origin-left bg-[#2997ff] will-change-transform"
                      style={{ transform: "scaleX(0.08)" }}
                    />
                  </div>
                  <div
                    role="group"
                    aria-label="Jump to hero message"
                    className="flex shrink-0 items-center gap-1"
                  >
                    {BEAT_CARDS.map((beat, idx) => {
                      const isActive = effectivePhase === idx;
                      return (
                        <button
                          key={`dot-${beat.num}`}
                          type="button"
                          onClick={() => handleSelectPhase(idx)}
                          aria-label={`Jump to ${beat.num} ${beat.title}`}
                          aria-pressed={isActive}
                          className={`inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded-full border px-2 text-[11px] font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] ${
                            isActive
                              ? "border-[#2997ff] bg-[#2997ff]/20 text-[#2997ff]"
                              : "border-white/[0.14] bg-[#1d1d1f]/70 text-[#cccccc]/80 hover:border-white/[0.28]"
                          }`}
                        >
                          {beat.num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Dynamic ResizeObserver-aligned SVG Payment Hairline Pointer (sm+) */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible sm:block"
              >
                <g ref={pointerGroupRef} style={{ opacity: 0 }}>
                  <circle
                    ref={pointerStartGlowRef}
                    r="8"
                    fill="rgba(41,151,255,0.18)"
                  />
                  <path
                    ref={pointerPathRef}
                    fill="none"
                    stroke="#2997ff"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    ref={pointerStartDotRef}
                    r="3.5"
                    fill="#2997ff"
                  />
                  <circle
                    ref={pointerEndDotRef}
                    r="3"
                    fill="#2997ff"
                    style={{ opacity: 0 }}
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 4-Stat Strip + Desktop Scroll Cue (pinned at bottom on desktop, flows below sticky track on mobile) */}
      <div
        className={`border-t border-white/[0.12] bg-[#000000] ${
          reducedMotion ? "relative" : "relative lg:sticky lg:bottom-0 lg:z-20"
        }`}
      >
        <div className="mx-auto max-w-[1200px] px-[22px] py-5 lg:py-3.5">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
            {stats.map((item, index) => (
              <div
                key={item.label}
                ref={(el) => {
                  statRefs.current[index] = el;
                }}
                className="min-w-0 will-change-transform"
                style={{ opacity: reducedMotion ? 1 : 0.55 }}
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
    </section>
  );
}
