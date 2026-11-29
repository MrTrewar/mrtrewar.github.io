// Metadata of a chunk, measured from a build of its own (spec 4.2: difficulty, required inputs,
// length, height change, world): the chunk is laid behind a flat start at stage `stage` on a small
// stand-in for a Run, with a fixed random sequence, and averaged over a few draws.
import { addPiece } from "./build.mjs";
import { farEdge, endHeight } from "../surfaces.mjs";
import { TEMPO } from "../constants.mjs";
import { expectedBase } from "../physics.mjs";

const DRAWS = 4;

function standIn(seed, at) {
  let state = seed;
  const run = {
    entities: [],
    props: [],
    serial: 0,
    tempoScale: 1,
    script: null,
    upcoming: [],
    random() {
      state = (state * 1664525 + 1013904223) % 4294967296;
      return state / 4294967296;
    },
    addSurface(type, details) {
      const surface = { id: ++run.serial, type, ...details };
      run.entities.push(surface);
      return surface;
    },
    addProp(type, details) {
      const prop = { id: ++run.serial, type, length: 0, ...details };
      run.props.push(prop);
      return prop;
    },
  };
  run.lastRoute = run.addSurface("platform", { at, length: 10, y: 0, motif: "rest" });
  return run;
}

// The surfaces and props of one build of `chunk` at `stage`.
export function buildAlone(chunk, stage = 0, seed = 7) {
  const at = stage * TEMPO.stageLength + 20;
  const run = standIn(seed, at);
  const start = run.lastRoute;
  run.upcoming = chunk.pieces.map((piece) =>
    typeof piece === "string" ? { kind: piece } : { ...piece },
  );
  while (run.upcoming.length) addPiece(run, null);
  return { run, start };
}

// Count of jumps between required surfaces (rolling onto a joined surface or bouncing is no jump).
const jumpsOf = (surfaces) =>
  surfaces.filter((surface, index) => index > 0 && !surface.joined);

export function chunkMeta(chunk, stage = 0) {
  let metres = 0;
  let rise = 0;
  let jumps = 0;
  let demanding = 0;
  for (let draw = 0; draw < DRAWS; draw++) {
    const { run, start } = buildAlone(chunk, stage, 7 + draw * 131);
    const route = run.entities.filter((surface) => !surface.optional);
    const last = route.at(-1);
    metres += farEdge(last) - farEdge(start);
    rise += endHeight(last) - endHeight(start);
    const counted = jumpsOf(route);
    jumps += counted.length;
    demanding += counted.filter((surface) => surface.demand).length;
  }
  const cruise = expectedBase(stage * TEMPO.stageLength + 200);
  return {
    id: chunk.id,
    world: chunk.world,
    role: chunk.role,
    difficulty: chunk.difficulty,
    inputs: chunk.inputs,
    seconds: metres / DRAWS / cruise,
    metres: metres / DRAWS,
    rise: rise / DRAWS,
    required: jumps ? demanding / jumps : 0,
  };
}
