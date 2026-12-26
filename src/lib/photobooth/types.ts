export type FilterId =
  | 'clean-glow'
  | 'digicam-2000s'
  | 'warm-disposable'
  | 'flash-night'
  | 'bw-classic';

export type TimerOption = 3 | 5 | 10;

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
