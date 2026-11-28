// Frame loop: fixed-step simulation, then scene, effects, camera and HUD.
import { updateEntities } from "../render/entities.mjs";
import { updateGhost } from "../render/ghost.mjs";
import { animateSkater, renderRider } from "../render/rider.mjs";
import { cameraState, renderFrame, updateCamera, updatePalette, view } from "../render/scene.mjs";
import { FIXED_STEP } from "../sim/constants.mjs";
import { updateDailyClock } from "../ui/daily-clock.mjs";
import { updateCallouts, updateHud } from "../ui/hud.mjs";
import { updateMissionToast } from "../ui/mission-toast.mjs";
import { updateFloats } from "../ui/float-points.mjs";
import { updateLandscapeHint } from "../ui/layout.mjs";
import { openDialogId } from "../ui/dialogs.mjs";
import { updateRiderTags } from "../ui/rider-tags.mjs";
import { syncUpdateNotice } from "../ui/update-notice.mjs";
import { angelView } from "../render/angel-scene.mjs";
import {
  drawRisingAngel,
  flight,
  renderAngel,
  updateAngelFlow,
} from "./angel-flow.mjs";
import { updateGate } from "./gate-flow.mjs";
import { sampleMissions } from "./mission-flow.mjs";
import { updateCountdown } from "./pause-flow.mjs";
import { audio, session } from "./session.mjs";
import { updateSound } from "./sound.mjs";
import { refreshStartScreen, updateCrash } from "./states.mjs";
import { updateTutorial } from "./tutorial-flow.mjs";

const MAX_FRAME_SECONDS = 0.1;
const MAX_BACKLOG_SECONDS = 0.15;
const HUD_INTERVAL_MS = 70;
function stepSimulation(dt) {
  const { run } = session;
  session.accumulator = Math.min(session.accumulator + dt, MAX_BACKLOG_SECONDS);
  while (session.accumulator >= FIXED_STEP && session.state === "playing") {
    run.tick(FIXED_STEP);
    session.accumulator -= FIXED_STEP;
    // The daily ghost is a second run of its own, one tick behind none (meta/ghost-replay.mjs).
    session.ghost?.follow(run.ticks);
  }
}

export function animate(time) {
  if (session.state === "error") return;
  const dt = Math.min((time - session.lastTime) / 1000 || 0, MAX_FRAME_SECONDS);
  session.lastTime = time;
  if (session.state !== "paused") session.visualTime += dt;
  // The 3-2-1 after a pause counts real seconds while the world stands still.
  updateCountdown(dt);
  // Style hook for the layout (style/hud.css places the tools by state).
  if (document.body.dataset.state !== session.state)
    document.body.dataset.state = session.state;
  // "New version ready" only on the start screen and the card (ui/update-notice.mjs).
  syncUpdateNotice(session.state, openDialogId() !== null);
  // Angel section (spec 16): own scenes and grid once the skate frame has dissolved.
  if (angelView.active) {
    updateAngelFlow(dt);
    updateSound();
    renderAngel(dt);
    requestAnimationFrame(animate);
    return;
  }
  // Hit-stop (PERFECT): the simulation and the animations hold; the camera kick plays on.
  const frozen = session.hitStop > 0 && session.state === "playing";
  if (frozen) session.hitStop = Math.max(0, session.hitStop - dt - 1e-6);
  if (session.state === "playing" && !frozen) stepSimulation(dt);
  const { run, state } = session;
  const isIntro = state === "intro";
  const visualDt = state === "paused" || frozen ? 0 : dt;
  const { world, effects } = view;
  // Camera first: backdrop layers place themselves relative to this frame's view.
  updateCamera(state === "paused" ? 0 : dt);
  updateGate(state === "playing");
  world.update(run.distance, session.visualTime, cameraState());
  updateCallouts();
  updateMissionToast();
  updateEntities();
  if (!flight.posed) animateSkater(visualDt, isIntro);
  updateGhost();
  effects.update(
    visualDt,
    run,
    session.state === "playing",
    session.state === "paused",
    cameraState(),
  );
  if (effects.burstCount > session.lastBlastSound) {
    audio.play("aftershock");
    session.lastBlastSound = effects.burstCount;
  }
  updateCrash();
  updateTutorial();
  updateAngelFlow(dt);
  updatePalette(visualDt);
  updateSound();
  if (time - session.lastHud > HUD_INTERVAL_MS) {
    updateHud();
    sampleMissions();
    session.lastHud = time;
  }
  // Rider tags first: the floating texts keep clear of them (ui/float-points.mjs).
  updateRiderTags();
  updateFloats();
  updateLandscapeHint(session.visualTime, state === "playing");
  if (angelView.active) renderAngel(dt);
  else renderFrame((renderer) => drawRisingAngel(renderer) ?? renderRider(renderer));
  // A new UTC day: the start screen switches to the new daily line (after this frame is drawn).
  if (updateDailyClock()) refreshStartScreen();
  requestAnimationFrame(animate);
}
