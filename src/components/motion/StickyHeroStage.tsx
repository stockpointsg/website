"use client";

import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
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
    pill: "Closed",
    title: "Zero setup cost",
    body: "Delivered, installed, and trialled free — only a standard 13A socket needed.",
    targetProgress: 0.03,
  },
  {
    num: "02",
    pill: "Open trays",
    title: "6-tray chilled + snack",
    body: "3 trays of healthy snacks above 3 trays of 4°C chilled bottled drinks & cans.",
    targetProgress: 0.5,
  },
  {
    num: "03",
    pill: "Cashless",
    title: "100% cashless & managed",
    body: "PayNow, cards & mobile wallets — restocked and maintained by our SG team.",
    targetProgress: 0.95,
  },
] as const;

const DISCRETE_FRAMES: ReadonlyArray<CutawayFrameState> = [
  {
    openAmount: 0,
    orbitDrift: 0,
    snacksFocus: 0,
    drinksFocus: 0,
    paymentBeacon: 0,
    sealedRim: 0,
  },
  {
    openAmount: 1,
    orbitDrift: 0,
    snacksFocus: 0.92,
    drinksFocus: 0.96,
    paymentBeacon: 0,
    sealedRim: 0,
  },
  {
    openAmount: 0,
    orbitDrift: 0,
    snacksFocus: 0,
    drinksFocus: 0,
    paymentBeacon: 1,
    sealedRim: 0.95,
  },
];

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

const OPEN_SEQUENCE_MS = 1800;
const POINT_SETTLE_MS = 420;

function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

function mixFrame(from: CutawayFrameState, to: CutawayFrameState, t: number): CutawayFrameState {
  const eased = easeInOutCubic(clamp01(t));
  return {
    openAmount: lerp(from.openAmount, to.openAmount, eased),
    orbitDrift: lerp(from.orbitDrift, to.orbitDrift, eased),
    snacksFocus: lerp(from.snacksFocus, to.snacksFocus, eased),
    drinksFocus: lerp(from.drinksFocus, to.drinksFocus, eased),
    paymentBeacon: lerp(from.paymentBeacon, to.paymentBeacon, eased),
    sealedRim: lerp(from.sealedRim, to.sealedRim, eased),
  };
}

/** Beat 02 plays as a sequence: cabinet opens, snack trays light, then chilled drink trays. */
function openSequenceFrame(progress: number): CutawayFrameState {
  const t = clamp01(progress);
  return {
    openAmount: easeInOutCubic(rangeProgress(t, 0.06, 0.5)),
    orbitDrift: -0.4 + rangeProgress(t, 0.18, 0.92) * 0.8,
    snacksFocus: easeOutCubic(rangeProgress(t, 0.4, 0.66)) * 0.95,
    drinksFocus: easeOutCubic(rangeProgress(t, 0.6, 0.9)) * 0.96,
    paymentBeacon: 0,
    sealedRim: 0,
  };
}

function openIdleFrame(elapsedMs: number): CutawayFrameState {
  const wave = Math.sin(elapsedMs / 920);
  return {
    openAmount: 1,
    orbitDrift: wave * 0.5,
    snacksFocus: 0.78 + 0.18 * Math.max(0, wave),
    drinksFocus: 0.78 + 0.18 * Math.max(0, -wave),
    paymentBeacon: 0,
    sealedRim: 0,
  };
}

