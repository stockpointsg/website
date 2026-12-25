"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
} from "react";
import { VENDING_ASSETS, VENDING_GEOMETRY } from "./vendingGeometry";

export interface CutawayFrameState {
  openAmount: number; // 0..1 (0 = sealed closed, 1 = fully exploded open)
  orbitDrift: number; // -1..1 gentle secondary camera micro-pan during Beat 02
  snacksFocus: number; // 0..1 warm upper glow/prominence
  drinksFocus: number; // 0..1 cool 4°C blue lower glow/prominence
  paymentBeacon: number; // 0..1 glowing #2997ff ring intensity on PayNow/NFC reader
  sealedRim: number; // 0..1 crisp subtle #2997ff rim glow when closed at Beat 03
}

export interface VendingMachineCutawayHandle {
  applyFrame: (state: CutawayFrameState) => void;
  getPaymentAnchorElement: () => HTMLDivElement | null;
}

export interface VendingMachineCutawayProps {
  /** Enable smooth CSS transitions for discrete mobile/tap state toggles; keep false during rAF scroll scrubbing. */
  interactiveMode?: boolean;
  className?: string;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

const CABINET_DEPTH_PX = 54;
const BEZEL_SHIFT_X_PX = 0;
const BEZEL_SHIFT_Y_PX = 0;
const BEZEL_SHIFT_Z_PX = 76;
const BEZEL_TILT_Y_DEG = 3;
const SNACKS_SHIFT_X_PX = 0;
const SNACKS_SHIFT_Y_PX = -4;
const SNACKS_SHIFT_Z_PX = 28;
const DRINKS_SHIFT_X_PX = 0;
const DRINKS_SHIFT_Y_PX = 4;
const DRINKS_SHIFT_Z_PX = 40;

const DEFAULT_FRAME: CutawayFrameState = {
  openAmount: 0,
  orbitDrift: 0,
  snacksFocus: 0,
  drinksFocus: 0,
  paymentBeacon: 0,
  sealedRim: 0,
};

/**
 * Photorealistic CSS 3D exploded-cutaway vending machine rig floating on `#000000`.
 * Exposes `applyFrame` via ref so scroll choreography updates GPU transforms directly
 * with zero React re-renders per frame.
 */
export const VendingMachineCutaway = forwardRef<
  VendingMachineCutawayHandle,
  VendingMachineCutawayProps
>(function VendingMachineCutaway({ interactiveMode = false, className = "" }, ref) {
  const rigRef = useRef<HTMLDivElement>(null);
  const ambientWarmRef = useRef<HTMLDivElement>(null);
  const ambientCoolRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const sideWallRef = useRef<HTMLDivElement>(null);
  const topCapRef = useRef<HTMLDivElement>(null);
  const closedImgRef = useRef<HTMLImageElement>(null);
  const snacksLayerRef = useRef<HTMLDivElement>(null);
  const snacksRimRef = useRef<HTMLDivElement>(null);
  const drinksLayerRef = useRef<HTMLDivElement>(null);
  const drinksRimRef = useRef<HTMLDivElement>(null);
  const guidesRef = useRef<HTMLDivElement>(null);
  const guideLineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const frontBezelRef = useRef<HTMLDivElement>(null);
  const sealedRimRef = useRef<HTMLDivElement>(null);
  const snackBadgeRef = useRef<HTMLDivElement>(null);
  const drinkBadgeRef = useRef<HTMLDivElement>(null);
  const beaconWrapRef = useRef<HTMLDivElement>(null);
  const paymentAnchorRef = useRef<HTMLDivElement>(null);
  const openHeroRef = useRef<HTMLImageElement>(null);

  useImperativeHandle(ref, () => ({
    applyFrame(state: CutawayFrameState) {
      const open = clamp01(state.openAmount);
      const orbit = Math.min(1, Math.max(-1, state.orbitDrift));
      const snacksFocus = clamp01(state.snacksFocus);
      const drinksFocus = clamp01(state.drinksFocus);
      const beacon = clamp01(state.paymentBeacon);
      const sealedRim = clamp01(state.sealedRim);

      // 3D rig rotation — slight negative rotateX tilts the top edge toward the viewer
      // so both the matte anodized top cap and extruded right wall read as solid hardware.
      const rotY = -18 * open + orbit * 4 * open;
      const rotX = -3.2 * open;
      const rigX = open * 10;
      const rigScale = 1 - open * 0.04;

      if (rigRef.current) {
        rigRef.current.style.transform = `translate3d(${rigX.toFixed(2)}px, 0, 0) scale(${rigScale.toFixed(4)}) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
        // Beat 1 stays the closed cabinet. Beat 2 crossfades into the fully open reference machine.
        rigRef.current.style.opacity = (1 - open).toFixed(3);
      }
      if (openHeroRef.current) {
        openHeroRef.current.style.opacity = open.toFixed(3);
        openHeroRef.current.style.transform = `translate3d(-50%, calc(-50% + ${((1 - open) * 10).toFixed(2)}px), 0) scale(${(0.94 + open * 0.06).toFixed(3)})`;
      }

      // Ambient studio glows behind the rig
      if (ambientWarmRef.current) {
        const warmOpacity = 0.06 + open * 0.16 + snacksFocus * 0.2;
        ambientWarmRef.current.style.opacity = warmOpacity.toFixed(3);
      }
      if (ambientCoolRef.current) {
        const coolOpacity = 0.08 + open * 0.2 + drinksFocus * 0.26 + beacon * 0.1;
        ambientCoolRef.current.style.opacity = coolOpacity.toFixed(3);
      }
      if (floorShadowRef.current) {
        floorShadowRef.current.style.transform = `translate3d(${(open * 8).toFixed(2)}px, 0, 0) scaleX(${(1 + open * 0.16).toFixed(3)})`;
        floorShadowRef.current.style.opacity = (0.55 + open * 0.25).toFixed(3);
      }

      // Extruded right side wall & top cap fade cleanly away at 0deg so closed state has zero seams
      const extrusionOpacity = clamp01(open * 4);
      if (sideWallRef.current) {
        sideWallRef.current.style.opacity = extrusionOpacity.toFixed(3);
      }
      if (topCapRef.current) {
        topCapRef.current.style.opacity = extrusionOpacity.toFixed(3);
      }

      // Closed hero shell cross-fades cleanly into the recessed chassis cavity when opening starts
      if (closedImgRef.current) {
        const closedOpacity = 1 - clamp01(open / 0.06);
        closedImgRef.current.style.opacity = closedOpacity.toFixed(3);
      }

      // Mid-layer A: Upper 3 healthy snack trays
      if (snacksLayerRef.current) {
        const tx = open * SNACKS_SHIFT_X_PX;
        const ty = open * SNACKS_SHIFT_Y_PX;
        const tz = open * SNACKS_SHIFT_Z_PX;
        snacksLayerRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px)`;
      }
      if (snacksRimRef.current) {
        const rimIntensity = open * (0.45 + snacksFocus * 0.55);
        snacksRimRef.current.style.opacity = rimIntensity.toFixed(3);
      }

      // Mid-layer B: Lower 3 chilled 4°C drink trays
      if (drinksLayerRef.current) {
        const tx = open * DRINKS_SHIFT_X_PX;
        const ty = open * DRINKS_SHIFT_Y_PX;
        const tz = open * DRINKS_SHIFT_Z_PX;
        drinksLayerRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px)`;
      }
      if (drinksRimRef.current) {
        const rimIntensity = open * (0.45 + drinksFocus * 0.55);
        drinksRimRef.current.style.opacity = rimIntensity.toFixed(3);
      }

      // Front glass bezel door + PayNow/NFC terminal
      const bx = open * BEZEL_SHIFT_X_PX;
      const by = open * BEZEL_SHIFT_Y_PX;
      const bz = open === 0 ? 1 : 1 + open * BEZEL_SHIFT_Z_PX;
      const bRotY = open * BEZEL_TILT_Y_DEG;
      if (frontBezelRef.current) {
        frontBezelRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, ${bz.toFixed(2)}px) rotateY(${bRotY.toFixed(2)}deg)`;
      }

      // Apple-style depth guide hairlines connecting window corners to lifted front bezel
      if (guidesRef.current) {
        const guideOpacity = clamp01((open - 0.12) / 0.24);
        guidesRef.current.style.opacity = guideOpacity.toFixed(3);
      }
      const guideLength = Math.hypot(bx, bz);
      const guideAngleY = -90 - (Math.atan2(Math.abs(bx), Math.max(0.01, bz)) * 180) / Math.PI;
      for (let i = 0; i < guideLineRefs.current.length; i += 1) {
        const line = guideLineRefs.current[i];
        if (!line) continue;
        line.style.width = `${guideLength.toFixed(1)}px`;
        line.style.transform = `rotateY(${guideAngleY.toFixed(2)}deg)`;
      }

      // Sealed blue rim frame around glass opening on Beat 03 close
      if (sealedRimRef.current) {
        sealedRimRef.current.style.opacity = sealedRim.toFixed(3);
      }

      // Floating tray zone micro-badges visible cleanly only when exploded open (> 0.55)
      const badgeOpacity = clamp01((open - 0.55) / 0.22);
      if (snackBadgeRef.current) {
        snackBadgeRef.current.style.opacity = badgeOpacity.toFixed(3);
        snackBadgeRef.current.style.transform = `translate3d(${((1 - badgeOpacity) * -4).toFixed(2)}px, 0, 0)`;
      }
      if (drinkBadgeRef.current) {
        drinkBadgeRef.current.style.opacity = badgeOpacity.toFixed(3);
        drinkBadgeRef.current.style.transform = `translate3d(${((1 - badgeOpacity) * -4).toFixed(2)}px, 0, 0)`;
      }

      // PayNow/NFC beacon pulse intensity
      if (beaconWrapRef.current) {
        beaconWrapRef.current.style.opacity = beacon.toFixed(3);
        beaconWrapRef.current.style.transform = `translate(-50%, -50%) scale(${(0.7 + beacon * 0.3).toFixed(3)})`;
      }
    },
    getPaymentAnchorElement() {
      return paymentAnchorRef.current;
    },
  }));

  const transitionClass = interactiveMode
    ? "transition-[transform,opacity] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    : "transition-none";
  const opacityTransitionClass = interactiveMode
    ? "transition-opacity duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    : "transition-none";

  const { windowRect, snacksRect, drinksRect, paymentReaderAnchor } = VENDING_GEOMETRY;
  const maxWidthExpr = `min(100%, 310px, calc(min(56vh, 460px) * ${VENDING_GEOMETRY.width} / ${VENDING_GEOMETRY.height}))`;

  const windowCorners = [
    { key: "tl", left: `${windowRect.x}%`, top: `${windowRect.y}%` },
    { key: "tr", left: `${windowRect.x + windowRect.width}%`, top: `${windowRect.y}%` },
    { key: "bl", left: `${windowRect.x}%`, top: `${windowRect.y + windowRect.height}%` },
    {
      key: "br",
      left: `${windowRect.x + windowRect.width}%`,
      top: `${windowRect.y + windowRect.height}%`,
    },
  ];

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center overflow-visible select-none ${className}`}
      style={{
        perspective: "1200px",
        perspectiveOrigin: "50% 24%",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={openHeroRef}
        src="/vending/machine-open-hero.png"
        alt=""
        aria-hidden="true"
        width={390}
        height={490}
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-auto w-[min(100%,460px)] object-contain will-change-[opacity,transform]"
        style={{ opacity: 0, transform: "translate3d(-50%, -50%, 0) scale(0.94)" }}
      />
      {/* Aspect-locked inner stage — guarantees exact % geometry across every viewport */}
      <div
        className="relative mx-auto w-full overflow-visible"
        style={{
          aspectRatio: `${VENDING_GEOMETRY.width} / ${VENDING_GEOMETRY.height}`,
          maxWidth: maxWidthExpr,
        }}
      >
        {/* 1. Ambient Studio Floor Shadow & Dual Back Halos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          <div
            ref={ambientWarmRef}
            className={`absolute -top-[10%] left-[8%] h-[56%] w-[78%] rounded-full blur-[54px] will-change-[opacity] ${opacityTransitionClass}`}
            style={{
              background:
                "radial-gradient(circle, rgba(255,244,228,0.52) 0%, rgba(255,244,228,0.12) 48%, rgba(0,0,0,0) 76%)",
              opacity: 0.06,
            }}
          />
          <div
            ref={ambientCoolRef}
            className={`absolute bottom-[6%] left-[4%] h-[54%] w-[86%] rounded-full blur-[56px] will-change-[opacity] ${opacityTransitionClass}`}
            style={{
              background:
                "radial-gradient(circle, rgba(41,151,255,0.62) 0%, rgba(0,102,204,0.22) 45%, rgba(0,0,0,0) 76%)",
              opacity: 0.08,
            }}
          />
          <div
            ref={floorShadowRef}
            className={`absolute -bottom-[3.5%] left-[6%] h-[7%] w-[88%] rounded-full blur-[16px] will-change-transform ${transitionClass}`}
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(41,151,255,0.26) 0%, rgba(255,255,255,0.06) 44%, rgba(0,0,0,0) 76%)",
              opacity: 0.55,
            }}
          />
        </div>

        {/* 2. 3D Transform Rig */}
        <div
          ref={rigRef}
          className={`relative h-full w-full will-change-transform ${transitionClass}`}
          style={{
            transformStyle: "preserve-3d",
            transform: "translate3d(0, 0, 0) scale(1) rotateY(0deg) rotateX(0deg)",
            opacity: 1,
          }}
        >
          {/* 3. True 3D Extruded Right Cabinet Wall & Top Cap */}
          <div
            ref={sideWallRef}
            aria-hidden="true"
            className={`pointer-events-none absolute ${opacityTransitionClass}`}
            style={{
              top: "2.65%",
              bottom: "5.0%",
              left: "96.35%",
              width: `${CABINET_DEPTH_PX}px`,
              transformOrigin: "left center",
              transform: "rotateY(90deg)",
              opacity: 0,
              background:
                "linear-gradient(90deg, #1a1a1e 0%, #101013 42%, #070709 100%)",
              borderTop: "1px solid rgba(255,255,255,0.16)",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              borderRight: "1px solid rgba(255,255,255,0.12)",
              boxShadow: "inset 1px 0 0 rgba(255,255,255,0.1)",
            }}
          />
          <div
            ref={topCapRef}
            aria-hidden="true"
            className={`pointer-events-none absolute ${opacityTransitionClass}`}
            style={{
              left: "3.4%",
              right: "3.6%",
              bottom: "97.35%",
              height: `${CABINET_DEPTH_PX}px`,
              transformOrigin: "bottom center",
              transform: "rotateX(90deg)",
              opacity: 0,
              background:
                "linear-gradient(180deg, #0b0b0e 0%, #141418 68%, #222227 100%)",
              borderLeft: "1px solid rgba(255,255,255,0.1)",
              borderRight: "1px solid rgba(255,255,255,0.16)",
              borderTop: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "inset 0 -1px 0 rgba(255,255,255,0.16)",
            }}
          />

          {/* Native <img> elements are required inside CSS preserve-3d layers for identical Next/Vinext rendering */}
          {/* eslint-disable @next/next/no-img-element */}

          {/* 4. Back Layer: Recessed Dark Chassis Cavity + Seamless Closed Overlay */}
          <div
            className="absolute inset-0"
            style={{ transform: "translateZ(0px)", transformStyle: "preserve-3d" }}
          >
            <img
              src={VENDING_ASSETS.chassis}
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
              className={`pointer-events-none relative h-full w-full object-fill will-change-[opacity] ${opacityTransitionClass}`}
              style={{ opacity: 1 }}
            />
          </div>

          {/* 5. Mid-Layer A: Upper 3 Healthy Snack Trays */}
          <div
            ref={snacksLayerRef}
            className={`absolute will-change-transform ${transitionClass}`}
            style={{
              left: `${snacksRect.x}%`,
              top: `${snacksRect.y}%`,
              width: `${snacksRect.width}%`,
              height: `${snacksRect.height}%`,
              transformStyle: "preserve-3d",
              transform: "translate3d(0, 0, 0)",
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[2px]">
              <img
                src={VENDING_ASSETS.snacks}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                draggable={false}
                className="pointer-events-none h-full w-full object-fill"
              />
              <div
                ref={snacksRimRef}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-[2px] ${opacityTransitionClass}`}
                style={{
                  opacity: 0,
                  boxShadow:
                    "inset 0 2px 0 rgba(255,244,224,0.52), inset 0 -10px 20px rgba(0,0,0,0.48), 0 12px 26px rgba(0,0,0,0.7)",
                }}
              />
            </div>
          </div>

