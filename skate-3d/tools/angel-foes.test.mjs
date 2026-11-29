// Angel mode round 2 (user, 2026-11-23: more enemies per world): each jungle and dunes kind has
// its own deterministic movement and attack, big or sudden attacks are announced first, and
// leaving the field as part of an attack does not break the chain.
import assert from "node:assert/strict";
import test from "node:test";

import { ENEMIES, kindsOfWorld, sharedKinds } from "../angel/kinds.mjs";
import {
  HEIGHT,
  close,
  direction,
  quietRun,
  seconds,
  until,
} from "./angel-helpers.mjs";

const leaks = (run) => run.events.filter((event) => event.type === "leak");

test("twelve or more kinds, at least four of their own in every world", () => {
  assert.ok(Object.keys(ENEMIES).length >= 12);
  for (const world of [0, 1, 2]) assert.ok(kindsOfWorld(world).length >= 4);
  assert.ok(sharedKinds().length >= 1);
  for (const world of [0, 1, 2])
    assert.ok(
      kindsOfWorld(world).some((kind) => ENEMIES[kind].big),
      world,
    );
});

test("monkey: a banana is lobbed upwards and comes down where the angel was", () => {
  const run = quietRun({ firing: false });
  const monkey = run.spawnEnemy("monkey", 4, HEIGHT - 5, { still: true });
  until(run, () => run.enemyShots.length > 0);
  const [banana] = run.enemyShots;
  assert.equal(banana.kind, "banana");
  assert.ok(banana.vy > 0 && banana.ay < 0, JSON.stringify(banana));
  assert.ok(close(banana.x, monkey.x, 0.1), String(banana.x)); // moved one tick
  until(run, () => run.over, 4);
  assert.equal(run.cause, "shot");
});

test("toucan: perches, marks its dive line, then dives along the locked line", () => {
  const run = quietRun({ firing: false });
  const toucan = run.spawnEnemy("toucan", 5, HEIGHT + 1);
  until(run, () => toucan.step === "mark");
  const marked = run.time;
  const ray = { ...toucan.danger };
  assert.equal(ray.type, "ray");
  const [expectX, expectY] = direction(run.x - toucan.x, run.y - toucan.y);
  assert.ok(close(ray.dx, expectX) && close(ray.dy, expectY));
  run.setAxis(-1, 0);
  until(run, () => toucan.step === "dive");
  assert.ok(run.time - marked >= ENEMIES.toucan.mark - 1e-9);
  seconds(run, 0.1);
  const [moveX, moveY] = direction(toucan.velX, toucan.velY);
  assert.ok(close(moveX, ray.dx, 1e-3) && close(moveY, ray.dy, 1e-3));
  until(run, () => !run.enemies.includes(toucan), 6);
  assert.equal(leaks(run).length, 0);
});

test("snake: hangs on its vine, spits venom at the angel, then climbs away", () => {
  const run = quietRun({ firing: false, invincible: true });
  const snake = run.spawnEnemy("snake", -3, HEIGHT + 1.5, { hang: 0.6 });
  until(run, () => run.enemyShots.length > 0);
  assert.ok(snake.y < HEIGHT * 0.62 + 0.2 && snake.y > HEIGHT * 0.58 - 0.2);
  const [venom] = run.enemyShots;
  assert.equal(venom.kind, "venom");
  const [toX, toY] = direction(run.x - venom.x, run.y - venom.y);
  const [vx, vy] = direction(venom.vx, venom.vy);
  assert.ok(close(vx, toX, 0.02) && close(vy, toY, 0.02));
  until(run, () => !run.enemies.includes(snake), 12);
  assert.equal(leaks(run).length, 0);
});

test("scarab swarm: zigzags downwards and breaks with one hit", () => {
  const run = quietRun({ firing: false });
  const scarab = run.spawnEnemy("scarab", 0, HEIGHT);
  const xs = [];
  for (let step = 0; step < 6; step++) {
    seconds(run, 0.25);
    xs.push(scarab.x);
  }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 2, xs.join(" "));
  // Enemies speed up by 1 % per second (pace), so a little more than 1.5 s × speed.
  const sunk = HEIGHT - scarab.y;
  assert.ok(sunk >= ENEMIES.scarab.speed * 1.5 && sunk < ENEMIES.scarab.speed * 1.6, String(sunk));
  const shooting = quietRun();
  shooting.spawnEnemy("scarab", 0.55, shooting.y + 6, { still: true });
  seconds(shooting, 0.4);
  assert.equal(shooting.kills, 1);
});