/**
 * Pure-black `#000000` Apple keynote hero stage with a floating CSS 3D vending machine cutaway.
 * - Desktop (`>=1024px`, motion enabled): sticky 280vh 3-beat scroll choreography via passive scroll + rAF refs.
 * - Mobile (`<1024px`, motion enabled): vertical flow with gentle scroll reveal + smooth tap toggle.
 * - `prefers-reduced-motion: reduce`: zero sticky scroll-trap, opens immediately to Beat 02 with instant state toggles.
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
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const cutawayRef = useRef<VendingMachineCutawayHandle>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const card3AnchorRef = useRef<HTMLSpanElement>(null);
  const phaseBarRef = useRef<HTMLDivElement>(null);
  const statRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollCueRef = useRef<HTMLDivElement>(null);

  // SVG payment hairline pointer refs
  const pointerGroupRef = useRef<SVGGElement>(null);
  const pointerPathRef = useRef<SVGPathElement>(null);
  const pointerStartGlowRef = useRef<SVGCircleElement>(null);
  const pointerStartDotRef = useRef<SVGCircleElement>(null);
  const pointerEndDotRef = useRef<SVGCircleElement>(null);
  const pointerLengthRef = useRef<number>(0);
  const pointerProgressRef = useRef<number>(0);
  const wasClosedRef = useRef<boolean>(true);
  const hasPointerMeasuredRef = useRef<boolean>(false);

  const [activePhase, setActivePhase] = useState<number>(0);
  const [manualPhase, setManualPhase] = useState<number | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null);
  const [isMobileView, setIsMobileView] = useState<boolean>(false);

  const lastPhaseRef = useRef<number>(0);
  const manualPhaseRef = useRef<number | null>(null);
  const selectedPhaseRef = useRef<number | null>(null);
  const selectionModeRef = useRef<"hover" | "lock" | null>(null);
  const currentFrameRef = useRef<CutawayFrameState>(DISCRETE_FRAMES[0]);
  const sceneRafRef = useRef<number | null>(null);
  const ignoreScrollUntilRef = useRef<number>(0);
  const scheduleScrollRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    manualPhaseRef.current = manualPhase;
  }, [manualPhase]);

  useEffect(() => {
    selectedPhaseRef.current = selectedPhase;
  }, [selectedPhase]);

  const applyMachineFrame = useCallback((frame: CutawayFrameState) => {
    currentFrameRef.current = frame;
    cutawayRef.current?.applyFrame(frame);
  }, []);

  const stopSceneMotion = useCallback(() => {
    if (sceneRafRef.current !== null) {
      window.cancelAnimationFrame(sceneRafRef.current);
      sceneRafRef.current = null;
    }
  }, []);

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

    // Only build a horizontal/elbow bridge when the two columns sit side-by-side (`sm+`)
    if (x2 <= x1 + 6) {
      pathEl.setAttribute("d", "");
      pointerLengthRef.current = 0;
      hasPointerMeasuredRef.current = false;
      return;
    }

    const dx = x2 - x1;
    const dy = y2 - y1;
    const elbowX = x1 + Math.max(16, dx * 0.42);
    const radius = Math.min(10, Math.abs(dy) / 2, Math.max(0, elbowX - x1), Math.max(0, x2 - elbowX));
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
    hasPointerMeasuredRef.current = true;
    applyPointerStyle(pointerProgressRef.current);
  }, [applyPointerStyle]);

  const applyDiscreteState = useCallback(
    (phase: number, allReadable: boolean) => {
      const clampedPhase = Math.min(2, Math.max(0, phase));
      const frame = DISCRETE_FRAMES[clampedPhase] ?? DISCRETE_FRAMES[1];
      applyMachineFrame(frame);

      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = "none";
      }
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = "0";
      }
      if (phaseBarRef.current) {
        const barScale = clampedPhase === 0 ? 0.33 : clampedPhase === 1 ? 0.66 : 1;
        phaseBarRef.current.style.transform = `scaleX(${barScale.toFixed(3)})`;
      }

      for (let i = 0; i < BEAT_CARDS.length; i += 1) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        const opacity = allReadable ? 1 : i === clampedPhase ? 1 : 0.72;
        cardEl.style.opacity = opacity.toFixed(3);
        cardEl.style.transform = "translate3d(0, 0, 0)";
      }

      for (let i = 0; i < stats.length; i += 1) {
        const statEl = statRefs.current[i];
        if (!statEl) continue;
        statEl.style.opacity = "1";
        statEl.style.transform = "none";
      }

      applyPointerStyle(clampedPhase === 2 ? 1 : 0);
    },
    [applyMachineFrame, applyPointerStyle, stats.length]
  );

  const playPointTwoFlow = useCallback(() => {
    stopSceneMotion();
    const startedAt = performance.now();

    const tick = (now: number) => {
      if (selectedPhaseRef.current !== 1) {
        sceneRafRef.current = null;
        return;
      }
      const elapsed = now - startedAt;
      if (elapsed < OPEN_SEQUENCE_MS) {
        applyMachineFrame(openSequenceFrame(elapsed / OPEN_SEQUENCE_MS));
        sceneRafRef.current = window.requestAnimationFrame(tick);
        return;
      }
      applyMachineFrame(openIdleFrame(elapsed - OPEN_SEQUENCE_MS));
      sceneRafRef.current = window.requestAnimationFrame(tick);
    };

    sceneRafRef.current = window.requestAnimationFrame(tick);
  }, [applyMachineFrame, stopSceneMotion]);

  const settleToPhase = useCallback(
    (phase: number, fromFrame: CutawayFrameState) => {
      stopSceneMotion();
      const target = DISCRETE_FRAMES[phase] ?? DISCRETE_FRAMES[0];
      if (reducedMotion) {
        applyMachineFrame(target);
        return;
      }
      const from = fromFrame;
      const startedAt = performance.now();
      const tick = (now: number) => {
        if (selectedPhaseRef.current !== phase) {
          sceneRafRef.current = null;
          return;
        }
        const t = clamp01((now - startedAt) / POINT_SETTLE_MS);
        applyMachineFrame(mixFrame(from, target, t));
        if (t < 1) {
          sceneRafRef.current = window.requestAnimationFrame(tick);
          return;
        }
        sceneRafRef.current = null;
      };
      sceneRafRef.current = window.requestAnimationFrame(tick);
    },
    [applyMachineFrame, reducedMotion, stopSceneMotion]
  );

  const activatePoint = useCallback(
    (index: number, mode: "hover" | "lock") => {
      const phase = Math.min(2, Math.max(0, index));
      if (selectedPhaseRef.current === phase && selectionModeRef.current === mode && sceneRafRef.current !== null) {
        return;
      }
      if (selectedPhaseRef.current === phase && phase === 1 && sceneRafRef.current !== null) {
        selectionModeRef.current = mode;
        return;
      }

      selectionModeRef.current = mode;
      selectedPhaseRef.current = phase;
      setSelectedPhase(phase);
      setActivePhase(phase);
      lastPhaseRef.current = phase;
      manualPhaseRef.current = phase;
      setManualPhase(phase);

      const fromFrame = currentFrameRef.current;
      applyDiscreteState(phase, reducedMotion);
      if (phase === 1 && !reducedMotion) {
        applyMachineFrame(openSequenceFrame(0));
        playPointTwoFlow();
      } else {
        applyMachineFrame(fromFrame);
        settleToPhase(phase, fromFrame);
      }

      if (phase === 2) {
        applyPointerStyle(0);
        window.requestAnimationFrame(() => {
          measurePointer();
          applyPointerStyle(1);
        });
      }
    },
    [
      applyDiscreteState,
      applyMachineFrame,
      applyPointerStyle,
      measurePointer,
      playPointTwoFlow,
      reducedMotion,
      settleToPhase,
    ]
  );

  const releasePointOverride = useCallback(() => {
    if (selectionModeRef.current === null && selectedPhaseRef.current === null) return;
    stopSceneMotion();
    selectionModeRef.current = null;
    selectedPhaseRef.current = null;
    setSelectedPhase(null);
    manualPhaseRef.current = null;
    setManualPhase(null);
    if (scheduleScrollRef.current) {
      scheduleScrollRef.current();
      return;
    }
    applyDiscreteState(reducedMotion ? 1 : 0, Boolean(reducedMotion));
  }, [applyDiscreteState, reducedMotion, stopSceneMotion]);

  // Main viewport & scroll choreography loop
  useEffect(() => {
    const syncViewportFlag = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobileView(mobile);
      if (!mobile && manualPhaseRef.current !== null && !reducedMotion) {
        manualPhaseRef.current = null;
        setManualPhase(null);
      }
    };

    syncViewportFlag();

    if (reducedMotion) {
      const initialPhase = manualPhaseRef.current ?? 1;
      applyDiscreteState(initialPhase, true);
      const raf = window.requestAnimationFrame(() => {
        if (initialPhase === 2 || !hasPointerMeasuredRef.current) {
          measurePointer();
        }
      });
      const ro =
        typeof ResizeObserver !== "undefined" && stageContainerRef.current
          ? new ResizeObserver(() => {
              if ((manualPhaseRef.current ?? 1) !== 1) {
                measurePointer();
              }
            })
          : null;
      if (ro && stageContainerRef.current) {
        ro.observe(stageContainerRef.current);
      }
      window.addEventListener("resize", syncViewportFlag, { passive: true });
      return () => {
        window.cancelAnimationFrame(raf);
        ro?.disconnect();
        window.removeEventListener("resize", syncViewportFlag);
      };
    }

    const section = sectionRef.current;
    const stageEl = stageContainerRef.current;
    if (!section || !stageEl) return;

    let rafId: number | null = null;
    let pointerSettleTimer: number | null = null;

    const update = () => {
      rafId = null;

      if (selectedPhaseRef.current !== null) {
        return;
      }

      // Mobile (<1024px): non-sticky vertical flow
      if (window.innerWidth < 1024) {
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

        // If user manually tapped a state pill or card, hold that state cleanly
        if (manualPhaseRef.current !== null) {
          applyDiscreteState(manualPhaseRef.current, false);
          return;
        }

        // Gentle viewport-position scrub as user scrolls past the vending machine
        const rect = stageEl.getBoundingClientRect();
        const vh = Math.max(1, window.innerHeight);
        const centerY = rect.top + rect.height / 2;
        const pMobile = clamp01((0.78 * vh - centerY) / (0.58 * vh));

        const openIn = easeInOutCubic(rangeProgress(pMobile, 0.08, 0.36));
        const openOut = easeInOutCubic(rangeProgress(pMobile, 0.68, 0.92));
        const openAmount = openIn * (1 - openOut);
        const orbitDrift = rangeProgress(pMobile, 0.36, 0.68) * 2 - 1;
        const focus = openAmount;
        const beacon = easeOutCubic(rangeProgress(pMobile, 0.8, 0.96));
        const sealedRim = easeOutCubic(rangeProgress(pMobile, 0.8, 0.96));

        applyMachineFrame({
          openAmount,
          orbitDrift,
          snacksFocus: focus * 0.9,
          drinksFocus: focus * 0.95,
          paymentBeacon: beacon,
          sealedRim,
        });

        if (phaseBarRef.current) {
          phaseBarRef.current.style.transform = `scaleX(${clamp01(0.18 + pMobile * 0.82).toFixed(3)})`;
        }

        const nextPhase = pMobile < 0.22 ? 0 : pMobile < 0.78 ? 1 : 2;
        for (let i = 0; i < BEAT_CARDS.length; i += 1) {
          const cardEl = cardRefs.current[i];
          if (!cardEl) continue;
          const opacity = i === nextPhase ? 1 : 0.72;
          cardEl.style.opacity = opacity.toFixed(3);
          cardEl.style.transform = "translate3d(0, 0, 0)";
        }

        const isClosedNow = openAmount < 0.02;
        if (isClosedNow && (!wasClosedRef.current || !hasPointerMeasuredRef.current)) {
          measurePointer();
        }
        wasClosedRef.current = isClosedNow;
        applyPointerStyle(beacon);

        if (nextPhase !== lastPhaseRef.current) {
          lastPhaseRef.current = nextPhase;
          setActivePhase(nextPhase);
        }
        return;
      }

      // Desktop (>=1024px): sticky 280vh 3-beat keynote choreography
      const rect = section.getBoundingClientRect();
      const stickyOffset = 52;
      const stickyHeight = Math.max(1, window.innerHeight - stickyOffset);
      const scrollTravel = Math.max(1, section.offsetHeight - stickyHeight);
      const progress = clamp01((stickyOffset - rect.top) / scrollTravel);

      // Beat timings
      const openUp = easeInOutCubic(rangeProgress(progress, 0.15, 0.34));
      const closeDown = easeInOutCubic(rangeProgress(progress, 0.66, 0.84));
      const openAmount = openUp * (1 - closeDown);

      const orbitDrift =
        progress <= 0.34 ? -1 : progress >= 0.66 ? 1 : rangeProgress(progress, 0.34, 0.66) * 2 - 1;

      const openPresence =
        easeInOutCubic(rangeProgress(progress, 0.2, 0.36)) *
        (1 - easeInOutCubic(rangeProgress(progress, 0.62, 0.78)));
      const snacksWave = 1 - Math.abs(rangeProgress(progress, 0.3, 0.54) * 2 - 1);
      const drinksWave = 1 - Math.abs(rangeProgress(progress, 0.44, 0.68) * 2 - 1);
      const snacksFocus = clamp01(openPresence * (0.72 + 0.28 * snacksWave));
      const drinksFocus = clamp01(openPresence * (0.72 + 0.28 * drinksWave));

      const sealedRim = easeOutCubic(rangeProgress(progress, 0.78, 0.9));
      const paymentBeacon = easeOutCubic(rangeProgress(progress, 0.78, 0.92));
      const pointerProgress = easeOutCubic(rangeProgress(progress, 0.78, 0.92));

      applyMachineFrame({
        openAmount,
        orbitDrift,
        snacksFocus,
        drinksFocus,
        paymentBeacon,
        sealedRim,
      });

      // Subtle copy lift across scroll without fading headline legibility
      if (heroCopyRef.current) {
        const copyY = -progress * 10;
        heroCopyRef.current.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0)`;
      }

      // Hairline scrub progress rail beneath cards
      if (phaseBarRef.current) {
        phaseBarRef.current.style.transform = `scaleX(${clamp01(0.08 + progress * 0.92).toFixed(4)})`;
      }

      // Card choreography: 01 active at 0, 02 rises in Beat 02, 03 rises in Beat 03
      const c0Open = rangeProgress(progress, 0.2, 0.32);
      const c0Close = rangeProgress(progress, 0.7, 0.82);
      const c0Opacity = 1 - 0.2 * c0Open + 0.02 * c0Close;

      const c1In = easeOutCubic(rangeProgress(progress, 0.18, 0.3));
      const c1Out = rangeProgress(progress, 0.7, 0.82);
      const c1Opacity = 0.48 + 0.52 * c1In - 0.18 * c1Out;
      const c1Y = (1 - c1In) * 6;

      const c2In = easeOutCubic(rangeProgress(progress, 0.68, 0.8));
      const c2Opacity = 0.48 + 0.52 * c2In;
      const c2Y = (1 - c2In) * 6;

      const cardStyles = [
        { opacity: c0Opacity, y: 0 },
        { opacity: c1Opacity, y: c1Y },
        { opacity: c2Opacity, y: c2Y },
      ];
      for (let i = 0; i < BEAT_CARDS.length; i += 1) {
        const cardEl = cardRefs.current[i];
        if (!cardEl) continue;
        cardEl.style.opacity = cardStyles[i].opacity.toFixed(3);
        cardEl.style.transform = `translate3d(0, ${cardStyles[i].y.toFixed(2)}px, 0)`;
      }

      // Bottom 4-stat strip smoothly illuminates 0.55 -> 1.0 across 0.15 -> 0.88
      for (let i = 0; i < stats.length; i += 1) {
        const statEl = statRefs.current[i];
        if (!statEl) continue;
        const start = 0.15 + i * 0.16;
        const end = Math.min(0.88, start + 0.25);
        const pStat = easeOutCubic(rangeProgress(progress, start, end));
        statEl.style.opacity = (0.55 + pStat * 0.45).toFixed(3);
        statEl.style.transform = `translate3d(0, ${((1 - pStat) * 4).toFixed(2)}px, 0)`;
      }

      // Scroll cue fades cleanly over 0.00 -> 0.10
      if (scrollCueRef.current) {
        const cueOpacity = clamp01(1 - progress / 0.1);
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
        scrollCueRef.current.style.transform = `translate3d(0, ${((1 - cueOpacity) * 6).toFixed(2)}px, 0)`;
      }

      // Re-measure SVG pointer whenever machine settles closed so anchor locks pixel-exact
      const isClosedNow = openAmount < 0.02;
      if (isClosedNow && (!wasClosedRef.current || !hasPointerMeasuredRef.current)) {
        measurePointer();
      }
      wasClosedRef.current = isClosedNow;
      applyPointerStyle(pointerProgress);

      const nextPhase = progress < 0.24 ? 0 : progress < 0.74 ? 1 : 2;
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
    scheduleScrollRef.current = schedule;

    const onUserScrollIntent = () => {
      if (selectionModeRef.current !== "lock") return;
      if (performance.now() < ignoreScrollUntilRef.current) return;
      releasePointOverride();
    };

    const onResize = () => {
      syncViewportFlag();
      if (wasClosedRef.current) {
        measurePointer();
      } else {
        hasPointerMeasuredRef.current = false;
      }
      schedule();
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (wasClosedRef.current || (window.innerWidth < 1024 && manualPhaseRef.current === 2)) {
              measurePointer();
            } else {
              hasPointerMeasuredRef.current = false;
            }
            schedule();
          })
        : null;
    ro?.observe(stageEl);

    // Measure once right after layout settles when closed at progress=0
    update();
    pointerSettleTimer = window.setTimeout(() => {
      if (wasClosedRef.current) {
        measurePointer();
      }
    }, 120);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("wheel", onUserScrollIntent, { passive: true });
    window.addEventListener("touchmove", onUserScrollIntent, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("wheel", onUserScrollIntent);
      window.removeEventListener("touchmove", onUserScrollIntent);
      window.removeEventListener("resize", onResize);
      scheduleScrollRef.current = null;
      ro?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (pointerSettleTimer !== null) window.clearTimeout(pointerSettleTimer);
      stopSceneMotion();
    };
  }, [applyDiscreteState, applyMachineFrame, applyPointerStyle, measurePointer, reducedMotion, releasePointOverride, stats.length, stopSceneMotion]);

  // Apply discrete state updates whenever user toggles via pill/card on mobile or reducedMotion
  useEffect(() => {
    if (selectedPhase !== null) {
      return;
    }

    if (reducedMotion) {
      const targetPhase = manualPhase ?? 1;
      applyDiscreteState(targetPhase, true);
      if (targetPhase === 2) {
        const raf = window.requestAnimationFrame(() => measurePointer());
        return () => window.cancelAnimationFrame(raf);
      }
      return;
    }

    if (isMobileView && manualPhase !== null) {
      applyDiscreteState(manualPhase, false);
      if (manualPhase === 2) {
        applyPointerStyle(0);
        const timer = window.setTimeout(() => {
          measurePointer();
          applyPointerStyle(1);
        }, 620);
        return () => window.clearTimeout(timer);
      }
    }
  }, [applyDiscreteState, applyPointerStyle, isMobileView, manualPhase, measurePointer, reducedMotion, selectedPhase]);

  const handleSelectPhase = (index: number) => {
    activatePoint(index, "lock");

    if (reducedMotion || (typeof window !== "undefined" && window.innerWidth < 1024)) {
      return;
    }

    const section = sectionRef.current;
    const beat = BEAT_CARDS[index];
    if (!section || !beat) return;

    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + window.scrollY;
    const stickyOffset = 52;
    const stickyHeight = Math.max(1, window.innerHeight - stickyOffset);
    const scrollTravel = Math.max(1, section.offsetHeight - stickyHeight);
    const targetY = sectionTop - stickyOffset + beat.targetProgress * scrollTravel;

    ignoreScrollUntilRef.current = performance.now() + 900;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const handlePointPointerEnter = (index: number, pointerType: string) => {
    if (pointerType !== "mouse" && pointerType !== "pen") return;
    activatePoint(index, "hover");
  };

  const handlePointGroupLeave = (event: PointerEvent<HTMLElement>) => {
    if (selectionModeRef.current !== "hover") return;
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    releasePointOverride();
  };

  const handlePointBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    if (selectionModeRef.current === "hover") return;
    releasePointOverride();
  };

  const headlineLines = headline.split("\n");
  const effectivePhase = selectedPhase ?? (reducedMotion ? (manualPhase ?? 1) : (manualPhase ?? activePhase));
  const interactiveMode = false;

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`relative bg-[#000000] text-[#ffffff] ${
        reducedMotion ? "" : "lg:min-h-[280vh]"
      }`}
    >
      <div
        className={
          reducedMotion
            ? "relative"
            : "relative lg:sticky lg:top-[52px] lg:flex lg:h-[calc(100vh-52px)] lg:flex-col lg:justify-between lg:overflow-x-clip"
        }
      >
        {/* Main Hero Stage */}
        <div className="mx-auto flex w-full max-w-[1200px] flex-1 items-center px-[22px] pb-10 pt-10 sm:pt-14 lg:py-3 xl:py-5">
          <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-8 xl:gap-12">
            {/* Left Column: Editorial Monumental Copy & CTAs */}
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

            {/* Right Stage: Floating 3D Cutaway Vending Machine + 3 Beat Message Cards */}
            <div
              ref={stageContainerRef}
              className="relative min-w-0 grid items-center gap-6 sm:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-7"
            >
              {/* Left Sub-Column: Floating Vending Machine Rig (zero outer card border) */}
              <div className="relative z-10 min-w-0 overflow-visible py-2">
                <VendingMachineCutaway
                  ref={cutawayRef}
                  interactiveMode={interactiveMode}
                />

                {/* Compact 3-state segmented control on mobile (<1024px) & reduced-motion */}
                <div
                  role="group"
                  aria-label="Vending machine view state"
                  onPointerLeave={handlePointGroupLeave}
                  onBlur={handlePointBlur}
                  className={`mt-5 w-full items-center justify-center gap-1.5 ${
                    reducedMotion ? "flex" : "flex lg:hidden"
                  }`}
                >
                  {BEAT_CARDS.map((beat, idx) => {
                    const isActive = effectivePhase === idx;
                    return (
                      <button
                        key={beat.num}
                        type="button"
                        onClick={() => handleSelectPhase(idx)}
                        onPointerEnter={(event) => handlePointPointerEnter(idx, event.pointerType)}
                        onFocus={() => activatePoint(idx, "lock")}
                        data-hero-point={beat.num}
                        aria-pressed={isActive}
                        className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] ${
                          isActive
                            ? "border-[#2997ff] bg-[#2997ff]/15 text-[#ffffff]"
                            : "border-white/[0.14] bg-[#1d1d1f]/70 text-[#cccccc] hover:border-white/[0.28]"
                        }`}
                      >
                        <span className={isActive ? "text-[#2997ff] tabular-nums" : "text-[#cccccc]/70 tabular-nums"}>
                          {beat.num}
                        </span>
                        <span className="whitespace-nowrap">{beat.pill}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Sub-Column: 3 Stacked Clickable Message Cards + Hairline Scrub Rail */}
              <div
                className="relative z-10 flex min-w-0 flex-col gap-3"
                onPointerLeave={handlePointGroupLeave}
                onBlur={handlePointBlur}
              >
                {BEAT_CARDS.map((beat, idx) => {
                  const isActive = effectivePhase === idx;
                  const initialOpacity = idx === 0 ? 1 : 0.48;
                  const initialY = idx === 0 ? 0 : 6;
                  return (
                    <button
                      key={beat.num}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => handleSelectPhase(idx)}
                      onPointerEnter={(event) => handlePointPointerEnter(idx, event.pointerType)}
                      onFocus={() => activatePoint(idx, "lock")}
                      aria-pressed={isActive}
                      data-hero-point={beat.num}
                      className={`group relative w-full cursor-pointer rounded-[14px] border px-4 py-3.5 text-left transition-[border-color,background-color,box-shadow] duration-300 will-change-[transform,opacity] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2997ff] ${
                        isActive
                          ? "border-[#2997ff]/80 bg-[#1d1d1f]/95 shadow-[0_0_24px_rgba(41,151,255,0.12)]"
                          : "border-white/[0.12] bg-[#1d1d1f]/65 hover:border-white/[0.26]"
                      }`}
                      style={{
                        opacity: initialOpacity,
                        transform: `translate3d(0, ${initialY}px, 0)`,
                      }}
                    >
                      {idx === 2 ? (
                        <span
                          ref={card3AnchorRef}
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-[1px] top-1/2 h-0 w-0 -translate-y-1/2"
                        />
                      ) : null}

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-5 min-w-[26px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums tracking-[-0.01em] transition-colors duration-300 ${
                            isActive
                              ? "bg-[#2997ff] text-[#000000]"
                              : "bg-[#272729] text-[#2997ff]"
                          }`}
                        >
                          {beat.num}
                        </span>
                        <span className="text-[15px] font-semibold leading-[1.24] tracking-[-0.018em] text-[#ffffff]">
                          {beat.title}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] font-normal leading-[1.42] tracking-[-0.01em] text-[#cccccc]">
                        {beat.body}
                      </p>
                    </button>
                  );
                })}

                {/* Hairline #2997ff Scrub Progress Rail */}
                <div
                  aria-hidden="true"
                  className="mt-1 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.12]"
                >
                  <div
                    ref={phaseBarRef}
                    className="h-full w-full origin-left bg-[#2997ff] will-change-transform"
                    style={{ transform: "scaleX(0.08)" }}
                  />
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

        {/* Bottom 4-Stat Strip + Desktop Scroll Cue */}
        <div className="border-t border-white/[0.12] bg-[#000000]">
          <div className="mx-auto max-w-[1200px] px-[22px] py-5 lg:pb-14 lg:pt-3">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
              {stats.map((item, index) => (
                <div
                  key={item.label}
                  ref={(el) => {
                    statRefs.current[index] = el;
                  }}
                  className="min-w-0 will-change-transform"
                  style={{ opacity: 0.55 }}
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
