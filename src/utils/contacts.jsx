// utils/contacts.jsx
// Pure helpers for saved trainers (contacts) and their payment methods.
// No storage or React imports, so these can be unit tested in Node.
//
// Shape:
// {
//   id, name, createdAt,
//   payments: [{ id, provider, accountName, accountNumber, qrUri, isDefault }]
// }

export const PAYMENT_PROVIDERS = ['GCash', 'Maya', 'Bank', 'Other'];

const normalizeName = (name) => String(name ?? '').trim().replace(/\s+/g, ' ');

/** Returns a new contact object. Name is trimmed; id is supplied by the caller. */
export function createContact({ id, name }) {
  return { id, name: normalizeName(name), createdAt: 0, payments: [] };
}

/** True when the name is usable: at least one letter. */
export function isValidContactName(name) {
  return (normalizeName(name).match(/[a-z]/gi) || []).length >= 1;
}

/** Returns a payment method. Empty strings are kept so the UI can show "missing" fields. */
export function createPayment({ id, provider, accountName = '', accountNumber = '', qrUri = null }) {
  return {
    id,
    provider,
    accountName: String(accountName).trim(),
    accountNumber: String(accountNumber).trim(),
    qrUri,
    isDefault: false,
  };
}

/**
 * A payment method needs either a number or a QR code to be usable on a receipt.
 * Account name alone is not enough.
 */
export function isPaymentComplete(payment) {
  return !!payment && (!!payment.accountNumber || !!payment.qrUri);
}

/**
 * Adds a payment to a contact. The first usable payment becomes the default.
 * Returns a new contact; the input is not mutated.
 */
export function addPayment(contact, payment) {
  const payments = [...(contact.payments ?? []), { ...payment, isDefault: false }];
  return { ...contact, payments: ensureDefault(payments) };
}

/** Removes a payment by id and re-picks a default if needed. */
export function removePayment(contact, paymentId) {
  const payments = (contact.payments ?? []).filter((p) => p.id !== paymentId);
  return { ...contact, payments: ensureDefault(payments) };
}

/** Marks one payment as the default and clears the flag on the others. */
export function setDefaultPayment(contact, paymentId) {
  const payments = (contact.payments ?? []).map((p) => ({ ...p, isDefault: p.id === paymentId }));
  return { ...contact, payments };
}

/** Returns the default payment, or the first one, or null. */
export function getDefaultPayment(contact) {
  const payments = contact?.payments ?? [];
  return payments.find((p) => p.isDefault) ?? payments[0] ?? null;
}

// Keeps exactly one default when there are payments; none when there are none.
function ensureDefault(payments) {
  if (payments.length === 0) return [];
  const hasDefault = payments.some((p) => p.isDefault);
  return payments.map((p, idx) => ({
    ...p,
    isDefault: hasDefault ? p.isDefault && payments.findIndex((x) => x.isDefault) === idx : idx === 0,
  }));
}

/** Case-insensitive search across trainer name and payment details. */
export function filterContacts(contacts, query) {
  const q = normalizeName(query).toLowerCase();
  if (!q) return contacts;
  return contacts.filter((c) => {
    if (c.name.toLowerCase().includes(q)) return true;
    return (c.payments ?? []).some(
      (p) =>
        p.provider.toLowerCase().includes(q) ||
        p.accountName.toLowerCase().includes(q) ||
        p.accountNumber.toLowerCase().includes(q),
    );
  });
}

/** Sorts A–Z by name and groups by first letter (non-letters go to "#"). */
export function groupContactsByLetter(contacts) {
  const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  const groups = [];
  sorted.forEach((c) => {
    const first = c.name.charAt(0).toUpperCase();
    const letter = /[A-Z]/.test(first) ? first : '#';
    const last = groups[groups.length - 1];
    if (last && last.letter === letter) last.items.push(c);
    else groups.push({ letter, items: [c] });
  });
  return groups;
}

/**
 * Finds the saved contact that matches a trainer name on a bill
 * (case-insensitive). Used to attach payment options to a funder.
 */
export function findContactByName(contacts, name) {
  const target = normalizeName(name).toLowerCase();
  return contacts.find((c) => c.name.toLowerCase() === target) ?? null;
}

/** Returns the "Myself" contact (the user's own name and payments), or null. */
export function findSelfContact(contacts) {
  return contacts.find((c) => c.isSelf) ?? null;
}

/**
 * True when another trainer already uses this name (case-insensitive).
 * Pass the id of the contact being renamed so it doesn't clash with itself.
 */
export function isNameTaken(contacts, name, exceptId = null) {
  const target = normalizeName(name).toLowerCase();
  return contacts.some((c) => c.id !== exceptId && c.name.toLowerCase() === target);
}

/** Returns a copy of the contact with a new name. Keeps payments and the Myself flag. */
export function renameContact(contact, name) {
  return { ...contact, name: normalizeName(name) };
}