test("obelisk: three stone shots straight down in a fan, not aimed", () => {
  const run = quietRun({ firing: false });
  run.setAxis(-1, 0);
  run.spawnEnemy("obelisk", 5, HEIGHT - 4, { still: true });
  until(run, () => run.enemyShots.length >= 3);
  const shots = run.enemyShots.slice(0, 3);
  assert.ok(shots.every((shot) => shot.kind === "stone" && shot.vy < 0));
  const sideways = shots.map((shot) => shot.vx).sort((a, b) => a - b);
  assert.ok(close(sideways[1], 0) && close(sideways[0], -sideways[2]));
});

test("rocket: warned at the bottom for a second, then it launches up its column", () => {
  const run = quietRun();
  seconds(run, 1.6);
  const rocket = run.spawnEnemy("rocket", run.x, -2);
  assert.equal(rocket.armed, false);
  assert.deepEqual(
    [rocket.danger.type, rocket.danger.axis, rocket.danger.at],
    ["band", "x", run.x],
  );
  seconds(run, 0.5);
  assert.equal(rocket.hp, ENEMIES.rocket.hp, "shots pass while it is warned");
  until(run, () => run.over, 3);
  assert.equal(run.cause, "rocket");
  assert.ok(run.time >= 1.6 + ENEMIES.rocket.warn);
  const aside = quietRun({ firing: false });
  const miss = aside.spawnEnemy("rocket", aside.x + 5, -2);
  until(aside, () => !aside.enemies.includes(miss), 5);
  assert.equal(aside.over, false);
  assert.equal(leaks(aside).length, 0);
});

test("laser pyramid: spins, charges a beam at the angel, then fires along it", () => {
  const run = quietRun({ firing: false });
  const pyramid = run.spawnEnemy("pyramid", 0, HEIGHT - 5, { still: true });
  const turn = [pyramid.dirX, pyramid.dirY];
  seconds(run, 0.5);
  assert.notDeepEqual([pyramid.dirX, pyramid.dirY], turn, "it spins");
  until(run, () => run.beams.some((beam) => beam.step === "charge"));
  const charged = run.time;
  const [beam] = run.beams;
  const [toX, toY] = direction(run.x - beam.x, run.y - beam.y);
  assert.ok(close(beam.dx, toX) && close(beam.dy, toY));
  assert.equal(run.over, false, "a charging beam is harmless");
  until(run, () => run.over, 3);
  assert.equal(run.cause, "laser");
  assert.ok(run.time - charged >= ENEMIES.pyramid.fastCharge - 1e-9);
  const dodge = quietRun({ firing: false });
  dodge.spawnEnemy("pyramid", 0, HEIGHT - 5, { still: true });
  until(dodge, () => dodge.beams.length > 0);
  dodge.setAxis(1, 0);
  until(dodge, () => dodge.beams.length === 0, 3);
  assert.equal(dodge.over, false);
});

test("sphinx: announces each sand wave, the wave has one gap to fly through", () => {
  const run = quietRun({ firing: false });
  const sphinx = run.spawnEnemy("sphinx", 0, HEIGHT - 4, { still: true });
  until(run, () => sphinx.warn);
  const warned = run.time;
  assert.equal(run.enemyShots.length, 0);
  until(run, () => run.enemyShots.length > 0);
  // One tick of rounding between the two thresholds of the same timer.
  assert.ok(run.time - warned >= ENEMIES.sphinx.warn - 1 / 60 - 1e-9);
  const wave = run.enemyShots.filter((shot) => shot.kind === "sand");
  const { balls, gap } = ENEMIES.sphinx;
  assert.equal(wave.length, balls - gap);
  const sideways = wave.map((shot) => shot.vx).sort((a, b) => a - b);
  const steps = sideways
    .slice(1)
    .map((value, index) => value - sideways[index]);
  const regular = Math.min(...steps);
  assert.equal(steps.filter((step) => step > regular * 1.5).length, 1);
  assert.ok(close(Math.max(...steps), regular * (gap + 1), 1e-6));
});

test("same seed, same world, same input: the same state in every world", () => {
  const play = (seed, world) => {
    const run = quietRun({ seed, world, spawning: true, invincible: true });
    for (let tick = 0; tick < 60 * 50; tick++) {
      run.setAxis(
        ((tick / 50) | 0) % 2 ? 1 : -1,
        ((tick / 80) | 0) % 2 ? 0.5 : -0.5,
      );
      run.tick();
    }
    return JSON.stringify(run.digest());
  };
  for (const world of [0, 1, 2]) assert.equal(play(5, world), play(5, world));
  assert.notEqual(play(5, 0), play(5, 2));
});
