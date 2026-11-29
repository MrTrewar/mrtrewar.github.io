// Settings dialog (spec 10): sound with effect and music volume (phase 6), vibration (Android),
// reduced motion, assist and the key bindings (ui/key-settings.mjs). Opened from the top bar on the
// start screen and from the pause dialog; every change applies and is stored at once.
import { $, isMobile, prefersReducedMotion } from "../app/dom.mjs";
import { vibrationAvailable } from "../app/haptics.mjs";
import { audio } from "../app/session.mjs";
import { storedSettings, updateSettings } from "../app/settings.mjs";
import { applySoundSettings, unlockSound } from "../app/sound.mjs";
import { motionReduced } from "../meta/settings.mjs";
import { applyReducedMotion } from "../render/motion.mjs";
import { closeDialog, openDialog } from "./dialogs.mjs";
import { t } from "./i18n.mjs";
import { cancelCapture, renderKeys, wireKeySettings } from "./key-settings.mjs";

function showSwitch(name, on, enabled = true) {
  const button = $(`set-${name}`);
  button.textContent = on ? t("settings.on") : t("settings.off");
  button.setAttribute("aria-pressed", String(on));
  button.disabled = !enabled;
}

function showRange(name, value, enabled = true) {
  $(`set-${name}`).value = String(value);
  $(`set-${name}`).disabled = !enabled;
  $(`set-${name}-value`).textContent = t("settings.volume", { value });
}

export function renderSettings() {
  const stored = storedSettings();
  showSwitch("sound", stored.sound);
  showRange("effects", stored.effects, stored.sound);
  showRange("music", stored.music, stored.sound);
  showSwitch("vibration", stored.vibration, vibrationAvailable());
  showSwitch("motion", motionReduced(stored, prefersReducedMotion));
  showSwitch("assist", stored.assist);
  $("keys-section").hidden = isMobile;
  renderKeys();
}

// Sound needs a user gesture to start: the click on the switch is one.
async function toggleSound() {
  const sound = !storedSettings().sound;
  updateSettings({ sound });
  applySoundSettings();
  renderSettings();
  if (sound && (await unlockSound())) audio.play("menu");
}

// The sliders apply while they move; the tick lets the effect level be heard.
function setVolume(name) {
  updateSettings({ [name]: Number($(`set-${name}`).value) });
  applySoundSettings();
  renderSettings();
  if (name === "effects") audio.play("menu");
}

function toggle(name, patch) {
  updateSettings(patch(storedSettings()));
  renderSettings();
  if (name === "motion")
    applyReducedMotion(motionReduced(storedSettings(), prefersReducedMotion));
}

export function openSettings(event) {
  renderSettings();
  openDialog("settings-detail", {
    focus: "set-sound",
    toggle: event?.currentTarget,
    onClose: cancelCapture,
  });
}

// Applies the stored settings at start-up (motion on the page; sound: app/sound.mjs).
export function wireSettings() {
  applyReducedMotion(motionReduced(storedSettings(), prefersReducedMotion));
  $("set-sound").addEventListener("click", toggleSound);
  $("set-effects").addEventListener("input", () => setVolume("effects"));
  $("set-music").addEventListener("input", () => setVolume("music"));
  $("set-vibration").addEventListener("click", () =>
    toggle("vibration", (stored) => ({ vibration: !stored.vibration })),
  );
  $("set-motion").addEventListener("click", () =>
    toggle("motion", (stored) => ({
      reducedMotion: !motionReduced(stored, prefersReducedMotion),
    })),
  );
  $("set-assist").addEventListener("click", () =>
    toggle("assist", (stored) => ({ assist: !stored.assist })),
  );
  for (const id of ["settings-close", "settings-close-top"])
    $(id).addEventListener("click", () => closeDialog("settings-detail"));
  wireKeySettings();
}