          {/* 6. Mid-Layer B: Lower 3 Chilled 4°C Drink Trays */}
          <div
            ref={drinksLayerRef}
            className={`absolute will-change-transform ${transitionClass}`}
            style={{
              left: `${drinksRect.x}%`,
              top: `${drinksRect.y}%`,
              width: `${drinksRect.width}%`,
              height: `${drinksRect.height}%`,
              transformStyle: "preserve-3d",
              transform: "translate3d(0, 0, 0)",
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[2px]">
              <img
                src={VENDING_ASSETS.drinks}
                alt=""
                aria-hidden="true"
                loading="eager"
                decoding="async"
                draggable={false}
                className="pointer-events-none h-full w-full object-fill"
              />
              <div
                ref={drinksRimRef}
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-[2px] ${opacityTransitionClass}`}
                style={{
                  opacity: 0,
                  boxShadow:
                    "inset 0 1.5px 0 rgba(41,151,255,0.68), inset 0 0 18px rgba(41,151,255,0.2), 0 14px 30px rgba(0,0,0,0.72)",
                }}
              />
            </div>
          </div>

          {/* 7. Subtle Apple-Style Depth Guide Hairlines */}
          <div
            ref={guidesRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 ${opacityTransitionClass}`}
            style={{ transformStyle: "preserve-3d", opacity: 0 }}
          >
            {windowCorners.map((corner, index) => (
              <div
                key={corner.key}
                ref={(el) => {
                  guideLineRefs.current[index] = el;
                }}
                className="absolute h-0"
                style={{
                  left: corner.left,
                  top: corner.top,
                  width: "0px",
                  borderTop: "1px dashed rgba(255,255,255,0.18)",
                  transformOrigin: "left center",
                  transform: "rotateY(-90deg)",
                }}
              />
            ))}
          </div>

          {/* 8. Front Layer: Transparent-Window Glass Door + PayNow/NFC Bezel */}
          <div
            ref={frontBezelRef}
            className={`absolute inset-0 will-change-transform ${transitionClass}`}
            style={{
              transformStyle: "preserve-3d",
              transform: "translate3d(0, 0, 1px) rotateY(0deg)",
            }}
          >
            <img
              src={VENDING_ASSETS.frontBezel}
              alt=""
              aria-hidden="true"
              width={VENDING_GEOMETRY.width}
              height={VENDING_GEOMETRY.height}
              loading="eager"
              decoding="async"
              draggable={false}
              className="pointer-events-none h-full w-full object-fill"
            />

            {/* Crisp #2997ff sealed-rim highlight around window opening when closed at Beat 03 */}
            <div
              ref={sealedRimRef}
              aria-hidden="true"
              className={`pointer-events-none absolute rounded-[2px] ${opacityTransitionClass}`}
              style={{
                left: `${windowRect.x}%`,
                top: `${windowRect.y}%`,
                width: `${windowRect.width}%`,
                height: `${windowRect.height}%`,
                opacity: DEFAULT_FRAME.sealedRim,
                border: "1px solid rgba(41,151,255,0.6)",
                boxShadow:
                  "0 0 22px rgba(41,151,255,0.28), inset 0 0 18px rgba(41,151,255,0.14)",
              }}
            />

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
              className={`pointer-events-none absolute h-8 w-8 ${transitionClass}`}
              style={{
                left: `${paymentReaderAnchor.x}%`,
                top: `${paymentReaderAnchor.y}%`,
                transform: "translate(-50%, -50%) scale(0.7)",
                opacity: 0,
              }}
            >
              <span className="absolute inset-0 rounded-full border border-[#2997ff]/70 bg-[#2997ff]/15 motion-safe:animate-ping" />
              <span
                className="absolute inset-[5px] rounded-full border-[1.5px] border-[#2997ff]"
                style={{
                  boxShadow: "0 0 14px rgba(41,151,255,0.85)",
                }}
              />
              <span
                className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2997ff]"
                style={{
                  boxShadow: "0 0 8px rgba(255,255,255,0.9)",
                }}
              />
            </div>
          </div>

