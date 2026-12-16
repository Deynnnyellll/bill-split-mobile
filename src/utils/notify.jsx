// Shared toast notifier. Screens call notify(title, message) and the
// <ToastHost /> mounted in the root layout renders it as a floating banner.
// This works the same on web, the installed PWA, and native.
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notify(title, message) {
  const toast = { title, message, id: Date.now() };
  listeners.forEach((listener) => listener(toast));
}
