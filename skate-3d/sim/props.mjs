// Course props of phase 5 (spec 4.1): low obstacles (contact bails, clearing adds a "gap" link),
// beats and the cassette (collected along the flight), track posts and the stage gate (drawn only).
// Props live in run.props next to the surfaces; the course adds and forgets them like surfaces.
import { BLOCKS, PHYSICS } from "./constants.mjs";
import { bumpBail } from "./run-events.mjs";
import { addTrick, startRing } from "./scoring.mjs";

const PICKUPS = Object.freeze({
  beat: { points: BLOCKS.beatPoints, stat: "beats" },
  cassette: { points: BLOCKS.cassettePoints, stat: "cassettes" },
});

const near = (run, prop) =>
  Math.abs(run.distance - prop.at) <= BLOCKS.pickRadius &&
  Math.abs(run.y + BLOCKS.beatHeight - prop.y) <= BLOCKS.pickRadius;

function pickUp(run, prop) {
  const pickup = PICKUPS[prop.type];
  prop.taken = true;
  run.points += pickup.points;
  run.stats[pickup.stat] += 1;
  run.onEvent({ type: prop.type, points: pickup.points, stage: run.stage });
}

// A low obstacle: the rider touches it while his feet are below its top over its length.
function checkBlock(run, prop) {
  const reach = prop.length / 2 + PHYSICS.overlap;
  if (run.distance > prop.at + reach) {
    prop.done = true;
    if (prop.hit) return;
    run.stats.gaps += 1;
    addTrick(run.combo, "gap", BLOCKS.gapPoints);
    // A gap passed on the ground (landed just behind it) starts the ring like a landing.
    if (run.support !== null) startRing(run.combo);
    run.bestCombo = Math.max(run.bestCombo, run.combo.links);
    run.onEvent({ type: "gap", points: BLOCKS.gapPoints });
    return;
  }
  if (prop.hit || Math.abs(run.distance - prop.at) > reach) return;
  if (run.y >= prop.y + prop.height) return;
  prop.hit = true;
  bumpBail(run);
  run.onEvent({ type: "bump" });
}

export function tickProps(run) {
  for (const prop of run.props) {
    if (prop.type === "block" && !prop.done) checkBlock(run, prop);
    else if (PICKUPS[prop.type] && !prop.taken && near(run, prop)) pickUp(run, prop);
  }
}
