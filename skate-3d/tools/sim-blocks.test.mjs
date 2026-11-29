// New course blocks of phase 5 (spec 4.1): slopes with a start and an end height (kicker, downhill),
// crumbling plate, mushroom spring, moving roof, low obstacle, beats, cassette and track posts.
// Every test builds a small hand-made course and checks the behaviour, not the code.
import assert from "node:assert/strict";
import test from "node:test";

import { BLOCKS, FLOW, PHYSICS, TEMPO } from "../sim/constants.mjs";
import { airtime } from "../sim/physics.mjs";
import { moverDrawn, surfaceHeight } from "../sim/surfaces.mjs";
import {
  emptyRun,
  jumpAndLand,
  seconds,
  step,
  ticksFor,
} from "./sim-helpers.mjs";

// A run on one flat pad from 0 to `padEnd`, then `surfaces` (added in order), flow and tempo fixed.
function course(surfaces, { padEnd = 40, events = [] } = {}) {
  const run = emptyRun({ length: 0, events });
  const pad = run.addSurface("platform", {
    at: padEnd / 2,
    length: padEnd,
    y: 0,
  });
  run.support = pad.id;
  run.y = 0;
  run.time = 10;
  run.base = TEMPO.stageBase;
  run.speed = TEMPO.stageBase;
  for (const surface of surfaces) {
    const { type = "platform", ...rest } = surface;
    run.addSurface(type, rest);
  }
  return run;
}

const until = (run, test, limit = 600) => {
  for (let tick = 0; tick < limit && !run.dead && !test(run); tick++)
    run.tick(1 / 60);
};

test("a slope gives its height along its length and holds it beyond the ends", () => {
  const slope = { at: 10, length: 10, y: 0, endY: 2 };
  assert.equal(surfaceHeight(slope, 5), 0);
  assert.equal(surfaceHeight(slope, 10), 1);
  assert.equal(surfaceHeight(slope, 15), 2);
  assert.equal(surfaceHeight(slope, 30), 2);
  assert.equal(surfaceHeight({ at: 0, length: 4, y: 1.5 }, 0), 1.5);
});

test("the rider rolls from a flat deck onto a kicker and follows its height", () => {
  const run = course([
    {
      at: 45,
      length: 10,
      y: 0,
      endY: 1,
      lift: BLOCKS.kickerLift,
      motif: "kicker",
    },
  ]);
  until(run, (r) => r.distance >= 45);
  assert.equal(run.dead, false);
  assert.notEqual(run.support, null);
  assert.ok(
    Math.abs(
      run.y - surfaceHeight(run.surfaceById(run.support), run.distance),
    ) < 1e-9,
  );
  assert.ok(run.y > 0.4 && run.y < 0.6, String(run.y));
});

test("a jump from a kicker flies 35 % longer than one from a flat deck", () => {
  const flat = course([{ at: 80, length: 60, y: 0 }], { padEnd: 60 });
  flat.distance = 30;
  const kicked = course([
    {
      at: 45,
      length: 10,
      y: 0,
      endY: 0,
      lift: BLOCKS.kickerLift,
      motif: "kicker",
    },
    { at: 80, length: 60, y: 0 },
  ]);
  kicked.distance = 38;
  until(kicked, (r) => r.surfaceById(r.support)?.motif === "kicker");
  const timeOf = (run) => {
    const start = run.time;
    jumpAndLand(run);
    return run.time - start;
  };
  const ratio = timeOf(kicked) / timeOf(flat);
  assert.ok(Math.abs(ratio - (1 + BLOCKS.kickerLift)) < 0.03, String(ratio));
});

test("a downhill slope gives flow once when the rider first rides on it", () => {
  const run = course([
    { at: 50, length: 20, y: 0, endY: -1.5, motif: "slope" },
  ]);
  run.distance = 39;
  run.flow.value = 20;
  until(run, (r) => r.surfaceById(r.support)?.motif === "slope");
  const value = run.flow.value;
  assert.ok(value > 20 + BLOCKS.slopeFlow - 1, String(value));
  seconds(run, 0.3);
  assert.ok(run.flow.value < value, "no second gift");
});

test("a crumbling plate falls 0.5 s after the first touch", () => {
  const run = course([{ at: 70, length: 60, y: 0, crumble: true }], {
    padEnd: 40,
  });
  until(run, (r) => r.surfaceById(r.support)?.crumble);
  const touched = run.time;
  until(run, (r) => r.support === null);
  assert.ok(
    Math.abs(run.time - touched - BLOCKS.crumbleSeconds) < 2 / 60,
    String(run.time - touched),
  );
  seconds(run, 2);
  assert.equal(run.dead, true);
});

test("a jump in the coyote time after the plate crumbled still takes off", () => {
  const run = course([
    { at: 50, length: 20, y: 0, crumble: true },
    { at: 75, length: 30, y: 0 },
  ]);
  run.distance = 39;
  until(run, (r) => r.surfaceById(r.support)?.crumble);
  until(run, (r) => r.support === null);
  step(run, 3);
  jumpAndLand(run);
  assert.equal(run.dead, false);
});

