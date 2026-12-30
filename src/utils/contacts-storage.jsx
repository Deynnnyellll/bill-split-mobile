// utils/contacts-storage.jsx
// Persists saved trainers and their payment methods to device storage.
// Same pattern as split-history.jsx.

import AsyncStorage from '@react-native-async-storage/async-storage';

const CONTACTS_KEY = 'bill-splitter:contacts';

/** Returns all saved contacts, in the order they were added. */
export async function getContacts() {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Failed to read contacts:', err);
    return [];
  }
}

/** Replaces the whole list. Returns true when saved. */
export async function saveContacts(contacts) {
  try {
    await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    return true;
  } catch (err) {
    console.warn('Failed to save contacts:', err);
    return false;
  }
}

/** Clears all saved contacts. */
export async function clearContacts() {
  try {
    await AsyncStorage.removeItem(CONTACTS_KEY);
  } catch (err) {
    console.warn('Failed to clear contacts:', err);
  }
}
