// utils/parse-receipt-lines.jsx
// Turns raw OCR text lines into candidate bill items. Pure function, no native
// deps, so it can be tested on its own. Output is only a *suggestion*: the user
// reviews and edits every row on the scan screen before anything is saved.

// Matches a price at the end of a line, e.g. "120", "120.00", "1,250.50", "₱120".
const PRICE_AT_END = /(?:₱|P)?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*$/;

// Lines that are almost never food/items on a receipt.
const SKIP_PATTERNS = [
  /total/i,
  /subtotal/i,
  /tax|vat/i,
  /change|cash|tender|payment|amount due/i,
  /discount|service charge|svc/i,
  /receipt|invoice|tel|www|thank/i,
  /^\W*$/,
];

/**
 * @param {string[]} lines - raw text lines from OCR, top to bottom
 * @returns {{ name: string, price: number }[]}
 */
export function parseReceiptLines(lines) {
  const results = [];

  lines.forEach((raw) => {
    const line = raw.replace(/\s+/g, ' ').trim();
    if (!line) return;
    if (SKIP_PATTERNS.some((re) => re.test(line))) return;

    const match = line.match(PRICE_AT_END);
    if (!match) return;

    const price = parseFloat(match[1].replace(/,/g, ''));
    if (Number.isNaN(price) || price <= 0) return;

    const name = line.slice(0, match.index).replace(/[.\-:₱P]+$/, '').trim();
    if (!name || name.length < 2) return;

    results.push({ name, price });
  });

  return results;
}
