export interface NormalizedRect {
  /** Percentage from left edge of machine image (0..100) */
  x: number;
  /** Percentage from top edge of machine image (0..100) */
  y: number;
  /** Percentage of total width (0..100) */
  width: number;
  /** Percentage of total height (0..100) */
  height: number;
}

export interface NormalizedPoint {
  x: number;
  y: number;
}

export const VENDING_ASSETS = {
  closed: "/vending/machine-closed.webp",
  chassis: "/vending/machine-chassis.webp",
  snacks: "/vending/machine-trays-snacks.webp",
  drinks: "/vending/machine-trays-drinks.webp",
  frontBezel: "/vending/machine-front-bezel.webp",
} as const;

export const VENDING_GEOMETRY: {
  /** Natural pixel dimensions of the master closed cabinet crop */
  width: number;
  height: number;
  /** Inner glass display window opening */
  windowRect: NormalizedRect;
  /** Upper 3 healthy snack trays crop */
  snacksRect: NormalizedRect;
  /** Lower 3 chilled 4°C bottled drink trays crop */
  drinksRect: NormalizedRect;
  /** Exact center of the PayNow / NFC cashless payment reader on the right bezel */
  paymentReaderAnchor: NormalizedPoint;
} = {
  width: 684,
  height: 1140,
  windowRect: { x: 10.82, y: 6.93, width: 60.09, height: 69.82 },
  snacksRect: { x: 10.82, y: 6.93, width: 60.09, height: 33.07 },
  drinksRect: { x: 10.82, y: 40.0, width: 60.09, height: 36.75 },
  paymentReaderAnchor: { x: 86.55, y: 50.88 },
};
