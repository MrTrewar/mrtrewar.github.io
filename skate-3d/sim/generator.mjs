// Course of ride-v5 (spec 4.2): the chunk library (sim/chunks/) laid by the sequencer, with the
// stage gates; a scripted run (tutorial "Erste Line") lays fixed pieces in order and rests after
// the last one. The course depends only on the seed and the position.
import { addPiece } from "./chunks/build.mjs";
import { COURSE } from "./chunks/pieces.mjs";
import { refill } from "./chunks/sequencer.mjs";

export { COURSE, ruleGap, stageShare } from "./chunks/pieces.mjs";

export function startCourse(run) {
  run.section = 0;
  run.cycle = 0;
  run.lastChunk = null;
  run.cassetteStage = -1;
  run.upcoming = run.script ? run.script.map((kind) => ({ kind })) : [];
  const start = run.addSurface("platform", {
    at: COURSE.startAt,
    length: COURSE.startLength,
    width: 1.8,
    motif: "start",
  });
  run.lastRoute = start;
  return start;
}

const restAfterScript = (run) => run.upcoming.push({ kind: "rest" });

// Surfaces of a scripted run carry the index of their piece in the script (`step`).
function addSection(run) {
  const serial = run.serial;
  const step = run.section;
  addPiece(run, run.script ? restAfterScript : refill);
  run.section += 1;
  if (!run.script) return;
  for (const entity of run.entities) if (entity.id > serial) entity.step = step;
}

// Extends the course ahead of the rider and forgets what lies far behind.
export function extendCourse(run) {
  while (
    run.lastRoute.at + run.lastRoute.length / 2 <
    run.distance + COURSE.aheadMeters
  )
    addSection(run);
  const ahead = (item) =>
    item.at + item.length / 2 > run.distance - COURSE.behindMeters;
  run.entities = run.entities.filter(ahead);
  run.props = run.props.filter(ahead);
}
