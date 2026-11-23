// Warnings and beams of the angel section (round 2 of 2026-11-23): a blinking band where a
// subway car or scooter will cross or a rocket will rise, an arrow at the edge it comes from,
// a dashed line where a toucan or the jet will dive and where the pyramid aims, and the laser
// itself. Reads `enemy.warn`/`enemy.danger` and `run.beams` only.
import { InstanceSet, instanced, place } from "./angel-instances.mjs";
import { MARK_COLORS, arrowShape, unitShape } from "./angel-shapes-shots.mjs";

const BLINK = 0.12;
const DASH = Object.freeze({ every: 0.9, length: 0.5, width: 0.16 });
const REACH = 60;
const CAPACITY = Object.freeze({ fill: 8, dash: 400, beam: 4 });

export class AngelMarks {
  constructor(play) {
    this.fill = instanced(play, unitShape(MARK_COLORS.warn), CAPACITY.fill, {
      transparent: true,
      opacity: 0.28,
    });
    this.lines = new InstanceSet(
      play,
      {
        dash: unitShape(MARK_COLORS.warnLight),
        arrow: arrowShape(),
        beam: unitShape(MARK_COLORS.beam),
        core: unitShape(MARK_COLORS.beamCore),
      },
      CAPACITY.dash,
      { dash: -0.8, arrow: 1.5, beam: 0.6, core: 0.7 },
    );
    this.fills = 0;
  }

  update(run) {
    this.lines.begin();
    this.fills = 0;
    const on = Math.floor((run?.time ?? 0) / BLINK) % 2 === 0;
    for (const enemy of run?.enemies ?? [])
      if (enemy.warn && enemy.danger) this.warning(run, enemy, on);
    for (const beam of run?.beams ?? []) this.beam(beam);
    this.lines.end();
    this.fill.count = this.fills;
    this.fill.visible = this.fills > 0;
    this.fill.instanceMatrix.needsUpdate = true;
  }

  warning(run, enemy, on) {
    const { danger } = enemy;
    if (danger.type === "ray") {
      this.dashes(danger.x, danger.y, danger.dx, danger.dy, DASH.width);
      return;
    }
    const across = danger.axis === "y";
    const size = danger.half * 2;
    const [x, y] = across ? [0, danger.at] : [danger.at, run.height / 2];
    const [width, height] = across ? [run.width, size] : [size, run.height];
    if (on && this.fills < CAPACITY.fill)
      place(this.fill, this.fills++, x, y, -1, { width, height });
    for (const side of [-1, 1]) {
      const edge = danger.at + (side * size) / 2;
      if (across) this.dashes(-run.width / 2, edge, 1, 0, DASH.width, run.width);
      else this.dashes(edge, 0, 0, 1, DASH.width, run.height);
    }
    if (across && enemy.side)
      this.lines.add("arrow", enemy.side * (run.width / 2 - 1), danger.at, {
        flip: enemy.side < 0,
      });
    if (!across)
      this.lines.add("arrow", danger.at, 1.2, { tilt: -Math.PI / 2 });
  }

  // Dashes from (x, y) along the unit direction (dx, dy) to the edge of the view.
  dashes(x, y, dx, dy, width, reach = REACH) {
    const tilt = Math.atan2(dy, dx);
    for (let along = 0; along < reach; along += DASH.every)
      this.lines.add("dash", x + dx * along, y + dy * along, {
        tilt,
        width: DASH.length,
        height: width,
      });
  }

  beam(beam) {
    if (beam.step === "charge") {
      this.dashes(beam.x, beam.y, beam.dx, beam.dy, DASH.width * 0.8);
      return;
    }
    const tilt = Math.atan2(beam.dy, beam.dx);
    const middle = [
      beam.x + (beam.dx * REACH) / 2,
      beam.y + (beam.dy * REACH) / 2,
    ];
    this.lines.add("beam", ...middle, {
      tilt,
      width: REACH,
      height: beam.width,
    });
    this.lines.add("core", ...middle, {
      tilt,
      width: REACH,
      height: beam.width * 0.4,
    });
  }

  get drawn() {
    return this.lines.drawn + Number(this.fill.visible);
  }

  reset() {
    this.lines.reset();
    this.fill.count = 0;
    this.fill.visible = false;
  }
}
