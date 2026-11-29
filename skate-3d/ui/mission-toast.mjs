// "MISSION ERFÜLLT" in the run (spec 12): two short lines in the score block at the top left, in
// the place of the score's small print, so nothing covers the rider or the course ahead of him.
// Several missions fulfilled at once show one after the other; the world line of a new stage
// (ui/hud.mjs) goes first.
import { $ } from "../app/dom.mjs";
import { session } from "../app/session.mjs";
import { t } from "./i18n.mjs";

export const TOAST_SECONDS = 2.4;

const waiting = [];
const showing = { until: 0 };

export function resetMissionToast() {
  waiting.length = 0;
  showing.until = 0;
  $("mission-toast").hidden = true;
}

export const queueMissionToast = (missionId) => waiting.push(missionId);

// Every frame (app/loop.mjs).
export function updateMissionToast() {
  const toast = $("mission-toast");
  const now = session.visualTime;
  if (session.state !== "playing") {
    toast.hidden = true;
    return;
  }
  if (now < showing.until) return;
  const worldLineShows = now < session.levelBannerUntil;
  if (!waiting.length || worldLineShows) {
    toast.hidden = true;
    return;
  }
  $("mission-toast-label").textContent = t(
    `missions.labels.${waiting.shift()}`,
  );
  toast.hidden = false;
  showing.until = now + TOAST_SECONDS;
}
