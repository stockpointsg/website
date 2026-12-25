"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { VENDING_ASSETS, VENDING_GEOMETRY } from "./vendingGeometry";

export interface CutawayFrameState {
  openAmount: number; // 0..1 parallel door separation along 3/4 normal
  hoverDrift: number; // -1..1 subtle alive float while open
  interiorGlow: number; // 0..1 studio interior & floor light boost when open
  paymentBeacon: number; // 0..1 pulsing #2997ff PayNow/NFC beacon intensity
  sealedRim: number; // 0..1 crisp #2997ff closed glass polygon accent glow
  zoomAmount: number; // 0..1 camera push into the snack and drink trays
  frontalAmount: number; // 0..1 crossfade from the 3/4 machine to the straight frontal view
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

const BODY_SHIFT_X_PCT = 4;
const BODY_SHIFT_Y_PCT = -1;
const BODY_SCALE_BOOST = 0.015;

/**
 * Pure 2D GPU-composited 2-layer 3/4 photorealistic cutaway vending machine (`photo-1.jpg` style):
 * - Layer 1: Real studio-lit open 6-tray matte-obsidian cabinet body (+ seamless closed idle shell)
 * - Layer 2: Pixel-matched transparent 3/4 glass front door floating parallel along the 3/4 axis
 * - Clean silhouette (no dotted guide lines), zero nested `preserve-3d`, zero CSS blur filters.
 */
export const VendingMachineCutaway = forwardRef<
  VendingMachineCutawayHandle,
  VendingMachineCutawayProps
>(function VendingMachineCutaway({ className = "" }, ref) {
  const ambientGlowRef = useRef<HTMLDivElement>(null);
  const zoomWrapRef = useRef<HTMLDivElement>(null);
  const threeQuarterRef = useRef<HTMLDivElement>(null);
  const frontalImgRef = useRef<HTMLImageElement>(null);
  const bodyWrapRef = useRef<HTMLDivElement>(null);
  const closedImgRef = useRef<HTMLImageElement>(null);
  const doorWrapRef = useRef<HTMLDivElement>(null);
  const glassSheenRef = useRef<HTMLDivElement>(null);
  const sealedRimRef = useRef<SVGPolygonElement>(null);
  const beaconWrapRef = useRef<HTMLDivElement>(null);
  const paymentAnchorRef = useRef<HTMLDivElement>(null);

  const {
    glassQuad,
    explodeOffset,
    explodeScale,
    paymentReaderAnchor,
    itemZoomOrigin,
    itemZoomScale,
    frontalZoomOrigin,
    frontalZoomScale,
  } = VENDING_GEOMETRY;

  useImperativeHandle(ref, () => ({
    applyFrame(state: CutawayFrameState) {
      const open = clamp01(state.openAmount);
      const drift = Math.min(1, Math.max(-1, state.hoverDrift));
      const glow = clamp01(state.interiorGlow);
      const beacon = clamp01(state.paymentBeacon);
      const sealed = clamp01(state.sealedRim);
      const zoom = clamp01(state.zoomAmount);
      const frontal = clamp01(state.frontalAmount);
      const threeQuarter = 1 - frontal;

      // 1. Subtle pure radial ambient glow behind the open cabinet interior
      if (ambientGlowRef.current) {
        ambientGlowRef.current.style.opacity = (0.08 + glow * 0.24 + beacon * 0.08).toFixed(3);
      }

      // Point 2 turns to the straight frontal photograph, then pushes into its trays
      if (zoomWrapRef.current) {
        const origin = frontal > 0.5 ? frontalZoomOrigin : itemZoomOrigin;
        const zoomScale = frontal > 0.5 ? frontalZoomScale : itemZoomScale;
        const scale = 1 + zoom * (zoomScale - 1);
        zoomWrapRef.current.style.transformOrigin = `${origin.x}% ${origin.y}%`;
        zoomWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (threeQuarterRef.current) {
        threeQuarterRef.current.style.opacity = threeQuarter.toFixed(3);
      }
      if (frontalImgRef.current) {
        frontalImgRef.current.style.opacity = frontal.toFixed(3);
      }

      // 2. Layer 1: Cabinet body gentle counter-shift to keep the exploded silhouette centered
      const bTx = open * BODY_SHIFT_X_PCT;
      const bTy = open * BODY_SHIFT_Y_PCT;
      const bSc = 1 + open * BODY_SCALE_BOOST;
      if (bodyWrapRef.current) {
        bodyWrapRef.current.style.transform = `translate3d(${bTx.toFixed(2)}%, ${bTy.toFixed(2)}%, 0) scale(${bSc.toFixed(4)})`;
      }

      // Seamless cross-fade out of the closed photograph as the camera enters the trays
      if (closedImgRef.current) {
        const openFade = 1 - clamp01(open / 0.04);
        closedImgRef.current.style.opacity = (openFade * (1 - zoom)).toFixed(3);
      }

      // 3. Layer 2: Parallel floating 3/4 glass front door + sweeping specular reflection
      const dTx = open * explodeOffset.x + drift * 0.6 * open;
      const dTy = open * explodeOffset.y + drift * 0.35 * open;
      const dSc = 1 + open * (explodeScale - 1);
      if (doorWrapRef.current) {
        doorWrapRef.current.style.transform = `translate3d(${dTx.toFixed(2)}%, ${dTy.toFixed(2)}%, 0) scale(${dSc.toFixed(4)})`;
        doorWrapRef.current.style.opacity = (1 - zoom).toFixed(3);
      }
      if (glassSheenRef.current) {
        const sheenShift = -48 + open * 86 + drift * 10;
        glassSheenRef.current.style.transform = `translate3d(${sheenShift.toFixed(1)}%, 0, 0) skewX(-20deg)`;
        glassSheenRef.current.style.opacity = (0.14 + open * 0.38).toFixed(3);
      }

      // 4. Beat 03 sealed #2997ff glass rim & PayNow/NFC beacon pulse
      if (sealedRimRef.current) {
        sealedRimRef.current.style.opacity = sealed.toFixed(3);
      }
      if (beaconWrapRef.current) {
        beaconWrapRef.current.style.opacity = beacon.toFixed(3);
        beaconWrapRef.current.style.transform = `translate(-50%, -50%) scale(${(0.72 + beacon * 0.28).toFixed(3)})`;
      }
    },
    getPaymentAnchorElement() {
      return paymentAnchorRef.current;
    },
  }));

  const glassClipPoly = `polygon(${glassQuad.map((p) => `${p.x}% ${p.y}%`).join(", ")})`;
  const glassSvgPoints = glassQuad.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center overflow-visible select-none ${className}`}
    >
      {/* Aspect-locked 3:4 studio frame. Sized so the 720px source stays readable. */}
      <div
        className="vending-cutaway-frame relative mx-auto w-full overflow-visible"
        style={{
          aspectRatio: `${VENDING_GEOMETRY.width} / ${VENDING_GEOMETRY.height}`,
        }}
      >
        {/* Subtle back ambient halo (pure multi-stop radial gradient, zero CSS blur filter) */}
        <div
          ref={ambientGlowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[10%] will-change-[opacity]"
          style={{
            background:
              "radial-gradient(ellipse at 52% 46%, rgba(41,151,255,0.22) 0%, rgba(255,244,224,0.08) 34%, rgba(0,0,0,0) 70%)",
            opacity: 0.08,
          }}
        />

        {/* Native <img> elements ensure identical GPU layer compositing across Next.js and Vinext */}
        {/* eslint-disable @next/next/no-img-element */}

        <div className="absolute inset-0 overflow-hidden">
          <div
            ref={zoomWrapRef}
            className="absolute inset-0 will-change-transform"
            style={{
              transform: "scale(1)",
              transformOrigin: `${itemZoomOrigin.x}% ${itemZoomOrigin.y}%`,
            }}
          >
            <div
              ref={threeQuarterRef}
              className="absolute inset-0 will-change-[opacity]"
              style={{ opacity: 1 }}
            >
            {/* Layer 1: Studio-lit 3/4 Open Cabinet Body + Seamless Closed Idle Shell */}
            <div
              ref={bodyWrapRef}
              className="absolute inset-0 origin-center will-change-transform"
              style={{ transform: "translate3d(0%, 0%, 0) scale(1)" }}
            >
              <img
                src={VENDING_ASSETS.body}
                alt=""
                aria-hidden="true"
                width={VENDING_GEOMETRY.width}
                height={VENDING_GEOMETRY.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-fill"
              />
              <img
                ref={closedImgRef}
                src={VENDING_ASSETS.closed}
                alt="StockPoint 6-tray cashless smart vending machine"
                width={VENDING_GEOMETRY.width}
                height={VENDING_GEOMETRY.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="pointer-events-none relative h-full w-full object-fill will-change-[opacity]"
                style={{ opacity: 1 }}
              />
            </div>

            {/* Layer 2: Parallel Floating 3/4 Front Glass Door + PayNow/NFC Reader */}
            <div
              ref={doorWrapRef}
              className="absolute inset-0 origin-center will-change-transform"
              style={{ transform: "translate3d(0%, 0%, 0) scale(1)" }}
            >
              <img
                src={VENDING_ASSETS.door}
                alt=""
                aria-hidden="true"
                width={VENDING_GEOMETRY.width}
                height={VENDING_GEOMETRY.height}
                loading="eager"
                decoding="async"
                draggable={false}
                className="pointer-events-none h-full w-full object-fill"
              />

              {/* Live sweeping diagonal glass sheen clipped cleanly to glassQuad */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: glassClipPoly }}
              >
                <div
                  ref={glassSheenRef}
                  className="absolute top-[16%] left-[12%] h-[56%] w-[30%] will-change-[transform,opacity]"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.16) 46%, rgba(255,255,255,0.04) 68%, rgba(255,255,255,0) 100%)",
                    transform: "translate3d(-48%, 0, 0) skewX(-20deg)",
                    opacity: 0.14,
                  }}
                />
              </div>

              {/* Beat 03 crisp #2997ff sealed rim tracing the exact 3/4 glass polygon */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <polygon
                  ref={sealedRimRef}
                  points={glassSvgPoints}
                  fill="none"
                  stroke="rgba(41,151,255,0.72)"
                  strokeWidth="1.35"
                  vectorEffect="non-scaling-stroke"
                  style={{
                    opacity: 0,
                    filter: "drop-shadow(0 0 8px rgba(41,151,255,0.55))",
                  }}
                />
              </svg>

              {/* Exact PayNow/NFC payment reader anchor & pulsing #2997ff beacon */}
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

            <img
              ref={frontalImgRef}
              src={VENDING_ASSETS.frontal}
              alt="StockPoint 6-tray vending machine, straight frontal view"
              width={VENDING_GEOMETRY.frontalWidth}
              height={VENDING_GEOMETRY.frontalHeight}
              loading="eager"
              decoding="async"
              draggable={false}
              className="pointer-events-none absolute inset-0 h-full w-full object-contain will-change-[opacity]"
              style={{ opacity: 0 }}
            />
          </div>
        </div>

        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </div>
  );
});
