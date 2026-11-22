// Frame loop: fixed-step simulation, then scene, effects, camera and HUD.
import { updateEntities } from "../render/entities.mjs";
import { updateGhost } from "../render/ghost.mjs";
import { animateSkater, renderRider } from "../render/rider.mjs";
import { cameraState, renderFrame, updateCamera, updatePalette, view } from "../render/scene.mjs";
import { FIXED_STEP } from "../sim/constants.mjs";
import { showWorldArrival, updateCallouts, updateHud } from "../ui/hud.mjs";
import { updateFloats } from "../ui/float-points.mjs";
import { updateLandscapeHint } from "../ui/layout.mjs";
import { updateRiderTags } from "../ui/rider-tags.mjs";
import { angelView } from "../render/angel-scene.mjs";
import {
  drawRisingAngel,
  flight,
  renderAngel,
  updateAngelFlow,
} from "./angel-flow.mjs";
import { updateCountdown } from "./pause-flow.mjs";
import { audio, session } from "./session.mjs";
import { updateCrash } from "./states.mjs";
import { updateTutorial } from "./tutorial-flow.mjs";

const MAX_FRAME_SECONDS = 0.1;
const MAX_BACKLOG_SECONDS = 0.15;
const HUD_INTERVAL_MS = 70;
const REPLAY_INTERVAL = 0.1;
const MAX_REPLAY_FRAMES = 12000;

const roundMillis = (value) => Math.round(value * 1000) / 1000;

function stepSimulation(dt) {
  const { run } = session;
  session.accumulator = Math.min(session.accumulator + dt, MAX_BACKLOG_SECONDS);
  while (session.accumulator >= FIXED_STEP && session.state === "playing") {
    run.tick(FIXED_STEP);
    session.accumulator -= FIXED_STEP;
    const recordsReplay =
      session.runDaily &&
      run.time >= session.nextReplayTime &&
      session.replayFrames.length < MAX_REPLAY_FRAMES;
    if (!recordsReplay) continue;
    session.replayFrames.push(
      [run.time, run.distance, 0, run.y].map(roundMillis),
    );
    session.nextReplayTime += REPLAY_INTERVAL;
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
  // Angel section (spec 16): own scenes and grid once the skate frame has dissolved.
  if (angelView.active) {
    updateAngelFlow(dt);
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
  if (
    world.update(
      run.distance,
      session.visualTime,
      // The "Erste Line" stays in the jungle; its points never unlock a world.
      session.tutorial ? 0 : run.biome,
      state === "playing",
      cameraState(),
    )
  ) {
    showWorldArrival();
    audio.hit("bank");
  }
  updateCallouts();
  updateEntities();
  if (!flight.posed) animateSkater(visualDt, isIntro);
  updateGhost();
  audio.update(run, session.state === "playing");
  effects.update(
    visualDt,
    run,
    session.state === "playing",
    session.state === "paused",
    cameraState(),
  );
  if (effects.burstCount > session.lastBlastSound) {
    audio.hit("aftershock");
    session.lastBlastSound = effects.burstCount;
  }
  updateCrash();
  updateTutorial();
  updateAngelFlow(dt);
  updatePalette(visualDt);
  if (time - session.lastHud > HUD_INTERVAL_MS) {
    updateHud();
    session.lastHud = time;
  }
  updateFloats();
  updateRiderTags();
  updateLandscapeHint(session.visualTime, state === "playing");
  if (angelView.active) renderAngel(dt);
  else renderFrame((renderer) => drawRisingAngel(renderer) ?? renderRider(renderer));
  requestAnimationFrame(animate);
}
