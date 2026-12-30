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
  /card|charged|store|associate|cashier|exchange|customer/i,
  /barangay|province|municipality|\btin\b|\bctc\b/i,
  /^\W*$/,
];

// Quantity row printed under an item name: "1 4800092555008 56.50 56.50"
// (qty, barcode, unit price, amount). The barcode may be garbled by OCR.
const NUMERIC_ROW = /^\d{1,3}\S?\s+\S*\s*\d[\d,]*\.\d{2}\s+(\d[\d,]*\.\d{2})$/;

// Lines that describe an item instead of naming one: quantities, unit prices,
// and add-ons/modifiers printed under the item they belong to.
const DESCRIPTION_PATTERNS = [
  /^\d+\s*(?:x|×|@|pcs?|pieces?)\b/i, // "2 x 120.00", "1 pc", "2 pcs"
  /[x×@]\s*$/i, // "2 x", "@"
  /@\s*\d/, // "@ 60.00" (unit price)
  /^[+\-*•]/, // "+ extra cheese 20", "- discount"
  /^(?:qty|quantity|size|add|add-on|addon|note|with|w\/o?|no)\b/i,
];

// Tidies an item name: drops leading quantity/OCR noise and trailing product codes.
function cleanName(text) {
  return text
    .replace(/^\d+\s+/, '') // leading quantity: "1 Neverfull ..."
    .replace(/^[*'"`_\s]+/, '') // leading OCR noise: "*2'S" -> "2'S"
    .replace(/(\s+\S*\d\S*)+$/, '') // trailing product codes: "... 12X26", "... 1706"
    .replace(/[.\-:₱P$]+$/, '')
    .trim();
}

/**
 * @param {string[]} lines - raw text lines from OCR, top to bottom
 * @returns {{ name: string, price: number }[]}
 */
export function parseReceiptLines(lines) {
  const results = [];

  // Normalise first: collapse spaces and fix "$1,760,00" -> "$1,760.00".
  const cleaned = lines.map((raw) =>
    raw
      .replace(/\s+/g, ' ')
      .replace(/(\d),(\d{3}),(\d{2})\b/g, '$1$2.$3')
      .replace(/(\d),(\d{2})\b/g, '$1.$2')
      .trim(),
  );

  cleaned.forEach((line, i) => {
    if (!line) return;
    if (SKIP_PATTERNS.some((re) => re.test(line))) return;
    if (DESCRIPTION_PATTERNS.some((re) => re.test(line))) return;

    // Quantity row ("1 4800092555008 56.50 56.50"): the amount is the price,
    // and the name is the text line directly above it.
    const row = line.match(NUMERIC_ROW);
    if (row) {
      const prev = cleaned[i - 1] ?? '';
      const amount = parseFloat(row[1].replace(/,/g, ''));
      const name = cleanName(prev);
      if (amount > 0 && (name.match(/[a-z]/gi) || []).length >= 2) {
        results.push({ name, price: amount });
      }
      return;
    }

    // Name line that happens to end in digits, e.g. "... TOCTNO 1706",
    // followed by a quantity row. Its price comes from the row, not this line.
    const next = cleaned[i + 1] ?? '';
    if (NUMERIC_ROW.test(next)) return;

    const match = line.match(PRICE_AT_END);
    if (!match) return;

    const price = parseFloat(match[1].replace(/,/g, ''));
    if (Number.isNaN(price) || price <= 0) return;
    // Long whole numbers at the end are ZIP codes, barcodes or receipt numbers.
    if (!match[1].includes('.') && match[1].replace(/,/g, '').length >= 5) return;

    const name = cleanName(line.slice(0, match.index));
    if (!name || name.length < 2) return;
    // A real item name has letters; "2 x" or "1 1/2" are not names.
    if ((name.match(/[a-z]/gi) || []).length < 2) return;

    results.push({ name, price });
  });

  return results;
}
