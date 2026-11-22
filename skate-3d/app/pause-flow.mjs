// Pause and the 3-2-1 before the run goes on (spec 10), for the skate run and the angel section.
// The countdown keeps the paused state (the world stands still) and counts real seconds; P, Escape,
// a hidden tab or a lost window focus during it return to the pause dialog.
import { clearAngelInput } from "../input/angel-input.mjs";
import { clearHeld } from "../input/held-actions.mjs";
import { t } from "../ui/i18n.mjs";
import { updateHud } from "../ui/hud.mjs";
import { $ } from "./dom.mjs";
import { audio, session } from "./session.mjs";

export const COUNTDOWN = Object.freeze({ steps: 3, stepSeconds: 0.6 });

export const counting = () =>
  session.state === "paused" && session.countdown !== null;

function showPausePanel() {
  $("countdown").hidden = true;
  $("pause-panel").hidden = false;
  $("touch-controls").hidden = true;
  $("resume").focus({ preventScroll: true });
}

export function pause() {
  if (counting()) {
    session.countdown = null;
    clearHeld();
    showPausePanel();
    return;
  }
  if (session.state !== "playing" && session.state !== "angel") return;
  session.pausedFrom = session.state;
  clearHeld();
  clearAngelInput();
  audio.silence();
  session.state = "paused";
  session.accumulator = 0;
  updateHud();
  showPausePanel();
}

function showCount(left) {
  const value = String(Math.ceil(left / COUNTDOWN.stepSeconds));
  if ($("countdown-value").textContent === value) return;
  $("countdown-value").textContent = value;
  $("countdown").setAttribute("aria-label", t("countdown.live", { value }));
}

// Resume starts the 3-2-1; the run goes on when it has run out (updateCountdown).
export function resume() {
  if (session.state !== "paused" || counting()) return;
  session.countdown = COUNTDOWN.steps * COUNTDOWN.stepSeconds;
  $("pause-panel").hidden = true;
  $("countdown").hidden = false;
  // Skate buttons show again, so a finger can rest on them before the run goes on.
  $("touch-controls").hidden = session.pausedFrom === "angel";
  showCount(session.countdown);
  document.activeElement?.blur();
}

function finishResume() {
  session.countdown = null;
  $("countdown").hidden = true;
  session.state = session.pausedFrom || "playing";
  session.lastTime = performance.now();
  session.accumulator = 0;
}

// Called every frame with the real frame time.
export function updateCountdown(dt) {
  if (!counting()) return;
  session.countdown -= dt;
  if (session.countdown <= 0) finishResume();
  else showCount(session.countdown);
}

// P / Escape: pause a run, start the 3-2-1 from the dialog, or go back to the dialog during it.
export function togglePause() {
  if (["playing", "angel"].includes(session.state) || counting()) pause();
  else resume();
}

// Leaving the run (menu, new run) drops a pending countdown.
export function dropCountdown() {
  session.countdown = null;
  $("countdown").hidden = true;
}
