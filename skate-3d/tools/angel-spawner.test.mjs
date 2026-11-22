// The angel section gets harder with time (spec 16.5): shorter wave gaps, faster enemies, stone
// idols from 10 s, dark ghosts from 22 s; a chain of quick kills multiplies the points, an enemy
// that escapes breaks it. The state code keeps to basic arithmetic and Math.sqrt like sim/.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

import { AngelRun } from "../angel/angel-run.mjs";
import { CHAIN, ENEMIES, SPAWN } from "../angel/constants.mjs";
import { chainMultiplier } from "../angel/score.mjs";
import { enemyPace, pickWave, waveInterval } from "../angel/spawner.mjs";

const lcg = (seed) => () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
};
const field = { width: 20, height: 30 };

test("wave gaps shrink from 1.25 s to 0.38 s and enemies speed up", () => {
  assert.equal(waveInterval(0), 1.25);
  assert.ok(waveInterval(30) < waveInterval(10));
  assert.equal(waveInterval(200), SPAWN.minInterval);
  assert.equal(enemyPace(0), 1);
  assert.ok(enemyPace(50) > enemyPace(10));
  assert.equal(enemyPace(500), 1 + SPAWN.maxPaceGain);
});

test("idols come from 10 s, ghosts from 22 s, every kind later on", () => {
  const kindsAt = (time) => {
    const random = lcg(3);
    const kinds = new Set();
    for (let index = 0; index < 400; index++)
      for (const enemy of pickWave(time, random, field)) kinds.add(enemy.kind);
    return kinds;
  };
  const early = kindsAt(5);
  assert.equal(early.has("idol"), false);
  assert.equal(early.has("ghost"), false);
  assert.ok(early.has("knot") && early.has("block"));
  assert.equal(kindsAt(15).has("ghost"), false);
  assert.ok(kindsAt(15).has("idol"));
  assert.deepEqual([...kindsAt(60)].sort(), Object.keys(ENEMIES).sort());
});

test("waves spawn above the field and inside its width", () => {
  const random = lcg(9);
  for (let index = 0; index < 300; index++) {
    for (const enemy of pickWave(70, random, field)) {
      assert.ok(enemy.y > field.height, JSON.stringify(enemy));
      assert.ok(
        Math.abs(enemy.x) <= field.width / 2 - 1,
        JSON.stringify(enemy),
      );
    }
  }
});

test("more enemies arrive per second later in the section", () => {
  const run = new AngelRun({
    seed: 4,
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
  const early = countBetween(0, 20);
  const late = countBetween(60, 80);
  assert.ok(late > early * 1.8, `${early} → ${late}`);
});

test("quick kills build a chain up to ×4, an escaped enemy breaks it", () => {
  assert.deepEqual(
    [1, 4, 5, 10, 15, 40].map(chainMultiplier),
    [1, 1, 2, 3, 4, CHAIN.max],
  );
  const run = new AngelRun({ seed: 2, width: 20, height: 30, spawning: false });
  for (let index = 0; index < 4; index++)
    run.spawnEnemy("knot", 0.6, run.y + 6 + index * 3, { still: true });
  for (let tick = 0; tick < 60; tick++) run.tick();
  assert.equal(run.kills, 4);
  assert.equal(run.chain, 4);
  const chained = [1, 2, 3, 4].map((chain) => chainMultiplier(chain));
  assert.equal(
    run.score,
    chained.reduce((sum, factor) => sum + ENEMIES.knot.points * factor, 0),
  );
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
