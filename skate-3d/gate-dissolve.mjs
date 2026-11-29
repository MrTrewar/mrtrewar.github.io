// Stage gate (spec 4.3 and 7): passing the gate at the stage boundary freezes the last frame of the
// old world and dissolves it into the new one within 0.5 s (4×4 ordered pixel pattern of the
// composite pass, render/composite-shader.mjs). Replaces the score countdown of the old levels.
// Times are visual seconds, so a pause holds the dissolve. Reduced motion switches at once.
export const GATE_DISSOLVE = Object.freeze({ seconds: 0.5 });

export class GateDissolve {
  constructor() {
    this.reset();
  }

  reset() {
    this.startedAt = null;
    this.share = 1;
  }

  start(time) {
    this.startedAt = time;
    this.share = 0;
  }

  get active() {
    return this.startedAt !== null;
  }

  // Share of the new world on screen (0 at the gate, 1 when the dissolve is over).
  update(time) {
    if (!this.active) return this.share;
    this.share = Math.min(1, Math.max(0, (time - this.startedAt) / GATE_DISSOLVE.seconds));
    if (this.share >= 1) this.startedAt = null;
    return this.share;
  }
}
