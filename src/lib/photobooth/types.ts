export type FilterId =
  | 'clean-glow'
  | 'digicam-2000s'
  | 'warm-disposable'
  | 'flash-night'
  | 'bw-classic';

export type TimerOption = 3 | 5 | 10;

export type ArStickerId =
  | 'kacamata-pixel'
  | 'kacamata-retro'
  | 'kumis-klasik'
  | 'peci-keren'
  | 'pita-coquette'
  | 'mahkota-2027'
  | 'pipi-merona';

export interface Point2D {
  x: number;
  y: number;
}

export interface TrackedFace {
  eyesCenter: Point2D;
  eyeDistance: number;
  rollAngle: number;
  mustacheCenter: Point2D;
  foreheadTop: Point2D;
  leftCheek: Point2D;
  rightCheek: Point2D;
}

export interface CapturedPhoto {
  id: string;
  blobUrl: string;
  blob: Blob;
  width: number;
  height: number;
  filter: FilterId;
  fisheyeApplied: boolean;
  timestamp: number;
}

export interface FilterPreset {
  id: FilterId;
  label: string;
  shortLabel: string;
  badgeColor: string;
  cssFilter: string;
}
