// Tempo of a Run per tick (spec 3.2): stage base, flow factor, trick boost, push or brake, bail.
// In the air the tempo of the take-off stays; only the push factor may still change for
// PUSH.airSeconds, and only while the key held at the take-off stays held (arrow keys pressed in
// the air are trick modifiers and leave the tempo alone; without a key the factor stays as well). Push and bail together never drop below
// TEMPO.minFactor.
import { BOOST, TEMPO } from "./constants.mjs";
import { flowStage } from "./flow.mjs";
import {
  approach,
  bailFactor,
  baseTarget,
  nextBoost,
  nextPush,
  pushAndBail,
} from "./physics.mjs";

const QUALITY_BOOST = Object.freeze({
  perfect: BOOST.perfect,
  clean: BOOST.clean,
  sketchy: BOOST.sketchy,
});

// Cruise tempo with flow, trick boost and grind, before push, brake and bail.
export function tempoBase(run) {
  const grind = run.rail !== null ? TEMPO.grindFactor : 1;
  return run.base * run.flowFactor * (1 + run.boost) * grind;
}

export function updateTempo(run, dt) {
  run.base = approach(
    run.base,
    baseTarget(run.time, run.distance),
    TEMPO.baseRate * dt,
  );
  run.flowFactor = approach(
    run.flowFactor,
    TEMPO.flowFactors[flowStage(run.flow)],
    TEMPO.flowRate * dt,
  );
  run.sinceBail += run.axis > 0 ? dt * TEMPO.bailPushRecovery : dt;
  run.boost = nextBoost(run.boost, run.axis < 0, dt);
  const held = run.axis !== 0 && run.axis === run.launchAxis;
  const airTime = run.airborne ? (held ? (run.air?.time ?? Infinity) : Infinity) : null;
  run.push = nextPush(run.push, run.axis, airTime, dt);
  run.speed = run.airborne
    ? run.launchTempo * pushAndBail(run.push, run.launchBail)
    : tempoBase(run) * pushAndBail(run.push, bailFactor(run.sinceBail));
  run.distance += run.speed * dt;
}

// The tempo a flight keeps: taken at the take-off.
export function holdLaunchTempo(run) {
  run.launchTempo = tempoBase(run);
  run.launchBail = bailFactor(run.sinceBail);
  run.launchAxis = run.axis;
}

// A landed trick adds its boost (PERFECT most, SKETCHY least); a bail removes it.
export function boostLanding(run, quality) {
  if (quality === "bail") {
    run.boost = 0;
    return;
  }
  run.boost = Math.min(BOOST.max, run.boost + (QUALITY_BOOST[quality] ?? 0));
}
