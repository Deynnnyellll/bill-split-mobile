import AsyncStorage from '@react-native-async-storage/async-storage';

// Bump this when there are new updates to show. The screen appears once per version.
export const WHATS_NEW_VERSION = '2026-12-30';
const SEEN_KEY = 'bill-splitter:whats-new-seen';

export async function hasSeenWhatsNew() {
  try {
    const seen = await AsyncStorage.getItem(SEEN_KEY);
    return seen === WHATS_NEW_VERSION;
  } catch (err) {
    console.warn('Failed to read what\'s new flag:', err);
    return true; // If storage fails, don't block the user with the screen.
  }
}

export async function markWhatsNewSeen() {
  try {
    await AsyncStorage.setItem(SEEN_KEY, WHATS_NEW_VERSION);
  } catch (err) {
    console.warn('Failed to save what\'s new flag:', err);
  }
}