          {/* 9. Unclipped Front Plane: Floating Tray Zone Micro-Badges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ transform: "translateZ(96px)" }}
          >
            <div
              ref={snackBadgeRef}
              className={`absolute whitespace-nowrap rounded-full border border-white/25 bg-[#000000]/82 px-2 py-0.5 text-[10px] font-semibold leading-tight tracking-[-0.01em] text-[#ffffff] backdrop-blur-sm ${transitionClass}`}
              style={{
                left: `${(snacksRect.x + 1.8).toFixed(2)}%`,
                top: `${(snacksRect.y + 1.6).toFixed(2)}%`,
                opacity: 0,
              }}
            >
              3 Snack
            </div>
            <div
              ref={drinkBadgeRef}
              className={`absolute whitespace-nowrap rounded-full border border-[#2997ff]/50 bg-[#000000]/82 px-2 py-0.5 text-[10px] font-semibold leading-tight tracking-[-0.01em] text-[#2997ff] backdrop-blur-sm ${transitionClass}`}
              style={{
                left: `${(drinksRect.x + 1.8).toFixed(2)}%`,
                top: `${(drinksRect.y + 1.8).toFixed(2)}%`,
                opacity: 0,
              }}
            >
              3 Chilled · 4°C
            </div>
          </div>

          {/* eslint-enable @next/next/no-img-element */}
        </div>
      </div>
    </div>
  );
});
