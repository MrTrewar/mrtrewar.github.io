// The angel section gets harder with time (spec 16.5, round 2 of 2026-11-23): shorter wave gaps,
// faster enemies, more of them at once; the world of the crash picks the mix (its own kinds plus
// the shared ones); a big enemy comes as a highlight at fixed times. Taller fields get denser
// waves, so portrait is not easier than landscape. A chain of quick kills multiplies the points
// (×2 from 8, ×3 from 16), an enemy that escapes breaks it. State code: basic arithmetic and
// Math.sqrt only. (Round 1 had four jungle kinds in every world and a chain up to ×4.)
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import { AngelRun } from "../angel/angel-run.mjs";
import { BIG, CHAIN, SPAWN } from "../angel/constants.mjs";
import { ENEMIES, kindsOfWorld, sharedKinds } from "../angel/kinds.mjs";
import { chainMultiplier } from "../angel/score.mjs";
import { enemyPace, pickWave, waveInterval } from "../angel/spawner.mjs";

const lcg = (seed) => () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
const field = { width: 20, height: 30, x: 0, y: 5 };
const kindsAt = (time, world, waves = 400) => {
  const random = lcg(3);
  const kinds = new Set();
  for (let index = 0; index < waves; index++)
    for (const enemy of pickWave(time, random, field, world))
      kinds.add(enemy.kind);
  return kinds;
};

test("wave gaps shrink, enemies speed up, taller fields get denser waves", () => {
  assert.ok(waveInterval(30, 30) < waveInterval(5, 30));
  assert.equal(waveInterval(500, 30), SPAWN.minInterval);
  assert.ok(waveInterval(10, 39.6) < waveInterval(10, 28));
  assert.equal(enemyPace(0), 1);
  assert.ok(enemyPace(50) > enemyPace(10));
  assert.equal(enemyPace(500), 1 + SPAWN.maxPaceGain);
});

test("each world sends its own kinds plus the shared ones, never another world's", () => {
  for (const world of [0, 1, 2]) {
    const allowed = new Set([...kindsOfWorld(world), ...sharedKinds()]);
    const seen = kindsAt(90, world);
    for (const kind of seen) assert.ok(allowed.has(kind), `${world}: ${kind}`);
    const own = kindsOfWorld(world).filter((kind) => !ENEMIES[kind].big);
    for (const kind of own) assert.ok(seen.has(kind), `${world} lacks ${kind}`);
  }
});

test("early waves are light: no big enemies in regular waves, shooters come later", () => {
  for (const world of [0, 1, 2]) {
    const early = kindsAt(2, world);
    for (const kind of early) assert.equal(ENEMIES[kind].big, undefined, kind);
    assert.ok(kindsAt(90, world).size > early.size, String(world));
  }
});

test("big enemies come as highlights at fixed times, from the world's list", () => {
  for (const world of [0, 1, 2]) {
    const bigs = [];
    const run = new AngelRun({
      seed: 6,
      world,
      width: 20,
      height: 30,
      invincible: true,
      firing: false,
      onEvent: (event) => {
        if (event.type === "big") bigs.push([event.kind, run.time]);
      },
    });
    while (run.time < BIG.first + BIG.every * 2 + 1) run.tick();
    assert.equal(bigs.length, 3, JSON.stringify(bigs));
    bigs.forEach(([kind, time], index) => {
      assert.ok(ENEMIES[kind].big && ENEMIES[kind].world === world, kind);
      assert.ok(
        Math.abs(time - (BIG.first + BIG.every * index)) < 0.05,
        String(time),
      );
    });
    if (world === 2) assert.notEqual(bigs[0][0], bigs[1][0], "dunes alternate");
  }
});

test("waves enter from outside the field and inside its width", () => {
  const random = lcg(9);
  for (const world of [0, 1, 2])
    for (let index = 0; index < 300; index++)
      for (const enemy of pickWave(70, random, field, world)) {
        const text = JSON.stringify(enemy);
        const outside =
          enemy.y > field.height ||
          enemy.y < 0 ||
          Math.abs(enemy.x) > field.width / 2;
        assert.ok(outside, text);
        if (enemy.y > field.height)
          assert.ok(Math.abs(enemy.x) <= field.width / 2 - 0.5, text);
      }
});

test("more enemies arrive per second later in the section, in every world", () => {
  for (const world of [0, 1, 2]) {
    const run = new AngelRun({
      seed: 4,
      world,
      width: 20,
      height: 30,
      invincible: true,
    });
    const countBetween = (from, to) => {
      while (run.time < from) run.tick();
      const before = run.spawned;
      while (run.time < to) run.tick();
      return run.spawned - before;
    };
    const early = countBetween(0, 15);
    const late = countBetween(60, 75);
    assert.ok(late > early * 1.6, `${world}: ${early} → ${late}`);
  }
});

test("quick kills build a chain up to ×3, an escaped enemy breaks it", () => {
  assert.deepEqual([1, 7, 8, 15, 16, 40].map(chainMultiplier), [
    1,
    1,
    2,
    2,
    3,
    CHAIN.max,
  ]);
  const run = new AngelRun({ seed: 2, width: 20, height: 30, spawning: false });
  for (let index = 0; index < 4; index++)
    run.spawnEnemy("knot", 0.6, run.y + 6 + index * 3, { still: true });
  for (let tick = 0; tick < 60; tick++) run.tick();
  assert.equal(run.kills, 4);
  assert.equal(run.chain, 4);
  assert.equal(run.score, ENEMIES.knot.points * 4);
  run.spawnEnemy("knot", -8, -2.6, { still: true, vy: -6 });
  for (let tick = 0; tick < 10; tick++) run.tick();
  assert.equal(run.chain, 0);
  assert.equal(run.bestChain, 4);
});

test("state code in angel/ uses only basic arithmetic and Math.sqrt", () => {
  const folder = new URL("../angel/", import.meta.url);
  const forbidden =
    /Math\.(sin|cos|tan|asin|acos|atan2?|exp|expm1|pow|log\w*|hypot|cbrt|random|fround|sinh|cosh|tanh)\b|\*\*/;
  for (const file of readdirSync(folder).filter((name) =>
    name.endsWith(".mjs"),
  )) {
    const source = readFileSync(new URL(file, folder), "utf8").replace(
      /\/\/.*$/gm,
      "",
    );
    assert.equal(
      forbidden.test(source),
      false,
      `${file}: ${source.match(forbidden)?.[0]}`,
    );
  }
});
