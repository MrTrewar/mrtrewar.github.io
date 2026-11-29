// Vibration (spec 9 and 10, Android): short pulses on landings, bails, SPECIAL and crashes, in the
// angel section on a broken shield and the final hit, while the setting is on. Browsers without
// navigator.vibrate (iOS, desktop) ignore it; Chrome needs a gesture first, which every run has.
import { storedSettings } from "./settings.mjs";

export const PATTERNS = Object.freeze({
  crash: [60, 40, 90],
  bail: [25],
  land: [12],
  perfect: [18, 30, 18],
  special: [20, 30, 20, 30, 40],
  shield: [30],
  shock: [40],
  angelOver: [60, 40, 90],
});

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
