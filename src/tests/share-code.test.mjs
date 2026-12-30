// Unit tests for src/utils/share-code.jsx (encode/decode round trip).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUtil } from './load-util.mjs';

const { encodeReceipt, decodeReceipt } = await loadUtil('share-code');

const TYPE_GRASS = { label: 'Grass', bg: '#B7E4B0', border: '#4C9A4C', text: '#2F6B2F' };
const TYPE_FIRE = { label: 'Fire', bg: '#F5A3A0', border: '#C1524C', text: '#8A2F2A' };

const receipt = {
  total: 300,
  members: [
    { id: 'm0', name: 'Ash', type: TYPE_GRASS, isFunder: true },
    { id: 'm1', name: 'Misty', type: TYPE_FIRE, isFunder: false },
  ],
  items: [
    { id: 'i0', name: 'Chicken Adobo', price: 120, category: 'Food' },
    { id: 'i1', name: 'Iced Tea', price: 180, category: '' },
  ],
  assignments: { i0: ['m0', 'm1'], i1: ['m1'] },
  itemFunders: { i1: 'm0' },
  splitRatios: { i0: { mode: 'percent', percents: { m0: 25, m1: 75 } } },
};

test('encode then decode restores items, members and total', () => {
  const decoded = decodeReceipt(encodeReceipt(receipt));
  assert.equal(decoded.total, 300);
  assert.deepEqual(decoded.items.map((i) => [i.name, i.price]), [
    ['Chicken Adobo', 120],
    ['Iced Tea', 180],
  ]);
  assert.deepEqual(decoded.members.map((m) => [m.name, m.isFunder]), [
    ['Ash', true],
    ['Misty', false],
  ]);
});

test('encode then decode restores assignments, funders and percent ratios', () => {
  const decoded = decodeReceipt(encodeReceipt(receipt));
  assert.deepEqual(decoded.assignments, { i0: ['m0', 'm1'], i1: ['m1'] });
  assert.deepEqual(decoded.itemFunders, { i1: 'm0' });
  assert.deepEqual(decoded.splitRatios.i0, { mode: 'percent', percents: { m0: 25, m1: 75 } });
});

test('decode accepts the "Bill Splitter Code:" prefix and surrounding spaces', () => {
  const code = encodeReceipt(receipt);
  assert.ok(decodeReceipt(`  Bill Splitter Code: ${code}  `));
});

test('decode rebuilds per-member assignedItems and totalOwed', () => {
  const decoded = decodeReceipt(encodeReceipt(receipt));
  const ash = decoded.members.find((m) => m.name === 'Ash');
  const misty = decoded.members.find((m) => m.name === 'Misty');
  // Chicken Adobo (120) split 25/75; Iced Tea (180) split equally between Misty only.
  assert.deepEqual(ash.assignedItems, [{ id: 'i0', name: 'Chicken Adobo', price: 30 }]);
  assert.equal(ash.totalOwed, 30);
  assert.deepEqual(misty.assignedItems, [
    { id: 'i0', name: 'Chicken Adobo', price: 90 },
    { id: 'i1', name: 'Iced Tea', price: 180 },
  ]);
  assert.equal(misty.totalOwed, 270);
});

test('decode returns null for empty, non-string or garbage input', () => {
  assert.equal(decodeReceipt(''), null);
  assert.equal(decodeReceipt(undefined), null);
  assert.equal(decodeReceipt(12345), null);
  assert.equal(decodeReceipt('not-a-real-code!!!'), null);
});
