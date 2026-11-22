// Angel mode (spec 16, 2026-11-22): after the crash the rider flies as an angel in a vertical
// shooter with automatic fire until the first hit. These tests pin movement and bounds, the fire
// cadence, hits on enemies and on the angel, the start grace, the end on a hit and determinism.
import assert from "node:assert/strict";
import test from "node:test";

import { AngelRun } from "../angel/angel-run.mjs";
import { ENEMIES, FIRE, PLAYER } from "../angel/constants.mjs";

const WIDTH = 20;
const HEIGHT = 30;
const quietRun = (options = {}) =>
  new AngelRun({
    seed: 11,
    width: WIDTH,
    height: HEIGHT,
    spawning: false,
    ...options,
  });
const seconds = (run, value) => {
  const ticks = Math.round(value * 60);
  for (let tick = 0; tick < ticks; tick++) run.tick();
};

test("the angel starts low in the middle of the field and is safe for 1.5 s", () => {
  const run = quietRun();
  assert.equal(run.x, 0);
  assert.ok(run.y > 0 && run.y < HEIGHT * 0.3, String(run.y));
  assert.equal(run.invulnerable, true);
  seconds(run, PLAYER.invulnerable + 0.05);
  assert.equal(run.invulnerable, false);
});

test("keys move the angel at a fixed speed, diagonals are normalised", () => {
  const run = quietRun();
  run.setAxis(1, 0);
  seconds(run, 0.5);
  assert.ok(Math.abs(run.x - PLAYER.speed * 0.5) < 1e-9, String(run.x));
  const diagonal = quietRun();
  const startY = diagonal.y;
  diagonal.setAxis(1, 1);
  seconds(diagonal, 0.25);
  const moved = Math.sqrt(diagonal.x ** 2 + (diagonal.y - startY) ** 2);
  assert.ok(Math.abs(moved - PLAYER.speed * 0.25) < 1e-9, String(moved));
});

test("the angel stays inside the field", () => {
  const run = quietRun();
  run.setAxis(-1, 1);
  seconds(run, 5);
  assert.equal(run.x, -WIDTH / 2 + PLAYER.side);
  assert.equal(run.y, HEIGHT - PLAYER.top);
  run.setAxis(1, -1);
  seconds(run, 5);
  assert.equal(run.x, WIDTH / 2 - PLAYER.side);
  assert.equal(run.y, PLAYER.bottom);
});

test("a touch target pulls the angel at most 40 units per second and stops on it", () => {
  const run = quietRun();
  run.setTarget({ x: 6, y: 14 });
  let previous = { x: run.x, y: run.y };
  for (let tick = 0; tick < 20; tick++) {
    run.tick();
    const step = Math.sqrt(
      (run.x - previous.x) ** 2 + (run.y - previous.y) ** 2,
    );
    assert.ok(step <= PLAYER.touchSpeed / 60 + 1e-9, String(step));
    previous = { x: run.x, y: run.y };
  }
  assert.deepEqual([run.x, run.y], [6, 14]);
  run.setTarget({ x: 99, y: -99 });
  seconds(run, 2);
  assert.deepEqual([run.x, run.y], [WIDTH / 2 - PLAYER.side, PLAYER.bottom]);
});

test("automatic fire: two shots every 0.11 s, spread from 25 s, faster from 50 s", () => {
  const run = quietRun();
  seconds(run, 1);
  assert.equal(run.volleys, 10);
  assert.equal(run.shotsFired, 20);
  assert.ok(run.shots.every((shot) => shot.vy === FIRE.speed));
  assert.equal(run.lastVolleySize, 2);
  const later = quietRun();
  seconds(later, FIRE.spreadAfter + FIRE.interval);
  assert.equal(later.lastVolleySize, 4);
  const perSecond = (from) => {
    const timed = quietRun();
    seconds(timed, from);
    const volleys = timed.volleys;
    seconds(timed, 1);
    return timed.volleys - volleys;
  };
  assert.ok(perSecond(FIRE.fastAfter - 2) <= 10);
  assert.ok(perSecond(FIRE.fastAfter + 1) >= 11);
});

test("shots destroy a vine knot with one hit and a ruin block with five", () => {
  const run = quietRun();
  const events = [];
  run.onEvent = (event) => events.push(event);
  run.spawnEnemy("knot", 0.6, run.y + 8, { still: true });
  seconds(run, 0.5);
  assert.equal(run.kills, 1);
  assert.equal(run.score, ENEMIES.knot.points);
  assert.equal(events.filter((event) => event.type === "kill").length, 1);
  const tough = quietRun();
  const hits = [];
  tough.onEvent = (event) => hits.push(event.type);
  tough.spawnEnemy("block", 0.6, tough.y + 8, { still: true });
  seconds(tough, 1);
  assert.equal(
    hits.filter((type) => type === "hit").length,
    ENEMIES.block.hp - 1,
  );
  assert.equal(hits.filter((type) => type === "kill").length, 1);
});

test("the first hit after the grace ends the section, later ticks change nothing", () => {
  const run = quietRun();
  seconds(run, PLAYER.invulnerable + 0.1);
  run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
  seconds(run, 0.5);
  assert.equal(run.over, true);
  assert.equal(run.cause, "shot");
  const frozen = JSON.stringify(run.digest());
  seconds(run, 1);
  assert.equal(JSON.stringify(run.digest()), frozen);
});

test("during the grace a shot passes through the angel", () => {
  const run = quietRun();
  run.spawnEnemyShot(run.x, run.y + 1, 0, -6);
  seconds(run, 0.5);
  assert.equal(run.over, false);
});

test("touching an enemy ends the section and names the enemy", () => {
  const run = quietRun({ firing: false });
  seconds(run, PLAYER.invulnerable + 0.1);
  run.spawnEnemy("ghost", run.x, run.y + 3);
  seconds(run, 2);
  assert.equal(run.over, true);
  assert.equal(run.cause, "ghost");
});

test("a stone idol aims at the angel and never fires from close by", () => {
  const run = quietRun({ firing: false });
  run.spawnEnemy("idol", 5, HEIGHT - 4, { still: true });
  seconds(run, 2.5);
  assert.ok(run.enemyShots.length >= 1);
  const [shot] = run.enemyShots;
  const towards = { x: run.x - shot.x, y: run.y - shot.y };
  assert.ok(
    shot.vx * towards.x + shot.vy * towards.y > 0,
    "shot heads for the angel",
  );
  const close = quietRun({ firing: false });
  close.spawnEnemy("idol", close.x + 1, close.y + 4, { still: true });
  seconds(close, 3);
  assert.equal(close.enemyShots.length, 0);
});

test("the same seed and the same input give the same state", () => {
  const play = (seed) => {
    const run = new AngelRun({ seed, width: WIDTH, height: HEIGHT });
    for (let tick = 0; tick < 60 * 40 && !run.over; tick++) {
      run.setAxis(
        ((tick / 50) | 0) % 2 ? 1 : -1,
        ((tick / 80) | 0) % 2 ? 0.5 : -0.5,
      );
      run.tick();
    }
    return JSON.stringify(run.digest());
  };
  assert.equal(play(5), play(5));
  assert.notEqual(play(5), play(6));
});
