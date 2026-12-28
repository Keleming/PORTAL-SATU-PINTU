import { ModuleId } from '../types/portal';

export type IdleTourStop =
  | { kind: 'section'; sectionId: 'beranda' | 'sambutan'; durationMs: number }
  | { kind: 'module'; sectionId: 'modul'; moduleId: ModuleId; durationMs: number };

export const IDLE_DELAY_MS = 12_000;

export const IDLE_TOUR_STOPS: IdleTourStop[] = [
  { kind: 'section', sectionId: 'sambutan', durationMs: 9_000 },
  { kind: 'module', sectionId: 'modul', moduleId: 'e-risalah', durationMs: 5_000 },
  { kind: 'module', sectionId: 'modul', moduleId: 'simpeg', durationMs: 5_000 },
  { kind: 'module', sectionId: 'modul', moduleId: 'sppd', durationMs: 5_000 },
  { kind: 'module', sectionId: 'modul', moduleId: 'me-tamiu', durationMs: 5_000 },
  { kind: 'section', sectionId: 'beranda', durationMs: 9_000 },
];

export function getNextTourIndex(currentIndex: number, totalStops = IDLE_TOUR_STOPS.length): number {
  if (totalStops <= 0) return 0;
  return (currentIndex + 1) % totalStops;
}

export function getTourStop(index: number): IdleTourStop {
  const safeIndex = ((index % IDLE_TOUR_STOPS.length) + IDLE_TOUR_STOPS.length) % IDLE_TOUR_STOPS.length;
  return IDLE_TOUR_STOPS[safeIndex];
}

export function computeSectionScrollTop(
  elementTopInDocument: number,
  stickyHeaderHeight: number,
  extraOffset = 24
): number {
  return Math.max(0, Math.round(elementTopInDocument - stickyHeaderHeight - extraOffset));
}

export function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped === 0) return 0;
  if (clamped === 1) return 1;
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

export function computeScrollDurationMs(distancePx: number): number {
  const absDistance = Math.abs(distancePx);
  if (absDistance < 10) return 0;
  // Gentle cinematic glide scaled by travel distance (2.2s to 3.8s)
  return Math.min(3_800, Math.max(2_200, Math.round(absDistance * 2.8)));
}
