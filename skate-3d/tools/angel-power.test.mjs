// Power-ups of the angel section (user, 2026-11-23: "powerups … die die Schussrate verändern"):
// shot down enemies drop them, big ones always. Rate (faster fire) and spread (more barrels)
// rise in three levels and fall back one level every 12 s; a shield takes one hit and costs a
// level of both. Drops come from their own random stream, so the waves stay the same.
import assert from "node:assert/strict";
import test from "node:test";

import { AngelRun } from "../angel/angel-run.mjs";
import { POWER } from "../angel/constants.mjs";
import { HEIGHT, WIDTH, quietRun, seconds, until } from "./angel-helpers.mjs";

const volleysIn = (run, span) => {
  const before = run.volleys;
  seconds(run, span);
  return run.volleys - before;
};

test("a shot-down big enemy always drops a power-up, drops repeat with the seed", () => {
  const drops = (seed) => {
    const run = quietRun({ seed });
    const monkey = run.spawnEnemy("monkey", 0.3, run.y + 7, { still: true });
    monkey.hp = 1;
    seconds(run, 0.3);
    assert.equal(run.kills, 1);
    return run.pickups.map((pickup) => [pickup.kind, pickup.x, pickup.y]);
  };
  assert.equal(drops(3).length, 1);
  assert.deepEqual(drops(3), drops(3));
});

test("pickups fall slowly and are collected by flying into them", () => {
  const run = quietRun({ firing: false });
  run.spawnPickup("rate", run.x + 0.6, run.y + 4);
  const startY = run.pickups[0].y;
  seconds(run, 0.25);
  assert.ok(run.pickups[0].y < startY);
  until(run, () => run.pickups.length === 0, 3);
  assert.equal(run.power.rate, 1);
  const event = run.events.find((entry) => entry.type === "power");
  assert.deepEqual([event.kind, event.level], ["rate", 1]);
});

test("each rate level fires faster, each spread level adds barrels", () => {
  const rates = [0, 1, 2, 3].map((level) => {
    const run = quietRun();
    run.power.rate = level;
    run.power.rateLeft = 99;
    return volleysIn(run, 3);
  });
  for (let level = 1; level < 4; level++)
    assert.ok(rates[level] > rates[level - 1], rates.join(" "));
  const sizes = [0, 1, 2, 3].map((level) => {
    const run = quietRun();
    run.power.spread = level;
    run.power.spreadLeft = 99;
    seconds(run, 0.2);
    return run.lastVolleySize;
  });
  assert.deepEqual(sizes, POWER.spreadShots);
  assert.ok(sizes[3] > sizes[0]);
});

test("without pickups the fire stays at the base rate for the whole section", () => {
  const run = quietRun();
  seconds(run, 60);
  assert.equal(volleysIn(run, 3), Math.round(3 / POWER.rateIntervals[0]));
  assert.equal(run.lastVolleySize, POWER.spreadShots[0]);
});

test("levels fall back one step after 12 s without a new pickup", () => {
  const run = quietRun({ firing: false });
  for (let index = 0; index < 3; index++) run.collect({ kind: "spread" });
  assert.equal(run.power.spread, 3);
  seconds(run, POWER.levelTime - 0.1);
  assert.equal(run.power.spread, 3);
  seconds(run, 0.2);
  assert.equal(run.power.spread, 2);
  seconds(run, POWER.levelTime * 2);
  assert.equal(run.power.spread, 0);
  run.collect({ kind: "spread" });
  run.collect({ kind: "spread" });
  seconds(run, POWER.levelTime / 2);
  run.collect({ kind: "spread" });
  seconds(run, POWER.levelTime - 0.5);
  assert.equal(run.power.spread, 3, "a new pickup restarts the clock");
});

test("a shield takes one hit, gives a short grace and costs a level of each", () => {
  const run = quietRun({ firing: false });
  seconds(run, 1.6);
  run.collect({ kind: "shield" });
  run.collect({ kind: "rate" });
  run.collect({ kind: "spread" });
  run.collect({ kind: "spread" });
  run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
  seconds(run, 0.5);
  assert.equal(run.over, false);
  assert.equal(run.power.shield, false);
  assert.deepEqual([run.power.rate, run.power.spread], [0, 1]);
  assert.ok(run.events.some((event) => event.type === "shield"));
  seconds(run, POWER.shieldGrace);
  run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
  seconds(run, 0.5);
  assert.equal(run.over, true);
});

test("with pickups off nothing drops and the waves are the same as with them", () => {
  const play = (pickups) => {
    const run = new AngelRun({ seed: 8, width: WIDTH, height: HEIGHT, pickups, invincible: true });
    seconds(run, 40);
    return { spawned: run.spawned, seed: run.seed, dropped: run.dropped };
  };
  const off = play(false);
  const on = play(true);
  assert.equal(off.dropped, 0);
  assert.ok(on.dropped > 0);
  assert.deepEqual([on.spawned, on.seed], [off.spawned, off.seed]);
});

test("a pickup of a kind already at level 3 is announced as full and brings bonus points", () => {
  const events = [];
  const run = quietRun({ onEvent: (event) => events.push(event) });
  for (let index = 0; index < 4; index++) run.collect({ kind: "rate" });
  assert.deepEqual(
    events.map(({ level, full }) => [level, full]),
    [
      [1, false],
      [2, false],
      [3, false],
      [3, true],
    ],
  );
  assert.equal(run.score, POWER.bonus);
});

test("a fatal enemy shot names its kind for the card", () => {
  const run = quietRun();
  seconds(run, 2);
  run.spawnEnemyShot(run.x, run.y, 0, 0, "banana");
  run.tick();
  assert.equal(run.cause, "shot");
  assert.equal(run.result().shotKind, "banana");
});
