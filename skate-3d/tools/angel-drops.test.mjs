// Power-ups come early and often (user, 2026-11-28: "die powerups sollten früher kommen und
// sollte deutlich mehr geben auch schilde"): a drop clock arms the next kill, and when nothing is
// shot down a gift falls from the top by itself. The first power-up is on the field within 2–4 s
// whatever the player does, the second by about 10 s, then one about every 5–7 s. The opening is
// a fire upgrade, then a shield. Drops draw from their own random stream: same seed, same drops.
import assert from "node:assert/strict";
import test from "node:test";

import { AngelRun } from "../angel/angel-run.mjs";
import { ANGEL_STEP, DROPS, POWER } from "../angel/constants.mjs";
import { makeBot } from "./lab/angel-bots.mjs";

const FIELDS = [
  [22.5, 28.125],
  [19.5, 24.375],
  [18.25, 39.5625],
];
const KINDS = Object.keys(DROPS.weights);

// Plays `span` seconds; bot: null stands still. Returns the drop events with their times.
function dropsOf({ seed, world = 0, field = FIELDS[0], span, bot = null }) {
  const drops = [];
  const run = new AngelRun({
    seed,
    world,
    width: field[0],
    height: field[1],
    invincible: true,
    onEvent: (event) => {
      if (event.type === "drop") drops.push({ ...event, time: run.time });
    },
  });
  const pilot = bot ? makeBot("dodge", bot, true) : null;
  while (run.time < span) {
    if (pilot) run.setAxis(...pilot(run, ANGEL_STEP));
    run.tick();
  }
  return { drops, run };
}

test("the first power-up is on the field within 2–4 s, the second by 10.5 s, even standing still", () => {
  for (const world of [0, 1, 2])
    for (const field of FIELDS)
      for (let seed = 1; seed <= 60; seed++) {
        const { drops } = dropsOf({
          seed: seed * 7919,
          world,
          field,
          span: 10.5,
        });
        const label = `world ${world} field ${field} seed ${seed}`;
        assert.ok(drops.length >= 2, `${label}: ${drops.length} drops`);
        assert.ok(
          drops[0].time >= 2 && drops[0].time <= 4.05,
          `${label}: first at ${drops[0].time}`,
        );
        assert.ok(
          drops[1].time <= 10.5,
          `${label}: second at ${drops[1].time}`,
        );
        for (const drop of drops) {
          assert.ok(
            Math.abs(drop.x) <= field[0] / 2 - 0.7,
            `${label}: x ${drop.x}`,
          );
          assert.ok(
            drop.y > 0 && drop.y <= field[1] + 2,
            `${label}: y ${drop.y}`,
          );
        }
      }
});

test("a playing bot gets a power-up about every 5–7 s, never waits much longer", () => {
  const gaps = [];
  for (const world of [0, 1, 2])
    for (let seed = 1; seed <= 12; seed++) {
      const { drops } = dropsOf({
        seed: seed * 104729,
        world,
        span: 60,
        bot: 0.1,
      });
      for (let index = 1; index < drops.length; index++)
        gaps.push(drops[index].time - drops[index - 1].time);
    }
  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
  assert.ok(mean >= 4.5 && mean <= 7, `mean gap ${mean}`);
  const longest = Math.max(...gaps);
  assert.ok(
    longest <= DROPS.gaps.at(-1) + DROPS.force + 0.1,
    `longest gap ${longest}`,
  );
});

test("the opening is a fire upgrade, then a shield; later every kind turns up", () => {
  const seen = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const { drops } = dropsOf({
      seed: seed * 31,
      world: seed % 3,
      span: 90,
      bot: 0.1,
    });
    assert.ok(
      ["rate", "spread"].includes(drops[0].kind),
      `first ${drops[0].kind}`,
    );
    assert.equal(drops[1].kind, "shield");
    for (const drop of drops) seen.add(drop.kind);
  }
  assert.deepEqual([...seen].sort(), [...KINDS].sort());
});

test("shields are common: at least one drop in six over many runs", () => {
  let shields = 0;
  let all = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const { drops } = dropsOf({
      seed: seed * 977,
      world: seed % 3,
      span: 60,
      bot: 0.1,
    });
    all += drops.length;
    shields += drops.filter((drop) => drop.kind === "shield").length;
  }
  assert.ok(shields / all >= 1 / 6, `${shields} of ${all}`);
});

test("drops repeat exactly with the seed and never change the waves", () => {
  const play = (pickups) => {
    const log = [];
    const run = new AngelRun({
      seed: 4242,
      world: 2,
      width: 20,
      height: 30,
      pickups,
      invincible: true,
      onEvent: (event) => {
        if (event.type === "drop")
          log.push([event.kind, event.x, event.y, run.ticks]);
      },
    });
    const pilot = makeBot("dodge", 0.1, true);
    while (run.time < 45) {
      run.setAxis(...pilot(run, ANGEL_STEP));
      run.tick();
    }
    return {
      log,
      digest: JSON.stringify(run.digest()),
      spawned: run.spawned,
      seed: run.seed,
    };
  };
  const first = play(true);
  const second = play(true);
  assert.ok(first.log.length >= 6);
  assert.deepEqual(first.log, second.log);
  assert.equal(first.digest, second.digest);
  const off = play(false);
  assert.equal(off.log.length, 0);
  // The bot flies differently without power-ups, but the waves come from the time and the seed.
  assert.deepEqual([off.spawned, off.seed], [first.spawned, first.seed]);
});

test("a kind at its top level turns up rarely, a full shield stack never", () => {
  const run = new AngelRun({
    seed: 5,
    width: 20,
    height: 30,
    spawning: false,
    firing: false,
  });
  Object.assign(run.power, {
    rate: 3,
    rateLeft: 999,
    spread: 3,
    spreadLeft: 999,
    shield: POWER.shieldMax,
  });
  const kinds = {};
  for (let index = 0; index < 600; index++) {
    run.time = 100 + index * 10;
    const block = run.spawnEnemy("block", 0, 20, { still: true });
    block.hp = 0;
    run.dropFor(block);
  }
  for (const pickup of run.pickups)
    kinds[pickup.kind] = (kinds[pickup.kind] ?? 0) + 1;
  assert.equal(kinds.shield, undefined);
  assert.ok(
    kinds.rate < kinds.pierce && kinds.spread < kinds.pierce,
    JSON.stringify(kinds),
  );
});
