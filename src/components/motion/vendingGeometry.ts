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
  frontal: "/vending/machine-closed.webp",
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
  /** Center of the snack and drink trays, used as the point-2 zoom focus */
  itemZoomOrigin: NormalizedPoint;
  /** Scale that brings the tray window up to fill the machine frame */
  itemZoomScale: number;
  /** Natural pixel dimensions of the straight frontal machine photograph */
  frontalWidth: number;
  frontalHeight: number;
  /**
   * Glass-window center of the frontal photograph after it is contained
   * in the 3:4 hero frame, used as the point-2 zoom focus.
   */
  frontalZoomOrigin: NormalizedPoint;
  /** Scale that brings the frontal tray window up to fill the machine frame */
  frontalZoomScale: number;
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
  paymentReaderAnchor: { x: 58.89, y: 52.29 },
  itemZoomOrigin: { x: 40.1, y: 44.0 },
  itemZoomScale: 2.15,
  frontalWidth: 684,
  frontalHeight: 1140,
  frontalZoomOrigin: { x: 42.4, y: 43.2 },
  frontalZoomScale: 2.1,
};
