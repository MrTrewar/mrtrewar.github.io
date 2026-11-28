// Sound effects (spec 9 and 16, phase 6): every effect renders with the vendored ZzFX into finite
// samples at its level, leaves Math.random alone (seeded captures stay reproducible), the angel's
// own fire stays short and soft, and every id the game plays exists.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { EFFECTS, EFFECT_IDS, SAMPLE_RATE, renderEffect } from "../audio/sfx-bank.mjs";

const rms = (samples) => {
  let sum = 0;
  for (const value of samples) sum += value * value;
  return Math.sqrt(sum / samples.length);
};

test("every effect renders finite samples at its level without Math.random", () => {
  const original = Math.random;
  let calls = 0;
  Math.random = () => {
    calls++;
    return original();
  };
  try {
    for (const id of EFFECT_IDS) {
      const samples = renderEffect(EFFECTS[id]);
      let peak = 0;
      for (const value of samples) {
        assert.ok(Number.isFinite(value), id);
        peak = Math.max(peak, Math.abs(value));
      }
      assert.ok(Math.abs(peak - EFFECTS[id].level) < 1e-6, `${id} peak ${peak}`);
      assert.ok(EFFECTS[id].level <= 0.8, `${id} leaves headroom`);
      assert.ok(samples.length / SAMPLE_RATE <= 1.5, `${id} is short`);
    }
  } finally {
    Math.random = original;
  }
  assert.equal(calls, 0);
});

// Which volleys tick and the level against landings and kills: tools/audio-fire.test.mjs.
test("the angel's own fire is short and soft", () => {
  const fire = EFFECTS.fire;
  const samples = renderEffect(fire);
  assert.ok(samples.length / SAMPLE_RATE <= 0.06);
  assert.ok(fire.gap > 0, "fast repeats never pile up");
  const louder = ["kill", "land.clean", "jump", "bank"].map((id) => rms(renderEffect(EFFECTS[id])));
  for (const value of louder) assert.ok(rms(samples) < value / 2);
});

test("the effects named in the phase-6 plan exist", () => {
  const wanted = [
    "jump", "land.perfect", "land.clean", "land.sketchy", "bail", "grind.start", "rail.end",
    "push", "brake", "trick.lock", "bank", "flow.up", "flow.down", "special", "gate", "crash",
    "flap", "fire", "hit", "kill", "kill.big", "big", "warn.subway", "warn.laser",
    "warn.rocket", "power.up", "power.down", "shield.up", "shield.break", "angel.over",
  ];
  for (const id of wanted) assert.ok(EFFECTS[id], id);
});

test("every effect id the game plays is defined", async () => {
  const files = ["../app/sound-events.mjs", "../app/sound.mjs", "../app/loop.mjs", "../ui/settings.mjs"];
  const used = new Set();
  for (const file of files) {
    const text = await readFile(new URL(file, import.meta.url), "utf8");
    for (const [, id] of text.matchAll(/audio\.play\(\s*"([\w.]+)"/g)) used.add(id);
    // The lookup tables (LANDINGS, SIMPLE, WARNINGS) of the event mapping.
    if (!file.endsWith("sound-events.mjs")) continue;
    for (const [, id] of text.matchAll(/^\s+[\w"]+: "([a-z]+(?:\.[a-z]+)?)",?$/gm)) used.add(id);
  }
  assert.ok(used.size >= 25, `found ${used.size}`);
  for (const id of used) assert.ok(EFFECTS[id], `${id} is played but not defined`);
});
