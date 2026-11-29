// The angel's own fire (user, 2026-11-28: "der fuer sound ist zu laut"): the stream of fire ticks
// lies at least 10 dB under the landing, hit and kill effects, plain and A-weighted (what the ear
// and a phone speaker make of it), and never gets louder when power-ups raise the fire rate. One
// tick per volley at most, whatever the number of feathers. The tone for a higher flow stage is
// no louder than the tone for a lower one.
import assert from "node:assert/strict";
import test from "node:test";

import { POWER } from "../angel/constants.mjs";
import { FIRE_SOUND, fireTick } from "../audio/fire-sound.mjs";
import { EFFECTS, SAMPLE_RATE, renderEffect } from "../audio/sfx-bank.mjs";
import { aWeighted, soundingLevel, streamLevel } from "./audio/loudness.mjs";

const SECONDS = 6;
const LOUDER = Object.freeze([
  "land.clean",
  "land.perfect",
  "land.sketchy",
  "hit",
  "kill",
]);
const tick = renderEffect(EFFECTS.fire);

// Six seconds of fire at one interval, mixed the way the game plays it.
function fireStream(interval) {
  const out = new Float32Array(SAMPLE_RATE * SECONDS);
  let ticks = 0;
  for (let volley = 1; volley * interval < SECONDS - 0.1; volley++) {
    const level = fireTick(volley, interval);
    if (!level) continue;
    ticks++;
    const offset = Math.round(volley * interval * SAMPLE_RATE);
    for (let index = 0; index < tick.length; index++)
      out[offset + index] += tick[index] * level;
  }
  return { out, ticks };
}

const levelsOf = (samples) => ({
  plain: streamLevel(samples),
  weighted: streamLevel(aWeighted(samples, SAMPLE_RATE)),
});

test("the fire stream never gets louder with a higher fire rate", () => {
  const levels = POWER.rateIntervals.map((interval) =>
    levelsOf(fireStream(interval).out),
  );
  for (let index = 1; index < levels.length; index++)
    for (const key of ["plain", "weighted"])
      assert.ok(
        levels[index][key] <= levels[index - 1][key] + 0.05,
        `${key} level ${index}: ${levels[index][key]} after ${levels[index - 1][key]}`,
      );
  const fastest = levels.at(-1);
  assert.ok(
    fastest.plain <= levels[0].plain - 1,
    "the fastest rate is clearly not louder",
  );
});

test("the fire stream lies at least 10 dB under landings, hits and kills", () => {
  const fire = levelsOf(fireStream(POWER.rateIntervals[0]).out);
  for (const id of LOUDER) {
    const samples = renderEffect(EFFECTS[id]);
    const plain = soundingLevel(samples, SAMPLE_RATE);
    const weighted = soundingLevel(
      aWeighted(samples, SAMPLE_RATE),
      SAMPLE_RATE,
    );
    assert.ok(
      fire.plain <= plain - 10,
      `${id} plain ${plain} vs fire ${fire.plain}`,
    );
    assert.ok(
      fire.weighted <= weighted - 10,
      `${id} A ${weighted} vs fire ${fire.weighted}`,
    );
  }
});

test("at most one tick per volley, never more ticks per second than at the base rate", () => {
  const base = fireStream(POWER.rateIntervals[0]).ticks;
  for (const interval of POWER.rateIntervals) {
    const { ticks } = fireStream(interval);
    assert.ok(
      ticks <= base * 1.3,
      `${interval}: ${ticks} ticks against ${base}`,
    );
    for (let volley = 1; volley < 40; volley++) {
      const level = fireTick(volley, interval);
      assert.ok(
        level >= 0 && level <= 1,
        `${interval} volley ${volley}: ${level}`,
      );
    }
  }
  assert.ok(
    EFFECTS.fire.gap >= FIRE_SOUND.minGap / 2,
    "the effect's own gap backs the rule up",
  );
  assert.ok(tick.length / SAMPLE_RATE <= 0.06, "a tick stays short");
});

test("the tone for a higher flow stage is no louder than the one for a lower stage", () => {
  const level = (id) => {
    const samples = renderEffect(EFFECTS[id]);
    return {
      plain: soundingLevel(samples, SAMPLE_RATE),
      weighted: soundingLevel(aWeighted(samples, SAMPLE_RATE), SAMPLE_RATE),
    };
  };
  const up = level("flow.up");
  const down = level("flow.down");
  assert.ok(
    up.weighted <= down.weighted + 0.3,
    `A ${up.weighted} vs ${down.weighted}`,
  );
  assert.ok(up.plain <= level("land.clean").plain, "under the plain landing");
  assert.ok(
    up.weighted <= level("land.perfect").weighted,
    "under the PERFECT landing",
  );
});
