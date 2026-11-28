// Mission counters (meta/mission-counters.mjs): what a run did, read from the events of the real
// simulation. The counters never touch the run.
import assert from "node:assert/strict";
import test from "node:test";

import {
  countEvent,
  countSample,
  newCounters,
  trickFamilies,
} from "../meta/mission-counters.mjs";
import { playReplay, stateDigest } from "../sim/replay.mjs";
import { gainFlow } from "../sim/run-events.mjs";
import { LEGACY_COMBINATIONS, trickName } from "../sim/trick-names.mjs";
import { recordBotRun } from "./replay-bot.mjs";
import {
  emptyRun,
  holdBetween,
  jumpAndLand,
  step,
  ticksFor,
} from "./sim-helpers.mjs";

const FLIGHT_TICKS = 63;

// Rides `play` on an empty course and returns what the counters read from its events.
function counted(play, run = null) {
  const events = [];
  const ridden = run ?? emptyRun({ events });
  if (run) run.onEvent = (event) => events.push(event);
  play(ridden);
  return events.reduce(countEvent, newCounters());
}

// A jump with the jump key held for `holdSeconds` (a spin), `during` acts in the air.
function spinJump(run, holdSeconds, during = () => {}) {
  run.setAction("jump", true);
  const holdTicks = ticksFor(holdSeconds);
  for (
    let tick = 0;
    (tick === 0 || run.support === null) && tick < 400;
    tick++
  ) {
    if (tick === holdTicks) run.setAction("jump", false);
    during(run, tick);
    step(run, 1);
  }
  run.setAction("jump", false);
}

function railRun() {
  const run = emptyRun({ length: 0 });
  run.addSurface("rail", { at: 99, y: 1, length: 200, width: 0.18 });
  run.y = 1.05;
  run.vy = -3;
  return run;
}

test("a jump without a trick counts as a jump and nothing else", () => {
  const counters = counted((run) => jumpAndLand(run));
  assert.equal(counters.jumps, 1);
  assert.equal(counters.tricks, 0);
});

test("a landed kickflip counts as one trick and one flip", () => {
  const counters = counted((run) =>
    jumpAndLand(run, holdBetween("flip", 1, 1)),
  );
  assert.equal(counters.tricks, 1);
  assert.equal(counters.flips, 1);
  assert.equal(counters.perfect, 0);
});

test("a grab released just before touchdown counts as a grab and a PERFECT", () => {
  const counters = counted((run) =>
    jumpAndLand(run, holdBetween("grab", 1, FLIGHT_TICKS - 10)),
  );
  assert.equal(counters.grabs, 1);
  assert.equal(counters.perfect, 1);
});

test("a bailed trick counts nothing", () => {
  const counters = counted((run) =>
    jumpAndLand(run, holdBetween("flip", 1, 400)),
  );
  assert.equal(counters.tricks, 0);
  assert.equal(counters.flips, 0);
});

test("a 360 counts as a spin, not as a switch landing", () => {
  const counters = counted((run) => spinJump(run, 0.12 + 0.26 * 1.8));
  assert.equal(counters.spins, 1);
  assert.equal(counters.switches, 0);
});

test("a 180 is landed switch", () => {
  const counters = counted((run) => spinJump(run, 0.12 + 0.26 * 0.8));
  assert.equal(counters.spins, 1);
  assert.equal(counters.switches, 1);
});

test("a varial kickflip counts as flip and spin in one jump", () => {
  const counters = counted((run) =>
    spinJump(run, 0.12 + 0.26 * 1.2, holdBetween("flip", 2, 1)),
  );
  assert.equal(counters.mixed, 1);
  assert.equal(counters.flips, 1);
  assert.equal(counters.spins, 1);
  assert.equal(counters.tricks, 1);
});

test("a grind counts, and only a grind with a direction or a grab counts as styled", () => {
  const plain = counted((run) => step(run, 5), railRun());
  assert.equal(plain.grinds, 1);
  assert.equal(plain.styledGrinds, 0);
  const nose = railRun();
  nose.setAction("push", true);
  const styled = counted((run) => step(run, 5), nose);
  assert.equal(styled.styledGrinds, 1);
});

test("SPECIAL counts when it starts, a special trick when it is landed", () => {
  const counters = counted((run) => {
    gainFlow(run, 100);
    step(run, 1);
    jumpAndLand(run, holdBetween("grab", 1, 30));
  });
  assert.equal(counters.specialModes, 1);
  assert.equal(counters.specials, 1);
  assert.equal(counters.grabs, 1);
});

test("a banked combo counts and keeps the best points and links", () => {
  const counters = [
    { type: "bank", points: 300, links: 2 },
    { type: "bank", points: 1200, links: 1 },
    { type: "bank", points: 100, links: 4 },
  ].reduce(countEvent, newCounters());
  assert.equal(counters.banks, 3);
  assert.equal(counters.bestBank, 1200);
  assert.equal(counters.bestLinks, 4);
});

test("beats, cassettes and cleared obstacles count one each", () => {
  const counters = ["beat", "beat", "cassette", "gap"]
    .map((type) => ({ type }))
    .reduce(countEvent, newCounters());
  assert.equal(counters.beats, 2);
  assert.equal(counters.cassettes, 1);
  assert.equal(counters.gaps, 1);
});

test("the stage counter starts in stage 1 and follows the gates", () => {
  assert.equal(newCounters().stage, 1);
  const counters = countEvent(newCounters(), { type: "stage", stage: 2 });
  assert.equal(counters.stage, 2);
});

test("distance, score and the highest flow stage come from a look at the run", () => {
  const first = countSample(newCounters(), {
    distance: 212.7,
    score: 480.2,
    flowStage: 2,
  });
  const later = countSample(first, { distance: 300, score: 900, flowStage: 0 });
  assert.equal(first.distance, 212);
  assert.equal(later.distance, 300);
  assert.equal(later.score, 900);
  assert.equal(later.flowPeak, 2);
});

test("events the missions do not know change nothing", () => {
  const counters = newCounters();
  assert.equal(countEvent(counters, { type: "crash" }), counters);
  assert.equal(countEvent(counters, null), counters);
});

test("every trick name of the game belongs to flips, spins or grabs", () => {
  for (const [id, [piece, special]] of Object.entries(LEGACY_COMBINATIONS)) {
    const named = trickName(piece, Boolean(special));
    assert.ok(trickFamilies(named).length > 0, id);
  }
});

test("counting a run changes nothing in it", () => {
  const seed = 3892833116;
  const plain = recordBotRun(seed, 60 * 30);
  const sink = { counters: newCounters() };
  const watched = playReplay(seed, plain.log, plain.run.ticks, (event) => {
    sink.counters = countEvent(sink.counters, event);
  });
  assert.deepEqual(stateDigest(watched), stateDigest(plain.run));
  assert.ok(sink.counters.tricks > 0);
});

test("the counters agree with the statistics of the run", () => {
  const seed = 77;
  const { log, run: recorded } = recordBotRun(seed, 60 * 60);
  const sink = { counters: newCounters() };
  const run = playReplay(seed, log, recorded.ticks, (event) => {
    sink.counters = countEvent(sink.counters, event);
  });
  assert.equal(sink.counters.grinds, run.stats.rails);
  assert.equal(sink.counters.perfect, run.stats.perfect);
  assert.equal(sink.counters.specials, run.stats.specials);
  assert.equal(sink.counters.banks, run.stats.banks);
  assert.equal(sink.counters.beats, run.stats.beats);
  assert.ok(run.stats.rails > 0 && run.stats.perfect > 0);
});
