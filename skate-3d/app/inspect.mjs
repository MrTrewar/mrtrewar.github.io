// Read-only diagnostics for browser QA; no state mutation is exposed.
import { CRASH_DURATION } from "../pixel-effects.mjs";
import { surfaceRecords } from "../render/entities.mjs";
import { ghostView } from "../render/ghost.mjs";
import { floatCount } from "../ui/float-points.mjs";
import { rig, riderView } from "../render/rider.mjs";
import { PIVOT } from "../rider/rig.mjs";
import { view } from "../render/scene.mjs";
import { LEVELS as BIOMES } from "../levels.mjs";
import { trickName } from "../sim/trick-names.mjs";
import { trickPieces } from "../sim/tricks.mjs";
import { angelFacts } from "./inspect-angel.mjs";
import { scope, session } from "./session.mjs";

function cameraFacts() {
  const { camera, renderer, viewWidth, lookTarget } = view;
  return {
    riderScreenX: camera
      ? (riderView.anchor.position.clone().project(camera).x + 1) / 2
      : null,
    // Feet of the rider from the top of the screen (share of the height).
    riderScreenY: camera
      ? (1 - riderView.anchor.position.clone().project(camera).y) / 2
      : null,
    lookAhead: camera
      ? viewWidth / 2 - lookTarget.z
      : null,
    cameraType: camera?.type,
    pixelWidth: renderer?.domElement.width,
    viewWidth,
    renderCalls: renderer?.info.render.calls,
    grid: view.grid,
  };
}

function worldFacts() {
  const { world, effects } = view;
  const run = session.run;
  return {
    precisionSurfaces: surfaceRecords()
      .filter((record) => record.precision)
      .map((record) => record.id),
    levelProgress: world?.transition.status(run?.score || 0),
    runwaySurfaces: surfaceRecords()
      .filter((record) => record.runwayLights)
      .map((record) => ({ id: record.id, type: record.type, ...record.runwayLights })),
    surfaceThemes: [...new Set(surfaceRecords().map((record) => record.level))],
    shockwaveVisible: effects?.ring.visible,
    level: world?.index,
    unlockedLevel: run?.biome,
    levelThresholds: BIOMES.map((level) => level.threshold),
    environment: world?.diagnostics,
    score: run?.score,
    explosionBursts: effects?.burstCount,
    visibleBursts: effects?.visibleBursts,
    railEndMarker: effects?.railEnd.visible,
    hitStop: session.hitStop,
    floats: floatCount(),
    crashDuration: CRASH_DURATION,
    particles: effects?.activeCount,
    explosionAge: effects?.crashAge,
  };
}

// The trick of the running flight (or the last landing) for QA and captures.
function trickFacts(run) {
  const air = run?.air;
  const pieces = air ? trickPieces(air) : [];
  return {
    trick: pieces.length ? trickName(pieces[0], air.special).id : null,
    air: air
      ? {
          time: air.time,
          flip: air.flip && { turns: air.flip.turns, held: air.flip.held },
          spin: air.spin && { halves: air.spin.halves, held: air.spin.held },
          grab: air.grab && { posed: air.grab.posed, held: air.grab.held },
        }
      : null,
    landing: run?.lastLanding
      ? {
          quality: run.lastLanding.quality,
          tricks: run.lastLanding.tricks.map((trick) => trick.id),
        }
      : null,
  };
}

function runFacts() {
  const run = session.run;
  return {
    distance: run?.distance,
    speed: run?.speed,
    push: run?.push,
    launchPush: run?.launchPush,
    offset: run?.offset,
    boost: run?.boost,
    sinceBail: run?.sinceBail,
    axis: run?.axis,
    y: run?.y,
    vy: run?.vy,
    support: run?.support,
    rail: run?.rail,
    grind: run?.grind && { ...run.grind },
    time: run?.time,
    ticks: run?.ticks,
    jumpTime: run?.jumpTime,
    landingTime: run?.landingTime,
    stage: run?.stage,
    flow: run?.flow.value,
    flowStage: run?.flowStage,
    special: run?.special,
    links: run?.combo.links,
    ring: run?.combo.ring,
    pending: run?.pending,
    points: run?.points,
    stats: { ...run?.stats },
    seed: run?.initialSeed,
    stance: run?.stance,
    inputLog: session.recorder?.log.length || 0,
    ...trickFacts(run),
    surfaces:
      run?.entities.map(
        ({ id, type, y, at, width, length, optional, route, motif, demand, cue }) => ({
          id,
          type,
          y,
          at,
          width,
          length,
          optional,
          route,
          motif,
          demand,
          cue,
        }),
      ) || [],
  };
}

// measure: also read the rider sprite back (GPU sync, QA only) for its drawn bounding box.
function riderFacts(measure) {
  const { rider, trickRig, board, bones } = rig;
  return {
    riderVisible: riderView.visible,
    riderClip: riderView.clips?.name || null,
    riderDrawCalls: riderView.sprite?.drawCalls ?? null,
    riderBox: measure ? riderView.sprite?.measure(view.renderer) : undefined,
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
    bodyLift: rider ? rider.position.y + PIVOT : null,
  };
}

export function inspectGame({ measure = false } = {}) {
  return {
    ...cameraFacts(),
    ...worldFacts(),
    ...runFacts(),
    ...riderFacts(measure),
    ...angelFacts(),
    finalResult: session.finalResult,
    state: session.state,
    mode: session.mode,
    scope: scope(),
  };
}
