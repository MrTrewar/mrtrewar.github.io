// Power-ups of the angel section (user, 2026-11-23: "powerups … die die Schussrate verändern";
// 2026-11-28: "deutlich mehr … auch schilde"). Rate (faster fire) and spread (more barrels) rise
// in three levels and fall back one level every 12 s. Round 2 of phase 6: the shield stacks up to
// three and each layer takes one hit; pierce and homing feathers, wingmen that fire along, a
// shock wave, slow motion for the enemies and double points run for a time or act at once.
// (Round 2 of the angel mode had three kinds, one shield, and a shield hit cost fire levels.)
import assert from "node:assert/strict";
import test from "node:test";

import { ENEMIES, POWER } from "../angel/constants.mjs";
import { quietRun, seconds, until } from "./angel-helpers.mjs";

const volleysIn = (run, span) => {
  const before = run.volleys;
  seconds(run, span);
  return run.volleys - before;
};
const powerEvents = (run) =>
  run.events.filter((event) => event.type === "power");

test("a shot-down big enemy always drops a power-up, drops repeat with the seed", () => {
  const drops = (seed) => {
    const run = quietRun({ seed });
    run.dropClock.due = 999;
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
  const [event] = powerEvents(run);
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
});

test("without pickups the fire stays at the base rate for the whole section", () => {
  const run = quietRun({ pickups: false });
  seconds(run, 60);
  assert.equal(volleysIn(run, 3), Math.round(3 / POWER.rateIntervals[0]));
  assert.equal(run.lastVolleySize, POWER.spreadShots[0]);
  assert.equal(run.dropped, 0);
});

test("levels fall back one step after 12 s without a new pickup", () => {
  const run = quietRun({ firing: false, pickups: false });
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

test("shields stack up to three, each layer takes one hit and gives a short grace", () => {
  const run = quietRun({ firing: false, pickups: false });
  seconds(run, 1.6);
  for (let index = 0; index < 4; index++) run.collect({ kind: "shield" });
  assert.equal(run.power.shield, POWER.shieldMax);
  assert.deepEqual(
    powerEvents(run).map(({ level, full }) => [level, Boolean(full)]),
    [
      [1, false],
      [2, false],
      [3, false],
      [3, true],
    ],
  );
  assert.equal(
    run.score,
    POWER.bonus,
    "a fourth shield brings bonus points instead",
  );
  run.collect({ kind: "rate" });
  for (let left = POWER.shieldMax - 1; left >= 0; left--) {
    run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
    seconds(run, 0.5);
    assert.equal(run.over, false);
    assert.equal(run.power.shield, left);
    seconds(run, POWER.shieldGrace);
  }
  assert.equal(run.power.rate, 1, "a shield hit costs no fire level");
  assert.equal(run.events.filter((event) => event.type === "shield").length, 3);
  run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
  seconds(run, 0.5);
  assert.equal(run.over, true);
});

test("pierce: a feather goes through every enemy in its way, once each, for 8 s", () => {
  // One volley of two feathers against three blocks in a column.
  const column = (pierce) => {
    const run = quietRun({ pickups: false });
    if (pierce) run.collect({ kind: "pierce" });
    const blocks = [6, 9, 12].map((above) =>
      run.spawnEnemy("block", 0.55, run.y + above, { still: true }),
    );
    run.tick();
    run.firing = false;
    seconds(run, 1);
    return {
      run,
      blocks,
      lost: blocks.map((block) => ENEMIES.block.hp - block.hp),
    };
  };
  assert.deepEqual(column(false).lost, [2, 0, 0]);
  const { run, blocks, lost } = column(true);
  assert.deepEqual(lost, [2, 2, 2]);
  assert.equal(run.shots.length, 0, "the feathers flew on and left the field");
  seconds(run, POWER.time.pierce);
  assert.equal(run.power.pierce, 0);
  run.firing = true;
  seconds(run, 0.3);
  assert.ok(blocks[0].hp < ENEMIES.block.hp - 2);
  assert.equal(
    blocks[2].hp,
    ENEMIES.block.hp - 2,
    "after it ran out the first enemy shields the next",
  );
});

test("homing: feathers curve to an enemy beside the line of fire", () => {
  const aside = (homing) => {
    const run = quietRun({ pickups: false });
    if (homing) run.collect({ kind: "homing" });
    const block = run.spawnEnemy("block", 6, run.y + 12, { still: true });
    seconds(run, 1.2);
    return ENEMIES.block.hp - Math.max(0, block.hp);
  };
  assert.equal(aside(false), 0);
  assert.ok(aside(true) >= 3);
});

test("wingmen: each adds a feather per volley, at most two, and they leave after their time", () => {
  const run = quietRun({ pickups: false });
  const sizes = [];
  for (let index = 0; index < 3; index++) {
    run.collect({ kind: "wing" });
    seconds(run, 0.2);
    sizes.push(run.lastVolleySize);
  }
  assert.deepEqual(sizes, [3, 4, 4]);
  assert.equal(run.power.wings, POWER.wingMax);
  assert.equal(run.wingPosts().length, 2);
  for (const post of run.wingPosts())
    assert.ok(Math.abs(post.x) <= run.width / 2);
  seconds(run, POWER.time.wing + 0.1);
  assert.equal(run.power.wings, 0);
  assert.equal(run.lastVolleySize, 2);
});

test("shock wave: clears the enemy shots and hits every armed enemy on the field at once", () => {
  const run = quietRun({ firing: false, pickups: false });
  const knot = run.spawnEnemy("knot", -5, 20, { still: true });
  const block = run.spawnEnemy("block", 5, 22, { still: true });
  const monkey = run.spawnEnemy("monkey", 0, 24, { still: true });
  const subway = run.spawnEnemy("subway", 0, 14, { still: true });
  const outside = run.spawnEnemy("block", 0, run.height + 6, { still: true });
  run.spawnEnemyShot(3, 12, 0, -1);
  run.spawnEnemyShot(-3, 16, 0, -1);
  run.collect({ kind: "shock" });
  run.tick();
  assert.equal(run.enemyShots.length, 0);
  assert.equal(run.kills, 2, "light enemies are gone");
  assert.equal(run.score, ENEMIES.knot.points + ENEMIES.block.points);
  assert.equal(run.enemies.includes(knot), false);
  assert.equal(run.enemies.includes(block), false);
  assert.equal(monkey.hp, ENEMIES.monkey.hp - POWER.shockDamage);
  assert.equal(subway.hp, ENEMIES.subway.hp, "immune enemies stay");
  assert.equal(
    outside.hp,
    ENEMIES.block.hp,
    "enemies still outside the field stay",
  );
});

test("slow motion: enemies and their shots move at half speed for 5 s, the waves keep their time", () => {
  const fall = (slow) => {
    const run = quietRun({ firing: false, pickups: false });
    if (slow) run.collect({ kind: "slow" });
    const knot = run.spawnEnemy("knot", 8, 25, { weave: 0 });
    run.spawnEnemyShot(-8, 25, 0, -6);
    seconds(run, 1);
    return { run, knot: 25 - knot.y, shot: 25 - run.enemyShots[0].y };
  };
  const normal = fall(false);
  const slowed = fall(true);
  assert.ok(Math.abs(slowed.knot - normal.knot * POWER.slowFactor) < 1e-6);
  assert.ok(Math.abs(slowed.shot - normal.shot * POWER.slowFactor) < 1e-6);
  seconds(slowed.run, POWER.time.slow);
  assert.equal(slowed.run.power.slow, 0);
  const waves = (slow) => {
    const run = quietRun({
      spawning: true,
      firing: false,
      invincible: true,
      pickups: false,
    });
    if (slow) run.collect({ kind: "slow" });
    seconds(run, 8);
    return [run.spawned, run.seed];
  };
  assert.deepEqual(waves(true), waves(false));
});

test("double points: kills count twice for 10 s, then normally again", () => {
  const run = quietRun({ pickups: false });
  run.collect({ kind: "double" });
  run.spawnEnemy("knot", 0.6, run.y + 6, { still: true });
  seconds(run, 0.4);
  assert.equal(run.score, ENEMIES.knot.points * POWER.doubleFactor);
  assert.equal(
    run.events.find((event) => event.type === "kill").points,
    run.score,
  );
  seconds(run, POWER.time.double);
  run.spawnEnemy("knot", 0.6, run.y + 6, { still: true });
  seconds(run, 0.4);
  assert.equal(run.score, ENEMIES.knot.points * (POWER.doubleFactor + 1));
});

test("a timed power-up picked up again starts its full time anew, it does not add up", () => {
  for (const kind of ["pierce", "homing", "slow", "double"]) {
    const run = quietRun({ firing: false, pickups: false });
    run.collect({ kind });
    seconds(run, 2);
    run.collect({ kind });
    assert.ok(Math.abs(run.power[kind] - POWER.time[kind]) < 1e-9, kind);
    const event = powerEvents(run).at(-1);
    assert.deepEqual([event.kind, event.seconds], [kind, POWER.time[kind]]);
  }
});

test("a pickup of a kind already at level 3 is announced as full and brings bonus points", () => {
  const run = quietRun({ pickups: false });
  for (let index = 0; index < 4; index++) run.collect({ kind: "rate" });
  assert.deepEqual(
    powerEvents(run).map(({ level, full }) => [level, full]),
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
