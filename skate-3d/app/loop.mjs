// Frame loop: fixed-step simulation, then scene, effects, camera and HUD.
import { CRASH_DURATION } from "../pixel-effects.mjs";
import { updateEntities } from "../render/entities.mjs";
import { updateGhost } from "../render/ghost.mjs";
import { animateSkater, renderRider } from "../render/rider.mjs";
import { cameraState, renderFrame, updateCamera, updatePalette, view } from "../render/scene.mjs";
import { FIXED_STEP } from "../simulation.mjs";
import {
  fadeCallouts,
  showWorldArrival,
  updateCallouts,
  updateCoach,
  updateHud,
} from "../ui/hud.mjs";
import { audio, session } from "./session.mjs";
import { finish } from "./states.mjs";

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
      [run.time, run.distance, run.x, run.y].map(roundMillis),
    );
    session.nextReplayTime += REPLAY_INTERVAL;
  }
}

export function animate(time) {
  if (session.state === "error") return;
  const dt = Math.min((time - session.lastTime) / 1000 || 0, MAX_FRAME_SECONDS);
  session.lastTime = time;
  if (session.state !== "paused") session.visualTime += dt;
  if (session.state === "playing") stepSimulation(dt);
  const { run, state } = session;
  const isIntro = state === "intro";
  const visualDt = state === "paused" ? 0 : dt;
  const { world, effects } = view;
  // Camera first: backdrop layers place themselves relative to this frame's view.
  updateCamera(visualDt);
  if (
    world.update(
      run.distance,
      session.visualTime,
      run.biome,
      state === "playing",
      cameraState(),
    )
  ) {
    showWorldArrival();
    audio.hit("bank");
  }
  updateCallouts();
  updateEntities();
  animateSkater(visualDt, isIntro);
  updateGhost();
  audio.update(run, session.state === "playing");
  effects.update(
    visualDt,
    run,
    session.state === "playing",
    session.state === "paused",
  );
  if (effects.burstCount > session.lastBlastSound) {
    audio.hit("aftershock");
    session.lastBlastSound = effects.burstCount;
  }
  if (session.state === "crashing" && effects.crashAge >= CRASH_DURATION)
    finish();
  updatePalette(visualDt);
  if (time - session.lastHud > HUD_INTERVAL_MS) {
    updateHud();
    updateCoach();
    session.lastHud = time;
  }
  fadeCallouts();
  renderFrame(renderRider);
  requestAnimationFrame(animate);
}
