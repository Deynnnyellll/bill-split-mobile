// Unit tests for src/utils/parse-receipt-lines.jsx.
// Run with: npm test   (uses Node's built-in test runner, no extra deps)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUtil } from './load-util.mjs';

const { parseReceiptLines } = await loadUtil('parse-receipt-lines');

test('keeps plain item lines with their price', () => {
  const out = parseReceiptLines(['Chicken Adobo 120.00', 'Iced Tea 1,250.50', 'Pork Sisig 180']);
  assert.deepEqual(out, [
    { name: 'Chicken Adobo', price: 120 },
    { name: 'Iced Tea', price: 1250.5 },
    { name: 'Pork Sisig', price: 180 },
  ]);
});

test('drops quantity, unit-price and modifier lines', () => {
  const out = parseReceiptLines(['2 x 120.00', '@ 60.00', '+ extra rice 20', 'Qty 2', '1 pc']);
  assert.deepEqual(out, []);
});

test('drops totals, tax and payment lines', () => {
  const out = parseReceiptLines(['Subtotal 300.00', 'Total 300.00', 'Tax 12.00', 'Cash 500.00', 'Change 20.00']);
  assert.deepEqual(out, []);
});

test('reads name on one line and quantity row below it', () => {
  const out = parseReceiptLines([
    'PRINGLES ORIGINAL 12X26',
    '12 888467100260 26.75 321.00',
  ]);
  assert.deepEqual(out, [{ name: 'PRINGLES ORIGINAL', price: 321 }]);
});

test('reads comma-as-decimal amounts such as $1,760,00', () => {
  const out = parseReceiptLines(['1 Neverfull MM Monogram $1,760,00']);
  assert.deepEqual(out, [{ name: 'Neverfull MM Monogram', price: 1760 }]);
});

test('drops long numbers such as ZIP codes and receipt numbers', () => {
  const out = parseReceiptLines(['New York, NY 10022', 'CTC7904606 NINI 20285871']);
  assert.deepEqual(out, []);
});

test('empty input returns an empty list', () => {
  assert.deepEqual(parseReceiptLines([]), []);
  assert.deepEqual(parseReceiptLines(['', '   ']), []);
});
