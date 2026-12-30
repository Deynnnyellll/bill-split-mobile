import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUtil } from './load-util.mjs';

const { getSplitStatus, countPendingSplits, SPLIT_STATUS } = await loadUtil('split-status');

test('a split without a status counts as pending', () => {
  assert.equal(getSplitStatus({ id: '1' }), SPLIT_STATUS.PENDING);
});

test('a split marked done reports done', () => {
  assert.equal(getSplitStatus({ id: '1', status: 'done' }), SPLIT_STATUS.DONE);
});

test('countPendingSplits counts only pending splits, including old records', () => {
  const splits = [
    { id: '1', status: 'pending' },
    { id: '2', status: 'done' },
    { id: '3' },
  ];
  assert.equal(countPendingSplits(splits), 2);
});

test('countPendingSplits returns 0 for empty or invalid input', () => {
  assert.equal(countPendingSplits([]), 0);
  assert.equal(countPendingSplits(null), 0);
});
