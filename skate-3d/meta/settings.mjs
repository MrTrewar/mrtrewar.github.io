// Player settings (spec 10), stored per browser: sound on/off with effect and music volume (phase
// 6), vibration (Android), reduced motion (null follows the system setting prefers-reduced-motion)
// and assist mode (tempo 80 %, own record list). Pure: storage is passed in.
export const SETTINGS_KEY = "jungle-ride:ride-v5:settings";
export const ASSIST_TEMPO = 0.8;
// Sound is on by default since phase 6 (spec 15). Phase 4 stored "sound: false" as its default
// with every change, so a stored sound value only counts when it was saved with this mark.
export const SOUND_CHOICE = 6;

export const DEFAULT_SETTINGS = Object.freeze({
  sound: true,
  effects: 80,
  music: 60,
  vibration: true,
  reducedMotion: null,
  assist: false,
});

const FIELDS = Object.freeze({
  sound: (value) => typeof value === "boolean",
  effects: (value) => Number.isInteger(value) && value >= 0 && value <= 100,
  music: (value) => Number.isInteger(value) && value >= 0 && value <= 100,
  vibration: (value) => typeof value === "boolean",
  reducedMotion: (value) => value === null || typeof value === "boolean",
  assist: (value) => typeof value === "boolean",
});

// Takes every valid field over and keeps the default for the rest.
export function parseSettings(text) {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object") return DEFAULT_SETTINGS;
    const counts = (name) =>
      FIELDS[name](data[name]) &&
      (name !== "sound" || data.soundChoice === SOUND_CHOICE);
    return Object.freeze(
      Object.fromEntries(
        Object.entries(DEFAULT_SETTINGS).map(([name, fallback]) => [
          name,
          counts(name) ? data[name] : fallback,
        ]),
      ),
    );
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function readSettings(storage) {
  try {
    const text = storage?.getItem(SETTINGS_KEY);
    return text ? parseSettings(text) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Returns the merged settings; invalid fields in the patch are ignored.
export function changeSettings(current, patch) {
  const valid = Object.entries(patch).filter(
    ([name, value]) => name in FIELDS && FIELDS[name](value),
  );
  return Object.freeze({ ...current, ...Object.fromEntries(valid) });
}

export function saveSettings(storage, settings) {
  try {
    storage?.setItem(
      SETTINGS_KEY,
      JSON.stringify({ ...settings, soundChoice: SOUND_CHOICE }),
    );
    return true;
  } catch {
    return false;
  }
}

// Reduced motion in effect: the player's choice, else the system setting.
export const motionReduced = (settings, systemReduced) =>
  settings.reducedMotion ?? systemReduced;

// Tempo factor of a run and the record scope it counts on.
export const tempoScaleOf = (settings) => (settings.assist ? ASSIST_TEMPO : 1);
export const recordScope = (scope, settings) =>
  settings.assist ? `assist:${scope}` : scope;
