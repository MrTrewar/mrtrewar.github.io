// Angel mode round 2: the Neon district's kinds. The police robot turns into a jet after a
// warning, the subway car is announced by a band across the field, the scooter rider by a mark
// at the edge, the drone blinks before its burst, the food truck throws food in a fan.
import assert from "node:assert/strict";
import test from "node:test";

import { ENEMIES, FOODS } from "../angel/kinds.mjs";
import {
  HEIGHT,
  WIDTH,
  close,
  direction,
  quietRun,
  seconds,
  until,
} from "./angel-helpers.mjs";

const neonRun = (options = {}) =>
  quietRun({ world: 1, firing: false, ...options });
const leaks = (run) => run.events.filter((event) => event.type === "leak");

test("police robot: shoots bolts, warns while it transforms, then flies at you as a jet", () => {
  const run = neonRun({ invincible: true });
  const robot = run.spawnEnemy("robot", 3, HEIGHT - 4, { hover: 0.8 });
  until(run, () => run.enemyShots.length > 0);
  assert.ok(run.enemyShots.every((shot) => shot.kind === "bolt"));
  assert.equal(robot.form, "robot");
  until(run, () => robot.step === "transform", 10);
  const started = run.time;
  const ray = { ...robot.danger };
  assert.equal(ray.type, "ray");
  until(run, () => robot.form === "jet", 3);
  assert.ok(run.time - started >= ENEMIES.robot.transform - 1e-9);
  seconds(run, 0.1);
  const [moveX, moveY] = direction(robot.velX, robot.velY);
  assert.ok(close(moveX, ray.dx, 1e-3) && close(moveY, ray.dy, 1e-3));
  const speed = Math.sqrt(robot.velX ** 2 + robot.velY ** 2);
  assert.ok(speed > ENEMIES.robot.speed * 2, String(speed));
  until(run, () => !run.enemies.includes(robot), 6);
  assert.equal(leaks(run).length, 0);
});

test("subway car: a warning band for 1.3 s, immune, then it rushes across its lane", () => {
  const run = neonRun();
  seconds(run, 1.6);
  const car = run.spawnEnemy("subway", 0, run.y, { side: -1 });
  assert.deepEqual([car.danger.type, car.danger.axis], ["band", "y"]);
  assert.ok(close(car.danger.at, run.y));
  assert.equal(car.armed, false);
  seconds(run, 1.2);
  assert.equal(run.over, false, "nothing happens during the warning");
  until(run, () => run.over, 2);
  assert.equal(run.cause, "subway");
  const safe = neonRun();
  seconds(safe, 1.6);
  const passing = safe.spawnEnemy("subway", 0, safe.y + 4, { side: 1 });
  until(safe, () => !safe.enemies.includes(passing), 4);
  assert.equal(safe.over, false);
  assert.equal(leaks(safe).length, 0);
  const shot = neonRun({ firing: true });
  const target = shot.spawnEnemy("subway", 0, shot.y + 6, { side: -1 });
  seconds(shot, 2.5);
  assert.equal(target.hp, ENEMIES.subway.hp, "shots pass through the train");
});

test("scooter rider: marked at the edge, then rides straight across", () => {
  const run = neonRun();
  const rider = run.spawnEnemy("scooter", 0, 9, { side: 1 });
  assert.ok(rider.x > WIDTH / 2, "starts outside on the right");
  assert.equal(rider.danger.type, "band");
  seconds(run, ENEMIES.scooter.warn - 0.05);
  assert.ok(rider.x > WIDTH / 2, "waits while marked");
  seconds(run, 0.3);
  assert.ok(rider.velX < 0 && Math.abs(rider.y - 9) < 0.5);
  until(run, () => !run.enemies.includes(rider), 5);
  assert.equal(leaks(run).length, 0);
});

test("food truck: throws a burger, a döner and a pizza slice in a fan at the angel", () => {
  const run = neonRun();
  run.spawnEnemy("foodtruck", 4, HEIGHT - 4, { still: true });
  until(run, () => run.enemyShots.length >= 3);
  const throwN = run.enemyShots.slice(0, 3);
  assert.deepEqual(throwN.map((shot) => shot.kind).sort(), [...FOODS].sort());
  const truck = run.enemies[0];
  const [toX, toY] = direction(run.x - truck.x, run.y - (truck.y - ENEMIES.foodtruck.halfHeight));
  const aimed = throwN.some((shot) => {
    const [vx, vy] = direction(shot.vx, shot.vy);
    return close(vx, toX, 1e-6) && close(vy, toY, 1e-6);
  });
  assert.ok(aimed, "the middle item flies at the angel");
});

test("drone: blinks before a burst of three bolts straight down", () => {
  const run = neonRun();
  const drone = run.spawnEnemy("drone", -2, HEIGHT + 1, { hover: 0.7 });
  until(run, () => drone.warn);
  assert.equal(run.enemyShots.length, 0);
  const warned = run.time;
  until(run, () => run.enemyShots.length > 0);
  assert.ok(run.time - warned >= ENEMIES.drone.warn - 1e-9);
  seconds(run, 0.5);
  assert.equal(run.enemyShots.length, ENEMIES.drone.burst);
  assert.ok(run.enemyShots.every((shot) => shot.vx === 0 && shot.vy < 0));
});

test("enemy shots differ from the angel's: round or thrown, never golden feathers", () => {
  const run = neonRun({ firing: true });
  run.spawnEnemy("foodtruck", 0, HEIGHT - 4, { still: true });
  seconds(run, 1);
  assert.ok(run.shots.every((shot) => shot.kind === undefined));
  assert.ok(run.enemyShots.every((shot) => typeof shot.kind === "string"));
});
