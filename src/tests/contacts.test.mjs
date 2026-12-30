// Unit tests for src/utils/contacts.jsx (saved trainers and payment methods).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadUtil } from './load-util.mjs';

const {
  createContact,
  createPayment,
  addPayment,
  removePayment,
  setDefaultPayment,
  getDefaultPayment,
  isPaymentComplete,
  filterContacts,
  groupContactsByLetter,
  findContactByName,
  findSelfContact,
  isNameTaken,
  renameContact,
} = await loadUtil('contacts');

const gcash = createPayment({ id: 'p1', provider: 'GCash', accountName: 'Keanu', accountNumber: '09111' });
const maya = createPayment({ id: 'p2', provider: 'Maya', accountName: 'Didin', accountNumber: '0917' });

test('createContact trims and collapses the name', () => {
  assert.equal(createContact({ id: 'c1', name: '  Ash   Ketchum ' }).name, 'Ash Ketchum');
});

test('first payment added becomes the default', () => {
  const c = addPayment(createContact({ id: 'c1', name: 'Didin' }), gcash);
  assert.equal(c.payments[0].isDefault, true);
});

test('adding a second payment keeps the first as default', () => {
  const c = addPayment(addPayment(createContact({ id: 'c1', name: 'Didin' }), gcash), maya);
  assert.deepEqual(c.payments.map((p) => p.isDefault), [true, false]);
});

test('setDefaultPayment moves the default and clears the others', () => {
  let c = addPayment(addPayment(createContact({ id: 'c1', name: 'Didin' }), gcash), maya);
  c = setDefaultPayment(c, 'p2');
  assert.deepEqual(c.payments.map((p) => p.isDefault), [false, true]);
  assert.equal(getDefaultPayment(c).provider, 'Maya');
});

test('removing the default payment promotes the next one', () => {
  let c = addPayment(addPayment(createContact({ id: 'c1', name: 'Didin' }), gcash), maya);
  c = removePayment(c, 'p1');
  assert.equal(c.payments.length, 1);
  assert.equal(c.payments[0].isDefault, true);
});

test('removing the last payment leaves no default', () => {
  let c = addPayment(createContact({ id: 'c1', name: 'Didin' }), gcash);
  c = removePayment(c, 'p1');
  assert.deepEqual(c.payments, []);
  assert.equal(getDefaultPayment(c), null);
});

test('addPayment does not mutate the original contact', () => {
  const original = createContact({ id: 'c1', name: 'Didin' });
  addPayment(original, gcash);
  assert.deepEqual(original.payments, []);
});

test('payment is complete with a number or a QR code, not with a name alone', () => {
  assert.equal(isPaymentComplete(gcash), true);
  assert.equal(isPaymentComplete(createPayment({ id: 'p3', provider: 'Bank', qrUri: 'file://qr.png' })), true);
  assert.equal(isPaymentComplete(createPayment({ id: 'p4', provider: 'Bank', accountName: 'Only a name' })), false);
  assert.equal(isPaymentComplete(null), false);
});

test('filterContacts matches name, provider and account number', () => {
  const contacts = [
    addPayment(createContact({ id: 'c1', name: 'Danyel' }), gcash),
    addPayment(createContact({ id: 'c2', name: 'Didin' }), maya),
  ];
  assert.deepEqual(filterContacts(contacts, 'dany').map((c) => c.id), ['c1']);
  assert.deepEqual(filterContacts(contacts, 'maya').map((c) => c.id), ['c2']);
  assert.deepEqual(filterContacts(contacts, '09111').map((c) => c.id), ['c1']);
  assert.equal(filterContacts(contacts, '').length, 2);
});

test('groupContactsByLetter sorts A–Z and groups by first letter', () => {
  const contacts = [
    createContact({ id: 'c1', name: 'Golay' }),
    createContact({ id: 'c2', name: 'Danyel' }),
    createContact({ id: 'c3', name: 'Didin' }),
    createContact({ id: 'c4', name: '9Lives' }),
  ];
  const groups = groupContactsByLetter(contacts);
  assert.deepEqual(groups.map((g) => g.letter), ['#', 'D', 'G']);
  assert.deepEqual(groups[1].items.map((c) => c.name), ['Danyel', 'Didin']);
});

test('findSelfContact returns the Myself contact or null', () => {
  const me = { ...createContact({ id: 'me', name: 'Danyel' }), isSelf: true };
  assert.equal(findSelfContact([createContact({ id: 'c1', name: 'Didin' }), me]).id, 'me');
  assert.equal(findSelfContact([createContact({ id: 'c1', name: 'Didin' })]), null);
});

test('findContactByName matches case-insensitively and returns null when absent', () => {
  const contacts = [createContact({ id: 'c1', name: 'Didin' })];
  assert.equal(findContactByName(contacts, 'didin').id, 'c1');

test('isNameTaken is case-insensitive and ignores the contact being renamed', () => {
  const contacts = [createContact({ id: 'c1', name: 'Didin' }), createContact({ id: 'c2', name: 'Keanu' })];
  assert.equal(isNameTaken(contacts, 'didin'), true);
  assert.equal(isNameTaken(contacts, 'Didin', 'c1'), false);
  assert.equal(isNameTaken(contacts, 'Danyel'), false);
});

test('renameContact keeps payments and the Myself flag', () => {
  const me = { ...addPayment(createContact({ id: 'me', name: 'Danyel' }), gcash), isSelf: true };
  const renamed = renameContact(me, '  Danyel   R. ');
  assert.equal(renamed.name, 'Danyel R.');
  assert.equal(renamed.isSelf, true);
  assert.equal(renamed.payments.length, 1);
});

  assert.equal(findContactByName(contacts, 'Keanu'), null);
});
