// Plays a stored daily attempt back as a second simulation with the same rules (spec 12): the
// ghost jumps, grinds and tricks exactly as that run did. It has its own Run and never reads or
// writes the player's run, so a ride with a ghost is the same ride as without one.
import { FIXED_STEP } from "../sim/constants.mjs";
import { applyDue } from "../sim/replay.mjs";
import { Run } from "../sim/run.mjs";

export class GhostReplay {
  // ghost: a checked attempt of meta/ghost-store.mjs ({ seed, ticks, log, score }).
  constructor(ghost) {
    this.ghost = ghost;
    this.run = new Run(ghost.seed);
    this.cursor = 0;
  }

  // The recorded run ended (its fall) or the log is played to its last tick.
  get finished() {
    return this.run.dead || this.run.ticks >= this.ghost.ticks;
  }

  // Advances the ghost to the tick the player's run is at, never past its recorded end.
  follow(ticks) {
    const end = Math.min(ticks, this.ghost.ticks);
    while (this.run.ticks < end && !this.run.dead) {
      this.cursor = applyDue(this.run, this.ghost.log, this.cursor);
      this.run.tick(FIXED_STEP);
    }
    return this.run;
  }
}
