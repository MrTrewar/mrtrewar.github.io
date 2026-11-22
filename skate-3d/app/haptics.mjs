// Vibration (spec 10, prepared for Android): short pulses on a crash and a bail while the setting
// is on. Browsers without navigator.vibrate (iOS, desktop) ignore it.
import { storedSettings } from "./settings.mjs";

const PATTERNS = Object.freeze({ crash: [60, 40, 90], bail: [25] });

export const vibrationAvailable = () =>
  typeof globalThis.navigator?.vibrate === "function";

export function buzz(kind) {
  if (!storedSettings().vibration || !vibrationAvailable()) return;
  try {
    navigator.vibrate(PATTERNS[kind] || 0);
  } catch {
    // a blocked vibration is not an error for the game
  }
}
