// The rider moves freely in the frame (gate C, second showing, 2026-11-22: "Der Spieler ist nicht
// frei beweglich …"). The camera travels with the travel tempo, the rider with his own ground speed;
// A/D move him visibly ahead or behind his resting point, soft walls keep him in 10–65 % of the
// reference width, and on release the camera brings him back. The frame is drawn only: the ground
// speed is travel tempo plus his own speed, and nothing in the physics reads the frame.
import assert from "node:assert/strict";
import test from "node:test";

import { FRAME, PUSH, TEMPO } from "../sim/constants.mjs";
import { frameWalls, riderAnchor, travelTempo } from "../sim/frame.mjs";
import { emptyRun, seconds, step } from "./sim-helpers.mjs";

// One game pixel is 1/16 unit; a frame is one tick at 60 Hz.
const GAME_PIXEL = 1 / 16;

function cruisingRun() {
  const run = emptyRun();
  seconds(run, 3);
  return run;
}

// A rider at the top tempo of the last stage at Fire (the fast end of the anchor range).
function fireRun() {
  const run = emptyRun();
  run.time = 10;
  run.base = TEMPO.stageMax;
  run.distance = TEMPO.stageLength * 7;
  run.flow.value = 95;
  seconds(run, 2);
  return run;
}

// Ticks until the rider moves at least one game pixel per frame relative to the camera.
function ticksToPixelPerFrame(run, action) {
  run.setAction(action, true);
  let previous = run.offset;
  for (let tick = 1; tick <= 60; tick++) {
    step(run, 1);
    if (Math.abs(run.offset - previous) >= GAME_PIXEL) return tick;
    previous = run.offset;
  }
  return Infinity;
}

test("without input the rider rests at his anchor point", () => {
  const run = cruisingRun();
  assert.equal(run.offset, 0);
  assert.equal(run.speed, travelTempo(run));
});

test("D moves the rider ahead in the frame, A behind", () => {
  const pushed = cruisingRun();
  pushed.setAction("push", true);
  seconds(pushed, 0.5);
  assert.ok(pushed.offset > 1, String(pushed.offset));
  const braked = cruisingRun();
  braked.setAction("brake", true);
  seconds(braked, 0.5);
  assert.ok(braked.offset < -1, String(braked.offset));
});

test("within 0.2 s of a key press the rider moves a game pixel per frame, also at Fire", () => {
  for (const make of [cruisingRun, fireRun])
    for (const action of ["push", "brake"]) {
      const ticks = ticksToPixelPerFrame(make(), action);
      assert.ok(ticks / 60 <= 0.2, `${make.name} ${action}: ${ticks} ticks`);
    }
});

test("the full own speed is reached within 0.1 s", () => {
  const run = cruisingRun();
  run.setAction("push", true);
  seconds(run, 0.1);
  assert.equal(run.push, PUSH.max);
  run.setAction("push", false);
  run.setAction("brake", true);
  seconds(run, 0.2);
  assert.equal(run.push, PUSH.min);
});

test("however long a key is held, the rider stays between the walls of the frame", () => {
  for (const make of [cruisingRun, fireRun])
    for (const action of ["push", "brake"]) {
      const run = make();
      run.setAction(action, true);
      for (let tick = 0; tick < 600; tick++) {
        step(run, 1);
        // Jumps too: air control adds to the own speed.
        if (tick % 70 === 0) run.setAction("jump", true);
        if (tick % 70 === 1) run.setAction("jump", false);
        const walls = frameWalls(riderAnchor(run.base * run.flowFactor));
        assert.ok(
          run.offset <= walls.ahead + 1e-9 &&
            run.offset >= -walls.behind - 1e-9,
          `${make.name} ${action} tick ${tick}: ${run.offset}`,
        );
      }
    }
});

test("the walls lie at 10 and 65 percent of the reference width", () => {
  const anchor = riderAnchor(TEMPO.stageBase);
  const walls = frameWalls(anchor);
  assert.ok(Math.abs(anchor - walls.behind / FRAME.width - 0.1) < 1e-12);
  assert.ok(Math.abs(anchor + walls.ahead / FRAME.width - 0.65) < 1e-12);
});

test("held at the start tempo, D carries the rider a quarter of the frame ahead", () => {
  const run = cruisingRun();
  run.setAction("push", true);
  seconds(run, 1);
  const afterOne = run.offset / FRAME.width;
  seconds(run, 3);
  const settled = run.offset / FRAME.width;
  assert.ok(afterOne > 0.1, String(afterOne));
  assert.ok(settled > 0.18 && settled < 0.3, String(settled));
});

test("at Fire the rider stays near his resting point, so the preview keeps its length", () => {
  const run = fireRun();
  run.setAction("push", true);
  seconds(run, 3);
  assert.ok(run.offset / FRAME.width < 0.15, String(run.offset / FRAME.width));
});

test("after the key is released the ground speed is the travel tempo again within 0.1 s", () => {
  const run = cruisingRun();
  run.setAction("push", true);
  seconds(run, 1);
  run.setAction("push", false);
  seconds(run, 0.1);
  assert.equal(run.speed, travelTempo(run));
});

test("after the key is released the camera brings the rider back to his resting point, without overshoot", () => {
  const run = cruisingRun();
  run.setAction("push", true);
  seconds(run, 1.5);
  run.setAction("push", false);
  // The rider rolls out for 0.1 s (own speed back to zero), then only the camera moves.
  seconds(run, 0.1);
  const released = run.offset;
  let previous = released;
  let time = 0;
  let half = null;
  // Back within four game pixels.
  while (run.offset > 4 * GAME_PIXEL && time < 10) {
    step(run, 1);
    time += 1 / 60;
    assert.ok(run.offset <= previous + 1e-12 && run.offset >= 0, `${time}: ${run.offset}`);
    if (half === null && run.offset <= released / 2) half = time;
    previous = run.offset;
  }
  assert.ok(half <= 1, `half way after ${half} s`);
  assert.ok(time <= 5, String(time));
});

test("the ground speed is the travel tempo plus the rider's own speed", () => {
  const run = cruisingRun();
  run.setAction("push", true);
  seconds(run, 0.5);
  assert.equal(run.speed, travelTempo(run) * PUSH.max);
  assert.ok(
    run.speed - travelTempo(run) > 5,
    "own speed > 5 m/s at the start tempo",
  );
});

test("nothing in the physics reads the frame", () => {
  const plain = cruisingRun();
  const shifted = cruisingRun();
  shifted.offset = 7;
  for (const run of [plain, shifted]) {
    run.setAction("push", true);
    seconds(run, 0.4);
    run.setAction("jump", true);
    step(run, 1);
    run.setAction("jump", false);
    seconds(run, 1.5);
  }
  assert.equal(shifted.distance, plain.distance);
  assert.equal(shifted.speed, plain.speed);
  assert.equal(shifted.y, plain.y);
});
