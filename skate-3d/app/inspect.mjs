// Read-only diagnostics for browser QA; no state mutation is exposed.
import { CRASH_DURATION } from "../pixel-effects.mjs";
import { objectMeshes } from "../render/entities.mjs";
import { ghostView } from "../render/ghost.mjs";
import { rig } from "../render/rider.mjs";
import { view } from "../render/scene.mjs";
import { BIOMES } from "../simulation.mjs";
import { scope, session } from "./session.mjs";

const meshesWith = (key) =>
  [...objectMeshes.entries()].filter(([, object]) => object.userData[key]);

function cameraFacts() {
  const { camera, renderer, viewWidth, lookTarget } = view;
  return {
    riderScreenX:
      rig.skater && camera
        ? (rig.skater.position.clone().project(camera).x + 1) / 2
        : null,
    lookAhead: camera
      ? viewWidth / 2 - lookTarget.z - (session.run?.x || 0)
      : null,
    cameraType: camera?.type,
    pixelWidth: renderer?.domElement.width,
    viewWidth,
    renderCalls: renderer?.info.render.calls,
  };
}

function worldFacts() {
  const { world, effects } = view;
  const run = session.run;
  return {
    precisionSurfaces: meshesWith("precision").map(([id]) => id),
    levelProgress: world?.transition.status(run?.score || 0),
    runwaySurfaces: meshesWith("runwayLights").map(([id, object]) => ({
      id,
      type: object.userData.type,
      ...object.userData.runwayLights,
    })),
    surfaceThemes: [
      ...new Set(
        [...objectMeshes.values()].map((object) => object.userData.level),
      ),
    ],
    shockwaveVisible: effects?.ring.visible,
    level: world?.index,
    unlockedLevel: run?.biome,
    levelThresholds: BIOMES.map((level) => level.threshold),
    environment: world?.diagnostics,
    score: run?.score,
    explosionBursts: effects?.burstCount,
    visibleBursts: effects?.visibleBursts,
    crashDuration: CRASH_DURATION,
    particles: effects?.activeCount,
    explosionAge: effects?.crashAge,
  };
}

function runFacts() {
  const run = session.run;
  return {
    distance: run?.distance,
    speed: run?.speed,
    x: run?.x,
    y: run?.y,
    vx: run?.vx,
    support: run?.support,
    rail: run?.rail,
    trick: run?.activeTrick?.id || null,
    time: run?.time,
    vy: run?.vy,
    jumpTime: run?.jumpTime,
    catchBuffer: run?.catchBuffer,
    balance: run?.balance,
    pending: run?.pending,
    bankProgress: run?.bankProgress,
    stats: { ...run?.stats },
    seed: run?.initialSeed,
    stance: run?.stance,
    surfaces:
      run?.entities.map(
        ({ id, type, x, y, at, width, length, optional, route, motif }) => ({
          id,
          type,
          x,
          y,
          at,
          width,
          length,
          optional,
          route,
          motif,
        }),
      ) || [],
  };
}

function riderFacts() {
  const { rider, trickRig, board, skater, bones } = rig;
  return {
    riderVisible: skater?.visible,
    bones: bones.size,
    ghostVisible: ghostView.group?.visible,
    ghostFrames: session.ghostData?.frames.length || 0,
    bodyPitch: rider?.rotation.x,
    modelPitch: trickRig?.rotation.x,
    boardPitch: board?.rotation.x,
    boardLift: board?.position.y,
    modelYaw: trickRig?.rotation.y,
    boardRoll: board?.rotation.z,
    boardYaw: board?.rotation.y,
    bodyLift: rider?.position.y,
  };
}

export function inspectGame() {
  return {
    ...cameraFacts(),
    ...worldFacts(),
    ...runFacts(),
    ...riderFacts(),
    state: session.state,
    mode: session.mode,
    scope: scope(),
  };
}
