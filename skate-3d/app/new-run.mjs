// The Run of the next attempt: the tutorial course, the daily line or a free run (seed from the
// address or random); assist scales the tempo. `?world=` starts a free run in Neon or the Dunes
// (phase 5 part 2, perf and capture runs only; app/query-options.mjs).
import { tempoScaleOf } from "../meta/settings.mjs";
import { updatePalette, view } from "../render/scene.mjs";
import { Run } from "../sim/run.mjs";
import { WORLDS } from "../worlds.mjs";
import {
  randomRunSeed,
  seedFromQuery,
  worldShiftFromQuery,
} from "./query-options.mjs";
import { storedSettings } from "./settings.mjs";

export function newRun({ tutorial, daily, onEvent }) {
  const free = !tutorial && !daily;
  const seed =
    tutorial?.seed ??
    daily?.seed ??
    seedFromQuery(location.search) ??
    randomRunSeed();
  const options = tutorial?.options ?? {
    tempoScale: tempoScaleOf(storedSettings()),
    worldShift: free ? worldShiftFromQuery(location.search) : 0,
  };
  return new Run(seed, onEvent, options);
}

// Shows the world the run starts in at once (no gate dissolve at the start).
export function enterRunWorld(run, tutorial) {
  const index = tutorial ? 0 : run.worldIndex;
  view.world.setLevel(index);
  document.body.dataset.level = WORLDS[index].id;
  updatePalette(0, true);
}
