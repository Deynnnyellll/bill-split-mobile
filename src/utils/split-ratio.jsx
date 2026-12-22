// utils/split-ratio.jsx
// Per-item split rules. An item with no entry in `splitRatios` (or mode
// 'equal') is divided evenly among its sharers.
//
// Shape: { [itemId]: { mode: 'percent', percents: { [memberId]: number } } }
// Percents for an item should sum to 100.

export const SPLIT_MODES = { EQUAL: 'equal', PERCENT: 'percent' };

/** Returns the default percent split for a list of sharers (equal, rounded to 2dp). */
export function defaultPercents(sharers) {
  if (sharers.length === 0) return {};
  const base = Math.floor((100 / sharers.length) * 100) / 100;
  const percents = {};
  let used = 0;
  sharers.forEach((id, idx) => {
    if (idx === sharers.length - 1) {
      percents[id] = Math.round((100 - used) * 100) / 100;
    } else {
      percents[id] = base;
      used += base;
    }
  });
  return percents;
}

/** Fraction (0..1) each sharer pays for an item. */
export function getFractions(sharers, ratio) {
  const fractions = {};
  if (sharers.length === 0) return fractions;

  if (ratio?.mode === SPLIT_MODES.PERCENT) {
    sharers.forEach((id) => {
      fractions[id] = (ratio.percents?.[id] ?? 0) / 100;
    });
    return fractions;
  }

  sharers.forEach((id) => {
    fractions[id] = 1 / sharers.length;
  });
  return fractions;
}

/** Amount (in pesos) each sharer pays for one item. */
export function getShares(item, sharers, ratio) {
  const fractions = getFractions(sharers, ratio);
  const shares = {};
  Object.entries(fractions).forEach(([id, f]) => {
    shares[id] = item.price * f;
  });
  return shares;
}

/** True when a percent split sums to 100 for the given sharers. */
export function isPercentValid(sharers, ratio) {
  if (!ratio || ratio.mode !== SPLIT_MODES.PERCENT) return true;
  const sum = sharers.reduce((s, id) => s + (ratio.percents?.[id] ?? 0), 0);
  return Math.abs(sum - 100) < 0.01;
}
