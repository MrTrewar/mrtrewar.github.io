// Hold builds up, release catches (spec 3.3). One air state per flight with three families:
// flip (flip key), spin (keep holding jump) and grab (grab key). Flip and spin or grab and spin
// run together; flip and grab only one after the other.
import { TRICK } from "./constants.mjs";
import { approach } from "./physics.mjs";

const directionOf = (axis) => (axis > 0 ? 1 : axis < 0 ? -1 : 0);
const FLIP_VARIANTS = { "-1": "heel", 0: "kick", 1: "shuv" };
const GRAB_VARIANTS = { "-1": "melon", 0: "indy", 1: "nose" };

// jumpHeld: the jump key that started this flight is still down (it may turn into a spin).
export function newAir({ jumpHeld = false, special = false, stance = 0 } = {}) {
  return {
    time: 0,
    flip: null,
    spin: null,
    grab: null,
    jumpHold: jumpHeld ? 0 : null,
    lastRelease: null,
    started: false,
    special,
    stance,
  };
}

const flipBusy = (air) =>
  air.flip && (air.flip.held || air.flip.turns !== air.flip.target);
const grabBusy = (air) => air.grab && (air.grab.held || !air.grab.done);

function pressFlip(air, axis) {
  if (grabBusy(air) || flipBusy(air)) return;
  const direction = directionOf(axis);
  if (!air.flip) {
    air.flip = {
      variant: FLIP_VARIANTS[direction],
      direction,
      turns: 0,
      target: 1,
      committed: 1,
      held: true,
    };
  } else {
    air.flip.committed = air.flip.turns + 1;
    air.flip.target = air.flip.committed;
    air.flip.held = true;
  }
  air.started = true;
}

// Releasing finishes the running turn when it is past half, otherwise turns back. The turn a
// press started always completes: a tap gives exactly one.
function releaseFlip(air) {
  const { flip } = air;
  flip.held = false;
  air.lastRelease = air.time;
  if (flip.turns < flip.committed) {
    flip.target = flip.committed;
    return;
  }
  const whole = Math.floor(flip.turns);
  flip.target = flip.turns - whole >= 0.5 ? whole + 1 : whole;
}

function updateFlip(air, input, dt) {
  if (input.pressed.flip) pressFlip(air, input.axis);
  const { flip } = air;
  if (!flip) return;
  if (flip.held && !input.held.flip) releaseFlip(air);
  const step = dt / TRICK.flipSeconds;
  if (flip.held) flip.turns += step;
  else flip.turns = approach(flip.turns, flip.target, step);
}

function updateGrab(air, input, dt) {
  if (input.pressed.grab && !air.grab && !flipBusy(air)) {
    const direction = directionOf(input.axis);
    air.grab = {
      variant: GRAB_VARIANTS[direction],
      direction,
      held: true,
      heldTime: 0,
      posed: false,
      releasedAt: null,
      done: false,
    };
  }
  const { grab } = air;
  if (!grab?.held) return;
  if (!input.held.grab) {
    grab.held = false;
    grab.done = true;
    grab.releasedAt = air.time;
    if (grab.posed) air.lastRelease = air.time;
    return;
  }
  grab.heldTime += dt;
  if (grab.heldTime >= TRICK.grabPoseSeconds && !grab.posed) {
    grab.posed = true;
    air.started = true;
  }
}

// Spin: holding jump for spinDelay in the air starts it; a new press counts only while rising.
function updateSpin(air, input, dt) {
  const { spin } = air;
  if (input.pressed.jump && input.rising && !spin?.held) air.jumpHold = 0;
  if (air.jumpHold !== null) {
    if (!input.held.jump) {
      air.jumpHold = null;
      if (spin?.held) {
        spin.held = false;
        spin.target = Math.round(spin.halves);
        air.lastRelease = air.time;
      }
    } else {
      air.jumpHold += dt;
      if (air.jumpHold >= TRICK.spinDelay && !spin?.held) startSpin(air, input);
    }
  }
  if (!air.spin) return;
  if (air.spin.held) air.spin.halves += dt / TRICK.spinHalfSeconds;
  else
    air.spin.halves = approach(
      air.spin.halves,
      air.spin.target,
      TRICK.spinSnapRate * dt,
    );
}

function startSpin(air, input) {
  if (air.spin) {
    air.spin.held = true;
    return;
  }
  const direction = directionOf(input.axis);
  air.spin = {
    side: direction < 0 ? "backside" : "frontside",
    direction,
    halves: 0,
    target: 0,
    held: true,
  };
  air.started = true;
}

// input: { held: {action: bool}, pressed: {action: bool}, axis, rising }
export function updateTricks(air, input, dt) {
  air.time += dt;
  updateFlip(air, input, dt);
  updateGrab(air, input, dt);
  updateSpin(air, input, dt);
}

export const flipTurns = (air) => (air.flip ? Math.round(air.flip.turns) : 0);
export const spinHalves = (air) => (air.spin ? Math.round(air.spin.halves) : 0);
export const grabScores = (air) =>
  Boolean(air.grab?.posed && air.grab.heldTime >= TRICK.grabPointsFrom);

// Trick pieces of a flight. A spin joins the flip, otherwise the grab, otherwise it stands alone.
export function trickPieces(air) {
  const turns = flipTurns(air);
  const halves = spinHalves(air);
  const spin = halves > 0 ? { ...air.spin, halves } : null;
  const pieces = [];
  if (turns > 0)
    pieces.push({
      family: "flip",
      flip: { variant: air.flip.variant, count: turns },
      spin,
    });
  if (grabScores(air))
    pieces.push({
      family: "grab",
      grab: {
        variant: air.grab.variant,
        direction: air.grab.direction,
        seconds: air.grab.heldTime,
      },
      spin: turns > 0 ? null : spin,
    });
  if (!pieces.length && spin) pieces.push({ family: "spin", spin });
  return pieces;
}

export function piecePoints(piece) {
  let points = 0;
  for (let turn = 0; turn < (piece.flip?.count || 0); turn++)
    points += TRICK.flipPoints[Math.min(turn, TRICK.flipPoints.length - 1)];
  for (let half = 1; half <= (piece.spin?.halves || 0); half++)
    points +=
      half >= TRICK.spinLateFromHalf ? TRICK.spinPointsLate : TRICK.spinPoints;
  if (piece.grab)
    points += Math.round(TRICK.grabPointsPerSecond * piece.grab.seconds);
  return points;
}

// Trick keys that are still down on an active component at touchdown.
export const holdingTrick = (air, onRail = false) =>
  Boolean(
    air.flip?.held ||
    air.spin?.held ||
    (!onRail && air.grab?.held && air.grab.posed),
  );
