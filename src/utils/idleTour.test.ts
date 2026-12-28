import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScrollDurationMs,
  computeSectionScrollTop,
  easeInOutSine,
  getNextTourIndex,
  getTourStop,
  IDLE_TOUR_STOPS,
} from './idleTour';

test('getNextTourIndex wraps around cleanly', () => {
  assert.equal(getNextTourIndex(0), 1);
  assert.equal(getNextTourIndex(IDLE_TOUR_STOPS.length - 1), 0);
  assert.equal(getNextTourIndex(2, 0), 0);
});

test('getTourStop cycles safely across sambutan, all 4 modules, and beranda', () => {
  assert.equal(getTourStop(0).sectionId, 'sambutan');
  const moduleIds = IDLE_TOUR_STOPS.filter((s) => s.kind === 'module').map((s) =>
    s.kind === 'module' ? s.moduleId : ''
  );
  assert.deepEqual(moduleIds, ['e-risalah', 'simpeg', 'sppd', 'me-tamiu']);
  assert.equal(getTourStop(IDLE_TOUR_STOPS.length - 1).sectionId, 'beranda');
  assert.equal(getTourStop(-1).sectionId, 'beranda');
});

test('computeSectionScrollTop accounts for sticky header height without going negative', () => {
  assert.equal(computeSectionScrollTop(500, 72, 24), 404);
  assert.equal(computeSectionScrollTop(40, 72, 24), 0);
});

test('easeInOutSine smoothly eases between 0 and 1', () => {
  assert.equal(easeInOutSine(0), 0);
  assert.ok(Math.abs(easeInOutSine(0.5) - 0.5) < 1e-12);
  assert.equal(easeInOutSine(1), 1);
  assert.equal(easeInOutSine(-0.5), 0);
  assert.equal(easeInOutSine(1.5), 1);
});

test('computeScrollDurationMs scales smoothly between 2.2s and 3.8s', () => {
  assert.equal(computeScrollDurationMs(0), 0);
  assert.equal(computeScrollDurationMs(400), 2_200);
  assert.equal(computeScrollDurationMs(1_000), 2_800);
  assert.equal(computeScrollDurationMs(3_000), 3_800);
});
