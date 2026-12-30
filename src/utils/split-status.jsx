// Pure helpers for split status. No imports, so tests can load this file directly.
// A split is either 'pending' (payments not yet settled) or 'done'.
// Records saved before statuses existed have no status and count as 'pending'.

export const SPLIT_STATUS = {
  PENDING: 'pending',
  DONE: 'done',
};

export function getSplitStatus(split) {
  return split?.status === SPLIT_STATUS.DONE ? SPLIT_STATUS.DONE : SPLIT_STATUS.PENDING;
}

export function countPendingSplits(splits) {
  if (!Array.isArray(splits)) return 0;
  return splits.filter((split) => getSplitStatus(split) === SPLIT_STATUS.PENDING).length;
}
