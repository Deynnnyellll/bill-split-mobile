// Unit tests for src/utils/split-ratio.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUtil } from './load-util.mjs';

const { defaultPercents, getFractions, getShares, isPercentValid, SPLIT_MODES } =
  await loadUtil('split-ratio');

test('defaultPercents splits equally and sums to 100', () => {
  const p = defaultPercents(['a', 'b', 'c']);
  assert.deepEqual(p, { a: 33.33, b: 33.33, c: 33.34 });
  assert.equal(Math.round((p.a + p.b + p.c) * 100) / 100, 100);
});

test('defaultPercents returns empty object for no sharers', () => {
  assert.deepEqual(defaultPercents([]), {});
});

test('getFractions uses an equal split when there is no ratio', () => {
  assert.deepEqual(getFractions(['a', 'b'], undefined), { a: 0.5, b: 0.5 });
});

test('getFractions uses percent values when mode is percent', () => {
  const ratio = { mode: SPLIT_MODES.PERCENT, percents: { a: 75, b: 25 } };
  assert.deepEqual(getFractions(['a', 'b'], ratio), { a: 0.75, b: 0.25 });
});

test('getShares multiplies the item price by each fraction', () => {
  const ratio = { mode: SPLIT_MODES.PERCENT, percents: { a: 60, b: 40 } };
  assert.deepEqual(getShares({ price: 200 }, ['a', 'b'], ratio), { a: 120, b: 80 });
});

test('isPercentValid is true only when percents sum to 100', () => {
  const ok = { mode: SPLIT_MODES.PERCENT, percents: { a: 60, b: 40 } };
  const bad = { mode: SPLIT_MODES.PERCENT, percents: { a: 60, b: 30 } };
  assert.equal(isPercentValid(['a', 'b'], ok), true);
  assert.equal(isPercentValid(['a', 'b'], bad), false);
});

test('isPercentValid is true for equal mode or no ratio', () => {
  assert.equal(isPercentValid(['a', 'b'], undefined), true);
  assert.equal(isPercentValid(['a', 'b'], { mode: SPLIT_MODES.EQUAL }), true);
});
