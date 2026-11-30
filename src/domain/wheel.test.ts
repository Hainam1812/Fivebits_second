import test from 'node:test';
import assert from 'node:assert/strict';
import { WHEEL_PRIZES, WHEEL_REAL_SPIN_STORAGE_KEY } from '../data/wheelPrizes.js';
import {
  computeSpinTargetRotation,
  getPrizeIndexAtRotation,
  pickWeightedPrize,
  readStoredWheelWin,
  saveStoredWheelWin,
} from './wheel.js';

test('WHEEL_PRIZES defines 8 segments with positive weights', () => {
  assert.equal(WHEEL_PRIZES.length, 8);
  const totalWeight = WHEEL_PRIZES.reduce((sum, item) => sum + item.weight, 0);
  assert.equal(totalWeight, 100);
  assert.ok(WHEEL_PRIZES.every(item => item.weight > 0));
});

test('pickWeightedPrize respects cumulative weight distribution and skips zero-weight items', () => {
  const custom = [
    { id: 'a', weight: 0 },
    { id: 'b', weight: 20 },
    { id: 'c', weight: 80 },
  ];

  assert.equal(pickWeightedPrize(custom, () => 0).prize.id, 'b');
  assert.equal(pickWeightedPrize(custom, () => 0.19).prize.id, 'b');
  assert.equal(pickWeightedPrize(custom, () => 0.21).prize.id, 'c');
  assert.equal(pickWeightedPrize(custom, () => 0.9999).prize.id, 'c');
});

test('computeSpinTargetRotation spins >= 5 full turns and always lands inside target wedge away from borders', () => {
  const count = WHEEL_PRIZES.length;
  const sliceDeg = 360 / count;
  let current = 0;

  for (let trial = 0; trial < 200; trial++) {
    const targetIdx = trial % count;
    const rngVal = ((trial * 37) % 100) / 100;
    const next = computeSpinTargetRotation(current, targetIdx, count, () => rngVal, 5);

    assert.ok(next - current >= 5 * 360, 'Spin delta must be at least 5 full turns');
    assert.equal(getPrizeIndexAtRotation(next, count), targetIdx);

    const wheelAngle = ((360 - (next % 360)) + 360) % 360;
    const offsetInSlice = wheelAngle - targetIdx * sliceDeg;
    assert.ok(offsetInSlice >= sliceDeg * 0.2 && offsetInSlice <= sliceDeg * 0.8, 'Needle should land safely inside wedge');

    current = next;
  }
});

test('readStoredWheelWin & saveStoredWheelWin persist real wins safely and reject malformed or extra-spin entries', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  assert.equal(readStoredWheelWin(WHEEL_PRIZES, mockStorage), null);

  map.set(WHEEL_REAL_SPIN_STORAGE_KEY, '{broken json');
  assert.equal(readStoredWheelWin(WHEEL_PRIZES, mockStorage), null);

  saveStoredWheelWin(
    { prizeId: 'prize-extra-spin', prizeLabel: '+1 lượt quay thử', spunAt: '2026-11-29T00:00:00Z' },
    mockStorage
  );
  assert.equal(readStoredWheelWin(WHEEL_PRIZES, mockStorage), null);

  saveStoredWheelWin(
    { prizeId: 'prize-ps5', prizeLabel: 'PS5', spunAt: '2026-11-29T00:00:00Z' },
    mockStorage
  );
  const loaded = readStoredWheelWin(WHEEL_PRIZES, mockStorage);
  assert.deepEqual(loaded, {
    prizeId: 'prize-ps5',
    prizeLabel: 'PS5',
    spunAt: '2026-11-29T00:00:00Z',
  });
});
