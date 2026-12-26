export interface NormalizedPoint {
  /** Percentage from left edge of image (0..100) */
  x: number;
  /** Percentage from top edge of image (0..100) */
  y: number;
}

export type NormalizedQuad = readonly [
  NormalizedPoint, // TL
  NormalizedPoint, // TR
  NormalizedPoint, // BR
  NormalizedPoint, // BL
];

export const VENDING_ASSETS = {
  closed: "/vending/machine-34-closed.webp",
  body: "/vending/machine-34-body.webp",
  door: "/vending/machine-34-door.webp",
} as const;

export const VENDING_FRAMES = {
  count: 60,
  dir: "/vending/frames",
  getFrameSrc(index: number): string {
    const clamped = Math.min(59, Math.max(0, Math.round(index)));
    return `/vending/frames/frame-${String(clamped).padStart(2, "0")}.webp`;
  },
} as const;

export const VENDING_GEOMETRY: {
  /** Natural pixel dimensions of the 3/4 studio master renders */
  width: number;
  height: number;
  /** Exact 4 outer corners of the closed front door face (TL, TR, BR, BL) */
  doorQuad: NormalizedQuad;
  /** Exact 4 inner corners of the glass display opening (TL, TR, BR, BL) */
  glassQuad: NormalizedQuad;
  /** Forward-left parallel explosion offset (% of image width/height) matching photo-1.jpg */
  explodeOffset: NormalizedPoint;
  /** Subtle perspective scale boost as the floating door glides toward the viewer */
  explodeScale: number;
  /** Exact center of the PayNow / NFC contactless payment reader on the closed door */
  paymentReaderAnchor: NormalizedPoint;
} = {
  width: 720,
  height: 960,
  doorQuad: [
    { x: 23.06, y: 21.56 },
    { x: 64.17, y: 18.85 },
    { x: 64.17, y: 79.27 },
    { x: 23.06, y: 76.67 },
  ],
  glassQuad: [
    { x: 25.83, y: 24.17 },
    { x: 54.31, y: 22.71 },
    { x: 54.31, y: 63.54 },
    { x: 25.83, y: 62.29 },
  ],
  explodeOffset: { x: -14.17, y: 1.46 },
  explodeScale: 1.035,
  paymentReaderAnchor: { x: 57.66, y: 56.26 },
};
