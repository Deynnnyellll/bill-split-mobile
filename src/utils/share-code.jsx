import LZString from 'lz-string';

// Compact share format (v2). Short keys and index-based references keep the
// QR code small. Old payloads (plain JSON with items/members) still decode.
//
// v2 shape:
// { v: 2, t: total,
//   m: [[name, typeIndex, isFunder(0|1)], ...],   // members, index = position
//   i: [[name, price, category, [sharerIdx...], funderIdx|-1], ...] }
const TYPE_LABELS = ['Grass', 'Fire', 'Water'];

export function toCompact({ items, members, total, assignments, itemFunders }) {
  const indexOf = new Map(members.map((m, idx) => [m.id, idx]));
  return {
    v: 2,
    t: Number(total) || 0,
    m: members.map((m) => [
      m.name,
      Math.max(TYPE_LABELS.indexOf(m.type?.label), 0),
      m.isFunder ? 1 : 0,
    ]),
    i: items.map((item) => {
      const sharers = (assignments?.[item.id] ?? [])
        .map((id) => indexOf.get(id))
        .filter((idx) => idx !== undefined);
      const funderIdx = itemFunders?.[item.id] != null ? indexOf.get(itemFunders[item.id]) : undefined;
      return [item.name, Number(item.price), item.category ?? '', sharers, funderIdx ?? -1];
    }),
  };
}

// Rebuilds the full { items, members, total, assignments, itemFunders } shape
// that ReceiptView and the history records expect.
export function fromCompact(data) {
  const TYPES = [
    { label: 'Grass', bg: '#B7E4B0', border: '#4C9A4C', text: '#2F6B2F' },
    { label: 'Fire', bg: '#F5A3A0', border: '#C1524C', text: '#8A2F2A' },
    { label: 'Water', bg: '#A9D9F2', border: '#3E82AE', text: '#2A5A78' },
  ];
  const members = data.m.map(([name, typeIdx, funder], idx) => ({
    id: `m${idx}`,
    name,
    type: TYPES[typeIdx] ?? TYPES[0],
    isFunder: funder === 1,
  }));
  const items = data.i.map(([name, price, category], idx) => ({
    id: `i${idx}`,
    name,
    price,
    category,
  }));
  const assignments = {};
  const itemFunders = {};
  data.i.forEach(([, , , sharers, funderIdx], idx) => {
    assignments[`i${idx}`] = sharers.map((s) => `m${s}`);
    if (funderIdx >= 0) itemFunders[`i${idx}`] = `m${funderIdx}`;
  });
  return { items, members, total: data.t, assignments, itemFunders };
}

export function encodeReceipt(receipt) {
  return LZString.compressToEncodedURIComponent(JSON.stringify(toCompact(receipt)));
}

export function decodeReceipt(code) {
  if (!code || typeof code !== 'string') return null;

  const trimmed = code.trim().replace(/^bill\s*splitter\s*code\s*[:\-]?\s*/i, '');

  let json;
  try {
    json = LZString.decompressFromEncodedURIComponent(trimmed);
  } catch {
    return null;
  }
  if (!json) return null;

  let data;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }

  // v2 compact format
  if (data && data.v === 2 && Array.isArray(data.m) && Array.isArray(data.i)) {
    return fromCompact(data);
  }

  // legacy full-object format
  if (!data || !Array.isArray(data.items) || !Array.isArray(data.members)) return null;
  return data;
}

