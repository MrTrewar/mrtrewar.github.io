// Scripted input for replay tests and the ride-v5 golden fixture. Writing the fixture again:
// node skate-3d/tools/replay-bot.mjs --golden  (only when the rules change on purpose)
import { writeFileSync } from "node:fs";

import { FIXED_STEP } from "../sim/constants.mjs";
import { ReplayRecorder } from "../sim/replay.mjs";
import { Run } from "../sim/run.mjs";
import { drive } from "./course-driver.mjs";

export const GOLDEN = Object.freeze({
  seed: 3892833116,
  ticks: 60 * 90,
  file: new URL("./fixtures/ride-v5-golden.json", import.meta.url),
});

// Grab release tick by flight: early (clean), just before touchdown (sketchy), never (bail).
const GRAB_END = Object.freeze({ 2: 30, 6: 58, 10: 200 });

// A bot that jumps by geometry, pushes and brakes where the markings ask (since gate C) and holds
// flip, grab or spin in turns.
export function recordBotRun(seed, ticks) {
  const run = new Run(seed);
  const recorder = new ReplayRecorder(run);
  let flights = 0;
  let airTicks = 0;
  for (let tick = 0; tick < ticks && !run.dead; tick++) {
    const grounded = run.support !== null;
    const driven = drive(run, flights % 3 === 0);
    recorder.setAction(
      "jump",
      grounded ? driven.jump : flights % 4 === 1 && airTicks < 40,
    );
    recorder.setAction("push", driven.axis > 0);
    recorder.setAction("brake", driven.axis < 0);
    if (grounded) airTicks = 0;
    else {
      if (airTicks === 0) flights++;
      airTicks++;
      recorder.setAction(
        "flip",
        flights % 4 === 0 && airTicks > 2 && airTicks < 54,
      );
      recorder.setAction(
        "grab",
        flights % 4 === 2 && airTicks > 4 && airTicks < GRAB_END[flights % 12],
      );
    }
    run.tick(FIXED_STEP);
  }
  return { run, log: recorder.log };
}

if (process.argv.includes("--golden")) {
  const { log } = recordBotRun(GOLDEN.seed, GOLDEN.ticks);
  const fixture = { seed: GOLDEN.seed, ticks: GOLDEN.ticks, log };
  writeFileSync(GOLDEN.file, `${JSON.stringify(fixture)}\n`);
}
