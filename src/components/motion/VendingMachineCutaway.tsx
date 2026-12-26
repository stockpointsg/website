"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import {
  VENDING_FRAMES,
  VENDING_GEOMETRY,
} from "./vendingGeometry";

export interface CutawayFrameState {
  openAmount: number; // 0..1 door swing + subtle camera orbit
  hoverDrift: number; // -1..1 subtle alive float while open
  interiorGlow: number; // 0..1 studio ambient halo intensity
  paymentBeacon: number; // 0..1 pulsing #2997ff PayNow/NFC beacon intensity
  sealedRim: number; // 0..1 subtle closed-state #2997ff accent boost
}

export interface VendingMachineCutawayHandle {
  applyFrame: (state: CutawayFrameState) => void;
  getPaymentAnchorElement: () => HTMLDivElement | null;
}

export interface VendingMachineCutawayProps {
  className?: string;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function buildLoadOrder(total: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const push = (idx: number) => {
    if (idx >= 0 && idx < total && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };
  push(0);
  push(total - 1);
  for (let i = 0; i < total; i += 6) push(i);
  for (let i = 0; i < total; i += 1) push(i);
  return order;
}

/**
 * Zero-dependency 60fps photorealistic Cycles WebP sequence scrubber (`public/vending/frames/frame-XX.webp`):
 * - Instant-paint `frame-00.webp` poster renders immediately on SSR/FCP (zero CLS).
 * - Progressively preloads all 60 Cycles frames (keyframe-first, then fills in remaining frames).
 * - Draws exact (or nearest loaded) frame onto a HiDPI `<canvas>` inside `applyFrame()` with zero React re-renders.
 */
export const VendingMachineCutaway = forwardRef<
  VendingMachineCutawayHandle,
  VendingMachineCutawayProps
>(function VendingMachineCutaway({ className = "" }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const paymentAnchorRef = useRef<HTMLDivElement>(null);
  const beaconWrapRef = useRef<HTMLDivElement>(null);

  const imagesRef = useRef<Array<HTMLImageElement | null>>([]);
  const loadedRef = useRef<boolean[]>([]);
  const targetIdxRef = useRef<number>(0);
  const drawnIdxRef = useRef<number>(-1);
  const posterHiddenRef = useRef<boolean>(false);

  const { width, height, paymentReaderAnchor } = VENDING_GEOMETRY;
  const totalFrames = VENDING_FRAMES.count;

  const findNearestLoaded = (desired: number): number => {
    const loaded = loadedRef.current;
    if (loaded[desired]) return desired;
    for (let d = 1; d < totalFrames; d += 1) {
      if (desired - d >= 0 && loaded[desired - d]) return desired - d;
      if (desired + d < totalFrames && loaded[desired + d]) return desired + d;
    }
    return -1;
  };

  const drawFrameIndex = (idx: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resolved = findNearestLoaded(idx);
    if (resolved < 0) return;
    if (!force && resolved === drawnIdxRef.current) return;
    const img = imagesRef.current[resolved];
    if (!img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawnIdxRef.current = resolved;

    if (!posterHiddenRef.current && (resolved === 0 || targetIdxRef.current > 0)) {
      posterHiddenRef.current = true;
      canvas.style.opacity = "1";
      if (posterRef.current) {
        posterRef.current.style.opacity = "0";
      }
    }
  };

  useImperativeHandle(ref, () => ({
    applyFrame(state: CutawayFrameState) {
      const open = clamp01(state.openAmount);
      const drift = Math.min(1, Math.max(-1, state.hoverDrift));
      const beacon = clamp01(state.paymentBeacon);

      const scrub = clamp01(open + drift * 0.02 * open);
      const frameIdx = Math.min(
        totalFrames - 1,
        Math.max(0, Math.round(scrub * (totalFrames - 1)))
      );
      targetIdxRef.current = frameIdx;
      drawFrameIndex(frameIdx);

      if (beaconWrapRef.current) {
        beaconWrapRef.current.style.opacity = beacon.toFixed(3);
        beaconWrapRef.current.style.transform = `translate(-50%, -50%) scale(${(
          0.72 +
          beacon * 0.28
        ).toFixed(3)})`;
      }
    },
    getPaymentAnchorElement() {
      return paymentAnchorRef.current;
    },
  }));

  useEffect(() => {
    let cancelled = false;
    const count = VENDING_FRAMES.count;
    const imgs: Array<HTMLImageElement | null> = new Array(count).fill(null);
    const loaded: boolean[] = new Array(count).fill(false);
    imagesRef.current = imgs;
    loadedRef.current = loaded;
    drawnIdxRef.current = -1;
    posterHiddenRef.current = false;

    const order = buildLoadOrder(count);
    let cursor = 0;
    const CONCURRENCY = 6;

    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const idx = order[cursor];
      cursor += 1;
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        imgs[idx] = img;
        loaded[idx] = true;
        if (
          idx === targetIdxRef.current ||
          drawnIdxRef.current === -1 ||
          Math.abs(idx - targetIdxRef.current) <
            Math.abs(drawnIdxRef.current - targetIdxRef.current)
        ) {
          drawFrameIndex(targetIdxRef.current, idx === targetIdxRef.current);
        }
        loadNext();
      };
      img.onerror = () => {
        loadNext();
      };
      img.src = VENDING_FRAMES.getFrameSrc(idx);
    };

    for (let w = 0; w < CONCURRENCY; w += 1) {
      loadNext();
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center overflow-visible select-none ${className}`}
    >
      {/* Aspect-locked 3:4 studio frame. Sized so the 720px source stays readable. */}
      <div
        className="vending-cutaway-frame relative mx-auto w-full overflow-visible"
        style={{
          aspectRatio: `${width} / ${height}`,
        }}
      >
        {/* Instant-paint poster (frame-00.webp) shown immediately before canvas hydrates */}
        {/* eslint-disable @next/next/no-img-element */}
        <img
          ref={posterRef}
          src={VENDING_FRAMES.getFrameSrc(0)}
          alt="StockPoint 6-tray cashless smart vending machine"
          width={width}
          height={height}
          loading="eager"
          decoding="async"
          draggable={false}
          className="pointer-events-none relative h-full w-full object-contain will-change-[opacity]"
          style={{ opacity: 1 }}
        />
        {/* eslint-enable @next/next/no-img-element */}

        {/* 60fps Cycles WebP frame sequence canvas */}
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full will-change-[opacity]"
          style={{ opacity: 0 }}
        />

        {/* Exact projected PayNow/NFC payment reader anchor & pulsing #2997ff beacon */}
        <div
          ref={paymentAnchorRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0"
          style={{
            left: `${paymentReaderAnchor.x}%`,
            top: `${paymentReaderAnchor.y}%`,
          }}
        />
        <div
          ref={beaconWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute h-8 w-8 will-change-[transform,opacity]"
          style={{
            left: `${paymentReaderAnchor.x}%`,
            top: `${paymentReaderAnchor.y}%`,
            transform: "translate(-50%, -50%) scale(0.72)",
            opacity: 0,
          }}
        >
          <span className="absolute inset-0 rounded-full border border-[#2997ff]/75 bg-[#2997ff]/15 motion-safe:animate-ping" />
          <span
            className="absolute inset-[5px] rounded-full border-[1.5px] border-[#2997ff]"
            style={{
              boxShadow: "0 0 14px rgba(41,151,255,0.85)",
            }}
          />
          <span
            className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2997ff]"
            style={{
              boxShadow: "0 0 8px rgba(255,255,255,0.92)",
            }}
          />
        </div>
      </div>
    </div>
  );
});
