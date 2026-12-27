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
  count: 100,
  dir: "/vending/frames",
  getFrameSrc(index: number): string {
    const clamped = Math.min(99, Math.max(0, Math.round(index)));
    return `/vending/frames/frame-${String(clamped).padStart(2, "0")}.webp`;
  },
} as const;

export const VENDING_GEOMETRY: {
  /** Natural pixel dimensions of the 3:4 studio renders */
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
  /** Default center of the PayNow / NFC contactless payment reader (frame 99 close-up) */
  paymentReaderAnchor: NormalizedPoint;
  /** Per-frame projected NFC reader center exported via Blender world_to_camera_view (frames 00..99) */
  nfcAnchors: ReadonlyArray<NormalizedPoint>;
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
  paymentReaderAnchor: { x: 50.25, y: 72.56 },
  nfcAnchors: [
    { x: 56.94, y: 51.64 }, { x: 56.94, y: 51.64 }, { x: 56.92, y: 51.65 }, { x: 56.88, y: 51.67 },
    { x: 56.79, y: 51.7 }, { x: 56.64, y: 51.75 }, { x: 56.41, y: 51.83 }, { x: 56.07, y: 51.94 },
    { x: 55.61, y: 52.09 }, { x: 54.97, y: 52.29 }, { x: 54.1, y: 52.54 }, { x: 52.95, y: 52.85 },
    { x: 51.42, y: 53.23 }, { x: 49.39, y: 53.7 }, { x: 46.73, y: 54.27 }, { x: 43.23, y: 54.95 },
    { x: 38.67, y: 55.77 }, { x: 32.74, y: 56.75 }, { x: 25.13, y: 57.92 }, { x: 15.46, y: 59.3 },
    { x: 3.43, y: 60.91 }, { x: -9.73, y: 62.6 }, { x: -22.22, y: 64.16 }, { x: -33.62, y: 65.57 },
    { x: -43.69, y: 66.83 }, { x: -52.36, y: 67.93 }, { x: -59.65, y: 68.88 }, { x: -65.67, y: 69.69 },
    { x: -70.57, y: 70.38 }, { x: -74.5, y: 70.94 }, { x: -77.6, y: 71.41 }, { x: -80.03, y: 71.79 },
    { x: -81.89, y: 72.09 }, { x: -83.29, y: 72.32 }, { x: -84.31, y: 72.49 }, { x: -85.02, y: 72.61 },
    { x: -85.49, y: 72.69 }, { x: -85.78, y: 72.74 }, { x: -85.92, y: 72.77 }, { x: -85.97, y: 72.78 },
    { x: -85.98, y: 72.78 }, { x: -86.09, y: 72.8 }, { x: -86.39, y: 72.85 }, { x: -86.87, y: 72.93 },
    { x: -87.5, y: 73.03 }, { x: -88.27, y: 73.16 }, { x: -89.15, y: 73.31 }, { x: -90.11, y: 73.47 },
    { x: -91.15, y: 73.64 }, { x: -92.22, y: 73.82 }, { x: -93.31, y: 74.01 }, { x: -94.39, y: 74.19 },
    { x: -95.43, y: 74.36 }, { x: -96.4, y: 74.53 }, { x: -97.27, y: 74.67 }, { x: -98.01, y: 74.79 },
    { x: -98.57, y: 74.89 }, { x: -98.93, y: 74.95 }, { x: -99.06, y: 74.97 }, { x: -99.05, y: 74.99 },
    { x: -98.99, y: 75.12 }, { x: -98.73, y: 75.49 }, { x: -97.78, y: 76.2 }, { x: -94.86, y: 77.36 },
    { x: -87.11, y: 79.01 }, { x: -69.12, y: 80.95 }, { x: -33.68, y: 82.33 }, { x: 20.26, y: 81.48 },
    { x: 65.51, y: 78.24 }, { x: 87.46, y: 75.03 }, { x: 96.18, y: 72.66 }, { x: 98.94, y: 71.09 },
    { x: 99.43, y: 70.1 }, { x: 99.27, y: 69.54 }, { x: 99.06, y: 69.26 }, { x: 98.96, y: 69.16 },
    { x: 98.95, y: 69.15 }, { x: 98.93, y: 69.15 }, { x: 98.82, y: 69.16 }, { x: 98.52, y: 69.18 },
    { x: 97.93, y: 69.23 }, { x: 96.96, y: 69.31 }, { x: 95.5, y: 69.43 }, { x: 93.46, y: 69.6 },
    { x: 90.74, y: 69.82 }, { x: 87.24, y: 70.1 }, { x: 82.84, y: 70.43 }, { x: 77.47, y: 70.83 },
    { x: 71.32, y: 71.26 }, { x: 65.99, y: 71.61 }, { x: 61.66, y: 71.89 }, { x: 58.22, y: 72.1 },
    { x: 55.57, y: 72.26 }, { x: 53.59, y: 72.37 }, { x: 52.18, y: 72.45 }, { x: 51.23, y: 72.5 },
    { x: 50.66, y: 72.54 }, { x: 50.37, y: 72.55 }, { x: 50.26, y: 72.56 }, { x: 50.25, y: 72.56 },
  ],
};