test("landing on a mushroom bounces the rider high without a key", () => {
  const events = [];
  const run = course(
    [
      {
        at: 50,
        length: 3,
        y: 0,
        bounce: true,
        lift: BLOCKS.mushroomLift,
        motif: "mushroom",
      },
      { at: 85, length: 60, y: 0 },
    ],
    { events },
  );
  run.distance = 35;
  run.setAction("jump", true);
  step(run, 1);
  run.setAction("jump", false);
  until(run, () => events.some((event) => event.type === "bounce"));
  assert.equal(run.support, null, "no rest on the mushroom");
  assert.ok(events.some((event) => event.type === "bounce"));
  let top = 0;
  until(run, (r) => {
    top = Math.max(top, r.y);
    return r.support !== null;
  });
  const apex =
    (PHYSICS.jumpVelocity * (1 + BLOCKS.mushroomLift)) ** 2 /
    (2 * PHYSICS.gravity);
  assert.ok(Math.abs(top - apex) < 0.3, `${top} vs ${apex}`);
  assert.equal(run.dead, false);
});

test("a moving roof keeps the rider on it 1 / 0.7 times as long and is drawn moving at 30 %", () => {
  const roof = { at: 100, length: 20, y: 0, drift: BLOCKS.moverShare };
  const drawn = moverDrawn(roof, 80);
  const later = moverDrawn(roof, 90);
  assert.ok(
    Math.abs(later.at - drawn.at - 3) < 1e-9,
    "moves 30 % of the rider's way",
  );
  // The rider overlaps the drawn roof exactly where he overlaps the footprint in the simulation.
  for (const distance of [
    roof.at - roof.length / 2 - PHYSICS.overlap,
    roof.at + roof.length / 2 + PHYSICS.overlap,
  ]) {
    const shown = moverDrawn(roof, distance);
    assert.ok(
      Math.abs(
        Math.abs(distance - shown.at) - shown.length / 2 - PHYSICS.overlap,
      ) < 1e-9,
    );
  }
  assert.ok(
    Math.abs(
      (drawn.length + 2 * PHYSICS.overlap) /
        (roof.length + 2 * PHYSICS.overlap) -
        0.7,
    ) < 1e-9,
  );
});

test("touching a low obstacle bails without a fall; clearing it adds a gap link", () => {
  const touched = [];
  const run = course([], { padEnd: 200, events: touched });
  run.addProp("block", { at: 30, y: 0, length: 0.8, height: 0.8 });
  run.flow.value = 60;
  until(run, (r) => r.distance > 32);
  assert.equal(run.dead, false);
  assert.equal(run.stats.bails, 1);
  assert.ok(run.flow.value <= 60 + FLOW.bail + 1);
  assert.ok(touched.some((event) => event.type === "bump"));
  const cleared = [];
  const jumper = course([], { padEnd: 200, events: cleared });
  jumper.addProp("block", { at: 30, y: 0, length: 0.8, height: 0.8 });
  jumper.distance = 22;
  jumpAndLand(jumper);
  assert.equal(jumper.stats.bails, 0);
  assert.ok(cleared.some((event) => event.type === "gap"));
  assert.equal(jumper.combo.links, 1);
});

test("beats and the cassette are collected once along the flight", () => {
  const events = [];
  const run = course([{ at: 100, length: 60, y: 0 }], { padEnd: 60, events });
  run.distance = 40;
  const flight = airtime(0);
  const speed = run.speed;
  for (let index = 1; index <= 4; index++) {
    const time = (flight * index) / 5;
    const height =
      PHYSICS.jumpVelocity * time - (PHYSICS.gravity * time * time) / 2;
    run.addProp("beat", {
      at: 40 + speed * (time + 1 / 60),
      y: height + BLOCKS.beatHeight,
    });
  }
  run.addProp("cassette", {
    at: 40 + speed * (flight / 2),
    y: 4.4 + BLOCKS.beatHeight,
  });
  const points = run.points;
  jumpAndLand(run);
  assert.equal(run.stats.beats, 4);
  assert.equal(run.stats.cassettes, 1);
  assert.equal(
    run.points - points,
    4 * BLOCKS.beatPoints + BLOCKS.cassettePoints,
  );
  assert.equal(events.filter((event) => event.type === "cassette").length, 1);
  seconds(run, 1);
  assert.equal(run.stats.beats, 4);
});

test("track posts and gates are props without any effect on the ride", () => {
  const plain = course([], { padEnd: 200 });
  const posted = course([], { padEnd: 200 });
  posted.addProp("post", { at: 20, y: 0, sign: "up" });
  posted.addProp("gate", { at: 30, y: 0 });
  seconds(plain, 3);
  seconds(posted, 3);
  assert.equal(posted.distance, plain.distance);
  assert.equal(posted.y, plain.y);
  assert.equal(posted.points, plain.points);
});

test("props are forgotten behind the rider like surfaces", () => {
  const run = course([], { padEnd: 400 });
  run.addProp("beat", { at: 5, y: 1 });
  run.distance = 200;
  run.lastRoute = { at: 1e9, length: 10, y: 0 };
  step(run, ticksFor(0.1));
  assert.equal(run.props.length, 0);
});
